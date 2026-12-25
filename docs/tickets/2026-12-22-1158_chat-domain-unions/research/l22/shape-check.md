# L22, the check of its Shape

One read-only workflow over `57e5804cb4`: a `shaper` drafted the Shape (`opus high`) from the research of
part 476, a Rules reviewer (`opus medium`) and a Design reviewer (`opus high`) read it, each trying its
probes in a copy, and the `shaper` revised it. Four agents, 943,656 tokens. Its answer: 13 findings from 2 of 2 checkers; the second draft: written; taken 13, declined 0; questions for the owner: 3.
The second draft is the step's Shape in `lab.md`; its diffs are [gates-v2.diff](gates-v2.diff),
[gates-optional-v2.diff](gates-optional-v2.diff) and one a commit under `commits/`.

## The findings

- R1 [rules] one-change-per-commit — strict Commits L22.3 and L22.4 (rows 4 and 2) — commits/L22.3.diff writes in docs/knowledge/tooling.md:31 'It reads every tracked `*.sh`', which is false, as its own recipe leaves out repos/ and docs/tickets/. commits/L22.4.diff, the doc-lint commit, rewrites that sentence, so L22.3 is not right on its own and L22.4 carries another commit's fix. The Commits table does not list tooling.md for L22.4. Shown by applying L22.2 to L22.8 in order and grepping 'every tracked' after L22.3. — shown — fix: Put the final sentence ('It reads the `*.sh` outside `repos/` and `docs/tickets/`, and the git hooks…') in L22.3 and take tooling.md out of L22.4.

- R2 [rules] claim-only-what-was-seen — strict 5, Decision 1 — Decision 1 says the rest is LOG_LEVEL and the six limit keys. INSPECT_PORT (apps/api/package.json:14, apps/workers/package.json:14) and WORKER_QUEUE (runtime/templates/lambda-worker.template.ts:12) are also read and are missing from .env.example; report-compiler.md names both. The edited line .claude/CLAUDE.md:44 keeps 'lists every variable the code reads', which is false, and the new sentence of docs/knowledge/tooling.md › Environment gives the same short list. Shown by git grep -nE 'INSPECT_PORT|WORKER_QUEUE' and a read of .env.example. — shown — fix: In L22.7 list both names in .env.example, commented, with who sets them, and correct Decision 1 and tooling.md to nine keys; or word the CLAUDE.md line so that it says what the file leaves out. — for the owner

- R3 [rules] check-change-seen-failing — strict 1 — The new SHELL can affect the bans of migration-check and api-client-check, but the draft has the first by a stub and the second 'read, not run', and leaves both to make check, which when green shows no refusal. I closed api-client-check in my copy: a drifted api.generated.ts exits 2, a broken openapi.json exits 2, clean exits 0. migration-check's refusal through its real recipe is still unseen. — shown — fix: Name in row 1 a probe the build runs for migration-check: a column added to one table, the gate seen red, the column reverted. Record the api-client-check probe above.

- R4 [rules] library-facts-from-the-pinned-version — strict 7 — Both Claude workflows go from actions/checkout v4 to v7 with fetch-depth: 1. The rule asks that after a version bump each name used is checked against the new version, the changelog listing the breaks. The row plans only git ls-remote for the commit, and claude.yml runs only once merged, so a break there shows late. — claimed — fix: The build reads the action's action.yml and changelog at the pinned commit for fetch-depth and the events these two workflows run on, and L22.8's message says so.

- R5 [rules] .claude/skills/lab/SKILL.md:148-150: Decisions lists each `first of its kind` row 1, Decisions item 5 — Row 1 is marked 'first of its kind, searched: …', yet Decision 5 says 'Row 8 only'. The owner is not told under Decisions that every recipe of the Makefile now runs under another shell line. — shown — fix: Add row 1 (SHELL = /bin/bash -o pipefail) to the 'First of its kind' list with its cost.

