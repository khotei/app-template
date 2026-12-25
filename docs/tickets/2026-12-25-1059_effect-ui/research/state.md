# State and forms: effect-ui, stage 1 research

Tree: `/Users/v/lab/app-template/.claude/worktrees/effect-ui` at `49d79405da`, `effect` 4.2.1; paths are relative to it.
Method: one `researcher` (`opus high`) read the area; a second (`opus medium`) tried to refute each claim, and its verdict stands in brackets. A corrected claim reads as its correction, with the first wording under it. Workflow run `wf_aa7a2e89-23d`, 2026-12-25.

## Summary

Every value in Effect UI has exactly one owner: a caller's prop, a component's Model, a headless provider (a component with `shares`), or an effect Atom shared through `UiAtom`. State changes only through messages handled by a pure `update`. A child asks its parent for a change with an event, and asks a provider with `$.send`.

Providers replace React Context. They are placed in the tree for a subtree, or hosted on the root with `Component.provide`. `UiAtom` is the bridge for state that code outside the tree also uses; it isn't the default store.

A form is a `Validation` definition plus its `State` in the Model. Errors are never stored: `validate(state)` derives them in both `view` and `update`. Server checks are queries, server refusals are `reject`, and secrets are `Schema.Redacted`.

The Router saves each Model for Back and forward, so what may be restored is a design decision for each component.

## Claims

- **state-1** [confirmed] Ownership rule: if the caller sets the value or can refuse a change, it is a controlled prop. If nobody outside decides it, it is the component's Model. Observing a value never moves ownership. The guide index adds two more owners: a headless provider of shared state and an effect Atom.
  - Evidence: repos/effect/ai-docs/src/90_ui/05_state/10_who-owns-the-state.ts:11-16; repos/effect/ai-docs/src/90_ui/05_state/index.md:6-14
  - React: Controlled versus uncontrolled components and lifting state up. The break: Effect UI has no local setter to call. A child emits an event for what the user asked and the owner's `update` decides.
- **state-2** [confirmed] The guide gives a channel table that separates current values from things that happened. Parent to child is props for both. Child to parent is a headless child's part values, or `events`. Provider to descendants is `shares`, or `reads.onChange`. Descendant to provider is `report`/`collects`, or `receives` with `$.send`. A send happens once and is not withdrawn on unmount; a report goes away with its reader.
  - Evidence: repos/effect/ai-docs/src/90_ui/05_state/10_who-owns-the-state.ts:18-28
  - React: React uses callbacks and context for all of these. The value/event split is explicit here and has no single React counterpart.
- **state-3** [confirmed] A component's own state is one Model, declared as a Schema. `init` returns the first Model and `update` returns the next one. `$.set` replaces it and does not merge; `$.evolve` changes some fields, each given as a value or an updater function; returning a bare Model is also fine.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:830-869; repos/effect/packages/effect/src/ui/UiStruct.ts:76-112
  - React: `useReducer`, with the reducer also returning its side effects as Commands. Unlike several `useState` calls, there is one Model per instance, it must be encodable, and there are no hooks or hook-order rules.
- **state-4** [confirmed] Lifted state: the parent keeps the value in its Model, passes it as a prop, and handles the child's event through `onEmit`, which maps it to a parent message. Passing `initial*` marks a seed that is read only in `init`; later changes to it never arrive.
  - Evidence: repos/effect/ai-docs/src/90_ui/05_state/10_who-owns-the-state.ts:35-93; repos/effect/ai-docs/src/90_ui/05_state/20_resetting-a-draft.ts:95-103
  - React: value/onChange and defaultValue. `onEmit` returns a message; it does not run a side effect as an `onChange` callback would.
- **state-5** [confirmed] To reset a draft when its source changes, use `onPropsChange(props, previous)`, which returns a message or `undefined`. The message reaches `update` before the next render, so the view never shows the new prop with the old draft. It does not run on mount or when props are equal. The alternatives are re-keying the child (loses Model, nodes and focus) or keying a Subscription on the prop.
  - Evidence: repos/effect/ai-docs/src/90_ui/05_state/20_resetting-a-draft.ts:11-22,46-58; repos/effect/packages/effect/src/ui/Component.ts:2846-2849; repos/effect/packages/effect/src/ui/internal/kernel.ts:1825-1847
  - React: Replaces a `useEffect` that syncs a prop into state, and setState during render. The `key` reset exists in both. More than 100 `onPropsChange` messages in one update throws (kernel.ts:1861).
- **state-6** [confirmed] A provider is a headless component with `shares`. Its state is its ordinary Model; `shares.value` picks what readers see, and `shares.receives` lists the message tags that readers may send. A reader lists it in `reads` and gets the nearest provider's value as `h.reads.x` in `view` and `$.reads.x` in `update`.
  - Evidence: repos/effect/ai-docs/src/90_ui/05_state/40_shared-state.ts:16-82; repos/effect/packages/effect/src/ui/Component.ts:3830-3882
  - React: createContext + Provider + useReducer + useContext in one declaration. Descendants get a closed list of messages, not a setter or `dispatch` in the context value.
