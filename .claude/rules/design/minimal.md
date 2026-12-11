---
paths:
  - "**/*.ts"
---

# Minimal means inside each unit

Where a change goes, and what a wrap and a composed unit are: [composition.md](composition.md).

### less-code-never-fewer-units
- **Subject:** what "minimal" counts.
- **Requirement:** less code in each unit and no dead code, never fewer units: a line count, a
  caller count or a count of names never folds a wrap or a composed unit into the one below, nor
  merges two units of different purposes.
- **Purpose:** a count says nothing of the purpose a unit holds, and a fold edits a tested unit
  for a purpose not its own.

### deletion-test
- **Subject:** whether a unit earns its place.
- **Requirement:** delete the unit in thought. Its purpose reappears in a caller, however few its
  callers and however short its body → it earns its place. Nothing reappears, and it owns nothing
  its callers go through (a model's records, a seam) → a pass-through: delete it, its callers
  taking the unit below.
- **Purpose:** the test weighs the purpose, which a caller count or a body's length cannot.

### variation-is-a-value
- **Subject:** a unit's interface, when a caller asks for something new.
- **Requirement:** a variation of a method's question is a value it already takes (a `where`
  field, a model field), never a new name; another purpose is a unit of its own (2 and 3 of
  [where a change goes](composition.md#where-a-change-goes)), never a method or an option
  stretched to hold it.
- **Purpose:** the interface stays deep: few methods for a caller to learn, one question each.

### tests-are-no-caller
- **Subject:** what only tests use.
- **Requirement:** it is no interface; delete it with its mapper, fake branch and test.
- **Purpose:** code no caller reaches is dead, whatever tests cover it.

### what-still-goes
- **Subject:** what a deletion still removes.
- **Requirement:** dead code; a pass-through; a copy per variant, which becomes one unit over the
  varying value. A deletion never moves a unit's added behaviour into the unit below.
- **Applicability:** a model's predicate or a value its service builds is no copy, however short
  or few its callers.
- **Purpose:** each of the three holds no purpose of its own, so nothing is lost with it.

### fold-is-the-owners-call
- **Subject:** a fold of a unit into another, or a merge of two.
- **Requirement:** it is the owner's call: its proposal names the purpose each unit holds and
  where it lives after.
- **Purpose:** whether two units hold one purpose is judgement, which the owner settles.

### one-definition-per-fact
- **Subject:** a value, a formula or a wiring that another file already holds: a name, a URL's
  form or a route, a stage's kind, a layer's provide.
- **Requirement:** one definition that every other place reads or derives (a route's pattern and
  rewrite built from its prefix). Before writing a literal or a formula, search the tree for it.
  A layer is provided once per graph. When readers sit at two depths, the outer site provides it,
  and the inner reader's provide nests inside that site. When an import guard keeps a reader from
  the one source, list the copies and the guard in a `Decision:` and ask.
- **Applicability:** a client's own layer per host (`layerFrom<Source>`,
  [layers.md](../effect/layers.md#layer-variant-is-a-static)) is no copy. Stages of one resource
  differ only in the values passed. A copy per variant goes as
  [what-still-goes](#what-still-goes) says.
- **Purpose:** each copy is one more place to keep in step, and copies drift. A layer listed twice
  still builds once per graph, but the reader cannot tell which site serves whom.
