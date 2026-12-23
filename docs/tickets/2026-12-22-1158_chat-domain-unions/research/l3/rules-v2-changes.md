# What `rules-v2.diff` changes against `research/l3/rules.diff`

Base: HEAD `b55a2101570e5bc7ca9ba25aa3fbcb20b3b4ed50`. `application/core/chat/infra/settings/user-run-limit.ts`
reads its toggle by `Config.flatMap` there, as `effect-module-for-the-shape` says. Rule files are under `.claude/rules/`.

## Findings of verify.md (V = its place)

| Finding | End |
|---|---|
| V lint, names.md:48 | the example is `order-notifier.ts` in a folder of services; the docs lint passes |
| V six dead anchors to `one-owner-per-record` | README.md, ai.md, roadmap.md repointed to `one-repository-per-record`; architecture.md (two) and glossary.md rewritten |
| V architecture.md:444-445, `CustomerStore`, `OrderStore` | `CustomerCredit`, `OrderPlacement`, each module's entry |
| V data/models.md's `Order` example | a union by status: shared fields, a class per status, `Model.Union` |
| V typescript.md `Arr.map(paid, OrderFactory.ship)` | `const { ship } = OrderFactory` |
| V modules.md `Arr.isArrayNonEmpty` | `Arr.isReadonlyArrayNonEmpty` |
| V layers.md `meter.count` | `meter.record` |
| V names.md, units.md `getMany` | `selectMany` in all four places |
| V typescript.md `OrderFields` in two senses | `Pick<Order, 'id'>` (the label reads the id alone) |
| V key order of literals | sorted in choices.md, arguments.md, names.md |
| V D2, a chat's delete | a plain act is "one write statement with no rule", the read that fails a missing record before it included, in records.md and flows.md |
| V D31, `controllers/` without a suffix | `application/CLAUDE.md`: "`controllers/` and `services/` (a file `<name>.ts`, no suffix, the folder naming the kind)" |
| V shape.md section 7, E13, D1, D9, D12, D15, D16, D19, D27, Q1, Q2 | text of the Shape, nothing to land; D19's corrected sentence is in row 19 of the owner's table |

## The owner's answers

| Part | Text |
|---|---|
| 212 (1) | typescript.md, `generic-carries-the-variant`: a function "none of whose callers names a variant" takes the union |
| 212 (2) | writes.md: "Writes that belong together commit in one transaction …"; "A write that commits alone is that one statement, with no transaction opened."; "in a transaction of its own" cut (Q1). records.md: "its transaction" → "the transaction it opens" |
| 212 (3) | units.md: a check only some callers need is a composed unit; a refusal around a library's client is outside |
| 212 (4) | words.md already held `decide`; business-rules.md gains the check and the build apart; modules.md takes `Match.valueTags` for a `Data.taggedEnum` in place of the draft's `$match` |
| 226 (2) | no rule's example shows an outcome with two next variants; business-rules.md says a choice between outcomes "hands back, with each outcome its caller stores, the next value to write", `application/CLAUDE.md` "an act's outcome included" |
| 230 (2) | modules.md: `Config.flatMap` over the toggle with `Boolean.match`; no text held the two-shapes form |

## Differences found by rereading the rules against the chat's code

- `effect-model-variants`, `fields-by-status-are-a-union`: a union by a kind too (`Message` by its author); the shared object holds the shared columns, not "every column".
- `write-names-its-rows`: "where the write holds all of the model"; the inserts return no row from the statement.
- `invariant-lives-in-the-schema`: a shared constant (`textPattern`); a decoding default.
- `argument-shapes-derive-from-the-model`: who makes a shape decides its file (`ContextUsage`); the names `UserChatFields`, `ChatSet`.
- `business-rule-is-pure`: typed over a union too; the kind that picks a variant; a group named for its act.
- `status-move-is-a-typed-function`: the times the model stamps.
- `storage-crossed-in-one-place`: a filter rebuilt from the filter given.
- `drizzle-where-is-its-filter`: "the service's where" → "the caller's where".

## Docs