- **state-7** [confirmed] A missing provider is a type error, not a runtime default. Reading or sending adds `Component.Shared<"Name">` to the component's requirements, and only placing it inside the provider's closure or hosting the provider removes it. The provider's name is the type-level key, so names must be distinct; at runtime the exact provider, or the key it adopts, is still needed.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:334-360; repos/effect/ai-docs/src/90_ui/05_state/40_shared-state.ts:48-54; repos/effect/packages/effect/src/ui/internal/sharedRun.ts:146-179
  - React: React's `createContext(default)`, or a hook that throws outside its provider. There is no default value here; `optional: true` gives `undefined`.
- **state-8** [confirmed] Readers re-render only when the shared value changes, compared shallowly for plain records and with `Equal.equals` for nested fields. A freshly built but structurally equal value re-renders no reader. Observed: a provider update that left `shares.value` structurally equal re-ran only the provider's closure (closure 1, reader 0). A real change re-ran the closure and the reader; the component between them and the app rendered 0 times.
  - Evidence: repos/effect/packages/effect/src/ui/internal/sharedRun.ts:273-302; repos/effect/packages/effect/src/ui/internal/equal.ts:9-31. Experiment with HtmlPlay in a temp dir, `bun b.ts`: `provider update, shared value structurally equal {"closure":1}` then `shared value changed {"closure":1,"reader":1}`
  - React: Context compares by `Object.is`, so React needs `useMemo` on the value. That memoisation is not needed here. `shares.value` acts as a selector on the provider's side, but it is one value for all readers, not one selector per reader as in Zustand.
- **state-9** [confirmed] Every provider update re-runs the provider's `view` closure, and a headless child also renders again whenever its consumer does. The guide's performance rule: put normal components directly under a provider, or one normal component that holds the rest, and keep the shared value small.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:1695-1699,3831-3835; repos/effect/ai-docs/src/90_ui/05_state/40_shared-state.ts:84-89
  - React: In React, `children` passed to a Provider keep their element identity and do not re-render. Here the closure does re-run; normal components with equal props act as a built-in `memo` boundary (kernel.ts:1825-1826).
- **state-10** [confirmed] App-wide state: `Component.provide([Sidebar])` hosts providers on the root without drawing them. Readers use the same `reads` and `$.send`. A provider with required props is listed as `{ provider, props: (props, model) => ... }`. Providers start after the host's `init`, in list order, live as long as the host, and lose to a same-key provider rendered lower in the tree.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:5302-5340; repos/effect/ai-docs/src/90_ui/05_state/45_app-wide-providers.ts:81-148
  - React: A stack of providers in App.tsx or a Next.js root layout. The list replaces the nested JSX, and the same `provide` also takes Layers, which are dependency injection rather than reactive state.
- **state-11** [confirmed] Nested providers can read their own kind with `provider: "self", optional: true`, and share a derived value such as an inherited `disabled`. That needs a `schema` or an annotated return on `shares`. In the other direction, readers `report` a value and the provider reads one per mounted reader as `collected`, in no promised order.
  - Evidence: repos/effect/ai-docs/src/90_ui/05_state/50_nested-providers-and-reports.ts:11-53,60-96; repos/effect/packages/effect/src/ui/Component.ts:3792-3804,3862-3879
  - React: Nested context (a Fieldset inside a Fieldset), and the register-in-useEffect pattern of compound components. `collects` replaces registration and cleanup effects.
- **state-12** [confirmed] `UiAtom.share(atom, { name, schema })` turns an effect Atom into a key that readers list in `reads`. `set` and `refresh` are silent Commands, logged as `Name.set` and `Name.refresh`, that write to the component's registry. `UiAtom.family` does the same for an `Atom.family`, and each reader picks its member with `select(model, props)`. These are the module's only two runtime exports.
  - Evidence: repos/effect/packages/effect/src/ui/UiAtom.ts:103-171,213-367; repos/effect/ai-docs/src/90_ui/05_state/60_sharing-atoms.ts:23-63
  - React: Jotai `atom`/`atomFamily` with `useAtom`. A read is declared in the component's definition rather than called as a hook, and a write is a Command returned from `update`, not a direct setter.
- **state-13** [confirmed] When to use an Atom: when the state already lives in Atoms, or when code outside the tree reads and writes it too, such as a global shortcut or a sync worker. The guide says state that only the tree uses still belongs in a Model.
  - Evidence: repos/effect/ai-docs/src/90_ui/05_state/60_sharing-atoms.ts:12-17
  - React: Zustand or Jotai is often the React default for any shared state. Here the default is a provider, and the Atom is the bridge outward.
