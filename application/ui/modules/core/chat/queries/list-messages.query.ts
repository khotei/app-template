import { Array as Arr, Effect, Option } from 'effect'
import { HttpApiClientError } from 'effect/http-api'
import { AsyncResult } from 'effect/reactivity'
import { Query, UiHttpApi } from 'effect/ui'

import { Api } from '@app-template/api/rest'
import { ChatId, type MessageId, RunPolicy } from '@app-template/domain/chat'

import { ApiClient } from '#api-client'

const { error, success } = UiHttpApi.schemas({ api: Api, endpoint: 'listMessages', group: 'chats' })
type MessagePage = typeof success.Type

/**
 * `read` with the held messages from its cursor on. None where that would keep one whose Run was
 * active, as no read would end it, or where the cursor names none under a held reply: a reply comes
 * only from a read, while under each question an ask added others may have come unread.
 */
const join = (held: MessagePage, read: MessagePage): Option.Option<MessagePage> =>
  read.nextCursor.pipe(
    Option.flatMap((cursor) => Arr.findFirstIndex(held.items, ({ id }) => id === cursor)),
    Option.filter((index) =>
      Arr.some(Arr.take(held.items, index), ({ author }) => author === 'assistant'),
    ),
    Option.map((index) => Arr.drop(held.items, index)),
    Option.filter((kept) => !Arr.some(kept, ({ run }) => RunPolicy.isActive(run))),
    Option.map((kept) => ({
      items: Arr.appendAll(read.items, kept),
      nextCursor: held.nextCursor,
    })),
  )

/** Whether `read` reaches down to the oldest message held. */
const isCovered = (held: MessagePage, read: MessagePage): boolean =>
  Option.exists(Arr.last(held.items), (oldest) =>
    Arr.some(read.items, ({ id }) => id === oldest.id),
  )

/**
 * The newest messages of a chat, the newest first, and the cursor of those before them. A read adds
 * to the ones read before it, page by page down to them, so none leaves the screen as new ones come,
 * unless they fill more than `maxPages`. While the page holds a started Run a read asks for that Run
 * alone, and for the messages once it has ended.
 */
export class ListMessages extends Query.Service<ListMessages>()(
  '@app-template/application/ui/modules/core/chat/queries/ListMessages',
  { args: { chatId: ChatId }, error, staleTime: 0, success },
) {
  /** How many pages one read asks for at most, down to the messages held. */
  static readonly maxPages = 5

  static readonly layer = ListMessages.toLayer(
    Effect.gen(function* () {
      const { chats } = yield* ApiClient

      const readPage = (chatId: ChatId, cursor: Option.Option<MessageId>) =>
        chats.listMessages({
          params: { chatId },
          query: Option.match(cursor, { onNone: () => ({}), onSome: (from) => ({ cursor: from }) }),
        })

      /** The newest messages, read page by page down to the held ones, at most `maxPages`. */
      const readDown = Effect.fnUntraced(function* (chatId: ChatId, held: MessagePage) {
        let read = yield* readPage(chatId, Option.none())
        for (const _ of Arr.range(2, ListMessages.maxPages)) {
          const joined = join(held, read)
          if (Option.isSome(joined)) return joined.value
          if (Option.isNone(read.nextCursor) || isCovered(held, read)) return read

          const { items, nextCursor } = yield* readPage(chatId, read.nextCursor)
          read = { items: Arr.appendAll(read.items, items), nextCursor }
        }
        return Option.getOrElse(join(held, read), () => read)
      })

      /**
       * Whether the Run the page holds as started is still active, asked of the api. False for a
       * queued one: an ask may have just added it, over messages that came unread.
       */
      const readIsAwaited = (chatId: ChatId, held: MessagePage) =>
        Option.match(
          Arr.findFirst(held.items, ({ run }) => RunPolicy.isStarted(run)),
          {
            onNone: () => Effect.succeed(false),
            onSome: ({ run }) =>
              chats.getRun({ params: { chatId, runId: run.id } }).pipe(
                Effect.map((current) => RunPolicy.isActive(current)),
                Effect.catchTag('RunNotFoundError', () => Effect.succeed(false)),
              ),
          },
        )

      const readAgain = Effect.fnUntraced(function* (chatId: ChatId, held: MessagePage) {
        const isAwaited = yield* readIsAwaited(chatId, held)
        return isAwaited ? held : yield* readDown(chatId, held)
      })

      return ({ chatId }: { readonly chatId: ChatId }) =>
        ListMessages.peek({ chatId }).pipe(
          Effect.flatMap((result) =>
            Option.match(AsyncResult.value(result), {
              onNone: () => readPage(chatId, Option.none()),
              onSome: (held) => readAgain(chatId, held),
            }),
          ),
          HttpApiClientError.wrap,
        )
    }),
  )
}
