# Whose word stood behind each test rule the draft bent to the code

Lab `rules-cleanup`, step L1, 2026-12-17. Read-only. The draft read is
`docs/tickets/2026-12-16-1949_rules-cleanup/research/consolidated/tests.md` (18 rules, read whole), with
`consolidated/pending-owner.md` rows 1, 2, 3 and 13, `fix-r4.md` edits 2, 10, 11, 12 and 13, `allocation.md`
§4 and §5 (P8, C1), `check-set-r{1,2,3}.md` F41-F47, G37, G38, H10, H23-H25 and H32, `replay-code.md` #11-#16,
`merged.md` A19 and A38, and `tiers.md`. Today's rules compared: `.claude/rules/effect/{tests,test-writing,test-support,test-fixtures,test-doubles}.md`,
`design/module-imports.md:48-53`, `workflow/tooling.md:36-43`.

How the owner's word was found: `git log --all -S'<words>' -- .claude docs` for each replaced line, then the
commit's body; the ticket that brought most of today's test rules,
`docs/tickets/2026-12-12-2007_test-organisation/lab.md` (deleted on `main`; read by `git show 1cecad3ec6:…`),
and the research report its owner's "yes" accepted (claude.ai artifact X9XMmjp3kU7ou1RymdvL5f, section 1);
the `[D]` lines of the rules-cleanup `lab.md`; the memory folder; `stops.md`.