- **state-14** [confirmed] Atom readers require an `AtomRegistry` service instead of a provider above, and the value lives in that registry. If outside code writes the atom, create one registry at module level and provide it with `Layer.succeed`; the guide says `AtomRegistry.layer` would build a fresh one per mount.
  - Evidence: repos/effect/packages/effect/src/ui/UiAtom.ts:114-122,437-450; repos/effect/ai-docs/src/90_ui/05_state/60_sharing-atoms.ts:65-83; repos/effect/packages/effect/src/reactivity/AtomRegistry.ts:188-214
  - React: Jotai's `createStore` with its Provider. In `@effect/atom-react` the same role is played by `RegistryContext`, which has a default registry; Effect UI has none and fails the reader.
- **state-15** [confirmed] An Atom without `Atom.keepAlive` or an idle TTL resets when its last reader unmounts. Observed: after both atoms were set to 1 and then 2 and the only reader was unmounted and remounted, the plain atom read 0 and the keepAlive one read 2.
  - Evidence: repos/effect/packages/effect/src/ui/UiAtom.ts:119-122,472-505. Experiment with HtmlPlay in a temp dir: the remounted button was found and clicked under the name `a0 k2`
  - React: Unlike a Zustand store, which is a module singleton. `@effect/atom-react`'s default registry adds a 400 ms idle TTL (repos/effect/packages/atom/react/src/RegistryContext.ts:47-50), so the same atom can outlive a quick remount there.
- **state-16** [confirmed] `UiAtom` is built on effect's own `effect/reactivity` Atom and AtomRegistry, the same modules the framework bindings `@effect/atom-react`, `@effect/atom-solid` and `@effect/atom-vue` use, all at 4.2.1. `atom-react` gives hooks (`useAtomValue`, `useAtomSet`, `useAtom`, `useAtomSuspense`) over `useSyncExternalStore`, plus `RegistryProvider`, `ScopedAtom` and `HydrationBoundary`. Effect UI needs none of these packages.
  - Evidence: repos/effect/packages/effect/src/ui/UiAtom.ts:42-43; repos/effect/packages/atom/react/src/Hooks.ts:187,291,364,463 and the `useStore` body; repos/effect/packages/atom/react/src/ScopedAtom.ts:131; the version fields of repos/effect/packages/atom/{react,solid,vue}/package.json:3
  - React: One Atom definition could serve a React app and an Effect UI app side by side during a migration (inferred: no vendored example of this was found).
- **state-17** [confirmed] Popups and modals are chosen by who decides the close. Caller owns `open`: `.popover("manual", open)`. The component owns it and nobody can refuse: `.popover("auto", open)` with a `toggle` handler. A controlled browser modal: `h.dialog.modal(open)`, where Escape arrives as `cancel`, a request and not a close. A modal that must leave toasts or nested popups usable: the kit's `Dialog`, which the guide prefers to writing your own.
  - Evidence: repos/effect/ai-docs/src/90_ui/05_state/30_popups-and-modals.ts:10-22,42-64; repos/effect/packages/effect/src/ui/html/Html.ts:43-54
  - React: Radix's `open`/`onOpenChange`. Refusing a close means returning the same Model. A self-contained wizard is mounted conditionally instead of taking `open` (30_popups-and-modals.ts:105-109).
- **state-18** [corrected] True for Back and forward. A reload restores only what was written into the entry when a push last left it: a plain F5 on a page never left by a push starts from `init`, and a snapshot made when leaving by Back or forward stays in memory only. An instance that stays mounted across Back keeps its current Model instead of the saved one. State that no longer decodes is dropped whole.
  - Checked by: Router.ts:1929-1967; Component.ts:3883-3902; ai-docs/src/90_ui/05_state/70_history-restore.ts:11-14
  - As first reported: By default the Router saves each mounted instance's Model and query results before leaving a history entry, and an instance created for that entry on Back, forward or reload starts from them. `restore: false` saves nothing; `restore: (model, props) => model` runs at save time, so a cleared field is never written to `history.state`. `init` still runs for its Commands unless they are piped through `Command.skipOnRestore`.
  - Its evidence: repos/effect/packages/effect/src/ui/Component.ts:3883-3902; repos/effect/packages/effect/src/ui/Router.ts:1929-1964; repos/effect/packages/effect/src/ui/Command.ts:1910-1948
  - React: No built-in React counterpart: local state is lost on Back unless it is put in the URL, a store or a router cache. Here restoring is the default and opting out is the decision.
