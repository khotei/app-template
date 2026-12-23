### Shape

Revised at `3bd280fb8e` (`L2.72`), over the draft drawn at `82fa3e56c6` (`L2.64`), then revised
again at the same commit by the three reviews of that revision (§9). Every
`path:line` of code, rules and `CLAUDE.md` files below is read there by
`git show 3bd280fb8e:<path>` or `git grep -n … 3bd280fb8e`; no instruction file changed since the
draft (`git diff --stat 82fa3e56c6 3bd280fb8e -- .claude '*CLAUDE.md'`: empty) nor after it
(`git diff --quiet 3bd280fb8e HEAD -- .claude '*CLAUDE.md'`: exit 0). `lab.md` and `request.md`
are read from the working tree; a `Later` item is cited by its opening words in «», a `[D]` line
by its parts, as their line numbers move with each record. At HEAD (`6c35d4015f`, `L2.78`) the
code differs from `3bd280fb8e` by `L2.74` and `L2.75` (comments and tests) and `L2.77` (the
reply's step named `withRun`); by `git diff -U0 3bd280fb8e HEAD --
application/core/chat/use-cases`, the ask's lines move by +1 from `:68` and +4 from `:80`, the
retry's by +5 from `:51`, +4 from `:55` and +7 from `:63`, the reply's by +1 from `:69`.
The proposed rule and `CLAUDE.md` files are built as copies under the scratchpad
(`l3/proposed-v3/`, by `l3/build_v3.py`: the draft's copies in `l3/proposed/` and
`git show 3bd280fb8e:<file>`, the first revision's edits, then this one's), and every count below
is `wc -l` of those copies.

**What L3 does.**
- Rules: 43 rules change: 6 rewritten (4 of them renamed), 3 added, 34 edited in a clause, an
  Applicability line or an example; none removed (`l3/count_blocks.py proposed-v3`, a block diff
  of the copies against `3bd280fb8e`). Two move to new files of the same six globs, as their old
  files would pass 120 lines: `choice-over-a-closed-set-is-total` to `principles/choices.md` and
  `argument-shapes-derive-from-the-model` to `principles/arguments.md`.
- Of them, 16 changed since the draft, for the owner's decisions of parts 165 to 187 (B1, B3,
  B4, B6, B11, B14, C2, F4, K1 to K5), and the draft's B10 is folded into B1: the limits as a
  line of the use case, the recovery written in each use case, a value made where it decides a
  rule, the union's form, a shared step's place, a schema in its group, an interruptible step
  before the first write, a provider's answer as no model. 18 changed since the first revision,
  by its three reviews (§9), 2 of them a rewrap only.
- Examples: 16 example lines in 7 rule files swap the dropped roles (`OrderStore`,
  `OrderAggregator`, `OrderMove`) for `OrderRepository`, `PlaceOrderUseCase`, `OrderFactory`
  (`git grep -n 'OrderStore\|OrderAggregator\|OrderMove\|order-store' 3bd280fb8e -- .claude`: 16
  lines in 7 files; none in the copies); the layers' quota wrap becomes a meter's wrap
  (`layerMetered`), as no limit is a wrap any more.
- `CLAUDE.md`: the root's 4 bullets rewritten in place (120 → 120); `application/CLAUDE.md`
  rewritten in place (104 → 120); its two chat-only bullets move to a new
  `application/core/chat/CLAUDE.md` (7); `kernel/CLAUDE.md` one bullet rewritten (41 → 41).
- Knowledge: the glossary (17 entries), `architecture.md` (the DDD map, a use case's
  section, the module's steps), `tooling.md`, `ai.md`, `database.md`, the README tiles, and the
  links to `one-owner-per-record`, the one renamed id linked from outside its rule (D16).
- Code: one pass over chat, 12 places in 9 rounds of one commit each, 5 of them hanging on an
  answer (round 2 on Q1 and D30, 3 on D9, which runs only with D9 (A), 7 on D15, 8 on D6, 9 on
  D1); then, after the owner's "the code is good" (the lab's No-go; Q2), 6 commits of rules,
  instruction files and docs. No name or signature of chat's root entry or its `/domain` changes;
  the Run recorder the `/testing` entry re-exports takes round 4's required `status`, which no
  file outside chat names.
- Left for L4 (part 193, in this lab): usage, user, identity and what lies outside the modules
  brought to these rules (Stores, entities, `services/facade/`, 9 checks as `Effect.fnUntraced`,
  a price write that returns nothing, `setColumns`, a `WhereOf` kernel type to write, usage's two
  toggles), each a `Later` line (§7).
- Left past the lab (the roadmap's): a message's text and `Nanousd` as branded schemas, the
  kernel's `RunUsage` counts as `Schema.Int`, the three toggles as one `ConfigToggle`, the folders
  named for being shared.

`Already there:` the code at `3bd280fb8e` holds every form these rules write down for chat: unions
by status over one spread fields object, a never-filled column `SchemaField.Never`
(`packages/schema/schema-field.ts:11-16`; `domain/run/run.model.ts:78-86`), each union tagged by
`SchemaUnion.toTagged` (`packages/schema/schema-union.ts:12-22`; `run.model.ts:114-120`,
`domain/message/message.model.ts:50-52`); moves typed from their variant
(`domain/run/run-factory.ts:41-52`); checks as `Result` (`domain/chat/chat-ask.ts`,
`chat-retry.ts`, `domain/run/run-policy.ts:8`); repositories that answer models
(`infra/data/run.repository.ts:55-72`); use cases that read and check before their transaction,
with the limits as a line between (`use-cases/ask-message.use-case.ts:73-76`,
`retry-message.use-case.ts:52-56`), each recovering its own refused send (`ask:80-88`,
`retry:63-71`); the reply's Run in one step, `withStartedRun` (`reply-to-message.use-case.ts:70-92`,
named `withRun` since `L2.77`, [D] parts 197 to 200; this Shape calls it `withRun`). The rules
still describe the forms L2 replaced. `Decisions:` §5.

#### 2. The changes

Each block: the decision it writes down, its home, the text today and the text proposed. A home is
a rule where the line is a principle or an idiom, a `CLAUDE.md` line where it is a fact of this
project (`line-sits-in-its-layer`). Every edit replaces its line; nothing stands beside an old one.
A block new or rewritten since the draft says which existing rule it could have been an
Applicability of, and why it is not.

##### A. A choice over a closed set is total (request parts 114, 128, 157, 158)

**A1. `variation-by-a-closed-key-is-a-total-table` → `choice-over-a-closed-set-is-total`,** moved
to a new `principles/choices.md` (heading "# Choices: total over a closed set"; `paths:` the six
`*.ts` globs of `principles/functions.md:2-8`). Decision: "match over Option, Result and unions"
(157), the early-return boundary as the owner took it (158: "an `if` with an early return stays
where one side only leaves"; [D] parts 136 to 138 and 157, 158), "enable it everywhere… force it"
(114). Home: a principle (true of any typed language); Effect's names go to A2. End: the rule
changed. Today `principles/functions.md:81-108` (table only; a match over a literal key counted
as a "choice between calls"); functions.md loses the block and its heading's "total tables"
(108 → 79). Proposed, whole (46 lines):

```md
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
    `{ draft: fee, sent: fee, paid: 0 }[status]`): a literal checked against a record of the union
    (`as const satisfies Record<Stage, Row>`), or an object literal indexed at once by a value of
    the union; never a map built from entries whose keys widen to a string.
  - An optional value or a result whose either side gives the value the flow goes on with is
    that type's own total match, an arm for each side.
- **Applicability:** wherever a closed set selects the variant.
  - A branch on one case (`if (order.status === 'draft')`, a ternary, a predicate
    `kind === 'x'`) and a test of membership in a subset are choices: every other case, a new one
    included, takes the other side unseen.
  - An `if` with an early return stands where one side of a choice of two (an optional's
    presence, a result's sides, a union's two variants) only leaves the flow (a refusal raised,
    an absence or a value returned) and the other goes on.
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
    narrows a decoded value to the variants its caller named (`Order.isAnyOf(statuses)`), each
    failing on every other case, choose nothing.
  - A table read in two places or more is a named constant; one read at one place may be indexed
    at once.
  - A key whose set is open (any name a user or a deploy chooses) may end in a default arm; a step
    each caller writes for itself over open data is outside this rule.
- **Purpose:** a new case fails the type check until its arm or row exists, and so does a wrong
  name; without the total form it falls to a default or to the other side of a branch and runs
  the wrong behaviour unseen. One form per kind of choice leaves the writer and the reviewer
  nothing to differ on.
- **Tier:** strict: a choice over a closed set is total, never a default arm or a branch on one
  case but the early return of a choice of two; form: match or table, the rows' layout.
