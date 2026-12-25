# Composition, headless components and the kit: effect-ui, stage 1 research

Tree: `/Users/v/lab/app-template/.claude/worktrees/effect-ui` at `49d79405da`, `effect` 4.2.1; paths are relative to it.
Method: one `researcher` (`opus high`) read the area; a second (`opus medium`) tried to refute each claim, and its verdict stands in brackets. A corrected claim reads as its correction, with the first wording under it. Workflow run `wf_aa7a2e89-23d`, 2026-12-25.

## Summary

An Effect UI parent calls a child in its view, `Child(h, { key, props, onEmit })`. The runtime keeps the child's Model at a path made of name and key. Props go down, Schema-typed events come up, and a parent can neither send a child a message nor pass it a callback. Composition has five forms: plain view functions, slots (the child owns the frame), headless components (`parts` instead of `view`, drawn by the consumer's closure), bound children (state outlives the view) and `Feature.Service` (an implementation picked by a Layer).

React context splits in two. Services come from `Component.provide(layer)`. Shared UI state comes from a headless provider with `shares`, read through `reads` and changed through `$.send`. A missing one of either is a type error.

`effect/ui/kit` ships unstyled, controlled, accessible components, styled by class and data attribute. There is no custom hook: logic is reused by what it does, as a Command, Query, Subscription, update function, headless component or provider.

## Claims

- **composition-1** [corrected] The path is Name[key] under the parent component, but the instance is also tied to its place among host elements. Moving it under another element, wrapping it, or changing a wrapper's tag remounts it with a fresh Model. Identity is name plus key and an unchanged element chain, unless the child is bound with Component.child.
  - Checked by: internal/child.ts:44-70 for the record; experiment on TestHost: wrapping the child in section reset n1 to n0 with a second `init C`; internal/devOn.ts:213-260; ai-docs/src/90_ui/01_basics/40_command-results.ts:64-71
  - As first reported: A child is declared by calling the component with the parent's `h`: `Child(h, { key, props, onEmit, onFailure, fallback, slots })`. The call only builds a record `{ _tag: "Child", component, key, props, onEmit, ... }`; the runtime owns the instance, with its own Model and Scope at the path `Name[key]` under its parent. The parent's Model never holds the child's model.
  - Its evidence: repos/effect/ai-docs/src/90_ui/02_composition/10_children.ts:43-49; repos/effect/packages/effect/src/ui/internal/child.ts:44-70
  - React: Close to rendering `<Child key />`: state is local and keyed. Unlike The Elm Architecture, the parent does no model or message wiring. Breaks: identity is component name plus key, not position in the tree.
- **composition-2** [confirmed] The child reports up with `$.emit(event)`, typed by its `events` Schema. The parent's `onEmit` is one function, or a record with one handler per event tag, that returns a parent message, or `undefined` to ignore the event. A record that misses a tag is a compile error, but leaving out `onEmit` altogether compiles and drops every event.
  - Evidence: repos/effect/packages/effect/src/ui/View.ts:386-422; repos/effect/packages/effect/src/ui/internal/child.ts:60-62 (`onEmit ?? ignore`); experiment with tsc on effect 4.2.1: a partial record gives "Property 'B' is missing", a call with no onEmit gives no error
  - React: Callback props (`onSaved`). Breaks: the child never receives a function; it emits data, and the parent maps that data to its own message.
- **composition-3** [confirmed] A parent can't send a child a message. Its options are to pass props, to change the child's key (unmount, then a fresh `init`), or to lift the state. The child's `update` reacts to changed props only through `onPropsChange`, which returns a message; `init` reads the first props only.
  - Evidence: repos/effect/ai-docs/src/90_ui/02_composition/10_children.ts:34-38; repos/effect/ai-docs/src/90_ui/05_state/10_who-owns-the-state.ts:95-100; repos/effect/packages/effect/src/ui/Component.ts:2846-2849
  - React: Props and key reset are the same as in React. There is no `useImperativeHandle` or child ref, and `onPropsChange` stands where an effect with a prop dependency, or setState during render, would.
- **composition-4** [corrected] `cond ? X(h, a) : X(h, b)` at one place keeps the Model. 'Position never identifies a child' is wrong: if a branch puts X under a different or extra element, X remounts and its Model is lost. The duplicate-path error exists only in development builds; in production both unkeyed children mount at one path.
  - Checked by: Experiments: same place -> n1 kept; wrapped or moved -> n0 with a second `init C`; `bun --conditions=production` -> two unkeyed children render. internal/devOff.ts:7; internal/kernel.ts:1072, 1797
  - As first reported: Two children at one path are one instance, even in different branches of a conditional: `cond ? X(h, a) : X(h, b)` keeps the Model. Two unkeyed children of the same component in one view fail the parent at runtime: "/List renders two children at Row[]. A child without a key must be the only Row where it is rendered".
  - Its evidence: repos/effect/packages/effect/src/ui/View.ts:312-323; repos/effect/packages/effect/test/ui/DuplicatePaths.test.ts:551-578; repos/effect/packages/effect/src/ui/internal/paths.ts:114-116
  - React: React keys. Breaks: React tells unkeyed siblings apart by position and only warns in lists. Here position never identifies a child, and the second one is an error.
