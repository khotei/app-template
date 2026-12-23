# Tests by level: what the project's rules and runs ask and cost today

The audit of the tests by level (`request.md`, part 262), run 2026-12-23 on
`refactor/chat-domain-unions-L4` at `f0ec6f42c6` as a workflow of eleven agents on `opus high`
(2,390,445 tokens, 236 tool calls): two `researcher`s for the sources and for the project's
rules and costs, a `researcher` an area for the inventory, each followed by a second reader
told to refute its findings, and a `shaper` for the plan. It changed nothing in the tree. Kept
as the agents returned it; the decisions on it are in `lab.md`, not here.

---

## Answer

The project has two test levels, not four: vitest projects `unit` (87 files, 550 cases) and `e2e` (20 files, 134 cases). `e2e` mixes the owner's integration level (18 files, 123 cases) with his system level (2 files, 11 cases). Services and use cases run only over doubles, and one rule currently forbids testing them on a real database. No rule names the levels, says fewer and more critical cases higher up, or says to question the implementation when a test fails.

Checked at `9467f2c1dd`. The CI figures are from run 51418867300 at `6c797c89`. No project `.ts` file differs between the two (`git diff --stat`).

## 1. Levels today and their cost

| Today | Owner's level | Files / cases | Summed file time, CI | Per case |
|---|---|---|---|---|
| `unit`: `**/__tests__/**/*.test.ts` | unit | 87 / 550 | 5.7 s | ~10 ms |
| `e2e`: `**/__e2e__/**/*.e2e.ts` | integration | 18 / 123 | 19.9 s | ~160 ms |
| `e2e`: `apps/e2e/**/*.e2e.ts` | system | 2 / 11 | 3.0 s | ~275 ms |
| none | end to end | 0 | | |

Globs are in `vitest.config.ts:16-23`. Cases run concurrently, so per-case figures give a ratio, not wall time.

**What each level holds**
- **Unit, `application/`:** domain 23 files / 117 cases; services 15/56; use cases 4/53; controllers 1/13; infra and adapters 3/32.
- **Unit, elsewhere:** `scripts` 11/99; `packages` 10/72; `kernel` 6/43; `apps/api` 4/37; `apps/queues` 2/11; `apps/web` 4/9; `runtime` 3/7; `apps/rest-api` 1/1.
- **Integration:** repositories 7/58 (one on S3); tables 6/43; `packages` (db, S3, SQS) 5/22. No file has a service or use case as its unit.
- **System:** 8 of 11 cases break something or race: 2 races, 4 writes Postgres refuses, 1 stranger's delete, 1 retry after a failed Run. 3 are plain successes (my reading of `chat.e2e.ts` and `identity.e2e.ts`).

**Wall time**
- **`make test-unit`, one local run:** 87 files and 550 cases passed; vitest 5.62 s, total 5.9 s.
- **CI, last 6 runs:** the unit step takes 12–22 s (job 46–53 s). The e2e step takes 31–46 s (job 74–93 s).
- **CI jobs:** in the last 5 runs e2e is the longest of 9 jobs, 74–81 s of 390–416 s summed.
- **Inside the e2e step (log timestamps):** about 24 s of setup (start floci, create 20 resources, build the template database), then about 10 s of tests. The cost is mostly fixed.

**Slowest ten unit files.** The local reporter prints only a summary for agents (`tooling.md`, Tests › Output), so these are CI's, in ms:
- `apps/web/__tests__/vite.config.test.ts` 1489 (a quarter of all unit file time)
- `chat.handler` 450
- `chat-context-cutter` 224
- `message.model` 204
- `create-worktree.command` 196
- `chat-assistant.llm` 180
- `chat.model` 170
- `remove-worktree.command` 136
- `usage.handler` 124
- `run.model` 116

## 2. What the instructions say on each of his points

| His point | Status | Where |
|---|---|---|
| Names of the levels | **Contradicted** | `glossary.md:621-623` defines "E2E test" and lists "Integration test, system test" under _Avoid_. `testing.md:18-28` knows only `unit` and `e2e`. |
| Services and use cases on a real database | **Contradicted** | `backend-behaviour-proven-on-the-backend` (strict): enter at code that talks to the backend or at the public API, "never at a unit between them". |
| What unit proves | Stated | `unit-test-doubles-only-its-boundaries` (strict; form for where a handler's or command's test cuts). |
| What the real backend proves | Stated | `backend-behaviour-proven-on-the-backend`: constraints, round trips, races, atomicity. |
| No repeat across levels | Partly | `rule-tested-once-at-its-lowest-unit` (form) covers units that compose one another. It says it does not set "whether a test runs over doubles or a real backend". |
| Fewer, more critical cases higher up | **Unsaid** | Nearest: `test-checks-a-requirement` calls a journey "one case" that checks wiring. `tooling.md`: "every rule keeps its lower seam". |
| More breaking cases higher up | **Unsaid as a proportion** | Races and refused writes are required by the backend rule; limits and interrupts by `test-checks-a-requirement` (strict). |
| A failing test first questions the implementation | **Unsaid** | See below. |
| Cost per level | **Unsaid in rules** | `testing.md:36` says only that unit "runs in seconds without Docker". |

**Nearest lines on a failing test**
- `test-verdict-is-determined` (strict): a randomly failing test has its cause fixed, never a rerun.
- `behaviour-lands-with-its-failing-test` (strict): a behaviour change brings a test that fails without it.
- `lab/SKILL.md:44`: stop when "a test weakened".
- `.claude/agents/reviewer.md:29-30`: list each assertion a branch widens or deletes.

