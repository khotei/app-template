# Testing, devtools and hosts: effect-ui, stage 1 research

Tree: `/Users/v/lab/app-template/.claude/worktrees/effect-ui` at `49d79405da`, `effect` 4.2.1; paths are relative to it.
Method: one `researcher` (`opus high`) read the area; a second (`opus medium`) tried to refute each claim, and its verdict stands in brackets. A corrected claim reads as its correction, with the first wording under it. Workflow run `wf_aa7a2e89-23d`, 2026-12-25.

## Summary

Effect UI has three main test kinds. A Story sends messages to `update`; a Scene drives the rendered view; both are pure, so Commands and queries wait as data until the test settles them. A Play mounts the real tree on `TestHost`, a plain-object host with its own scheduler, runs real Commands over the Layers the test provides, and moves time with `TestClock`. None of the three needs a DOM; only `ssr` does. A Case names one component state for both a Play and a browser workbench, the Storybook role. The devtools are a separate package reading the message log: overlay, causal chain, Model diff, time travel and an MCP server; one Vite plugin line switches them on. A host is the object that creates and updates nodes: browser, terminal and native hosts exist. Logic is shared with `Component.define(...).logic(...)`, then finished per host with a view.

## Claims

- **testing-1** [confirmed] There are three main test kinds: a Story drives `update` with messages, a Scene drives the rendered view, a Play mounts the tree on `TestHost`. The guide says to write mostly Stories and Scenes and a few Plays.
  - Evidence: repos/effect/ai-docs/src/90_ui/10_testing/index.md:6-8; repos/effect/packages/effect/src/ui/testing/Story.ts:2-11, Scene.ts:2-9, Play.ts:2-13
  - React: Story is like testing a useReducer reducer, but it also covers the effects it asks for. Scene is closest to React Testing Library (RTL), but shallow and with no effects run. Play is closest to RTL with real children and providers. RTL's usual 'mostly integration' advice is turned round here.
- **testing-2** [confirmed] Story, Scene and Play need no DOM. In my probe `typeof document` and `typeof window` were both undefined while an HtmlScene and an HtmlPlay clicked a button and read its text. TestHost is a plain-object host.
  - Evidence: TestHost.ts:2-3; Story.ts:2-3; Scene.ts:2-3. Probe outside the tree, `bun --bun vitest run`: `DOM: undefined undefined`, 6 tests passed in 219 ms
  - React: RTL renders through react-dom, so it needs jsdom, happy-dom or a browser. Here the test host is an ordinary renderer target. The cost: no CSS, layout or real browser behaviour is tested.
- **testing-3** [corrected] The rule has exemptions. A pending Command whose mode is `switch` or `queue`, and a stream Command, do not block the next message step. `make`'s end check still fails on them, and on a Command kept with `keepPending`; only a kept query with no result passes the end check.
  - Checked by: repos/effect/packages/effect/src/ui/testing/Steps.ts:17-29, 610-616; probe gave the quoted Story.make error
  - As first reported: The acknowledgement rule: in a Story or Scene the test must account for everything the component did. A message step throws while a Command or a query without a result is pending; an acting step throws while an emitted event, a send or an ignored interaction is unacknowledged; `make` repeats the check when the scope closes.
  - Its evidence: repos/effect/packages/effect/src/ui/testing/Steps.ts:11-32. Probe: `Story.make: the test ends with work not settled or acknowledged: x/Save({}) [running] is pending: settle it with resolve or fail`
  - React: No counterpart. RTL passes silently when an unasserted request or callback happened; here that is a failure. `keepPending` lets one item stay pending, and `start` in place of `make` drops only the end check.
- **testing-4** [confirmed] In a Story or Scene, Commands are data: no service and no Layer is needed. `expectExact` asserts what was issued, `resolve(Command, result)` and `fail(Command, error)` settle it by hand. A query is settled with `loaded(name, value)` or `loadFailed`.
  - Evidence: Steps.ts:468-493 (resolve, fail), 505-526 (loaded), 620-625 (expectExact); used in repos/effect/ai-docs/src/90_ui/10_testing/10_story.ts:39-46 and 40_scene-parent.ts:28
  - React: Replaces mocking fetch, MSW or jest.mock in a component test, and `waitFor`: the test picks the moment and the result. The analogy breaks as the Command's own body never runs, so it needs its own test (testing-8).
- **testing-5** [confirmed] A Scene can do only what the view allows: it has no `send` and shows no Model. A click with no handler throws. It is synchronous and chainable, and its assertions are on locators.
  - Evidence: Scene.ts:5-9; 30_scene.ts:12-16. Probe: `HtmlScene.click: nothing handles "click" at text "dead"`
  - React: RTL plus user-event with the same idea, query by role. Differences: no `await`, no `act`, no `screen`, no `cleanup`; clicking a dead element fails instead of doing nothing.
