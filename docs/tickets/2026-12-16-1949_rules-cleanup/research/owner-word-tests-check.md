# Check of owner-word-tests.md (tests.md rules), lab rules-cleanup L1, 2026-12-17

Read-only. Sources read: the tracer's file; consolidated/tests.md; today's .claude/rules/effect/{tests,test-writing,test-support,test-fixtures,test-doubles}.md;
pending-owner.md rows 1-3, 13; fix-r4.md; allocation.md C8, S23-S27, P8; every lab.md ever added (git history, 15 tickets;
deleted ones extracted to scratchpad/audit/labs/); memory folder; stops.md; decisions.md; the #121 report
(claude.ai artifact X9XMmjp3kU7ou1RymdvL5f, read whole, section 1 and T1-T13).

## Verdict
14 rows checked. 11 stand as written (numbers re-run and equal). 1 row changed in origin and outcome (10). 2 rows
corrected in evidence (4: count and still-flagged sites; 13: an older removed rule found). 6 rows added (15-20).

## Re-run counts (git grep over '**/__tests__/**' '**/__e2e__/**' 'apps/e2e/**', lines)
Effect.flip 69; Effect.exit 21; Effect.catch*( 18; assert.deepStrictEqual 313; assertEquals( 46; it.live 14;
excludeTestServices 1; assert.deepInclude 11; assert.include( 37; assertSchemaEquals 83;
Exit.is*/Cause.has* 2; `reason._tag, 'ConstraintError'` 14 in 6 e2e files; `instanceOf(error, Config.ConfigError)` 2.

## Owner's words verified
- #121 report section 1 (artifact above): Q4 "Записать правило о порядке файла и тела теста: given / when / then, именованные
  значения в утверждениях, без хуков (T5)? Делаю?"; T5 body "тело: given, пустая строка, when (один вызов), пустая строка, then".
  Accepted by "yes, spawn agents to fix it" (test-organisation lab.md:16-18, `git show 1cecad3ec6:…`). Not reversed by any
  later [D] (all 15 lab.md files' [D] lines searched; none on tests).
- Same report, T7 target code: `assert.deepStrictEqual(levels(logs), [['Warn', 'reply failed']])` (a bare log tuple),
  and "в тесте обработчика остаются конец обработки, уровень лога и тег ошибки" (Q5 accepted).
- T11 code: `LlmCall.ask(request).pipe(Effect.exit, Effect.forkChild)`; T12 code: `Effect.catchTag(..., () => Effect.succeed('refused'))`
  inside `Effect.all([retry, retry], { concurrency: 'unbounded' })` (Q8 accepted).
- T2: "recordLogs остаётся на массиве: его Logger.make вызывается синхронно, а в Ref 4.2.1 нет синхронного update (Ref.ts:146, :765)" (Q2 accepted).
- stops.md:22 "5. Does each test helper sit beside its one test?" (confirmed).
- memory no-compile-time-tests.md (owner 2026-12-16: "I don't need in unit tests test only for tsc or any other trash"):
  backs the draft's compile-time clause of test-checks-a-requirement; the draft agrees with it.

## Library claims verified at repos/
- repos/effect/packages/vitest/src/internal/internal.ts:343-346: `excludeTestServices ? layer_ : Layer.provideMerge(layer_, TestEnv)` (no TestClock). Row 9 holds.
- repos/effect/packages/effect/src/sql/SqlClient.ts:820-850: COMMIT only on `Exit.isSuccess(exit)`, else ROLLBACK (or ROLLBACK TO SAVEPOINT). Row 8 holds.
- TestClock.ts:215 is a warning text about a test that uses time without `adjust`; it supports, but is not itself, "a sleep waits for adjust".

## Corrected table
| # | rule | clause (short) | replaced | tier | origin | with/against | outcome |
|---|---|---|---|---|---|---|---|
| 1 | case-reads-whole | several calls for one requirement | test-writing.md:19 "when (one call)" | form | owner (T5, accepted) | listed 4 sites, ≥7 cases | restore the rule, change the code |
| 2 | case-reads-whole | race's rival calls, interrupt steps | same | form | owner (T5) + today's race line tests.md:70-72, T6 helper | race by one Effect.all | add an Applicability |
| 3 | assertion-sees-what-it-claims | tuple in recorder order | test-writing.md:19-20 "never a bare tuple" | form | owner (T5) against owner (T7 code) | 8 sites | owner decides |
| 4 | assertion-sees-what-it-claims | library/backend failure by kind + declared parts | test-writing.md:45-49 | strict | agent (8172aa869c, 9b2b9f8f3c, 341ef8c23a: no owner word) | 14 tag sites + 2 ConfigError; some add the constraint name (run.entity.e2e.ts:151,177), the others stay findings | add an Applicability |
| 5 | assertion-sees-what-it-claims | text a person reads: class + words | same | strict | agent | 1 | add an Applicability |
| 6 | test-checks-a-requirement | write's row is outcome; "mapping field by field" dropped | tests.md:25-27 (e059c1c526) | form | agent | test-doubles.md:46-47 | keep the draft clause |
| 7 | rule-tested-once | handler's read before its call | tests.md:34-36 | form | agent | 1 | add an Applicability |
| 8 | backend-behaviour | runner's atomicity by raised failure | tests.md:69-70 | strict | agent line; library verified | 1 | add an Applicability |
| 9 | effect-test-is-an-effect | live clock for whole app | test-support.md:42-44 | form | agent line; library verified | 8 cases, it.live 14 lines | add an Applicability |
| 10 | effect-test-is-an-effect | flip, exit or catch into success | test-writing.md:33 | form | **owner (T11, T12 code, accepted Q8)** | 69/21/18 | **keep the draft clause** |
| 11 | fixture-is-a-default | plain values for a pick | test-fixtures.md:17-25 | form | agent | 1 | keep the draft clause |
| 12 | test-support-lives-with-its-users | one-file helper stays | test-support.md:18-19 | form | owner (T13) against owner (stops Q5) | ~78 (not re-run) | owner decides |
| 13 | effect-test-comparators | models by deepStrictEqual | none today (an older "compare with Equal.equals, never field by field", d142143f40, removed 5bfec347df, no owner word) | form | agent | 313 vs 46 | keep the draft clause |
| 14 | unit-test-doubles-only-its-boundaries | command test runs service real (tier) | test-doubles.md:39 | form (split) | agent | 1 | add an Applicability |
| 15 | test-checks-a-requirement | "a log line that names no outcome of the unit" | tests.md:27 "a log's text" (e059c1c526) | form | owner (T7 accepted: handler keeps log level) + today's tests.md:35-36 "what it logs" | reply-to-message.handler.test.ts log asserts | keep the draft clause |
| 16 | case-reads-whole | "in that order", blank line between parts dropped | test-writing.md:19 "a blank line between them" | form | owner (T5) | not counted | restore the rule, change the code |
| 17 | case-reads-whole | call inside an assertion counts as made before it | test-writing.md:19 given/when/then order | form | unknown | not counted | keep the draft clause |
| 18 | effect-test-comparators | TaggedError field by strictEqual beside Struct.pick | test-writing.md:48 Struct.pick only | form | library (#121 lab.md:202 Later: Struct.pick gave {} for LlmError message; not re-read at source) | not counted | keep the draft clause |
| 19 | effect-double-is-a-layer | a captured logger is no double | test-doubles.md:23-24 recorder in a Ref | form | owner (T2 accepted) + library (Ref.ts:146,765 per report) | recordLogs array | keep the draft clause |
| 20 | assertion-sees-what-it-claims | outcome checked for its kind alone | test-writing.md:45 compare whole | strict | unknown | 2 lines | add an Applicability |

## Unverified
- Struct.pick returning {} for LlmError.message (row 18) and Ref.ts:146,765 (row 19): taken from #121, not re-read in repos/.
- Rows 16, 17: no count; which code follows the blank-line clause or puts the call inside an assertion was not measured.
- Row 4: which of the 14 tag sites also assert the constraint name: only run.entity.e2e.ts:151,177 seen.
- The ~78 one-file helpers of row 12: not re-run.
