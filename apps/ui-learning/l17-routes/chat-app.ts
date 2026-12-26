import { Array as Arr, Match, pipe, Record, Schema, String as Str } from 'effect'
import { Command, Component, Head, Router, UiSchema } from 'effect/ui'
import { BrowserRouter, Html } from 'effect/ui/html'

import { ChatRoute, chatTitles } from '#ui-learning/l17-routes/chat-route'

/*
 * Routes: who owns the URL?
 *
 *   click on a link ──▶ the Router ──▶ address
 *                           └──ChangedRoute { route }──▶ Model ──▶ match ──▶ a page
 *   key in the search ──UpdatedTitle──▶ Router.replace ──▶ the Router, and on as above
 *
 * The Router owns it. The root keeps the route in its Model, the rest of the app gets it by props,
 * and whoever wants another address asks the Router for it.
 *
 *   Next.js                          here
 *   folders under `app/`             `Route.union`, a value                          STEP 1
 *   `lazy` and `<Suspense>`          `Component.lazy` and its `fallback`             STEP 2
 *   `usePathname()`                  `route` in the root's Model                     STEP 3
 *   `useSearchParams()`, `replace`   `route.search`, `Router.replace`                STEP 4, 5
 *   `metadata`                       `head`                                          STEP 5
 *   `<Link>`                         `h.a` with an `href`                            STEP 5
 *
 * Read `chat-route.ts` first, STEP 1, then this file from STEP 2 to STEP 6, then `chat-page.ts`,
 * STEP 7, and make the change at the end of this file. The markers and `ui/` are explained at the
 * top of the first two lessons.
 *
 * A save of any of the three files reloads the page, at the address you are at, and the draft on it
 * is lost: STEP 2 says why. On the site it reloads the site too, and the lesson starts again at its
 * list, so make your change with the lesson opened alone.
 *
 * Run it from the repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l17-routes
 *   make ui-learning-dev, then open `/l17-routes` at the URL it prints; `/__workbench/` lists the
 *   cases
 */

/*
 * STEP 2. A page whose code is loaded once it is first shown. The view calls it as any child, with
 * one option more, `fallback`: STEP 5.
 *
 * ⚛️ `lazy(() => import(…))` with a `<Suspense>` for the wait and an error boundary for a failure,
 *    both somewhere above. Here one `fallback` at the call gets both.
 * 🔬 `ui/internal/lazy.ts › make`: the code is loaded once for the document. A load that failed is
 *    tried again by the next page that needs it. Some browsers keep the failure until a reload.
 * ⚠️ One `import { ChatPage } from …` anywhere in the app, and the page's code is back in the first
 *    file the browser loads. A type is imported freely: it leaves no code.
 * ⚠️ After a reload no draft comes back into the first chat shown. Type into Models, click "All
 *    chats", reload the browser and press Back: the box is empty. The Router lets go of what it
 *    saved before this code has arrived: `ui/Router.ts › forgetRestoring`. A page imported the
 *    ordinary way gets its draft back. One that must not be lost is saved as it is typed, as in the
 *    fifteenth lesson.
 */
const ChatPage = Component.lazy('ChatPage', () =>
  import('#ui-learning/l17-routes/chat-page').then((module) => module.ChatPage),
)

/*
 * STEP 3. The route is in the Model, as any other fact, so every change of page is a row in the
 * devtools, `ChangedRoute`. Their *Everything* list has the page that came, `Mounted`, and the one
 * that left, `Unmounted`, right after it.
 *
 * ⚛️ `usePathname()` and `useSearchParams()`, called in any component, which then hangs on the
 *    address in a way its props don't show.
 * ⚠️ Nobody but `ChangedRoute` writes `route`. `$.evolve({ route: … })` in another row shows the
 *    other page, and the address stays.
 */
export const ChatAppModel = Schema.Struct({ route: ChatRoute })

export const ChatAppMessage = UiSchema.TaggedEnum({
  ChangedRoute: { route: ChatRoute },
  UpdatedTitle: { title: Schema.String },
})

const ChatAppDef = Html.component({
  message: ChatAppMessage,
  model: ChatAppModel,
  name: 'ChatApp',
  props: Schema.Struct({ route: ChatRoute }),
})

