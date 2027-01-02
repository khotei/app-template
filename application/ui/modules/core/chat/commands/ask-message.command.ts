import { Array as Arr, Effect, Option, Schema } from 'effect'
import { HttpApiClientError } from 'effect/http-api'
import { AsyncResult } from 'effect/reactivity'
import { Command, UiHttpApi } from 'effect/ui'

import { Api, askLimitErrors, ChatNotFoundError, RunActiveError } from '@app-template/api/rest'
import { ChatId, RunPolicy } from '@app-template/domain/chat'

import { ApiClient } from '#api-client'
import { MessageString } from '#chat/domain/message/message.util'
import { GetChat } from '#chat/queries/get-chat.query'
import { ListChats } from '#chat/queries/list-chats.query'
import { ListMessages } from '#chat/queries/list-messages.query'

/** A question not taken in a chat there is. */
export const AskRefusedError = Schema.Union([...askLimitErrors, ChatNotFoundError, RunActiveError])
export type AskRefusedError = typeof AskRefusedError.Type

/**
 * Asks in a chat and answers the messages held with the question the api took added, which the chat then
 * shows before it is read again. An ask that failed has the chat read at once, as one whose
 * answer was lost may have been taken.
 */
export class AskMessage extends Command.Service<AskMessage>()(
  '@app-template/application/ui/modules/core/chat/commands/AskMessage',
  {
    args: { chatId: ChatId, text: MessageString },
    error: UiHttpApi.schemas({ api: Api, endpoint: 'askMessage', group: 'chats' }).error,
    // `GetChat` whole, as its entries go by the time of a list, which an ask does not know. It is read
    // of a chat the list last read as awaited alone, whose own read then tells of the Run the ask
    // queued even where the list's fails. A chat it read as ended has no own read, and shows that Run
    // only once the list is read again.
    invalidates: ({ chatId }) => [ListMessages.entry({ chatId }), ListChats, GetChat],
    success: ListMessages.success,
    writes: (page, { chatId }) => [ListMessages.set({ chatId }, page)],
  },
) {
  static readonly layer = AskMessage.toLayer(
    Effect.gen(function* () {
      const { chats } = yield* ApiClient

      return Effect.fnUntraced(function* ({ chatId, text }) {
        const question = yield* chats
          .askMessage({ params: { chatId }, payload: { text } })
          .pipe(HttpApiClientError.wrap)
        // No wait follows an ended Run, and messages that came unread may be missing under the question.
        if (!RunPolicy.isActive(question.run)) yield* ListMessages.invalidate({ chatId })
        const read = yield* ListMessages.peek({ chatId })
        const page = AsyncResult.getOrElse(read, () => ({ items: [], nextCursor: Option.none() }))

        // A read that ended while the ask was out may hold the question already.
        return Arr.some(page.items, ({ id }) => id === question.id)
          ? page
          : { ...page, items: Arr.prepend(page.items, question) }
      })
    }),
  )
}
