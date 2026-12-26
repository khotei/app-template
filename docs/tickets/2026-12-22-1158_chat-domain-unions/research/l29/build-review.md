# L29 build review

Intent and Rules (`opus medium`), Hunt (`opus high`), a second reader (`opus medium`); 414,618 tokens.

L29: 6 findings; 6 confirmed or corrected, 0 refuted, 0 without a verdict; 0 more raised by the second reader.

## confirmed

- R1 [doc] docs/knowledge/database.md:386 (Brief point 4 (every sentence the range wrote is true at the head); the same claim is in L29.2's message (711f7c2569, Cost paragraph)): The row says of the missing SQL that "the same command without `--output json` shows it". That holds for an added column but not for a renamed one. With a closed stdin the text run prints no SQL: it lists `missing_hints` and tells the reader to re-run with `--hints`. The same document forbids that a few lines below ("never a second migration, a rename by `--hints`"). A developer sent there by a red gate on a rename gets the forbidden advice. — shown: In my copy, `title: text()` renamed to `heading: text("heading")` in kernel/data/chat/chat.table.ts: `make migration-check` exit 2. `bunx drizzle-kit generate --config kernel/data/drizzle.config.ts --explain </dev/null` then printed "missing_hints: 1 unresolved decisions ... Re-run with --hints ... Exit code 2." and no SQL. With a column added, it printed `ALTER TABLE "chats" ADD COLUMN "extra" text;`. On a terminal, repos/drizzle/drizzle-kit/src/cli/schema.ts sets `interactive` for text output on a TTY, so it should ask first (not run). — verdict: confirmed: Own copy of 4998d437b9, chat.table.ts `title: text()` changed to `heading: text('heading')`. `make migration-check` exit 2. The same command without `--output json`, stdin /dev/null: exit 2, 'missing_hints: 1 unresolved decisions ... Re-run with --hints', no SQL. With a column added instead: exit 0 and `ALTER TABLE "chats" ADD COLUMN "extra" text;`. So docs/knowledge/database.md:386 is false for a rename, and database.md:394-397 forbids `--hints`. On a terminal the text mode is interactive (repos/drizzle/drizzle-kit/src/cli/schema.ts, `interactive = output === 'text' && !!process.stdin.isTTY`); read, not run. Part 503 bars custom output in the recipe, not a true sentence in the doc. — fix: One clause in database.md:386, no recipe change: '... shows no SQL: the same command without `--output json` shows it, but for a rename, which it asks about or answers with `--hints`: regenerate `init` instead'. Cutting the clause also works. The same claim in L29.2's message is corrected in the PR's description. (small)

- R2 [doc] Makefile:135 (Brief point 4 (each ## help text is true at the head); L29.6's message says "the gate's help ... say what is read now"): The help of `docs` reads "Lint the Markdown outside docs/tickets/, then check its links down to their headings", so the links checked are those of all Markdown outside docs/tickets/. The second command also leaves out `.github/`, whose files the first command lints. A dead link there passes, and the help says it is checked. The comment above DOC_FILES and tooling.md:45 both state the exclusion correctly. — shown: In my copy, `[x](nope.md)` appended to .github/PULL_REQUEST_example.md: `make docs` exit 0, 0 errors. The same line in docs/knowledge/tooling.md: exit 2, "File not found". — verdict: confirmed: `[x](nope.md)` appended to .github/PULL_REQUEST_example.md: `make docs` exit 0, '0 Errors'. The help at Makefile:135 says the links of the Markdown outside docs/tickets/ are checked. The base passes the same plant (`make doc-lint link-check` exit 0), and its help for link-check did not name .github/ either, so the omission is older and the range rewrote the line without mending it. The exclusion itself is decided (the Shape's Assumed list and its Later list); only the help text is wrong. — fix: Help text only: 'Lint the Markdown outside docs/tickets/, then check its links, .github/ apart, down to their headings (Docker running)'. A nit; leave the exclusion as it is. (small)

- H1 [bug] Makefile:88 (Intent part 483 ("which works correct without workarounds"); claim-only-what-was-seen for 193ce929d5's sentence "a generator that prints nothing differs from the client"): api-client-check passes while its generator fails, if the committed client is what that same failing generator wrote. `make api-snapshot` redirects straight into shared/api.generated.ts, so a contract the generator refuses leaves that file empty. The check then compares empty with empty and exits 0. The base refused this through pipefail. It is not the cost the commit names, which is a generator that prints the whole client and then fails. The commit's statement that a generator that prints nothing differs from the client is false in this state. The harm is limited: `make typecheck` is red in the same state, because apps/web imports `Api` from that file, so `make check` as a whole stays red. — shown: Plant in both copies: a second path /planted in apps/rest-api/openapi.json with the operations of the first path, then api-snapshot's second line run by itself. It printed `GET /chats and GET /planted both resolve to endpoint "list"` and left api.generated.ts at 0 bytes. `make api-client-check` at the head printed the same ERROR and exited 0. At 438158d273 it printed `The web client is stale` and exited 2. `make typecheck` was red at both (TS2375 in apps/web/__tests__/shared/api.client.test.ts). A stub generator that prints the whole client and then exits 1 also gives exit 0 at the head, which is the named cost. Dying before output, dying mid-output, a missing binary, bad JSON and a missing snapshot each gave exit 2 with the client file intact. — verdict: confirmed: Same plant in both copies (a second path /planted in openapi.json with the first path's operations). Before the snapshot both refuse, exit 2. After api-snapshot's second line run alone, api.generated.ts is 0 bytes: `make api-client-check` at the head prints the generator's ERROR and exits 0; at 438158d273 it exits 2 with 'The web client is stale'. In that state `make typecheck` exits 2 at both (here TS2305 in apps/web/shared/api.client.ts, 'no exported member Api') and `make lint` exits 2 at both, so `make check` and CI stay red. L29.5's sentence 'a generator that prints nothing differs from the client' is false there, and the cost it names (prints everything, then fails) is a different case. — fix: No code change: a temporary file and a second command would go against parts 483 and 491 for a break two other gates refuse. Correct the claim in the PR's description: a generator that prints nothing differs from the client, unless a failed `make api-snapshot` already emptied the file; `make typecheck` and `make lint` then refuse. (small)

- H2 [bug] .misc/lint/markdownlint-cli2.mjs:147 (Brief (2) false red; the Makefile's own reason at DOC_FILES (git lists the files)): The glob `**/*.md` honours only the root .gitignore. A new top-level folder that git ignores through .git/info/exclude or the user's global excludes file is now linted and turns `make docs` red. The base walked only the tracked top folders, so it stayed green. The two halves of `make docs` now read different sets, because lychee's list from git (`--exclude-standard`) leaves that folder out. No such folder exists in the main checkout or this worktree today. — shown: Plant in both copies: `.scratch/` added to .git/info/exclude, and .scratch/a.md holding one line of 119 characters; `git status` was empty. At the head `make docs` exited 2 with `.scratch/a.md:1:101 error MD013/line-length`. At the base `make doc-lint link-check` exited 0. — verdict: confirmed: In both copies `.scratch/` added to .git/info/exclude and .scratch/a.md with a line of 120 characters; `git status --short` empty. Head: `make docs` exit 2, '.scratch/a.md:1:101 error MD013/line-length'. Base: `make doc-lint link-check` exit 0. It is a loud false red on one machine, never a false green, and CI has no such folder. L29.7's message names the `.git/**` case and not this one. — fix: No code change: the bare glob is the simple form the owner's part 491 asks for. Name the cost in the PR's description: a folder ignored only by .git/info/exclude or a global excludes file is linted; put it in the root .gitignore. (small)

- H3 [bug] .misc/lint/markdownlint-cli2.mjs:22 (Decision 6, whose named costs are a reworded sentence and limits that differ by kind): The limit is the first `holds at most N lines` anywhere in .claude/CLAUDE.md. A later edit that adds such a sentence about something else above line 96 silently replaces the limit for every CLAUDE.md and rule file. The base required exactly one line of the full wording and could not take another. There is one match today, so this is a form the new guard lets pass and not a present failure. — shown: Plant in the nested copy: `- A summary holds at most 500 lines of text.` inserted at line 20 of .claude/CLAUDE.md, and 90 lines appended to .claude/rules/data/models.md. `make docs` exited 0. The same rule file two lines over the limit, without the planted sentence, exited 2 with `over-limit`. — verdict: corrected: The behaviour is true: 'A summary holds at most 500 lines of text.' planted at line 20 of .claude/CLAUDE.md and .claude/rules/data/models.md at 210 lines gives `make docs` exit 0; without the sentence, exit 2, '210 lines, over 120'. But it is no present defect: `git grep 'holds at most'` finds one match in .claude/CLAUDE.md, line 96, and the expression /holds at most (\d+) lines/ is the one decision 6 took word for word. What is missing is only that this cost was not named: the Shape and L29.7 name a reworded sentence (exit 2) and limits that differ by kind, not an earlier sentence that silently replaces the limit. — fix: Nothing is required in the range; name the cost in the PR's description. If the session reopens the expression, /`CLAUDE[.]md` holds at most (\d+) lines/ is as short and closes it: in my copy, with both plants in place, `make docs` exited 2 with '210 lines, over 120'. (small)

- H4 [doc] .claude/rules/principles/comments.md:47 (comment-says-why (open with the owner; reported as the brief asks, not as an unedited file)): This records what the range makes false in the clause. Line 47 names `bun lint --fix-suggestions` as the fix that sorts a type's members, but `make fmt` no longer passes that flag and `--fix` alone still sorts them. In the Purpose (lines 57-58), "deletes a comment between them" and "the lint passes after it" no longer hold together for `make fmt`: a comment between members, or on a member's line, is now left as written and the lint refuses the union. The rest is still true: a comment on its own line above the first member ends up before another member, and that union passes the lint. — shown: `make fmt` in the nested copy on one planted file. The union with `// the zebra` above its first member became `// the zebra` followed by `'apple' | 'zebra'`, with no finding left on it. The unions with a comment between members and with comments on the members' lines were unchanged, and `make lint` exited 2 with sort-type-constituents at both. — verdict: corrected: True: comments.md:47 names `bun lint --fix-suggestions`, which `make fmt` no longer passes, while `--fix` alone sorts a union (`'zebra' | 'apple'` became `'apple' | 'zebra'`). typescript.md:73 already names `bun lint --fix` for the same sort. A comment between members, or on a member's line, was left by `make fmt` and `make lint` exited 2, so 'deletes a comment between them ... and the lint passes after it' no longer describes `make fmt`; it is still true of `--fix-suggestions`, which deleted the comment between members in my run. Too broad in the finding: a comment on its own line above the first member is sorted past only where the first member has a leading `|` (`// the zebra`, `| 'zebra'`, `| 'apple'` became `// the zebra`, `'apple' | 'zebra'`, lint clean). Written `// the zebra`, `'zebra' | 'apple'` with no leading `|`, `--fix` left it and the lint still reported it. L29.8's message states the wide form too. — fix: With the owner's answer on the open clause, not in this range: `bun lint --fix` at line 47, and in the Purpose: the fix may leave a comment that stood before the first member before another, and the lint passes after it; its suggestion deletes one between members. That is close to the text the Shape's decision 8 already drew. (small)

## refutedOrCorrected

## missed

## unverified

- intent-rules not judged: CI itself, GNU Make 4 and Linux's /bin/sh: not run, as the commits say.

- intent-rules not judged: `make check` whole and the e2e run: outside the brief's limits.

- intent-rules not judged: The gates at each intermediate commit: only the head was run, so 'green at each commit' rests on the messages.

- intent-rules not judged: `bun lint -f github`: the flag is not in the short --help and I did not run it. It was in the recipe before the range.

- intent-rules not judged: The `.git/**` ignore over a main checkout: read, not planted in a separate case.

- intent-rules not judged: The git hooks and the stop hook: read at the head, not run.

- intent-rules not judged: Files of the range not judged: none.

- hunt not judged: GitHub Actions itself, and GNU Make 4: gmake is not on this machine, so both were judged by reading only.

- hunt not judged: make check whole, make test and make test-e2e: outside my limits, so `make check` was exercised only through its gates and through runs that stop at a red gate.

- hunt not judged: Backticked paths and rule filters that point into repos/: my copies leave repos/ out.

- hunt not judged: The commits one by one: the plants ran at the head and, where compared, at the base only.

- hunt not judged: docs/knowledge/roadmap.md: its one changed line was read, not checked against PR #52.

## clean

- intent-rules: Intent, gates: the head has six gates before the e2e run (api-client-check, typecheck, migration-check, lint, docs, test-unit), with the recipes the owner's answers settle. No ShellCheck, pipefail shell, xargs, FMT_LEAVES or --fix-suggestions is left in the Makefile or CI.

- intent-rules: Intent, migration-check: it is one line with no text of the project's own (part 503). `make fmt` is two commands (part 497).

- intent-rules: Intent, CI: still a matrix with a job per gate. Its six names equal check's prerequisites in the same order, `fail-fast: false` stays, and the e2e job is untouched (part 492).

- intent-rules: Intent, .claude/CLAUDE.md: only line 96 changed, and only the target's name.

- intent-rules: Checks lost: each old recipe compared with its new one through the Shape's tables and gates.md. Every loss I found is named with its cost in a commit message: ticket links, a generator that prints all then fails, file names with a space, an unsupported TypeScript, the second line hidden by a red first, the SQL and advice of migration-check, unused imports left by fmt, the second limit number.

- intent-rules: Check gained: an untracked, unignored top-level folder's Markdown is now linted, which the old glob list skipped (read from the config, not planted).

- intent-rules: 'The cheapest first' holds with warm caches. My copy, three runs each, seconds: api-client-check 0.37/0.16/0.16; typecheck 4.76 cold, then 0.46/0.46; migration-check 0.83/0.53/0.52; lint 1.38/1.35/1.33; docs 2.15/2.09/2.10; test-unit 5.2 (one run). Cold typecheck breaks the order, and L29.4 names that cost.

- intent-rules: Green on the clean copy: all six gates exit 0, 582 unit cases in 95 files, lint reads 385 files, docs reads 443 links, matching the messages' counts.

- intent-rules: Worktree path (part 494): in a clone nested at .claude/worktrees/wt, the five gates other than test-unit exit 0; a dead link in README.md and an `a == 1` planted there each exit 2.

- intent-rules: migration-check plants: a column added, a column renamed, a second init folder (drizzle-kit's message shown) and a table file throwing `boom` (shown) each exit 2, with stdin /dev/null and no wait.

- intent-rules: docs plants: a dead link, a dead #heading, a dead backticked path, a rule file of 121 lines, the limit lowered to 100 in .claude/CLAUDE.md alone, 'holds at most' reworded, a file name with a space, and GIT_DIR=/nonexistent each exit 2. GIT_DIR=/nonexistent make lint exits 0, as L29.5 says.

- intent-rules: typecheck: with tsc unpatched in my copy, plain `tsc -b` passes an unrun Effect (exit 0) and `make typecheck` refuses it (TS377001). The Makefile comment and tooling.md:611 are true.

- intent-rules: make fmt: on one planted file it made `typeof x === 'string'`, wrote `import type`, sorted unions, and left `||`, `== undefined`, an unused import and a union with a comment between its members, exiting 0. `make lint` then exits 2. tooling.md:27-31 and L29.8 are true.

- intent-rules: comments.md (`comment-says-why`, left unedited on purpose, no finding): the clause names `bun lint --fix-suggestions`, which `make fmt` no longer runs. Plain `--fix` also sorts and leaves a comment that stood above the first member before another (seen), but does not delete one between members: it leaves the type and lint fails. So the Purpose's 'deletes a comment between them ... and the lint passes after it' is true only of the suggestion now.

- intent-rules: Old names: git grep at the head, outside docs/tickets/ and repos/, finds none of sh-lint, doc-lint, link-check, pipefail, FMT_LEAVES or ShellCheck. What remains: comments.md:47 (above); agents.md:50 `git ls-files | xargs grep`, a search example and still right; docs/research/biome-to-bun.md:93 and :230, a dated record of a trial. No other instruction file, hook, skill, agent or .github file is made false.

- intent-rules: Library facts: `effect-tsgo tsc [args]` (its --help, 0.77.1); `bun lint --fix` and `bun fmt --check` (their --help); `markdownlint-cli2 --config` (0.24.2 --help); lychee --offline, --no-progress and --include-fragments (--help of the pinned image digest). drizzle-kit 1.0.0-rc.6 --explain --output json with status `no_changes` (commands/generate-postgres.ts), and exit 0 for both `ok` and `no_changes` (cli/schema.ts statusToExitCode).

- intent-rules: Rules read whole. always.md: none. rules-for-rules.md: none. comments.md: none. layers-and-form.md: none. set-and-loading.md: none. checks.md: none (each changed ban has a named plant). agents.md: none. commit-scope.md: none. commits.md: none. pull-requests.md: inconclusive, no PR in the range. toolkit.md: inconclusive, its replay question is asked after the change lands.

- intent-rules: Commit messages: subjects 31 to 37 characters past the prefix and round id, allowed gitmoji and type pairs, round ids L29.2 to L29.8, scope the ticket's slug, Decision paragraphs, a reading order, a Refs paragraph before the trailer. The owner's words quoted match request.md parts 483, 491, 492, 497 and 503. Each message names its cost, and unrerun facts are marked so. Only the two known 73-character lines are over the width.

- hunt: Clean tree: api-client-check, typecheck, migration-check, lint and docs exited 0 in the plain copy and in the copy nested under .claude/worktrees/wt/, each its own git repository without repos/. test-unit ran in the plain copy: 582 passed.

- hunt: lint: an eqeqeq finding in one file of each of the 11 workspaces, in vitest.config.ts and in .misc/lint/rule-filters.mjs was reported each time, exit 2. A format fault in .ts, an untracked .json, package.json, bunfig.toml and ci.yml, broken YAML, a relative import, an unused const, a TODO, a non-null assertion, it.only, an untracked root file and a .ts under .claude/ each exited 2. A format fault in .md exits 0, as tooling.md says.

- hunt: typecheck: a type error in a file of all 11 workspaces, vitest.config.ts, vite.config.ts, drizzle.config.ts, a unit test, an e2e file, an untracked kernel file and an untracked root file, and a floating Effect, each exited 2. A new workspace that is not referenced, a new top folder and a .ts in .misc/lint pass, the same at the base, so not from this range.

- hunt: typecheck: `effect-tsgo tsc` replaces itself with the compiler or passes on its status or signal, and a failure to resolve or start sets exit code 1 (read in dist/effect-tsgo.cjs, execProxyCommand and runProxy).

- hunt: docs: a dead relative link, a dead #anchor and a wide line in docs/knowledge/ai.md, kernel/CLAUDE.md, README.md, .claude/skills and .claude/agents each exited 2. In .claude/rules/data/models.md the same plants exited 2, but through over-limit first, so lychee was not reached there.

- hunt: docs: a dead backticked path, a renamed doc that others link to, a rule filter matching nothing, an untracked rule with a bad filter, an untracked rule of 130 lines, and a dead link in an untracked new top folder each exited 2. A clean untracked draft exits 0.

- hunt: docs: a name with a space or in Cyrillic, and a reworded or rewrapped limit sentence, exit 2 as the commits name; the rewording shows a TypeError about null at line 17 of the output.

- hunt: migration-check: a column added, removed, renamed, made not null or retyped, an index added or removed, a check expression, a foreign key action, a new table in a file, a new table file, a table in another pg schema, a throwing file, a syntax error, a schema glob matching nothing, a wrong out folder, a wrong config path, deleted migrations and a malformed snapshot each exited 2. Drizzle-kit's own error shows for failures; a plain schema change shows only make's Error 1, the named cost.

- hunt: migration-check: `no_changes` is returned by the generate handler of the one configured dialect (repos/drizzle/drizzle-kit/src/cli/commands/generate-postgres.ts:135). A hand edit of migration.sql and a table that is not exported pass; both come from drizzle-kit's comparison with the snapshot, not from this range.

- hunt: api-client-check: a path added or removed, a schema property added, bad JSON, no snapshot, and an emptied or missing client each exited 2 with the difference or the error shown.

- hunt: False red: the five gates together with no node_modules/.cache under `make -j4` exited 0; with a dead link planted, `make -j4` exited 2; `make -C ..` from kernel/ exited 0; plain `make docs` in kernel/ finds no Makefile, unchanged by the range.

- hunt: Paths: markdownlint reads the same 85 files in the plain and nested copies, equal to git's list outside docs/tickets/ with .github/ included, so `.git/**` hides neither .github nor any other file. Lychee's list equals the base's first call exactly (83 files); the only loss is the base's second call over docs/tickets/.

- hunt: CI, by reading: the six matrix names are existing targets, the order follows `check`, bun is installed in the job, Docker comes with ubuntu-latest, and `git ls-files` needs no history. The five gates and `make help` exit 0 with SHELL=/bin/dash; no bashism is left in the gates' recipes.

- hunt: Hooks in the nested copy: a real `git commit` was refused for a lint, a format and a type fault and accepted for a clean change; .husky/pre-push exited 2 on a failing unit case before the e2e run; make-check.sh returned a block decision on a stale client with cwd in kernel/, and a BLOCKED: report passed.

- hunt: make fmt: a clean tree is unchanged in both copies. On the planted file it made `typeof x ==` strict, merged and sorted imports and sorted plain unions; `== undefined`, `|| 20`, unused imports and unsorted keys were left, and `make lint` exited 2 after it. A syntax error makes `make fmt` exit 2 through bun fmt.

- hunt: Cost, seconds warm, three runs, base then head: api-client-check 0.19 0.14 0.14, then 0.19 0.14 0.14; typecheck 1.11 0.70 0.71, then 0.48 0.42 0.43; migration-check 0.75 0.59 0.50, then 0.56 0.49 0.50; lint 2.05 1.32 1.33, then 1.36 1.32 1.34; doc-lint with link-check 2.51 2.42 2.43, then docs 2.14 2.09 2.11. The head's order is cheapest first with warm caches.

- hunt: No tracked file outside docs/tickets/ still names doc-lint, link-check, FMT_LEAVES, get-exe-path or pipefail.

## slips

- intent-rules: My first three `make docs` timings ran on a copy without docs/tickets/ and exited 2 on missing paths; I added the folder and timed again (the figures given are the second set). `bun install` in my copies ran `prepare` (husky and the tsc patch), inside those copies only. I ran `effect-tsgo unpatch` and then `patch` again in my copy. The copies stay under my scratch folder.

- hunt: One loop redirected output to /tmp/null, outside my scratch folder; I removed that file, which I had created. One command of mine hung on stdin and I stopped it. In one probe I moved drizzle-kit's root binary away in my copy and the gate still exited 0, so bunx found or fetched the package elsewhere; I did not trace where and draw nothing from it. The unit project ran whole twice, once through pre-push and once by itself.

- second: Limits: none broken that I know of. All plants, `git init`, `git checkout` and removals were in my own two copies under /private/tmp/claude-501/s/964436684703/scratchpad/l29-review/second/.claude/worktrees/ (head and base); the worktree was read through git only. `make docs` and `make link-check` ran lychee from the image already on the machine, by its digest, with --rm. The unit project was not run.

Readers' slips: H4 states the comment-above-first-member case for every form, and it holds only with a leading `|`. H1 says typecheck alone keeps `make check` red; `make lint` is red in that state as well.

Also run at the head: the clean tree gives `make api-client-check migration-check docs lint typecheck` exit 0 (443 links read, 385 files linted, 421 formatted). No tracked file outside docs/tickets/ and docs/research/ still names doc-lint, link-check, get-exe-path, FMT_LEAVES or pipefail.

Not judged: CI on GitHub and Linux's /bin/sh; `make check` whole and `make test-e2e` (outside my limits); `make test-unit`; drizzle-kit's question on a real terminal (read in its source, not run); the main checkout, where .git is a folder.
