import { Cause, Context, Effect, Layer, Struct, type Types } from 'effect'

import { DbTransaction } from '@app-template/packages/db'

import type { Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { MessageAdmission } from '#chat/domain/message/message-admission'
import { MessageFactory } from '#chat/domain/message/message-factory'
import type { UserMessage } from '#chat/domain/message/message.model'
import type { AskLimitError } from '#chat/domain/run-limit/run-limit.model'
import type { QueuedRun, RunActiveError } from '#chat/domain/run/run.model'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { UserMessageCreated } from '#chat/infra/queues/chat.events'
import { UserMessageCreatedQueue } from '#chat/infra/queues/chat.queues'
import { RunLimiter } from '#chat/services/run-limiter'
import { RunMover } from '#chat/services/run-mover'

/** The chat the user asks in, by its id, of the user `userId` names. */
export type AskMessageWhere = Types.Simplify<Pick<Chat, 'id' | 'userId'>>

/** The user asks in one of their chats. */
export class AskMessageUseCase extends Context.Service<
  AskMessageUseCase,
  {
    /**
     * Asks the chat `where` names for a reply to `text`: reads the chat, checks it, then the limits
     * on an ask, then stores the message with its queued Run in one transaction, then sends the
     * message's event; returns the message with the Run sent or, where SQS refused the event, failed
     * with the refusal's full text, or as stored if it ended meanwhile.
     */
    readonly ask: (
      where: AskMessageWhere,
      text: string,
    ) => Effect.Effect<UserMessage, AskLimitError | ChatNotFoundError | RunActiveError>
  }
>()('@app-template/application/core/chat/use-cases/AskMessageUseCase', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const messages = yield* MessageRepository
    const runs = yield* RunRepository
    const limiter = yield* RunLimiter
    const mover = yield* RunMover
    const transaction = yield* DbTransaction
    const userMessages = yield* UserMessageCreatedQueue

    /** Stores the message, then its Run, whose row references it; answers the message once stored. */
    const storeMessage = Effect.fnUntraced(function* (admitted: UserMessage<QueuedRun>) {
      const message = yield* messages.insert(admitted)
      yield* runs.insert(message.run)
      return message
    }, transaction.run)

    /**
     * Uninterruptible whole: a client's abort after the Run commits would leave it queued with no
     * event, its chat busy and its retry refused.
     */
    const ask = Effect.fn('AskMessageUseCase.ask')(function* (
      where: AskMessageWhere,
      text: string,
    ) {
      const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
      const admitted = yield* MessageAdmission.buildUserMessage(chat, text)
      yield* limiter.ensureWithinLimits(where.userId)
      const message = yield* storeMessage(admitted)

      const event = new UserMessageCreated({
        ...Struct.pick(message, ['chatId', 'userId']),
        messageId: message.id,
        runId: message.run.id,
      })
      // Unheard, the Run would stay queued.
      const sent = yield* userMessages.send(event).pipe(
        Effect.as(message.run),
        Effect.catchTag('QueueError', (error) => mover.fail(message.run, Cause.fail(error))),
      )
      return yield* MessageFactory.buildUserMessage(sent, message)
    }, Effect.uninterruptible)

    return { ask }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([
      RunLimiter.layer,
      RunMover.layer,
      ChatRepository.layer,
      MessageRepository.layer,
      RunRepository.layer,
      DbTransaction.layer,
    ]),
  )
}
