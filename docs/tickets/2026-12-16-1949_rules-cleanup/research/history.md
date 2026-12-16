# History audit: what review findings cited, and what became of them

Lab `rules-cleanup`, step L1 (learn). Researcher, 2026-12-16. Facts only; the owner decides.

**Answer.** Across the five most recent labs, reviews produced about 600 recorded fixes. 130
review findings were deferred as `Later` lines, and 121 rejections were recorded with a reason.
Rejections are recorded only for alchemy-move (103) and spend-limits step L1 (18). Where both
fates were recorded, about one finding in three was rejected: alchemy-move 198 fixed to 103
rejected, spend-limits L1 46 to 18.

The largest rejection reason is "the rule does not apply here, or the code already follows it"
(50 of 121). Next is "reviewer misread the code, refuted by a run or a source" (28). Only 5 were
"two rules pull apart", and none was a stale rule.

The disputes concentrate elsewhere: on rules the owner overrode. Eleven recorded `Decision:`
paragraphs keep code against a named rule "on the owner's word". In spend-limits step L5 alone,
21 `Later` lines ask for a rule's Applicability or text to change after the owner chose against
it.

Most review fixes edit written lines, not code. Of 341 `(REVIEW)` commits in the seven commit scopes
counted below, 243 changed `.md` files only.

## Sources and method

- **Refs.** The refs `feat/spend-limits`, `origin/feat/alchemy-move` and
  `origin/refactor/test-organisation` do not exist locally (`git for-each-ref`: only `main`,
  `docs/rules-cleanup`, `chore/lab-team-harness`, `origin/main`, `origin/chore/monorepo-setup`,
  tag `book-v1`). Every PR head was fetched read-only into a scratch bare repo with alternates
  pointing at the tree's objects:
  `git fetch <origin> '+refs/pull/*/head:refs/pr/*'` gave 95 refs, in
  `<scratchpad>/hist/prs.git`. Nothing was written in the tree.
- **Labs and ranges.**
  - spend-limits: `5f9cd3ee13..refs/pr/124`, 217 commits, with ddd-structure and one `chat`
    micro inside it.
  - test-organisation: `refs/pr/121`, 71 commits.
  - chat-layout: `91187959de..refs/pr/119`, 14 commits, a micro with no `lab.md`.
  - rules-traits: `refs/pr/100`, 67 rules-traits commits.
  - alchemy-move: `refs/pr/97`, 524 commits.
- **Where findings are recorded:**
  - `[N:ai] Review of …` notes in a step's Notes, read from every version of `lab.md`
    (script `<scratchpad>/hist/scripts/bullets.py`);
  - `Fixes …` paragraphs of `(REVIEW)` commits;
  - `Later` lines that name a pass (Rules, Design, Hunt, Intent, review, judgement);
  - `Decision:` paragraphs that keep code against a rule;
  - the owner-decision corpora `corpusA.json` and `corpusB.json` and `decisions-coverage.md` on
    `chore/lab-team-harness`, reused, not redone.
- **Citation extraction.** Script `<scratchpad>/hist/scripts/cites.py` matches each rule-file
  name that ever existed under `.claude/rules` (74 paths), and each `### id` found at any PR head
  (235 ids). Output: `<scratchpad>/hist/cites-dedup.json`, 865 finding records.
- `<scratchpad>` = `/private/tmp/claude-501/-Users-v-lab-app-template/fdc580cc-5787-4dd9-9de2-8a80f7443a2b/scratchpad`.

**Where the records are too thin:**
- Rejected findings are written down only in alchemy-move's Notes and in spend-limits L1's Notes.
  For spend-limits L2–L9, test-organisation, chat-layout and rules-traits, the rejections went
  to the owner in chat (lab skill, "Report … the rejected findings", `.claude/skills/lab/SKILL.md:262-263`)
  and no file or commit holds them. Their rejected counts are **unknown**, not zero.