// The chats whose title holds the text, in any case, with no regard to spaces around it.
const findChats = (search: string) => {
  const wanted = pipe(search, Str.trim, Str.toLowerCase)
  return pipe(
    Record.collect(chatTitles, (id, title) => ({ id, title })),
    Arr.filter(({ title }) => pipe(title, Str.toLowerCase, Str.includes(wanted))),
  )
}

/*
 * STEP 4. The list with its search. The text of the box is in the address, and nowhere else: a
 * reload, a link sent to a friend and Back show the same list. So this page has no Model of its
 * own, and is a fragment, as in the tenth lesson. `ChatPage` has a draft, and is a component.
 *
 * ⚛️ `useSearchParams()` beside a `useState` for the box, and an effect that keeps the two alike.
 */
const ListPage = ChatAppDef.fragment((h, title: string) =>
  h.section.children(
    h.input
      .attr('placeholder', 'Search chats')
      .value(title)
      .on('input', ({ value }) => ChatAppMessage.UpdatedTitle({ title: value })),
    h.ul.children(
      Arr.map(findChats(title), (chat) =>
        h.li.children(
          h.a
            .attr('href', ChatRoute.Chat.href({ params: { chatId: chat.id } }))
            .children(chat.title),
        ),
      ),
    ),
  ),
)

export const ChatApp = ChatAppDef.make({
  /*
   * STEP 5. `head`: what goes into the document's `<head>`, a function of the Model as the view is.
   *
   * ⚛️ `metadata` and `generateMetadata`, or `<title>` in a component.
   * 🔬 `ui/Head.ts › merge`: a component's `head` wins over its parent's. So a title that a query
   *    brings is set by the page, and this one stands until then.
   * After a change of page a screen reader is told this title, and the focus goes back to the top
   * of the page, as after a load: `ui/html/BrowserRouter.ts › resetFocus`.
   */
  head: ({ model }) => [
    Head.title(
      ChatRoute.match(model.route, {
        Chat: ({ params }) => chatTitles[params.chatId],
        List: () => 'Chats',
        NotFound: () => 'No such page',
      }),
    ),
  ],

  // The first route comes by props, read from the Router by `Router.props` in `main.ts`.
  init: ($) => ({ route: $.props.route }),

  /*
   * Each later one comes by this Subscription: a link, Back, and the Router's Commands below.
   *
   * ⚛️ A listener for `popstate`, and React's Router as a Context provider around the app.
   * 🔬 `ui/Router.ts › subscription`: the route given to it is the one already held, and is not
   *    sent again.
   * 🧪 Return `[]` here: "starts another chat with an empty draft", "brings the draft of a chat back
   *    with Back" and "writes the search into the address" fail. On the page click "Commands": the
   *    address changes, and the list stays.
   */
  subscriptions: ({ model }) => [
    Router.subscription(ChatRoute, model.route, (route) => ChatAppMessage.ChangedRoute({ route })),
  ],

  update: {
    ChangedRoute: ($, { route }) => $.evolve({ route }),
    /*
     * The new route comes back as `ChangedRoute`, so this row leaves the Model alone. The Command
     * has nothing more to say, and `Command.asNoop` ends it with no `effect/ui` message.
     *
     * ⚛️ `router.replace(…)`, which answers later, so the box has a `useState` as well. Here the
     *    letter, the route and the list are one render.
     * ⚡ The browser refuses too many writes, so the address bar gets the latest text once in 200
     *    ms: `ui/html/BrowserRouter.ts › replaceInterval`. The route waits for nothing.
     * ⚠️ `ChatRoute.List({ search: … })` is the whole search. With a second field in it, such as a
     *    page number, `Router.patchSearch` writes one and keeps the others.
     * 🧪 Write `Router.push`: "adds nothing to the history while the user types" fails. On the page
     *    type "lay", and press Back: it says "la".
     */
    UpdatedTitle: ($, { title }) =>
      $.run(Router.replace(ChatRoute, ChatRoute.List({ search: { title } })).pipe(Command.asNoop)),
  },

  /*
   * What stands around `match` is the layout, and stays while the pages change.
   *
   * ⚛️ `layout.tsx` with its `children`, and `<Link>`.
   * 🔬 A link is an `<a>`. The Router hears a click on any that one of the routes reads, and moves
   *    without a load: `ui/html/BrowserRouter.ts › onClick`. A click with Cmd is the browser's.
   * ⚠️ No test sees the CSS, nor the words for a page that could not be loaded. To see them, open
   *    the list, stop the server, and click a chat.
   */
  view: (h, { route }) =>
    h.div.class('chat-app').children(
      h.header.children(h.a.attr('href', ChatRoute.List.href()).children('All chats')),
      // A branch for each route: without one `make typecheck` stops here.
      ChatRoute.match(route, {
        Chat: ({ params }) =>
          ChatPage(h, {
            /*
             * `result` is the twelfth lesson's `AsyncResult` without `Success`: the page itself is
             * then here. A branch left out does not compile.
             * ⚠️ `Failure` is also a page file that throws as it loads, with a silent console, and
             *    a page that throws in its view, with the error in the console. To read either
             *    here, write `Failure: ({ cause }) => Cause.pretty(cause)` for a moment.
             */
            fallback: (result) =>
              h.p.children(
                Match.valueTags(result, {
                  Failure: () => 'The page could not be loaded.',
                  Initial: () => 'Loading…',
                }),
              ),
            /*
             * ⚛️ `key={chatId}`, for the same reason: another chat is another page.
             * 🧪 Delete this line: "starts another chat with an empty draft" and "brings the draft
             *    of a chat back with Back" fail. On the page type into Models and open Commands:
             *    the draft came along.
             */
            key: params.chatId,
            props: params,
          }),
        List: ({ search }) => ListPage(h, search.title),
        NotFound: () => h.p.children('No page has this address.'),
      }),
    ),
})

