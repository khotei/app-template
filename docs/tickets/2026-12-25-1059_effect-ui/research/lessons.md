# The lessons, one entry each

For a step's Shape to start from. `G/` is `repos/effect/ai-docs/src/90_ui/`, `E/` is
`repos/effect/examples/ui/`, `ui/` is `repos/effect/packages/effect/src/ui/`. "Ran" is a probe in a
temp copy at 4.2.1, 2026-12-25; "read" was only read there. The React habits are general knowledge.

## One component

- **L1 `l01-loop`.** Built: the code is its entry.
- **L2 `l02-command`.** Shows: an ask as a `Command` that `update` returns, its I/O behind a
  `Service`, `Layer` in two lines, a guard against a second submit, the modes `concurrent` and
  `switch` on two saves or two suggestions. Never two loads: fetched data stays in query results
  (`G/04_data/LLMS.md:4`). Sources: `G/01_basics/40_command-results.ts`, `E/interrupting-commands`,
  `ui/Command.ts:14-22`, `:1245-1246`. Replaces: `async` handlers, `isLoading`, the ignore flag.
  Ran: the modes. Read: the `Service` form.
- **L3 `l03-children`.** Shows: keyed rows, events up, a controlled prop against a Model field, a
  reset by key, a failed row's `fallback`. Sources: `G/02_composition/10_children.ts`,
  `G/05_state/10_who-owns-the-state.ts`, `E/counters`. Replaces: callback props, lifted state, error
  boundaries. Read, but the examples' own tests ran.

## Markup

- **L4 `l04-view-functions`.** Shows: `Card` and `Field` as functions of `h`, children typed so their
  needs survive, a builder the caller extends, one root node. Styling one's own part: tokens in
  `styles.css`, a variant as a data attribute, a caller's class added to the part's. `Card` and
  `Field` are unexported in the lesson's file, as the guide's are (`:21`, `:30`), so
  `operations-grouped-by-meaning` does not hold for them; a piece a second file uses is a static of a
  group. Source: `G/01_basics/60_view-functions.ts`. Replaces: presentational components, `children`,
  `className`, fragments. Ran: `Card` and `Field`, typechecked and drawn. Read: `forward`, a caller's
  class.
- **L5 `l05-slots`.** Shows: a panel with `title` and `body` slots whose content sends the caller's
  messages. Sources: `G/02_composition/40_slots.ts`, `G/fixtures/kit/Collapsible.ts`. Replaces: named
  children, slots as props. Ran in Chrome: a click in the slot, closing.
- **L6 `l06-headless`.** Shows: a menu whose `parts` the caller applies to its own elements, and focus
  returned to the trigger by a named ref, `Html.ref` and `HtmlCommand.focus`. Sources:
  `G/03_headless/10_drawing-a-headless-component.ts`, `G/fixtures/kit/Listbox.ts:36-38`. Replaces:
  render props, `asChild`, a hook such as `useMenu`, `ref.focus()`. Ran: `parts`, `Story.parts`, a
  pick. Read: focus.
- **L7 `l07-compound`.** Shows two forms side by side: a root that shares its state with items placed
  anywhere below it, and one part that takes a value, `tab({ element, value })`; then a part over
  another by `p.child`. Sources: `G/03_headless/20_composing-headless-components.ts`,
  `ui/kit/Accordion.ts`, `ui/kit/Tabs.ts`. Replaces: compound components over Context. Ran: the root
  with items; an item with no root fails to typecheck. Read: `p.child`.
- **L8 `l08-context`.** Shows: an optional read (a button full alone, short in a compact toolbar), a
  nested group that disables all below it, spacing by a CSS variable. Sources:
  `G/05_state/40_shared-state.ts`, `50_nested-providers-and-reports.ts`,
  `E/launch/src/shop/CartProvider.ts`. Replaces: Context and providers. Ran: the button and the
  variable. Read: the nested group.
- **L9 `l09-kit`.** Shows: app wrappers over `Switch`, `Tabs` and `AlertDialog`; plain CSS on
  `[data-checked]`, `[data-active]`, `[data-starting-style]`; which popup or modal, by who closes it.
  Sources: `G/11_kit/20_styled-wrappers.ts`, `G/05_state/30_popups-and-modals.ts`,
  `E/launch/src/showcase/kit.css` (data attributes, over Tailwind). Replaces: shadcn over Radix. Ran:
  `Switch` and `Tabs` with plain CSS. Read: dialogs, exit animations.
