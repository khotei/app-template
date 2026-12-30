---
paths:
  - "application/ui/**/*.ts"
  - "apps/web/**/*.ts"
---

# Effect UI: a value's one owner, pure functions, message names, drafts, what Back restores

### interface-value-has-one-owner
- **Subject:** a value a component shows or decides by: fetched, typed, picked, read off the URL,
  shared with other components. A component's Model is the state effect/ui keeps for one instance.
- **Requirement:** it is held in one place, the first that fits, and read there:
  1. an outside system's answer: the query's result (`h.queries`, `$.queries`);
  2. what a link or a reload must bring back (a search, a page's number): the route;
  3. what the parent sets or may refuse: a prop, whose change the child asks for by an event;
  4. what several components read: a provider that `shares` it, drawn around the subtree that reads
     it, or hosted on the root where the whole app does;
  5. any other: the component's Model.

  A value that follows from held ones (a total, a filtered list, whether a form may be sent) is
  computed where it is read, by one function where `view` and `update` both read it, never kept.
- **Applicability:** components of effect/ui in Effect 4.
  - A draft (the title being edited) and a snapshot a user's act takes (the price an order was put
    in the basket at) are values of their own, in the Model. A draft starts again only when the
    prop it follows changes, never at another prop's: by `onPropsChange`, which compares that prop
    with its previous value, or by a new key. A prop read only in `init` is named `initial<Name>`.
  - The root holds the route in its Model, first from `Router.props`, then from
    `Router.subscription`; any other component takes it from the root as a prop.
  - A `UiAtom` holds only what code outside the component tree also reads or writes.
  - A parent acts on a child by a prop's value or a new key, never by a prop it counts up: a child
    that mounts again would take the count for a new request.
- **Purpose:** a copy goes stale with no error: a Model field filled from a query keeps the old
  answer after a refetch, and one filled from a prop in `init` never sees the prop change.
- **Tier:** strict: no second copy, no derived value kept; form: which place holds it.

### screen-state-is-one-union
- **Subject:** a state that several pieces of a screen, or two interfaces, show or act by, and that
  follows from a query's result: loading, lost, not found, waiting for an answer.
- **Requirement:** the result is matched in one place, and no piece matches it itself. That place is
  one pure function outside every view, beside the logic where the logic is kept apart, and it
  answers a tagged union (`OrderScreenState.build(result)`), which each piece matches or takes a
  value computed from.
- **Applicability:** effect/ui in Effect 4. While one interface draws the screen, one view may match
  the result instead and hand each piece what it shows. Neither a mode the user's act changes nor a
  draft is a case of the union: a function that needs one takes it beside the screen.
- **Purpose:** pieces that each match the result come apart: one says the server is lost while the
  form beside it still sends. A case added later stops the compile at each piece that matches it.
- **Tier:** strict: one match of the result; form: the union and its function.

### component-functions-are-pure
- **Subject:** the functions an effect/ui component is made of: `init`, `update`, `view`,
  `onPropsChange`, `restore`, `head`, `subscriptions` and a query's `args`.
- **Requirement:** each reads its arguments alone: no clock, random value, generated id, browser
  storage, DOM, service or variable of the module that changes. Such a value comes in as a prop or
  as a message's field, from a Command, a Subscription or a Mount
  (`Placed: ($) => $.evolve({ placedAt: Date.now() })` →
  `SucceededPlaceOrder: ($, { placedAt }) => $.evolve({ placedAt })`).
- **Applicability:** effect/ui in Effect 4. A Command a handler returns is data: making one is pure.
- **Purpose:** the library runs these functions again on the server, on a restore and in a replay
  of a message log, and nothing in the running app checks them: an impure one shows another value
  there, unseen.
- **Tier:** strict.

### component-message-is-a-past-fact
- **Subject:** the name of a component's message and of the event it emits to its parent, as
  effect/ui declares them.
- **Requirement:** it says what happened, a verb in the past tense first, never what to do
  (`SetTitle`, `Save`) and never a no-op (`Noop`):

  | What happened | Name |
  |---|---|
  | the user acted on a control | the cause, then the control: `ClickedDelete`, `UpdatedTitle` |
  | several causes ask one thing (a button, a key, a timer) | what they share: `RequestedSave` |
  | a Command ended | `Succeeded<Command>`, `Failed<Command>`; `Completed<Command>` if it cannot fail |
  | a child emitted | its event, then this component's name for it: `PickedColorSelect` |
  | a child asks its parent for a new prop value | `Requested<Change>`: `RequestedClose` |

- **Applicability:** effect/ui in Effect 4. A logic that several renderers draw (a browser, a
  terminal) names what the user asked for (`RequestedSave`), never a gesture one of them has
  (`ClickedSave`). A component's event is no event of the system: `CreatedOrder`, not
  `OrderCreated`. A Command with nothing to report declares no `success` or ends in
  `Command.asNoop`.
- **Purpose:** `update` alone decides what a fact means in the state it is in, and the message log
  reads as what the user did.
- **Tier:** form.

### restored-state-claims-no-running-work
- **Subject:** a field of an effect/ui component's Model that says work is under way (`sending`), or
  that only the page as it stood knew (a hover, a focus, a measured size).
- **Requirement:** work the view alone shows is no field: the view asks `h.isRunning(<Command>)`.
  Any other such field, one `update` reads or one only the page knew, is set back by the
  component's `restore`, or the component has `restore: false`.
- **Applicability:** effect/ui in Effect 4, under a Router that restores history, its default. A
  Command that `init` issues runs again on a restore and needs no reset, unless it is piped through
  `Command.skipOnRestore`.
- **Purpose:** Back, forward and a reload bring the saved Model back without the Commands `update`
  had started, so a form restored as sending waits for an answer nobody will give.
- **Tier:** strict.

### draft-kept-until-its-act-succeeds
- **Subject:** what a user typed into a form whose Command can fail.
- **Requirement:** `update` clears it on the Command's success, never on the submit, and only while
  it still equals what was sent; a failure keeps it and is said beside it.
- **Applicability:** effect/ui in Effect 4. A secret is cleared as soon as it is sent.
- **Purpose:** a refused or lost send otherwise takes the user's words with it.
- **Tier:** strict.

### draft-sits-above-what-its-user-leaves
- **Subject:** where a draft is held when its user can leave the view and come back: a text typed for
  one record while another is opened.
- **Requirement:** the component that stays mounted holds it, by the record's id, and hands it to
  the view as a prop; or the parent binds each open record's child by `Component.childMany`.
- **Applicability:** effect/ui in Effect 4. A few records at a time are bound, never a long list: a
  bound child runs its queries while hidden. A draft nobody would miss (a search) may be lost.
- **Purpose:** a child keyed by its record goes with the switch, and what was typed goes with it,
  with no error.
- **Tier:** strict.
