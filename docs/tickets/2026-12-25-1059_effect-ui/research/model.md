# The component model and its update cycle: effect-ui, stage 1 research

Tree: `/Users/v/lab/app-template/.claude/worktrees/effect-ui` at `49d79405da`, `effect` 4.2.1; paths are relative to it.
Method: one `researcher` (`opus high`) read the area; a second (`opus medium`) tried to refute each claim, and its verdict stands in brackets. A corrected claim reads as its correction, with the first wording under it. Workflow run `wf_aa7a2e89-23d`, 2026-12-25.

## Summary

Effect UI runs one small Elm-style program per component. A component is a value: Schemas for props, Model, messages and events, plus pure `init`, `update` and `view`. There are no hooks. State lives in the instance's Model, held by the runtime. A DOM event becomes a message (data). `update` receives it with the current Model and props, and returns the next Model or a step that also lists Commands (`.run`) and events for the parent (`.emit`). The runtime marks the instance dirty, starts the Commands, and re-renders on a microtask. Effects run as Commands (one-off work, whose result comes back as a message) or Subscriptions (keyed Streams, "while ..."). Services reach Commands through Layers, attached with `Component.provide`; a missing Layer is a compile error at the entry. For a React developer it is closest to `useReducer` where the reducer also returns its effects as data, every child is memoised by props, and no closure over state can go stale.

## Claims

- **model-1** [confirmed] Effect UI calls itself "a frontend library built on Effect and the Elm Architecture", with "self-contained Components with explicit state transitions and side effects as values". The central idea: "A Component is a mini Elm Architecture program, and you build an app by composing Components." The guide index calls it "a frontend framework built on Effect".
  - Evidence: repos/effect/examples/ui/launch/src/article.md:7 and :31; repos/effect/ai-docs/src/90_ui/index.md:3
  - React: React is a view library with state attached by hooks. Here each component is a whole state machine. Unlike classic Elm there is no single global Model: each instance has its own.
- **model-2** [confirmed] Stated goal: "Frontend apps get hard for the same reasons everywhere: tangled state, race conditions in async work and side effects scattered across callbacks. Effect UI puts every state transition in one pure function and handles async work, cancellation and errors with Effect." It also states zero third-party runtime dependencies and a public preview; every module is marked `@stability experimental`.
  - Evidence: repos/effect/examples/ui/launch/src/article.md:25, :27, :160; repos/effect/ai-docs/src/90_ui/index.md:7
  - React: React leaves async, cache, router and cancellation to other libraries.
- **model-3** [confirmed] A component is built in two steps. The definition (`Component.define`, or `Html.component` for HTML) takes `name`, `model`, `message` and optionally `props`, `events`, `queries`, `slots`, `reads`, `shares`, `restore`, `children`. `.make` takes `init`, `update`, `view` and optionally `onPropsChange`, `subscriptions`, `head`. Two steps exist because the requirements are inferred from what `update` returns, so separately written pieces are typed against the definition.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:3725-3921 (options), :4084-4097 (why two steps), :3183-3223 (make); repos/effect/packages/effect/src/ui/html/Html.ts:2215
  - React: One function component holds all of this in its body. Here the body is split: `init` = useState initialiser, `update` = reducer, `view` = the JSX return, `subscriptions` = effects with cleanup, `head` = document metadata.
- **model-4** [confirmed] State lives in the runtime's `Instance` object (`model`, `props`, `rendered`, `dirty`, `runs`, `results`), not in a call-order list. `init` runs once per mount. The Model is a Schema value, and query results sit beside it: "the Model plus the results is an instance's state".
  - Evidence: repos/effect/packages/effect/src/ui/internal/kernel.ts:428-462, :1092-1102; repos/effect/packages/effect/src/ui/Component.ts:4124-4131
  - React: One `useReducer` state per component. No rules of hooks, no several `useState` cells, no `useRef` escape inside the component.
- **model-5** [confirmed] `update` is a record with one pure handler per message tag, or one function over all messages. Each handler gets `$` (holding `$.model`, `$.props`, `$.queries`, `$.reads`) and the narrowed message. It returns a bare Model or an immutable step: `$.evolve(fields)`, `$.set(model)`, `.run(...commands)`, `.emit(...events)`, `$.send(provider, msg)`, `$.combine(...fns)`. A record missing a tag does not compile.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:845-989, :1024-1105, :2810-2816; own tsc run (typescript 7.0.2 against effect 4.2.1): "Property 'Other' is missing in type ..."
  - React: A `useReducer` reducer that also returns its side effects as data. In React the reducer cannot start an effect; you add a `useEffect` or call it in the handler.
- **model-6** [confirmed] DOM event to message: the host delegates, with one capture listener per event type on the container. It finds the element's handler and computes a message. The handler is a message value, or a function from a plain payload such as `{ value }` that returns a message or `undefined`. Component code never receives the DOM event.
  - Evidence: repos/effect/packages/effect/src/ui/html/internal/dom.ts:818-821, :460-489; repos/effect/packages/effect/src/ui/View.ts:107-123
  - React: React also delegates at the root, but a handler receives a SyntheticEvent and may do anything. Here it can only name what happened.
