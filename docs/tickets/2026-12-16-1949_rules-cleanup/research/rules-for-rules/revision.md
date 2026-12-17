# Revision of the L2 draft against the two critics

Read: every file under `apply-l2/`, both critics, the `[D]` lines of
`docs/tickets/2026-12-16-1949_rules-cleanup/lab.md` (tree at `fc554c4f7a`; a commit landed during
this run and moved the Notes 8 lines down, so `[D]` lines below are cited at that commit: cascade
`:293-298`, tie-break `:299-301`, docs `:314-320`, tiers `:324-329`, form on new code `:330-335`,
ends `:338-345`, one place `:351-363`, limits `:369-376`), the three replaced files, the lint,
`research/{tiers,format,cover-loading,cover-memory,readiness}.md`, both probes,
`research/consolidated/{allocation,always,principles-roles-naming,typescript,…}.md`.

CD = `critic-decisions.md`, CS = `critic-self.md`. "Set's" = the consolidated set is at fault,
listed for the step that installs it (L3), not fixed here.

| # | finding | outcome | set's fault |
|---|---|---|---|
| CD1, CS1 | tie-break lost "only one loss concrete → that rule" | **fixed**: step 3 restored; the order is now a first-yes numbered list; Tier "form: step 4" | — |
| CD2, CS2 | limits 40/80, "no room" | **fixed**: line 1 says 120 and 120 (`[D]` `:369-376`); the no-room paragraph is now "40 of 120"; `replaced.md` row 68 cites the `[D]` | — |
| CD3 | tier-sets Purpose contradicts its Requirement | **fixed**: Purpose rewritten (new code takes the rule's side where the code has not settled one; accepted code held for form only where it breaks from its neighbours) | — |
| CD4 | `lesson-replaces-a-line` missing | **fixed by widening, no new rule**: `difference-ends-in-rule-or-code` takes a lesson in its Subject, its third end replaces the corrected line and names it, every end that edits a rule is on the owner's word, and "no end is a new hook, lint rule or check script … nor one that counts a unit's lines" (memory clauses U8, U35, U48); `replaced.md` § "Also absorbed" maps each clause. Guess: the owner holds "no new guard" in every project; if not, it becomes a fact line | — |
| CD5 | "may be repeated" weakens "every brief carries the safety lines" | **rejected in part**: the carve-out stays (widened to an agent's definition): without it the agent files and briefs that repeat the no-destroy lines break `one-home-per-requirement` (basis: `research/basis-workflow.md` one-home-per-fact, Applicability). The requirement itself is process (`research/cover-memory.md` U45 routes it to `reviewer.md` and the workflow constant), and so is "a brief quotes the owner" (U53), which the revision cut from `one-home-per-requirement` as a second requirement | **yes**: the set has no rule home for process requirements (see CD6) |
| CD6 | process requirements P1-P10 left outside rules | — (the draft follows the later `[D]` `:351-356`, "everything should be in rules") | **yes**: `allocation.md:214` sends P1-P10 to agent files and the lab skill; under `[D]` `:351-363` they become rules with no scope, about 126 lines more in every session (`cover-loading.md:242`), the cost `cover-loading.md:399-401` gave for moving them out ("7 of 30 chat rejections cite them against pushed commits"). Needs the owner's pick of the two costs |
| CD7 | open work partly in `docs/knowledge/roadmap.md` | **rejected**: an open-work item is a record of work, which `one-home-per-requirement` says holds no requirement; `[D]` `:314-320` forbids resting a requirement on a link into `docs/knowledge/`, not writing work there; `roadmap.md:6-7` names itself the list of open work. Where it lives is fact line 4, which L6 can move without touching a rule | — |
| CD8 | anchors dropped the template's infrastructure | **fixed**: anchors outside a rule include "a unit of the project's infrastructure that a rule asks the project's instructions to name"; `replaced.md` row 16-18 | — |
| CD9 | lint lines `:47-48`, `:87` not listed | **fixed**: `claude-md-lines.md` lists `:20-21`, `:47-48`, `:87`, `:121` with the constants | — |
| CD10 | limit rule vs load-cut clause pull | **fixed**: limit rule "No line that earns its place is cut to bring a file within its limit"; `line-earns-its-place` "bringing a file within its limit is no such cut" | — |
| CD11 | "a check that refuses → fact line" vs "where a check prints the fix, no line" | **fixed**: the table row narrowed to a check "whose message does not print the fix"; former fact rows 3 (braces) and 4 (source path) cut, their messages print the fix (`markdownlint-cli2.mjs:87`, `:109`) | — |
| CD12, CS4 (set part) | `one-concept-one-form` "a neighbour that breaks a rule … is no precedent" vs tier-sets | — | **yes**: `principles-roles-naming.md:412-413`; `[D]` `:330-335` sides with tier-sets. Proposed: "breaks a strict rule of its kind" |
| CD13, CS4 (draft part) | "neighbour" in three senses | **fixed in the draft**: the tie-break's step 4 says "at least two agreeing neighbours (units of its kind beside it that met the same choice)", tier-sets' sense | **yes**: `one-concept-one-form`'s Subject (`principles-roles-naming.md:395-396`) defines it a third way |
| CD14 | tie-break and rules-agree both state how a pull is recorded and ended | **fixed**: both sentences cut; `difference-ends-in-rule-or-code` now takes "two rules in one case" in its Subject ("A pull of two rules ends only in their text"; open work until then), and it loads with no scope, where an implementer meets the pull | — |
| CD15 | tier-sets "the difference is recorded" duplicates | **fixed**: cut; the outvoted form clause is in the difference rule's Subject | — |
| CD16 | rules-agree "never by a rule's id" duplicates | **fixed**: cut | — |
| CD17 | layer table row "action no path matches → no scope" duplicates the loading rule | **fixed**: row cut | — |
| CD18 | example rule's "none where a check prints the fix" derived | **fixed**: Applicability cut; `replaced.md` row 33 "derived, not written" | — |
| CD19, CS6 | always.md prose outside the blocks | **fixed**: a `#` heading; preamble, "Derived", "Left out" moved to `replaced.md` § "Notes moved out" | — |
| CD20 | "at least a fifth" is a house value | **fixed**: "the share … the project's instructions name"; fact line 5; the layer table's example uses this case | — |
| CD21, CS7 | rules hold several requirements | **fixed by sharpening**: `rule-is-one-trait` defines one requirement as "one property its Subject must have, each clause a part of that property, a case of it or its form, each judged yes or no", parts as nested items. **Split rejected**: the set's own basis folds pattern-not-instance into one-home as the code's home (`research/basis-workflow.md`, one-home-per-fact), and the brief forbids a rule per finding | — |
| CD22, CS12 | loader facts in a principle, no version, worktree wording | **fixed**: the facts moved to `rule-loads-where-it-can-be-broken`'s Purpose (they add no obligation), naming "Claude Code 2"; worktree per `probe-P2-worktree-rules.md:4,13` (rules of the tree the session started in, a subfolder `CLAUDE.md` from the worktree). **CS12's separate idiom rule rejected**: it adds a rule; the requirement clauses read as principles ("the front matter holds it alone") | — |
| CD23, CS26 | skill questions restate rules, F1 "five fields", L1 version | **fixed**: the table names "the place to look at" and the rule it is held to; the answer comes from the rule's text | — |
| CD24, CS25 | skill step 1 lists the wrong set | **fixed**: step 2 reads the whole set for H1-H2, and for G1-G4, D5 the rules loading on the files the target's `paths:` match plus the no-scope ones; fact line 3 adds `git ls-files ':(glob)<pattern>'` | — |
| CS3 | a re-check reads existing lines by neighbours, so shared faults pass | **fixed**: tier-sets Applicability "a pass whose task is to bring accepted code or text in line with the rules, not a review of one change, reads every clause from its text" (`[D]` `:324-329`, styles aligned by a pass not a review; `[N:ai]` `:270-274`, one reading of all by the set's text); skill step 3 cites it | — |
| CS5 | `behaviour-only-as-asked` scoped though a plan breaks it | **rejected (the move)**, **fixed (the draft's rule)**: `rule-loads-where-it-can-be-broken` now says a plan to change a file and that change's message are bound through the file, whose rules the writer and reviewer load (`rule-filters.mjs:5-6` lists them for a draft's files); no scope only for a rule a text that changes no file can break. Moving every rule a plan can break would load nearly every design rule always | — |
| CS8 | binding clauses in Applicability | **fixed**: moved into nested Requirement items in `one-home-per-requirement`, `difference-ends-in-rule-or-code`, `rule-loads-where-it-can-be-broken`, `line-earns-its-place`; Applicability keeps cases and exceptions | — |
| CS9 | tiers that break the draft's own definition | **fixed**: `line-read-two-ways-has-an-example` strict; limit rule "strict; form: the limit itself"; tier-sets Applicability: for a text others decide by, a false fact a reader acts on unseen is a bug, so `claim-only-what-was-seen` stays strict | — |
| CS10 | anchors vs rule-reads-whole-alone | **fixed**: anchors are for "a line outside a rule" | — |
| CS11 | "scope", "boundary" in two senses | **fixed**: "case" for a rule's reach (rules-agree, tie-break), "scope" for `paths:` only; "boundary" replaced in tier-sets and line-earns (allocation §2.2 gives it X6's sense) | — |
| CS13 | heading in the paste test; language idiom version | **fixed**: Subject is "its fields and its example"; heading and `paths:` are the project's; the table's first row asks every idiom, a language's included, for its major version | **yes**: idioms whose version sits only in a heading (`effect.md:5`) or nowhere (`typescript.md`, `alchemy-stack-value-not-read-at-plan` at `data-and-deploy.md:243`) name it in their own text |
| CS14 | no row for a house choice among forms; house-value test | **fixed**: row widened to "a house value or choice (…, a share, one of the forms a language allows)" with the `a fifth` example. **Rejected** for "at least two neighbours": `[D]` `:324-329` fixes it, and "agree" needs two | **yes**: `operations-grouped-by-meaning` (`typescript.md:5-35`) is a house choice among TypeScript forms: a fact line and "the form the project's instructions name", or the owner calls it a principle |
| CS15 | `*/CLAUDE.md` one level only | **fixed**: `<folder>/**/CLAUDE.md` for the six own folders with one; `git ls-files ':(glob)…'` finds 1 file each, Bun.Glob matches depth 0 and 2 | — |
| CS16 | no Tier field in the 104 rules; "split" | — | **yes**: `grep -c Tier consolidated/*.md` is 0 in every file; L3 writes each Tier from `tiers.md`, "split" as "strict; form: <its form clauses>" |
| CS17 | always.md example form | **fixed**: moved into claim-only's Facts bullet as `wrong → right` | — |
| CS B | the form and tier rules over 15 set rules | **fixed for the draft's part**: `effect-module-for-the-shape` and `name-carries-its-role` pass F2 under the sharpened definition | **yes**: every file's preamble; `drizzle-where-is-its-filter` (`data-and-deploy.md:199`, "the one function the repositories share"); `alchemy-stack-value-not-read-at-plan` (no major); `comment-says-why` (`principles-structure.md:463`, a house marker); `check-change-seen-failing` (`tests.md:267-268`, derived); `one-concept-one-form` (`:414-415` restates one-home) |
| CS18 | H5 sends a fact to a rule | **fixed**: H5's end "a requirement goes to its rule, a fact to its folder's `CLAUDE.md`" | — |
| CS19 | no check for a decision record or a memory | **fixed**: H5 covers a doc for people, a decision record or a memory | — |
| CS20 | agent-file requirements pass H3 | **fixed**: `one-home-per-requirement` says what an agent's definition or a skill holds (steps, inputs, tools, the shape it hands back) and that a line binding what the work must be names its rule by id; check H6 | — |
| CS21 | D6 turns on intent | **fixed**: "never points to a rule file to make it load" replaced by "none names a rule by the path of its file" (one-home, H7) and the plan clause of the loading rule (D6 now asks how a plan loads its files' rules) | — |
| CS22 | constraint-shaped facts | **fixed**: `line-sits-in-its-layer` "A fact states what is, what a folder admits included, never an order to its reader", with `wrong → right` | — |
| CS23 | a fact binding two folders | **fixed**: "where it binds two, that of the folder a change that breaks it edits first" | — |
| CS24 | E3 would cut a role's `disallowedTools` | **fixed**: "An agent's definition that withholds a tool its role must not hold steers nothing"; the clause reads "which of the tools it holds an agent picks for a task" | — |
| CS27 | an outside plugin skill as a second source of requirements | **fixed**: one-home's Subject and non-homes include "a guide or a skill from outside the project"; H3 asks about it | — |

**Totals**: 51 numbered findings (CD 24, CS 27) plus CS's table B; rows above merge the
duplicates. Fixed in whole or in the draft's part: 45 (CD 20, CS 25). Rejected in whole or in
part: 7 (CD5's cut of the carve-out, CD7, the split asked by CD21 and CS7, CS5's move, CS12's new
rule, CS14's "two neighbours"). The set's: 8 rows (CD5's process home, CD6, CD12, CD13's third
sense, CS13's idiom versions, CS14's TypeScript choice, CS16, CS B's five rules and preambles).

**Not verified**: Claude Code's own matcher on `application/**/CLAUDE.md` against
`application/CLAUDE.md` (git glob and Bun.Glob match it; no probe ran); that the owner holds "no
new guard" beyond this project (CD4).
