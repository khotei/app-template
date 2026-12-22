import { Context, Effect, Layer, type Types } from 'effect'

import { UserLlmUsageMeter } from '@app-template/application/usage'
import { DbTransaction } from '@app-template/packages/db'

import type { ActiveRun, RunNotFoundError, RunStartedError } from '#chat/domain/run/run.model'
import { ChatAssistant } from '#chat/infra/adapters/chat-assistant.llm'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { ChatContextBuilder } from '#chat/use-cases/reply-to-message/chat-context-builder'
import { ChatContextTokensLimit } from '#chat/use-cases/reply-to-message/chat-context-tokens-limit'

/**
 * The user message a reply answers, by its id, in the chat `chatId` names, of the user `userId`
 * names.
 */
export type ReplyMessageWhere = Types.Simplify<
  Pick<ActiveRun, 'chatId' | 'userId' | 'userMessageId'>
>

/** The assistant's failures, named through it, as a service imports no part of the kernel that calls out. */
type ChatAssistantError = Effect.Error<ReturnType<ChatAssistant['Service']['reply']>>

/** The assistant replies to a user's message through its active Run. */
export class ReplyToMessageUseCase extends Context.Service<
  ReplyToMessageUseCase,
  {
    /**
     * Replies to the user's message `where` names through its active Run, which ends `completed`
     * with the assistant's message, its chat's context cut first when the reply passes its limit,
     * or `failed` with the full text of what ended it, no reply stored: a summary that fails, an
     * interrupt and `RunStartedError`, for a Run some worker started, included. A message with no
     * active Run in that chat of that user fails `RunNotFoundError`, unwritten.
     */
    readonly reply: (
      where: ReplyMessageWhere,
    ) => Effect.Effect<void, ChatAssistantError | RunNotFoundError | RunStartedError>
  }
>()('@app-template/application/core/chat/use-cases/reply-to-message/ReplyToMessageUseCase', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const messages = yield* MessageRepository
    const runs = yield* RunRepository
    const transaction = yield* DbTransaction
    const contexts = yield* ChatContextBuilder
    const assistant = yield* ChatAssistant
    const meter = yield* UserLlmUsageMeter
    const chatContextTokensLimit = yield* ChatContextTokensLimit

    /**
     * Uninterruptible but for the model's calls: an interrupt that lands while the Run starts waits
     * for it, so the Run it started is always there to fail and never stays `started`, and one
     * that lands while the Run's end is written waits for the commit.
     */
    const reply = Effect.fn('ReplyToMessageUseCase.reply')(function* (where: ReplyMessageWhere) {
      return yield* Effect.die([
        'todo',
        where,
        chats,
        messages,
        runs,
        transaction,
        contexts,
        assistant,
        meter,
        chatContextTokensLimit,
      ])
    }, Effect.uninterruptible)

    return { reply }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([
      ChatContextBuilder.layer,
      ChatRepository.layer,
      MessageRepository.layer,
      RunRepository.layer,
      DbTransaction.layer,
      UserLlmUsageMeter.layer,
    ]),
  )
}
