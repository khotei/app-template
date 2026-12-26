# L27 build review

4 findings from 2 of 2 passes; second reader: 4 confirmed (1 for the owner), 0 refuted, 0 unsettled; of a kind never deferred: 0

## neverDeferred

## refutedOrCorrected

## questionsForTheOwner

- I3 [intent] form minimal-inside-each-unit /Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L27-misc-tests/kernel/config/app-env.ts:59 — `static readonly key` of AppEnv is dead code: its one reader was the removed postgres-mcp case. Its twin AlchemyStage.key is still read by the scripts. The Shape says no production file changes, so the implementer rightly left it, but the message does not say so. — shown — second reader: confirmed: kernel/config/app-env.ts:59 `static readonly key = ConfigFields.buildKeys(this.schema)` has no reader at 932c323305: a git grep for AppEnv.key outside repos/ and docs/ finds nothing, and the diff removes its one reader, the postgres-mcp case. With the static removed in my copy, typecheck and lint exit 0 and 582 unit cases pass. ConfigFields.buildKeys stays in use by AlchemyStage.key (kernel/config/config-stage.ts:51), which the scripts read. By minimal-inside-each-unit it is dead code: no production path reads it, and it is no name offered for callers to list. That clause is form and needs no proposal, but the Shape says 'No production file changes', so the implementer was right to leave it. The commit message does not mention it. — fix: On the owner's word, delete line 59 and the blank line after it in kernel/config/app-env.ts, in a small commit of this step. Without that word, list it under the lab's Later. (small)

## unverified