- **testing-6** [confirmed] In a Scene a child is a leaf: its own view does not run. `childEmit(Child, key, event)` stands in for what the child emits, `childFailure` and `childPending` for its failure and loading states. A headless child's parts do render, but its `update` does not run.
  - Evidence: Scene.ts:11-22, 262-333; 40_scene-parent.ts:30-35; 70_headless.ts:37-40
  - React: Like Enzyme's shallow render, typed by the child's events. Anything crossing into a child belongs in a Play.
- **testing-7** [confirmed] A Play runs the real thing: real children, Commands and Subscriptions over the Layers the test provides. Every step is an Effect (`yield*` each one, `expect` too) that settles the tree before and after it acts.
  - Evidence: Play.ts:2-27, 113-118; 60_play.ts:42-52
  - React: RTL with real providers. The built-in settle replaces `await waitFor` and `findBy`; it is a deterministic drain of a test scheduler, not polling.
- **testing-8** [confirmed] A Command's body is tested on its own as an ordinary Effect: provide its Layer over an in-memory service and run `SaveNote.make(args).effect`.
  - Evidence: 50_command.ts:12-35
  - React: Like unit-testing a React Query mutationFn, with the dependency injected through a Layer instead of a module mock.
- **testing-9** [corrected] The rule on provides holds, but this repo follows only half the pattern. HealthPanelNoDeps is not exported, and the test mounts the wired HealthPanel. It fakes the platform edge from outside through FetchHttpClient.Fetch, a Context.Reference that no inner Layer provides.
  - Checked by: Probe: slow Layer inside, instant Layer outside, text stayed `saving`; apps/web/features/health/health-panel.ts:33 (`const HealthPanelNoDeps`, no export); apps/web/__tests__/health-panel.test.ts:39-48
  - As first reported: A service is faked with a Layer. Because an inner provide wins over an outer one, a component that already provides its live Layers cannot be faked from outside. The guides therefore export the bare component as `...NoDeps`, and a test provides its own Layers to it.
  - Its evidence: 60_play.ts:25-28; Component.ts:5254-5255; 02_composition/70_project-structure.ts:100. Probe: slow Layer inside, instant Layer outside, after a click the text was still `saving`
  - React: Like a context Provider: the nearest one wins. Unlike context, requirements are in the type, so a missing service is a compile error (inferred from the `R` parameter of `Play.make`, Play.ts:235-239). This repo follows the pattern: apps/web/features/health/health-panel.ts:33 and 64.
- **testing-10** [confirmed] For a whole-app test the guide swaps only the platform edge, `HttpClient`, plus `Router.memory`, and keeps every domain service real.
  - Evidence: 90_app.ts:21-30; 10_testing/fixtures/NotesHttpFake.ts:5-10
  - React: MSW plus MemoryRouter. It is a Layer, not a network interceptor.
- **testing-11** [confirmed] Time is `TestClock`. Under `it.effect`, `TestClock.adjust("2 seconds")` wakes sleeping work, and the mount's clock drains the scheduler on each wake, so the result shows even without a further settle.
  - Evidence: TestHost.ts:813-816; 60_play.ts:47-52. Probe: before adjust `saving`, right after `adjust("1 second")` the text was `saved` with nothing pending
  - React: vi.useFakeTimers plus advanceTimers inside `act`, but it is an Effect service: globals are not patched, so a raw `setTimeout` is not moved by it.
- **testing-12** [confirmed] `settle` does not wait for real timers or slow Promises: pending Commands and fetches get up to three quiet macrotasks, a `Component.lazy` load is waited for until it settles. Work still running stays in `root.pending()`.
  - Evidence: TestHost.ts:1053-1073, 1112-1137. Probe: a Command over a real 50 ms `setTimeout` still showed `saving` after the click step
  - React: `waitFor` would poll and pass. Here use `Effect.sleep` with TestClock, or drive the external work from the test.
- **testing-13** [confirmed] A Play does not fail for work left running at the end; a Story and a Scene do. A Play does fail on a crashed root, an unhandled child failure or a query problem, unless `expectFailure` or `expectProblem` took it.
  - Evidence: Play.ts:20-27, 206-212; TestHost.ts:579-584. Probe: a Play ended with a Command pending gave `PLAY-END: OK`; the same in `Story.make` failed
  - React: An error boundary that swallows an error in RTL only logs; here an unhandled child failure fails the test.
- **testing-14** [confirmed] `HtmlScene` and `HtmlPlay` add browser actions: `click`, `type`, `change`, `keydown`, `submit`, `focus`, `blur`, `drop`, and in a Play `press` and `toBeFocused`. `click` sends pointerdown to click and then simulates browser defaults: form submit, checkbox change, popover toggle, label forwarding. A disabled control throws.
  - Evidence: HtmlPlay.ts:8-25, 143-252; HtmlScene.ts:7-15, 166-260; focus is tracked by TestHtmlHost.ts:2-24
  - React: @testing-library/user-event. These defaults are the library's simulation, not a browser's, so real-browser checks still need Playwright.