- **composition-5** [confirmed] A normal child is memoised by default. When the parent re-renders with structurally equal props, the child's view does not run, even when the props are new object or array literals.
  - Evidence: repos/effect/packages/effect/src/ui/internal/equal.ts:15-31; repos/effect/packages/effect/src/ui/internal/kernel.ts:1825-1826; experiment on TestHost: after a parent update the counters were {parent:1, parts:1, closure:1}, with 0 for the normal child given new `{o:{a:1}, l:[1,2]}` literals
  - React: `React.memo` with a deep comparison, always on. No `useMemo` or `useCallback` is needed for props.
- **composition-6** [confirmed] Every child is a failure boundary. A failed child shows its `fallback` (blank without one) until its key changes, the rest of the page keeps working, and `onFailure` also tells the parent.
  - Evidence: repos/effect/ai-docs/src/90_ui/02_composition/10_children.ts:57-61; repos/effect/packages/effect/src/ui/Component.ts:1514-1521
  - React: An `ErrorBoundary` around every component, reset by key. No boundary component has to be written.
- **composition-7** [confirmed] Slots: a component lists `slots: ["summary", "body"]` and places each with `h.slots.<name>`, at most once per render. The parent fills them with content written with its own `h`, so handlers, child events and services belong to the parent. An outlet is opaque: the child can't tell whether it was filled. A slot that isn't placed unmounts its content and loses its state.
  - Evidence: repos/effect/ai-docs/src/90_ui/02_composition/40_slots.ts:36-61; repos/effect/ai-docs/src/90_ui/fixtures/kit/Collapsible.ts:17-39; repos/effect/packages/effect/src/ui/Component.ts:2162-2176
  - React: `children` and named ReactNode props. Breaks: slots are declared names, content can't be inspected or cloned (no `cloneElement` or `Children.map`), and there is no default `children` slot.
- **composition-8** [confirmed] When the parent changes slot content, only the content is patched and the slotted component's own view does not run.
  - Evidence: repos/effect/ai-docs/src/90_ui/02_composition/40_slots.ts:41-42; experiment on TestHost: after a parent update the slot text changed to "slot 1" while the slotted component's view counter stayed at 0
  - React: Like passing JSX as `children`. Breaks: in React new children re-render the wrapper; here they don't.
- **composition-9** [confirmed] Headless component: it finishes with `parts: (p, model) => ({...})` instead of `view`, and the consumer passes `view: (parts) => content`. A part takes the consumer's element builder and returns it with ids, refs, ARIA and handlers added: `listbox.trigger(h.button).children(...)`. `p.part("button", decorate)` accepts only that tag, checked in the types and again when applied.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:1652-1746, 1903-1930; repos/effect/ai-docs/src/90_ui/fixtures/kit/Listbox.ts:167-251; experiment with tsc: `x.btn(h.div)` on a button part gives "Type '\"div\"' is not assignable to type '\"button\"'"
  - React: Render props plus prop getters (`getTriggerProps`) or `asChild`. Breaks: the handlers stay on layers owned by the headless instance, so nothing is spread or merged by hand.
- **composition-10** [confirmed] The headless `view` closure is the consumer's code. Children declared in it report to the consumer, and it runs again on every consumer render, whether or not anything changed. A headless component's own update re-runs only `parts` and the closure, not the consumer's view. When a consumer renders often, the guide says to wrap the headless child in a small normal component.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:1695-1699; repos/effect/ai-docs/src/90_ui/03_headless/10_drawing-a-headless-component.ts:34-38; experiment on TestHost: parent update ran {parts:1, closure:1}; the headless component's own update ran {parts:1, closure:1} with parent 0
  - React: An inline render-prop closure. It is the one place where React's habit of isolating re-renders still applies.
- **composition-11** [confirmed] Slots and headless exclude each other. Slots fit when the child owns the frame and its state (card, collapsible, dialog shell). Headless fits when the consumer draws all the markup and the child brings only behaviour (listbox, menu). A definition with slots can't take `parts`.
  - Evidence: repos/effect/ai-docs/src/90_ui/02_composition/40_slots.ts:16-20; repos/effect/packages/effect/src/ui/Component.ts:3068-3079; experiment with tsc: slots plus parts gives "No overload matches this call"
  - React: Children props against a headless hook or render prop; React lets one component mix them.
- **composition-12** [confirmed] Compound components use a provider and readers. The root is headless with `shares: { value, receives }`; an item lists it in `reads: { accordion: Accordion }` and changes it with `$.send(Accordion, message)`. The kit's `Accordion` and `AccordionItem` are built this way. An item that only mirrors its parent's list can instead be a part that takes an argument, `tabs.tab({ element: h.button, value })`, as in `Tabs` and `Select`.
  - Evidence: repos/effect/packages/effect/src/ui/kit/Accordion.ts:294-335, 448-470; repos/effect/packages/effect/src/ui/kit/Tabs.ts:19-25, 1064-1069
  - React: `<Accordion><Accordion.Item/></Accordion>` over context. Breaks: in the parts form there is one instance and no item components, so lists are data in props.
