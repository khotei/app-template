# What the three replaced files required, and where each requirement goes

Line numbers of the replaced files are those at `fc554c4f7a` (`docs/rules-cleanup`), unchanged
since `6f2dcb76a8`. "Dropped" names the owner's decision that reverses the requirement, a `[D]`
line of `docs/tickets/2026-12-16-1949_rules-cleanup/lab.md` at `fc554c4f7a`:

- **cascade**, `lab.md:293-298`: no link, no path, no symbol of this application in a rule;
- **docs**, `lab.md:314-320`: `docs/knowledge/` binds no agent, and no instruction rests a
  requirement on a link into it;
- **tiers**, `lab.md:324-329`: the tier is a field of a rule;
- **ends**, `lab.md:338-345`: a difference between a rule and the code is never kept;
- **one place**, `lab.md:351-363`: the rules are the one place for a requirement; memory and
  `decisions.md` are removed;
- **limits**, `lab.md:369-376`: a rule file and a `CLAUDE.md` each 120 lines.

The new rules: `always/rules-for-rules.md` (`one-home-per-requirement`,
`tier-sets-how-a-rule-is-read`, `difference-ends-in-rule-or-code`), `always/always.md`
(`two-rules-pull-apart`, refined; the set's other two unchanged but for one example's place),
`rules-for-rules/layers-and-form.md` (`line-sits-in-its-layer`, `rule-is-one-trait`,
`rule-reads-whole-alone`, `line-read-two-ways-has-an-example`),
`rules-for-rules/set-and-loading.md` (`rules-agree-where-they-meet`,
`rule-loads-where-it-can-be-broken`, `instruction-file-within-its-limit`, `line-earns-its-place`).
Loaded in every session: `always/`, 160 lines (`rules-for-rules.md` 86, `always.md` 74, by `wc -l`).

## `.claude/rules/workflow/claude-md.md`

| line | requirement | now |
|---|---|---|
| 1-6 | `paths:` `**/CLAUDE.md`, `.claude/**`, `docs/knowledge/**` | the scope of `rules-for-rules/`, by `rule-loads-where-it-can-be-broken`: `.claude/rules/**`, `.claude/agents/**`, `.claude/skills/**`, `.claude/CLAUDE.md`, and `<folder>/**/CLAUDE.md` for each own folder that has one (`application`, `apps`, `kernel`, `packages`, `runtime`, `scripts`). `docs/knowledge/**` dropped: **docs**. `.claude/**` narrowed: it also matched the copies under `.claude/worktrees/` (`research/cover-loading.md`, table row of `workflow/{claude-md,instruction-patterns,toolkit}.md`); `**/CLAUDE.md` narrowed: it matched `repos/alchemy/CLAUDE.md` |
| 10-11 | a line holds what the code cannot say: the why, and constraints not local to one file | `line-earns-its-place` (what the code, its checks and the style do not teach); the why: the rule's Purpose (`line-sits-in-its-layer`, table) |
| 11-12 | every line is paid in every matching session; it earns its place only by changing behaviour | `line-earns-its-place`, Requirement and Purpose |
| 12-13 | pointers to `instruction-patterns.md` and `toolkit.md` | dropped: **cascade** (now `rule-reads-whole-alone`: no link, no other rule) |
| 17-18 | test 1: what Claude gets right from the code, the stack or the style is not written; a restated signature goes stale | `line-earns-its-place` (not taught already; no narration) |
| 19 | test 2: what a reader would get wrong or waste time on is written | `line-earns-its-place` |
| 21-23 | what passes: a binding decision with its rejected alternative, an invariant types cannot express, a coupling across workspaces, a non-obvious gotcha, a boundary | `line-earns-its-place`, Applicability's first bullet ("boundary" written as "an import's direction or an ownership", the set giving "boundary" another sense) |
| 23-24 | what passes: one pointer to the file where a surface lives | outside a rule, a stable anchor (a folder, a command, a package): `one-home-per-requirement`. A source file's path dropped: refused by the doc lint's `source-path` check, whose message prints the fix (`.misc/lint/markdownlint-cli2.mjs:84-95`), so no line (`line-earns-its-place`). A pointer into a doc for people dropped: **docs** |
| 24-25 | what fails: narration (per-function descriptions, signatures, test walk-throughs); in doubt, cut | `line-earns-its-place` |
| 29-33 | `one-author-per-fact`: each fact has one home; every other file links it by name, never restates it | `one-home-per-requirement` (written once; no other place states, paraphrases or contradicts it). "Links it by name" dropped for a rule (**cascade**) and for a requirement in a doc (**docs**); a `CLAUDE.md`, an agent's definition, a skill, a brief or a plan names a rule by its id |
| 37 | home table: constraints of one layer → `<layer>/CLAUDE.md` | `line-sits-in-its-layer`: the requirement is a rule, the folder's fact a line of its `CLAUDE.md` |
| 38 | home table: repository-wide conventions → `.claude/rules/<domain>/` | `line-sits-in-its-layer`: a principle or an idiom is a rule; a house value or choice is a root fact line |
| 39 | home table: how the system works, for people → `docs/knowledge/` | `one-home-per-requirement` (a doc for people holds no requirement) |
| 40 | home table: why a boundary holds, what guards it, what its reversal breaks → `decisions.md` | dropped: **one place** (`decisions.md` removed). The why goes to the rule's Purpose, the history to the change's record (`line-sits-in-its-layer`, table) |
| 41 | home table: one change's intent, steps, decisions → its `lab.md`, or a micro's first commit | `one-home-per-requirement` (a record of a change); which file is the lab skill's procedure |
| 42 | home table: what changed and why → `git log` | `one-home-per-requirement` (a record of a change) |
| 46 | `only-the-binding-constraint`: only the currently binding constraint | `line-earns-its-place` ("it binds now") |
| 46-47 | … with a link to its decision | dropped: **cascade** (no link), **one place** (`decisions.md` removed) |
| 47 | no dates, superseded chains, ticket numbers, tombstones | `line-earns-its-place` ("no history") |
| 48 | history lives in commit `Decision:` paragraphs and the lab's Knowledge | `one-home-per-requirement` (a record of a change); the `Decision:` paragraph stays `workflow/commits.md`'s |
| 53-56 | `requirement-is-a-traits-block`: `### <kebab-name>`, Subject, Requirement, Applicability (left out when none), Purpose | `rule-is-one-trait`, which adds `Tier` (**tiers**) and says what one requirement is |
| 56 | its example follows the block | `line-read-two-ways-has-an-example` ("after the rule's block", or `wrong → right` in the line) |
| 57 | everything that binds is in Requirement or Applicability | `rule-is-one-trait` |
| 58-59 | a first-yes list stays a list; a lookup stays a table | `rule-is-one-trait`, Applicability |
| 60-62 | one place in every rule; traits.sh's shape kept inside the rule file, which Claude Code loads by `paths:` | `rule-is-one-trait`, Purpose; the loading half: `rule-loads-where-it-can-be-broken` (the front matter holds the scope alone; Claude Code 2's loader in its Purpose). The link to traits.sh dropped: **cascade** |
| 68 | `size-limits`: a `CLAUDE.md` 40 lines, a rule 80 | `instruction-file-within-its-limit` ("the line limit the project's instructions name"); the numbers, 120 and 120 by **limits**: root line 1 of `claude-md-lines.md`, which the doc lint then parses |
| 68 | … checked by `make doc-lint` | the same root line |
| 69 | a rule over its limit splits into files of its folder, each with its parent's `paths:` | `instruction-file-within-its-limit` (files of its folder and scope, each rule whole; no line that earns its place cut to fit) |
| 70-72 | a file is paid in every session; a split keeps every requirement; link to the decision | `instruction-file-within-its-limit`, Purpose; the link dropped: **cascade** |

