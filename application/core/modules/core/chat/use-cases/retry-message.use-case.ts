import { Context, Effect, Layer, Struct, type Types } from 'effect'

import {
  type AskLimitError,
  type Chat,
  type ChatNotFoundError,
  type Run,
  type RunNotRetryableError,
  RunTransition,
} from '@app-template/domain/chat'

import { ChatRepository } from '#chat/infra/data/chat.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { MessageRetried } from '#chat/infra/queues/chat.events'
import { MessageRetriedQueue } from '#chat/infra/queues/chat.queues'
import { ReplyRunFlow } from '#chat/services/reply-run-flow'
import { RunLimiter } from '#chat/services/run-limiter'

/** The chat whose failed newest Run the user retries, by its id, of the user `userId` names. */
export type RetryMessageWhere = Types.Simplify<Pick<Chat, 'id' | 'userId'>>

/** The user retries a chat whose newest Run failed. */
export class RetryMessageUseCase extends Context.Service<
  RetryMessageUseCase,
  {
    /**
     * Retries the failed newest Run of the chat `where` names: reads the chat, checks it, then the
     * limits on an ask, then stores a new queued Run of its user message, then sends the retry's
     * event; one not sent fails the new Run, as the ask's does.
     */
    readonly retry: (
      where: RetryMessageWhere,
    ) => Effect.Effect<Run, AskLimitError | ChatNotFoundError | RunNotRetryableError>
  }
>()('@app-template/application/core/modules/core/chat/use-cases/RetryMessageUseCase', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const runs = yield* RunRepository
    const limiter = yield* RunLimiter
    const flow = yield* ReplyRunFlow
    const retriedMessages = yield* MessageRetriedQueue

    /** Uninterruptible whole, as the ask. */
    const retry = Effect.fn('RetryMessageUseCase.retry')(function* (where: RetryMessageWhere) {
      const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
      const next = yield* RunTransition.retryRun(chat)
      yield* limiter.ensureWithinLimits(where.userId)
      const queued = yield* runs.insert(next)

      const event = new MessageRetried({
        ...Struct.pick(queued, ['chatId', 'userId']),
        messageId: queued.userMessageId,
        runId: queued.id,
      })
      return yield* retriedMessages.send(event).pipe(flow.withSend(queued))
    }, Effect.uninterruptible)

    return { retry }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([
      RunLimiter.layer,
      ReplyRunFlow.layer,
      ChatRepository.layer,
      RunRepository.layer,
    ]),
  )
}
