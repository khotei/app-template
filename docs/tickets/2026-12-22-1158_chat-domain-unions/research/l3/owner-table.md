# L3's rules and docs: what you are asked to read before they land

Texts: `rules-v2.diff`, over HEAD `b55a210157`. Three questions, then 17 rows that add something you
have not decided, then the rows that only write down your decisions. "Part N" is your message N in
`request.md`. An answer such as "yes to all" or "Q2 no, 7 no, the rest ok" is enough.

Words used below. A **use case** runs one command (cancel an order). A **controller** serves one
user's reads and simple acts. A **where** is the filter a read or a write takes. A **union** is a
model written as one class per status or kind. A **domain group** is a class of plain functions
that holds business rules (`OrderPolicy`, `OrderFactory`).

## Three questions (each "yes" takes the recommendation)

| | Rule, file | Now → proposed | Why it is asked |
|---|---|---|---|
| **Q1** | `flow-commits-whole-or-writes-nothing`, principles/writes.md | A language model's answer "is stored afterwards, in a transaction of its own" → "is stored afterwards" | In part 212 (2) you decided that a write that commits alone opens no transaction. This neighbouring line still asks for one, and storing a chat's title is one update with none. **Recommended: yes, drop the six words.** Other wording: "stored afterwards, outside that transaction". |
| **Q2** | `fields-by-status-are-a-union` (new), principles/business-rules.md; `effect-model-variants`, data/models.md | One class per case where a model's fields differ **by its status** → by its status **or by a fixed kind** (an order placed online or in a shop) | The chat's `Message` is already such a union by its author, so the narrower text would not describe code you accepted. **Recommended: yes.** Cost: the rule also binds later models that have a kind. |
| **Q3** | `invariant-lives-in-the-schema`, effect/schemas.md | In part 132 you took "a model's field that carries a rule is a schema of its own". The proposed text asks for less: a named schema only where two fields share the whole rule. A rule that one field holds may stay on that field (`note: Schema.String.check(…)`), and two fields that share one part of their checks may share a constant (`const codePattern = /…/`). | The accepted chat code does this: a message's text keeps its check on the field and shares only `textPattern` with a chat's title. **Recommended: yes, take the narrower rule.** If no: every field with a rule gets a named schema, and in the chat a message's text changes. |

## New details, not decided by you (object by number)

