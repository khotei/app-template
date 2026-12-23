import { Context, Effect, Layer, Match, Option, type Types } from 'effect'

import { UserLlmUsageMeter } from '@app-template/application/usage'
import { LlmUsagePurpose } from '@app-template/application/usage/domain'
import { DbTransaction } from '@app-template/packages/db'

import { ChatContextBuilder } from '#chat/domain/chat-context/chat-context-builder'
import { ChatContextCutter } from '#chat/domain/chat-context/chat-context-cutter'
import type { ChatContext } from '#chat/domain/chat-context/chat-context.model'
import { MessageReply } from '#chat/domain/message/message-reply'
import type { MessageNotFoundError, UserMessage } from '#chat/domain/message/message.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import { RunPolicy } from '#chat/domain/run/run-policy'
import type { Run, RunNotFoundError, RunStartedError, StartedRun } from '#chat/domain/run/run.model'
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

/**
 * The user's message a reply answers, by its `id`, in the chat `chatId` names, of the user
 * `userId` names.
 */
export type ReplyMessageWhere = Types.Simplify<Pick<UserMessage, 'chatId' | 'id' | 'userId'>>

/** The assistant replies to a user's message through its active Run. */
export class ReplyToMessageUseCase extends Context.Service<
  ReplyToMessageUseCase,
  {
    /**
     * Replies to the user's message `where` names through its active Run, which ends `completed`
     * with the assistant's message, its chat's context cut first when the reply passes its limit,
     * or `failed` with the full text of what ended it, no reply stored: a summary that fails, an
     * interrupt and `RunStartedError`, for a Run some worker started, included. A message not
     * found in that chat of that user fails `MessageNotFoundError`, and one whose newest Run is not
     * active `RunNotFoundError`, both unwritten.
     */
    readonly reply: (
      where: ReplyMessageWhere,
    ) => Effect.Effect<
      void,
      ChatAssistantError<'reply'> | MessageNotFoundError | RunNotFoundError | RunStartedError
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

    /**
     * Runs `work` with the Run `newest` started: a queued Run starts, a started one fails as
     * abandoned with `RunStartedError`, and any outcome of `work` but success, an interrupt
     * included, fails the Run it started; the start's and the abandon's writes guarded by the
     * status the Run was read in, the fail's by the one the start wrote.
     */
    const withRun = Effect.fn('ReplyToMessageUseCase.withRun')(function* <A, E, R>(
      newest: Run,
      work: (started: StartedRun) => Effect.Effect<A, E, R>,
    ) {
      const active = yield* Effect.fromResult(RunPolicy.ensureActive(newest))
      const started = yield* Match.valueTags(RunFactory.buildStartOutcome(active), {
        Abandoned: ({ error, from, to }) =>
          runs
            .update(to, { id: from.id, status: [from.status] })
            .pipe(Effect.andThen(Effect.fail(error))),
        Started: ({ from }) =>
          runs.update(RunFactory.start(from), { id: from.id, status: [from.status] }),
      })

      return yield* work(started).pipe(
        Effect.onError((cause) =>
          runs.update(RunFactory.fail(started, cause), {
            id: started.id,
            status: [started.status],
          }),
        ),
      )
    })

    /**
     * The assistant's answer to the chat of `userMessage`, its stored context read once and built
     * as the reply sends it; with the context the cut its size calls for leaves, cut from that
     * same read.
     */
    const answer = Effect.fnUntraced(function* (userMessage: UserMessage) {
      const current = yield* contexts.read({ id: userMessage.chatId, userId: userMessage.userId })
      const answered = yield* assistant
        .reply(ChatContextBuilder.build(current.context, current.messages))
        .pipe(
          meter.billTo({
            purpose: LlmUsagePurpose.make('reply' satisfies ChatAssistantPurpose),
            userId: userMessage.userId,
          }),
        )
      const due = ChatContextCutter.cut(current.messages, {
        context: current.context,
        tokensLimit: chatContextTokensLimit,
        usage: answered.usage,
      })
      const context = yield* Effect.transposeOption(
        Option.map(due, (cut) => summariser.summarise(userMessage.userId, cut)),
      )
      return { answered, context }
    }, Effect.interruptible)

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
      yield* Effect.transposeOption(
        Option.map(context, (next) =>
          chats.update(
            { context: Option.some(next) },
            { id: started.chatId, userId: started.userId },
          ),
        ),
      )
      const message = yield* messages.insert(
        MessageReply.buildMessageFields(started, answered.text),
      )
      const replied = MessageReply.complete(started, { message, usage: answered.usage })

      yield* runs.update(replied.run, { id: started.id, status: [started.status] })
    }, transaction.run)

    /**
     * Uninterruptible but for the model's calls: an interrupt that lands while the Run starts waits
     * for it, so the Run `withRun` started is always there to fail and never stays
     * `started`, and one that lands while the Run's end is written waits for the commit.
     */
    const reply = Effect.fn('ReplyToMessageUseCase.reply')(
      function* (where: ReplyMessageWhere) {
        const userMessage = yield* messages.getOne({
          author: 'user',
          chatId: where.chatId,
          id: where.id,
          userId: where.userId,
        })
        yield* withRun(userMessage.run, (started) =>
          answer(userMessage).pipe(Effect.flatMap((answered) => completeRun(started, answered))),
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