- R6 [rules] one-change-per-commit, 'its tests and docs with it' — strict, small 3 (L22.5) and 8 (L22.10) — Two lines of docs/knowledge/tooling.md go stale. Line 651 says tsc -b writes only into node_modules/.cache/tsc/<workspace>, while the root project now writes to …/tsc/root. The Troubleshooting row for a rejected push says 'after test output … fix the tests', while with L22.10 the script and doc lints can reject a push too. — shown — fix: One phrase in each: L22.5 adds the root's own folder to line 651, and L22.10 adds the two lints to the Troubleshooting row.

- F1 [design] intent 5 — `.env.example:4` and Decision 1 of the shape: the names the test does not see are given as LOG_LEVEL and the six limit keys, 'all listed today', but INSPECT_PORT (apps/api/package.json:14, apps/workers/package.json:14) and WORKER_QUEUE (runtime/apps/workers.app.ts:38, declared at runtime/templates/lambda-worker.template.ts:12) are read and not listed. `.claude/CLAUDE.md:44` ('lists every variable the code reads') stays false after the commit that edits that sentence. Shown: grep -c in .env.example gives 0 for both. — shown — fix: List both names, commented, in .env.example; add workerQueueKey to the test's rows; correct 'the rest' in Decision 1, tooling.md and roadmap.md.

- F2 [design] bug 3 — `tsconfig.json:7`: a type error planted in a root x.config.mts passes make typecheck (exit 0), while the same line in x.config.ts is refused. With "include": ["*"] the clean tree exits 0 and the .mts is refused (TS2322). — shown — fix: "include": ["*"] in place of ["*.ts"].

- F3 [design] bug 7 — Shape row 7, the fourth pin: for an annotated tag, git ls-remote prints the tag object's id first and the commit only on the `^{}` line, so the build could pin an id that is not the commit. Shown on a tag made in my copy (refs/tags/v9 differs from HEAD, refs/tags/v9^{} equals it). Whether these four actions use annotated tags is not checked. — shown — fix: The row says to take the `^{}` line where there is one, and to write an exact v1.x.y beside the commit, not the moving v1.

- F4 [design] design: Worth exploring whole — `.github/workflows/ci.yml:29`: a gate added to `check` (Makefile:135) and not to the matrix leaves CI green without it, and nobody is told. The lists are equal today. one-source-per-fact (strict) asks that a copy in a file that cannot import its source be compared by a test, the clause Decision 2 already uses for row 5. A unit case built in my copy passes today and fails naming link-check when that line is removed. — shown — fix: Ask the owner whether to add one unit case that compares the matrix with check's prerequisites (test read as test-unit), beside describe('Makefile') in scripts/__tests__/worktree/worktree-setup.test.ts; best landed with question 1, which adds the next gate. — for the owner

- F5 [design] intent 7 — Shape row 7 and 'For Later': nothing refuses an action added later by tag. By the shape's own run, actionlint finds 0 in the three files while claude-code-action@v1 stands in two of them. 'For Later' names only that nothing raises a pin. — claimed — fix: Name this hole in 'For Later'. A GitHub repository setting that requires full-commit pins may close it with no code: from memory, unverified, and the owner's to turn on. — for the owner

- F6 [design] intent 7 — `.github/workflows/claude-code-review.yml:41`: plugin_marketplaces names a git URL with no revision, so the review job still loads code from a moving branch beside its token after the actions are pinned. — claimed — fix: One line in 'For Later'; not part of this step's request.

- F7 [design] design: Speculative 1, 6 — `Makefile:146`: pipefail catches a git that fails, not a pathspec that matches nothing. On macOS xargs on an empty list exits 0 with or without -r (shown). sh-lint's -r keeps that green under GNU xargs on CI too, while link-check already goes without it (the GNU half not run). — shown — fix: Drop -r from sh-lint, as link-check does, or leave it and say why the two differ.

## Taken

- R1: L22.3 now writes the final sentence about which scripts sh-lint reads, and L22.4 no longer touches tooling.md. Each commit was then checked alone.

- R2: INSPECT_PORT and WORKER_QUEUE are listed in .env.example, commented, with who sets them. Decision 1, the CLAUDE.md line, tooling.md and the roadmap are corrected. My search of the tracked code, scripts, manifests and workflows found no other setting missing. Eight keys stay uncompared, not nine, because WORKER_QUEUE joins the test.

