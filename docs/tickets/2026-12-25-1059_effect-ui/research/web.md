# The browser, routing and the server: effect-ui, stage 1 research

Tree: `/Users/v/lab/app-template/.claude/worktrees/effect-ui` at `49d79405da`, `effect` 4.2.1; paths are relative to it.
Method: one `researcher` (`opus high`) read the area; a second (`opus medium`) tried to refute each claim, and its verdict stands in brackets. A corrected claim reads as its correction, with the first wording under it. Workflow run `wf_aa7a2e89-23d`, 2026-12-25.

## Summary

Effect UI has one root per page, mounted (BrowserHost.mount) or hydrated (HtmlHydrate.hydrate) as a Layer. Routing is a flat, typed Route.union with no file routes and no nested layouts. The current route sits in the root's Model, arrives as a message, and `match` picks the page; layouts are ordinary view functions. Links are plain anchors that BrowserRouter intercepts. Guards are pure functions in `update`. Page data comes from each component's `queries`, prefetched by Router.prefetch. Code splitting is Component.lazy.

The server renders the same component to one string, waiting up to a time budget for queries, and sends HTML, head tags and a JSON state. The browser adopts the DOM, Models and query results. There is no streaming, no server components and no server actions. Head entries are declared per component. Imperative DOM work goes in a Mount, page-wide events in Subscriptions, and canvas, SVG and custom elements have typed builders.

## Claims

- **web-1** [confirmed] Routes are declared in one flat Route.union of tags to Route.make(path, { params, search }). The union is itself a Schema.TaggedUnion, so a route value { _tag, params, search } can be a props or Model field.
  - Evidence: repos/effect/packages/effect/src/ui/Route.ts:2-9, :462, :1024; repos/effect/ai-docs/src/90_ui/fixtures/routes.ts:16-37
  - React: Next's app/ folder tree or React Router's route objects. The analogy breaks: no file convention and no tree, only one exhaustive typed value.
- **web-2** [confirmed] Params and search are decoded and printed by Schemas. A missing Schema for a :name param is a compile error. A param that fails to decode falls through to the next route; a required search field that fails gives the catch-all; an optional or defaulted search field that fails is dropped and named in `invalid`.
  - Evidence: repos/effect/packages/effect/src/ui/Route.ts:17-20, :30-40, :443-450; experiment at effect 4.2.1: '/people/ada' resolved to the String route, '/people/1?page=abc&x=1' to page 1 with invalid ['page']
  - React: useParams and useSearchParams, which give strings. Here the values are already typed and validated.
- **web-3** [confirmed] The root's Model holds the route. Router.props(AppRoute) supplies the first one, and Router.subscription turns every later change into a message for `update`.
  - Evidence: repos/effect/packages/effect/src/ui/Router.ts:15-22, :1025, :1124; repos/effect/ai-docs/src/90_ui/fixtures/App.ts:30-50
  - React: useRouter / usePathname read from context anywhere. Here pages get the route as props from the root; there is no hook.
- **web-4** [confirmed] There are no nested routes or layout files. A page is chosen by the union's exhaustive `match`; a layout is a view function that takes children; a section is a typed `subset` of the union.
  - Evidence: repos/effect/packages/effect/src/ui/Route.ts:2 ('a flat union of routes'), :302-305; repos/effect/examples/ui/auth/src/components/LoggedInLayout.ts:24-53; repos/effect/examples/ui/auth/src/App.ts:205-221; `git grep -n -i nest` over Route.ts and Router.ts printed no lines
  - React: layout.tsx and <Outlet/>. A layout keeps its state because it stays in the same place in the root's view, not because a router preserves it.
- **web-5** [confirmed] A page's identity is its `key`. The guides key by AppRoute.printPath(route): a new path mounts a fresh page, while a search-only change updates it in place. Keying by `print` would remount on every keystroke of a URL-bound field.
  - Evidence: repos/effect/packages/effect/src/ui/Router.ts:24-29, :577-578; repos/effect/ai-docs/src/90_ui/fixtures/App.ts:65-83
  - React: React's key, or Next's template.tsx against layout.tsx.
- **web-6** [confirmed] There is no Link component. A link is h.a with AppRoute.X.href(...). BrowserRouter intercepts a click only when the routes parse the href and there is no modifier key, `target` or `download`; rel="external" forces a full load. Same-window GET forms are intercepted too.
  - Evidence: repos/effect/packages/effect/src/ui/html/BrowserRouter.ts:12-21; repos/effect/packages/effect/src/ui/Route.ts:341-345
  - React: next/link. The analogy breaks: the anchor stays plain HTML and the Router listens on the document.
