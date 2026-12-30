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

# Failures: the error channel, not-found, one tail, the failed record

### error-channel-holds-what-callers-settle
- **Subject:** a failure an operation can end in (a refused operation, a client's error, a stored
  value that no longer decodes), the site that raises it, and the declared error type of an
  operation a caller calls. A typed failure is one some caller settles; a defect is one none
  settles, which ends the work as a crash; to settle a failure is to turn it into an outcome (fail
  a record, answer a status, take another path).
- **Requirement:** the declared error type is exactly the typed failures the body raises.
  - A failure some caller settles is a typed failure, one flat class per distinct settlement,
    raised as it is after the call's own retries and never wrapped again: no new error of the
    codebase carries it as its cause or a field. A client's failure re-typed once at the edge
    where the code takes the client's answer is no wrap, nor is a unit's own failure raised where
    a call below it failed (a credential that finds no user becomes an unknown caller).
  - A failure no caller settles is a defect where it is read.
  - A failure is never an empty value that carries no reason. A failure some caller settles is
    never a `throw`; one no caller settles is not thrown either, but raised as a defect. The error
    type is never `unknown` or `any`, and a unit no caller answers (a message handler, a program's
    main) declares none.
- **Applicability:** every operation a caller calls, its raising sites and its declared type.
  - An answer that may be empty (a list, an optional a caller reads as an answer) is no failure at
    its source; an absence that fails its caller is outside this item.
  - One failure whose reason is a union of kinds from one source is right where the kinds share
    fields or behaviour and some caller handles them as one.
  - A wrap installed under its service's own name declares the failures it adds on the service's
    shared shape; the inner implementation's type is then wider than its body.
  - A throw in a program's entry, before its runtime starts, which ends it as the defect would, is
    outside this rule.
- **Purpose:** only a failure some branch reads is typed, a settled failure is never a defect
  retried forever, a refusal carries its reason to the caller and the log, and a new failure is a
  compile error at each caller that leaves it out.
- **Tier:** strict: a failure some caller settles is typed, never a defect, a `throw` or
  `unknown`; no failure is an empty value; form: a failure no caller settles raised as a defect
  rather than thrown (a throw there ends the work as the defect would), flat classes, no re-wrap,
  unions.

### not-found-is-a-value-below-its-reader
- **Subject:** an absence from a repository, a port or another data source, and the read that
  meets it.
- **Requirement:** a read whose absence is an answer returns it as a value (an empty option, an id
  left out of a list); a read of one named record whose absence fails its caller (a repository's
  `getOne`) raises one not-found failure that carries the record key of its read alone
  (`OrderNotFoundError { id }`), the same failure whichever record key it takes.
- **Applicability:** every read that can find nothing. One by a credential fails without the record
  key: the key would echo the credential into every log and failed record that carries the failure.
- **Purpose:** a read that names one record says what its absence means; a credential carried as the
  key would reach every log and failed record that carries the failure.
- **Tier:** strict: a not-found from a read by a credential never carries the credential; form:
  which read raises it, and the key it carries otherwise.

### failures-handled-once-in-a-tail
- **Subject:** where a flow settles its failures, and every step before that place. A tail is the
  end of a flow, where its failures are settled.
- **Requirement:** each failure is settled once, in the tail of the smallest flow that knows what
  it means for the outcome, beside the logic it ends, never mid-flow. A unit below the one that
  receives the transport fails what it owns (its record) and passes the failure on.
- **Applicability:** every flow that can fail.
  - A failure re-typed or logged on its way is not settled.
  - A failure whose transport answer is declared once, on the error or on the contract, passes
    through the handler as it is, and the transport's framework serves it.
  - A unit no caller answers settles each failure, or makes it a defect, in its own tail.
  - A failure whose meaning one step's outcome decides (a refused send failing its record) is
    settled on that step, the tail of the smallest flow; the flow goes on with the value it
    returns.
- **Purpose:** the main path reads as if nothing fails, with no branch around a failure, and each
  outcome has one place. A lower unit that swallows a failure reports as done work that failed (a
  send never made), and its caller cannot tell.
- **Tier:** strict: each failure settled once, by the flow that knows its meaning, and a lower
  unit fails what it owns and passes the failure on, never swallowing it; form: that the settling
  is written at the flow's tail, not mid-flow.

### failed-record-keeps-its-text
- **Subject:** a stored record of work that failed, and every shape of it the API serves.
- **Requirement:** the record keeps the full text of what ended it, for operators, and carries no
  code or tag beside that text until some reader branches on one. Every shape the API serves of it
  omits the text.
- **Applicability:** records that store a failure's outcome; not a log line, which carries the
  failure as it is. Which unit writes the failed status is outside this rule.
- **Purpose:** an operator reads the cause on the record, no caller of the API sees internal
  detail, and no field is kept in step that nothing reads.
- **Tier:** strict: the full text kept on the record, and omitted from every shape the API
  serves; form: no code or tag beside the text until a reader branches on one.