- **composition-13** [confirmed] Shared state is the counterpart of a context value. A headless component with `shares` gives descendants at any depth a value, read as `h.reads.x` and `$.reads.x`; descendants send it only the message tags listed in `receives`. Only readers re-render when the value changes, compared structurally. A provider with no parts of its own leaves out `parts` and `view`.
  - Evidence: repos/effect/ai-docs/src/90_ui/05_state/40_shared-state.ts:16-82; repos/effect/examples/ui/launch/src/shop/CartProvider.ts:9-24; experiment on TestHost: a provider update ran {provClosure:1, reader:1}, with 0 for a normal sibling in the closure
  - React: `createContext`, `Provider`, `useContext`, with `useReducer` inside. Breaks: consumers send typed messages instead of getting a setter, and there is no default value; a read is required or marked `optional: true`.
- **composition-14** [confirmed] A reader with no provider above it fails to type-check where it is mounted, because the requirement `Component.Shared<"Name">` is left in its `R`. Rendering it inside the provider's closure, or listing the provider in `Component.provide`, removes the requirement; a Layer never does.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:338-352; experiment with tsc: launching the bare reader gives "Type 'Shared<\"Prov\">' is not assignable to type 'never'", and `Component.provide(Reader, [Prov])` compiles
  - React: `useX must be used within XProvider`, moved from a runtime throw to a compile error.
- **composition-15** [confirmed] `Component.provide(component, layer)` supplies services to a component and all its descendants. By default a Layer value is built once per environment and shared by every instance that resolves from it. `{ local: true }`, or a function of props, builds one per instance. `{ key, layer }` rebuilds when the key changes and remounts everything below. A plain props change rebuilds nothing.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:5228-5290, 5629-5648; experiment on TestHost: three rows built the Layer 1 time by default and 3 times with `{ local: true }`
  - React: A context provider for dependency injection. Breaks: the services are used by Commands, Queries and Subscriptions, not read in `view`; values that must re-render the UI go through shared state or a Query.
- **composition-16** [confirmed] The guide's convention is that each component provides its own domain Layers in its own file. The plain name (`NoteEditor`) is the provided component and `NoteEditorNoDeps` is the bare one for tests. A stateful service such as a session is provided by the component that owns its lifetime, usually the root. The entry module provides platform Layers only: Router, HTTP client, logging.
  - Evidence: repos/effect/ai-docs/src/90_ui/02_composition/20_providing-layers.ts:32-76; repos/effect/ai-docs/src/90_ui/02_composition/70_project-structure.ts:97-111; the project follows it in apps/web/features/health/health-panel.ts:33-68
  - React: The opposite of a long provider list in `App.tsx`. The nearest React habit is a container component that wires its own data.
- **composition-17** [confirmed] App-wide providers are hosted without adding a wrapper to the view: `Shell.pipe(Component.provide([Sidebar]))`, or `{ provider: Session, props: (props) => ({...}) }` for derived props. Providers must be given in a list, must have no events, and need unique names. If a hosted provider fails, its host fails.
  - Evidence: repos/effect/ai-docs/src/90_ui/05_state/45_app-wide-providers.ts:81-147; repos/effect/packages/effect/src/ui/Component.ts:5302-5340
  - React: The nested `<ThemeProvider><SessionProvider>` tower, flattened into one array.
- **composition-18** [confirmed] `Component.child` and `Component.childMany`, declared in the definition's `children: ($) => ({...})`, bind children whose state outlives the view: tabs, wizard steps, hidden panels. `h.children.<name>()` only places them. An unplaced child keeps its Model, query results, Subscriptions and running Commands; its view stops, its nodes go, and focus, scroll and uncontrolled input text are lost. A headless component can't be bound.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:6090-6133, 5994-5996; repos/effect/ai-docs/src/90_ui/02_composition/50_bound-children.ts:14-28, 105-121
  - React: The closest is React's `<Activity mode="hidden">`, or lifting state up. Breaks: Activity keeps the DOM and tears down effects, while a bound child drops the DOM and keeps its effects running.
- **composition-19** [confirmed] `Feature.Service` lets a parent render a child by contract (props and events Schemas) while a Layer picks the implementation: `NoteActivity.render(h, { key, props, fallback })`, then `Component.provide(NoteActivity.toLayer(ActivityLog))`. `fallback` is required, no slots are allowed, and the implementation's requirements are closed where its Layer is built, so the parent requires only the feature.
  - Evidence: repos/effect/packages/effect/src/ui/Feature.ts:97-133, 243-257; repos/effect/ai-docs/src/90_ui/02_composition/30_feature-services.ts:17-50; experiment with tsc: a render without fallback gives "Property 'fallback' is missing"
  - React: A component passed through context or a slot registry, or `jest.mock` of a child in tests. React has no typed built-in form of it.
- **composition-20** [confirmed] Composing headless components: `parts` may return `p.child(Listbox, { props, onEmit, parts })`. The inner component's events go to the outer `update`, never to the consumer, and the consumer sees one merged set of parts. `p.part(basePart, decorate)` layers extra attributes, classes or handlers on an existing part.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:1938-2035; repos/effect/ai-docs/src/90_ui/03_headless/20_composing-headless-components.ts:48-79
  - React: A custom hook that calls `useListbox` and returns extended prop getters. The merging of handlers is done by the runtime's layers.