- **L10 `l10-big-component`.** Shows: the definition apart from its view, fragments that send its
  messages, `update` in slices, bound children, its files. Sources:
  `G/02_composition/70_project-structure.ts`, `50_bound-children.ts`,
  `G/fixtures/notes/components/NoteEditor.ts`. Replaces: custom hooks, splitting by hand,
  `<Activity>`. Ran: definition, fragment and view apart; bound kept "AAA", plain empty. Read:
  `$.combine`.
- **L11 `l11-mounts`.** Shows: a mount that reports a width and cleans up, `OnScreen`
  (`ui/html/HtmlMount.ts:147`), a third-party widget. Source: `G/07_browser/10_mounts.ts`. Replaces:
  `useRef` with `useEffect`, `forwardRef`. Ran: the width, its cleanup, a `Scene` fed 200. Read:
  `OnScreen`, a widget.

## Data

- **L12 `l12-query`.** Shows: a query over P4, its three states, polling that stops; `debounce`,
  `waiting` and `dropPrevious` for a search as you type; the client's Layer and, beside it, a child
  swapped by a Layer (`Feature.Service`). Sources: `G/04_data/10_component-queries.ts`,
  `ui/Component.ts:3773-3777`, `G/02_composition/20_providing-layers.ts`, `30_feature-services.ts`,
  `E/routing`. A query with no arguments is still listed as `{ args: () => ({}), query: GetChat }`,
  and a retry is a Command over `GetChat.invalidate()` (`E/domains/src/App.ts:98-102`). Replaces: React
  Query, Suspense for data, `useTransition`, `useDeferredValue`. Ran: polling that stops, a 503 then a
  success, on the test host; polling in Chrome. Read: debounce, `waiting`, `dropPrevious`,
  `Feature.Service`.
- **L13 `l13-write`.** Shows: an ask that refetches the list, shows its text at once and takes it back
  on a 409. Source: `optimistic`, `ui/UiHttpApi.ts:519`. Replaces: mutations, `useOptimistic`. Ran: the
  refetch and the 409, on the test host and in Chrome. Read: `optimistic`.
- **L14 `l14-form`.** Shows: `Validation` over the kit's fields, a refused submit, a check on the
  server. Sources: `G/06_forms/10_validation.ts`, `20_async-check.ts`, `E/auth`. Replaces: React Hook
  Form. Read.

## The app

- **L15 `l15-subscription`.** Shows: a draft autosaved while it has unsaved edits. Source:
  `G/fixtures/notes/components/NoteEditor.ts:258-275`. Replaces: `useEffect` with a cleanup. Read.
- **L16 `l16-atoms`.** Shows: a provider hosted on the root, then a `UiAtom` that code outside the
  tree writes. Sources: `G/05_state/60_sharing-atoms.ts`, `45_app-wide-providers.ts`. Replaces: Redux,
  Zustand, Jotai. Ran: `UiAtom.share` set from outside, and written by a click.
- **L17 `l17-routes`.** Shows: a list and a chat page, a lazy page, a title, what Back restores. Its
  URLs sit below `/l17-routes/`, so `main.ts` must pick a lesson by the first part of the path, where
  the probe matched the whole. Sources: `G/08_routing/10_routing.ts`,
  `G/02_composition/60_code-splitting.ts`, `G/05_state/70_history-restore.ts`, `E/routing`. Replaces:
  the Next.js router, `lazy`. Read.
- **L18 `l18-speed`.** Shows: rows under `h.lazy`, component boundaries, a kept reference against a
  copied one, a `VirtualList`. Sources: `ui/Renderer.ts:5`, `E/virtual-list`. Replaces: `memo`,
  `useMemo`, windowing. Ran: 3 rows built first, 0 by a keystroke, 3 after a copy. Read:
  `VirtualList`.
- **L19 `l19-server`.** Shows: a server entry, one read on the server and one left to the browser. It
  has its own `vite.config.ts` with its folder as `root`, as the plugin sends every other request to
  the server entry (`ui/html/HtmlServerVite.ts:20-21`), so it is not in `main.ts`'s table; its Shape
  says which `make` target starts it. The entry is `/main.server.ts`, and `layerHttp` needs a page with
  a `route` prop and `routes`. Sources: `G/09_server/`, `E/domains`, `apps/web/server/main.ts`.
  Replaces: Next.js rendering. Ran: the served HTML held "Count 0", and a click in Chrome made it
  "Count 1". Read: `happy-dom` for its test.
- **L20 `l20-slice`.** An empty folder: he writes the list, a chat and an ask over P4, or the ask alone
  in the minimal size.