// The addresses of STEP 1 begin after this folder. `main.ts` does not compile with another one.
export const chatAppFolder = 'l17-routes'

/*
 * STEP 6. The Router itself, a Layer that `main.ts` gives to the mount, as only the page has an
 * address. A test and the workbench give `Router.memory`, with no browser under it.
 *
 * ⚛️ `<BrowserRouter basename="/l17-routes">`.
 * ⚠️ One for a document: a second one's page stays empty, and the console says nothing.
 *    Without any, `make typecheck` stops at the end of `main.ts`.
 * ⚠️ In the workbench nobody hears a click on a link, so the browser follows it out of the
 *    workbench: a chat's link leads to the site, which says "No lesson has this address".
 * 🧪 Delete `base: …`: no test fails. On the page the list is gone, "No page has this address."
 */
export const ChatRouterLayer = BrowserRouter.layer({
  base: `/${chatAppFolder}`,
  routes: ChatRoute,
})

/*
 * YOUR CHANGE. Enter in the search box opens the first chat found, and Back returns to the search.
 * With no chat found, Enter does nothing.
 *
 * Paste these tests at the end of `describe` in `__tests__/chat-app.test.ts`, see them fail, and
 * make them pass:
 *
 *   it.effect('opens the first chat found by Enter', () =>
 *     Effect.gen(function* () {
 *       const router = yield* Router.Router
 *       const play = yield* playApp
 *
 *       yield* play.submit(search)
 *
 *       assert.strictEqual(router.location().url, '/chats/c2')
 *     }).pipe(Effect.provide(layerChatAppTest('/?title=a'))),
 *   )
 *
 *   it.effect('leads back from a chat opened by Enter to its search', () =>
 *     Effect.gen(function* () {
 *       const router = yield* Router.Router
 *       const play = yield* playApp
 *       yield* play.submit(search)
 *       yield* play.expect(HtmlLocator.role('heading')).toHaveText('Layers')
 *
 *       yield* router.back
 *
 *       yield* play.expect(search).toHaveValue('lay')
 *     }).pipe(Effect.provide(layerChatAppTest('/?title=lay'))),
 *   )
 *
 *   it.effect('stays on the list when Enter finds no chat', () =>
 *     Effect.gen(function* () {
 *       const router = yield* Router.Router
 *       const play = yield* playApp
 *
 *       yield* play.submit(search)
 *
 *       assert.strictEqual(router.location().url, '/?title=zzz')
 *     }).pipe(Effect.provide(layerChatAppTest('/?title=zzz'))),
 *   )
 *
 * `play.submit` is Enter in a field of a form, so the box goes into an `h.form` that listens for
 * `submit`, as in the tenth lesson. The rest is one `effect/ui` message with the title, and its
 * row: `Arr.head(…)` gives the first chat found, or none, as an `Option`. `Router.push` takes the
 * same arguments as `Router.replace`. With the box empty every chat is found, and Enter opens
 * Models.
 */
