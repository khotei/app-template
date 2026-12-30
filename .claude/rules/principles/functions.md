---
paths:
  - "api/**/*.ts"
  - "domain/**/*.ts"
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "core/**/*.ts"
  - "e2e/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Functions: a precedent copied, readable parameters, presets

### new-abstraction-copies-its-precedent
- **Subject:** a new abstraction other code plugs into (a registry or group of handlers, a
  builder, a family of errors, a client), in its design as in its code.
- **Requirement:** before it is drafted, the nearest construct of a library the project uses is
  found and its mechanisms are listed in the design (what it brands, what it refuses at compile
  time, which values it captures at build and which per run, what its error says when a piece is
  missing, what it provides itself); the design copies each one or states why it departs.
- **Applicability:** not a function over one value, nor a kind of unit whose form is already fixed
  (a service, a schema, an error class). When nothing is found, the design names what was
  searched.
- **Purpose:** a precedent copied by name only reopens the holes its mechanisms close, which the
  library has already paid for.
- **Tier:** strict

### parameters-readable-at-the-call
- **Subject:** a function's parameters, and the values a call hands them.
- **Requirement:** the smallest whole values that hold what it reads (the nested record, not its
  holder), at most two of them positional; a third parameter or any flag goes into one trailing
  options object, destructured where it is taken: `cancelOrder(order, { reason, refund })`. No two
  positional parameters share a type, so that a swap at the call fails to compile. A parameter
  may ask for only some fields of a value; a call that holds a value with those fields passes it
  whole, never a literal that picks them again
  (`buildLabel({ city: address.city, street: address.street })` → `buildLabel(address)`).
- **Applicability:**
  - A literal stays where every field handed counts, as the compiler refuses no further field of a
    value passed by its name: a filter, a log's annotations, and an argument the function spreads
    into a record or stores, where the function would take from the value a field of that record the
    call does not mean to give (`buildOrder({ customerId: order.customerId })` for that customer's
    next order, as the whole order would hand on its id); a field the function sets itself is none.
  - More positional parameters where their types are distinct, so no two can swap unseen
    (`placeOrder(customerId, cartId, input)`).
  - Two positional parameters may share a type only where they are one kind of value in a time
    order (the record as read, then the record it becomes), or where a swap gives the same result
    (a check that two values are equal). A subject and a value observed of it, the parts a call
    joins in order (a prefix, then a name), and a value with its bound are no such pair: one of
    them takes a type of its own (a branded type) or moves into the options object.
  - A rest parameter counts as positional parameters of its element type.
  - An options object in place of fewer positional parameters is no break. A function written as
    one step of a pipe orders its parameters for the pipe.
- **Purpose:** a call reads without its signature, a third argument is read by its name so it
  cannot swap unseen, and any caller holding the value can call it, with no list of fields to keep
  in step with the parameter's.
- **Tier:** strict, outside test code: no two positional parameters of one type that can swap
  unseen, and the literal for an argument spread into a record; form: the two-positional limit, the
  options object, the smallest whole value, the value passed whole, and the whole rule in test
  code, which writes no data a system keeps

### composed-function-states-its-type
- **Subject:** the type of a function, or of a service's method, that another module composes, and
  of a function a rule group writes out.
- **Requirement:** it is stated in full in its declaration, its failure and requirement types too
  where the type carries them.
- **Applicability:** any other helper used inside its own module stays inferred, and so does a
  function whose type another API checks where it is registered.
- **Purpose:** a change of the body that changes its failures or requirements fails at the
  function, not at a caller in another module.
- **Tier:** form

### plumbing-is-functions-and-a-preset
- **Subject:** plumbing that the call sites of one client or flow need in different sets (a retry,
  an error mapping, a check of the result, a value provided to the calls under it), and each site
  that applies it. A plumbing function is one function from a step to a step, with one purpose; a
  preset is the default list of plumbing functions in their valid order.
- **Requirement:** each plumbing function is a function of its own, typed so that it takes what the
  plumbing function before it leaves and a wrong order fails to compile; the default set is a
  preset; a site takes the preset or lists the plumbing functions it needs, never chooses the set
  by a flag on a shared function, and never adds one of the preset's plumbing functions after the
  preset.
- **Applicability:** plumbing two or more sites share; one site writes its combinators in place.
  Plumbing of another kind than the preset's (a span, a log annotation) is not covered here. A
  plumbing function takes options only when a second site needs another value; a list two sites
  share becomes a second preset.
- **Purpose:** a site changes its behaviour by the list it writes, and a plumbing function changes
  in one place for every site that lists it. A plumbing function added again after the preset
  runs twice (a doubled retry), and one out of order changes what the next one sees (a mapping
  before a retry hides the failures the retry reads).
- **Tier:** strict: the order typed, and no plumbing function of the preset added again after it;
  form: plumbing functions and a preset rather than a flag
