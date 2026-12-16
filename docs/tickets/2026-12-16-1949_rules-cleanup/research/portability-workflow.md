# Portability audit: `.claude/rules/workflow/*.md`

Slice: 7 files, 30 `###` rule blocks. Paste target: any repository using Claude Code (git, GitHub).
Symbols checked by `git grep -n '<symbol>' -- '*.ts'` (hits): `AppEnv` 68, `layerProcess` 9,
`pollProcess` 5, `layerFromConfig` 33, `API_PROXY_URL` 9, `WEB_PORT` 8, `app.env` 43,
`@app-template/kernel/config` 22, `MaxOrders` 0 (neutral example). Make targets checked in
`Makefile`: `check` (l.127), `doc-lint` (l.6,127), `vendor-*` (l.7,187), `app-start` (l.5).
Decision anchors exist: `decisions.md` l.2200, 2249, 2279, 2356; `sdd.md` l.133 (Evaluating the
toolkit), `tooling.md` l.366 (Environment). `disallowedTools` used in `.claude/agents/*.md`;
`.claude/commands/` does not exist.

Tie kinds: R = link to another rule file (or a rule file named), D = link to `docs/knowledge/`, a
decision, a ticket, a skill; P = repository path; S = symbol of this app (make target, class, env
key, package); H = project history/number/term of this project's process (lab, round, owner,
replays); V = `repos/` path; X = external URL.

Totals: portable 8, portable-after-trim 13, stack-pattern 3, project-fact 1, mixed 5.

## claude-md.md (`paths:` `**/CLAUDE.md`, `.claude/**`, `docs/knowledge/**`)

Intro l.10-13 links R2 (instruction-patterns.md, toolkit.md). Section "The test" l.15-25 binds
(two questions, what passes/fails) but is prose outside any `###` block.

| rule id | class | ties (kinds and counts) | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| one-author-per-fact (l.29) | mixed | P5 (`<layer>/CLAUDE.md`, `.claude/rules/<domain>/*.md`, `docs/knowledge/*.md`, `decisions.md`, `docs/tickets/`) l.37-41; H2 (`lab.md`, "a micro's first commit") l.41 | yes ("a restated fact goes stale") | general of the instruction-writing group | Cut: l.30-33 is the pattern; the table l.35-42 is this repo's map of homes. |
| only-the-binding-constraint (l.44) | portable-after-trim | D1 (requires "a link to its decision") l.46; H1 ("the lab's Knowledge") l.48 | partly: says where history lives, not why a rule must not carry it | narrows one-author-per-fact to history | Requirement itself mandates a link to a decision: conflicts with the owner's "no links" aim. Cut: "with a link to its decision", "the lab's Knowledge" → "the change's record". |
| requirement-is-a-traits-block (l.52) | portable | X1 (traits.sh) l.61 | yes | general of rule shape | Adds `Applicability` beyond traits.sh's Subject/Requirement/Purpose. |
| size-limits (l.66) | portable-after-trim | S1 (`make doc-lint`) l.68; D1 (decision) l.72 | yes ("paid for in every session it matches") | narrows requirement-is-a-traits-block to length | Cut `make doc-lint` and the link; 40/80 are policy, keep. |

## commit-scope.md (no `paths:`, always loaded; matches "every commit")

Intro l.3 links R1 (commits.md).

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| one-change-per-commit (l.5) | portable-after-trim | S1 (`make check`) l.8; H2 ("a lab's step", "the owner") l.8,12; D1 (decision) l.13 | yes | narrows commit-format to what one commit holds | Cut `make check` → "the repo's full check", "lab's step" → "a planned step". |
| body-says-what-and-why (l.15) | portable | R0 explicit; depends on `Decision:` defined in commits.md (implicit) | yes | narrows commit-format to the body | Names `Decision:` paragraph without saying where it is defined. |

