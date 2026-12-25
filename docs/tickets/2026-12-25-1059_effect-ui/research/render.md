# Rendering and performance: effect-ui, stage 1 research

Tree: `/Users/v/lab/app-template/.claude/worktrees/effect-ui` at `49d79405da`, `effect` 4.2.1; paths are relative to it.
Method: one `researcher` (`opus high`) read the area; a second (`opus medium`) tried to refute each claim, and its verdict stands in brackets. A corrected claim reads as its correction, with the first wording under it. Workflow run `wf_aa7a2e89-23d`, 2026-12-25.

## Summary

A view is a plain data tree (Element, Text, Child, Outlet) built by a pure `(h, model)` function. Rendering is a virtual DOM bounded by components. A message runs `update` synchronously; a changed Model reference marks that one instance dirty; a microtask flush re-runs the view of each dirty instance and diffs it against its last tree, writing the DOM as it walks. The diff stops at a child component, which re-renders only if its props differ under a structural comparison, so every component is memoized by default. Inside one component `h.lazy` skips subtrees. There is no interruptible render and no transition priority: only Effect fiber work (Commands, Subscriptions) is time-sliced, in 5 ms budgets. Lists use element keys and a longest-increasing-subsequence move. The kit's `VirtualList` windows long lists. Speed comes from preserving references in `update`, keeping components small, using `h.lazy` for rows, and using VirtualList beyond that. Paths are relative to /Users/v/lab/app-template/.claude/worktrees/effect-ui.

## Claims

- **render-1** [confirmed] The library states its own design as 'a virtual DOM bounded by components': a message re-runs only the view of the instance that received it, the diff stops at a child, a child re-renders only when its props change, and dirty instances render in one flush, parents before children.
  - Evidence: repos/effect/packages/effect/src/ui/Renderer.ts:5-10; implemented in repos/effect/packages/effect/src/ui/internal/kernel.ts:996-1037 (flushNow) and 1867-1901 (patchChild)
  - React: React's virtual DOM and reconciliation. The break: a React state change re-renders the whole subtree below unless memo stops it; here the subtree is stopped by default at the first child whose props are equal.
- **render-2** [confirmed] A View is plain data: a Node is an Element, a Text, a Child or an Outlet (slot placeholder). Handlers, event options, key, ref and mount are fields of the Element record, and a handler is a message value or a function of a plain payload.
  - Evidence: repos/effect/packages/effect/src/ui/View.ts:62-66, 121-123, 243-262, 329-363
  - React: The element object JSX produces. The break: no JSX (a chained builder on `h`), no closures over setState (handlers are messages), no event object in component code.
- **render-3** [corrected] True for an update that issues nothing. Returning the same Model together with a Command still renders the instance, because issuing a run marks it dirty.
  - Checked by: internal/kernel.ts:851-854; internal/commandRun.ts:618; experiment: same value -> no view, `{...$.model}` -> view, `$.run(cmd)` with the same Model -> view
  - As first reported: An update costs: `update(model, message)` runs synchronously inside the event; if the returned Model is a different reference (`!==`), the instance is marked dirty and a flush is queued. Returning the same Model reference renders nothing. A shallow copy with equal content does render.
  - Its evidence: repos/effect/packages/effect/src/ui/internal/kernel.ts:851-854, 918-923. Experiment on the installed effect 4.2.1 with TestHost: returning $.model -> no view call; `{...$.model}` -> view called again
  - React: setState bail-out by Object.is. Same rule: keep the reference to skip the work.
- **render-4** [confirmed] `$.evolve` / `UiStruct.evolve` returns the same object when every field keeps its value (Object.is), so an evolve that changes nothing skips the render.
  - Evidence: repos/effect/packages/effect/src/ui/UiStruct.ts:62-74, 107-108. Experiment: `$.evolve({ n: $.model.n })` -> no view call
  - React: Immer's unchanged-draft behaviour; `{...state, n: state.n}` in React always makes a new reference.
- **render-5** [confirmed] All messages before the flush are batched: three messages in a row ran `update` three times and the view once. The DOM still shows the old view right after `send` returns.
  - Evidence: repos/effect/packages/effect/src/ui/internal/kernel.ts:911-923 (wake once per flush). Experiment: 3x Inc -> ["sent|0x","root3","settled|3x"]. Upstream test: repos/effect/packages/effect/test/ui/RenderTiming.test.ts:174-186
  - React: React's automatic batching. The break: `update` has already run and the Model is already current, so there is no stale-closure state and no functional-updater trick to learn.
