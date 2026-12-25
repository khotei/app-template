# Stability, gaps and risks: effect-ui, stage 1 research

Tree: `/Users/v/lab/app-template/.claude/worktrees/effect-ui` at `49d79405da`, `effect` 4.2.1; paths are relative to it.
Method: one `researcher` (`opus high`) read the area; a second (`opus medium`) tried to refute each claim, and its verdict stands in brackets. A corrected claim reads as its correction, with the first wording under it. Workflow run `wf_aa7a2e89-23d`, 2026-12-25.

## Summary

effect/ui is new and moves fast. It first shipped in 4.2.0 (npm: 2026-12-02), and every module is marked `@stability experimental`, so a patch release may break it. The pinned 4.2.1 already renamed one public key and one type, and tightened a few contracts; 4.2.2 is out since 2026-12-23. The official site has an API reference and launch articles, but no effect/ui guide in its docs. The real guide is the vendored ai-docs/src/90_ui.

Much of what React developers fear missing is present in another form: every child is a failure boundary, popups use the browser's top layer, View Transitions are built in, and SSR, hydration and a Vite plugin ship. Truly absent at the pin: JSX, server components, streaming HTML, prioritised or interruptible rendering, an i18n module, CSS-in-JS, and a mature third-party ecosystem. In-place hot reload needs `@effect/ui-devtools`, which this project does not install. The roadmap's fallback is TanStack Start on React 19.

## Claims

- **risks-1** [confirmed] Every public effect/ui module and export carries `@stability experimental`; there is no more stable subset. A check of the non-internal .ts files found none without a marker. The three host packages (devtools, native, opentui) carry the same marker.
  - Evidence: repos/effect/ai-docs/src/90_ui/index.md:7 ("Every effect/ui module is marked @stability experimental"); `git grep -h -o -E '@stability.*' -- repos/effect/packages/effect/src/ui | sort | uniq -c` -> 1897 experimental, no other value; with packages/ui added -> 2523 experimental, no other value
  - React: React's stable channel under semver has no equivalent here. Treat effect/ui like React's canary/experimental channel: names can change in a patch.
- **risks-2** [confirmed] The library's written policy: `experimental` means new features and breaking changes across patch versions; `unstable` means features in patches and breaks in minors; `stable` or untagged follows strict semver. Its maintainers are told to ship even breaks of experimental APIs as `patch`.
  - Evidence: repos/effect/MIGRATION.md:46-49; repos/effect/.agents/skills/changesets/authoring.md:39-45
  - React: No React counterpart. The practical consequence is an exact version pin, which this repo has (package.json catalog `effect`: "effect": "4.2.1").
- **risks-3** [confirmed] effect/ui exists since 4.2.0, moved in from a separate Effect-TS/ui repository. At 4.2.0 it was tagged `unstable` (breaks only in minors); 4.2.1 lowered the promise to `experimental`.
  - Evidence: repos/effect/packages/effect/CHANGELOG.md:430 and :242; `git grep -o '@stability [a-z]+' 9da852528f -- src/ui` -> 1816 unstable; no src/ui folder at commit 8172aa869c (effect 4.1.5); @since tags: 1958 x 4.2.0, 30 x 4.2.1, 8 x 4.3.0
- **risks-4** [corrected] Two exported names went, not one. `Component.Shared.Owner`, inside a namespace, also became `Component.Shared.Provider`. The net growth of about 70 names holds (1664 to 1734 by this count).
  - Checked by: `git diff --shortstat 9da852528f 91187959de`: 175 files, +11060/-4662; a sorted diff of all `export ...` lines, indented ones included, outside internal/ removes two: `export type Owner` and `export type SharedOwner`; CHANGELOG.md:264
  - As first reported: Between the project's two vendor pulls (4.2.0 on 2026-12-04, 4.2.1 on 2026-12-12) the folder changed by 175 files, +11060/-4662 lines. At the level of exported names only one disappeared: `Component.SharedOwner` became `Component.SharedProvider`. About 70 exported names were added.
  - Its evidence: `git diff --shortstat 9da852528f 91187959de -- repos/effect/packages/effect/src/ui`; a sorted diff of `export (const|class|interface|type...)` lines outside internal/ (1592 -> 1665) shows a single removed line, `export type SharedOwner`
