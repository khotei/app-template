# Basis for the workflow group, derived top-down

Group: every `###` block of `.claude/rules/workflow/*.md` at `7d7465eec5` (`docs/rules-cleanup`):
30 blocks in 7 files (`grep -c '^### '`: claude-md 4, commit-scope 2, commits 7,
instruction-patterns 3, pull-requests 6, tooling 2, toolkit 6), plus the binding prose
"The test" of `claude-md.md:15-25`, which the matrix scores as a unit.
Inputs: the seven files, `matrix-toolkit.md` (workflow rows, O1-O3), `portability-workflow.md`,
`merged.md` (A18, A25, A32, A33; root causes 1-4, 8), `history.md` §1 and §3C, `format.md`,
`code-*.md` (config and test findings).

**Result.** 10 rules: 6 principles and 4 idioms. Nine belong to this group; the tenth
(`settings-read-where-owned`) is an Effect/Alchemy idiom misfiled here and should live with the
Effect layer rules (see Where the model fails). Of the 30 blocks plus "The test": 17 absorbed by
one rule, 10 derived by a combination of two, 2 project facts, 2 dropped. No block of worth A or B
is lost; one B detail (the allow-list clause of `guard-change-seen-red`) survives only as an
example, named in Not covered.

## 1. The basis, as traits

### line-earns-its-place (principle)
- **Subject:** a line of an instruction file: a rule, an agent's definition, a file an agent loads
  as standing instructions.
- **Requirement:** the line states a constraint that binds now and that the code, its checks and
  the surrounding style do not already teach, so that a reader without it would get the work wrong
  or waste real time; it is never narration of behaviour, a restated signature, a list a search
  reproduces, or the constraint's history (dates, superseded versions, ticket numbers).
- **Applicability:** holds for every file an agent loads as instructions. It does not hold for
  explanatory docs written for people, which may narrate and keep history. Where a check already
  prints the fix, no line is written about it.
- **Purpose:** every line is read in every session it loads in; a line that teaches nothing new
  costs attention, and one that restates the code drifts from it.
- Example: wrong "`OrderService.place` takes an `OrderDraft`" → right "an order is placed only
  after its stock is reserved; placing first oversold".

### one-home-per-fact (principle)
- **Subject:** where a fact, a constraint or a limit is written.
- **Requirement:** each fact is written once, in the home that is present whenever the thing it
  governs acts (the rule loaded for the files it governs, the definition of the agent it limits,
  the layer that uses the value); every other place points to that home or says nothing.
- **Applicability:** holds within one project. A rule written to be copied between projects
  points nowhere: it states its fact whole or leaves it out. A name of the project (a symbol, a
  path, a command) has the code as its home, so an instruction shows the pattern with a
  placeholder or a neutral example, and names a live thing only when it outlives the project's
  refactors: a library's API, a tool's command.
- **Purpose:** a fact with two copies goes stale in one of them, and a constraint kept away from
  what it governs is absent when that thing acts.

### claims-rest-on-a-run (principle)
- **Subject:** a statement that something works, fails, is refused, is fixed, or changes what an
  agent does.
- **Requirement:** it is made only after a run that would have failed were it false (a command and
  its output, a probe seen refused, a link opened on the lines it cites, at a fixed revision), and
  it names that run; a dispute over such a statement is settled by running it, never argued.
- **Applicability:** a choice and its trade-off need no run; a fact inside them does. A check that
  is added, changed or removed is a statement about every ban it holds over the files it touches.
  An example in an instruction is code, and passes the project's checks.
- **Purpose:** a later reader trusts what is written without rerunning it, and a check never seen
  failing proves nothing.
- Example: a change to one lint override claims that every ban over its files still holds; a
  later override of the same files may replace an earlier one's options, so each ban is seen
  refusing one probe, reverted after. A ban that says "only X" but is held by a deny-list is
  probed once per kind of thing it names.

### history-explains-the-change (principle)
- **Subject:** a message that stays in the project's history: a commit's body, and a pull
  request's description where it becomes the merged commit's body.
- **Requirement:** it lets a reader rebuild the change without the session that made it: what
  changed and why, the order to read its files (from the model to its callers and tests) with
  what each main change relies on, and each non-obvious choice in its own `Decision:` paragraph
  naming the trade-off or the rejected alternative.
- **Applicability:** a change of one file, or one whose reason is self-evident, needs no reading
  order and no `Decision:`. A description that will become history is kept true to the branch on
  every push. Content for the reviewer alone stays out of it.
- **Purpose:** history is the one record that outlives the ticket and the session; a reader of
  the log learns why without asking anyone.

