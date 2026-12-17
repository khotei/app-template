# Recount: the history numbers behind merged.md

Researcher, 2026-12-16, task `recount-history`. Read-only in the tree. Scripts and outputs:
`<T>` = `/private/tmp/claude-501/-Users-v-lab-app-template/fdc580cc-5787-4dd9-9de2-8a80f7443a2b/scratchpad/audit/tmp-recount-history`.
`<S>` = `/private/tmp/claude-501/-Users-v-lab-app-template/fdc580cc-5787-4dd9-9de2-8a80f7443a2b/scratchpad/hist/prs.git`
(the earlier researcher's bare repo with 95 fetched `refs/pr/*`, alternates on the tree's objects).

## Answer in brief

| # | Claim | Recount | Verdict |
|---|---|---|---|
| 1 | 243 of 341 `(REVIEW)` commits changed `.md` files only (history.md:20-21, merged.md:664, :843) | 341 confirmed; **174** are `.md`-only; 243 is the count that touched **at least one** `.md` | **Wrong measure.** 174 of 341 (51%), not 243 (71%) |
| 2 | 121 rejections: 50 / 28 / 13 / 10 / 6 / 5 / 5 (+4 premature) | 132 records; 118 carry a reason. My labels: 61 / 19 / 12 / 10 / 2 / 3 / 6 (+5 premature) | **Holds in shape.** "Does not apply" stays first (52% vs 41%); the A/B border moves ~7 items |
| 3 | 13 owner overrides of a written rule, owner won every time | 11 of 13 go against a line present at the parent commit | **2 do not:** `deletion-test`'s own seam clause sides with the owner |
| 4 | `.ts` under `application/` loads 40 files / 2,284 lines; a test 39 / 2,282; `architecture.md` 5 / 272 | Reproduced exactly | **Confirmed** |
| 5 | naming.md 74, layers.md 39, modules.md 28, handlers.md 27 modifications | The given `git log --follow` on HEAD: **5, 4, 4, 5**. From PR heads: 73, 39, 27, 27 | **Confirmed only from PR heads**; the tree alone shows the squashes |

## 1. `(REVIEW)` commits that changed only `.md` files

**Refs covered.**
- Tree: `git -C /Users/v/lab/app-template for-each-ref` → `main`, `docs/rules-cleanup`,
  `chore/lab-team-harness`, `origin/main`, `origin/chore/monorepo-setup`, tag `book-v1`.
  `git -C /Users/v/lab/app-template log --all --format=%H -E --grep='\(REVIEW\)' | wc -l` → **222**.
- PR heads: `git --git-dir=<S> for-each-ref | wc -l` → 96 refs;
  `git --git-dir=<S> log --all --format=%H -E --grep='\(REVIEW\)' | wc -l` → **553**.
- Union: 553. Every one of the tree's 222 is among them (`comm -23 t.sha p.sha | wc -l` → 0).
  (history.md:179 says 550; 3 more now.)

**Method** (`<T>/mdonly.sh`): for each sha, `git show --name-only --format= <sha>`. A commit is
`.md`-only when every listed path ends in `.md`. Scope is the `(<scope>)` of the subject. The 341
set is the seven scopes in history's ranges: `5f9cd3ee13..refs/pr/124` (spend-limits,
ddd-structure, chat), `refs/pr/121`, `refs/pr/119`, `refs/pr/100`, `refs/pr/97` (`<T>/set341.tsv`).

| Scope | `(REVIEW)` | history "md-only" | **`.md` only** | touches any `.md` | touches any `.ts` |
|---|---|---|---|---|---|
| alchemy-move | 221 | 161 | **117** | 161 | 81 |
| spend-limits | 50 | 27 | **17** | 27 | 32 |
| ddd-structure | 12 | 12 | **1** | 12 | 9 |
| chat (in the spend-limits range) | 1 | (1) | **1** | 1 | 0 |
| test-organisation | 29 | 20 | **19** | 20 | 10 |
| chat-layout | 7 | 5 | **4** (+1 empty commit) | 5 | 1 |
| rules-traits | 21 | 17 | **15** | 17 | 6 |
| **Total** | **341** | **243** | **174** | **243** | **139** |

