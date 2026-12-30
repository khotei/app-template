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

# Simplicity: the plainest unit, one source per fact, only what is asked

### minimal-inside-each-unit
- **Subject:** any change or plan that simplifies, removes, folds or merges a unit, or chooses
  between variants of one design.
- **Requirement:** "minimal" means the plainest form, judged inside each unit: the fewest concepts
  (a library's function that names the shape it handles counts as one concept, as the
  hand-written form it replaces does), the flattest nesting (steps inside the `if` they hang
  on are none to flatten), each step's input in plain sight, a complication's cause removed rather
  than moved, and no dead code. Never fewer lines, callers or names: a fold of a unit into its
  caller or the unit below, a merge of two units or a dropped pass-through is proposed to the
  codebase's owner, naming the purpose each unit holds and where it lives afterwards, never made
  in passing.
- **Applicability:**
  - Dead code is code, a field, an error or a type that no production path, caller of the API or
    operator reads and no published interface offers on purpose. It goes with its tests and
    doubles, without a proposal. A name an interface offers for callers to list (one plumbing
    function of a preset) is published on purpose, not dead code; so is a double a test takes,
    declared beside the unit it stands in for as a variant of its construction.
  - Copies of one definition that differ only in a value hold no purpose of their own: merging
    them into one unit over that value needs no proposal.
  - A unit holds a purpose when, removed in thought, its purpose would reappear in a caller, or
    when it owns what its callers go through, however short or rarely called it is.
  - A longer but plainer form is no cost.
- **Purpose:** a count says nothing of the purpose a unit holds, and a fold edits a tested unit for
  a purpose not its own; whether two units hold one purpose is the owner's judgement, while the
  plainest body is the writer's.
- **Tier:** strict: a fold, a merge or a dropped pass-through is proposed to the owner, never made
  in passing; form: the plainest body, and dead code removed

### one-source-per-fact
- **Subject:** a value, a formula, a business rule or a piece of wiring that more than one place
  needs (a limit, a URL's form, a route's pattern, a list of statuses), wherever a literal or a
  formula is written.
- **Requirement:** it has one definition, which every other place reads, derives from or calls;
  before a literal or a formula is written, an existing definition is searched for.
- **Applicability:**
  - A copy is a place that must change when its source changes. Two definitions that only look
    alike, each changed for its own reason, are two facts. Reusing another definition's schema for
    a value both hold is reading the one definition.
  - Where the dependency order keeps a reader from the source, a fact that holds no business rule
    (a route's form, a key's name, a port's number) moves to a shared part below every reader,
    which all of them import, even where that part otherwise knows none of them. A fact of the
    domain stays in its module, and a reader the order keeps below the module keeps its own copy;
    so does a reader that cannot import the source at all (a file in another language, a tool's
    configuration, a library's value it does not export).
  - Such a copy in code the product runs is compared with its source by a test (the same values
    accepted and refused), unless the reader's type check, or a decode by the source's own
    definition on the way between them, refuses every difference; a copy in a tool's
    configuration, a script, a Makefile or a doc needs no such test. A check that runs only
    later, on a value the copy has already let through or refused, is no such comparison.
  - Unlike that later check, a copy of a pattern a library keeps unexported needs no comparing
    test where every drift shows as a refusal at the first run: the library's of a value the
    copy let through, or the copy's own of a value the library would take.
  - A storage constraint that backs a model's rule is no copy, and no test compares it with the
    model's rule; what the storage must declare is outside this rule.
  - A variant built for another host from other inputs is no copy.
  - Each flow may write its own recovery over the record it stored (a refused send that fails
    it), the move the recovery applies defined once.
  - A test's expected value is no copy: a test states by value the outputs it expects, so a
    changed source fails it.
- **Purpose:** each copy is one more place to keep in step, and copies drift; a fact kept in one
  place changes in one place, and a copy the product's code cannot avoid is caught by its
  comparison.
- **Tier:** strict

### behaviour-only-as-asked
- **Subject:** any change or plan that adds behaviour: a timeout, a cap, a retry, a fallback, a
  default for an absent value, a check, an option, a handled edge case, a typed answer for a case.
- **Requirement:** a change adds only the behaviour its request names or a rule requires, and
  its plan or its message states for each addition what the system loses without it (a comment
  in the code does not count). An edge case found in code the same change wrote is first met by
  deleting the code that made it possible.
- **Applicability:** behaviour, not units: a unit that takes a purpose out of another, or wraps or
  composes one instead of editing it, adds no behaviour.
  - A value written for a case its author holds impossible, only to satisfy a type (a default in
    a destructuring, a `?? 0`, a fallback on a not-found), is behaviour all the same: it is what
    the code does if the case comes.
  - Whether an addition was asked is read from the change's request, plan and message; on code
    already accepted, from the message of the commit that added it and the request that message
    names.
  - A fix of a security hole, of a loss of stored data or of a name a deployed party reads counts
    as asked. A useful addition nobody asked for is proposed, never written.
- **Purpose:** the agent that writes and the agent that reviews weigh each addition against the
  same request, and behaviour nobody asked for is code nobody specified, tested or will keep.
- **Tier:** strict: no default, fallback, retry, cap or check that neither the request names nor a
  rule requires; form: how the plan or the message states what each addition saves
