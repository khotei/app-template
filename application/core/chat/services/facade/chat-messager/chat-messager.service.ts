import { Cause, Context, Effect, Layer, Option, Struct, type Types } from 'effect'
import type { SetRequired } from 'type-fest'

import { UserLlmUsageLimiter } from '@app-template/application/usage'
import type { LlmUsageLimitReachedError } from '@app-template/application/usage/domain'
import type { UserId } from '@app-template/application/user/domain'

import type { Chat, ChatNotFoundError } from '#chat/domain/chat.model'
import { ChatState } from '#chat/domain/chat-state'
import { Message } from '#chat/domain/message.model'
import { RunPolicy } from '#chat/domain/run/run-policy'
import {
  activeRunStatuses,
  type Run,
  type RunActiveError,
  type RunNotRetryableError,
} from '#chat/domain/run.model'
import type { RunLimitReachedError } from '#chat/domain/run-limit.model'
import { ChatInitialized, MessageRetried, UserMessageCreated } from '#chat/queues/chat.events'
import {
  ChatInitializedQueue,
  MessageRetriedQueue,
  UserMessageCreatedQueue,
} from '#chat/queues/chat.queues'
import { ChatAggregator } from '#chat/services/chat/chat-aggregator.service'
import { ChatStore, type ChatWhere } from '#chat/services/chat/chat-store.service'
import { UserRunLimit } from '#chat/services/facade/chat-messager/user-run-limit'
import { RunStore } from '#chat/services/run/run-store.service'

/**
 * Asks a chat for the assistant's work on the user's behalf, storing what the work reads before it
 * sends its events.
 */
export class ChatMessager extends Context.Service<
  ChatMessager,
  {
    /**
     * Asks the chat, as its caller read it, for a reply to `text`: stores the message with its
     * queued Run, then sends the message's event, and a new chat's initialization, whose refusal
     * the ask ignores; returns the message with the Run sent, or failed with the full text of
     * SQS's refusal.
     */
    readonly ask: (
      chat: Chat,
      text: string,
    ) => Effect.Effect<Message, RunActiveError | LlmUsageLimitReachedError | RunLimitReachedError>
    /**
     * Retries the failed newest Run of the user's chat `where` names: stores a new queued Run of
     * its user message, then sends the retry's event, its refusal failing the Run as `ask`'s does.
     */
    readonly retry: (
      where: Types.Simplify<SetRequired<ChatWhere, 'userId'>>,
    ) => Effect.Effect<
      Run,
      ChatNotFoundError | RunNotRetryableError | LlmUsageLimitReachedError | RunLimitReachedError
    >
  }
>()('@app-template/application/core/chat/services/facade/chat-messager/ChatMessager', {
  make: Effect.gen(function* () {
    const chats = yield* ChatStore
    const aggregates = yield* ChatAggregator
    const userMessages = yield* UserMessageCreatedQueue
    const retries = yield* MessageRetriedQueue
    const initializations = yield* ChatInitializedQueue

    // Piped on the send of the event the reply listens to, after the commit of `run`, so every
    // delivery finds it: unheard, the Run would stay queued, so SQS's refusal fails that Run alone,
    // by its id; one a worker settled meanwhile, as SQS took the event after all, dies on the
    // write's guard.
    const failRunOnRefusal =
      (run: Run) =>
      <E>(sent: Effect.Effect<void, E>) =>
        sent.pipe(
          Effect.as(run),
          Effect.catch((error) => aggregates.fail(run, Cause.fail(error))),
        )

    // Uninterruptible whole: a client's abort after the Run commits would leave it queued with no
    // event, its chat busy and its retry refused.
    const ask = Effect.fn('ChatMessager.ask')(function* (chat: Chat, text: string) {
      const message = yield* aggregates.createMessage(chat, text)
      // The aggregate stores a user's message with its Run, so a message without one is a bug.
      const run = yield* Effect.fromOption(message.run).pipe(Effect.orDie)

      const event = new UserMessageCreated({
        ...Struct.pick(message, ['chatId', 'userId']),
        messageId: message.id,
      })
      const sent = yield* userMessages.send(event).pipe(failRunOnRefusal(run))
      const asked = new Message({ ...message, run: Option.some(sent) })
      if (!ChatState.isNew(chat)) return asked

      const initialized = new ChatInitialized({
        ...Struct.pick(message, ['chatId', 'userId']),
        messageId: message.id,
      })
      // A refusal settles nothing here: the ask goes on, the chat untitled.
      yield* initializations
        .send(initialized)
        .pipe(Effect.ignore({ log: 'Info', message: 'chat initialization skipped' }))
      return asked
    }, Effect.uninterruptible)

    const retry = Effect.fn('ChatMessager.retry')(function* (
      where: Types.Simplify<SetRequired<ChatWhere, 'userId'>>,
    ) {
      const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
      const run = yield* aggregates.retry(chat)

      const event = new MessageRetried({
        ...Struct.pick(run, ['chatId', 'userId']),
        messageId: run.userMessageId,
      })
      return yield* retries.send(event).pipe(failRunOnRefusal(run))
    }, Effect.uninterruptible)

    return { ask, retry }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)

  /** `ask` and `retry` of the Messager below, each after the user's two limits; its dependencies open. */
  static readonly layerWithUserLimitsNoDeps = Layer.effect(
    this,
    Effect.gen(function* () {
      const inner = yield* ChatMessager
      const usages = yield* UserLlmUsageLimiter
      const runs = yield* RunStore
      const limit = yield* UserRunLimit

      const ensureBelowLimits = Effect.fn('ChatMessager.ensureBelowLimits')(function* (
        userId: UserId,
      ) {
        yield* usages.ensureBelowLimit(userId)
        if (Option.isNone(limit)) return

        // Parallel asks may overshoot this count until a per-user lock guards it.
        const active = yield* runs.count({ userId, status: activeRunStatuses })

        yield* RunPolicy.ensureBelowLimit(active, { userId, limit: limit.value })
      })

      const ask = Effect.fnUntraced(function* (chat: Chat, text: string) {
        yield* ensureBelowLimits(chat.userId)
        return yield* inner.ask(chat, text)
      })

      const retry = Effect.fnUntraced(function* (
        where: Types.Simplify<SetRequired<ChatWhere, 'userId'>>,
      ) {
        yield* ensureBelowLimits(where.userId)
        return yield* inner.retry(where)
      })

      // No spread of `inner`: a command added later fails tsc here until it names its checks.
      return ChatMessager.of({ ask, retry })
    }),
  )

  /** The api's Messager, its only closed layer: no host asks past the user's limits. */
  static readonly layerWithUserLimits = this.layerWithUserLimitsNoDeps.pipe(
    Layer.provide(this.layerNoDeps),
    Layer.provide([
      ChatStore.layer,
      ChatAggregator.layer,
      UserLlmUsageLimiter.layer,
      RunStore.layer,
    ]),
  )
}