- **testing-15** [confirmed] Elements are found with values called locators. `Locator` works on any host (`text`, `tag`, `attr`, `className`, `testId`, `inside`, `and`, `not`); `HtmlLocator` adds `role`, `label` and `placeholder` with accessible names computed from the tree. One locator works in a Scene, on TestHost and, for the role lookups, on a real DOM.
  - Evidence: Locator.ts:2-13; HtmlLocator.ts:2-9, 689-700, 775; description at HtmlLocator.ts:17-25
  - React: getByRole and getByLabelText, held as a value like a Playwright locator. It is strict as in Playwright: more than one match throws for an action.
- **testing-16** [confirmed] `Story.explore` searches every order of the listed messages and Command results breadth first up to `depth`, checks an `invariant` or a `transition`, and throws a shortest failing path as Story steps. `Story.check` runs random generated stories and shrinks a failure.
  - Evidence: Story.ts:747-783 (explore), 527-562 (check); 20_story-explore.ts:15-50
  - React: None in the usual React stack; nearest are fast-check model-based tests or XState path tests. It is possible because `update` is pure and effects are data. It is the tool for race conditions a React developer debugs by hand.
- **testing-17** [confirmed] A Case is one component state as data: `props`, optional starting `model`, `messages` and `layer`. `Case.make` types each against the component. The same case runs in a test (`HtmlPlay.fromCase`) and in a browser page at `/__workbench/<Component>/<key>`.
  - Evidence: Case.ts:2-7, 108-143, 200-218; 80_case.ts:20-48; DevToolsVite.ts:70-97; repos/effect/examples/ui/counter/vite.config.ts and src/Counter.cases.ts
  - React: Storybook's CSF stories reused in tests with composeStories. A Case can start from any Model, which a story cannot do for a hook's inner state. The options shown have no controls or docs fields; whether the workbench page offers more is unverified.
- **testing-18** [confirmed] There is no `app`, `headless` or `command` test kind in the code. The guide files of those names are uses of Play plus Router.memory plus `ssr`, of `Story.parts` plus a Play, and of a plain Effect test. A `timeline` is the message log of a Play printed by `TestHost.formatTimeline`.
  - Evidence: exports in testing/index.ts:12-54 and html/testing/index.ts:10-85; 90_app.ts, 70_headless.ts, 50_command.ts, 95_timeline.ts; formatTimeline at TestHost.ts:1310
- **testing-19** [corrected] The claim about `ssr` holds, but it is not the only helper that needs a DOM. BrowserCase.mount takes a real globalThis.Element container, and HtmlLocator's click, type, keydown and submit act on real DOM nodes.
  - Checked by: Ssr.ts:2-27, 291-385; probe without a DOM: `ReferenceError: DOMParser is not defined`; html/testing/BrowserCase.ts:39-50; `git grep -i 'happy-dom|playwright' -- package.json apps packages` gave nothing
  - As first reported: `ssr(App, props)` renders on the server, hydrates in a fresh document and fails with `SsrError` when the two sides disagree on Model, nodes, head or queries. It is the one helper here that needs a DOM environment and the test clock.
  - Its evidence: Ssr.ts:2-27, 291-383; 90_app.ts:7, 52-66. Probe without a DOM: `ReferenceError: DOMParser is not defined`
  - React: Turns React's 'hydration mismatch' console warning into a test failure. This project has neither happy-dom nor Playwright among its tracked dependencies (`git grep` in package.json, apps and packages: no match), so `ssr` cannot run here today.
- **testing-20** [confirmed] `play.root.log()` holds every fact that reached the tree and what it caused. `Story.fromLog(Component, log)` replays one instance's messages and reports the first divergence, which means `update` read something outside its arguments. `TestHost.layer({ flush })` or `EFFECT_UI_TEST_FLUSH` moves render timing to expose order-dependent tests.
  - Evidence: 95_timeline.ts:21-75; Story.ts:1030-1048; TestHost.ts:525-545, 563-567
  - React: Redux DevTools' action log and replay, for every component and without a store. The flush policy plays the role StrictMode's double render plays: it exposes impure or order-dependent code.
- **testing-21** [confirmed] The browser devtools show a timeline of messages, the instance tree, the causal chain of an entry, the Model with what changed, running and ended Commands, element Pick, and time travel that paints an inert copy of the page at any entry while the live app keeps running hidden.
  - Evidence: repos/effect/packages/ui/devtools/README.md:48-69; src/DevTools.ts:2-21, 113-120
  - React: React DevTools' component tree plus Redux DevTools' log and time travel. It answers 'what caused this change' by links, not by guessing. I found no flamegraph profiler in the README; slow renders go through `Renderer.slowPhases` (MessageLog.ts:9-12).