- **model-7** [confirmed] The update cycle, in order: (1) `Kernel.send` enters the tree and renders any dirty ancestors, so props are current; (2) `component.update` runs synchronously; (3) if the new Model is another reference, the instance is marked dirty and one flush is queued; (4) issued Commands are queued; (5) queries and Subscriptions sync to the new Model, and emitted events go to the parent as its own messages; (6) when the outermost entry returns, the queued Commands start; (7) the flush renders dirty instances parents first, patches the host nodes, commits, then runs the after-commit work.
  - Evidence: repos/effect/packages/effect/src/ui/internal/kernel.ts:788-861 (send, receive, deliver), :869-908 (issueAll, applied), :764-785 (drain), :911-923 (wake, markDirty), :996-1037 (flushNow)
  - React: setState, scheduled render, commit, effects. Differences: `update` runs immediately at the event, not during the next render, and the effect starts before the render.
- **model-8** [confirmed] The render flush runs on a microtask, so several messages in one tick give one render, while each `update` sees the Model of the one before. In my probe three `root.send` calls in one tick ran three updates (model.n 2, 3, 4) and one `view n=4`.
  - Evidence: repos/effect/packages/effect/src/ui/internal/executor.ts:20-33; repos/effect/packages/effect/src/ui/html/BrowserHost.ts:479-480; probe on effect 4.2.1 with HtmlPlay: "update ClickedAdd ... model.n=4 / view n=4 now=4"
  - React: Automatic batching. The stale-state trap behind `setCount(c => c + 1)` is absent: `$.model` is always the current one.
- **model-9** [corrected] The main rule holds, but the list of exceptions is incomplete. A navigation Command (Router) runs in the flush its update caused, so with the render. A Command whose provided Layer is still building waits for it. After 100 inline starts in one drain, the rest start after a yield.
  - Checked by: repos/effect/packages/effect/src/ui/internal/commandRun.ts:320-328 (isNavigation, isOnCommit, later), start() at 177-191 (env.waiting); internal/kernel.ts:711, 765-785; html/BrowserHost.ts mount doc: 'A navigation Command runs in the flush its update caused'
  - As first reported: A Command starts inside the event's listener, before the render. Its body runs synchronously up to its first wait, so work needing user activation (clipboard) goes first. Probe order: `update ClickedAdd`, `command body Now`, `update CompletedNow`, then one `view`. Exceptions: `init`'s Commands start after the mounting render, and Commands needing the DOM, such as `HtmlCommand.focus`, wait for the commit.
  - Its evidence: repos/effect/packages/effect/src/ui/Command.ts:40-50; repos/effect/packages/effect/src/ui/internal/commandRun.ts:320-328; probe output
  - React: Closer to work done in the event handler than to `useEffect`, which runs after commit. An after-commit Command is the counterpart of `useLayoutEffect`/`flushSync` then `ref.focus()`.
- **model-10** [corrected] The instance is also marked dirty when a Command is issued, not only when its run ends. An update that returns the same Model but runs a Command therefore renders. The no-op rule holds only for an update that issues nothing.
  - Checked by: repos/effect/packages/effect/src/ui/internal/commandRun.ts:618 (redraw at the end of issue), 523; experiment on TestHost 4.2.1: `$.evolve` with an equal value logged no view, `$.run(Nop.make())` with an unchanged Model logged ["cmd","view D"]
  - As first reported: An instance re-renders only when its Model reference changed, its props changed, a query result or shared read changed, or a Command run ended. `$.evolve` returns the same Model when every field keeps its value (`Object.is`), so a no-op update renders nothing; the probe showed `update Same` with no view.
  - Its evidence: repos/effect/packages/effect/src/ui/internal/kernel.ts:851-854; repos/effect/packages/effect/src/ui/UiStruct.ts:62-70, :107-108; repos/effect/packages/effect/src/ui/internal/commandRun.ts:496-507; probe output
  - React: The `Object.is` bail-out of useState.
- **model-11** [confirmed] A parent's render does not re-render a child whose props are equal. Props are compared per key for plain records, with `Equal.equals` (structural) for fields that differ by reference. A headless child is the exception: it renders whenever its consumer does. Inside one view, `h.lazy(fn, ...args)` skips rebuilding a node when its arguments are `===`.
  - Evidence: repos/effect/packages/effect/src/ui/internal/kernel.ts:1888-1893, :1825-1826; repos/effect/packages/effect/src/ui/internal/equal.ts:15-31; repos/effect/packages/effect/src/ui/Component.ts:1695-1697; repos/effect/packages/effect/src/ui/View.ts:2137-2170
  - React: Every component behaves like `React.memo` with a deeper compare, and callbacks are not props, so `useCallback` has no use. `h.lazy` is the counterpart of `useMemo` around JSX.