- **render-6** [confirmed] The render flush is one microtask (`Promise.resolve().then`), not an animation frame. DOM writes therefore land before the browser's next paint, and there is one paint per task however many messages arrived in it.
  - Evidence: repos/effect/packages/effect/src/ui/internal/executor.ts:20-25; repos/effect/packages/effect/src/ui/html/BrowserHost.ts:479-481; repos/effect/packages/effect/src/ui/html/HtmlCommand.ts:468-470
  - React: Closest to React's sync lane, flushed in a microtask for discrete events. There is no flushSync counterpart in what I read.
- **render-7** [confirmed] There is no separate commit phase for DOM writes: patch calls setText, setAttr, insert and remove while it walks the tree. What runs after the walk is the host's `commit` (dialogs, popovers), then newly attached mounts and on-commit Commands.
  - Evidence: repos/effect/packages/effect/src/ui/internal/kernel.ts:1789-1822 (patch writes), 1025-1034 (commit, then committed callbacks)
  - React: React's render phase is pure and discardable and its commit phase mutates. Here a render that started is applied; a view that throws fails its instance and shows its fallback.
- **render-8** [confirmed] A flush is synchronous and not interruptible: it loops until nothing is dirty, with no time budget, no yielding and no priority. Nothing like startTransition, useDeferredValue or time slicing exists for rendering.
  - Evidence: repos/effect/packages/effect/src/ui/internal/kernel.ts:996-1024 (`for (;;)` over tree.dirty, no deadline check); git grep for suspense|useTransition|startTransition in the ui guides and sources finds no such API
  - React: The biggest loss for a user of concurrent React. A slow view blocks input; the answers are smaller components, h.lazy, VirtualList, or moving the computation into a Command.
- **render-9** [confirmed] Fiber work IS time-sliced. BrowserHost runs Commands and Subscriptions on HtmlScheduler, which works for 5 ms per browser task (scheduler.postTask, else MessageChannel, else setTimeout) and then yields to input and paint. `Effect.yieldNowWith(1)` moves a fiber to the background lane, a negative priority to user-blocking.
  - Evidence: repos/effect/packages/effect/src/ui/html/HtmlScheduler.ts:22-68, 118-124, 210-243; repos/effect/packages/effect/src/ui/html/BrowserHost.ts:479-480, 620-625
  - React: This is where React's scheduler idea lives: it slices your Effects, not your views. A single long Effect.sync is not split (HtmlScheduler.ts:72-73).
- **render-10** [confirmed] Every normal component is memoized by default. Props are compared per field: by reference first, then by `Equal.equals`, which is structural for plain objects, arrays, Maps, Sets and Dates. A fresh object or array literal with equal content does not re-render the child; a fresh inline function does.
  - Evidence: repos/effect/packages/effect/src/ui/internal/equal.ts:15-31; internal/kernel.ts:1825-1826; repos/effect/packages/effect/src/Equal.ts:126-166. Experiment: prop `{a:1,l:[1,2]}` rebuilt each render -> child view not called; inline function prop -> child view called. Note: Renderer.ts:8-9 says 'compared shallowly'; the code compares deeper
  - React: React.memo on everything, with a deeper comparison, so useMemo and useCallback for props have no counterpart. The break: a big structure in props costs a deep comparison when its reference changed.
- **render-11** [confirmed] A child's `onEmit`, `onFailure` and slot content are not part of the props comparison, so an inline `onEmit` never re-renders the child. When a parent re-renders, slot content is patched in place without running the slotted component's own view.
  - Evidence: repos/effect/packages/effect/src/ui/internal/kernel.ts:1879-1899 (old.v = view, applyProps on view.props only, then refresh of placed slots); repos/effect/ai-docs/src/90_ui/02_composition/40_slots.ts:41-42
  - React: In React an inline callback or a `children` prop defeats memo. Here callbacks and children are carried beside props, so composition stays cheap.
- **render-12** [confirmed] A headless component (one given a `view` closure, such as VirtualList, Dialog or a rendered provider) is NOT memoized: every parent render re-runs its closure, even with equal props. Normal components placed inside the closure are still skipped when their props are equal.
  - Evidence: repos/effect/packages/effect/src/ui/internal/kernel.ts:1890 (`changed || view.view !== undefined`); repos/effect/ai-docs/src/90_ui/05_state/40_shared-state.ts:87-89. Experiment: parent message -> ["parent1","closure1"]
  - React: A render-prop component: the function is new each render. The same remedy: put memoized components inside it.