- **testing-22** [confirmed] Devtools are switched on by code, not a browser extension: `DevToolsVite.plugin()` from `@effect/ui-devtools/node` in the Vite config, active in `vite dev` only, overlay and hot reload on by default, message `dispatch` off by default. Without Vite, provide `DevTools.layer()` to the mount. The log is a no-op unless a log is provided.
  - Evidence: README.md:7-42; DevToolsVite.ts:281-299, 320-329; DevToolsServer.ts:154; MessageLog.ts:2-12
  - React: React DevTools is an installed extension; this is a dev dependency per project. The plugin also gives the Fast Refresh role. Not in this project yet: `git grep ui-devtools` outside repos/ finds nothing.
- **testing-23** [confirmed] The devtools also run a local MCP server at http://127.0.0.1:4774/mcp, so a coding agent can list instances, read state, follow a causal chain and, with `dispatch: true`, send messages. It listens on loopback only and has no token.
  - Evidence: README.md:89-141
  - React: None in React DevTools itself.
- **testing-24** [confirmed] A host is an object of node operations (`createElement`, `setAttr`, `insertBefore`, `setEvents`, `commit` and so on) given to the renderer through the `Renderer` service, so changing target is a Layer swap. Browser, OpenTUI terminal, React Native Fabric and the test host are such objects. `Html.component`, `OpenTui.component` and `Native.component` put that host's tags on `h`.
  - Evidence: Renderer.ts:16-18, 136-160, 239-308; Html.ts:2215; packages/ui/opentui/src/OpenTui.ts:916; packages/ui/native/src/Native.ts:2007; native/src/NativeHost.ts:2-16
  - React: react-reconciler's HostConfig, with react-dom, Ink and React Native as targets. `@effect/ui-native` renders React Native's native views through Fabric without React, so React Native component libraries written in React do not fit.
- **testing-25** [confirmed] Logic is shared with `Component.define({...}).logic({ init, update, subscriptions, head })`, which has no view and is testable by a Story. Each host finishes it with `Html.component(Logic).make({ view })` or `OpenTui.component(Logic, { message }).make({ view, update, subscriptions })`. A host may add its own messages and Model fields; its handler for a shared message runs after the logic's.
  - Evidence: Component.ts:2983-2987, 3245-3286; 12_hosts/10_sharing-logic.ts:43-121; live in examples/ui/snake/src/SnakeGameLogic.ts:101-174, snake/src/SnakeGame.ts and snake-tui/src/SnakeGame.ts:55-60
  - React: A custom hook shared between react-dom and React Native. Stronger, as the shared part holds the whole behaviour and a typed message list; views are still written once per host, as there is no react-native-web equivalent here (inferred: none found in the packages read).

## Building blocks