- **risks-5** [confirmed] 4.2.1 did break code in ways a name diff misses: the `reads` entry key `owner` is now `provider`; code that builds VirtualList `Scrolled` values must supply `firstOffset` and `anchor`; block islands inside Markdown prose must be rewritten from `::Name{}` to `:Name{}`; `Component.provide` now rejects providers with events at the type level.
  - Evidence: repos/effect/packages/effect/CHANGELOG.md:264, :284, :144, :94
  - React: Most of these surface as compile errors, unlike many React upgrades, but the Markdown one fails at parse time.
- **risks-6** [confirmed] Recommended idioms change too, not only names. In 4.2.0 the guide said a child cannot reset its draft when a prop changes and advised lifting the draft; 4.2.1 added `onPropsChange` and rewrote that guide around it.
  - Evidence: `git diff 9da852528f 91187959de -- repos/effect/ai-docs/src/90_ui/05_state/20_resetting-a-draft.ts`; repos/effect/packages/effect/CHANGELOG.md:258; the 90_ui guides changed in 65 files (+685/-226)
  - React: `onPropsChange` answers the job of `useEffect` on a prop or setState-during-render. It returns a message, handled before the next render, so there is no extra render with stale state.
- **risks-7** [confirmed] For this project the 4.2.0 -> 4.2.1 upgrade cost little: the new marker produced 13 type-checker warnings that failed `tsc -b` until `experimentalApiUsage` was lowered to a suggestion. The health panel rewrite in the same commit was a choice, not forced.
  - Evidence: message of commit 91187959de (`git show 91187959de`); tsconfig.base.json:44; the commit touches only health-panel.ts and its test in apps/web
- **risks-8** [confirmed] The pin is already one release behind: effect 4.2.2 was published on 2026-12-23. Its changelog adds `HtmlServer.renderToStream`, `Query.invalidate` as an Effect, route masks and `HtmlMount.Size`, and changes `View.Content` typing so spread or copied builders are rejected.
  - Evidence: https://registry.npmjs.org/effect (dist-tag latest 4.2.2; times 4.2.0 2026-12-02, 4.2.1 2026-12-06, 4.2.2 2026-12-23); CHANGELOG.md at GitHub tag effect@4.2.2, entries #12156, #11646, #11959, #12208, #12117. Beyond the pin, not checked in code
- **risks-9** [confirmed] The API reference on effect.website lists the effect/ui modules (116 distinct links contain effect/ui) and the ui-devtools, ui-native and ui-opentui packages. The one module page inspected, Component, links its sources at v4.2.0, so the website is behind the pin.
  - Evidence: curl https://effect.website/docs/v4/api/effect -> 200; `/docs/v4/api/effect/ui/Component` -> 200, its source links say v4.2.0 / blob 41ae3ce
  - React: Unlike react.dev, the website is not the place to learn from; the vendored source and guides are.
- **risks-10** [confirmed] The site's docs navigation has no effect/ui guide. Outside the API reference there is one launch post (blog/effect-ui), a release post, and an interactive overview at ui.effect.website whose source is the vendored examples/ui/launch. The 12 chapters of ai-docs/src/90_ui are the only structured guides found.
  - Evidence: links of https://effect.website/docs/v4/getting-started (where /docs/v4/guides redirects) contain no ui page; /docs/v4/ui and /docs/v4/guides/ui -> 404; https://effect.website/blog/effect-ui -> 200; https://ui.effect.website/article.md -> 200; repos/effect/examples/ui/launch/src/article.md:9
  - React: No react.dev/learn equivalent.
- **risks-11** [confirmed] Views are not JSX. A view is a function `(h, model) => ...` that calls typed builders such as `h.div.class("x").children(...)`, and a child component is called as `Child(h, { key, props, onEmit })`.
  - Evidence: `git grep -i -P '\bjsx\b|\.tsx\b|jsx-runtime'` over src/ui, 90_ui and devtools/src -> 0 lines; no .tsx/.jsx tracked in packages/effect, packages/ui, examples/ui, apps/web or packages/ui; example at repos/effect/ai-docs/src/90_ui/02_composition/10_children.ts:40-66
  - React: JSX / React.createElement. The analogy breaks at `h`: it carries the component's message type, so handlers are message values checked against `update`, not closures that call setState.
