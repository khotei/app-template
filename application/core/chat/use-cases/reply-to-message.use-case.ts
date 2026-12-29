import { Cause, Context, Effect, Layer, Option, type Types } from 'effect'

import { UserLlmUsageMeter } from '@app-template/application/usage'
import { LlmUsagePurpose } from '@app-template/application/usage/domain'
import { DbTransaction } from '@app-template/packages/db'

import { ChatContextBuilder } from '#chat/domain/chat-context/chat-context-builder'
import { ChatContextCutter } from '#chat/domain/chat-context/chat-context-cutter'
import type { ChatContext } from '#chat/domain/chat-context/chat-context.model'
import { ChatFactory } from '#chat/domain/chat/chat-factory'
import { MessageFactory } from '#chat/domain/message/message-factory'
import { RunCompletion } from '#chat/domain/run/run-completion'
import { RunFactory } from '#chat/domain/run/run-factory'
import { RunPolicy } from '#chat/domain/run/run-policy'
import {
  type Run,
  RunFinishedError,
  type RunNotFoundError,
  RunStartedError,
  type StartedRun,
} from '#chat/domain/run/run.model'
import {
  ChatAssistant,
  type ChatAssistantAnswer,
  type ChatAssistantError,
  type ChatAssistantPurpose,
} from '#chat/infra/adapters/chat-assistant.llm'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { ChatContextTokensLimit } from '#chat/infra/settings/chat-context-tokens-limit'
import { ChatContextReader } from '#chat/services/chat-context-reader'
import { ChatContextSummariser } from '#chat/services/chat-context-summariser'

/** The Run a reply ends, by its `id`, in the chat `chatId` names, of the user `userId` names. */
export type ReplyToMessageWhere = Types.Simplify<Pick<Run, 'chatId' | 'id' | 'userId'>>

/** The assistant replies to a user's message through the Run it was asked by. */
export class ReplyToMessageUseCase extends Context.Service<
  ReplyToMessageUseCase,
  {
    /**
     * Replies through the active Run `where` names to its user message; the Run ends `completed`
     * with the assistant's message, its chat's context cut first when the reply passes its limit,
     * or `failed` with the full text of what ended it, no reply stored: a summary that fails, an
     * interrupt and `RunStartedError`, for a Run some worker started, included. A Run not found in
     * that chat of that user fails `RunNotFoundError`, and one that has ended `RunFinishedError`,
     * both unwritten, whether found so at first, while the model answers, its call then ended
     * within about 2 seconds, or once the answer has come, which is then dropped.
     */
    readonly reply: (
      where: ReplyToMessageWhere,
    ) => Effect.Effect<
      void,
      ChatAssistantError<'reply'> | RunFinishedError | RunNotFoundError | RunStartedError
    >
  }
