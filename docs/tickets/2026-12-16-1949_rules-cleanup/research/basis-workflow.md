# Basis for the workflow group, judged from two derivations

Group: every `###` block of `.claude/rules/workflow/*.md` at `946afc7a05` (`docs/rules-cleanup`):
claude-md 4, instruction-patterns 3, toolkit 6, commits 7, commit-scope 2, pull-requests 6,
tooling 2 = **30 blocks**, plus the binding prose "The test" (`claude-md.md:15-25`), counted apart
as a 31st unit. Inputs: both derivations (`basis-workflow-bottom-up.md`, 24 rules;
`basis-workflow-top-down.md`, 10 rules), the 7 rule files, `matrix-toolkit.md` (worth),
`portability-workflow.md`, `merged.md` (A18, A22, A25, A28, A32, A33; root causes 1-8),
`history.md` §1, §3, `format.md`, and the effect and alchemy bases (to avoid stating one
requirement twice across groups).

Checked by hand for this judgement:
- `repos/alchemy/packages/alchemy/src/Platform.ts:609-634`: in phase `plan`, a `Config` lookup in
  a function's init is intercepted and its value stored in the runtime context (the "config
  hook"); at runtime reads pass through. The Alchemy idiom below rests on this.
- `.misc/lint/markdownlint-cli2.mjs:21-28` parses the size-limits line of
  `.claude/rules/workflow/claude-md.md` verbatim and throws when it is reworded.
- `.claude/skills/lab/SKILL.md:47-48`: "A commit the owner has seen is never amended or squashed:
  revert it while it is the branch's last, else fix forward." `42b4a60ab3` merged `main` into a
  branch (no rebase).
- `docs/knowledge/sdd.md:168`: the no-op experiment = the task the line governs run with and
  without the line.
- `.claude/rules/effect/services.md:33-41` (`setting-by-who-knows-it`) and both effect bases
  (`setting-read-by-who-knows-it`, `input-supplied-by-who-knows-it`) already state who reads
  which setting; no effect or alchemy basis states the plan-time `Config` clause
  (`basis-effect-core-bottom-up.md:335`: "Until that group takes it, it has no home").

**Result: 18 rules, 15 principles and 3 idioms.** Of the 31 units: 19 absorbed by one rule,
4 split across rules, 6 derived by a combination, 1 project fact, 1 dropped. Every worth-A/B
requirement survives; one A block's principle half lives in the effect group's rule, not here
(see Not covered).

## 1. The basis, as traits

### line-earns-its-place (principle)
- **Subject:** a line of an instruction an agent loads by itself: a project memo, a rule, a
  skill, an agent's definition.
- **Requirement:** it states a constraint that binds now and that the code, its checks and the
  surrounding style do not already teach, so that a reader without it would get the work wrong or
  lose real time; it never carries the constraint's history (dates, superseded versions, ticket
  numbers, tombstones).
- **Applicability:** every file an agent loads as standing instructions. Not docs written for
  people and read on demand, which may narrate and keep history. Where a check already prints the
  fix, no line is written. In doubt, the line is not written.
- **Purpose:** every line is read in every session that loads it, so it earns its place only by
  changing what the agent does; a line that retells the code drifts from it.

`OrderService.place takes an OrderDraft` → `an order is placed only after its stock is reserved;
placing first oversold`. What usually passes: a binding decision with the alternative a reader
would "fix" back; an invariant the types cannot express; coupling across packages; a non-obvious
ordering or version quirk; a boundary (import direction, ownership).

### one-home-per-fact (principle)
- **Subject:** where a fact, a constraint or a limit of the project is written.
- **Requirement:** it is written once, in the home that is present whenever the thing it governs
  acts (the rule loaded for the files it governs, the definition of the agent it limits, the code
  that holds it); every other place points to that home or leaves it out, never restates it. The
  code is the home of what it holds (a name, a signature, a list a search reproduces), so an
  instruction shows such a thing by its pattern (`<Name>Repository`, `<verb>-<object>`), never
  the instance.
