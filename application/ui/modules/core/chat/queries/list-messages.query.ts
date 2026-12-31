import { Array as Arr, Effect, Option } from 'effect'
import { HttpApiClientError } from 'effect/http-api'
import { AsyncResult } from 'effect/reactivity'
import { Query, UiHttpApi } from 'effect/ui'

import { Api } from '@app-template/api/rest'
import { ChatId, RunPolicy } from '@app-template/domain/chat'

import { ApiClient } from '#api-client'

const { error, success } = UiHttpApi.schemas({ api: Api, endpoint: 'listMessages', group: 'chats' })
type MessagePage = typeof success.Type

/**
 * `newest` with the held messages from its cursor on. `newest` alone where that would keep one whose
 * Run was active, as no read would end it, and where the cursor names none under a held reply: a
 * reply comes only from a read, while under each question an ask added others may have come unread.
 */
const extend = (held: MessagePage, newest: MessagePage): MessagePage =>
  newest.nextCursor.pipe(
    Option.flatMap((cursor) => Arr.findFirstIndex(held.items, ({ id }) => id === cursor)),
    Option.filter((index) =>
      Arr.some(Arr.take(held.items, index), ({ author }) => author === 'assistant'),
    ),
    Option.map((index) => Arr.drop(held.items, index)),
    Option.filter((kept) => !Arr.some(kept, ({ run }) => RunPolicy.isActive(run))),
    Option.match({
      onNone: () => newest,
      onSome: (kept) => ({
        items: Arr.appendAll(newest.items, kept),
        nextCursor: held.nextCursor,
      }),
    }),
  )

/**
 * The newest messages of a chat, the newest first, and the cursor of those before them. A read adds
 * to the ones read before it, so none leaves the screen as new ones come, unless a whole page of new
 * ones came at once.
 */
export class ListMessages extends Query.Service<ListMessages>()(
  '@app-template/application/ui/modules/core/chat/queries/ListMessages',
  { args: { chatId: ChatId }, error, staleTime: 0, success },
) {
  static readonly layer = ListMessages.toLayer(
    Effect.gen(function* () {
      const { chats } = yield* ApiClient

      return ({ chatId }: { readonly chatId: ChatId }) =>
        chats.listMessages({ params: { chatId }, query: {} }).pipe(
          HttpApiClientError.wrap,
          Effect.zipWith(ListMessages.peek({ chatId }), (newest, held) =>
            Option.match(AsyncResult.value(held), {
              onNone: () => newest,
              onSome: (page) => extend(page, newest),
            }),
          ),
        )
    }),
  )
}
