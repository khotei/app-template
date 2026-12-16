**Answer:** For 29 of the 68 cases where the owner did not take the agent's pick, a written line in the repo already gave the owner's answer at the time. Another 26 are covered by a rule, stop pair or decision written since. Only 13 needed knowledge that no rule holds: 8 could become a general rule line, 5 are one-off product or scope calls.

Two catches:
- The 29 are less than they look. 13 of them are one owner move (the alchemy-move L4.2 redraw of the e2e). And 20 of the 29 deciding lines sit in `docs/knowledge/*.md`, the lab skill, `CLAUDE.md` or the lab's brief, which `make review-rules` never lists. It reads `.claude/rules/**` only.
- In 5 cases the agent followed a written rule and the owner overrode it. A check of the pick against the rules would have approved the wrong choice there.

## Scope and corrections applied

- Covered all 94 rows, no sampling: 67 non-accepted cases plus reply-run-14, and 32 rows with a `laterReversed`. Six rows are in both sets.
- Corrections from the two disprove notes:
  - telemetry-minimal-4 counts as rejected/deferred, not other-listed-option.
  - reply-run-14 counts as amended.
  - lambda-2 is dropped from the reversals (its later step extended the decision; it did not undo it).
  - alchemy-move-16 and alchemy-move-28 are added as reversals.
- Method: for each case I took the parent commit from `replayable` and searched the rules corpus at that commit: `.claude/rules`, `.claude/skills`, the `CLAUDE.md` files and `docs/knowledge`, extracted with `git archive <sha>`. For spend-limits, alchemy-move and lambda I also read the lab, brief and Knowledge at that commit. The same search ran at HEAD `70e378fa30`.
- Not classifiable (no owner decision): alchemy-move-70, one-flow-1, one-flow-2. The one-flow objects are not local.
- Per-case table: `<scratchpad>/cls.tsv`.

## 1. The 68 non-accepted cases

Buckets:
- **(a)** a rule already decided it then; the agent missed it.
- **(b)** no rule then; a rule, stop pair or decision decides it today.
- **(c)** no rule today, but a general rule line could be written.
- **(d)** a one-off judgement no rule could hold.

| Kind | n | a | b | c | d |
|---|---|---|---|---|---|
| all | 68 | 29 | 26 | 8 | 5 |
| test-strategy | 7 | 7 | 0 | 0 | 0 |
| tooling-infra | 14 | 6 | 5 | 3 | 0 |
| placement | 9 | 5 | 1 | 3 | 0 |
| api-contract | 6 | 3 | 2 | 0 | 1 |
| process | 4 | 3 | 0 | 0 | 1 |
| scope-cut | 4 | 2 | 1 | 0 | 1 |
| error-handling | 4 | 2 | 2 | 0 | 0 |
| data-model | 15 | 1 | 10 | 2 | 2 |
| naming | 2 | 0 | 2 | 0 | 0 |
| library-idiom | 2 | 0 | 2 | 0 | 0 |
| other | 1 | 0 | 1 | 0 | 0 |

4 of the 29 (a) cases are weak, where the line only points toward the owner's answer: alchemy-move-04, -52, -73 and shared-files-7.

### (a) The line existed, and the agent missed or broke it (29)

**alchemy-move-31 to -45, 13 cases, one owner move.** The L4.1 Shape deployed processes for the e2e. At the parent dc9097b2b7, `docs/knowledge/tooling.md` already said otherwise:
- lines 101-104: "a database and a stage per test … a fresh database copied from the template";
- lines 106-108: "`StandTest` … runs the api's and the worker's layers in the test's runtime … the chat module's scripted assistant";
- line 108: "E2e tests need Docker and nothing else: no `.env`, no `make dev`, and two trees run them side by side".

The owner's redraw body (37d037f11b) restores exactly this: "the e2e needs no make dev … each test owns a database copied from e2e_template … api and worker run in the test process … ChatAssistant mocked". Case 39 (docs to update) also broke `.claude/CLAUDE.md:23` at dc9097b2b7 ("Update `docs/knowledge/` … in the commit that changes"). Caveat: the lab's own Map said "testcontainers go", so the agent read the move as "replace the shape" where the owner meant "replace the provider".