- **web-7** [confirmed] Navigation from code is a Command returned from `update`: Router.navigable(AppRoute).X.push() / .replace(), Router.push / replace for a runtime route, plus Back, Forward and Load. The outcome is 'navigated' or 'blocked', and the new route returns through the subscription.
  - Evidence: repos/effect/packages/effect/src/ui/Router.ts:151, :396, :419, :494, :627, :646, :666; repos/effect/ai-docs/src/90_ui/fixtures/App.ts:38-42
  - React: router.push(). It is a described effect that a test can assert on, not an imperative call in a handler.
- **web-8** [confirmed] URL state lives in the search params alone. Router.patchSearch writes some fields, replaces the history entry by default, and is quiet (no announcement, no focus move). Browser history writes for same-page replaces are throttled to one per 200 ms while the route itself changes at once.
  - Evidence: repos/effect/packages/effect/src/ui/Router.ts:555-579, :602-616; repos/effect/packages/effect/src/ui/html/BrowserRouter.ts:128-135, :201-205; repos/effect/ai-docs/src/90_ui/fixtures/pages/search/SearchPage.ts:47-75
  - React: useSearchParams with router.replace, or the nuqs library. No startTransition is needed to keep the input responsive to the route change.
- **web-9** [confirmed] There is no guard API for access. The auth example computes a guarded Model with a pure function from route and session in `init` and `ChangedRoute`, then runs Router.replace when it differs. The Model union LoggedOut | LoggedIn makes a wrong page unrepresentable.
  - Evidence: repos/effect/examples/ui/auth/src/App.ts:14-37, :109-137; subsets in repos/effect/examples/ui/auth/src/routes.ts:12-20
  - React: Next middleware / redirect() in a layout, or a <RequireAuth> wrapper. This is client logic, so the server API must still check access.
- **web-10** [confirmed] Leaving a page is guarded by a Subscription: Router.blocked(key, f?) is held while `subscriptions` returns it. `f` reports the stopped attempt, and Router.Retry runs it after the user confirms. BrowserRouter also asks for the browser's unload warning unless warnOnUnload is false.
  - Evidence: repos/effect/packages/effect/src/ui/Router.ts:804-835, :890, :718; repos/effect/packages/effect/src/ui/html/BrowserRouter.ts:179-184
  - React: React Router's useBlocker.
- **web-11** [confirmed] Data per route has no loader. Each page component declares `queries`. Router.prefetch, returned from `subscriptions`, maps every route to Router.page(Component, props), and the runtime fetches what those pages would watch on link intent (50 ms hover or focus, at once on touch) and on push.
  - Evidence: repos/effect/packages/effect/src/ui/Router.ts:1444-1492, :1537; repos/effect/packages/effect/src/ui/html/BrowserRouter.ts:125-126, :197-199
  - React: React Router loaders, or TanStack Query prefetch on hover. Navigation doesn't wait for the data by default.
- **web-12** [confirmed] Keeping the old page visible until the next one's data is ready is opt-in: the root holds { route, next }, runs Router.awaitPrefetch with an optional timeout, and returns Router.unsettled while waiting. That defers scroll, focus and announcement.
  - Evidence: repos/effect/packages/effect/src/ui/Router.ts:766-792, :793, :1244-1318
  - React: useTransition / startTransition around a navigation with Suspense. Here the pending state is explicit in the Model; forgetting to release the hold on failure means navigation never settles (Router.ts:1267).
- **web-13** [confirmed] Code splitting per page is Component.lazy(name, () => import(...)). The `fallback` gets Initial while loading and Failure on a failed load. A static import of the module elsewhere cancels the split. The server waits for the load and renders the component.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:5986 and its doc at :5913-5962; repos/effect/ai-docs/src/90_ui/02_composition/60_code-splitting.ts:13-26, :77-88; used at repos/effect/examples/ui/routing/src/App.ts:14-18, :146-161
  - React: React.lazy plus <Suspense>. The fallback belongs to the lazy child itself, not to an ancestor boundary. Next splits per route automatically; here it is by hand.
- **web-14** [confirmed] A view transition is requested on the step: $.set({ route }).viewTransition(types). BrowserHost runs that flush inside document.startViewTransition, and plainly when the API is missing or reduced motion is preferred. The first mount and hydration never animate.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:924-957, :988; repos/effect/packages/effect/src/ui/html/internal/dom.ts:844-862; repos/effect/ai-docs/src/90_ui/08_routing/20_view-transitions.ts:20-42
  - React: React's <ViewTransition> with startTransition. The request comes from the state transition, not from a wrapper in the tree.
