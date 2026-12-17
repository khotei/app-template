# Review rejections recovered from the session transcripts (tr-rejections)

Lab `rules-cleanup`, verification of `research/history.md` › "Rejected counts … reported in chat only".
Researcher, 2026-12-16. Facts and proposed readings; the owner decides.

**Answer.** The chat names **30 rejected findings** in the four labs history.md could not count:
spend-limits L2–L9 25, rules-traits 3, test-organisation 1, chat-layout 1 (plus about 15 in
ddd-structure, which ran inside the spend-limits branch). In spend-limits code reviews the ratio is
about 64 fixed to 20 rejected (≈3 : 1), close to history's L1 figure (46 : 18). The reasons differ
from history's 121: **no "reviewer misread the code"** (history: 28), and the top groups are
"speculative / not worth it" (7), "a pushed commit is never amended" (7), "rule does not apply
here" (6) and "the owner's word" (5). The rule file that draws the most rejections is
`workflow/commit-scope.md` (7 of 30, every one against a commit already pushed). The next is one
judgement under `effect/callbacks.md › one-frame-takes-the-step`, raised three times and rejected
three times.

`<tmp>` = `/private/tmp/claude-501/-Users-v-lab-app-template/fdc580cc-5787-4dd9-9de2-8a80f7443a2b/scratchpad/audit/tmp-tr-rejections`.
`<sess>` = `/Users/v/.claude/projects/-Users-v-lab-app-template`. A place is `<session id prefix>:<line of its .jsonl>`.

## 1. Sources and method

- **Format.** Each session file is JSON Lines. I counted event types in `a60c5e8e…jsonl`: `assistant` 267,
  `user` 161, plus bookkeeping types. Assistant text and `tool_use` blocks sit in `message.content`.
  A reviewer's report reaches the main session as a `user` event whose text is a
  `<task-notification>` holding `<summary>Agent "<description>" finished</summary>` and `<result>…</result>`.
- **Sessions per lab.** Found by `gitBranch` in the events and by `(<slug>)` in the text:
  - spend-limits: `494d4f1f` (7,140 events on `feat/spend-limits`), with L2–L4 at lines 10500–15810;
    `cfb61dd1` (2,308 events) holds L5–L9, the `review all` and the close. `c75a9482` and `36b48813`
    are on the same branch but hold no reviews (a research prompt and the bun-lint roadmap).
  - ddd-structure: `494d4f1f` after line 15810, on the spend-limits branch.
  - test-organisation: `62a6e01b` (270 events on `refactor/test-organisation`).
  - chat-layout: `6aa3deb5`, lines 34540–35560 (44 messages on `refactor/chat-layout`).
  - rules-traits: `a60c5e8e` (232 events on `chore/rules-traits`).
- **Scripts.** Each is in `<tmp>/` and streams the files line by line:
  - `extract.py` keeps assistant text, the owner's text, `Agent`/`Workflow`/`SendMessage`/`AskUserQuestion`
    inputs and agent results. Its output goes to `<tmp>/out/<session>.jsonl`.
  - `revs.py` lists reviewer reports, with a rough count of finding bullets and of `hard` marks (`<tmp>/revs-all.txt`).
  - `rejsec.py` and `show.py` print the "Отклонено / rejected" sections and the decision messages,
    which I read by hand.
  - `cite.py` finds the reviewer's bullet behind each rejection and the rule id it cites.
  - `qo.py` counts the questions to the owner and the owner's messages per lab.
- **Fates.** A finding's fate is taken from the main session's decision message after a review.
  Those messages have "Исправляю / В Later / Ваши решения / Отклонено" sections. Counts are the
  items as the assistant grouped them, so one item can hold several reviewer findings.
- **Classes.** I placed each rejection by the reason its message gives. That is my reading, as in
  history.md.

## 2. Findings and fates per lab

"Reported" is the script count of finding bullets in the reviewer reports. It is an **upper bound**:
the chat-layout Rules (effect) pass said "no findings" (`6aa3deb5:34797`), yet `revs.py` counted 8
bullets for it. The fate columns are what the decision messages name.