- **state-19** [confirmed] `Validation.make(fields, { mode, errors })` returns a `State` Schema for the Model and pure functions: `init`, `change`, `blur`, `submit`, `reject`, `passes`, `checklist`, `validate`. The default `mode` is `"onSubmit"` and the default `errors` is `"first"`. After a tried submit every field shows its result, whatever the mode.
  - Evidence: repos/effect/packages/effect/src/ui/Validation.ts:231-264,480-576,773-782
  - React: react-hook-form's `useForm({ mode })` with a resolver. The break: RHF keeps values in refs and avoids re-renders; here the values are in the Model, each input is controlled, and every keystroke runs `update` and the form's `view`.
- **state-20** [confirmed] Errors are derived, never stored: `validate(state).fields[name]` is `NotValidated`, `Validating`, `Valid` or `Invalid`. `value` is `Some` only when every field is acceptable, whether or not it shows yet, and it is the gate for a submit. A rule's predicate gets the field value and all values, so a cross-field rule sits on the field that shows the error.
  - Evidence: repos/effect/packages/effect/src/ui/Validation.ts:458-478,830-887; repos/effect/ai-docs/src/90_ui/06_forms/10_validation.ts:28-33,59-72
  - React: `formState.errors` is stored state in RHF, and a dependent field needs `trigger`/`deps`. Here a dependent error recomputes by itself.
- **state-21** [confirmed] Schema enters forms in two places: a field's `value` Schema types what the control holds (default `Schema.String`), and `Rule.fromSchema(schema, message)` makes decodability a rule. `validate` returns values as the controls hold them, not parsed ones, so the app decodes at submit with that same Schema.
  - Evidence: repos/effect/packages/effect/src/ui/Validation.ts:134-135,222-228,281-289,732-733
  - React: zodResolver validates the whole object and hands the submit handler parsed output. Here rules are per field and the output is not parsed.
- **state-22** [confirmed] An async check is a debounced query whose result is passed to `validate(form, { field: AsyncResult })`. The query's `args` returns `undefined` until `passes(form, name)` holds. While it is initial or waiting, the field is `Validating` and `value` is `None`, so a submit is held back. A refusal at save time goes through `reject`, which shows at once and blocks `value` until that field changes.
  - Evidence: repos/effect/ai-docs/src/90_ui/06_forms/20_async-check.ts:21-32,57-99; repos/effect/packages/effect/src/ui/Validation.ts:852-871,898-936. Experiment: after `reject` on field a, changing b left a `Invalid` and `value` `None`; changing a cleared it
  - React: RHF's async `validate`, and `setError` for server errors. Debounce, caching and stale-answer handling come from the query, not from hand-written effects.
- **state-23** [confirmed] Secrets are `Schema.Redacted(Schema.String)` in the Model, in messages and in Command args, so the message log shows a placeholder. A Redacted anywhere in an instance's state keeps that whole state out of `history.state` and out of the server's page state, so nothing in it restores or hydrates. The guide says to keep a secret form a leaf component.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:4195-4203; repos/effect/ai-docs/src/90_ui/06_forms/30_secret-fields.ts:11-18,41-48,98-112; repos/effect/packages/effect/src/ui/internal/stateCodec.ts:70-90
  - React: No counterpart. In React, local state is not serialised by default, so the question does not arise.
- **state-24** [confirmed] A `File` never goes in the Model. A message carries it, typed `Schema.instanceOf(File)`, to a Command that reads it with `HtmlFiles.readAsText`, `readAsBytes` or `readAsDataUrl`; interrupting the Command cancels the read. `HtmlFiles.pick` opens a picker from a shortcut or menu item. `HtmlFiles.download` is called at the end of a Command and never tells the app whether the file was saved.
  - Evidence: repos/effect/ai-docs/src/90_ui/06_forms/40_choosing-files.ts:13-46,54-75; repos/effect/ai-docs/src/90_ui/06_forms/50_downloading-files.ts:14-26; repos/effect/packages/effect/src/ui/html/HtmlFiles.ts:85-128,291-314,341
  - React: In React a File in useState is normal. Here the Model must be encodable, so it holds only facts about the file, such as its name and status.
- **state-25** [confirmed] The project's own `apps/web` uses none of this area yet: its one feature has an empty Model and one query, and its only match is `Component.provide` with a Layer. The learner has no in-repo example of shared state, atoms or forms outside the vendored sources.
  - Evidence: apps/web/features/health/health-panel.ts:33-68; `git grep -nE "UiAtom|AtomRegistry|Component\.provide|shares|reads:|Validation|restore|onPropsChange|HtmlFiles|sharedKey|collects|receives" -- apps/web` returned only health-panel.ts:64

## Building blocks

