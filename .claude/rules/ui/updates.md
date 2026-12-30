---
paths:
  - "application/ui/**/*.ts"
  - "apps/web/**/*.ts"
---

# Effect UI: a Model's shape, the handlers that change it, a form's errors

### exclusive-modes-are-one-field
- **Subject:** states of a component that exclude each other: idle, sending, failed; which of its
  popups is open.
- **Requirement:** they are one field of the Model: a `UiSchema.TaggedEnum` whose cases carry their
  own data, or `Schema.Literals` where no case has any; never a boolean for each
  (`{ sending, failed, error }` → `{ delivery: Idle | Sending | Failed({ reason }) }`). The Model
  itself stays a `Schema.Struct`.
- **Applicability:** effect/ui in Effect 4. Facts that hold together (a menu open, a row picked) keep
  a field each. What the view asks of `h.isRunning` or a query's result is no field.
- **Purpose:** booleans allow a form both sending and failed, and each handler must remember to
  clear the others; a union as the whole Model has no `$.evolve`, and a renderer cannot add a field
  to it.
- **Tier:** strict: one field; form: the union or the literals.

### class-instance-is-rebuilt
- **Subject:** a new value of a model declared as a class (`Schema.Class`, `Model.Class`) that a
  Model or a query's patch holds.
- **Requirement:** a function of the model builds it, by the class's constructor; never
  `UiStruct.evolve` or a spread (`{ ...order, title }` → `Order.rename(order, title)`).
- **Applicability:** effect/ui in Effect 4. A plain `Schema.Struct` is evolved or spread.
- **Purpose:** both compile and hand back an object that is no instance: its getters answer
  `undefined`, and the encoding that saves or ships the state fails.
- **Tier:** strict.

### step-reads-the-model-before-it
- **Subject:** a value a handler reads from `$.model` after an earlier step of the same chain.
- **Requirement:** it is computed first and given to each step that needs it, or the steps are one
  `$.evolve` (`$.evolve({ page: 0 }).evolve({ from: $.model.page })` →
  `$.evolve({ from: 0, page: 0 })`); `$.combine` where a later step is a handler of its own.
- **Applicability:** effect/ui in Effect 4.
- **Purpose:** `$.model` stays the Model from before the message through the whole chain, so the
  later step stores the old value, and it compiles.
- **Tier:** strict.

### shared-transition-is-one-function
- **Subject:** a change of the Model that several handlers of one component make.
- **Requirement:** it is one pure function from the Model to the Model, outside the component, that
  each of them ends in (`withSelectionCleared(model)`); a part of the Model with transitions of its
  own (a player, a wizard's steps) is a file with its schema and those functions.
- **Applicability:** effect/ui in Effect 4. State no other handler reads is a child component's.
- **Purpose:** a handler written later forgets the common step, and the shared logic is tested with
  no component around it.
- **Tier:** form.

### cancel-changes-the-model-itself
- **Subject:** a user's cancel of a running `Command`.
- **Requirement:** the component that issued the Command returns `Command.interrupt(<Command>)`,
  with the `group` of the run where there are several, and in the same handler sets the Model to
  the cancelled state; a child that draws the button emits an event. A success that still arrives
  in that state changes nothing. Work the server goes on with is stopped by a Command of its own.
- **Applicability:** effect/ui in Effect 4.
- **Purpose:** an interrupt from another component stops nothing, with no error; a run cut before
  its end sends no message, so a Model that waits for one says "sending" for good; and the
  interrupt ends the interface's wait, not the server's work.
- **Tier:** strict.

### form-errors-are-computed
- **Subject:** the errors of a form with rules on its fields.
- **Requirement:** the Model holds the form's `Validation.State`, never its errors; one function
  computes the fields from it and from the result of each query that checks a field
  (`validate(state, checks)`), which the view draws and `update` asks before it sends. A server's
  refusal of the write is put in by `reject`.
- **Applicability:** `Validation` of effect/ui in Effect 4. A form of one field needs none where
  it must only be filled, or where one schema judges it, asked by `update` and by the view alike.
- **Purpose:** a stored error outlives the edit that fixed it, and a second set of rules in `update`
  lets through what the view refuses.
- **Tier:** strict.

### logic-is-one-state
- **Subject:** what one component's logic, kept apart from its view, holds.
- **Requirement:** it is one state that lives and dies together: a part shown while another is gone
  has a logic of its own, and two that always change together are one.
- **Applicability:** effect/ui in Effect 4.
- **Purpose:** a logic that outlives part of what it holds keeps that part's state for the next
  record, and two that must change together are kept in step by hand.
- **Tier:** form.
