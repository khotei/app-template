import { Cause, Context, Effect, Layer, Option, type Types } from 'effect'

import { UserLlmUsageMeter } from '@app-template/application/usage'
import { LlmUsagePurpose } from '@app-template/application/usage/domain'
import { DbTransaction } from '@app-template/packages/db'

import type { ChatCompacted } from '#chat/domain/chat-compacted/chat-compacted.model'
import { ChatCompactionBuilder } from '#chat/domain/chat-llm/chat-compaction-builder'
import { ChatMessagePromptBuilder } from '#chat/domain/chat-llm/chat-message-prompt-builder'
import { ChatPromptBuilder } from '#chat/domain/chat-llm/chat-prompt-builder'
import { ChatFactory } from '#chat/domain/chat/chat-factory'
import { MessageFactory } from '#chat/domain/message/message-factory'
import { RunPolicy } from '#chat/domain/run/run-policy'
import { RunTransition } from '#chat/domain/run/run-transition'
import type {
  Run,
  RunFinishedError,
  RunNotFoundError,
  RunStartedError,
  StartedRun,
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
import { ChatCompactor } from '#chat/services/chat-compactor'
import { ChatContextReader } from '#chat/services/chat-context-reader'
import { RunMover } from '#chat/services/run-mover'

/** The Run a reply ends, by its `id`, in the chat `chatId` names, of the user `userId` names. */
export type ReplyToMessageWhere = Types.Simplify<Pick<Run, 'chatId' | 'id' | 'userId'>>

/** The assistant replies to a user's message through the Run it was asked by. */
export class ReplyToMessageUseCase extends Context.Service<
  ReplyToMessageUseCase,
  {
    /**
     * Replies through the active Run `where` names to its user message; the Run ends `completed`
     * with the assistant's message, its chat's context compacted first when the reply passes its
     * limit, or `failed` with the full text of what ended it, no reply stored: a summary that
     * fails, an interrupt and `RunStartedError`, for a Run some worker started, included. A Run not
     * found in that chat of that user fails `RunNotFoundError`, and one that has ended
     * `RunFinishedError`, both unwritten, whether found so at first, while the model answers, its
     * call then ended within about 2 seconds, or once the answer has come, which is then dropped. A
     * started Run that ends just before it is failed keeps that end, the reply failing
     * `RunStartedError`.
     */
    readonly reply: (
      where: ReplyToMessageWhere,
    ) => Effect.Effect<
      void,
      | ChatAssistantError<'generateMessageReply'>
      | RunFinishedError
      | RunNotFoundError
      | RunStartedError
    >
  }
>()('@app-template/application/core/chat/use-cases/ReplyToMessageUseCase', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const messages = yield* MessageRepository
    const runs = yield* RunRepository
    const mover = yield* RunMover
    const transaction = yield* DbTransaction
    const contexts = yield* ChatContextReader
    const compactor = yield* ChatCompactor
    const assistant = yield* ChatAssistant
    const meter = yield* UserLlmUsageMeter
    const chatContextTokensLimit = yield* ChatContextTokensLimit

    const readRun = ({ chatId, id, userId }: ReplyToMessageWhere) =>
      runs.getOne({ chatId, id, userId })

    /**
     * Runs `work` with `run` started; any outcome of `work` but success, an interrupt included,
     * fails the Run where that has not ended meanwhile.
     */
    const withRun = Effect.fn('ReplyToMessageUseCase.withRun')(function* <A, E, R>(
      run: Run,
      work: (started: StartedRun) => Effect.Effect<A, E, R>,
    ) {
      const started = yield* mover.start(run)
      return yield* work(started).pipe(Effect.onError((cause) => mover.fail(started, cause)))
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
     * as the reply sends it; with what the compaction its size calls for leaves, made
     * from that same read. A Run that ends meanwhile, as its user's Cancel does, ends the call in
     * flight; a call that dies as it is ended, its usage not written, is logged, as the race drops
     * its exit.
     */
    const answer = Effect.fnUntraced(
      function* ({ chatId, userId }: StartedRun) {
        const current = yield* contexts.read({ id: chatId, userId })
        const answered = yield* assistant
          .generateMessageReply(
            ChatPromptBuilder.buildReplyPrompt(ChatMessagePromptBuilder.buildPrompt(current)),
          )
          .pipe(
            meter.billTo({
              purpose: LlmUsagePurpose.make('reply' satisfies ChatAssistantPurpose),
              userId,
            }),
          )
        const due = ChatCompactionBuilder.buildCompaction(current.messages, {
          compacted: current.compacted,
          tokensLimit: chatContextTokensLimit,
          usage: answered.usage,
        })
        const compacted = yield* Effect.transposeOption(
          Option.map(due, (compaction) => compactor.compact(userId, compaction)),
        )
        return { answered, compacted }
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

    /** Keeps `compacted` on the chat of `started`, read here so its title is the newest. */
    const keepCompacted = Effect.fnUntraced(function* (
      started: StartedRun,
      compacted: ChatCompacted,
    ) {
      const chat = yield* chats.getOne({ id: started.chatId, userId: started.userId })
      const kept = yield* ChatFactory.buildChat({ ...chat, compacted: Option.some(compacted) })
      yield* chats.update(kept)
    })

    const completeRun = Effect.fn('ReplyToMessageUseCase.completeRun')(function* (
      started: StartedRun,
      {
        answered,
        compacted,
      }: {
        readonly answered: ChatAssistantAnswer<'generateMessageReply'>
        readonly compacted: Option.Option<ChatCompacted>
      },
    ) {
      const run = yield* readRun(started)
      const { id } = yield* MessageFactory.generateFields
      const completed = yield* RunTransition.completeRun(run, {
        assistantMessageId: id,
        usage: answered.usage,
      })

      yield* Effect.transposeOption(Option.map(compacted, (next) => keepCompacted(started, next)))
      const message = yield* MessageFactory.buildAssistantMessage(completed, answered)
      yield* messages.insert(message)
      yield* mover.complete(completed)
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
      ChatCompactor.layer,
      ChatRepository.layer,
      MessageRepository.layer,
      RunRepository.layer,
      RunMover.layer,
      DbTransaction.layer,
      UserLlmUsageMeter.layer,
    ]),
  )
}
