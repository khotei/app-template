import { type Cause, Context, Effect, Layer, Option, pipe, Struct, type Types } from 'effect'

import { DbTransaction } from '@app-template/packages/db'

import type { AssistantReply } from '#chat/domain/assistant-reply/assistant-reply.model'
import { ChatPolicy } from '#chat/domain/chat/chat-policy'
import type { Chat, ChatContext, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { AskedMessage } from '#chat/domain/message/message.model'
import { RunMove } from '#chat/domain/run/run-move'
import { RunPolicy } from '#chat/domain/run/run-policy'
import {
  activeRunStatuses,
  type Run,
  type RunActiveError,
  type RunNotFoundError,
  type RunNotRetryableError,
  type RunStartedError,
} from '#chat/domain/run/run.model'
import { ChatStore } from '#chat/services/chat/chat-store.service'
import { MessageStore } from '#chat/services/message/message-store.service'
import { RunStore } from '#chat/services/run/run-store.service'

/** The user message a Run answers, by its id, in the chat `chatId` names, of the user `userId` names. */
export type AggregateChatWhere = Types.Simplify<Pick<Run, 'chatId' | 'userId' | 'userMessageId'>>

/** What a Run's end stores: the assistant's reply and, when its chat's context was cut, the cut. */
export type AggregateChatComplete = {
  readonly answered: AssistantReply
  readonly cut: Option.Option<ChatContext>
}

/**
 * The chat's aggregate, its messages and Runs, as its acts write them: each act checks its own rule
 * and commits its writes together, so no caller writes a message or a Run apart from it.
 */
export class ChatAggregator extends Context.Service<
  ChatAggregator,
  {
    /**
     * Stores the user's message `text` in `chat`, as its caller read it, with its queued Run,
     * returning the message holding it.
     */
    readonly createMessage: (
      chat: Chat,
      text: string,
    ) => Effect.Effect<AskedMessage, RunActiveError>
    /** Stores a new queued Run of the user message whose Run, `chat`'s newest, failed. */
    readonly retry: (chat: Chat) => Effect.Effect<Run, RunNotRetryableError>
    /** Starts the active Run of the user message `where` names. */
    readonly start: (
      where: AggregateChatWhere,
    ) => Effect.Effect<Run, RunNotFoundError | RunStartedError>
    /** Ends `started` `done` with its reply, the cut of its chat's context stored first. */
    readonly complete: (
      started: Run,
      completion: AggregateChatComplete,
    ) => Effect.Effect<void, ChatNotFoundError>
    /** Ends `run` `failed` with the full text of `cause`. */
    readonly fail: (run: Run, cause: Cause.Cause<unknown>) => Effect.Effect<Run>
  }
>()('@app-template/application/core/chat/services/chat/ChatAggregator', {
  make: Effect.gen(function* () {
    const chats = yield* ChatStore
    const messages = yield* MessageStore
    const runs = yield* RunStore
    const transaction = yield* DbTransaction

    // A Run settled meanwhile makes this write die.
    const fail = Effect.fn('ChatAggregator.fail')(function* (
      run: Run,
      cause: Cause.Cause<unknown>,
    ) {
      return yield* runs.update(run, yield* RunMove.fail(run, cause))
    })

    const createMessage = Effect.fn('ChatAggregator.createMessage')(function* (
      chat: Chat,
      text: string,
    ) {
      yield* ChatPolicy.ensureNoActiveRun(chat.run)

      /*
       * The message and its Run commit together, and alone: a Run that loses the race keeps no
       * message, and a send inside the transaction could be delivered before its Run commits.
       */
      return yield* Effect.gen(function* () {
        const message = yield* messages.create({
          chatId: chat.id,
          userId: chat.userId,
          text,
          author: 'user',
        })
        const run = yield* runs.create({
          ...Struct.pick(message, ['chatId', 'userId']),
          userMessageId: message.id,
          status: 'queued',
        })
        return new AskedMessage({ ...message, run })
      }).pipe(transaction.run)
    })

    const retry = Effect.fn('ChatAggregator.retry')(function* (chat: Chat) {
      const failed = yield* RunPolicy.ensureRetryable(chat.run)

      return yield* runs.create({
        ...Struct.pick(failed, ['chatId', 'userId', 'userMessageId']),
        status: 'queued',
      })
    })

    // A Run some worker started was left by a worker that died, so it fails as it is read.
    const start = Effect.fn('ChatAggregator.start')(function* (where: AggregateChatWhere) {
      const active = yield* runs.getOne({ ...where, status: activeRunStatuses })
      const queued = yield* RunPolicy.ensureUnstarted(active).pipe(
        Effect.onError((cause) => fail(active, cause)),
      )

      return yield* runs.update(queued, yield* RunMove.start(queued))
    })

    /**
     * One short transaction once the model has answered: the cut context and the reply are
     * written together or not at all, the reply first, as the Run names it; a Run another worker
     * settled meanwhile dies on its update, and the transaction takes the cut and the reply back.
     */
    const complete = Effect.fn('ChatAggregator.complete')(function* (
      started: Run,
      { answered: { text, usage }, cut }: AggregateChatComplete,
    ) {
      yield* pipe(
        cut,
        Option.map((context) =>
          chats.update(
            { context: Option.some(context) },
            { id: started.chatId, userId: started.userId },
          ),
        ),
        Effect.transposeOption,
      )
      const message = yield* messages.create({
        ...Struct.pick(started, ['chatId', 'userId']),
        text,
        author: 'assistant',
      })
      yield* runs.update(started, yield* RunMove.complete(started, message.id, usage))
    }, transaction.run)

    return { createMessage, retry, start, complete, fail }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ChatStore.layer, MessageStore.layer, RunStore.layer, DbTransaction.layer]),
  )
}
