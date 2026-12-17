# Basis, bottom-up: the workflow group

Group: every `###` block of `.claude/rules/workflow/*.md` at `7d7465eec5` (branch `docs/rules-cleanup`):
claude-md 4, instruction-patterns 3, toolkit 6, commits 7, commit-scope 2, pull-requests 6,
tooling 2 = **30 blocks** (`grep -c '^### '`). The binding prose "The test" (claude-md.md:15-25) is
no `###` block; it is used below as the general it is, and counted apart.

Inputs read whole: the 7 rule files; matrix-toolkit.md rows for `.claude/rules/workflow` (l.24-95);
portability-workflow.md; merged.md entries A18, A25, A28, A32, A33, root causes 1-8, B1-B3; format.md;
history.md rejection reasons. Checked by hand: `.misc/lint/markdownlint-cli2.mjs:19-28` parses the
size-limits line by its exact text; `.claude/commands` does not exist; `disallowedTools` is on
shaper, researcher and reviewer, not on implementer.

Result: **24 rules** (18 principle, 6 idiom) for 30 blocks. 14 blocks are absorbed by one rule,
5 are split across rules, 9 follow from a combination, 1 is a project fact, 1 is dropped
(14 + 5 + 9 + 1 + 1 = 30). Every block of worth A or B keeps its requirement.

## 1. Bare requirements, clustered by what they protect