- **composition-21** [corrected] 57 modules and the 7 namespaces are right, but the other 50 are modules, not 50 components: Toaster is a service (with a ToasterRelay component), and the Toast module's component is ToastProvider. The article counts 49 plus 7 primitives, leaving Toaster out.
  - Checked by: kit/index.ts; examples/ui/launch/src/article.md:88-90; `grep -nE '^export const [A-Z]' kit/*.ts`: Toast.ts:957 ToastProvider, Toaster.ts:138 ToasterRelay; Toaster.ts:97
  - As first reported: The kit has 57 modules. The index exports the components by name and 7 primitives as namespaces: Dismissal, ListNavigation, Positioning, Sortable, Swipe, Typeahead, VirtualKeyboard. Components: Accordion, AlertDialog, Autocomplete, Avatar, Button, Calendar, Checkbox, CheckboxGroup, Collapsible, Combobox, ContextMenu, DateField, DatePicker, Dialog, DirectionProvider, Drawer, Field, Fieldset, FileDrop, Form, Input, Menu, Menubar, Meter, NavigationLinks, NavigationMenu, NumberField, OTPField, Popover, PreviewCard, Progress, RadioGroup, RangeCalendar, ScrollArea, Select, Separator, Slider, SortableGroup, SortableList, Switch, Tabs, TimeField, Toast, Toaster, Toggle, ToggleGroup, Toolbar, Tooltip, VirtualGrid, VirtualList.
  - Its evidence: repos/effect/packages/effect/src/ui/kit/index.ts; repos/effect/examples/ui/launch/src/domain/KitModules.ts:1-62 (its comment: every component in Base UI, and a few of the kit's own)
  - React: Base UI, by the example's own comment; also Radix and Headless UI.
- **composition-22** [confirmed] The kit is unstyled and controlled. The consumer writes every element and its classes, and styles state through data attributes (`[data-starting-style]`, `[data-checked]`, `[data-invalid]`) and CSS variables. `open` and `value` live in the consumer's Model; events such as `RequestedClose { reason }` are requests, and nothing changes until the prop does.
  - Evidence: repos/effect/ai-docs/src/90_ui/11_kit/10_dialog-form.ts:30-45, 106-112; repos/effect/packages/effect/src/ui/kit/Dialog.ts:5-10, 52-70
  - React: Radix or Base UI in controlled mode. The components read here (Dialog, Select, Tabs, Accordion, Switch) have no `defaultOpen` or `defaultValue` form.
- **composition-23** [confirmed] An app styles the kit in one of two ways. A view function in `components/` (`TextField(h, { key, label, value, error, onUpdate })`, with `h` typed `Html.H<M>`) hides the kit's shape. A headless wrapper (`AppDialog`, through `p.child(Dialog)` and `p.part(dialog.popup, (b) => b.class("dialog-popup"))`) keeps the kit's call shape, and callers' classes are added to the app's. Stateless kit controls (Button, Input, Separator, Switch, Toggle) are plain functions: no key, and `onPress`, `onToggle` or `onUpdate` instead of `onEmit`.
  - Evidence: repos/effect/ai-docs/src/90_ui/11_kit/20_styled-wrappers.ts:11-88; repos/effect/packages/effect/src/ui/kit/Switch.ts:4-7, 244-255; repos/effect/packages/effect/src/ui/kit/Button.ts:160-168
  - React: The shadcn/ui approach: wrap the primitives once in your own folder.
- **composition-24** [confirmed, inferred] There is no custom hook: `view`, `init` and `update` are pure and nothing is called for its effect during render. Reuse is by kind: view functions of `h`; update functions and slices joined by `$.combine`; `Command.Service`, `Query` and Subscription values shared by several components; headless components for state plus behaviour; providers for shared state; and `Definition.logic(...)` for a whole component's logic drawn by several hosts.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:1077-1104, 2828-2844, 3245-3253; repos/effect/ai-docs/src/90_ui/01_basics/60_view-functions.ts:11-42, 74-77; repos/effect/ai-docs/src/90_ui/12_hosts/10_sharing-logic.ts:43-70
  - React: A custom hook packs state, effect and handlers into one call. Here a stateful piece needs its own Model and messages, so it becomes a headless component, not a function.
- **composition-25** [confirmed] Code splitting is `Component.lazy(name, () => import(...).then((m) => m.Page))`, called like the component, with a `fallback` that gets `Initial` or `Failure`, and `.preload()`. The module loads once per app, a failed load retries on the next mount, and Layers provided inside the module travel in its chunk. It must resolve to a component with a view: a headless component or a view function can't be lazy. The prescribed structure is `App.ts`, `routes.ts`, `domain/`, slices named after their service, `components/`, `kit/`, `pages/` (one file per route) and `server/`, with imports one way: domain, services, queries, components, pages, App.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:5913-5992; repos/effect/ai-docs/src/90_ui/02_composition/60_code-splitting.ts:13-88; repos/effect/ai-docs/src/90_ui/02_composition/70_project-structure.ts:13-103; experiment with tsc: `Component.lazy("H", async () => Tabs)` is rejected
  - React: `React.lazy` plus `Suspense` and an error boundary in one. Breaks: the fallback belongs to each call, not to an ancestor boundary, and no pending state bubbles up. `pages/` mirrors the URL by convention only; it is not Next.js file routing.

## Building blocks

| Name | Where | Role | Signature |
|---|---|---|---|
| `Component call (Mountable.Call)` | `repos/effect/packages/effect/src/ui/Component.ts:1489` | Declares a child in a parent's view | `(h, { key?, props, onEmit?, onFailure?, fallback?, slots? }) => View.Child<Msg, R>` |
| `View.Child.Options` | `repos/effect/packages/effect/src/ui/View.ts:386` | The options every child takes: key, props, onEmit, onFailure | `Options<Props, Events, Msg>` |
| `Html.component` | `repos/effect/packages/effect/src/ui/html/Html.ts:2215` | Defines a component with the HTML vocabulary; `.make` finishes it with `view` (normal) or `parts` (headless) | `component({ name, props, model, message, events, slots, reads, shares, children, ... }).make({...})` |
| `Component.Headless` | `repos/effect/packages/effect/src/ui/Component.ts:1705` | A component with `parts` and no `view`; the consumer passes the view closure | `(h, { key?, props, onEmit?, view: (parts) => Content }) => View.Child` |
| `PartsHelper (p)` | `repos/effect/packages/effect/src/ui/Component.ts:1895` | What `parts` gets: `p.part`, `p.child`, `p.id`, `p.props`, `p.isRunning` | `part(tag \| tags \| basePart, decorate); child(Headless, { props, onEmit, parts })` |
| `slots and h.slots` | `repos/effect/packages/effect/src/ui/Component.ts:2175` | Named holes a parent fills; an outlet places one | `slots: ["title", "body"]; h.slots.title: View.Outlet` |
| `Component.child` | `repos/effect/packages/effect/src/ui/Component.ts:6175` | Binds one child to the component, so its state outlives the view | `child(component, { key?, props, onEmit?, onFailure? }) => Bound` |
| `Component.childMany` | `repos/effect/packages/effect/src/ui/Component.ts:6219` | Binds one child per key, such as editor tabs | `childMany(component, { keys, props: (key) => Props, onEmit?: (event, key) => Msg })` |
| `Component.provide` | `repos/effect/packages/effect/src/ui/Component.ts:5508` | Gives a component and its descendants Layers and hosted providers | `provide(component, layer \| list \| (props) => layer \| { key, layer }, { onFailure?, local?, server? }); also curried for pipe` |
| `shares / reads (DefineOptions)` | `repos/effect/packages/effect/src/ui/Component.ts:3805` | Provider and reader of shared state: `reads` at 3805, `shares` at 3843 | `shares: { value, schema?, receives?, key?, collects? }; reads: { name: Provider \| { provider, optional?, report?, onChange? } }` |
| `$.send` | `repos/effect/packages/effect/src/ui/Component.ts:918` | Sends a message from a descendant to the nearest provider above | `send(provider, message): Step` |
| `$.emit` | `repos/effect/packages/effect/src/ui/Component.ts:890` | Reports an event to the parent | `emit(...events): Step` |
| `$.combine` | `repos/effect/packages/effect/src/ui/Component.ts:1095` | Runs update functions in order, keeping their Commands and events; the unit of update reuse | `combine(...updates): Step` |
| `Component.sharedKey` | `repos/effect/packages/effect/src/ui/Component.ts:595` | A provider identity readers import without bundling the provider | `sharedKey({ name, schema, message?, receives?, reports? })` |
| `Feature.Service` | `repos/effect/packages/effect/src/ui/Feature.ts:197` | A child referred to by contract and implemented by a Layer | `class X extends Feature.Service<X>()("X", { props, events? }) {}; X.render(h, options); X.toLayer(component)` |
| `Component.lazy` | `repos/effect/packages/effect/src/ui/Component.ts:5986` | A component loaded from its own chunk | `lazy(name, () => Promise<Component>) => Lazy (callable, with preload())` |
| `Definition (fragment, update, view, logic)` | `repos/effect/packages/effect/src/ui/Component.ts:2855` | Splits a large component into typed pieces; `logic` (line 2987) is a component without a host view | `Def.fragment((h, ...args) => content); Def.update(tag?, fn); Def.logic({ init, update })` |
| `Component.Helper` | `repos/effect/packages/effect/src/ui/Component.ts:3497` | The type of a definition's `h`, for pieces written apart | `Component.Helper<typeof Def>` |
| `h.lazy` | `repos/effect/packages/effect/src/ui/View.ts:2170` | Memoises a view function's node by its arguments (`===`) | `lazy(fn, ...args): Node` |
| `Dialog` | `repos/effect/packages/effect/src/ui/kit/Dialog.ts:1367` | Kit headless dialog; reads its own kind (`provider: "self"`) for nesting | `Dialog(h, { props: { open, modal?, ... }, onEmit: { RequestedOpen, RequestedClose, Settled }, view })` |
| `Tabs / makeTabs` | `repos/effect/packages/effect/src/ui/kit/Tabs.ts:1148` | Kit headless tabs; `makeTabs({ value: Schema })` (line 849) types the values | `Tabs(h, { props: { value, tabs, ... }, onEmit: { Selected }, view })` |
| `Select / makeSelect` | `repos/effect/packages/effect/src/ui/kit/Select.ts:2081` | Kit headless select; items are data in props; `makeSelect` is at line 1391 | `Select(h, { props: { open, value, items, ... }, onEmit: { RequestedOpen, RequestedClose, Picked, Settled }, view })` |
| `Accordion and AccordionItem` | `repos/effect/packages/effect/src/ui/kit/Accordion.ts:294` | The kit's compound pair: a provider and its reader (item at line 448) | `Accordion(h, { props: { value }, onEmit, view }) around AccordionItem(h, { key, props: { value }, view })` |
| `ToastProvider` | `repos/effect/packages/effect/src/ui/kit/Toast.ts:957` | Kit provider that owns the toast list; posted to with `$.send` | `receives RequestedAdd, RequestedUpdate, RequestedClose` |
| `Toaster and ToasterRelay` | `repos/effect/packages/effect/src/ui/kit/Toaster.ts:97` | Service that lets code outside the component tree post toasts; the relay (line 138) passes them to the provider | `Toaster.layer; toaster.add, update, close` |
| `Switch` | `repos/effect/packages/effect/src/ui/kit/Switch.ts:244` | Example of a stateless kit control: a plain view function, no key | `Switch(h, { props: { checked }, onToggle, view })` |

## Patterns

### Keyed child with mapped events

When: The default way to embed a child; put anything that must reset it into the key

Source: `repos/effect/ai-docs/src/90_ui/02_composition/10_children.ts:50-63`

```ts
h.props.notes.map((note) =>
  NoteEditor(h, {
    key: `${note.id}:${model.generation}`,
    props: { note },
    onEmit: { Saved: (event) => OpenNotesMessage.SavedNote({ id: event.note.id }) },
    onFailure: () => OpenNotesMessage.FailedEditor({ id: note.id }),
    fallback: () => h.p(`"${note.title}" couldn't be opened.`)
  })
),
```

### Filling slots

When: The child owns the frame and its state, the parent owns the content (comments removed from the copy)

Source: `repos/effect/ai-docs/src/90_ui/02_composition/40_slots.ts:43-62`

```ts
Collapsible(h, {
  key: "links",
  slots: {
    summary: h.h3(`Links (${model.links.length})`),
    body: [
      h.ul(model.links.map((id) => h.li.key(id).children(id))),
      NoteLinkPicker(h, {
        props: { noteId: h.props.note.id },
        onEmit: { Linked: ({ id }) => NoteDetailsMessage.LinkedNote({ id }) }
      })
    ]
  }
})
```

### Provider and reader

When: Several components of a subtree share UI state (the context pattern)

Source: `repos/effect/examples/ui/launch/src/shop/CartProvider.ts:9-24`

```ts
export const CartProvider = Html.component({
  name: "CartProvider",
  model: Schema.Struct({ count: Schema.Number }),
  message: CartMessage,
  shares: {
    value: ({ model }) => ({ count: model.count }),
    receives: ["RequestedAddItem"]
  }
}).make({
  init: () => ({ count: 0 }),
  update: {
    RequestedAddItem: ($) => $.evolve({ count: $.model.count + 1 })
  }
})
```

### A component provides its own Layers

When: A component runs Commands or Queries; export the bare one as NoDeps for tests

Source: `repos/effect/ai-docs/src/90_ui/02_composition/20_providing-layers.ts:50-52`

```ts
export const AccountMenu = AccountMenuNoDeps.pipe(
  Component.provide(SignOut.layer.pipe(Layer.provide(Session.layer)))
)
```

### Bound children for tabs

When: State, drafts or running work must survive while the child is not shown

Source: `repos/effect/ai-docs/src/90_ui/02_composition/50_bound-children.ts:61-65`

```ts
editors: Component.childMany(NoteEditor, {
  keys: Object.keys($.model.open),
  props: (id) => ({ note: $.model.open[id]! }),
  onEmit: { Saved: (_event, id) => NoteTabsMessage.SavedNote({ id }) }
}),
```

### View-function wrapper around kit parts

When: The app wants one styled field with a small API of its own

Source: `repos/effect/ai-docs/src/90_ui/11_kit/20_styled-wrappers.ts:45-58`

```ts
Field(h, {
  key: options.key,
  props: { invalid: options.error !== null },
  view: (field) =>
    field.root(h.div.class("text-field")).children(
      field.label(h.label.class("text-field-label")).children(options.label),
      Input(h, {
        element: field.control(h.input.class("text-field-input")),
        props: { value: options.value },
        onUpdate: ({ value }) => options.onUpdate(value)
      }),
      field.error(h.p.class("text-field-error"))?.children(options.error)
    )
})
```

### Styled headless wrapper that keeps the kit's shape

When: A design system's Dialog must be called exactly like the kit's (last parts left out of the copy)

Source: `repos/effect/ai-docs/src/90_ui/11_kit/20_styled-wrappers.ts:71-88`

```ts
init: () => null,
update: ($, event) => $.emit(event),
parts: (p) =>
  p.child(Dialog, {
    props: p.props,
    onEmit: (event) => event,
    parts: (dialog) => ({
      ...dialog,
      trigger: p.part(dialog.trigger, (b) => b.class("button")),
      popup: p.part(dialog.popup, (b) => b.class("dialog-popup")),
    })
  })