- **risks-12** [confirmed] There is no thing called an error boundary; every child already is one. A failed child shows its `fallback` (or nothing at all) until its key changes, the rest of the page keeps working, and the parent hears it through `onFailure`. A failed root shows the root's fallback.
  - Evidence: pattern `error.?boundar` (case-insensitive) -> 0 lines; repos/effect/ai-docs/src/90_ui/02_composition/10_children.ts:57-61; repos/effect/packages/effect/src/ui/View.ts:302-305; repos/effect/packages/effect/src/ui/html/BrowserHost.ts:470-472
  - React: ErrorBoundary. It breaks in three places: the default is a blank spot rather than an unmounted tree; reset is by key; expected errors do not come here but arrive as typed failures of a query or Command.
- **risks-13** [confirmed] There is no createPortal equivalent. Kit popups expose a part named `portal`, but it is a `<div>` shown in the browser's top layer through the popover API, drawn where the view puts it; `topLayer: false` keeps it in place.
  - Evidence: pattern `portal` -> 136 lines, all kit parts or docs; repos/effect/packages/effect/src/ui/kit/Dialog.ts:36-41; repos/effect/packages/effect/src/ui/html/BrowserHost.ts:30
  - React: createPortal / Radix Portal. The name is the same but nothing moves in the DOM, so CSS inheritance and ancestor selectors still apply. Rendering into another DOM node means a second mount.
- **risks-14** [confirmed] There are no concurrent-rendering features: no transition, deferred value, or render priority. Dirty instances render together in one flush scheduled on a microtask. `HtmlScheduler` does have three priority lanes and 5 ms slices, but they schedule Effect fibers (Commands, Subscriptions), not view rendering.
  - Evidence: pattern `startTransition|useTransition|useDeferredValue|concurrent|time.?slic` -> 11 lines, none about rendering; repos/effect/packages/effect/src/ui/Renderer.ts:5-11; repos/effect/packages/effect/src/ui/html/BrowserHost.ts:479-480; repos/effect/packages/effect/src/ui/internal/kernel.ts:2259; repos/effect/packages/effect/src/ui/html/HtmlScheduler.ts:28-60
  - React: startTransition / useDeferredValue. That a long view cannot be interrupted is inferred from the microtask flush. The substitutes are narrow components, `h.lazy` rows, VirtualList, `switch` mode Commands, and a query that keeps the last value with `waiting: true`.
- **risks-15** [confirmed] At the pin, server rendering is one-shot: `renderToHtml` waits for queries until a budget (default 500 ms), then serialises once into strings. What misses the budget renders its loading state and the browser fetches it. Commands never run on the server.
  - Evidence: repos/effect/packages/effect/src/ui/html/HtmlServer.ts:5-9 and :211-236; `HttpServerResponse.text(options.document(rendered))` at repos/effect/packages/effect/src/ui/html/HtmlServerHttp.ts:199; pattern `ReadableStream|renderToStream|streaming|Suspense` finds no HTML streaming
  - React: renderToPipeableStream with Suspense boundaries. The budget is one deadline for the whole page, not per boundary. 4.2.2 adds renderToStream (see risks-8).
- **risks-16** [confirmed] There are no server components and no server actions. The nearest forms are `Component.provide(..., { server: false })`, which leaves an instance to the client, and Markdown islands, which are components embedded in Markdown content.
  - Evidence: pattern `server.?component|use server|server action|server function` -> 0 lines; apps/web/features/health/health-panel.ts (HealthPanel ends with `{ server: false }`); repos/effect/ai-docs/src/90_ui/09_server/30_markdown.ts:54-69
  - React: RSC / Next.js 'use client'. All component code ships to the client and hydrates; a server function becomes an HttpApi or RPC endpoint called through a Query or a Command (UiHttpApi, UiRpc).
