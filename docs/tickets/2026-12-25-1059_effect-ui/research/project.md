# The project as it stands on Effect UI: effect-ui, stage 1 research

Tree: `/Users/v/lab/app-template/.claude/worktrees/effect-ui` at `49d79405da`, `effect` 4.2.1; paths are relative to it.
Method: one `researcher` (`opus high`) read the area; a second (`opus medium`) tried to refute each claim, and its verdict stands in brackets. A corrected claim reads as its correction, with the first wording under it. Workflow run `wf_aa7a2e89-23d`, 2026-12-25.

## Summary

apps/web is a minimal but complete Effect UI app: one page (WebPage) with one feature (HealthPanel), server-rendered and hydrated. No feature in it yet uses Commands, messages, a non-empty Model, Subscriptions, UiAtom, kit or forms, so it teaches the outer frame (SSR, hydration, Layers, one query, one test), not state management.

The roadmap's web-app entry plans the whole chat UI on it: routes, Query services, Commands, Validation, Markdown, kit, tests. It stays "planned". Its dated effect/ui facts mostly hold at 4.2.1. The stability tag changed from unstable to experimental, and UiHttpApi, which the project uses, is newer than the entry.

For exercises, both ways worked in a temp copy: the counter example outside the repo with npm versions 4.2.1, and one more folder under apps/* with catalog links. The second changes bun.lock, and the example's code breaks the project's lint.

## Claims

- **project-1** [confirmed] The web is one page with one feature. Roles: web-route.ts = the route union (Home at '/'); web-page.ts = the root component; health-panel.ts = the only feature; api.generated.ts = the HttpApi generated from OpenAPI; api.client.ts = the client service; web.layer.ts = the server's page Layer; server/main.ts = the Vite plugin's server entry; app/main.ts = the browser entry; index.html = the shell; vite.config.ts = the plugin, port and /api proxy.
  - Evidence: apps/web/app/web-route.ts:4, app/web-page.ts:14, features/health/health-panel.ts:33, shared/api.generated.ts:360, shared/api.client.ts:9, web.layer.ts:8, server/main.ts:16, app/main.ts:13, index.html:9, vite.config.ts:90 (all under apps/web)
  - React: A tiny Next.js app: web-route = the app/ folder, server/main = the server runtime, app/main = hydrateRoot. Here every one of these is explicit code, not a file convention.
- **project-2** [confirmed] Server flow: layerHttp adds a `GET *` route. It resolves the URL with WebRoute, renders with HtmlServer.renderToHtml using Router.props(routes), and passes the result to `document`, which fills index.html at <!--app-html--> and adds the state script. An unknown path answers 404; a redirected route 301; dropped invalid search params 302.
  - Evidence: apps/web/web.layer.ts:10-14; repos/effect/packages/effect/src/ui/html/HtmlServerHttp.ts:119 and its body (router.add("GET", "*", ...)); dev server run in a temp copy: `/` 200, `/nope` 404
  - React: renderToPipeableStream or a Next.js server render. It breaks here: the result is one complete string after a budget, with no HTML streaming seen in this path.
- **project-3** [confirmed] Browser flow: app/main.ts finds #root and #state, parses the state JSON and calls HtmlHydrate.hydrate(WebPage, Router.props(WebRoute), root, state). The result is a Layer; it gets BrowserRouter.layer, is launched with Layer.launch and run with Effect.runFork.
  - Evidence: apps/web/app/main.ts:8-18; HtmlHydrate.hydrate at repos/effect/packages/effect/src/ui/html/HtmlHydrate.ts:1024
  - React: hydrateRoot(container, <App/>). It breaks here: the app is a Layer with a lifetime, and the component's server Model travels in the page, so state is adopted, not recomputed.
- **project-4** [confirmed] The real HTML of `/` holds comment markers per component instance, the panel's loading text, and the state {"/WebPage":{},"~deferred":["/WebPage/HealthPanel[]"],"~query":{}}: the panel is deferred and no query result is shipped.
  - Evidence: In a temp copy: `API_PROXY_URL=http://127.0.0.1:9 WEB_PORT=45872 bun --bun vite`, then `curl http://localhost:45872/`; the built handler dist/server/index.js gave the same markup; the unit test asserts it at apps/web/__tests__/web.layer.test.ts:37-43
  - React: Like a client-only island inside an SSR page (next/dynamic with ssr:false).
- **project-5** [confirmed] HealthPanel is kept off the server by Component.provide(..., { server: false }): the server never builds the Layer, renders the parent's `fallback`, and the browser builds the instance fresh. So the loading text is written twice from one constant: in WebPage's fallback (server) and in onInitial (browser).
  - Evidence: apps/web/features/health/health-panel.ts:31,43,64-68; apps/web/app/web-page.ts:23; repos/effect/packages/effect/src/ui/Component.ts:5296-5300; project line apps/CLAUDE.md:51-52
  - React: A Suspense fallback plus ssr:false. It breaks here: nothing suspends or throws; the fallback belongs to the slot and the loading state is a value the view matches.
- **project-6** [confirmed] How the api reaches a component: generated Api -> ApiClient (Context.Service over HttpApiClient.make with baseUrl '/api') -> GetHealth (UiHttpApi.QueryService, staleTime 'Infinity') -> declared in the component's `queries` -> read as h.queries.health, an AsyncResult rendered with AsyncResult.builder. GetHealth.layer, given ApiClient.layer, is provided at the component.
  - Evidence: apps/web/shared/api.client.ts:9-21; apps/web/features/health/health-panel.ts:13-16,37,42-57,64-68; UiHttpApi.QueryService at repos/effect/packages/effect/src/ui/UiHttpApi.ts:420
  - React: TanStack Query's useQuery with a generated client from Context. It breaks here: the query is declared statically on the component, its dependency is a type-checked Layer, and errors are a typed union, not unknown.
- **project-7** [confirmed] The browser calls the api on its own origin under /api, so no CORS. In dev, Vite proxies it and strips the prefix; on a deploy, a CloudFront Router does. Prefix and rewrite come from one value, apiRoute.
  - Evidence: packages/ui/ui-api-route.ts:10-15; apps/web/vite.config.ts:65-73; runtime/apps/web.app.ts:60-67; test apps/web/__tests__/vite.config.test.ts:22-62
  - React: Next.js rewrites().
- **project-8** [confirmed] effect/ui imports in the project's own code: 'effect/ui' 3, 'effect/ui/html' 5, 'effect/ui/html/HtmlServerHttp' 1, 'effect/ui/html/HtmlServerVite' 1, 'effect/ui/testing' 1; all in apps/web. Not used yet: effect/ui/kit, effect/ui/html/testing, UiAtom, Validation, Command, Subscription, Feature.
  - Evidence: `git grep -h -o -E "from ['\"]effect/ui[^'\"]*['\"]" -- apps packages application kernel scripts runtime | sort | uniq -c`; the task's double-quote pattern alone misses them, since the project writes single quotes
- **project-9** [confirmed] Tests: 4 files, 8 tests, no Docker. HealthPanel runs on TestHost (mount, settle, root.text()) with FetchHttpClient.Fetch replaced by a fake; WebApp.layer is tested through HttpRouter without a network; the client and Vite's proxy have their own tests.
  - Evidence: In a temp copy: `bun --bun vitest run --project unit apps/web` -> Test Files 4 passed (4), Tests 8 passed (8); apps/web/__tests__/health-panel.test.ts:39-49; web.layer.test.ts:25-45
  - React: React Testing Library plus MSW. It breaks here: no DOM is needed; doubles are swapped by providing a service, and `settle` replaces waitFor.
- **project-10** [confirmed] The owner runs the web with `make app-start` (Docker running): api and workers as processes, Vite started by the stack; the address is the printed apps.web.url, the tree's port base + 1 (README's default: http://localhost:3001). By hand: `make app-start MODE=local`, then `make api-dev`, `make workers-dev`, `make web-dev`, each in its own terminal.
  - Evidence: README.md:68-76,103-104; Makefile:98-128; runtime/common/app-env.ts:91; runtime/app.stack.ts:101-103,113-118
  - React: `next dev`, plus the backend.
- **project-11** [confirmed] `make web-dev` alone fails in this worktree until the stack has run: Vite's config needs API_PROXY_URL, which the stack writes to .alchemy/app.env, and that file does not exist here now. The web itself starts without a backend when API_PROXY_URL is given by hand; then `/` answers 200 and /api 502.
  - Evidence: apps/web/vite.config.ts:28-36; apps/web/__tests__/vite.config.test.ts:64-90; `test -f .alchemy/app.env` -> absent; temp-copy run: `/` 200, `/api/health` 502
- **project-12** [confirmed] Roadmap, decided: "Decided by the owner (2026-12-02). The chat UI on `effect/ui`, TanStack Start the fallback." (:97-98) and "Fallback. TanStack Start on React 19 ... taken in place of `effect/ui` only when a run shows it falling short of the Goal, and on the owner's word" (:67-69). Status in the table: planned (:39). Also "Settled: the user cookie reaches the api as a first-party cookie" (:77).
  - Evidence: docs/knowledge/roadmap.md:39,67-69,77-78,97-101
- **project-13** [confirmed] Roadmap, planned: "routes for the chat list and a chat" (:58), "the api's reads as `Query` services over the web's generated client, a reply's message polled by `refetchInterval` until it is terminal" (:60-61), "an ask, a retry and a delete as `Command`s that invalidate or write the queries they change" (:61-62), "the ask's form on `Validation`, a reply's text through `Markdown`" (:63), "components from `effect/ui/kit`" (:64), "tests at the component's seam" (:66). None of it exists in apps/web yet, but the generated client already has every chat endpoint.
  - Evidence: docs/knowledge/roadmap.md:57-66; apps/web/shared/api.generated.ts:313-340 (list, create, get, delete, listMessages, ask, retryRun, getMessage, getRun)
- **project-14** [confirmed] Roadmap, open: "What the server renders" (:73), "Where state lives: `Query` for the api's data, a component's Model for its own, `UiAtom` for what components share; whether any `effect/reactivity` atom is needed at all" (:79-80), "The styles" (:81), "A long chat" (:83), "How an `unstable` release is taken" (:86), "an SSE tail is this ticket's to decide" (:90), "What the browser's bundle holds is this ticket's to check" (:94).
  - Evidence: docs/knowledge/roadmap.md:72-96
- **project-15** [confirmed] Dated fact no longer true: "Every module is `@stability unstable`, new in 4.2.0" (:104). At 4.2.1 every tag under src/ui is experimental, which allows breaking changes in patch releases; UiHttpApi and UiRpc are new in 4.2.1. The entry contradicts itself: line 69 already says experimental, line 86 still says unstable.
  - Evidence: `git grep -h -o -E "@stability [a-z]+" -- repos/effect/packages/effect/src/ui | sort | uniq -c` -> 1897 experimental, no other; repos/effect/packages/effect/CHANGELOG.md:242; module headers of UiHttpApi.ts and UiRpc.ts (@since 4.2.1)
- **project-16** [confirmed] Dated facts still true at 4.2.1: the render waits until nothing is in flight or the budget is spent and runs no Command (:113-114); a { server: false } Layer is never built on the server (:114); queries whose Schema holds Schema.Redacted are left out of the state (:110-111); refetchInterval, StreamService, InfiniteService and persist exist (:108-110); a Command has invalidates, optimistic, writes (:111-112); the named kit and testing modules exist (:120-123).
  - Evidence: repos/effect/packages/effect/src/ui: Renderer.ts:1083-1093; Component.ts:5296-5300; Query.ts:16-19,121,395-397,1079,1429; Command.ts:24-25,376-383; `ls` of kit/, testing/, html/testing/
- **project-17** [confirmed] Dated fact true with a nuance: "`Markdown` with `MarkdownParser`, which has no dependency ... takes no raw HTML" (:117-118). Strict parsing throws a ParseError on raw HTML, reference links or footnotes; parseMarkdownLenient turns them into text with diagnostics. A language model's reply can hold any of these.
  - Evidence: repos/effect/packages/effect/src/ui/html/MarkdownParser.ts:1-20,326
  - React: react-markdown, which tolerates such input by default (not checked).
- **project-18** [confirmed] Other roadmap facts checked: the files at :98-101 are as described; GET /chats and GET /chats/:chatId/messages still return whole arrays (:83-84), true. "Out of scope ... the client bundle from S3" (:70) is outdated as code: the deploy's stack already serves the client from S3. But "its Lambda renders the page" (:99) is declared only: the stack was "Built, never run on AWS".
  - Evidence: apps/rest-api/chat/chat.http.ts:28,44-47; runtime/apps/web.app.ts:47-88; docs/knowledge/aws.md:67-73; docs/knowledge/roadmap.md:145
- **project-19** [corrected] The command lists 32 files, not 28: always 2, effect 5, principles 18, tests 1, typescript 1, ui 1 and workflow 4. The number 28 is reached only without the four workflow files. The rest of the claim holds.
  - Checked by: `make review-rules PATHS="apps/web/features/health/health-panel.ts apps/web/app/web-page.ts" | wc -l` gave 32; .claude/rules/ui/screens.md:1-23
  - As first reported: screens.md holds one rule, screen-ranks-its-elements (tier form): each screen and container ranks its elements (one lead, its supports, the quiet rest), and a control sits on the object it acts on, within reach. It loads on apps/web/app, apps/web/features, index.html and packages/ui. A web component is also bound by the general rule files (effect, typescript, principles, tests), 28 files in all.
  - Its evidence: .claude/rules/ui/screens.md:1-23; `make review-rules PATHS="apps/web/features/health/health-panel.ts apps/web/app/web-page.ts"` lists the 28 files
- **project-20** [confirmed] Exercise place A, outside the repo: the counter example depends on workspace:* links to effect, @effect/ui-devtools and @effect/vitest, so a plain copy does not install. With those three set to 4.2.1 plus @effect/platform-node@4.2.1 added, it installs, builds, tests and serves in dev.
  - Evidence: In a mktemp copy: `bun install` -> 'Workspace dependency "effect" not found'; after the pin, `vite build` -> "Cannot find package '@effect/platform-node' imported from .../@effect/ui-devtools"; after `bun add -d --exact @effect/platform-node@4.2.1`: '540 modules transformed', index.js 175.19 kB, gzip 61.29 kB; `vitest run` 1 passed; dev `/` 200 and /__workbench/ 200
  - React: A create-vite sandbox.
- **project-21** [confirmed] Without the DevTools plugin the counter needs neither ui-devtools nor platform-node: a config with only Tailwind builds the same bundle. The plugin adds the workbench at /__workbench/ and the DevTools server.
  - Evidence: `vite build -c vite.min.config.ts` in the same copy -> 540 modules, index.js 175.19 kB; repos/effect/examples/ui/counter/vite.config.ts:1-13; dev log 'Effect UI DevTool: http://127.0.0.1:4774'
  - React: Storybook for the workbench; React DevTools for the DevTools.
- **project-22** [confirmed] Exercise place B, inside the repo: the root workspaces include apps/*, so one more app folder is accepted with no edit of the root package.json. It works with "effect": "catalog:effect" and "vite": "catalog:tools", but bun.lock changes, so `bun install --frozen-lockfile` fails until the new lock is committed.
  - Evidence: package.json:4-11; in a temp copy of the tree with apps/ui-playground: frozen install -> 'lockfile had changes, but lockfile is frozen'; plain `bun install` added 12 lines to bun.lock; `bun --bun vite build` -> built, gzip 64.74 kB
- **project-23** [confirmed] Code copied from the examples does not pass this repo's gates: bun lint reports sort-keys (init/update/view order), relative imports, and the non-null assertion on getElementById. Its *.story.test.ts beside the source is not picked up either: the unit project takes only **/__tests__/**/*.test.ts. The Effect typecheck passed once the folder had its own tsconfig.
  - Evidence: `bun lint apps/ui-playground` in the temp copy; `vitest run --project unit apps/ui-playground` -> exit 1, include **/__tests__/**/*.test.ts; `effect-tsgo -b apps/ui-playground apps/web` -> exit 0; tsconfig.json:3-15 lists references by hand