- **model-12** [confirmed] A Command is an Effect returned as data. `Command.Service<Self>()(key, { args, success, error, mode, group, invalidates, optimistic, writes })` is a `Context.Service` whose body is attached with `toLayer` and issued with `X.make(args)`. `Command.make(name, options, body)` is only for bodies that need no service beyond the framework's; I/O written there cannot be faked in a test.
  - Evidence: repos/effect/packages/effect/src/ui/Command.ts:1403-1463, :824-864, :1267-1280, :1244-1247
  - React: A TanStack `useMutation`, or an async function in a handler. Here the component names the Command, and the implementation is injected.
- **model-13** [confirmed] A result returns as a message to the `update` of the instance that issued it. Two shapes: a Command used by one component returns that component's messages and turns its typed failure into one with `Effect.match`; a shared Command keeps its own result and typed error, and the issue site maps it with `Command.match` or `Command.map`. `$.run` rejects an unmapped `Unmatched` Command at compile time. `Command.asNoop`, or omitting `success`, makes a silent Command.
  - Evidence: repos/effect/ai-docs/src/90_ui/01_basics/40_command-results.ts:15-28; repos/effect/packages/effect/src/ui/internal/commandRun.ts:409-437, :496-507; own tsc run: "Argument of type 'Unmatched<number, string, Save, \"Effect\">' is not assignable to parameter of type 'Command<...>'"
  - React: `await` then `setState`, but the result passes through the reducer and a forgotten error does not compile.
- **model-14** [confirmed] Overlapping runs are declared, not coded: `mode` is `"concurrent"` (default), `"switch"` (interrupt the earlier run, start once its cleanup ended) or `"queue"`, within a group of instance + Command name + the `group` args fields. There is no "ignore while running" mode: keep that state in the Model and issue nothing. `Command.interrupt(Def, group?)` cancels from `update`. An interrupted run sends no message.
  - Evidence: repos/effect/packages/effect/src/ui/Command.ts:189-215, :1949-1998; repos/effect/packages/effect/src/ui/internal/schedule.ts:75-101; repos/effect/examples/ui/interrupting-commands/src/Uploads.ts:56-71, :176-193; probe: a second click logged "Slow interrupted"
  - React: The AbortController or `let ignore = false` pattern in `useEffect`, written once as an option.