The other (a) cases:
- **queue-events-1:** the proposal was rejected in writing beforehand. `docs/knowledge/decisions.md:1451-1453` at e7f5c1105b reads "A record whose handler died returned in `batchItemFailures`: SQS's retry of a bug…", and `.claude/rules/layering.md:75` reads "A job is handled once, unretried".
- **spend-limits-6:** proposed rewriting the Intent. `.claude/skills/lab/SKILL.md:118` at bd8c8b0e98: "you never rewrite an owner's line".
- **spend-limits-13:** assumed insert-only prices with no unique index. `.claude/rules/drizzle/entities.md:22-30` at 98db1b8ca1 (`table-holds-what-two-writers-could-break`) asks for the constraint.
- **alchemy-move-14:** `.claude/rules/alchemy.md:32` at a926ec3576: "Start from the nearest example". The owner's fix was to copy `BANK_TARGET` from Alchemy's example.
- **alchemy-move-22:** the `.gitignore` piece goes first. `SKILL.md:51`: "Never deferred: a security hole".
- **alchemy-move-55:** CORS `*` would reach an AWS stage. Same `SKILL.md:51` line, at 19be270aa5.
- **alchemy-move-26, telemetry-minimal-4:** `docs/knowledge/sdd.md:65` (`:48` at e090e9dd99): "before anything is built for a case nobody has hit". Case 26 also has the "No by default" rail, rail 2 of `SKILL.md` (no timeout, cap, retry or guard the intent does not name).
- **alchemy-move-81:** remove `make preview`. `SKILL.md:19` at b797c54a30: "first try deleting its cause".
- **alchemy-move-61:** the floci client had no second caller. `stops.md:9` ("What breaks if this is removed?") and `.claude/rules/composition.md:58` (pass-through) at 8e9685cc16.
- **alchemy-move-65:** `stops.md` question 2 ("already in Effect or the code?") and `.claude/rules/effect-services.md:78-80`: "through the library's own `layerConfig`".
- **alchemy-move-72:** `composition.md:64`: "What still goes: … a copy per variant".
- **alchemy-move-52 (weak):** `architecture.md:103` ("The apps never import each other") and `decisions.md:394`, at 856bc11621.
- **alchemy-move-73 (weak):** `effect-services.md:78`: "A client of ours takes its settings as options".
- **alchemy-move-04 (weak):** `brief.md:75-76` ("Never call `alchemy` directly") and `alchemy.md:19` (tests in `alchemy-test`).
- **shared-files-7 (weak):** `layering.md:19` at 375201a3b4: "A domain service owns … the reads a rule needs".

Where the deciding line lives:

| Location | Cases |
|---|---|
| `.claude/rules/**` | 9 |
| `docs/knowledge` only | 14 |
| lab skill, `CLAUDE.md` or brief | 6 |

### (b) No rule then; a written line decides it today (26)

- **shared-files-2, -4, -5, -12, -13, -17, -22:** the `stops.md` pairs, all added in 8172aa869c:
  - "One noun, and the path says what a delete means" (`stops.md:31-47`);
  - "Reuse by a record that names its source; the bytes are stored once" (`stops.md:64-77`).

  `glossary.md:85` at 89f9ef249f was only a partial precedent for -4.
- **lambda-3:** `.claude/rules/design/handlers.md:21-34` (`message-handled-once`, "once, unretried").
- **lambda-15:** the stop "A use case writes only what its own actor owns" (`stops.md:49-62`).
- **reply-run-7, -12** (keep `updated_at`): the `stops.md:23` question "an operator?" counts an operator as a reader. At the time `database.md:25-27` only listed the shared columns.
- **reply-run-13:** `entities.md` `implied-value-is-a-stored-column`, its Applicability exception, and `decisions.md:1713-1718`.
- **reply-run-14:** `database.md:240-256` and `decisions.md:1161`.
- **context-window-7 and -9:** `glossary.md:46-47, 57`, a cut context "opened by the summary the cut wrote".
- **spend-limits-5:** `decisions.md:1402-1412`, "The language model in the kernel".
- **spend-limits-10:** `decisions.md:178`, one `layerWithLimits`.
- **spend-limits-12:** `glossary.md:142`, Anthropic's `stop_reason`.
- **rules-traits-4:** `decisions.md:233`, "one method by default".
- **ddd-structure-1:** `architecture.md:194`, "held by review".
- **alchemy-move-05, -18, -20:** `stops.md:10` now says "Effect, Alchemy or the code". At the time it said "Effect, or in the code". `tooling.md:275` and `database.md:382` describe the outcome.
- **alchemy-move-50:** `tooling.md:674`, each gate a parallel job.
- **alchemy-move-54:** `architecture.md:282`, `STAGE`.
- **alchemy-move-68:** tooling docs, Vite.

