---
paths:
  - "**/*.ts"
---

# Effect: style

Code reads top to bottom, grows by a row or a unit, not a branch
([composition.md](../design/composition.md)). How steps are composed: [composing.md](composing.md),
[callbacks.md](callbacks.md); where failures are handled: [errors-and-logs.md](errors-and-logs.md).

## Signatures

### parameters-positional-up-to-two
- **Subject:** a function's parameters.
- **Requirement:** up to two stay positional (`shipOrder(order, carrier)`); a third, or a boolean,
  moves into one trailing object after the subject:
  `cancelOrder(order, { reason, cause, refund })`.
- **Applicability:** more stay positional only where branded types tell them apart
  (`placeOrder(userId, cartId, input)`).
- **Purpose:** a call reads without its signature, and two arguments of one type cannot swap
  unseen.

### smallest-whole-value
- **Subject:** what a function takes.
- **Requirement:** the smallest whole value that holds what it reads (the nested record, not its
  holder) and nothing another argument holds; an options object is destructured where it is
  taken.
- **Purpose:** the signature says what the function reads, and any caller holding that value can
  call it.

### builder-for-a-rule-of-its-own
- **Subject:** a builder, and a create that copies fields.
- **Requirement:** a builder exists for a rule of its own, never to call `new <Model>(…)` alone;
  it spreads what it copies as one `Pick` and sets its own. A create passes the fields it copies
  under their own names as one `Struct.pick`, spread beside any it sets; a renamed field
  (`orderId: order.id`) is set by hand.
- **Purpose:** a default is the schema's (`withConstructorDefault`), so a builder that only
  constructs adds a name and no rule.

## Control flow

### generator-stays-flat
- **Subject:** a generator's body.
- **Requirement:** flat: guard clauses, no nested ternary, one `yield*` per step, its value
  named, never a lone `flatMap` piped on one. A blank line separates its paragraphs (the services
  it reads, the reads, the checks, the writes, the result); a body of at most three statements
  stays unbroken.
- **Purpose:** the flow reads top to bottom, a step a line.

### option-read-by-its-combinators
- **Subject:** how an `Option` is read.
- **Requirement:** by its combinators; a generator may return early on `Option.isSome`/`isNone`.
- **Purpose:** a combinator handles both cases in one expression, and no branch unwraps by hand.

### effect-per-element-is-for-each
- **Subject:** an effect per element.
- **Requirement:** `Effect.forEach` (`{ discard: true }` when nothing is returned); `for … of`
  around `yield*` only for an early exit.
- **Purpose:** the call names the loop's concurrency and what it returns.

### check-is-filter-or-fail
- **Subject:** a check on an effect's result.
- **Requirement:** `Effect.filterOrFail` over a named predicate, called in a lambda
  ([callbacks.md](callbacks.md#callback-is-a-lambda)), which also holds its negation
  (`(order) => !OrderState.isShipped(order)`); a predicate built from two uses `Predicate.and`,
  not an inline `&&`.
- **Purpose:** the predicate's name says the rule, and its pieces are tested alone.

### rule-by-key-indexes-a-table
- **Subject:** a rule that varies by a key (a stage, a reason, a kind).
- **Requirement:** it indexes a table `as const satisfies Record<Key, …>`, never a predicate
  parameter or a chain of `if`s. A table of effects names its rows' `E` and `R`, never `unknown`.
  A varying value is data (`Effect.logWithLevel(level)`), not a choice of two functions. A read by
  a name the code defines (a queue's, a mode) is total: keyed by the names' literal union, built
  from the list that defines them, never by `Record.fromEntries`, whose keys widen to `string`; a
  name from outside is decoded once at the entry (`Config.Literals` over that union). `make lint`
  flags a lookup piped into `Effect.orDie`.
- **Purpose:** a new key fails typecheck until its row exists, a wrong name too; a wrong setting
  fails at start, naming the allowed names.