- **risks-17** [confirmed] There is no i18n module (no message catalogue or translation API). Date and text-matching kit components take a `locale` and use Intl, and `DirectionProvider` flips arrow keys for right-to-left layouts. Some built-in strings default to English, such as "Dismiss", and are overridable by a prop.
  - Evidence: pattern `i18n|internationali|Intl\.|locale` -> 205 lines, all kit locale handling plus one router comment (repos/effect/packages/effect/src/ui/html/BrowserRouter.ts:168); repos/effect/packages/effect/src/ui/kit/Calendar.ts:256-260; repos/effect/packages/effect/src/ui/kit/DirectionProvider.ts:1-30; repos/effect/packages/effect/src/ui/kit/Combobox.ts:513
  - React: react-intl / next-intl have no counterpart here. The project's roadmap puts i18n out of scope.
- **risks-18** [confirmed] Animation exists in browser terms only: `$.set(...).viewTransition(types)` wraps an update in the View Transitions API, kit parts write `data-starting-style` and `data-ending-style` for CSS transitions, and `HtmlSubscription.onAnimationFrame` drives frames. No spring, gesture or layout-animation library was seen for the web.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:922-957; repos/effect/ai-docs/src/90_ui/08_routing/20_view-transitions.ts:42; repos/effect/ai-docs/src/90_ui/11_kit/20_styled-wrappers.ts (stylesheet comment after AppDialog); repos/effect/packages/effect/src/ui/html/HtmlSubscription.ts:762; pattern `animat` -> 237 lines
  - React: React's <ViewTransition> / Framer Motion. The transition is the document's, so every update in that flush animates and two roots asking in one frame conflict.
- **risks-19** [confirmed] There is no styling solution. The kit is unstyled; you give classes to your own elements and style by the data attributes the parts write. Helpers are `Html.classNames`, `.class(cond && "x")` and `.style({...})` with typed CSS properties.
  - Evidence: pattern `tailwind|css.?in.?js|css module` -> no styling library; repos/effect/ai-docs/src/90_ui/11_kit/LLMS.md:3-7; repos/effect/packages/effect/src/ui/html/Html.ts:1608
  - React: Same position as Radix or Base UI plus your own CSS. styled-components has no counterpart, but any class-based CSS works. The guides teach wrapping the kit once in app-level view functions.
- **risks-20** [confirmed] A Vite plugin ships in effect itself (`effect/ui/html/HtmlServerVite`) for SSR in dev, prerendering and a server build. In-place hot reload is separate: the Vite plugin of `@effect/ui-devtools` adds the HMR handlers. It keeps state only for simple components; those with queries, shared state, parts, slots or a Layer fall back to a page reload that restores saved state.
  - Evidence: repos/effect/packages/effect/src/ui/html/HtmlServerVite.ts:1-30 and :310; repos/effect/packages/ui/devtools/src/node/DevToolsVite.ts:301-314
  - React: React Fast Refresh, which is on by default and works per component including hooks. Here a data component reloads the page, though Models and query results are restored if they still decode.
- **risks-21** [confirmed] This project does not install `@effect/ui-devtools`, so today it has neither the inspector nor in-place hot reload. It carries its own small plugin that reloads the page when a server module is saved, marked as a workaround.
  - Evidence: `grep ui-devtools package.json apps/web/package.json bun.lock` -> no match; apps/web/vite.config.ts (`reloadOnServerSave`, WORKAROUND(no issue))
  - React: Like working in React without React DevTools and without Fast Refresh. Adding the package is the cheapest gain for a learner.
- **risks-22** [confirmed] Accessibility is a design goal of the kit: components set roles and ARIA, manage focus, and are ported from Base UI by a written checklist that demands tests for ARIA, keyboard and disabled states. No automated audit such as axe was found, and only five components have real-browser checks (collapsible, dialog, menu, radio-group, select).
  - Evidence: repos/effect/.agents/skills/port-base-ui-component/SKILL.md:1-150; roles typed from WAI-ARIA 1.2 at repos/effect/packages/effect/src/ui/html/Html.ts:853; `git grep -i -P 'axe-core|jest-axe'` hits only bundled Scalar and Slack emoji data; repos/effect/packages/effect/test/ui/kit/browser/check-*.mjs
  - React: Base UI is the direct ancestor of the kit, so its anatomy docs transfer. Real screen-reader coverage is not evidenced in the repo.