### Five cases where the agent followed a rule and the owner overrode it

| Case | Rule the agent followed |
|---|---|
| reply-run-13 | `.claude/rules/deep-modules.md:61` at aa327d22b4: "A value another table implies is a column…" |
| spend-limits-10 | `minimal.md` `less-code-never-fewer-units`; `minimal.md:47-51` makes a fold the owner's call |
| spend-limits-5 | `services.md` `service-method-requires-nothing`, quoted in the agent's `[D:ai]` (860de6555b) |
| spend-limits-1 | `entities.md:22-30`, two writers, which led to slots |
| alchemy-move-01 | the owner's global worktree rule (a port per tree), which sits outside the repo |

### (c) No rule today; a general line could be written (8)

Each with the kind of knowledge the owner used:
- **spend-limits-1** (product and config pattern): "Every operational limit is a value and its own enable toggle, both from the environment."
- **ddd-structure-2** (taste): "Checks and findings hold structure and names, never a line's width or a file's length."
- **alchemy-move-01** (cost, and an exception to the worktree rule): "Per-worktree isolation covers the development modes; a production-like mode on heavy shared infrastructure runs once per machine."
- **alchemy-move-08 and -12** (taste): "A role's single file sits beside its siblings, named `<name>.<role>.ts`; a folder is made only for a group."
- **alchemy-move-17** (taste): "A variant of a command is a parameter of one target, never a target per variant." It is the make-level twin of `minimal.md` `variation-is-a-value`.
- **telemetry-minimal-2** (simplicity):
  - "Wiring of a few lines stays in the layer that uses it, never a workspace of its own."
  - "A development backend is always on, never behind a switch."
- **shared-files-3** (product ownership): "A record created under a parent is deleted with it, bytes included; a record the user owns outside any parent survives the parent's delete."

Grouped by theme:
- Infra and isolation: 01, 17.
- Placement and minimal wiring: 08/12, telemetry-2.
- Data ownership: shared-files-3.
- Config: spend-limits-1.
- Checks: ddd-2.

### (d) One-off judgement (5)

- **alchemy-move-03:** a required `APP_COMPUTE` key, later reversed back toward the stage's kind.
- **reply-run-10:** a fate chosen per edge case.
- **shared-files-9, -25:** superseded, or consequences of another decision.
- **shared-files-16:** product: delete, and alert if the file is attached anywhere.

## 2. The 32 later reversals

