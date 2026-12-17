# Round 4, list B: re-judgement of `tier-r4-b.md`

Set under test: the seven rule files of `scratchpad/audit/consolidated-r4/`, read whole first, with
`allocation.md` §3.2 and `claude-md-lines.md` standing in for "the project's instructions"; tiers
and neighbour test of `scratchpad/audit/tiers-r4.md`. Tree `/Users/v/lab/app-template`, branch
`docs/rules-cleanup`, read only. Today's `.claude/rules/` were not used to raise or drop anything.

Classing as in the earlier rounds: FALSE unless `code-sweep.json` (`real: true`), the roadmap or a
`Later` line records the spot, then TRUE; TWO-READINGS where two careful reviewers split under the
set's text. Clean = no FALSE and no TWO-READINGS finding.

Note on numbering: `tier-r4-b.md` numbers `code-sweep.json` entries from 0 (its "#10" is the 11th
entry of `inconsistencies`/`verified`, its "#86" the 87th). Checked by
`python3 -I -c "…enumerate(zip(d['inconsistencies'], d['verified']))…"`: the 0-based #10 is
"Recording what a mock received in a test", exemplar B `chat-context-builder.service.test.ts:67`;
the 0-based #86 is "Flipped error in tests: variable and assertion". The 0-based numbering is kept
below.

## Counts

| | units | clean | FALSE | TWO-READINGS | TRUE |
|---|---|---|---|---|---|
| `tier-r4-b.md` | 25 | 21 | 3 | 4 | 2 |
| after this re-judgement | 25 | **20** | **4** | **4** | 2 |

Changes: W2 moves from TWO-READINGS to FALSE (the Applicability settles it); one finding the
reader missed, N1 on unit 1 (TWO-READINGS), makes unit 1 not clean. Not clean: units 1, 13, 15, 22,
23.

## 1. Each listed finding, re-judged

### F1 · one-source-per-fact (strict) · `scripts/worktree/worktree-setup.ts:6` → **FALSE** (agree)

