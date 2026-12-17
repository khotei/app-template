---
paths:
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Functions: a precedent copied, readable parameters, presets, total tables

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
- **Subject:** a function's parameters.
- **Requirement:** the smallest whole values that hold what it reads (the nested record, not its
  holder), at most two of them positional; a third parameter or any flag goes into one trailing
  options object, destructured where it is taken: `cancelOrder(order, { reason, refund })`. No two
  positional parameters share a type, so that a swap at the call fails to compile.
- **Applicability:**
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
  cannot swap unseen, and any caller holding the value can call it.
- **Tier:** strict, outside test code: no two positional parameters of one type that can swap
  unseen; form: the two-positional limit, the options object, the smallest whole value, and the
  whole rule in test code, which writes no data a system keeps

### composed-function-states-its-type
- **Subject:** the type of a function, or of a service's method, that another module composes.
- **Requirement:** it is stated in full in its declaration, its failure and requirement types too
  where the type carries them.
- **Applicability:** a helper used inside its own module stays inferred, and so does a function
  whose type another API checks where it is registered.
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

### variation-by-a-closed-key-is-a-total-table
- **Subject:** behaviour or a value that varies by a key from a closed set (a stage, a status, a
  kind, a mode), the codebase's own or a library's.
- **Requirement:** a table keyed by the set's literal union and checked total by the type checker:
  a literal checked against a record of the union (`as const satisfies Record<Stage, Row>`), or an
  object literal indexed at once by a value of the union (`{ draft: a, sent: b }[invoice.status]`);
  never a map built from entries whose keys widen to a string. Its rows are typed in full; what
  varies sits in the row (a level, a limit, a function the row holds), never in a choice the code
  makes between two calls, a branch on one member, or a chain of `if`s on the key.
- **Applicability:** only where a closed key selects the variant.
  - A branch on one member (`if (mode === 'x')`, a ternary, a predicate `kind === 'x'`) is a
    choice on the key: every other member, a new one included, takes the other side unseen. A
    match with an arm per member of a literal key, even one a library checks exhaustive, is a
    choice between calls too: its arms are the table's rows. A match over a tagged union's
    variants whose arms are one object keyed by the tags and checked total, each arm reading its
    own variant's fields (which one row type cannot give), is such a table. A test that picks the
    items of one member out of a collection (a find, a filter) selects data, not behaviour, and
    is outside this rule.
  - A table read at one place, whose rows are values that place picks, may be an object literal
    indexed at once by the union; a table read in two places or more, or one whose rows are
    functions, is a named constant checked against a record of the union.
  - A key whose set is open (any name a user or a deploy chooses), and a step each caller writes
    for itself over open data, are outside this rule.
- **Purpose:** a new key fails the type check until its row exists, and so does a wrong name;
  without the table it falls to a default or to the other side of a branch, and runs the wrong
  behaviour unseen.
- **Tier:** strict: a new key fails the type check, never falls to a default or to the other side
  of a branch; form: which total form, and the rows' layout