- **risks-23** [confirmed] The devtools are rich for their age: overlay, instance tree, causal chain of each message, time travel, an MCP server for agents and a component workbench. They are versioned in lockstep with effect (4.2.1), have seven test files plus browser checks, and are experimental as well.
  - Evidence: repos/effect/packages/ui/devtools/README.md; repos/effect/packages/ui/devtools/package.json (4.2.1); `git ls-files repos/effect/packages/ui/devtools`
  - React: React DevTools plus Redux DevTools. Time travel works because every state change is a logged message; React DevTools cannot replay.
- **risks-24** [corrected] It is several dozen small packages, not a handful: also Astro islands, NativeScript, Qt and SwiftUI hosts, web-component wrapper generators, a styling runtime and a Storybook framework. They are weeks old and mostly 0.x, so no mature ecosystem exists, but 'barely exist' understates the count. The versions and dates of the four named packages hold. None was tried.
  - Checked by: npm registry search `effect-ui` on 2026-12-25 returned about 35 related third-party packages; registry entries for the four named packages match; Html.ts:2545
  - As first reported: Third-party components barely exist. npm search shows a handful of packages, all created around or after the 4.2 release and mostly 0.x: a Material 3 kit, a table library, a Storybook framework, a React host, a TSX layer. The supported escapes are web components (`Html.customElement`) and mounts around imperative widgets.
  - Its evidence: npm registry search `effect-ui` on 2026-12-25; @nmnmcc/material 0.4.0 (created 2026-12-13), effect-table 0.3.0 (2026-12-09), effect-ui-react 0.5.1 (2026-12-05), effect-ui-tsx 0.2.0 (2026-11-30); repos/effect/packages/effect/src/ui/html/Html.ts:2545; repos/effect/ai-docs/src/90_ui/07_browser/10_mounts.ts
  - React: No npm ecosystem comparable to React's. A React component cannot be used as an effect/ui child; it has to sit behind a mount or a custom element. None of these packages was tried.
- **risks-25** [confirmed] The code carries no TODO or FIXME: 0 matches in 262 files. The roadmap's fallback for the web app is TanStack Start on React 19, `@effect/atom-react` over the generated client and Chakra UI v3, used only if a run shows effect/ui falling short of the Goal, and on the owner's word.
  - Evidence: `git grep -w -E 'TODO|FIXME' -- repos/effect/packages/effect/src/ui | wc -l` -> 0; docs/knowledge/roadmap.md:67-69
  - React: `@effect/atom-react` is vendored at repos/effect/packages/atom/react, so Atoms and the generated client would carry over; components, routes and Commands would not (inferred).

## Building blocks