## `.claude/rules/workflow/instruction-patterns.md`

| line | requirement | now |
|---|---|---|
| 1-6 | `paths:` | as `claude-md.md:1-6` above |
| 10 | pointer to `claude-md.md` | dropped: **cascade** |
| 14-15 | `pattern-not-instance`: placeholders (`<Name>Repository`) and a short neutral snippet in a fence | `one-home-per-requirement` (a pattern, never an instance a rename would make false), for every instruction; `rule-reads-whole-alone` (neutral examples), for a rule |
| 16-18 | a live name only for a stable anchor: a workspace, a `make` target, a library API, the template's own infrastructure (the transaction, the event queue, the test harnesses) | outside a rule: `one-home-per-requirement` (a folder, a command, a package, a library's API, a unit of the project's infrastructure that a rule asks the project's instructions to name). In a rule, narrowed to the names a library, language or tool gives (`rule-reads-whole-alone`); a workspace, a `make` target and the template's infrastructure in a rule dropped: **cascade** |
| 19-20 | a refactor leaves the line true; link to the decision | `one-home-per-requirement`; the link dropped: **cascade** |
| 24 | `link-the-owner`: grep for the fact first | `one-home-per-requirement` ("a home is searched for before a line is written") |
| 24 | when another file owns it, link there | reversed: **cascade** (a rule links nowhere) and **docs** (no requirement rests on a link into a doc). What remains: no other place restates it, and a line outside a rule names the rule by its id (`one-home-per-requirement`) |
| 24-25 | never list what `ls` or `grep` reproduces | `one-home-per-requirement` ("a list a search reproduces" has its home in the code) |
| 25 | a rename that forces a doc edit: delete the line, do not update it | `one-home-per-requirement` ("a line a rename would force to change is cut") |
| 26 | a line a rename breaks held what, not why | `line-earns-its-place`, Purpose ("a line that retells the code drifts from it") |
| 30-31 | `one-example-per-ambiguous-line`: one example in the neutral domain, inline `wrong → right` or a `diff` whose `-` line ends in `// why` and whose `+` line passes | `line-read-two-ways-has-an-example`; the neutral domain: `rule-reads-whole-alone` |
| 31-32 | its API is checked like code | derived, not written: `library-facts-from-the-pinned-version` (a name an instruction states, checked at the pin) with `claim-only-what-was-seen` (an example shown passing) |
| 33 | none where a check prints the fix | derived, not written: `line-earns-its-place` ("where a check prints the fix, no line is written"), so no line and no example |
| 34 | the example shows which reading is meant | the same rule's Purpose |