| Name | Where | Role | Signature |
|---|---|---|---|
| `Html.component / Component.define` | `repos/effect/packages/effect/src/ui/html/Html.ts:2215; repos/effect/packages/effect/src/ui/Component.ts:4358` | Declares name, props, model, message, events, reads, shares and restore; `.make` adds init, update, view and onPropsChange. | `define({ name, props?, model, message, events?, reads?, shares?, restore? }).make({ init, update, view, onPropsChange? })` |
| `Step ($)` | `repos/effect/packages/effect/src/ui/Component.ts:845` | What `update` returns: the next Model plus Commands, events and sends. | `$.set(model) \| $.evolve(fields) \| $.run(...commands) \| $.emit(...events) \| $.send(Provider, message)` |
| `shares` | `repos/effect/packages/effect/src/ui/Component.ts:3843` | Turns a headless component into a provider. | `shares: fn \| { value, schema?, receives?, key?, collects? }` |
| `reads` | `repos/effect/packages/effect/src/ui/Component.ts:3805` | Lists the providers or shared atoms a component reads. | `reads: { local: Provider \| { provider, optional?, report?, onChange?, select? } }` |
| `Component.Shared` | `repos/effect/packages/effect/src/ui/Component.ts:353` | The type-level requirement for a provider above. | `interface Shared<Name extends string>` |
| `Component.sharedKey` | `repos/effect/packages/effect/src/ui/Component.ts:595` | A provider's identity that readers can use without importing, and so bundling, the provider. | `sharedKey({ name, schema, message?, receives?, reports? })` |
| `Component.provide` | `repos/effect/packages/effect/src/ui/Component.ts:5508` | Hosts app-wide providers and supplies Layers to a component and everything below it. | `provide(component, [Provider, { provider, props }, layer])` |
| `restore` | `repos/effect/packages/effect/src/ui/Component.ts:3899` | What Back, forward and reload may bring back of an instance. | `restore?: false \| ((model, props) => Model)` |
| `onPropsChange` | `repos/effect/packages/effect/src/ui/Component.ts:2846` | Turns a props change into a message before the next render. | `(props, previous) => Message \| undefined` |
| `Command.skipOnRestore` | `repos/effect/packages/effect/src/ui/Command.ts:1943` | Keeps an `init` Command from running again on restore. | `<C>(self: C) => C` |
| `UiAtom.share` | `repos/effect/packages/effect/src/ui/UiAtom.ts:130` | Makes one Atom readable through `reads` and writable through Commands. | `share(atom, { name, schema? }): Writable<Name, R, W> \| Shared<Name, A>` |
| `UiAtom.family` | `repos/effect/packages/effect/src/ui/UiAtom.ts:266` | The same for an `Atom.family`; each reader selects its member. | `family(fn, { name, schema? }): WritableFamily \| Family` |
| `AtomRegistry` | `repos/effect/packages/effect/src/reactivity/AtomRegistry.ts:174` | The store that holds atom values; `make` at line 147 and `layer` at line 214 build one. | `Context.Service<AtomRegistry>` |
| `UiStruct.evolve` | `repos/effect/packages/effect/src/ui/UiStruct.ts:149` | Immutable update of a nested plain struct with the same rules as `$.evolve`. | `evolve(self, fields) \| evolve(fields)(self)` |
| `UiSchema.TaggedEnum` | `repos/effect/packages/effect/src/ui/UiSchema.ts:185` | Unions for messages, events and union Models, with unchecked constructors, `is` and `match`. | `TaggedEnum({ Case: { field: Schema } })` |
| `Validation.make` | `repos/effect/packages/effect/src/ui/Validation.ts:773` | Builds a form's State Schema and its pure functions. | `make(fields, { mode?: "onChange" \| "onBlur" \| "onSubmit", errors?: "first" \| "all" })` |
| `Validation.Rule` | `repos/effect/packages/effect/src/ui/Validation.ts:159` | Ready rules: minLength, maxLength, pattern, email, url, startsWith, endsWith, includes, equals, oneOf, minItems, maxItems, fromSchema. | `readonly [predicate: (value, values) => boolean, message]` |
| `HtmlFiles` | `repos/effect/packages/effect/src/ui/html/HtmlFiles.ts:85 (readAsBytes), 103 (readAsText), 122 (readAsDataUrl), 291 (pick), 341 (download)` | Reads, picks and downloads files from Commands. | `pick(({ opened, files }) => Msg, { accept?, multiple?, capture? })` |
| `kit Form, Field, Input, FormFocusInvalid, fieldValidationProps` | `repos/effect/packages/effect/src/ui/kit/Form.ts:229; kit/Field.ts:271,372; kit/Input.ts:144` | Headless form parts: ids and ARIA wiring, focus on the first invalid control, and the mapping from a `Validation.Field` to Field props. | `fieldValidationProps(field) => { invalid, filled }` |

## Patterns

### Controlled toggle that emits a request

When: The parent stores the value or may refuse the change.

Source: `repos/effect/ai-docs/src/90_ui/05_state/10_who-owns-the-state.ts:50-57`