| Name | Where | Role | Signature |
|---|---|---|---|
| `Child boundary: key, onEmit, onFailure, fallback` | `repos/effect/packages/effect/src/ui/View.ts:296` | What each child call takes; the replacement for ErrorBoundary | `Child(h, { key, props, onEmit, onFailure, fallback })` |
| `Component.provide` | `repos/effect/packages/effect/src/ui/Component.ts:5508` | Gives a component its Layers or shared-state providers; `{ server: false }` leaves the instance to the client; the natural seam for the app's services | `provide(component, layer \| list, { onFailure?, server? })` |
| `Component.lazy` | `repos/effect/packages/effect/src/ui/Component.ts:5986` | Code splitting with a fallback and preload; the React.lazy counterpart, without Suspense | `lazy(name, () => Promise<Component>)` |
| `BrowserHost.mount` | `repos/effect/packages/effect/src/ui/html/BrowserHost.ts:519` | Mounts a root as a Layer; the createRoot counterpart | `mount(component, props, container, options?)` |
| `BrowserHost.defineElement` | `repos/effect/packages/effect/src/ui/html/BrowserHost.ts:767` | Publishes a component as a custom element; the exit route into a React app |  |
| `Html.customElement` | `repos/effect/packages/effect/src/ui/html/Html.ts:2545` | Typed use of a third-party web component; the entry route for outside widgets | `customElement({ tag, properties, events })` |
| `HtmlServer.renderToHtml` | `repos/effect/packages/effect/src/ui/html/HtmlServer.ts:211` | One-shot server render under a budget (default 500 millis) | `renderToHtml(component, props, { budget?, key?, static?, includeProps?, nonce? }) => Effect<Rendered<Model>>` |
| `layerHttp` | `repos/effect/packages/effect/src/ui/html/HtmlServerHttp.ts:119` | Serves a routed app on HttpRouter: 404s, redirects and pages | `layerHttp(App, { routes, document, budget?, base? })` |
| `HtmlServerVite.plugin` | `repos/effect/packages/effect/src/ui/html/HtmlServerVite.ts:310` | Vite plugin for SSR in dev, prerender and server build; it is not the HMR plugin | `plugin(options: Options): Plugin` |
| `DevToolsVite.plugin` | `repos/effect/packages/ui/devtools/src/node/DevToolsVite.ts:320` | Overlay, MCP server and in-place hot reload during vite dev; not installed in this project | `plugin(options?: { overlay, hot, dispatch, port, size, fields, workbench })` |
| `HtmlScheduler.make` | `repos/effect/packages/effect/src/ui/html/HtmlScheduler.ts:97` | Slices fiber work into 5 ms browser tasks with three priority lanes; does not prioritise rendering | `make(options?: { budget?: Duration.Input }): Scheduler` |
| `h.lazy` | `repos/effect/packages/effect/src/ui/View.ts:2279` | Skips rebuilding a subtree when its arguments are the same; the closest thing to React.memo inside a view | `h.lazy(fn, ...args)` |
| `effect/ui/kit` | `repos/effect/packages/effect/src/ui/kit/index.ts:1` | 57 exported unstyled modules (Dialog, Menu, Select, Toast, VirtualList...), the Base UI counterpart |  |

## Patterns

### Every child is a failure boundary

When: Anywhere React code would add an ErrorBoundary with a resetKey

Source: `repos/effect/ai-docs/src/90_ui/02_composition/10_children.ts:50`

