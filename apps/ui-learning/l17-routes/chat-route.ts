import { Effect, Schema } from 'effect'
import { Route } from 'effect/ui'

import { ChatId } from '#ui-learning/api/chat.model'

/** The titles of the chats. An app reads them by a query, as in the twelfth lesson. */
export const chatTitles = {
  c1: 'Models',
  c2: 'Commands',
  c3: 'Layers',
} as const satisfies Record<ChatId, string>

/*
 * STEP 1. Every address of the app, as one union. Each page is a tag with typed `params` and
 * `search`, and the union reads an address into such a value and writes the value back. It is a
 * Schema too, so a route can stand in a Model and in an `effect/ui` message: STEP 3.
 *
 * ⚛️ The folder `app/chats/[chatId]/page.tsx`, `useParams()` that gives strings, and links written
 *    by hand as `/chats/${id}`. Here `ChatRoute.Chat.href({ params: { chatId: 'c9' } })` does not
 *    compile.
 * 🔬 `ui/Route.ts › union` picks the most exact match, in whatever order the routes stand. A param
 *    that its Schema refuses is no match, so `/chats/c9` goes on to `NotFound`.
 * ⚠️ The Schema knows the ids only while they are a closed set. With ids from a server any text is
 *    a `Chat`, and the page itself says that there is no such chat.
 * ⚠️ Keep the last route, `/*`. Without it an address that no route reads stops the mount, and the
 *    page stays empty.
 *
 * This file is apart from the component: both pages write links with `ChatRoute`, and the component
 * imports the pages.
 */
export const ChatRoute = Route.union({
  Chat: Route.make('/chats/:chatId', { params: { chatId: ChatId } }),
  /*
   * `?title=…`, the text of the search. `withDecodingDefaultKey` gives the value for an address
   * that has none, as an `Effect`, and `href` leaves the default out.
   * ⚠️ With `Schema.String` alone the address has to have `?title=`: `/` is then `NotFound`, and
   *    `ChatRoute.List.href()` does not compile.
   */
  List: Route.make('/', {
    search: { title: Schema.String.pipe(Schema.withDecodingDefaultKey(Effect.succeed(''))) },
  }),
  NotFound: Route.make('/*'),
})
