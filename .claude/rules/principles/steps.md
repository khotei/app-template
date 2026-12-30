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

# Steps: in run order, plumbing on its step, a step used once in its flow

### flow-reads-in-run-order
- **Subject:** a flow: a function made of steps, a step being one call whose result later code
  reads.
- **Requirement:** its steps read in the order they run, never inside out: no call takes as its
  subject the result of a call that does work or can fail (`ship(getOne(id))`), no ternary nests
  in another; where later steps read several earlier values, one step a line with its value named.
  A case the flow refuses, answers at once with a ready value, or has nothing to do in, found before
  its first write or call to an outside service, leaves by an early return
  (`if (!isOpen(order)) return`), or by yielding the check that fails with it. From that call on,
  steps that run only under a condition stand inside its `if` (`if (isOpen(order)) { … }`), never
  after a bare `return` on its opposite, a comment in the block saying why they hang on it where the
  code does not.
- **Applicability:**
  - A one-step transformation is one expression.
  - What serves a step without being logic is no step.
  - A value read by one call or by one returned value alone may be computed inside it
    (`orders.update(OrderFactory.moveToShipped(order), where)`,
    `return { order, invoice: yield* invoices.create(order) }`); the call's subject, the value it
    acts on, never is, unless it is a pure function's value, one that does no work and cannot fail
    (`archive.download(InvoiceKey.build(id))`); nor is a `yield*` that is itself an argument of a
    call, an assertion apart (`Option.some(yield* findOrder)`).
  - An assertion is no step of the flow it checks: the value it checks may be read and shaped
    inside its arguments.
- **Purpose:** the code reads top to bottom as it runs, a step a line, and a block shows which steps
  hang on a condition, which a bare `return` midway leaves the reader to find; a case with nothing
  to do is gone in one line before the work starts.
- **Tier:** form

### plumbing-sits-on-the-step-it-serves
- **Subject:** plumbing, what serves a step without being business logic (encoding, decoding,
  error mapping that re-types a failure without settling it, logging, retries, timeouts, a
  transaction, tracing), and any flow it could be written into.
- **Requirement:** it is attached to the step it serves, or to the function as a whole when it
  serves the whole result; never a wrapper call around the step (`withRetry(charge(order))`), never
  a branch in the logic (`if (failed) return die(…)`).
- **Applicability:**
  - A call whose result later steps read is a step, not plumbing, even when it decodes; the same
    call over the function's whole result is plumbing on the function.
  - A group of steps that one plumbing serves whole is one expression with that plumbing on it.
- **Purpose:** the logic reads as its steps, and what serves one step is found on that step.
- **Tier:** form

### step-used-once-stays-in-its-flow
- **Subject:** where a step of a flow is written.
- **Requirement:** a step used once stays with the flow that orders it: statements in its body, a
  named function expression in its pipeline (`pipe(lines, function buildTotals(lines) { … })`), or
  an unexported declaration in the same file, in the scope that holds the flow or at the file's top
  level (a function, or a constant that holds the step as a value), named for what the step does.
  A step used in two places becomes a declaration; a pure one called from a second file, its
  callers in one part, is made once in a file named for its subject, in the folder of the callers
  that the others may import, never in a file or folder named for being shared (`utils`,
  `helpers`, `common`). A single call of a library's function that holds no value of its own
  (`Option.some(x)`) is no such step and is written at each call.
- **Applicability:**
  - A piece of a business rule is not covered here: where it sits, however few its callers, is
    the business rules' matter.
  - A step that carries plumbing of its own region (interruptibility, a transaction) may be
    declared apart, however few its callers, or stay in its flow.
  - A recovery a flow makes over the record it stored, at its tail or at the step whose failure
    it catches, is no step of it: it is written at its catch or declared apart and called from
    there.
- **Purpose:** the flow reads whole, without a jump to a distant name used once.
- **Tier:** form