### commit-is-one-whole-change (principle)
- **Subject:** what one commit on a working branch holds.
- **Requirement:** one change a reader can review at once: whole (its tests, and every doc or
  instruction it makes untrue, in the same commit), passing the project's full check, and from
  one author (the implementing agent, the owner's edits, a review's fixes each a commit of their
  own).
- **Applicability:** a commit its reviewer has seen is never rewritten: a correction is a later
  commit holding only what is new, and a wrong fact in a seen message is corrected in the
  description the main line keeps. A change too large to review at once splits into several
  changes, never into partial commits. A merge onto the main line may join a branch's commits;
  the rule binds the branch.
- **Purpose:** the reviewer reads one commit without jumping between commits or files, and the
  diff of two commits shows what one author changed.

### owner-gates-costly-changes (principle)
- **Subject:** a change to the instructions agents follow, and a run whose cost is far above the
  task's (a long evaluation, the most expensive model).
- **Requirement:** it starts only on the owner's word, asked with its cost named (time, tokens,
  the line it replaces).
- **Applicability:** reversible work inside a task the owner already agreed (a commit on the
  working branch, a review round, a cheap run) proceeds unasked. A change that passes the full
  check may land; only its costly evaluation waits for the word.
- **Purpose:** the owner pays for these runs and lives with what agents follow; asking about
  reversible work spends the owner's attention for nothing.

### rule-is-one-trait (idiom: traits-style rule files loaded by Claude Code)
- **Subject:** a rule of an agent's rule set.
- **Requirement:** one block: a kebab-case name, a Subject, one Requirement a reviewer answers yes
  or no from a diff, an Applicability saying where it holds and where it stops, and a Purpose
  readable with no link; all that binds sits in Requirement or Applicability; it names no other
  rule, file or link, and a rule narrower than another states its own scope in its Applicability.
