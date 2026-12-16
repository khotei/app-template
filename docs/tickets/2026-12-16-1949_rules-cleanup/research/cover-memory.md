# Cover: the session memory against the basis

Lab `rules-cleanup`, L1. Researcher, 2026-12-16. Read-only in the tree and in the memory folder;
this file is the only write. A proposal per unit; the owner decides.

Source: `/Users/v/.claude/projects/-Users-v-lab-app-template/memory/` (paths below are relative to
it). Read whole with `cat -n` over every file. **The folder holds 38 files today, not 40:** 37
topic files and `MEMORY.md`. The research counted 39 topics (`roadmap-memory.md:5`); since then
`explicit-model-for-typed-agents.md` and `library-claims-at-their-source.md` were removed (absent
from `ls`, and from `MEMORY.md`, which has 37 lines). Both still sit in the index this session
received at its start, so they are covered at the end of the table (U55, U56).

Basis read whole: the five `basis-*.md` of the audit folder. Short names below: DS
design-structure, DR design-roles-naming, EC effect-core, TD tests-drizzle-alchemy, WF workflow.

What the measurement says about this source (`research/verified.md:24-27,189,193-198`): no
implementer, reviewer or shaper of 295 read a memory topic file; only the `MEMORY.md` line
arrives. The costliest dispute (C01, 207k main-session output tokens, 47 owner messages,
`verify-tr-disputes.md:58`) turned on `minimal-means-simple-not-short`, whose index line every
writer held while `design/minimal.md:12` still said "less code". So each memory that binds code
gets a basis rule or a `CLAUDE.md` line below, and none is left as a memory.

**Result: 56 units.** covered 10, widen 8 (6 clauses), new rule 1, project fact 5 (4 lines),
human only 2, process 25, cut 5. Of the 56, 20 bind code; 36 bind the lab, the main session's
talk, a machine or remote fact, or finished work.

## 1. Every unit