- **model-15** [confirmed] Every run belongs to the instance that issued it: on unmount its running Commands are interrupted, queued ones dropped, and no result arrives. So issue a Command from the instance that outlives its effect (the list for a row's delete, the layout for a save that must survive leaving the page). `Effect.uninterruptible` lets a started run finish, but its result then reaches no `update`.
  - Evidence: repos/effect/ai-docs/src/90_ui/01_basics/40_command-results.ts:55-62; repos/effect/packages/effect/src/ui/internal/commandRun.ts:73-93
  - React: In React a promise started in a handler keeps running after unmount. Here it is cut unless owned higher up.
- **model-16** [confirmed] `subscriptions: ({ model, props, queries }) => [...]` returns keyed Streams, compared by key on mount, after each `update` and on a props change. A key that disappears closes first, then a new key starts; each element is sent as a message; falsy entries are skipped; a duplicate key fails the instance. Rule of thumb: "if the lifetime is an event ... use a Command. If you can say 'while ...', use a Subscription."
  - Evidence: repos/effect/packages/effect/src/ui/Subscription.ts:4-14, :155-170, :194-223
  - React: `useEffect(() => { subscribe; return unsubscribe }, [deps])`. The deps are part of the key, and the builder receives only its deps, never the Model, so a stale closure cannot form.
- **model-17** [confirmed] There is no `useEffect` counterpart that runs after every render. Reacting to props is `onPropsChange: (props, previous) => message | undefined`, delivered to `update` before the next render. Mounting does not call it; `init` reads the first props.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:2846-2849; repos/effect/packages/effect/src/ui/internal/kernel.ts:1825-1847; repos/effect/ai-docs/src/90_ui/05_state/20_resetting-a-draft.ts:11-15, :41-46
  - React: The "adjust state while rendering" or `key` reset pattern. Changing the child's `key` restarts it here too.
- **model-18** [confirmed] Services reach a component by types. Commands, queries and services join its requirements `R`, inferred from what `update` and `view` return. `Component.provide(layer)` supplies them to the component and everything below it. Whatever is left becomes a requirement of the mount's Layer, so the entry does not compile until each is provided.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:5228-5322, :4097-4106; repos/effect/ai-docs/src/90_ui/01_basics/10_entry-module.ts:24-26; own tsc run: "Type 'Ping' is not assignable to type 'never'"
  - React: Context providers, except a missing provider is a compile error and not a default value at run time. Layers are built once per environment, reference-counted, and not rebuilt when props change.
- **model-19** [confirmed] The guides place Layers by kind. A component provides its own domain Layers in its file: the plain name (`NoteEditor`) is the provided component, `NoteEditorNoDeps` the bare one for tests. The entry module defines no components and provides platform Layers only (HTTP client, Router, logging): `BrowserHost.mount(App, props, container).pipe(Layer.provide(FetchHttpClient.layer), Layer.launch, Effect.runFork)`. This project's web already follows this with `HealthPanelNoDeps` and `HealthPanel`.
  - Evidence: repos/effect/ai-docs/src/90_ui/01_basics/10_entry-module.ts:12-47; repos/effect/ai-docs/src/90_ui/02_composition/70_project-structure.ts:97-108; apps/web/features/health/health-panel.ts:33, :64-68; apps/web/app/main.ts:13-18
  - React: `createRoot(el).render(<App/>)` with providers. Here `main.ts` stays thin so the server entry and tests can swap only the platform.
- **model-20** [confirmed] Naming is a convention with meaning. Messages are past-tense facts (`ClickedDelete`, `UpdatedTitle`), never `SetX` or `Save`. Command results are `Succeeded<Command>`/`Failed<Command>`, or `Completed<Command>` when it cannot fail. Events to a parent are past-tense, or `Requested...` when they ask for a prop change. Commands are imperative (`DeleteNote`), keyed `feature/Name`. Schemas are `<Component>Model`, `<Component>Message` and so on; a definition kept apart is `<Component>Def`.
  - Evidence: repos/effect/ai-docs/src/90_ui/01_basics/20_naming.ts:10-79; repos/effect/packages/effect/src/ui/Component.ts:4095-4096
  - React: Redux's "actions as events, not setters" advice, applied everywhere. A React habit of `setOpen(true)` has no counterpart.
- **model-21** [confirmed] Parent and child talk through props down and `events` up: the child calls `$.emit(Event)`, the parent maps it with `onEmit: { Saved: (e) => ParentMessage }`. A parent cannot send a child a message; it changes props or the child's `key`. A child is declared by calling the component with the parent's `h`: `Counter(h, { key, props, onEmit, onFailure, fallback })`.
  - Evidence: repos/effect/ai-docs/src/90_ui/02_composition/10_children.ts:34-63; repos/effect/packages/effect/src/ui/internal/kernel.ts:889-907; repos/effect/examples/ui/counters/src/Counters.ts:64
  - React: Callback props, but typed as data and mapped to the parent's messages. There is no `useImperativeHandle`. Each child is also an error boundary.
- **model-22** [confirmed] `h.isRunning(Command, group?)` tells the view whether this instance has a run queued, running or cleaning up, so no `loading` flag is needed for display. `update` cannot read it: a decision such as ignoring a second submit belongs in the Model.
  - Evidence: repos/effect/packages/effect/src/ui/View.ts:2119-2130; repos/effect/ai-docs/src/90_ui/01_basics/01_component.ts:62
  - React: `isPending` of `useMutation`, `useActionState` or `useFormStatus`.
- **model-23** [confirmed] Each Command run gets its own span, a root of a new trace, with attributes `path`, `mode` and the message tag that caused it. To join several runs into one trace, take the `span` from the second argument of `Command.map` or `Command.match`, store it in the Model as `Command.SpanContext`, and pass it to `Command.withParentSpan`. For development, `MessageLog` records each update, off by default.
  - Evidence: repos/effect/packages/effect/src/ui/internal/commandRun.ts:216-228; repos/effect/ai-docs/src/90_ui/01_basics/50_tracing-a-workflow.ts:57-81; repos/effect/packages/effect/src/ui/MessageLog.ts:1-13, :286-324
  - React: None in React; the nearest is hand-wired OpenTelemetry plus Redux DevTools.
- **model-24** [confirmed, inferred] There is no concurrent rendering. `flushNow` is one synchronous loop that renders every dirty instance to completion with no yield, and `$.viewTransition()` means the browser's View Transitions API, not `startTransition`. Only fiber work (Commands, Subscriptions) is time-sliced, by `HtmlScheduler` with a 5 ms default budget.
  - Evidence: repos/effect/packages/effect/src/ui/internal/kernel.ts:996-1024; repos/effect/packages/effect/src/ui/html/HtmlScheduler.ts:20-26, :36-60; repos/effect/packages/effect/src/ui/Component.ts:922-934
  - React: No `useTransition` or `useDeferredValue`, no interruptible render, and no Suspense by throwing: loading is an `AsyncResult` value matched in the view. Performance comes from small instances, equal props, `h.lazy` and query `debounce`.
- **model-25** [confirmed] Since `init` and `update` are pure and Commands are data, `Story` tests logic with no DOM and no running effects: `Story.make(Counter, {})`, `story.send(message)`, then read `story.model`, and `resolve` or `fail` each pending Command by hand.
  - Evidence: repos/effect/examples/ui/counter/src/Counter.story.test.ts:7-24; repos/effect/packages/effect/src/ui/Command.ts:36-38; repos/effect/examples/ui/launch/src/article.md:78
  - React: Testing a reducer alone, but it covers the effects too. Testing Library's counterpart is `Play`, on an in-memory host.

## Building blocks

| Name | Where | Role | Signature |
|---|---|---|---|
| `Html.component` | `repos/effect/packages/effect/src/ui/html/Html.ts:2215` | Starts an HTML component: name and Schemas, with `h.div`, `h.button` and the other tags on `h`. The everyday constructor. | `component: Component.Define<Elements>  // ({ name, model, message, props?, events?, queries?, ... }) => Definition` |
| `Component.define` | `repos/effect/packages/effect/src/ui/Component.ts:4358` | The host-neutral constructor under `Html.component`; without `elements`, `h` has only `el` and `text`. | `define({ name, model, message, props?, events?, queries?, slots?, reads?, shares?, restore?, children?, elements? }) => Definition` |
| `Component.Definition` | `repos/effect/packages/effect/src/ui/Component.ts:2855` | What `define` returns. Its helpers type the pieces of a large component; `make` finishes it. | `{ init(f), update(tag, f) \| update(f) \| update(record), subscriptions(f), view(f), fragment(f), logic(options), make(options) }` |
| `Component.Update ($)` | `repos/effect/packages/effect/src/ui/Component.ts:1024` | The first argument of every update handler: current Model, props, query results, shared reads and the step methods. | `Step & { props, queries, reads, send(provider, message), combine(...updates) }` |
| `Component.Step` | `repos/effect/packages/effect/src/ui/Component.ts:845` | Immutable builder for what `update` returns: next Model plus effects as data. | `set(model) \| evolve(fields) \| run(...commands) \| emit(...events) \| send(provider, msg) \| loadMore(name) \| reset(name) \| viewTransition(types?)` |
| `Component.provide` | `repos/effect/packages/effect/src/ui/Component.ts:5508` | Gives Layers, and hosted providers of shared state, to a component and its descendants. | `provide(layer \| layers \| (props) => layer \| { key, layer }, options?)(component)  or  provide(component, layer, { onFailure, local, server })` |
| `Component.noop` | `repos/effect/packages/effect/src/ui/Component.ts:241` | The result of a Command that has nothing to report, in place of a `Noop` message. | `noop: Noop` |
| `UiSchema.TaggedEnum` | `repos/effect/packages/effect/src/ui/UiSchema.ts:185` | Defines messages, events and unions in the Model. Constructors skip validation, so they cost an object literal. | `TaggedEnum({ Tag: { field: Schema } }) => schema & constructors & { is, match }` |
| `UiStruct.evolve` | `repos/effect/packages/effect/src/ui/UiStruct.ts:149` | Immutable change of some fields of a plain struct; returns the same reference when nothing changed. | `evolve(self, fields) \| evolve(fields)(self)  // field: value \| (old) => new` |
| `Command.Service` | `repos/effect/packages/effect/src/ui/Command.ts:1403` | A side effect whose implementation is a service. `.toLayer(...)` attaches it, `.make(args)` issues it. | `Service<Self>()(key, { args, success, error, mode, group, stream, invalidates, optimistic, writes })` |
| `Command.make` | `repos/effect/packages/effect/src/ui/Command.ts:1267` | A Command that needs no service of the app, such as a random roll. | `make(name, { args, mode, group, stream }, (args) => Effect<Msg, never, FrameworkService>)` |
| `Command.Mode` | `repos/effect/packages/effect/src/ui/Command.ts:215` | How overlapping runs of one Command relate; default `concurrent`. | `"concurrent" \| "switch" \| "queue"` |
| `Command.match / map / asNoop` | `repos/effect/packages/effect/src/ui/Command.ts:1724` | Turn a shared Command's result into the issuing component's messages. | `match({ onSuccess: (a, span) => Msg, onFailure: (e, span) => Msg }); map (:1562); asNoop (:1667)` |
| `Command.interrupt` | `repos/effect/packages/effect/src/ui/Command.ts:1985` | A Command issued from `update` that cancels the running and queued runs of another. | `interrupt(definition, group?) => Interrupt` |
| `Command.withParentSpan / SpanContext` | `repos/effect/packages/effect/src/ui/Command.ts:1885` | Continues one trace across several Command runs. | `withParentSpan(span \| null \| undefined); SpanContext = Schema.Struct({ traceId, spanId, sampled }) (:407)` |
| `Command.afterRefetch` | `repos/effect/packages/effect/src/ui/Command.ts:1831` | Holds the success message until the queries the run invalidated have refetched. | `afterRefetch(budget: Duration.Input)` |
| `Subscription.make` | `repos/effect/packages/effect/src/ui/Subscription.ts:194` | A keyed Stream that runs while `subscriptions` lists it. | `make(name, stream) \| make(name, deps, (deps) => Stream<Msg, never, R>)` |
| `h.isRunning` | `repos/effect/packages/effect/src/ui/View.ts:2127` | Pending state of this instance's Command, for the view only. | `isRunning(command, group?): boolean` |
| `h.lazy` | `repos/effect/packages/effect/src/ui/View.ts:2170` | Reuses a node while its arguments are `===`. | `lazy(fn, ...args): Node` |
| `View.Handler` | `repos/effect/packages/effect/src/ui/View.ts:121` | What `.on(event, handler)` accepts. | `Msg \| ((payload: Payload) => Msg \| undefined)` |
| `BrowserHost.mount` | `repos/effect/packages/effect/src/ui/html/BrowserHost.ts:519` | Mounts an app as a Layer for `Layer.launch`. `mountEffect` (:558) returns the root for `send` and `setProps`. | `mount(component, props, container, options?): Layer<never, never, Requirements>` |
| `MessageLog` | `repos/effect/packages/effect/src/ui/MessageLog.ts:90` | Development log of every update and lifecycle step; the source of DevTools. Off by default. | `Context.Reference<MessageLog>; memory, socket, fanout` |
| `Kernel.send / flush` | `repos/effect/packages/effect/src/ui/internal/kernel.ts:788` | Internal: the entry of the update cycle and the render pass. Worth one read to trust the model. | `send(inst, message, source?); flush(tree) (:974)` |

## Patterns

### One pure handler per message, a Command as data, an event to the parent

When: The shape of nearly every component with a save.

Source: `repos/effect/ai-docs/src/90_ui/01_basics/01_component.ts:47`

```ts
  init: ($) => ({ title: $.props.note.title, error: null }),
  // One pure handler per tag. `.run` issues a Command as data, `.emit`
  // reports to the parent.
  update: {
    UpdatedTitle: ($, { title }) => $.evolve({ title }),
    SubmittedTitleForm: ($) =>
      $.evolve({ error: null })
        .run(RenameNote.make({ note: { ...$.props.note, title: $.model.title } })),
    SucceededRenameNote: ($, { note }) => $.emit(NoteTitleEvents.Renamed({ note })),
    FailedRenameNote: ($, { reason }) => $.evolve({ error: reason })
  },
```

### Command service that captures its dependency and returns the component's messages

When: I/O whose result one component consumes. The component then requires only the Command, not the service behind it.

Source: `repos/effect/ai-docs/src/90_ui/01_basics/01_component.ts:26`

```ts
class RenameNote extends Command.Service<RenameNote>()("notes/RenameNote", {
  args: { note: Note },
  success: NoteTitleMessage
}) {
  static readonly layer = this.toLayer(Effect.gen(function*() {
    const notes = yield* Notes
    return ({ note }) =>
      notes.save(note).pipe(Effect.match({
        onSuccess: (note) => NoteTitleMessage.SucceededRenameNote({ note }),
        onFailure: ({ reason }) => NoteTitleMessage.FailedRenameNote({ reason })
      }))
  }))
}
```

### Shared Command mapped at the issue site

When: Several components issue one Command, or it comes from a library such as the Router.

Source: `repos/effect/ai-docs/src/90_ui/01_basics/40_command-results.ts:71`

```ts
    ClickedDuplicate: ($, { note }) =>
      $.run(
        DuplicateNote.make({ note }).pipe(
          Command.match({
            onSuccess: (copy) => NoteListMessage.SucceededDuplicateNote({ id: copy.id }),
            onFailure: (error) => NoteListMessage.FailedDuplicateNote({ reason: error.reason })
          })
        )
      ),
```

### Cancel one run by group

When: Concurrent work per item (uploads), each cancellable, a restart replacing the earlier run.

Source: `repos/effect/examples/ui/interrupting-commands/src/Uploads.ts:176`

```ts
    ClickedCancelUpload: ($, { uploadId }) =>
      $.model.uploads.some((upload) =>
          upload.id === uploadId && isUploading(upload)
        )
        ? $.evolve({ uploads: withStatus(uploadId, "Cancelled") }).run(
          Command.interrupt(UploadFile, { uploadId })
        )
        : $.model,
```

### Debounced autosave as a Subscription

When: Work you can phrase as "while there are unsaved edits". The dep in the key restarts the timer on each edit.

Source: `repos/effect/ai-docs/src/90_ui/fixtures/notes/components/NoteEditor.ts:265`

```ts
  subscriptions: ({ model }) => [
    model.draft !== model.saved &&
    Subscription.make(
      "autosave",
      model.edits,
      () =>
        Stream.fromEffect(
          Effect.as(
            Effect.sleep("2 seconds"),
            NoteEditorMessage.RequestedSave()
          )
        )
    )
  ],
```

### Component provides its domain Layers; NoDeps variant for tests

When: Any component with Commands or queries. Only platform requirements are left for the entry.

Source: `repos/effect/ai-docs/src/90_ui/fixtures/notes/components/NoteEditor.ts:287`

```ts
export const NoteEditor = NoteEditorNoDeps.pipe(
  Component.provide(SaveNote.layer.pipe(Layer.provide(Notes.layerHttp)))
)
```

### Entry module: mount as a Layer, platform Layers only

When: The `main.ts` of a browser app.

Source: `repos/effect/ai-docs/src/90_ui/01_basics/10_entry-module.ts:36`

```ts
export const Main = Layer.suspend(() =>
  BrowserHost.mount(
    NoteEditor,
    { note: scratchpad },
    document.getElementById("app")!
  )
).pipe(Layer.provide(FetchHttpClient.layer))

// Launching the Layer mounts the editor and keeps it mounted. Use
// `BrowserHost.mountEffect` instead when the caller needs the root, to read
// its Model or call `setProps`.
Layer.launch(Main).pipe(Effect.runFork)
```

### View function for a stateless wrapper

When: What React writes as a presentational component. Make it a component only when it needs a Model, Commands or lazy loading.

Source: `repos/effect/ai-docs/src/90_ui/01_basics/60_view-functions.ts:21`

```ts
const Card = <M>(h: Html.H<M>) => h.section.class("card")
```

## Traps for a React developer

- No hooks and no local variables that survive a render: a value either goes in the Model Schema, comes from props, a query or a shared read, or lives in a service. repos/effect/packages/effect/src/ui/internal/kernel.ts:428
- A handler cannot do work. `.on("click", ...)` takes a message or a function returning one; `await fetch()` in a handler has no place. repos/effect/packages/effect/src/ui/View.ts:107-123
- Events do not bubble between handlers: the host gives an event to the innermost element with a handler for it, and only that one, even when the handler returns `undefined`. There is no `stopPropagation`. repos/effect/packages/effect/src/ui/View.ts:138-140
- Messages named like setters (`SetTitle`, `Save`) go against the convention; name what happened. There is no `Noop` message either: use `Component.noop`, `Command.asNoop` or omit `success`. repos/effect/ai-docs/src/90_ui/01_basics/20_naming.ts:10-13, :75-79
- Unmount interrupts the component's Commands. A row that issues its own optimistic delete unmounts and cancels that delete, so the list issues it. repos/effect/ai-docs/src/90_ui/01_basics/40_command-results.ts:55-62
- `$.evolve({ filter: { query } })` does not merge: a field takes a whole value. Nest with `UiStruct.evolve({ query })`. repos/effect/ai-docs/src/90_ui/01_basics/30_updating-the-model.ts:62-64
- `evolve` on a `Schema.Class` instance compiles but drops the prototype; on a union or nullable it is a type error, so match first. repos/effect/packages/effect/src/ui/UiStruct.ts:107-112
- `$.set` replaces the whole Model and does not merge. repos/effect/packages/effect/src/ui/Component.ts:836
- `h.isRunning` is for the view only; guarding a double submit needs a Model field, since no mode ignores a new run. repos/effect/packages/effect/src/ui/Command.ts:206-209
- `init` is not run again when props change, so a Model field seeded from a prop goes stale, as `useState(props.x)` does. Use `onPropsChange` or a new `key`. repos/effect/ai-docs/src/90_ui/05_state/20_resetting-a-draft.ts:11-23
- Two child calls that resolve to one path are one instance even in different branches of a conditional; key the branches apart. repos/effect/ai-docs/src/90_ui/02_composition/10_children.ts:43-49
- A parent cannot call into a child: no ref handle and no message down, only props or a new `key`. repos/effect/ai-docs/src/90_ui/02_composition/10_children.ts:34-37
- `Component.provide` rebuilds nothing when props change, and a Layer value is shared between instances; `{ local: true }` builds one per instance. Layers in one list cannot use each other. repos/effect/packages/effect/src/ui/Component.ts:5241-5256
- `exactOptionalPropertyTypes` and `strict` must be on, else some component types infer too widely and mounting fails to type-check. repos/effect/ai-docs/src/90_ui/01_basics/LLMS.md:11-13
- By default Back, forward and reload restore the Model and query results of an instance; use `restore` for fields that must not come back, and `Command.skipOnRestore` for an `init` Command. repos/effect/packages/effect/src/ui/Component.ts:3883-3902, repos/effect/packages/effect/src/ui/Command.ts:1943
- A defect thrown in `init`, `update` or `view` fails and closes that instance, which then shows its `fallback`; it does not retry until its key changes. repos/effect/packages/effect/src/ui/internal/kernel.ts:637-696, repos/effect/ai-docs/src/90_ui/02_composition/10_children.ts:57-59
- A single long synchronous step still blocks the page, in a render or in an `Effect.sync`: only fiber work between steps is sliced. repos/effect/packages/effect/src/ui/html/HtmlScheduler.ts:70-75
- One type mistake can report twice: a missing `update` tag also produced an error on `view` in my tsc run. Fix the `update` error first (own tsc run, t.ts(9,81) and t.ts(9,134)).

## Options

- Shape of `update`: a record by tag (exhaustive by construction, no default key) or one function with `Message.match` (allows a catch-all and shared code before the match). repos/effect/packages/effect/src/ui/Component.ts:4175-4183
- Shape of a Command's result: return the component's own messages (shortest, one consumer) or keep the Command's own success and error and map with `Command.match` (reusable, a little more code at each issue site). repos/effect/ai-docs/src/90_ui/01_basics/40_command-results.ts:15-28
- Component in one chain (`Html.component({...}).make({...})`) or in pieces against a `...Def` (`Def.update`, `Def.view`, `Def.fragment`): the second suits a large component. repos/effect/ai-docs/src/90_ui/fixtures/notes/components/NoteEditor.ts:63-70
- Following a prop: `onPropsChange` keeps the instance, its nodes and focus; a new `key` resets the whole Model; a Subscription keyed on the prop restarts only the work. repos/effect/ai-docs/src/90_ui/05_state/20_resetting-a-draft.ts:11-23
- Teaching order: the guides start from the note title editor, which already has a Command and a Layer; the `counter` example has neither. Starting from `counter` isolates the message cycle; starting from the guide shows the whole shape at once. repos/effect/examples/ui/counter/src/Counter.ts:19-54, repos/effect/ai-docs/src/90_ui/01_basics/01_component.ts:40-68

## Unverified

- The timing probe ran on the in-memory TestHost (HtmlPlay, effect 4.2.1 under Bun), not in a real browser. The browser's microtask flush is read from BrowserHost.ts:479-480 and internal/executor.ts:20-33, not observed.
- The absence of a `useTransition` or Suspense counterpart is inferred from the synchronous flush loop and the exported API, not from a statement in the docs.
- I read selected ranges of Component.ts, Command.ts, MessageLog.ts and the kernel, not every line; `Def.logic`, headless `parts`, `shares`/`reads` and the server paths were only touched.
- The benchmark numbers in repos/effect/examples/ui/launch/src/article.md:129 (4.12x vanilla JavaScript time, 381 ms first paint) are the authors' and were not rerun.
- The examples `counter`, `counters` and `interrupting-commands` were read, not started.
- During one `git status` an untracked entry `effect` showed at the root of the worktree and was gone at the next look. I wrote nothing in the tree and do not know what made it.

## Reading order

1. `repos/effect/examples/ui/launch/src/article.md`: What Effect UI is and why, in the authors' words; ten minutes.
2. `repos/effect/examples/ui/counter/src/Counter.ts`: The smallest whole component: Model, messages, init, update, view, no effects.
3. `repos/effect/examples/ui/counter/src/Counter.story.test.ts`: Shows that logic runs with no DOM, which makes the message model concrete.
4. `repos/effect/ai-docs/src/90_ui/01_basics/LLMS.md`: The basics guide: the note title editor adds a Command, an event, a Layer and the mount.
5. `repos/effect/ai-docs/src/90_ui/01_basics/20_naming.ts`: The message vocabulary; learn it before writing the first component.
6. `repos/effect/ai-docs/src/90_ui/01_basics/30_updating-the-model.ts`: `evolve` on rows, nested structs, unions and nullable fields: the daily syntax.
7. `repos/effect/ai-docs/src/90_ui/01_basics/40_command-results.ts`: Own or shared results, and which instance should issue a Command.
8. `repos/effect/examples/ui/interrupting-commands/src/Uploads.ts`: Groups, `switch` and `Command.interrupt` in one runnable app.
9. `repos/effect/examples/ui/counters/src/Counters.ts`: Keyed children: the parent holds ids, each child its own Model.
10. `repos/effect/ai-docs/src/90_ui/fixtures/notes/components/NoteEditor.ts`: A realistic large component in pieces, with a Subscription and `Component.provide`, fully commented.
11. `repos/effect/ai-docs/src/90_ui/01_basics/10_entry-module.ts`: The entry module and which Layers belong there.
12. `repos/effect/ai-docs/src/90_ui/01_basics/60_view-functions.ts`: When a plain function replaces a component.
13. `repos/effect/ai-docs/src/90_ui/01_basics/50_tracing-a-workflow.ts`: One trace over several Commands; later reading.
14. `repos/effect/packages/effect/src/ui/Command.ts`: Module header (lines 1-108) and the `Mode` doc: the exact timing and lifetime of a run.
15. `repos/effect/packages/effect/src/ui/Subscription.ts`: Module header: Command or Subscription.
16. `repos/effect/packages/effect/src/ui/internal/kernel.ts`: Lines 788-1037, optional: the update cycle itself, about 250 lines.
17. `apps/web/features/health/health-panel.ts`: This project's own component, to recognise the same shape at home.