| Name | Where | Role | Signature |
|---|---|---|---|
| `Story.make / Story.start` | `repos/effect/packages/effect/src/ui/testing/Story.ts:401 and :424` | Pure test of `update`. `make` adds the end check when the scope closes, `start` does not. | `make(component, props): Effect<Steps<C>, never, Scope>; start(component, props): Steps<C>` |
| `Story.explore / Story.check` | `repos/effect/packages/effect/src/ui/testing/Story.ts:845 and :613` | Exhaustive search over message and result orders; random generated stories with shrinking. | `explore(component, props, { messages, commands?, invariant?, transition?, depth, states? }): { states, closed }; check(component, props, options?): Effect<void>` |
| `Story.parts / Story.fromLog` | `repos/effect/packages/effect/src/ui/testing/Story.ts:879 and :1070` | Read a headless component's parts as plain values; replay a logged session through `update`. | `parts(headless, { model, props }): Parts; fromLog(component, entries, { path? }): Replay` |
| `Steps` | `repos/effect/packages/effect/src/ui/testing/Steps.ts:345` | The steps Story and Scene share, and the acknowledgement rule. | `given, props, resolve, fail, loaded, loadFailed, subscription, emitted, sent, keepPending, expectExact, expectHas, expectNone, check` |
| `Scene.make` | `repos/effect/packages/effect/src/ui/testing/Scene.ts:461` | Pure test through the view on any host: `click`, `fire`, `childEmit`, `mounted`, `expect(locator)`. | `make(component, props, { slots } \| { view }?): Effect<Steps<C>, never, Scope>` |
| `HtmlScene.make` | `repos/effect/packages/effect/src/ui/html/testing/HtmlScene.ts:807` | Scene plus browser actions (`type`, `keydown`, `submit`, `frame`, `mediaQuery`) and field assertions. |  |
| `Play.make / Play.fromCase / Play.custom` | `repos/effect/packages/effect/src/ui/testing/Play.ts:223, :262, :525` | Runtime test on TestHost; `custom` is how a host package adds its own steps. | `make(component, props): Effect<Play, StepError, R \| TestHost \| Scope>` |
| `HtmlPlay.make` | `repos/effect/packages/effect/src/ui/html/testing/HtmlPlay.ts:623` | Play plus browser actions, focus tracking and document keys (`press`). |  |
| `TestHost.layer / mount / settle` | `repos/effect/packages/effect/src/ui/testing/TestHost.ts:595, :827, :1088` | The plain-object host, its scheduler and the log; the low-level API under a Play. | `layer({ budget?, logSize?, flush? }): Layer<TestHost \| Renderer>; mount(component, props): Effect<TestRoot, never, R \| TestHost \| Scope>` |
| `TestHost.formatTimeline / stub` | `repos/effect/packages/effect/src/ui/testing/TestHost.ts:1310 and :1440` | Print what happened in cause order; stand in for a feature service. | `formatTimeline(entries): string; stub(feature): { layer, props, emit }` |
| `TestQuery.layer` | `repos/effect/packages/effect/src/ui/testing/TestQuery.ts:184` | Test the query cache alone: fetches, entries, online and visible signals. | `layer({ idleTimeToLive? }): Layer<TestQuery \| Query.Cache>` |
| `Case.make` | `repos/effect/packages/effect/src/ui/testing/Case.ts:200` | Named component states for tests and the workbench. | `make(component, { [key]: { props, model?, messages?, layer? } })` |
| `BrowserCase.mount` | `repos/effect/packages/effect/src/ui/html/testing/BrowserCase.ts:39` | Mounts a Case in a real document, as the workbench page does. |  |
| `Locator / HtmlLocator.role` | `repos/effect/packages/effect/src/ui/testing/Locator.ts:71; repos/effect/packages/effect/src/ui/html/testing/HtmlLocator.ts:775` | Element queries as values. | `role(role, { name?, checked?, expanded?, level?, hidden? }): Locator` |
| `ssr` | `repos/effect/packages/effect/src/ui/html/testing/Ssr.ts:349` | Server render plus hydration agreement test; needs a DOM. | `ssr(component, props, { budget?, static?, query? }): Effect<Ssr, SsrError, ...>` |
| `DevToolsVite.plugin` | `repos/effect/packages/ui/devtools/src/node/DevToolsVite.ts:320` | Overlay, MCP server, hot reload and workbench in `vite dev`. | `plugin({ overlay?, hot?, dispatch?, workbench?, port?, size?, fields? }): Plugin` |
| `DevTools.layer` | `repos/effect/packages/ui/devtools/src/DevTools.ts:152` | The overlay without Vite. | `layer({ position?, size?, exclude?, server?, webMcp?, fields? }): Layer<never>` |
| `DevToolsHeadless.layer` | `repos/effect/packages/ui/devtools/src/DevToolsHeadless.ts:83` | Sends a terminal or native app's log to the devtools server; read-only page, no time travel. |  |
| `Inspector.make` | `repos/effect/packages/ui/devtools/src/Inspector.ts:445` | The devtools core with no UI: sessions, links between entries, Model diff. |  |
| `Renderer.Host` | `repos/effect/packages/effect/src/ui/Renderer.ts:239` | The contract a render target implements. |  |
| `Definition.logic / Component.Logic` | `repos/effect/packages/effect/src/ui/Component.ts:2987 and :3254` | A component without a view, finished per host. |  |
| `OpenTuiHost.run / OpenTuiPlay.make / OpenTuiTest.mount` | `repos/effect/packages/ui/opentui/src/OpenTuiHost.ts:1065; src/testing/OpenTuiPlay.ts:672; src/testing/OpenTuiTest.ts:118` | Run a terminal app; test it without the native library; test it on real character frames. |  |
| `NativeApp.register / TestDevice.layer` | `repos/effect/packages/ui/native/src/NativeApp.ts:300; src/testing/TestDevice.ts:866` | Start a React Native app without React; a fake phone for a Play. |  |

## Patterns

### Story: send, assert the Command, resolve

When: The question is what a message does to the Model and which effects it asks for.

Source: `repos/effect/ai-docs/src/90_ui/10_testing/10_story.ts:27-50 (comments dropped)`

```ts
const s = yield* Story.make(NoteEditor, { note })
s.send(NoteEditorMessage.UpdatedBody({ body: edited.body }))
assert.strictEqual(s.model.draft, edited.body)
assert.deepStrictEqual(s.subscriptions, ["autosave:1"])
s.send(NoteEditorMessage.RequestedSave()).expectExact(SaveNote)
assert.deepStrictEqual(s.pending[0].command.args, { note: edited })
s.resolve(SaveNote, NoteEditorMessage.SucceededSaveNote({ note: edited }))
assert.strictEqual(s.model.saved, edited.body)
s.emitted(NoteEditorEvents.Saved({ note: edited }))
```

### Scene: act as the user, resolve by hand