```ts
NoteEditor(h, {
  key: `${note.id}:${model.generation}`,
  props: { note },
  // One handler per event tag, checked against this component's
  // messages. Return `undefined` to ignore an event.
  onEmit: { Saved: (event) => OpenNotesMessage.SavedNote({ id: event.note.id }) },
  // Every child is a failure boundary. A failed child shows `fallback`
  // until its key changes, the rest of the page keeps working, and
  // `onFailure` tells the parent.
  onFailure: () => OpenNotesMessage.FailedEditor({ id: note.id }),
  fallback: () => h.p(`"${note.title}" couldn't be opened.`)
})
```

### App-level wrapper over a kit component (the kit seam)

When: Before using any kit component in features, so a kit change or a swap touches one file

Source: `repos/effect/ai-docs/src/90_ui/11_kit/20_styled-wrappers.ts:17`

```ts
export const SettingSwitch = <M>(h: Html.H<M>, options: {
  readonly label: string
  readonly checked: boolean
  readonly onToggle: (checked: boolean) => M
}) =>
  Switch(h, {
    props: { checked: options.checked },
    onToggle: ({ checked }) => options.onToggle(checked),
    view: (parts) =>
      // A `<label>` around the root names the switch.
      h.label.class("setting").children(
        parts.root(h.button.class("switch")).children(
          parts.thumb(h.span.class("switch-thumb"))
        ),
        options.label
```

### Popup in the top layer instead of a portal

When: Dialogs, menus, popovers

Source: `repos/effect/ai-docs/src/90_ui/11_kit/10_dialog-form.ts:67`

```ts
view: (dialog) =>
  h.div(
    dialog.trigger(h.button.class("button")).children("Rename"),
    // The portal is `undefined` while the dialog is closed.
    dialog.portal(h.div)?.children(
      dialog.viewport(h.div.class("viewport")).children(
        dialog.popup(h.div.class("popup")).children(
          dialog.title(h.h2).children("Rename note"),
```

### View transition asked for by the update

When: Animating a navigation or a layout switch

Source: `repos/effect/ai-docs/src/90_ui/08_routing/20_view-transitions.ts:42`

```ts
update: ($, { route }) => $.set({ route }).viewTransition(directionOf($.model.route, route)),
```

### Code splitting without Suspense

When: A page or heavy feature in its own chunk

Source: `repos/effect/ai-docs/src/90_ui/02_composition/60_code-splitting.ts:23`

```ts
const SearchPage = Component.lazy(
  "SearchPage",
  () => import("#pages/search/SearchPage").then((module) => module.SearchPage)
)
```

### One budget for the whole server render

When: Choosing how long the page may wait for data

Source: `repos/effect/ai-docs/src/90_ui/09_server/10_server-rendering.ts:36`

```ts
const Pages = layerHttp(App, {
  routes: AppRoute,
  // One deadline for the whole render. Whatever misses it renders its loading
  // state and the browser fetches it after hydration. Size it to the page's
  // data, not to the slowest possible request.
  budget: "300 millis",
```

### A third-party web component as a typed element

When: The kit lacks a widget and a custom element exists

Source: `repos/effect/packages/effect/src/ui/html/Html.ts:2519`

```ts
const ColorPicker = Html.customElement({
  tag: "hex-color-picker",
  properties: { color: Schema.String },
  events: { "color-changed": Schema.Struct({ value: Schema.String }) }
})
```

## Traps for a React developer

- A patch upgrade can break the UI: `experimental` allows it by policy (repos/effect/MIGRATION.md:46-49). Read the changelog on every effect bump, even one made for the server.
- A child that fails without a `fallback` leaves a blank spot, not a crash you would notice (repos/effect/packages/effect/src/ui/Component.ts:1731). In React the missing boundary would unmount the whole tree.
- A failed child stays failed until its key changes (repos/effect/ai-docs/src/90_ui/02_composition/10_children.ts:57-59). There is no reset callback; put a counter in the key.
- If a shared-state provider placed by `Component.provide` fails, its host fails too, and at a root the mount crashes (repos/effect/ai-docs/src/90_ui/05_state/45_app-wide-providers.ts:135-136).
- `dialog.portal` is not createPortal: it returns `undefined` while closed, so chain with `?.`, and the node stays where the view draws it (repos/effect/packages/effect/src/ui/kit/Dialog.ts:29-41).
- The priorities in HtmlScheduler concern fibers, not rendering, and one long synchronous step still blocks the page (repos/effect/packages/effect/src/ui/html/HtmlScheduler.ts:62-72). Do not look for startTransition there.
- `mode: "concurrent"` on a Command means runs overlap; it has nothing to do with concurrent rendering (repos/effect/packages/effect/src/ui/Command.ts:196 and :215).
- Suspense habits mislead: a query's loading, failure and success are matched in the view, and only a lazy component's module load or a child failure uses `fallback` (repos/effect/ai-docs/src/90_ui/01_basics/40_command-results.ts:87; repos/effect/packages/effect/src/ui/Component.ts:5925-5975).
- A failed chunk load may stay failed in the browser's module map until the page reloads (repos/effect/packages/effect/src/ui/Component.ts:5957-5962).
- Start a built server with NODE_ENV=production, or it runs development checks that the production client skips (repos/effect/packages/effect/src/ui/html/HtmlServerVite.ts:63-82).
- An installed component library must load the same copy of `effect` as the app during SSR, or its views vanish from the page with only a logged error (repos/effect/packages/effect/src/ui/html/HtmlServerVite.ts:91-101).
- The website's API page for Component points at 4.2.0 sources, before the owner -> provider rename; launch-week posts may show the old key (repos/effect/packages/effect/CHANGELOG.md:264).
- `AsyncResult`, which every query view uses, lives in effect/reactivity and is `unstable`, not `experimental`: a slightly stronger promise than the ui modules (markers in repos/effect/packages/effect/src/reactivity/AsyncResult.ts: 49 x unstable).
- Fast in absolute terms but not faster than React everywhere: the authors' own benchmark gives 4.12x vanilla against React's 6.44x overall, yet it is slower on 'update every 10th row' (16.1 ms against 12.9 ms) and the bundle is no smaller (52.8 kB against 51.4 kB) (https://ui.effect.website/article.md, Performance; repos/effect/examples/ui/launch/src/domain/Results.ts:104).

## Options

- Learn at the pin (4.2.1) with the vendored guides. Gain: guides, code and project agree, and nothing moves under the learner. Cost: no streaming SSR and none of the 4.2.2 fixes.
- Bump to 4.2.2 first, then learn. Gain: `renderToStream`, `Query.invalidate`, route masks, many router and hydration fixes. Cost: a vendor pull and its checks before the first lesson, and the 4.2.2 code was not read for this report.
- Rely on: the mental model (Model, messages, pure update, Commands, queries, Layers) and the stable Effect modules under it (Schema mostly, Layer, Context, Effect, Stream). Gain: this knowledge survives renames and is useful on the server. Cost: slower visible progress than copying kit components.
- Keep behind a seam: kit components wrapped once in packages/ui or an app components folder, and data access through the project's own services and generated client provided by Layers. Gain: a kit rename or the React fallback touches few files. Cost: a wrapper per component used, and a second place to look.
- Do not wrap the core (Html.component, Command, Query) in own abstractions. Gain: guides, devtools and agents' knowledge apply directly. Cost: a break in those APIs has to be fixed at every use, though TypeScript points at most of them.
- Install @effect/ui-devtools for the learning phase. Gain: the message log, time travel and in-place hot reload. Cost: one more experimental dependency to pin, dev-only.
- For a missing widget: a web component through Html.customElement (typed, clean, but limited choice), a mount around an imperative library (any library, but you own its lifecycle), or a third-party effect/ui package (native fit, but weeks old and 0.x).
- JSX through the third-party effect-ui-tsx. Gain: familiar syntax. Cost: at 0.2.0 it declares peers `effect ^4.1.7` and `@effect/ui 0.0.0`, so its fit with 4.2.1 is unproven, and no official guide or example uses it.

## Unverified

- Nothing was run: no app was started, no SSR, hot reload, screen reader or benchmark was tried. All behaviour is as the code comments, guides and signatures state it.
- The 4.2.2 facts come from its changelog at the GitHub tag and npm metadata only; its code is not vendored.
- That a long-running view cannot be interrupted is inferred from the microtask flush, not measured.
- Whether the kit passes an accessibility audit: no axe or screen-reader evidence was found in the repo, which does not prove none exists elsewhere.
- The npm packages named were seen in search results and metadata only; their quality, and whether they work at 4.2.1, is unknown.
- The benchmark numbers are the library authors' own.
- The absence of a guide on effect.website rests on the docs navigation links and two guessed URLs (404); a page not linked there would be missed. Only the Component page was checked for the version the API reference was built from.
- The name diff between 4.2.0 and 4.2.1 compares exported declaration names, not signatures or members; further signature-level breaks may exist beyond the changelog entries cited.
- Some searches were redone with Perl patterns because `\b` did not match under git grep -E here; the counts reported are from the patterns as quoted.

## Reading order

1. `repos/effect/ai-docs/src/90_ui/index.md`: What effect/ui is, its stability statement, and the list of guide chapters
2. `repos/effect/MIGRATION.md`: Lines 40-60: what stable, unstable and experimental promise
3. `repos/effect/packages/effect/CHANGELOG.md`: The effect/ui entries of 4.2.0 and 4.2.1 show the pace and kind of change
4. `repos/effect/packages/effect/src/ui/Renderer.ts`: Lines 1-22: how rendering works, which explains why there are no transitions or priorities
5. `repos/effect/ai-docs/src/90_ui/02_composition/10_children.ts`: Keys, events and the built-in failure boundary
6. `repos/effect/ai-docs/src/90_ui/11_kit/20_styled-wrappers.ts`: Styling, and the wrapper seam that isolates the kit
7. `repos/effect/ai-docs/src/90_ui/08_routing/20_view-transitions.ts`: The built-in animation story
8. `repos/effect/packages/effect/src/ui/html/HtmlServer.ts`: Module docs: one-shot SSR, the budget, what runs on the server
9. `repos/effect/packages/ui/devtools/README.md`: Setting up the overlay and hot reload, the best learning aid available
10. `docs/knowledge/roadmap.md`: Entry 7, web-app: the scope this project wants from effect/ui and its fallback
