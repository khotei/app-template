# Tiered replay of the edited set (round 4) on the 25 fresh units (the seen sample)

Set under test: the seven rule files of `scratchpad/audit/consolidated-r4/` with its
`allocation.md` §3.2 and `claude-md-lines.md` standing in for the project's instructions, read by
the tiers and the neighbour test of `scratchpad/audit/tiers-r4.md`. Units: the table of
`research/tier-replay-fresh.md` §2. `fix-r4.md` was not opened. Sections 3 and 4 of the fresh replay
were opened only after the blind pass was written down (a notes file, merged into this report).

## Answer

Final: 6 TRUE, 1 FALSE, 1 TWO-READINGS; 23 of 25 units clean. The blind pass found 4 TRUE, 0 FALSE
and 1 TWO-READINGS (24 clean). Comparing with the fresh replay showed 3 more findings the set
still gives that I had missed: T5 and T6 (TRUE), and F1, which the round-4 edit itself creates.
Against the fresh replay: both FALSE are gone, 6 of 7 TWO-READINGS are gone, W2 stays and W4
becomes a definite FALSE. All 5 TRUE still stand, so no edit silences one.

## 1. Units

| # | path | kind | clean? |
|---|---|---|---|
| U1 | `application/core/chat/services/run/run-store.service.ts` | store | yes |
| U2 | `application/supporting/usage/services/facade/user-llm-usage-calculator/user-llm-usage-calculator.service.ts` | role service | yes |
| U3 | `application/supporting/usage/domain/llm-usage/llm-usage-cost.ts` | rule group | yes (T1) |
| U4 | `apps/api/identity/identity.handler.ts` | API handler | yes |
| U5 | `apps/api/usage/usage.handler.ts` | API handler | yes |
| U6 | `apps/queues/chat/chat-initialized.handler.ts` | queue handler | yes (T5) |
| U7 | `application/supporting/usage/domain/llm-usage/llm-usage.model.ts` | model (stored) | yes (T2) |
| U8 | `application/core/chat/domain/assistant-reply/assistant-reply.model.ts` | model (no table) | yes |
| U9 | `application/supporting/usage/data/llm-usage.repository.ts` | repository | yes |
| U10 | `application/supporting/usage/data/llm-price.entity.ts` | entity | yes (T3) |
| U11 | `apps/workers/workers.layer.ts` | process layer | yes |
| U12 | `apps/api/__tests__/testing/api.test-layer.ts` | test layer | yes |
| U13 | `kernel/data/database.client.ts` | client | yes |
| U14 | `packages/schema/schema-row-codec.ts` | codec | yes (T6) |
| U15 | `application/supporting/usage/__tests__/domain/llm-usage/llm-usage-cost.test.ts` | test: pure rule | yes |
| U16 | `application/supporting/usage/__tests__/services/facade/user-llm-usage-calculator/user-llm-usage-calculator.service.test.ts` | test: service | yes |
| U17 | `kernel/data/__e2e__/llm/llm-usage.table.e2e.ts` | test: table on Postgres | **no** (F1) |
| U18 | `packages/db/__e2e__/db-transaction.e2e.ts` | test: transaction on Postgres | yes |
| U19 | `scripts/__tests__/stage/start-app.command.test.ts` | test: CLI command | yes |
| U20 | `apps/e2e/api/chat.e2e.ts` | test: journey | yes |
| U21 | `runtime/app.stack.ts` | stack | yes (T4) |
| U22 | `scripts/stage/start-app.command.ts` | CLI command | yes |
| U23 | `scripts/stage/stage.service.ts` | script service | **no** (W1) |
| U24 | `apps/web/server/main.ts` | web server entry | yes |
| U25 | `apps/web/shared/api.client.ts` | web api client | yes |

## 2. Counts

| | strict (or strict clause) | form (against neighbours) | total |
|---|---|---|---|
| FALSE | 1 | 0 | **1** |
| TWO-READINGS | 1 | 0 | **1** |
| TRUE | 4 | 2 | **6** |