```ts
  update: ($) =>
    // A disabled control ignores interaction: guard `update`, or leave the
    // handler out of the view. `aria-disabled` keeps the button focusable, so
    // the click still arrives. A read-only control would allow focus and
    // browsing, and refuse only requests that change the value.
    $.props.disabled
      ? $.model
      : $.emit(PinToggleEvents.RequestedPin({ pinned: !$.props.pinned })),
```

### Reset a draft from a prop

When: A child edits a draft of a value the parent owns, and the input must keep its node and focus.

Source: `repos/effect/ai-docs/src/90_ui/05_state/20_resetting-a-draft.ts:46-58`

```ts
  init: ($) => ({ draft: $.props.filter }),
  // Compare only the prop the draft follows: a new match count keeps what
  // the user is typing.
  onPropsChange: (props, previous) =>
    props.filter === previous.filter
      ? undefined
      : NoteFilterMessage.ChangedFilter({ filter: props.filter }),
  update: ($, message) =>
    NoteFilterMessage.match(message, {
      UpdatedDraft: ({ text }) => ({ draft: text }),
      SubmittedDraft: () => $.emit(NoteFilterEvents.Applied({ filter: $.model.draft })),
      ChangedFilter: ({ filter }) => ({ draft: filter })
    }),
```

### Provider

When: State is shared by one subtree or, once hosted, by the whole app.

Source: `repos/effect/examples/ui/launch/src/shop/CartProvider.ts:9-24`

```ts
export const CartProvider = Html.component({
  name: "CartProvider",
  model: Schema.Struct({ count: Schema.Number }),
  message: CartMessage,
  // value is what the Components inside the Provider read. receives
  // lists the Messages they may send it with $.send.
  shares: {
    value: ({ model }) => ({ count: model.count }),
    receives: ["RequestedAddItem"]
  }
}).make({
  init: () => ({ count: 0 }),
  update: {
    RequestedAddItem: ($) => $.evolve({ count: $.model.count + 1 })
  }
```

### App-wide providers on the root

When: Theme, session or a collapsed sidebar: state read at any depth.

Source: `repos/effect/ai-docs/src/90_ui/05_state/45_app-wide-providers.ts:127-130`

```ts
export const SignedInApp = Component.provide(SignedInShell, [
  Sidebar,
  { provider: Session, props: (props) => ({ user: props.user }) }
])
```

### One atom per item

When: Code outside the tree also reads or writes per-item state.

Source: `repos/effect/ai-docs/src/90_ui/05_state/60_sharing-atoms.ts:43-53`

```ts
  reads: {
    // When `noteId` changes, the reader moves to the new member before it
    // renders. It keeps its Model and gets no `onChange`.
    starred: { provider: Starred, select: (_model, props) => props.noteId },
    theme: Theme
  }
}).make({
  init: () => null,
  // `set` and `refresh` are silent Commands that write the Atom in this
  // component's registry, and the log shows them as `Starred.set`.
  update: ($) => $.run(Starred.set($.props.noteId, !$.reads.starred)),
```

### Gate a submit with validate

When: Any form: `update` gates and `view` draws from the same pure function.

Source: `repos/effect/ai-docs/src/90_ui/06_forms/10_validation.ts:64-71`

```ts
    SubmittedForm: ($) => {
      const form = PublishValidation.submit($.model.form)
      return Option.match(PublishValidation.validate(form).value, {
        onNone: () => ({ form }),
        onSome: ({ publishOn, slug, title }) =>
          $.set({ form }).emit(PublishFormEvents.Published({ title, slug, publishOn }))
      })
    }
```

### Debounced server check

When: A field needs an answer from the server while the user types.

Source: `repos/effect/ai-docs/src/90_ui/06_forms/20_async-check.ts:72-81`

```ts
  queries: {
    taken: {
      query: IsHandleTaken,
      debounce: "300 millis",
      // Ask only about a handle that passes its own rules: "ab" never
      // reaches the server.
      args: ({ model }) =>
        HandleValidation.passes(model.form, "handle") ? { handle: model.form.values.handle } : undefined
    }
  }
```

### Keep secrets and in-flight state out of history

When: A plain-string secret or a `sending` flag sits in a Model the Router would save.

Source: `repos/effect/ai-docs/src/90_ui/05_state/70_history-restore.ts:64`

```ts
  restore: (model) => UiStruct.evolve(model, { password: "", sending: false })
```

## Traps for a React developer

