import { Array as Arr, Effect, Layer, Option, pipe, Schema, String as Str } from 'effect'
import { HttpClient, HttpClientResponse } from 'effect/http'
import { AsyncResult } from 'effect/reactivity'
import { Command, Component, UiHttpApi, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { ApiClient } from '#ui-learning/api/api.client'
import { PageHttpClientLayer } from '#ui-learning/api/api.layer'
import { Api, chatsPath } from '#ui-learning/api/chat.http'
import { ChatId } from '#ui-learning/api/chat.model'

/*
 * Server data: who fetches, polls and supplies the client?
 *
 *   type a title ─▶ Model ─▶ args ─300 ms─▶ SearchChats ─┬─▶ cache ─▶ h.queries ─▶ view
 *   pick a chat ──▶ Model ─▶ args ────────▶ GetChat ─────┘
 *                                            ↺ each second, until the reply is there
 *
 *   React Query                      here
 *   queryKey and queryFn             a class: its name, its args and an endpoint
 *   useQuery(…)                      a line in the component's `queries`
 *   enabled: false                   `args` returns `undefined`
 *   placeholderData: keepPrevious…   what happens by default; `dropPrevious` turns it off
 *   <Suspense fallback={…}>          a branch of the view, `onInitial`
 *   QueryClientProvider              nothing: each mounted page has a cache of its own
 *
 * Read this file from STEP 1 to STEP 7 and make the change at the end. The api it calls is in
 * `../api`: `chat.http.ts` says what can be asked, `chat-controller.service.ts` answers. The
 * markers and `ui/` are explained at the top of the first two lessons.
 *
 * The api lives in the page, so its calls never show in the browser's Network tab. The assistant
 * needs 20 seconds for its reply in "Layers", counted from the load: reload the page to see it
 * again. The first read of a chat fails on purpose. A save of this file reloads the page too: the
 * title and the chat you picked come back, and the first read fails again. If the page was out of
 * sight meanwhile, the chat is there as you return: STEP 2 says why.
 *
 * Run it from the repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l12-query
 *   make ui-learning-dev, then open `/l12-query` at the URL it prints; `/__workbench/` lists the
 *   cases
 */

/*
 * STEP 1. A query: one question the page can ask the api. Its args, its answer and its errors come
 * from the endpoint, so none of them is written here.
 *
 * ⚛️ A `queryKey` and a `queryFn`, which nothing keeps in step. Here the key is made of the
 *    name and the args.
 * 🔬 `ui/UiHttpApi.ts › QueryService`: the class describes the question, and `SearchChats.layer`, a
 *    recipe that comes with it, answers it through `ApiClient`.
 * ⚡ `staleTime` has no default. The same title within a minute is answered from the cache.
 */
export class SearchChats extends UiHttpApi.QueryService<SearchChats>()(
  '@app-template/apps/ui-learning/l12-query/SearchChats',
  { api: Api, client: ApiClient, endpoint: 'search', group: 'chats', staleTime: '1 minute' },
) {}

/*
 * STEP 2. A query that polls, and knows when to stop: while a Run, the work of answering one ask,
 * has no reply yet. The answer it is given is an `AsyncResult`, which STEP 6 explains.
 *
 * ⚛️ The function form of `refetchInterval`, or a `setInterval` in an effect with its cleanup.
 * 🔬 `ui/Query.ts › intervalMs` asks this function after each answer: a time is the wait until the
 *    next request, `undefined` is no request. `ui/Query.ts › paused` holds the poll while the tab
 *    is hidden or the browser offline.
 * ⚠️ A failure is an answer too, and ends the poll here. No timer asks again after it. A return to
 *    the tab does, or of the network: `ui/Query.ts › edgePass`.
 * ⚠️ `ui/Query.ts › isStale`: a chat read over a minute ago shows at once as it was, and is read
 *    again behind it. After 5 minutes off the page it is forgotten, and "Loading the chat…" shows.
 * 🧪 Return `'1 second'` always: "shows the reply once it comes, and then stops asking" fails, and
 *    so does "stops asking once a poll fails". On the page a chat that could not be read comes by
 *    itself a second later. In the devtools, under *Everything*, `FetchStarted` never ends.
 * 🧪 Delete `refetchInterval`: the same two fail. On the page "The assistant is replying…" stays.
 */
export class GetChat extends UiHttpApi.QueryService<GetChat>()(
  '@app-template/apps/ui-learning/l12-query/GetChat',
  {
    api: Api,
    client: ApiClient,
    endpoint: 'get',
    group: 'chats',
    refetchInterval: (result) =>
      AsyncResult.isSuccess(result) &&
      Arr.some(result.value.runs, (run) => Option.isNone(run.reply))
        ? '1 second'
        : undefined,
    staleTime: '1 minute',
  },
) {}

/*
 * STEP 3. "Try again": a Command that says the answers of `GetChat` are out of date.
 *
 * ⚛️ `refetch()`, handed to you by `useQuery`. There is none here: a click only sends
 *    `ClickedRetry`, and `update` asks for the work.
 * 🔬 `ui/Query.ts › invalidateEntry`: an entry that a component shows is fetched at once, any other
 *    one when it is next asked for. One on its way is dropped and asked again, so a click on
 *    "Trying again…" starts the 400 ms over.
 *
 * `Command.make` is the short form of the second lesson's `Command.Service`: its work needs only
 * the cache, which every page has, so there is no Layer to give.
 */
const RetryChat = Command.make(
  '@app-template/apps/ui-learning/l12-query/RetryChat',
  { args: {} },
  () => Effect.as(GetChat.invalidate(), Component.noop),
)

/*
 * STEP 4. The Model: what the user did, and nothing that was fetched.
 *
 * ⚛️ No `useEffect` that copies `data` into a `useState`.
 * ⚠️ A copy here would be a second truth: the poll changes the answer, and the copy stays.
 */
export const ChatFinderModel = Schema.Struct({
  chatId: Schema.Option(ChatId),
  title: Schema.String,
})

// `effect/ui`'s messages. None says that an answer came: the runtime draws the view by itself then.
export const ChatFinderMessage = UiSchema.TaggedEnum({
  ClickedChat: { chatId: ChatId },
  ClickedRetry: {},
  UpdatedTitle: { title: Schema.String },
})

const titleId = 'chat-finder-title'

/*
 * STEP 5. The component says which questions it shows, and with which args. It never fetches.
 *
 * ⚛️ `useQuery` in the body. Here `args` is a function of the Model: a new Model with other args is
 *    another question, and `update` below knows nothing of the api.
 * 🔬 `ui/internal/queryRun.ts › wouldFetch`: with other args the runtime first looks into the cache,
 *    and only a question that has to be fetched, or fetched again, waits for `debounce`.
 */
export const ChatFinderNoDeps = Html.component({
  message: ChatFinderMessage,
  model: ChatFinderModel,
  name: 'ChatFinder',
  queries: {
    chat: {
      // `undefined`, before a chat is picked, is no question at all.
      args: ({ model }) =>
        Option.getOrUndefined(Option.map(model.chatId, (chatId) => ({ params: { chatId } }))),
      /*
       * The old chat goes as soon as another one is picked.
       * 🧪 Delete this line: "takes the old chat away once another one is picked" fails. On the page
       *    read "Models", then pick "Commands": "Models" stays for 400 ms beside a marked
       *    "Commands".
       */
      dropPrevious: true,
      query: GetChat,
    },
    found: {
      args: ({ model }) => ({ query: { title: model.title } }),
      /*
       * ⚛️ `useDeferredValue`, or a debounced copy of the text. Here the box shows each letter at
       *    once, and only the request waits.
       * 🧪 Delete this line: "searches once the typing stops" fails. On the page type "layers",
       *    each key within 300 ms of the last: the devtools' *Everything* has a `FetchStarted` for
       *    each letter, and with the line one for the word.
       */
      debounce: '300 millis',
      query: SearchChats,
    },
  },
}).make({
  init: () => ({ chatId: Option.none(), title: '' }),

  update: {
    ClickedChat: ($, { chatId }) => $.evolve({ chatId: Option.some(chatId) }),
    ClickedRetry: ($) => $.run(RetryChat.make()),
    UpdatedTitle: ($, { title }) => $.evolve({ title }),
  },

  /*
   * STEP 6. The view reads `h.queries`: each is an `AsyncResult`, one of three, and `match` asks
   * for a branch for each.
   *
   * ⚛️ `<Suspense>` for the wait and an error boundary for the failure, both outside the component.
   *    Nothing is thrown here, and there is no `isLoading && …` to forget.
   * 🔬 `ui/internal/queries.ts › open` makes the result: other args keep the last good answer,
   *    `waiting`. With `dropPrevious`, or after a failure, they start from `Initial`.
   * ⚠️ `waiting` is true in each of the three while a request is on its way or held by `debounce`,
   *    a poll's too: a chat that greyed out on `waiting` would blink each second.
   * `apps/web` reads its query by `AsyncResult.builder`, which compiles with a branch left out.
   */
  view: (h, model) =>
    h.section.class('chat-finder').children(
      h.label.attr('for', titleId).children('Chat title'),
      h.input
        .attr('id', titleId)
        .value(model.title)
        .on('input', ({ value }) => ChatFinderMessage.UpdatedTitle({ title: value })),
      AsyncResult.match(h.queries.found, {
        onFailure: () =>
          h.p.attr('role', 'alert').children('The search failed. Change the title to try again.'),
        onInitial: () => h.p.children('Loading the chats…'),
        onSuccess: ({ value, waiting }) =>
          Arr.isReadonlyArrayEmpty(value)
            ? h.p.children(waiting ? 'Searching…' : 'No chat has this title.')
            : // The old list, greyed out by `[aria-busy='true']` until the new one is there.
              // ⚠️ It still takes a pick: type "lay", then Tab and Enter within 700 ms, and the
              //    page asks for "Models", which the new list no longer has.
              h.ul.attr('aria-busy', `${waiting}`).children(
                // ⚛️ `key`. Without it rows are paired by their place, and "Layers" loses the focus
                //    once it moves up to the first row.
                Arr.map(value, ({ id, title }) =>
                  h.li.key(id).children(
                    h.button
                      .attr('aria-current', `${Option.contains(model.chatId, id)}`)
                      .on('click', ChatFinderMessage.ClickedChat({ chatId: id }))
                      .children(title),
                  ),
                ),
              ),
      }),
      AsyncResult.match(h.queries.chat, {
        // ⚠️ Once the chat is there the button is gone, and nothing on the page has the focus.
        //    Moving it is work for a later lesson.
        onFailure: ({ waiting }) =>
          h.div
            .attr('role', 'alert')
            .children(
              h.p.children('This chat could not be read.'),
              h.button
                .on('click', ChatFinderMessage.ClickedRetry())
                .children(waiting ? 'Trying again…' : 'Try again'),
            ),
        // ⚠️ `Initial` is also a query with no args, and then `waiting` is false: React Query's
        //    `isPending` with `fetchStatus: 'idle'`.
        onInitial: ({ waiting }) =>
          h.p.children(waiting ? 'Loading the chat…' : 'Pick a chat to read it.'),
        onSuccess: ({ value }) =>
          h.article.children(
            h.h2.children(value.title),
            Arr.map(value.runs, ({ ask, reply }) =>
              h.div.children(
                h.p.class('chat-finder__ask').children(ask),
                h.p.children(Option.getOrElse(reply, () => 'The assistant is replying…')),
              ),
            ),
          ),
      }),
    ),
})

/*
 * STEP 7. Who supplies the client? A chain of Layers. `Layer.provide(B)` after A gives A what it
 * needs from B, and leaves B out of the result. `Layer.effect(X, …)` is the recipe that makes X by
 * running an Effect.
 *
 * ⚛️ An `axios` instance that the module imports, and a mock of that module in a test.
 * ⚛️ `yield* X`, for X the class of a service, is `useContext(X)`: it hands over what a Layer gave.
 *    `Context.Service` in `../api` makes such a class. Without its Layer the page does not compile.
 * 🔬 `ApiClient` knows the endpoints and sends nothing itself. It asks for an `HttpClient`,
 *    `repos/effect/packages/effect/src/http/HttpClient.ts › HttpClient`. The handlers in `../api`
 *    answer it here; an app with a server gives `FetchHttpClient.layer` in their place.
 * 🧪 Delete `Layer.provide(PageHttpClientLayer)`: the compiler refuses `main.ts` and the tests, as
 *    `HttpClient` is still asked for. The page stays empty, and the console names `HttpClient`.
 *
 * This Layer stands between the two, so that you meet a failure: it takes the `HttpClient` it is
 * given, and answers the first read of a chat with a 503.
 */
const FirstReadFailsLayer = Layer.effect(
  HttpClient.HttpClient,
  Effect.gen(function* () {
    let isFailing = true
    return HttpClient.transform(yield* HttpClient.HttpClient, (answer, request) => {
      if (!isFailing || !pipe(request.url, Str.includes(`${chatsPath}/`))) return answer
      isFailing = false
      return Effect.succeed(
        HttpClientResponse.fromWeb(request, new Response(null, { status: 503 })),
      )
    })
  }),
)

export const ChatFinderLayer = Layer.mergeAll(GetChat.layer, SearchChats.layer).pipe(
  Layer.provide(ApiClient.layer),
  Layer.provide(FirstReadFailsLayer),
  Layer.provide(PageHttpClientLayer),
)

export const ChatFinder = Component.provide(ChatFinderNoDeps, ChatFinderLayer)

/*
 * YOUR CHANGE. When a poll fails, the chat you were reading leaves the page. Keep it there, beside
 * the failure and its button. `AsyncResult.value(…)` hands back the last good answer as an
 * `Option`, from a failure too.
 *
 * Paste these tests at the end of `describe` in `__tests__/chat-finder.test.ts`, see them fail, and
 * make them pass:
 *
 *   it.effect('keeps the chat on the page when a poll fails', () =>
 *     Effect.gen(function* () {
 *       const play = yield* HtmlPlay.fromCase(ChatFinderCases.cut)
 *
 *       yield* TestClock.adjust('1400 millis')
 *
 *       yield* play.expect(alert).toHaveText('This chat could not be read.Try again')
 *       yield* play.expect(chat).toHaveText(/How does a Layer work\?/)
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 *   it.effect('keeps the chat on the page while the user tries again', () =>
 *     Effect.gen(function* () {
 *       const play = yield* HtmlPlay.fromCase(ChatFinderCases.cut)
 *       yield* TestClock.adjust('1400 millis')
 *
 *       yield* play.click(tryAgain)
 *
 *       yield* play.expect(alert).toHaveText('This chat could not be read.Trying again…')
 *       yield* play.expect(chat).toHaveText(/How does a Layer work\?/)
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 * It moves markup and writes little. The tests compare the alert's text whole, so the chat does not
 * go inside it: a screen reader would read all of it out with the failure. To see it, open
 * `/__workbench/ChatFinder/cut` and wait two seconds.
 */
