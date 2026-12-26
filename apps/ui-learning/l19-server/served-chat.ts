import { Array as Arr, Option, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { Component, Route, UiHttpApi, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { ApiClient } from '#ui-learning/api/api.client'
import { Api } from '#ui-learning/api/chat.http'

/*
 * A page from the server: what is in the first HTML, and what does the browser adopt?
 *
 *   server    ServedChat ─▶ GetChat ─400 ms─▶ view ─▶ HTML + state, in one answer
 *   browser   state ─▶ the same Model and chat ─▶ view, over the nodes that are there
 *             OtherChats ─▶ SearchChats ─▶ the list, which the server never asked for
 *
 *   Next.js                           here
 *   an async server component         a line in `queries`; the server waits for its answer
 *   'use client'                      nothing: every component runs on both sides
 *   dynamic(…, { ssr: false })        `Component.provide(…, { server: false })`
 *   the payload in the page's script  the state, one JSON in the page
 *   hydrateRoot(…)                    `HtmlHydrate.hydrate(…)`
 *
 * Read STEP 1 to STEP 3 here, STEP 4 in `served-chat.layer.ts` and STEP 5 in `browser/main.ts`,
 * then make the change at the end of this file. The markers and `ui/` are explained at the top of
 * the first two lessons.
 *
 * The lesson has a server of its own, so `make ui-learning-dev` does not open it. Run it from the
 * repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l19-server
 *   make ui-learning-server-dev, then open `/l19-server` at the URL it prints. The browser's "View
 *   Page Source" shows what the server sent, and its Network tab what the page then asked for
 *
 * A save of this file reloads the page, and an open reply stays open. The page is then built anew
 * from the Model it kept: it adopts nothing, and asks for the chat too. The browser's own reload
 * shows the server's answer again. The first time it starts, Vite may reload the page once in the
 * same way.
 */

/*
 * STEP 1. The page's one route, and two queries. The server draws a page for a path that a route
 * names, and answers any other path with a 404, `/` too.
 *
 * ⚛️ `app/page.tsx`, and an `await fetch(…)` that has to stand in a server component. A query here
 *    does not say where it runs. It asks for `ApiClient`, and each side gives it one of its own.
 *    Unlike a server component, this file goes to the browser too: what only the server may hold
 *    stands in the Layer that the server gives, in STEP 4.
 * ⚡ React Query reads a stale answer again as the page hydrates, so it wants a `staleTime` above
 *    zero there. Here the browser does not, whatever the `staleTime`.
 */
export const ServedChatRoute = Route.union({ Chat: Route.make('/l19-server') })

export class GetChat extends UiHttpApi.QueryService<GetChat>()(
  '@app-template/apps/ui-learning/l19-server/GetChat',
  { api: Api, client: ApiClient, endpoint: 'get', group: 'chats', staleTime: '1 minute' },
) {}

export class SearchChats extends UiHttpApi.QueryService<SearchChats>()(
  '@app-template/apps/ui-learning/l19-server/SearchChats',
  { api: Api, client: ApiClient, endpoint: 'search', group: 'chats', staleTime: '1 minute' },
) {}

const OtherChatsNoDeps = Html.component({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'OtherChats',
  queries: { found: { args: () => ({ query: { title: '' } }), query: SearchChats } },
}).make({
  init: () => ({}),

  update: ($) => $.model,

  view: (h) =>
    AsyncResult.match(h.queries.found, {
      onFailure: () => h.p.attr('role', 'alert').children('The chats could not be read.'),
      onInitial: () => h.p.children('Loading the chats…'),
      onSuccess: ({ value }) => h.ul.children(Arr.map(value, ({ title }) => h.li.children(title))),
    }),
})

/*
 * STEP 2. A part left to the browser. The server never builds the Layer given here.
 *
 * ⚛️ `dynamic(() => import('./other-chats'), { ssr: false })`.
 * 🔬 `ui/internal/layerRun.ts › boot`: the server puts such a component on a list, `~deferred` in
 *    the state. The browser adopts nothing of it, and builds it as on a page with no server.
 * ⚠️ The server still runs its `init` and its `view`, with a query that has no answer: "Loading the
 *    chats…" is in the first HTML. So `window` in this view fails on the server, which then draws
 *    the `fallback` that the parent gave, and nothing where it gave none, as here. The terminal
 *    of `make` names the error; the browser says nothing.
 * 🧪 Delete `, { server: false }` below: "leaves the list of chats to the browser", "adopts the
 *    page that the server drew" and "asks in the browser for the list alone" fail. On the page the
 *    list is in the page's source, and the Network tab has no `chats?title=`.
 */
export const OtherChats = Component.provide(OtherChatsNoDeps, SearchChats.layer, { server: false })

export const ServedChatMessage = UiSchema.TaggedEnum({ ClickedReply: {} })

/*
 * STEP 3. The page. The server sends its HTML and a state: the Model of each component that it
 * finished, and the answer of each query. In the browser the Model and the chat come from that
 * state, `view` runs again, and what it says is matched with the nodes that are there.
 *
 * ⚛️ `useState(() => Math.random())` starts with two values, one a side. Here the browser takes the
 *    server's Model, whatever its own `init` says.
 * 🔬 `ui/html/HtmlHydrate.ts › adopt`. The comments in the page's source, `<!--[/ServedChat-->`,
 *    tell where the nodes of a component begin: `ui/html/internal/markers.ts › open`.
 * ⚠️ The state is in the page's source, for anyone to read: an answer goes whole, with the reply
 *    that nobody has opened yet. A secret has no place in a query.
 * ⚠️ A failure is an answer too. Where the server could not read the chat, its HTML says "This chat
 *    could not be read.", and the browser does not ask again as it adopts the page. The server
 *    answers 200 and logs nothing. `status`, an option of `layerHttp` in STEP 4, can say another,
 *    but the `rendered.failures` that it is given lists what threw, not a query's typed failure.
 * ⚠️ Before the browser's code runs the button is only drawn, and a click on it is lost. To see it,
 *    tick "Disable cache" and pick "Fast 4G" in the Network tab, reload, and click while the page
 *    says "Loading the chats…". That takes some 20 seconds here, as Vite sends the code unbundled.
 */
export const ServedChatNoDeps = Html.component({
  message: ServedChatMessage,
  model: Schema.Struct({ isReplyOpen: Schema.Boolean }),
  name: 'ServedChat',
  // `layerHttp`, in STEP 4, takes only a page with a `route`, whether or not its view reads it.
  props: Schema.Struct({ route: ServedChatRoute }),
  queries: { chat: { args: () => ({ params: { chatId: 'c1' as const } }), query: GetChat } },
}).make({
  init: () => ({ isReplyOpen: false }),

  update: { ClickedReply: ($) => $.evolve({ isReplyOpen: (isReplyOpen) => !isReplyOpen }) },

  /*
   * ⚠️ `view` has to say the same on both sides, so it reads no clock, no `window` and no chance.
   *    What differs is drawn again in the browser, and the console says nothing.
   * 🧪 Under the `h1` add `h.p.children(`${Math.random()}`),`: "adopts the page that the server
   *    drew" fails, with the two tests after it. On the page the number is not the one in the
   *    page's source.
   */
  view: (h, model) =>
    h.article.class('served-chat').children(
      AsyncResult.match(h.queries.chat, {
        onFailure: () => h.p.attr('role', 'alert').children('This chat could not be read.'),
        onInitial: () => h.p.children('Loading the chat…'),
        onSuccess: ({ value }) =>
          h.section.children(
            h.h1.children(value.title),
            h.button
              .attr('aria-expanded', `${model.isReplyOpen}`)
              .on('click', ServedChatMessage.ClickedReply())
              .children(model.isReplyOpen ? 'Hide the reply' : 'Show the reply'),
            Arr.map(value.runs, ({ ask, reply }) =>
              h.div.children(
                h.p.class('served-chat__ask').children(ask),
                model.isReplyOpen ? h.p.children(Option.getOrNull(reply)) : null,
              ),
            ),
          ),
      }),
      OtherChats(h, {}),
    ),
})

export const ServedChat = Component.provide(ServedChatNoDeps, GetChat.layer)

/*
 * YOUR CHANGE. The browser's tab says "Learning effect/ui", whatever the page shows. Name it after
 * the chat, in the first HTML, where a search engine reads it. While there is no chat to name, the
 * tab says "Chat".
 *
 * `head` stands beside `view`, is given `{ queries }` among others, and returns a list:
 * `[Head.title('…')]`, `Head` from `effect/ui`.
 *
 * Paste the first test at the end of `describe` in `__tests__/served-chat.layer.test.ts`, the
 * second in `__tests__/served-chat.test.ts`, see them fail, and make them pass:
 *
 *   it.effect('names the page after its chat, once', () =>
 *     Effect.gen(function* () {
 *       const html = yield* get('/l19-server')
 *
 *       const titles = html.match(/<title.*?<\/title>/g)
 *       assert.deepStrictEqual(titles, ['<title data-eui>Models</title>'])
 *     }),
 *   )
 *
 *   it.effect.each(['start', 'unavailable'] as const)('names the page Chat: %s', (name) =>
 *     Effect.gen(function* () {
 *       const play = yield* HtmlPlay.fromCase(ServedChatCases[name])
 *
 *       assert.strictEqual(play.root.head().title, 'Chat')
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 * With `head` alone the first test finds two titles: the page's `index.html` has one of its own.
 * The library marks what `head` wrote with `data-eui`.
 */