- **Applicability:** a lookup stays a table and an ordered decision stays a list inside the block;
  an example follows the block, in a neutral domain. A procedure (a skill's steps) is not a rule
  and keeps its own shape.
- **Purpose:** the loader joins rule files with no precedence, so only the text decides which
  rule wins; a reader finds what binds, when and why at the same place of every rule, and any
  rule can be copied alone.

### commit-message-template (idiom: git with gitmoji and conventional types)
- **Subject:** every commit's message.
- **Requirement:** `<:gitmoji:> <type>(<scope>): <Subject>`, a blank line, the body wrapped at 72,
  the `Decision:` paragraphs, then `Refs: <ticket folder>` as the last paragraph before any
  trailers; the gitmoji is a `:shortcode:` from the closed pairs below; the subject is imperative,
  capitalised, without a trailing period, at most 50 characters past the prefix; the scope is the
  ticket's slug when the change has a ticket, else the area it touches.
- **Applicability:** `Refs:` only when the change has a ticket folder. A prefix the project's
  process adds to the subject (a step or round id, its source) does not count toward the 50.
- **Purpose:** `git log --oneline` lists what each commit does, a search finds a gitmoji by its
  text, and a closed list of kinds makes a search by type complete.
- Pairs: `:sparkles:` feat (new behaviour) · `:bug:` fix · `:recycle:` refactor (no behaviour
  change) · `:fire:` chore (removing code or files) · `:white_check_mark:` test (tests only) ·
  `:memo:` docs (docs and rules) · `:wrench:` chore (configuration) · `:hammer:` chore (scripts,
  build files) · `:rotating_light:` chore (linter setup or fixes) · `:construction_worker:` ci ·
  `:lipstick:` feat (UI and style) · `:lock:` fix (security) · `:tada:` chore (initial commit only)
  · `:rewind:` revert.

### squash-merge-keeps-the-description (idiom: GitHub pull requests)
- **Subject:** how a pull request reaches the main branch.
- **Requirement:** by a squash merge whose commit takes the PR title as its subject and the PR
  description, minus its one reviewer-only `<!-- … -->` block, as its body
  (`gh pr merge <n> --squash --body-file <file>`).
- **Applicability:** the reviewer-only block is never nested and never holds a literal `-->`,
  which would close it early and leak its notes into history. Nothing reaches the main branch
  any other way.
- **Purpose:** each PR becomes one commit on the main branch whose message is the description
  the reviewer approved, and that description is permanent history.

### settings-read-where-owned (idiom: Effect `Config` with an Alchemy stack; home: the Effect group)
- **Subject:** how code reads a setting neither the code nor the deploy stack knows (a secret, a
  log level).
- **Requirement:** the service that owns the setting reads it with `Config` inside its own layer,
  as that layer is built, so a missing value fails the build naming the key; the composition root
  provides only what the host alone knows (a client over a platform binding), never a `Config` of
  a value the stack owns.
- **Applicability:** a value the stack writes (a URL, a queue's address) comes from the caller. A
  variable several layers or tests read lives in one shared config module; one read by one layer
  is read inline there. A process no binding reaches reads the stack's values from the file the
  stack writes. A build tool and a script read their own settings where they use them.
- **Purpose:** one app layer runs locally and deployed alike; a read at module load, or in code
  the deploy plan evaluates, would capture the deployer's shell value into the deployed function.
- Example: `Layer.effect(MaxOrders, Config.Number('MAX_ORDERS'))`, provided by the app's layer.

## 2. Every block of today

| block of today | fate | by which rule(s) |
|---|---|---|
| claude-md "The test" (prose, l.15-25) | absorbed | line-earns-its-place ("When in doubt, cut" dropped: the matrix reads it as a licence to cut existing lines) |
| one-author-per-fact | absorbed + project fact | one-home-per-fact; the table of homes is the project's map (A25: a lesson's constraint goes to a `paths:`-scoped rule; rows for skills, agents, memory missing) |
| only-the-binding-constraint | absorbed | line-earns-its-place ("with a link to its decision" dropped: against portability) |
| requirement-is-a-traits-block | absorbed | rule-is-one-trait |
| size-limits | project fact + derived | numbers 40/80 and `make doc-lint` are policy; the split = one-home-per-fact + rule-is-one-trait. The lint parses this exact line (`.misc/lint/markdownlint-cli2.mjs:21-28`): moving or rewording it stops `make doc-lint` unless the lint changes in the same commit |
| one-change-per-commit | absorbed | commit-is-one-whole-change (its reading order goes to history-explains-the-change) |
| body-says-what-and-why | derived | history-explains-the-change + claims-rest-on-a-run; A32 (seen body corrected in the PR description) in commit-is-one-whole-change's Applicability |
| commit-format | absorbed | commit-message-template |
| subject-line | absorbed | commit-message-template ("round id and source" → the process's prefix; its definition is a project fact) |
| scope-of-the-subject | absorbed | commit-message-template (A33: ticket's slug, else the area; a micro has no ticket, so area) |
| decision-paragraph | absorbed | history-explains-the-change |
| refs-paragraph | absorbed | commit-message-template |
| lab-round-id | project fact | the lab's round ids `L<n>.<r>` and sources `(OWNER)`/`(REVIEW)`, owned by the lab skill's Rounds |
| gitmoji-and-type | absorbed | commit-message-template (`:rewind:` "of a rejected round" → "revert"; `:hammer:` "Makefile" → "build files") |
| pattern-not-instance | derived | line-earns-its-place + one-home-per-fact; the list of this template's stable anchors is a project fact |
| link-the-owner | derived | one-home-per-fact + line-earns-its-place |
| one-example-per-ambiguous-line | derived | line-earns-its-place + claims-rest-on-a-run (neutral domain from one-home-per-fact's Applicability) |
| squash-merge-with-the-description | absorbed + project fact | squash-merge-keeps-the-description; the repo setting (allow squash, default message) is a project fact |
| pr-title | derived | commit-message-template + squash-merge-keeps-the-description |
| pr-body | derived + project fact | history-explains-the-change + squash-merge-keeps-the-description; the template's sections and the optional Mermaid diagram are the project's template |
| how-to-read | derived + project fact | history-explains-the-change + claims-rest-on-a-run (squash rule keeps it in history); `make vendor-<lib>` pins a library's tag: project fact |
| reviewer-only-block | absorbed | squash-merge-keeps-the-description |
| one-merge-at-a-time | derived | claims-rest-on-a-run + squash-merge-keeps-the-description |
| service-reads-its-settings | absorbed + project fact | settings-read-where-owned; its Applicability map is the project's (Vite's two keys, `AppEnv`, `.alchemy/app.env`, `layerProcess`/`pollProcess`, the kernel config package) |
| guard-change-seen-red | absorbed | claims-rest-on-a-run (its Applicability and example) |
| dispute-settled-by-a-run | absorbed + project fact | claims-rest-on-a-run; "the no-op experiment" is defined in the project's sdd doc |
| lesson-changes-a-rule | derived | one-home-per-fact + owner-gates-costly-changes ("names the line it replaces": the cost the gate asks to name) |
| procedures-are-skills | dropped | worth D: no `.claude/commands/` exists, nothing to decide; the surrounding files teach it (line-earns-its-place) |
| tool-limits-on-the-agent | absorbed | one-home-per-fact (its home is the agent's definition, prose or `disallowedTools`); "its skill persists its output" dropped, the code does otherwise |
| toolkit-change-gated-by-make-check | derived + project fact | commit-is-one-whole-change + owner-gates-costly-changes; the replays and their cost are project facts |
| agent-model-fits-the-task | project fact + dropped | its "costliest model only on the owner's word" = owner-gates-costly-changes; roster, table, cap and report are the account's facts; the three-question pick is dropped as a rule (worth C: a miss costs tokens, not a bug) |

## 3. Combinations (each derivation, read as a reviewer would)

- pattern-not-instance: a project symbol's home is the code (one-home), and restating it teaches
  nothing new (line-earns) → name the pattern, show a neutral example.
- link-the-owner: search before writing (one-home); never list what a search reproduces
  (line-earns).
- one-example-per-ambiguous-line: a line read two ways does not make the reader get it right
  (line-earns) → one example; the example is code and passes the checks (claims-rest-on-a-run);
  none where a check prints the fix (line-earns' Applicability).
- body-says-what-and-why: what and why (history-explains); every fact names its run (claims).
- pr-title: the title becomes the squash subject (squash) → it follows the subject format
  (template).
- pr-body: the description becomes the squash body (squash) → it explains as history does
  (history-explains).
- how-to-read: reading order and what each change relies on (history-explains); a link written
  only after opening it, at a fixed revision (claims); kept true on every push
  (history-explains' Applicability).
- one-merge-at-a-time: "main stays green" is a claim, and the only run that shows it is a check on
  the main branch the merge lands on (claims), merged by squash (squash) → update the branch,
  rerun, merge one, repeat.
- lesson-changes-a-rule: the lesson's home is the rule governing its case, edited rather than
  added beside (one-home); a change to what agents follow starts on the owner's word (gate).
- toolkit-change-gated-by-make-check: lands passing the full check (commit-is-one-whole-change);
  its costly evaluation only on the owner's word (gate).
- size-limits' split: one rule is one whole block (trait), and each split file keeps the files it
  governs (one-home) → split by blocks, each file with its parent's `paths:`.

## 4. Conflicts of merged.md that touch the group

- A18 (who reads a client's secret): resolved toward `service-reads-its-settings`; carried by
  settings-read-where-owned. The resolution adds the same requirement to `layers-clients.md` as an
  Applicability, so two rules would state one requirement: one of them must go (see 6).
- A25 (a lesson about one layer): resolved, a lesson's constraint goes to a `paths:`-scoped rule;
  carried by one-home-per-fact ("present whenever the thing it governs acts").
- A32 (a seen body's unrun fact): resolved, corrected in the PR description; carried by
  commit-is-one-whole-change's Applicability.
- A33 (a micro's scope): resolved, the area; carried by commit-message-template ("ticket's slug,
  else the area"). The owner may still switch to the slug (toolkit O1): open, optional.
- Matrix O3 is A25; O1 is A33; O2 is A18. None stays open for the owner in this group, except the
  optional slug of A33.

## 5. Not covered

- `guard-change-seen-red`'s allow-list clause ("a rule that says only X, held by a deny-list,
  probes each class it names") lives only in claims-rest-on-a-run's example; a reviewer applying
  the requirement alone may miss it. Worth B. If the owner wants it binding, it goes into that
  rule's Applicability, not into a new rule.

## 6. Where the cascade model does not fit this group

1. **Process rules bind at an action, not at a file.** A commit, a merge, a spawn and a dispute
   have no file to match, so `paths:` cannot load them: `pull-requests.md` loads only on
   `.github/**`, and the spawn rule only on `.claude/**`. The model's three layers describe code;
   these are principles of the team's process and need an always-loaded set of their own.
2. **A combination works only when both rules load together.** pr-title needs the template and
   the squash rule in one context. Code rules meet through `paths:`; process rules meet only when
   both are always loaded.
3. **Some "project facts" are policies, not names.** The 40/80 limits, the gitmoji pairs, the
   model roster, which runs need the owner's word: the owner's choices. A map of names and
   folders is the wrong home; they need a policy file the rules do not link.
4. **A project fact can be read by a tool.** The doc lint parses the size-limits line verbatim;
   rehousing it is a code change in the same commit.
5. **"Idiom" stretches past libraries.** The commit template, gitmoji and squash merge are tool
   and team conventions (git, GitHub), not a library's API.
6. **Groups cut by folder do not match layers.** `service-reads-its-settings` is an Effect/Alchemy
   idiom filed under workflow; with A18 the Effect group gets the same requirement. "Two rules
   never state one requirement" needs a merge across groups.
7. **A narrower case can span two subjects.** A32 is about a commit body's fact (history) and a
   seen commit (commit content); written into one rule's Applicability it reaches into the other's
   subject without naming it.