`const isSecret = Str.startsWith('ANTHROPIC_API_KEY=')` restates the key that
`kernel/config/config.ts:11` reads (`Config.Redacted('ANTHROPIC_API_KEY')`). A rename there must
change this line, or a new worktree's `.env` loses the key: a copy by the rule's own test ("a place
that must change when its source changes"). The order-forced exception does not apply: scripts
import `@app-template/kernel/config` (`scripts/CLAUDE.md:14`; this very file imports
`AlchemyStageKey` from it at `:3`), so the fix is one exported name read in both places. Recorded
nowhere: `grep -n 'isSecret\|worktree-setup' docs/knowledge/roadmap.md` and the lab's `Later`
section (`lab.md:313-327`) find nothing; earlier research mentions `isSecret` only for
step-used-once (`check-disputes-r1.md:104`, `replay-disputes.md:110`), not as a copy; and
`code-sweep.json:1861` discusses the key only as a `Config` read beside the key unions, not as a
copy.

### F2 · one-source-per-fact (strict) · `scripts/worktree/worktree-setup.ts:11` → **FALSE** (agree)

`static readonly mainPortBase = 3000` and `Makefile:20` `MAIN_PORT_BASE = 3000`, each naming the
other in its comment (`worktree-setup.ts:10`, `Makefile:18-19`): one fact. A TS file cannot read a
Makefile variable, so the exception "the reader keeps its own copy, and a test compares it with
the source where no type check or decode between them does" applies, and no test compares
(`git grep -n 'MAIN_PORT_BASE\|mainPortBase'`: only `Makefile:20,40` and `worktree-setup.ts:11,25`).
No decode sits between them: `buildPortBase` starts from the constant, it never reads the main
tree's `PORT_BASE`. Unrecorded (same searches as F1).

### F3 · callback-is-a-lambda (split, form clause) · `packages/aws/queue/queue-poll.ts:139-140` → **FALSE** (agree)

`Arr.filter(Messages, isFailed)` and `Arr.filter(Messages, Predicate.not(isFailed))` pass the
local `isFailed` (`:138`) by name. No Applicability case fits (not a whole pipe step, not a partial
call of a library's data-last function). Strict clause not met: `isFailed` has one required
parameter. Neighbour test: in `packages/aws/queue/` the neighbours that had a named function that
fits the callback as it is and wrapped it in a lambda are `message-queue.ts:156`
(`(record) => run(record)`), `queues.ts:270` (`(each) => asOwn(each)`) and `queues.ts:318`
(`(queue) => nameOf(queue)`). The reader's `queues.ts:264` (`(each) => nameOf(each.queue)`) is no
neighbour by the tiers' own test (it computes `each.queue`, so no named function stood to be
passed), but three remain. A search for name-passed callbacks in the folder
(`grep -nE '(Arr|Effect|Option|…)\.[a-zA-Z]+\((\w+, )?[a-z]…\)' packages/aws/queue/*.ts`) finds only
these two lines. Neighbour test holds; unrecorded → FALSE.

### W1 · parameters-readable-at-the-call (split, strict clause) · `worktree-setup.ts:16` → **TWO-READINGS** (agree)

`buildStage(app: string, name: string) => `${app}_${name}``, called at `worktree.service.ts:127`.
- Reading A: two strings of different meaning; swapped at the call they build `x_app-template`,
  which `WorktreePolicy.ensureStage` (`worktree-policy.ts:17-19`, a pattern check only) passes, so
  the swap goes unseen by the type checker and the check: the strict clause.
- Reading B: "Two positional parameters may share a type where their order is the call's meaning":
  the call reads in the order of the name it builds (prefix, then suffix).
The example "(the record as read, then the record it becomes)" shows a pair of one kind in a time
order and does not say whether a joiner's left-to-right order counts. Not settled by the text.

### W2 · assertion-sees-what-it-claims (strict) · `packages/aws/queue/__tests__/message-queue.test.ts:168` → **FALSE** (reclassified from TWO-READINGS)

The case "reports a body that does not decode, unrun, and logs its decode error" (`:152`) checks
the logged failure by `Schema.isSchemaError(error)` alone. The Applicability settles which bullet
holds:
- The kind-alone bullet admits a kind only "where the case is about how the unit ends and **not
  which failure ended it**". This case names which failure: a decode error, and how the unit ends
  (`batchItemFailures`) is asserted apart at `:161`.
- The library-failure bullet is written for exactly this case: "a failure that holds what a
  library … writes (… the messages of a decode's issues) … : by its kind and every part of it the
  code's own declarations decide (… the path of each field refused)". The `Pinged` schema
  (`:13-16`) decides the refused path (`chatId`, given `1` at `:158`).
So the text asks for the kind and the path; the reader's Reading B uses a bullet whose own words
exclude this case. Not recorded: no sweep entry, roadmap or `Later` line names this file
(`grep -n 'message-queue.test' docs/knowledge/roadmap.md`: none) → FALSE.

### W3 · assertion-sees-what-it-claims (strict) · `scripts/__tests__/worktree/remove-worktree.command.test.ts:162` → **TWO-READINGS** (agree)

`assert.instanceOf(failure, ChildExitError)`; `ChildExitError` carries `code`
(`scripts/scripts-program.service.ts:14-16`), here 128 (`:155`), which becomes the script's exit
code (`:17-19`), unchecked.
- Reading A: the Requirement "never by … its class alone"; the kind-alone bullet's examples are an
  outcome's kinds ("died, was interrupted or ended"), and a class check says which failure ended
  it, which that bullet excludes.
- Reading B: the rule itself uses "kind" for a failure's class (the library bullet: "by its kind …
  so that no other failure of that kind passes"), and this case's requirement is where the command
  stops ("stops where git fails on the tree, printing nothing, before its reset"), how it ends.
Both are writable from the text. Not recorded either way: sweep 0-based #86 records the
`failure._tag` / variable-name style, and treats `instanceOf` as the majority style A (17 sites),
not as a defect.

### W4 · assertion-sees-what-it-claims (strict) · `remove-worktree.command.test.ts:174` → **TWO-READINGS** (agree)

`assert.instanceOf(failure, ConfirmationRequiredError)`; the error carries `question`
(`scripts/scripts-confirm.ts:4-6`), unchecked. Readings A and B as in W3, plus a third route for B:
the error exists to print a user message (`scripts-confirm.ts:7-9`, `scripts/CLAUDE.md:26-27`), so
the CLI bullet ("by its class, where it has one, and the words of that text the requirement
names") applies, and a requirement naming no words leaves the class alone. Reading A answers that
this case's requirement is "fails … before its reset", not a text. Unsettled. `:189`
(`ConfirmationRefusedError`, no fields) is whole by class and raises nothing.

### T1 · effect-double-is-a-layer (split, form clause) · `chat-context-builder.service.test.ts:67-68,83,89` → **TRUE** (agree)

Repository wheres pushed into mutable arrays. Neighbour test holds: `chat-store.service.test.ts:127`
and `chat-title-generator.service.test.ts:28` (both in `application/core/chat/__tests__/services/`)
record a repository's where in a `Ref` (`Ref.makeUnsafe<ReadonlyArray<…Where>>([])`). Recorded:
`code-sweep.json` 0-based #10, `real: true`, reason names "chat-context-builder.service.test.ts:67-68
records repository wheres in mutable arrays".

### T2 · assertion-sees-what-it-claims / effect-test-comparators ("never … the error's `_tag` string") · `remove-worktree.command.test.ts:128` → **TRUE** (agree)

`assert.strictEqual(failure._tag, tag)` over errors with fields (`worktree.model.ts:39-80`).
Recorded: `code-sweep.json` 0-based #86, `real: true`, whose reason names
"remove-worktree.command.test.ts:128" by line.

## 2. Clean units reread (12)

Every second clean unit in the reader's table order (positions 1, 3, …, 21 of its 21 clean units:
units 1, 3, 5, 7, 9, 11, 14, 17, 19, 21, 25), plus unit 18 as the twelfth. Each read whole against
all seven files as a reviewer who wants to raise something.

| # | unit | result |
|---|---|---|
| 1 | `scripts/worktree/worktree.model.ts` | **not clean: N1** |
| 3 | `…/llm-usage/llm-usage-pricing.ts` | clean |
| 5 | `kernel/data/llm/llm-price.table.ts` | clean |
| 7 | `…/llm-usage-global-budget-limiter.service.ts` | clean |
| 9 | `kernel/llm/llm-call.ts` | clean (recorded items only, as the reader listed) |
| 11 | `apps/rest-api/__tests__/testing/rest-api.test-layer.ts` | clean |
| 14 | `scripts/stage/alchemy.client.ts` | clean |
| 17 | `runtime/templates/lambda-worker.template.ts` | clean (recorded items only) |
| 18 | `runtime/common/app-env.ts` | clean (see the adjacent note) |
| 19 | `packages/ui/ui-api-route.ts` | clean |
| 21 | `chat-context-builder.service.test.ts` | clean but T1 (TRUE) |
| 25 | `kernel/data/__e2e__/chat/message.entity.e2e.ts` | clean |

### N1 · one-source-per-fact (strict) · `scripts/worktree/worktree.model.ts:5` → **TWO-READINGS** (missed)

`StageName = Schema.String.check(Schema.isPattern(/^[a-z0-9]+([-_a-z0-9]+)*$/i))`, its doc: "A
stage's name as Alchemy's CLI takes it: its own pattern, which it does not export." The source is
`const STAGE_NAME_PATTERN = /^[a-z0-9]+([-_a-z0-9]+)*$/i` at
`repos/alchemy/packages/alchemy/src/Cli/commands/flags.ts:40` (the same at
`runtime/node_modules/alchemy/src/Cli/commands/flags.ts:40`, alchemy `2.0.0-beta.88` per
`package.json:59`), not exported. So the copy is forced, and the rule asks that "a test compares it
with the source where no type check or decode between them does". No test compares
(`git grep -n 'flags.ts\|STAGE_NAME' -- 'scripts/__tests__/**'`: none; `worktree-policy.test.ts:21,29`
test the pattern alone).
- Reading A (finding): no test compares the copy; Alchemy's own refusal at `alchemy --stage=…`
  catches only a stage the copy lets through, never one it wrongly refuses, and only later, at a
  command run, after the worktree exists.
- Reading B (no finding): Alchemy's flag decode (`flags.ts:44`, `Flag.withSchema(… isPattern …)`)
  is "a decode between them", so no test is owed.
Unrecorded (`git grep -n 'StageName\|STAGE_NAME_PATTERN' -- docs`: only `architecture.md:282`, a
map line). Were Reading A taken, it would be one more FALSE of the same cause as F1 and F2.

### Considered and not raised

- Unit 18, `app-env.ts:86-87` (`apiInspector: base + 2`, `workersInspector: base + 3`): the
  `Makefile:119,122` repeats `+ 2` and `+ 3` and names `AppEnvResource.buildPorts` as their source
  (`Makefile:111-113`). The copy is the Makefile's line, outside this unit; the unit is the source.
  Adjacent, as F2's kind.
- Unit 25, `message.entity.e2e.ts:34,54` `error.reason._tag`: `effect-test-comparators`' "never …
  the error's `_tag` string" is its form clause; the neighbours `chat.entity.e2e.ts` and
  `run.entity.e2e.ts` check the reason the same way (`tier-replay-unseen.md` F-b), so the neighbour
  test drops it; the strict library bullet ("its kind and … the name of the constraint that
  refused") is met by `:35,55`.
- Unit 11, `rest-api.test-layer.ts:16` `testServerUrl = 'http://127.0.0.1'`, a library's host:
  every cookie case over `BunHttpServer.layerTest` fails if it drifts, which serves as the
  comparison; and the `Effect.gen` that only yields `ApiClient` (`:49-51`) is a form reading with
  no neighbour cited.
- Unit 14, `PlatformError` in `AlchemyClient.run`'s type: the CLI runner turns it into an exit
  code and a printed message, the transport's settlement; no clause names it unambiguously.
- Unit 17, `workerQueueKey`: one definition, read at `runtime/apps/workers.app.ts:38`.

## 3. What still yields a false or two-way finding

1. **one-source-per-fact** (F1, F2 FALSE; N1 two-way). The clause "Where the dependency order keeps
   a reader from the source, the reader keeps its own copy, and a test compares it with the source
   where no type check or decode between them does" fires on every cross-language or cross-library
   copy (a `Makefile` constant, a `Config` key restated as a line prefix, a library's unexported
   pattern). F1 and F2 read as real, unrecorded copies: FALSE by the scheme, not by the text; they
   are candidates for `Later` lines. N1 splits on "decode between them": whether a library's own
   refusal at run time counts as the comparison.
2. **assertion-sees-what-it-claims** (W3, W4 two-way; W2 FALSE). "never by its message, its tag or
   its class alone" against "an outcome checked for its kind alone (that the work died, was
   interrupted or ended), where the case is about how the unit ends and not which failure ended
   it": the rule uses "kind" for a class in its library bullet ("by its kind … no other failure of
   that kind passes"), so a reader can take the kind-alone bullet to admit `assert.instanceOf`
   alone. The CLI bullet's "the words of that text the requirement names" reduces to the class when
   a case names no words (W4). W2 is settled by the text but is FALSE: the library bullet's "every
   part of it the code's own declarations decide (… the path of each field refused)" asks more of
   accepted code than any of its log assertions give, and nothing records it.
3. **parameters-readable-at-the-call** (W1). "where their order is the call's meaning (the record as
   read, then the record it becomes)": the example does not say whether a string joiner's order is
   such a meaning.
4. **callback-is-a-lambda**, form clause "It is never a function passed by the name it is declared
   under elsewhere" (F3). The neighbour test held on three neighbours; the clause is clear. It is
   FALSE only because accepted code is the oracle and nobody recorded it.

The neighbour test itself produced no false finding here: in F3 it held, and in D1-D17 it dropped
what it should. One note on its wording: the reader cited `queues.ts:264` as a neighbour although
the tiers' own text ("its callback computes inline, so no named function stood to be passed")
excludes it; enough other neighbours remained.

## Unverified

- That Alchemy's stage pattern and the copy would drift apart in a later release (N1) is a guess;
  only the pin `2.0.0-beta.88` was read.
- Whether `BunHttpServer.layerTest` serves on `127.0.0.1` was not checked at the library's source
  (`repos/effect/packages/platform-bun/src` is not vendored at that path); it did not decide any
  class.
