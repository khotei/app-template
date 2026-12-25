# React to Effect UI, the map: effect-ui, stage 1 research

Tree: `/Users/v/lab/app-template/.claude/worktrees/effect-ui` at `49d79405da`, `effect` 4.2.1; paths are relative to it.
Method: one `researcher` (`opus high`) wrote the map from the nine checked area reports beside this file; a second (`opus medium`) tried to refute each row, rule and shift, and its verdict stands in brackets. A corrected claim reads as its correction, with the first wording under it. Workflow run `wf_aa7a2e89-23d`, 2026-12-25.

## What it is

Effect UI (`effect/ui`, inside the `effect` package, pinned 4.2.1) is a frontend framework built on Effect and the Elm Architecture. Each component is a small state machine: Schemas for props, Model, messages and events, plus pure `init`, `update` and `view`. A click sends a message; `update` returns the next Model and the side effects to run, as data. The runtime runs them, caches fetched data, and re-renders only that component. There are no hooks, no JSX and no state setters. Router, query cache, forms, server rendering, a headless kit and test tools ship with it. The closest React picture: every component is a memoised `useReducer` whose reducer also returns its effects. Every module is marked experimental, so a patch release may break it.

## The parts

- **Verdict on the guess** (effect/ui (core), effect/ui/html (browser host), effect/ui/kit (headless components), effect/ui/testing): Three parts is the right size, but the cut differs: state and logic are one part (the component), server data is a part of its own, rendering is the third. A fourth, wiring by Layers, holds them together. The package folders split by layer instead: core, browser host, kit, testing.
  - Evidence: repos/effect/ai-docs/src/90_ui/index.md:3-7 (component of pure functions; side effects run by the runtime; data from queries; app wired with Layers); entry points in repos/effect/ai-docs/src/90_ui/01_basics/index.md:9-12. Grouping them into 3 + 1 is inferred from that text.
- **1. State and logic: the component** (Component, UiSchema, UiStruct, Command, Subscription, Validation; shared state by `shares`/`reads`, and UiAtom): One Model per instance, changed only by messages in a pure `update`, which also names the side effects. React's useState, useReducer and useEffect meet here. State shared by many components is a component's Model too, published by a provider.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:845-989 (Step), :1024-1105 (Update); repos/effect/packages/effect/src/ui/Command.ts:14-29; repos/effect/ai-docs/src/90_ui/05_state/index.md:6-14
- **2. Server data: queries** (Query, QueryPersistence, UiHttpApi, UiRpc, with AsyncResult from effect/reactivity): A built-in React Query: a component lists the queries it shows, the runtime fetches and caches them, and the results stay beside the Model, never in it.
  - Evidence: repos/effect/ai-docs/src/90_ui/04_data/index.md:6-7; repos/effect/packages/effect/src/ui/Component.ts:4121-4131
- **3. Rendering: the view and its host** (View, Renderer, Mount, Head; html/ (Html, BrowserHost, HtmlServer, HtmlHydrate); kit/; Virtualizer): `view(h, model)` returns a plain data tree; a virtual DOM diffs it one component at a time; a swappable host writes it to the DOM, to an HTML string, a terminal, native views or a test tree.
  - Evidence: repos/effect/packages/effect/src/ui/Renderer.ts:1-19; repos/effect/packages/effect/src/ui/View.ts:62-66
- **4. Wiring: services and the app's edge (missing from the guess)** (Component.provide, Feature, Route, Router, BrowserRouter, the entry module): Effect Layers inject the API client, router and implementations by type, so a missing one is a compile error. In React this is spread over context providers, module imports and mocks.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:5228-5256; repos/effect/ai-docs/src/90_ui/01_basics/10_entry-module.ts:12-47

## Mental shifts, most important first

1. A handler names what happened; it does no work. `onClick={() => setOpen(true)}` becomes `.on("click", Message.ClickedOpen())`, and `update` decides what that means. Messages are past-tense facts, never setters.
   - Evidence: repos/effect/packages/effect/src/ui/View.ts:107-123; repos/effect/ai-docs/src/90_ui/01_basics/20_naming.ts:10-79
2. Side effects are values that `update` returns, not code that runs after a render. One-off work with an end is a Command; anything you describe with "while ..." is a Subscription. There is no effect that runs after every render.
   - Evidence: repos/effect/packages/effect/src/ui/Command.ts:14-50; repos/effect/packages/effect/src/ui/Subscription.ts:4-14