- Findings are rarely labelled by pass. A per-pass split is possible only where a note or a
  `Later` line names the pass, as shown below.

## 1. Findings per lab and their fates

### Summary

| Lab | Passes run | `(REVIEW)` commits (md-only) | Fixed (`Fixes` paragraphs) | `Later` from a review | Put to the owner (`[D:ai]`/`[Q:ai]` or case) | Rejected, recorded |
|---|---|---|---|---|---|---|
| spend-limits (+ ddd-structure, chat micro) | Intent, Hunt, Rules×3, Design per step; review all at L0.26 (PR #124 body line 6) | 50 (27) + ddd 12 (12) + chat 1 | 83 + ddd 44 | 37 of 92 `Later` lines name a pass; 21 more are L5 rule rewrites | 17 cases (corpusB); in `lab.md` 4 `[Q:ai]` + 1 `[D:ai]` | 18, L1 only |
| test-organisation | review all: Intent, Hunt, Design, Rules×3 (`lab.md` L0.3 note) | 29 (20) | 29 | 1 | 1 `[D:ai]`, accepted ("Код - ok", L0.4 `bf9a7257b6`) | not recorded |
| chat-layout | review all: Intent, Hunt, Rules×3 (PR #119 body, self-check) | 7 (5) | 7 | 2 (PR #119 body "Later") | 0 recorded | not recorded |
| rules-traits | Intent, Hunt, Rules per step | 21 (17) | 22 | 0 of 11 `Later` lines name a pass | 6 `[D:ai]`→`[D]`, all accepted ("ok", "B", "OK", "apply all") | not recorded |
| alchemy-move | Intent, Hunt, Rules, Design per piece | 221 (161) | 198 | 93 of 278 `Later` lines | 96 cases (corpusA): 49 accepted, 15 amended, 14 new option, 5 other listed option, 1 rejected, 9 open, 3 unclear | 103 (115 split items, 12 of them run reports) |

Commands behind the table:
- **`(REVIEW)` counts and md-only:** `git log --format='%h %s' <range> | grep "(<lab>)" | grep '(REVIEW)'`;
  md-only = `git show --name-only` lists only `*.md`.
- **Fixed:** "Fixes" paragraphs in those bodies (`cites.py`).
- **`Later`:** the final `lab.md` `## Later` section, a line counted as from a review when it
  names a pass (`<scratchpad>/hist/scripts/later.py`).
- **Owner cases:** `corpusA.json` and `corpusB.json` on `chore/lab-team-harness`.

### spend-limits, by review event (the only lab where L1 records every fate)

| Review (commit) | Passes | Fixed | `Later` | To the owner | Rejected |
|---|---|---|---|---|---|
| Shape draft, L1.5 `3c6672ad0b` | Rules×3, Design | 17 folded into the draft | 1 line of 4 pre-existing items | 2 `[Q:ai]` | 0 named |
| `LlmCaller` draft, L1.6 `b59772a549` | Rules (design, effect), Design | several folded | – | – | 1: provide in the three services, later reversed by the owner (L1.38 note: "My miss … I rejected it") |
| Piece 2, L1.16 `348696b3da` | Hunt, Rules×3 | 1 hard | 7 (5 judgement, 2 Hunt) | – | 7 |
| Piece 3, L1.29 `f7bc646a96` | Rules×3 | 2 hard | 6 judgement | – | 2 |
| Piece 4, L1.32 `f4e30798e9` | Hunt, Rules×3 | 1 hard | 2 | – | 5 |
| L1 rest, L1.38 `860de6555b` | Intent, Rules×3, Hunt, Design | 5 | 8 | 1 `[D:ai]` (Design Strong) | 0 named |
| Recut draft, L1.45 `deaf9a1408` | Rules×3, Design | 10 folded, "none rejected" | – | recut put to the owner | 0 |
| Recut, L1.50 `06d26cfbad` | Intent, Rules×3, Hunt, Design | 10 | 4 | 1 kept on the owner's word | 3 |
| Boundaries, L1.91 `417796d0dc` | Rules×3, Hunt | 12 fix rounds (L1.77–L1.87, L1.90) | 3 | 3 owner choices | not recorded |
| L2–L9, L0.26, the facade/entry micro | each step's passes | 6, 9, 5, 5, 6, 5, 5, 5, 6, 8 `Fixes` paragraphs (L2.3 `b5b7b33ebf` … L9.2 `448aa1a729`) | see below | L5.3 `73265d51d1`: "two questions waiting on the owner" | not recorded |

- **L1, where every fate is recorded:** 46 fixed, 28 `Later`, 3 put to the owner, 18 rejected.
- **`Later` lines by pass** (tags in the final `lab.md:257-506`): Hunt 11, Design 10, judgement
  15 (a Rules finding marked judgement), Rules 6, Intent 2, "review" 5. One line can carry
  several tags.
- **`Later` by step**, for lines that name one: L5 21 (of which 15 are "(L5) `<rule>.md`" lines
  asking a rule to change), L4 6, L3 5, L8 4, L7 4, L9 3, L6 2.
- **Per pass for L2–L9:** not recoverable. `Fixes` paragraphs name the pass only sometimes
  ("Hunt" in L7.2 and L9.2, "Design" and "Rules" in L9.2).

### Rejection reasons, grouped (121 recorded: alchemy-move 103, spend-limits L1 18)

I placed each item by the reason its note gives. This is my reading, not a recorded label. The
list is in `cites-dedup.json`, fate `rejected`.

| Reason | alchemy-move | spend-limits L1 | Examples |
|---|---|---|---|
| Rule does not apply here, or the code already follows it | 48 | 2 | `architecture.md:200-201` naming files by path "as that table's second column is each kind's file" (alchemy-move L6.47 note); `isTransportError` in `LlmCall` "no other group of its meaning" (L1.16) |
| Reviewer misread the code, or the claim was refuted by a run or a source | 26 | 2 | `STAGE=""` "refuted by a run"; "`Effect.fn` takes only a generator … refuted by `chat-assistant.llm.ts:142` … under a green `make check`" (L1.50) |
| Duplicate, or already decided (a `Later` line, the Shape, an earlier review, a recorded `Decision:`) | 9 | 4 | "`runtime/CLAUDE.md` restating `naming.md`'s rows, as piece 2's review rejected it already"; "`layerTest` as a static … (the Shape's row and its neighbour)" |
| Owner's word overrides | 4 | 1 | "the silent default recorder (the owner's 'an unmetered call records nothing')" |
| Two rules pull apart | 4 | 1 | `readTreeStage` inlined vs its recovery piped (`effect-style.md › Composition` both ways); `isSecret` used once vs "a named predicate for a filter"; the provide's place (L1.6, cites `rule-conflicts.md`) |
| Stale rule | 0 | 0 | none recorded |
| Other: a pushed commit is never amended | 6 | 4 | "the commit bodies' unrun facts (pushed, no amend)" (L1.16, L1.29, L1.32, L1.50) |
| Other: premature, a later piece of the step covers it | 0 | 4 | "no caller yet … the worker's piece of L1" |
| Other: speculative, or not worth it | 6 | 0 | "`layerUrl` on a class of its own (design 5, speculative)" |

**Rejections by pass.** For alchemy-move rejections, tags in the text: rules 30, intent 13,
hunt 11, design and mixed 5, untagged 56.

**Note on the no-amend group.** It is itself two lines pulling apart. `commit-scope.md ›
body-says-what-and-why` asks a body to state only seen facts, while the lab forbids amending a
pushed commit. Every finding against a pushed body is therefore rejected by rule. That happened
10 times, and spend-limits `Later` still carries 4 such lines (`lab.md:354,390,397,415`).

**Earlier ticket cycle, for comparison** (`harness-past.md`, `plan.md` fates):
- Standards: 50 accepted, 42 rejected.
- Spec: 80 accepted, 18 rejected.
- Design: 10 accepted, 10 rejected.
- Hunt: 7 accepted, 4 rejected.

**Recall of the Rules pass** (PR #116 body, a pilot against known defects): on #106, 1–2 of 4
defects found; on #105, 0–1 of 6.

## 2. Which rules the findings cite

Rule-id level citations are **too thin to rank**:
- Of 594 fixed findings, 195 name a rule or doc file and only about 30 name a `### id`.
- No id is cited more than 3 times. The most cited is `tests.md › rule-once-at-its-lowest-seam`,
  3, all `Later`.
- Findings usually name the file, often a pre-traits file name.

File level, from `cites-dedup.json`. A citation means the finding text names the file. For many
fixes, the fix edits that same file, so the finding was "this written line is wrong or
duplicated", not "the code breaks it".

| # | File (as named) | Fixed | `Later` | Rejected | Kept against it | Fixed : rejected |
|---|---|---|---|---|---|---|
| 1 | `CLAUDE.md` (root, `application/`, `kernel/`, `runtime/`, `scripts/`, `deployment/` together) | 53 | 9 | 14 | 0 | 3.8 |
| 2 | `tooling.md` (rule and `docs/knowledge` not told apart) | 28 | 3 | 3 | 0 | 9.3 |
| 3 | `naming.md` | 24 | 6 | 3 | 0 | 8.0 |
| 4 | `effect-style.md` (gone since rules-traits) | 11 | 2 | 2 | 0 | 5.5 |
| 5 | `modules.md` | 11 | 1 | 0 | 0 | – |
| 6 | `test-doubles.md` | 10 | 1 | 0 | 0 | – |
| 7 | `lab.md` (a ticket, not a rule) | 10 | 1 | 0 | 0 | – |
| 8 | `naming-symbols.md` | 9 | 1 | 0 | 1 | – |
| 9 | `models.md` | 9 | 2 | 0 | 0 | – |
| 10 | `claude-md.md` | 8 | 2 | 0 | 0 | – |
| 11 | `tests.md` | 6 | 3 | 0 | 0 | – |
| 12 | `module-entries.md` | 7 | 1 | 0 | 0 | – |
| 13 | `name-and-body.md` | 5 | 2 | 1 | 0 | 5.0 |
| 14 | `service-roles.md` | 7 | 0 | 0 | 0 (but 2 against it in L5.1 `Decision:`) | – |
| 15 | `instruction-patterns.md` | 6 | 0 | 0 | 0 | – |
| 16 | `layers.md` | 5 | 1 | 0 | 0 | – |
| 17 | `layering.md` | 6 | 0 | 0 | 0 | – |
| 18 | `functions.md` | 5 | 0 | 0 | 1 | – |
| 19 | `effect-services.md` (gone) | 5 | 0 | 1 | 0 | 5.0 |
| 20 | `naming-verbs.md` | 4 | 1 | 0 | 0 | – |

- **The fixed:rejected ratio is biased.** Rejections are recorded only for alchemy-move and
  spend-limits L1, and the alchemy-move ones name pre-traits files. A "–" means no recorded
  rejection names the file, not that none happened.
- **"Kept against it"** counts `Decision:` paragraphs, all labs, that keep code against the rule
  (section 3).

**Current rule files no review record names** (searched across all 550 `(REVIEW)` commits on
every PR head, the review notes and the `Later` sections of the four labs with a `lab.md`):
- `effect/layers-clients.md`, created 2026-12-14 (`0d5c4e7b0e`);
- `effect/test-fixtures.md`, created 2026-12-12 (`db08e396b0`);
- `workflow/pull-requests.md`, created 2026-12-04 (`2ac13f6909`).

**Named once or twice:** `alchemy/alchemy.md` 1, `design/rule-conflicts.md` 1,
`design/use-cases.md` 1, `drizzle/entities.md` 1, `effect/schemas.md` 1, `design/domain-rules.md` 2,
`design/naming-groups.md` 2, `design/naming-messages.md` 2, `workflow/toolkit.md` 2. These are
mentions of any kind, so a file "named" may never have been the subject of a finding.

## 3. Recorded cases where two written lines pulled apart

Sources: commit messages on all refs (`<scratchpad>/hist/allmsgs2.txt`, 2,891 commits), searched
for "pull apart", "conflict", "contradict", "disagree" and "against <file>.md"
(`conflict-hits.txt`, `decision-against.txt`), plus the `lab.md` histories.

### A. Rule against rule (or rule against a check)

| # | Line 1 | Line 2 | Chosen | Where |
|---|---|---|---|---|
| 1 | `naming.md` `.util` row, "the utils its module shares" | `modules.md` folder-per-model Purpose | file moved whole into one model's folder; `LlmModel`'s home left as a `Later` line; owner later chose "1 a" for the `.util` row | `4ca130854b` L8.1 `Decision:`; L8.2 `94fb056d19` |
| 2 | `writes-and-sends.md › writes-in-one-transaction` | `writes-and-sends.md › checks-before-writes` | L2.2 broke the first (no transaction); review flipped it in L2.3: one transaction, each check after earlier writes, against the second | `0dbacb2b5b`, `b5b7b33ebf` |
| 3 | `naming-symbols.md › constant-names` (inline a layer read once) | `composing.md › subject-is-never-another-call` (lint) plus `TS377033 multipleEffectProvide` (tsc) | named constant kept against the rule; `Later` asks for an exception | `03cf6c8af6` L1.9; `lab.md:285` |
| 4 | `functions.md › variable-named-after-the-span` | the port's own `billTo` in the same object | kept `record`; `Later` | `e6cfa7c83b` L1.53; `lab.md:326-329` |
| 5 | `error-classes.md › errors-flat-and-declared` | a wrap sharing its service's tag | inner Messager declares the wrap's 429s; Applicability added on the owner's "2. A" | `d256b1ee58` L5.1; `lab.md:445-447,466-467` |
| 6 | `composition.md › unit-keeps-one-purpose` (design reviewer: provide in the three services) | `rule-conflicts.md`: prefer the place a check sees | kept in `ChatAssistant`; the owner reversed it two rounds later (L1.37), "My miss" | `lab.md` L1.6 `[A:ai]`, L1.38 note |
| 7 | `commits.md` (scope = the lab's slug) | the lab's micro line (scope = the area) | not settled; moved to roadmap `Later` | PR #119 body; `8554820cf4` |
| 8 | `WorkerLeavesLayer` / `ApiLeavesLayer` placement, "two rule lines apart" | – | `Later`, then roadmap | `lab.md:286` |
| 9 | `architecture.md` "named by the folder" | `naming.md` `<what>.ts` | fixed: the folder its owner | alchemy-move L6.45, L6.47 note |
| 10 | `effect-style.md › Composition` "step used once stays in its flow" | the same file: "a named predicate for a filter"; a recovery piped on its step | finding rejected both times | alchemy-move rejected items (`isSecret`, `readTreeStage`) |
| 11 | `commit-scope.md › body-says-what-and-why` | "a commit seen is never amended" (lab) | findings rejected, 10 times; 4 `Later` lines | section 1 |
| 12 | `module-entries.md` "a `<Model>Service` may be a facade" | `naming.md` `.facade` row | fixed: facade and entry one meaning each | `44b5cdf13c` |
| 13 | `naming.md › file-without-a-role-names-its-owner` | `domain/index.ts`, `queues/index.ts` | fixed (ddd-structure L8.3) | `07790d20df` |
| 14 | doc-lint's 80-line limit | a review asking to revert a rewrap | finding rejected | alchemy-move rejected item |

### B. Our rule against a library team's written guidance (rules-traits L1, `lab.md` at `9301b3ae5d^`, lines 39-62)

**E1–E6, the Effect team against our lines.** Owner's "ok" 2026-12-04; Effect wins, and where
it contradicts itself, `repos/effect/LLMS.md` decides (`9b2b9f8f3c` `Decision:`):

| # | Effect guidance | Our line then | Owner's call |
|---|---|---|---|
| E1 | tacit calls and `flow` | `effect-style.md:52-58` | lambdas accepted |
| E2 | one error with a `reason` union | `effect.md:75` | accepted |
| E3 | a use case is a service (`LLMS.md:124-126`) | `layering.md:60`, a use case is a function | accepted |
| E4 | `layer` closes its dependencies | `effect-services.md:60-61` | accepted, later narrowed to services and repositories (L2.20) |
| E5 | `layerTest` statics | `naming.md:77` | accepted |
| E6 | `\| undefined` on optional fields | – | rejected: it is for Effect's own API |

**Alchemy against `aws.md` and `runtime/`.** Four conflicts, sent to alchemy-move's `Later`:
- public database: kept public "for now" (`7ae1fb2964` L8.216 OWNER);
- queue binding and pool per call: recorded at `6705c2bdb2` L8.240;
- direct `alchemy` calls.

**Drizzle against the `Makefile`.** Drizzle's skill says never `bunx drizzle-kit`, against
`Makefile:63`; Drizzle also says never edit an applied migration, against our one `init`. The
records do not show either choice being made.

### C. A written rule against the owner's word: the owner won every time

| # | Rule | Commit | Chosen |
|---|---|---|---|
| 1 | `minimal.md › variation-is-a-value` | `33b1222d0f` L9.1 | owner's `selectOne(where, { orderBy })` |
| 2 | `minimal.md › deletion-test` | `cffb6c59e8` L1.71 | forwarding services kept ("deep services") |
| 3 | `minimal.md › deletion-test` | `4f420c4cc8` | owner's C |
| 4 | `minimal.md › tests-are-no-caller` | `b1021b196c` L1.51 | three public names kept |
| 5 | `services.md › no-port-before-one-implementation` | `63b07afc3a` L1.59 | a tag with one implementation kept |
| 6 | `service-roles.md › creating-check-in-its-creator` | `d256b1ee58` L5.1 | check in the Messager's wrap |
| 7 | `service-roles.md › one-controller-per-aggregate` | `d256b1ee58` L5.1 | handler calls the Messager after `getOne` |
| 8 | `.claude/CLAUDE.md` "update docs in the commit that changes" | `d256b1ee58` L5.1 | docs deferred to `Later` |
| 9 | `effect-style.md` two positional parameters | `80afa5ff77` | options object |
| 10 | `effect-style.md` "step used once stays" | `6b953c2d1f` | step pulled out |
| 11 | `composition.md` (order over one module's services) | `6683f79de6` | a use case inside one module |
| 12 | fact belongs in `runtime/CLAUDE.md` | `2f8ce40565` | fact moved into `layers.md` |
| 13 | design rules against the look the owner approved | `419e77462e` | rule rewritten, look restored |

**From `decisions-coverage.md`.** In 5 owner cases the agent followed a written rule and the
owner overrode it:
- reply-run-13: `deep-modules.md:61`;
- spend-limits-10: `minimal.md`;
- spend-limits-5: `services.md › service-method-requires-nothing`;
- spend-limits-1: `entities.md:22-30`;
- alchemy-move-01: the global worktree rule.

## 4. Churn of rule lines

**Commits touching `.claude/rules`.** On `main`: 41, mostly squashes
(`git log --format=%h main -- .claude/rules`). At round level, across all 95 PR heads plus
`main` and `chore/lab-team-harness`, excluding squash commits: 1,419 file modifications
(`git log --all --no-merges --name-status -- .claude/rules`, `<scratchpad>/hist/rules-churn.txt`).

**The 10 most modified current rule files** (round level):

| Rank | File | Modifications | REVIEW rounds | OWNER rounds |
|---|---|---|---|---|
| 1 | `design/naming.md` | 74 | 16 | 16 |
| 2 | `effect/layers.md` | 39 | 14 | 7 |
| 3 | `design/modules.md` | 28 | 7 | 8 |
| 4 | `design/handlers.md` | 27 | 8 | 4 |
| 5 | `design/layering.md` | 25 | 3 | 4 |
| 6 | `design/module-entries.md` | 23 | 7 | 9 |
| 7 | `design/naming-symbols.md` | 22 | 5 | 6 |
| 8 | `effect/services.md` | 21 | 3 | 3 |
| 9 | `effect/functions.md` | 19 | 4 | 1 |
| 10 | `effect/tests.md` | 19 | 6 | 1 |

**Before the rules-traits move** (paths now gone):
- `naming.md`: 190 modifications;
- `layering.md`: 109;
- `effect-services.md`: 78;
- `effect-style.md`: 65;
- `effect-tests.md`: 57.

The naming lineage alone is 264 modifications in two months. 64 rule files were added and 20
deleted.

**Rule ids removed on `main`** since the traits ids landed (12 ids). Diffs of `### id` sets along
`git rev-list --first-parent`:
- `client-failure-is-a-defect`;
- `composed-service-reaches-records-through-the-plain-one`;
- `contract-exports-by-name`;
- `domain-service-owns-its-records`;
- `e2e-proves-a-store-or-a-flow`;
- `e2e-proves-an-adapter-or-a-flow`;
- `job-names`;
- `job-or-event`;
- `other-layers-take-the-contracts-names`;
- `queue-messages-entry-reads-them-alone`;
- `store-derived-value-and-payload`;
- `verb-model-service-is-the-last-grouping`.

**Ids born and gone inside one branch:**
- spend-limits: 7 — `aggregate-service-writes-its-models`, `core-imported-by-no-other-type`,
  `entry-exports-facades`, `facade-exports-top-level-services`, `layer-root-holds-what-an-entry-exports`,
  `module-sits-in-its-tier`, `other-layers-take-the-facades-names`;
- rules-traits: 4 — `layer-provides-single-implementations`, `point-free-when-each-step-feeds-the-next`,
  `test-layer-names`, `use-case-is-an-effect-fn`.

**Lines rewritten or reversed more than once:**
- **A module's published surface.** `contract-exports-by-name` and
  `other-layers-take-the-contracts-names` became `facade-exports-top-level-services` and
  `other-layers-take-the-facades-names`, then `entry-exports-facades`, then today's
  `entry-exports-the-services-others-call` and `other-layers-take-the-entries-names`.
  - It took 6 rounds in two days: L1.61, L1.62, L1.68, L1.88 (OWNER), `44b5cdf13c`,
    `3ac95d95e0`.
  - In between, a finding cited `contract-exports-by-name` as hard and was fixed (L1.29), and
    L1.37's `Decision:` "read `contract-exports-by-name` the wrong way round" (L1.38 note).
- **The use case.**
  - It was a function (`23d97f7db3`, 2026-11-18) and became a service (E3, `468d9dceb9`,
    12-04).
  - It got one method by default, more when complex (`3c868530a8`, L2.19, 12-04).
  - Its folder was removed and the concept kept (`a8a68cbd3d`, L1.89, 12-14).
  - A cross-module check became a facade service, "not a use case" (L4 Output, `lab.md:91-92`).
- **Jobs and events.** `job-or-event` and `job-names` were removed when the owner dropped jobs
  (chat-layout `a4fa30954a`, test-organisation); `queue-messages-entry-reads-them-alone` became
  `queues-entry-reads-them-alone`.
- **The size limit.** "Over a limit, cut; never append" was dropped for "a rule over its limit
  splits into files" (rules-traits L2.18 `[D]`). The cost recorded then: a `.ts` session loads
  972 rule lines, against 467 before.
- **`setting-by-who-knows-it`.** spend-limits Knowledge `[D]` changed it "in the commit that
  reads the first" limit (`lab.md:195-197`).
- **`design/naming.md`.** Its id `file-without-a-role-names-its-owner` was rewritten by review
  within ddd-structure (L8.3).

## 5. Questions that reached the owner in spend-limits

**What is recorded:**
- `corpusB.json` has 17 spend-limits cases: 8 accepted, 4 amended, 1 new option, 1 rejected
  outright, 2 open, 1 unclear. 11 were put to the owner (cases 1–11); 6 were assumed choices the
  owner let stand or edited (12–17).
- `lab.md` history holds 4 `[Q:ai]` and 1 `[D:ai]`, plus the recut's three `→ [D:ai]` rewrites
  of the Intent and Knowledge (`deaf9a1408`).
- spend-limits has 59 OWNER rounds (`ownerRounds.md`; 71 `(OWNER)` subjects on PR #124
  including ddd-structure and micros).
- Questions asked only in chat and never written are **not countable**.

**Of the 11 put to the owner:**
- **A written line already answered 2.**
  - spend-limits-6, a proposal to rewrite the Intent. `SKILL.md:118` at `bd8c8b0e98` says "you
    never rewrite an owner's line" (`decisions-coverage.md`, bucket a).
  - spend-limits-9, take the attempt in the module's words or add a guard exception. The
    services' Biome guard refused the import, and the round's own `Decision:` says an exception
    "would rewrite 'A module's layers' and 'The language model in the kernel'" (`db62ecf1e`).
    That is my reading; it is not in `decisions-coverage.md`.
- **A written line existed, the agent followed it, and the owner overrode it: 3.** spend-limits-1
  (`entities.md`), -5 (`services.md`) and -10 (`minimal.md`).
- **No line then, one written since: 2.** spend-limits-5 and -10 (`decisions.md:1402-1412`,
  `:178`).
- **Product, library or owner-line calls with no deciding line found: 4.** spend-limits-2
  (context size), -3 (carrier), -7 (rewriting an owner `[D]`, which must be asked), -8 (prices).
- **Superseded: 1.** spend-limits-4.
- **Built without an answer: 1.** spend-limits-11.

**Of the 6 assumed choices:**
- 1 broke a line then in force: spend-limits-13, no unique index, against `entities.md:22-30`
  (`decisions-coverage.md`, bucket a).
- 1 needed three rule exceptions the owner then chose: spend-limits-16 (L5.3 `73265d51d1`).
- The rest stood unchanged or were changed by the owner on product grounds.

## Unverified

- **Rejection grouping.** The reasons are my reading of each note's reason clause; nobody else
  checked it.
- **Pass attribution.** It is partial, so no reliable per-pass counts exist for spend-limits
  L2–L9, test-organisation, chat-layout or rules-traits.
- **Rejected counts outside alchemy-move and spend-limits L1.** Not in any file or commit. They
  were reported in chat only.
- **Citation matching.** It goes by file name, so:
  - `tooling.md`, `CLAUDE.md` and `naming.md` merge distinct files (rule and doc, several
    `CLAUDE.md`, old and new `naming.md`);
  - a finding that fixes a file and one that cites it count alike.
- **"Never cited" files.** That covers review records only, not the owner's chat.
- **spend-limits-9 as "already answered".** My judgement from its round's `Decision:`.
- **spend-limits-2, -3 and -8 as "no deciding line".** I did not search every doc at their
  parent commits.
- **Drizzle conflicts.** Whether they were ever settled: no record found.
- **The scratch repo.** It still holds 95 fetched PR refs (`<scratchpad>/hist/prs.git`). It is
  outside the tree and can be deleted.