```

### Swappable child as a feature

When: The parent must not choose the implementation: live in the app, a stand-in in a story or a test

Source: `repos/effect/ai-docs/src/90_ui/02_composition/30_feature-services.ts:37-50`

```ts
NoteActivity.render(h, {
  key: "activity",
  props: { noteId: h.props.noteId },
  fallback: (result) => h.p(AsyncResult.isInitial(result) ? "Loading activity…" : "Activity is unavailable.")
})

export const NoteSidebar = NoteSidebarNoDeps.pipe(
  Component.provide(NoteActivity.toLayer(ActivityLog))
)
```

## Traps for a React developer

- Two unkeyed children of one component in the same view crash the parent, not only in lists. React tells them apart by position. repos/effect/packages/effect/src/ui/View.ts:314-318; repos/effect/packages/effect/test/ui/DuplicatePaths.test.ts:551
- A conditional that renders the same component in both branches keeps its Model wherever the branches sit in the markup; key the branches apart. repos/effect/packages/effect/src/ui/View.ts:320-323
- Forgetting `onEmit` compiles and drops every event of the child without a warning. repos/effect/packages/effect/src/ui/internal/child.ts:62
- A prop copied into the Model in `init` never follows later changes. Name such a prop `initial*`, or react through `onPropsChange`. repos/effect/ai-docs/src/90_ui/05_state/10_who-owns-the-state.ts:72-75
- A counter prop meaning "do it again" is a trap: it replays when the child remounts. repos/effect/ai-docs/src/90_ui/05_state/10_who-owns-the-state.ts:95-100
- A headless child placed in a component that renders on every keystroke redraws its whole closure each time; put a small normal component around it. repos/effect/packages/effect/src/ui/Component.ts:1695-1698
- Every update of a provider re-runs its `view` closure, so put normal components directly under it and keep the shared value small. repos/effect/packages/effect/src/ui/Component.ts:3831-3835
- `Component.provide` is not for reactive values. A Layer is not rebuilt when props change, and a service is not read in `view`; use shared state or a Query for what the UI shows. repos/effect/packages/effect/src/ui/Component.ts:5253-5254
- A Layer passed as a value is shared between instances, so per-instance state needs `{ local: true }`. repos/effect/packages/effect/src/ui/Component.ts:5241-5243
- Layers in one `provide` list can't use each other's services, unlike nested providers in React. repos/effect/packages/effect/src/ui/Component.ts:5253
- Slot content that isn't placed is unmounted and loses its state: closing the Collapsible discards the picker inside. repos/effect/ai-docs/src/90_ui/02_composition/40_slots.ts:47-50
- Slot content and bound children resolve services and shared reads from the parent that wrote them, not from where they are placed. repos/effect/ai-docs/src/90_ui/02_composition/40_slots.ts:37-40; repos/effect/ai-docs/src/90_ui/02_composition/50_bound-children.ts:147-148
- Kit popups never open or close by themselves: if `update` ignores `RequestedClose`, the dialog stays open. repos/effect/packages/effect/src/ui/kit/Dialog.ts:7-10
- Kit parts such as `dialog.portal`, `tabs.panel` and `field.error` return `undefined` while hidden, so chain them with `?.children(...)`. repos/effect/packages/effect/src/ui/kit/Dialog.ts:27-34; repos/effect/packages/effect/src/ui/kit/Tabs.ts:19-25
- With `onPress` or `onToggle` set, the stateless kit controls throw at render when the element also has its own click handler. repos/effect/packages/effect/src/ui/kit/Button.ts:181-188; repos/effect/packages/effect/src/ui/kit/Switch.ts:270-274
- An event does not bubble through your handlers: only the innermost element with a handler for it gets it. repos/effect/packages/effect/src/ui/html/Html.ts:22-24
- `Component.lazy` is defeated by one static import of the module anywhere, and by bundling `effect` as a single vendor chunk. repos/effect/ai-docs/src/90_ui/02_composition/60_code-splitting.ts:13-16, 81-84
- `Router.prefetch` never looks into headless `view` closures, so the queries of children placed there are not prefetched. repos/effect/packages/effect/src/ui/Component.ts:1698-1699
- Bound children all run whether shown or not; don't bind the rows of a long list to save a render. repos/effect/ai-docs/src/90_ui/02_composition/50_bound-children.ts:27-28
- Guide and code differ. The NoteActivity fixture says a feature lets the app "load it lazily", but `toLayer(Component.lazy(...))` does not compile at 4.2.1 (tsc: `Lazy` lacks the `Mountable` members). repos/effect/ai-docs/src/90_ui/fixtures/components/NoteActivity.ts:4-6; repos/effect/packages/effect/src/ui/Feature.ts:130-132
- Example and code differ. The launch article counts 49 kit headless components, but Button, Input, Separator, Switch and Toggle are plain view functions, and AlertDialog and ContextMenu are functions. repos/effect/examples/ui/launch/src/article.md; repos/effect/packages/effect/src/ui/kit/Switch.ts:4
- The project does not use the guide's folders: apps/web has `app/`, `features/`, `shared/` and `server/` with the `#web/*` import, where the guide prescribes slices, `pages/`, `components/`, `kit/`, no `shared/`, and `#*`. apps/web/package.json:5-8; repos/effect/ai-docs/src/90_ui/02_composition/70_project-structure.ts:30-32, 81-83
- The guides require `strict` and `exactOptionalPropertyTypes`; without the second, some components fail to type-check when mounted. repos/effect/ai-docs/src/90_ui/01_basics/LLMS.md