| Lab | Reviewer reports | Reported (bullets, upper bound) | Fixed (items) | `Later` | To the owner | Rejected |
|---|---|---|---|---|---|---|
| spend-limits L2–L9 | 94 | ~598 (75 `hard`) | ~64 in code reviews, ~94 in Shape reviews | ≥44 | ~30 review-born questions | **25** |
| ddd-structure (in spend-limits) | 56 | ~375 (50 `hard`) | not tallied | not tallied | not tallied | **~15** |
| test-organisation | 6 (`review all` only) | ~41 | 9 items (20 fix commits) | 2 | 1 (+ replays) | **1** |
| chat-layout | 5 | ~29 | 7 | 2 | 1 | **1** |
| rules-traits | 7 | ~69 | ~26 (L2.19–28, L3.16–23, 8 in the last pass) | 7 | 4 | **3** |

Commands: `python3 -I <tmp>/revs.py <tmp>/out/<s>.jsonl`, summed per lab range (the inline script
in this session printed `spend-limits L2-L9 reviewer reports 94 finding bullets~ 598 marked hard~ 75`).
Fates come from the messages cited in §2.1 to §2.4.

### 2.1 spend-limits, per review event

| Event (decision message) | Fixed | `Later` | Owner | Rejected |
|---|---|---|---|---|
| L2 Shape, 4 passes (`494d4f1f:10782`) | 13 | 1 | 2 (+4 assumed lines) | 0 named |
| L2.2 code, 6 passes (`494d4f1f:11492`) | 6 | 6 | 1 | **4** |
| L3 Shape, 4 (`494d4f1f:13039`) | 8 | 1 | 1 | 0 |
| L3.1 code, 6 (`494d4f1f:13428`) | 9 | 6 | 0 | 0, and the commit-body finding went to `Later` "as a lesson" |
| L4 Shape, 4 + re-audit 3 (`494d4f1f:14194`, `:14482`, `:14547`) | ~18 | 3 | 3 | 0 named |
| L4.1 code, 6 (`494d4f1f:15057`) | ~13 (D1–D3, F1–F9+) | 9 | 3 | 0: "Отклонённых находок нет" |
| L5 Shape v1, 3 of 4 | voided: the owner dropped slots (`cfb61dd1:508`, `:546`) | – | – | – |
| L5 Shape v2, 4 (`cfb61dd1:1091`) | 10 edits | 3 | 3 | **1** |
| `ChatMessager` rename micro, 5 (`cfb61dd1:1425`, `:1440`) | 4 | 0 | 0 | **3** |
| L5 Shape v3, 4 (`cfb61dd1:1621`, `:1686`) | ~6 | 1 | 1 | **1** |
| L5.1 code, 6 (`cfb61dd1:3265`, `:3370`) | 5 | 7 | 2 | **3** |
| L6 + L7 Shapes, 5 (`cfb61dd1:4728`, `:4967`: "about 30 findings … one rejected") | ~29 | – | 5 | **1** |
| L6 + L7 code, 12 (`cfb61dd1:5530`) | 12 | – | 0 | **3** |
| `review all`, 6 (`cfb61dd1:6038`, `:6098`) | ~8 | (3 recommended) | 8 | **2** |
| L8 Shape, 4 (`cfb61dd1:6995`) | 8 | 1 | 0 | **2** |
| L9 Shape, 3 (`cfb61dd1:7225`) | 2 | – | – | 0 named |
| L8 code, 5 (`cfb61dd1:7496`, `:7569`) | 3 | 3 | 1 | **2** |
| L9 code, 6 (`cfb61dd1:7706`, `:7717`, `:7774`) | 4 | 3 | 0 | **3** |

- **The ratio.** Code reviews: 64 fixed to 20 rejected. Shape reviews: ~94 to 5. history.md's L1 was 46 to 18.
- **The same finding, different fates.** A pushed commit's body breaking `body-says-what-and-why` was
  **rejected** at L2.2, the rename, L8 and L9. It went to **`Later`** at L3.1, L4.1 and L5.1. One
  written line got two answers in one lab.

### 2.2 test-organisation

- **Per-step checks.** L1–L9 ran in one `Workflow` checked mechanically, with no reviewer agents.
  Its script contains no `reviewer` (`62a6e01b:536`). Only `review all` and L10's critique had
  reviewers.
- **`review all`** (`62a6e01b:1474`): 9 fixes, 2 `Later`, 1 question to the owner (shared recorder),
  and 1 rejected, the `225962db54` body.

### 2.3 chat-layout

- **The decision** (`6aa3deb5:34853`): 7 fixes, 2 `Later`, 1 question (where jobs live).
- **Rejected 1:** "the docs came a commit after the code".

### 2.4 rules-traits