When: The question is what one component shows and which handlers it wires.

Source: `repos/effect/ai-docs/src/90_ui/10_testing/30_scene.ts:28-43 (comments dropped)`

```ts
const s = yield* HtmlScene.make(NoteEditor, { note })
s.type(body, edited.body)
  .expect(body).toHaveValue(edited.body)
  .click(save)
  .expectExact(SaveNote)
  .expect(HtmlLocator.role("button", { name: "Saving…" }))
  .toBeDisabled(false)
  .resolve(SaveNote, NoteEditorMessage.SucceededSaveNote({ note: edited }))
  .emitted(NoteEditorEvents.Saved({ note: edited }))
  .expect(save).toBeDisabled()
```

### Scene of a parent: loaded and childEmit

When: A page with a query and children, tested without fetching or running the children.

Source: `repos/effect/ai-docs/src/90_ui/10_testing/40_scene-parent.ts:22-35 (comments dropped)`

```ts
const s = yield* HtmlScene.make(NotePageNoDeps, { id: note.id })
s.loaded("note", note)
  .expect(HtmlLocator.role("heading", { name: note.title })).toExist()
  .childEmit(NoteEditor, note.id, NoteEditorEvents.Saved({ note }))
  .expect(HtmlLocator.role("status")).toHaveText("Saved")
```

### Play: real Command, fake service, test clock

When: Something crosses a boundary: a child's view, a Command's body, a timer, the Router, a Layer.

Source: `repos/effect/ai-docs/src/90_ui/10_testing/60_play.ts:28-51 (comments dropped)`

```ts
const NoteEditorTest = NoteEditorNoDeps.pipe(Component.provide(SaveNote.layer))

layer(Notes.layerMemory([note]).pipe(Layer.provideMerge(TestHost.layer())), {
  buildPerTest: true
})("NoteEditor", (it) => {
  it.effect("autosaves an edit after two seconds", () =>
    Effect.gen(function*() {
      const notes = yield* Notes
      const play = yield* HtmlPlay.make(NoteEditorTest, { note })
      yield* play.type(body, edited.body)
      yield* TestClock.adjust("2 seconds")
      yield* play.expect(HtmlLocator.role("button", { name: "Save" }))
        .toBeDisabled()
```

### Explore every order

When: Messages can arrive while Commands run and a rule must hold in any order.

Source: `repos/effect/ai-docs/src/90_ui/10_testing/20_story-explore.ts:25-45 (comments dropped)`

```ts
const moves = {
  messages: [NoteEditorMessage.UpdatedBody({ body: edited.body }), NoteEditorMessage.RequestedSave()],
  commands: [[SaveNote, {
    success: ({ note }: { readonly note: Note }) => [
      NoteEditorMessage.SucceededSaveNote({ note }),
      NoteEditorMessage.FailedSaveNote({ reason: "offline" })
    ]
  }]]
} as const
const { closed } = Story.explore(NoteEditor, { note }, {
  ...moves,
  invariant: (story) => story.emitted.every((event) => event.note.body === story.model.saved),
  depth: 4
})
```

### Cases plus workbench

When: States that are awkward to reach by clicking should be one URL away, and tested from the same data.

Source: `repos/effect/examples/ui/counter/src/Counter.cases.ts:1-14 (served by examples/ui/counter/vite.config.ts)`

```ts
import { Case } from "effect/ui/testing"
import { Counter, CounterMessage } from "./Counter.ts"

// Each case is at /__workbench/Counter/<key> while `vite` runs.
export const CounterCases = Case.make(Counter, {
  zero: {},
  negative: { model: { count: -3 } },
  incremented: {
    messages: [
      CounterMessage.ClickedIncrement(),
      CounterMessage.ClickedIncrement()
    ]
  }
})
```

### Whole app over a fake HTTP client

When: One or two tests of the main path of an app.

Source: `repos/effect/ai-docs/src/90_ui/10_testing/90_app.ts:24-45 (comments dropped, shortened)`

```ts
const AppTest = Layer.mergeAll(
  Router.memory({
    routes: AppRoute,
    url: AppRoute.Note.href({ params: { id: note.id } })
  }),
  NotesHttpFake([note])
).pipe(Layer.provideMerge(TestHost.layer()))

const play = yield* HtmlPlay.make(App, Router.props(AppRoute))
yield* play.type(body, "Oat milk")
yield* play.click("Save")
yield* play.expect(HtmlLocator.role("status")).toHaveText("Saved")
```

### One logic, two hosts

When: The same behaviour is needed on the web and in a terminal or native app.

Source: `repos/effect/examples/ui/snake-tui/src/SnakeGame.ts:55-60; the web half is examples/ui/snake/src/SnakeGame.ts (`Html.component(SnakeGameLogic).make`)`