## Options

- Reusing stateful behaviour (the custom-hook need). Headless component: own Model and Scope, any markup, but its closure redraws with the consumer. Normal component with events: memoised, but owns its markup. Provider with `shares`: state for a subtree, but every reader re-renders on change.
- Styling the kit. View-function wrapper: shortest call sites and an API of the app's own, but it hides parts. Headless wrapper through `p.child`: keeps the kit's full shape and all parts, at the price of a component per wrapped control and markup at each call site.
- Keeping hidden UI alive. Ordinary child left out of the view: simplest, state lost. Bound child: Model and work kept, DOM lost, runs all the time. Child kept placed inside a `hidden` element: DOM and uncontrolled text kept, still renders when updated.
- Compound widgets. Parts that take a row argument (Tabs, Select): one instance, items as data in props, cheap. Separate item components that read a provider (Accordion): each item has its own state and key, but needs an instance per item.
- Choosing an implementation. `Feature.Service`: swappable by Layer, needs a contract, a fallback and no slots. `Component.lazy`: own chunk, fixed implementation. At 4.2.1 a lazy component can't be given to `Feature.toLayer` directly.
- Folder structure for the owner's own work. The guide's slices, `pages/` and `kit/` against the project's present `app/`, `features/`, `shared/`: following the guide matches the examples, keeping the project's matches its rules and `#web/*` import. The evidence settles neither.