| # | Rule or line, file | What it said → what it will say |
|---|---|---|
| 1 | `write-names-its-rows`, data/repositories.md | A write "returns nothing" → an insert or an update returns the stored record. Where the write cannot know a field that only a read fills, it returns just what it generated (`{ updatedAt }`). The first half is yours (parts 107 and 115); the second is read from the chat's code. |
| 2 | `argument-shapes-derive-from-the-model`, principles/arguments.md | Three fixed names for the types a method takes: `OrderFields` (what an insert stores), `CustomerOrderFields` (the same, as the customer's controller takes it), `OrderSet` (what an update changes). The first is yours (parts 99, 101); the other two are read from the code. |
| 3 | the same rule | Where such a type is declared: in the model's file when two classes build it (`OrderFields`, built by `OrderFactory` and `OrderReorder`), else in the file of the one class that builds it. |
| 4 | `business-rule-is-pure`, principles/business-rules.md | New: setting the kind that decides a union's class (a message's author) is a rule of the domain. So the two functions that build a message's fields stay in the domain, where you put the reply's one (part 167). |
| 5 | `status-move-is-a-typed-function`, principles/business-rules.md | New: the write of a status change stores what the domain returned and adds only the times its model sets (`updatedAt`). |
| 6 | `storage-crossed-in-one-place`, data/models.md | New: a use case or a controller may build a repository's filter from the filter it was given: `orders.getOne({ id: where.id, customerId: where.customerId })`. The old text could be read as forbidding it. |
| 7 | `command-runs-in-its-use-case`, principles/records.md; `one-unit-per-actor-and-aggregate`, principles/flows.md | Which acts need no use case: "one call of one service" → "one write statement with no rule" (a rename; a delete that also removes the order's lines), with the read before it that answers "not found". So renaming and deleting a chat stay in the controller. |
| 8 | `invariant-lives-in-the-schema`, effect/schemas.md | A default is the one the schema gives when a value is built → or the one it gives when an input leaves the key out. The Run limit's on/off setting (part 230) uses the second. |
| 9 | `effect-module-for-the-shape`, effect/modules.md | New: a union whose classes share no tag is matched shape by shape (`Match.value`, a `Match.when` each, `Match.exhaustive`), as the text of `RunNotFoundError` is. |
| 10 | `flow-commits-whole-or-writes-nothing`, principles/writes.md | A check had to read inside the transaction → its read may run before the transaction opens. If another request changes the record in between, the write's own condition stops the write (`UPDATE … WHERE status = 'pending'`). You decided this for the ask and the retry (parts 143, 161); the rule now says it for every module. |
| 11 | `one-source-per-fact`, principles/simplicity.md | New: each use case may write its own reaction to a message the queue refused (mark its record failed). You accepted two such copies in the chat (parts 169, 177); the rule now allows it everywhere. Cost: two copies can drift apart. |
| 12 | `cross-module-flow-is-one-use-case`, principles/module-flows.md | New: a use case that orders two modules' writes may call a module's own use case. That "use case" is one word for one command's unit is your part 132. |
| 13 | `repository-question-is-a-where`, data/repositories.md | A read had to name a record or its parent → naming the user alone is enough (`selectMany({ customerId })`, all of one customer's orders). The chat lists a user's chats this way. |
| 14 | `invariant-lives-in-the-schema`, effect/schemas.md | A subset of a status list no longer has to be tested by `Schema.is(Subset)`. A subset of a union's classes is outside this rule: the union's own match covers it. |
| 15 | `application/CLAUDE.md`, `docs/knowledge/glossary.md` | The service role `Builder` leaves the closed list of roles: no service has it, and building another unit's input by the domain's rules is now a domain group (`ChatContextBuilder`). A service that needs the role later adds it back. |
| 16 | `application/core/chat/CLAUDE.md`, a new file | The two notes on the chat's adapter to the language model move there from `application/CLAUDE.md`. That file is at its limit of 120 lines, and an agent needs these notes only when it works in the chat. |
| 17 | `docs/knowledge/` and `README.md` | They now say what the code does. They still name real classes (`AskMessageUseCase`), so a later rename makes lines false: 49 lines name the chat's classes, the roadmap not counted. **Proposed:** land them as they are and keep "name folders and patterns instead" as a `Later` item. The other way: keep real names on purpose, and a rule says so. |

## Wording to check: your decisions written down

| # | Rule or line, file | What it said → what it will say | Your parts |
|---|---|---|---|
| 18 | `flow-commits-whole-or-writes-nothing`, principles/writes.md | "The writes commit in one transaction" → writes that belong together do; "A write that commits alone is that one statement, with no transaction opened." | 212 (2) |
| 19 | `wrap-or-compose-by-who-needs-it`, principles/units.md | A quota was always a layer around a unit → a check every call must pass is a line of the operation. Your two additions: a check only some callers need stays a unit over it; a refusal around a library's client is outside the rule. This reverses, for every module, the quota clause that followed your choice of 2026-12-16; parts 170, 177 and 178 had changed it for the ask and the retry only. | 212 (3) |
| 20 | `unit-keeps-one-purpose`, principles/units.md | A unit's purpose now includes a check every call of its operation must pass. | 212 (3) |
| 21 | `wrap-provides-the-same-tag`, `layers-are-statics-of-their-service`, effect/layers.md | The example of a wrapping layer was a quota → a meter that counts calls (`layerWithLimit` → `layerMetered`). | 212 (3) |
| 22 | `generic-carries-the-variant` (new), typescript/typescript.md | A function whose answer depends on the class it is given says so by a generic (`insert(fields: F): F & { id }`). One that no caller narrows takes the plain union (`getOne(where): Run`). | 97, 109, 212 (1) |
| 23 | `name-and-body-say-one-thing`, principles/words.md | `decide` joins `process`, `handle` and `manage` as a name that says nothing. | 146, 152, 212 (4) |
| 24 | `business-rule-is-pure`, principles/business-rules.md | An act that can refuse is a check and a build apart: `OrderCancel.decide(order)` → `ensureAllowed(order)`, then `buildFields(open)`. A choice between outcomes hands back the next value to write with each. | 156, 212 (4), 226 (2) |
| 25 | the same rule | The domain makes a value only where making it decides a rule: a refusal, a status, a total, which message the context starts from. Any other value is written at its call (`{ note: Option.some(text) }`). | 163, 165, 177 (1), (2) |
| 26 | the same rule | A filter that itself carries a rule (`{ id, note: Option.none() }`, so only an order with no note takes one) is written by the use case or the service that makes the call, not by the domain. | 177 (3) |
| 27 | `pure-code-returns-plain-values`, effect/modules.md | A check that refuses is a plain function that returns a `Result`; the use case raises it by `yield* Effect.fromResult(…)`. | 22, 156, 212 (4) |
| 28 | `effect-module-for-the-shape`, effect/modules.md | A refusal of the domain goes through `Effect.fromResult`. `Effect.filterOrFail` stays for checks of outside data only (an empty page from a supplier). | 22, 156, 212 (4) |
| 29 | the same rule | One way to branch per kind of value, each checked complete by the compiler: `Match.valueTags` for a union tagged by `_tag`, the union's own `match` for another tag (a status), `Option.match` and `Result.match` for those two. | 114, 128, 212 (4) |
| 30 | the same rule | A setting read only while its toggle is on: `Config.flatMap` over the toggle with `Boolean.match`, never a union of two shapes. | 230, 231 |
| 31 | `choice-over-a-closed-set-is-total` (was `variation-by-a-closed-key-is-a-total-table`), principles/choices.md, a new file | Always a table → a match for behaviour, a table for a value. An `if` with an early return stays where one side only leaves. | 114, 128, 157, 158 |
| 32 | `one-repository-per-record` (was `one-owner-per-record`), principles/records.md | A Store or an Aggregator over the repository owned the records → one repository per kind of record, and nothing above it but its callers. | 7, 64, 97, 99 |
| 33 | `command-runs-in-its-use-case` (was `module-flow-in-its-own-service`), principles/records.md | A service per flow → one use case per command (`CancelOrderUseCase`). It reads, lets the domain check or calls a shared service that checks (a quota), then writes the values it prepared. One exception: a step that starts a record and marks it failed on an error, as `withRun` does, checks and starts that record itself. | 22, 23, 131 to 133, 177, 178 |
| 34 | `method-applies-its-own-rules`, principles/records.md | A repository's write holds no rule; the use case applies the rules and hands it their result. | 64, 97, 99 |
| 35 | `status-move-is-a-typed-function` (was `status-move-is-a-checked-transition`), principles/business-rules.md | A status change checked when it runs → one the compiler checks: `cancel(open: DraftOrder \| SentOrder): CancelledOrder`. That a stored value came from such a function is held by review. | 7, 33, 36, 111, 115 |
| 36 | `fields-by-status-are-a-union` (new), principles/business-rules.md | A record with optional fields → one class per status; a field its status never fills holds no value. The kind is Q2. | 36, 46 |
| 37 | `effect-model-variants`, data/models.md | Each class of a union spreads one list of shared columns; never `extend`, never a function that makes classes. New: a break of that spelling costs reading only, so a review raises it as form. The example is now such a union. | 46, 172, 177, 178 |
| 38 | `domain-returns-no-event` (new), principles/deliveries.md | The domain returns values and never builds or sends an event. | 132 |
| 39 | `repository-question-is-a-where`, `drizzle-where-is-its-filter`, data/repositories.md | A repository answered a database row → it answers the model, decoded; its filter comes from its caller. | 64, 97, 99 |
| 40 | `not-found-is-a-value-below-its-reader`, principles/failures.md | The unit above the repository raised "not found" → the repository's read of one named record does (`getOne`). | 67 |
| 41 | `argument-shapes-derive-from-the-model`, moved to principles/arguments.md, a new file | A filter is named `<Model>Where` for one record and `<Models>Where` for many, and keyed by the record it reads: `orderId` → the order's own `id`. | 99, 107, 121, 127 |
| 42 | `one-unit-per-actor-and-aggregate`, principles/flows.md | The handler called the command's service itself → the controller forwards a command to its use case. | 24 |
| 43 | `name-carries-its-role`, principles/names.md | `Store` and `Aggregator` leave the table of roles; a file in the folder of services or controllers needs no suffix. | 7, 22, 64, 77 |
| 44 | `verb-marks-the-kind-of-work`, principles/names.md | The verbs follow the roles left: a controller has `listOrders`, a repository `selectMany` in place of `getMany`; `build` may make the fields a write stores. | 23, 98, 99; the rest follows rows 32 and 43 |
| 45 | `variation-is-a-value`, principles/units.md | Its example only: `getMany` → `selectMany`. | follows rows 32 and 43 |
| 46 | `port-speaks-the-domain`, principles/modules.md | The answer of an outside system that only its adapter reads (the language model's text with its cost) is no class of the domain: the adapter decodes it with a local schema. | 171, 174 |
| 47 | `files-sit-with-what-changes-with-them`, principles/modules.md | The rule keeps one line on folders: a model's files sit together in the domain. Where use cases, controllers, services and settings sit is now stated in `application/CLAUDE.md`. | 22, 68 |
| 48 | `module-publishes-a-small-surface`, principles/imports.md | Its wording only: a module's light entry exports no "check or move group" → no "rule group". | follows rows 32 and 43 |
| 49 | `unit-closes-over-its-own-dependencies`, principles/services.md | A static function that is handed a repository becomes a service. | 87, 88 |
| 50 | `flow-reads-in-run-order`, principles/steps.md | A refused case may also leave by raising the check's refusal. | 156, 157 |
| 51 | `step-used-once-stays-in-its-flow`, principles/steps.md | A helper with no business rule that two files need is written once, in a file named for its subject (`order-label.util.ts`), never in `utils` or `helpers`. | 180 |
| 52 | `effect-write-to-its-follow-up-uninterruptible`, effect/errors.md | A step before the first write (the limits' check) may be cut short when the caller goes away. | 170, 177, 178, 192 |
| 53 | `effect-function-form`, `effect-generator-form`, effect/functions.md | A check that refuses is now a plain function, so the rule on `Effect.fn` no longer mentions it; a step that writes a status change keeps its trace span. Example names follow rows 32 and 43. | 22, 156, 157 |
| 54 | `invariant-lives-in-the-schema`, effect/schemas.md | A brand (a type of its own over a string or a number) only where two values could be mixed, or a port or a use case takes the value. A message's text stays without one until after the lab. When a check gets a named schema is Q3. | 142, 148 |
| 55 | `operations-grouped-by-meaning`, typescript/typescript.md | A schema that a group of schemas offers may be a static of that group (`MoneySchemas.Cents`), as your `SchemaField.Never` is. Before, a fixed value read by another file had to be a top-level constant. | 183 to 187 |
| 56 | `static-calls-static-by-class-name`, typescript/typescript.md | Its example only: `OrderMove` → `OrderFactory`. | follows rows 32 and 43 |
| 57 | `effect-test-is-an-effect`, `effect-double-is-a-layer`, `effect-test-comparators`, tests/effect.md | Their examples only: `OrderStore`, `OrderEntity` → `OrderRepository`, `Order`. | follows rows 32 and 43 |
| 58 | `.claude/CLAUDE.md` | A Run's statuses `generating`, `done` → `started`, `completed`; a constant is camelCase; "a service is a `Context.Service`" → "a module's service is", because a domain service is a group of plain functions; a model may be a union; the e2e folder mirrors its source. | 51, 54, 56 (statuses), 155 (camelCase), 134 (domain service), 46 (union); the e2e folder follows the code |
| 59 | `application/CLAUDE.md` | The layout, imports, roles, rule groups and writes are rewritten to the chat's code; user, usage and identity are described as the older layout. | 8, 22, 68, 180 |
| 60 | `kernel/CLAUDE.md` | A table's entity exists in user and usage only. | 64 |

Not asked now: usage and user keep code of the older form, and bringing them to these rules is L4,
which will put its own questions to you.