| Bucket | n | Cases and cause |
|---|---|---|
| (a) a line then already pointed at the reversal | 6 | shared-files-8: question 1 of `design-examples.md` ("What breaks if this is removed?"). context-window-5: `stops.md` question 6 at 8b37229c1c ("Who reads this…"). Weak: alchemy-move-02 and -19 (Intent "just simple cloudwatch"); -09 and -10 (`effect-services.md:78-80` `layerConfig`, against the brief's "bindings") |
| (b) the owner's later decision is now written | 15 | handlers and sends: lambda-9, -10, -13, -14, reply-run-1, in `handlers.md:21-34` and `writes-and-sends.md:28-36`. reply-run-1's reversal was itself undone: `writes-and-sends.md:32-33` again makes the flow from commit to send uninterruptible. Owner OWNER-round redesigns after reading code: spend-limits-1, -3, -7, -8 (`decisions.md:1398-1412`, `glossary.md:152`). Others: alchemy-move-03 (`architecture.md:282, 318`), -55 (`aws.md:68`, one origin), shared-files-2, -5 (stops), context-window-6 (`services.md:33-41`), -8 (`ai.md:59`) |
| (d) a later step's discovery or scope cut, nothing written | 8 | alchemy-move-16, -28, -51, -73; lambda-5, -8 (jobs table dropped); reply-run-2; context-window-11 |
| not classifiable | 3 | alchemy-move-70, one-flow-1, one-flow-2 |

By kind: api-contract 2/2/1 (a/b/d); data-model 0/4/1; error-handling 0/4/1; library-idiom 1/1/0; placement 1/3/0; scope-cut 0/0/2; test-strategy 0/0/2 plus 1 unclassifiable; tooling-infra 2/1/1 plus 1 unclassifiable; process: 1 unclassifiable.

Cause: most reversals came from the owner reading the code or running it in a later OWNER round, and the rule was written afterwards. None came from a rule that appeared first and forced the change.

## 3. How review checks a decision today

**`make review-rules`.**
- `Makefile:149-150` runs `bun .misc/lint/rule-filters.mjs` with `BASE` or `--paths`.
- `rule-filters.mjs:35-46` walks only `.claude/rules`. It prints a rule file when the file has no `paths:` front matter, or when a `paths:` glob matches a file changed since `BASE` (including untracked files) or a given path. The output is file names, never lines.
- Run of `make review-rules PATHS="application/core/chat/services/chat-messager.service.ts"`: 40 of 51 rule files listed.
- Run of `make review-rules PATHS="docs/knowledge/decisions.md"`: only 5 workflow rules listed.
- It never lists `docs/knowledge/*`, `stops.md`, the skill's rails or the lab's Intent, Knowledge and brief.

**"Every move" step 5, on a draft Shape** (`.claude/skills/lab/SKILL.md:108-125`):
- the `shaper` reads `stops.md` whole, the rules of `make review-rules PATHS=<the files its rows name>`, and the code;
- it writes "Already there" and "Decisions" (the `decisions.md` entries on the flow it changes);
- the draft then gets the Rules and Design passes on the rows' files.

`tooling.md`, `testing.md` and the lab's Knowledge are not named. Those are where the 14 knowledge-only (a) lines sit.

**Review steps 3-4** (`SKILL.md:225-245`):
- three Rules reviewers split the `review-rules BASE=` output by folder;
- the Design pass reads `stops.md`, `architecture.md` and the binding decisions;
- a finding that breaks a rule quotes its Requirement and Purpose, and the code stays by the rule until the owner says yes.

`.claude/rules/design/rule-conflicts.md` (`two-rules-pull-apart`) already says "before settling a choice, list each rule line that applies". But it loads only for `**/*.ts`, and it covers rule lines only.

**What checking a decision would need.** Taken from where the 29 (a) and 5 followed-a-rule cases failed:
1. **A decision record as input,** not a diff: the question, the options, the pick, the units and flows each option touches, and any decision it reverses.
2. **Selection by subject, not by path.** Match against the 213 `### … Subject:` lines of the rules, the `decisions.md` headings, `docs/knowledge/*.md`, `stops.md`, the skill's rails, and the lab's Intent, Knowledge and brief. Path globs gave 40 of 51 files for any `.ts` and nothing from knowledge.
3. **A verdict per option:** each line the option keeps or breaks, quoted as `path:line`, then one of:
   - decided by a line;
   - two lines conflict → the owner decides;
   - no line → the owner decides, naming the kind of knowledge needed.
4. **A check against Intent even when the pick follows a rule.** In the 5 overridden cases the rule itself encoded the losing side.
5. **A record of each override.** 26 overrides became rules only after the fact, and only `stops.md`'s 4 pairs record them as precedents.

## Options for the orchestrator

- **A. A `--subject` mode for `rule-filters.mjs`** that matches `Subject:` lines and `docs/knowledge` headings. Cheap and repeatable, but it only finds lines that share the decision's words.
- **B. A "Decision" reviewer pass** given the decision record and the whole written corpus, returning per-option quotes. It would have caught the 29 (a), the 14 knowledge-only ones included, at the cost of tokens on every decision.
- **C. Write each override as a stop pair or decision line at once.** This turns (c) into (b) for repeats, but cannot help a first-time product call.
- **D. Ask the owner only when no line decides, or when the pick follows a rule but the Intent pulls against it.** On this corpus that is about 13 plus 5 cases out of 68.

## Unverified

- For most cases outside spend-limits-1, -5, -6, alchemy-move L2 and L4.1, -52 and queue-events-1, I took the proposal and answer from the corpus fields and checked only the rule lines at the parent commit. I did not reread every lab diff.
- The (a) versus (b) line is a judgement for the 4 weak cases and the 13-case alchemy-move cluster. The lab's own Map pulled the other way there.
- I treated lab Knowledge `[D]` lines as "written decisions" for spend-limits-1 and its reversal.
- The one-flow objects are missing locally, so those cases are unclassified.
- I removed my rule snapshots (`scratchpad/snap`) and changed nothing in the repo.