```ts
export const SnakeGame = OpenTui.component(SnakeGameLogic, {
  message: TuiMessage
}).make({
  update: { PressedQuit: ($) => $.run(OpenTuiCommand.quit()) },
  subscriptions: () => [OpenTuiSubscription.shortcuts(KEYS)],
  view: (h, model) =>
```

## Traps for a React developer

- Provide `TestHost.layer()` beneath the app's Layers with `Layer.provideMerge`, not beside them with `Layer.mergeAll`: beside it, a Layer's fibers run on the default scheduler and a step can read the tree too early (TestHost.ts:586-589; 60_play.ts:30-33). The auth example itself uses `mergeAll` (examples/ui/auth/src/App.play.test.ts:19-24), so do not copy it.
- Test the `...NoDeps` export: a fake provided from outside does not replace a Layer the component already provides (60_play.ts:25-28; Component.ts:5254).
- In a Play each step is an Effect: a step without `yield*` does nothing. In a Story or Scene steps run at once and chain (Play.ts:15-19; Story.ts:13-15).
- A Story or Scene fails for what it did not mention: a pending Command, an unacknowledged event, a query with no result (Steps.ts:11-32). A React developer will read the first such failure as a bug in the library.
- `Locator.text("Save")`, and so `click("Save")`, matches text that contains the string; RTL's `getByText` string is an exact match. `HtmlLocator.role(..., { name: "Save" })` is exact (Locator.ts:168-187; internal/attrs.ts:22-25).
- A `value` or `checked` is a property, not an attribute: assert with `toHaveValue` and `toBeChecked`, not `toHaveAttribute` (30_scene.ts:31-33; Locator.ts:47-50).
- A raw `setTimeout` or a slow Promise is moved by neither TestClock nor settle (TestHost.ts:1070-1073; probe).
- A hand-fired `case` message can double up: with a stubbed Command that succeeds, listing both `ClickedSave` and `CompletedSaveTodo` in a Case delivers the second twice (Case.ts:120-126).
- `onMount` bodies never run on TestHost: DOM-measuring or third-party widget code is stood in for by `play.mounted(...)`, and needs a real browser to be tested (Play.ts:29-31; TestHost.ts:5-8).
- A Scene does not run a headless child's `update`: clicking a part only the child handles throws. Test the wrapper in a Play (70_headless.ts:37-40; Scene.ts:14-18).
- A Play shares Layer state between tests unless `layer(..., { buildPerTest: true })` is passed (50_command.ts:17-24).
- `ssr` needs a DOM environment (`// @vitest-environment happy-dom` in 90_app.ts:7) and the test clock (Ssr.ts:379-385). The project does not have happy-dom installed.
- Everything here is marked `@stability experimental` (for example testing/index.ts:2), so names can move between releases; `Story.check` replay tokens may not survive one (Story.ts:571-572).
- Docs drift, the code holds: the example in DevTools.ts:35-37 and DevToolsHeadless.ts:22-23 writes `update: (model) => model`, and DevTools.ts:37 writes `view: (_, h) => h.h1(...)`. At 4.2.1 `view` takes `(h, model)`; my probe of that example crashed with `h.h1 is not a function`.
- Docs drift: devtools/README.md:229 says to install from pkg.pr.new until the package is on npm. The npm registry already lists 4.2.1 of `@effect/ui-devtools`, `@effect/ui-opentui` and `@effect/ui-native` (queried 2026-12-25; latest is 4.2.2). Pin 4.2.1 to match `effect`.
- `effect/devtools` is another module, unrelated to `@effect/ui-devtools` (12_hosts/index.md:11).
- `exclude` in the devtools does not hide secrets: use `Schema.Redacted` (DevTools.ts:98-99). The MCP server has no token, so any local user can connect (README.md:141).
- A terminal or native app must import `@effect/ui-devtools/DevToolsHeadless`, not the package index; it gives a read-only page with no time travel (README.md:160-172).
- In a terminal, text must sit in `h.text(...)`; `h.box` rejects raw strings (opentui/README.md:87), as React Native's View does. On native, React libraries do not fit, and one package that imports `react-native` took the example's release JavaScript from about 410 KB to 1.2 MB (native/README.md:318).

## Options

