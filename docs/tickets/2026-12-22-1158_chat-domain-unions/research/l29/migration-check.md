# How `migration-check` is written right at drizzle-kit 1.0.0-rc.6

A researcher and a second reader who tried to disprove it (`opus high` each), 319,059 tokens; every run in a scratch copy, on macOS with Bun 1.5.0.

## Answer

The right configuration is one run of the tool in its JSON mode, looking for the status `no_changes`. Today's recipe gives correct results; it is just longer than it needs to be.

At our version (1.0.0-rc.6) no single plain command can do this check. `generate --explain`, the dry run, exits 0 when a column was added. `check` does compare the tables, but only prints a warning and exits 0, even when a table file crashes. No setting or flag changes that.

**What goes**
- The second run of the tool.
- The closed stdin. The tool asks about a rename only in text mode in a terminal; JSON mode never asks. Hooks and CI never needed this protection.
- Both `/dev/null` redirects.

**What stays, and why**
- `--explain`: without it the command writes a migration.
- `--output json`: the tool's guide prescribes it for CI.
- `grep`: the exit code cannot tell "no changes" from "changes found".
- Our message: "keep one init, regenerate it" is our policy, which the tool cannot know. It is the check's own error text, not a workaround.

**What you lose:** the failure no longer prints the missing SQL. To see it, run `bunx drizzle-kit generate --config kernel/data/drizzle.config.ts --explain`. If you want the SQL in the check itself, keep today's recipe, including its closed stdin.

I ran the new recipe on a clean tree, an added column, a renamed column, a second init folder and a crashing table file. It passed only the clean tree and never waited for input.

Neither recipe notices a valid second migration or hand-edited SQL.

For one plain command, drizzle-kit would need `check` to fail on its warnings, or `generate --explain` to fail on changes. The copy we keep contains no newer version, so I cannot say whether a later one does.

The change also needs the Makefile comment and the `make migration-check` row in `docs/knowledge/database.md` updated, since both mention the printed SQL.

## Recipe

```make
migration-check: ## Fail when the table files differ from the migrations
	@bunx drizzle-kit generate --config $(DRIZZLE_CONFIG) --explain --output json | grep '"status":"no_changes"' || { \
		echo 'The table files differ from kernel/data/migrations, or the check failed (then its error is above).'; \
		echo 'If they differ, delete that folder and run make migration NAME=init (docs/knowledge/database.md › Migrations).'; \
		exit 1; \
	}
```

## The recipe checked

