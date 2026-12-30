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

# Units: one purpose, a wrap or a composed unit, a variant as a value

### unit-keeps-one-purpose
- **Subject:** any unit a change adds or edits. A unit is a function, a business rule, a service
  or a use case; its purpose is what it is for, a check that every call of its operation must pass
  included, whatever the check reads.
- **Requirement:** it holds exactly one purpose. A fix, or more of that same purpose (one more
  field of its model, one more filter of its read, a write of its own records it lacked), edits
  it; behaviour of another purpose arrives as a new unit around or over it; a new unit that would
  only forward to another, owning nothing, is not made.
- **Applicability:** every unit a team writes and extends.
  - A unit owns what its callers go through: a kind of record, the making of a stored record's
    model, a published surface that keeps inner units out of its callers' reach, a seam a test or a
    host replaces. Such a unit has a purpose even when its methods only forward.
  - How plain a unit's body is, and whether two existing units become one, are not judged here.
  - Where a new unit of another purpose goes (around the old one, or over it) is not decided here.
- **Purpose:** a fix lands in one place and its tests stay its own; a new purpose leaves the tested
  unit and its callers as they were; each interface stays deep, much behaviour behind few methods.
- **Tier:** form

### wrap-or-compose-by-who-needs-it
- **Subject:** a unit that adds behaviour to an existing one, and every operation of a unit that
  gets such behaviour.
- **Requirement:** where every holder must get the behaviour (an audit, a retry, a meter on each
  call), it is a wrap: a unit of the same interface installed where the old one is provided, so
  no holder reaches the old one without it; where an operation added later must get the behaviour
  too (a meter on each call), the wrap implements every operation of the interface by name and
  forwards none implicitly. Where only some callers need it, it is a composed unit: a new unit
  over the old one, named for what it adds, while the other callers keep the old one.
- **Applicability:** behaviour that is not the unit's own purpose.
  - Behaviour that is the unit's own purpose is outside this rule, even when every holder needs
    it: a check every call of the operation must pass (of the record it acts on, of a total over
    other records such as a quota or a budget, of another module's answer) is a line of the
    operation; a check only some callers need stays a composed unit. A wrap of an application unit
    adds only what changes how each call runs, never whether it is allowed.
  - A refusal around a library's client, and a transport's pipeline that recognises or refuses the
    caller before any handler runs (a middleware), are outside this rule.
  - A wrap whose behaviour belongs to named operations only, so an operation added later needs
    none of it (an audit of a delete), may forward the others implicitly.
  - An order of calls over several units is a composed unit too.
  - Which constructions of the wrapped unit remain is not decided here.
- **Purpose:** what every holder must get cannot be forgotten by a caller, and an operation
  added to the interface later fails to compile in the wrap until the wrap says what it gets; a
  capability some callers want costs the others nothing.
- **Tier:** strict

```diff
- return { ...inner, charge }       // a `refund` added later goes unmetered
+ return { charge, refund }         // each operation states its meter
```

### variation-is-a-value
- **Subject:** a method's interface, when a caller needs a variant of what it already answers. A
  variant is another form of one thing, picked by a value or by a name.
- **Requirement:** the variant is a value the method takes (a filter field, an order, a page, a
  set of keys), never a method name per variant and never one read or delete per key. A different
  question (a count beside a list) is a method of its own, never a flag that switches one method
  between questions.
- **Applicability:** a method that already answers that kind of question. A new question of the
  same kind is a new field of its argument.
  - A write that sets other values on each record may read each by its key for its own write: the
    clause binds the read or the delete of a set a caller needs, not the read one write needs, nor
    whether one call writes a list.
  - Two makings of one model, each from a record of its own so that a wrong one fails to compile
    (`buildDraftInvoice(order)`, `buildCorrectedInvoice(rejected)`), are no variants of each other.
- **Purpose:** the interface stays deep: few methods to learn, one question each, and a new variant
  adds no name.
- **Tier:** form

```diff
- orders.selectManyByCustomerSortedByDate(customerId)
+ orders.select({ customerId }, { orderBy: 'placedAt' })
- orderIds.map((id) => orders.getOne(id))
+ orders.select({ id: orderIds })
```