| Cluster (what it protects) | Members (bare requirement) |
|---|---|
| **R. The permanent record explains itself** (a later reader of the log needs no session) | commit-format (message has a fixed shape) · subject-line (subject's form and length) · scope-of-the-subject (scope = ticket slug, else area) · gitmoji-and-type (closed pairs) · refs-paragraph (names the ticket folder) · lab-round-id (subject opens with the round) · decision-paragraph (one paragraph per non-obvious choice) · body-says-what-and-why (what and why; only seen facts) · pr-title (title is a subject line) · pr-body (body has sections and Decisions) · how-to-read (reading order, what each change relies on, checked links) · reviewer-only-block (review notes never reach the record) · squash-merge (trunk commit = title + description) |
| **V. What lands was verified in the state it lands in** | one-change-per-commit (whole, green, one author, reading order) · one-merge-at-a-time (checked on the current trunk) · toolkit-change-gated (lands on the full check) · guard-change-seen-red (a ban is seen failing) |
| **I. An instruction stays true and is read one way** | "The test" (a line earns its place by changing behaviour) · one-author-per-fact (one home, others link) · link-the-owner (grep first, never list what a search reproduces) · only-the-binding-constraint (no history in an instruction) · pattern-not-instance (name the pattern) · one-example-per-ambiguous-line (one example settles the reading) · requirement-is-a-traits-block (the trait shape) · size-limits (40/80 lines) · lesson-changes-a-rule (a lesson replaces a line in a scoped file) · procedures-are-skills (one kind of file per procedure) · tool-limits-on-the-agent (a limit lives on the agent) |
| **E. Evidence over argument, spend by risk** | dispute-settled-by-a-run (settle by a run) · agent-model-fits-the-task (model and effort by three questions) · toolkit-change-gated, second half (costly replays on the owner's word) |
| **S. A setting is read where it is owned** | service-reads-its-settings (alone; an architecture rule filed under workflow) |

## 2. The basis, as traits

### Principles

### commit-is-one-whole-change
- **Subject:** a commit pushed for review.
- **Requirement:** it holds one change a reader can review at once: whole, with the tests and docs
  that change makes true, never a part of it alone, and it passes the project's full check.
- **Applicability:** every commit that leaves the author's machine, an instruction or tooling change
  included. On a branch that lands by squash it is the unit of review, not of the trunk's history.
- **Purpose:** a reviewer sees the change whole in one commit, and a red commit cannot hide behind a
  later green one.

### commit-has-one-author
- **Subject:** whose work a commit holds.
- **Requirement:** the work of each author (the implementing agent, the owner's own edits, a
  review's fixes) is a commit of its own, and a later commit holds only what is new since the last.
- **Applicability:** a branch under review. The squash that lands the branch joins these commits
  into one, and there the rule no longer applies.
- **Purpose:** a diff of two commits shows what one author changed, so review goes commit by commit.

### record-says-what-and-why
- **Subject:** a commit message, and a change description that becomes one.
- **Requirement:** it says what changed and why, and gives each non-obvious choice a paragraph of
  its own, `Decision:`, stating the choice and its trade-off, the rejected alternative or what it
  implies downstream.
- **Applicability:** every commit and change description. A choice is non-obvious when a later
  reader could "fix" it back; an obvious one takes no paragraph. The history of a constraint
  lives here, never in the instruction that states the constraint.
- **Purpose:** a reader of the log learns why without the session or the ticket.

### claim-only-what-was-seen
- **Subject:** a statement of fact in anything a later reader trusts without rerunning it: a commit
  body, a change description, a report, an instruction's example, a link.
- **Requirement:** it is written only when the writer observed it (a command's output, named with
  its result; a page opened; an example run through the checks), and otherwise it is marked
  unverified or left out.
- **Applicability:** facts: a number, a behaviour, "X fails", "this link lands on lines 10-14",
  "this instruction line changes what an agent does". A choice and its trade-off are judgement and
  need no run; a fact inside them does. A record a reviewer has already seen is not rewritten to
  correct it; the correction goes into the change description that becomes the permanent record.
- **Purpose:** a reader trusts the record without rerunning anything, and a dispute ends at an
  observation, not an argument.

`Tests pass` → `` `<test command>`: 212 passed, 0 failed ``

### change-names-its-reading-order
- **Subject:** the description of a change under review (a commit body, a pull request's).
- **Requirement:** it names the order to read the changed files in, from the model to its callers
  and tests, and for each main change the code it relies on and the decision behind it.
- **Applicability:** a change of more than one file. A pull request's is written when it opens and
  refreshed on every push, since a push can change the order.
- **Purpose:** the change reads without the session that made it, and the order stays in the
  permanent record.

### trunk-takes-one-commit-per-change
- **Subject:** how a reviewed change reaches the trunk.
- **Requirement:** as one squash commit whose subject is the change's title and whose body is its
  reviewed description, without what was meant only for review.
- **Applicability:** a repository whose trunk changes only through reviewed merge requests. Until
  the squash, the branch's commits keep their own scope.
- **Purpose:** each change is one commit of the trunk's history, and its message is what a
  reviewer approved.

### merge-on-the-current-trunk
- **Subject:** the order of merges into the trunk.
- **Requirement:** a change merges only after its full check and CI passed on the trunk as it is
  now: when the trunk moved since the branch was last updated, the branch is updated and checked
  again; several ready changes merge one at a time.
- **Applicability:** every merge into the trunk; not a private branch's own rebases.
- **Purpose:** each merge was checked on the trunk it lands on.

### commit-message-shape
- **Subject:** the shape of a commit message.
- **Requirement:** `<gitmoji :code:> <type>(<scope>): <Subject>`, then the body, then one
  `Decision:` paragraph per decision, then `Refs: <ticket folder>/` last before any trailers; the
  subject imperative, capitalised, without a trailing period, at most 50 characters past the
  prefix; the gitmoji and type a pair of the table; the scope the ticket's slug when the change
  has a ticket, otherwise its area.
- **Applicability:** every commit. `Refs:` only when the change has a ticket folder. A tag the
  project's own process puts at the head of the subject (a step id) is part of the prefix.
- **Purpose:** the one-line log lists what each commit does; a search by gitmoji text, type or slug
  finds every commit of its kind; the log leads back to the ticket.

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

### instruction-earns-its-line
- **Subject:** a line of an instruction an agent loads (a project memo, a rule, a skill).
- **Requirement:** it is written only when an agent would get the thing wrong, or lose real time,
  without it, and the code, the stack or the surrounding style would not tell it anyway.
- **Applicability:** what passes: a binding decision with the alternative a reader would "fix"
  back, an invariant types cannot express, coupling across packages, a non-obvious ordering or
  version quirk, a boundary. What fails: narration of behaviour (what a function does, a
  signature, a test walkthrough), dates, superseded chains, ticket numbers, tombstones. In doubt,
  the line is not written.
- **Purpose:** every line is paid for in every session that loads it, so it earns its place only
  by changing what the agent does.

### one-home-per-fact
- **Subject:** where a fact of the project is written.
- **Requirement:** each fact has one home; every other place points to that home or leaves the fact
  out, and never restates it. The code is the home of what it holds: a name, a signature, a list a
  search reproduces.
- **Applicability:** docs, memos, maps, skills and code. Inside a portable rule set a rule points
  nowhere: the home of a requirement is the one rule that states it, and the others leave it out.
  A name stable by decision (a package, a build target, a library's API) may be named where used.
- **Purpose:** a restated fact goes stale in one of its copies, and a line a rename breaks held
  what, not why.

### one-example-per-ambiguous-line
- **Subject:** an instruction line a reader could apply two ways.
- **Requirement:** it carries one example that shows the meant reading, inline `wrong → right` or a
  short diff whose removed line ends in `// why` and whose added line passes the project's checks,
  in a neutral domain (an `Order`, a `Customer`), never the project's own model.
- **Applicability:** not where a check already prints the fix; a line with one reading takes none.
- **Purpose:** the example settles the reading, so the writer and the reviewer apply it alike.

### rule-is-one-trait
- **Subject:** a rule of a portable rule set.
- **Requirement:** it is one trait: a kebab-case name; Subject, what it applies to; Requirement, one
  requirement; Applicability, where it holds and where it stops, in its own words; Purpose, why,
  readable without a link. All that binds sits in Requirement or Applicability, and it names no
  other rule, path, link or symbol of one application.
- **Applicability:** every rule meant to work when pasted into another project; a project's own map
  of folders and names is not a rule and keeps its paths. A narrower rule states its own scope; a
  general rule never lists exceptions by name. An ordered list of questions stays a list, a
  lookup a table.
- **Purpose:** a reader finds what binds, when and why at one place in every rule, and a rule
  copied alone still works.

### instruction-file-within-its-limit
- **Subject:** the length of an always-loaded project memo and of a rule file.
- **Requirement:** a memo 40 lines, a rule file 80; a file over its limit splits into files of the
  same scope, keeping every requirement.
- **Applicability:** files an agent loads by itself; not docs read on demand.
- **Purpose:** a file is paid for in every session it matches, and a split keeps each requirement
  without growing the load.

### lesson-replaces-a-line
- **Subject:** a lesson learned while building or reviewing.
- **Requirement:** on the owner's OK it edits the narrowest instruction that loads where the lesson
  binds (a path-scoped rule or a skill, never an always-loaded memo) and replaces a line rather
  than adding one beside it, the change naming the line it replaced.
- **Applicability:** lessons about how to build or review; one about a single package or layer goes
  to a rule scoped to its paths. A fact of one change belongs to that change's record.
- **Purpose:** a file that only takes lines grows until no session reads it whole.

### effort-follows-the-risk
- **Subject:** the model and effort of each agent a session spawns, reviewers and researchers too.
- **Requirement:** they are set on every spawn and named with a one-line reason, chosen by three
  questions: does a check (a test, the type checker, the linter) catch the task's error; how wide
  is its context (a file, a module, several); is it subtle (concurrency, a retry, money, security,
  lost data, a contract fixed once deployed). A run that falls short runs again one notch higher.
- **Applicability:** a harness where each spawn may set model and effort; the ladder of settings is
  the project's own.
- **Purpose:** a setting copied by habit spends where a check already catches the error and saves
  where nothing does; an agent definition's default wins when the spawn sets nothing.

### costly-spend-on-the-owners-word
- **Subject:** a run beyond the project's ordinary spend: an evaluation of hours or millions of
  tokens, or a model tier above the usual ladder.
- **Requirement:** it starts only on the owner's word, asked with its cost named.
- **Applicability:** costly runs only; checks, reviews and ordinary spawns need no ask. A quota the
  project allows without asking is the project's own fact.
- **Purpose:** the owner decides where the budget goes; an unasked costly run spends what other work
  needed.

### guard-seen-failing
- **Subject:** a change to a check that refuses code: a lint rule or plugin, an import boundary in a
  package manifest, a type-project reference, a check script.
- **Requirement:** each ban it adds, changes or removes is first seen failing on one probe, an
  import or line that this ban alone refuses, reverted after; a ban that says "only X" is an
  allow-list, and where only a deny-list can hold it, each class it names (a local package, a
  built-in, an installed package) gets its probe.
- **Applicability:** checks that refuse; not formatters, not checks that only report.
- **Purpose:** a check that never failed proves nothing.

### setting-read-by-its-owner
- **Subject:** a setting neither the code nor the deploy stack knows (a secret, a log level, a limit).
- **Requirement:** the unit that owns it reads it as that unit is built; the program's root supplies
  only what the host alone knows (a client over the platform's binding, the platform itself),
  never a value a unit reads for itself.
- **Applicability:** settings of running services. A value the deploy stack owns (a database URL, a
  bucket name) comes from the caller. A build tool and a script read their own settings where
  they use them. A unit is written by another package only when it needs what that package alone
  knows.
- **Purpose:** one composition runs locally and deployed, and a missing setting fails the build of
  the unit that needs it, naming it.

### Idioms

### github-squash-without-review-notes (GitHub)
- **Subject:** a pull request's description and its squash merge on GitHub.
- **Requirement:** reviewer-only content (a self-check, how to test, screenshots) lives in one
  `<!-- … -->` block, never nested and with no literal `-->` inside, and the merge is
  `gh pr merge <n> --squash --body-file <file>`, the file being the description without that block.
- **Applicability:** GitHub repositories that allow squash merging with the default message "Pull
  request title and description". GitHub keeps HTML comments in a squash body, so the body file,
  not GitHub, removes the block.
- **Purpose:** review notes never leak into the trunk's history; a nested comment or a stray `-->`
  closes the block early.

### pr-links-are-permalinks (GitHub)
- **Subject:** a link from a pull request's description to lines of code or docs.
- **Requirement:** a permalink at the commit it describes (the head sha); a library's source at the
  tag the project pins.
- **Applicability:** links to lines; a link to a whole repository or a web page is outside it.
- **Purpose:** a branch link drifts as commits land, and the description outlives the branch in the
  squash body.

### agent-limits-on-the-agent (Claude Code)
- **Subject:** a limit on what a subagent may do: a tool it may not use, an action it never takes.
- **Requirement:** it lives in the agent's own definition: a tool limit in `disallowedTools`, a limit
  the frontmatter cannot express (never delete untracked files, never print a secret) in its
  body; never only in the skill or prompt that starts it.
- **Applicability:** Claude Code subagents; a prompt may repeat a limit but is never its only place.
- **Purpose:** the limit holds whichever skill or session starts the agent.

### effect-config-in-the-layer (Effect)
- **Subject:** reading a setting in an Effect service.
- **Requirement:** with `Config` inside the service's own `Layer`, as it is built: a variable one
  layer reads is read inline there; one several layers, stacks or tests read is one shared `Config`
  in the project's config module; a setting of the service's own is read by a layer beside the
  service, which the application's layer provides.
- **Applicability:** Effect services; not module top level, not a script or a build config.
- **Purpose:** the read happens when the layer is built, so a missing variable fails that layer's
  build, naming it.

`Layer.effect(MaxOrders, Config.Number('MAX_ORDERS'))`, beside `MaxOrders`, provided by the app's layer.

### alchemy-stack-value-not-read-at-plan (Alchemy)
- **Subject:** a value an Alchemy stack owns (a resource's URL, name or binding).
- **Requirement:** code the deploy plan evaluates never reads it through `Config` from the
  environment: a deployed function takes it from the stack's binding, and a long-running process
  the plan never runs reads it from the env file the stack writes.
- **Applicability:** Alchemy stacks that deploy functions; a secret a service's own layer reads is
  outside it.
- **Purpose:** a read at plan time binds the deployer's shell value into the function through
  Alchemy's config hook, so the wrong value ships.

### biome-override-probes-overlapping-bans (Biome)
- **Subject:** a change to a Biome override or plugin.
- **Requirement:** besides its own bans, every ban of every other override matching the same files
  is seen failing on a probe after the change.
- **Applicability:** Biome configurations with several `overrides` on overlapping globs.
- **Purpose:** a later Biome override replaces an earlier one's options, so a change to one can
  silently drop another's ban.

## 3. Mapping: block of today | fate | by which rule(s)

| Block of today | Fate | By which rule(s) |
|---|---|---|
| claude-md › one-author-per-fact | absorbed; its table of homes is a project fact | one-home-per-fact |
| claude-md › only-the-binding-constraint | derived | instruction-earns-its-line + record-says-what-and-why |
| claude-md › requirement-is-a-traits-block | absorbed | rule-is-one-trait |
| claude-md › size-limits | absorbed; `make doc-lint` and the lint's parse of the line are project facts | instruction-file-within-its-limit |
| instruction-patterns › pattern-not-instance | derived; the template's stable infrastructure is a project fact | one-home-per-fact + rule-is-one-trait |
| instruction-patterns › link-the-owner | derived | one-home-per-fact + instruction-earns-its-line |
| instruction-patterns › one-example-per-ambiguous-line | absorbed; "its API is checked" by claim-only-what-was-seen | one-example-per-ambiguous-line |
| toolkit › dispute-settled-by-a-run | derived | claim-only-what-was-seen + instruction-earns-its-line |
| toolkit › lesson-changes-a-rule | absorbed (A25 applied) | lesson-replaces-a-line |
| toolkit › procedures-are-skills | dropped | — |
| toolkit › tool-limits-on-the-agent | absorbed (idiom); "its skill persists the output" dropped | agent-limits-on-the-agent |
| toolkit › toolkit-change-gated-by-make-check | derived; the replays and their cost are project facts | commit-is-one-whole-change + costly-spend-on-the-owners-word |
| toolkit › agent-model-fits-the-task | split; model table, roster, `sonnet` ban, report line are project facts | effort-follows-the-risk; costly-spend-on-the-owners-word (top tier) |
| commits › commit-format | absorbed; `docs/tickets/` is a project fact | commit-message-shape |
| commits › subject-line | absorbed; round id and source are project facts | commit-message-shape |
| commits › scope-of-the-subject | absorbed (A33 applied: no ticket → area) | commit-message-shape |
| commits › decision-paragraph | absorbed | record-says-what-and-why |
| commits › refs-paragraph | absorbed | commit-message-shape |
| commits › lab-round-id | project fact (the lab's Rounds) | — |
| commits › gitmoji-and-type | absorbed (table as context); "rejected round" is a project fact | commit-message-shape |
| commit-scope › one-change-per-commit | split | commit-is-one-whole-change; commit-has-one-author; change-names-its-reading-order |
| commit-scope › body-says-what-and-why | derived (A32 applied in claim-only's Applicability) | record-says-what-and-why + claim-only-what-was-seen |
| pull-requests › squash-merge-with-the-description | split | trunk-takes-one-commit-per-change; github-squash-without-review-notes |
| pull-requests › pr-title | derived | trunk-takes-one-commit-per-change + commit-message-shape |
| pull-requests › pr-body | derived; template sections are a project fact; the optional diagram dropped | trunk-takes-one-commit-per-change + record-says-what-and-why |
| pull-requests › how-to-read | derived; links by the idiom; `make vendor-<lib>` is a project fact | change-names-its-reading-order + claim-only-what-was-seen (+ pr-links-are-permalinks) |
| pull-requests › reviewer-only-block | absorbed (idiom) | github-squash-without-review-notes |
| pull-requests › one-merge-at-a-time | absorbed | merge-on-the-current-trunk |
| tooling › service-reads-its-settings | split; its exception map is project facts | setting-read-by-its-owner; effect-config-in-the-layer; alchemy-stack-value-not-read-at-plan |
| tooling › guard-change-seen-red | split | guard-seen-failing; biome-override-probes-overlapping-bans |
| (prose) claude-md "The test", l.15-25 | absorbed, now a block | instruction-earns-its-line |

## 4. Derivations by combination

- only-the-binding-constraint: a date or tombstone changes no behaviour (earns-its-line); history goes to the change record (record-says).
- pattern-not-instance: the code is a name's home (one-home); a rule names no application symbol and uses neutral examples (rule-is-one-trait).
- link-the-owner: point to the home (one-home); a line a rename breaks held "what", so it is not written (earns-its-line).
- dispute-settled-by-a-run: "this line changes what an agent does" is a fact (claim-only) and the test of a line (earns-its-line).
- toolkit-change-gated-by-make-check: a toolkit change is a commit, so it passes the full check; the replays are costly runs.
- body-says-what-and-why: what and why (record-says); a fact only when seen, the correction in the description (claim-only).
- pr-title: the title becomes the squash subject (trunk-takes), so it has the subject shape (commit-message-shape).
- pr-body: the description becomes the squash body (trunk-takes), so it carries what, why and Decisions (record-says).
- how-to-read: reading order and reliance (reading-order); each link opened before written (claim-only); permalinks (idiom).

## 5. Project facts that leave the rule set

- one-author-per-fact table: homes are `<layer>/CLAUDE.md`, `.claude/rules/<domain>/*.md`, `docs/knowledge/*.md`, `docs/knowledge/decisions.md`, a lab's `lab.md` in `docs/tickets/` or a micro's first commit, `git log`; A25: a lesson about one layer goes to a rule scoped by `paths:`. The table lacks rows for skills, agents and memory (matrix-toolkit l.31).
- size-limits: `make doc-lint` checks it, and `.misc/lint/markdownlint-cli2.mjs:19-28` reads the numbers from the exact line `- **Requirement:** a \`CLAUDE.md\` <n> lines, a rule <n>, checked by \`make doc-lint\`.` in `.claude/rules/workflow/claude-md.md`; it throws when the line is reworded or moved.
- only-the-binding-constraint: history lives in commit `Decision:` paragraphs and the lab's Knowledge.
- pattern-not-instance: the template's stable anchors (workspaces, `make` targets, the transaction, the event queue, the test harnesses).
- one-change-per-commit and one-merge-at-a-time: the full check is `make check`; the unit is a lab's step or a task; "the owner" is the project's owner.
- commit-format: the ticket folder is `docs/tickets/<folder>/`.
- subject-line and lab-round-id: a lab commit opens with its round `L<n>.<r>` and source `(OWNER)`/`(REVIEW)`, owned by `.claude/skills/lab/SKILL.md` › Rounds; these sit in the prefix.
- scope-of-the-subject: the slug is the lab's (`monorepo-setup`); areas `api`, `domain`, `ci`, `tooling`; a micro takes its area (A33).
- gitmoji-and-type: `:rewind:` marks the revert of a rejected round.
- pull-requests: template `.github/PULL_REQUEST_TEMPLATE.md` (pr-body's sections), example `.github/PULL_REQUEST_example.md`; library tags pinned by `make vendor-<lib>`; the repository setting is not queried (merged.md §5).
- body-says-what-and-why: the lab never amends a seen commit (SKILL rail 5), so a correction goes to the PR body (A32).
- service-reads-its-settings: `@app-template/kernel/config`, `AppEnv`, `.alchemy/app.env`, `<App>App.layerProcess`, `pollProcess`, `layerFromConfig`, Vite reads `API_PROXY_URL` and `WEB_PORT`, `make app-start`; its `paths:` never load on `application/**` or `kernel/**` (A18, run in merged.md).
- guard-change-seen-red: "guard" is this project's word for a Biome override or plugin, a manifest's `exports` or dependencies, a `tsconfig` reference, a check script.
- toolkit-change-gated-by-make-check: the replays of sdd.md › Evaluating the toolkit, hours and millions of tokens.
- agent-model-fits-the-task: models `opus`, never `sonnet`, `fable high` once per lab step past `opus xhigh`; the task-to-setting table; "at medium a review against written lines matched high"; a step's report lists each agent's model, effort and tokens.
- tool-limits-on-the-agent: implementer has no `disallowedTools`; reviewer's body lacks the safety lines (A28).
- procedures-are-skills: no `.claude/commands/`; a colon is reserved for plugin namespaces.
- Loading: pull-requests.md loads on `.github/**`, but binds when a PR opens or merges; toolkit.md's agent-model binds at spawn.

## 6. Dropped

- procedures-are-skills: matrix D; `.claude/commands` does not exist, nothing is left to decide; "one kind of file per procedure" is one-home-per-fact applied to procedures.
- tool-limits-on-the-agent, "an agent that cannot edit has its skill persist its output": the matrix asks to drop it; the main session writes the shaper's output (SKILL.md:126).
- pr-body, "an optional Mermaid diagram inside `<details>`": a permission, it binds nothing.

## 7. Open, not mine

- A18 (`service-reads-its-settings` fitted to the code) rests on the proposed No-go "a rule is fitted to the code", which the owner has not confirmed (merged.md §2a).
- A33: the scope of a micro is the area; switching to the slug is the owner's optional call.
- lesson-replaces-a-line drops today's "or a check" (memories: a new architecture constraint is a rule, never a guard). Flagged: the owner may want it back.
- B1 (one tie-break) and B2 (review loop) are outside this group's blocks but decide how often claim-only-what-was-seen's correction path is used.

## 8. Where the cascade model fails here

1. Workflow rules bind at an action (a PR opens, an agent spawns, a merge), not at a file path; Claude Code's `paths:` filter by files touched, so "narrower wins by text" holds only if the rule is loaded. Today: pull-requests.md on `.github/**`, agent-model in toolkit.md on `.claude/**`, service-reads-its-settings never on `application/**` (A18 run). The model has no trigger slot for an action.
2. A third layer is missing: a house convention with arbitrary values (the gitmoji table, 50 characters, 40/80 lines). It names nothing of the application, so it is no project fact, and another project may pick other values, so it is no principle.
3. Rules about rules (rule-is-one-trait, one-home-per-fact, instruction-earns-its-line) constrain the rule set itself. one-home-per-fact says "point to the home", which a portable rule may not do; it holds only with the Applicability that inside a rule set the home of a requirement is the one rule stating it.
4. size-limits is also the lint's input: the lint parses that rule's exact line, path included. A rule text that a tool reads cannot be pasted or reworded freely; the model's "project facts live outside the rule set" breaks for it.
5. service-reads-its-settings is an architecture rule filed under workflow. Its principle half meets layers-clients' rule from the effect group (A18): bottom-up inside one group cannot see that two groups will state one requirement.
6. Derived coverage is weaker than stated coverage for THE GOAL: an agent must combine two rules to reach "settle a dispute by a run" or "the PR title has the subject's shape". Whether agents combine them is not shown; only a run of each derived case would show it.
