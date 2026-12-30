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

# Choices: total over a closed set

### choice-over-a-closed-set-is-total
- **Subject:** behaviour or a value that varies by a case of a closed set: a key's literal (a
  stage, a status, a kind), a union's variants, an optional value's presence, a result's success
  or failure; the codebase's own set or a library's.
- **Requirement:** one choice names every case, and the type checker refuses it while a case lacks
  its arm; never a default arm, a branch on one case, or a chain of `if`s over the set.
  - Behaviour, an arm that calls something or reads its own case's fields, is a match with an arm
    per case, written at the choice (a label read from each variant's fields →
    `Order.match(order, { draft: …, sent: … })`).
  - A value, a row that holds data and calls nothing, is a table keyed by the set's literal union
    and checked total (`status === 'paid' ? 0 : fee` →
    `{ draft: fee, paid: 0, sent: fee }[status]`): a literal checked against a record of the union
    (`as const satisfies Record<Stage, Row>`), or an object literal indexed at once by a value of
    the union; never a map built from entries whose keys widen to a string.
  - An optional value or a result whose either side gives the value the flow goes on with is
    that type's own total match, an arm for each side.
- **Applicability:** wherever a closed set selects the variant.
  - A branch on one case (`if (order.status === 'draft')`, a ternary, a predicate
    `kind === 'x'`) and a test of membership in a subset are choices: every other case, a new one
    included, takes the other side unseen.
  - An `if` stands where one side of a choice of two (an optional's presence, a result's sides, a
    union's two variants) does nothing, or only leaves the flow (a refusal raised, an absence or a
    value returned), and the other goes on.
  - A condition over open data (a comparison, a flag computed from a count or read from a
    setting) is no closed set, and its two sides may branch (`if (open >= limit) … else …`); a
    flag that restates a case of the set (`order.isPaid` beside `order.status`) is a branch on
    that case.
  - A combinator of the type that handles both sides in one call (a lone default `??`, a map or a
    flat map that passes the other side on unchanged, a fold to one value) chooses nothing, and a
    ternary on a `null` a library returns is the language's form of that choice; a default for
    absence is a choice where it stands for a case (`Option.isSome(s) ? label(s.value) : 'none'`
    → `Option.match(s, { onNone: …, onSome: … })`).
  - A find or a filter that picks the items of one case out of a collection, a list of cases
    passed on as data, a test's assertion that a value is of one case, and a refinement that
    narrows a decoded value to the variants its caller or a policy names, its type read off those
    names (`Order.isAnyOf(statuses)`), each leaving every other case out or refused, choose
    nothing.
  - A table read in two places or more is a named constant; one read at one place may be indexed
    at once.
  - Behaviour over a plain key (`stage`, never a field that tells a union's variants apart) is a
    table checked total where one call fits every row, `table[stage](site)`, or each row runs as
    it is (an effect, a config): no row is called or run while the table is built, and the code
    that asks for a row calls or runs it. Where the cases need different arguments it stays a
    match, never rows that close over the flow's values to fit
    (`{ dev: () => preview(site), prod: () => publish(site, key) }[stage]()` → a match whose
    `prod` arm calls `publish(site, key)`).
  - A key whose set is open (any name a user or a deploy chooses) may end in a default arm; a step
    each caller writes for itself over open data is outside this rule.
- **Purpose:** a new case fails the type check until its arm or row exists, and so does a wrong
  name; without the total form it falls to a default or to the other side of a branch and runs
  the wrong behaviour unseen. One form per kind of choice leaves the writer and the reviewer
  nothing to differ on.
- **Tier:** strict: a choice over a closed set is total, never a default arm or a branch on one
  case but the `if` of a choice of two whose other side does nothing or leaves; form: match or
  table, the rows' layout.