- R3: row 1 names the build's probe for migration-check (a planted column, the gate seen red, the column taken out). I reran api-client-check in my copy and recorded it: drifted client 2, broken openapi.json 2, clean 0. I did not run make migration-check itself: my limits allow it only against a database I started and leave it off the list of gates I may run.

- R4: row 7 has the build read checkout's action.yml and CHANGELOG at the pin for fetch-depth, the five events and where the token is kept, and L22.8's message says what each showed. If a break touches the Claude workflows, they keep v4, pinned by its own commit.

- R5: row 1's SHELL line is now under 'First of its kind' with its cost.

- R6: L22.5 corrects the tsc -b cache line, which is tooling.md:643 at 57e5804cb4, not 651. L22.10 adds the script and doc lints to the Troubleshooting row for a rejected push.

- F1: taken with R2. workerQueueKey is a row of the test, and `lists WORKER_QUEUE` was seen red before the line was added.

- F2: include is now ["*"]. I saw a planted error in a root .mts pass under *.ts, and .ts, .mts, .cts and .tsx all refused under *.

- F3: row 7 says to take the ^{} line where there is one and to write the exact v1.x.y beside the commit. I saw the two ids differ on an annotated tag made in a temporary repository.

- F4: put to the owner as question 3, with a yes as the pick. It is built as L22.11, as text comparison like the Makefile cases beside it, and seen red on both kinds of drift.

- F5: 'For Later' names the hole that nothing refuses an action added by tag. The GitHub setting is marked as from memory and unverified.

- F6: one line in 'For Later' on the plugin loaded from a git address with no revision.

- F7: -r is dropped from sh-lint. I ran the GNU half too: with an empty list GNU xargs runs ShellCheck with no file, which exits 3, so CI refuses it. macOS stays silent either way, and the row says so.

## Unverified

- - Row 1: `make migration-check` whole and its refusal through drizzle-kit, seen over a stub alone. The build's probe shows it, then `make check`.
  - Row 1: `SHELL` with an option on Linux's newer GNU Make; no local image tried holds one. Every CI job shows it.
  - Rows 1 and 3: `make app-start`, the e2e run and a deploy under the new `SHELL` and the root project. `make check` shows the e2e run.
  - Row 7: that each commit is its tag's, whether these four actions use annotated tags, what checkout's changelog says of v5 to v7, that the Claude workflows run on checkout v7, the fourth pin (not in the diff) and the limits against CI's real times. `git ls-remote` and the action's own files show the first ones, the PR's CI the rest; `claude.yml` only once merged.
  - Row 8: whether pulling the image on CI adds more than its 0.5 s of work.
  - For Later: the GitHub setting that requires full-commit pins is from memory.
  - Carried from the first draft, not rerun this round: the `ps` check of Ctrl+C, the GNU grep exit codes, the count of 331 git calls, the `--dump-inputs` comparison, the times before each change, and actionlint's refusal of the unquoted variable and of the script injection.

- rules not judged: make migration-check whole (kept out by the brief); make app-start, the e2e run and a deploy under the new SHELL; SHELL with an option on a newer GNU Make; the action pins against their tags and the fourth pin (no outside request); the time limits against CI's real durations; the ticket's Intent and Knowledge in docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md, searched only for step ids, so 'against intent: none' rests on the brief's intent alone. Slip to know of: I pulled the image lycheeverse/lychee:0.24.2 (digest e2d19e57…, not the project's pin) by running it by tag, against the brief; it is still on the machine and nothing was removed.

- design not judged: make migration-check whole, make check whole, and the recipes not run under the new SHELL (setup, reset, llm-prices, worktree, worktree-remove, migration, api-snapshot, app-start, app-deploy, api-dev, workers-dev, web-dev, test-e2e, outdated, vendor-*, fmt): barred, or outside the allowed list. gates-optional.diff was read but not applied, so the actionlint target was not run. The new SHELL on GNU Make 4 and GNU grep on Linux: none here. That each pinned commit is its tag's, checkout v7 in the Claude workflows, and the 15 and 30 minute limits: need GitHub. The split of the nine commits in commits/: names listed, contents not opened. The wording of docs/knowledge/.