- history's column equals "touches any `.md`" in every row, so 243 counts commits that touched
  **at least one** `.md` file, not only `.md` files. 69 of those 243 also change code.
- Example: ddd-structure L5.2 `d44f310bb0` (REVIEW) changes `naming-symbols.md`,
  `model-rules.md`, `packages/aws/queue/queue-poll.ts`, `scripts/worktree/worktree-setup.ts`,
  `worktree-state.ts` (`git --git-dir=<S> show --name-only d44f310bb0`).
- Of the 174 `.md`-only commits, **73 touch only `docs/tickets/`** (the lab's review notes), so
  **101** edit a rule, a `docs/knowledge/` file, a `CLAUDE.md` or another doc and nothing else.
  Commits touching `.claude/rules/` at all: 49 of 341.
- All refs together: 553 `(REVIEW)` commits, 276 `.md`-only, 276 not, 1 empty (`<T>/union.tsv`).

**What it means for the goal.** "Most review fixes edit written lines, not code" (history.md:20)
does not hold as written: about half the review rounds are `.md`-only, and a fifth of all review
rounds (73) only write the review's notes. The claim that a large share of review work is spent on
written lines stays true (243 of 341 rounds touch one), but the right figure is "243 touch a
written line, 174 touch nothing else, 101 edit a doc or rule and nothing else".

## 2. The 121 rejections and their grouping

**Records found.** history.md:107 points to `cites-dedup.json`, fate `rejected`
(`/private/tmp/.../scratchpad/hist/cites-dedup.json`). Extracted by `cites.py` from
`sl-reviews.txt` and `am-reviews.txt` (every version of each `lab.md`), splitting each
"Rejected: …" segment on `; `. Count:
`python3 -c "…[x for x in r if x[2]=='rejected']…"` → **132**: alchemy-move 115, spend-limits 17
(`<T>/rej.json`, `<T>/rej.txt`). One record checked at its source: `STAGE=""` sits at
`git --git-dir=<S> show refs/pr/97:docs/tickets/2026-11-29-1013_alchemy-move/lab.md` line 492.
history's 121 = 115 − 12 run reports + 18 (spend-limits L1 counted from its review table, one more
than the JSON: L1.6's rejection is not in "Rejected:" form).

**No per-item labels exist.** history.md:106 says the grouping is "my reading, not a recorded
label", and no file in `hist/` or `audit/` holds a label per item (searched). So an item-level
agreement rate can be computed only on the 14 items history quotes as examples; elsewhere only the
distributions compare. I had read history.md's example column before classifying (it was needed
to find the records); I did not see any other label.

**Categories** (history's, lettered): A rule does not apply / code already follows it; B reviewer
misread, refuted by a run or a source; C duplicate or already decided; D owner's word; E two rules
pull apart; F pushed commit never amended; G premature, a later piece covers it; H speculative or
not worth it; plus X not a rejection (run report, fragment, research option) and U no reason given.

**Sample: 66 records, every even index 0-130** (9 spend-limits, 57 alchemy-move), labelled from
the record text alone, then the 66 odd ones for a full count.

| Label | Sample of 66 | All 132 | history (121) |
|---|---|---|---|
| A does not apply / already follows | 31 | **61** | 50 |
| B misread, refuted by run or source | 11 | **19** | 28 |
| C duplicate / already decided | 6 | **12** | 13 |
| D owner's word | 1 | **6** | 5 |
| E two rules pull apart | 0 | **3** | 5 |
| F pushed, never amended | 7 | **10** | 10 |
| G premature | 4 | **5** | 4 |
| H speculative / not worth it | 1 | **2** | 6 |
| X run report, fragment, research option | 3 | 10 | (12 excluded) |
| U no reason in the record | 2 | 4 | – |
| classifiable | 61 | **118** | 121 |

- **Item agreement on history's 14 quoted examples:** 14 of 14 (`#72` A, `#4` A, `#26` B, `#14` B,
  `#62` C, `#6` C, `#15` D, `#41` E, `#49` E, `#0 #9 #16` F, `#2` G, `#99` H). Not blind: I had seen
  them. `#49` (`isSecret` "as `effect-style.md` asks a named predicate") reads as A on its text;
  I kept history's E because the same file holds the other line.