- **render-13** [confirmed] `h.lazy(fn, ...args)` reuses the node built last time when `fn` and every argument are `===` to the previous render's call with the same first argument; the runtime then sees the same node and skips its patch (only controlled properties such as `value` are re-applied). The entries live per component instance.
  - Evidence: repos/effect/packages/effect/src/ui/View.ts:2136-2174, 2279-2310; internal/kernel.ts:1789-1796. Experiment on 3 rows: editing one row -> only that row's function ran; an unrelated message -> none ran
  - React: useMemo returning JSX, or React.memo on a row, but reference equality only (unlike props) and callable inside a loop, since there are no hook rules.
- **render-14** [confirmed] h.lazy misses silently when `fn` is declared inline in the view, when an argument is a fresh object, or when two calls in one render share a first argument. `Scene.expectLazyReused()` fails a test if any call rebuilds on a repeat render.
  - Evidence: repos/effect/packages/effect/src/ui/View.ts:2149-2154, 2287-2301; repos/effect/packages/effect/src/ui/testing/Scene.ts:402-414. Experiment: inline wrapper function -> all rows rebuilt on an unrelated message
  - React: An unstable dependency array, without an exhaustive-deps lint; here the check is a unit-test step.
- **render-15** [confirmed] Identity: an Element pairs with the old one by tag and key, a Child by component and key, a Text with a Text. A pair is patched in place; anything else is replaced. Changing a child's key resets it.
  - Evidence: repos/effect/packages/effect/src/ui/internal/kernel.ts:1770-1787 (pairs), 1797 (replace)
  - React: The same heuristic as React (type plus key).
- **render-16** [corrected] Two corrections. (1) The place in the element tree does matter. The same component and key in two branches keeps its Model only while its host elements pair by tag and key. If the child moves under another element, gets wrapped, or its wrapper's tag changes, it unmounts and init runs again, as in React. Only a child bound with Component.child survives a move. A sibling inserted before it under the same parent does not reset it. (2) The error for a second unkeyed child is a development check. In a production build it is compiled out and both children mount at the same path.
  - Checked by: Experiment on TestHost 4.2.1 with the child clicked to n1: `cond ? C : C` in one div -> n1; wrapped in section -> `init C`, n0; moved from p to section with the same key -> n0; wrapper tag div to section -> n0. internal/kernel.ts:1797 (replace); internal/devOn.ts:213-260 (checkRemounts, 'Its Model was reset'); internal/devOff.ts:7 (checkPaths no-op), kernel.ts:1072; `bun --conditions=production` rendered two unkeyed C as 'n0n0' with no error
  - As first reported: An instance is addressed by a path `Name[key]` under its parent component, not by its position in the element tree. Two branches that render the same component with the same key are one instance and keep its Model, wherever they are in the view. A second unkeyed child of the same component fails the parent with an error.
  - Its evidence: repos/effect/packages/effect/src/ui/View.ts:299-323. Experiment: two unkeyed `C` children -> '/R renders two children at C[]. A child without a key must be the only C where it is rendered'
  - React: React keys are optional (index fallback plus a warning) and identity is position in the tree. Here a missing key on a repeated component is a crash of the parent.
- **render-17** [confirmed] List diff: match the common prefix, then the common suffix, map the rest by key, and move only nodes outside the longest increasing subsequence. A swap or a move touches few nodes. Without keys, matching is positional: after a prepend the old first node shows the new first row.
  - Evidence: repos/effect/packages/effect/src/ui/internal/kernel.ts:2078-2212; test repos/effect/packages/effect/test/ui/Runtime.test.ts:510. Experiment: prepend unkeyed -> old first node at index 0; keyed -> at index 1
  - React: React's keyed diff has no LIS step. The upstream benchmark shows swap rows at 487 ms for React 19.2 against 61.7 ms (repos/effect/packages/effect/benchmark/ui/js-framework-benchmark/README.md:21).
- **render-18** [confirmed] A keyed move keeps DOM state: the host uses `moveBefore` where the browser has it, else insertBefore with focus restored.
  - Evidence: repos/effect/packages/effect/src/ui/html/internal/dom.ts:1033-1061