- **web-15** [confirmed] After a loud navigation BrowserRouter scrolls, announces the title in a live region and moves focus. Back and forward restore the scroll position and, by default, each entry's Models and query results.
  - Evidence: repos/effect/packages/effect/src/ui/html/BrowserRouter.ts:26-46, :171-178; repos/effect/packages/effect/src/ui/Router.ts:1929-1948
  - React: Next restores scroll and its router cache; restoring component state on Back has no built-in React equivalent.
- **web-16** [confirmed] HtmlServer.renderToHtml runs the tree once per request with a per-request query cache and waits up to `budget` (default 500 ms) for provided Layers and queries. No Command, no non-query Subscription and no onMount runs there. A query that misses the budget renders its loading state and is fetched by the browser.
  - Evidence: repos/effect/packages/effect/src/ui/html/HtmlServer.ts:5-18, :158-165, :237; experiment at 4.2.1 with budget 300 ms: a 10 ms query rendered 'data10', a 2 s query rendered 'loading', the response took 333 ms
  - React: getServerSideProps-style whole-page render rather than server components. The budget plays the part of the Suspense shell deadline.
- **web-17** [confirmed] The page isn't streamed. renderToHtml returns `html: string`, and layerHttp answers with HttpServerResponse.text(document(rendered)). Slow data costs time to first byte, up to the budget.
  - Evidence: repos/effect/packages/effect/src/ui/html/HtmlServer.ts:99-108; repos/effect/packages/effect/src/ui/html/HtmlServerHttp.ts:193-207; `git grep -i stream` in HtmlServer.ts, HtmlServerHttp.ts, HtmlHydrate.ts and internal/server.ts printed nothing
  - React: Next streams a shell and fills <Suspense> holes in the same response. Here the holes are filled by client fetches after hydration.
- **web-18** [confirmed] What is sent: the markup with comment markers, escaped head tags and html/body attributes, and a JSON state with each instance's encoded Model and every settled query entry under ~query. That state is public, and must be embedded with serializeState.
  - Evidence: repos/effect/packages/effect/src/ui/html/HtmlServer.ts:80-93, :197-199, :271; experiment output: '<!--[/App-->...' and '"~query":{"Q":[["{\"ms\":10}",0,"data10",...]]}'
  - React: The RSC payload or __NEXT_DATA__.
- **web-19** [confirmed] HtmlHydrate.hydrate replaces BrowserHost.mount and adopts the whole tree: DOM nodes, Models and query results. `init` is replayed only for its Commands. Shipped entries aren't refetched during hydration. Where the view stops matching the server's nodes, the rest is rebuilt.
  - Evidence: repos/effect/packages/effect/src/ui/html/HtmlHydrate.ts:953-969, :992-994, :1024
  - React: hydrateRoot. A mismatch repairs from that point instead of raising a recoverable error; the `ssr` test helper reports drift (html/testing/Ssr.ts:1-33).
- **web-20** [confirmed] Hydration is progressive per instance but neither resumable nor selective by user input. An instance whose Layer or lazy module is still loading keeps its server nodes, inert, while the rest is live. Clicks and submits made before adoption are lost; typed field values are kept.
  - Evidence: repos/effect/packages/effect/src/ui/html/HtmlHydrate.ts:980-990; repos/effect/ai-docs/src/90_ui/09_server/20_hydration.ts:44-47; `git grep -i 'suspense|resumab|server component'` over effect/ui sources, guides and examples found no such feature
  - React: React 18 selective hydration, which prioritises the clicked boundary and replays the click. Not here; the guide says to record and replay by hand.
- **web-21** [corrected] No server components and no server actions: confirmed. 'Every component the server renders is also the browser's code' holds within one hydrated root. HTML from renderToHtml works without hydration, and a page may hold several roots, each hydrated alone, so an unhydrated part needs no client code. That split is by hand at the root level (inferred from the signatures; no vendored example seen).
  - Checked by: html/HtmlHydrate.ts:905-935,1024 (hydrates one component into one container, reading `~key` from the state); html/HtmlServer.ts:188-190 (`key` for several roots in one document); search as in data-4 found no server component or server action
  - As first reported: There are no server components and no server actions. Every component the server renders is also the browser's code. Reads and writes cross the network through a typed API: UiHttpApi.QueryService / CommandService from an HttpApi endpoint, or UiRpc from an RpcGroup.
  - Its evidence: repos/effect/packages/effect/src/ui/html/HtmlHydrate.ts:1035-1041 (hydrate takes the same component); repos/effect/packages/effect/src/ui/UiHttpApi.ts:2-11; repos/effect/packages/effect/src/ui/UiRpc.ts:2-10; the absence rests on the search in web-20
  - React: RSC and 'use server'. The nearest idea is tRPC with TanStack Query. The bundle includes the code of static parts too, unless split with lazy.