```

Read two ways: "behaviour or value", settled by the two `wrong → right` arrows in the Requirement's
items; the line between them is E1 and E2 (§6). Dropped on purpose: "a function the row holds"
(today's `:88`) and "or one whose rows are functions" (`:100-101`): a row that calls is
behaviour, a match. The early return over a union's two variants stands, as parts 114, 157 and
158 answered (D11). Since the first revision: "a boolean" leaves the early return's list, and an
item says that a condition over open data (a comparison, a flag computed from a count or read
from a setting) is no closed set, while a flag that restates a case of the set is a branch on that
case, so `effect/modules.md`'s "a choice of three arms or more over conditions `Match`" and this
rule read one way on a two-way condition (rules-for-rules F11). It holds `if (active >= limit)`
(`domain/run-limit/run-limit-policy.ts:10-17`) as it stands, and round 9's
`'USER_ACTIVE_RUNS_LIMIT' in env ? … : …` stays a branch over a union's shapes.

**A2. `effect-module-for-the-shape`.** Home: the Effect idiom of A1 and C1 (`effect/modules.md`,
the six globs). End: the rule changed (99 → 107). Four edits, each in place, and no other line (a `diff` of the
copy against `3bd280fb8e` shows these four hunks and C1's):
- `:28-29` "a choice over a tagged union's variants `Match.valueTags`, whose arms, keyed by tag,
  the library checks total; a choice of three arms or more over conditions `Match`;" →

  ```md
      a total choice of behaviour over a closed set: over a `Data.taggedEnum`'s value its `$match`,
      over another `_tag` union `Match.valueTags`; over another discriminator the union's own
      `match` that `Schema.toTaggedUnion` adds, else `Match.discriminatorsExhaustive`; over a
      literal `Match.value` with a `Match.when` per literal and `Match.exhaustive`; over an
      `Option` or a `Result` `Option.match`, `Result.match` (`Match.orElse`, `Match.orElseAbsurd`,
      `Match.option`, `Match.result`, a union's `matchOrElse` and a `Match.not` arm are the
      library's default arms); a choice of three arms or more over conditions `Match`; sorting and
  ```

  The ban on a default arm stays in A1 alone; this clause names the library's forms.
- `:39-40` "a check on a piped effect's result `Effect.filterOrFail` over a named predicate
  (`(order) => !OrderPolicy.isShipped(order)`);" → "a refusal of the domain on a piped effect's
  result `Effect.flatMap` into `Effect.fromResult` of the check, and a check of open data (an
  outside answer, a row count) `Effect.filterOrFail` over a named predicate
  (`(page) => Arr.isArrayNonEmpty(page.items)`);".
- `:58-59` ("A choice by a literal of a closed set (a status, a stage) is no `Match`: the literal
  selects a row of a table keyed by the set.") is deleted: A1 sends behaviour to a match.
- `:65-66` "A generator returns early on `Option.isSome` or `Option.isNone`, and a condition its
  body tests ends it by an early return, not by `filterOrFail`." → "A generator leaves early on
  `Option.isNone` or `Option.isSome` where that side only leaves, and a condition over open data
  that only leaves ends it by an early return, not by `filterOrFail`."

`:20` ("an `Option` read by its combinators") and `:48` ("A lone default stays `??`; a branch on a
`null` that a library returns stays a ternary") stay: A1's combinator item names both cases as
choosing nothing (N4). Library facts, read at the pin (`repos/effect/packages/effect/src`):
`Match.ts` `value:447`, `valueTags:481`, `when:676`, `discriminatorsExhaustive:1135`,
`not:1523`, `orElse:2201`, `orElseAbsurd:2254`, `result:2297`, `option:2347`,
`exhaustive:2386`; `Data.ts:365` (`$match`, "data-last or data-first"); `Schema.ts`
`toTaggedUnion` returning `Object.assign(self, { tag, cases, discriminants, isAnyOf, guards,
match, matchOrElse })` (`:6514`); `Effect.ts` `fromResult:1964`, `filterOrFail:5658`;
`Array.ts` `isArrayNonEmpty:905`.

**A3. `invariant-lives-in-the-schema`, the subset.** A subset tested on a value is a choice (A1),
and a subset of a union's variants is B4's. Today `effect/schemas.md:21-22`: "a subset tested on a
value is `.pick([...])` of it, tested with `Schema.is(Subset)`;" → "a subset named in the code is
`.pick([...])` of it, and a subset of a union's variants, whose discriminator no `Literals`
declares, is outside this clause;". No production code uses `Schema.is` on a subset (`git grep -n
'Schema.is(' 3bd280fb8e -- application apps kernel packages runtime scripts ':!**/__tests__/**'`:
`isQueryError`, `isUuidV7`, `scripts/worktree/worktree-policy.ts:18`, none a subset). The Run's
statuses are declared by no `Literals` (`git grep -n "Literals(" 3bd280fb8e --
application/core/chat`: none).

Cut: a "flat generator" line from the surveys; `effect-generator-form` (`effect/functions.md:67`)
and `flow-reads-in-run-order` (`principles/steps.md:13`) already hold it.

##### B. The DDD building blocks (parts 119, 132, 134; since the draft 165, 169, 172, 177, 180)

**B1. `business-rule-is-pure`, rewritten.** Decision 132 (the five recommendations), 134 (a
domain service is a pure group over two or more models; [D] parts 130, 134), and since the draft
[D] parts 165, 177: "the domain makes a value only where making it decides a rule (a refusal, a
status set or moved, a value none of its inputs holds, a choice between outcomes); any other is
written at its call", "complex" meaning "decides a rule". Home: the principle where "business
rule" is defined (`principles/business-rules.md`). End: the rule changed ("record owner" goes; the
definition of a domain service joins its Subject; "for a move" goes, as B2 types a move from its
variant; the value line joins its Applicability, D18). Today `principles/business-rules.md:13-34`.
Proposed, whole:

```md
### business-rule-is-pure
- **Subject:** a business rule (a check that refuses, a choice between outcomes, a cost, a status
  move, a state), a rule group over two or more models owned by none of them (a domain service,
  its functions statics, no service of the context), and any unit that could hold one: a
  repository, a model, a handler, a use case. A state is what a record's values say of it,
  derived on read and never stored.
- **Requirement:** a business rule is a pure function of the values passed in (the time and ids
  included), typed over the fields it reads (a pick of them, or the variant of a union it acts
  on), never the model's class where one of those serves, and built from small pieces of one
  condition or one step each. It sits in a group named for its kind, which the model never
  imports, however few its callers: a piece other code calls is exported from the group, a piece
  only the group calls is an unexported function beside it. The unit that writes reads what the
  rule needs, calls it and writes; the repository and the model hold no rule, and a rule group
  over several models reads nothing.
- **Applicability:** the domain's decisions. Storage's own constraints (a column type, a check, a
  unique index), formatting and wiring are no business rules. A stored lifecycle field is a
  status, never a state. Where a group's file sits is outside this rule.
  - Making a value decides a rule where it refuses, sets or moves a status, computes by a rule of
    the domain a value none of its inputs holds (a total, a price), or chooses between outcomes;
    a value made otherwise (copied, picked, wrapped in its field's type, or converted to another
    unit: `toCents(amount)`) is no rule and is made by its caller as any other step
    (`OrderFactory.note(text)` → `{ note: Option.some(text) }`).
- **Purpose:** a pure piece is tested with plain values and no setup, and a new rule combines
  tested pieces; a rule changes in its group and in the unit that calls it, never in the
  repository, and any plain value with those fields can be passed to it. A rule held in a handler
  is skipped by every other caller, and one held in the repository or the model binds every write
  of the record, those it does not govern included.
- **Tier:** strict: a rule is a pure function in its module's group, never in the repository, the
  model or a handler; form: a pick or a variant, the pieces' size, the group's name and where an
  unexported piece sits.
```

The value line is an item of this rule, not the draft's B10 block (`stored-value-made-by-the-
domain`): what makes a value a business rule is this rule's Subject, so a block of its own would
state the same requirement twice (`one-home-per-requirement`). It answers the draft's Q1 as A, on
the owner's words; Q1-B's named mapper in the domain is replaced by part 180's shared step (D24).
A where that carries a rule (the title's `title: Option.none()`, `title-chat.use-case.ts:57`)
stays its caller's, as the guard of `concurrent-rule-is-a-guard-in-the-write`
(`principles/writes.md:62-64`), so no line is added for it. "Made by its caller as any other step"
leaves a value two files reshape alike to D24's shared step. The folder of a group over several
models is not repeated here: `files-sit-with-what-changes-with-them` (`principles/modules.md`)
already places "a file that serves several models … with the most specific model its name starts
with". The file's heading becomes "# Business rules: pure functions, typed status moves, unions by
status" (50 → 80 with B2 and B3). Since the first revision: the value item computes "by a rule of
the domain" and names a conversion of a value's unit (`toCents(amount)`) as no rule, so E15's
shared step reads one way (rules-for-rules F10); the domain service is named by its kind, "a rule
group over two or more models owned by none of them (a domain service, its functions statics, no
service of the context)", and the Requirement's "a domain service reads nothing" becomes "a rule
group over several models reads nothing", so "service" keeps the one sense the root gives it
(rules-for-rules F18).

**B2. `status-move-is-a-checked-transition` → `status-move-is-a-typed-function`.** Decision 132;
the word "move" stays ([D] parts 86 to 89: "a status change stays a 'move'"; D10).
The code: `RunFactory.start(queued: QueuedRun): StartedRun` (`domain/run/run-factory.ts:41`),
`complete`, `fail(active: ActiveRun, …)` (`:51`, one function for two moves to `failed`); no
table of moves exists in chat. End: the rule changed. Today `principles/business-rules.md:36-50`.
Proposed, whole:

```md
### status-move-is-a-typed-function
- **Subject:** a change of a record's status, and the write that stores it. A status is a stored
  lifecycle field with a closed set of moves; a move is one allowed change from one status to the
  next, an arrow of the life cycle; a refusal is a typed failure a user can reach, from a check
  before a write.
- **Requirement:** each move is one pure function that takes the record as the variant it leaves,
  or as the union of the variants whose moves share one target
  (`cancel(open: DraftOrder | SentOrder): CancelledOrder`), and returns the variant it reaches,
  so a move from a status the set does not allow fails to compile. The write that stores it takes
  the move's result and sets nothing the move did not return. A refusal a user can reach is a
  check of its own before the move, failing with a typed failure named for what refuses
  (`OrderShippedError`), and handing back the record narrowed to the variant the move takes.
- **Applicability:** a status field with a closed set of moves, on a record typed as a union by
  that status; other decisions are plain business rules. A record whose fields do not differ by
  status, and so is no union, keeps its status as a field, and its change is a plain rule.
- **Purpose:** a caller holds the record in the status it read, so a move from another status is
  a type error, not a defect found in a run; a user's refusal gets a typed answer instead of a
  crash.
- **Tier:** strict: a move typed from its variant, the write taking its result, a refusal a user
  can reach typed; form: the refusal's name.
```

The guard (the write's where holding the status read) is `concurrent-rule-is-a-guard-in-the-write`
alone (`principles/writes.md:62-64`), so B2 states nothing of the where. That the write's set is
the move's result and its where the record's own key is held by review, which ends Later
«`RunRepository.update` takes any `Run` under any id and guard» as B2's Requirement sentence.

**B3. New: `fields-by-status-are-a-union`** in `principles/business-rules.md` (same scope).
Decision 132; its wording since the draft follows [D] parts 183 to 187: the owner turned down
`NotExists` and `Exclude` because "the key and the column stay", so a field a status never fills is
"kept", not removed. Home: a principle (any typed language). Proposed, whole:

```md
### fields-by-status-are-a-union
- **Subject:** a model whose fields differ by its status: a field one status fills and another
  leaves empty, or one whose kind of value changes with it.
- **Requirement:** the model is a union of one variant per status, discriminated by the status,
  each variant declaring the fields its status holds as present and keeping every other field as
  one that never holds a value; never one record whose fields are each optional and whose status
  says which are filled.
- **Applicability:** a model with a status field, stored or decoded into the domain; a schema of
  the wire, whose variant leaves out a key its status never fills, is outside this rule. A field
  every status holds alike is declared once and shared by every variant. How a choice over the
  variants is written is outside this rule.
- **Purpose:** a reader of a variant gets its fields present without a check, a status that should
  fill a field cannot be built without it, and a new status fails the type check at every choice
  over the variants.
- **Tier:** strict: one variant per status, a field its status never fills kept, holding no value;
  form: how the shared fields are declared.
```

Since the first revision (decisions F9): the Applicability is a model, stored or decoded into the
domain, and leaves a schema of the wire by its kind, as the owner kept a Run's wire variants
without a key their status never fills (parts 34, 35, 46) and a flat record of nullable fields as
the wire's other whole form (part 44).

**B4. `effect-model-variants`, a union's form, rewritten since the draft.** Decision: [D] parts
172, 177, 178 ("the Run's model stays a class per status over one spread fields object", "one
helper builds a tagged union of models": `L2.66`), 178, 181, 183 to 187 (the never-filled field
moves to `packages/schema` as `SchemaField.Never`: `L2.70`, `L2.72`). Home: the Effect idiom of B3
(`data/models.md`, `paths:` includes `application/*/*/domain/**` and `packages/schema/**`). End: a
detail added, its lead rewritten so the item does not stand under a lead that contradicts it
(101 → 111). The code: `domain/run/run.model.ts:64-86` (the fields, `baseRunFields` with
`SchemaField.Never` at `:81`, `:83`, `:85`), `:94-112` (a class per status), `:114-124` (`Run`,
`ActiveRun`, `activeRunStatuses`); `domain/message/message.model.ts:50-52`. Lead `:64-65` "a stored
record is a `Model.Class`, a record no table holds a `Schema.Class`; each field is declared by the
variant helper for its kind:" → "a stored record is a `Model.Class`, or, where its fields differ by
status, a `Model.Union` of one `Model.Class` per status; a record no table holds is a
`Schema.Class`; each field is declared by the variant helper for its kind:". After the field list
(`:66-71`), a paragraph of its own (D22):

```md
  A union by status is a `Model.Class` per status, each spreading first one plain object that
  declares every column, a column its status never fills as the never-filled field the project's
  instructions name, and then declaring again under the same key each column its status fills;
  never a class's `extend` nor a function that returns a class. The union is `Model.Union` of the
  classes, tagged by the function the project's instructions name, which keeps the variant
  schemas (`.json`) that `Schema.toTaggedUnion` alone drops from the union's type; a subset of the
  variants is a union of its classes built the same way.
```

The two project tools are named by "the … the project's instructions name", as
`storage-crossed-in-one-place` names its shared function (`data/models.md:47-48`): a rule that
named `SchemaField.Never` or `SchemaUnion.toTagged` would break `rule-reads-whole-alone` (no symbol
of this project), so the form is forced and the fact line is `application/CLAUDE.md`'s (I2). The
draft's `Object.assign` and `Schema.OptionFromNullOr(Schema.Never)` spelling goes with the code
that held it (`L2.66`, `L2.70`). The ban on `extend` and on a function that returns a class is new
(D22): the model audit compiled both outside the tree (`extend` cannot narrow a base's column; a
class factory needs two casts; [D] parts 172, 177, 178); its probes are not rerun here. Left out:
the audit's `Model.fields(X)` over `X.fields` (a second trait, `rule-is-one-trait`), a `Later` line.
Library facts at the pin: `Schema.ts:6462-6465` types `toTaggedUnion` as `Union<Members> &
TaggedUnionUtils<Tag, Members>`; `schema/VariantSchema.ts:514-516` types `Model.Union` with its
variant unions; that the plain pipe drops `json` from the type is shown by `L2.66`'s message
("the test's `json` case with Effect's plain pipe in place of the helper fails tsc (TS2339)") and
held by `packages/schema/__tests__/schema-union.test.ts:22-32`. Could it be an Applicability of
`stored-record-declared-once`? No: that rule says what one field list states, not how Effect's
`Model` spells a union of classes, which is this idiom's.

**B5. `one-owner-per-record` → `one-repository-per-record`.** Decision 132: the repository is the
record's one unit; "Store", "Aggregator" and "record owner" go. What a repository answers and takes
is `repository-question-is-a-where`'s alone (F1). End: the rule changed. Today
`principles/records.md:13-41`. Proposed, whole:

```md
### one-repository-per-record
- **Subject:** any code that reads or writes a kind of stored record. A repository is the one unit
  that reads and writes one kind of stored record. An aggregate is two or more kinds of record
  under one root, held together by one invariant; its root is the record whose id every other
  record of it carries.
- **Requirement:** each kind of record has one repository, and no code reaches those records past
  it.
- **Applicability:**
  - Inside the module that holds the records. Across modules, another module may read the records
    with a read of its own; a write goes only through what the owning module publishes.
  - A record held as a field of another model is read with it, never written through it.
  - A stored row that no model declares and that is written only with its parent's record, in that
    record's own write (a credential stored with its user, the join row of a link), is part of the
    parent's kind of record: the parent's repository reads and writes it. Written apart from that
    write, it is a kind of its own.
  - Which unit orders an aggregate's writes is outside this rule. A test reaches records as its
    case needs.
- **Purpose:** a change of a record's shape lands in one unit and no read or write skips it.
- **Tier:** strict.
```

**B6. `module-flow-in-its-own-service` → `command-runs-in-its-use-case`.** Decision 132 ("command
runs in its use case"); the use case's form, parts 131 and 133 ("get everyting in main … and then
prepared values pass down"; "YES"; Intent line 16), whose home is D14. The code at `3bd280fb8e`:
four use cases in `application/core/chat/use-cases/`, each reading what its checks judge
(`ask-message.use-case.ts:73-74`, `retry-message.use-case.ts:52-53`, `reply-to-message.use-case.ts:153`);
the controller forwards a command as one call (`controllers/user-chat-controller.ts:155-167`) and
writes a rename and a delete itself (`:109-126`); each use case fails its own Run on a refused send
(`ask:80-88`, `retry:63-71`, since `L2.65`). End: the rule changed. Today
`principles/records.md:43-59`. Proposed, whole (since the draft: the sender example and the
handler's read before forwarding go, as `L2.65` and `L2.67` removed both from the code):

```md
### command-runs-in-its-use-case
- **Subject:** the calls of one command, wherever they are written: a handler, an actor's unit, a
  module's service, a use case. A command is a request to change the system's state, as a handler
  receives it; a use case is the unit that runs one command; a plain act is one write of one
  record with no rule (a rename).
- **Requirement:** one use case, named for the command, holds the order of the command's calls
  over the repositories and services it uses, its transaction, the business rules it applies and
  the events it sends; no handler, actor's unit or repository orders those calls, opens that
  transaction, sends those events or applies those rules. Every write of an aggregate's records
  but a plain act's is a step of such a use case.
  - Its main function makes the reads the command's checks judge and has the domain check them; a
    write, or a group of writes one transaction holds, takes the values the main function prepared
    and reads no record the checks judged (a build that needs what an earlier write of the group
    minted stays in that group).
- **Applicability:** every command.
  - Part of the flow: a check another module answers first, and the event it sends.
  - Not part of it: a plain act.
  - A step that holds the command's work inside a record's status (it starts the record, then
    fails it on an error) checks and writes that record itself.
  - A command whose writes span two modules is outside this rule; the part each module runs is a
    command of that module.
- **Purpose:** a caller can neither bypass nor reorder the command's rules, transaction and sends;
  a command is found by its name, and every write to an aggregate that a rule governs is listed in
  the use cases of its commands, so its invariant holds whichever command writes it.
- **Tier:** strict: no handler or actor's unit applies a command's rules or orders its writes;
  form: the use case's name, where its reads and writes sit.
```

The main-function item fits the ask, the retry and the title at `3bd280fb8e`, but not the reply:
`RunStart.decide` runs inside `withRun`, an `Effect.fn` step that also writes the start
(`reply-to-message.use-case.ts:70-75`), and `reply` only reads the message and calls it
(`:151-157`), a step the owner kept as it is (parts 197 to 200). The first revision called this a
fit, which was false (decisions F3). The copy carries D29 (a), an Applicability item: "A step that
holds the command's work inside a record's status (it starts the record, then fails it on an
error) checks and writes that record itself."; D29 (b) moves the check into `reply` and has
`withRun` take the narrowed `ActiveRun`. The reply's `MessageReply.complete` sits inside its write
group as it takes the message the group's insert minted (`:138-143`); the title writes inline
after its reads (`title-chat.use-case.ts:57-59`), as `step-used-once-stays-in-its-flow` keeps a
step used once in its flow. The recovery of a refused send is a write of the use case's own (the
Requirement's "every write … is a step of such a use case"); that it is written in two use cases
is D21's. "Not part of it: a plain act." no longer says where a plain act goes, as
`one-unit-per-actor-and-aggregate` sends it to its repository (rules-for-rules F14). `records.md`
with B5, B6 and `method-applies-its-own-rules`: 74 → 73; its heading becomes "# Records: one
repository, a command in its use case, a method's own rules".

**B7. `cross-module-flow-is-one-use-case`, edited.** A use case now also runs one module's command
(B6), and a module publishes one (`ReplyToMessageUseCase`, `TitleChatUseCase` in chat's
`index.ts`). End: a detail. Today `principles/module-flows.md:32-36`: "A use case is the unit above
two or more modules that orders their writes in one request or delivery." → "Its use case sits
above the modules and orders their writes in one request or delivery."; "it calls each module's
published service in turn, holds only the order of those calls, and calls no other use case;" →
"it calls each module's published unit in turn (a module's own use case included), holds only the
order of those calls, and calls no other use case above modules;" (51 → 51).

**B8. `name-carries-its-role`, the table and the use case.** Decision 132 and part 152 ("should
reflect action"). End: the rule changed. Today `principles/names.md`: `:21` example `OrderStore` →
`OrderRepository`; `:22` file example `order-store.service.ts` → `order.repository.ts`; `:38` "A
flow over modules is `<Verb><Object>UseCase`, its one method that verb." → "A use case is
`<Verb><Object>UseCase`, its one method that verb."; the table `:53-58` becomes:

```md
  | Role | Picked when (first yes) | Verbs |
  |---|---|---|
  | `Controller` | it serves one actor's reads and plain acts on an aggregate, for a handler | `get<Model>`, `list<Model>s`, a plain act's verb with its model (`rename<Model>`), the command it forwards (`cancelOrder`) |
  | `Repository` | it reads and writes one kind of record, of one table or one object store | a kind of statement's verb (`selectOne`, `selectMany`, `insert`, `update`, `delete`, `count`, `sum`); `getOne` for a read of one record whose absence fails; `download` for the bytes an object store holds; the verb with the child's noun for a statement over a child table its parent's storage holds (`insertLine`) |
```

The controller's verbs follow chat's controller (`controllers/user-chat-controller.ts:51-60,
96-167`: `createChat`, `listChats`, `getChat`, `renameChat`, `askMessage`, …). The repository's
`getOne` follows `infra/data/run.repository.ts:67-70`. With D31 (a), an Applicability item after
`:46`: "A file in a folder the project's instructions name for one kind of unit takes the suffix
they give that folder, which may be none (`services/order-notifier.ts`)." It ends the difference
between "its suffix comes from the project's closed list" (`:23`) and chat's `services/` and
`controllers/` files that have none (`run-limiter.ts`, `chat-context-reader.ts`,
`chat-context-summariser.ts`, `user-chat-controller.ts`, `git ls-tree` at `3bd280fb8e`), which a
fact line of `application/CLAUDE.md` alone did not end (rules-for-rules F4). 105 → 107.

**B9. New: `domain-returns-no-event`** in `principles/deliveries.md` (the six globs). Decision 132.
Tier strict: an event built in the domain makes `domain/` import the module's events, which is
where a kind of code lives as far as it changes what imports it (`tier-sets-how-a-rule-is-read`),
and no lint zone refuses it. Which unit builds and sends the event is B6's and
`fact-sent-after-its-commit`'s. Since the first revision, the Subject names what the Requirement
binds, a business rule, a rule group over several models or a model; a repository leaves, as
`command-runs-in-its-use-case` keeps every event out of it already (rules-for-rules F18, F19).
Proposed, whole (73 → 84):

```md
### domain-returns-no-event
- **Subject:** a business rule, a rule group over several models or a model, whose outcome
  another module or a later step learns of by an event.
- **Requirement:** it returns the domain's value (the record's next fields, a refusal) and never
  builds, returns, collects or sends an event.
- **Applicability:** events of the system's own records. Which unit builds and sends the event, and
  when, is outside this rule.
- **Purpose:** the domain stays pure, tested with plain values, and imports no event; an event is
  built where the write it reports is known to commit.
- **Tier:** strict.
```
**B10. Folded into B1** (D18): the draft's `stored-value-made-by-the-domain` is gone; its line is
B1's Applicability item and its example is E10's.

**B11. A value object: `invariant-lives-in-the-schema`.** Decision 132 with result-4's choice 3 A
("adopt the clause, with the inline exception for a check used by one field") and parts 148 and
160 (the message text waits). Today `effect/schemas.md:19-20`: "a brand is `Schema.brand`, never
the `Brand` module, and a constrained value a port or a use case takes (a file name, a size) is
branded;" → two items:

```md
  - a rule of the domain that two fields or more share (a text's bound, a code's pattern) is a
    named schema each field reuses (`const OrderCode = Schema.String.check(…)`); a check one field
    alone holds may stay inline on that field;
  - a brand is `Schema.brand`, never the `Brand` module, where two values of one primitive could
    be mixed (an id with another, an amount with its limit) or a port or a use case takes the
    value (a file name, a size);
```

Tier `:38-40` → "strict: the check, the brand, the closed set and the default declared on the
schema (else another path builds an invalid value); form: which spelling holds them
(`Schema.brand`, `Literals`, `.pick`, the typed list, a shared rule's named schema), the schema's
name and file" (D12 (a)). A copy of a shared rule is `one-source-per-fact`'s, strict already ("a
value, a formula, a business rule … that more than one place needs … has one definition"), so the
idiom adds Effect's form alone (rules-for-rules F13; `check` at `Schema.ts:212`, `isPattern` at
`:6947`; the example not compiled). With A3: 82 → 87. A count
is no longer the example: since `L2.71` the four counts of `RunUsage` (`domain/run/run.model.ts:19-25`)
and usage's (`application/supporting/usage/domain/llm-usage/llm-usage.util.ts:15`, `Nanousd =
Schema.Natural`) read Effect's `Schema.Natural`, as the root's line on a library for a capability
asks, so the item's example is a value no library serves (a code's pattern); the item does not
restate that line. A message's text (`domain/message/message.model.ts:26-31`) is one field's
inline check. The refuted brand of the context's token limit stays unbranded (no two values of it
mix).

Cut from the surveys, with the reason: `aggregate-boundary-in-each-transaction` (not among the five
taken in part 132; `flow-commits-whole-or-writes-nothing` and `cross-module-flow-is-one-use-case`
hold it); `domain-names-in-the-business-voice` (repeats `name-carries-its-role` and B12).

**B12. `verb-marks-the-kind-of-work`, the domain's verbs.** Today `principles/names.md:69-71`
(`build`, `ensure`), `:77-78` (`getMany`) and `:80` (`list`). Proposed: `build` gains "the fields a
write stores"; `ensure` "… handing back nothing or the value it checked, narrowed by the check (an
optional value made present, a union's variant)"; `:77-78` "`getMany(where)` reads the records a
where finds" → "`getMany(where)` reads by any other filter (`getMany({ status: ['paid'],
customerId })`)"; `:80` "`list` takes no where: every record, those of the one user it is given,
or a browsed page;" → "`list` reads every record under the one user or parent it is given, or a
browsed page (`listLines({ orderId })`);". The code: `ChatAsk.ensureAllowed` returns
`AskableChat`, `ChatRetry.ensureAllowed` returns `FailedRun` (`domain/chat/chat-retry.ts:10-12`);
the controller's `listChats` and `listMessages` (`user-chat-controller.ts:96-137`).

**B13. `name-and-body-say-one-thing`, `decide`.** Today `principles/words.md:28` lists the vague
words "`process`, `handle`, `manage`, `data` and `helper`" → "`process`, `handle`, `manage`,
`decide`, `data` and `helper`". One use in chat (`domain/run/run-start.ts:31`), changed by Q1 (round 2).
It reverses the owner's `.decide` for `RunStart` (part 50, "ok"), so it is a row of its own, D30,
not part of D7 (decisions F2).

**B14. The rest of "record owner" and the dropped roles**, each a line replaced, no new sense:

| Rule, today | Proposed |
|---|---|
| `port-speaks-the-domain`, `principles/modules.md:36-40` | Requirement: "decoded into the domain's schema at the edge" → "decoded into the domain's values at the edge"; Applicability: "A repository, which answers in its storage's own shape for the record owner above it to decode, is no such edge; the record owner's methods are." → "A repository is such an edge over its storage. An answer only the edge reads (a provider's text with its cost) is declared by no model of the domain: the edge's own schema, built from the domain's field schemas, decodes it." (D26; [D] parts 171, 174; the code: `infra/adapters/chat-assistant.llm.ts:84-95`, `:112`, `:169`). What a repository answers is F1's. `modules.md` 61 → 59 with the `files-sit-with-what-changes-with-them` row. |
| `not-found-is-a-value-below-its-reader`, `principles/failures.md:45-49,54-58` | Subject "…and the read that meets it."; Requirement "a read whose absence is an answer returns it as a value (an empty option, an id left out of a list); a read of one named record whose absence fails its caller (a repository's `getOne`) raises one not-found failure that carries the record key of its read alone (`OrderNotFoundError { id }`), the same failure whichever record key it takes."; Purpose opens "a read that names one record says what its absence means;"; Tier "form: which read raises it, and the key it carries otherwise". Id kept (N3). 91 → 91. |
| `method-applies-its-own-rules`, `principles/records.md:69-70`: "A record owner's plain write is no such method…" | "A repository's write is no such method: it holds no rule, and the use case over it applies the rules and hands it their result." |
| `files-sit-with-what-changes-with-them`, `principles/modules.md:48-60` | Requirement: "inside the domain's folder, the files of one model sit in a folder named for that model (its schema, its rules and its id); a test's path mirrors the path of the file it tests, under the test folder the project's instructions name." Applicability: "The folders of a module's flows (its use cases, its actor's units, its services) and of its connections out (its data access, adapters, queues, settings) are those the project's instructions name." The clauses on published services in one folder and on a setting beside its service go, and the Purpose's "the services the module publishes are found in one place" (counted in the `port-speaks-the-domain` row). Ends Later «The published units sit in two folders». |
| `effect-function-form` `effect/functions.md:27`, `:52`; `effect-generator-form` `:69`; `effect-test-is-an-effect` `tests/effect.md:25`; `effect-double-is-a-layer` `tests/effect.md:52` | `OrderStore` → `OrderRepository` (functions.md with C2: 120 → 119; `tests/effect.md` 117 → 117, the double's Requirement rewrapped to fit) |
| `effect-test-comparators`, `tests/effect.md:91-92`: "(`Schema.Array(OrderEntity)`, `Schema.Option(OrderEntity)`)" | "(`Schema.Array(Order)`, `Schema.Option(Order)`)": a repository answers the model (F1), and chat's e2e compares through it (`__e2e__/infra/data/chat.repository.e2e.ts:58`, `assertSchemaEquals(Chat, …)`) (rules-for-rules F20) |
| `static-calls-static-by-class-name`, `typescript/typescript.md:56-59` (Purpose: "`{ ship: OrderMove.ship }` in a table") | "held as a value (passed as a callback, `Arr.map(paid, OrderFactory.ship)`)", rewrapped |
| `flow-reads-in-run-order`, `principles/steps.md:19`, `:24` | `:19` "and a refused case leaves by an early return." → "and a refused case leaves by an early return, or by raising the refusal a check hands back."; `:24` `update(order, OrderMove.ship(order))` → `orders.update(OrderFactory.ship(order), where)` (62 → 62) |
| `wrap-provides-the-same-tag`, `effect/layers.md:80`, `:90-117`; `layers-are-statics-of-their-service` `:35`, `:56-57` | D19: no limit is a wrap since `L2.67` (`git grep -n 'static readonly layerWith' 3bd280fb8e -- application apps kernel packages runtime scripts`: none), so the example wraps a gateway with a call meter, which changes how each call runs: `:80` `OrderAggregator.of({ … })` → `PaymentGateway.of({ … })`; `:35` and `:57` `layerWithLimit` → `layerMetered`; the example as built (`l3/proposed-v3/.claude/rules/effect/layers.md:90-112`). 118 → 112. |
| `unit-closes-over-its-own-dependencies`, `principles/services.md`, Applicability after `:48` | A `wrong → right` item for [D] parts 86 to 89 ("a unit that uses a repository is a service, not a static that takes it"): "A static that writes or reads through a repository it is handed (`OrderNotifier.notify(orders, id)`) → a service built over the repository." A business rule that needs a read stays B1's (its caller reads and passes the value). 87 → 89. |
| `module-publishes-a-small-surface`, `principles/imports.md:19`: "a check or move group" | "a rule group" (86 → 86) |

##### C. A refusal is a `Result` (parts 156, 157)

**C1. `pure-code-returns-plain-values`.** Home: the Effect idiom (`effect/modules.md`). End: the
rule changed. Today `effect/modules.md:91-99`. Subject "a computation that reads no service and
performs no effect (a builder, a mapper, a business rule over values, a check that refuses)";
Requirement "it returns its value, not an `Effect`; a check that refuses returns a `Result` of the
value it hands back and its failure, which a generator raises by `yield* Effect.fromResult(…)`.";
Purpose adds "a check as a `Result` is tested as a value". The code at `3bd280fb8e`:
`ask-message.use-case.ts:74`, `retry-message.use-case.ts:53`, `reply-to-message.use-case.ts:74`;
`Effect.fromResult` `Effect.ts:1964`.

**C2. `effect-function-form`, changed since the draft** (D3). The draft deleted "a status move"
from `Effect.fn`'s list; a step that writes a status move is what the reply's `withRun` is
(`reply-to-message.use-case.ts:70-92`, an `Effect.fn` since `L2.69`, [D] parts 173, 177 to 179),
so the span stays and names its kind: today `effect/functions.md:18` "a status move," → "a step
that writes a status move,"; `:20` "a check (a pure business rule that refuses)," is deleted, as C1
makes a check plain; the Purpose `:58-64` changes one phrase in place, "each status move" → "each
written status move", rewrapped, and keeps "a check's failure and a helper's work show on the span
of the function that runs them", as at `3bd280fb8e` (a check now runs inside its caller's span).
Whole, as built:

```md
- **Subject:** a function that returns an effect and is called by its name.
- **Requirement:**
  - It is `Effect.fn('<Holder>.<name>')`, which opens a tracing span, when it is a service's
    method other than a wrap's own implementation of an operation, a handler's operation for one
    route or one message, a step that writes a status move, the step a wrap adds, or a step a
    process or a deployment runs once from start to end (applying migrations, declaring a
    stack's resources). Every other is `Effect.fnUntraced`, among them a helper (a function that
    computes, reads or selects a value for the function that calls it), a loop that runs for its
    process's life (a consumer's poll), a construction (a service's `make`, a handler group's
    builder), a wrap's own implementation of an operation, and a test's helper.
  - `<Holder>` is the class or constant that holds the function, left out where none does;
```

120 → 119 with B14's renames. Ends Later «A move is a plain function (`effect-function-form`)».

##### E. Where a flow reads what it checks (parts 143, 161)

**E1. `flow-commits-whole-or-writes-nothing`.** Decision 161 ("the retry's read before its
transaction"), the bend recorded in `L2.56` and `L2.57`. End: the rule changed; ends Later «The
chat read and checked before the transaction that writes». Today `principles/writes.md:39-40`: "A
check over the aggregate the flow writes runs in the unit that writes it, and reads inside that
transaction." → "A check over the aggregate the flow writes runs in the unit that writes it; the
read it judges may run before the transaction opens." (`:36` already says the check runs before
the first write; `:47-49`, a check beyond the aggregate over a plain read before the transaction,
stays: it names no unit and requires the read before.) `:54-55` Purpose "a refused flow leaves
nothing behind, a check judges what its commit will see, and no transaction…" → "a refused flow
leaves nothing behind, a rival that changes what a check read is the write's guard's matter, and
no transaction…". With D15-A, a new Applicability item: "A flow of one write commits it as that
one statement, with no transaction opened." (75 → 75, or 76 with D15-A.) The limits' line sits
between the check and the first write (`ask:75`, `retry:55`); `:47-49` already names such a check
over a plain read before the transaction, so E1 adds nothing for it.

##### F. The repository and its where (parts 97-107, 121-128, 144)

**F1. `repository-question-is-a-where`.** Today `data/repositories.md:20,23,27,28`: "answers in the
entity's one shape", "a where typed from the entity", "an insert takes the table's whole row
type", "every read returns the entity's one shape" → "answers in the model's one shape, decoded",
"a where typed from the model", "an insert takes the model's insert fields whole", "every read
returns the model, decoded". The code: `run.repository.ts:55-72` (`insert<F extends RunFields>`,
answers `Run`'s variants). usage and user keep entities: Later. This is the one home of what a
repository answers and takes (B5, B14's `port-speaks-the-domain` row defer to it). Since the first
revision three more clauses take the same sense (rules-for-rules F6): the Applicability's `:35`
"returns the entity extended with it" → "the model extended with it"; the Purpose's `:43` "a
caller decodes one type whatever it asked" → "a caller gets one decoded type whatever it asked";
the Tier's `:49` "the whole row on insert" → "the model's insert fields whole on insert". The
record key's one definition is this rule's Subject (`:18-19`), now "(the record's id, its parent's
id, or the user the records belong to)", as `RunsWhere` is keyed by the user
(`run.repository.ts:22-25`); F3 carries its sense in a few words (rules-for-rules F5).

**F2. `write-names-its-rows`.** Decision [D] parts 99 to 107 and 115. Today
`data/repositories.md:56-58` "it returns nothing;" → "an insert or an update returns the record as
stored where the statement returns all of the model (`OrderRepository.update` → `ShippedOrder`),
else the fields it generated, with an insert's given fields (`{ updatedAt }`), and a delete returns
nothing;" and Tier "form: it returns nothing" → "form: what it returns" (106 → 109 with F1). The
code: `RunRepository.update` returns the variant as stored (`run.repository.ts:58-66`);
`ChatRepository.update` answers `{ updatedAt }`, as a `Chat` holds its newest Run, which its
statement does not return (`chat.repository.ts:43`); `MessageRepository.insert` answers its fields
with `createdAt` and `id` (`message.repository.ts:83-85`). Ends Later «`ChatRepository.update`
cannot answer a `Chat` from its statement».

**F3. `argument-shapes-derive-from-the-model`, rewritten and moved** to a new
`principles/arguments.md` (heading "# Arguments: shapes from the model"; the six globs of
`principles/flows.md:2-8`), as `flows.md` is 119 and grows. End: the rule changed (its Subject's
"domain service" sense goes, its names follow the code and [D] parts 98 and 107, its file
clause places a shape two groups make). Today `principles/flows.md:78-119`. Proposed, whole (43
lines; the file 55):

```md
### argument-shapes-derive-from-the-model
- **Subject:** the type of an object that a module's service, use case, actor's unit or repository
  takes, and the literal its caller writes. A record key is a field that names the records a
  question is about.
- **Requirement:** the type is derived from the model's own field declarations.
  - New or changed fields: the model's create variant, a pick of the update variant's fields, or
    of the model's where the variant holds them alike; a domain function's result as it is typed.
  - A filter holds model values alone (a branded id, an optional value, a list, a range), picked
    from the model whose records the method reads and keyed by that model's own id where it reads
    one record: `Pick<OrderLine, 'orderId' | 'customerId'>` to read the order →
    `Pick<Order, 'id' | 'customerId'>`. Its record key is required, so no filter matches every
    record; the user the records belong to is required on a type that only that user's calls
    take. A value that filters nothing (a text to store, a page) is an argument of its own.
  - Names: the repository's `<Model>Where` for one record, `<Models>Where` for many,
    `<Model><Method>Where` where a method needs another (`OrderCountWhere`); an actor's unit's or
    a service's `<Aspect><Model>Where`, `<Aspect><Models>Where` for a read of many
    (`CustomerOrdersWhere`), its `<Aspect>` the actor or aspect its class adds to the model's
    name; a use case's `<Verb><Object>Where` (`CancelOrderWhere`). The fields a repository's
    insert takes are `<Model>Fields`, the model's insert variant without what the repository
    mints. Only what no derivation gives is a type of its own, named as that unit's filter is,
    with the method in place of `Where` (`OrderCreate`).
  - Each such type is declared in the file of the unit that takes it, never in the model's file.
  - A caller writes the filter as a literal of the fields it filters by, never as a whole record
    passed in.
- **Applicability:** the methods of those units.
  - A question over every user's records (a total across the whole system) has no record key: its
    filter requires the bound that narrows it (a lower time) in the key's place, so it still
    matches no more than that bound selects.
  - A filter of a unit that faces an actor is picked from the model, never from the repository's
    filter.
  - A shape a domain function makes or takes is a domain value: declared in its model's file where
    two or more groups make or take it, or a group and an adapter share it (`OrderFields`, built
    by `OrderFactory` and `OrderReorder`, in the order's model file), else in that group's file.
  - What a repository's where must hold beyond its derivation and its name (a record key or a
    bound), how an omitted narrowing is spelled, and how a filter crosses to storage, are outside
    this rule.
- **Purpose:** the model's field list is the one author of every shape a method takes, and every
  field a filter lists becomes a condition, so a whole record passed in would filter by each of
  its fields. A filter keyed by the record it reads says which record answers a not-found. The
  model's file says what the concept is, not how a unit is called.
- **Tier:** strict: a filter's record key, or over every user's records its bound, and the user on
  a type only that user's calls take are required; a caller passes a literal, never a whole
  record; form: the derivation, the type names, the declaring file.
```

At `3bd280fb8e`: `MessageFields`, made by `ChatAsk` (`domain/chat/chat-ask.ts:41-44`) and
`MessageReply` (`domain/message/message-reply.ts:10-17`), sits in `domain/message/message.model.ts:68`,
as the Applicability asks; `RunFields`, made by `RunFactory.queue` (`domain/run/run-factory.ts:32-39`)
and `ChatRetry.buildRunFields` (`domain/chat/chat-retry.ts:25`), sits in `run-factory.ts:19`,
which the Applicability moves to `run.model.ts` (round 8, D6); `AskableChat` is made and taken by
`ChatAsk` alone, in its group's file. `UserChatsWhere` (`user-chat-controller.ts:28`) and
`RunsWhere` (`run.repository.ts:22-25`, keyed by the user) meet the names and the record key.
Ends Later «Where names `<Models>Where` and `<Model>Where`». Since the first revision: the record
key's definition is `repository-question-is-a-where`'s alone, and what a repository's where must
hold beyond its derivation and its name is left to that rule by its kind, so the two rules no
longer state one requirement (rules-for-rules F5); the Names item writes the owner's
`<Model>Fields` (parts 99, 101: "And call them *Fields"; `RunFields` `run-factory.ts:19`,
`MessageFields` `message.model.ts:68`; decisions F5).

**F4. `one-unit-per-actor-and-aggregate`, changed since the draft** (D6). Today
`principles/flows.md:57-59` example "`CustomerOrderController`: `getOne`, `list`, `getLines`,
`cancel`" → "`CustomerOrderController`: `getOrder`, `listOrders`, `listLines`, `cancelOrder`";
`:64` "A plain act, one call of one service of its module, is forwarded to that service." → "A
plain act, one write of one record with no rule, is forwarded to its repository." (B6 defines it;
this rule carries its sense in a few words); `:66-68` "A command that orders more than one call …
is not forwarded through this unit: the handler calls that command's own service after this unit's
read." → "A command that orders more than one call (a check and a write, writes of several
records, a send) is forwarded to its use case as one call." The
draft's "after this unit's read of the root" goes: since `L2.67` the controller reads nothing
before it forwards (`user-chat-controller.ts:155-160`, `asks.ask({ chatId: id, userId }, text)` at
`:159`; `:162-167`), and the use case reads the chat its check judges (`ask:73`, `retry:52`), as
B6's main-function item asks, so this rule no longer says it (rules-for-rules F14). Kept: the controller as the one way in that forwards a command
(part 24; Intent line 17), so the handler keeps one call. `flows.md` without F3: 119 → 75; its
heading drops "argument shapes". Ends Later «The controller fronting `askMessage` and
`retryMessage`», «The controller's `askMessage` and `retryMessage` only forward to a use case» and
«The controller's verbs».

**F5. `storage-crossed-in-one-place`.** Today `data/models.md:42` and `:44` "a service's where" →
"a caller's where"; `:52` "A value already in the storage's own types, or one that never reaches
storage, crosses nothing." → "A value already in the storage's own types (an order or a limit
given as the storage's typed read option), or one that never reaches storage, crosses nothing."
The code: `ChatRepository.selectMany(where, options?: SelectOptionsOf<'chats'>)`,
`message.repository.ts:94-97`. Ends Later «An order passed as the kernel's named value».

**F6. New: `generic-carries-the-variant`** in `typescript/typescript.md`, after
`overloads-are-call-signatures` (`:64-76`). Decision: [D] parts 108, 109 ("Generics is our
power!") and 116 to 118 ("the generic signatures … written into the rules"). Home: an idiom of
TypeScript. Ends Later «A generic that carries the argument's variant to the answer» and «The
generic that carries the argument's variant now also binds `RunRepository.update`», with D9.
Proposed, whole (100 → 114 with K4):

```md
### generic-carries-the-variant
- **Subject:** a function whose answer's type depends on which variant of a union its argument is
  (a read whose where names a status, an insert of one variant's fields).
- **Requirement:** it carries that variant by a type parameter bound by the union
  (`insert<F extends OrderFields>(fields: F): Effect<F & Pick<Order, 'id'>>`), never by an
  overload per variant or by a wide answer the caller narrows.
- **Applicability:** TypeScript 7. A function whose answer's type is one whatever variant it is
  given takes the union itself.
- **Purpose:** the caller gets the variant it passed with no cast and no check of its own, and a
  new variant needs no new overload.
- **Tier:** form.
```

The code: `RunRepository.insert<F>` and `update<T>` (`run.repository.ts:55-66`),
`MessageRepository.insert<F>` and `getOne<A>` (`message.repository.ts:83-89`), whose reader
narrows (`messages.getOne({ ...where, author: 'user' })`, `reply-to-message.use-case.ts:153`).
Whether a type parameter no caller narrows (`RunRepository.getOne<S>`) stays is D9: part 109 asks
for such generics ("Generics is our power! We should use it where we could"), and the review of
`L2.45` to `L2.49` kept it as a design line, not dead code (lab.md Later); no rule decides it
(decisions F15).

##### G. Names (parts 152, 153, 155, 197 to 200)

- A constant's case: a fact line in the root (I1), as the owner himself first asked for capitals
  (part 153) before keeping camelCase (part 155), the reader who would "fix" it back
  (`line-earns-its-place`).
- `withRun`: the name stands by `verb-marks-the-kind-of-work` (`with<Thing>`, as `withSpan`; [D]
  parts 197 to 200), so no rule changes for it.
- `RunSend`: gone since `L2.65` ([D] parts 169, 177), so its role noun is moot (Later «For L3,
  from the rounds `L2.29` to `L2.34`» closes with no edit).

##### H. Docs that name instances (review L2.58)

D16. With A: rewritten by pattern and stable anchors, as `one-home-per-requirement` already asks;
no rule edit. The lines, by `git grep -c` of chat's unit names at `3bd280fb8e`: `roadmap.md` 23,
`database.md` 10, `glossary.md` 7, `architecture.md` 5, `ai.md` 3, `aws.md` 1; the README tiles
(`.misc/readme/build.py` 22 and 4 SVG files, 27; `withStartedRun` at `build.py:597,600` and
`patterns.svg:82,85`, `withRun` since `L2.77`). `roadmap.md` is the roadmap's record, a text of
its time, and is left (`one-home-per-requirement`'s Applicability on a record).

##### I. `CLAUDE.md` files

**I1. Root `.claude/CLAUDE.md`** (120 → 120, built and counted), four bullets rewritten in place:
- `:63-65` "Its status is `queued` or `generating` (active, one per chat), `done` or `failed`" →
  "Its status is `queued` or `started` (active, one per chat), `completed` or `failed`"
  (`run.model.ts:94-120`; `kernel/data/chat/run.table.ts:88` `runs_chat_id_active_index`). Ends
  Later «The Run's status words in the instruction and doc lines».
- `:69-72`, its last line: "… the language model is `LanguageModel` or `llm…`." gains "A constant
  is camelCase, never `MAX_RETRIES`." (92 characters; the bullet keeps its 4 lines).
- `:81-82` "a service is a `Context.Service` with its `Layer`" → "a module's service is a
  `Context.Service` with its `Layer`", so a domain service (B1, a group of statics) is no second
  sense of the root's word.
- `:86-89` "e2e in `__e2e__/` (a module's at `__e2e__/data/`)" → "Unit tests sit in a part's
  `__tests__/` and e2e in its `__e2e__/`, each mirroring its source," (chat's sit at
  `__e2e__/infra/data/`). Ends Later «The root `.claude/CLAUDE.md`'s `__e2e__/data/` phrase».

The suffix list `:58-62` stays: where `.service` still stands is a fact of `application/` (I2);
the difference between `name-carries-its-role` and chat's files with no suffix ends by D31's item
(B8), not by that fact line (rules-for-rules F4).

**I2. `application/CLAUDE.md`** (104 → 120, built and counted; at its limit), rewritten in place;
each line a fact of the folder; chat's layout is the one a new module takes, and user's, usage's
and identity's is named as theirs. Changed since the draft: the `.util` line (K5), the
`SchemaUnion` and `SchemaField` line (B4), the `Limiter` line (K1), and the two `ChatAssistant`
bullets moved out (below), forced by `instruction-file-within-its-limit` (the file would be 125)
and `line-sits-in-its-layer` (a fact of chat alone sits in chat's folder):

| Lines today | Proposed |
|---|---|
| `:3` the ring | Stays as today, "The behaviour ring: the modules and, once a flow orders modules' writes, the use cases over them.": a module's own use cases are the layout's `use-cases/` and the use-case line below. The first revision's "each with the use cases of its own commands" was false of user, usage and identity, which have none (rules-for-rules F3). |
| `:7-14` the module's folders | "A module `application/<type>/<module>/` in chat's layout, which a new module takes, holds `domain/` (its `index.ts` the model entry; a folder per model, `<model>/`: `.model` with its errors, `.util` with its id and value schemas, which imports `effect`, `@app-template/packages/schema` and other `.util` files, never a model, rule groups `<model>-<kind>.ts`, a domain service `<first-model>-<operation>.ts`), `use-cases/` (`<verb>-<object>.use-case.ts`), `controllers/`, `services/` (a file `<name>.ts`, no suffix, its folder naming the kind), `infra/` (`data/` the repositories of the tables it writes, `queues/` with `<module>.events.ts`, `<module>.queues.ts` and the entry `/queues`, `adapters/`, `settings/`) and its entry `index.ts`." Then: "`user` and `usage` hold `domain/`, `data/` (entities and repositories) and `services/facade/` (what the root `index.ts` exports; it imports no workspace and no `@effect/*` package), usage also `services/<model>/` and `adapters/`; `identity` holds `domain/` and `services/facade/`. Their services are `.service`; a file added to one follows its module's layout, and a queue of any module sits in its `infra/queues/`. `__tests__/` mirrors a module, its support entry `/testing`. Only an entry is an `index.ts`." Each fact as `git ls-tree -r --name-only 3bd280fb8e application/<module>` shows it: identity `domain/`, `services/facade/`; user `data/`, `domain/`, `services/facade/`; usage `adapters/`, `data/`, `domain/`, `services/` (`facade/` and three model folders); only chat holds `infra/queues/`. `.util` keeps today's "its id and value schemas": no `.util` imports another (`git grep -n import 3bd280fb8e -- 'application/**/*.util.ts'`, none ends in `.util'`), and models of other folders read them (`textPattern` at `chat.model.ts:8`; `Nanousd`, `LlmModel` in five usage models) (rules-for-rules F1). "ports `.port.ts`" goes: no port exists (`git ls-files 'application/**/*.port.ts'`: none; a No-go of the lab), and the root's suffix list keeps `.port` (decisions F4). `git ls-files 'application/**/*.service.ts'`: 10 files, none in chat. Ends Later «The folders and the import order» and «A `queues/` folder added to another module would not load the deployed-names rule» (a queue of any module sits in `infra/queues/`, which `deployed-names.md:3`'s glob matches; decisions F4). |
| `:15-22` the import order | Two bullets, one per layout. Chat's: "`domain/` imports none of its other folders; `infra/` imports its `domain/`; `services/` import `domain/`, `infra/data/` and `infra/settings/`, and `infra/queues/` or `infra/adapters/` only in a role service a process provides one for; `use-cases/` import those and `services/`; `controllers/` import those and `use-cases/`." (`git grep -h "from '#chat/" 3bd280fb8e` per folder: `services/` import `infra/adapters` once, in `chat-context-summariser.ts`, `infra/settings` once, in `run-limiter.ts`.) User's, usage's and identity's: today's `:15-17` without `queues/`, which none of the three holds. Then "Only a module's `data/` or `infra/data/` imports `drizzle-orm`; …" and "`services/`, and chat's `use-cases/` and `controllers/`, import no `@effect/*` package, …" (rest as today, its wrap kept). |
| `:33-34` "The first use case creates `application/use-cases/<module>/…`; none exists yet." | "A use case of one module sits in its `use-cases/`; one over modules in `application/use-cases/<verb>-<object>.use-case.ts`, with its manifest lines; none exists yet." Ends Later «One use case per intention inside a module». |
| `:38-50` the roles | As built (`l3/proposed-v3/application/CLAUDE.md:54-65`): the draft's row, with `Limiter` "another module or several use cases or services refuse work past a quota through it" (the ask's and the retry's line, `ask:75`, `retry:55`, D19); `Builder` "builds another unit's input from records by the domain's rules, writing nothing", as a rule sits in the domain, not in a service (no `Builder` service exists; `ChatContextBuilder` is a domain group; rules-for-rules F17); the older form "user's and usage's Stores", as no `Aggregator` exists and identity has no Store (`git grep -n Aggregator 3bd280fb8e -- application apps kernel ':!**/__tests__/**'`: only `application/CLAUDE.md`; rules-for-rules F3). Ends Later «The roles no longer naming any chat unit» and «For L3, from the rounds `L2.29` to `L2.34`». |
| `:51-54` `<Model>Move`, `<Model>State`, `<Model>Store.update(…)` | "Rule groups by kind: `<Model>Policy` (`ensure…`, `is…`); `<Model>Factory` (the moves, named for the act, and `build…`); `<Model><Value>` for one value's computation (`build`, or the value's own verb: `<Model>Cutter.cut`); a domain service `<FirstModel><Operation>` over two or more models (`ensureAllowed`, `build…`, the act's verb); in usage also `<Model>State`." The refused-move error and the `Store.update` form go (no table of moves; the guard is `concurrent-rule-is-a-guard-in-the-write`'s). The act over one model (`RunStart`) gets its kind by Q1. Ends Later «The rule-group kinds» and «The Move form and `<Model>Store.update(…, <Model>Move…)`». |
| `:57-59` aggregates and `ChatAggregator` | "Aggregates: chat's `Chat` with `Message` and `Run`, each command's writes in its use case and a plain act in its controller; user's `User` with its credential by `UserStore.create`; usage appends each row alone." Ends Later «The writers through the repositories». |
| `:60-64` `ChatAssistant` "in the chat's `adapters/`" and its `LanguageModel` bullet | Moved to a new `application/core/chat/CLAUDE.md` (7 lines), "in `infra/adapters/`", the rest as today. Ends Later «`application/CLAUDE.md:60`: "`ChatAssistant`, in the chat's `adapters/`"». |
| `:65-66` a setting beside its reader | "A per-stage setting sits in chat's `infra/settings/`, and in usage beside the unit that reads it; its layer `layerFromConfig`, …" (rest as today). Usage's own settings move in L4 (Later). |
| `:73-75` "A service codes rows only through `SchemaRowCodec`" | "A repository, and in user and usage a Store, codes rows only through `SchemaRowCodec` (`packages/schema`: `decodeOne`, `decodeMany`, `decodeUnknownOne`, `decodeUnknownMany`, `makeInsert`, `makeUpdate`, which renews `updatedAt`); `SchemaCodec` is never called at a repository or a service." Chat's repositories call `decodeUnknownOne` and `decodeUnknownMany` (`packages/schema/schema-row-codec.ts:107`, `:112`), user's and usage's Stores code their rows (`user-store.service.ts:37`, `llm-price-store.service.ts:52`), and in `application/` and `apps/` only a test calls `SchemaCodec` (`git grep -n 'SchemaCodec\.' 3bd280fb8e -- application apps`, the row codec aside: `message.model.test.ts:49`) (rules-for-rules F2). |
| `:81-82` "the api's `<Model>Messager`" | "Split at the queue: the api's use case stores a command and sends its events; the worker's use case does each event's work." |
| `:88-97` Data (entities, `<Name>Statement`, `Keyed`) | A first bullet "Chat's repositories answer the model through `SchemaRowCodec`, with no entity; their where is a pick of the model, which the kernel's `Where.encode` turns into Drizzle's filter."; the two bullets after it prefixed "In user's and usage's `data/`:" and "There,". Ends Later «The codec and the entities», «The `<Name>Statement` and entity lines» and «A repository's where by `Keyed` and the codec lines». |
| after `:23-25` (new) | "Every pure unit that holds a business rule or a model's value sits in `domain/`. A pure step its callers share that holds neither is a `<subject>.util.ts` beside them, at the lowest layer that holds one of them, importing what that folder may (a model's `.util`, the imports above); one every module may use, a field's schema too, is a group of its subject's package (`schema`)." (K5, I4; Intent line 15; [D] parts 177, 180: "at the lowest layer that holds one of them", decisions F6; the place after `:23-25` as built, facts F18) |
| after `:73-75` (new) | "A union of `Model.Class`es is tagged by `SchemaUnion.toTagged(<tag>)`, and a column a variant never fills is `SchemaField.Never` (`packages/schema`)." (B4; `L2.66`, `L2.72`) |

The new `application/core/chat/CLAUDE.md`, whole:

```md
# chat

- `ChatAssistant`, in `infra/adapters/`, is the module's one adapter to the language model: every
  call the chat makes to it, a method per output (`reply`, `summarise`, `proposeTitle`), its
  prompts the statics of `ChatAssistantPrompt` in the same file; no port in front of it.
- The assistant holds one `LanguageModel` per purpose and rebuilds each request from the database:
  `effect/ai`'s `Chat`, `Model`, `ResponseIdTracker` and `AnthropicConfig` are left out on purpose.
```

**I3. `kernel/CLAUDE.md:26-27`** "its entity and repository sit in the module that writes it" →
"its repository (and, in user and usage, its entity) sits in the module that writes it", rewrapped
so "drizzle-kit reads only" stays on its lines (41 → 41; `git ls-files application/core/chat |
grep -c entity`: 0).

**I4. Where a tool every module may use is named** (D32). The first revision put "A tool every
module may use (a step, a field's schema) that holds no business rule is a group of the package of
its subject (`schema`, `config`)." in `packages/CLAUDE.md`, which loads only for a file already in
`packages/`, where the line is kept; a change that breaks it writes the tool in a module first
(`line-sits-in-its-layer`: "that of the folder a change that breaks it edits first";
rules-for-rules F16). As built, D32 (a): the clause closes `application/CLAUDE.md`'s `.util`
bullet ("one every module may use, a field's schema too, is a group of its subject's package
(`schema`)"), and `packages/CLAUDE.md` stays as it is (16). The code: `SchemaField`, `SchemaUnion`
(`packages/schema/index.ts`), `ConfigFields` (`packages/config/config-fields.ts:32`).

##### J. Glossary and knowledge

- `glossary.md`: Use case (`:384`, "calls the domain services of several modules" → runs one
  command), Domain service (`:488`, the record-owner sense → B1's), Repository (`:499`), Store
  (`:264`), Aggregator (`:405`) (each → "older form, in user and usage"), Aggregate (`:397`), Rule
  (`:425`), State (`:432`), Policy (`:439`), Controller (`:343`), Service role (`:335`), Entity
  (`:270`); since the draft: Ask (`:74-80`, `:77` names `AskMessageUseCase.ask`, held), Chat state
  (`:122-126`), Util (`:466-471`, "A model's `<model>.util.ts`" → K5's shared step), Composition
  (`:513-519`, its quota example → a meter, D19); Move (`:445`) stays as it is, "arrow" inside its
  definition the edge; new: Variant. 17 entries.
- `architecture.md`: the DDD map `:236-249` and departures `:251-260`, the layout lines of H; since
  the draft: "A use case" `:410-422` (a module's own use cases in its `use-cases/`), the service step
  `:512-522` (its wrap-or-compose link names a meter, D19), the exemplar table's `.util` row `:324`
  (K5); the links to `one-owner-per-record`, the one renamed id linked outside its own rule
  (`git grep -n
  'one-owner-per-record\|module-flow-in-its-own-service\|status-move-is-a-checked-transition\|variation-by-a-closed-key'
  3bd280fb8e -- .claude README.md docs/knowledge '*CLAUDE.md'`, by line: `README.md:175`,
  `ai.md:139`, `architecture.md:260`, `:472`, `glossary.md:408`; the other ids only in their own
  headings). `roadmap.md:1348` keeps its link, a record H leaves (facts F7).
- `tooling.md:108` "`__e2e__/data/`" → "`__e2e__/` mirroring the source"; `ai.md`: the lines
  review L2.58 named. Ends Later «The glossary and the map» and «More fact and doc lines the move
  makes false».

##### K. Since the draft: the owner's bends of parts 165 to 187 written into the rules

Each block ends a difference the code holds since `L2.65` to `L2.72` on the owner's word, which
`difference-ends-in-rule-or-code` asks to end in a rule or the code, by a change made on his word;
the code end is the form he turned down (a wrap for the limits, a `RunSend`-like service, a class
factory), so each is a rule's text, D19 to D24 in §5.

**K1. `wrap-or-compose-by-who-needs-it` and `unit-keeps-one-purpose`: a check is the unit's own**
(D19). Decision: [D] parts 170, 177, 178: the limits are a line of the use case after the chat's
check, `Effect.interruptible` (`ask-message.use-case.ts:75`, `retry-message.use-case.ts:55`); the
wrap went (`L2.67`), 409 before 429 (`L2.68`). Today `principles/units.md:40-45` says "a check
that refuses by a total over other records (a quota or a budget …) or by another module's answer
is never the unit's own purpose", so the rule asks a wrap where the code has a line. Home: the
two rules that decide it, by their texts; no third rule (`one-home-per-requirement`). End: the
rule changed: a check that decides whether an operation runs is the unit's own purpose, whatever
it reads, and a wrap of an application unit adds only what changes how each call runs. `unit-keeps-one-purpose`'s Subject
gains the definition, so the two rules share one sense of "purpose"
(`rules-agree-where-they-meet`). Whole, as built (81 → 84):

````md
### unit-keeps-one-purpose
- **Subject:** any unit a change adds or edits. A unit is a function, a business rule, a service
  or a use case; its purpose is what it is for, a check that decides whether its operation runs
  included, whatever the check reads.
- **Requirement:** it holds exactly one purpose. A fix, or more of that same purpose (one more
  field of its model, one more filter of its read, a write of its own records it lacked), edits
  it; behaviour of another purpose arrives as a new unit around or over it; a new unit that would
  only forward to another, owning nothing, is not made.
- **Applicability:** every unit a team writes and extends.
  - A unit owns what its callers go through: a kind of record, a published surface that keeps
    inner units out of its callers' reach, a seam a test or a host replaces. Such a unit has a
    purpose even when its methods only forward.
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
  no holder reaches the old one without it; where an operation
  added later must get the behaviour too (a meter on each call), the wrap implements every
  operation of the interface by name and forwards none implicitly. Where only some callers need
  it, it is a composed unit: a new unit over the old one, named for what it adds, while the other
  callers keep the old one.
- **Applicability:** behaviour that is not the unit's own purpose.
  - Behaviour that is the unit's own purpose is outside this rule, even when every holder needs
    it: a check that decides whether the operation runs is such behaviour, whatever it reads (the
    record the operation acts on, a total over other records such as a quota or a budget, another
    module's answer). A wrap of an application unit adds only what changes how each call runs,
    never whether it is allowed.
  - A transport's pipeline that recognises or refuses the caller before any handler runs (a
    middleware) is outside this rule.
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
````

With it `effect/layers.md`: `layerWithLimit` → `layerMetered` (`:35`, `:57`), `:80`
`OrderAggregator.of` → `PaymentGateway.of`, and the example becomes a meter's wrap (`:90-112`, as
built; 118 → 112):

```ts
static readonly layerNoDeps = Layer.effect(this, this.make)

static readonly layerMeteredNoDeps = Layer.effect(
  this,
  Effect.gen(function* () {
    const inner = yield* PaymentGateway
    const meter = yield* CallMeter
    const charge = Effect.fnUntraced(function* (payment: Payment) {
      yield* meter.count('charge')
      return yield* inner.charge(payment)
    })
    const refund = Effect.fnUntraced(function* (payment: Payment) {
      yield* meter.count('refund')
      return yield* inner.refund(payment)
    })
    return PaymentGateway.of({ charge, refund })
  }),
).pipe(Layer.provide(this.layerNoDeps))

// the only closed construction, so no holder reaches the gateway unmetered
static readonly layerMetered = this.layerMeteredNoDeps.pipe(Layer.provide(CallMeter.layer))
```

`unit-closes-over-its-own-dependencies`' clause on a unit every host takes wrapped
(`principles/services.md:45-46`) stays: a meter's wrap is still a wrap, and its text names no
limit. Could K1 have been an Applicability of `unit-keeps-one-purpose` alone? No: the strict text
that asks the wrap is `wrap-or-compose-by-who-needs-it`'s, and a detail in the other rule would
leave it saying the opposite (`rules-agree-where-they-meet`). The cost: a new command that must be
limited gets no limit unless its use case writes the line; the type checker no longer refuses a
forgotten one (Later «A limit lost for new commands» stays open); and a1 reverses the owner's
principle of 2026-11-19, from which the rule grew (lab.md [D] parts 170, 177, 178), for every
module: no check of whether a call is allowed is a wrap any more (D19 puts a2, the narrower end,
beside it). Not compiled: the meter example.

Since the first revision: the credential example goes, as nothing asked for it (decisions F7);
"never whether it is allowed" binds "a wrap of an application unit", and a transport's pipeline
that recognises or refuses the caller before any handler runs (a middleware) is left by its kind,
as `transport-stays-in-the-handler` accepts one ("the caller a middleware recognised",
`principles/flows.md:32-33` in the copy) and the code has one
(`apps/rest-api/identity/identity.middleware.ts:14-20`, `IdentityMiddleware` with its
`IdentityUnknownError`) (rules-for-rules F7). Both load on `apps/**/*.ts`.

**K2. `effect-write-to-its-follow-up-uninterruptible`: an interruptible step before the first
write** (D20). Decision: [D] parts 170, 177, 178 and 192 (the abort behaviour kept: an abort
during the limits' reads stores nothing; `L2.74`'s cases hold it, its message: without
`Effect.interruptible` 4 cases fail). Today `effect/errors.md:93-98` makes the flow's whole
`Effect.fn` uninterruptible and names one exception, "a long outside call inside it", which the
limits' line is not. End: a detail, where the text reads two ways. Proposed, the Applicability and
the Purpose as built (101 → 105):

```md
- **Applicability:** Effect 4 code that follows up a write; a flow with nothing after its write
  needs none. A start's own read and write sit inside the region of the flow that calls them. A
  step before the flow's first write, inside its uninterruptible `Effect.fn`, may be
  `Effect.interruptible` on its own: an interrupt that arrived earlier in the flow then ends it
  there, before any write.
- **Purpose:** an interrupt (a shutdown, a timeout, a caller's abort) waits for the region to
  end, so it never lands between a write and its follow-up; only the long call and a step before
  the first write stay cancellable.
```

Since the first revision the step sits "before the flow's first write, inside its uninterruptible
`Effect.fn`", the case meant (`ask-message.use-case.ts:75`,
`limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)` inside the uninterruptible
flow), where "before the region's first write" also read as a step outside the region; the Purpose
names it beside the long call, which it contradicted (rules-for-rules F12).

Effect at the pin: "If interruption is pending when the fiber enters this region, it takes effect
before the wrapped effect starts." (`Effect.ts:7934`, `interruptible` at `:7954`). It is an
Applicability of this rule, as it is the rule that sets the region and its one exception.

**K3. `one-source-per-fact`: each flow may write its own recovery** (D21). Decision: [D] parts 169,
177: `RunSend` went (`L2.65`), and each use case fails the Run it stored when the queue refuses its
send (`ask:80-88`, `retry:63-71`), written twice against `one-source-per-fact` (strict). The rule
the recovery applies, `RunFactory.fail`, is defined once (`domain/run/run-factory.ts:51`). End: a
detail of the rule's text, on the owner's word, which took the drift two recoveries can have as
the cost (D21). Proposed, an item after `principles/simplicity.md:66`, as built (93 → 95):

```md
  - Each flow may write its own recovery over the record it stored (a refused send that fails
    it), the move the recovery applies defined once.
```

It is an allowance, not the first revision's "that flow's own and no copy: each flow writes its
own", which hid the drift the owner accepted and forbade a shared recovery wherever one would fit
(decisions F8). It meets `step-used-once-stays-in-its-flow`, whose "a step used in two places
becomes a declaration" left out only "the recovery at a flow's tail"; chat's recoveries sit on the
send, a step inside the flow (`ask:80-88`, `retry:63-71`), so that item widens to "a recovery a
flow makes over the record it stored, at its tail or at the step whose failure it catches, is no
step of it" (K5's block; rules-for-rules F8).

**K4. `operations-grouped-by-meaning`: a schema in its group** (D23). Decision: [D] parts 183 to
187 (`SchemaField.Never`, `L2.70`, `L2.72`). Today `typescript/typescript.md:14-22` makes "a single
fixed value … that another file reads" a top-level constant, which `SchemaField.Never` (a static
read by `run.model.ts`) breaks, read literally (Later «`SchemaField.Never` … as a static»). End: a
detail added to its "does not hold for" list (`:24-32`), as a schema a group exports is one of the
group's operations' kind, and its Purpose (find a value by its meaning) holds. Proposed, as built:

```md
  - a schema that a group of schemas exports (`MoneySchemas.Cents`), a static of that group, a
    group of one member included;
```

The other end, a rename to a top-level constant, undoes the owner's parts 183 to 187, so it is no
option. Neighbour: `ConfigFields.Port` (`packages/config/config-fields.ts:34`). The example names
`MoneySchemas.Cents`, as `OrderFields` is an order's insert fields in the other examples of
`typescript.md` (`:44-45`, `:84`) and of `arguments.md` (rules-for-rules F15, decisions F14).

**K5. `step-used-once-stays-in-its-flow`: where a shared pure step sits** (D24). Decision: [D]
parts 177, 180 (option A): a helper that holds no business rule has no folder; it is a
`<subject>.util.ts` beside its callers, at the lowest layer that holds one of them; the generic
level is a package by its subject; admitted when pure, deciding no rule, with a second calling
file, more than one library call, and named for what it builds; no code moves in this lab. Today
`principles/steps.md:53`: "A step used in two places becomes a declaration." End: the rule
changed, its last sentence, so the place sits where a step's place is already decided; the facts
(`.util`, the package) go to the `CLAUDE.md` lines of I2 and I4. Proposed, whole, as built
(62 → 67):

```md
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
```

Since the first revision: "called from a second file" and the lowest layer (I2) are part 180's own
words, where "used in two places" and "in any folder" said more (decisions F6); the single call
"that holds no value of its own" leaves a call that holds a fact two places need (a retry's
schedule) to `one-source-per-fact`, where "written at each call" put an "each" over it
(rules-for-rules F9); the recovery item widens for K3 (rules-for-rules F8).

What it leaves to others: whether the step holds a rule is `business-rule-is-pure`'s (B1, a rule
goes to `domain/`); which part may import which is the import zones'; a copy across parts is
`one-source-per-fact`'s. A schema (K4) is a value, not a step, so the second-file condition does
not bind `SchemaField.Never`. Could it be an Applicability of `files-sit-with-what-changes-with-them`?
No: that rule's Subject is a model's files inside the domain, and this step holds no model's
rule. The research's standalone rule (`shared-step-sits-nearest-its-callers`, helpers-home
options §5) restated five rules and shrank to this sentence.

**K6. `.mapper`: no edit** (D25, answered by part 180, whose option A left it). The suffix stays in
the closed list (`.claude/CLAUDE.md:59`) with no file, as `architecture.md:540` names its slot (an
api's wire mapper) and `effect/modules.md:93` and `principles/flows.md:37`
(`OrderMapper.build(order)`) use the kind.

**K7. The order of an ask's refusals: no rule** (D27). 409 before 429 is held by `L2.68`'s cases
and is a product choice; Later «The order of an ask's refusals» is closed (struck in `lab.md`).

#### 3. Rules met and limits

**Line counts**, before by `git show 3bd280fb8e:<file> | wc -l`, after by `wc -l` of the built
copy (`l3/proposed-v3/`, every edit of §2 applied with each recommended option, no D15 item),
printed by `l3/build_v3.py`:

| File | Before | After |
|---|---|---|
| `.claude/CLAUDE.md` | 120 | 120 |
| `application/CLAUDE.md` | 104 | 120 |
| `application/core/chat/CLAUDE.md` (new) | — | 7 |
| `kernel/CLAUDE.md` | 41 | 41 |
| `packages/CLAUDE.md` | 16 | 16 (unchanged, D32) |
| `principles/arguments.md` (new) | — | 55 |
| `principles/business-rules.md` | 50 | 80 |
| `principles/choices.md` (new) | — | 58 |
| `principles/deliveries.md` | 73 | 84 |
| `principles/failures.md` | 91 | 91 |
| `principles/flows.md` | 119 | 75 |
| `principles/functions.md` | 108 | 79 |
| `principles/imports.md` | 86 | 86 |
| `principles/module-flows.md` | 51 | 51 |
| `principles/modules.md` | 61 | 59 |
| `principles/names.md` | 105 | 107 |
| `principles/records.md` | 74 | 73 |
| `principles/services.md` | 87 | 89 |
| `principles/simplicity.md` | 93 | 95 |
| `principles/steps.md` | 62 | 67 |
| `principles/units.md` | 81 | 84 |
| `principles/words.md`, `writes.md` | 67, 75 | 67, 75 (76 with D15-A) |
| `effect/errors.md` | 101 | 105 |
| `effect/functions.md` | 120 | 119 |
| `effect/layers.md` | 118 | 112 |
| `effect/modules.md` | 99 | 107 |
| `effect/schemas.md` | 82 | 87 |
| `data/models.md` | 101 | 111 |
| `data/repositories.md` | 106 | 109 |
| `tests/effect.md` | 117 | 117 |
| `typescript/typescript.md` | 100 | 114 |

None passes 120; `.claude/CLAUDE.md` and `application/CLAUDE.md` sit at it, so a line added to
either later moves a fact to a subfolder's `CLAUDE.md` (`instruction-file-within-its-limit`), as I2
already does for chat's two `ChatAssistant` bullets. No new line of the copies passes 100
characters outside a code block or a table (counted in characters by a python scan of the
copies); two lines over 100 are as at `3bd280fb8e`
(`effect/modules.md`'s code example, `:57` there and `:64` in the copy; `typescript.md:11`, a
heading).

**Rules that now meet in one case**, each settled in the text:
- `choice-over-a-closed-set-is-total` and `effect-module-for-the-shape`: the principle says total
  and which kind; the idiom names Effect's forms and its default arms, and bans nothing itself.
  `:48`'s `??` and ternary on a library's `null` are A1's combinator item; `:65-66`'s early return
  is A1's item of a choice of two.
- `choice-over-a-closed-set-is-total` and `flow-reads-in-run-order`: `:19` now reads "an early
  return, or by raising the refusal a check hands back", which is C1's form; the early return is
  A1's.
- `choice-over-a-closed-set-is-total` and `generic-carries-the-variant`: the refinement a generic
  read uses (`Order.isAnyOf(statuses)`) is named in A1 as choosing nothing.
- `status-move-is-a-typed-function` and `concurrent-rule-is-a-guard-in-the-write`: B2 states
  nothing of the where; the guard is the other rule's alone.
- `status-move-is-a-typed-function` and `business-rule-is-pure`: B1 asks for "a pick or the
  variant of a union it acts on", B2 for the variant left or the union of those sharing a target
  (`RunFactory.fail(active: ActiveRun, …)` passes both).
- `fields-by-status-are-a-union` and `effect-model-variants`: principle and idiom; B3 leaves the
  choice to A1. `invariant-lives-in-the-schema`'s subset clause leaves a union's variants to B4.
- `one-repository-per-record`, `command-runs-in-its-use-case`, `one-unit-per-actor-and-aggregate`:
  B5 leaves which unit orders the writes; B6 takes it and leaves a plain act ("Not part of it: a
  plain act."), which F4 alone sends to its repository; the use case's reads are B6's alone, F4
  saying only "forwarded to its use case as one call".
- `command-runs-in-its-use-case` and `cross-module-flow-is-one-use-case`: B6 leaves a command over
  two modules; B7's rule takes it.
- `pure-code-returns-plain-values` and `effect-function-form`: a check leaves `fnUntraced`'s list
  (C2).
- `not-found-is-a-value-below-its-reader` and `repository-question-is-a-where`: the latter leaves
  "how a select-one reports absence" (`data/repositories.md:41`), the former now takes it.
- `argument-shapes-derive-from-the-model` and `files-sit-with-what-changes-with-them`: the first
  places a shape's type, the second a model's files; no case asks both.
- `unit-closes-over-its-own-dependencies` and `business-rule-is-pure`: a unit that uses a
  repository is a service; a rule that needs a read gets the value from its caller.
- `wrap-or-compose-by-who-needs-it` and `unit-keeps-one-purpose`: one sense of a unit's purpose,
  a check that decides whether it runs included (K1).
- `wrap-or-compose-by-who-needs-it` and `wrap-provides-the-same-tag`: the meter's example is the
  same case in both (`charge`, `refund`; `layerMetered`).
- `effect-write-to-its-follow-up-uninterruptible` and `flow-commits-whole-or-writes-nothing`: the
  limits' line sits after the check and before the first write in both (E1's `:47-49`, K2).
- `one-source-per-fact` and `command-runs-in-its-use-case`: the recovery is a write of the use
  case's own (B6), and K3 lets each flow write its own, the move defined once.
- `one-source-per-fact` and `step-used-once-stays-in-its-flow`: a recovery at the step it catches
  is no step (K5's item), so "a step used in two places becomes a declaration" does not take it;
  a library call that holds a value two places need is left to `one-source-per-fact` (K5).
- `wrap-or-compose-by-who-needs-it` and `transport-stays-in-the-handler`: a middleware that
  recognises or refuses the caller is left by its kind (K1).
- `argument-shapes-derive-from-the-model` and `repository-question-is-a-where`: the record key is
  defined once, in the latter, and the former leaves what a repository's where must hold (F3).
- `choice-over-a-closed-set-is-total` and `effect-module-for-the-shape`: a two-way condition over
  open data is no closed set (A1's item), and the idiom's "a choice of three arms or more over
  conditions `Match`" leaves it plain.
- `name-carries-its-role` and `application/CLAUDE.md`'s layout: a file in a folder named for its
  kind takes the suffix the instructions give that folder, none for chat's `services/` (D31).
- `command-runs-in-its-use-case` and the reply's `withRun`: the step that holds the work inside a
  Run's status checks and writes that Run itself (B6's item, D29).
- `fields-by-status-are-a-union` and a wire schema: B3 leaves the wire by its kind (part 44's
  other whole form).
- `business-rule-is-pure` and `step-used-once-stays-in-its-flow`: a value that decides a rule goes
  to the domain (B1's item); one that does not is a step, written at its call or, shared, a step's
  declaration (K5).
- `operations-grouped-by-meaning` and `effect-model-variants`: the never-filled field is a static
  of its group (K4), named in B4 only as "the never-filled field the project's instructions name".
- `port-speaks-the-domain` and `repository-question-is-a-where`: the first says a repository is
  an edge, the second what it answers (F1).

**Words with one sense.** "move" keeps the glossary's sense (`glossary.md:445`); "factory" in a
rule group's name (`<Model>Factory`) is a fact line of `application/CLAUDE.md`, and no rule's
text uses it in a second sense (`names.md:43`'s "a factory of one kind of resource" stays, the only
use in a rule); "service" in the root is "a module's service", and B1 and B9 name the domain's
kind "a rule group over two or more models", B1 adding "(a domain service, its functions statics,
no service of the context)", so the word keeps one sense; "record key" is defined once, in
`repository-question-is-a-where`; `OrderFields` is an order's insert fields in every example, and
K4's group of schemas is `MoneySchemas`; "purpose" is one sense in K1's two rules; "step" keeps
`step-used-once-stays-in-its-flow`'s sense in K5 and K3; "meter" is the role of
`application/CLAUDE.md`'s `Meter` line and the example's `CallMeter`.

**Scopes.** `principles/arguments.md` and `principles/choices.md` take the six globs of the files
they leave (`principles/flows.md:2-8`, `principles/functions.md:2-8`). `application/core/chat/
CLAUDE.md` loads for files under chat's folder alone, where its two facts act. Every other rule
keeps its file and scope; `data/models.md`'s `paths:` include `packages/schema/**`, where
`SchemaField` and `SchemaUnion` sit. `deployed-names.md:3`'s glob `application/*/*/infra/queues/**`
matches chat's queues and is the place a new module's queues take (I2).

**`make review-rules`:** not run in this pass (no make target, by the brief); the draft's run at
`82fa3e56c6` listed 45 rule files for `BASE=main`, and with L3 two files are added.

#### 4. The one pass over the code

What is still to do at `3bd280fb8e` in `application/core/chat` and its callers, found by
`git grep -n` of each form a changed line names (`Effect.fnUntraced` in `domain/`, `? … :` and
`if (` over a status or a `_tag`, `Match.valueTags`, `Where =`, `transaction.run`), each place
reread at `3bd280fb8e`. Done since the draft and so no round: `RunSend` (`L2.65`), the limits'
line (`L2.67`), the refusals' order (`L2.68`), `withRun` (`L2.69`, `L2.77`), the union helper and
the never-filled field (`L2.66`, `L2.70`, `L2.72`), the token counts (`L2.71`). None of the rounds
changes a name or a signature chat's root entry or its `/domain` publishes (chat's `index.ts`: the
controller and its where types, `ChatAssistant`, `ReplyToMessageUseCase`, `TitleChatUseCase`,
`UserRunLimit`); round 4 narrows the `where` of the Run recorder the `/testing` entry re-exports
(`__tests__/testing/index.ts`: `export * from '#testing/chat/chat-repository.test-fake'`; the
recorder's `update: (set: Run, where: RunUpdateWhere)` at `:123`), which no file outside chat names
(`git grep -n 'RunUpdateWhere\|recordRun' 3bd280fb8e -- apps kernel packages runtime scripts`:
none). Each round
is one commit, its subject opened by its round id (`L3.<n>`, numbered as they land after the
Shape's own record), `make check` green under each:

| Round | Places at `3bd280fb8e` | Line it breaks | Becomes | Files |
|---|---|---|---|---|
| 1 | `domain/run-limit/run-limit-policy.ts:10-17` (`Effect.fnUntraced`, `if (active >= limit) return yield* …`); caller `services/run-limiter.ts:48` | C1, C2 | `ensureBelow(active, { limit, userId }): Result.Result<void, RunLimitReachedError>`; the caller `yield* Effect.fromResult(RunLimitPolicy.ensureBelow(…))`; its test reads the `Result` | `run-limit-policy.ts`, `run-limiter.ts`, `__tests__/domain/run-limit/run-limit-policy.test.ts` |
| 2 | `domain/run/run-start.ts:31-44` `RunStart.decide`; caller `withRun`, `use-cases/reply-to-message.use-case.ts:74-75` (`Match.valueTags` over a `Data.taggedEnum`) | D30 (B13, `decide`), A2 (its own `$match`), Q1 | Q1-A: `const active = yield* Effect.fromResult(RunPolicy.ensureActive(newest))`, then `RunStartOutcome.$match(RunFactory.buildStartOutcome(active), { Abandoned: …, Started: … })` (`Data.ts:365`); `RunStart` goes, `RunStartOutcome` moves beside the moves; Q1-B: `RunStart.buildOutcome(newest)`, same signature, with `$match`; with D29 (b), the check moves to `reply` and `withRun` takes the `ActiveRun` | `run-start.ts` (deleted), `run-factory.ts`, `reply-to-message.use-case.ts`, `__tests__/domain/run/run-start.test.ts` → `run-factory.test.ts` |
| 3 | only with D9 (A): `infra/data/run.repository.ts:27-34`, `:41-45`, `:67-70`, `:92-106`: `getOne<S>`, `RunStatusWhere`, `RunWhere`'s parameter, `hasStatusIn` with its `Run.isAnyOf` (`:45`), the refine and getOne's `WORKAROUND(no issue)` (`:95`); insert's `WORKAROUND(no issue)` (`:111`) stays | D9 (no caller narrows: `user-chat-controller.ts:152` passes `{ chatId, id, userId }`) | D9-A: `getOne(where: RunWhere): Effect<Run, RunNotFoundError>` | `run.repository.ts`, `__e2e__/infra/data/run.repository.e2e.ts` (the fake stands in for no `getOne` of the Run: `chat-repository.test-fake.ts:109-123`) |
| 4 | `run.repository.ts:37-38` `RunUpdateWhere.status?` | `concurrent-rule-is-a-guard-in-the-write` (`writes.md:62-64`), unchanged by L3, applied | `status` required, a list (N5); every caller already passes it: `ask-message.use-case.ts:83-86`, `retry-message.use-case.ts:66-69`, `reply-to-message.use-case.ts:78`, `:81`, `:86-89`, `:143`, and the e2e's. Ends Later «An update whose where leaves out `status` compiles unguarded» | `run.repository.ts`, `chat-repository.test-fake.ts` |
| 5 | `use-cases/ask-message.use-case.ts:23` (`Pick<UserMessage, 'chatId' \| 'userId'>`), `:73`; caller `user-chat-controller.ts:159`; `services/chat-context-reader.ts:12`, `:38` `ContextChatWhere`; caller `reply-to-message.use-case.ts:100` | F3 (a filter keyed by the read record's own id) | `AskMessageWhere = Pick<Chat, 'id' \| 'userId'>`, `chats.getOne(where)`, the controller passing `{ id, userId }`; `ContextChatWhere = Pick<Chat, 'id' \| 'userId'>`, the reply passing `{ id: userMessage.chatId, userId: userMessage.userId }` | `ask-message.use-case.ts`, `user-chat-controller.ts`, `chat-context-reader.ts`, `reply-to-message.use-case.ts`, their tests |
| 6 | `domain/run/run.model.ts:38-42` `'id' in this.where ? … : …`; `__tests__/use-cases/reply-to-message.use-case.test.ts:164` `set.status === 'failed' ? … : ''` | A1 (a branch over a union) | `Match.value(this.where).pipe(Match.when({ id: Match.defined }, …), Match.when({ userMessageId: Match.defined }, …), Match.exhaustive)` (P2 shown); `Run.match(set, { failed: ({ failure }) => failure.cause, queued: () => '', started: () => '', completed: () => '' })` | `run.model.ts`, `reply-to-message.use-case.test.ts` |
| 7 | `use-cases/retry-message.use-case.ts:56` `.pipe(transaction.run)` | D15-A | `runs.insert(…)`; `DbTransaction` leaves the use case and its layer (`:78-85`) | `retry-message.use-case.ts`, its test; E1's item lands with the rules |
| 8 | `domain/run/run-factory.ts:19-27` `RunFields`, made by two groups | F3's Applicability (D6) | moves to `domain/run/run.model.ts`; importers follow | `run-factory.ts`, `run.model.ts`, `chat-retry.ts`, `run.repository.ts`, `chat-repository.test-fake.ts`, `run.repository.e2e.ts` |
| 9 | `infra/settings/user-run-limit.ts:26` `'USER_ACTIVE_RUNS_LIMIT' in env ? Option.some(…) : Option.none()` | A1 (a ternary over a union's shapes, each giving a value) | D1: `Match.value(env).pipe(Match.when({ USER_ACTIVE_RUNS_LIMIT_ENABLED: true }, (on) => Option.some(on.USER_ACTIVE_RUNS_LIMIT)), Match.when({ USER_ACTIVE_RUNS_LIMIT_ENABLED: Match.is(false) }, () => Option.none()), Match.when({ USER_ACTIVE_RUNS_LIMIT_ENABLED: Match.undefined }, () => Option.none()), Match.exhaustive)` (P7 shown: compiles; without the `undefined` arm it fails, TS2345) | `user-run-limit.ts`; a case in `__tests__/services/run-limiter.test.ts` or a new `__tests__/infra/settings/user-run-limit.test.ts` for each shape |

Then, once the owner has read the rounds and said "the code is good" (the lab's No-go "No edit of
a rule or a `CLAUDE.md` line before the code is accepted"; [D] parts 8, 38, 41; `grep -n 'code is
good'` over `lab.md` and `request.md` finds no acceptance yet), the rules and the docs, by group,
each a `:memo: docs` commit: A (choices); B and C (the building blocks, a refusal); E and F
(flows, repositories, shapes); K (the owner's bends); I (the `CLAUDE.md` files); H and J
(glossary, map, README tiles). Landing the code first also means no rule stands against code a
later round fixes. Q2 asks whether each of the two parts is one agent's run with one review after
it (part 195's way, asked for L4).

Left as they are, each checked against the final lines:
- early returns over a choice of two where one side only leaves: `ask-message.use-case.ts:90`,
  `run-limiter.ts:40`;
- sets written at the call (B1's value item): `reply-to-message.use-case.ts:130-137`
  (`{ context: Option.some(next) }`), `title-chat.use-case.ts:59`, `user-chat-controller.ts:114`;
- `chat-assistant.llm.ts:178` `Effect.filterOrFail` over the language model's answer (open data,
  A2's second form); `message.model.ts:26-31`, one field's inline check (B11's exception);
  `chat-assistant.llm.ts:84-95`, the answer's local schema (B14's `port-speaks-the-domain` row);
- the `Message.isAnyOf([author])` refinement in `message.repository.ts:49`, and under D9 (B)
  `Run.isAnyOf(statuses)` in `run.repository.ts:45` (A1: a refinement to the variants its caller
  named; with D9 (A) round 3 drops the second); `ChatAsk.isNew` (`chat-ask.ts:38`), a predicate
  over an optional, used by an early return;
- the limits' line (`ask:75`, `retry:55`) and the two recoveries (`ask:80-88`, `retry:63-71`),
  which K1 to K3 write into the rules;
- `withRun` in `ReplyToMessageUseCase` (parts 197 to 200: it moves to `services/run/` when a
  second flow starts a Run).

Outside chat, left for L4 (part 193; §7): usage `llm-usage-totals-policy.ts:18,37` and scripts
`stage-policy.ts:10`, `worktree-policy.ts:17,26,37,42,53,67` (checks as `Effect.fnUntraced`, C1);
one-case branches `kernel/config/config-stage.ts:59`, `kernel/llm/llm-call.ts:47`,
`apps/web/vite.config.ts:16` (A1, each to read: open or closed set); usage's two toggles
(`llm-usage-global-budget.ts:32`, `user-llm-usage-limit.ts:36`, the form of round 9); user's and
usage's Stores, entities, `services/facade/` (B5, B8, F1); usage's price write that returns nothing
(F2); `LlmPriceStatement.setColumns` (`application/supporting/usage/data/llm-price.entity.ts:15`);
a `WhereOf` kernel type still to write, the way out lab.md's Later proposes (`git grep -c WhereOf
3bd280fb8e`: `lab.md` alone).

#### 5. Decisions for the owner

Answer each open row by its number: "take", or an option's letter. A row marked "answered" was
settled by your decisions since the draft and is not asked again; a row marked "→ D<n>" is part of
that row. "Forced" names the rule or decision that already asks for the change, so only its text
is yours to check, and such a row is answered by "take". Open rows: D1 to D9, D12, D15, D16, D19,
D21, D22, D24, D27, D29 to D32; forced, the wording to check: D14, D20, D23, D26.

| # | What changes | Options, text and cost | Forced | Recommendation |
|---|---|---|---|---|
| D1 | A1-A3: every choice over a closed set total; a match for behaviour, a table for a value; an early return where one side of a choice of two only leaves; a combinator, `??`, a ternary on a library's `null` and an `isAnyOf` refinement choose nothing; since the first revision, a condition over open data is no closed set and a flag that restates a case is a branch on it. With it round 9 (the former D17): `user-run-limit.ts:26` becomes a total `Match.value` with an arm per shape and `Match.exhaustive` (P7 shown), and L4 writes usage's two toggles the same way | Cost: agents write a match where they wrote a ternary; chat rounds 2, 6, 9; outside chat 3 branches to read and an uncounted rest (L4) | round 9: A1's strict text (the former D17's other option kept a known break) | take |
| D2 | B1-B7, B9: a repository per record, a use case per command, moves typed from their variant, unions by status, no event from the domain. Since the draft: B3 "keeping every other field as one that never holds a value"; B6 drops the sender example and the handler's read before forwarding, as `L2.65` and `L2.67` removed both. Since the first revision: B1's value made "by a rule of the domain", a unit's conversion no rule; "a rule group over two or more models" for the domain service (B1, B9); B3 leaves the wire; B6 leaves a plain act to F4; B9's Subject names what it binds | Cost: `Store`, `Aggregator`, the `Move` group and "record owner" leave the rules; user and usage keep them until L4; chat round 4 applies the guard B2 leans on | B3's word: parts 183-187 | take |
| D3 | C1-C2: a refusal is a `Result` raised by `Effect.fromResult`; a check leaves `fnUntraced`'s list. Since the draft: "a step that writes a status move" keeps its span (`withRun` is one) | Cost: chat round 1; usage 2 and scripts 7 places (L4) | — | take |
| D4 | E1: a check's read may run before the transaction; a rival is the guard's matter | Cost: unverified (P4); a flow whose write carries no guard loses nothing only if P4 holds. The code does it since `L2.57` | part 161 | take |
| D5 | F1, F2, F5: a repository answers the model, decoded; an insert or update returns the record as stored or the fields it generated. Since the first revision: three more clauses of `repository-question-is-a-where` say "model", and its Subject is the one definition of a record key, with "the user the records belong to" | Cost: user's and usage's entities and usage's price write (L4); chat none | — | take |
| D6 | F3, F4, F6: shapes keyed by the record read, an insert's input named `<Model>Fields` (parts 99, 101); a command forwarded to its use case; a generic carries the variant. With it round 8 (the former D13): `RunFields` moves from `run-factory.ts` to `run.model.ts`, as F3's Applicability places a shape two groups make; cost 5 files' imports | (a) F4 "is forwarded to its use case as one call": the controller stays the one way in (part 24) and its two methods only forward, which `unit-keeps-one-purpose` allows for a published surface (`units.md:21-23`). (b) "the handler calls the command's use case": the controller holds reads and plain acts only; undoes part 24 and changes `apps/rest-api`'s handlers | round 8: F3's Applicability | a |
| D7 | B8, B12, B14: the role table, the verbs, the examples (`decide` is D30); B14's layers row follows D19 | Cost: 16 example lines in 7 files | — | take |
| D8 | I, J: the `CLAUDE.md` files and the docs rewritten to the code. Since the draft: chat's two `ChatAssistant` bullets move to a new `application/core/chat/CLAUDE.md`; the docs add a use case's section, the service step, the exemplar's `.util` row, glossary Ask, Chat state, Util, Composition. Since the first revision: user's, usage's and identity's folders as `git ls-tree` shows them; a queue of any module in `infra/queues/`; the codec line with the Stores and `decodeUnknown…`; `Builder` with the domain's rules; no `Aggregator` | Cost: `.claude/CLAUDE.md` and `application/CLAUDE.md` at 120; no code | the move: `instruction-file-within-its-limit`, `line-sits-in-its-layer` | take |
| D9 | `RunRepository.getOne<S>`, which no caller narrows (`user-chat-controller.ts:152`) | (A) round 3: drop it, `RunStatusWhere`, `hasStatusIn` with its `Run.isAnyOf`, and getOne's `WORKAROUND(no issue)` (`:95`): one file and its e2e; drops a generic part 109 asks for ("Generics is our power! We should use it where we could") and that the review of `L2.45` to `L2.49` kept as a design line. (B) keep it as the Run's form of `MessageRepository.getOne<A>`: one `WORKAROUND`, a helper type and a refinement no caller uses yet | — | B |
| D10 | The word "move" | answered (parts 86-89): kept in B2's id and text | — | answered |
| D11 | A1's early return over a union's two variants | answered (parts 114, 157, 158: "an `if` with an early return stays where one side only leaves"): it stands | — | answered |
| D12 | B11 (parts 132, 142, 148): a rule of the domain two fields share is a named schema each field reuses; a brand where two values of one primitive could mix or a port or a use case takes the value; the Tier | (a) as built: the idiom keeps Effect's form, its Tier naming "a shared rule's named schema" a form; a copy of the rule is raised as strict by `one-source-per-fact`, which already binds it. (b) the first revision's "a value whose rule two fields share declared once" in the idiom's strict Tier too: a second home of one requirement (`one-home-per-requirement`) | — | a |
| D13 | `RunFields` moves (round 8) | → D6 | — | → D6 |
| D14 | The use case's form (reads in its main function, its writes take prepared values) as B6's Requirement item | forced: a principle that binds every module is a rule, never a fact line; check the wording | `line-sits-in-its-layer` | take |
| D15 | The retry's transaction around its one insert (round 7) | (A) drop it and add E1's "A flow of one write commits it as that one statement, with no transaction opened." (1 line). (B) keep it, every use case opening one. Ends Later «The retry opens a transaction around its one insert» | — | A |
| D16 | Docs for people that name chat's units (H) | (A) rewrite by pattern and folder: about 26 lines in 5 docs (H) and the README tiles. (B) an Applicability making the map and the tiles a home for code names, kept by hand. Ends Later «Docs for people that name a unit or a file a rename makes false» | — | A |
| D17 | `user-run-limit.ts:26` (round 9) | → D1 | — | → D1 |
| D18 | The draft's B10 (`stored-value-made-by-the-domain`) | answered (parts 165, 177: the domain makes a value only where making it decides a rule); written as B1's Applicability item, not a rule of its own | `one-home-per-requirement` | answered |
| D19 | K1: `wrap-or-compose-by-who-needs-it` and `unit-keeps-one-purpose`, the limits of the ask and the retry | (a1) as built: a check that decides whether an operation runs is the unit's own purpose, whatever it reads; a wrap of an application unit adds only what changes how each call runs; a transport's middleware is left by its kind (forced with a1 by `rules-agree-where-they-meet`); the examples become a meter (`layerMetered`). Cost: it reverses the owner's principle of 2026-11-19 for every module, so no check of whether a call is allowed is a wrap any more; a new command that must be limited gets no limit unless its use case writes the line, and the type checker no longer refuses a forgotten one (Later «A limit lost for new commands» stays open). (a2) an Applicability for a use case alone: "a check a use case runs as a line of its flow, before its first write, is its own purpose"; a service's quota stays a wrap, which is what parts 170, 177, 178 decided and no more; cost: two forms of one kind of check, by the unit that holds it | the text is L3's (parts 170, 177, 178); the code end (a wrap) refused | a1: no refusing wrap is left in the code (`git grep -n 'static readonly layerWith' 3bd280fb8e -- application apps kernel packages runtime scripts`: none), and `RunLimiter` calls usage's limiter as a line (`run-limiter.ts:37-39`), so a1 states the one form the code holds |
| D20 | K2: `effect-write-to-its-follow-up-uninterruptible` allows an `Effect.interruptible` step "before the flow's first write, inside its uninterruptible `Effect.fn`" | forced; check the wording (3 lines in the Applicability, 1 in the Purpose) | the text is L3's (parts 170, 177, 178); part 192 kept the abort | take |
| D21 | K3: `one-source-per-fact` and the recovery written in each use case | (a) as built, an allowance: "Each flow may write its own recovery over the record it stored (a refused send that fails it), the move the recovery applies defined once.", with K5's item widened (a recovery at the step it catches is no step). Cost: two recoveries can drift apart, as parts 169, 177 accepted. (b) the first revision's "that flow's own and no copy: each flow writes its own": it also forbids one shared recovery where one would fit | the text is L3's (parts 169, 177); the code end (`RunSend`) refused | a |
| D22 | B4: a union by status as built, the project's two tools named as "the … the project's instructions name", and never a class's `extend` nor a function that returns a class | The tools' naming is forced. Open: the ban. (a) write it: the audit's reasons (`extend` cannot narrow a base's column; a factory needs two casts) bind the next module. (b) leave it out: the next agent may try either again | `rule-reads-whole-alone` (the naming); parts 172, 177, 178 | a |
| D23 | K4: `operations-grouped-by-meaning` does not hold for a schema a group of schemas exports (`MoneySchemas.Cents`) | forced; check the wording (2 lines); a rename to a top-level constant undoes parts 183-187 | parts 183-187 | take |
| D24 | K5: a pure step called from a second file, its callers in one part, is made once in a file named for its subject in the callers' folder the others may import, never in `utils`/`helpers`/`common`; a single library call that holds no value of its own is written at each call; a recovery at the step it catches is no step; I2's `.util` line, glossary Util | (a) as built (5 lines more in `steps.md`). (b) the research's standalone rule: restated five rules and shrank to this sentence | part 180 (option A) | a |
| D25 | `.mapper` in the closed suffix list, with no file | answered (part 180: option A left it on the list) | — | answered |
| D26 | B14: `port-speaks-the-domain` decodes "into the domain's values", and an answer only the edge reads is declared by no model, the edge's own schema built from the domain's field schemas decoding it | forced; check the wording | parts 171, 174 | take |
| D27 | The order of an ask's refusals (409 before 429) | (a) a rule line on the order of a flow's refusals. (b) none: a product choice held by `L2.68`'s cases; the Later item is closed | — | b |
| D28 | `LlmPriceStatement.setColumns`, a `WhereOf` kernel type to write, and the conversions in usage, user and scripts | answered (part 193): L4, in this lab | part 193 | answered |
| D29 | B6's main-function item against the reply's `withRun`, which checks (`RunStart.decide`) and writes the start in one `Effect.fn` step the owner kept (`reply-to-message.use-case.ts:70-92`; parts 197 to 200) | (a) as built, an Applicability item: "A step that holds the command's work inside a record's status (it starts the record, then fails it on an error) checks and writes that record itself." (2 lines; `withRun` stays as it is). (b) no item: the check moves into `reply`'s main function and `withRun` takes the narrowed `ActiveRun` (round 2 grows; the step's signature changes) | — | a: parts 197 to 200 kept the step as it is |
| D30 | B13: `decide` among the vague words of `name-and-body-say-one-thing`, which reverses the owner's `.decide` for `RunStart` (part 50, "ok"); Later «`decide` is a verb of no kind…» | (a) add the word (1 word in `words.md:28`): no act is named `decide` again, and Q1 (A) or (B) leaves none in the code. (b) leave `words.md` and add to `verb-marks-the-kind-of-work` that `decide` names an act's choice between outcomes, handing the outcome back; Q1 may then keep `RunStart.decide` (Q1 (C)) | — | a |
| D31 | `name-carries-its-role` ("its suffix comes from the project's closed list") against chat's `services/` and `controllers/` files with no suffix | (a) as built, an Applicability item: "A file in a folder the project's instructions name for one kind of unit takes the suffix they give that folder, which may be none (`services/order-notifier.ts`)." (2 lines); ends Later «The `.service` suffix dropped from chat». (b) no item: that Later item stays open, and chat's four files stay a break of a form clause | `difference-ends-in-rule-or-code` (an end is due) | a |
| D32 | Where the line on a tool every module may use lives (K5; part 180's generic level) | (a) as built: the close of `application/CLAUDE.md`'s `.util` bullet, read where a module's step is written; `apps/` and `runtime/` are not bound by it (their shared folders are Later lines). (b) the root `.claude/CLAUDE.md`, which binds every folder; it is at 120, so a fact of the root moves to a subfolder's `CLAUDE.md` first, which this Shape has not drawn. The first revision's place, `packages/CLAUDE.md`, loads only where the line is kept, so it is no option | `line-sits-in-its-layer` | a |

**[Q1:ai]** Split `RunStart.decide` (round 2)? It checks and builds in one static
(`run-start.ts:31-44`), where `ChatAsk` and `ChatRetry` hand a check (`ensureAllowed`, a `Result`)
and a build to the use case (Later «The chat's acts come in two forms», «`RunStart.decide` makes
the abandoned Run's next variant»).
- A: `withRun` yields `Effect.fromResult(RunPolicy.ensureActive(newest))` (exists,
  `run-policy.ts:8`) and matches `RunFactory.buildStartOutcome(active)` by its own `$match`;
  `RunStart` and its test go. Intent line 13's "Of the reply's acts, `RunStart.decide` checks and
  makes in one static" becomes "every act of the chat that can refuse is a `Result` check plus a
  pure build, which the use case composes; `MessageReply` builds the reply's fields and completes
  its Run".
- B: one static, renamed for its outcome (`RunStart.buildOutcome`), with the kind `<Model><Act>`
  in I2 and a detail in `verb-marks-the-kind-of-work` that a build may hand back a `Result`.
- C, only with D30 (b): `RunStart.decide` stays as it is.

A holds whatever D30 answers; B renames because D30 (a) makes `decide` vague. Recommendation: A,
one form of an act in the chat and no new kind. Split it as in A?

**[Q2:ai]** Run the code rounds as one agent's run from this Shape with one review after it, stop
for your "the code is good", and then land the six rule and doc commits as a second run with its
own review? Part 195 asked for one run where quality holds (for L4); the lab's No-go ("No edit of a
rule or a `CLAUDE.md` line before the code is accepted"; parts 8, 38, 41) keeps your stop between
the two, and the first revision's one run for both bent it unnamed (decisions F1). The other way,
a review per round, is L2's, which part 195 found too slow. Recommendation: two runs with your
stop between. Take it?

- [N1:ai] Assumed: `status: []` in a where stays as it is (options: no change / a non-empty array
  type); `behaviour-only-as-asked` asks no guard for a case no caller writes.
- [N2:ai] Assumed: the Later lines "the read by message in other statuses" and "`null` in three
  variants" close as done by the code (`L2.46`, `L2.47`; `SchemaField.Never`,
  `run.model.ts:78-86`), not by a rule.
- [N3:ai] Assumed: `not-found-is-a-value-below-its-reader` keeps its id though its text lets the
  read raise (options: keep / rename `not-found-raised-by-the-read-that-names-it`).
- [N4:ai] Assumed: `effect/modules.md:48` (`??`; a ternary on a library's `null`) stays, and A1
  names both as choosing nothing (options: as written / rewritten to `Option.fromNullishOr` first).
- [N5:ai] Assumed: `RunUpdateWhere.status` stays a list, required (round 4): no caller changes
  (options: required list / `Pick<Run, 'id' | 'status'>`, each call site changes).
- [N7:ai] Assumed: a `.util` outside `domain/<model>/` imports what its folder may, and a model's
  `.util` keeps `application/CLAUDE.md`'s import limit (options: as built / one limit for all).
- [N8:ai] Assumed: of `application/CLAUDE.md`'s lines, only the two `ChatAssistant` bullets are
  chat's alone and move; chat's folder names in the layout bullet stay, as a new module takes
  them.
- [N9:ai] Assumed: B6 drops the handler's resolving read, as `transport-stays-in-the-handler`'s
  Tier already allows "one resolving read" (`principles/flows.md:50` in the copy), so B6 need not
  name it.
- [N10:ai] Assumed: `L2.77`'s `withRun` is the name every line of this Shape uses, though the
  anchors are drawn at `3bd280fb8e`, where it is `withStartedRun`.
- [N11:ai] Assumed: `application/CLAUDE.md`'s layout drops "ports `.port.ts`", as no port exists
  and the root's suffix list keeps `.port` (options: drop / keep with "chat none").
- [N12:ai] Assumed: the `Limiter`'s `ensureWithinLimits`, an instance's name, stays as the one
  example of the verb over several quotas (options: keep / `ensureWithin<Quotas>`), a nit the
  review raised under `line-earns-its-place`.

What `behaviour-only-as-asked` asks a plan to state of each added thing: every code change of §4
is asked by a line the owner decided (the row's rule) or is a D row; none adds behaviour a user
sees. Round 4 changes a type only (every caller already passes `status`); round 7 removes a
`BEGIN` and a `COMMIT` around one insert; rounds 1, 2, 6, 9 keep each refusal's error, message and
value.

#### 6. Examples

The step's acceptance examples. A rule line that reads two ways carries its own `wrong → right`
in its text (A1's items, A2's `filterOrFail` clause, B1's value item, B12's verbs, B14's
`services.md` item, K4's item, K5's names), as `line-read-two-ways-has-an-example` asks; these
examples are not copied into the rules.

- **E1** (`choice-over-a-closed-set-is-total`). Given `OrderStatus` of `draft`, `sent`, `paid`;
  when a fee is written `status === 'paid' ? 0 : fee`; then it is a branch on one case, rewritten
  `{ draft: fee, sent: fee, paid: 0 }[status]`. Shown by: a fourth status fails `tsc` at the
  table, not at the ternary (P1 for the match form).
- **E2** (same). Given a union `Order` of `DraftOrder | SentOrder`; when a label reads each
  variant's own fields; then a match with an arm per variant (`Order.match(order, { draft: …,
  sent: … })`), never a table. Shown by review.
- **E3** (same). Given `Option<Shipment>`; when a missing shipment only ends the flow; then
  `if (Option.isNone(shipment)) return` stands; when each side gives the next value, then
  `Option.match`; `shipment ?? fallback` (a lone default) stands. Shown by review.
- **E4** (`status-move-is-a-typed-function`). Given `OrderFactory.ship(order: PaidOrder):
  ShippedOrder`; when a caller holds a `DraftOrder`; then `ship(draft)` fails to compile; the
  write is `orders.update(OrderFactory.ship(paid), { id: paid.id, status: [paid.status] })`, its
  where the guard of `concurrent-rule-is-a-guard-in-the-write`. Shown by `tsc`.
- **E5** (`fields-by-status-are-a-union`). Given `trackingNumber` filled only when shipped; when
  the model is one class with `trackingNumber: Option<…>`; then `ShippedOrder` holds it present
  and every other variant a field that never holds a value. Shown by
  `new DraftOrder({ …, trackingNumber: Option.some(x) })` refused by `tsc` (P5).
  Shown at `3bd280fb8e` for the project's never-filled field: `packages/schema/__tests__/
  schema-field.test.ts:26-33` holds a `@ts-expect-error` case ("a placed order takes no
  carrier"), passed by `make check` at `L2.72` (`lab.md` Notes; not rerun here).
- **E6** (`business-rule-is-pure`). Given `OrderPolicy.ensureWithinQuota` takes
  `OrderRepository` to count; then it reads, so it is no rule: the use case counts and calls
  `ensureWithinQuota(open)`, a `Result` (C1). Shown by review.
- **E7** (`one-repository-per-record`). Given a `CustomerOrderController.cancelOrder` that calls
  `orders.update` and `lines.delete` itself; then the controller forwards to `CancelOrderUseCase`
  (also `command-runs-in-its-use-case`). Shown by review.
- **E8** (`command-runs-in-its-use-case`). Given a rename of an order's note, one write and no
  rule; then the controller hands it to `OrderRepository.update` with no use case. Shown by review.
- **E9** (`domain-returns-no-event`). Given `OrderFactory.ship` returning
  `{ order, events: [OrderShipped] }`; then it returns the `ShippedOrder` alone and the use case
  builds `new OrderShipped({ orderId })` after its commit. Shown by review.
- **E10** (`business-rule-is-pure`, its value item). Given a use case that writes
  `{ ...order, status: 'shipped', shippedAt: now }`; then the fields come from
  `OrderFactory.ship(order, now)` (a status set); and given a note the user typed,
  `{ note: Option.some(text) }` at the call stands, with no `OrderFactory.note`. Shown by review.
- **E11** (`argument-shapes-derive-from-the-model`). Given `PlaceLineWhere = Pick<OrderLine,
  'orderId' | 'customerId'>` read as `orders.getOne({ id: where.orderId, … })`; then it is
  `Pick<Order, 'id' | 'customerId'>`, read as `orders.getOne(where)`. Shown by review.
- **E12** (`flow-commits-whole-or-writes-nothing`). Given a cancel that reads the order, checks it
  and writes; then the read and check may run before the transaction, and the write's where holds
  the status read. Shown by the guard's race case over the database
  (`backend-behaviour-proven-on-the-backend`).
- **E13** (`generic-carries-the-variant`). Given `getOne(where: OrderWhere): Effect<Order>` and a
  caller that reads only paid orders; when it narrows the answer by `if (order.status !== 'paid')`;
  then `getOne<S extends Order['status']>(where: OrderWhere & { status: S }):
  Effect<Extract<Order, { status: S }>>`. Shown by `tsc` on a caller reading a field only
  `PaidOrder` has.
- **E14** (`wrap-or-compose-by-who-needs-it`). Given `PlaceOrderUseCase` that must refuse past a
  customer's quota; when the quota is written as a wrap `layerWithQuota`; then it is a line of
  `place` after its check, as the quota decides whether `place` runs; given a call meter every
  holder of `PaymentGateway` must get, then a wrap `layerMetered` naming `charge` and `refund`.
  Shown by review.
- **E15** (`step-used-once-stays-in-its-flow`). Given `toCents(amount)` written alike in two
  handlers of one part, in two files, three library calls each, a conversion of a value's unit and
  so no rule (B1's item); then one `money.util.ts` in the folder of the
  handlers the others may import, never `utils/money.ts`; given `Option.some(x)` at two calls, it
  stays at each. Shown by review.
- **E16** (`one-source-per-fact`). Given `PlaceOrderUseCase` and `ReorderUseCase` each failing
  the order it stored when the queue refuses its send, by `OrderFactory.fail(order, cause)`; then
  the two recoveries stand, the move defined once; a third copy of `OrderFactory.fail`'s body in a
  use case is a copy. Shown by review.

#### 7. Visible check, gates, Later, Unverified

**Visible check:**
- `make doc-lint`: every changed `CLAUDE.md` and rule file within 120 lines, no line over 100
  outside code and tables, no backticked path that does not exist, no source path in an
  instruction file, every `paths:` glob matching a file.
- `make link-check`, and `git grep -n 'one-owner-per-record\|module-flow-in-its-own-service\|status-move-is-a-checked-transition\|variation-by-a-closed-key\|stored-value-made-by-the-domain\|layerWithLimit' -- .claude '*CLAUDE.md' README.md docs/knowledge ':!docs/knowledge/roadmap.md'`
  printing nothing (the records under `docs/tickets/` and `roadmap.md:1348` keep the old ids;
  facts F6).
- `make review-rules BASE=main`: `principles/arguments.md` and `principles/choices.md` among the
  files; `make review-rules PATHS=application/core/chat/infra/adapters/chat-assistant.llm.ts`
  listing `application/core/chat/CLAUDE.md`.
- `make check` after each round of §4.
- Then, per `toolkit-replays-on-the-owners-word`: run the replays, at their cost (hours, millions
  of tokens)? Asked after the change lands.

**Gates the edits could trip:** `over-limit` on `.claude/CLAUDE.md` and `application/CLAUDE.md`
(120 each) and `effect/functions.md` (119); `source-path` on `application/CLAUDE.md` if a line
names a `.ts` file (I2 names folders, patterns and `packages/schema`); `missing-path` on a
backticked path that starts at a tracked top-level folder and no longer exists
(`domain/run/run-start.ts` after round 2, in the docs); the Effect language service on round 6
and round 9 (P2, P7 compiled outside the tree); with D9 (A), `tsc` on round 3 once getOne's
`WORKAROUND` (`run.repository.ts:95`) goes, insert's (`:111`) staying.

**Later** (lines for the lab's `Later`, each naming its rule and place):
- To L4 (part 193, in this lab): usage, user, identity brought to chat's layout: Stores and
  Aggregators → repositories over models, entities dropped, `services/facade/` → `use-cases/`,
  `controllers/`, `infra/` (`one-repository-per-record`, `command-runs-in-its-use-case`,
  `name-carries-its-role`, `repository-question-is-a-where`; `application/supporting/usage/`,
  `application/generic/user/`, `application/generic/identity/`).
- To L4: usage's price write returning nothing (`write-names-its-rows`,
  `llm-price.repository.ts`); `LlmPriceStatement.setColumns` (`one-source-per-fact`,
  `llm-price.entity.ts:15`); a `WhereOf<Model, W>` kernel type to write beside
  `kernel/data/data-where.ts`'s `Where`, so a whole record held in a variable is refused as a
  where (`argument-shapes-derive-from-the-model`; lab.md Later's way out, no code yet).
- To L4: checks as `Effect.fnUntraced`: usage `llm-usage-totals-policy.ts:18,37`, scripts
  `stage-policy.ts:10`, `worktree-policy.ts:17,26,37,42,53,67` (`pure-code-returns-plain-values`).
- To L4: one-case branches, each to read as open or closed: `kernel/config/config-stage.ts:59`,
  `kernel/llm/llm-call.ts:47`, `apps/web/vite.config.ts:16`; the rest uncounted
  (`choice-over-a-closed-set-is-total`).
- To L4: usage's two toggles, the form of round 9 (`choice-over-a-closed-set-is-total`;
  `llm-usage-global-budget.ts:32`, `user-llm-usage-limit.ts:36`), and usage's settings' place
  (I2's setting line).
- After the lab (the roadmap's): a message's text as a named schema, a brand where two mix
  (`invariant-lives-in-the-schema`; parts 148, 160; `message.model.ts:26-31`).
- After the lab: the kernel's `RunUsage` counts as `Schema.Int` where chat and usage read
  `Schema.Natural` (`invariant-lives-in-the-schema`, `kernel/data/chat/run.table.ts:34-37`).
- After the lab: the three toggles as one `ConfigToggle` (`one-source-per-fact`;
  `user-run-limit.ts` and usage's two).
- After the lab: `apps/web/shared/` and `runtime/common/`, folders named for being shared, against
  K5's sentence (`step-used-once-stays-in-its-flow`).
- Open: `Model.fields(X)` beside `X.fields` (`message.model.ts:60`; no rule states either).
- Open: `ApiRun` (`apps/rest-api/chat/chat-api.model.ts:16`) calls `Schema.toTaggedUnion` beside
  `SchemaUnion.toTagged`; it reads no variant union, so B4's `CLAUDE.md` line (scoped to a union
  of `Model.Class`es) is not broken.
- Open: a limit lost for new commands (`wrap-or-compose-by-who-needs-it` after K1).
- Open: `SchemaUnion.toTagged`'s second `Object.assign` (`minimal-inside-each-unit`,
  `packages/schema/schema-union.ts`).
- Ended by L3, each by its block: the limits' line (K1), the recovery written twice (K3), `.util`
  widened and `.mapper` (K5, K6), `SchemaField.Never` as a static (K4), the controller's two
  methods that only forward and the controller fronting them (F4), the controller's verbs (B8),
  one use case per intention (I2), the `.service` suffix (D31), the folders and the import order
  (I2), a `queues/` folder of another module and the deployed-names rule (I2: a queue of any
  module sits in `infra/queues/`), `ChatAssistant`'s folder (I2), the roles (I2), the rule-group
  kinds (I2), the codec and the entities (I2), the move table and the move's form (B2, C2), the
  acts typed over the variants (B1), a refusal as `Result` (C1), the published units' two
  folders (B14), the root's `__e2e__/data/` (I1), the glossary and the map (J), the writers
  through the repositories (B5, B6), the chat read before its transaction (E1), «A where of the id
  and the status read counts as "the record as read"» (B2: "the record as read" goes, and the
  guard is `concurrent-rule-is-a-guard-in-the-write`'s; decisions F16), the generic's two items
  (F6), the where names (F3), the order as the kernel's value (F5), `RunRepository.update`'s guard
  (B2), an update unguarded (round 4), `getOne<S>` (D9), the retry's transaction (D15), the docs
  that name units (D16), the Run's status words (I1); by the owner's answer: «`decide` is a verb
  of no kind» and the names in the business's voice of parts 48 to 50 (D30 and Q1, which reverse
  part 50's `RunStart.decide` only if answered so).

**Unverified:**
- P4: that Postgres' read committed gives a check's read before the transaction the same answer
  as one inside it; E1's Purpose leans on the guard instead.
- The after-counts of §3 are `wc -l` of copies built by `l3/build_v3.py`, not `make doc-lint`'s
  count; `make review-rules` was not run with the edits.
- The rule examples (the meter's wrap, E14 to E16, `MoneySchemas.Cents`,
  `Schema.String.check(…)` in B11) are not compiled; the audit's reasons against `extend` and a
  class factory (D22) are its probes', not rerun here.
- That `make link-check` checks no anchor: it runs lychee `--offline` with no
  `--include-fragments` (`Makefile:146-149` at `3bd280fb8e`), and that lychee then skips a link's
  fragment is from memory, not read at its pin; if it checks them, `roadmap.md:1348`'s link to the
  renamed `#one-owner-per-record` fails and takes a one-line repoint.
- That the outside-chat lists (one-case branches, checks as `Effect.fnUntraced`) are all: one
  `git grep` each, read by eye; the doc counts of H by one `git grep -c` pattern of chat's unit
  names.
- The line shifts from `3bd280fb8e` to HEAD named at the top are read from `git diff`, not
  re-anchored row by row.

Shown since the draft (no longer unverified): P1, a union's `match` from `Schema.toTaggedUnion`
refuses a missing arm (TS2741) and accepts an extra one, so a wrong name fails only as the right
arm is then missing (`l3/probe-v2/p1.ts`); P2, `Match.value` with two `Match.when({ k:
Match.defined })` arms and `Match.exhaustive` compiles over `{ id } | { userMessageId }` and
fails without one arm (TS2345; `p2.ts`, `p2-missing.ts`); P7, the three-arm form over the
setting's env union compiles and fails without its `undefined` arm (`p7b.ts`, `p7c.ts`,
`p7d-missing.ts`; `Schema.Number` in place of `RunLimit`), each by the pinned `tsgo` 0.77.1 over
`effect@4.2.1` outside the tree; P5 by `schema-field.test.ts:26-33` (E5); B4's reason by
`L2.66`'s message (TS2339) and `schema-union.test.ts:22-32`.

#### 8. Review of the draft, and what this revision changed

The draft's review table stands as the draft wrote it (`l3/shape.md` §8, 71 rows); the rows whose
answer this revision changes:

| Pass | Id | Draft's answer | Now |
|---|---|---|---|
| rules-form | F1; rules-set R1; design 1 | B10's Applicability; part 165 put as Q1 | answered by parts 165, 177; B10 folded into B1's item (D18) |
| rules-form | F15; rules-set R9; design 3 | the layers example wraps a use case's tag with a quota | no limit is a wrap since `L2.67`: the example wraps a gateway with a meter (K1, D19) |
| rules-form | F26 | B6 counts a sender's write inside the use case's call | the sender went (`L2.65`); B6 drops the example (D2) |
| rules-form | F28; rules-set R3; design 21 | drawn at `82fa3e56c6` | drawn at `3bd280fb8e`, `L2.65` to `L2.72` folded; `L2.77`'s `withRun` named |
| rules-form | F30 | D12 with a cost on chat's `NonNegativeInt` | the copy went (`L2.71`, `Schema.Natural`); D12's cost has none in chat |
| design | 4 | Q2-A's builder `RunFactory.buildStartOutcome` | kept, inside `withRun` (Q1) |
| design | 9 | chat's `NonNegativeInt` a copy, a Later line | gone (`L2.71`); the kernel's `Schema.Int` is the Later line |
| design | 11 | `RunSend` deferred to part 173 | `RunSend` gone (`L2.65`); its two recoveries written into the rules (K3, D21) |
| design | 12 | D2's cost names `RunSend` | D2's cost without it |

#### 9. Review of the revision

The three reviews of the first revision (rules for rules: 20 findings; the owner's decisions: 18;
facts: 18), each in one line with what this revision did.

| Pass | Id | Finding | Done |
|---|---|---|---|
| rules-for-rules | F1 | `.model`'s "value schemas of its fields" and `.util`'s "values another `.util` reads" false | `.util` keeps today's "its id and value schemas"; `.model` "with its errors" (I2) |
| rules-for-rules | F2 | the codec line false: Stores code rows, `decodeUnknown…` left out, "at a service" | rewritten: "A repository, and in user and usage a Store, …", the four decoders, "at a repository or a service" (I2) |
| rules-for-rules | F3 | user/usage/identity folders, their use cases and `Aggregator` false | each module's folders as `git ls-tree` shows them; `:3` as today; "user's and usage's Stores" (I2) |
| rules-for-rules | F4 | "no suffix" in `services/` against `name-carries-its-role` (owner) | D31: (a) an Applicability item in the names rule, built; (b) the Later item stays open |
| rules-for-rules | F5 | record key stated and defined in two rules | one definition in `repository-question-is-a-where`, with the user; `arguments.md` leaves a repository's where by its kind (F1, F3) |
| rules-for-rules | F6 | three clauses of the repository rule kept "entity", "caller decodes", "whole row" | each edited in place (F1) |
| rules-for-rules | F7 | K1's "never" over a transport's middleware (owner) | in D19 (a1): "a wrap of an application unit", a middleware left by its kind; (a2) needs neither |
| rules-for-rules | F8 | K3 against `step-used-once-stays-in-its-flow`'s tail-only recovery | the steps rule's item widened to a recovery at the step it catches (K3, K5) |
| rules-for-rules | F9 | K5's "written at each call" over a call that holds a fact | "a single call … that holds no value of its own (`Option.some(x)`)" (K5) |
| rules-for-rules | F10 | B1's "computes a value none of its inputs holds" read two ways | "by a rule of the domain (a total, a price)", a unit's conversion no rule (B1, E15) |
| rules-for-rules | F11 | A1 over booleans and two-way conditions read two ways | an item: open data is no closed set, a flag restating a case is a branch; "a boolean" leaves the early return's list (A1) |
| rules-for-rules | F12 | K2's "before the region's first write" read two ways; Purpose contradicted it | "before the flow's first write, inside its uninterruptible `Effect.fn`"; the Purpose names the step (K2) |
| rules-for-rules | F13 | B11's strict clause restated `one-source-per-fact` (owner) | D12: (a) the idiom keeps Effect's form, built; (b) the strict clause |
| rules-for-rules | F14 | the plain act and the use case's reads stated twice | `flows.md` "as one call."; `records.md` "Not part of it: a plain act." (F4, B6) |
| rules-for-rules | F15 | `OrderFields` in two senses | K4's example `MoneySchemas.Cents` |
| rules-for-rules | F16 | the packages line loads only where it is kept (owner) | D32: (a) closes `application/CLAUDE.md`'s `.util` bullet, built; (b) the root; `packages/CLAUDE.md` unchanged (I4) |
| rules-for-rules | F17 | `Builder` "by a rule of its own" puts a rule in a service | "builds another unit's input from records by the domain's rules" (I2) |
| rules-for-rules | F18 | "domain service" a second sense of "service" | "a rule group over two or more models … no service of the context" (B1, B9) |
| rules-for-rules | F19 | B9 binds a model and a repository its Subject leaves out | Subject names a rule, a rule group and a model; the repository leaves the Requirement (B9) |
| rules-for-rules | F20 | `Schema.Array(OrderEntity)` keeps the entity form | `Schema.Array(Order)`, `Schema.Option(Order)`; a B14 row |
| decisions | F1 | Q2 put the rules on the branch before "the code is good" (owner) | Q2 asks two runs with the owner's stop between, naming the No-go; §4 states the order |
| decisions | F2 | B13's `decide` reverses part 50 unnamed; Q1 depends on it (owner) | D30 a row of its own; Q1 gains C (with D30 (b)) and says A holds either way; the Ended list corrected |
| decisions | F3 | B6's main-function item breaks `withRun`; the fit claim false (owner) | the claim corrected; D29: (a) an Applicability item for a step that holds the work inside a record's status, built; (b) the check moves to `reply` |
| decisions | F4 | I2's module layout false, so the deployed-names item not ended; ports in chat | folders as `git ls-tree` shows; a queue of any module in `infra/queues/`; ports dropped (N11) |
| decisions | F5 | `<Model>Fields` (parts 99, 101) in no line | F3's Names item: "The fields a repository's insert takes are `<Model>Fields`, …" |
| decisions | F6 | K5 and I2 said more than part 180 | "called from a second file"; "at the lowest layer that holds one of them" |
| decisions | F7 | D19 a1 reverses the 2026-11-19 principle unnamed; credential example (owner) | the cost named in D19 and K1; the credential example dropped; a2 kept as the narrower option |
| decisions | F8 | K3 hid the accepted drift and forbade a shared recovery (owner) | an allowance, the move defined once; D21 names the drift; v2's wording is (b) |
| decisions | F9 | B3 binds the wire against parts 34, 35, 44, 46 | B3's Applicability: a model, the wire left by its kind |
| decisions | F10 | D11, D25, D28 asked again | marked answered (parts 114, 157, 158; 180; 193) |
| decisions | F11 | D12, D14 forced; D13, D17 not independent | D14 forced; D13 → D6, D17 → D1; D12 stays a row by rules-for-rules F13 (owner), its strict side met by `one-source-per-fact` |
| decisions | F12 | B11 in no row | D12 is B11 whole |
| decisions | F13 | Q1-A's Intent line false of `MessageReply` | "every act of the chat that can refuse is a `Result` check plus a pure build …; `MessageReply` builds the reply's fields and completes its Run" |
| decisions | F14 | `OrderFields` in two senses | as rules-for-rules F15 |
| decisions | F15 | D9 hides part 109 (owner) | both options name part 109 and the L2.45-49 review; F6's note sends it to D9; recommendation now B |
| decisions | F16 | «A where of the id and the status read …» left out of the Ended list | added under B2; deployed-names and the business's voice corrected |
| decisions | F17 | D4's cost "none" though P4 is unverified | D4's cost: unverified (P4), a flow with no guard |
| decisions | F18 | option (b) of D19, D20, D21, D23, D26 reversed [D] lines | D19 a1/a2, D21 two wordings; D20, D23, D26 forced, the wording to check |
| facts | F1 | round 3 named insert's `WORKAROUND` and wrong lines | `:27-34`, `:41-45`, `:67-70`, `:92-106`, getOne's `:95`; `:111` stays (§4, §7) |
| facts | F2 | "left as they are" kept `Run.isAnyOf`, which round 3 drops | `message.repository.ts:49`; `run.repository.ts:45` under D9 (B) only |
| facts | F3 | the fake has nothing for round 3 | dropped from round 3 and D9 |
| facts | F4 | `WhereOf` presented as existing code | "a `WhereOf` kernel type to write" (§1, §4, D28, §7) |
| facts | F5 | 8 checks, scripts 6 | 9 checks; usage 2, scripts 7 (§1, D3) |
| facts | F6 | the visible grep cannot print nothing | pathspecs over the instructions and `docs/knowledge` without `roadmap.md` |
| facts | F7 | link counts mixed lines and occurrences; roadmap in J | by line, one id; `roadmap.md:1348` kept as a record (J); lychee's fragments unverified |
| facts | F8 | 14 example lines | 16 lines in 7 files, with its `git grep` |
| facts | F9 | three unwrapped lines inflated counts | rewrapped in `build_v3.py`: `kernel/CLAUDE.md` 41 → 41, `tests/effect.md` 117 → 117, `application/CLAUDE.md` recounted at 120 |
| facts | F10 | `modules.md` given two end counts | one count, 61 → 59, in the `port-speaks-the-domain` row |
| facts | F11 | A1 cited `:91` | `:88` and `:100-101` |
| facts | F12 | C2 called an edit kept text | listed as the one phrase changed in place |
| facts | F13 | A2's copy rewrapped `:51-55` unnamed | the old wrap restored in `build_v3.py` |
| facts | F14 | 4 rounds on the owner's choice | 5: rounds 2, 3, 7, 8, 9 (§1) |
| facts | F15 | "no published signature changes" ignored `/testing` | narrowed to the root entry and `/domain`; the recorder's `where` named (§1, §4) |
| facts | F16 | D25 (b) named two places with no `.mapper` suffix | D25 answered (part 180), so (b) is gone |
| facts | F17 | `ConfigFields` at `:34` | `:32` for the class (I4); `:34` stays for `ConfigFields.Port` (K4) |
| facts | F18 | the `.util` line placed "after `:15-22`" | "after `:23-25`" (I2) |

Declined: none of the 56 findings. One nit of the rules-for-rules review (`ensureWithinLimits`
names an instance in `application/CLAUDE.md`) is kept as N12, not a change.