- **render-19** [corrected] Query results, shared values and props are compared before marking. A Command's running state is not compared: issuing or ending any run marks the issuing instance dirty, even if its view never calls h.isRunning.
  - Checked by: internal/commandRun.ts:523 (redraw), called at 618, 506, 405, 381, 347; internal/queryRun.ts:605 (sameResult); experiment: a view without h.isRunning rendered again after $.run
  - As first reported: What can dirty an instance besides its own message: a changed query result, a changed value of a shared provider it reads, a change of a Command's running state, and new props. Each marks only the reading instances, compared by value before marking.
  - Its evidence: markDirty call sites: repos/effect/packages/effect/src/ui/internal/queryRun.ts:605-615, sharedRun.ts:288-295 and 420, commandRun.ts:523, boundRun.ts:222, kernel.ts:2293
  - React: useContext re-renders every consumer on a new value reference. Here `shares.value` is a selector and an equal value (structurally) re-renders nobody, so the provider value needs no useMemo.
- **render-20** [confirmed] The cost of nesting: each component is an Instance with its own Model, path and Rec, plus a props comparison on each parent render, and in exchange it is a render boundary. A plain view function costs nothing extra but re-runs with its caller. Component depth does not multiply updates: a message to a leaf renders only that leaf.
  - Evidence: repos/effect/packages/effect/src/ui/internal/kernel.ts:428-479 (Instance), 1888-1893; repos/effect/ai-docs/src/90_ui/01_basics/60_view-functions.ts:11-13, 74-77
  - React: In React every function that uses JSX tends to be a component. Here split into a component for state, for its own Commands, or as a render boundary; otherwise write a view function.
- **render-21** [confirmed] One render happens before the flush: a message to an instance first renders its dirty ancestors, so its `update` reads current props. Its own view still waits for the flush.
  - Evidence: repos/effect/packages/effect/src/ui/Renderer.ts:12-14; internal/kernel.ts:802-813, 928-961; test RenderTiming.test.ts:158-172
  - React: No stale props in a handler; React solves this with refs or useEffectEvent.
- **render-22** [confirmed] Events are delegated and coalesced: one capture listener per event name on the mount's container, handlers read from the last rendered tree, delivered to the innermost element with a handler only. `pointermove` and `dragover` are sent at most once per animation frame. The BrowserHost doc says the listener sits on the document; the mount path in the code attaches it to the container.
  - Evidence: repos/effect/packages/effect/src/ui/html/internal/dom.ts:516-537, 578-599, 679-701, 818-822; html/BrowserHost.ts:265-277 against its doc at 5-7
  - React: React delegates to the root too, but its synthetic events bubble through every handler. Here a parent's handler does not fire if a descendant has one for that event.
- **render-23** [confirmed] For animation, `HtmlSubscription.onAnimationFrame` dispatches inside the frame callback, so the update, the render and a canvas repaint land in the frame that ticked. Gate it on the Model so frames stop when idle. High-frequency drawing goes through a mount (`Mount.make`, `Canvas.view`) whose args the runtime publishes on change without rebuilding the node.
  - Evidence: repos/effect/packages/effect/src/ui/html/HtmlSubscription.ts:700-768; html/Canvas.ts:5-10; internal/mountRun.ts:137-154; repos/effect/examples/ui/canvas-art/src/CanvasArt.ts:132-157
  - React: useEffect with requestAnimationFrame plus a ref. Mounts replace useEffect/useLayoutEffect tied to a node; args are compared through their Schema, not a dependency array.
- **render-24** [corrected] The rendered set and the 3-row overscan are right. The mount also sends messages when item sizes are measured, focus moves, the viewport height or overflow changes, and on every offset change with `trackScroll`. The 'only when visible rows change, an edge is crossed or scrolling starts or stops' part describes plain scrolling with default props.
  - Checked by: kit/VirtualList.ts:4-10, 659-703 (unchanged compares height, atStart, atEnd, overflowing, above; args.track), 706-722, 956 (passive), 1206-1209; Virtualizer.ts:26, 1207-1250
  - As first reported: VirtualList (effect/ui/kit) renders only the window plus overscan (3 rows by default), the focused item, sticky items and a scroll target. Its mount listens to scroll passively and sends a message only when the visible rows change, an edge is crossed or scrolling starts or stops. `Virtualizer` is the host-neutral arithmetic under it, which apps are told not to use directly.
  - Its evidence: repos/effect/packages/effect/src/ui/Virtualizer.ts:9-12, 26, 1207-1250; repos/effect/packages/effect/src/ui/kit/VirtualList.ts:659-703, 1187-1218; examples repos/effect/examples/ui/virtual-list/src/BigDemo.ts:36-63 (100,000 rows)
  - React: react-window or TanStack Virtual, but part of the library, with measuring, scroll anchoring, focus retention and end-following built in.