- **web-22** [confirmed] A part is kept off the server with Component.provide(C, layer, { server: false }) (the fallback is rendered and the instance is built fresh) or with `server: false` on a query (the component renders with the query Initial). apps/web uses the first for its health panel.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:4922-4928; repos/effect/packages/effect/src/ui/Query.ts:404-408; apps/web/features/health/health-panel.ts:60-68; apps/web/app/web-page.ts:22-23
  - React: next/dynamic with ssr: false.
- **web-23** [confirmed] layerHttp adds a GET * route to HttpRouter: 404 for the catch-all, 301 for a redirect or normalised URL, 302 when invalid search params are dropped. Its services are shared by every request, so per-user rendering needs renderToHtml in your own handler. HtmlServerVite.plugin gives SSR in dev and prerenders the paths that the server entry's `prerender` lists.
  - Evidence: repos/effect/packages/effect/src/ui/html/HtmlServerHttp.ts:46-66, :119, :174-207; repos/effect/packages/effect/src/ui/html/HtmlServerVite.ts:7-14, :25-30, :310; experiment: '/nope' 404, '/old/3' 301 to /people/3, '/people/1?page=abc' 302 to /people/1; live use apps/web/web.layer.ts:14, apps/web/server/main.ts:16-36, apps/web/app/main.ts:13-18
  - React: The Next server and generateStaticParams. No incremental regeneration was found.
- **web-24** [confirmed] Any component contributes head entries from its Model, props and queries: Head.title, Head.titleTemplate, HtmlHead.meta / link / lang / jsonLd. A descendant overrides its ancestors. Two siblings that set different titles leave the title unset and report a conflict; neither wins.
  - Evidence: repos/effect/packages/effect/src/ui/Head.ts:14-29, :109, :124; repos/effect/packages/effect/src/ui/html/HtmlHead.ts:14-29; experiment: two siblings gave an empty head and the log 'Head: /P/A[] and /P/B[] set title to different values, so it's left unset', one child gave '<title data-eui>one</title>'. The guide comment at repos/effect/ai-docs/src/90_ui/fixtures/pages/NotesIndex.ts:43-44 ('merge in document order, and the later entry wins') differs; the code holds
  - React: Next's metadata / generateMetadata with title.template. Here it is reactive: the title follows the Model after load too.
- **web-25** [confirmed] The DOM is reached in three ways. A Mount (Mount.make / makeStream on .onMount) runs scoped work on one element; HtmlSubscription (onDocument, onWindow, keySequences, onAnimationFrame, onMediaQuery) covers the page, gated by the Model; typed builders cover Canvas.view, SVG tags and Html.customElement. BrowserHost.defineElement publishes a component as a web component. Markdown compiles at build time with components as islands.
  - Evidence: repos/effect/packages/effect/src/ui/Mount.ts:438, :512; repos/effect/packages/effect/src/ui/html/HtmlSubscription.ts:342, :502, :608, :762, :928; repos/effect/packages/effect/src/ui/html/Canvas.ts:946; repos/effect/packages/effect/src/ui/html/Html.ts:61-65, :2545; repos/effect/packages/effect/src/ui/html/BrowserHost.ts:767; repos/effect/packages/effect/src/ui/html/Markdown.ts:4-11
  - React: useRef + useEffect with cleanup, and window listeners in useEffect. There is no dependency array: changed args arrive as a Stream. Markdown is close to MDX, but islands are declared by Schema and don't mean partial hydration.

## Building blocks