## commits.md (no `paths:`, always loaded)

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| commit-format (l.3) | portable-after-trim | R1 (commit-scope.md) l.6; P1 (`Refs: docs/tickets/<ticket folder>/`) l.16 | yes | general of commit group | Cut `docs/tickets/` → `<ticket folder>`. |
| subject-line (l.19) | portable-after-trim | H2 ("round id and source": lab `L<n>.<r>` and `(OWNER)`/`(REVIEW)`, defined only in `.claude/skills/lab/SKILL.md:265-270`) l.22 | yes | narrows commit-format to subject | "source" is undefined in the file. Cut to "past the prefix". |
| scope-of-the-subject (l.26) | portable-after-trim | H2 (`lab`, `monorepo-setup` slug) l.28; S-ish areas (`api`, `domain`) l.28 | yes | narrows commit-format to `<scope>` | Cut "lab's slug (`monorepo-setup`)" → "the ticket's slug"; areas as neutral examples. |
| decision-paragraph (l.32) | portable | none | yes | narrows commit-format to Decision | |
| refs-paragraph (l.39) | portable | none (ticket folder generic) | yes | narrows commit-format to Refs | |
| lab-round-id (l.44) | project-fact | D1/P1 (`.claude/skills/lab/SKILL.md › Rounds`) l.46; H1 (lab, round) | partly | narrows subject-line to lab commits | Pure pointer to the lab skill; the rule is empty without it. Belongs in the lab skill. |
| gitmoji-and-type (l.51) | portable-after-trim | H1 (`:rewind:` "revert of a rejected round") l.71; S1 (Makefile) l.65 | yes | narrows commit-format to gitmoji/type | Cut "rejected round" → "a revert". |

## instruction-patterns.md (`paths:` same as claude-md.md)

Intro l.10 links R1 (claude-md.md).

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| pattern-not-instance (l.12) | portable-after-trim | H1 ("the template's own infrastructure (the transaction, the event queue, the test harnesses)") l.17-18; S1-ish (`make` target as allowed anchor) l.16; D1 (decision) l.20 | yes ("a refactor leaves the line true") | narrows one-author-per-fact/"The test" to naming code | Cut the template's list to "infrastructure the project declares stable". |
| link-the-owner (l.22) | portable | none | yes | narrows one-author-per-fact to the act of writing | |
| one-example-per-ambiguous-line (l.28) | portable-after-trim | R-implicit ("that neutral domain" = pattern-not-instance) l.30 | yes | narrows pattern-not-instance to examples | Pasted alone "that neutral domain" dangles; cut to "a neutral domain (an `Order`)". |

## pull-requests.md (`paths:` `.github/**`)

Intro l.8-10: R1 (`commits.md`), P2 (`.github/PULL_REQUEST_TEMPLATE.md`, `.github/PULL_REQUEST_example.md`).
Scope mismatch: the rules bind opening and merging a PR, which edits nothing under `.github/`; the
root CLAUDE.md compensates with "read pull-requests.md before opening a PR".

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| squash-merge-with-the-description (l.12) | stack-pattern (GitHub, `gh` CLI) | S0; repo setting named | yes | general of PR group | |
| pr-title (l.20) | portable-after-trim | R1 (`commits.md` by name) l.22 | yes (with squash rule) | narrows subject-line to PR title | Alone, "a commits.md subject line" is undefined. |
| pr-body (l.25) | portable-after-trim | P1-implicit ("the template's sections" = `.github/PULL_REQUEST_TEMPLATE.md`) l.27 | yes | narrows commit-format body to PR body | Restates decision-paragraph ("one `Decision:` per choice"). |
| how-to-read (l.31) | portable-after-trim | S1 (`make vendor-<lib>`) l.35 | yes | narrows pr-body to one section | Cut → "at the tag the project pins". Overlaps one-change-per-commit's "reading order" without saying so. |
| reviewer-only-block (l.40) | stack-pattern (GitHub HTML comments in squash body) | none | yes | narrows pr-body | |
| one-merge-at-a-time (l.47) | portable-after-trim | S1 (`make check`) l.50 | yes | narrows squash-merge to order | |

## tooling.md (`paths:` package.json, Makefile, `.env*`, `kernel/config/**`, biome.json, `.misc/lint/**`, tsconfig)