- **render-25** [confirmed] The library's own numbers (commit 6f86af8 on effect 4.1.6, not the 4.2.1 pin): 1.27x vanilla JS overall, React 19.2 1.75x (1.41x without swap rows), about 53 kB compressed against React's 51 kB. Small updates cost more than in Solid or Svelte because the whole view of the component runs and h.lazy compares every row. `Renderer.slowPhases` reports each update, view or flush over a budget and is the first profiling tool.
  - Evidence: repos/effect/packages/effect/benchmark/ui/js-framework-benchmark/README.md:9, 15-26, 60-66, 91-95; repos/effect/packages/effect/src/ui/Renderer.ts:644-682
  - React: slowPhases is close to React's Profiler onRender, with separate budgets for update, view and flush.

## Building blocks

| Name | Where | Role | Signature |
|---|---|---|---|
| `View.Node` | `repos/effect/packages/effect/src/ui/View.ts:62` | The view as data: Element, Text, Child or Outlet | `type Node<Msg, R = never> = Element<Msg, R> \| Text \| Child<Msg, R> \| Outlet` |
| `View.Element` | `repos/effect/packages/effect/src/ui/View.ts:243` | An element as a record: tag, key, attrs, props, handlers, ref, mount, children | `interface Element<out Msg, out R = never>` |
| `View.Child` | `repos/effect/packages/effect/src/ui/View.ts:329` | A child component in a view: component, key, props, onEmit, fallback, slots; the render boundary | `interface Child<out Msg, out R = never>` |
| `h.lazy` | `repos/effect/packages/effect/src/ui/View.ts:2170` | Skips building and patching a subtree while its arguments are === | `lazy(fn: (h, ...args: A) => C, ...args: A): Node<Msg, Requirements<C>>` |
| `View.Children` | `repos/effect/packages/effect/src/ui/View.ts:483` | The children type of a reusable view function | `type Children<Msg, R = any> = ReadonlyArray<Content<Msg, R> \| string \| false \| null \| undefined>` |
| `Renderer.Host` | `repos/effect/packages/effect/src/ui/Renderer.ts:239` | What a target implements (DOM, native, terminal, test): node operations; the react-reconciler host config | `interface Host<Node>` |
| `Renderer.slowPhases` | `repos/effect/packages/effect/src/ui/Renderer.ts:677` | A Layer reporting each update, view or flush over its budget | `(options: { update?, view?, flush?, onSlow }) => Layer.Layer<never>` |
| `Renderer.onFlush` | `repos/effect/packages/effect/src/ui/Renderer.ts:810` | Reads layout before the renderer writes and after the commit, for FLIP and scroll anchoring | `(options: { before?, after? }) => Effect.Effect<void, never, Scope.Scope>` |
| `BrowserHost.mount` | `repos/effect/packages/effect/src/ui/html/BrowserHost.ts:519` | A Layer that mounts a tree into a DOM container | `(component, props, container: Element, options?) => Layer` |
| `HtmlScheduler.make` | `repos/effect/packages/effect/src/ui/html/HtmlScheduler.ts:96` | Time-slices fiber work, 5 ms by default, in postTask lanes | `(options?: { budget?: Duration.Input }) => Scheduler.Scheduler` |
| `Mount.Options / Mount.make` | `repos/effect/packages/effect/src/ui/Mount.ts:118` | Work tied to an element's life (measure, draw, third-party widget), run after commit; `beforeCommit` runs it earlier | `interface Options<In, Node, R> { args?; paint?; beforeCommit? }` |
| `HtmlSubscription.onAnimationFrame` | `repos/effect/packages/effect/src/ui/html/HtmlSubscription.ts:762` | A message per animation frame while declared | `<Msg>(handler: View.Handler<Msg, number>) => Subscription.Subscription<Msg>` |
| `HtmlCommand.waitForPaint` | `repos/effect/packages/effect/src/ui/html/HtmlCommand.ts:494` | A Command that waits two frames after the commit, for enter transitions | `<Msg>(f: () => Msg) => Command.Mapped<..., Msg>` |
| `Component.lazy` | `repos/effect/packages/effect/src/ui/Component.ts:5986` | Code splitting, with a fallback on the child call rather than a Suspense boundary | `(name: string, load: () => Promise<C>) => Lazy<...>` |
| `VirtualList` | `repos/effect/packages/effect/src/ui/kit/VirtualList.ts:1220` | The headless virtual list for the DOM | `VirtualList(h, { props: { count \| keys, itemSize, ... }, onEmit?, view: (virtualList) => ... })` |
| `Virtualizer.plan` | `repos/effect/packages/effect/src/ui/Virtualizer.ts:1259` | Pure arithmetic: which items to render and the space around them | `(stored: Model, props: Props) => Plan` |
| `UiStruct.evolve` | `repos/effect/packages/effect/src/ui/UiStruct.ts:149` | Reference-preserving struct update, which keeps the skip mechanisms working | `<S>(self: S, fields: EvolveFields<S>): S` |
| `Scene.expectLazyReused` | `repos/effect/packages/effect/src/ui/testing/Scene.ts:414` | A test step that fails when an h.lazy call would miss on a repeat render | `expectLazyReused(): this` |
| `propsEqual (internal)` | `repos/effect/packages/effect/src/ui/internal/equal.ts:15` | The equality that decides whether a child re-renders and whether shared readers do | `(a: unknown, b: unknown) => boolean` |
| `flushNow, patch, patchList (internal)` | `repos/effect/packages/effect/src/ui/internal/kernel.ts:996` | The flush loop (996), the diff (1789) and the keyed list diff (2078) | `(tree: Tree, from: bigint \| undefined) => void` |