>()('@app-template/application/core/chat/use-cases/ReplyToMessageUseCase', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const messages = yield* MessageRepository
    const runs = yield* RunRepository
    const transaction = yield* DbTransaction
    const contexts = yield* ChatContextReader
    const summariser = yield* ChatContextSummariser
    const assistant = yield* ChatAssistant
    const meter = yield* UserLlmUsageMeter
    const chatContextTokensLimit = yield* ChatContextTokensLimit

    const readRun = ({ chatId, id, userId }: ReplyToMessageWhere) =>
      runs.getOne({ chatId, id, userId })

    /** Fails `started` with `cause`; its row, read again, ended or gone, it writes nothing. */
    const failRun = Effect.fn('ReplyToMessageUseCase.failRun')(function* (
      started: StartedRun,
      cause: Cause.Cause<unknown>,
    ) {
      const current = yield* readRun(started).pipe(Effect.option)
      if (Option.exists(current, (run) => RunPolicy.isActive(run))) {
        yield* runs.update(RunFactory.moveToFailed(started, cause), { status: [started.status] })
      }
    })

    /**
     * Runs `work` with the queued `run` started; any outcome of `work` but success, an interrupt
     * included, fails the Run where that has not ended meanwhile. One found started fails with
     * `RunStartedError`, as no one can tell a dead worker's Run from a live one's, and one that has
     * ended is refused, `RunFinishedError`, unwritten.
     */
    const withRun = Effect.fn('ReplyToMessageUseCase.withRun')(function* <A, E, R>(
      run: Run,
      work: (started: StartedRun) => Effect.Effect<A, E, R>,
    ) {
      if (RunPolicy.isStarted(run)) {
        const error = new RunStartedError({ id: run.id })
        yield* failRun(run, Cause.fail(error))
        return yield* error
      }
      if (!RunPolicy.isQueued(run)) return yield* new RunFinishedError({ id: run.id })

      const started = yield* runs.update(RunFactory.moveToStarted(run), { status: [run.status] })
      return yield* work(started).pipe(Effect.onError((cause) => failRun(started, cause)))
    })

    /**
     * Never succeeds: fails once `started` is found ended or gone. A read that dies is logged and
     * made again, so a moment without the database does not end an answer already paid for.
     */
    const watchUntilEnded = (started: StartedRun) =>
      readRun(started).pipe(
        Effect.tap((run) => RunPolicy.ensureStarted(run)),
        Effect.catchDefect((defect) =>
          Effect.logWarning('run not read while its answer comes', Cause.die(defect)),
        ),
        Effect.delay('2 seconds'),
        Effect.forever,
      )

    /**
     * The assistant's answer to the chat of the started Run, its stored context read once and built
     * as the reply sends it; with the context the cut its size calls for leaves, cut from that
     * same read. A Run that ends meanwhile, as its user's Cancel does, ends the call in flight; a
     * call that dies as it is ended, its usage not written, is logged, as the race drops its exit.
     */
    const answer = Effect.fnUntraced(
      function* ({ chatId, userId }: StartedRun) {
        const current = yield* contexts.read({ id: chatId, userId })
        const answered = yield* assistant
          .reply(ChatContextBuilder.build(current.context, current.messages))
          .pipe(
            meter.billTo({
              purpose: LlmUsagePurpose.make('reply' satisfies ChatAssistantPurpose),
              userId,
            }),
          )
        const due = ChatContextCutter.cutIfDue(current.messages, {
          context: current.context,
          tokensLimit: chatContextTokensLimit,
          usage: answered.usage,
        })
        const context = yield* Effect.transposeOption(
          Option.map(due, (cut) => summariser.summarise(userId, cut)),
        )
        return { answered, context }
      },
      (answering, started) =>
        answering.pipe(
          Effect.onErrorIf(
            (cause) => Cause.hasInterrupts(cause) && Cause.hasDies(cause),
            (cause) => Effect.logError('answer died as it was ended', cause),
          ),
          Effect.raceFirst(watchUntilEnded(started)),
        ),
      Effect.interruptible,
    )

    /** Keeps `context` on the chat of `started`, read here so the write holds its title of now. */
    const cutChat = Effect.fnUntraced(function* (started: StartedRun, context: ChatContext) {
      const chat = yield* chats.getOne({ id: started.chatId, userId: started.userId })
      const cut = yield* ChatFactory.buildChat({ ...chat, context: Option.some(context) })
      yield* chats.update(cut)
    })

    const completeRun = Effect.fn('ReplyToMessageUseCase.completeRun')(function* (
      started: StartedRun,
      {
        answered,
        context,
      }: {
        readonly answered: ChatAssistantAnswer<'reply'>
        readonly context: Option.Option<ChatContext>
      },
    ) {
      const run = yield* readRun(started)
      const { id } = yield* MessageFactory.generateFields
      const completed = yield* RunCompletion.completeRun(run, {
        assistantMessageId: id,
        usage: answered.usage,
      })

      yield* Effect.transposeOption(Option.map(context, (next) => cutChat(started, next)))
      const message = yield* MessageFactory.buildAssistantMessage(completed, answered)
      yield* messages.insert(message)
      yield* runs.update(completed, { status: [started.status] })
    }, transaction.run)

    /**
     * Uninterruptible but for the model's calls: an interrupt that lands while the Run starts waits
     * for it, so the Run `withRun` started is always there to fail and never stays
     * `started`, and one that lands while the Run's end is written waits for the commit.
     */
    const reply = Effect.fn('ReplyToMessageUseCase.reply')(
      function* (where: ReplyToMessageWhere) {
        const run = yield* readRun(where)
        yield* withRun(run, (started) =>
          answer(started).pipe(Effect.flatMap((answered) => completeRun(started, answered))),
        )
      },
      // A Run's chat is there while the Run is, so a chat not found is a defect.
      Effect.catchTag('ChatNotFoundError', (error) => Effect.die(error)),
      Effect.uninterruptible,
    )

    return { reply }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([
      ChatContextReader.layer,
      ChatContextSummariser.layer,
      ChatRepository.layer,
      MessageRepository.layer,
      RunRepository.layer,
      DbTransaction.layer,
      UserLlmUsageMeter.layer,
    ]),
  )
}