## Unverified

- Render counts, Layer build counts and compile errors marked as experiments were seen on the in-memory TestHost with Bun and with tsc 7.0.2 on the installed effect 4.2.1, in a temporary directory since removed; nothing was run in a real browser.
- That experiment's tsconfig had `strict` but not `exactOptionalPropertyTypes`, which the guides ask for.
- The kit's focus, keyboard, dismissal and transition behaviour is taken from each module's own documentation and code, not from a run.
- Read whole or nearly so: Tabs, Switch, Toaster, DirectionProvider. Read in part: Dialog, Select, Accordion, Toast, Button, AlertDialog. The other kit modules were only listed, so 'no uncontrolled form' is confirmed only for the ones named in composition-22.
- The kit covering every Base UI component is the example's own statement; it was not compared with Base UI.
- React statements (Activity, Suspense, memo, position keys) come from general knowledge of React, not from a source read here.
- The effect of a single `effect` vendor chunk on bundle size is the guide's claim and was not measured.
- That no custom-hook counterpart exists is inferred: a search of the UI guides and sources for 'custom hook', 'render prop' and 'context provider' found no mention.

## Reading order

1. `repos/effect/ai-docs/src/90_ui/02_composition/10_children.ts`: The core move: embed a child, map its events, reset it by key
2. `repos/effect/ai-docs/src/90_ui/01_basics/60_view-functions.ts`: The lightest reuse, a plain function of `h`, before any component
3. `repos/effect/ai-docs/src/90_ui/05_state/10_who-owns-the-state.ts`: The table of channels: props, events, shares, sends; controlled against seeded
4. `repos/effect/ai-docs/src/90_ui/fixtures/kit/Collapsible.ts`: The slot author's side, in 40 lines
5. `repos/effect/ai-docs/src/90_ui/02_composition/40_slots.ts`: The slot consumer's side, and slots against headless
6. `repos/effect/ai-docs/src/90_ui/fixtures/kit/Listbox.ts`: A complete headless component: Model, keyboard, ARIA, parts
7. `repos/effect/ai-docs/src/90_ui/03_headless/10_drawing-a-headless-component.ts`: Drawing one, and why to wrap it in a small component
8. `repos/effect/ai-docs/src/90_ui/03_headless/20_composing-headless-components.ts`: `p.child` and part decoration, the hook-composition counterpart
9. `repos/effect/examples/ui/launch/src/shop/Shop.ts`: The smallest provider and readers, close to a React context demo (with CartProvider.ts)
10. `repos/effect/ai-docs/src/90_ui/05_state/40_shared-state.ts`: Shared state in full: receives, reads, sends, render cost
11. `repos/effect/ai-docs/src/90_ui/02_composition/20_providing-layers.ts`: Services for a subtree, the NoDeps convention, sharing against `local`
12. `repos/effect/ai-docs/src/90_ui/05_state/45_app-wide-providers.ts`: Hosting providers on the root without a wrapper tower
13. `repos/effect/ai-docs/src/90_ui/02_composition/50_bound-children.ts`: Children whose state outlives the view
14. `repos/effect/ai-docs/src/90_ui/11_kit/10_dialog-form.ts`: The kit in use: nested parts, controlled open state, refused close
15. `repos/effect/ai-docs/src/90_ui/11_kit/20_styled-wrappers.ts`: The two ways to style the kit once
16. `repos/effect/packages/effect/src/ui/kit/Accordion.ts`: The compound-component pattern built by the library itself
17. `repos/effect/ai-docs/src/90_ui/11_kit/30_toasts.ts`: A provider posted to from components and from services
18. `repos/effect/ai-docs/src/90_ui/02_composition/30_feature-services.ts`: Swappable children, once Layers are familiar
19. `repos/effect/ai-docs/src/90_ui/02_composition/60_code-splitting.ts`: Lazy pages, preload and the bundling traps
20. `repos/effect/ai-docs/src/90_ui/02_composition/70_project-structure.ts`: Where each kind of file goes, once each kind is known
21. `repos/effect/ai-docs/src/90_ui/fixtures/notes/components/NoteEditor.ts`: A large real component split into slices, fragments and a view
22. `apps/web/features/health/health-panel.ts`: The project's own component with a Query, NoDeps and provide