## Patterns

### A stateless piece is a function, not a component

When: Markup is reused with no state, Commands or render boundary of its own

Source: `repos/effect/ai-docs/src/90_ui/01_basics/60_view-functions.ts:30`

```ts
const Field = <M, C extends View.Children<M>>(h: Html.H<M>, options: {
  readonly label: string
  readonly children: C
}) =>
  h.label.children(
    options.label,
    h.div.class("control").children(options.children)
  )
```

### h.lazy per keyed row, with a module-level row function

When: One component draws many rows and few change per message

Source: `repos/effect/examples/ui/launch/src/components/Code.ts:25`

```ts
const Lines = <M>(
  h: Html.H<M>,
  lines: Snippet["lines"],
  start: number,
  end: number
) =>
  lines.slice(start, end).map((tokens, offset) =>
    h.lazy(Line, tokens, start + offset)
  )
```

### Keep unchanged rows' references in the data

When: Server data or a stream replaces a list; the kept object is what makes h.lazy hit

Source: `repos/effect/ai-docs/src/90_ui/04_data/fixtures/NoteSync.ts:39`

```ts
      return new Map(change.rows.map((row) => {
        const current = rows.get(row.id)
        return [row.id, current?.version === row.version ? current : row]
      }))
```

### A component as a boundary under a headless parent

When: A provider or another headless component re-runs its closure on each update

Source: `repos/effect/ai-docs/src/90_ui/05_state/40_shared-state.ts:98`

```ts
    TooltipProvider(h, {
      view: () =>
        h.div.attr("role", "toolbar").children(
          Tooltip(h, { key: "bold", props: { label: "B", tip: "Bold (Ctrl+B)" } }),
          Tooltip(h, {
            key: "italic",
            props: { label: "I", tip: "Italic (Ctrl+I)" }
          })
        )
    })
```

### VirtualList

When: Hundreds or more rows in a scroll container

Source: `repos/effect/examples/ui/virtual-list/src/FixedDemo.ts:40`

```ts
          view: (virtualList) =>
            virtualList.viewport(h.div.class("scroller")).children(
              virtualList.list(h.ul.class("rows")).children(
                virtualList.items.map((index) =>
                  virtualList.item({
                    element: h.li
                      .class("row padded")
                      .key(String(index)),
                    index
                  }).children(
                    "Row " + index
                  )
                )
              )
            )
```

### An animation loop gated on the Model

When: Something moves every frame, such as a game or a canvas scene

Source: `repos/effect/examples/ui/canvas-art/src/CanvasArt.ts:132`