**The other test rules do not touch his points**

| Tier | Rules |
|---|---|
| Strict | `test-support-stays-in-tests` (a unit test imports no backend support), `case-owns-its-environment`, `effect-app-layer-fresh-in-a-test`, `check-change-seen-failing` |
| Strict in part | `assertion-sees-what-it-claims`, `double-is-the-plainest-for-its-job`, `effect-double-is-a-layer`, `effect-test-comparators` |
| Form | `case-reads-whole`, `fixture-is-a-default-and-its-variants`, `test-support-lives-with-its-users`, `effect-test-is-an-effect` |

**`CLAUDE.md` lines on levels:** root lines 35-37, 60-61 and 86-92; `apps/CLAUDE.md:54-58`; `application/CLAUDE.md:115-120`; `scripts/CLAUDE.md:38-39`; `kernel/CLAUDE.md:10`; `runtime/CLAUDE.md:5,35`.

## 3. What a rename would touch

Command: `git grep -I -i -c e2e -- ':!repos'`. Total 197 files, 1321 lines.

| Kind | Files | Lines |
|---|---|---|
| `docs/tickets` (history) | 121 | 1001 |
| `docs/knowledge` | 8 | 121 |
| TypeScript contents | 46 | 110 |
| `docs/research` | 1 | 22 |
| Rules, all `paths:` entries, none in a rule's text | 6 | 21 |
| `CLAUDE.md` files | 4 | 14 |
| `package.json` (`kernel` 2, `packages` 4, `apps/e2e` 1) | 3 | 7 |
| `ci.yml` | 1 | 7 |
| `Makefile` | 1 | 6 |
| `tsconfig*.json` | 3 | 3 |
| `README.md` | 1 | 3 |
| `bun.lock` | 1 | 3 |
| `review-brief/example.md` | 1 | 3 |

**Paths**
- 20 `.e2e.ts` files.
- 7 `__e2e__/` folders holding 18 files.
- 4 `__tests__/testing/e2e/` folders holding 12 files.
- The `apps/e2e` workspace.
- `runtime/app.e2e.stack.ts`, `scripts/stage/test-e2e.command.ts` and its test.

**Identifiers**
- **Run names:** project `e2e`, `make test-e2e`, CI job `e2e`.
- **Package names:** `@app-template/e2e`, three `/testing/e2e` exports, three `#testing/…/e2e/*` aliases.
- **Code:** `testE2e`, `StageE2eEnv`, `buildRepairE2e`, `E2eDatabase`, `e2eRegion`.
- **Stored in the running stage:** database `e2e_template`, stack `app-template-e2e`. `deployed-name-renamed-by-migration` treats a test run's names as a plain rename.

**Options for scope**
- **Rename only `apps/e2e` to system:** smallest change. `__e2e__` would keep a name he reserves for browser tests.
- **Also rename `__e2e__` to integration, keeping one run:** the names become right and the ~24 s setup is paid once. It touches almost every row above.
- **Also split into two vitest projects with two commands:** each level can run and be timed alone. The setup is then paid twice in CI unless shared. Two runs in one tree cannot overlap, as each rebuilds the same template database (`tooling.md:40-42`).

## 4. What blurs the levels

- **One project, two levels.** Integration and system share the `e2e` project, suffix, command, CI job and setup, so neither is run or timed apart.
- **No unit test reaches a container.** No `*.test.ts` imports `/testing/e2e`. Several do real I/O, though:
  - `vite.config.test.ts` starts Vite and spawns a process, while `tooling.md` calls the apps' tests "memory only".
  - `config-writer.test.ts` and `runtime/__tests__/common/app-env.test.ts` spawn Bun.
  - The api handler tests serve on a real TCP port (`api.test-layer.ts:15-17`).
  - The worktree command tests use the real file system.
- **Every `.e2e.ts` file uses Postgres or floci.** The weakest case for it is `db.client.e2e.ts`, which asserts only log lines but executes a statement to get them.
- **No file runs in both projects;** the globs are disjoint.
- **Similar cases at two levels** (candidates, not verdicts):
  - "runs consume on each batch of the queue": `queue-poll.test.ts:119` and `queue-poll.e2e.ts:28`.
  - A stranger's chat is `ChatNotFoundError`: `user-chat-controller.test.ts:234`, `chat.repository.e2e.ts:79,242`, `chat.e2e.ts:142`. The 404 itself is also in `chat.handler.test.ts:357`.
  - A second active Run is refused: `run.entity.e2e.ts:105`, `run.repository.e2e.ts:178`, and the race at `chat.e2e.ts:101`.
- **"System" is narrower than the deployed backend.** `stand.test-layer.ts` runs the api and worker layers in the test's own process, with the assistant scripted and all limits off. I found no test that runs `api.main.ts`, `workers.main.ts` or the Lambda inits in `runtime/apps/`.
- **System support sits in unit folders.** `ApiServerTest` and `layerWorkersTest` are used only by `apps/e2e` but live in `apps/*/__tests__/testing/`; root `CLAUDE.md:88` puts e2e support in `testing/e2e/`.
- **Stale docs.** `testing.md:55` cites a question (5) that `double-is-the-plainest-for-its-job` no longer has. `tooling.md` places adapter tests in `__tests__/adapters/`; chat's are in `__tests__/infra/adapters/`.

## Unverified

- The e2e project's cost on a local machine: not run, as instructed.
- Whether the overlapping cases are true duplicates: I compared titles and read only some bodies.
- `roadmap.md:549-558` records four system cases timing out once (2026-11-27), cause unknown. I did not investigate.