- Level for a component test. Story: fastest to read and closest to the cause, but blind to a wrong view. Scene: proves the view is wired, but children and effects are stood in for. Play: proves the parts work together, but a failure points less closely to its cause. The guide's mix is mostly the first two.
- For this project's health panel, which has only a query and a view: today it uses `TestHost.mount` and `settle` with a fake `fetch` (apps/web/__tests__/health-panel.test.ts:35-49), which covers the real client and its decoding. An `HtmlScene` with `loaded` and `loadFailed` would test the texts without HTTP but not the decoding, and needs the unexported `HealthPanelNoDeps`. An `HtmlPlay` keeps today's coverage and adds user steps.
- Order of `update` races. `Story.explore`: exhaustive to a depth, reproducible, needs the messages and results listed. `Story.check`: random with shrinking, for state spaces too large to search (20_story-explore.ts:19-20).
- Component gallery. Case plus workbench: no extra tool, cases reused in tests; needs `@effect/ui-devtools` as a dev dependency. Storybook: a wider ecosystem, but I found no Effect UI adapter in the vendored packages.
- Hydration test. Add happy-dom and use `ssr`; or keep checking the server's HTML only, as apps/web/__tests__/web.layer.test.ts does, which does not check hydration.
- Terminal tests. `OpenTuiPlay`: no native library, focus tracked, widget keys not simulated. `OpenTuiTest`: real frames and widget keys, needs Bun or Node with `--experimental-ffi` (opentui/README.md:148-176).

## Unverified

- What I ran: the guide's 10_testing files copied to a temporary directory over the installed effect 4.2.1 gave 9 files and 19 tests passed; 90_app.ts did not start, as happy-dom is not installed, so the whole-app Play and `ssr` were read, not run. The project's health-panel test passed (4 tests).
- I did not run the devtools overlay, the workbench page, time travel, hot reload or the MCP server; those claims are from the README and the source.
- I did not run any terminal or native example, `OpenTuiPlay`, `OpenTuiTest` or `TestDevice`; the 410 KB to 1.2 MB bundle figure is the README's.
- I did not reproduce the failure that merging `TestHost.layer()` beside other Layers can cause; it is stated by the code's comment and the guide.
- Whether `DevToolsVite.plugin` works beside this project's server-rendering plugin (`effect/ui/html/HtmlServerVite`) and Alchemy's dev server was not checked. The README says it attaches to roots mounted with `HtmlHydrate.hydrate`, which this app uses.
- Whether happy-dom is enough for `ssr` on this project's page was not tested.
- The facts about React Testing Library, Storybook, Playwright, React DevTools, MSW and React Native are from general knowledge, not checked against their sources.
- I read HtmlLocator.ts, Ssr.ts, HtmlScene.ts and the devtools and native internals in part, not line by line; the smaller fakes (TestFiles, TestImages, TestMediaQueries, TestAnimationFrames, TestGlobalEvents) only by their exports and headers.
- While I worked, `git status` in the tree briefly showed an untracked symlink `effect` at its root, pointing to another session's scratch folder (scratchpad/ui.W11Z). I did not create or remove it; it was gone at my last check.

## Reading order

1. `repos/effect/ai-docs/src/90_ui/fixtures/notes/components/NoteEditor.ts`: The component every testing guide uses; read it before the tests.
2. `repos/effect/ai-docs/src/90_ui/10_testing/10_story.ts`: The smallest test and the acknowledgement rule.
3. `repos/effect/ai-docs/src/90_ui/10_testing/30_scene.ts`: The step closest to React Testing Library.
4. `repos/effect/packages/effect/src/ui/testing/Steps.ts`: Lines 1-36: the rule that explains most first failures.
5. `repos/effect/ai-docs/src/90_ui/10_testing/40_scene-parent.ts`: Queries, children and slots in a Scene.
6. `repos/effect/ai-docs/src/90_ui/10_testing/50_command.ts`: The part Story and Scene never run.
7. `repos/effect/ai-docs/src/90_ui/10_testing/60_play.ts`: Fakes by Layer and time by TestClock.
8. `apps/web/__tests__/health-panel.test.ts`: The project's own test on TestHost, one level below a Play.
9. `repos/effect/ai-docs/src/90_ui/10_testing/80_case.ts`: The Storybook replacement; then examples/ui/counter for the workbench config.
10. `repos/effect/ai-docs/src/90_ui/10_testing/20_story-explore.ts`: What pure `update` buys that React tests cannot do.
11. `repos/effect/ai-docs/src/90_ui/10_testing/70_headless.ts`: For compound components: what to test in the headless part and in the wrapper.
12. `repos/effect/ai-docs/src/90_ui/10_testing/90_app.ts`: Whole app and hydration.
13. `repos/effect/ai-docs/src/90_ui/10_testing/95_timeline.ts`: The message log, which is also what the devtools show.
14. `repos/effect/packages/ui/devtools/README.md`: Lines 1-87 for the overlay, 89-141 for the MCP server.
15. `repos/effect/ai-docs/src/90_ui/12_hosts/10_sharing-logic.ts`: One logic, two hosts, in one file.
16. `repos/effect/examples/ui/snake/src/SnakeGameLogic.ts`: The same idea in a real app; compare snake/src/SnakeGame.ts and snake-tui/src/SnakeGame.ts.
17. `repos/effect/examples/ui/routing-tui/src/App.ts`: Routes and Back in a terminal; its App.test.ts reads character frames.
18. `repos/effect/packages/ui/native/README.md`: Only if native is of interest: setup, kit, TestDevice.