```ts
  subscriptions: ({ model }) => [
    model.running &&
    HtmlSubscription.onAnimationFrame((delta) =>
      CanvasArtMessage.TickedFrame({ delta })
    )
  ],
```

### A mount follows its args instead of being rebuilt

When: An imperative widget or chart must follow the Model

Source: `repos/effect/ai-docs/src/90_ui/07_browser/10_mounts.ts:37`

```ts
      const editor = yield* Effect.acquireRelease(
        Effect.sync(() => createEditor(node, text)),
        (editor) => Effect.sync(() => editor.destroy())
      )
      editor.onChange((text) => Queue.offerUnsafe(queue, text))
      // A render doesn't rebuild the editor. `changes` gives the args each
      // time a render changes them, so the Model's text is pushed in, and
      // the echo of the user's own typing is skipped.
      yield* Stream.runForEach(changes, ({ text }) =>
        Effect.sync(() => {
          if (editor.text() !== text) editor.setText(text)
        })).pipe(Effect.forkScoped)
```

### Budgets for update, view and flush

When: Looking for what is slow, before adding h.lazy or splitting components

Source: `repos/effect/packages/effect/src/ui/Renderer.ts:665`

```ts
const SlowPhases = Renderer.slowPhases({
  update: "4 millis",
  view: "16 millis",
  flush: "16 millis",
  onSlow: (slow) => console.warn(slow.phase, slow.duration)
})
```

## Traps for a React developer

- No concurrent rendering: a slow view or `update` blocks input, since a flush runs to its end (repos/effect/packages/effect/src/ui/internal/kernel.ts:996-1024). Heavy computation belongs in a Command, and a long Effect.sync inside it still blocks, so split it with yields or use a Worker (html/HtmlScheduler.ts:70-75).
- `{ ...$.model }` with no real change still renders; return `$.model` or use `$.evolve` (kernel.ts:851-854, UiStruct.ts:62-74).
- Mutating the Model in place renders nothing (reference check, kernel.ts:851), and Equal.equals caches results per object pair, so mutated props can compare as equal (repos/effect/packages/effect/src/Equal.ts:151-152).
- Props compare structurally, h.lazy arguments by === only: a fresh `{...}` is fine as a child's prop and defeats h.lazy (internal/equal.ts:15-31 against View.ts:2238-2247).
- A function in props re-renders the child on every parent render; send events up with `onEmit`, which is not compared (equal.ts:24, kernel.ts:1879-1888).
- The row function of h.lazy must be declared outside the view, must depend only on its arguments, and must not read h.isRunning or h.reads, which would go stale (View.ts:2149-2154).
- Give each h.lazy call its own first argument: a second call with a first argument already used in the same render is rebuilt every time (View.ts:2151-2154).
- Unkeyed children of one component crash the parent instead of warning (View.ts:314-318); two sibling elements with one key also fail the instance, in development (internal/devOn.ts:21-35).
- `cond ? A(h, {props: a}) : A(h, {props: b})` keeps one instance and its Model; key each branch to reset (View.ts:320-323).
- An unkeyed conditional element before a sibling with the same tag can take that sibling's node (View.ts:17-19).
- Headless kit components re-run their view closure on every parent render, so a big closure in a component that updates often is the usual hot spot (kernel.ts:1890; ai-docs 05_state/40_shared-state.ts:87-89).
- A host that reads its own hosted provider re-renders its whole view on each change; let a small reader component read it (ai-docs 05_state/45_app-wide-providers.ts:68-70).
- The DOM is still old right after a message is sent, and a Command normally starts before the flush; to touch the DOM use a ref Command such as focus or measure, which waits for the commit, or a mount (internal/commandRun.ts:320-328, HtmlCommand.ts:461-464).
- Handlers do not bubble through the tree: only the innermost element with a handler for the event gets it, even when that handler returns undefined (View.ts:138-141).
- Inputs are controlled: if `update` does not take the edit, the host writes the Model's value back on the next frame (html/BrowserHost.ts:78-81, html/internal/dom.ts:417-436).
- A child left out of the view unmounts and loses its Model; use Component.child in `children` for a tab that must keep state. Its DOM nodes, scroll and focus are still lost (Component.ts:6096-6120).
- No Suspense boundary: loading is a value (AsyncResult) matched in the view, and a lazy component's `fallback` sits on its own call (Component.ts:5964-5979).
- `$.viewTransition()` is the browser's View Transitions API and has nothing to do with React's useTransition; it holds the flush until the browser calls back (Renderer.ts:217-225, kernel.ts:1001-1005).
- VirtualList without `keys` knows items by index, so items added before the visible ones push them down (kit/VirtualList.ts:160-161).