3. No hooks. A value lives in the Model, in props, in a query result, in a shared read or in a service. `update` always gets the current Model, so the stale-closure and functional-updater habits go away there. One trap remains: a Subscription builder that closes over `model` instead of taking it through its deps still goes stale.
   - Evidence: repos/effect/packages/effect/src/ui/internal/kernel.ts:428-479; repos/effect/packages/effect/src/ui/Subscription.ts:163-223 (the stale case was seen in the checkers' probe)
4. Loading and failure are values you match in the view, not control flow. Nothing suspends and nothing throws to a parent for expected errors. `fallback` on a child covers its crash, its lazy chunk and a feature's Layer, never its data.
   - Evidence: repos/effect/packages/effect/src/reactivity/AsyncResult.ts:58,88,609; repos/effect/packages/effect/src/ui/Component.ts:1514-1521
5. Stop memoising by hand. Every normal component behaves like `React.memo` with a structural compare, and `onEmit` is not part of the comparison. What you optimise is component boundaries, `h.lazy` rows and reference-preserving updates.
   - Evidence: repos/effect/packages/effect/src/ui/internal/equal.ts:15-31; repos/effect/packages/effect/src/ui/internal/kernel.ts:1825-1826,1879-1899
6. There is no concurrent rendering. A flush runs to its end and cannot be interrupted or prioritised; only Effect fibers are time-sliced. The answer to a slow view is less view, not `startTransition`.
   - Evidence: repos/effect/packages/effect/src/ui/internal/kernel.ts:996-1037; repos/effect/packages/effect/src/ui/html/HtmlScheduler.ts:20-75
7. Work belongs to the instance that started it. When a component unmounts, its Commands are interrupted and their results dropped, while a promise started in a React handler runs on. So the list issues a row's delete, and the layout issues a save that must survive leaving the page.
   - Evidence: repos/effect/ai-docs/src/90_ui/01_basics/40_command-results.ts:55-71; repos/effect/packages/effect/src/ui/internal/commandRun.ts:73-93
8. Context splits in two. A service (API client, session logic) is a Layer given with `Component.provide` and used by Commands and queries. A reactive value (theme, cart) is a provider's Model read through `reads`. Either one missing is a type error, not a runtime default.
   - Evidence: repos/effect/packages/effect/src/ui/Component.ts:334-360,5228-5256; repos/effect/ai-docs/src/90_ui/05_state/40_shared-state.ts:16-82

## The mapping

Status: `direct` a counterpart that does the same job; `different` the job is done another way; `none` no counterpart found.

### map-1 · A function component and its props · different

- Effect UI: Html.component({ name, props, model, message, events, ... }).make({ init, update, view }); called in a view as Child(h, { key, props, onEmit })
- Where: repos/effect/packages/effect/src/ui/html/Html.ts:2215; repos/effect/packages/effect/src/ui/Component.ts:3725-3921; repos/effect/ai-docs/src/90_ui/02_composition/10_children.ts:43-63
- Difference: The body is split into named pure functions, and props are a Schema. Callbacks are not props: the child emits typed events, and the parent maps them to its own messages. Leaving `onEmit` out compiles and silently drops the events. A stateless wrapper is a plain function of `h`, not a component.

### map-2 · JSX · different

- Effect UI: The view helper `h`: h.div.class("x").children(...)
- Where: repos/effect/packages/effect/src/ui/View.ts:62-66; repos/effect/examples/ui/counter/src/Counter.ts (the view)
- Difference: Typed chained builders in .ts files, with no JSX in the library. `h` carries the component's message type, so a wrong handler does not compile. There is no Fragment: a view returns exactly one node, and arrays are allowed only as children.

### map-3 · children · different

- Effect UI: For a plain view function: an option typed `C extends View.Children<M>`, or a returned builder the caller calls `.children(...)` on. For a component: declared `slots`, placed with h.slots.<name>
- Where: repos/effect/ai-docs/src/90_ui/01_basics/60_view-functions.ts (Card, Field); repos/effect/packages/effect/src/ui/Component.ts:2162-2176
- Difference: A component has no default children: each hole has a declared name. Content is opaque (no cloneElement, no Children.map). Changing the content does not re-run the slotted component's own view. Content that is not placed unmounts and loses its state.

### map-4 · useState · different

- Effect UI: The component's `model` Schema with `init`; changed by $.evolve or $.set in `update`
- Where: repos/effect/packages/effect/src/ui/Component.ts:830-869; repos/effect/ai-docs/src/90_ui/01_basics/30_updating-the-model.ts
- Difference: One Model per instance rather than several cells, and no setter. `$.set` replaces the whole Model; `$.evolve` changes fields, each a value or an updater function. The Model must be encodable, so no File and no DOM node in it.

### map-5 · useReducer · direct

- Effect UI: `update`: a record with one handler per message tag
- Where: repos/effect/packages/effect/src/ui/Component.ts:1024-1105; repos/effect/examples/ui/counter/src/Counter.ts (update)
- Difference: The closest match in the whole table. It also returns side effects ($.run), events to the parent ($.emit) and sends to a provider ($.send). A missing tag is a compile error. It runs at once when the message arrives, not during the next render.

### map-6 · useEffect: a side effect, a subscription and its cleanup · different

- Effect UI: Side effect: Command.Service / Command.make, issued with $.run. Subscription: Subscription.make in `subscriptions`. Reacting to a prop: onPropsChange. Reacting to data or context: onChange on a `queries` or `reads` entry
- Where: repos/effect/packages/effect/src/ui/Command.ts:1267,1403; repos/effect/packages/effect/src/ui/Subscription.ts:155-223; repos/effect/packages/effect/src/ui/Component.ts:2846-2849,4152-4158
- Difference: One hook becomes four constructs, chosen by why the work runs. Cleanup is interruption of the fiber plus its scope, not a returned function. A Subscription's deps are part of its key: a changed dep closes the old stream before the new one starts. Fetching belongs in none of these but in `queries`.

### map-7 · useRef and a DOM ref · different

- Effect UI: DOM: Html.ref(name, tag) with .ref(...), used by Commands such as HtmlCommand.focus, measure, scrollIntoView; or a Mount on .onMount. A mutable value: none
- Where: repos/effect/packages/effect/src/ui/html/Html.ts:2230; repos/effect/packages/effect/src/ui/html/HtmlCommand.ts:249-337; repos/effect/packages/effect/src/ui/Mount.ts:1-40
- Difference: You never hold the node in component code; you ask a Command to act on the named element after the commit. Third-party widgets go in a Mount, which gets the node and a Stream of changed args. There is no forwardRef or useImperativeHandle: a parent changes props or the child's key.

### map-8 · memo, useMemo, useCallback · different

- Effect UI: memo: built in for every normal component. useMemo around JSX: h.lazy(fn, ...args). useCallback: not needed
- Where: repos/effect/packages/effect/src/ui/internal/equal.ts:15-31; repos/effect/packages/effect/src/ui/View.ts:2137-2174
- Difference: Props compare structurally, so an inline object is fine; an inline function as a prop still re-renders the child. `h.lazy` compares by === only and misses silently if `fn` is declared inside the view. Headless components are not memoised. Renderer.ts:8-9 says props are compared 'shallowly'; the code also compares nested values with Equal.equals.

### map-9 · Context and a provider · different

- Effect UI: Reactive value: a headless component with `shares`, read with `reads`, changed with $.send. Service: Component.provide(layer)
- Where: repos/effect/packages/effect/src/ui/Component.ts:3830-3882 (shares), 5228-5322 (provide); repos/effect/ai-docs/src/90_ui/05_state/40_shared-state.ts:16-82
- Difference: A missing provider is a compile error and there is no default value; `optional: true` allows absence. Readers send only the messages the provider lists in `receives`. An equal value re-renders no reader, so the value needs no useMemo. App-wide providers are a flat list on the root, not nested wrappers.

### map-10 · Compound components · different

- Effect UI: A headless root with `shares` plus items with `reads` (kit Accordion and AccordionItem), or one headless component whose parts take an argument (kit Tabs: tabs.tab({ element, value }))
- Where: repos/effect/packages/effect/src/ui/kit/Accordion.ts:294-335,448-475; repos/effect/packages/effect/src/ui/kit/Tabs.ts:19-25
- Difference: The provider form is your familiar pattern. The parts form has no item components: the list is data in props. Items register themselves with `report` and `collects`, not with an effect and its cleanup.

### map-11 · Render props and slots · direct

- Effect UI: Render props: a headless component's `view: (parts) => ...`. Slots: `slots: [...]` with h.slots.<name>
- Where: repos/effect/packages/effect/src/ui/Component.ts:1652-1746,2162-2176; repos/effect/ai-docs/src/90_ui/02_composition/40_slots.ts:16-61
- Difference: You choose one: a definition with slots cannot have parts. Slots fit when the child owns the frame, headless when the caller draws all the markup. The closure re-runs on every render of its consumer, as an inline render prop does.

### map-12 · A headless component library such as Radix · direct

- Effect UI: effect/ui/kit: Dialog, Menu, Select, Combobox, Tabs, Toast and more
- Where: repos/effect/packages/effect/src/ui/kit/index.ts:1; repos/effect/ai-docs/src/90_ui/11_kit/20_styled-wrappers.ts; repos/effect/examples/ui/launch/src/article.md:88-90 (covers every Base UI component, by the authors' word)
- Difference: Always controlled: no defaultOpen or defaultValue, and `RequestedClose` is a request your `update` may refuse. A part wraps your element, `dialog.popup(h.div)`, in place of `asChild`. A hidden part is `undefined`, so chain it with `?.`.

### map-13 · A custom hook, as reuse of logic · different

- Effect UI: No single construct. By kind: a view function, an update function joined with $.combine, a shared Command, Query or Subscription, a headless component, a provider, or Definition.logic
- Where: repos/effect/packages/effect/src/ui/Component.ts:1077-1104,2983-3035; repos/effect/ai-docs/src/90_ui/01_basics/60_view-functions.ts (closing comment); repos/effect/ai-docs/src/90_ui/03_headless/20_composing-headless-components.ts:48-79
- Difference: A hook packs state, effect and handlers into one call. Here anything with its own state needs its own Model and messages, so `useCombobox` becomes a headless component. That this has no hook-like form is inferred: no such export was found.

### map-14 · Lists and keys · direct

- Effect UI: .key(...) on an element; `key` in a child's options; Component.childMany for children that outlive the view
- Where: repos/effect/packages/effect/src/ui/View.ts:1540-1550,312-325; repos/effect/examples/ui/counters/src/Counters.ts
- Difference: Two unkeyed children of one component in a view fail the parent with an error in development, even outside a list; production is silent. `cond ? A(h, a) : A(h, b)` in the same place keeps one instance and its Model. Moving a child under another element resets it, as in React.

### map-15 · Controlled inputs and forms · direct

- Effect UI: .value(model.x).on("input", ({ value }) => Message...); Validation.make for form state and errors; kit Field, Form, Input
- Where: repos/effect/packages/effect/src/ui/html/Html.ts:30-37; repos/effect/packages/effect/src/ui/Validation.ts:480-576,773; repos/effect/ai-docs/src/90_ui/06_forms/10_validation.ts:28-72
- Difference: A handler gets plain data such as { value }, not an event. If `update` ignores the edit, the host puts the old value back. Errors are derived on each render, never stored. The default mode shows none before a submit is tried. Unlike react-hook-form, every keystroke goes through `update` and the form's view.
- **Corrected by the checker:** Every keystroke goes through update only for a field bound with .value(...) or when Validation tracks it. A field without .value stays uncontrolled, and the form's submit handler receives { fields, entries } read from the form (files left out), so a cheap uncontrolled form is possible. The rest of the row holds. — repos/effect/packages/effect/src/ui/html/Html.ts:457-472 (SubmitPayload); html/testing/HtmlPlay.ts:15-20 (an uncontrolled field keeps what the user entered); Html.ts:30-37

### map-16 · Suspense for data · none

- Effect UI: none found, searched: suspense over effect/ui sources, 90_ui guides and examples. In its place: AsyncResult matched in the view, combined with AsyncResult.all
- Where: repos/effect/packages/effect/src/reactivity/AsyncResult.ts:609,736; repos/effect/ai-docs/src/90_ui/04_data/10_component-queries.ts:84-88
- Difference: No promise is thrown and no ancestor shows the fallback: each component draws its own Initial, Failure and Success. New args keep the old data with `waiting: true` by default. Holding the old page until the next one is ready is explicit: Router.awaitPrefetch.

### map-17 · use() and React Query or SWR · direct

- Effect UI: Query.Service, listed in the component's `queries`, read as h.queries.x; also InfiniteService, StreamService, UiHttpApi.QueryService, UiRpc.QueryService
- Where: repos/effect/packages/effect/src/ui/Query.ts:384-528,1079,1429; repos/effect/packages/effect/src/ui/Component.ts:4121-4158; apps/web/features/health/health-panel.ts:13-57
- Difference: Very close to React Query, but declared on the component, not called. The cache key comes from the name and typed args. `staleTime` is required, a failed fetch is never retried for you (use Effect.retry), and there is no `select`. `args` returning undefined replaces `enabled: false`. `use()` itself has no counterpart.

### map-18 · An error boundary · different

- Effect UI: Every child call: `fallback` and `onFailure`
- Where: repos/effect/packages/effect/src/ui/View.ts:301-307; repos/effect/ai-docs/src/90_ui/02_composition/10_children.ts:57-63
- Difference: Built into each child, and only for bugs (defects); expected errors arrive as typed values. Without a `fallback` you get a blank spot, easy to miss. A failed child recovers only when its key changes.

### map-19 · useTransition and useDeferredValue · none

- Effect UI: none found, searched: useTransition|startTransition|useDeferredValue. Nearest: `debounce` on a query, kept data with `waiting`, a Command with mode "switch", h.lazy
- Where: repos/effect/packages/effect/src/ui/internal/kernel.ts:996-1037 (one synchronous flush); repos/effect/packages/effect/src/ui/Component.ts:4133-4150
- Difference: Rendering has no priorities and cannot be interrupted. Two false friends: `$.viewTransition()` is the browser's animation API, and Command mode "concurrent" means that runs overlap.

### map-20 · useOptimistic · direct

- Effect UI: A Command's `optimistic` with Query.patch / patchAll; h.patched.x in the view
- Where: repos/effect/packages/effect/src/ui/Query.ts:1590-1605; repos/effect/packages/effect/src/ui/Command.ts:894-929; repos/effect/packages/effect/src/ui/Component.ts:2146-2160
- Difference: The patch is on the shared cache entry, so every component showing it updates. It rolls back by itself on failure and, after success, is held until the refetch settles. No transition is needed. A patch on an entry with no data yet is silently skipped.

### map-21 · A portal and a modal · different

- Effect UI: Modal: h.dialog.modal(open) or kit Dialog. Popover: .popover(mode, open). Portal: no counterpart
- Where: repos/effect/packages/effect/src/ui/html/Html.ts:43-54; repos/effect/packages/effect/src/ui/kit/Dialog.ts:24-41; repos/effect/ai-docs/src/90_ui/05_state/30_popups-and-modals.ts:10-64
- Difference: The browser's top layer replaces the portal: nodes stay where the view draws them, so inherited CSS still applies. The kit's part named `portal` moves nothing. Escape is a request that `update` may refuse.

### map-22 · lazy and code splitting · direct

- Effect UI: Component.lazy(name, () => import(...)), with preload()
- Where: repos/effect/packages/effect/src/ui/Component.ts:5913-5992; repos/effect/ai-docs/src/90_ui/02_composition/60_code-splitting.ts:13-88
- Difference: The fallback sits on each call and also gets the load failure, so no Suspense or boundary above. A headless component cannot be lazy. One static import of the module anywhere cancels the split. There is no automatic split per route as in Next.

### map-23 · Server rendering, streaming and hydration · different

- Effect UI: HtmlServer.renderToHtml, HtmlServerHttp.layerHttp, HtmlServerVite.plugin, HtmlHydrate.hydrate
- Where: repos/effect/packages/effect/src/ui/html/HtmlServer.ts:1-20,211; repos/effect/packages/effect/src/ui/html/HtmlHydrate.ts:953-998,1024; apps/web/app/main.ts:8-18
- Difference: No HTML streaming at 4.2.1: the page waits for queries up to one budget (500 ms by default) and leaves as one string. Only queries fetch on the server, never a Command. The browser adopts Models and query results. Clicks made before hydration are lost, not replayed. The state in the page is public.

### map-24 · Server components and server actions · none

- Effect UI: none found, searched: server component|server action|use server. Nearest: Component.provide(..., { server: false }) for a client-only part; Query and Command over an HttpApi or RPC
- Where: repos/effect/packages/effect/src/ui/Component.ts:5296-5300; repos/effect/packages/effect/src/ui/UiHttpApi.ts:2-11,264-300; apps/web/features/health/health-panel.ts:60-68
- Difference: Within a hydrated root every component is also browser code. Reads and writes cross a typed API, closer to tRPC with React Query. "Islands" in the Markdown guide are components inside prose, not partial hydration.

### map-25 · The Next.js app router: file routes, layouts, metadata, Link · different

- Effect UI: Route.union and Route.make; Router.props, Router.subscription, Router.navigable; `head` with Head.title and HtmlHead.meta; h.a with AppRoute.X.href(...)
- Where: repos/effect/packages/effect/src/ui/Route.ts:1-40,462,1024; repos/effect/packages/effect/src/ui/Router.ts:13-30,1025,1124; repos/effect/packages/effect/src/ui/Head.ts:14-29; repos/effect/packages/effect/src/ui/html/BrowserRouter.ts:12-24
- Difference: One flat typed union: no file convention, no nested routes, no layout files. The route is a value in the root's Model and `match` picks the page; a layout is a view function. Links are plain anchors the router intercepts. Key pages by `printPath`. Two siblings with different titles leave the title unset; the guide comment in fixtures/pages/NotesIndex.ts:43-44 says the later one wins, and the code holds.

### map-26 · A global store: Redux, Zustand, Jotai · different

- Effect UI: A provider hosted on the root: Component.provide([Sidebar]). Atoms: UiAtom.share and UiAtom.family
- Where: repos/effect/packages/effect/src/ui/Component.ts:5302-5340; repos/effect/packages/effect/src/ui/UiAtom.ts:103-171,266; repos/effect/ai-docs/src/90_ui/05_state/60_sharing-atoms.ts:12-17
- Difference: The provider is the default; an Atom is for state that code outside the tree also uses. The provider chooses one shared value for all readers, not a selector per reader. Fetched data goes in queries, not in a store. An Atom without `keepAlive` or an idle TTL resets when its last reader unmounts.

### map-27 · React Testing Library, Storybook, Playwright · different

- Effect UI: Story (update), HtmlScene (view), HtmlPlay (mounted tree), Case with the devtools workbench. A real-browser runner: none
- Where: repos/effect/ai-docs/src/90_ui/10_testing/index.md:6-8; repos/effect/packages/effect/src/ui/testing/Steps.ts:11-32; repos/effect/packages/effect/src/ui/testing/Case.ts:2-7,108-143
- Difference: No jsdom, no act, no waitFor: time is TestClock and fakes are Layers. A Story or Scene fails if you do not account for each pending Command or event. Story.explore searches message orders for races. Layout, CSS and mounts still need a real browser and Playwright.
- **Corrected by the checker:** Story, Scene and HtmlPlay need no DOM, but the ssr() hydration test does: the guide runs it under happy-dom. There is no real-browser runner, yet BrowserCase.mount mounts the same Case in a real document, which Playwright can then drive. TestHost never runs a mount's body, so mounts do need a real browser, as the row says. — repos/effect/ai-docs/src/90_ui/10_testing/90_app.ts:7,53-58; html/testing/Ssr.ts:275-284; html/testing/BrowserCase.ts:1-36; testing/Play.ts:29

### map-28 · React DevTools · different

- Effect UI: @effect/ui-devtools: DevToolsVite.plugin or DevTools.layer
- Where: repos/effect/packages/ui/devtools/README.md:44-141; repos/effect/packages/ui/devtools/src/node/DevToolsVite.ts:281-330
- Difference: Nearer to React DevTools plus Redux DevTools: a message timeline, what caused each change, time travel, and an MCP server for agents. It is a package, not a browser extension, and this project does not install it. No flamegraph seen in its README; slow renders are reported by Renderer.slowPhases.

### map-29 · Styling: CSS modules, Tailwind, CSS-in-JS · direct

- Effect UI: .class(...), Html.classNames, .style({...}); the kit's data attributes. CSS-in-JS: none found, searched: css.?in.?js|css module|tailwind (examples use Tailwind)
- Where: repos/effect/packages/effect/src/ui/html/Html.ts:1171,1211,1608; repos/effect/ai-docs/src/90_ui/11_kit/20_styled-wrappers.ts; repos/effect/examples/ui/counter/package.json
- Difference: Any class-based CSS works as you know it, and falsy class tokens are skipped, so clsx is not needed. The guide's way is close to shadcn: wrap the kit once in your own functions. State such as open or checked is styled through data attributes.

### map-30 · Hot module reload and strict mode · different

- Effect UI: Hot reload: DevToolsVite.plugin. Strict mode: none found, searched: strict.?mode. Nearest: development checks and the test `flush` policy
- Where: repos/effect/packages/ui/devtools/src/node/DevToolsVite.ts:295-314; repos/effect/packages/effect/src/ui/internal/devOn.ts:213-260; repos/effect/packages/effect/src/ui/testing/TestHost.ts:525-567
- Difference: Simple components are redrawn in place. Those with queries, shared state, parts, slots or a Layer reload the page and restore their saved state. Nothing double-renders to expose impurity. Development builds check duplicate child paths and keys; production drops those checks.

### map-31 · Accessibility · direct

- Effect UI: The kit's roles, ARIA, focus and keyboard handling; typed `role` and `aria-*` in .attr; h.id for stable ids; route announcements in BrowserRouter
- Where: repos/effect/packages/effect/src/ui/html/Html.ts:56-59; repos/effect/packages/effect/src/ui/html/BrowserRouter.ts:26-46; repos/effect/packages/effect/src/ui/kit/index.ts:1
- Difference: A wrong role or ARIA value does not compile, where React relies on a lint rule. The router moves focus and announces the page title after navigation. h.id does the job of useId. No automated accessibility audit was found in the repository.

### map-32 · Animation · different

- Effect UI: $.viewTransition(types); kit's data-starting-style and data-ending-style for CSS; HtmlSubscription.onAnimationFrame; HtmlCommand.waitForPaint
- Where: repos/effect/packages/effect/src/ui/Component.ts:922-957; repos/effect/packages/effect/src/ui/html/HtmlSubscription.ts:700-768; repos/effect/ai-docs/src/90_ui/08_routing/20_view-transitions.ts:20-42
- Difference: Browser primitives only: no spring or layout-animation library was seen for the web, so nothing like Framer Motion. A view transition covers the whole document, and is skipped when the user prefers reduced motion.

### map-33 · A virtualized list · direct

- Effect UI: VirtualList and VirtualGrid in effect/ui/kit
- Where: repos/effect/packages/effect/src/ui/kit/VirtualList.ts:1220; repos/effect/packages/effect/src/ui/Virtualizer.ts:26,1207-1250; repos/effect/examples/ui/virtual-list/src/BigDemo.ts:36-63
- Difference: Built in, where React needs TanStack Virtual or react-window. It measures items, anchors the scroll and keeps the focused item mounted. Give it `keys` when items can be added above. ChatDemo.ts in the same example is close to this project's chat.

### map-34 · Web components · direct

- Effect UI: Use one: Html.customElement({ tag, properties, events }). Publish one: BrowserHost.defineElement(tag, component, options)
- Where: repos/effect/packages/effect/src/ui/html/Html.ts:2545; repos/effect/packages/effect/src/ui/html/BrowserHost.ts:767; repos/effect/ai-docs/src/90_ui/07_browser/50_custom-elements.ts
- Difference: Bindings are typed by Schema. Publishing is a feature React lacks, and the authors name it as a way to adopt Effect UI step by step (repos/effect/examples/ui/launch/src/article.md, Also included). A new array or object as a property is written again on each render.

### map-35 · React Native · different

- Effect UI: @effect/ui-native: Native.component, NativeApp.register, NativeRouter, its own kit; and @effect/ui-opentui for the terminal, the role of Ink
- Where: repos/effect/packages/ui/native/README.md:3-25; repos/effect/packages/ui/native/src/NativeApp.ts:300; repos/effect/ai-docs/src/90_ui/12_hosts/10_sharing-logic.ts:43-121
- Difference: It drives React Native's native views through Fabric without React, so React Native libraries written as React components do not fit. Logic is shared with Definition.logic; each host writes its own view, and no react-native-web equivalent was found.

## What the map left out, found by its checker

- Event bubbling differs from React. Only the innermost element with a handler for an event gets it, so an onClick on a card does not fire when a button inside it handles the click, and there is no stopPropagation to call. Exception: layered handlers of headless parts on one element all run.
  - Evidence: repos/effect/packages/effect/src/ui/html/Html.ts:17-21; html/BrowserHost.ts:5-9; Component.ts:1664-1672. Probe on 4.2.1 with HtmlPlay: a click on a button inside a clickable div logged only 'inner'
- useMutation has a counterpart: a Command.Service with invalidates, optimistic and writes, and h.isRunning(Command) for the pending state in the view. No mode ignores a second run, and update cannot read isRunning, so a double-submit guard must be a field in the Model.
  - Evidence: repos/effect/packages/effect/src/ui/Command.ts:24-26,205-208,890-930; View.ts:2119-2130
- Back, forward and a reload of a pushed entry restore each mounted instance's Model and query results by default (init is replayed for its Commands). Opt out with restore: false on the component, a query entry or the router layer. React keeps no component state this way.
  - Evidence: repos/effect/ai-docs/src/90_ui/05_state/70_history-restore.ts:12-24; repos/effect/packages/effect/src/ui/Component.ts:3775,3883-3885
- React's Activity (keeping a hidden tab's state) has a counterpart: declare the child in `children` with Component.child or childMany and place it with h.children.<name>. It keeps its Model and Commands while not shown; an ordinary child left out of the view loses both.
  - Evidence: repos/effect/ai-docs/src/90_ui/02_composition/50_bound-children.ts:14-32; repos/effect/packages/effect/src/ui/View.ts:309-314
- Static generation exists: HtmlServerVite.plugin prerenders the paths the server entry exports as `prerender` during vite build, and can emit a production web handler for the other pages. No revalidation in the style of Next's ISR was seen in its header docs (not searched further).
  - Evidence: repos/effect/packages/effect/src/ui/html/HtmlServerVite.ts:1-40
- How it compares with React in speed and size, by the authors' own js-framework-benchmark run (effect 4.1.6, not the pin): without swap rows, 1.27 times vanilla against React's 1.41; slower than React on updating every 10th row (16.1 ms against 12.9 ms of script); 53 kB compressed against 51 kB; first paint 381 ms against 419 ms. Svelte and Solid are ahead of both.
  - Evidence: repos/effect/packages/effect/benchmark/ui/js-framework-benchmark/README.md:62-66 and its Versions table

## Rules for a fast app

- Keep references. An update that changes nothing should return $.model or use $.evolve, which gives back the same object when no field changed, so nothing renders. `{ ...$.model }` renders. So does an unchanged Model returned together with a Command, because issuing a run marks the instance dirty.
  - Evidence: repos/effect/packages/effect/src/ui/internal/kernel.ts:851-854; repos/effect/packages/effect/src/ui/UiStruct.ts:62-74; repos/effect/packages/effect/src/ui/internal/commandRun.ts:618
- Put component boundaries around what changes often. A message re-runs only its own component's whole view, and the diff stops at a child whose props are equal. Depth does not multiply updates.
  - Evidence: repos/effect/packages/effect/src/ui/Renderer.ts:5-10; repos/effect/packages/effect/src/ui/internal/kernel.ts:1867-1901
- Do not pass functions as props: a fresh function re-renders the child each time. Send events up with `onEmit`, which is not compared. Inline objects and arrays are fine, but a big structure costs a deep compare when its reference changed.
  - Evidence: repos/effect/packages/effect/src/ui/internal/equal.ts:15-31; repos/effect/packages/effect/src/ui/internal/kernel.ts:1879-1899
- For rows inside one component use h.lazy with a row function declared outside the view, arguments that keep their references, and a different first argument per call. Guard it in tests with Scene.expectLazyReused().
  - Evidence: repos/effect/packages/effect/src/ui/View.ts:2137-2174; repos/effect/packages/effect/src/ui/testing/Scene.ts:402-414
- Beyond a few screens of rows use VirtualList. h.lazy still compares the arguments of every row on each message, so its cost follows the list's length.
  - Evidence: repos/effect/packages/effect/benchmark/ui/js-framework-benchmark/README.md ('What the results say'); repos/effect/packages/effect/src/ui/Virtualizer.ts:26,1207-1250. The 'few screens' threshold is advice, not measured
- Wrap a headless component (Dialog, Select, a provider's closure) in a small normal component when its parent renders often: its closure re-runs on every parent render.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:1695-1699; repos/effect/packages/effect/src/ui/internal/kernel.ts:1890
- Keep a provider's shared value small and let small components read it. Every reader re-renders when the value changes, and every provider update re-runs the provider's closure.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:3830-3835; repos/effect/ai-docs/src/90_ui/05_state/40_shared-state.ts:84-89
- Read a query low in the tree. A refetch renders its watcher twice even when the data is equal, since `waiting` is part of the result and there is no `select`.
  - Evidence: repos/effect/packages/effect/src/reactivity/AsyncResult.ts:130-138; repos/effect/packages/effect/src/ui/Component.ts:3757-3781
- Never do heavy work in `view` or `update`: a flush is synchronous and blocks input. Move it into a Command and split it with yields, since one long Effect.sync also blocks.
  - Evidence: repos/effect/packages/effect/src/ui/internal/kernel.ts:996-1037; repos/effect/packages/effect/src/ui/html/HtmlScheduler.ts:20-75
- Choose the Command mode. The default `concurrent` delivers results in completion order, so a slow old answer can overwrite a newer one: use `switch` for a latest-wins load, `queue` for ordered saves. For a search, use a query with `debounce` instead.
  - Evidence: repos/effect/packages/effect/src/ui/Command.ts:189-215; repos/effect/packages/effect/src/ui/internal/schedule.ts:75-140; repos/effect/packages/effect/src/ui/Component.ts:4133-4140
- Avoid the first-load waterfall: split pages with Component.lazy, declare Router.prefetch for link intent, and size the server budget to the page's data, since a slow query delays the whole response.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:5925-5992; repos/effect/packages/effect/src/ui/Router.ts:1444-1492; repos/effect/packages/effect/src/ui/html/HtmlServer.ts:5-18
- Measure first: provide Renderer.slowPhases with budgets for update, view and flush. It is off unless provided.
  - Evidence: repos/effect/packages/effect/src/ui/Renderer.ts:644-682

## The order the guides suggest

- **1. Basics: component, messages, Commands**
  - Read: repos/effect/ai-docs/src/90_ui/01_basics/LLMS.md, then 20_naming.ts, 30_updating-the-model.ts, 40_command-results.ts
  - Run: repos/effect/examples/ui/counter; then repos/effect/examples/ui/interrupting-commands for Commands
  - Why: The index says to read the basics first, then the guide for the task at hand (repos/effect/ai-docs/src/90_ui/index.md:9-10). The order below is the numbering of the chapters. To run an example, copy it outside the tree and replace `workspace:*` with 4.2.1; the counter also needs @effect/platform-node@4.2.1 for its devtools. This was checked for the counter only.
- **2. Composition: children, Layers, slots, structure**
  - Read: repos/effect/ai-docs/src/90_ui/02_composition/10_children.ts
  - Run: repos/effect/examples/ui/counters
  - Why: The first step past one component: keys, events up, a parent that holds only ids. 20_providing-layers.ts then shows how services arrive.
- **3. Headless components**
  - Read: repos/effect/ai-docs/src/90_ui/03_headless/10_drawing-a-headless-component.ts, beside fixtures/kit/Listbox.ts
  - Run: No example app of its own; repos/effect/examples/ui/launch shows kit components drawn this way
  - Why: Render props and compound components in this library's form. Needed before the kit and before providers, which are headless components too.
- **4. Data: queries and optimistic writes**
  - Read: repos/effect/ai-docs/src/90_ui/04_data/10_component-queries.ts, after apps/web/features/health/health-panel.ts, the project's own query
  - Run: repos/effect/examples/ui/routing (Query and lazy pages)
  - Why: Replaces React Query and Suspense habits. The stream guides 20 and 30 can wait.
- **5. State: ownership and sharing**
  - Read: repos/effect/ai-docs/src/90_ui/05_state/10_who-owns-the-state.ts, then 40_shared-state.ts
  - Run: repos/effect/examples/ui/launch: read src/shop/CartProvider.ts and Shop.ts, the smallest provider and its readers
  - Why: One owner per value, then providers. Atoms (60_sharing-atoms.ts) come last, for state used outside the tree.
- **6. Forms and files**
  - Read: repos/effect/ai-docs/src/90_ui/06_forms/10_validation.ts
  - Run: repos/effect/examples/ui/auth (src/pages/login/LoginPage.ts); file-preview for files
  - Why: Joins the Model, derived errors, a query as an async check and a guarded submit.
- **7. Browser APIs**
  - Read: repos/effect/ai-docs/src/90_ui/07_browser/10_mounts.ts
  - Run: repos/effect/examples/ui/canvas-art; web-components for custom elements
  - Why: What replaces useRef with useEffect, and window listeners.
- **8. Routing**
  - Read: repos/effect/ai-docs/src/90_ui/fixtures/routes.ts and fixtures/App.ts, then 08_routing/10_routing.ts
  - Run: repos/effect/examples/ui/routing; auth for guards
  - Why: The route is a typed value in the root's Model. The chapter's own file only mounts the app, so the fixtures carry the lesson.
- **9. Server rendering and hydration**
  - Read: repos/effect/ai-docs/src/90_ui/09_server/10_server-rendering.ts, then 20_hydration.ts
  - Run: repos/effect/examples/ui/domains; or this project's apps/web, which already renders on the server
  - Why: Budget, public state and what the browser adopts. This differs most from Next.js.
- **10. Testing**
  - Read: repos/effect/ai-docs/src/90_ui/10_testing/10_story.ts, then 30_scene.ts and 60_play.ts
  - Run: repos/effect/examples/ui/counter/src/Counter.story.test.ts
  - Why: The chapter comes late in the numbering, but a Story needs only the basics. Taking it right after chapter 1 is a possible teaching change, and it is my suggestion, not the guides'.
- **11. The kit**
  - Read: repos/effect/ai-docs/src/90_ui/11_kit/10_dialog-form.ts, then 20_styled-wrappers.ts
  - Run: repos/effect/examples/ui/domains (kit popups); virtual-list for long lists
  - Why: Dialogs, fields and toasts, and the one place to style them. Needs chapters 3 and 5.
- **12. Other hosts and devtools**
  - Read: repos/effect/ai-docs/src/90_ui/12_hosts/10_sharing-logic.ts; repos/effect/packages/ui/devtools/README.md
  - Run: repos/effect/examples/ui/snake, compared with snake-tui
  - Why: Optional for the web, except the devtools: their timeline shows each message and its cause, so turning them on from chapter 1 helps (suggestion).

## Facts the area checkers added

- core: The default Command mode `concurrent` delivers results in completion order, so a slow earlier request overwrites a newer one, as with a React fetch without an ignore flag. A search or load Command needs `mode: "switch"`; `queue` delivers in issue order. — repos/effect/packages/effect/src/ui/internal/schedule.ts, `deliverable` (after line 118) and Command.ts:304; experiment on TestHost 4.2.1: `first` (60 ms) and `second` (10 ms) issued in that order ended with the Model `first`
- core: There is no Fragment. A `view`, a headless closure and a fallback return exactly one node, so several roots need a wrapper element, such as a div with `display: contents`. Arrays are allowed only as children. — repos/effect/packages/effect/src/ui/View.ts:483-499 (Children, Content); ai-docs/src/90_ui/11_kit/20_styled-wrappers.ts ('A view returns one node, so the trigger and portal share a wrapper'); own tsc run: `view: (h) => [h.p("a"), h.p("b")]` gives TS2769
- core: Besides `onPropsChange`, a component can turn two other changes into a message for `update`: `onChange` on a `queries` entry when its result changes, and `onChange` on a `reads` entry when a provider's value changes. These replace a React effect that watches fetched data or context. — repos/effect/packages/effect/src/ui/Component.ts:2529-2543 (query OnChange), 3790-3803 (doc of `reads`); internal/queryRun.ts:618-620
- core: State can also live outside the component tree. `UiAtom.share(atom, { name, schema })` turns an Effect Atom into a shared key that components list in `reads` and write with a silent Command, and `UiAtom.family` does it per member. It is the nearest counterpart of Jotai or an external store, and it needs an `AtomRegistry`. — repos/effect/packages/effect/src/ui/UiAtom.ts:1-30
- core: A reusable view function that takes children should infer their type with `C extends View.Children<M>` (`= []` when optional). Annotating the option as plain `View.Children<M>` erases the children's service requirements, so a missing provider is no longer a compile error. — repos/effect/ai-docs/src/90_ui/01_basics/60_view-functions.ts, comment above `Field`; repos/effect/packages/effect/src/ui/View.ts:483 (`R = any`)
- core: Several structural checks run only in development builds: duplicate child paths, duplicate sibling keys, and the `InterruptedByRemount` report for a child that moved and lost its running Commands. The `production` export condition swaps them for no-ops, so such a mistake is silent in production and must be caught in development or tests. — repos/effect/packages/effect/src/ui/internal/devOff.ts:3-29; internal/devOn.ts:21-60, 213-260; `#ui/dev` imports in the installed effect 4.2.1 package.json:33-36; `bun --conditions=production` rendered two unkeyed children with no error
- data: The counterpart of `useEffect(() => ..., [data])` is `onChange` on a `queries` entry: it gets the new result and returns a message for `update`, or undefined for none. It runs when a result is written, not when only the args change, and `update` already sees the result in $.queries. No report gives this as a claim; only the option's name appears. — repos/effect/packages/effect/src/ui/Component.ts:4152-4158; repos/effect/ai-docs/src/90_ui/04_data/10_component-queries.ts:42-50
- data: There is no concurrent rendering. A message re-runs only the view of the instance that got it; dirty instances render in one flush, scheduled as a microtask, parents before children. I found no priority or interruptible render, so nothing plays startTransition for a slow view. Only fiber work is time-sliced (5 ms budget). For speed, use small components (a child with equal props does not re-render) and `h.lazy(fn, ...args)`, which compares args by ===. — repos/effect/packages/effect/src/ui/Renderer.ts:5-14; internal/kernel.ts:2258-2259 (queueMicrotask) and 1826; html/HtmlScheduler.ts:19-45; View.ts:2137-2174 (h.lazy)
- data: A component re-renders on every change of its query's result, the `waiting` flag included: a refetch that brings equal data still renders the watcher twice (Success waiting, then Success). The `queries` entry type has no `select` or notifyOnChangeProps. Children with equal props stop the update, so put costly markup in a child component or h.lazy. — repos/effect/packages/effect/src/reactivity/AsyncResult.ts:130-138 (equality includes waiting); Component.ts:3757-3781 (entry options); TestHost probe at 4.2.1: after an invalidate with equal data the log read `render Success+w`, `start a`, `render Success`
- data: To keep a hidden tab or wizard step alive (React's <Activity>), bind the child with `children: ($) => ({ x: Component.child(C, {...}) })` and place it with `h.children.x()`. While unplaced it keeps its Model, query results, Subscriptions and running Commands, but its DOM nodes go, with scroll, focus and uncontrolled text. A child declared in the view loses its Model once a render leaves it out. — repos/effect/packages/effect/src/ui/Component.ts:6090-6134; View.ts:304-307
- data: Router.prefetch has limits: Back, forward, a reload and the first mount run nothing; link intent runs at most once per route every 30 seconds per declarer; a query whose args depend on loaded data is skipped, and so are feature children and children declared in a headless closure. With staleTime 0 the page shows the prefetched data and still refetches on mount. — repos/effect/packages/effect/src/ui/Router.ts:1454-1490; Component.ts:1695-1697
- data: Freshness after SSR depends on how the HTML was made. Per-request HTML hydrates its entries fresh, and until `adopted` completes or the Router first navigates a hydrated entry is not fetched even when stale. Prerendered or `static: true` HTML hydrates every entry stale and refetches it once, unless staleTime is "Infinity". — repos/effect/packages/effect/src/ui/html/HtmlServer.ts:173-182; html/HtmlHydrate.ts:992-994; html/HtmlServerVite.ts:26-30
- around: Every component is memoised by default, and by value. A parent update re-renders a child only when its props changed, each prop being compared by reference and then by Effect's structural `Equal.equals`. An inline `{ a: 1 }` prop or an inline `onEmit` handler therefore does not re-render the child, so the React.memo, useMemo and useCallback habit is not needed. `h.lazy` is stricter: it compares its arguments with `===`. — repos/effect/packages/effect/src/ui/internal/equal.ts:9-31, used at internal/kernel.ts:1826; View.ts:2238-2247 (sameArgs). Probe on TestHost: after a parent update with an inline object prop and an inline onEmit, the child's view ran 0 times. The guide text at Renderer.ts:8-9 says only 'compared shallowly'.
- around: No Command mode ignores a new run while one is going. The modes are `concurrent`, `switch` and `queue`. A double-submit guard is written in `update`: keep a `Submitting` state in the Model and issue nothing while it holds. — repos/effect/packages/effect/src/ui/Command.ts:190-215, the note at :206; example in repos/effect/ai-docs/src/90_ui/12_hosts/10_sharing-logic.ts (RequestedSave checks model.saving)
- around: A component renders from `init` at once, while the Layers given by `Component.provide` build in the background; its Commands and Subscriptions wait for them. If a provided Layer can fail, `onFailure` is required by the types. A React context provider has neither the asynchronous build nor a typed failure. — repos/effect/packages/effect/src/ui/Component.ts:5292-5294, and the type message at :5131
- around: Child identity is component name plus key. A second unkeyed child of the same component in one view fails the parent with an error, where React accepts unkeyed static siblings. `cond ? A(h, { props: a }) : A(h, { props: b })` is one instance that keeps its Model, so the branches need keys to start fresh. — repos/effect/packages/effect/src/ui/View.ts:314-323
- around: This project's component test shows a third way to fake, beside `...NoDeps` and a fake HttpClient. It mounts the fully wired component and provides `FetchHttpClient.Fetch` from outside. That works because Fetch is a Context.Reference with a default that no inner Layer provides, so the 'inner provide wins' rule does not block it. — apps/web/__tests__/health-panel.test.ts:39-48; repos/effect/packages/effect/src/http/FetchHttpClient.ts:36-38; run in a temp copy: 4 files, 8 tests passed
- around: Adding the devtools to this project's web needs one new package. `@effect/ui-devtools/node` also requires `@effect/platform-node`, an optional peer that npm does not force and whose absence broke the counter's build, and apps/web already has it as a dev dependency. — repos/effect/packages/ui/devtools/README.md:229; repos/effect/packages/ui/devtools/package.json:84-97; apps/web/package.json:18; the counter build in a temp copy failed with ERR_MODULE_NOT_FOUND until it was added. Not tried in apps/web itself.

## Questions only the owner decides

- How well do you know Effect itself (Effect, Layer, Schema, Stream)? If little, should the course begin with a short Effect primer, or teach each piece when a component first needs it?
- Where should the practice code live: a sandbox outside the repository, a new app under apps/* (this changes bun.lock, and copied example code fails the project's lint), or the real chat UI in apps/web?
- What should you build while learning: small separate exercises per React concept, or one growing app, such as the chat UI that the roadmap already plans?
- How do you want to work: you write the code and I review it, I write it and explain, or short tasks with failing tests that you make pass?
- How far should the first round go: productive on client-side features (basics, composition, data, state, forms, tests), or also routing, server rendering and hydration?

## Unverified

- Every path is relative to /Users/v/lab/app-template/.claude/worktrees/effect-ui.
- The React, Next.js, React Query, Radix, Framer Motion and React Native sides of the table are general knowledge, not checked against their sources.
- I ran no app, test or browser for this map. I read the cited guides and core files and repeated the absence searches; the experiments mentioned are those of the reports and their checkers, on effect 4.2.1 with the in-memory test host.
- Not observed in a real browser: hydration, link interception, focus and scroll, view transitions, popovers, hot reload, the devtools overlay.
- That no counterpart exists for custom hooks, Suspense, transitions, server components and server actions rests on text searches and on the exported modules, not on a statement by the authors.
- Only the counter example was started from a copy with 4.2.1 pins (by the reports). That the other examples run the same way is inferred from their package.json files; several also depend on @effect/ui-devtools, and launch depends on other example packages.
- The benchmark figures behind the h.lazy rule are the authors' own, for effect 4.1.6, not the pinned 4.2.1.
- Adding @effect/ui-devtools to apps/web, next to its server-rendering plugin, was not tried.
- Version 4.2.2 is already published and its changelog adds HtmlServer.renderToStream, so the row on streaming holds only for the pin. That code was not read.