Yes. I ran it as a make target in my own copy with stdin as /dev/null, as an open pipe that never writes, and as a TTY, each with a 60 s limit. Clean: 0. Column added, column renamed, second init folder, throwing table file: 2 each time (make's code for a failed recipe; the recipe itself exits 1). Each run took about 1 s and none waited for input. The same line under plain `sh -c`, without the Makefile's pipefail, gave 0 / 1 / 1 / 1 / 1 with /dev/null and with the silent pipe. In a full terminal the renamed case also failed at once without a question. The one fault was its message, which claims an 'error above' when a plain mismatch prints none. I reworded that and reran the final recipe in all 15 combinations with the same exit codes.

## Simpler forms tried

None found that is clearly better. Tried:
- `check | grep "Everything's fine"`: two flags shorter. I ran it with a `tee /dev/stderr` in the middle, and all five exit codes were right. But without the tee, grep would hide the reason for a crashed table file, because check prints that warning on stdout. It also depends on a friendly sentence instead of a documented status, and its warning advises writing a new migration.
- `check --output json | tee /dev/stderr | grep -v '"warnings"'`: right in all five and needs no advice block, but it passes if that key is ever renamed, and it gives the same wrong advice.
- `generate --explain --output json | tee /dev/stderr | grep ...`: right in all five and shows the change in one run, but as raw JSON objects, not SQL.
- `export` compared with migration.sql: right in all five and stricter, but needs sed and a newline fix.
- A small script on drizzle-kit/cli: right in all five, but one more file.

## Refuted or corrected

- `</dev/null` protects the check in hooks and CI. -> refuted: The closed stdin in today's recipe matters only to a person running make in a terminal. A hook or CI never needed it. In JSON mode nobody needs it. (Text-mode `generate --explain` on a rename, with stdin an open pipe that never writes, exits 2 in 0.8 s without waiting.)

- `2>/dev/null` hid the real error, such as a crashed table file. -> corrected: Nothing was hidden from the reader, because the second run printed the error again. With one run, stderr must stay open so the error shows, and then it does ('boom'). (Today's recipe on a throwing table file prints 'Error boom' above the advice, and on two inits prints the full reason.)

- Both 'protections' were needed only because the recipe runs the tool a second time in text mode. -> corrected: True for the closed stdin, and for the need to counter the tool's 'Re-run with --hints'. The advice line itself stays, for another reason: without it a mismatch would fail with no explanation. (The recommended recipe still prints the project's advice line.)

- The recommended message is accurate. -> corrected: I reworded it to say an error is above only if the check itself failed. (For an added or renamed column its text says '(error above)', but nothing is printed above it, since grep swallows the JSON and stderr is empty.)

- export compared with migration.sql with the markers removed by sed exits 0 on a clean tree. -> corrected: It is right once a newline is added (`sed ...; echo`): then 0 on clean and 1 in the other eight situations I tried. That makes it more fragile than described. (My plain sed and diff failed on a clean tree, because migration.sql has no final newline.)

## Facts

- The project pins drizzle-kit and drizzle-orm at 1.0.0-rc.6, and the vendored source is the same version. — read: package.json:57-59 at 3b6a006ddc (origin/refactor/chat-domain-unions); repos/drizzle/drizzle-kit/package.json:3; the scratch install printed drizzle-kit@1.0.0-rc.6

- generate's flags are config, dialect, driver, schema, out, name, breakpoints, custom, ignore-conflicts, fix-conflicts, explain, output, hints and hints-file. None makes it fail on changes. — read: repos/drizzle/drizzle-kit/src/cli/schema.ts:353-374

- Exit codes: ok and no_changes give 0, missing_hints gives 2, error gives 1. So a dry run that finds changes (status ok) exits 0. — read: src/cli/schema.ts:69-82 and :384

- In explain mode the JSON output separates no_changes from ok. The text output returns ok in both cases. — read: src/cli/commands/generate-postgres.ts:133-146

- The tool prompts only when the output is text and stdin is a TTY. JSON output is never interactive. — read: src/cli/schema.ts:86; src/cli/prompts.ts:183; skills/drizzle/output-modes.md, section Interactivity

- No CI environment variable is read. — run: grep -rnw CI over repos/drizzle/drizzle-kit/src returned no line; the process.env reads listed by grep are DRIZZLE_KIT_*, TEST_CONFIG_PATH_PREFIX, DOTENV_* and npm_config_user_agent

- No config key changes prompting or renames. The validated common keys are dialect, out, breakpoints, verbose, driver, dbCredentials and client. verbose is documented for push; breakpoints only changes the separator between SQL statements; strict is rejected as a push flag and is absent from the Config type. — read: src/cli/validations/common.ts:124-132; src/cli/commands/generate-common.ts:81; src/cli/schema.ts:186-192; src/index.ts, type ConfigVariant and the verbose doc comment

- --name only names the migration file. --custom writes an empty migration for hand-written SQL and cannot be combined with --explain. --fix-conflicts deletes conflicting migrations and generates one new one. — read: src/cli/schema.ts:94-101 and :359-370; src/cli/commands/generate-postgres.ts:74-89

- For postgresql, check is more than a folder-consistency check: it also compares the schema with the migrations. It reports a difference, or a failed comparison, only as warnings with status ok. — read: src/cli/schema.ts:616-634; src/cli/commands/check-postgres.ts:11-65 ('A schema problem must not fail check'); tests/other/check-schema.test.ts:97 ('the exit code is 0')

- check asks for no rename decision. — read: src/cli/commands/check-postgres.ts:29 (ddlDiffDry); tests/postgres/check-schema.test.ts:78

- The guide prescribes --output json for agent, CI and scripted contexts. — read: skills/drizzle/generate.md:15

- Without a prompt, a rename gives missing_hints with exit 2. The only way to resolve it is --hints or --hints-file, where a 'create' hint means drop and add. There is no blanket 'treat as drop and add' switch. — read: src/cli/prompts.ts:71-118; src/cli/schema.ts:353-374; src/cli/missing-hints-report.ts:69-99 (the closing 'Re-run with --hints' is line 96)

- generate --out cannot be combined with --config, so generating into a temporary folder would repeat dialect and schema on the command line. — run: bunx drizzle-kit generate --config kernel/data/drizzle.config.ts --out x --explain: exit 1, 'You can't use both --config and other cli options for generate command'; src/cli/validations/common.ts:33-64

- In JSON mode a typed error or a crash is still written to stderr, so dropping 2>/dev/null shows the cause. — run: src/cli/index.ts:127-148; the e-throws run printed 'boom' on stderr

- The JS API (check, generate, exportSql) is exported from drizzle-kit/cli at the pin, not from the package root as SDK.md says. — read: installed drizzle-kit/cli.js and cli.d.ts:418; index.js exports only defineConfig

- A small script calling check from drizzle-kit/cli and failing on warnings also works: exit 0 on clean, 1 on added, renamed, second init, throwing file and missing migrations. — run: bun zz-sdk-check.ts in the scratch copy, log /private/tmp/claude-501/s/964436684703/scratchpad/drizzle-check/research/new.log

- A valid second migration on top of init passes today's recipe, the recommended one and check. So does a hand-edited migration.sql under today's recipe, generate --explain --output json and check. Only export compared with migration.sql failed on both. — run: runs f-second-migration, h-sql-edited and i-columns-swapped in all.log, new.log and hi.log of the scratch folder; export exited 1 on all three, the others 0

- The Makefile's shell is /bin/bash -o pipefail, so a failing drizzle-kit also fails the pipe. — read: Makefile:5 at the ref

- The git hooks do not run migration-check: pre-commit runs lint, fmt and typecheck, and pre-push runs make test. It runs in make check, in the CI matrix, and through the agents' make-check.sh hook. — read: .husky/pre-commit, .husky/pre-push, Makefile:135, .github/workflows/ci.yml:34, .claude/hooks/make-check.sh:20 at the ref

- The newest changelog in the vendored source is 1.0.0-rc.6, and a search of the changelogs found no fail-on or exit-code option. — run: ls repos/drizzle/changelogs/drizzle-kit | sort -V; grep for 'fail-on|failOn|exit-code|exitCode' over src and changelogs/drizzle-kit matched only unrelated code in src

## Runs

| Recipe | Situation | stdin | Exit | Last lines |
|---|---|---|---|---|
| today's make migration-check | a: clean | /dev/null | 0 | (no output) |
| today's make migration-check | b: column added | /dev/null | 2 (make) | ALTER TABLE "chats" ADD COLUMN "nickname" text; then the project's advice |
| today's make migration-check | c: column renamed | /dev/null, and a TTY | 2 (make) in both | Re-run with --hints '<json-array>'. Exit code 2. Then the project's advice |
| today's make migration-check | d: second init folder | /dev/null | 2 (make) | The migrations folder has two base snapshots ... then the project's advice |
| today's make migration-check | e: table file throws | /dev/null | 2 (make) | Error boom; then the project's advice |
| generate --explain | a: clean | /dev/null | 0 | Reading config file ... (nothing else) |
| generate --explain | b: column added | /dev/null | 0 | ALTER TABLE "chats" ADD COLUMN "nickname" text; |
| generate --explain | c: column renamed | /dev/null | 2 | Re-run with --hints '<json-array>'. Exit code 2. |
| generate --explain | c: column renamed | TTY | none: still waiting after 15 s, killed | Is chats.memory column created or renamed from another column? |
| generate --explain | d: second init folder | /dev/null | 1 | The migrations folder has two base snapshots ... |
| generate --explain | e: table file throws | /dev/null | 1 | Error boom |
| generate --explain --output json | a: clean | /dev/null | 0 | {"status":"no_changes","dialect":"postgresql"} |
| generate --explain --output json | b: column added | /dev/null | 0 | {"status":"ok","dialect":"postgresql","statements":[...],"hints":[]} |
| generate --explain --output json | c: column renamed | /dev/null, and a TTY | 2 in both | {"status":"missing_hints","unresolved":[...]} |
| generate --explain --output json | d: second init folder | /dev/null | 1 | {"status":"error","error":{"code":"check_error","kind":"malformed",...}} |
| generate --explain --output json | e: table file throws | /dev/null | 1 | {"status":"error","error":{"code":"unknown_error","message":"boom"}} |
| check | a: clean | /dev/null | 0 | Everything's fine |
| check | b: column added | /dev/null | 0 | Warning The schema differs from the migrations. ... drizzle-kit generate to write a migration for it. |
| check | c: column renamed | /dev/null, and a TTY | 0 in both, no question asked | Warning The schema differs from the migrations. ... |
| check | d: second init folder | /dev/null | 1 | The migrations folder has two base snapshots ... |
| check | e: table file throws | /dev/null | 0 | Warning The schema was not compared with the migrations ... The error: boom |
| check --output json | a / b / c / d / e | /dev/null | 0 / 0 / 0 / 1 / 0 | b, c and e: status ok with a warnings array |
| check \| tee /dev/stderr \| grep "Everything's fine" | a / b / c / d / e | /dev/null | 0 / 1 / 1 / 1 / 1 | check's own message on stderr |
| export \| diff against migration.sql with the breakpoint markers removed by sed | a / b / c / d / e | /dev/null | 0 / 1 / 1 / 1 / 1 | b: > "nickname" text,   c: < "context" jsonb, > "memory" jsonb, |
| recommended recipe, as a make target in the scratch copy | a: clean | /dev/null, an empty pipe, and a TTY | 0 in all three | {"status":"no_changes","dialect":"postgresql"} |
| recommended recipe, as a make target in the scratch copy | b: column added | /dev/null | 2 (make) | The table files differ from kernel/data/migrations, or could not be compared ... |
| recommended recipe, as a make target in the scratch copy | c: column renamed | TTY | 2 (make), no question asked | The table files differ from kernel/data/migrations, or could not be compared ... |
| recommended recipe, as a make target in the scratch copy | d: second init folder | /dev/null | 2 (make) | The migrations folder has two base snapshots ... plus the message |
| recommended recipe, as a make target in the scratch copy | e: table file throws | /dev/null | 2 (make) | boom, plus the message |
| recommended recipe, as a make target in the scratch copy | f: a valid second migration on top of init | /dev/null | 0 (not caught; today's recipe also exits 0) | {"status":"no_changes","dialect":"postgresql"} |
| today's and the recommended recipe | a: clean | file descriptor 0 closed entirely (<&-) | 2 (make) in both: bunx itself exits 1 with no output | the failure message, a false alarm; the drizzle-kit binary run without bunx exits 0 there |

## Verdicts

- drizzle-kit and drizzle-orm are pinned at 1.0.0-rc.6 and the vendored source is the same version. — confirmed: package.json:57-59 at 3b6a006ddc; repos/drizzle/drizzle-kit/package.json:3; my own install printed drizzle-kit@1.0.0-rc.6.

- generate has no flag that makes it fail on changes, and a dry run that finds changes exits 0. — confirmed: src/cli/schema.ts:353-374 (all options), :69-82 (ok and no_changes give 0, missing_hints 2, error 1), :384. Run: column added, `generate --explain` exits 0 in text and in JSON mode.

- In explain mode JSON separates no_changes from ok, while text returns ok for both. — confirmed: src/cli/commands/generate-postgres.ts:133-146. Runs: clean gives {"status":"no_changes"}, column added gives {"status":"ok","statements":[...]}.

- The tool asks only when output is text and stdin is a TTY; JSON is never interactive. — confirmed: src/cli/schema.ts:86, src/cli/prompts.ts:183, skills/drizzle/output-modes.md:12-18. On a renamed column with stdin, stdout and stderr all a terminal, text mode waited until I killed it at 20 s, and the JSON recipe exited at once (make 2). With only stdin a terminal and stdout piped, text mode exits 1 with 'Interactive prompts require a TTY terminal', so the actual wait needs a terminal on both.

- `</dev/null` protects the check in hooks and CI. — refuted: Text-mode `generate --explain` on a rename, with stdin an open pipe that never writes, exits 2 in 0.8 s without waiting. — true instead: The closed stdin in today's recipe matters only to a person running make in a terminal. A hook or CI never needed it. In JSON mode nobody needs it.

- No CI variable, and no config key, changes prompting or renames. — confirmed: grep -w CI over src/ has no match; the process.env reads are DRIZZLE_KIT_*, TEST_CONFIG_PATH_PREFIX, DOTENV_* and npm_config_user_agent. Config keys: src/cli/validations/common.ts:124-132. The ConfigVariant type in src/index.ts has no strict, although the doc comments at src/index.ts:105 and :273 still describe one; `generate --strict` is rejected with exit 1.

- check compares tables with migrations for postgresql, but reports a difference or a failed comparison only as a warning with exit 0, and asks nothing about renames. — confirmed: src/cli/schema.ts:616-634, src/cli/commands/check-postgres.ts:11-65. Runs through make: added 0, renamed 0, throwing table file 0, two inits fails (tool exit 1). No question asked in a full terminal.

- The only answer to a rename is --hints or --hints-file; there is no blanket 'treat as drop and add'. — confirmed: src/cli/prompts.ts:71-118, src/cli/schema.ts:372-373, src/cli/missing-hints-report.ts:96. No other option in the generate definition concerns renames.

- The guide prescribes --output json for CI. — confirmed: skills/drizzle/generate.md:15: 'Use it for agent / CI / scripted contexts'. output-modes.md:8 also calls `check --output json` a non-interactive gate, but says its exit code stays 0 when the schema differs.

- --out cannot be combined with --config. — confirmed: `generate --config ... --out x --explain`: exit 1, 'You can't use both --config and other cli options'; src/cli/validations/common.ts:62-63. The guide (generate.md:14) says these flags override the config, and the code contradicts it.

- `2>/dev/null` hid the real error, such as a crashed table file. — corrected: Today's recipe on a throwing table file prints 'Error boom' above the advice, and on two inits prints the full reason. — true instead: Nothing was hidden from the reader, because the second run printed the error again. With one run, stderr must stay open so the error shows, and then it does ('boom').

- Both 'protections' were needed only because the recipe runs the tool a second time in text mode. — corrected: The recommended recipe still prints the project's advice line. — true instead: True for the closed stdin, and for the need to counter the tool's 'Re-run with --hints'. The advice line itself stays, for another reason: without it a mismatch would fail with no explanation.

- Today's recipe gives the right exit code in all five situations. — confirmed: `make migration-check` with stdin /dev/null, an open silent pipe and a TTY: clean 0; added, renamed, two inits and throwing file all 2 (make's code for a failed recipe). No hang. The change is a simplification, not a bug fix.

- The recommended message is accurate. — corrected: For an added or renamed column its text says '(error above)', but nothing is printed above it, since grep swallows the JSON and stderr is empty. — true instead: I reworded it to say an error is above only if the check itself failed.

- A second valid migration, hand-edited SQL and swapped column order pass today's recipe, the new one and check; only export compared with migration.sql catches them. — confirmed: My runs: a second valid migration and hand-edited SQL exit 0 under today's recipe, the recommended one and check. Swapped columns exit 0 under the recommended one and check (not run under today's). export plus diff exits 1 on all three.

- export compared with migration.sql with the markers removed by sed exits 0 on a clean tree. — corrected: My plain sed and diff failed on a clean tree, because migration.sql has no final newline. — true instead: It is right once a newline is added (`sed ...; echo`): then 0 on clean and 1 in the other eight situations I tried. That makes it more fragile than described.

- A small script on `check` from drizzle-kit/cli also works, and the SDK is exported there rather than from the package root as SDK.md says. — confirmed: My script: 0 on clean, failing on added, renamed, two inits, throwing file and missing migrations. The installed index.js:97 exports only defineConfig, cli.js exports check, generate and the rest; SDK.md:39 shows the root.

- The git hooks do not run migration-check. — confirmed: .husky/pre-commit runs lint, fmt and typecheck; .husky/pre-push runs `make test`. It runs in `make check` (Makefile:135), CI (ci.yml:34) and the agents' hook .claude/hooks/make-check.sh, which calls `make check`.

- With file descriptor 0 closed entirely, both recipes give a false alarm on a clean tree. — confirmed: `exec <&-; make ...` on a clean tree: make exits 2 for both recipes. This is not how a normal hook or CI job starts a command.

- The vendored changelog ends at rc.6 and mentions no failing exit code. — confirmed: Listing of repos/drizzle/changelogs/drizzle-kit ends at 1.0.0-rc.6.md; my search of rc.3 to rc.6 for 'drift', 'exit code', 'warnings' and 'check' found nothing on it. Earlier changelogs were not searched by me.

## Unverified

- Nothing was run on Linux or in GitHub Actions; every run was on macOS with Bun 1.5.0. The recommended recipe uses only bunx, a pipe and a plain grep, so no difference is expected.

- Whether a drizzle-kit release after 1.0.0-rc.6 adds a failing exit code: the vendored source ends at rc.6 and the web was not consulted.

- SQL compared by export was checked only on the current schema; its sed step was not tried with GNU sed.

- Nothing was run on Linux or in GitHub Actions; every run was on macOS with Bun 1.5.0.

- Whether a drizzle-kit release after 1.0.0-rc.6 adds a failing exit code: the vendored source ends there and the web was not consulted.

- The copy had no .env. The tool loads one through dotenv (src/cli/index.ts:1-2), so a run beside a real .env was not tried.

- The export comparison was not tried with GNU sed.

- The recipe was run as a target in a separate makefile with the same SHELL line, not through the whole `make check` or the agents' hook.

## Slips

- Nothing in the repository or its worktrees was written, changed or removed. bun install --frozen-lockfile ran in the scratch copy with Bun's normal shared download cache (~/.bun/install/cache), so it may have added packages there; I did not check. The copy's install also ran its own prepare step (husky, effect-tsgo patch), which reported changing files only inside the copy. The scratch folder /private/tmp/claude-501/s/964436684703/scratchpad/drizzle-check/research is left in place with the logs.

- None in the repository: I wrote, changed and removed nothing there or in its worktrees. `bun install --frozen-lockfile` ran in my scratch copy and used Bun's shared download cache, so it may have added packages to that cache; I did not check. The install's own prepare step (husky, effect-tsgo patch) reported changing only the copy. One Bash call started with `sleep` before its `cd`, and calls that only read the vendored source used `cd` into /Users/v/lab/app-template/repos/drizzle/drizzle-kit instead of my scratch folder; they wrote nothing. My folder /private/tmp/claude-501/s/964436684703/scratchpad/drizzle-check/disprove is left in place with the harness and logs.
