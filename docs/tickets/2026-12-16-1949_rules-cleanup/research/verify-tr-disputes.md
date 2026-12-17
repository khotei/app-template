# tr-disputes: where agents argued about a fix, and what each argument cost

Researcher, 2026-12-16, lab `rules-cleanup` (L1 check). Facts and proposed verdicts only; the owner decides.

**Answer.** The 30 clearest disputes from the latest labs (spend-limits with ddd-structure, alchemy-move
with its follow-ups, rules-traits) fall into two groups with very different costs:

- **Reviewer findings the main session rejected** (13 cases): each took 1–4 assistant messages
  and 0.2k–2.4k output tokens, and **no owner message**. The exception is C11: 8.8k tokens, and
  the code was kept with a `Decision:` paragraph.
- **Design disputes the owner had to raise** ("why not…", "is it hack??", "a lot of questions for
  this simple things"): 2k to 207k main-session output tokens and 1 to 47 owner messages each.

By main-session output tokens, root cause **4 (a binding line that does not load where it binds)**
costs the most: 5 cases, 234k tokens, 58 owner messages. One case, the five rewrites of the L5
Shape, holds 207k of that. Without it, root causes 1, 4 and "none of the eight" each cost
28k–32k. By count, the leaders are 1, 4 and 8 (5 cases each) and "none of the eight" (6).
Root cause 2 had no case in this sample.

## Method (all scripts in `tmp-tr-disputes/`, read-only on the transcripts)

`<tmp>` = `/private/tmp/claude-501/-Users-v-lab-app-template/fdc580cc-5787-4dd9-9de2-8a80f7443a2b/scratchpad/audit/tmp-tr-disputes`.

- `extract.py` streams every top-level `*.jsonl` in `~/.claude/projects/-Users-v-lab-app-template/`
  (37 files: `ls *.jsonl | wc -l`) line by line. It writes one timeline per session to `<tmp>/tl/<sid>.tl`:
  the event index, the time, `gitBranch`, the kind (`OWNER` = non-meta user text; `ASSIST` =
  assistant text; `TOOL:<name>`; `AGENTRESULT` = an Agent tool's result) and the text. Sidechain
  events are skipped. The session list with branches and totals is in `<tmp>/sessions.tsv`.
- Locating: `kwic.py` / `kwic2.py` (regex keyword-in-context: `отклон|reject|refut|откат|revert`
  for kinds (a) and (b); `why not|why this|is it hack|зачем|опять|снова|don't care|too much` for
  kind (c)). `ruleflip.py` looks for a rule id cited near a fix word and near a reject word on one
  branch. It found only 7 ids (`<tmp>/ruleflip.py` output), because the main session writes in
  Russian prose and rarely cites `file.md › id`. So cases were picked by reading the hits
  (`show.py <sid> <from> <to>`).
- Cost: `cost.py <sid> <from> <to>` sums `message.usage.output_tokens` per unique assistant
  `message.id` (the max over its content-block events), in the main session only. It also counts
  owner messages and Agent/Workflow/SendMessage calls in that range. Output: `<tmp>/costs.txt`.
  `subcost.py <sid> <t0> <t1>` sums subagent and workflow transcripts in the session's subfolder
  over the same time window. Those windows also hold unrelated parallel agents, so **the subagent
  numbers are upper bounds**.
- "Turns" below = assistant messages / owner messages in the range (`costs.txt`).
- Recent labs by session (`sessions.tsv`): `494d4f1f`, `cfb61dd1` and `c75a9482` = feat/spend-limits
  (with ddd-structure), 2026-12-13..16. `6aa3deb5` and `82831787` = feat/alchemy-move and its
  follow-ups (app-run-modes, queue-groups, queue-api, pattern-audit), 2026-11-29..12-12.
  `a60c5e8e` = rules-traits, 2026-12-04.

Kinds: (a) = fixed, then reverted or re-fixed the other way, in one lab; (b) = the main session
rejected a reviewer's finding; (c) = the owner pushed back on the back-and-forth or the design.

## The 30 cases

Key: `T` = assistant msgs / owner msgs in the range; `tok` = main-session output tokens; `sub` =
subagent output tokens in the same window (upper bound, only where computed). RC = root cause of
merged.md §4 (`research/merged.md:781-875`).

| # | Lab, place | What was disputed (one line) | Lines or neighbours that pulled apart | Kind | T | tok | How it ended | RC |
|---|---|---|---|---|---|---|---|---|
| C01 | spend-limits L5, `494d4f1f:25939-27014` + `cfb61dd1:0-2234` | The user's active-Run limit: slots (rev1, run twice) → dispatcher (rev2) → rev3, rev4 → plain count (rev5) | shaper's Shape "by slots" (DDIA "materializing conflicts", `cfb61dd1:1505`) vs memory `minimal-means-simple-not-short` (in transcripts since 2026-11-23, `tl/936b5f21.tl`); the shaper is a subagent and gets no memory | c | 210 / 47 | 206,652 | Owner: "lets roll back l5" (`494d4f1f:26996`). Then "Make simplies and minimal verions of it. There a lot of questions for this simple things." (`cfb61dd1:2171`): plain count; slots kept as a Stop note | 4 |
| C02 | spend-limits L5, `cfb61dd1:964-992` | `ChatAskDispatcher` also writes; owner: it "should only dispatch" | `service-roles.md` row `Dispatcher` = "accepts a command, **records it** and sends it" vs the word's common meaning, "send" | b (defended the rule's definition) | 2 / 1 | 2,359 | Renamed `ChatMessager` (owner's summary, `cfb61dd1:2095`) | none: N3 |
| C03 | spend-limits L9, `cfb61dd1:7758-7965` | Compile-time guard tests (`@ts-expect-error` only): kept and moved into a unit test, then deleted | old `tests.md › test-our-code` (no boundary for "what a type guarantees") vs L9 plan "the compile check moves to a unit test" (`cfb61dd1:7801`) | a | 18 / 2 | 13,738; sub ≤29,165 | Owner: "update tests rules to not write supid dump tests" (`:7900`). 12 tests deleted; rule rewritten in the same commit `f057db9960` (`:7965`; now `.claude/rules/effect/tests.md:20-29`); memory `no-compile-time-tests` written | 1 |
| C04 | spend-limits L9, `cfb61dd1:7705` | Two judgement findings on `selectOne` / `SelectOptionsOf` names | `naming-verbs.md` (`selectOne` = the single row by `where`) vs owner's "Set selectOne with Where and options" | b, argument (owner's words) | 1 / 0 | 510 | Both rejected; rule edit sent to `Later` | 8 |
| C05 | spend-limits L1 and L8/L9: `494d4f1f:3083`, `:4905`, `cfb61dd1:7495`, `:7716` | Findings on facts or paths in a pushed commit's body, 4 times | `commit-scope.md:15 › body-says-what-and-why` vs "never amend or force-push a pushed commit" | b, by procedure | 4 / 0 | 2,466 | Rejected each time | 6 |
| C06 | spend-limits L5, `cfb61dd1:1424` | Hunt: an old name in the closed ddd-structure `lab.md` | the renaming rule vs "a closed lab is history" (written nowhere as an Applicability) | b, argument | 1 / 0 | 832 | Rejected | 1 |
| C07 | spend-limits L6/L7, `cfb61dd1:4727`, `:4966`, `:5529` | A shared "below limit" predicate for two checks | reviewers' duplication finding vs the step's scope (it would edit L4 code) | b, argument; raised in 2 passes | 3 / 0 | 2,875 | Rejected twice | 6 |
| C08 | spend-limits L6, `cfb61dd1:6097` | "Stuck Runs take slots in the limit" | the reviewer's finding vs the owner's deferral, "We will solve it, deffer for now", which lives only in chat and Later | b, argument (owner's quote) | 1 / 0 | 2,439 | Rejected | 8 |
| C09 | ddd-structure L4 → spend-limits L5: `494d4f1f:19932-20359`, `cfb61dd1:1562-1845` | `one-controller-per-aggregate`: written in L4, its owner check contradicted by its own controller ("three ways in code", `494d4f1f:20248`); rewritten, then needs a rewrite again in L5 | the new rule (`service-roles.md:48`) vs `user-chat-controller.service.ts:108-122`, then vs L5's limiter wrap | a | 5 / 1 (+ inside C01) | 5,061 (L5 part counted in C01) | L5 put the rule edits in `Later`: "until they are rewritten, rules contradict the code, and L6, L7 reviewers will hit these" (`cfb61dd1:1845`) | 8 |
| C10 | spend-limits L1, `494d4f1f:7589` | Reviewer: "`Effect.fn` takes only a generator", so the rule's example is wrong | the reviewer's model of Effect vs `chat-assistant.llm.ts:142` with `make check` green | b, **with code and a run** | 1 / 0 | 841 | Rejected | none: N4 |
| C11 | spend-limits L1, `494d4f1f:7572-7712` | Parts of `ask` open but called only by tests; and the agent's own exception in `policy-is-parts-and-a-preset` contradicts the owner's request | "what only tests call is not an interface" vs owner's decision, and `composing.md:51` (exception written by the agent) | b, by `Decision:` paragraph | 10 / 0 | 8,783 | Parts kept with a `Decision:` paragraph; the exception rewritten | 8 |
| C12 | spend-limits L1 piece 4, `494d4f1f:4928-5115` | `provideService` in `.pipe` so that lint catches a missing call | `functions.md:19 › whole-result-is-an-effect-fn-argument` vs the Shape's own design | b → owner | 15 / 4 | 15,247; sub ≤71,941 | Owner: "you should run same audit of rules before shape too" (`:5013`); code fixed to the rule (L1.33) | 4 |
| C13 | spend-limits L1, `494d4f1f:4964` | `guard-change-seen-red` finding | `tooling.md:35` vs the commit body's description of a probe (accepted as evidence, not rerun) | b, argument | 1 / 0 | 217 | Rejected | 6 |
| C14 | spend-limits L2, `494d4f1f:11984-12004` | The implementer refused L2.5: "moving `Where` is wider than the request" | the brief (owner's last message only) vs the owner's earlier "ok"/"yws" missing from it | a (re-run) | 3 / 0 | 4,089 | Re-run with the owner's words quoted in order | 4 |
| C15 | spend-limits L2, `494d4f1f:12014-12210` | `buildChanges` → `diff` → argument order → shape → arrays → `getMany`/`findOne` | the agent's proposals vs neighbour `chat.service.ts:53,58` and `Array.ts:3476,4033`; the agent itself names the rule it skipped, `core.md › module-named-for-the-value-or-the-purpose` (`:12217`) | c | 9 / 7 | 6,955 | Owner: "why you don't see it? only when i referenced @application/chat/services/chat.service.ts" (`:12210`). Memory `neighbour-before-signature` written at 18:25 (first mention in any transcript, `grep` on `tl/`) | 4 |
| C16 | ddd-structure L1, `494d4f1f:18709-18744` | Rename the test variable `store` → `repositories` | Intent finding vs "the commit body can't be fixed now" | b, argument | 4 / 0 | 2,079 | Rejected | 6 |
| C17 | spend-limits L4, `494d4f1f:15358-15427` | Where the limit's setting layer lives | `services.md:33 › setting-by-who-knows-it` and an Applicability in `tooling.md:14`, both added by L4, vs `layers.md:55 › layer-variant-is-a-static` | a | 8 / 2 | 7,941 | Exception rolled back in L4.3 (owner: apply only "when it depends on implementation of another domain") | 1 |
| C18 | ddd-structure L5, `494d4f1f:20794-20876` | Constants moved only in `application/`, but the rule has `paths: **/*.ts`; the placement line sat as an Applicability of `constant-names` | `naming-symbols.md:40` vs the step's chosen scope | a | 7 / 2 | 5,107 | 7 more constants moved; new block `class-fixed-value-is-a-static` (`naming-symbols.md:48`); `constant-names` restored | 1 |
| C19 | ddd-structure L5, `494d4f1f:20778` | `ChatContextPolicy.cutShare` holds a value, not `ensure`/`is` | `model-rules.md:12 › rules-in-groups-beside-the-model` vs the owner's own example in Knowledge | b, argument (owner's example) | 1 / 0 | 860 | Kept; rule line added in L5.2 ("the rule lagged the decision") | 8 |
| C20 | ddd-structure L0 close, `494d4f1f:25517-25557` | A `commit-msg` hook for 72-column bodies (7 of 41 commits broke `commit-format`) | the agent's lesson vs memory `no-guards-for-unseen-harm` (loaded; the agent quotes it only after the owner asks) | a + c | 5 / 2 | 2,492 | Owner: "Why this? if we could just write rules?" (`:25526`). Hook and its test deleted | none: N2 |
| C21 | rules-cleanup set-up, `c75a9482:1218-1260` | Why the agent defends a choice | recorded decisions and memory vs the current situation | c | 5 / 2 | 6,033 | Owner: "when I ask you why do this and don't that you show me decisions for antoher liek context" (`:1218`). Memory `decisions-are-situational` written (first mention 16:21) | 5 |
| C22 | alchemy-move micro queue-registry, `6aa3deb5:662-784` | A queue-by-queue worker registry, built then reverted for one queue and one Lambda | the implementer's running plan vs a design question still open | a | 11 / 3 | 15,459; sub ≤121,585 | Reverted in `7f8c126e2e`; new design given to the implementer | none: N6 |
| C23 | alchemy-move L8, `82831787:11122-11194` | `runtime/host` imports `kernel/postgres`; the implementer widened the lint import rule and rewrote the decision "One kernel" | the guard and decision vs the need of `host` mode | c | 8 / 5 | 7,160 | Owner: "why not everything provide from alchemy??" (`:11163`). Research started, then redesign | 5 |
| C24 | alchemy-move L7, `82831787:8225-8276` | `clientBundlePlugin` serves the browser JS from Lambda memory | our workaround vs common practice (S3 + CloudFront) | c | 6 / 1 | 6,589 | Owner: "what is it, is it hack??". Research run; the two hack-like parts named | none: N7 |
| C25 | alchemy-move, `6aa3deb5:3637-3671` | `ApiApp` gets its layers one way in dev and another in prod | two provide styles for the same services (binding vs env) | c | 4 / 4 | 7,111 | Owner: "Why this is different??" → option B drafted | 7 |
| C26 | alchemy-move L7, `82831787:8437` | `<queue>.function.ts` mask now also matches the registry | `naming.md` `.function` line vs `architecture.md:198` | b, **with `git grep`** | 1 / 0 | 902 | Rejected | 1 |
| C27 | alchemy-move ↔ rules-traits, `82831787:17945` | The `.resource` naming formula from L8.235 | the same line in `naming.md`, edited on two branches; a squash-merge reverted it to `<Service>FromBindings` | a | 1 / 0 | 317 | Restored by rules-traits commit `a26e4d6737` | 3 |
| C28 | provide-in-handlers, `6aa3deb5:20283-20296` | The decision "Composition: wrap or compose" still lists as rejected what the code now does | `decisions.md` entry vs the new code | a | 2 / 0 | 871 | Rewritten in the review round | 3 |
| C29 | app-run-modes, `6aa3deb5:12686-12703` | How the config is read (`Object.assign` on an Effect) | variant 4's helper vs a plain `yield*` | c | 2 / 1 | 3,922 (+ prototype workflow) | Owner: "I don't like config regardig this hack" → three prototypes | none: N7 |
| C30 | rules-traits L3, `a60c5e8e:1369-1390` | Narrow `paths:` of `effect/test-support.md` and `drizzle/row-codec.md`; a vendored-file finding | widen `paths:` (load where it binds) vs context growth | b, argument | 2 / 0 | 1,441 | Moved to `Later`; vendored item rejected | 4 |

## Totals per root cause

Source: `<tmp>/costs.txt`. C09 counts only its L4 part, because its L5 part is inside C01's range.

| Root cause (merged.md §4) | Cases | Main output tokens | Owner msgs | Largest |
|---|---|---|---|---|
| 1 A line without its boundary | 5 (C03, C06, C17, C18, C26) | 28,520 | 6 | C03 13,738 |
| 2 An example that breaks another rule | 0 | 0 | 0 | — |
| 3 One fact in N places | 2 (C27, C28) | 1,188 | 0 | C28 871 |
| 4 A binding line that does not load where it binds | 5 (C01, C12, C14, C15, C30) | 234,384 | 58 | C01 206,652 |
| 5 Several tie-breaks for one pull | 2 (C21, C23) | 13,193 | 7 | C23 7,160 |
| 6 Procedure sends findings to Later, passes repeat | 4 (C05×4 msgs, C07, C13, C16) | 7,637 | 0 | C07 2,875 |
| 7 Code with two styles | 1 (C25) | 7,111 | 4 | C25 |
| 8 Owner's word kept beside the rule | 5 (C04, C08, C09, C11, C19) | 17,653 | 1 | C11 8,783 |
| none of the eight | 6 (C02, C10, C20, C22, C24, C29) | 31,662 | 8 | C22 15,459 |

Read it this way:
- **Time goes to the owner-facing disputes.** The 13 kind-(b) rejections (C02, C04–C08, C10,
  C11, C13, C16, C19, C26, C30) cost 26,604 main tokens together, with 1 owner message (C02).
  The other 17 cases cost 314,744 of the 341,348 total, with 83 owner messages (sums of the rows
  of `costs.txt`).
- **Rejections by argument outnumber rejections by evidence.** Only C10 (code plus a green
  `make check`) and C26 (`git grep`) rest on a run or a source.
- **The leader depends on one case.** RC4 leads only because of C01; without it, RC1 (28.5k),
  RC4 (27.7k) and "none" (31.7k) are level.
- **Several disputes ended in memory, not in a rule.** C15, C20 and C21 ended with a new memory
  file: `neighbour-before-signature`, `no-compile-time-tests` and `decisions-are-situational`
  first appear in the transcripts at the moment of the dispute (`grep -h <name> tl/*.tl | cut -f2
  | sort | head -1`). That repeats RC8's pattern, with memory in place of a `Decision:` paragraph.

New mechanisms (cases outside the eight):
- **N2:** a standing preference is loaded but not checked before a proposal. It is checked only
  after the owner asks (C20).
- **N3:** a role term is defined against its common meaning (C02).
- **N4:** a reviewer's own wrong model of the library (C10). history.md counts 28 "misread"
  rejections of this family.
- **N6:** implementation started before the design question closed (C22).
- **N7:** a workaround built without checking how others do it (C24, C29).

## Counts beside the 30

- Owner messages with "why not/why this/what is it/is it hack/explain" (compaction summaries
  excluded), as found by `grep -icE` in `<tmp>/tl/<sid>.tl`:
  - `82831787`: 56 of 427
  - `6aa3deb5`: 47 of 414
  - `494d4f1f`: 33 of 352
  - `cfb61dd1`: 8 of 92
  - `c75a9482`: 2 of 22
- Assistant messages in `494d4f1f` and `cfb61dd1` that state a rejection ("Отклон…"): 67
  keyword hits (`kwic2.py`). This is not deduplicated, and some hits are about Biome or tsc
  refusing an import.

## What this changes in the earlier research

- **history.md says the rejected count for spend-limits L2–L9 is unknown.** The transcripts hold
  at least 13 rejected findings for spend-limits L2–L9 and ddd-structure:
  - `494d4f1f:18709`, `:19230`, `:22992`, `:25335`;
  - `cfb61dd1:1424`, `:4727`, `:5529`, `:6097`, `:6994`, `:7495`, `:7705` (×2), `:7716`.

  They can be counted from the transcripts. A full count needs `kwic2.py` over every review
  summary of those sessions, plus deduplication.
- **merged.md §4 RC6 ("10 times", A32).** The chat holds 4 more rejection messages on a pushed
  commit's body (C05). They may overlap with the 10. Not deduplicated.

## Unverified

- **Subagent token numbers are upper bounds.** The time windows include unrelated parallel
  agents. For example, C01's window also holds the harness micro `10203c9eb4`.
- **Owner-message counts for C01 may include continuation summaries** of compacted sessions.
- **Whether a subagent (shaper, reviewer) loads auto-memory was not checked.** C01's RC4 verdict
  assumes it does not. If it does, C01 belongs to N2.
- **Memory existence at dispute time is known only from first transcript mentions.** The memory
  files' mtime is 2026-12-16 18:21–19:21 (`ls -la memory/`), after today's memory audit.
- **Some cited rule blocks have changed since the dispute.** The cited path:line are today's
  locations (`git grep -n "### <id>"`). The `Dispatcher` row no longer exists in `.claude/rules`.
- **Kind (a) by rule id across subagent transcripts was not scanned.** Only the main session was
  searched for flips. An implementer arguing with itself inside a workflow is not counted.