**The owner's acceptance of #121 (test-organisation).** `git show 1cecad3ec6:docs/tickets/2026-12-12-2007_test-organisation/lab.md`,
lines 15-17: "After the research report …: 'yes, spawn agents to fix it' — every recommendation of its
section 1 accepted". Section 1 of the report lists ten questions, each "Делаю?". Question 4: "Записать правило о
порядке файла и тела теста: given / when / then, именованные значения в утверждениях, без хуков (T5)?".
Question 9: "…уточнить расплывчатые правила…" (T13: "'several tests' means tests in the module, not the
file"). So these lines are an agent's text **that the owner accepted with a yes**: origin "owner" below,
weaker than a dictated word.

## Table

| # | rule | the draft's clause | today's line replaced | tier | origin | code with / against today's line | outcome |
|---|---|---|---|---|---|---|---|
| 1 | case-reads-whole | "the calls one requirement needs: that requirement checked through each route, key or client it covers, a sequence the behaviour spans" | test-writing.md:19 "A body is given, when (one call), then" | form | owner (T5, accepted) | ≥7 cases with several acts (pending-owner row 1) | restore the rule, change the code |
| 2 | case-reads-whole | "a race's rival calls, the steps that place an interrupt" | test-writing.md:19 "when (one call)" | form | owner (T5) beside today's own race and interrupt lines | race cases use one `Effect.all` call | add an Applicability |
| 3 | assertion-sees-what-it-claims | "a tuple whose positions nothing in the assertion names keeps the order its recorder writes (a recorded call as its name and arguments, a log line as level, message, ids)" | test-writing.md:19-20 "an assertion compares named values, never a bare tuple a comment explains" | form | owner (T5), but the same accepted report writes a log tuple | 8 tuple sites (pending-owner row 3) | owner decides |
| 4 | assertion-sees-what-it-claims | "a failure that holds what a library or a backend writes … by its kind and every part of it the code's own declarations decide" | test-writing.md:45-49 "compare it whole with `assertSchemaEquals(…)` … a `Data.TaggedError` … by `assert.instanceOf` and its fields" | strict | agent | 6 sites named by fix-r4 #2 and H10 | add an Applicability |
| 5 | assertion-sees-what-it-claims | "a failure whose requirement is the text a person reads …: by its class … and the words of that text … (a partial text match)" | test-writing.md:45-49, as in row 4 | strict | agent | 1 site (`reset.command.test.ts`, RC #15) | add an Applicability |
| 6 | test-checks-a-requirement | "What a write hands its boundary (the row a repository receives) is the write's outcome, not a mapping restated"; "a mapping field by field" dropped | tests.md:25-27 "nor code restated (a wiring, a mapping field by field, a constant, a log's text)" | form | agent | today's own test-doubles.md:46-47 asks for it | keep the draft clause |
| 7 | rule-tested-once-at-its-lowest-unit | a handler's test also checks "what it hands its one call … and, where it reads a record before that call, that read and what it passes on" | tests.md:34-36 "A handler test checks only what its app adds: a status, a cookie, the shape on the wire" | form | agent | 1 unit (`chat.handler.test.ts`, RC #16, F7) | add an Applicability |
| 8 | backend-behaviour-proven-on-the-backend | "The unit that runs transactions … shows its atomicity by a failure the case raises inside that work" | tests.md:69-70 "Atomicity: the database refuses one write (a constraint the test adds) and no row is kept" | strict | agent (line); library (why the exception holds) | 1 site (`db-transaction.e2e.ts:37-69`) | add an Applicability |
| 9 | effect-test-is-an-effect | "the live clock (`it.live`, or a shared `layer(…, { excludeTestServices: true })`) only for a case about time moving or a case over the whole assembled application" | test-support.md:42-44 "A test whose point is that time moves runs `it.live` and asserts relations" | form | agent (line); library (TestClock behaviour) | 8 stand cases on the live clock (pending-owner row 13) | add an Applicability |
| 10 | effect-test-is-an-effect | a failure "read as a value inside the case: by `Effect.flip`, by `Effect.exit`, or by a catch into a success" | test-writing.md:33 "`@effect/vitest`: `it.effect`, `Effect.flip` to inspect a failure" | form | agent | `Effect.flip` 69, `Effect.exit` 21, `Effect.catch*` 18 | add an Applicability |
| 11 | fixture-is-a-default-and-its-variants | "A business rule typed over a pick of fields takes plain values with those fields in its test, no fixture" | test-fixtures.md:17-18, 24-25 (a fixture builds the model; a variant spreads the default) | form | agent | `run-policy.test.ts` (RC #11) | keep the draft clause |
| 12 | test-support-lives-with-its-users | "one that a single test file uses stays in that file" | test-support.md:18-19 "A helper earns its place only when several tests of the module, not of one file, get clearly longer without it" | form | owner (T13, accepted) against owner (merge of #121 with the helpers in place; stops.md Q5) | about 78 one-file helpers in 36 files (merged.md A38) | owner decides |
| 13 | effect-test-comparators | "a model or plain data built in the test … `assert.deepStrictEqual`, or `assert.deepInclude`" | none (no rule of today picks a comparator for models in tests) | form | agent | `deepStrictEqual` 313 against `assertEquals` 46 (sweep #99) | keep the draft clause |
| 14 | unit-test-doubles-only-its-boundaries (tier only) | tiers-r4: "Form: where a handler's or a command's test cuts (the services it calls doubled, or more run real over the platform's doubles)" | test-doubles.md:39 "a handler's test runs it over `Layer.mock` of the service it reads" | split | agent | 1 site (`start-app.command.test.ts:19-27`) | add an Applicability |

## Per row: quotes and evidence

### 1. case-reads-whole: several acts for one requirement
- Draft: `consolidated/tests.md:175-179`. Marked as the code's way in `pending-owner.md:1`. Round 2 split
  "one behaviour … the same answer" on `chat.handler.test.ts:406-452,454-476,65-81,303-332`.
- Replaced: `.claude/rules/effect/test-writing.md:18-20`, `test-file-reads-top-down`: "A body is given, when
  (one call), then, a blank line between them". `git log --all -S'given, when (one call), then' -- .claude docs`
  → first `1cecad3ec6` 2026-12-13 (#121, test-organisation).
- Owner: the #121 lab.md:15-17 acceptance quoted above, and the report's question 4 (T5): "тело: given,
  пустая строка, when (один вызов), пустая строка, then".
- Code that follows the draft and not today's line: `apps/api/__tests__/chat/chat.handler.test.ts:373-376`
  (one `Effect.forEach` over two URLs: one call), `:406-409` (two `http.get` calls, a message and a Run, one
  case); also `message.repository.e2e.ts:144-146`, `run-move.test.ts:92-93` (pending-owner row 1). Count by
  that list, not by one grep: no command separates a second act from a read the check needs.
- Tier: `tiers.md:108`, form.
- Outcome: owner's word, not reversed later → **restore the rule, change the code**: one act per case,
  the routes or keys as rows of `it.effect.each`; the listed cases become `Later` lines. Race and interrupt
  steps are row 2.

### 2. case-reads-whole: a race's rival calls, an interrupt's steps
- Draft: the same sentence, `tests.md:178-179`; asked by check-set-r1 F44 ("'The one call it makes' against
  the race case … and the interrupt case").
- Today's rules already need more than one call here: `.claude/rules/effect/tests.md:70-72` "A race sends
  rival requests with `Effect.all(…, { concurrency: 'unbounded' })`"; `docs/knowledge/tooling.md:145-149`
  for an interrupt: "the test forks the method, waits for the call and interrupts the fiber". The accepted
  report itself writes the race as `Effect.all([retry, retry], { concurrency: 'unbounded' })` (T12) and the
  interrupt as one helper `interruptWhileHeld` (T6).
- Outcome: **add an Applicability**: "a race's rival calls, gathered in one call that runs them at once, and
  the steps that place an interrupt (one helper where the project has one) count as one act". Both
  today's lines are right, each in its own situation.

### 3. assertion-sees-what-it-claims: tuples in recorder order
- Draft: `tests.md:194-198`. `pending-owner.md:3` ("P8, widened: written the code's way"), allocation §5 P8.
- Replaced: `test-writing.md:19-20` "an assertion compares named values, never a bare tuple a comment
  explains", with its diff `:26-29`. `git log --all -S'never a bare tuple' -- .claude docs` → `1cecad3ec6`
  (#121).
- Owner, for the line: report question 4 (T5), "именованные значения в утверждениях", accepted by "yes". Also
  #121 lab.md:78-84: the `[D:ai]` whose cost was "tuples `[set, where]` in place of named `{ set, where }`",
  answered "[A] The owner, after seeing the code of both: 'Код - ok'" (the named form kept).
- Owner, against it: the same accepted report, T7, writes as the target code
  `assert.deepStrictEqual(levels(logs), [['Warn', 'reply failed']])`: a log line as an unnamed tuple.
- Code: `chat.handler.test.ts:120-123` (`['getOne', …], ['ask', …]`), `:342`, `:369`, `:416`, `:155-158`;
  `run-move.test.ts:96`; `message.repository.e2e.ts:149`; `reply-to-message.handler.test.ts:64` (8 sites,
  pending-owner row 3).
- Tier: `tiers.md:109`, split; "how expected parts are named" is form.
- Outcome: **owner decides**: the accepted rule asks for named values; the accepted report's own example is a
  bare log tuple. Either "no bare tuple" (8 `Later` lines) or the draft's recorder-order clause.

### 4. assertion-sees-what-it-claims: a library's or a backend's failure by its kind and declared parts
- Draft: `tests.md:210-213`, added by `fix-r4.md:26` (edit 2); check-set-r3 H10 asked the same for
  `Config.ConfigError` asserted by class (`llm-usage-global-budget.test.ts:52`, `user-llm-usage-limit.test.ts:49`).
- Replaced: `test-writing.md:43-53` `failure-compared-whole`: "compare it whole with `assertSchemaEquals(…)` …
  a `Data.TaggedError` … by `assert.instanceOf` and its fields". `git log --all -S'by \`assert.instanceOf\` and
  its fields'` → first `8172aa869c` 2026-11-22 (#39, design-audit); `-S'compare it whole with'` → `9b2b9f8f3c`
  2026-12-04 (rules-traits). Neither body names the owner on this line (`git show -s --format=%B … | grep -i
  owner`: no line on comparison).
- Code under the exception: `chat.handler.test.ts:93-101`, `user.repository.e2e.ts`, `run.entity.e2e.ts`,
  `llm-usage.table.e2e.ts:66-67,75-76` (fix-r4 #2), and the two `ConfigError` sites (H10).
- Tier: strict ("a failure compared whole").
- Outcome: agent origin; a driver's refusal holds the library's text and cause, which a test can build
  only by restating the library, so test-checks-a-requirement forbids it → **add an Applicability** (the
  draft's text), while a failure of the code's own classes stays compared whole.

### 5. assertion-sees-what-it-claims: the text a person reads, by class and words
- Draft: `tests.md:207-209`; allocation §4.3 S27 ("the user message asserted", RC #15
  `scripts/__tests__/stage/reset.command.test.ts`: `instanceOf` + `include(getUserMessage(...))`).
- Replaced: as row 4.
- Outcome: agent origin; the text is the requirement, so its words are what the case checks → **add an
  Applicability** (as written).

### 6. test-checks-a-requirement: "a mapping field by field" dropped
- Draft: `tests.md:32-34,38-39`; allocation §4.3 S24 (RC #12, `chat-store.service.test.ts`, the inserted row
  asserted field by field).
- Replaced: `.claude/rules/effect/tests.md:25-27`. `git log --all -S'field by field, a constant'` → only
  `e059c1c526` 2026-12-16 (spend-limits squash); no owner word on it in its body or its lab.md `[D]` lines
  (`git show e059c1c526:docs/tickets/2026-12-13-1450_spend-limits/lab.md | grep '\[D\]'` matched nothing on tests).
- Today's rules pull apart: `test-doubles.md:46-47` "asserts the row or the `set` and `where` a write was
  handed". The draft takes that side.
- Outcome: agent origin, form → **keep the draft clause**.

### 7. rule-tested-once-at-its-lowest-unit: a handler's read before its call
- Draft: `tests.md:56-60`; allocation §4.1 F7, RC #16 (`chat.handler.test.ts:120-123`).
- Replaced: `.claude/rules/effect/tests.md:34-36`; `git log --all -S'A handler test checks only what'` →
  first `aaf033494f` 2026-11-03; body has no owner word on it. `decisions.md:2181-2182` (A rule tested once)
  already says a handler's test "checks its order, its status and its wiring"; report T7 left the rule as it
  was.
- Outcome: agent origin; the read a handler makes before its one call is the handler's own (transport-stays
  allows one read) → **add an Applicability** (as written).

### 8. backend-behaviour-proven-on-the-backend: the transaction runner's own atomicity
- Draft: `tests.md:113-115`, `fix-r4.md:36` (edit 12).
- Replaced: `.claude/rules/effect/tests.md:69-70`; `git log --all -S'a constraint the test adds'` → first
  `aaf033494f` 2026-11-03; no owner word in its body. The owner's word near it, `decisions.md` › Tests in their
  folders, Sources: "the owner's answer to the design audit's Q1 (2026-11-18): … what Postgres accepts, refuses,
  races or rolls back is checked by e2e on the repository": it decides e2e against unit, not how a rollback is
  provoked.
- Library: the pinned `withTransaction` rolls back on any failed exit (`repos/effect/packages/effect/src/sql/SqlClient.ts:820-850`,
  cited by fix-r4, not re-read here).
- Code: `packages/db/__e2e__/db-transaction.e2e.ts:37-69`.
- Outcome: **add an Applicability** (as written): the runner has no flow's write to refuse; a flow's case
  keeps the backend refusal.

### 9. effect-test-is-an-effect: the live clock for the assembled application
- Draft: `tests.md:278-280`; `pending-owner.md:13`.
- Replaced: `.claude/rules/effect/test-support.md:42-44`; `git log --all -S'time moves runs \`it.live\`'` → first
  `9b2b9f8f3c` 2026-12-04 (rules-traits); no owner word in its body.
- Library: `layer(…, { excludeTestServices: true })` builds no `TestClock`
  (`repos/effect/packages/vitest/src/internal/internal.ts:343-346`); under `TestClock` a sleep waits for
  `adjust` (`TestClock.ts:215`), both cited by pending-owner row 13. `docs/knowledge/tooling.md:139-144`
  records the same.
- Code: `git grep -n 'it.live'` over test folders → 14 lines; `apps/e2e/api/chat.e2e.ts:40-41` the journey by
  `layer(StandTest, { … excludeTestServices: true })`; 8 stand cases (pending-owner row 13).
- Outcome: **add an Applicability**: "the live clock for a case whose code under test waits on its own (a
  poll, a timeout of the assembled application)", which keeps the journey and leaves `identity.e2e.ts`'s
  single call to show its wait, or be a `Later` line.

### 10. effect-test-is-an-effect: `Effect.exit` and a catch beside `Effect.flip`
- Draft: `tests.md:286-287`.
- Replaced: `test-writing.md:31-34` `effect-vitest`: "`Effect.flip` to inspect a failure". `git log --all -S'to
  inspect a failure'` → first `aaf033494f` 2026-11-03; no owner word in its body.
- Code: `git grep -c 'Effect.flip'` over `**/__tests__/**`, `**/__e2e__/**`, `apps/e2e/**` → 69;
  `Effect.exit` → 21; `Effect.catch*(` → 18 (race outcomes, `chat.e2e.ts:117,276`; `identity.e2e.ts:35`).
  The accepted report's own race (T12) turns a failure into `'refused'` by a catch.
- Outcome: **add an Applicability**: `Effect.flip` for a typed failure; `Effect.exit` for a defect or an
  interrupt, which `flip` cannot see; a catch into a success where the outcome is one of several (a race).

### 11. fixture-is-a-default-and-its-variants: plain values for a pick
- Draft: `tests.md:231-233`; allocation §4.3 S23 (RC #11, `run-policy.test.ts`).
- Replaced: `test-fixtures.md:15-27` (a fixture builds the model; a variant spreads the default). Whether today
  flags a test of a rule over a pick is two-way (RC S23).
- Outcome: agent origin, form → **keep the draft clause**.

### 12. test-support-lives-with-its-users: a one-file helper stays
- Draft: `tests.md:241-244`; allocation §5 C1; `merged.md:481-493` A38: "It was marked for the owner; I settle
  it, flagged … Owner: none"; basis-tests-drizzle-alchemy.md:975 "Settled by research, not by the owner".
- Replaced: `test-support.md:18-19`. "A helper earns its place only when several tests" → first `b7d6edf98c`
  2026-10-29; "several tests of the module, not" → `1cecad3ec6` (#121), from the report's T13, accepted by
  the owner's "yes" (question 9).
- Owner, the other side: `stops.md:22` question 5 "Does each test helper sit beside its one test?"
  (`git log -S'sit beside its one test'` → `0ec297ed8c` 2026-11-08); and #121, which the owner merged, kept
  about 78 top-level helpers in 36 test files (merged.md A38, an approximate grep, not re-run).
- Outcome: **owner decides** between the accepted T13 reading (a helper only where tests of several files get
  longer) and the code he merged with stop question 5.

### 13. effect-test-comparators: models by `assert.deepStrictEqual`
- Draft: `tests.md:343-344`; `pending-owner.md:2`.
- Replaced: none: today's rules pick no comparator for a model in a test (`grep -rn 'assertEquals\|deepStrictEqual'
  .claude/rules` finds only errors, `test-writing.md:49`, and source code's `errors-and-logs.md:41`).
  The choice is the code's majority: 313 against 46 (sweep #99, merged.md A19, "Owner: …" none).
- Outcome: agent origin, form → **keep the draft clause**; the 46 `assertEquals` become alignment.

### 14. unit-test-doubles-only-its-boundaries: a command's test that runs its service real (tier)
- Draft: `tiers-r4` (fix-r4.md:37, edit 13); rule text unchanged.
- Replaced: `test-doubles.md:39` "a handler's test runs it over `Layer.mock` of the service it reads";
  `git log --all -S'Layer.mock\` of the service it reads'` → only `e059c1c526` (2026-12-16); no owner word.
- Code: `scripts/__tests__/…/start-app.command.test.ts:19-27`.
- Outcome: **add an Applicability**: a script's command whose service holds no client of its own may run it
  real over the platform's doubles, since no inner unit is doubled either way.

## Not rows
- behaviour-lands: wider than today (a new behaviour too); "an e2e case only for atomicity, a race…" moved to
  rule-tested-once and backend-behaviour, not dropped.
- test-checks-a-requirement's journey clause: today's `testing.md:29,151` and `tooling.md:131-136` already
  keep the journey; no code today's rule would flag.
- case-owns-its-environment's "gives each case its own keys in it": a new option from the TD basis
  (top-down:63); no code found that uses it (`git grep 'concurrent: false'` → only `chat.e2e.ts:40`).
- fix-r4 edits 10 and 11 close toward the flag, against the code.

## Unverified
- Owner origins rest on the #121 acceptance, a "yes" to ten agent proposals, not on dictated words.
- For agent-origin lines only the squashed bodies were searched; the branch rounds of #39, #8 and #97 were
  not all read.
- Counts in rows 1, 3, 12 come from the cited lists; the helper count (78) was not re-run.