- **Distribution overlap** (sum over labels of the smaller share): all 132 vs history **0.88**;
  the 66 sample vs history 0.84.
- **Where we differ:** A +11, B −9, H −4, E −2. About 7 of my A items cite a `path:line` or a run
  as the reason the finding is wrong (`#31` `deployment/web/main.ts:13`, `#38`
  `repos/alchemy/…/WebFunction.ts:1121`, `#90` `run.service.ts:8`, `#115`
  `queue.sender.ts:38-42`, `#130` `queue-worker.test.ts:109`, `#47` a run, `#54`
  `git worktree list`). Read as "refuted by a source" they move to B and the two counts meet
  (A 54, B 26). The A/B border is the reader's choice, not the record's.
- **Not review findings:** `#17`, `#18` are options "Rejected by the research" in a `[D:ai]` on
  CI caching (am-reviews.txt, L5.37 `bfc966a636`). `#80 #97 #127 #129 #131` and the tails of others
  are `make check` / `make dev` run reports. `#124` ("reverting `host: '127.0.0.1'`"), `#125`,
  `#126` list rejected items with no reason.
- **Per lab (mine):** spend-limits 17: A3 B1 C4 D1 F4 G4. alchemy-move 115: A58 B18 C8 D5 E3 F6
  G1 H2 X10 U4.

**What it means for the goal.** The grouping holds in shape: "does not apply" is the largest group
whoever reads (52% mine, 41% history's), and A+B together are 68% (mine) vs 64% (history's).
That is: two of three recorded rejections are a reviewer reading a line as binding where the
implementer showed it does not. The finer split (A vs B, H) is not stable across readers and
should not carry a decision. "Two rules pull apart" stays small (3-5) and "stale rule" stays 0.

## 3. The 13 owner overrides (history.md:238-254)

Each commit read with `git --git-dir=<S> log -1 --format=%B <sha>`; each line read at the parent
with `git --git-dir=<S> show <sha>^:<rule file>`.

