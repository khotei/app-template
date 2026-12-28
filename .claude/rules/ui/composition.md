---
paths:
  - "apps/ui/**/*.ts"
---

# Effect UI: logic without a renderer, layers, keys, pieces, URLs

### shared-logic-names-no-renderer
- **Subject:** a component's logic that two interfaces draw, or that is kept apart from its view.
- **Requirement:** it is `Component.define(…).logic(…)` in a module that imports `effect/ui` and
  no renderer (`effect/ui/html`, a terminal's or a phone's package); each renderer finishes it with
  its own `view` (`Html.component(OrderFormLogic).make({ view })`). The logic declares every prop,
  query and event, those only one renderer's parent listens to included.
- **Applicability:** effect/ui in Effect 4. A renderer may add messages and Model fields of its own
  (a focus, an animation), never a rule of what the user may do: a guard is in the logic, not in a
  button drawn disabled. The logic leaves to the renderer:
  - focus, scroll, a selection, parsed Markdown, the names of keys;
  - navigation: the logic emits an event. It relies on no unmount when the user leaves a screen, as
    a terminal's or a phone's stack keeps the covered one running.
- **Purpose:** a renderer cannot add an event or a query later, and one import of a renderer puts
  its elements in every other interface's build.
- **Tier:** strict.

### component-provides-its-own-layers
- **Subject:** where the `Layer`s of an effect/ui component's queries and Commands are provided.
- **Requirement:**
  - The component is exported twice: `<Name>NoDeps`, its requirements open, for a test; and
    `<Name>`, that one under `Component.provide` with its own `Layer`s.
  - A service that keeps state (a session, a socket) is provided by the component whose life it
    shares, most often the root; one the whole app calls (the api's client, the `HttpClient` under
    it), by the root alone, and a component that calls it leaves it open.
  - A service two components must share is one `Layer` value that both name, never a function that
    builds it called at each (`Session.layer({ url })` at both →
    `static readonly layerShop = Session.layer({ url })`, `Session.layerShop` at both).
  - A `Layer` that can fail is provided with `onFailure`, and the failure is said where it can be
    drawn: by the view, from the Model, where none of the component's queries comes from that
    `Layer`; else by the `fallback` its parent draws it with, as a query whose `Layer` failed fails
    the component.
- **Applicability:** effect/ui in Effect 4. A component that requires nothing is exported once, by
  its plain name. A logic several renderers draw leaves its requirements open; each renderer's
  component provides them.
- **Purpose:** whoever draws the component knows nothing of what it runs, and a test swaps the
  `Layer`s inside. A `Layer` is shared by its reference: two built alike are two sessions. One that
  failed is not built again until its key changes, so an unsaid failure is a page that never loads.
- **Tier:** strict: one value for a shared service, a failing `Layer` said; form: the rest.

### environment-comes-from-the-host
- **Subject:** a value of the place an interface runs in that shared logic needs: the user's time
  zone, the api's address, how a request carries the user's secret.
- **Requirement:** it is a service or an argument the shared part leaves open
  (`DateTime.CurrentTimeZone`, `HttpClient`), and each interface closes them all in one `Layer` its
  root provides. A model, a policy or a text takes the value it needs, never reads it
  (`DateTime.formatLocal(at)` in a text → `at` made zoned where the record is built, by
  `DateTime.setZoneCurrent`).
- **Applicability:** effect/ui in Effect 4. A look or an act only one interface has (a focus, a
  scroll) stays in that interface.
- **Purpose:** a value read unseen is the process's own: a bot prints its server's time to every
  user, and the type checker names no interface that forgot to give it.
- **Tier:** strict.

### child-keyed-by-what-it-stands-for
- **Subject:** the `key` of a child component or an element that a view draws in a list, or in place
  of another.
- **Requirement:** it is the id of the record drawn, never its place in the list. A page is keyed by
  its route's path without the search (`printPath`).
- **Applicability:** effect/ui in Effect 4. The one child of its component in a view needs no key;
  two branches that draw one component for two records do. A
  key is changed on purpose to start a child over. A logic several renderers draw relies on no
  renderer's key: it follows the record's id by `onPropsChange`.
- **Purpose:** a child keeps its Model by its key: keyed by place, a removed row hands its draft to
  the row below; a page keyed with its search starts over at each letter typed there.
- **Tier:** strict.

### interface-piece-is-the-plainest-that-holds-it
- **Subject:** a piece of an interface taken out of a view.
- **Requirement:** it is the first of these that holds it:
  1. it reads one component's queries, props or running work and no other draws it: a fragment of
     that component (`<Name>Def.fragment((h, …) => …)`);
  2. it keeps no state and runs nothing: a view function, a constant named as a component is
     (`PriceTag(h)`), `h` its first argument, that takes the messages it sends and returns the
     builder its caller goes on with;
  3. it keeps state of its own and draws itself: a component. Where two places draw its elements in
     two orders or nestings, one for each over one logic, the elements being view functions both
     call, never a prop that names the place (`place: 'basket'`); an element one place leaves out is
     a condition;
  4. its caller fills or draws its parts: a component with `slots`, then a headless one by `parts`.
- **Applicability:** effect/ui in Effect 4. A page is such a piece too. A view's length alone makes
  fragments, never a component. A component made over a shared logic
  (`Html.component(OrderFormLogic)`) has neither fragments nor `parts`: its piece is a function
  inside its view, or the second form.
- **Purpose:** each step down costs its caller more: a key, an event's handler, a closure drawn
  again at every render of the caller; and state cut in two must be handed back and forth.
- **Tier:** form.

### shared-piece-names-no-feature
- **Subject:** a piece of an interface that several features may draw: a button, a card, a page's
  frame, a dialog.
- **Requirement:** it holds a look and a behaviour, and no meaning: it imports no model, query,
  Command, text or route of a feature, and takes what it shows and the message it sends as options,
  props or holes (`OrderRow(h, order)` among the shared pieces → `Row(h, { title, detail })` there,
  which the orders' `OrderRow` fills). A part of `effect/ui/kit` gets its look in such a piece, and
  a feature draws that piece, never the kit's part.
- **Applicability:** effect/ui in Effect 4. A piece one feature draws is that feature's until a
  second one needs it, but for one that gives a part of the kit its look, which is shared from the
  first. A provider of the kit that draws nothing is no such piece.
- **Purpose:** a button that knows an order changes with the orders and brings them into every feature
  that draws it; a dialog given its look in two features parts at the next change.
- **Tier:** strict: what it imports; form: the rest.

### url-printed-by-its-route
- **Subject:** a URL of the interface, written in a link or a navigation.
- **Requirement:** the route union prints it (`ShopRoute.Order.href({ params: { id } })`), and a
  change of its search goes through `Router.patchSearch`; none is put together from strings.
- **Applicability:** effect/ui in Effect 4. An address outside the interface is no route.
- **Purpose:** a renamed path or parameter fails the type check at every link, and what is printed
  is what the page parses back.
- **Tier:** strict.