- **L2** (`a60c5e8e:710`, `:776`): the fix pass at `:827`, 2 owner questions, 1 rejected (the
  `Debug:` line came from another branch).
- **L3** (`:1162`, `:1214`): the owner's "apply all" (`:1223`), 2 owner questions, 0 rejected.
- **`review all`** (`:1370`, `:1391`, `:1447`): 8 fixes, 7 `Later`, 2 rejected.

## 3. Every rejection, with reason class and the rule its finding cited

Classes: A rule does not apply here · B reviewer misread the code · C duplicate or already decided ·
D two rules pull apart · E stale rule · F owner's word · G speculative or not worth it · H other: a
pushed commit is never amended (the history.md "Other" group).

| # | Lab, event | Finding (≤25 words) | Class | Rule or file cited (reviewer report) |
|---|---|---|---|---|
| R01 | sl L2.2 | L2.2 body states tests "seen failing" with no command | H | `commit-scope.md › body-says-what-and-why` (`494d4f1f:11403`) |
| R02 | sl L2.2 | rename variable `importPrices` | G | `variable-named-after-the-span` (`494d4f1f:11431`) |
| R03 | sl L2.2 | 2 000-character cut as a `Context.Reference` | G | `setting-by-who-knows-it` (`494d4f1f:11431`) |
| R04 | sl L2.2 | 5-minute cache comment stated twice | G | `comment-says-why` (`494d4f1f:11389`) |
| R05 | sl L5 Shape v2 | read active Runs whole instead of a `count` | D | `repositories.md › filter-in-the-where` against `one-shape-per-entity` and `rows-through-row-codec` (`cfb61dd1:1007`, `:1037`) |
| R06 | sl rename | old name in the closed ddd-structure `lab.md` | A | none (Hunt) (`cfb61dd1:1406`) |
| R07a | sl rename | body says "no behaviour changes", but span names changed | H | `body-says-what-and-why` (`cfb61dd1:1428`) |
| R07b | sl rename | body lists the test before the code | H | `one-change-per-commit` (reading order) (`cfb61dd1:1440`) |
| R08 | sl L5 Shape v3 | Design: call the wrapped layer plain `layer` | F | `layers.md` (the owner chose `layerWithLimits`, `cfb61dd1:1621`) |
| R09 | sl L5.1 | wrapper tests not one `describe` per method | A | `test-writing.md › test-file-reads-top-down` (`cfb61dd1:3214`) |
| R10 | sl L5.1 | one helper for `ask` and `retry` | G | none (Design, "Speculative") (`cfb61dd1:3252`) |
| R11 | sl L5.1 | limit value set, `_ENABLED` forgotten: limit silently off | F | none (Hunt). The owner: "If enabled not provided or false this is ok" (`cfb61dd1:3285`, `:3370`) |
| R12 | sl L6/L7 Shape | one shared "below limit" predicate | G | `effect/callbacks.md › one-frame-takes-the-step` (`cfb61dd1:4669`) |
| R13 | sl L6/L7 code | shared predicate and shared toggle | C (a `Later` line was already open) | `minimal.md › what-still-goes`, `one-definition-per-fact`; `one-frame-takes-the-step` (`cfb61dd1:5284`, `:5301`) |
| R14 | sl L7 code | move the budget error beside its term | D | `error-classes.md › errors-flat-and-declared`, against `module-entries` (`cfb61dd1:5301`, `:5530`) |
| R15 | sl L6 code | rename `getCurrent` | A (the neighbour has the same name) | naming question "says what it returns" (`cfb61dd1:5409`) |
| R16 | sl `review all` | stuck queued Runs fill the Runs limit | F ("We will solve it, deffer for now") | `writes-and-sends.md` (`cfb61dd1:6093`) |
| R17 | sl `review all` | `ensureBelow` and `ensureBelowBudget` are one check twice | C | `one-frame-takes-the-step` (`cfb61dd1:6032`) |
| R18 | sl L8 Shape | budget error into its term folder (again) | C | `errors-flat-and-declared` (`cfb61dd1:6922`) |
| R19 | sl L8 Shape | `UserSecret` as its own model | G | none (Design, "Speculative") (`cfb61dd1:6970`) |
| R20 | sl L8.1 | `typeof import('…/run-policy')` passes Biome | A (types only, loads nothing) | none (Hunt) (`cfb61dd1:7548`) |
| R21 | sl L8.1 | two facts in the body with no command | H | `body-says-what-and-why` (`cfb61dd1:7487`) |
| R22 | sl L9.1 | `selectOne` means "first in order" only in usage | F (+ a `Later` line for `naming-verbs.md`) | `name-and-body` question 2 (`cfb61dd1:7693`) |
| R23 | sl L9.1 | rename `SelectOptionsOf` → `SelectOrderOf` | F | `name-and-body` question 3 (`cfb61dd1:7693`) |
| R24 | sl L9.1 | body omits the paths of four tests and `lab.md` | H | `one-change-per-commit` (`cfb61dd1:7711`) |
| R25 | test-org | `225962db54` body: "40 of its 40 lines" with no command | H | `body-says-what-and-why` (`62a6e01b:1414`) |
| R26 | chat-layout | docs updated a commit after the code | H | `.claude/CLAUDE.md` "update docs in the commit"; `one-change-per-commit` (`6aa3deb5:34820`) |
| R27 | rules-traits L2 | `Debug:` line in `.claude/CLAUDE.md` changed | A (it came from `feat/alchemy-move`) | `.claude/CLAUDE.md` (`a60c5e8e:694`, `:710`) |
| R28 | rules-traits all | `runtime/CLAUDE.md` cites line ranges of a vendored tree | A (not this branch's file) | `workflow/claude-md.md` (`a60c5e8e:1353`, `:1370`) |
| R29 | rules-traits all | a `ChatError` raised as a defect keeps its wrapper | G (no current path fails so) | none (Hunt) (`a60c5e8e:1384`, `:1391`) |

### Reasons, chat record against history.md

| Class | Chat, 4 labs (30) | history.md (121) |
|---|---|---|
| A rule does not apply here | 6 | 50 |
| B reviewer misread / refuted by a run | **0** | 28 |
| C duplicate / already decided | 3 | 13 |
| D two rules pull apart | 2 | 5 |
| E stale rule | 0 | 0 |
| F owner's word | 5 | 5 |
| G speculative / not worth it | 7 | 6 |
| H pushed commit never amended | 7 | 10 |
| other: premature | 0 | 4 |

**ddd-structure, named in chat but not classified per item** (about 15). Examples:
- a guard for `queues/index.ts` the owner forbade (`494d4f1f:22993`);
- a 98-character body line, under the no-amend rule (`:24043`);
- a narrow parameter type that tsc refused with TS2345 (`:24043`): the one B-like case;
- `USER_ALLOWANCE_*` keys already decided (`:25336`).

## 4. Which rule files draw the rejected findings

Chat record, 30 rejections:

| Rule (file › id) | Rejected | Pattern |
|---|---|---|
| `workflow/commit-scope.md` (`body-says-what-and-why` 5, `one-change-per-commit` 2, one with `.claude/CLAUDE.md`) | **7** | All against pushed commits (class H). The same finding class went to `Later` 3 more times (L3.1, L4.1, L5.1). |
| `effect/callbacks.md › one-frame-takes-the-step` (with `minimal.md › what-still-goes`, `one-definition-per-fact`) | **3** | One finding, raised at L6/L7 Shape, L7 code and `review all`, rejected each time |
| `effect/error-classes.md › errors-flat-and-declared` | **2** | One finding, raised twice (L7 code, L8 Shape). It pulls against `module-entries`. |
| `design/name-and-body.md` (questions 2, 3) and naming | 3 | The owner had named the thing (R22, R23); the neighbour has the same name (R15) |
| `drizzle/repositories.md › filter-in-the-where` | 1 | D, against `one-shape-per-entity` |
| `effect/test-writing.md › test-file-reads-top-down` | 1 | A |
| `variable-named-after-the-span`, `setting-by-who-knows-it`, `comment-says-why` | 1 each | G at L2.2 |
| `design/writes-and-sends.md`, `workflow/claude-md.md`, `.claude/CLAUDE.md` | 1 each | F, A, A |
| no rule cited (Hunt or Design) | 7 | R06, R10, R11, R19, R20, R29, and R27 named only the file |

- **Recurrence.** 5 of the 25 spend-limits rejections (R13, R17, R18, and R12 as the first) repeat
  a finding already rejected in the same lab. The briefs did not carry earlier rejections. The
  assistant later proposed exactly that: "every brief carries … decided and rejected findings"
  (`494d4f1f:26762`, ≤25 words).
- **Commit bodies are the busiest point.** `body-says-what-and-why` findings against pushed bodies
  came up in at least 7 of the 9 spend-limits code reviews: rejected 4 times, sent to `Later` 3 times.
  ddd-structure shows them at L1, L2, L7 and L9 (`494d4f1f:18710`, `:19231`, `:21960`, `:24043`).

## 5. Questions to the owner and the owner's corrections

From `python3 -I <tmp>/qo.py`. Compaction summaries and command echoes are excluded.

| Lab | Assistant lines ending "?" | of them numbered (`1. …?`) | `AskUserQuestion` | Owner messages | Regex match (rule/style words) | Read by hand: points at a rule | Read by hand: points at code style, a neighbour or an idiom |
|---|---|---|---|---|---|---|---|
| spend-limits L2–L9 | 132 | 79 | 0 | 153 | 36 | 6 | 17 |
| ddd-structure | 136 | 119 | 0 | 163 | 46 | not read | not read |
| test-organisation | 12 | 11 | 0 | 12 | 3 | 1 | 0 |
| chat-layout | 8 | 8 | 0 | 15 | 2 | 1 | 1 |
| rules-traits | 16 | 13 | 0 | 18 | 4 | 0 (the 4 are the request itself) | 0 |

- **Rule pointers in spend-limits:**
  - `494d4f1f:10841`, a new commit rule;
  - `:11878`, "Business logic … should not be used inside base service";
  - `:15410`, a rule's applicability;
  - `cfb61dd1:733`, "fix ittt", after the agent named a rule's two readings (found by reading; the regex missed it);
  - `cfb61dd1:3285`, "Where is source of this rules? … Is it effect default rule?";
  - `cfb61dd1:7901`, a test-rule change.
- **Style and neighbour pointers in spend-limits**, for example:
  - `494d4f1f:11590` "why not use create?";
  - `:12211` "only when i referenced … chat.service.ts";
  - `cfb61dd1:198` "use Effect tool like fromOption?";
  - `cfb61dd1:1711` "same trick … layerWithLimit".
- **No `AskUserQuestion`.** No in-scope session calls it. In all 37 main files only `82831787`
  (alchemy-move) has one, per `agents.py`.

## 6. Does the chat record change history.md's picture?

1. **The rejected counts.** "Unknown" becomes 30, plus about 15 in ddd-structure. Spend-limits
   rejects about one code finding in four (20 of 84), as L1 did (18 of 64). The three smaller labs
   reject far fewer: 1 of 10, 1 of 8 and 3 of about 29.
2. **The reasons shift.**
   - "Reviewer misread" falls from 23% to 0. A guess, unverified: the lab rule "a claimed bug is
     rejected only by a run" (quoted at `494d4f1f:26032`) and reviewers who now show runs.
   - "Rule does not apply here" falls from 41% to 20%.
   - Classes H, F and C together make 15 of 30. These are rejections that no reviewer could avoid by
     reading the code better. They need either the earlier decision or the owner's word in the
     brief, or a rule that says what to do about a pushed commit.
3. **The two lines that pull apart are unchanged.** `body-says-what-and-why` against "a pushed
   commit is never amended" is still the single largest source. It is also handled two ways
   (rejected or `Later`), so an implementer and a reviewer reading the same lines reach different
   answers. That is the lab goal's failure case.
4. **Repeats show a gap in the review step,** not in a rule: five rejections re-reject a finding
   already rejected in the same lab.

## Unverified

- **Classes are my reading** of each message's reason, as in history.md. Nobody rechecked them.
- **"Reported" counts are a script estimate.** `revs.py` counts top-level bullets with a path, an id
  or a severity word, and it overcounts reports whose "checked, none" section has another heading.
- **Fixed counts are items as the assistant grouped them,** not reviewer findings. Some carry "~".
  Shape-review fixes at L4 and L6/L7 are taken from summaries ("about 30 findings").
- **ddd-structure is counted only roughly** (about 15 rejected). Its fixed, `Later` and owner
  columns were not tallied.
- **Rejections inside `Workflow` subagents** are outside the main session. The test-organisation
  L1–L9 run and any review inside L10's critique workflow are not counted, and subagent
  transcripts were not read.
- **Owner corrections were read by hand** only among the regex matches, plus one found in passing.
  Corrections in other words (for example "Inline. it inside …", "put ChatMessager") are not counted.
- **R08 and R19:** the Design v3 report behind R08 was not found by `cite.py`, so its rule is
  inferred from the decision text.
- **"Misread fell because of the run rule"** is a guess.