Clean 23 of 25. Blind pass alone: TRUE 4, FALSE 0, TWO-READINGS 1, clean 24.

## 3. Findings

### TRUE (6)

- **T1 · form · `principles-roles-naming › verb-marks-the-kind-of-work`** ·
  `application/supporting/usage/domain/llm-usage/llm-usage-cost.ts:24`. Clause: "where its work is
  one of the kinds below, the verb is that kind's … **Pure:** `build` derives a domain value from
  others". `estimate` derives a cost, a pure domain value. Neighbours in the module that named such
  a derivation: `llm-usage-period-state.ts:10` `buildOpenFrom`, `:17` `buildCurrent`,
  `llm-usage-global-budget-term-state.ts:8` `buildCurrent` (also `llm-usage-pricing.ts:37`,
  `user-llm-usage-state.ts:17` `build`). Recorded: `docs/knowledge/roadmap.md:1120-1122`.
- **T2 · strict · `data-and-deploy › stored-record-declared-once`** (spelled by
  `effect-model-variants`) · `application/supporting/usage/domain/llm-usage/llm-usage.model.ts:25-46`.
  Clause: "a field the insert alone sets is left out of updates, whether or not anything updates it
  today". Usage rows are only appended (allocation A6). `outcome`, `model`, the four counts,
  `costNanousd` and `costEstimated` lack `Model.FieldExcept(['update', 'jsonUpdate'])`, while
  `userId`, `purpose` and `periodStartedAt` (`:23,24,47`) carry it. Recorded: `roadmap.md:1123-1125`.
- **T3 · strict · `data-and-deploy › repository-question-is-a-where`** ·
  `application/supporting/usage/data/llm-price.entity.ts:12-14`. Clause: "a read or a write takes a
  where typed from the entity, one of its record keys required … so no where matches every row".
  `SetRequired<TableFilter<typeof llmPrices>, 'model'>` requires the key but keeps Drizzle's
  operator form, so a where like `{ model: { isNotNull: true } }` compiles and matches every row. `Keyed`
  (`packages/db/db-filter.ts:16-18`) makes the key a plain value; the same file's write where
  (`:9`) and `run.entity.ts:12` use it. Recorded: sweep "The where type of a single-key read"
  (`real: true`; it says "SetRequired keeps operator form").
- **T4 · strict clause · `effect › absence-spelled-by-its-kind`** · `runtime/app.stack.ts:134`.
  Clause: "The cast and the `!` it bans are those that drop from a value's type an absence the type
  checker sees … by `as`, `!` or a library's own cast". `api.functionUrl.as<string>()` drops
  `undefined`. Recorded: `roadmap.md:459` (Workarounds, "the cast goes"). It is labelled
  `WORKAROUND(no issue)` (`:132-133`), and the owner cannot remove it before Alchemy changes its type.
- **T5 · strict · `principles-structure › port-speaks-the-domain`** ·
  `apps/queues/chat/chat-initialized.handler.ts:24`. Clause: "they are the domain's types and
  errors, never the client's … and every caller that could see past it". The handler settles
  `LlmError` by its tag, because `ChatTitleGenerator.title` declares `ChatAssistantError`
  (`chat-title-generator.service.ts:17,31`). Recorded: `roadmap.md:1101-1103`. **Missed in my
  blind pass:** I did not trace the callee's declared error back to the kernel client.
- **T6 · form · `principles-roles-naming › one-concept-one-form`** ·
  `packages/schema/schema-row-codec.ts:89`. Clause: "A new function or type takes the form its
  neighbours of the same kind have". The group is `RowCodec` in `schema-row-codec.ts`. Its two
  neighbours made the same choice, naming a group in a `schema-<what>.ts` file, and named it for the
  file: `SchemaId` (`schema-id.ts:3`) and `SchemaCodec` (`schema-codec.ts:4`). Recorded: sweep "A
  group class's name vs its <owner>-<what>.ts file" (`real: true`). **Missed in my blind pass:** I
  looked only at `name-carries-its-role`, which puts groups outside its scope, and filed the sweep
  entry as unflagged.

