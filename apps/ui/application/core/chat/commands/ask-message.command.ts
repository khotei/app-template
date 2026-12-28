import { Array as Arr, Effect, Layer, Option, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { Command } from 'effect/ui'

import { ApiError } from '@app-template/ui-kernel/api-client'
import { IdentityUnknownError } from '@app-template/ui/identity/domain'

import { AskRefusedError } from '#chat/domain/ask/ask.model'
import { ChatId } from '#chat/domain/chat/chat.util'
import { Message } from '#chat/domain/message/message.model'
import { MessageText } from '#chat/domain/message/message.util'
import { ChatRepository } from '#chat/infra/chat.repository'
import { ListMessages } from '#chat/queries/list-messages.query'

/**
 * Asks in a chat and answers its messages with the question the api took after them, which the chat
 * then shows before it is read again. An ask that failed has the chat read at once, as one whose
 * answer was lost may have been taken.
 */
export class AskMessage extends Command.Service<AskMessage>()(
  '@app-template/apps/ui/application/core/chat/commands/AskMessage',
  {
    args: { chatId: ChatId, text: MessageText },
    error: Schema.Union([ApiError, AskRefusedError, IdentityUnknownError]),
    invalidates: ({ chatId }) => [ListMessages.entry({ chatId })],
    success: Schema.Array(Message),
    writes: (messages, { chatId }) => [ListMessages.set({ chatId }, messages)],
  },
) {
  static readonly layerNoDeps = AskMessage.toLayer(
    Effect.gen(function* () {
      const { askMessage } = yield* ChatRepository

      return Effect.fnUntraced(function* (ask) {
        const question = yield* askMessage(ask)
        const read = yield* ListMessages.peek({ chatId: ask.chatId })

        // A read that ended while the ask was out may hold the question already.
        return Arr.unionWith(
          Option.getOrElse(AsyncResult.value(read), () => []),
          [question],
          (one, other) => one.id === other.id,
        )
      })
    }),
  )
  static readonly layer = AskMessage.layerNoDeps.pipe(Layer.provide(ChatRepository.layer))
}
