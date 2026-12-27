---
paths:
  - "apps/web/**/*.ts"
  - "packages/ui/**/*.ts"
---

# Effect UI: logic without a renderer, layers, keys, pieces, controls, the server's page

### shared-logic-names-no-renderer
- **Subject:** a component's logic that two interfaces draw, or that is kept apart from its view.
- **Requirement:** it is `Component.define(…).logic(…)` in a module that imports `effect/ui` and
  no renderer (`effect/ui/html`, a terminal's or a phone's package); each renderer finishes it with
  its own `view` (`Html.component(OrderFormLogic).make({ view })`). The logic declares every prop,
  query and event, those only one renderer's parent listens to included.
- **Applicability:** effect/ui in Effect 4. A renderer may add messages and Model fields of its own
  (a focus, an animation), never a rule of what the user may do.
- **Purpose:** a renderer cannot add an event or a query later, and one import of a renderer puts
  its elements in every other interface's build.
- **Tier:** strict.

### component-provides-its-own-layers
- **Subject:** where the `Layer`s of an effect/ui component's queries and Commands are provided.
- **Requirement:**
  - The component is exported twice: `<Name>NoDeps`, its requirements open, for a test; and
    `<Name>`, that one under `Component.provide` with its own `Layer`s.
  - A service that keeps state (a session, a socket) is provided by the component whose life it
    shares, most often the root.
  - A service two components must share is one `Layer` value that both name, never a function that
    builds it called at each (`Session.layer({ url })` at both →
    `static readonly layerShop = Session.layer({ url })`, `Session.layerShop` at both).
  - A `Layer` that can fail is provided with `onFailure`, whose message puts the failure in the
    Model, and the view says it.
- **Applicability:** effect/ui in Effect 4. A component that requires nothing is exported once, by
  its plain name. A logic several renderers draw leaves its requirements open; each renderer's
  component provides them.
- **Purpose:** whoever draws the component knows nothing of what it runs, and a test swaps the
  `Layer`s inside. A `Layer` is shared by its reference: two built alike are two sessions. One that
  failed is not built again until its key changes, so an unsaid failure is a page that never loads.
- **Tier:** strict: one value for a shared service, a failing `Layer` said; form: the rest.

### child-keyed-by-what-it-stands-for
- **Subject:** the `key` of a child component or an element that a view draws in a list, or in place
  of another.
- **Requirement:** it is the id of the record drawn, never its place in the list. A page is keyed by
  its route's path without the search (`printPath`).
- **Applicability:** effect/ui in Effect 4. The one child of its component in a view needs no key. A
  key is changed on purpose to start a child over. A logic several renderers draw relies on no
  renderer's key: it follows the record's id by `onPropsChange`.
- **Purpose:** a child keeps its Model by its key: keyed by place, a removed row hands its draft to
  the row below; a page keyed with its search starts over at each letter typed there.
- **Tier:** strict.

### interface-piece-is-the-plainest-that-holds-it
- **Subject:** a reusable piece of an interface.
- **Requirement:** it is the first of these that holds it:
  1. it keeps no state and runs nothing: a view function, a constant named as a component is
     (`PriceTag(h)`), `h` its first argument, that returns the builder its caller goes on with;
  2. it keeps state and draws itself: a component;
  3. its caller fills or draws its parts: a component with `slots`, then a headless one by `parts`.
- **Applicability:** effect/ui in Effect 4.
- **Purpose:** each step down costs its caller more: a key, an event's handler, a closure drawn
  again at every render of the caller.
- **Tier:** form.

### control-is-native-or-from-the-kit
- **Subject:** an element a user acts on.
- **Requirement:** it is the platform's own element (`h.button`, `h.a` with an `href`, `h.input`) or
  a part of `effect/ui/kit`, never a plain box with a click handler
  (`h.div.on('click', …)` → `h.button.on('click', …)`), and it has a name a screen reader says, by
  its text, its label or `aria-label`. Where the platform's own element does the job (`h.select`),
  it is taken; a popup the app draws (a dialog, a menu, a styled select, a tooltip) or tabs come
  from the kit.
- **Applicability:** effect/ui in Effect 4, in a browser. A widget the kit lacks is built headless,
  with its own keys and ARIA.
- **Purpose:** the platform and the kit bring focus, keys and the reader's announcements; a box
  brings none, so whoever has no pointer cannot use it.
- **Tier:** strict.

### url-printed-by-its-route
- **Subject:** a URL of the interface, written in a link or a navigation.
- **Requirement:** the route union prints it (`ShopRoute.Order.href({ params: { id } })`), and a
  change of its search goes through `Router.patchSearch`; none is put together from strings.
- **Applicability:** effect/ui in Effect 4. An address outside the interface is no route.
- **Purpose:** a renamed path or parameter fails the type check at every link, and what is printed
  is what the page parses back.
- **Tier:** strict.

### change-unasked-is-announced
- **Subject:** text that appears with no act of the user on it: a reply that arrives, a failure.
- **Requirement:** it is drawn inside an element with `role="status"`, on the page before its text,
  or with `role="alert"` for a failure that stops the user.
- **Applicability:** effect/ui in Effect 4, in a browser. The Router announces a navigation.
- **Purpose:** whoever does not see the screen otherwise never learns that the answer came.
- **Tier:** form.