- Copying a prop into the Model compiles and then drifts: later prop changes never arrive. Keep the prop as the one source, name a true seed `initial*`, or follow it with `onPropsChange` (repos/effect/ai-docs/src/90_ui/05_state/10_who-owns-the-state.ts:41-44,72-75).
- A counter prop meaning 'do it again' replays when the child remounts. Lift the state, or let the child's own controls trigger the work (repos/effect/ai-docs/src/90_ui/05_state/10_who-owns-the-state.ts:95-100).
- `$.set` replaces the whole Model and does not merge; use `$.evolve` for some fields (repos/effect/packages/effect/src/ui/Component.ts:836). `evolve` takes whole field values: a nested partial needs `UiStruct.evolve` (repos/effect/packages/effect/src/ui/UiStruct.ts:88-92).
- `$.evolve` on a union or nullable Model is a compile error: match the union first (repos/effect/packages/effect/src/ui/UiStruct.ts:39-54).
- After `$.send`, `$.reads` still holds the old value in that same `update`, because the send applies after it returns (repos/effect/packages/effect/src/ui/Component.ts:1007-1013).
- A provider's closure is not React's `children`: it re-runs on every provider update. Put normal components in it, not large markup or headless children (repos/effect/packages/effect/src/ui/Component.ts:1695-1699,3831-3835).
- Readers and providers that answer each other in a loop fail after 100 rounds in one flush (repos/effect/packages/effect/src/ui/internal/sharedRun.ts:33,341-348,431-444).
- Two providers with the same name share one type-level key, so types can pass while the runtime lookup fails (repos/effect/packages/effect/src/ui/Component.ts:345-347; internal/sharedRun.ts:146-152).
- An Atom without `Atom.keepAlive` or an idle TTL loses its value when its last reader unmounts (repos/effect/packages/effect/src/ui/UiAtom.ts:119-122).
- `Atom.family` holds members by WeakRef where the platform supports it, so members are not permanent by themselves; the guide pipes each one through `keepAlive` (repos/effect/packages/effect/src/reactivity/Atom.ts:1439-1476; repos/effect/ai-docs/src/90_ui/05_state/60_sharing-atoms.ts:21).
- A component may list a `UiAtom.family` only once in `reads`; to read two members, share the family again under another name (repos/effect/packages/effect/src/ui/UiAtom.ts:228-230,316-320).
- State restores on Back by default: a saved `sending: true` would wait for a request that is no longer running. Clear it in `restore` (repos/effect/ai-docs/src/90_ui/05_state/70_history-restore.ts:54-64).
- `restore` only affects history. The server's page state still carries the whole Model, so a value that must never be serialised needs `Schema.Redacted` (repos/effect/packages/effect/src/ui/Component.ts:3895-3897,4195-4203).
- One `Schema.Redacted` field stops the whole instance from restoring and hydrating, not just that field. Keep the secret form a leaf component (repos/effect/packages/effect/src/ui/Component.ts:4197-4203).
- Validation's default mode is `onSubmit`, so no field error shows while typing until a submit is tried (repos/effect/packages/effect/src/ui/Validation.ts:781,805-808).
- A rule never sees an empty value; without `required`, an empty field is acceptable and stays `NotValidated` (repos/effect/packages/effect/src/ui/Validation.ts:120-123,854-857).
- `validate(...).value` holds what the controls hold, not decoded values (repos/effect/packages/effect/src/ui/Validation.ts:732-733,883).
- A check whose query fails by a defect leaves the field `Validating` for good; map a fetch that can fail to errors first (repos/effect/packages/effect/src/ui/Validation.ts:730-731,865-871).
- Inputs with `.value(...)` are always controlled: the host puts the Model's value back after every event, so a message that `update` ignores rejects the keystroke (repos/effect/packages/effect/src/ui/html/Html.ts:30-37,1229-1245).
- Disabling the submit button does not guard a second submit: Commands run concurrently by default, so check a `saving` flag in `update` (repos/effect/ai-docs/src/90_ui/06_forms/30_secret-fields.ts:84-90).
- `close` on a dialog fires for the caller's own close too; treat it as a dismissal only while `open` is still true (repos/effect/ai-docs/src/90_ui/05_state/30_popups-and-modals.ts:48-52).
- The kit `Form` logs every named control's value on submit. Leave `name` off a password input (repos/effect/packages/effect/src/ui/kit/Form.ts:62-64).
- `Schema.File` would encode the file's bytes wherever a message or args are logged; use `Schema.instanceOf(File)` (repos/effect/ai-docs/src/90_ui/06_forms/40_choosing-files.ts:23-25).
- `UiAtom`, `Validation` and the other `effect/ui` modules read here are marked `@stability experimental`, and the Atom modules `@stability unstable` (repos/effect/packages/effect/src/ui/UiAtom.ts:36; Validation.ts:44; repos/effect/packages/effect/src/reactivity/AtomRegistry.ts:170).

## Options