- glossary.md: Unit, Store, Entity, Service role, Controller, Use case, Aggregate, Model, Rule, State, Policy, Util, Domain service, Repository, Composition rewritten or edited; Aggregator removed; Variant added. Ask, Chat state, Retry and Move read and left: they match the code.
- architecture.md: the rings, three rows of the imports table and the bullet under it, the DDD map and departures, two exemplar rows, "A use case", "Add a new entity" steps 1, 3, 4, "Add a module" step 2.
- database.md: read, nothing to change (`RunFields<S>`, `MessageFields<A>` are generic in the code).
- roadmap.md: the `AggregateChatWhere` item removed; the `:959` anchor now names the unit; `relations.ts:15-32`; the README image's item cut to what is still true. `ask-message.use-case.ts:92` no longer stands there.
- Not done: D16 (A), chat's classes in these docs replaced by folders and patterns. The docs are true
  at this HEAD, and the exemplar table of architecture.md still names real classes (row 17 of the owner's table).
- Not redrawn: the README's image of the rings (`.misc/readme/build.py`, `architecture`) and "How a module is cut" (`module_design`), one roadmap item. The roadmap items the lab calls moot stay, the owner's at the lab's close.

## The three reviews of the first version

"Rules" is the pass on the rules for rules, "Facts" the pass on facts, "Decisions" the pass on the
owner's words.

| Finding | End |
|---|---|
| Rules F1 | repositories.md: an insert takes every insert field "but those the write generates", in the Requirement and the Tier |
| Rules F2, Facts F1 | business-rules.md: the outcome's next value moves to the Requirement, and to the Tier as form; "a plain pick of fields" is no rule, picking by a rule which item of a list a value points at is one (`ChatContextFactory.compact` stays, part 177) |
| Rules F3, F4 | records.md: the Tier is strict but for the name and the inner place of reads and writes; the main function may call a service that reads and checks; "generated" |
| Rules F5 | repositories.md: on an insert, a field only a read fills counts as held where its constructor gives it a default |
| Rules F6 | units.md: the definition stays in `unit-keeps-one-purpose`, the consequence in `wrap-or-compose-by-who-needs-it` |
| Rules F7 | `application/CLAUDE.md`: the place of a shared step is the rule's, named by its id |
| Rules F8, F9 | failures.md, arguments.md, as proposed |
| Rules F10 | the role `Builder` cut from `application/CLAUDE.md` and the glossary; row 15 of the owner's table |
| Rules F11, F18 | `.claude/CLAUDE.md`, as proposed |
| Rules F12, F13 | the two examples; both compile |
| Rules F14, F15 | glossary.md, architecture.md, ai.md, as proposed |
| Rules F16 | not in the patch, which leaves `docs/tickets/` alone; the lines are below |
| Rules F17, F19 | models.md's Tier, names.md's example, as proposed |
| Facts F2 | records.md and flows.md |
| Facts F3, F4 | `application/CLAUDE.md`; "an act's outcome included" is kept beside the new verbs (part 226) |
| Facts F5 to F9 | glossary.md, architecture.md (four places), testing.md |
| Facts F10 to F13 | no text in L3; the list for L4 is below |
| Decisions F1 | Q3 of the owner's table rewritten, row 54. Its "in two places" is one: only a message's text holds an inline check in the chat's domain |
| Decisions F2 | business-rules.md, a last item of `business-rule-is-pure`; it says "the use case or the service", as `chat-context-reader.ts` writes such a condition |
| Decisions F3, F4, F5 | rows 10 to 14, 16, 17, 28 and 58 of the owner's table |
| Decisions F6 | the part numbers, each read again in `request.md` |
| Decisions F7 | the rows rewritten, with a short list of words at the top |
| Decisions F8 | the section below; business-rules.md, the Applicability of `status-move-is-a-typed-function` |
| Decisions F9 | roadmap.md; the item also names the image's "a role-named service" for an order of calls inside a module (`.misc/readme/build.py:490`) |

## For lab.md, by whoever lands the patch (line numbers at `b55a210157`)

Open items that name an old rule id: `:1406` (`one-owner-per-record`,
`module-flow-in-its-own-service`), `:1433`, `:1595` and `:1605`
(`status-move-is-a-checked-transition`), `:1612` (`variation-by-a-closed-key-is-a-total-table`).
Mark each ended with its round, or write the new id where it stays open. `:105` to `:109`, `:504` and
`:720` are records and stay.

Items marked "ends in L3" that no rule's text ends:

- `:1599`, `status: []` in a where: left as it is; no caller writes it, and `behaviour-only-as-asked`
  asks no guard for it.
- `:1600`, a read by message in other statuses: ended by the code; `RunWhere` names a Run by its id.
- `:1440`, `null` in three Run variants: ended by the code (`SchemaField.Never`).
- `:1605`, `RunRepository.update` takes any Run: held by review (part 115), now said by
  `status-move-is-a-typed-function`.
- `:1609`, `LlmPriceStatement.setColumns`, and `:1610`, a where type that refuses a whole record: to
  L4 with usage (part 193).
- `:1477`, a `queues/` folder in another module: ended by `application/CLAUDE.md`, "a queue of any
  module sits in its `infra/queues/`".

New `Later` item, if row 17 is accepted: the docs name folders and patterns in place of classes (D16).

For L4's open list, from the Facts review:

- user: who orders the two inserts of `UserStore.create`, one repository method or a use case; how a
  where names a parent's row that no model declares.
- usage: whether a refresh of the prices is a command with a use case or a role
  `command-runs-in-its-use-case` names; its stored list and its `diff` run inside the transaction.
- usage: an insert of several records in one statement; whether `getFirst` becomes `selectOne`.
- usage: both settings to `Config.flatMap` with `Boolean.match`, both `ensureBelow…` checks to
  `Result`.