| Name | Where | Role | Signature |
|---|---|---|---|
| `Route.make` | `repos/effect/packages/effect/src/ui/Route.ts:462` | Defines one route from a path template and Schemas. | `make(path, { params?, search? }): Route<Path, Params, Search>` |
| `Route.union` | `repos/effect/packages/effect/src/ui/Route.ts:1024` | The route table: parse, resolve, print, printPath, match, subset, and a constructor with href per tag. | `union(routes, ...redirects): Union<Routes>` |
| `Route.redirect` | `repos/effect/packages/effect/src/ui/Route.ts:511` | Maps an old URL to a route; a 301 on the server. | `redirect(path, (params, search) => route): Redirect` |
| `Router.props` | `repos/effect/packages/effect/src/ui/Router.ts:1025` | Gives the root its first route on mount, on the server and in hydration. | `props(routes): Effect<{ route }, never, Router>` |
| `Router.subscription` | `repos/effect/packages/effect/src/ui/Router.ts:1124` | Delivers every route change as a message. | `subscription(routes, held, (route, location) => Msg)` |
| `Router.navigable` | `repos/effect/packages/effect/src/ui/Router.ts:494` | Adds push and replace Commands to each route constructor. | `navigable(routes): Navigable<Routes>` |
| `Router.patchSearch` | `repos/effect/packages/effect/src/ui/Router.ts:602` | Writes part of the search params: URL as state. | `patchSearch(routes, route, patch, { history?, scroll? }?)` |
| `Router.prefetch / Router.page` | `repos/effect/packages/effect/src/ui/Router.ts:1537` | Fetches a page's queries on link intent and on navigation. Router.page is at Router.ts:1403. | `prefetch(routes, { Tag: (route) => [page(Component, props)] })` |
| `Router.awaitPrefetch / Router.unsettled` | `repos/effect/packages/effect/src/ui/Router.ts:793` | Holds the old page until the next one's data is ready. Router.unsettled is at Router.ts:1318. | `awaitPrefetch(routes, route, { timeout? }?)` |
| `Router.blocked` | `repos/effect/packages/effect/src/ui/Router.ts:890` | Stops navigation while a form is dirty. | `blocked(key, (attempt) => Msg?)` |
| `RouterStack` | `repos/effect/packages/effect/src/ui/RouterStack.ts:193` | Keeps earlier screens mounted; its own docs and examples use it for terminal and native apps. | `layer({ routes, url?, load?, exit? }); Screens(h, { entries, screen })` |
| `BrowserRouter.layer / layerHash` | `repos/effect/packages/effect/src/ui/html/BrowserRouter.ts:211` | Router on window.history with link interception, scroll, focus and announcements. layerHash is at :230. | `layer({ routes, base?, scroll?, announce?, focus?, restore?, warnOnUnload?, window? })` |
| `BrowserHost.mount` | `repos/effect/packages/effect/src/ui/html/BrowserHost.ts:519` | Client-only start of an app; the counterpart of createRoot().render(). | `mount(component, props \| Effect, container, options?): Layer` |
| `BrowserHost.defineElement` | `repos/effect/packages/effect/src/ui/html/BrowserHost.ts:767` | Publishes a component as a web component. | `defineElement(tag, component, { props, attributes?, shadow? }): Layer` |
| `HtmlServer.renderToHtml` | `repos/effect/packages/effect/src/ui/html/HtmlServer.ts:211` | Renders one page to strings and a state; use it directly for per-request services. | `renderToHtml(component, props, { budget?, key?, static?, includeProps?, nonce? }): Effect<Rendered>` |
| `HtmlServer.document / serializeState` | `repos/effect/packages/effect/src/ui/html/HtmlServer.ts:343` | Fills index.html at the <!--app-html--> marker. serializeState is at :271. | `document(template, rendered, options?): string` |
| `layerHttp` | `repos/effect/packages/effect/src/ui/html/HtmlServerHttp.ts:119` | Serves a routed app through HttpRouter, with 404s and redirects. | `layerHttp(component, { routes, document, base?, budget?, static?, status? }): Layer` |
| `HtmlServerVite.plugin` | `repos/effect/packages/effect/src/ui/html/HtmlServerVite.ts:310` | SSR in vite dev, prerendering and a server bundle in vite build. | `plugin({ entry, origin?, serverOutDir? })` |
| `HtmlHydrate.hydrate / hydrateEffect` | `repos/effect/packages/effect/src/ui/html/HtmlHydrate.ts:1024` | Adopts server HTML and state. hydrateEffect (:905) returns the root and root.adopted. | `hydrate(component, props, container, state, options?): Layer` |
| `Head.title / titleTemplate, HtmlHead.meta` | `repos/effect/packages/effect/src/ui/Head.ts:109` | Head entries that a component returns from `head`. HtmlHead.meta is at html/HtmlHead.ts:298. | `title(text); titleTemplate((title) => string); HtmlHead.meta({ name, content })` |
| `Component.lazy` | `repos/effect/packages/effect/src/ui/Component.ts:5986` | Puts a page in its own chunk, with preload(). | `lazy(name, () => Promise<Component>)` |
| `Mount.make / Mount.makeStream` | `repos/effect/packages/effect/src/ui/Mount.ts:438` | Scoped work on one element; makeStream is at :512. | `makeStream(name, { args }, (node, args, changes) => Stream)` |
| `HtmlSubscription.keySequences / onDocument / onAnimationFrame` | `repos/effect/packages/effect/src/ui/html/HtmlSubscription.ts:502` | Page-wide events and frames, gated by the Model. onDocument is at :342, onAnimationFrame at :762. | `onDocument(event, handler, { preventDefault?, capture? }?)` |
| `Html.customElement` | `repos/effect/packages/effect/src/ui/html/Html.ts:2545` | Typed binding for a third-party web component. | `customElement({ tag, properties?, events? }): CustomElementBinding` |
| `Markdown.view + MarkdownVite.markdown` | `repos/effect/packages/effect/src/ui/html/Markdown.ts:1077` | Renders Markdown compiled at build time. The plugin is at html/MarkdownVite.ts:147. | `view(h, document, { views?, islands?, inlineIslands? })` |