- **Applicability:** one project's code, docs, memos, maps, skills and agent definitions; not a
  record of a change (a commit message, a change's description), which says what was true when it
  was written. A rule written to be copied between projects points nowhere: it is itself the one
  home of its requirement and states it whole. A name that outlives refactors (a library's API, a
  tool's command, a name the project keeps stable by decision) may be named where it is used. A
  limit against irreversible loss (destroying work, exposing a secret) may be repeated in the
  prompt that starts an agent, as a second barrier, while its home holds it too.
- **Purpose:** a fact with two copies goes stale in one of them, a line a rename breaks held
  "what" and not "why", and a constraint kept away from what it governs is absent when that thing
  acts.

A tool an agent may never use is denied in the agent's own definition (in Claude Code,
`disallowedTools`), not only in the skill that starts it; a limit the definition's settings
cannot express is written in its body.

### rule-is-one-trait (principle)
- **Subject:** a rule of a rule set an agent loads.
- **Requirement:** it is one block: a kebab-case name; Subject, what it applies to; Requirement,
  one requirement a reviewer answers yes or no from a diff; Applicability, where it holds and
  where it stops, in its own words, left out when it holds everywhere; Purpose, why, readable with
  no link. All that binds sits in Requirement or Applicability, and the rule names no other rule,
  no path, no link and nothing that exists in one application only.
- **Applicability:** every rule meant to work when copied into another project; a project's own
  map of folders and names is no rule and keeps its paths. A rule narrower than another states
  its own scope in its Applicability; a general rule does not name the rules that narrow it. A
  lookup stays a table and an ordered decision a list inside the block; an example follows the
  block. A procedure (a skill's steps) is no rule and keeps its own shape.
- **Purpose:** an agent's loader (Claude Code's among them) joins rule files with no precedence,
  so only a rule's own text decides where it yields; a reader finds what binds, when and why at
  the same place in every rule, and a rule copied alone still works.

### instruction-file-within-its-limit (principle)
- **Subject:** the length of a memo file an agent loads by folder (a `CLAUDE.md`) and of a rule
  file.
- **Requirement:** a memo file at most 40 lines, a rule file at most 80; a file over its limit
  splits into files of the same scope, each rule kept whole in one of them.
- **Applicability:** files an agent loads by itself; not docs read on demand, not skills.
- **Purpose:** a file is paid for in every session it matches, and a split by whole rules keeps
  every requirement without growing the load.

### lesson-replaces-a-line (principle)
- **Subject:** a lesson learned while building or reviewing, about how to build or review.
- **Requirement:** on the owner's OK, it edits a rule scoped to the files it binds, or a skill,
  never a memo file loaded by folder, and replaces a line there rather than adding one beside it,
  the change naming the line it replaced.
- **Applicability:** lessons about how to work; a fact of one change belongs to that change's
  record, not to an instruction.
- **Purpose:** a file that only takes lines grows until no session reads it whole, and a lesson in
  a folder's memo loads where it does not bind.

### claim-only-what-was-seen (principle)
- **Subject:** a statement of fact a later reader trusts without rerunning it, in a commit body, a
  change description, a report or an instruction, and an example written into an instruction.
- **Requirement:** it is written only as observed, naming what showed it (a command and its
  result, a probe seen refused, a link opened on the lines it cites at a fixed revision, an example
  run through the project's checks), and otherwise is marked unverified or left out; a dispute
  over such a statement is settled by making the observation, never by argument.
- **Applicability:** facts: a number, a behaviour, "X fails", "this link lands on these lines",
  "this example passes", "this instruction line changes what an agent does" (observed by running
  the task the line governs once with the line and once without). A choice and its trade-off are
  judgement and need no run; a fact inside them does. A fact found false in a record its reviewer
  has already seen is corrected in the next record the trunk keeps: the change description where
  changes land by squash, else the next commit's body.
- **Purpose:** a reader trusts the record without rerunning anything, a reference stays true after
  the branch moves, and a dispute ends at an observation instead of a round of argument.

`Tests pass` → `` `<test command>`: 212 passed, 0 failed ``

### check-change-seen-failing (principle)
- **Subject:** a change to a check that refuses code: a lint rule, override or plugin, an import
  boundary in a package manifest, a type-project reference, a check script.
- **Requirement:** each ban the change can affect is seen failing on one probe, an import or line
  that this ban alone refuses, reverted after: the bans it adds, changes or removes, and every ban
  another configuration holds over the same files. A ban that says "only X" is an allow-list;
  where only a deny-list can hold it, each class it names (a local package, a built-in, an
  installed package) gets its own probe.
- **Applicability:** checks that refuse; not formatters, not checks that only report.
- **Purpose:** a check never seen failing proves nothing, and where one override can replace
  another's options over the same files, a change to one can silently drop another's ban.

### commit-is-one-whole-change (principle)
- **Subject:** what one commit holds.
- **Requirement:** one change a reader can review at once: whole, with its tests and every doc or
  instruction it makes untrue, never a part of it alone, and passing the project's full check.
- **Applicability:** every commit pushed for review, an instruction or tooling change included.
  A change too large to review at once splits into several whole changes, never into partial
  commits. A correction made after review is itself one whole change. Where a branch lands by
  squash, this is the branch's unit of review, not the trunk's.
- **Purpose:** the reviewer sees the change whole in one commit, and a red commit cannot hide
  behind a later green one.

### commit-has-one-author (principle)
- **Subject:** the commits of a branch under review.
- **Requirement:** the work of each author (the implementing agent, the owner's own edits, a
  review's fixes) is a commit of its own, added on top: a later commit holds only what is new
  since the last, and a commit a reviewer has seen is not rewritten.
- **Applicability:** a branch under review, up to its merge; the squash that lands a branch joins
  its commits into one, and there this stops. Undoing a seen commit is a new commit that reverts
  it.
- **Purpose:** a diff of two commits shows what one author changed, so review goes commit by
  commit and what a reviewer saw stays as seen.

### record-says-what-and-why (principle)
- **Subject:** a commit message, and a change's description that becomes one.
- **Requirement:** it says what changed and why, and gives each non-obvious choice a paragraph of
  its own, opened `Decision:`, stating the choice and its trade-off, the rejected alternative or
  what it implies downstream.
- **Applicability:** every commit and change description. A choice is non-obvious when a later
  reader could "fix" it back; an obvious one takes no paragraph.
- **Purpose:** the log is where a constraint's history lives, so a reader learns why without the
  session or the ticket.

### change-names-its-reading-order (principle)
- **Subject:** the description of a change under review: a commit body, a change request's
  description.
- **Requirement:** it names the order to read the changed files in, from the model to its callers
  and tests; a description the trunk keeps also names, for each main change, the code it relies on
  and the decision behind it.
- **Applicability:** a change of more than one file. A description the trunk keeps is written when
  the change opens and refreshed on every push, as a push can change the order.
- **Purpose:** the change reads without the session that made it, and the order stays in the
  permanent record.

### trunk-takes-one-commit-per-change (principle)
- **Subject:** how a reviewed change reaches the trunk.
- **Requirement:** as one squash commit whose subject is the change's title and whose body is its
  reviewed description, without the content meant only for review.
- **Applicability:** a repository whose trunk changes only through reviewed change requests.
  Until the squash, the branch's commits keep their own scope.
- **Purpose:** each change is one commit of the trunk's history, and its message is what a
  reviewer approved.

### merge-on-the-current-trunk (principle)
- **Subject:** the merge of a change into the trunk.
- **Requirement:** it merges only after the project's full check and CI passed on the trunk as it
  is now: when the trunk moved since the branch last took it, the trunk is merged into the branch
  and both run again; with several changes ready, they merge one at a time, each after that
  update.
- **Applicability:** every merge into the trunk; not a private branch's own updates.
- **Purpose:** each merge was checked on the trunk it lands on.

### effort-follows-the-risk (principle)
- **Subject:** the model and effort of each agent a session starts: implementers, reviewers,
  researchers, a workflow's agents.
- **Requirement:** both are set on every start and named with a one-line reason, chosen by three
  questions about the task: does a check (a test, the type checker, the linter) catch its error;
  how wide is its context (a file, a module, several); is it subtle (concurrency, a retry, money,
  security, lost data, a contract fixed once deployed). A run that falls short runs again one
  notch higher, within the project's ladder.
- **Applicability:** a harness where each start may set model and effort. The ladder and which
  task takes which notch are the project's own.
- **Purpose:** a setting copied by habit spends where a check already catches the error and saves
  where nothing does, and an agent's definition decides whatever a start leaves unset.

### costly-run-on-the-owners-word (principle)
- **Subject:** a run far beyond the project's ordinary spend: an evaluation of hours or millions
  of tokens, a model tier above the usual ladder.
- **Requirement:** it starts only on the owner's word, asked with its cost named.
- **Applicability:** costly runs only; checks, reviews and ordinary agent starts need no ask. A
  quota the project grants without asking is the project's own.
- **Purpose:** the owner decides where the budget goes, and an unasked costly run spends what
  other work needed.

### commit-message-shape (idiom: gitmoji and Conventional Commits)
- **Subject:** every commit message, and a change's title and description that a squash turns
  into one.
- **Requirement:** `<:gitmoji:> <type>(<scope>): <Subject>`, a blank line, the body wrapped at 72
  characters, any `Decision:` paragraphs, then `Refs: <ticket folder>` as the last paragraph
  before any trailers; the gitmoji written as its `:shortcode:` and paired with a type only as the
  table pairs them; the subject imperative, capitalised, without a trailing period, at most 50
  characters past the prefix; the scope the ticket's slug when the change has a ticket, else the
  area it touches.
- **Applicability:** `Refs:` only when the change has a ticket folder. A tag the project's process
  puts at the head of the subject (a step or round id) is part of the prefix.
- **Purpose:** the one-line log lists what each commit does, a search by gitmoji text, type or
  slug finds every commit of its kind, and a commit leads back to its ticket.

| Gitmoji | Type | Use |
|---|---|---|
| `:sparkles:` | `feat` | new behaviour |
| `:bug:` | `fix` | bug fix |
| `:recycle:` | `refactor` | restructuring without a behaviour change |
| `:fire:` | `chore` | removing code or files |
| `:white_check_mark:` | `test` | tests only |
| `:memo:` | `docs` | docs and rules |
| `:wrench:` | `chore` | configuration |
| `:hammer:` | `chore` | scripts, build files |
| `:rotating_light:` | `chore` | linter setup or lint fixes |
| `:construction_worker:` | `ci` | CI |
| `:lipstick:` | `feat` | UI and style |
| `:lock:` | `fix` | security |
| `:tada:` | `chore` | the initial commit only |
| `:rewind:` | `revert` | a revert |

### github-squash-without-review-notes (idiom: GitHub)
- **Subject:** a pull request's description and its squash merge on GitHub.
- **Requirement:** content for the reviewer alone (a self-check, how to test, screenshots) sits in
  one `<!-- … -->` block, never nested and with no literal `-->` inside; the merge is
  `gh pr merge <n> --squash --body-file <file>`, the file being the description without that
  block; the repository allows squash merging with the default message "Pull request title and
  description".
- **Applicability:** GitHub repositories that land changes by squash.
- **Purpose:** GitHub keeps HTML comments in a squash body, so the body file, not GitHub, leaves
  the block out; a nested comment or a stray `-->` closes the block early and leaks review notes
  into the trunk's history.

### alchemy-stack-value-not-read-at-plan (idiom: Alchemy; file it with the Alchemy rules)
- **Subject:** a value an Alchemy stack owns: a resource's address, name, URL or binding.
- **Requirement:** code the deploy plan evaluates (a function's init) never reads it through
  `Config`: a deployed function takes it from the stack's binding, and a long-running process,
  which the plan never runs, takes it from what the stack hands it (an env file the stack writes,
  a command's environment).
- **Applicability:** Alchemy stacks that deploy functions. A setting only the operator knows (a
  secret, a log level), read by a service's own layer, is outside it: the plan's read is how such
  a setting reaches the function.
- **Purpose:** Alchemy intercepts each `Config` read a function's init makes at plan time and binds
  the value it found into the function's environment, so a stack-owned value read there ships the
  deployer's shell value, not the stack's.

## 2. Every block of today

| block of today | fate | by which rule(s) |
|---|---|---|
| claude-md "The test" (prose, l.15-25) | absorbed | line-earns-its-place ("When in doubt, cut" → "in doubt, not written") |
| claude-md › one-author-per-fact | absorbed + project fact | one-home-per-fact; the table of homes is the project's map |
| claude-md › only-the-binding-constraint | absorbed | line-earns-its-place (no history); "with a link to its decision" dropped |
| claude-md › requirement-is-a-traits-block | absorbed | rule-is-one-trait |
| claude-md › size-limits | absorbed + project fact | instruction-file-within-its-limit; `make doc-lint` and the lint's parse of the line |
| instruction-patterns › pattern-not-instance | absorbed + project fact | one-home-per-fact (code-home clause; names that outlive refactors); the template's anchors |
| instruction-patterns › link-the-owner | absorbed | one-home-per-fact (point to the home; a search's list is the code's; a renamed instance is left out) |
| instruction-patterns › one-example-per-ambiguous-line | derived | line-earns-its-place + claim-only-what-was-seen (+ one-home-per-fact for the neutral domain) |
| toolkit › dispute-settled-by-a-run | absorbed + project fact | claim-only-what-was-seen; "the no-op experiment" and its command |
| toolkit › lesson-changes-a-rule | absorbed | lesson-replaces-a-line (A25 applied: a scoped rule, never a folder memo) |
| toolkit › procedures-are-skills | dropped | — |
| toolkit › tool-limits-on-the-agent | absorbed; one clause dropped | one-home-per-fact (the agent's definition is the home; `disallowedTools` in its example) |
| toolkit › toolkit-change-gated-by-make-check | derived + project fact | commit-is-one-whole-change + costly-run-on-the-owners-word; the replays and their cost |
| toolkit › agent-model-fits-the-task | split + project facts | effort-follows-the-risk; costly-run-on-the-owners-word (a tier above the ladder) |
| commits › commit-format | absorbed + project fact | commit-message-shape; `docs/tickets/` |
| commits › subject-line | absorbed + project fact | commit-message-shape; round id and source |
| commits › scope-of-the-subject | absorbed (A33 applied) | commit-message-shape; slug and areas as project examples |
| commits › decision-paragraph | absorbed | record-says-what-and-why |
| commits › refs-paragraph | absorbed | commit-message-shape |
| commits › lab-round-id | project fact | — (the lab skill's Rounds) |
| commits › gitmoji-and-type | absorbed | commit-message-shape ("of a rejected round" → project fact) |
| commit-scope › one-change-per-commit | split | commit-is-one-whole-change; commit-has-one-author; change-names-its-reading-order |
| commit-scope › body-says-what-and-why | derived (A32 applied) | record-says-what-and-why + claim-only-what-was-seen |
| pull-requests › squash-merge-with-the-description | split | trunk-takes-one-commit-per-change; github-squash-without-review-notes |
| pull-requests › pr-title | derived | trunk-takes-one-commit-per-change + commit-message-shape (its Subject names the title) |
| pull-requests › pr-body | derived + project fact | trunk-takes-one-commit-per-change + record-says-what-and-why; the template's sections |
| pull-requests › how-to-read | derived + project fact | change-names-its-reading-order + claim-only-what-was-seen; `make vendor-<lib>` |
| pull-requests › reviewer-only-block | absorbed | github-squash-without-review-notes |
| pull-requests › one-merge-at-a-time | absorbed | merge-on-the-current-trunk |
| tooling › service-reads-its-settings | split + project facts | alchemy-stack-value-not-read-at-plan; one-home-per-fact (one shared declaration); the principle half → the effect group's settings rule and layer rule |
| tooling › guard-change-seen-red | absorbed | check-change-seen-failing |

Count: 19 absorbed, 4 split, 6 derived, 1 project fact, 1 dropped = 31 units (30 blocks + The test).

## 3. Derivations, read as a reviewer would

- one-example-per-ambiguous-line: a line two readers apply two ways does not make the reader get
  it right (line-earns) → it carries the one example that settles the reading, and no more; the
  example is observed passing the checks (claim-only); it shows a pattern, not the project's
  instance (one-home). None where a check prints the fix (line-earns' Applicability).
- toolkit-change-gated-by-make-check: an instruction change is a commit, so it passes the full
  check (whole-change); its costly evaluation starts only on the owner's word (costly-run).
- body-says-what-and-why: what and why (record-says); each fact in it observed, a seen body's
  false fact corrected in the description the trunk keeps (claim-only).
- pr-title: the title becomes the squash subject (trunk-takes), and commit-message-shape's Subject
  names that title, so it takes the subject's shape without a reader's inference.
- pr-body: the description becomes the squash body (trunk-takes), and record-says' Subject names it.
- how-to-read: order and reliance (reading-order); each link opened on its lines, at a fixed
  revision, a library at the tag the project pins (claim-only).
- service-reads-its-settings, the Effect half: who reads a setting is the effect group's settings
  rule; a variable several units read is one shared declaration (one-home); the read happens in
  the owning layer as it is built (the effect rule's "the unit's own construction reads it").

## 4. Self-check

### (1) Paste test, every rule
Each rule was read alone, as pasted into another Claude Code repository on git and, for the
idioms, GitHub or Alchemy:
- No rule names a path, a link, another rule, a `make` target or a symbol of this application.
  Examples use `Order`, `OrderService`, `<Name>Repository`, `<test command>`, `<ticket folder>`.
- Names kept are a tool's or library's own: `CLAUDE.md`, `disallowedTools` (Claude Code), `gh pr
  merge` (GitHub CLI), `Config` (Effect), the gitmoji shortcodes.
- One soft spot: commit-message-shape says "any `Decision:` paragraphs" for position only; their
  meaning is record-says'. Pasted alone it still reads (a labelled paragraph), but the "when" is in
  the other rule. Restating it would make two rules state one requirement.
- The values 40/80, 50, 72 and the gitmoji pairs are house policy, not facts of this app: they
  paste and work, and another project may change them.

### (2) Pairwise: pairs on one Subject, the situation, and why they agree
| Pair | Situation | Agreement |
|---|---|---|
| line-earns × one-home | a memo line lists the repositories' files | line-earns: the code teaches it; one-home: the code is its home → not written (a pointer at most). One judges worth, the other place; "a list a search reproduces" is stated only in one-home |
| line-earns × record-says | a constraint and the date it was chosen | the constraint (with its rejected alternative) in the instruction; the date and history in the `Decision:` paragraph |
| one-home × rule-is-one-trait | a rule relates to a fact the project's docs hold | one-home's Applicability: a copied rule points nowhere and is its own home; rule-is-one-trait: no link. Same answer |
| one-home × claim-only | a change description restates a limit a rule holds | one-home's Applicability excludes records of a change; claim-only binds the fact to an observation |
| one-home × lesson-replaces-a-line | a lesson about one package | one-home allows any home loaded there (a scoped rule or a folder memo); the lesson rule picks the scoped rule. Narrower inside the wider's options |
| one-home × (safety limit in a brief) | a workflow's prompt repeats "never delete untracked files" | one-home's Applicability allows the second barrier while the agent's definition holds it (A28, memory reviewer-briefs-carry-safety) |
| rule-is-one-trait × instruction-file-within-its-limit | a rule file reaches 85 lines | split into files of the same scope, each rule whole: both say whole blocks |
| claim-only × record-says | "B is slower" inside a `Decision:` | the choice needs no run; the fact inside it does (claim-only's Applicability) |
| claim-only × commit-has-one-author | a reviewer finds "tests pass" unrun in a seen commit's body | the seen commit is not rewritten; the correction goes into the description the trunk keeps. Closes the 10 rejections of A32 |
| claim-only × line-earns | a reviewer says a new instruction line changes nothing | settled by running the task with and without it |
| claim-only × check-change-seen-failing | a new lint ban, and a description saying it refuses X | check-change requires the probe; claim-only lets the description say so only naming it |
| claim-only × change-names-its-reading-order | the description links the code a change relies on | the link opened, at a fixed revision |
| commit-is-one-whole-change × commit-has-one-author | a review finds a bug in the step's commit | the fix is the reviewer's own commit on top; whole-change's Applicability: a correction after review is itself one whole change |
| commit-is-one-whole-change × trunk-takes | a branch of five commits lands | each was whole on the branch; the squash makes one trunk commit (whole-change's Applicability) |
| commit-has-one-author × trunk-takes | a squash joins three authors | one-author stops at the squash (its Applicability) |
| commit-has-one-author × merge-on-the-current-trunk | the trunk moved after review | the trunk is merged into the branch, so no seen commit is rewritten. Fixed here: both derivations said "update", which a rebase reads as rewriting |
| record-says × commit-message-shape | a commit with no non-obvious choice | record-says: no paragraph; shape: "any" `Decision:` paragraphs, zero allowed; shape gives position only |
| trunk-takes × github-squash | a GitHub PR merges | the principle says what reaches the trunk; the idiom says how on GitHub |
| effort-follows × costly-run | an `xhigh` run falls short at the ladder's top | one notch higher only within the ladder; above it is a costly run, asked first |
| commit-is-one-whole-change × costly-run | a rule change | lands on the full check; its replay waits for the owner |
| check-change-seen-failing × commit-is-one-whole-change | a guard change commit | probes reverted before the commit; the commit passes the full check |

Cross-group: alchemy-stack-value-not-read-at-plan × the effect group's settings rule. Situation: a
process root needs the database URL. Effect: a stack-known value is passed in by the root that
receives it; Alchemy: a process takes it from what the stack hands it. Same answer.

### (3) Every block has a fate
31 of 31 rows in section 2.

### (4) Every worth-A/B requirement survives
| Block (worth) | Survives in |
|---|---|
| The test (B) | line-earns-its-place |
| one-author-per-fact (B) | one-home-per-fact |
| only-the-binding-constraint (B) | line-earns-its-place (link dropped by the owner's portability word) |
| size-limits (B) | instruction-file-within-its-limit |
| one-change-per-commit (B) | commit-is-one-whole-change, commit-has-one-author, change-names-its-reading-order |
| commit-format, subject-line, scope (B) | commit-message-shape |
| decision-paragraph (B) | record-says-what-and-why |
| squash-merge (B) | trunk-takes + github-squash |
| pr-title (B) | commit-message-shape's Subject + trunk-takes (stated, not inferred) |
| pr-body (B) | record-says' Subject + trunk-takes (stated, not inferred) |
| reviewer-only-block (B) | github-squash-without-review-notes |
| one-merge-at-a-time (B) | merge-on-the-current-trunk |
| guard-change-seen-red (B) | check-change-seen-failing (allow-list clause in the Requirement) |
| lesson-changes-a-rule (B) | lesson-replaces-a-line |
| tool-limits-on-the-agent (B) | one-home-per-fact (the home named); the mechanism in its example |
| service-reads-its-settings (A) | the plan-time clause here; the principle half in the effect group's rule (Not covered, below) |

## Project facts to rehouse

- one-author-per-fact: the table of homes (`<layer>/CLAUDE.md`, `.claude/rules/<domain>/*.md`,
  `docs/knowledge/*.md`, `docs/knowledge/decisions.md`, a lab's `lab.md` in `docs/tickets/` or a
  micro's first commit, `git log`); A25: a lesson goes to a rule scoped by `paths:`; rows for
  skills, agents and memory are missing (matrix-toolkit).
- size-limits: `make doc-lint` checks it; `.misc/lint/markdownlint-cli2.mjs:21-28` reads the
  numbers from the exact line in `.claude/rules/workflow/claude-md.md` and throws when it is
  reworded or moved, so rehousing it changes the lint in the same commit.
- requirement-is-a-traits-block: the shape is traits.sh's, kept inside rule files Claude Code
  loads by `paths:`.
- pattern-not-instance: this template's stable anchors (the workspaces, `make` targets, the
  transaction, the event queue, the test harnesses).
- only-the-binding-constraint: a constraint's history lives in commit `Decision:` paragraphs and
  the lab's Knowledge; the decisions in `docs/knowledge/decisions.md`.
- one-change-per-commit, one-merge-at-a-time, toolkit-change-gated: the full check is `make
  check`; the unit is a lab's step or a task; `.husky/pre-commit` runs typecheck and Biome only.
- commit-format: the ticket folder is `docs/tickets/<folder>/`.
- subject-line, lab-round-id: a lab commit opens with its round `L<n>.<r>` and source
  `(OWNER)`/`(REVIEW)`, owned by `.claude/skills/lab/SKILL.md` › Rounds.
- scope-of-the-subject: the slug is the lab's (`monorepo-setup`); areas `api`, `domain`, `ci`,
  `tooling`; a micro takes its area (A33; switching to the slug is the owner's optional call).
- gitmoji-and-type: `:rewind:` marks the revert of a rejected round; `:hammer:` covers the
  `Makefile`.
- pull-requests: template `.github/PULL_REQUEST_TEMPLATE.md` (pr-body's sections), example
  `.github/PULL_REQUEST_example.md`; library tags pinned by `make vendor-<lib>`; the repository
  setting is not queried.
- A32: the lab never amends a seen commit (`SKILL.md:47-48`), so a seen body's wrong fact goes to
  the PR body.
- service-reads-its-settings: `@app-template/kernel/config`, `AppEnv`, `.alchemy/app.env`,
  `<App>App.layerProcess`, `pollProcess`, `layerFromConfig`, Vite reads `API_PROXY_URL` and
  `WEB_PORT`, `make app-start`; the map is `docs/knowledge/tooling.md` › Environment. Its `paths:`
  never load on `application/**` or `kernel/**` (A18, run in merged.md).
- guard-change-seen-red: "guard" is this project's word for a Biome override or plugin, a
  manifest's `exports` or dependencies, a `tsconfig` reference, a check script.
- dispute-settled-by-a-run: "the no-op experiment", `docs/knowledge/sdd.md:168`, with its
  command `claude -p --model haiku --setting-sources project "<task>"`.
- toolkit-change-gated-by-make-check: the replays R1-R7 of `sdd.md` › Evaluating the toolkit,
  hours and millions of tokens.
- agent-model-fits-the-task: `opus`, never `sonnet`; `fable high` once per lab step past `opus
  xhigh`, any other `fable` start on the owner's word; the task-to-setting table; the main session
  on `opus`; "at medium a review against written lines matched high"; a step's report lists each
  agent's model, effort and tokens.
- tool-limits-on-the-agent: the implementer has no `disallowedTools` (its limits are prose); the
  reviewer's body lacks the safety lines (A28); the main session writes the shaper's output
  (`SKILL.md:126`).
- procedures-are-skills: `.claude/commands/` does not exist; the doc lint's `ABSENT` list
  (`.misc/lint/markdownlint-cli2.mjs:42`) still names it, harmless once the block goes.
- Loading: `pull-requests.md` loads on `.github/**` though it binds when a PR opens or merges;
  `toolkit.md`'s model rule binds at a spawn; the root `CLAUDE.md` compensates for both.

## Dropped

- toolkit › procedures-are-skills (whole block, worth D): `.claude/commands/` does not exist, so
  nothing is left to decide, and "one kind of file per procedure" is one-home-per-fact applied to
  procedures.
- toolkit › tool-limits-on-the-agent, "an agent that cannot edit has its skill persist its output"
  (part): the code does otherwise; the main session writes the shaper's output (`SKILL.md:126`).
- pull-requests › pr-body, "an optional Mermaid diagram inside `<details>`" (part): a permission,
  it binds nothing.
- claude-md "The test", "When in doubt, cut" (part): read as a licence to cut existing lines
  (matrix-toolkit); replaced by "in doubt, the line is not written".
- claude-md › only-the-binding-constraint, "with a link to its decision" (part): a rule points
  nowhere by the owner's portability word.

## Not covered by this basis

- tooling › service-reads-its-settings (worth A), its principle half (who reads which setting;
  the root supplies only what the host alone knows; a layer written by another package only when
  it needs what that package alone knows). Both effect bases already state it
  (`setting-read-by-who-knows-it` or `input-supplied-by-who-knows-it`, and
  `layers-are-statics-of-their-service`). Stating it here too would make two rules state one
  requirement. It holds only if the effect group's judge keeps those rules, and only where they
  load: today the settings line never loads on `kernel/llm/llm.client.ts` (A18, run).
- tooling › service-reads-its-settings, its Effect spelling ("read with `Config` inside the
  service's own `Layer`, as it is built, so a missing variable fails that layer's build, naming
  it"). It follows from the effect rule's "the unit's own construction reads it", read with
  Effect's vocabulary. If the effect judge wants it stated, its example
  `Layer.effect(MaxOrders, Config.Number('MAX_ORDERS'))` belongs under that rule.
- toolkit › tool-limits-on-the-agent (worth B): "a tool limit as `disallowedTools`, not prose"
  lives only in one-home's example. The binding part, "the limit lives on the agent", is in the
  Requirement. If the owner wants the mechanism binding, it is one Claude Code idiom.

## Where the two derivations disagreed and what held

1. **Size.** Bottom-up 24 rules, top-down 10. Held: 18. Bottom-up split where today's text
   already stated something once (Biome overrides, the Effect and Alchemy halves, permalinks,
   agent limits); top-down folded independent requirements into one rule.
2. **One author.** Bottom-up a rule of its own; top-down inside commit-is-one-whole-change. Held:
   its own rule. The matrix asks the split; it stops at the squash while wholeness does not.
3. **Reading order.** Bottom-up its own rule; top-down inside history-explains-the-change. Held:
   its own rule, as it binds only multi-file changes and is refreshed on every push.
4. **A32, the seen body's wrong fact.** Bottom-up put "not rewritten" and "correct it in the
   description" into claim-only's Applicability; top-down into commit-is-one-whole-change's.
   Held: each half by subject. "Not rewritten" sits in commit-has-one-author's Requirement, where
   to correct sits in claim-only's Applicability, and neither names the other.
5. **Disputes.** Bottom-up derived "settle by a run" from claim-only's Purpose. Top-down put it in
   the Requirement. Held: top-down. A Purpose binds nothing, and the owner asked for agents that
   "not argue with themselves endlessly". The with/without run is inlined, so no link is needed.
6. **guard-change-seen-red.** Bottom-up: a principle plus a Biome idiom. Top-down: folded into
   claims-rest-on-a-run, with the allow-list clause only in an example, which it flagged itself as
   Not covered. Held: one principle carrying both, with "another configuration over the same files"
   written without the library. Folded, a B requirement would rest on an example.
7. **one-merge-at-a-time.** Bottom-up kept it; top-down derived it ("merging is a claim about
   main"). Held: kept. It is a B requirement, and that derivation is a reader's inference.
8. **lesson-changes-a-rule.** Bottom-up kept it; top-down derived it, reading "replace, not add"
   as the owner gate's "cost named". Held: kept (B, the same inference problem).
9. **The owner's gate.** Top-down's owner-gates-costly-changes gated every change to instructions
   and costly runs together. Held: bottom-up's narrower costly-run. Today an instruction change
   lands on the full check (toolkit-change-gated), and two subjects in one rule split anyway.
10. **agent-model-fits-the-task.** Top-down dropped the three-question pick (worth C). Held:
    bottom-up's effort-follows-the-risk. The matrix's verdict is "sharpen, keep the table", and
    memory explicit-model-for-typed-agents asks that model and effort be set on every start.
11. **Agent limits.** Bottom-up: a Claude Code idiom. Top-down: inside one-home-per-fact. Held:
    top-down. Added in the pairwise check: one-home's Applicability allows a safety limit
    repeated in a brief. Without it, one-home would flag the owner's own practice (A28, memory
    reviewer-briefs-carry-safety).
12. **one-example-per-ambiguous-line.** Bottom-up kept it; top-down derived it. Held: derived
    (worth C).
13. **pattern-not-instance, link-the-owner.** Both derived them. Held: absorbed, as one-home's
    Requirement now carries "the code is the home of what it holds".
14. **Permalinks.** Bottom-up: a GitHub idiom. Top-down: "at a fixed revision" in the claim rule.
    Held: top-down. It is one clause, and how-to-read is worth C.
15. **Settings.** Bottom-up: three rules (a principle and two idioms). Top-down: one idiom, sent
    to the Effect group. Held: neither. The principle is already the effect group's (two rules
    would state one requirement), and the Effect spelling follows from it. The plan-time Alchemy
    clause has no home in any other basis, so it stays here, to be filed with the Alchemy rules.
    Its mechanism was checked at `Platform.ts:609-634`.
16. **Layers.** rule-is-one-trait: top-down said idiom, bottom-up principle. Held: principle, as
    it names no library. commit-message-shape: bottom-up said principle, top-down idiom. Held:
    idiom, as gitmoji and Conventional Commits are a named convention with arbitrary values.
17. **Wording.** The commit template keeps top-down's "wrapped at 72", which bottom-up lost, and
    bottom-up's table, since a lookup stays a table. line-earns keeps top-down's structure, with
    a real scope in its Applicability and one example. "Restated signature, list a search
    reproduces" was moved out of line-earns into one-home, so the requirement is stated once.
18. **Found in the pairwise check, not in either derivation.** Both merge rules said "update the
    branch", which a rebase reads as rewriting seen commits. Now it reads "the trunk is merged
    into the branch", as the project did at `42b4a60ab3`.

## Where the cascade model does not fit

1. **Process rules bind at an action, not at a file.** A commit, a merge, a spawn or a dispute
   matches no path, so `paths:` cannot load the rule. `pull-requests.md` loads on `.github/**`,
   the model rule on `.claude/**`, and the settings rule never on `application/**` (A18, run).
   The model has no slot for an action trigger; these rules need an always-loaded set.
2. **A combination holds only when both rules load together.** pr-title needs the template and the
   squash rule in one context. The Effect half of service-reads-its-settings needs the effect
   group's rule loaded where workflow's `tooling.md` loaded. Code rules meet through `paths:`;
   process rules meet only if always loaded.
3. **A missing layer: house policy.** 40/80 lines, 50 characters, wrap at 72, the gitmoji pairs and
   the model ladder name nothing of the application, so they are no project fact. Another project
   picks other values, so they are no principle, and they are no library's API, so no idiom. They
   are kept here inside the rules that use them.
4. **A rule text read by a tool.** The doc lint parses the size line verbatim, including `make
   doc-lint` and its file path. The portable rule cannot replace that line until the lint changes
   in the same commit. By line-earns-its-place itself, only the split clause would earn the line,
   since the lint prints the limit.
5. **"Idiom" stretches past libraries.** The commit template (gitmoji and Conventional Commits) and
   the squash merge (GitHub) are tool and team conventions.
6. **Groups cut by folder do not match layers.** service-reads-its-settings is an Effect and
   Alchemy rule filed under workflow. "Two rules never state one requirement" is a check across
   groups that no per-group basis can close alone; this basis defers to the effect group.
7. **Rules about rules.** one-home-per-fact says "point to the home", while a portable rule may
   not link. That holds only through one-home's Applicability (a copied rule is its own home).
   line-earns-its-place, applied to the size rule, would cut most of it.
8. **A narrower case spans two subjects.** A32 needs commit-has-one-author ("not rewritten") and
   claim-only ("where the correction goes") read together. Each holds half in its own words; a
   reader who loads one sees only that half.
9. **The owner's word against a strict rule.** History §3C has 13 of 13 cases going to the owner;
   here, override #8 deferred docs against commit-is-one-whole-change. The model has no slot for
   "the owner sets this aside for one change", so a reviewer still flags it, and the record has to
   carry the override.
10. **Derived coverage is weaker than stated coverage for THE GOAL.** one-example-per-ambiguous-line
    needs three rules combined. No run shows that an implementing agent and a reviewing one make
    the same combination; only a run of each derived case would.
