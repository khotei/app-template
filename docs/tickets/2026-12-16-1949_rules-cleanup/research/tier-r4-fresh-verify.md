# Verification of `tier-r4-fresh.md` (round 4, fresh units, seen sample)

Set: the seven files of `scratchpad/audit/consolidated-r4/`, with `allocation.md` §3.2 and
`claude-md-lines.md` for the project's lines, read by the tiers and neighbour test of
`scratchpad/audit/tiers-r4.md`. Code: `/Users/v/lab/app-template` at `bdc0d0d113`. Today's
`.claude/rules/` were not used to raise or drop anything.

## Answer

Corrected counts: **22 of 25 clean; FALSE 1, TWO-READINGS 2, TRUE 6.** All six TRUE and the one
FALSE stand as the reader classed them. W1 stays two-way. One finding was missed: U13
`kernel/data/database.client.ts:14-27` (Alchemy types outside a static; C2 read through
`dependencies-point-one-way`), which is two-way and makes U13 not clean. The reader's count was
23 clean, 1 FALSE, 1 TWO-READINGS, 6 TRUE.

## 1. The reader's findings, judged again

| id | unit, line | rule, tier | reader | mine | why |
|---|---|---|---|---|---|
| T1 | U3 `llm-usage-cost.ts:24` `estimate` | `verb-marks-the-kind-of-work`, form | TRUE | **TRUE** | Recorded at `docs/knowledge/roadmap.md:1120-1122` ("`LlmUsageCost.estimate`, a verb outside … the list"). The neighbour test holds. Every other pure derivation in `application/supporting/usage/domain` is `build…`, and `llm-usage-period-state.ts:10,17` (`buildOpenFrom`, `buildCurrent`) faced the same choice: naming a second derivation of one value in one group. |
| T2 | U7 `llm-usage.model.ts:25-46` | `stored-record-declared-once`, strict | TRUE | **TRUE** | Recorded at `roadmap.md:1123-1125`. Only the insert writes these fields: `LlmUsageRepository` has `insert`, `aggregate` and `selectOne` and no update (`application/supporting/usage/data/llm-usage.repository.ts:34-41`). The clause says "whether or not anything updates it today". |
| T3 | U10 `llm-price.entity.ts:12-14` | `repository-question-is-a-where`, strict clause | TRUE | **TRUE** | The sweep marks this spot `real: true`: `verified[39]` "The where type of a single-key read", exemplarB `llm-price.entity.ts:12`, reason "SetRequired keeps operator form". I checked Drizzle at the pin, which the reader left unverified. `TableFilterColumns` types each column as `RelationsFieldFilter<Data>` (`repos/drizzle/drizzle-orm/src/relations.ts:1672-1678`), and that type includes `RelationFieldsFilterInternals` with `isNotNull?: true` (`:1578-1597`, `:1603-1608`). So `{ model: { isNotNull: true } }` compiles and matches every row. The neighbour `llm-usage.entity.ts:11-18` makes its key a plain value. |
| T4 | U21 `app.stack.ts:134` `.as<string>()` | `absence-spelled-by-its-kind`, strict clause | TRUE | **TRUE** | Recorded in the Workarounds table, `roadmap.md:459` ("the cast goes"). The Applicability names "a library's own cast" among the banned forms, and this cast makes present an `undefined` that the type checker sees. |
| T5 | U6 `chat-initialized.handler.ts:24` `LlmError` by tag | `port-speaks-the-domain`, strict | TRUE | **TRUE** | Recorded at `roadmap.md:1102-1104` ("`LlmError` crosses … `ChatTitleGenerator`", `chat-title-generator.service.ts:17,31`). The handler is "a caller that could see past it". |
| T6 | U14 `schema-row-codec.ts:89` `RowCodec` | `one-concept-one-form`, form | TRUE | **TRUE** | The sweep marks this spot `real: true`: `inconsistencies[43]`/`verified[43]`, exemplarB `packages/schema/schema-row-codec.ts:89`. Its two neighbours in the folder agree: `grep -n "^export class" packages/schema/*.ts` → `schema-codec.ts:4 SchemaCodec`, `schema-id.ts:3 SchemaId`. Note: the clause's list ("verb, argument order, absence form, case, file kind") does not name a group's name against its file, so a reviewer may miss this one. A miss is not a false finding, so nothing changes in the count. |
| F1 | U17 `llm-usage.table.e2e.ts` against `llm-usage.table.ts:38-41` | `backend-behaviour-proven-on-the-backend`, strict | FALSE | **FALSE** | The Applicability settles it as a finding: "the delete refused because a total sums the children (no delete action, kept for that); each has its case". The table states that rule (`:38`). No case anywhere refuses a user's delete. `git grep -niE "delete.*users\|users.*delete" -- '*.ts' ':!repos/**'` finds only `user.table.ts:29` (a cascade) and an unrelated controller test. Nothing records it: no line in `roadmap.md`, the lab's `Later` (`lab.md:305-320`) or the sweep. `docs/knowledge/database.md:61-63` states the intent, not a gap. The case is not owed in this file ("nor at which unit a case sits"), but it exists in no file. |
| W1 | U23 `stage.service.ts:90` `if (mode === 'stack') yield* removeAppEnv` | `variation-by-a-closed-key-is-a-total-table`, split | TWO-READINGS | **TWO-READINGS** | Reading A: the Subject is "behaviour … that varies by a key from a closed set (… a mode)", and the Requirement's first sentence asks for a total table whose rows hold what varies (a row could hold `removeAppEnv` or `Effect.void`). The tier's strict cost is "never falls to a default". A new `AppMode` would silently skip the removal. Reading B: the ban names only "a choice the code makes between two calls or a chain of `if`s on the key", and a one-armed `if` is neither. The Applicability ("only where a closed key selects the variant") does not say whether a step that only one member takes counts as a variant. No other one-armed `if` on a closed key exists in source to settle the code's form: `git grep -nE "(mode\|kind\|stage\|status\|shape) (===\|!==) '"` outside tests finds this line and `kernel/config/config-stage.ts:59` (a ternary). Not recorded. |

## 2. Clean units reread (12 of the reader's 23: every second in its table order)

U1, U3, U5, U7, U9, U11, U13, U15, U18, U20, U22, U25, each read whole as a strict reviewer.

### Missed finding (1)

- **U13 · TWO-READINGS · `dependencies-point-one-way` with project line C2**:
  `kernel/data/database.client.ts:14-27`. The exported `AuroraDatabaseAccess` (`:14-17`) and
  `AuroraDatabaseResource` (`:24-27`) name Alchemy's `ConnectResource` and `Secret` at the file's
  top level.
  - Reading A: C2 is the line `allocation.md` §3.2 tags `[S15]`: "Alchemy is imported only in
    `runtime/`, and in `kernel/` and `packages/` by a file's subpath … inside a static of a
    client's or a queue list's class". S15's Applicability allows an import against the order
    "only where the project's instructions for the importing folder name it". C2 names only use
    inside a static, so these two types fall outside it.
  - Reading B, which the reader took (`tier-r4-fresh.md:150-152`): S15's Subject is "any import
    between parts of the code"; a library is no part. The imports at `:1-4` are subpaths, as C2
    asks, and both types only describe the argument of the static `layerClientFromAurora`.
  - Neither the rule nor its Applicability settles it. The stand-in C2 dropped "a resource as an
    argument", which today's `kernel/CLAUDE.md` holds; that phrase would have settled it toward
    B. The sweep and the roadmap do not record it.

### Raised and judged no finding (strict clauses)

- U1 `run-store.service.ts:43` `update(from: Run, to: Run)`: `parameters-readable-at-the-call`'s
  Applicability exempts it ("the record as read, then the record it becomes").
- U1 `:28-32` `RunCreate` with `status: Extract<RunStatus, 'queued'>` and no constructor default
  on `Run` (`run.model.ts:11`), a possible default under `invariant-lives-in-the-schema`. The
  clause bans "a builder's" default, and no builder supplies one here: callers state the status
  (`chat-aggregator.service.ts:96,107`). A subset clause binds "a subset tested on a value", which
  this type is not. The sweep judged the same type `real: false` ("a narrowing Run.jsonCreate
  cannot express", `verified` "A store's create input"). Raised, it would be FALSE.
- U1 `:61-63` `RunNotFoundError({ where })`: the error's schema holds `{ id } | { userMessageId }`
  (`run.model.ts:41-56`), one failure whichever key is read. The choice of key is form, and no
  neighbour faced it (as the reader found).
- U9 `llm-usage.entity.ts:11-18`, the where `aggregate`/`selectOne` take: the user is a plain
  required value and the bound a `{ gte: Date }`, so no where matches every row (unlike T3).
- U20 `chat.e2e.ts:147` `deepInclude(refused, { _tag, id })`: `ChatNotFoundError` has `id`
  alone (`chat.model.ts:31-39`), so the strict "compared whole" clause holds; the `_tag` ban is
  form, with fewer than two neighbours (as the reader found).
- U22 `start-app.command.ts:26-27` resolve then start: `transport-stays-in-the-handler` allows
  one read that resolves "a command's target by its name" before the one call.
- U15 `llm-usage-cost.test.ts`: a linear price formula has no limit or invariant, so the strict
  clause of `test-checks-a-requirement` has no edge to ask for.

### Form readings the neighbour test drops (listed, not counted)

| unit and line | form rule or clause | why dropped |
|---|---|---|
| U7 `llm-usage.model.ts:46` `costEstimated` stored, always `outcome === 'timeout'` (`llm-usage.table.ts:66-69`) | `implied-value-is-stored` "a value derived from the record's own values … stays derived on read" (store versus derive is form) | no neighbour faced a flag derivable from its own row; `invariant-held-by-the-database` itself names "a flag that follows from another column" as stored, so the two rules pull here |
| U18 `db-transaction.e2e.ts:47,64` bare `Effect.ignore` | `log-recover-annotate-apart` "bare only where a loop repeats the step" (form) | no other `Effect.ignore` in `packages/db` (`git grep -n "Effect.ignore" -- packages/db`) |
| U18 `:33,53,67`; U20 `:181` raw SQL rows by `deepStrictEqual` | `effect-test-comparators` "rows … encoded through the read's shape" (form) | no entity schema for `probes` and no agreeing neighbour |
| U25 `api.client.ts:20` `FetchHttpClient.layer` closed in the client's layer | `unit-closes-over-its-own-dependencies` form clause | no other service in `apps/web` (`git grep -n "Context.Service" -- apps/web`); its test provides `FetchHttpClient.Fetch` at the seam (`apps/web/__tests__/api.client.test.ts:23`) |

The reader's other dropped form readings for these units (U1 `:63`, `:28-32`; U3 `:24-26`; U11
`:62-66`, `:29-31`; U15 `:6-11`) were checked and also drop.

## 3. Recount

| | reader | corrected |
|---|---|---|
| clean units | 23 | **22** |
| FALSE | 1 (U17) | **1** (U17) |
| TWO-READINGS | 1 (U23) | **2** (U23, U13) |
| TRUE | 6 | **6** |

Units not clean: U13, U17, U23.

### Causes left

1. **`variation-by-a-closed-key-is-a-total-table`**, "never in a choice the code makes between
   two calls or a chain of `if`s on the key", against its tier's "never falls to a default or an
   `if` chain". A one-armed `if` on one member fits the tier but not the rule's words (W1).
2. **`backend-behaviour-proven-on-the-backend`**, "A foreign key's delete action is the outcome
   its parent's delete has where a rule chose one: … the delete refused because a total sums the
   children …; each has its case". The clause is unambiguous, but it asks for a case that accepted
   code lacks and nobody recorded (F1, `llm_usages.user_id`). Either the owner records the gap and
   F1 becomes TRUE, or the bullet asks for more than the owner wants.
3. **`dependencies-point-one-way`** Subject "any import between parts of the code", read with
   project line C2's "… inside a static of a client's or a queue list's class". The rule binds
   only the code's parts, while C2, tagged `[S15]`, binds a library. Whether a reviewer may raise
   C2 through S15, and whether a type that describes a static's argument counts as "inside" it,
   is open (U13). Dropping C2's phrase "a resource as an argument" opened the second question.

Not counted, a risk only: `parameters-readable-at-the-call`'s test exception lives in
`tiers-r4.md`, not in the rule's Applicability (the reader's own §7 note). T6 rests on
`one-concept-one-form`'s list, which does not name a group's name against its file.

## Evidence (commands)

- `git grep -nE "delete\(users\)|DELETE FROM users|users_id_fkey|user_id_users_id" -- '*.ts' ':!repos/**'`
  → three insert-side FK cases only (`user.repository.e2e.ts:131`, `chat.entity.e2e.ts:54`,
  `llm-usage.table.e2e.ts:76`).
- `python3` over `research/code-sweep.json` → `verified[39]` and `[43]` are `real: true` with
  this replay's spots as exemplarB. No entry names `database.client.ts:14-27` or
  `stage.service.ts:90`.
- `grep -n -iE "delete action|on delete|…" docs/knowledge/roadmap.md lab.md` → no record of the
  missing refused-delete case.
- Drizzle at the pin: `repos/drizzle/drizzle-orm/src/relations.ts:1578-1608,1672-1686`.

## Unverified

- That `{ model: {} }` or `{ model: { isNotNull: true } }` renders to a statement over every row
  at run time: read from the types and the sweep's reason, not run.
- Whether a refused-delete case on `llm_usages` is wanted by the owner: F1's class rests on the
  scheme ("not recorded → FALSE"), not on a judgement that the gap is harmless.