- intent not judged: make check and the e2e run (not allowed here; the implementer's figures are taken as claimed); the 594-case count before the change (not run); what the real docker answers to an empty host name; workflow/pull-requests (no PR in the range).

- hunt not judged: The rule files make review-rules lists beyond always, rules-for-rules, simplicity, cases, verdicts, commits, commit-scope, pull-requests, agents and one rule of levels.md were not opened. Docker's answer to an empty host name was not seen (a stub stood in). No app, stage or Alchemy command was started, so each "loud" marked read comes from the code. The e2e tests, make check, make sh-lint and make migration-check were not run.

## confirmed

- I1 [intent] message claim-only-what-was-seen commit 932c323305, message, first Decision paragraph — Strict. The message says that, "as research/l27/misc-tests.md found by plants", a drift is met at its first use "and quietly in one case, a debugger on another port". The research names more. Its row on AppProcess.buildCommand says a lost `--watch` gives no reload on a save, with no error. Its Unverified section says docker's answer to an empty host was not seen, and that the refusals of make worktree and make app-start were taken from unit cases, not run. The plants showed which test turned red, not how loud each drift is. The cost the owner's instruction bends the rules for is therefore stated too low. The message also calls every compared file "no code", while one case read apps/web/vite.config.ts. — shown — second reader: confirmed: The fact and the rule hold; it is the same defect as H1, so settle both with one text. The message of 932c323305 says that, 'as research/l27/misc-tests.md found by plants', a drift is met at its first use 'and quietly in one case'. Three points do not match the research. (1) Its AppProcess.buildCommand row names a second quiet drift: '`--watch` lost: no reload on the first save'. (2) Its Unverified section says docker's answer to an empty host was not seen, and that the refusals of make worktree and make app-start were 'taken from the unit cases that hold those refusals, not run'. The plants showed which test turned red, not how loud each drift is. (3) The message says each block compared 'a file that is no code', yet one case read apps/web/vite.config.ts. Rerun in my copy: with --watch dropped from both dev scripts, make test-unit gives 582 passed, and typecheck, lint, fmt --check and api-client-check exit 0. With no app.env and a stub docker, postgres-mcp.sh still calls docker with `--add-host :host-gateway`, exit 0. claim-only-what-was-seen is strict and names commit messages. The already-decided list keeps 'names the cost wrongly' open as a finding. — fix: Leave commit 932c323305 as it is, since it has been shown for review. Put one corrected paragraph, shared with H1, in the next text the trunk keeps: the PR's description, as the trunk takes squashes. The text is under H1. (small)

- I2 [intent] form minimal-inside-each-unit /Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L27-misc-tests/runtime/package.json:26 — The devDependency `@effect/platform-bun` lost its last reader with the two removed blocks: no file of runtime/ imports it. The Shape asks that each import only the blocks read goes with them, and this entry served those imports alone. `@alchemy.run/test` carries its own dependency on the package, so nothing needs it here. The commit's message does not mention it. — shown — second reader: confirmed: At 932c323305 no file of runtime/ imports @effect/platform-bun; only runtime/package.json:26 names it. b90981661c (#132) added the line in the commit whose app-env.test.ts imported BunFileSystem, so it served those imports. I tried to refute it through Alchemy. The CLI, run from runtime/node_modules/.bin/alchemy, loads @effect/platform-bun as an optional peer and exits 1 without it (repos/alchemy/packages/alchemy/src/Util/PlatformServices.ts), which the finding does not mention and typecheck, lint and unit tests would not show. That does not refute it. In a fresh copy with the line and its bun.lock entry removed, `bun install --frozen-lockfile` succeeds, and alchemy and @alchemy.run/aws keep the same store folders with platform-bun linked beside them. `bun --bun runtime/node_modules/.bin/alchemy --version` prints v2.0.0-beta.88, exit 0; make typecheck exits 0; make test-unit gives 582 passed. No deploy or app-start was run. The rule clause is form ('dead code removed'), and a manifest entry is a loose fit for 'code'; the Shape's 'each constant, fixture and import only they read' supports it more directly. — fix: In the step's fix commit, delete `"@effect/platform-bun": "catalog:effect",` from the devDependencies of runtime/package.json and the same line from the runtime workspace in bun.lock (2 deletions, the lock otherwise unchanged). The message should say that Alchemy's optional peer still resolves; make check's e2e run, which deploys, is the proof this review could not make. (small)

- H1 [hunt] message claim-only-what-was-seen; two-rules-pull-apart (the message names what the losing side costs) runtime/__tests__/common/app-process.test.ts:1 — The message of 932c323305 says a drift is met at its first use and 'quietly in one case', a debugger's port. Three other drifts are quiet and refused by no gate. (1) A guard of make setup misspelled (Makefile:52 or :55): a main .env with STAGE=mine and PORT_BASE=4000 gets STAGE="app-template_main" and PORT_BASE=3000 appended, which AlchemyStage.config then reads, so the next make app-start would deploy another stage on other ports. (2) --env-file=../../.env lost from the api's dev script (apps/api/package.json:14): USER_SPEND_LIMIT_ENABLED=true no longer reaches the process, and an unset toggle means no limit. (3) --watch lost from a dev script or from AppProcess.buildCommand: no reload on a save, which the research names and the message does not count. — shown — second reader: confirmed: The cost is stated too low; same defect as I1. I planted these together in my copy: both guards of make setup misspelled (Makefile:43 and :46 there), the root --env-file lost from the api's dev script, and --watch lost from both dev scripts. make test-unit gave 582 passed; typecheck, bun lint, fmt --check and api-client-check exit 0. (1) The equivalent guard commands, run on a made-up .env with STAGE=mine and PORT_BASE=4000, appended STAGE=app-template_main and PORT_BASE=3000, and AlchemyStage.config read back app-template_main (I read back only STAGE). This one is less quiet than claimed: the recipe prints 'wrote STAGE=... into .env' and 'wrote PORT_BASE=... into .env', so it raises no error but does announce itself. It needs a main tree with its own values and a new run of make setup. (2) Bun without the root env file prints undefined for USER_SPEND_LIMIT_ENABLED. ConfigToggle.build defaults an unset toggle to false, so all three limits of apps/api/api.layer.ts (user spend, active Runs, global budget) would be off. This touches only the api started by hand (make api-dev): the stack's process uses AppProcess.buildCommand, and a deploy uses neither. (3) --watch lost: no reload, as the research says. None is a security hole or a loss of stored data; all are on a developer's machine. The citations Makefile:52 and :55 are off by some lines; the guards are the two grep lines of the setup recipe. — fix: One paragraph in the PR's description, for I1 and H1 together: 'Correction to L27.2's cost: the plants showed which case held each file, not how loud each drift is. Drifts that raise no error: a debugger on another port than the Makefile names; a dev script or AppProcess.buildCommand that lost --watch; the api's dev script that lost the root .env, which turns its three limits off for an api started by hand; a misspelled guard of make setup, which overrides the main tree's STAGE or PORT_BASE and says only that it wrote them. The MCP script with no address was seen on a stub docker alone; the refusals of make worktree and make app-start were read from their unit cases. One compared file, apps/web/vite.config.ts, is code.' No test is added. (small)

## secondReaderReport

All four findings are confirmed; none is a security hole, a loss of stored data or an irreversible contract. The removal does what the Shape asks: the five blocks and only the imports and constants they read are gone, and 582 unit cases pass in 95 files in my copy.

- I1 and H1 are one defect: the commit message states the cost of the bent rules too low and credits plants for what was partly read. One paragraph in the PR's description settles both; its text is in H1's fix. H1's `make setup` case is weaker than claimed, because the recipe prints that it wrote STAGE and PORT_BASE. H1's lost `.env` case is slightly wider than claimed: it turns off all three of the api's limits, but only for an api started by hand.
- I2 is a two-line removal. The finding missed that the Alchemy CLI needs `@effect/platform-bun` as an optional peer. In a clean frozen install without the line the peer still resolves and the CLI starts, so the removal stands. Let make check's e2e run confirm it.
- I3 is dead code in a production file that the Shape said not to change, so it waits for the owner's word.

Runs were made in /private/tmp/claude-501/s/964436684703/scratchpad/l27-review/second-reader (plants) and /private/tmp/claude-501/s/964436684703/scratchpad/l27-review/second-reader-clean (I2 on a fresh install). Both folders, and the patch file second-reader-i2.patch beside them, are left in place.

Not checked: any deploy, make app-start, make setup or e2e run, which the limits forbid; docker's real answer to an empty host; whether the commit is pushed beyond what local refs show (no remote branch contains it there). I judged only these four findings, not the rest of the range against every rule file that make review-rules lists.

Not judged: none of the three files of the range was left unread as a diff.

## report: intent

# L27.2 (2c192f6e2b..932c323305): Intent and Rules pass

The removal matches the Shape and the owner's words. No finding is strict on the code. Three findings: the commit's message understates the cost (I1), and two leftovers have no reader now (I2, I3).

## Intent
- **Exactly the five blocks are gone.** The range touches 3 files, +1 -124. The one added line is `import { Array as Arr, Schema } from 'effect'` (`git diff 2c192f6e2b 932c323305 | grep '^+'`). Everything between the imports and the removed block of `worktree-setup.test.ts` is byte-identical, by `diff`. In `app-env.test.ts` the diff holds only the removed block, the constant `postgresMcp` and three imports.
- **Constants and imports.** `makefile`, `postgresMcp`, `fileURLToPath`, `BunFileSystem`, `AlchemyStage`, `AppEnv` and `appEnvFilePath` went with their only readers. In `worktree-setup.test.ts`, `Effect` and `FileSystem` went too. What stays is still read: `FileSystem` and `Path` in `app-env.test.ts`, and `Arr` and `Schema` in `worktree-setup.test.ts`.
- **Deleted checks.** I planted drift in every held file at once: the Makefile's keys and offsets, the MCP script's key and path, and the three `dev` scripts. `make test-unit` stayed green, 582 of 582. The web's error text, planted alone, turned exactly one case red: `fails a dev server without API_PROXY_URL, naming the command that writes it`. So the message's "Only the web's error text has one" is true.
- **Counts.** A clean copy at 932c323305 gives 582 cases in 95 files, as the message says.
- **Nothing outside the three files changed.** `openapi.test.ts` and groups B and C are untouched.

## The commit's message
- It names both rules, quotes the bent line of `one-source-per-fact` word for word, and names `two-rules-pull-apart`, the owner's words and a cost. The cost is stated too low: I1.
- The subject is 42 characters past the prefix and round id. `:fire:` with `chore` is the listed pair for a removal. No body line passes 72 characters. The reading order and `Refs:` are present.
- A small inexactness, folded into I1's correction: it says each block read "a file that is no code", but one of the twelve cases read `apps/web/vite.config.ts`, which is code. That claim is the one still proven.

## The two test files, read whole
- The order of parts holds: imports, constants, fixtures, then one `describe` per static.
- No orphan helper, fixture or double is left. `PortBase` and `Offset` serve one property case as before and are the file's own constants.
- No break found.

## Sentences made false by the removal
None in a `CLAUDE.md`, a rule, a skill, an agent's definition, `docs/knowledge/` or a code comment. I searched with `git grep` for the words of the brief, and also for held by, in step, same words, copy, drift and no test. These were read and are still true:
- `runtime/common/app-process.ts:9` ("holds the same words") and `Makefile`'s comment above `TREE_PORT_BASE` state the coupling, not a test.
- `scripts/CLAUDE.md`'s last point is about the commands' tests.
- `docs/knowledge/architecture.md:643-645` ("never test code of its own") is truer than before.
- `docs/knowledge/architecture.md:353`: `AlchemyStage.key` is still read by the scripts.

Two notes outside the findings:
- When the owner answers on `one-source-per-fact`, its Purpose (`.claude/rules/principles/simplicity.md:70-71`, "a copy that cannot be avoided is caught by its comparison") needs the same edit as its third point at `:56`.
- `.misc/claude/postgres-mcp.sh:5-6` says "without the file, nothing starts". That is false, and was before this range. With no `.alchemy/app.env` and a stub `docker`, the script still called `docker run … --add-host :host-gateway` and exited 0, as `set -e` does not see a failure inside a pipeline.

## Findings
- I1 `commit 932c323305, message, first Decision` — `claim-only-what-was-seen` — strict — the quiet drifts are counted as one and credited to plants.
- I2 `runtime/package.json:26` — `minimal-inside-each-unit` — form — a devDependency nothing in `runtime/` imports.
- I3 `kernel/config/app-env.ts:59` — `minimal-inside-each-unit` — form — `AppEnv.key` has no reader. For the owner.

## Rules, each read, with its findings
- always/always: I1. always/rules-for-rules: none.
- workflow/commit-scope, commits, agents: none. workflow/pull-requests: inconclusive, there is no PR in the range.
- principles/simplicity: I2, I3; its bent line is decided and named.
- principles/arguments, business-rules, choices, comments, deliveries, deployed-names, failures, flows, functions, imports, module-edges, module-flows, modules, names, records, services, steps, units, words, writes: none.
- tests/levels: `removed-case-leaves-its-claim-proven` is bent on the owner's word and named; no finding. tests/backend, cases, doubles, effect, source, verdicts: none.
- effect/errors, functions, layers, modules, schemas: none. typescript/typescript: none. deploy/deploy: none.
- Root `CLAUDE.md`, `scripts/CLAUDE.md`, `runtime/CLAUDE.md`: none.

All runs were in my own copy, `/private/tmp/claude-501/s/964436684703/scratchpad/l27-review/intent-rules/after`.

Not judged: `make check` and the e2e run (not allowed here, the implementer's figures taken as claimed); the 594-case count before the change (not run); what the real docker answers to an empty host name.

## report: hunt

# Hunt pass (H), L27, range 2c192f6e2b..932c323305

The code change itself is clean: one finding, on the commit's message. Its cost paragraph says a drift is quiet "in one case"; I found three quiet drifts of other kinds, two of them shown by a run.

All plants ran in my copies: `/private/tmp/claude-501/s/964436684703/scratchpad/l27-review/hunt` (932c323305) and `/private/tmp/claude-501/s/964436684703/scratchpad/l27-review/hunt-base` (2c192f6e2b).

## Finding

- `runtime/__tests__/common/app-process.test.ts:1` (deleted by 932c323305; the claim is in that commit's message, Decision 1) — claim-only-what-was-seen, two-rules-pull-apart ("what the losing side costs") — strict — the cost is understated. The message says a drift "is met at its first use, and quietly in one case, a debugger on another port than the Makefile names". These are quiet too, and nothing refuses them now:
  1. **A guard of `make setup` misspelled** (`Makefile:52`, `grep -q '^STAGE='`, or `:55`, the `PORT_BASE` guard). I ran the recipe's own lines on a made-up `.env` holding `STAGE=mine`, `PORT_BASE=4000`. They appended `STAGE="app-template_main"` and `PORT_BASE=3000`, and `AlchemyStage.config` then read `app-template_main` and 3000. The next `make app-start` would deploy another stage on other ports. The only sign is setup's line "wrote STAGE=…". It bites only a main tree whose values are not the defaults. The research calls this whole block loud but for `api-dev`; that is true of the `echo` side, not of the `grep` side.
  2. **`--env-file=../../.env` lost from the api's `dev` script** (`apps/api/package.json:14`). `USER_SPEND_LIMIT_ENABLED=true` in the root `.env` no longer reaches the process (seen: `true`, then `undefined`). `ConfigToggle` reads an unset toggle as no limit, so an api started by hand drops the spend, run and budget limits without a word. The research does not name this drift.
  3. **`--watch` lost** from a `dev` script or from `AppProcess.buildCommand`. The process starts and never reloads. The research names it ("no reload on the first save"); the message does not count it.

  All three are a developer's tree only, so the owner's standard may still accept them. The fix is the text, not a test.

## 1. What each removed block was the only one to see

Each plant was run on both copies: the unit run on the base; the unit run, `make typecheck`, `bun lint`, `bun fmt --check` and `make api-client-check` at 932c323305. "Nothing" means all five exit 0 and 582 cases pass. On the base, every plant marked "nothing" turned red only cases this commit removes.

| Plant | Refused at 932c323305 by | At first use |
|---|---|---|
| Makefile `grep '^STAGE='` misspelled | nothing | **quiet**, see the finding |
| Makefile `echo 'STAGE=` misspelled | nothing | loud: `StageMissingError` (read) |
| Makefile `PORT_BASE` guard misspelled | nothing | **quiet**, see the finding |
| Makefile `echo 'PORT_BASE=` misspelled | nothing | loud: `PORT_BASE` is a required `Config` of the stack, and `make worktree` raises `WorktreeEnvMissingError` (read) |
| Makefile `TREE_PORT_BASE` `sed` misspelled | nothing | quiet: the inspector takes a free port. This is the case the message names |
| Makefile `+ 2` to `+ 4`, `+ 3` to `+ 5` | nothing | quiet but printed: Bun shows the address (`docs/knowledge/tooling.md`, Debugging) |
| `postgres-mcp.sh`: key renamed; path renamed | nothing | the shell does not stop. With a stub docker it calls `docker run … --add-host :host-gateway` with an empty `DATABASE_URI`. Docker's refusal was not seen, by me or by the research |
| api `dev` script without the settings file | nothing | loud: `AppEnv.logSource` logs "no .alchemy/app.env loaded", then a missing setting's error (read) |
| api `dev` script without `--watch` | nothing | **quiet** until a save |
| workers `dev` script without the root `.env` | nothing | loud: `ANTHROPIC_API_KEY` is read as the layer is built (read). The same loss in the api's script is **quiet** |
| workers `dev` script with a wrong entry file | nothing | loud: no such file (read) |
| web `dev` script without the settings file | nothing | loud: Vite fails naming the file and the command; `vite.config.test.ts` holds that failure |
| web error text changed | the unit case "fails a dev server without API_PROXY_URL, naming the command that writes it" | not applicable |

The breaks from the code's side:

- `appEnvFileName` renamed: still red in 4 cases (`AppEnv.logSource`, refresh-llm-price, reset, start-app). None of them names the web's script or text, or the MCP script.
- `DATABASE_URL` renamed in `AppEnv`: refused by `make typecheck`, `bun lint` and the unit run.
- `AppProcess.buildCommand` without `--watch`: refused by nothing.
- `AppProcess.buildCommand` with the two inspectors' ports swapped: refused by nothing but `bun fmt --check`, and only for my plant's quote style.

Against the message: "Only the web's error text has one" (another case that turns red) holds. "Quietly in one case" does not.

Note, older than the range: the comment in `.misc/claude/postgres-mcp.sh` says "set -eu: without the file, nothing starts". With no `app.env` the shell went on to call docker (seen with the stub), as a pipeline's status is its last command's. Only docker's own refusal can make that comment true.

## 2. What the removal left dead

- **`AppEnv.key`, `kernel/config/app-env.ts:59`: dead.** `git grep -nE 'AppEnv\.key'` over the tree, without `repos/` and `docs/tickets/`, prints nothing; on the base it prints one line, the removed case (`app-env.test.ts:79`). So it had no production reader before this commit either. Taking the line out in my copy: typecheck 0, lint 0, 582 unit cases pass. It would touch that one line and no doc, as `architecture.md:352` does not list it. `ConfigFields.buildKeys` stays in use, by `AlchemyStage.key` (`config-stage.ts:51`, 6 readers) and its own test.
- **`@effect/platform-bun`, `runtime/package.json:26`: imported by no file of `runtime/`**, but not unused at run time. `git grep -n '@effect/platform-bun' -- runtime` prints the manifest line alone.
  - Alchemy's CLI, which the scripts run as `bun --bun runtime/node_modules/.bin/alchemy`, loads this package as its own optional peer and exits 1 without it (`alchemy/src/Util/PlatformServices.ts`, `importPlatformPeer`). `@alchemy.run/aws` declares it as an optional peer too.
  - I removed the line in a third copy and ran `bun install`: one line of `bun.lock` goes, `alchemy` and `@alchemy.run/aws` still resolve the package at 4.2.1 under the same install hashes, and typecheck, lint and 582 unit cases pass. No Alchemy command was run.
  - With the line gone, `runtime/package.json` would no longer name the peer its CLI needs; the link would come from the rest of the install (`@alchemy.run/test` depends on the package directly).
  - Other manifests that list it: `application/package.json:37`, `apps/api/package.json:23`, `apps/workers/package.json:22`, `packages/package.json:42`, `scripts/package.json:13`, and the root catalog, `package.json:47`.
- **Nothing else.** The other names the removed blocks imported keep readers: `appEnvFilePath` (three files of `scripts/`, and `app-env.ts` itself), `AlchemyStage.key`, `BunFileSystem` in `scripts/` (two tests), `AppEnvResource.buildPorts` (stack, web, its own test), `AppProcess.buildCommand` (`runtime/app.stack.ts:90,96`). No fixture, test support file or tsconfig reference served only the removed blocks. No comment, doc, rule or `CLAUDE.md` I searched says a test holds these files, so the message's claim on that stands.

## 3. A removed case of another kind, and what is left of this kind

- **Ten of the twelve cases compare a file's text with a constant or a computed port.** The two of `AppProcess.buildCommand` differ: they ran a function of `runtime/` and compared its whole result with the manifest. They were its only cases, so the function now has none, as its two plants show. The message says so openly ("against `AppProcess.buildCommand`") and the Shape lists the block, so this is a fact, not a finding.
- **No other block of the kind is left.** I searched the test and e2e files for `readFileString`, `readFile`, `readFileSync`, `Bun.file`, `fileURLToPath`, `import.meta`, `toMatchFileSnapshot`, and the words Makefile, package.json, .yml and .sh. What remains:
  - `apps/rest-api/__tests__/openapi.test.ts:12`: `openapi.json`, kept by decision.
  - `apps/web/__tests__/web.layer.test.ts:35`: reads `index.html` and renders the page into it; the product.
  - `apps/web/__tests__/vite.config.test.ts:9`: only the folder's path; it runs Vite for real.
  - `runtime/__tests__/common/app-env.test.ts:35`, `packages/config/__tests__/writer/config-writer.test.ts:75,120,271` and `scripts/__tests__/worktree/create-worktree.command.test.ts:70` onward: read files the case itself had written.
  - `scripts/__tests__/testing/cli.test-layer.ts:13,38` and `refresh-llm-price.command.test.ts:12`: file system doubles.

## 4. The whole at 932c323305, in my copy

`make lint` 0 (385 files), `bun fmt --check` 0 (421 files), `make typecheck` 0, `make test-unit` 0 (582 passed in 95 files), `make doc-lint` 0, `make link-check` 0 (0 errors in both runs), `make api-client-check` 0. The counts match the message.

## Rules

Read whole: always, rules-for-rules, simplicity, cases, verdicts, commits, commit-scope, pull-requests, agents, and removed-case-leaves-its-claim-proven in levels.md.

- two-rules-pull-apart: both rules, the instruction and a cost are named; the cost is the finding.
- one-source-per-fact and removed-case-leaves-its-claim-proven: bent on the owner's word, not raised.
- behaviour-only-as-asked and minimal-inside-each-unit: none. The two leftovers are reported, as the Shape bars production changes.
- one-change-per-commit and the commit-message rules: none.

Not judged: the other files `make review-rules` lists, not opened in this pass; docker's answer to an empty host name; the start of any app, stage or Alchemy command (each "loud" marked read comes from the code); e2e tests, `make check`, `make sh-lint` and `make migration-check`, not run.