`what it binds`: code · lab (the lab's process or an agent file) · talk (the main session with the
owner) · fact (a machine or an external resource) · done (finished work) · open (open work).

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| U1 `app-run-modes-decisions.md:8` dev reload near 0.35 s, measured before and after imports added to a process entry | code | project fact -> `apps/CLAUDE.md` | line in §3 | Owner's goal 2026-12-08; a number of this app, so no rule. The processes' entries live in `apps/` |
| U2 `app-run-modes-decisions.md:10` "Prefer Bun or Effect tools over `node:` modules" | code | project fact -> `.claude/CLAUDE.md` | one line with U41 (§3) | Owner 2026-12-08. House choice of runtime and library, no basis rule holds it |
| U3 `app-run-modes-decisions.md:10` "ready utilities over hand-written code" | code | covered | EC `effect-module-for-the-shape` ("it calls that module, never a hand-written equivalent") | Outside Effect, EC `new-abstraction-copies-its-precedent` takes the rest |
| U4 `approval-gate-purpose.md:8` the owner reads each step to strip weak decisions; weigh a process change by that | lab | process | lab skill (rail 5, `OWNER` round) | For `lab-team-harness`. Owner 2026-10-29 |
| U5 `architecture-goal-decades.md:11-19` the owner's goal, quoted, and its Why | talk | human only | `docs/knowledge/decisions.md` opening | "it should build flexible system robust to changes bugs … know in which box should leave code and how compose and extend it" (2026-12-14). Dead links `[[composition-over-folding]]`, `[[code-not-prose]]` drop |
| U6 `architecture-goal-decades.md:21-22` a design names, per kind of code, its box, imports, callers, way to extend | code | covered (combination of 4) | DS `files-sit-with-what-changes-with-them` (box), DS `dependencies-point-one-way` (imports), DS `wrap-or-compose-by-who-needs-it` (extension), DR `name-carries-its-role` (suffix) | Writing these four into a Shape's answer is the shaper's format: process, for `lab-team-harness` |
| U7 `architecture-goal-decades.md:22-24` DDD written in Effect's forms; Effect's idiom wins where they differ | code | project fact -> `.claude/CLAUDE.md` | line in §3 | Owner: "don't forget that we in Effect world/architecture/design when will model DDD". No basis rule says which side yields between a DDD habit and an idiom |
| U8 `architecture-rules-not-biome.md:8` s1 a new architecture constraint is a rule held by review, never a new Biome or GritQL guard | code (the checks' config) | widen | WF `lesson-replaces-a-line` (clause W3, §2) | Owner 2026-12-15; also `decisions.md:1905-1907`. One clause with U35 and U48 |
| U9 `architecture-rules-not-biome.md:8` s2 "`decisions.md` still names Biome until … `bun-lint` rewrites it" | — | cut | — | Stale: `decisions.md:1905-1907` already reads "not a new Biome or GritQL guard (the owner, 2026-12-15)" (`grep -n 'Biome or GritQL'`) |
| U10 `ask-only-critical.md:8` act on reversible work, ask only for what is hard to undo or others see | talk | process | lab skill rail 8 (`SKILL.md:58`), micro (`:80-81`) | Conflict C1, §5. Owner 2026-11-18: "why u still ask me git push?" |
| U11 `bun-lint-ticket.md:8` no oxlint interim; do not propose it | open | cut | — | Cut once roadmap 38 strikes option C (`roadmap.md:485`, still there: `grep -n oxlint`), as the memory itself asks (merged.md A34). **Order matters:** the owner's word sits only in commit `9135a5a6bd`, which no branch holds (`git branch -a --contains` prints nothing) and whose text the squash `e059c1c526` dropped (`grep -i oxlint` on its body: none). Strike the roadmap line first |
| U12 `collect-upstream-issues.md:8` upstream issues collected as Later lines, filed after one pass | lab | process | lab skill (`Later`) | Owner 2026-11-30: "many turn out to be ours" |
| U13 `cross-audit-before-planning.md:8` audits by topic cross-read, merged, before any plan | lab | process | lab skill (learn step) | Owner 2026-11-17; this lab applied it |
| U14 `decisions-are-situational.md:8-11,21-23` a decision, stop pair or memory is a precedent, never decides alone; answer "why" from the code and the task | talk, lab | process | `reviewer.md:55`, `shaper.md:22`, the main session | Conflict C3. Its binding half is now the cascade itself (L0.8: `docs/knowledge/` binds no agent, `lab.md:202-208`) |
| U15 `decisions-are-situational.md:11-13` an override becomes no rule by default; a rule is proposed at close, on the owner's word | lab | covered | WF `lesson-replaces-a-line` ("on the owner's OK, it edits a rule") | Writing it into the lab's Knowledge first is the lab's process |
| U16 `decisions-are-situational.md:23-24` do not restore what the owner cut | lab | process | this lab | Transient: holds while the cut runs |
| U17 `define-concepts-precisely.md:8` a term's meaning checked at a primary source, given at first use | talk | process | main session; `researcher.md` | Owner 2026-11-07. Close to WF `claim-only-what-was-seen`, but its Subject is a statement of fact, not a term's meaning |
| U18 `design-hierarchy-and-reach.md:8` each screen ranks its elements; controls sit on their object, in reach | code (UI) | new rule | draft `screen-ranks-its-elements` (§2) | No basis group covers a user interface. Owner 2026-11-28. Question Q2 |
| U19 `design-hierarchy-and-reach.md:8` "check with a blurred screenshot" | lab | process | the UI step's check | A way to verify, not a requirement |
| U20 `desk-panel-repo.md:8` a sibling repository, no remote, ask before creating one | fact | process (main session; stays a memory) | — | Binds no code here. The index line carries the whole requirement. Question Q3 |
| U21 `effect-structure-todo.md:8` a shared protocol package for the web, deferred | open | cut | — | Moves to `roadmap.md › Ideas to weigh` (L6); open work lives in the roadmap (`roadmap.md:7`). "Show a plan and wait" is the lab's rule for any reversal |
| U22 `everything-provisioned-automatically.md:8` every resource declared in the Alchemy stack; a hand step is a deviation with its cost | code | project fact -> `.claude/CLAUDE.md` | line in §3 | Root, not `runtime/CLAUDE.md`: a plan proposes a hand step before it touches `runtime/` (the root loads always, a workspace's only when a file there is touched) |
| U23 `experiments-as-draft-prs.md:8` a spike's draft PR opened unasked; merge waits | talk | process | lab skill rail 8; `settings.json:88` ask on `gh pr create*` | Conflict C4 |
| U24 `flatten-effect-chains.md:8` no test covers the one throw in a repository | open | cut | — | Moves to roadmap 16 `shared-files` (L6). Still live: `kernel/data/file/file.repository.ts:23` `Option.getOrThrowWith` |
| U25 `keep-monorepo-setup-branch.md:11-17` never delete `chore/monorepo-setup` | fact | process (main session; stays a memory) | — | `git for-each-ref` shows `origin/chore/monorepo-setup`. Owner 2026-12-10. Q3 |
| U26 `local-machine-state.md:8` `~/.zshrc` is a symlink; Docker Desktop is started by hand | fact | process (main session; stays a memory) | `.claude/CLAUDE.md` already says "`make test-e2e` (Docker running)" | Machine, not project. Q3 |
| U27 `minimal-means-simple-not-short.md:8` "minimal" is the easiest solution: few concepts, flat; never rank variants by line count | code | widen | DS `minimal-inside-each-unit` (clause W1) | Conflict C7. The costliest dispute (C01) was a choice between design variants, which the basis rule's Subject (a removal, fold or merge) does not reach |
| U28 `neighbour-before-signature.md:8` before a signature, find its neighbour or say what was searched | code | widen | DR `one-concept-one-form` (clause W2) | C15: the owner, "why you don't see it? only when i referenced @application/chat/services/chat.service.ts" (`verify-tr-disputes.md:72`) |
| U29 `neighbour-before-signature.md:8` show the `path:line` in a chat reply | talk | process | `stops.md` question 2 | The format of a reply |
| U30 `no-ask-list-commands-in-agents.md:8` never `git clean`, `git reset --hard`; restore by name; never edit the ask list | lab | process | the agent files, the workflow's shared brief constant | WF `one-home-per-fact` Applicability lets a brief repeat it as a second barrier; typed agents carry it (`implementer.md:50-51`, `researcher.md:15`, `shaper.md:27`) |
| U31 `no-commits-while-agents-run.md:11-15` no commit into a tree a workflow builds in | lab | process | lab skill | Dead link `[[hosting-direction-floci]]` drops |
| U32 `no-compile-time-tests.md:11-13` no case that only checks the compiler | code (tests) | covered | TD `test-checks-a-requirement` (Applicability: "A case that holds only compile-time type assertions checks the type checker") | Owner 2026-12-16: "I don't need in unit tests test only for tsc or any other trash" |
| U33 `no-compile-time-tests.md:18-19` a type's refusal is shown once by a probe, run and reverted, never kept | code | covered (combination of 2) | TD `test-checks-a-requirement` + WF `claim-only-what-was-seen` ("a probe seen refused") | — |
| U34 `no-compile-time-tests.md:18` a Shape's Examples and a brief never ask for one | lab | process | shaper, briefs | — |
| U35 `no-guards-for-unseen-harm.md:8` against a habit that cost nothing yet, a rule line, not a hook | lab, code | widen | WF `lesson-replaces-a-line` (clause W3) | Owner 2026-11-03: "i don't get such cases when agent delete code without verification asking"; C20: "Why this? if we could just write rules?" |
| U36 `no-tool-blocking.md:8` no hook, brief line or rule steers which built-in tool an agent uses | lab (instruction lines) | widen | WF `line-earns-its-place` (clause W4b) | Conflict C5. Owner 2026-11-04: "давай вообще уберем все, что связано с вот этой блокировкой" |
| U37 `one-commit-per-issue.md:8` a handed issue lands as one commit | code (history) | covered | WF `commit-is-one-whole-change` | — |
| U38 `one-commit-per-issue.md:8` its body ends `Closes #N` (`Refs #N` for a follow-up ordered apart) | code (history) | widen | WF `commit-message-shape` (clause W5) | No basis rule names the tracker's closing keyword |
| U39 `one-commit-per-issue.md:8` agents sharing a tree build issues one after another | lab | process | main session's orchestration | — |
| U40 `pr-comments-signed-claude.md:11-17` every comment opens `🤖 **Claude:**` | talk | process | main session | Conflict C9: Q1 |
| U41 `prefer-effect-native.md:8` the `effect`/`@effect` library first, cost stated; Drizzle stays | code | project fact -> `.claude/CLAUDE.md` | one line with U2 (§3) | Conflict C6. Owner 2026-10-17: "resolve it with native effect libs if you can" |
| U42 `push-each-commit-to-pr.md:8` push after each green commit once a PR exists | talk | process | main session | Owner 2026-11-28: "on each commit push to pr" |
| U43 `push-each-commit-to-pr.md:8` refresh the PR's How to read | code (record) | covered | WF `change-names-its-reading-order` ("refreshed on every push") | — |
| U44 `research-reads-page-images.md:11-15` web research reads a page's diagrams | lab | process | `researcher.md` (no image line: `grep -i image` finds none) | Owner 2026-12-15: "they explain well too" |
| U45 `reviewer-briefs-carry-safety.md:8-10` every brief carries the no-destroy and no-secret lines | lab | process | `reviewer.md` body (A28), the workflow constant | `reviewer.md` holds none (`grep -n 'git clean\|reset --hard\|secret\|\.env'` over the agents: implementer, researcher, shaper only). See defect D4 |
| U46 `rules-are-decisions-not-facts.md:8` name the line the owner's direction changes and its cost, then build; object only with a run | lab, code | covered (combination of 2) | DS `two-rules-pull-apart` (Applicability: "An explicit instruction of the code's owner is no rule. It stands, and the rule it bends is named with its cost") + WF `claim-only-what-was-seen` ("settled by making the observation, never by argument") | — |
| U47 `rules-are-decisions-not-facts.md:10` after "ok", restate the part that departs from the owner's words | talk | process | main session | Said nowhere else |
| U48 `shape-over-size.md:8` no new check, hook or lesson about size | lab | covered (once W3 is added) | WF `lesson-replaces-a-line` + W3 | Owner 2026-12-16: "shape better then size" |
| U49 `shape-over-size.md:8` a size-only review finding is dropped or one line, never a fix round or a Later line | lab | process | `reviewer.md`, lab skill Review | The basis has no field for a finding's severity (DS §6 item 7). The code half is DS `minimal-inside-each-unit` ("A count of lines … is never the reason for a removal") |
| U50 `spend-limits-merged.md:11-15` PR #124 merged; three lessons declined; branch kept | done | cut | — | False today: `git for-each-ref` lists no `feat/spend-limits`. The declined lessons are one situation's word (`decisions-are-situational`) and live in that lab's record |
| U51 `token-cuts-threshold.md:8` cut lines for tokens only when it saves ~20% of the load, measured | lab (instruction lines) | widen | WF `line-earns-its-place` (clause W4a) | Conflict C8 |
| U52 `ui-trends-2027-research.md:8-14` web research for the chat UI | open | human only | roadmap 7 `web-app` or `docs/research/` | A reference for one ticket |
| U53 `workflow-briefs-quote-owner.md:8` open each workflow brief with the owner's words, dated | lab | process | main session's workflow briefs | This run's brief follows it |
| U54 `MEMORY.md:1-37` the index | lab | process | — | The one memory text every agent holds (2,732 loads, `verify-tr-reads.md:40`). Rebuilt after the cuts so that each line left carries its whole requirement |
| U55 (removed) `explicit-model-for-typed-agents` model and effort passed on every typed spawn | lab | covered | WF `effort-follows-the-risk` ("both are set on every start") | File gone; the basis's own derivation still cites it as a reason (`basis-workflow.md:516`), defect D6 |
| U56 (removed) `library-claims-at-their-source` a library claim is checked in its source, "not at our call of it" | code | widen | EC `library-api-checked-at-its-source` (clause W6) | From the index line received at this session's start and `roadmap-memory.md:185`. Its other half ("a fact a delete or reverse rests on goes to a researcher first") is process |

Counts: covered 10 (U3, U6, U15, U32, U33, U37, U43, U46, U48, U55); widen 8 (U8, U27, U28, U35,
U36, U38, U51, U56); new rule 1 (U18); project fact 5 (U1, U2, U7, U22, U41); human only 2 (U5,
U52); process 25; cut 5 (U9, U11, U21, U24, U50). Total 56.

## 2. Drafted clauses and the one rule

### W1 · DS `minimal-inside-each-unit` (U27)
- **Subject, add:** "and a choice between variants of one design".
- **Requirement, add:** "Between variants, the minimal one has the fewest concepts and library
  functions, the flattest nesting and each step's input in plain sight, and it removes a
  complication's cause rather than moving it. A count of lines never ranks variants, and a
  longer but plainer form is no cost."
- From `minimal-means-simple-not-short.md:8`. The owner, 2026-11-23: "when I meant minimal code in
  rules, I meant not about amount of code, I meant simple as easy solution"; and in C01,
  2026-12-16: "Make simplies and minimal verions of it. There a lot of questions for this simple
  things." (`verify-tr-disputes.md:58`).
- Why a widening: today's Subject reaches a removal, a fold or a merge; C01 was a shaper ranking
  slots, a dispatcher and a plain count, a choice no basis rule judges.

### W2 · DR `one-concept-one-form` (U28)
- **Requirement, add:** "Before a new name or signature is written, the neighbours of its kind
  are found (the same verb in its module, the library's module for its value); where none exists,
  the search that found none is named with the change."
- From `neighbour-before-signature.md:8`; dispute C15. The rule already asks to "take the form
  its neighbours have"; C15 broke on not looking, which a reviewer can check only if the change
  names what it found.

### W3 · WF `lesson-replaces-a-line` (U8, U35, U48)
- **Subject, add:** "and a new constraint on how code is built".
- **Requirement, add:** "It becomes a line of a rule held by review, never a new hook, lint rule
  or check script. Against a habit that has already cost work, a mechanism may be offered as a
  separate option, with its cost (its code, its review rounds, a check that fails closed). No
  lesson, check or hook is about size alone (a line's width, a count of lines)."
- From `architecture-rules-not-biome.md:8` (owner 2026-12-15), `no-guards-for-unseen-harm.md:8`
  (owner 2026-11-03), `shape-over-size.md:8` (owner 2026-12-16).
- Note: this is house policy, the layer WF itself finds missing (`basis-workflow.md:553-556`). It
  leaves WF `check-change-seen-failing` standing for the checks that exist.

### W4 · WF `line-earns-its-place`, Applicability (U51, U36)
- **(a) add:** "A line that passes is cut to save load only when the cut saves at least a fifth
  of the load it targets, measured before and after; a cut for correctness or for one home per
  fact is judged on that alone."
- **(b) add:** "No line refuses or steers which built-in tool an agent uses (a shell command
  against the harness's own read or search). A limit against exposing a secret or destroying work
  is no such steer, and a role's denied tools sit in its definition."
- (a) from `token-cuts-threshold.md:8`; (b) from `no-tool-blocking.md:8`, owner 2026-11-04.
- (b)'s second sentence is what ends conflict C5 (merged.md RM11: "The safety line picks no
  built-in tool").

### W5 · WF `commit-message-shape`, Applicability (U38)
- **add:** "A change made for a tracker issue the owner hands over ends its body, before any
  trailers, with `Closes #<n>`, or `Refs #<n>` for a follow-up the owner orders apart."
- From `one-commit-per-issue.md:8`. It is GitHub's closing keyword, so it fits this GitHub-and-
  gitmoji idiom, not a principle.

### W6 · EC `library-api-checked-at-its-source` (U56)
- **Requirement, add:** "The project's own call of the API is no evidence of what it does."
- From the removed `library-claims-at-their-source` (index line at session start; the audit's
  quote, `roadmap-memory.md:185`: "checked at the library's own source in repos/"). TD
  `library-facts-from-the-pinned-version` states the same requirement (defect D5); the clause goes
  to whichever of the two survives the cross-group merge.

### New rule · `screen-ranks-its-elements` (U18)
- **Layer:** principle.
- **Subject:** a screen of a user interface, each container on it, and its controls.
- **Requirement:** its elements are ranked, one lead, its supports and the quiet rest, so the eye
  meets them in that order and nothing competes with the lead; a control sits on the object it
  acts on, where a pointer or a thumb reaches it (on a phone, the lower third).
- **Applicability:** every screen drawn or themed. A look (colour, material, radius) does not
  meet it alone. A control that acts on the whole screen sits where the platform's convention
  puts it.
- **Purpose:** the reader finds what the screen is for first, and the next action sits where the
  hand already is.
- Example: `a chat: the conversation leads, the composer supports it at the bottom, the history
  list stays quiet`.
- **Why no combination yields it:** the five bases cover code structure, roles, Effect, tests and
  data, and the workflow; none has a Subject on a user interface. `grep -i -E 'screen|user
  interface|\bUI\b'` over section 1 of each finds three hits, none a rule on screens: a module
  entry a user interface reads (DS `entry-per-kind-of-reader`), the gitmoji table's `:lipstick:`
  row, and screenshots in a PR's reviewer block.
- Reluctance: `apps/web` is one page today (roadmap 7). See Q2.

## 3. Project-fact lines (as they would stand)

- `.claude/CLAUDE.md` (U2, U41): "For a capability, a module of `effect` or `@effect/*` comes
  first, then Bun's, before a `node:` module or another library, even when heavier, with its cost
  stated; the data layer stays on Drizzle, and Effect SQL is raised only in the side-by-side
  comparison the owner asked for."
- `.claude/CLAUDE.md` (U7): "Domain-driven design here is written in Effect's forms: a service is
  a `Context.Service` with its `Layer`, an error a tagged error, a model a `Schema` or
  `Model.Class`; where a DDD habit and Effect's idiom differ, Effect's idiom holds."
- `.claude/CLAUDE.md` (U22): "Every resource the app uses is declared in the Alchemy stack in
  `runtime/` and created by it, for a tree's stage, the e2e run and a deploy; a hand step or
  hand-written provisioning glue is a deviation that the design names with its cost."
- `apps/CLAUDE.md` (U1): "A change that adds imports to a process's entry measures dev reload (a
  save to a visible change under `make app-start`) before and after: it stays near 0.35 s, and a
  rise of 0.15 s stops the change (importing `@alchemy.run/aws` whole added about 1 s)."
- **Room:** `.claude/CLAUDE.md` is 40 lines (`wc -l`), WF `instruction-file-within-its-limit`'s
  ceiling, so three more lines displace three. Its links into `docs/knowledge/` bind nobody after
  L0.8 (`lab.md:202-208`), which is where L5 can make room. See defect D2.

## 4. Defects of the basis this source shows

- **D1. DS `minimal-inside-each-unit` misses the case that cost most.** Its Subject is a
  simplification, a removal, a fold or a merge. C01 (207k tokens) was a choice between design
  variants, and the owner's word on it ("simple as easy solution", 2026-11-23; "Make simplies and
  minimal verions", 2026-12-16) is in no basis rule. W1 closes it.
- **D2. The cascade's third layer collides with WF `instruction-file-within-its-limit`.** L0.8
  sends every project fact an agent needs into a `CLAUDE.md`; the root one is at 40 of 40 lines,
  so each fact rehoused there (four from this source alone) needs a line cut.
- **D3. No home for a standing instruction to the main session.** 25 of 56 units bind the main
  session or the lab, at an action, not at a file. The basis WF says process rules "need an
  always-loaded set" (`basis-workflow.md:545-548`); the cascade names a rule or a `CLAUDE.md`. The
  memory index is, measured, the one always-loaded text of this kind (`verify-tr-reads.md:40`).
  The fate list has no "stays a memory" either; U20, U25 and U26 need one (Q3).
- **D4. WF `one-home-per-fact`'s safety clause rests on a home that is missing.** Its
  Applicability lets a brief repeat a safety limit "while its home holds it too", and its own
  pairwise check cites `reviewer-briefs-carry-safety` (`basis-workflow.md:360`). The reviewer's
  definition holds none of those lines (grep above), so the condition fails for the agent the
  memory was written for, until A28 puts them into `reviewer.md`.
- **D5. One requirement in two groups.** EC `library-api-checked-at-its-source` and TD
  `library-facts-from-the-pinned-version` both state "a library's API is checked in the pinned
  source, never from memory"; TD's own §6 item 4 lists the pair. W6 must go to one of them.
- **D6. A derivation rests on a removed memory.** `basis-workflow.md:514-516` keeps
  `effort-follows-the-risk` because "memory explicit-model-for-typed-agents asks that model and
  effort be set on every start". That file is gone; the requirement still stands in
  `toolkit.md › agent-model-fits-the-task`, which is the reason to cite.
- **D7. No rule for a user interface.** The only standing line on UI is the memory
  `design-hierarchy-and-reach`; no basis group has the Subject (§2, new rule).

## 5. The nine conflicts, and the side the owner's most recent word takes

The nine are the `conflict` verdicts of `roadmap-memory.md` part B (counted at `:258`); dates
from the memory text, `git blame` and `git show -s`.

| # | memory | against | the owner's most recent word | side |
|---|---|---|---|---|
| C1 | `ask-only-critical` (2026-11-04, 11-18) | `SKILL.md:80-81` micro "wait for the go"; `:58` rail 8 | the micro text in `e059c1c526`, merged on the owner's "merge" 2026-12-16; the memory's quote 2026-11-18 | both, by subject: commands, local git and a working branch's push act unasked; a plan of a change waits for the go (matrix: sharpen with that boundary) |
| C2 | `bun-lint-ticket` | `roadmap.md:485` "until then oxlint" | `9135a5a6bd` 2026-12-16 16:32, `Decision:` "oxlint between is not taken" | memory; strike the roadmap line before cutting the memory (U11) |
| C3 | `decisions-are-situational` | `reviewer.md:55` "re-opened only on real friction"; `decisions.md:3` | the owner 2026-12-16 (C21) and L0.8 2026-12-16: `docs/knowledge/` binds no agent | memory; `reviewer.md:55` scopes a decision to its flow (merged.md T-C12) |
| C4 | `experiments-as-draft-prs` (2026-11-24) | `ask-only-critical` "ask for opening a PR" (2026-11-18); rail 8 | 2026-11-24, later and narrower | draft PRs of a spike, unasked; `settings.json:88` still prompts on `gh pr create*`, the owner's own gate (A37) |
| C5 | `no-tool-blocking` (2026-11-04) | `reviewer-briefs-carry-safety` "never a recursive grep" (incidents 2026-12-02, 12-03) | the incidents, newer | safety, worded as a secrets limit, not a tool choice (W4b, RM11) |
| C6 | `prefer-effect-native` "do not re-propose Effect SQL" | `roadmap.md:1384-1385` "wants two versions built side by side" | the roadmap line, trial of 2026-11-23, committed 2026-11-24 (`02629d1107`); the memory's general word is 2026-10-17 | roadmap: no unasked proposal, the comparison on the owner's word (the U41 line says so) |
| C7 | `minimal-means-simple-not-short` | `design/minimal.md:12` "less code in each unit" (`git blame`: 2026-12-11) | 2026-12-16, C01 "Make simplies and minimal verions"; the quote of 2026-11-23 | memory (W1; merged.md A10) |
| C8 | `token-cuts-threshold` | `claude-md.md` "When in doubt, cut." | L0.7 2026-12-16: cut what serves neither the goal nor the cascade | both, by subject: a cut for worth follows L0.7, which the memory exempts; a cut for tokens takes the threshold (W4a). WF already drops "When in doubt, cut" (`basis-workflow.md:464-465`) |
| C9 | `pr-comments-signed-claude` | the owner's global style "Без эмодзи." | 2026-11-24, "Leave comments as claude, not me": the emoji was the agent's choice | not settled: Q1 |

Related, not counted among the nine: `architecture-rules-not-biome` against the roadmap's Later
lines that offer a Biome ban (`roadmap.md:731-733,998-1001`); the owner's word of 2026-12-15
takes the memory's side (merged.md RM13).

## 6. Questions

- **Q1.** The `🤖 **Claude:**` prefix on GitHub comments goes against your "Без эмодзи"; your
  word of 2026-11-24 asked only that comments read as Claude's. I recommend keeping the prefix, as
  a marker for other readers on GitHub, outside the style that governs messages to you. Keep it?
- **Q2.** `design-hierarchy-and-reach` binds UI code, which no rule covers; `apps/web` is one page
  today. I recommend writing it now as the one UI rule `screen-ranks-its-elements`, loaded on the
  web's files, since a memory reaches no implementer. Write it now?
- **Q3.** Three facts bind only the main session: the sibling repository `desk-panel`, the kept
  branch `chore/monorepo-setup`, the machine's `~/.zshrc` and Docker. L0.8 names a rule or a
  `CLAUDE.md` as the agent's home. I recommend they stay in memory, each index line carrying the
  whole requirement, since they are no fact of this project's code. Keep them in memory?

## Unverified

- That the main session reads a topic file when its index line applies: `verified.md` measured
  subagents; 26 of 39 files went unread in the last 15 sessions of any kind.
- The dates of `prefer-effect-native`'s Drizzle exception and of `token-cuts-threshold`: their
  text carries none; the files' mtimes date from the audit of 2026-12-16.
- Whether `9135a5a6bd` survives `git gc`: it is reachable from no branch.
- No run shows an implementer and a reviewer derive U6, U33 and U46 alike from the combinations.