| # | Commit | Line at the parent | Owner's word in the commit | Against the line? |
|---|---|---|---|---|
| 1 | `33b1222d0f` L9.1 | `design/minimal.md:26-31` `variation-is-a-value`: "never a method or an option stretched to hold it" | "the owner asked that repositories be flexible"; "the owner's word stands over minimal.md's variation-is-a-value" | **Yes** |
| 2 | `cffb6c59e8` L1.71 (OWNER) | `design/minimal.md:18-24` `deletion-test`: a pass-through is one that "owns nothing its callers go through (a model's records, a seam)" | "'a OK' … 'deep services'"; Decision: "against minimal.md › deletion-test **read alone**: they are chat's published seam" | **No.** The line's seam clause keeps them; the conflict is with a partial reading |
| 3 | `4f420c4cc8` (chat) | same `deletion-test` lines | "C"; Decision: deletion-test "**could read** fail, start and retry as short; each owns the aggregate's one write path, a seam … none is a pass-through" | **No**, same reason |
| 4 | `b1021b196c` L1.51 (REVIEW) | `design/minimal.md:34-37` `tests-are-no-caller`: "it is no interface; delete it" | "stay public on the owner's word … against `minimal.md › tests-are-no-caller`" | **Yes** |
| 5 | `63b07afc3a` L1.59 (OWNER) | `effect/services.md:40-43` `no-port-before-one-implementation` | owner's words 2026-12-14 "should be generic type…"; "kept on the owner's word" | **Yes** |
| 6 | `d256b1ee58` L5.1 | `design/service-roles.md:65-69` `creating-check-in-its-creator`: "never … the command's `Messager`" | "inline it inside chat messager with layerWithUserLimits" | **Yes** |
| 7 | `d256b1ee58` L5.1 | `design/service-roles.md:48-56` `one-controller-per-aggregate`: the controller "runs another module's check before a flow, and forwards each act" | "move chat messager into facade" | **Yes** |
| 8 | `d256b1ee58` L5.1 | `.claude/CLAUDE.md:24` "Update `docs/knowledge/` and `.claude/` in the commit that changes what they describe" | "on the owner's word, against CLAUDE.md's …" | **Yes** |
| 9 | `80afa5ff77` (queue-registry, OWNER) | `effect/style.md:14-19` `parameters-positional-up-to-two` (history names it `effect-style.md`, gone by then) | "the owner asked for WebSite({ apiUrl })" | **Yes** |
| 10 | `6b953c2d1f` (identity) | `effect-style.md:38` "A step used once stays in its flow" | "against effect-style.md › Composition … on the owner's word" | **Yes** |
| 11 | `6683f79de6` (chat) | `composition.md:29-31` item 4: an order over one module's services "→ the module's `<Verb><Model>Service`" | "a use case inside one module, the owner's call over composition.md's rule" | **Yes** |
| 12 | `2f8ce40565` (rules) | `workflow/claude-md.md:29-41` `one-author-per-fact`, row "Binding constraints of one layer or workspace → `<layer>/CLAUDE.md`" | "the owner's choice over keeping it in runtime/CLAUDE.md" (names no rule) | **Yes, weakly**: the row "Repo-wide conventions → rules" also fits |
| 13 | `419e77462e` (design) | `docs/design/system/project/README.md`, removed line "never a gradient as a fill" (`git show 419e77462e -- docs/design/system/project/README.md`) | the look "the owner had approved" earlier; no word in this commit | **Yes**, but the line is a design-system doc, not `.claude/rules`, and the word is an earlier approval |