## `.claude/rules/design/rule-conflicts.md`

| line | requirement | now |
|---|---|---|
| 1-4 | `paths:` `**/*.ts` | dropped: the tie-break's Subject is no file, so it loads with no scope (`always/always.md`, by `rule-loads-where-it-can-be-broken`); `**/*.ts` also matched 26,035 vendored files (`research/cover-loading.md`, table row 1) |
| 10 | list each rule line that applies before settling a choice | `two-rules-pull-apart` (its message names both rules) |
| 10-11 | never pick silently | `two-rules-pull-apart`, Requirement |
| 11-12 | say what each protects and what goes wrong here if it loses | `two-rules-pull-apart` ("what the losing side costs", the loss being what that side protects) |
| 12 | apply the rule whose loss does concrete harm | `two-rules-pull-apart`, step 3 (concrete harm defined in its Applicability) |
| 12-13 | when neither loss is concrete, leave the code | `two-rules-pull-apart`, step 4 (in code a change edits, the side the code takes; in added code, the side of at least two agreeing neighbours) |
| 13 | write the trade-off as one `Decision:` paragraph | `two-rules-pull-apart` (the message names both rules and the losing side's cost); the paragraph's form stays `workflow/commits.md`'s |
| 13-14 | when both losses are concrete, give both options with their cost and ask | `two-rules-pull-apart`, step 2 |
| 14-15 | the owner's word is no rule line: it stands, and the line it changes is named with its cost | `two-rules-pull-apart`, step 1 (the owner's explicit instruction decides the change); the difference it leaves is ended by `difference-ends-in-rule-or-code` (**ends**), so "holds for that change alone" became "decides that change" |
| 15-17 | a flow read whole comes before question 4 of `name-and-body.md`: a step leaves it for a declaration only when two places use it | a pull settled in the two rules' own text (`rules-agree-where-they-meet`): `step-used-once-stays-in-its-flow` ("A step used in two places becomes a declaration", `research/consolidated/principles-structure.md:521-527`) and `name-and-body-say-one-thing` ("Where a step is written … is not decided here", `research/consolidated/principles-roles-naming.md:389`) |
| 18 | a silent pick hides the trade-off from whoever lives with it | `two-rules-pull-apart`, Purpose |

## Also absorbed: the set's `lesson-replaces-a-line`

`research/consolidated/allocation.md:212` gives L2 a fifth rule, `lesson-replaces-a-line`
(today's `workflow/toolkit.md › lesson-changes-a-rule`), with the owner's memory clause W3. No
rule of its own: its clauses widen two rules, and L3 drops the `toolkit.md` block.

| clause | now |
|---|---|
| a lesson edits a rule or a skill on the owner's OK | `difference-ends-in-rule-or-code` (a lesson is in its Subject; "each end that edits a rule is made on the owner's word") |
| never a memo file loaded by folder, never a memory | `one-home-per-requirement` (a memory holds no requirement); `line-sits-in-its-layer` (a principle is a rule, a fact a `CLAUDE.md` line: CC D5) |
| it replaces a line rather than adding one beside it, naming the line | `difference-ends-in-rule-or-code`, third end |
| W3: a new constraint is a rule line, never a hook, lint rule or check script; none about size | `difference-ends-in-rule-or-code` ("no end is a new hook, lint rule or check script … nor one that counts a unit's lines") |

## Notes moved out of `always/always.md`

The draft's always file carried a preamble, "Derived, not written" and "Left out" outside its
blocks; `rule-is-one-trait` lets a rule file hold only a heading beside them. Kept here:

- Loading: `always/` has no front matter, so it loads in every agent, a plan or a report with no
  file included.
- Derived, not written (each from the two rules named): a loss a change's message calls concrete
  harm names the run that shows it or is marked unverified (tie-break + claim-only); an owner's
  instruction to use a library form against a rule leaves the form checked at the pin (tie-break
  + library); a report about what a library does names the pinned lines it read (library +
  claim-only); a version bump's message lists only the breaks the changelog or the pinned code
  showed (library + claim-only).
- Left out: the library basis's "Context" field (a method, no yes or no on a diff); claim-only's
  "a dispute is settled by making the observation" as a requirement (a finding that disputes a
  fact is a statement of fact, so it names its observation); the tie-break's "say what each rule
  protects" (the message names what the losing side costs).
- `behaviour-only-as-asked` stays scoped to its files: `rule-loads-where-it-can-be-broken` now
  says a plan to change a file, and the message of that change, are bound through that file,
  whose rules the plan's writer and reviewer load (`.misc/lint/rule-filters.mjs:5-6` lists them
  for a draft's files), so the draft's cost note ("a plan … does not load it") is answered by
  the plan's loading, not by moving the rule. The three `always/` rules stay without scope: each
  can be broken in a report or a finding, which changes no file.