## Patterns

### Route table with typed search defaults

When: First file of any routed app; kept apart so pages can import it for links.

Source: `repos/effect/examples/ui/routing/src/routes.ts:4`

```ts
export const AppRoute = Route.union({
  Home: Route.make("/"),
  Nested: Route.make("/nested/route/is/very/nested"),
  People: Route.make("/people", {
    search: {
      searchText: Schema.String.pipe(
        Schema.withDecodingDefaultKey(Effect.succeed(""))
      )
    }
  }),
  Person: Route.make("/people/:personId", { params: { personId: Schema.Int } }),
  FilesIndex: Route.make("/files"),
  Files: Route.make("/files/*"),
  NotFound: Route.make("/*")
})
```

### Choosing the page by an exhaustive match, keyed by path

When: In the root's view, in place of <Routes> or an app/ folder.

Source: `repos/effect/ai-docs/src/90_ui/08_routing/20_view-transitions.ts:52`

```ts
AppRoute.match(route, {
  Index: (route) => NotesIndex(h, { key: AppRoute.printPath(route) }),
  Search: (route) => SearchPage(h, { key: AppRoute.printPath(route), props: { route } }),
  Note: (route) =>
    NotePage(h, {
      key: AppRoute.printPath(route),
      props: { id: route.params.id }
    }),
  NotFound: () => h.h1("Page not found")
})
```

### Guard as a pure function to the Model

When: Pages that depend on a session.

Source: `repos/effect/examples/ui/auth/src/App.ts:23`

```ts
const guard = (route: AppRoute, session: Option.Option<Session>): AppModel =>
  Option.match(session, {
    onNone: () =>
      AppModel.LoggedOut({
        route: isLoggedOutRoute(route) ? route : LoggedOutRoute.Login()
      }),
    onSome: (session) =>
      AppModel.LoggedIn({
        route: isLoggedInRoute(route) ? route : LoggedInRoute.Dashboard(),
        session
      })
  })
```

### State in the URL

When: Search text, filters and page numbers, with no copy in the Model.

Source: `repos/effect/ai-docs/src/90_ui/fixtures/pages/search/SearchPage.ts:53`

```ts
UpdatedSearch: ({ text }) =>
  $.run(
    Router.patchSearch(AppRoute, $.props.route, {
      q: text || undefined,
      page: undefined
    }).pipe(Command.asNoop)
  ),
```

### Lazy page with preloading

When: A page most visits never open.

Source: `repos/effect/ai-docs/src/90_ui/02_composition/60_code-splitting.ts:23`

```ts
const SearchPage = Component.lazy(
  "SearchPage",
  () => import("#pages/search/SearchPage").then((module) => module.SearchPage)
)
```

### Hydrating entry module

When: The browser entry of a server-rendered app.

Source: `repos/effect/ai-docs/src/90_ui/09_server/20_hydration.ts:25`

```ts
const Main = HtmlHydrate.hydrate(
  App,
  Router.props(AppRoute),
  document.getElementById("app")!,
  state
).pipe(
  Layer.provide([
    BrowserRouter.layer({ routes: AppRoute }),
    FetchHttpClient.layer
  ])
)
```

### Third-party widget as a stream mount

When: A library with an imperative API: an editor, a map, a chart.

Source: `repos/effect/ai-docs/src/90_ui/07_browser/10_mounts.ts:30`

```ts
export const AttachEditor = Mount.makeStream(
  "AttachEditor",
  { args: { text: Schema.String } },
  (node: HTMLElement, { text }, changes) =>
    Stream.callback<string>(Effect.fnUntraced(function*(queue) {
      // The body runs in the mount's Scope, which closes when the element is
      // removed, so `acquireRelease` ties the editor's life to the element.
      const editor = yield* Effect.acquireRelease(
        Effect.sync(() => createEditor(node, text)),
        (editor) => Effect.sync(() => editor.destroy())
      )
      editor.onChange((text) => Queue.offerUnsafe(queue, text))
```