Trailing l.45-46: D1 (`docs/knowledge/tooling.md`).

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| service-reads-its-settings (l.14) | mixed | S9 (`@app-template/kernel/config` x2, `AppEnv`, `<App>App.layerProcess`, `pollProcess`, `layerFromConfig`, `API_PROXY_URL`, `WEB_PORT`, `make app-start`) l.20-30; P1 (`.alchemy/app.env`) l.23; D1 (tooling.md#environment) l.33; libs Effect `Config`/`Layer`, Alchemy, Vite, Lambda | partly: needs Alchemy's "config hook" and this app's process layout | general of settings | Cut: l.16-20 is an Effect+Alchemy stack pattern; Applicability l.21-29 is this app's map of exceptions. `paths:` miss the scope: the rule binds service layers in `application/**`, `apps/**` (`layerFromConfig` e.g. `application/core/chat/services/facade/chat-messager/user-run-limit.ts:22`), none matched. |
| guard-change-seen-red (l.35) | stack-pattern (Biome; tsconfig refs; package `exports`) | none to this app | yes ("a later Biome override replaces an earlier one's options") | independent | "guard" is a project glossary term; defined inline by example, so it reads. `paths:` match. |

## toolkit.md (`paths:` same as claude-md.md)

Intro l.10: D1 (`docs/knowledge/sdd.md`), R1 (claude-md.md).
Scope mismatch: agent-model-fits-the-task and dispute-settled-by-a-run bind at spawn or in a
discussion, not when a `.claude/` file is open.

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| dispute-settled-by-a-run (l.13) | portable-after-trim | D1 (sdd.md#evaluating-the-toolkit) l.16 | yes | independent | "no-op experiment" is defined only at `docs/knowledge/sdd.md:168`; trimming the link needs its one-line definition inlined. |
| lesson-changes-a-rule (l.19) | portable | none | yes | general of toolkit changes | Says "user's OK" where siblings say "owner". |
| procedures-are-skills (l.25) | portable | none (Claude Code concepts) | yes | narrows toolkit to procedures | |
| tool-limits-on-the-agent (l.31) | portable | none (`disallowedTools` is Claude Code) | yes | narrows toolkit to agents | |
| toolkit-change-gated-by-make-check (l.37) | mixed | S1 (`make check`) l.39; D2 (sdd.md#evaluating-the-toolkit, decisions.md) l.40,43; H2 ("the replays", "hours and millions of tokens") l.40-41 | no ("the replays cost more than they told" is opaque without the links) | narrows lesson-changes-a-rule to landing | Cut: pattern "a toolkit change lands on the full check; costly evaluations run only on the owner's word"; the replays and their cost are project facts. |
| agent-model-fits-the-task (l.45) | mixed | H5 (model names `opus`/`sonnet`/`fable`, "subscription's limits", "Rules pass", "Hunt", "Shape", "lab step", "at medium effort a review ... matched high" measurement) l.46-73; S1 (`make check`) l.53 | yes | independent | Cut: the three questions and "one notch higher on failure" are the pattern; the model table and measurement are this account's facts. |

## Project facts to rehouse

- Homes of facts (`<layer>/CLAUDE.md`, `.claude/rules/<domain>/`, `docs/knowledge/`, `decisions.md`, `lab.md` in `docs/tickets/`, `git log`) — now in `.claude/rules/workflow/claude-md.md#one-author-per-fact` (table l.35-42).
- Size checker `make doc-lint` — now in `claude-md.md#size-limits`.
- Lab round ids `L<n>.<r>` and sources `(OWNER)`/`(REVIEW)` in subjects — now in `commits.md#lab-round-id` and `#subject-line` (owned by `.claude/skills/lab/SKILL.md:265`).
- Lab slug as scope (`monorepo-setup`) and areas (`api`, `domain`) — now in `commits.md#scope-of-the-subject`.
- Ticket folder `docs/tickets/` — now in `commits.md#commit-format`.
- The template's stable infrastructure (transaction, event queue, test harnesses) — now in `instruction-patterns.md#pattern-not-instance`.
- PR template and example paths `.github/PULL_REQUEST_TEMPLATE.md`, `_example.md` — now in `pull-requests.md` intro.
- `make vendor-<lib>` pins a library's tag — now in `pull-requests.md#how-to-read`.
- Settings map: `@app-template/kernel/config`, `AppEnv`, `.alchemy/app.env`, `<App>App.layerProcess`/`pollProcess`, Vite reads `API_PROXY_URL`/`WEB_PORT`, `make app-start` — now in `tooling.md#service-reads-its-settings`.
- Replays of the toolkit and their cost (hours, millions of tokens) — now in `toolkit.md#toolkit-change-gated-by-make-check`.
- Model roster `opus`/`fable`, ban on `sonnet`, subscription limits, measurement "medium matched high" — now in `toolkit.md#agent-model-fits-the-task`.
- `make check` as the full gate — now in `commit-scope.md#one-change-per-commit`, `pull-requests.md#one-merge-at-a-time`, `toolkit.md#toolkit-change-gated-by-make-check`, `#agent-model-fits-the-task`.

## Groups and undeclared overrides

1. **Commit message** — general `commit-format`; narrows: `subject-line` (subject), `scope-of-the-subject` (scope), `decision-paragraph`, `refs-paragraph`, `gitmoji-and-type`, `lab-round-id` (lab commits), `body-says-what-and-why` and `one-change-per-commit` (sibling file, body and content). Undeclared: `subject-line` excludes "round id and source" from the 50 chars, a part only `lab-round-id` and the lab skill define; neither rule says one widens the other.
2. **Commit to `main` via PR** — general `squash-merge-with-the-description`; narrows: `pr-title` (subject-line to PR), `pr-body` (body to PR), `how-to-read`, `reviewer-only-block`, `one-merge-at-a-time`. Undeclared: `one-change-per-commit` requires one author per commit (agent, owner, review each a commit) and `squash-merge-with-the-description` collapses them into one commit on `main`; neither says the per-author rule holds on the branch only. Also `how-to-read` (reading order in PR body) repeats `one-change-per-commit`'s "body names the reading order" without linking it, and `pr-body` restates `decision-paragraph` (against `one-author-per-fact`).
3. **Writing instructions** — general `one-author-per-fact` (+ the unblocked "The test" prose); narrows: `only-the-binding-constraint` (history), `link-the-owner` (the act of writing), `pattern-not-instance` (naming code), `one-example-per-ambiguous-line` (examples), `requirement-is-a-traits-block` (shape), `size-limits` (length). Undeclared: `pattern-not-instance` Applicability allows a live `make` target name, while `link-the-owner` says a line a rename forces you to edit is to be deleted — the exception is not acknowledged there. `only-the-binding-constraint` requires a link to a decision, which the owner's self-sufficiency aim removes.
4. **Toolkit changes** — general `lesson-changes-a-rule`; narrows: `toolkit-change-gated-by-make-check` (landing), `procedures-are-skills`, `tool-limits-on-the-agent`; independent: `dispute-settled-by-a-run`, `agent-model-fits-the-task`. Undeclared: `lesson-changes-a-rule` forbids a lesson from changing a `CLAUDE.md`, while `one-author-per-fact` makes `<layer>/CLAUDE.md` the home of a layer's binding constraints; a lesson about one layer has no allowed home, and neither rule names the other. `dispute-settled-by-a-run` (settle by a run) vs "The test" prose (judge by two questions): complementary, not stated.
5. **Tooling** — `service-reads-its-settings` and `guard-change-seen-red` are independent; no override.

Paths vs Subject: commits.md/commit-scope.md (always) match; claude-md.md/instruction-patterns.md match; toolkit.md misses `agent-model-fits-the-task` and `dispute-settled-by-a-run` (bind at spawn/discussion); pull-requests.md misses (binds at PR open/merge, no `.github/` edit); tooling.md misses `service-reads-its-settings` (service code outside its paths).