### FALSE (1)

- **F1 · strict · `tests › backend-behaviour-proven-on-the-backend`** ·
  `kernel/data/__e2e__/llm/llm-usage.table.e2e.ts` (whole file) against
  `kernel/data/llm/llm-usage.table.ts:38-41`. Clause (round-4 addition): "A foreign key's delete
  action is the outcome its parent's delete has where a rule chose one: … the delete refused
  because a total sums the children (no delete action, kept for that); each has its case." The
  table states the rule ("No action on delete: a usage dropped with its user would give the limit
  back"), and no case deletes a user that holds usages (`git grep -nE "delete\(users\)|DELETE FROM
  users"` over own `*.ts`: no match). The file tests the foreign key only through the refused insert
  (`:71-78`). It is FALSE only because the sweep and the roadmap do not record it. It may be a real
  untested constraint: if the owner records it, it becomes TRUE. It is the fresh replay's W4,
  which the edit settled in favour of reading A. **Missed in my blind pass:** I checked the
  accepted edge of the `>= 0` checks and not the foreign key's delete outcome.

### TWO-READINGS (1)

- **W1 · strict clause · `principles-structure › variation-by-a-closed-key-is-a-total-table`** ·
  `scripts/stage/stage.service.ts:90`, `if (mode === 'stack') yield* removeAppEnv` on the closed
  `AppMode` (`dev | local | stack`). Clause: "never in a choice the code makes between two calls or
  a chain of `if`s on the key"; the tier: "a new key … never falls to a default or an `if` chain".
  Reading A: a new mode silently falls to "no removal", the default. Reading B: a one-armed `if`
  is neither a choice between two calls nor a chain, and the mode's variation is data in
  `StageCommand.buildStart` (`stage-command.ts:36-37`). The total tables by mode in
  `runtime/app.stack.ts:18-21,30-33,64-70,147-152` show the code's own form, but they do not settle
  the rule's words. Not recorded.

## 4. Form readings the neighbour test dropped

| unit and line | form rule or clause | neighbours | why dropped |
|---|---|---|---|
| U1 `run-store.service.ts:63` `new RunNotFoundError({ where })` | `error-carries-what-its-readers-read` (record key, form in r4) | `chat-store.service.ts:63`, `message-store.service.ts:48` carry `{ id: where.id }` | both read by one key; none faced "which key for a read by two keys" |
| U1 `run-store.service.ts:28-32` `RunCreate` as a hand `Pick` | `argument-shapes-derive-from-the-model` (derivation, form) | `message-store.service.ts:25` `jsonCreate`, `chat-store.service.ts:22` positional `userId` | the neighbours disagree |
| U2 `user-llm-usage-calculator.service.ts:26` `annotateCurrentSpan` as a statement | `plumbing-sits-on-the-step-it-serves` | `user-llm-usage-limiter.service.ts:28` does the same | the one neighbour that faced the choice agrees |
| U3 `llm-usage-cost.ts:24-26` `estimate` typed by an inline `{ bytes, maxTokens }` | `business-rule-is-pure` (pick or whole type, form) | none typed a rule over fields that belong to no model | no neighbour; recorded: `roadmap.md:1120-1122` (second half) |
| U11 `workers.layer.ts:62-66` `pollProcess`, an arrow returning `Effect.gen` | `effect-function-form` | no named effect function in any `apps/*` process class | no neighbour |
| U11 `workers.layer.ts:29-31` in-body comment that partly restates the code | `comment-says-why` | no in-body comment in `api.layer.ts` | no neighbour |
| U12 `api.test-layer.ts:23` e2e harness in `__tests__/testing/`, where C7 says `testing/e2e` | `test-support-lives-with-its-users` | `apps/workers/__tests__/testing/workers.test-layer.ts:15` does the same | the one neighbour in `apps/` agrees with the unit |
| U14 `schema-row-codec.ts:48` `Object.keys(…).filter` | `effect-module-for-the-shape` (form) | `:74` in the same file uses `Struct.keys` | one neighbour in `packages/schema` |
| U14 `schema-row-codec.ts:41-44` `&&` between `Predicate.hasProperty` calls | `effect-module-for-the-shape` (`Predicate.and`) | `kernel/data/data-where.ts:34` `&&`, `kernel/llm/llm-call.ts:37` `Predicate.and` | the neighbours disagree |
| U15 `llm-usage-cost.test.ts:6-11` `price` copied in `llm-usage-pricing.test.ts:14-19` | `test-support-lives-with-its-users` | no pair of files settles copy against shared | no neighbour |
| U19 `start-app.command.test.ts:35` `buildRun(command, mode: string, stage: string)` | `parameters-readable-at-the-call` (the whole rule is form in tests, tiers-r4) | no sibling helper with two positional parameters of one type | no neighbour |
| U19 `:86-98` refusals that `stage-policy.test.ts` also holds | `rule-tested-once-at-its-lowest-unit` | `deploy-app.command.test.ts:51-61`, `reset.command.test.ts:62-73` do the same | the neighbours agree with the unit |
| U19 `:19-20` `StageService.layer` run for real | `unit-test-doubles-only-its-boundaries` (form clause, r4) | `reset.command.test.ts:19`, `deploy-app.command.test.ts:14`, `test-e2e.command.test.ts:13` | the neighbours agree with the unit |
| U20 `chat.e2e.ts:147` `deepInclude(refused, { _tag, id })` | `effect-test-comparators` ("never the `_tag` string", form) | `apps/e2e/api/identity.e2e.ts` only | fewer than two neighbours |
| U21 `app.stack.ts:152` `satisfies Record<AppShape, unknown>` | total-table "rows typed in full" (form) | `:21` typed, `:70` `unknown` | the neighbours disagree |
| U25 `api.client.ts:20` `FetchHttpClient` closed inside the client's layer | `unit-closes-over-its-own-dependencies` (form clause) | no other client in `apps/web` | no neighbour |

Strict readings I considered and did not raise: U13 imports Alchemy types outside a static
(`database.client.ts:14-27`, C2); `dependencies-point-one-way` orders the code's parts, not
libraries. U18 `Effect.fail('refused')` (`:46,63`): the Subject of
`error-channel-holds-what-callers-settle` names an operation's failure, not a failure a case
injects. U17's accepted `0` edges: they sit in `llm-usage.repository.e2e.ts:40-46,106`, and the rule
says "nor at which unit a case sits".

## 5. Verified two-style places and recorded defects in the units with no finding

**The code's own two styles** (sweep, `real: true`):

- U2: "Span attribute of the user" (`:26`, style A). No rule binds span attributes.
- U3: "Domain helper file name" (the file is prefixed with its folder). The unit conforms.
- U5 and U6: "Local name of a yielded service" (`usage.handler.ts:11`, `chat-initialized.handler.ts:13`). The neighbours are split.
- U9: "How a repository selects one row" (`:58`, `findFirst`), which neighbours do both ways; "Typing a repository method's parameters" (`:48`, inferred). No rule.
- U11 and U21: "Comment form of a multi-line note" (`workers.layer.ts:29,35`, `app.stack.ts:132`). No rule on comment syntax.
- U14: "A group's private helper" (unexported constants). `operations-grouped-by-meaning` exempts unexported functions.
- U16: "Equality of class instances in tests" (`deepStrictEqual`, which conforms); "describe layout" (nested); "variable holding the service under test" (`calculator`). No rule, or the unit conforms.
- U17: "name of a kernel table's e2e test" (`.table.e2e.ts`). The unit conforms.
- U18: "Comparing plain data in a test" (`deepStrictEqual`). The unit conforms.
- U19: "Flipped error in tests" (`const error`); "Command tests: helper vs inline provide" (`runIn`, split 2 against 2).
- U22: "Shared CLI flags … pipe order" (`:15-20`). No rule.
- U23: "File name vs class name" (`StageService`). The unit conforms.
- U25: "Doc comment as noun phrase vs verb phrase" (`:13`). No rule.

**Other:**

- U11: `roadmap.md:812-818`, a process consumes through its own loop (`WorkersApp.pollProcess`), so the two hosts consume by two paths. This is architecture, not visible from the unit's text.
- U23: `roadmap.md:901`, `StageService` not named by role. The set's A4 line ("No role: … a script's `<topic>.service.ts`") makes this deliberate.
- U24: `roadmap.md:466`, the `prerender` workaround. It is labelled, and no rule asks for its removal.
- U20: `roadmap.md` From `chat-assistant` (2026-11-27), four cases timed out once with the cause unknown. Not visible from the rules.
- U25: "Where the test of a source file in a subfolder lives", "web tests' folder" and "Undoing vitest stubs". These belong to the test file, not the unit, and `files-sit-with-what-changes-with-them` binds modules only.

## 6. Comparison with the fresh replay (its §3-4)

**FALSE (2), both gone:**

- F1 (`start-app.command.test.ts:35`, `parameters-readable-at-the-call`) is gone. The tiers-r4 row puts the strict clause on code outside tests and makes the whole rule form in tests; no neighbour faced the choice. Caveat: the rule's own Applicability (`principles-structure.md:559-564`) says nothing about tests. A reviewer handed only the rule file still reads the strict clause on this helper, so the fix holds only if the tier travels with the rule.
- F2 (`app.stack.ts:66`, `Output.map(Redacted.value)`, `callback-is-a-lambda`) is gone. The neighbour test now counts only neighbours that faced the same choice (`tiers-r4.md:8-13`), and the four `Output.map` lambdas compute inline. The strict clause does not apply either: `Redacted.value` has no optional or overloaded parameter.

**TWO-READINGS (7), six gone and one remains:**

- W1 (`schema-row-codec.ts:81`, the cast) is gone by `absence-spelled-by-its-kind`'s new Applicability: "A cast that only restores keys a generic type loses, and makes present no key … spells no absence and is outside this rule."
- W2 (`stage.service.ts:90`) **remains** (my W1). Neither `variation-by-a-closed-key-is-a-total-table` nor its tier changed.
- W3 (`llm-usage.table.e2e.ts:66-67,75-76`, a refusal by its kind and the constraint's name) is gone by `assertion-sees-what-it-claims`'s new bullet: "a failure that holds what a library or a backend writes … by its kind and every part of it the code's own declarations decide (the name of the constraint that refused …)".
- W4 (the foreign key with no delete action) is **not gone; it became a definite finding** (my F1). The new bullet of `backend-behaviour-proven-on-the-backend` adopts reading A and asks for the refused delete's case, which does not exist. Unrecorded, so FALSE.
- W5 (the `>= 0` checks' accepted edge) is gone. `test-checks-a-requirement`'s Applicability now binds the edges for backend constraints ("its edges take their cases here as any rule's do"), and leaves out "at which unit a case sits". The accepted `0` of every count and of the cost is written in `application/supporting/usage/__e2e__/data/llm-usage.repository.e2e.ts:40-46` (case `:106`, "a timeout of zero counts"). The edit settled the reading; the evidence was already in the code.
- W6 (`db-transaction.e2e.ts:37-69`, atomicity by an effect's failure) is gone by the new Applicability: the transaction unit "shows its atomicity by a failure the case raises inside that work … no flow's write exists there to refuse."
- W7 (`start-app.command.test.ts:19-27`, the command's test runs `StageService` for real) is gone by the tier change: `unit-test-doubles-only-its-boundaries` is now split, with "where a handler's or a command's test cuts" in its form clause, and the three sibling command tests do the same.

**TRUE (5), all stand under the edited set, so there is no loss:**

- Its T1 (`chat-initialized.handler.ts:24`, `port-speaks-the-domain`) stands: the rule text is unchanged (diff of `consolidated/` against `consolidated-r4/`). My T5.
- Its T2 (`llm-usage.model.ts:25-46`) stands. My T2.
- Its T3 (`llm-usage-cost.ts:24`, `estimate`) stands. Under the r4 neighbour test, the cited `build…` neighbours all faced the same choice, naming a pure derivation. My T1.
- Its T4 (`schema-row-codec.ts:89`, `one-concept-one-form`) stands: `SchemaId` and `SchemaCodec` faced the same choice. My T6.
- Its T5 (`app.stack.ts:134`) stands. The new cast Applicability exempts only a cast that "makes present no key or value the checked type held as possibly absent", and this one makes `undefined` present. My T4.

**New against the fresh replay:** my T3 (`llm-price.entity.ts:12-14`), TRUE by the sweep. The fresh
replay counted U10 clean with no finding. The clause it rests on was not edited, so this is a
reviewer's difference, not an effect of the edit.

## 7. What still fails, and why

- **`variation-by-a-closed-key-is-a-total-table`, "never in a choice the code makes between two calls or a chain of `if`s on the key"**: a one-armed `if` on one member of a closed key fits neither phrase, while the tier's "never falls to a default" catches it (W1).
- **`backend-behaviour-proven-on-the-backend`, the new "A foreign key's delete action … each has its case"**: it turns a two-way into a definite finding on accepted code nobody recorded (F1, `llm_usages.user_id`). Either the gap is real and should become a record, or the bullet asks more than the owner wants. That is the owner's question.
- **`parameters-readable-at-the-call`**: the test-code exception lives only in `tiers-r4.md` (table row and Round 4 note), not in the rule's Applicability. A reviewer given the rule file alone would raise the fresh replay's F1 again.

My own errors: in the blind pass I missed T5, T6 and F1. Each needed one more read than the
unit's text: the callee's declared error type, `one-concept-one-form` for a name the role rule
leaves out, and a foreign key's delete outcome against the table's own comment. Lesson: a strict
clause that reaches "every caller that could see past it", or a rule that names a constraint's
outcome, needs the callee's or the table's source opened, not only the unit.

## Evidence

- Units' sources read whole at the paths in §1. The neighbours are cited at each finding.
- `git grep -nE "delete\(users\)|DELETE FROM users|delete from users" -- '*.ts' ':!repos/**'` → no match.
- `grep -n "^export class" packages/schema/*.ts` → `schema-row-codec.ts:89 RowCodec`, `schema-id.ts:3 SchemaId`, `schema-codec.ts:4 SchemaCodec`.
- `diff consolidated/<f>.md consolidated-r4/<f>.md` for the seven files: the changes are in `principles-structure` (one-owner bullet), `principles-roles-naming` (the throw sentence), `effect` (two absence bullets), `tests` (the backend edges, the FK delete action, the transaction unit, the backend-written failure), and `data-and-deploy` (delete action, catalogue).
- Effect 4.2.1: `Effect.provide` builds through `Layer.buildWithScope`, which forks or creates a memo map from the fiber's context (`repos/effect/packages/effect/src/internal/layer.ts:8-20`, `Layer.ts:621-628`). Checked only so that U20's per-case `Effect.provide(StandTest)` raised no finding.

## Unverified

- That Drizzle's `TableFilter` column field takes operator objects such as `isNotNull`, which T3 relies on: taken from the sweep's verified reason ("SetRequired keeps operator form"), not read in `repos/drizzle` this round.
- The sweep's entry numbers: the fresh replay cites "#43" for the group-name entry, which is the 44th in the array, so the entries are cited by their `what` text here.