- Confirmed: **11 of 13** go against a line present at the parent; 2 (#12, #13) with the caveats
  shown. Not confirmed: **#2 and #3**: the written requirement, read whole, agrees with the owner;
  the agent's own `Decision:` calls its reading partial ("read alone", "could read").
- history.md:15 says "Eleven recorded `Decision:` paragraphs … against a named rule", the table
  lists 13; #12 and #13 name no rule id, which accounts for the gap.

**What it means for the goal.** "The owner won every time" holds. But 2 of the 13 are not a rule
losing to the owner: they are an agent reading half a rule. That is the same mechanism as group A
in section 2, a line whose boundary sits in a clause the reader skips.

## 4. Rule-file load (toolkit.md:425-437, merged.md:815-817)

Command: `make -C /Users/v/lab/app-template -s review-rules PATHS="<path>"`, then
`cat $(cat <list>) | wc -l` (`<T>/rr-*.txt`). The target is read-only:
`Makefile:149-150` runs `bun .misc/lint/rule-filters.mjs --paths …`, which only reads files and
prints names (`.misc/lint/rule-filters.mjs:30-48`).

| Path | Files | Lines | toolkit / merged |
|---|---|---|---|
| `application/core/chat/services/facade/chat-messager/chat-messager.service.ts` | **40** | **2,284** | merged.md:816: 40 / 2,284 |
| `application/core/chat/services/chat/chat-store.service.ts` | 40 | 2,284 | toolkit.md:427: 40 / 2,284 |
| `application/core/chat/__tests__/domain/chat/chat-policy.test.ts` | **39** | **2,282** | toolkit.md:429: 39 / 2,282 |
| `application/core/chat/__tests__/domain/chat/chat-context-policy.test.ts` | 39 | 2,282 | – |
| `docs/knowledge/architecture.md` | **5** | **272** | toolkit.md:430: 5 / 272 |
| Corpus: `find .claude/rules -name '*.md'` | 51 | 2,942 | toolkit.md:424: 51 / 2,942 |

- The test file trades the 6 `drizzle/*` rules for the 5 test rules (`effect/test-doubles.md`,
  `test-fixtures.md`, `test-support.md`, `test-writing.md`, `tests.md`) (`diff` of the two lists).
- `architecture.md` gets: `workflow/claude-md.md`, `commit-scope.md`, `commits.md`,
  `instruction-patterns.md`, `toolkit.md`.
- Beside the rules: `.claude/CLAUDE.md` 40 lines, `application/CLAUDE.md` 28,
  `~/.claude/rules/*.md` 116 (103 + 13) (`wc -l`). Matches toolkit.md:427.
- Lines include each file's front matter.

## 5. Churn

The command given, on the current branch (`docs/rules-cleanup`, whose history is `main`'s squashes):

| File | `git log --follow --oneline -- <f> \| wc -l` | same with `--all` | history.md:275-278 |
|---|---|---|---|
| `.claude/rules/design/naming.md` | **5** | 12 | 74 |
| `.claude/rules/effect/layers.md` | **4** | 11 | 39 |
| `.claude/rules/design/modules.md` | **4** | 6 | 28 |
| `.claude/rules/design/handlers.md` | **5** | 10 | 27 |

history's figures are round-level, from the PR heads. Recounted from its saved
`hist/rules-churn.txt` (`git log --all --no-merges --name-status -- .claude/rules`), `M` lines,
minus commits whose subject carries `(#N)` (a squash): **73, 39, 27, 27**. From `<S>` directly
(`git --git-dir=<S> log --all --no-merges --diff-filter=M --format=%H -- <f>`): 83, 49, 29, 36
including 11, 11, 3, 10 squash subjects. `(REVIEW)` / `(OWNER)` rounds among them: 16/16, 14/7,
7/8, 8/4, the same as history.md.

**What it means.** history's ranks and counts hold within 1, but only with the fetched PR refs; the
tree alone shows 4-5 commits per file, because `main` keeps only squashes. Anyone rerunning the
churn on the tree gets the small numbers.

## Corrections for merged.md and history.md

- history.md:20-21, merged.md:664, merged.md:843: "243 of 341 … `.md` only" → 174 of 341 `.md`
  only; 243 touched at least one `.md`; 101 touched a doc or rule and nothing else.
- history.md:66-70, column "`(REVIEW)` commits (md-only)": the parenthesised numbers are "touches
  any `.md`". `.md`-only: spend-limits 17, ddd 1, test-organisation 19, chat-layout 4,
  rules-traits 15, alchemy-move 117.
- history.md:104-119: 132 records, of which 14 are no rejection with a reason (10 run reports or
  research options, 4 reasonless lists); my distribution A61 B19 C12 D6 E3 F10 G5 H2.
- history.md:238-254 and merged.md:787: "all 13 cases where a written line met the owner's word"
  → 11; #2 and #3 (`deletion-test`) are a partial reading of a line that sides with the owner.
- history.md:250 row 9 names `effect-style.md`; at `80afa5ff77^` the line is
  `effect/style.md › parameters-positional-up-to-two`.
- history.md:179: 550 `(REVIEW)` commits on every PR head → 553 now.

## Unverified

- Item-level agreement with history's grouping beyond the 14 quoted examples: no per-item labels
  exist. My labels are one more reading; no third reader checked them.
- Whether spend-limits L1 has an 18th rejection: history counts it from L1.6's note; the JSON has
  17. I did not read the L1.6 note.
- Which 1-2 commits make history's naming.md 74 and modules.md 28 against my 73 and 27; the
  squash filter (`(#N)` in the subject) is my guess at its method.
- Whether every `(REVIEW)` commit outside the PR heads is covered: the scratch repo holds the PRs
  fetched by the earlier researcher; a PR pushed since then would be missing.