### Web component binding

When: An element that takes properties and sends CustomEvents.

Source: `repos/effect/examples/ui/web-components/src/QrDesigner.ts:5`

```ts
export const HexColorPicker = Html.customElement({
  tag: "hex-color-picker",
  properties: { color: Schema.String },
  events: { "color-changed": Schema.Struct({ value: Schema.String }) }
})
```

## Traps for a React developer

- Expecting streaming under Suspense: the response waits for queries up to the budget, then leaves as one string, so size the budget to the page's data (repos/effect/packages/effect/src/ui/html/HtmlServer.ts:158-165; html/HtmlServerHttp.ts:193-207).
- Fetching in `init` through a Command, as in useEffect: no Command runs on the server, so data for the first HTML must come from `queries` (repos/effect/ai-docs/src/90_ui/09_server/10_server-rendering.ts:33-36).
- Keying a page by `print` instead of `printPath` remounts it on every search change and loses its Model (repos/effect/packages/effect/src/ui/Router.ts:577-578).
- Every settled query result, typed failures included, is written into the page's HTML and is public (repos/effect/packages/effect/src/ui/html/HtmlServer.ts:195-199).
- Services given to layerHttp are shared by all requests. Putting the current user there would leak between users; call renderToHtml per request instead (repos/effect/packages/effect/src/ui/html/HtmlServerHttp.ts:62-66).
- Clicks and submits before hydration are dropped, unlike React's replay of events (repos/effect/packages/effect/src/ui/html/HtmlHydrate.ts:986-990).
- Two sibling components with different titles give no title at all, only a reported conflict; the guide's comment that the later entry wins is wrong at this pin (repos/effect/packages/effect/src/ui/Head.ts:25-29 against repos/effect/ai-docs/src/90_ui/fixtures/pages/NotesIndex.ts:43-44).
- Navigation events reach subscribers in the order they started, so in `update` build the message from the route passed to `f`, not from $.props, which may still hold the old route (repos/effect/packages/effect/src/ui/Router.ts:1069-1074).
- `Command.asNoop` on a navigation hides a 'blocked' outcome (repos/effect/packages/effect/src/ui/Router.ts:386-390).
- Without a `/*` route, Router.props dies on an unknown URL; end the union with a catch-all (repos/effect/ai-docs/src/90_ui/08_routing/10_routing.ts:29-31). apps/web/app/web-route.ts:4 has none and relies on the server's plain 404.
- A lazy page's query Layers must be provided at the component that declares Router.prefetch, not only inside the page (repos/effect/packages/effect/src/ui/Router.ts:1385-1390).
- Event handlers get a plain payload, not a DOM event, and only the innermost element with a handler for that event gets it: parent handlers don't also run as in React bubbling (repos/effect/packages/effect/src/ui/html/Html.ts:13-21).
- A component has one keydown listener per phase: listing `shortcuts` and `keySequences` together fails as a duplicate key (repos/effect/ai-docs/src/90_ui/07_browser/20_document-events.ts:55-58).
- The server writes attributes and controlled properties only; set `hidden` or `disabled` with .attr if the served HTML needs them, and custom element properties appear only after hydration (repos/effect/packages/effect/src/ui/html/Html.ts:39-41, :2475-2476).
- A new array passed to a custom element property on each render is written on each render, since the check is === (repos/effect/packages/effect/src/ui/html/Html.ts:2468-2472).
- 'Islands' in Markdown are components placed in prose, not islands of hydration (repos/effect/ai-docs/src/90_ui/09_server/30_markdown.ts:59-61).
- Import layerHttp from effect/ui/html/HtmlServerHttp, not from effect/ui/html, which leaves it out to keep server code out of the browser bundle (repos/effect/packages/effect/src/ui/html/HtmlServerHttp.ts:5-8).
- Start a built server with NODE_ENV=production, or it runs the development checks (repos/effect/packages/effect/src/ui/html/HtmlServerVite.ts:74-76).

## Options