## Options

- Many rows, plain elements in one component: simplest; the whole view is rebuilt and diffed on each message. Fine for short lists.
- Many rows, each behind h.lazy: rows share the parent's messages and state, the cheapest per row, and it is what the library's own benchmark entry uses; needs stable references and still compares every row's arguments per render (benchmark README:64, 87).
- Many rows, one component per row: each row has its own Model, Commands and failure boundary and is skipped by structural props equality; costs an instance per row.
- Long lists, VirtualList (rows optionally behind h.lazy or components): cost follows the visible window; needs a bounded scroll container and an item size, and find-in-page does not see rows that are not rendered (inferred).
- State shared by many components: props through the tree (every level compared), a shared provider with a narrow `shares.value` (only readers re-render), or a query entry (each watcher re-renders when the result changes by value).

## Unverified

- Statements about React's own behaviour (lanes, commit phase, keyed diff without a longest increasing subsequence, context propagation) are general knowledge, not read from a source at a pin; React's sources are not in this tree.
- The benchmark figures are the README's, on effect 4.1.6 at commit 6f86af8. I did not run any benchmark, and none is given for the pinned 4.2.1.
- My experiments ran on the installed effect 4.2.1 with TestHost (Bun, NODE_ENV=development), not in a real browser; that a microtask flush lands before paint is inferred from the executor code and the HtmlCommand.waitForPaint doc.
- The View.ts doc says the runtime skips a reused h.lazy node 'when that node holds only elements and text'. In kernel.ts:1791-1796 any identical node is returned as it is, and in an experiment a headless child inside a lazy row was skipped too. I did not check every case, such as bound children or outlets inside a lazy node.
- The memory or time cost of one component instance against one h.lazy row was not measured; rows/README.md describes the variants without figures.
- BrowserHost's module doc puts delegated listeners on the document, while the mount code passes the container to makeHost. I read this in the code and did not confirm it in a browser.
- The native and opentui hosts, VirtualGrid, hydration cost and the devtools' performance views were not examined.
- apps/web uses none of h.lazy, VirtualList, onMount, element keys or slowPhases today (git grep over apps/web gave no match), so the project has no local example of this area.

## Reading order

1. `repos/effect/packages/effect/src/ui/Renderer.ts`: Lines 1-19 state the whole rendering model in one paragraph; later 601-813 for slowPhases and onFlush
2. `repos/effect/ai-docs/src/90_ui/01_basics/60_view-functions.ts`: View function or component: the first performance and design choice
3. `repos/effect/packages/effect/src/ui/View.ts`: Lines 1-60 and 214-363 for the view as data, 2136-2174 for h.lazy
4. `repos/effect/packages/effect/test/ui/RenderTiming.test.ts`: Lines 158-187: which views run and when, as short tests
5. `repos/effect/ai-docs/src/90_ui/04_data/20_stream-queries.ts`: h.lazy with reference-preserving data, with fixtures/NoteSync.ts beside it
6. `repos/effect/ai-docs/src/90_ui/05_state/40_shared-state.ts`: Who re-renders when shared state changes, and the headless closure cost
7. `repos/effect/ai-docs/src/90_ui/07_browser/10_mounts.ts`: Imperative work on a node without re-creating it
8. `repos/effect/packages/effect/benchmark/ui/rows/entry.ts`: The same table as plain, lazy and per-row components: the options side by side
9. `repos/effect/packages/effect/benchmark/ui/js-framework-benchmark/README.md`: Measured against React, Vue, Svelte and Solid, with the reasons
10. `repos/effect/examples/ui/virtual-list/src/BigDemo.ts`: 100,000 rows; then ChatDemo.ts for keys, reserveStart and followEnd, close to this project's chat
11. `repos/effect/examples/ui/canvas-art/src/CanvasArt.ts`: An animation loop as messages, drawn on a canvas
12. `repos/effect/packages/effect/src/ui/html/HtmlScheduler.ts`: How fiber work is sliced and prioritised
13. `repos/effect/packages/effect/src/ui/internal/kernel.ts`: For the curious, in this order: deliver 816, markDirty 918, flushNow 996, patch 1789, patchChild 1867, patchList 2078