- **project-24** [confirmed] WORKAROUND markers in apps/web: server/main.ts:33 (prerender exported only to silence a Rolldown warning), vite.config.ts:11 (full reload on a server-only save), vite.config.ts:42 (port set in two places), vite.config.ts:56 (Vite proxy instead of the CloudFront Router on floci, alchemy#4082 and #2197).
  - Evidence: `git grep -n "WORKAROUND(" -- apps/web`
- **project-25** [corrected] The sizes hold and the HTTP client, HttpApi client, hydration and routing are there. The generated schemas are a small part (web/shared, 26k of source text), and the Query cache (90k), which the claim omits, is larger than any of the named parts. The counter's bundle was not broken down, so the exact difference between the two stays unmeasured.
  - Checked by: Own `vite build` in a temp copy: 454.75 kB, gzip 152.99 kB. A generateBundle hook summing each module's renderedLength (before minification): effect/ui/internal 193k, effect/internal 126k, effect/ui/Query 90k, effect/http 59k, SchemaAST 56k, effect/http-api 55k, Router 24k, HtmlHydrate 21k, BrowserRouter 17k, web/shared 26k
  - As first reported: The web's client bundle is 454.75 kB (gzip 152.99 kB) for one panel, against 175 kB (gzip 61 kB) for the counter. The likely extra is the HTTP client, the HttpApi client with all generated schemas, hydration and routing.
  - Its evidence: `bun --bun vite build` in apps/web of the temp copy; the counter's build above. The sizes are seen; the cause is inferred, no bundle analysis was run

## Building blocks

| Name | Where | Role | Signature |
|---|---|---|---|
| `Html.component` | `repos/effect/packages/effect/src/ui/html/Html.ts:2215` | Defines a component with the HTML vocabulary: name, Schemas for props, model and message, queries; then .make({ init, update, view }). | `component: Component.Define<Elements>` |
| `Component.provide` | `repos/effect/packages/effect/src/ui/Component.ts:5508` | Gives a component its Layers or shared-state providers; options local, server: false, onFailure. | `provide(component, layer \| list \| keyed, options?) => Provided<C, ...>` |
| `Route.make / Route.union` | `repos/effect/packages/effect/src/ui/Route.ts:462 and :1024` | Typed routes as data; the union is a Schema used as the root's props. | `union(routes: Record<string, Route>)` |
| `Router.props` | `repos/effect/packages/effect/src/ui/Router.ts:1025` | Effect that yields { route } from the Router's URL, on the server and in the browser alike. | `(routes) => Effect<{ route }, never, Router>` |
| `BrowserRouter.layer` | `repos/effect/packages/effect/src/ui/html/BrowserRouter.ts:211` | The Router over window.history. | `(options: Options) => Layer<Router.Services>` |
| `HtmlHydrate.hydrate` | `repos/effect/packages/effect/src/ui/html/HtmlHydrate.ts:1024` | Layer that adopts the server's HTML, Models and query results. | `(component, props, container, state, options?) => Layer` |
| `HtmlServerHttp.layerHttp` | `repos/effect/packages/effect/src/ui/html/HtmlServerHttp.ts:119` | GET * route rendering the app per request. | `(component, { routes, document, budget?, status?, base?, static? }) => Layer<never, never, HttpRouter \| ...>` |
| `HtmlServer.renderToHtml / document` | `repos/effect/packages/effect/src/ui/html/HtmlServer.ts:211 and :343` | Renders a tree within a budget (default 500 ms) and fills the index.html template. | `renderToHtml(component, props, options?) => Effect<Rendered>` |
| `HtmlServerVite.plugin` | `repos/effect/packages/effect/src/ui/html/HtmlServerVite.ts:310` | Vite plugin: SSR in dev, client and server builds, prerendering. | `plugin(options: { entry, serverOutDir?, origin? }) => Plugin` |
| `UiHttpApi.QueryService / CommandService` | `repos/effect/packages/effect/src/ui/UiHttpApi.ts:420 and :493` | A Query or a Command service derived from one HttpApi endpoint; new in 4.2.1. The project uses the first. | `QueryService<Self>()(name, { api, client, group, endpoint, staleTime, ... })` |
| `AsyncResult.builder` | `repos/effect/packages/effect/src/reactivity/AsyncResult.ts:808` | Renders loading, typed errors and success from a query's result. | `builder(result).onInitial().onError().onSuccess().render()` |
| `TestHost.mount / settle` | `repos/effect/packages/effect/src/ui/testing/TestHost.ts:827 and :1088` | Mounts a tree without a DOM and runs its pending work to rest. |  |
| `ApiClient` | `apps/web/shared/api.client.ts:9` | The project's client service: the generated Api over fetch at /api. |  |
| `WebPage / HealthPanel` | `apps/web/app/web-page.ts:14 and apps/web/features/health/health-panel.ts:64` | The project's two components: the root and its only feature. |  |
| `apiRoute, ClassName.join, WebEnv` | `packages/ui/index.ts:1-3` | What the web takes from the workspace: the /api route, class names, Vite's settings. |  |

## Patterns

### NoDeps and the provided component

When: A component needs services: export the bare one for tests, the plain name with its Layers.

Source: `repos/effect/ai-docs/src/90_ui/02_composition/20_providing-layers.ts:34-52`

```ts
export const AccountMenuNoDeps = Html.component({
  name: "AccountMenu",
  model: Schema.Struct({}),
  message: AccountMenuMessage
}).make({
  init: () => ({}),
  update: { ClickedSignOut: ($) => $.run(SignOut.make()) },
  view: (h) => h.button.on("click", AccountMenuMessage.ClickedSignOut()).children("Sign out")
})
export const AccountMenu = AccountMenuNoDeps.pipe(
  Component.provide(SignOut.layer.pipe(Layer.provide(Session.layer)))
)
```

### A query service from an api endpoint

When: Reading the project's api from a component.

Source: `apps/web/features/health/health-panel.ts:13-16`

```ts
class GetHealth extends UiHttpApi.QueryService<GetHealth>()(
  '@app-template/apps/web/features/health/GetHealth',
  { api: Api, client: ApiClient, endpoint: 'get', group: 'health', staleTime: 'Infinity' },
) {}
```

### A browser-only feature

When: The Layer cannot be built on the server (here the client's /api resolves on the browser's origin).

Source: `apps/web/features/health/health-panel.ts:64-68`

```ts
export const HealthPanel = Component.provide(
  HealthPanelNoDeps,
  GetHealth.layer.pipe(Layer.provide(ApiClient.layer)),
  { server: false },
)
```

### Hydration as a launched Layer

When: The browser entry of a server-rendered app.

Source: `repos/effect/ai-docs/src/90_ui/09_server/20_hydration.ts:25-35`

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

### Update as one function per message

When: Local state; the first exercise.

Source: `repos/effect/examples/ui/counter/src/Counter.ts:23-29`

```ts
}).make({
  init: () => ({ count: 0 }),
  update: {
    ClickedDecrement: ($) => $.evolve({ count: (count) => count - 1 }),
    ClickedIncrement: ($) => $.evolve({ count: (count) => count + 1 }),
    ClickedReset: ($) => $.evolve({ count: 0 })
  },
```

### Story test of the state logic

When: Testing init and update with no host.

Source: `repos/effect/examples/ui/counter/src/Counter.story.test.ts:7-13`

```ts
it.effect("increments, decrements past zero, and resets", () =>
  Effect.gen(function*() {
    const story = yield* Story.make(Counter, {})
    assert.strictEqual(story.model.count, 0)

    story.send(CounterMessage.ClickedIncrement())
    assert.strictEqual(story.model.count, 1)
```

### Component test with a fake fetch

When: Testing a feature with its real query and client.

Source: `apps/web/__tests__/health-panel.test.ts:39-49`

```ts
const root = yield* TestHost.mount(HealthPanel, {})
yield* TestHost.settle

assert.strictEqual(root.text(), text)
```

### Queries declared with args from props and model

When: Search, dependent and disabled queries.

Source: `repos/effect/ai-docs/src/90_ui/04_data/10_component-queries.ts:57-62`

```ts
results: {
  query: SearchNotes,
  debounce: "300 millis",
  // `undefined` disables the query: an empty box sends no request.
  args: ({ model }) => model.q === "" ? undefined : { q: model.q, page: 1, sort: "asc" as const }
}
```

## Traps for a React developer

- No hooks and no closures over state in this code: a view gets h and the model, and props and queries are read from h (h.props, h.queries) (apps/web/features/health/health-panel.ts:41-42; repos/effect/packages/effect/src/ui/html/HtmlHydrate.ts, News example in the decodeProps doc).
- Only queries fetch on the server; Commands, other Subscriptions and onMount wait for the browser, so data for the first HTML must come from `queries` (repos/effect/ai-docs/src/90_ui/09_server/10_server-rendering.ts:33-35; Renderer.ts:1083).
- layerHttp builds services once and shares them between requests: a per-user service there would leak between users; use HtmlServer.renderToHtml in your own handler (HtmlServerHttp.ts Gotchas, lines 63-67; 10_server-rendering.ts:57-59). This matters for the roadmap's question about rendering a user's chats.
- The state in the page is public: it holds every settled query (HtmlServer.ts, renderToHtml Gotchas; 10_server-rendering.ts:42-45).
- { server: false } exists in two places with different results: on Component.provide the server shows the fallback; on a Query the component still renders with the query Initial (repos/effect/ai-docs/src/90_ui/09_server/20_hydration.ts:37-42).
- Clicks and submits before an instance adopts are lost; typed field values are kept (20_hydration.ts:44-47). React 18 replays some events, which a React developer may expect (React side not checked).
- staleTime is required on every query, unlike TanStack Query's default (Query.ts:391 area, `staleTime` is required); a constant refetchInterval that is a bare number under 1000 throws (Query.ts:419-421).
- The cache never retries: a retry goes inside the fetcher with Effect.retry (Query.ts:411-412).
- Import layerHttp and the Vite plugin by their own subpaths; effect/ui/html does not re-export them, to keep server code out of the browser bundle (HtmlServerHttp.ts:5-8; HtmlServerVite.ts:5).
- The official layout guide forbids `shared/` and has slices named after a service (repos/effect/ai-docs/src/90_ui/02_composition/70_project-structure.ts:30-47), while apps/web uses `features/` and `shared/`. The project's way holds here; a learner will meet both.
- Guide code breaks this repo's lint: relative imports, unsorted object keys, non-null assertions (bunfig.toml:36-41,54; temp lint run).
- The web may import only @app-template/packages/ui of the workspace (bunfig.toml:30-35; apps/CLAUDE.md:45-48).
- A save of a module only the server imports reloads the page by a project plugin, not by effect/ui (apps/web/vite.config.ts:8-20).
- api.generated.ts is never edited: `make api-snapshot` rewrites it from the api's contract (Makefile:84-92; apps/CLAUDE.md:49-50).
- A Run's status on the wire is queued, generating, done or failed (apps/web/shared/api.generated.ts:20; application/core/chat/domain/run/run.model.ts:11), while .claude/CLAUDE.md names it queued, started, completed, failed. Exercises over chats must use the code's words.

## Options

- Exercises outside the repo (a folder made from the counter example with effect 4.2.1): no lockfile change, no lint, DevTools workbench works after adding @effect/platform-node; but no project conventions and no api, and the guides' `#notes/...` fixtures must be copied too.
- Exercises as apps/<name> in this worktree: catalog versions, project lint and typecheck, real conventions; but bun.lock changes, the root tsconfig.json needs a reference by hand, tests must sit in __tests__/, and it must not reach main unless the owner wants it.
- Exercises as features inside apps/web on a branch: closest to the web-app ticket, with the real api client; needs make app-start or a hand-set API_PROXY_URL, and mixes learning with product code.
- Reading and running the vendored examples in place (repos/effect/examples/ui, pnpm --filter counter dev): needs a pnpm install inside repos/effect, which is read-only here; not tried.

## Unverified

- Hydration in a real browser was not observed: the server HTML, the built handler and the unit tests were run, not a page in Chrome.
- make app-start was not run in this worktree; the run commands are read from the Makefile, README and runtime code. The tree's actual ports were not read, since they sit in .env.
- The deploy path (CloudFront Router, Lambda, S3) is read from the stack's code; the roadmap itself says it never ran on AWS.
- The cause of the web's larger bundle is inferred; no bundle analysis was made.
- Statements about React, Next.js, TanStack Query and react-markdown are from general knowledge, not checked against their sources.
- The roadmap's facts of the fallback (TanStack Start, Chakra UI versions, 2026-10-17) and its UI design research (2026-11-28) were not checked again.
- The experiments ran in temp copies with `bun install --ignore-scripts`, since removed. The copied counter resolved vite 8.4.6 and vitest 5.1.2 from npm, not the project's 8.3.4 and 5.1.0; the in-repo variant used the project's catalog versions.

## Reading order

1. `repos/effect/ai-docs/src/90_ui/index.md`: The one-paragraph definition of Effect UI and its topics.
2. `repos/effect/examples/ui/counter/src/Counter.ts`: The smallest full component: model, messages, update, view, head.
3. `apps/web/app/web-route.ts`: The route union, one line.
4. `apps/web/app/web-page.ts`: The root component and a child with a fallback.
5. `apps/web/features/health/health-panel.ts`: The project's one real feature: query service, AsyncResult, NoDeps, provide.
6. `apps/web/shared/api.client.ts`: How the generated client becomes a service.
7. `apps/web/app/main.ts`: Hydration in the browser.
8. `apps/web/web.layer.ts`: The page on the server.
9. `apps/web/server/main.ts`: The server entry the Vite plugin runs.
10. `apps/web/vite.config.ts`: The plugin, the /api proxy, the reload.
11. `apps/web/__tests__/health-panel.test.ts`: Testing a component with a fake fetch.
12. `apps/web/__tests__/web.layer.test.ts`: What the server really sends.
13. `docs/knowledge/roadmap.md`: Entry 7 (lines 51-150): what the learner will build next.
14. `repos/effect/ai-docs/src/90_ui/09_server/20_hydration.ts`: The guide behind app/main.ts, with the traps.
15. `repos/effect/examples/ui/domains/src/entry.server.ts`: A larger SSR app with an api, close to the project's shape.