- Client-only app (BrowserHost.mount): the smallest setup and no hydration code; the first paint is empty until the script runs (repos/effect/packages/effect/src/ui/html/HtmlHydrate.ts:2-4).
- SSR per request (layerHttp + hydrate): data in the first HTML and correct statuses; costs a server and up to the budget in time to first byte.
- Prerender (`prerender` in the Vite server entry): cheap static hosting; query entries hydrate stale and are refetched once unless staleTime is "Infinity" (repos/effect/packages/effect/src/ui/html/HtmlServer.ts:171-174).
- layer against layerHash for the Router: layer needs server rewrites and gives clean URLs; layerHash suits static hosting but has no in-page #hash links (repos/effect/packages/effect/src/ui/html/BrowserRouter.ts:213-224).
- Navigation while data loads: render the new page at once with its loading state (default, simplest), or hold the old page with awaitPrefetch and unsettled (smoother, but the root keeps `next` in its Model and must release on failure).
- Prefetch: Router.prefetch loads module and data but needs the query Layers at the declarer, outside the page's chunk; lazy.preload() keeps the Layers in the chunk but loads code only (repos/effect/ai-docs/src/90_ui/02_composition/60_code-splitting.ts:28-33).
- Third-party widgets: Html.customElement when the contract is properties in and events out; a Mount when you call methods on an instance (repos/effect/packages/effect/src/ui/html/Html.ts:2458-2463).
- Several independently hydrated roots on one page are possible with distinct `key` options and one head owner; that is the nearest thing to an islands architecture, wired by hand (repos/effect/packages/effect/src/ui/html/HtmlServer.ts:185-187; html/BrowserHost.ts:486-493).

## Unverified

- Nothing was run in a real browser: link interception, scroll, focus, announcements, view transitions, history restore and hydration are as the code and its docs state them.
- My experiments (route resolution, SSR budget, statuses, head conflicts) ran on the installed effect 4.2.1 build under Bun, from a temporary directory since removed. Its ui sources differ textually from the vendored copy in 19 files; the three I compared (Route.ts in full, the start of HtmlServerVite.ts and Component.ts) differed only in semicolons and doc comments. I didn't compare the other 16.
- That no server actions, server components, incremental regeneration or resumability exist rests on text searches and on the signatures read, not on a statement in the docs.
- I read large files in part: Router.ts engine internals (about lines 2000-2850), HtmlHydrate.ts internals (330-800), Canvas.ts, Markdown.ts, HtmlHead.ts and BrowserRouter.ts past their docs and declarations.
- I didn't measure bundle size or hydration cost, and I didn't run the examples or their tests.
- Statements about React and Next.js behaviour in the comparisons are general knowledge, not checked against a source here.
- An untracked symlink `effect` appeared at the worktree root at 10:40:56, pointing to /private/tmp/claude-501/s/395084001246/scratchpad/ui.W11Z/node_modules/effect. I didn't create it and didn't touch it. It was gone about a minute later, and the tree was clean at my last `git status`. It probably came from another agent's experiment.

## Reading order

1. `repos/effect/ai-docs/src/90_ui/fixtures/routes.ts`: The route table, with every rule in its comments.
2. `repos/effect/ai-docs/src/90_ui/fixtures/App.ts`: The root: route in the Model, subscription, match, head and links in 94 lines.
3. `repos/effect/ai-docs/src/90_ui/08_routing/10_routing.ts`: The browser entry that mounts it.
4. `repos/effect/ai-docs/src/90_ui/fixtures/pages/search/SearchPage.ts`: URL as state, the pattern a React developer reaches for most.
5. `repos/effect/examples/ui/routing/src/App.ts`: A whole small app with a lazy page; read its App.play.test.ts after it.
6. `repos/effect/examples/ui/auth/src/App.ts`: Guards, redirects and a layout without a router feature for them.
7. `repos/effect/ai-docs/src/90_ui/02_composition/60_code-splitting.ts`: Splitting and preloading, with the bundling traps.
8. `repos/effect/ai-docs/src/90_ui/08_routing/20_view-transitions.ts`: Animation as part of an update.
9. `repos/effect/ai-docs/src/90_ui/09_server/10_server-rendering.ts`: What the server runs, the budget and the document.
10. `repos/effect/ai-docs/src/90_ui/09_server/20_hydration.ts`: What the browser adopts and what it drops.
11. `apps/web/server/main.ts`: The same setup live in this project; read with apps/web/web.layer.ts, apps/web/app/main.ts, apps/web/app/web-page.ts and apps/web/vite.config.ts.
12. `repos/effect/ai-docs/src/90_ui/07_browser/10_mounts.ts`: The replacement for useRef with useEffect.
13. `repos/effect/ai-docs/src/90_ui/07_browser/20_document-events.ts`: The replacement for window listeners in useEffect; then 30_canvas.ts, 40_svg.ts, 50_custom-elements.ts and 60_publishing-web-components.ts when needed.
14. `repos/effect/packages/effect/src/ui/Router.ts`: Reference for prefetch, awaitPrefetch, unsettled and blocked, which no guide in 08_routing covers.
15. `repos/effect/ai-docs/src/90_ui/09_server/30_markdown.ts`: Last, and only for content pages.
