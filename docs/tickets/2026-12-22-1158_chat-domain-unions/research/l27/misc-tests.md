# Tests whose subject is not the application

Researcher, opus high, 2026-12-26. Code: `c0aa794b74` (tree of L22). Every run was made in a copy,
`/private/tmp/claude-501/s/964436684703/scratchpad/gates-simpler/misc-tests` (`bun install` with `HUSKY=0`, no hook installed).
Scripts and JSON outputs: `.../gates-simpler/misc-tests-out/`. No tree was edited.

## Answer

594 unit cases pass at `c0aa794b74`; 138 of them (23 %) are not about the application.

| Group | Blocks | Cases | Verdict |
|---|---|---|---|
| A. A file that is no code, held to code | 6 | 13 | 12 drop, 1 keep (`openapi.json`) |
| B. Code of the tools | 31 | 125 | 39 drop, 46 his call, 40 keep |
| C. Test support tested by itself | 1 (e2e) | 1 | drop |
| D. Application, apps, kernel, packages | - | 456 unit, 143 e2e | not judged |

- **Yes, this lab wrote more tests of the kind he declined.** 6 of the 12 "drop" cases of group A are its own (the
  whole of `app-process.test.ts`, L9.38 and L15.7). The other 6 come from `rules-alignment` (#132, 2026-12-19).
- **They were not an accident.** The strict rule `one-source-per-fact`
  (`.claude/rules/principles/simplicity.md:56`) orders them: "Such a copy is compared with its source by a test".
  Unless that line changes, the next agent writes them again. The two drawn tests (CI's matrix, the zones) cite the same line.
- **Dropping saves lines, not time.** 51 unit cases and about 413 lines go; the run's time stays within its noise.
- **A few script tests hold a silent loss**, so "drop everything in `scripts/`" has a real price (below).

## His words, read two ways

- **Narrow: a "misc" is a text or a config** (Makefile, `.env.example`, a hook, a workflow, a package's `dev` script).
  Group A goes; the scripts' logic keeps its tests. Cost: a drift between a config and the code is met at the first use.
- **Wide: only `application/`, `apps/`, `kernel/`, `packages/` are tested.** All of `scripts/`, `runtime/` and
  `vite.config.test.ts` goes: 137 cases, 2,049 lines. Cost, seen: nothing then refuses `make reset STAGE=prod` getting past its
  check, or a worktree removal that deletes another worktree's unsaved work.
- **My pick is between them:** drop what holds a text, what only restates a config and what is held twice; keep what stands
  before a loss that says nothing. That is also his standard of parts 445 to 452 (no test where the result is a loud error).

## How each verdict was shown

"Alone" = one break was planted in the copy, and the unit run, `make typecheck` and `bun lint` were run: only this block was
red, and typecheck and lint exited 0. "Twice" = another block was red too. 40 plants in all
(`misc-tests-out/plant.py`; the list of plants was rewritten per batch). Times are the sum of a block's case durations, the least of three runs;
cases of a file run at once, so a sum is more than the wall time.

"By" names the commit that added the block. Where L7.6 gave a file its present form the older origin is given: L7.6 says it changed the form,
and the files stand at the lab's base `4e31a77c48`.

## A. A file that is no code

| Block | Cases, lines | ms | By | Claims | If it breaks with the test gone | Verdict |
|---|---|---|---|---|---|---|
| `scripts/__tests__/worktree/worktree-setup.test.ts:62` `Makefile` | 5, 18 | 38 | `b90981661c` rules-alignment (#132) | the Makefile spells `STAGE` and `PORT_BASE` as `AlchemyStage` does | Alone. Loud: `make worktree` refuses (`WorktreeEnvMissingError`), `make app-start` refuses (`StageMissingError`), both held by their commands' cases. Only a misread `PORT_BASE` in `api-dev` is quiet: the debugger gets a free port (`Makefile`, comment above `TREE_PORT_BASE`) | **drop** |
| `runtime/__tests__/common/app-env.test.ts:72` `.misc/claude/postgres-mcp.sh` | 1, 12 | 8 | `b90981661c`; second assertion **this lab** L15.7 | the MCP script reads `DATABASE_URL` from `.alchemy/app.env` | Alone. Fairly loud: with no address the script still calls docker with `--add-host ":host-gateway"` (seen with a stub docker); docker's own answer to that was not seen. Only Claude's database tool is hit | **drop** |
| `runtime/__tests__/common/app-process.test.ts:23` `AppProcess.buildCommand` | 2, 20 | 11 | **this lab** L9.38 `4f6260c1e4` | the stack's command equals the `dev` script of `apps/api` and `apps/workers` | Alone. Wrong entry file: the process cannot start. `--watch` lost: no reload on the first save. Seen by the developer, never by a user | **drop** |
| `runtime/__tests__/common/app-process.test.ts:45` `apps/web` | 2, 14 | 12 | **this lab** L15.7 `0fa7ae5b82` | the web's `dev` script and its error text name the settings file | Script: alone; Vite then stops with an error naming the file and the command. Error text: twice (`vite.config.test.ts:62`) | **drop** |
| `runtime/__tests__/common/app-process.test.ts:60` `Makefile` | 2, 16 | 13 | **this lab** L9.38 `4f6260c1e4` | `+ 2` and `+ 3` in the Makefile equal `buildPorts` | Alone. The debugger listens on another port, which Bun prints at start | **drop** |
| `apps/rest-api/__tests__/openapi.test.ts:8` (no `describe`) | 1, 5 (file 12) | 13 | `8172aa869c` design-audit (#39) | `openapi.json` equals the API contract | Alone, and **silent**: with `/health` renamed, `make typecheck`, `bun lint` and `make api-client-check` all exit 0, and the web calls the old path. A user would notice | **keep**: it is the first half of `api-client-check`, on the product's contract |

`web.layer.test.ts` also reads a file (`index.html`), but the page is the product: group D.

## B. Code of the tools

### Drop: restates a config, or is held twice

| Block | Cases, lines | ms | By | Kind | If it breaks with the test gone |
|---|---|---|---|---|---|
| `runtime/.../app-env.test.ts:85` `AppEnvResource.buildPorts` | 1, 10 | 6 | alchemy-move (#97) `341ef8c23a` | restates four sums | Loud: two Bun processes on one inspector port, the second exits 1 with `EADDRINUSE` (seen) |
| `scripts/.../stage-command.test.ts:10,23,32,41` `StageCommand.*` (4 blocks) | 5, 35 (file 47) | 25 | #97 | restates argument lists | Twice, each of the four: the command's own case is red |
| `scripts/.../refresh-llm-price.command.test.ts:18` | 1, 15 (file 32) | 205 | **this lab** L7.16 `b53f71704f` | one refusal, asserts its text | Alone. The command still fails without the file; only its advice is worse |
| `scripts/.../worktree-setup.test.ts:20` `buildStage` | 1, 5 | 2 | #97, form L7.6 | restates a template | Twice (create-worktree) |
| `scripts/.../worktree-setup.test.ts:26` `buildBranch` | 1, 5 | 1 | #97, form L7.6 | restates a template | Twice (create-worktree) |
| `scripts/.../stage-policy.test.ts:7` `ensureKind` | 6, 20 (file 26) | 8 | #97 | logic, one branch | Twice: deploy-app, reset, start-app and test-e2e all red |
| `scripts/.../worktree-policy.test.ts:22,41,58,76,89,109` `WorktreePolicy.*` (6 blocks) | 16, 94 (file 120) | 15 | #97, form L7.6; `ensureUnlocked` (3 cases) **this lab** L7.9 `212316bf2e` | logic, one branch each | Twice, each of the six. One case is alone: a neighbour whose name shares a prefix (`/trees/ab`), and that break only refuses a removal, loudly |
| `scripts/.../worktree-state.test.ts:8,21,30` `WorktreeState.*` (3 blocks) | 8, 54 (file 63) | 14 | #97, form L7.6 and L7.7 | logic, reads git's list | Twice, each of the four plants |

The last three rows are real logic; they go because the commands' cases refuse the same breaks and also show that nothing was
destroyed. A rule pulls the other way: `rule-tested-once-at-its-lowest-unit` (form) keeps the small unit's case and drops the
outer repeat. Under that rule, keep these 30 cases and cut the repeats in the command files instead.

### His call

| Block | Cases, lines | ms | By | Kind | If it breaks with the test gone | My pick |
|---|---|---|---|---|---|---|
| `apps/web/__tests__/vite.config.test.ts:16` `vite.config` | 2, 74 | 1,957 | #97 | a proxy with a pattern; an error text | Alone. Every `/api` call of the page fails on a tree's stage at the first page opened. Counter-case: `apiRoute.rewrite`, which the deployed Router also uses (`runtime/apps/web.app.ts:63`), has no other test | drop the error-text case, keep the proxy case |
| `apps/web/__tests__/vite.config.test.ts:91` `main` | 1, 27 | 917 | **this lab** L2.83 `8edfe85088` | guards a fault of Vite (vitejs/vite#23757) | Alone. Loud but only on an empty cache: `vite` exits 1 with "Cannot destructure property 'exportsData'" (seen on 8.3.4). A warm machine shows nothing; the next fresh clone does | drop: the fault is Vite's, and the comment in `packages/ui/index.ts` names it |
| `scripts/.../start-app.command.test.ts:38` | 9, 95 (file 132) | 92 | #97 | mostly argument lists; refusals | Loud at the next `make app-start`. The refusal of `prod` is the counter-case | drop all but that refusal |
| `scripts/.../test-e2e.command.test.ts:17` | 3, 47 (file 63) | 39 | #97; refusal of a deploy's stage **this lab** L7.14 | the same | Loud at the next `make test-e2e` | the same |
| `scripts/.../worktree-setup.test.ts:32` `buildPortBase` | 8, 29 | 15 | #97, form L7.6 | logic: a search | A base that overlaps by part is held here alone. Loud: a port in use (seen for the inspector; the web's port is strict) | drop |
| `scripts/.../create-worktree.command.test.ts:53`, all but one case | 21 of 22, 413 (file 465) | 835 | #97 (18 `it` blocks at the lab's base, 20 now) | logic, many refusals | Mostly loud at `make worktree` | keep a handful: the success, the second run, the taken name |
| `runtime/.../app-env.test.ts:26` `AppEnvResource.File` | 2, 45 | 260 | #97 | writes and removes `.alchemy/app.env` | Alone. A file left after a destroy is stale and quiet, until the next start rewrites it; the 0600 mode is held again in `packages/config` | drop |

### Keep: it stands before a silent loss, or it is what production runs

| Block | Cases, lines | ms | By | Why |
|---|---|---|---|---|
| `scripts/.../remove-worktree.command.test.ts:83` | 25, 441 (file 523) | 896 | #97 (7 `it` blocks); **this lab** made them 16 (L7.5, L7.8 to L7.12, L7.17) | Git does not protect these. Seen in a scratch repository, git 2.54.0: `git worktree remove` of a tree that holds another worktree in an ignored folder exits 0 and deletes that tree's unsaved file; with `status.showUntrackedFiles=no` it deletes an untracked file, exit 0. (A plainly dirty, a locked and the main tree git refuses itself.) |
| `scripts/.../reset.command.test.ts:22` | 5, 74 (file 95) | 83 | #97; form L7.6 | `reset` runs `destroy --yes`; the case that refuses `prod` stands before a production stage |
| `scripts/.../deploy-app.command.test.ts:15` | 5, 49 (file 63) | 75 | #97 | without it `--yes` could approve a production plan unasked |
| `create-worktree` case "refuses the main tree, the source of every .env" | 1 | - | #97 | the script writes `.env` whole with three keys, so on the main tree every other secret would go (read in `worktree.service.ts`, `setUp`) |
| `runtime/.../current-stage.test.ts:10` `CurrentStage.pick` | 2, 12 (file 21) | 8 | #97 | alone: with "always dev" planted all else is green, and `prod` would take floci's rows |
| `runtime/.../aurora-database.template.test.ts:6,20` | 2, 28 (file 34) | 5 | #97 | alone: `sslmode=verify-full` turned into `require` is refused by nothing else, and the deployed database would answer as before. The other case (the secret's JSON) would be loud at a deploy |

A later trim of `remove-worktree`: six cases are about rare links or a tree that changes branch during its own reset (`names the
branch of the tree, not of one gone…`, `offers a folder once…`, `refuses a locked tree whose link…`, `removes a tree git lists by
another path`, `reports the tree as it stood…` ×2). All six are this lab's (`git log -S`: L7.17, the one of another path L7.9).
By reading, a break there gives a wrong name in a message or a refusal.

## C. Test support tested by itself

- No block tests a file under `__tests__/testing/`. Two e2e blocks carry a support layer in their title
  (`FileRepository on layerS3BucketTest`, `S3Bucket over layerS3BucketTest…`), but their cases call the product's class.
- One comes close: `packages/db/__e2e__/db-migrate.e2e.ts:24` `DbMigration.apply` (1 case, 14 lines, file 37; #39 `8172aa869c`). Its only
  caller is the e2e run's setup (`runtime/__tests__/testing/e2e/e2e.test-setup.ts:57`); a deploy applies migrations through Alchemy.
  If it broke, that setup would fail before any e2e case (by reading; no e2e was run). **Drop.**

## Drawn and not built (all this lab)

| Test | Size | With no test | Verdict |
|---|---|---|---|
| L22 row 5, `.env.example` against the keys | one `describe`, a case a key | Nothing fails: three names have been missing (`APP_MODE`, `INSPECT_PORT`, `WORKER_QUEUE`, 0 matches at `c0aa794b74`) and every gate is green | declined by him |
| L22 row 9, CI's matrix against `make check` (`research/l22/commits/L22.11.diff`) | 1 case, 18 lines, 7 ms (applied in the copy: green) | **Silent**: a gate forgotten in the matrix leaves CI green. Softened: `make check` still runs it locally, and the implementer's hook runs `make check` | do not build. If the copy worries him, let CI take its list from make, so there is nothing to compare |
| L23.5 `lint-zones.test.ts` (`research/l23/commits/L23.5.diff`) | 1 case, 54 lines, 0.13 s (its Shape's figure) | **Silent**: with today's one zone pointed at a gone folder, a forbidden import passes `bun lint`, exit 0 (seen; exit 1 with the zone right) | do not build. It is itself blind to a folder renamed in one module while another keeps it (its own Shape), and `docs/knowledge/architecture.md:643` already says a guard is "never test code of its own" |

## Totals

Lines are of the files that hold the blocks.

| Workspace | Unit cases | Lines | Not the application | Drop | His call | Keep |
|---|---|---|---|---|---|---|
| `scripts/` | 120 | 1,708 | 120 | 43 | 41 | 36 |
| `runtime/` | 14 | 224 | 14 | 8 | 2 | 4 |
| `apps/web` | 9 | 256 | 3 | 0 | 3 | 0 |
| `apps/rest-api` | 1 | 12 | 1 | 0 | 0 | 1 |
| `application`, `apps/api`, `apps/queues`, `kernel`, `packages` | 450 | 8,875 | 0 | - | - | - |
| Total | 594 | 11,075 | 138 | 51 | 46 | 41 |

- `scripts/`: 1,708 lines of tests and 160 of test support for 1,320 lines of code. This lab took its tests from 1,330 to 1,708
  lines (67 to 80 `it` blocks), and `runtime/`'s from 133 to 224.
- "Drop" is about 413 lines (whole files, and blocks elsewhere; the constants and imports that go with a block are not counted).
- Time of the unit run, ten runs each, taken in turn while other agents used the machine:

| Removed | Cases left | Least | Median |
|---|---|---|---|
| nothing | 594 | 4.10 s | 4.74 s |
| group A's 12 | 582 | 3.87 s | 5.00 s |
| every "drop" | 543 | 3.82 s | 4.39 s |
| "drop" and `vite.config.test.ts` | 540 | 3.59 s | 4.88 s |
| all of `scripts/`, `runtime/`, `vite.config.test.ts` | 457 | 3.15 s | 3.51 s |

So every "drop" takes off about 0.3 s, which is inside the noise (single runs range over 2 s). Only the wide reading shows, about 1 s.

## What must change with the tests

- `one-source-per-fact` (strict), third point of its Applicability: the comparing test stays for a copy inside the product's
  code and goes for a config, a script or a doc. Without this the rule and his words ask for opposite things.
- `test-checks-a-requirement` (strict) already bans a case that "restates the code (a wiring, a constant…)" or checks what a
  library guarantees; one line there can carry his "application code, not miscs".
- `scripts/CLAUDE.md` (its last point, on the commands' tests) and `architecture.md:654` (the case `main`), if those tests change.

Each is a change of a rule or a doc on his word; none was made.

## Where to draw the line (my view)

1. Ask who meets the break: a user of the product, or a developer at a terminal. The first is application code, wherever the file sits.
2. A test whose expected side is read from a text file (`readFileString` of a Makefile, a script, a manifest) is a misc. The one
   exception is a generated contract of the product.
3. For a developer's tool ask one more thing: does the break say so? An error at the next command: no test.
4. If it says nothing and destroys or exposes something (unsaved work, a stage, a secret, a production deploy): one test, at the command.
5. What the stack puts into production (`runtime/`'s templates) is application code; what it does for a tree's local run is a tool.

## Unverified

- What docker answers to `--add-host ":host-gateway"` (docker was replaced by a stub).
- A deploy with a wrong secret JSON, "always dev" on `prod`, or `sslmode=require`: read from the code, no deploy was run.
- The start of an app process without its settings file, and `make worktree` and `make app-start` with a renamed key: taken from the
  unit cases that hold those refusals, not run.
- The 144 e2e cases are the lab's own figure (`lab.md`, L22's notes); no e2e was run here. All e2e and application tests were
  sorted by their titles and imports, not read line by line; those of `scripts/`, `runtime/`, `apps/web` (but `health-panel.test.ts`),
  `apps/rest-api` and `kernel/config` were read whole.
- L23.5 was not run here: it needs zones that are not built.