- Shared state in a subtree provider: scoped lifetime, logged and replayable, checked by types; its closure re-runs on every provider update, so the tree under it needs normal components.
- Shared state in a provider hosted by `Component.provide`: no wrapper in the view and it lives as long as the root; reports from every reader in the app to one `collects` are costly (repos/effect/packages/effect/src/ui/Component.ts:5339-5340).
- Shared state in an Atom through `UiAtom`: readable and writable from outside the tree; it needs an `AtomRegistry`, lifetime is managed by `keepAlive` or a TTL, and there is no `optional` or `report`.
- Server data: the guide sends it to a Query, not to a provider or an Atom (repos/effect/ai-docs/src/90_ui/05_state/45_app-wide-providers.ts:145-148).
- Following a prop: `onPropsChange` keeps the node, focus and the rest of the Model; re-keying the child is simpler but drops all three; a Subscription keyed on the prop restarts work and keeps the Model.
- Form markup by hand (`h.form`, `h.input`) shows every mechanism and suits a first lesson; the kit's `Form`, `Field` and `Input` add ids, ARIA and focus on the first invalid control at the cost of learning parts first.
- Teaching order: Model, then controlled child with events, then provider, then hosted provider, then Atom follows the guide's order. Starting from Atoms would feel familiar to a Jotai user, but it teaches the exception before the default.

## Unverified

- Browser behaviour was not run: popovers, dialogs, the file picker, downloads and real history entries are as the code and guides state them. My two experiments ran in Bun against effect 4.2.1 as apps/web installs it, using HtmlPlay on the test host.
- The React, Zustand, Jotai, Radix, Next.js and react-hook-form sides of the comparisons come from general knowledge, not from sources read here. Only @effect/atom-react was read.
- How fast a large form is when every keystroke runs `update` and the form's `view` was not measured.
- `AtomRegistry.layer` building a fresh registry per mount is the guide's statement; I read the layer's code but did not run two mounts.
- Sharing one Atom definition between a React app and an Effect UI app during a migration is inferred from both using the same modules. No example of it was found, and passing one registry to both was not tried.
- The compile-time refusals (missing provider, required props, a union in `evolve`) are read from the types and docs; I did not run the type checker on a failing case.
- I found no place where the 05_state and 06_forms guides differ from the code I read, but I did not check every sentence of the guides against its implementation.
- Side effect, already undone: a mistyped `ln -s` of mine created an untracked symlink named `effect` at the root of the worktree /Users/v/lab/app-template/.claude/worktrees/effect-ui, which broke the read-only limit. I confirmed it pointed into my own temp directory and removed only that link; `git status --short` was then empty. The temp directory is deleted too.

## Reading order

1. `repos/effect/ai-docs/src/90_ui/05_state/index.md`: The four owners and the two places for a provider, in 14 lines.
2. `repos/effect/ai-docs/src/90_ui/05_state/10_who-owns-the-state.ts`: The ownership rule and the channel table that everything else refers to.
3. `repos/effect/ai-docs/src/90_ui/05_state/20_resetting-a-draft.ts`: The first lifted-state example, and what replaces a syncing useEffect.
4. `repos/effect/examples/ui/launch/src/shop/CartProvider.ts`: The smallest provider; read it with Shop.ts beside it.
5. `repos/effect/ai-docs/src/90_ui/05_state/40_shared-state.ts`: Provider, reader and send in full, with the re-render rule.
6. `repos/effect/ai-docs/src/90_ui/05_state/45_app-wide-providers.ts`: Hosting providers on the root, derived props, and how to test both sides.
7. `repos/effect/ai-docs/src/90_ui/05_state/30_popups-and-modals.ts`: The ownership rule applied to `open`.
8. `repos/effect/ai-docs/src/90_ui/06_forms/10_validation.ts`: The core form loop: State in the Model, derived errors, gated submit.
9. `repos/effect/packages/effect/src/ui/Validation.ts`: The exact order in which a field's state is derived (lines 701-771 and 830-887).
10. `repos/effect/ai-docs/src/90_ui/06_forms/20_async-check.ts`: Joins forms with queries and Commands.
11. `repos/effect/examples/ui/auth/src/pages/login/LoginPage.ts`: A complete login form with the kit, Redacted, `restore: false` and `reject`.
12. `repos/effect/ai-docs/src/90_ui/05_state/70_history-restore.ts`: What Back brings back; read it before writing a real page.
13. `repos/effect/ai-docs/src/90_ui/06_forms/30_secret-fields.ts`: Redacted end to end, and its cost for hydration.
14. `repos/effect/ai-docs/src/90_ui/06_forms/40_choosing-files.ts`: Non-serialisable values, a union Model and a cancellable Command; then 50_downloading-files.ts.
15. `repos/effect/ai-docs/src/90_ui/05_state/60_sharing-atoms.ts`: Atoms last, as the bridge to code outside the tree.
16. `repos/effect/packages/effect/src/ui/UiAtom.ts`: The whole API is two functions; the header and the `share` and `family` docs are enough.
17. `repos/effect/ai-docs/src/90_ui/05_state/50_nested-providers-and-reports.ts`: Advanced: compound components with nested providers and `collects`.
