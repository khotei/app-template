# Alchemy move

Flow: lab · Worktree: /Users/v/lab/app-template/.claude/worktrees/alchemy-move (N=1)

## Intent

The owner's words of 2026-11-29, quoted until the owner writes this section; the settled shape is
in [brief.md](brief.md):

> local will work as expected. we run our apps as simple run processes, which interacts with
> alchemy. local prod. we run on fully alchemy. like prod.
>
> everything should be binded together inside deployment in effect way. services, infra should
> be binded in alchemy way.
>
> just simple cloudwatch which will work on local (like we do with grafana today) and production.

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | Answer the brief's L1 questions by runs: mode 1 host (A or B), RDS in floci, ECS on Bun in floci, the bundle, collector → floci, a resources-only stack's deploy and destroy, two stages on one floci, mode 2's command · visible: the step's Output table, each row a command and its output | minimal | learn | done |
| L2 | The resources and mode 1 on Alchemy, one stack with a required `APP_COMPUTE` (`host` here), ports and names from `WORKTREE_N` and the stage, `alchemy drift --repair` before the deploy; Pulumi and MiniStack leave `make up` and `make dev` · visible: `make dev`, a message gets its reply, its trace and logs in local CloudWatch | minimal | build | done |
| L3 | Folded into L4 on the owner's word, 2026-11-30: `POST /events` can go only once the e2e deploys the stack (L3's Shape) | minimal | build | merged |
| L4 | The e2e on Alchemy's test harness (`@alchemy.run/test`, `dev: true`), its stage kept up between runs and destroyed by `make reset`; testcontainers go; with it `POST /events`, its ARN router, the MiniStack Lambda proxy and `LambdaClientTest` go, the e2e journey running on the worker's queue reading of L2 · visible: `make test-e2e` in two worktrees at once | minimal | build | todo |
| L5 | Mode 2: `APP_COMPUTE=ecs`, the api and the worker as ECS services in floci on plain `alchemy dev`, once per machine; a smoke suite outside `make check` · visible: `make local-prod`, then the smoke suite | minimal | build | todo |
| L6 | The whole feature played from one script; docs, rules and the decisions it crossed · visible: the script, `make check` | minimal | build | todo |
| L7 | Later: the items of the open list the owner picks | hard | build | todo |

## L1 — Answer the move's open questions by runs

### Output

| Question | Answer | Repeat |
|---|---|---|
| 1. Mode 1 host (variant A) | A works for the host process: `Command.Dev` processes with binding layers and `consumeQueueMessages`, about 60 lines; the prod runtime init itself was not run | `probe/L1-1/run.sh` |
| 2. RDS Postgres 18 in floci | PG 18.7 migrated, `RDS.Connect` on `:5432`; ten parallel `CREATE DATABASE … TEMPLATE` in 112–181 ms | `probe/L1-2/run.sh` |
| 3. ECS on Bun in floci | an api behind its ALB (bridge, `/health`) and a worker draining SQS into S3; deploy 27–30 s, one run each | `probe/L1-3/run.sh` |
| 4. The bundle | the real api and worker bundle as is (4.6 and 4.3 MB, only `node:*` external) and run in floci | `probe/L1-4/run.sh` |
| 5. Collector → floci | traces and logs on the `-jvm` image, with the collector's trace-id rewrite | `probe/L1-5/run.sh` |
| 6. A resources-only stack | cold 13.3–13.8 s, warm 1.8–2.1 s, destroy about 2 s; 10 s of each create is the RDS poll; migrations about 0.2 s either way | `probe/L1-6/run.sh` |
| 7. Two stages on one floci | they run side by side; a floci restart loses every resource; destroy then deploy brought both back in 21.3 s | `probe/L1-7/run.sh` (restarts floci) |
| 7b. Repair after a floci restart | `alchemy drift --repair` recreates all 8 resources under the same names in 13.3–13.4 s and reruns the migrations; about 1.5 s on a healthy stage | `probe/L1-repair/run.sh` (restarts floci) |
| 8. `ALCHEMY_DEV_ONCE` for mode 2 | dropped by the owner: both local modes run plain `alchemy dev` | — |

The commands are on the branch `wt/alchemy-move-L1-probe` (pushed, `c273170aba`); its worktree went at L2's close. The decisions L1 settled are in Knowledge.

## L2 — The resources and mode 1 on Alchemy

### Output

| What | Shown by | Repeat |
|---|---|---|
| Mode 1 on Alchemy: the queues, the bucket and RDS Postgres 18 in floci, the api, worker and web as host processes under `Command.Dev`, the collector and floci-ui | after `make reset`: "Plan: 21 to create", "Done: 21 succeeded (16.9s)" | `make reset && make dev` |
| A message gets its reply, its trace and its log line in local X-Ray and CloudWatch Logs | "Say hello in five words." → "Hello there, hope you're well!"; `find-trace.sh` exit 0 with the X-Ray trace and "Sent HTTP response" under `/app-template/<stage>` | `make dev`, a message through the web, `sh deployment/telemetry/find-trace.sh` |
| The apps reach their resources only through `deployment/`'s binding layers and import no Alchemy; the import guard lets `deployment/` take `@app-template/api` and `@app-template/worker`, no subpath | the guard probes of L2.12 and L2.21; one pool per process: 5 × `GET /chats` → 0 new connections | `make check` |
| Pulumi and MiniStack leave `make dev`; MiniStack stays for the e2e until L4 | `git grep -il pulumi` prints only `docs/knowledge/roadmap.md`; 237 unit and 86 e2e tests pass | `make check` |
| Debugging: any or all apps under Bun's inspector, each on its tree's own port | `make dev INSPECT=all` → `ws://localhost:6510/…`, `6511`, `6512` | `make dev INSPECT=all` (or `api,worker`) |

The review (Intent, Hunt, Rules) ran on L2.3–L2.19; its fixes are L2.20–L2.30, the owner's PR
review L2.31–L2.37. The decisions L2 settled are in Knowledge.

## L3 — `POST /events` goes; the e2e journey on the worker's queue reading

### Shape

Settled by the owner, 2026-11-30: every point is a [D]; L3 folds into L4.

What holds `POST /events` today:

```
make test-e2e ── StandTest ──▶ provisionWorker: a MiniStack Lambda per stage, whose invokes MiniStack
                                 proxies to http://host.docker.internal:<port>/events
MiniStack SQS ── event source mapping ──▶ that Lambda ──▶ POST /events (WorkerEvents)
WorkerEvents ── ARN → queue name ──▶ WorkerHandlers[name] ──▶ QueueConsumer.consume
```

- `apps/e2e/testing/stand.test-layer.ts:73-78` provisions the proxy, and `apps/worker/__tests__/testing/worker.test-layer.ts:18-60` is the route and the process that serves it.
- `kernel/aws/__tests__/testing/e2e/provision.test-util.ts` maps each queue to the Lambda (`LambdaService`); `LambdaClientTest` and `@effect-aws/client-lambda` serve only this.
- L2's queue reading (`deployment/worker/worker.runtime.ts`, Alchemy's `SQSQueueEventSource`) runs only inside an Alchemy runtime: its bindings read the queue URLs and the process key from the env a deploy binds.

1. [D] **L3 folds into L4.** The worker can read the e2e's queues the L2 way only once the e2e deploys the stack, which is L4's goal (`@alchemy.run/test`, `dev: true`). Before that, the e2e runs on MiniStack, where L2's reading has no runtime, so L3 alone needs one of the options of Q1. Without this point, the system gains a second way of reading queues that lives for one step. With it, the Map's L3 row is merged into L4 and L4's goal adds "`POST /events`, its ARN router, the MiniStack Lambda proxy and `LambdaClientTest` go".
2. [D] **What goes, in L4's piece that moves the journey:**
   - `WorkerEvents`, `WorkerProcess` and `BunHttpServerFromConfig` in `apps/worker/__tests__/testing/worker.test-layer.ts`;
   - `SqsEvent`'s router use, so `QueueConsumer.buildQueueName` goes if nothing else reads it;
   - `provisionWorker` and the Lambda mapping in `provision.test-util.ts`, `LambdaClientTest`, and `@effect-aws/client-lambda` from the catalog;
   - `workerPort` (`WORKER_PORT`), if the e2e was its last reader;
   - the `aws.md:125-127` lines on `POST /events`.

   Visible: `git grep -n "/events\|WorkerEvents\|LambdaClient"` outside `repos/` and `docs/tickets/` prints nothing, and the e2e journey message → reply passes in `make test-e2e`.
3. [D] **The e2e journey's check stays as it is** (`apps/e2e/api/chat.e2e.ts`: a message gets its scripted reply and title). Only how the worker gets its batches changes, so no new test, and the journey is the failing-then-green check of the move.

- [Q:ai] Q1: fold L3 into L4 (point 1), or keep L3 before L4 with one of these?
  - (a) **Fold** (recommended): no code lives for only one step; L4 grows by about the size of the deletions above.
  - (b) **Alchemy's loop on MiniStack in the e2e:** the e2e fakes the env a deploy binds (queue URLs, `ALCHEMY_AWS_*`, `__ALCHEMY_RUNTIME__`) so `SQSQueueEventSource` runs in the test process. That is a test wrapper over Alchemy's internals, which L4 deletes.
  - (c) **A poll loop of ours in the e2e,** `ReceiveMessage` and `DeleteMessageBatch` over `@effect-aws` into `QueueConsumer.consume`: a second queue reader for one step, which L4 deletes.
  [A] (a), fold L3 into L4, the owner, 2026-11-30.

The questions of stops.md asked of this draft:

1. What breaks if removed: the e2e loses its only way to hand batches to the worker until L4 gives it the stack's.
2. Already in Effect or the code: the reading is Alchemy's loop since L2; (b) and (c) would duplicate it.
3. A rule as a pure function: no domain rule.
4. Pass-through or a probe: (b) and (c) are both probes kept for one step.
5. Test helpers: (b) would need a wrapper beside every e2e file that starts the worker.
6. Who reads it: after L4, nothing reads `SqsEvent`'s ARN or `WORKER_PORT` in the e2e.
7. Each unit its own: the worker's handlers stay as they are; only the transport changes.
8. Top to bottom: unchanged.
9. Neighbours' shape: with the fold, the e2e runs the worker as `make dev` does, through its runtime.

## L4 — The e2e on Alchemy's test harness

### Shape

A draft of 2026-11-30: every point is a [D:ai] until the owner settles it.

```
make test-e2e ── drift --repair; ALCHEMY_TEST_STAGE=test_<user>_<tree> ──▶ vitest
globalSetup ── toEffect(deploy(Stack), scope, sidecar), dev: true ──▶ floci: queues, bucket, RDS
                                                                 └─▶ Command.Dev (cwd deployment/): api, worker, web
globalSetup ── serves the fake Messages API on a port of buildPorts
globalSetup ── provide(outputs) ──▶ each e2e file: inject(...)
journey ── ApiClient(apiUrl) ──▶ api ── SendMessage ──▶ SQS ── consumeQueueMessages ──▶ worker
worker ── ANTHROPIC_API_URL ──▶ fake Messages API in globalSetup
make reset ── destroys the dev and test stages
```

1. [D:ai] **One deploy per run, in vitest's `globalSetup`** (Q1):
   - `@alchemy.run/test` 2.0.0-beta.87 goes into the `alchemy` catalog. Its peers fit: `npm view @alchemy.run/test@2.0.0-beta.87 peerDependencies` asks for vitest ^5.0.4, @effect/vitest ^4.1.4 and effect ^4.1.4, and we have 5.1.0, 4.1.5 and 4.1.5 (`package.json:24,42-43`).
   - The setup calls `Core.makeSidecarHandle` (`repos/alchemy/packages/alchemy-test/src/Core.ts:252`) and the exported `deploy` (`Core.ts:681-686`). It runs `deploy` through `toEffect(…, scope, sidecar)` (`Core.ts:559`) with a scope that stays open until teardown. Without a scope, `toEffect` stops the scoped processes as soon as it resolves (`Core.ts:555-556`).
   - Options: `dev: true` and `dotAlchemy: 'deployment/.alchemy'` (`Core.ts:126`). The state store resolves its folder against `initialCwd` (`alchemy/src/State/LocalState.ts:34`), and `make reset` runs from `deployment/` (`Makefile:26`), so `make reset` finds the test stage.
   - `api-dev` and `worker-dev` get `cwd: deployment/`. Today they run `platform/main.ts` with no `cwd` (`deployment/alchemy.run.ts:78,84`). `Command.Dev` resolves the folder against `initialCwd` (`repos/alchemy/packages/alchemy/src/Command/Command.ts:272`), and vitest starts at the repo root. `web-dev` already sets one (`deployment/web/web.resource.ts:24`).
   - Outputs reach the files through `provide`/`inject`. The setup does not destroy the stage.
   - Files: `kernel/data/__tests__/testing/e2e/e2e.test-setup.ts` (rewritten), `vitest.config.ts`, `deployment/alchemy.run.ts`.
   - visible: a second `make test-e2e` plans the data resources as noop.
2. [D:ai] **Stage and make:**
   - `make test-e2e` sets `ALCHEMY_TEST_STAGE=test_$(USER)_$(notdir $(CURDIR))`, because under vitest the default stage is `test_$USER` (`Core.ts:188-194`).
   - It also sets `ALCHEMY_FLOCI_IMAGE` and `APP_COMPUTE=host`, and runs `drift --repair` for the test stage first.
   - `NODE_EXTRA_CA_CERTS` is set for child processes (`aws/src/Local/Floci.ts:164-166`). I assume the test process's own Postgres connection needs it too (lab.md:279-283).
   - `make reset` destroys both stages.
   - visible: after `make reset`, `ls deployment/.alchemy/state` lists no `test_` stage.
3. [D:ai] **Test ports** (Q5): `buildPorts` takes an offset for the test stage. `Command.Dev` refuses a busy port (`repos/alchemy/packages/alchemy/src/Command/Dev.ts:176-188`), and today the ports come from `WORKTREE_N` alone (`deployment/deployment-ports.ts:5-15`). The fake assistant takes one port of the offset block. I assume it fits in the block. Files: `deployment-ports.ts`, `alchemy.run.ts`. test: a case in `deployment/__tests__/deployment-ports.test.ts`. visible: `make dev` and `make test-e2e` run at once in one tree.
4. [D:ai] **The journey on the deployed processes:** `StandTest` (`apps/e2e/testing/stand.test-layer.ts:71-88`) becomes `ApiClient` and the stranger's client over `apiUrl`, plus a `SqlClient` over the stage database. The journey's cases stay as they are (decisions.md:1900, "Tests keep their cases"). visible: `make test-e2e`.
5. [D:ai] **The scripted assistant** (Q3):
   - A new optional setting `ANTHROPIC_API_URL` goes to `AnthropicClient.layer({ apiUrl })`, which takes that option (`node_modules/.bun/@effect+ai-anthropic@4.1.5+d722562453bbc723/node_modules/@effect/ai-anthropic/src/AnthropicClient.ts:178,236`). Today `AnthropicClientFromConfig` sets no URL (`kernel/llm/llm.client.ts:16-21`).
   - The fake server runs in `globalSetup`, because the URL goes into `processConfig` at deploy time.
   - visible: the journey's scripted reply and title.
6. [D:ai] **The rollback cases on a kept database** (Q2): today each case provides a fresh `StandTest` (`chat.e2e.ts:180,208,245,292`). On the stage database, rows left by earlier runs make the checks at `:193` and `:221` fail on the second run, and the `chat_holds` table (`:269`) already exists. The fix is open in Q2.
7. [D:ai] **The boundary suites on floci and the stage's RDS** (Q6):
   - `AwsTest` (`kernel/aws/__tests__/testing/e2e/aws.test-layer.ts:20`) and the SDK client layers (`packages/aws/__tests__/testing/e2e/aws.test-layer.ts:24,27,30`) point at floci.
   - `ministackRegion` (`aws.test-util.ts:1-2`) becomes floci's region.
   - The database suites copy a `template` database that the setup migrates on the RDS instance (`e2e.test-setup.ts:14-40`, minus the container).
   - The setup reads the master password from `masterUserSecretArn` (`repos/alchemy/packages/aws/src/RDS/DBInstance.ts:1110`). I assume it can read the secret through Alchemy's own client (not checked).
   - The title "against MiniStack" (`packages/aws/s3/__e2e__/s3.client.e2e.ts:51`) is renamed. Only the title changes, not the cases.
8. [D:ai] **What goes:**
   - L3's point 2;
   - `testcontainers` and `@testcontainers/postgresql` (`package.json:27,29`, `kernel/package.json:35-36`), with `bun.lock`;
   - `config-ministack.ts`, `config-postgres.ts` and their exports (`kernel/config/index.ts:2-3`);
   - the MiniStack comments (`kernel/config/config.ts:12`, `vitest.config.ts:16`) and credentials (`vitest.config.ts:16-17`);
   - `ApiLayer` (`apps/api/__tests__/testing/api.test-layer.ts:26-42`);
   - `WorkerEvents` and its `WorkerProcess` (`apps/worker/__tests__/testing/worker.test-layer.ts:15-54`);
   - the function provisioning (`kernel/aws/__tests__/testing/e2e/provision.test-util.ts:80-99`) and `LambdaClientTest` (`packages/aws/__tests__/testing/e2e/aws.test-layer.ts:27`);
   - `resources.worker` (`kernel/aws/resources/resources.ts:33`) and `WorkerResource` (`packages/aws/aws-resources.ts:15,23`);
   - `workerPort` and `apiPort` (`kernel/config/config.ts:3,5`).

   visible: `git grep -niE "ministack|testcontainers|/events|WorkerEvents|LambdaClient" -- ':!repos' ':!docs/tickets'` prints only `roadmap.md`.
9. [D:ai] **Docs:**
   - `aws.md:56-57,66-77,83,94,119-127,153-167`;
   - `tooling.md:70,83,85,101-112`;
   - `architecture.md:126-129,157,181,336-360`;
   - `database.md:6,276` and `glossary.md:169,373,410`;
   - `.claude/rules/effect-tests.md:16,55` and `modules.md:42-43`;
   - `apps/CLAUDE.md:11` and `.claude/CLAUDE.md:15`;
   - the decisions listed below.

   visible: `make check`.
10. [D:ai] **The pieces.** Each is about 100 lines of code apart from its tests, and its failing test comes first:
    1. Harness, stage, `cwd` and make (points 1, 2). test: `identity.e2e.ts` on `apiUrl`, red until the setup deploys. visible: `make test-e2e` twice, and the second run plans the data resources as noop.
    2. Test ports (point 3). test: the `deployment-ports` case. visible: `make dev` beside `make test-e2e`.
    3. The journey and the fake assistant (points 4, 5). test: the journey block of `chat.e2e.ts`, red against the real API. visible: the journey passes.
    4. The rollback cases (point 6). test: the four cases, red on a second run. visible: `make test-e2e` twice.
    5. The boundary suites (point 7). test: the 13 other files, red once the containers go. visible: `make test-e2e` in two worktrees at once.
    6. CI, what goes, docs and decisions (points 8, 9, Q4). visible: point 8's grep and `make check` in CI.

### Notes

- [Q:ai] Q1: **Blocker: vitest runs test files in separate processes, so each file would deploy the stage on its own.** The local state store has no lock; only the bucket state store has one (`alchemy/src/State/BucketState.ts:224`). Two deploys at once also fail on the api port (`Dev.ts:176-188`). Point 7's suites need the RDS instance before they start. Options:
  - (a) **Deploy in `globalSetup` through `Core`** (recommended): one deploy per run, and the three processes start once. Cost: `Core` has no docs and may change between betas. A version bump already reads the CHANGELOG (`.claude/rules/alchemy.md`). Knowledge's "in hooks" (lab.md:149-152) changes to "in the global setup". Not run yet: whether the open scope keeps the sidecar alive for the whole run. Piece 1 shows it.
  - (b) **`Test.make` in each journey file, with files run one at a time:** stays on the documented API. Cost: each file restarts the three processes (`Local/LocalProvider.ts:234-237`; not measured), and point 7's suites have no RDS before a journey file deploys.
  - (c) **The `alchemy-test` runner:** one process, and the worktree stage by default (`src/cli.ts:229-233`). Cost: all 15 files are rewritten off `it.effect`, `layer` and `describe`.
- [Q:ai] Q2: **The rollback cases fail on a database kept between runs.**
  - What fails: Postgres checks existing rows when `ADD CONSTRAINT … CHECK` runs, so the `done` runs and assistant messages of earlier runs break `:193` and `:221`. While a constraint is in place, it also refuses other tests' writes, and tests run concurrently (`vitest.config.ts:4`). The journey alone sets `concurrent: false` (`chat.e2e.ts:40`).
  - Options:
    - (a) **Constraints scoped to the case's chat and marked `NOT VALID`** (recommended). Postgres then skips old rows and refuses only this case's writes. `chat_holds` is created with `IF NOT EXISTS`. Cost: four SQL lines change. The assertions stay, so decisions.md:1900 holds. I assume both `runs` and `messages` carry a `chat_id`.
    - (b) Truncate before each case and run the e2e files one after another. Cost: the whole e2e runs one file at a time, and other files lose their rows.
    - (c) Move the cases to the repositories' e2e. Cost: they no longer go through the api.
- [Q:ai] Q3: How does the deployed worker get a scripted assistant? No Alchemy mechanism puts a test layer into a `Command.Dev` process.
  - (a) **A fake Messages API in `globalSetup` on a port of `buildPorts`** (recommended). `make test-e2e` sets `ANTHROPIC_API_URL`, and the stack passes it on only when it is set. Today `processConfig` is one constant (`alchemy.run.ts:37-43`), so "only when set" is a new branch that no goal names. The prod bundle gets no test code, and the real `ChatAssistant` runs. Cost: the fake answers `generateText` and `generateObject` (`chat-assistant.llm.ts:136,170`), and the shape of the structured request is not checked. Its answers are fixed at setup, so I assume today's `scriptedAnswers` is one fixed list.
  - (b) A test worker entry chosen by stage: a second runtime. I assume it adds its own IAM user, key and role (lab.md:240-243).
  - (c) `LLM_ASSISTANT=scripted`: test code ships in prod behind a flag that can be set by mistake.
- [Q:ai] Q4: **CI breaks.** `make -k check` runs `test-e2e` (`.github/workflows/ci.yml:40`, `Makefile:77,124`). `ci.yml` sets neither `WORKTREE_N` (required at `kernel/config/config.ts:10` and read at `alchemy.run.ts:63`) nor `ANTHROPIC_API_KEY` (`config.ts:26`): `grep -nE "WORKTREE|ANTHROPIC" ci.yml` prints nothing. Options:
  - (a) **CI sets `WORKTREE_N=0` and a dummy key, and runs floci on Linux** (recommended). The fake assistant needs no real key. Cost: this takes on the Linux CI item (lab.md:220-222), which has not been checked.
  - (b) CI leaves `test-e2e` out until that item lands. Cost: CI does not run the e2e.
- [Q:ai] Q5: The test stage and `make dev` use the same ports in one tree. Options:
  - (a) An offset of 5 in `buildPorts` for the test stage (recommended). The offset stays inside the tree's block of 10. Cost: one argument.
  - (b) Refuse the e2e while `make dev` runs. Cost: dev stops for every run.
- [Q:ai] Q6: The boundary suites once MiniStack and the containers go:
  - (A) **SDK clients on floci and the RDS template** (recommended). Cost: about 250 lines go, and each client is still built two ways.
  - (B) **Bindings inside the harness.** Cost: needs a trial run first. About 550 lines go. Goes to Later.
  - (C) **Drop the suites the journey covers.** Cost: loses the 5 MiB part-count proof (`aws.md:165-167`).

The questions of stops.md asked of this draft:

1. What breaks if a point is removed: each point fails its own check. Without point 3, `make dev` beside the e2e fails with `Busy`.
2. What Effect or the code already has: the deploy is the harness's, the queue reading is Alchemy's since L2, and the template copy is today's setup.
3. A rule as a pure function: `buildPorts` stays one.
4. A pass-through or a probe: none. Q3 (c) would put a switch into prod code.
5. Test helpers: the fake assistant lives in the setup, its one user.
6. Who reads it: only the worker's client reads `ANTHROPIC_API_URL`. I assume `buildQueueName` goes if its suite is its only reader.
7. Each unit keeps its own purpose: the worker's handlers stay unchanged. Only the transport and the assistant's URL change.
8. Top to bottom: `make test-e2e` chains the repair and vitest with `&&`.
9. The neighbours' shape: the e2e runs the processes the way `make dev` does.

Decisions of decisions.md this draft reverses:

- **Tests in their folders** (decisions.md:1891-1895): "the `globalSetup` starts the MiniStack" goes. The guard "a unit test that builds e2e support finds no database" then rests on the injected outputs.
- **Clients from the context** (1338-1340): "the e2e, which runs on its own containers" becomes "on the test stage". Under Q6 (B), the cost "each client is built two ways" also goes.
- **One kernel** (980, 987-994): the pinned images leave the kernel's reasons.
- **Files in the data layer** (1363-1365) and **Attachments removed** (1391): stay under (A), rewritten under (B).
- Later items:
  - Point 4 closes lab.md:374-375 (`WorkerHandlers` runs behind its runtime).
  - Point 2 meets 329-332 (the harness without `ALCHEMY_FLOCI_IMAGE`).
  - L4 inherits 318-319 (`drift --repair`), and Q4 (a) takes on 220-222 (Linux CI).
  - Q6 (B) would close 271-274.

Unverified:
- how long a warm run takes with three process starts (L1 measured 1.8–2.1 s for the resources alone);
- that vitest loads `deployment/alchemy.run.ts`;
- that two trees run together (the research ran one tree).

## Knowledge

Settled by the owner on 2026-11-29, before the lab started (each with its reason in
[brief.md](brief.md)):

- **Hosting v1** is `AWS.ECS.Service` with `main` on `oven/bun:1`, pinned by digest; Lambda on
  Bun is out of v1 (see Later).
- **Everything of Alchemy lives in `deployment/`, bound the Alchemy way:** resources as values, a
  `Layer` per app contract built from bindings (`QueueSender`, `S3Bucket`, `PgClient`), runtimes
  that provide them; the apps import no Alchemy.
- **What reaches the apps how:** resources through those layers; settings through kernel
  `Config` read in a runtime's init; secrets through the ECS Service `secrets` prop; the HTTP
  server and telemetry from the runtime. The api exports its routes without `HttpRouter.serve`,
  the worker its queue handlers.
- **`deployment/` may import `apps/api` and `apps/worker`;** the apps never import `deployment`.
  The import guard, `.claude/rules/modules.md` and `decisions.md` change in the commit that adds
  the first such import.
- **Layout of `deployment/`:** folders by concern (`queue/`, `s3/`, `postgres/`, `telemetry/`,
  `platform/`, `api/`, `worker/`, `web/`), files `<name>.<role>.ts` with the roles `.resource`,
  `.layer` and `.runtime`; `alchemy.run.ts` is the composition root only. `naming.md` and
  `architecture.md › Where things live` change in the commit that adds the first files.
- **Telemetry:** no Grafana; CloudWatch locally and in prod through an OTel collector; no alarms,
  dashboards or metrics goods.
- **Local traces** run on `ghcr.io/alchemy-run/floci:2.4.0-alchemy.6-jvm` through
  `ALCHEMY_FLOCI_IMAGE` and on `floci-ui` 0.8.0 as a container of its own, until a regular image
  serves them (see Later): the pinned `2.4.0-alchemy.3` has no X-Ray, the native `alchemy.6`
  answers X-Ray with 500, and `alchemy dev` starts `floci-ui` 0.7.0, which shows no traces.

Settled by the owner on 2026-11-29, during L1:

- **Local prod runs once per machine;** only local dev runs in parallel across worktrees, unless a
  simple, minimal way to run local prod in parallel turns up.
- **Worktrees at the deployment level:** a tree's `.env` holds only `WORKTREE_N` and the secrets;
  the tree's creation gives `WORKTREE_N` once, with today's check that no other tree holds it; the
  stack derives every port, name, database and address from `WORKTREE_N` and its stage, which
  `make` passes as `--stage`.
- **Both local modes run plain `alchemy dev`:** it holds the terminal, prints the logs and
  watches; no `ALCHEMY_DEV_ONCE`, local prod included.
- **The e2e deploys through Alchemy's test harness** (`@alchemy.run/test`: `deploy(Stack)` and
  `destroy(Stack)` in hooks, `dev: true`, the stage from `ALCHEMY_TEST_STAGE`, which `make test-e2e`
  sets), never the CLI; its stage `test_<user>_<tree>` stays up between runs and goes on
  `make reset` — `repos/alchemy/website/src/content/docs/testing/test-harness.mdx:32-35,104-142`.
- **Trace ids:** the collector rewrites them into X-Ray's shape, locally and in prod; the app keeps
  drawing its own.
- **One stack, three modes:** a required config key `APP_COMPUTE=host|ecs`, with no default,
  branches the compute alone (`host`: `Command.Dev` processes; `ecs`: the ECS services, ALB and
  network); the data resources are declared once; each mode runs on its own stage, and `make`
  sets the key in each target.
- **A floci restart is repaired by `alchemy drift --repair`,** which `make dev` and
  `make test-e2e` run before the deploy, until PR 2822 ships in a release; no restart detector.
- **Upstream issues and PRs are collected, not filed:** each stays a `Later` line with its draft in
  `research/upstream/`; we focus on them together near the lab's end, and only what we do not
  resolve then goes to `alchemy-run/alchemy`. Settled by the owner on 2026-11-30.
- **Mode 1, as L2 built it** (the owner, 2026-11-29 and 2026-11-30): migrations through the RDS `migrations`
  prop, direct; the host platform `deployment/platform/host.resource.ts`, each app a `Command.Dev`
  running `bun --watch deployment/platform/main.ts <app>`; the processes' settings are the stack's
  `processConfig`, primary over the env (`ConfigProvider.layerAdd(…, { asPrimary: true })`), as
  Alchemy's CLI sets `NODE_ENV=production` on itself; `make dev INSPECT=<app,…|all>` gives each app its
  inspector port from `buildPorts`; the Postgres MCP is off until L6.
- **The database is private:** no `publiclyAccessible`; floci only stores the flag, and the host
  reaches the instance without it. On AWS, a subnet group and a security group come with the network in L5.
- **A dead consume loop is restarted by its host:** Alchemy's SQS loop dies on a receive or delete error
  by design; ECS restarts the task, and mode 1 waits for the next `make dev`. No retry of ours.
- **The queue inventory keeps its keys;** `Queues` re-keys it by the queue's name.

## Later

- An inspected worker's `Command.Dev` takes the inspector's URL as its own ("ready at
  https://debug.bun.sh/#localhost:6511/…"), as it has no port; nothing reads the worker's URL today —
  `deployment/alchemy.run.ts` (`worker-dev`) — open
- Run the api or the worker by hand (a terminal, an IDE) over the stack's resources: `make dev`
  without that app's `Command.Dev` (`alchemy dev --exclude api-dev`, unchecked: the stack's
  `apiUrl` output reads it, and an excluded dependency fails planning) and a target that hands the
  process its `processEnv`, whose names, secret ARN and process key only Alchemy holds, without
  printing it. Debugging is covered meanwhile by `make dev INSPECT=<app>` — `deployment/alchemy.run.ts:67-71`,
  `repos/alchemy/packages/alchemy/src/Cli/commands/flags.ts:142-145` — open
- The worker dies on one SQS receive or delete error and, in mode 1, stays down until the next
  `make dev`; ECS restarts its task. An upstream issue proposing a retry schedule for the consume loop (draft: `research/upstream/sqs-consume-or-die.md`) —
  `repos/alchemy/packages/aws/src/Server/SQSQueueEventSource.ts:30-115` — open
- Lambda on Bun: an upstream issue for a Bun runtime for `main` Lambdas; an image Lambda gets no
  typed bindings — `repos/alchemy/packages/aws/src/Lambda/Function.ts:420,450-472` — open
- One floci per worktree (port and container name per stack or stage): an upstream PR; until
  then the trees share one floci — `repos/alchemy/packages/aws/src/Local/FlociServices.ts:60` — open
- floci's state lost on a Docker restart: a comment on Alchemy issue 2724 with our case —
  `repos/alchemy/packages/aws/src/Local/Floci.ts` — open
- The local CloudWatch images: on each Alchemy or floci release, check whether the floci image
  Alchemy pins serves X-Ray and its `floci-ui` shows traces; then drop the `-jvm` override and the
  separate `floci-ui` container — `repos/alchemy/packages/aws/src/Local/Floci.ts:47`,
  `FlociServices.ts:60` — open
- CloudWatch alarms, dashboards and app metrics — dropped: the owner, 2026-11-29
- Mode 2's api in bridge mode binds its `port` on the host as is, so two trees' local-prod
  stages (or mode 1's api on the same port) collide —
  `repos/alchemy/packages/aws/src/ECS/Task.ts:995-1003` — settled: local prod runs once per
  machine (Knowledge)
- The guard that keeps local prod to one per machine: whether the host-port clash already refuses
  a second one with a clear error, else one check in `make local-prod`; decide in L5 by a run —
  `repos/alchemy/packages/aws/src/ECS/Task.ts:995-1003` — open
- Stopping `alchemy dev` leaves the ECS task containers running in floci until `alchemy destroy`
  (seen in the L1 question 3 run); mode 2's stop target has to destroy or scale them down —
  `repos/alchemy/packages/aws/src/ECS/FlociServiceProvider.ts:101` — open
- The ECS image bundle pulls `@alchemy.run/sigil` and warns `UNRESOLVED_IMPORT
  react-devtools-core` on every build (8 warnings in the L1 question 3 dev log); check what the
  api and worker bundles carry in question 4 — `repos/alchemy/packages/alchemy/package.json:133`
  — done: L1 question 4 (its bundles had no sigil and no warning; the warnings come with the
  Ecs bootstrap)
- `collector.yaml`'s trace-id rewrite takes the hour of each span's own start, so the spans and
  logs of one request that straddles an hour boundary get two ids and the trace splits; use the
  trace's root time or drop the rounding — `probe/L1-5/collector.yaml` (the `transform/xray_trace_id`
  block) — open
- The collector and floci-ui reach floci at `host.docker.internal:4566`, which Docker Desktop
  resolves; a Linux CI runner needs `extra_hosts: host-gateway` or the bridge address (I assume,
  not run) — `probe/L1-5/alchemy.run.ts:7` — open
- An RDS create in floci waits one whole 10 s poll though Postgres is ready in about 1 s (L1
  question 6): an upstream issue or PR for a shorter poll when the provider runs on floci —
  `repos/alchemy/packages/aws/src/RDS/DBInstance.ts:1700` — open
- Our migrator as an `Alchemy.Action` reruns only when its input changes, so the input has to
  carry the migrations folder's hash; it also needs the database password at deploy, which with
  `manageMasterUserPassword` means reading the managed secret in the Action (not run) —
  `repos/alchemy/packages/alchemy/src/Action.ts:17-18`, `probe/L1-6/src/resources.ts` — open
- The log group and stream are fixed in `collector.yaml` (`/app-template/probe-l15/otel`, `otel`);
  per stage and per service names, and who creates the group in prod (the exporter did it here) —
  `probe/L1-5/collector.yaml` (`awscloudwatchlogs`) — open: the group is `/app-template/<stage>`
  since L2 (`deployment/telemetry/collector.yaml:32`); the stream stays `otel`, and prod's creator is open
- `alchemy dev` starts its own `floci-ui` 0.7.0 beside the 0.8.0 container; how the two coexist
  (ports, a second console) was not run — `repos/alchemy/packages/aws/src/Local/FlociServices.ts:60`
  — open: under L2's `make dev`, `docker ps` listed only our 0.8.0 container
- Whether floci-ui 0.8.0 shows a span tree and a trace-to-log link: not shown, `probe/L1-5/ui.sh`
  prints one trace row; if it shows neither, a Logs Insights query by trace id as a documented step
  instead — `probe/L1-5/ui.sh` — open
- A host process gets an IAM User, AccessKey and Role in floci per app (6 of the probe's 12
  resources), since no host type of ours runs as a role; upstream, a host type for local
  processes in `runsAsRole` would drop them — `repos/alchemy/packages/aws/src/AWSBindings.ts:133-150`
  — open
- The created secret key reaches `Command.Dev`'s env and the state file as a plain marker string
  (`{"_tag":"Redacted",…}`, seen in `.alchemy/state/…/Worker.json`), so `Command.Dev`'s redactor,
  which hides `Redacted` values, does not hide it; harmless for floci keys —
  `repos/alchemy/packages/alchemy/src/RuntimeContext.ts:152-160` — open
- The host platform's provider has no `diff`: a change to the provider with unchanged props is a
  no-op and keeps the old attributes (seen once in the probe, cleared by a destroy) —
  `probe/L1-1/src/host.ts` — open
- `bun --watch` in each host process and `alchemy dev`'s own reload both watch `src/`; which one
  restarts what on an edit was not run — `probe/L1-1/alchemy.run.ts` — open
- One init value given to the host platform in mode 1 and to `AWS.ECS.Service` in modes 2 and 3 was
  not run (L1 question 3 ran an ECS init of the same shape) — `probe/L1-1/src/api.ts` — open
- The direct migration transport needs `pg` (node-postgres) as a dependency of whatever runs
  the deploy, an optional peer of `@alchemy.run/sql` that nothing installs; a dependency
  for `deployment/` in L2 — `repos/alchemy/packages/sql/src/PostgresDriver.ts:26-35` — done: `pg` 8.23.1 in `deployment/` (L2), the deploy failed with "Failed to load the 'pg' driver" before it
- A deploy whose instance was created but whose migration failed (the missing `pg`) left its
  Postgres container running after `alchemy destroy`, which reported `[Db] deleted` and after which
  floci's `DescribeDBInstances` listed nothing; a clean instance's container went with its destroy
  (two runs). I assume floci loses the container's link when the create is retried; removed by
  hand with `docker rm -f` — `repos/alchemy/packages/aws/src/RDS/DBInstance.ts:1006` — open
- `SQL.Postgres` opens its pool once per execution, here per request on a long-lived host
  process; a pool per process for the api and the worker was not measured —
  `repos/alchemy/packages/sql/src/DeferredClient.ts:28` — open
- L1 question 4 bundled each app's own `main.ts` with no Alchemy bootstrap, and its bundles had no
  `@alchemy.run/sigil` and no warning; the L2 shape, a `deployment/` runtime that imports the
  app's routes under `@alchemy.run/aws/Bootstrap/Ecs`, was not bundled, and the sigil warnings came
  with that bootstrap in question 3 — `repos/alchemy/packages/aws/src/ECR/ImageSource.ts:161-168`
  — open
- The worker's bundle carries the AWS SDK (`@effect-aws/client-s3`, `-sqs`, `@smithy/*`) though the
  worker reads no AWS client: `worker.handler.ts` imports `ResourceName` from the
  `@app-template/kernel/aws` entry, which also exports the clients; it goes when the clients leave
  the apps — `apps/worker/worker.handler.ts:4` — open
- Mode 2 serves the api over http on `*.elb.localhost.floci.io`, and `NODE_ENV=production` makes
  the identity cookie `Secure`, which curl dropped there (I assume a browser drops it too, as the
  host is not `localhost`); mode 2's `NODE_ENV`, or https on the ALB, to settle in L5 —
  `apps/api/identity/identity.handler.ts:26` — open
- Two stages' instances share floci's 5432, so floci refuses a plain Postgres connection; the
  app's `PgClient` in `deployment/` needs `ssl` with floci's CA (`~/.floci/ca.pem`) in a bare run;
  under `alchemy dev` the CLI sets `NODE_EXTRA_CA_CERTS` itself (source only, not run), so
  mode 1 may need nothing, and mode 2's tasks were not run (L1 question 7) —
  `probe/L1-7/effect-pg.ts` — open
- A failed `ALCHEMY_DEV_ONCE=1 alchemy dev` never exits: `devKeepAlive` parks the run on
  `Effect.never`, so a `make` target that deploys this way hangs on the first failure; question 8
  and L4 need an exit on failure (an upstream issue, or a stop on the result line as
  `probe/L1-7/run.sh` does) — `repos/alchemy/packages/alchemy/src/Cli/exec.ts:235-242` — open
- After floci loses its state, a redeploy with state on disk fails on the bucket (`NoSuchBucket`),
  as its reconcile skips the create when state holds an output, and plans the queues as `noop`;
  an upstream issue for a re-create when the resource is gone — `repos/alchemy/packages/aws/src/S3/Bucket.ts:2110`
  — open
- `alchemy drift` (and `deploy --detect-drift`) resolve a live stage
  (`resolveStage("live", …)`); whether either can detect the lost floci state was not run, as
  the probe tree's credentials might reach real AWS — `repos/alchemy/packages/alchemy/src/Cli/commands/drift.ts:97-114`
  — open: `alchemy drift --stage <s>` found the loss and repaired it by the local providers (L1
  floci repair); `deploy --detect-drift` was not run
- A Postgres already on host port 5432 when `alchemy-floci` is created makes floci skip the port,
  so no RDS instance can be reached from the host (source only, not run; the container's
  publish holds across a `docker restart`) — `repos/alchemy/packages/aws/src/Local/Floci.ts:79-87`
  — open
- Mode 1's host processes during a floci restart (an api and a worker under `alchemy dev` when
  their queues go) were not run — `probe/L1-1/alchemy.run.ts` — open
- An upstream proposal: a documented `--once` (or `--no-watch`) for `alchemy dev`; today
  `DevOptions` has no such flag and only the undocumented `ALCHEMY_DEV_ONCE` ends the run after one
  pass; no step of ours needs it since both local modes watch (Knowledge) —
  `repos/alchemy/packages/alchemy/src/Cli/DevOptions.ts:4-11`, `Cli/exec.ts:65-69` — open
- A failed apply keeps `alchemy dev` alive ("keeping dev alive so healthy resources keep
  serving"), so a script that waits for the stack (L5's smoke run, L6's play) must stop on
  `run failed` in the log, not on the process's exit: L1 question 1 waited 300 s twice so —
  `repos/alchemy/packages/alchemy/src/Cli/exec.ts:97-101`, `probe/L1-1/run.sh:20-21` — open
- Mode 1's edit loop: an edit of `apps/api` restarts its `bun --watch` process and replans the
  stack, which imports it; time both, and whether `Command.Dev` stays a noop, by a run —
  `repos/alchemy/packages/alchemy/src/Cli/exec.ts:196-218` — open
- `alchemy drift --repair` on a local stage after a floci restart: whether the bucket and RDS come
  back, whether migrations run again, and its cost on a healthy stage, by a run before L2 —
  `repos/alchemy/packages/alchemy/src/Drift.ts:195-198,300-316` — done: all 8 back under the
  same names with the migrations, 13.3 s; about 1.5 s on a healthy stage (L1 floci repair)
- On a release with PR 2822, drop the `drift --repair` call from `make dev` and `make test-e2e` —
  https://github.com/alchemy-run/alchemy/pull/2822 — open
- Upstream: the S3 bucket's reconcile skips its create when state holds an output, against
  Alchemy's own reconciler doctrine — `repos/alchemy/packages/aws/src/S3/Bucket.ts:2110` — open
- Upstream: on a failed apply `ALCHEMY_DEV_ONCE` waits forever, against its comment "Single-pass
  runs park nothing" — `repos/alchemy/packages/alchemy/src/Cli/exec.ts:235-240,259-260` — open
- How the worker reads `ANTHROPIC_API_KEY` so it never lands in `.alchemy/state` (Alchemy records every `Config` read of a runtime's init, `repos/alchemy/packages/alchemy/src/Platform.ts:572-577`); ECS `secrets` in L5 — the owner, 2026-11-29 — open
- A GitHub Actions workflow that runs the migrations of a chosen branch or main against a stage (the owner, 2026-11-29); with the RDS `migrations` prop that is a deploy of the database resource, e.g. `alchemy deploy --stage <s> --include <the Db's FQN>` (I assume, not run; `repos/alchemy/packages/alchemy/src/Cli/commands/flags.ts:140-143`); belongs to roadmap ticket aws-deployment (9) — open
- The Postgres MCP back on, its `DATABASE_URL` from the stack's output, in L6 — the owner, 2026-11-29 — open
- A stage on AWS must not keep the bucket's local-only `forceDestroy: true` (a destroy would empty
  it); the branch by `APP_COMPUTE` in L5, or by stage — `deployment/s3/s3.resource.ts:9` — open
- Any Alchemy run without the Makefile's `ALCHEMY_FLOCI_IMAGE` (a bare CLI call, another tree on an older
  Makefile, L4's test harness) recreates the shared `alchemy-floci` on the pinned `alchemy.3` image and every
  stage loses its resources, as a bare `alchemy drift` did in L2 —
  `repos/alchemy/packages/aws/src/Local/Floci.ts:315-318,506-516` — open
- `alchemy drift` reads the state and runs no stack program, so `make dev`'s repair passes without
  `APP_COMPUTE` and only the deploy refuses it; harmless while make sets it —
  `repos/alchemy/packages/alchemy/src/Cli/commands/drift.ts:45-52` — open
- `@alchemy.run/aws` exports `./Bootstrap/*` with its types pointing at `src/`, so an import of
  `Bootstrap/Ecs` typechecks Alchemy's own sources under our options (TS2375 and TS2307 in
  `alchemy/src`); `deployment/platform/main.ts` is left out of `tsc -b` for it; an upstream issue for
  `lib/` types — `deployment/tsconfig.json:22`, the package's `exports["./Bootstrap/*"]` — open
- The main tree's `.env` needs `WORKTREE_N=0` by hand before its `make dev`, as `make worktree`
  writes only a worktree's, and `make setup` leaves an existing `.env` alone, so after the merge the
  main tree breaks on `make dev`; to settle before the PR merges — `kernel/config/config.ts:10` — open
- Alchemy's receive loop traces each long-poll and delete of every queue as a trace of its own, so
  X-Ray and floci-ui fill with poll traces (57 listed after a few minutes of `make dev`); drop them
  in the collector or ask upstream — `repos/alchemy/packages/aws/src/Server/SQSQueueEventSource.ts:35-110`,
  `deployment/telemetry/collector.yaml` — open
- The worker logs nothing on a job that succeeds, so a message's trace holds the api's
  "Sent HTTP response" alone as its log line — `apps/worker/chat/chat.handler.ts` — open
- A reload of the stack under `alchemy dev` (an edit of `alchemy.run.ts`) planned `web-dev` an update
  and failed it with "Busy: Command.Dev (3011): another process already listens on this port": the
  old `bun --hot` stayed up under the sidecar; `api-dev` and `worker-dev` updated. A fresh `make dev`
  clears it — `deployment/web/web.resource.ts:8-22`, `repos/alchemy/packages/alchemy/src/Command/Dev.ts:179` — open
- `docs/knowledge/roadmap.md` still names Pulumi in its entries (13 lines), so piece 8's check
  `git grep -il pulumi -- ':!repos' ':!docs/tickets'` prints that one file; the lab's close cuts the
  entry and rewrites the rest — `docs/knowledge/roadmap.md` — open
- A process whose init reads no `NODE_ENV` (the worker) inherits the CLI's `NODE_ENV=production`;
  nothing in the worker reads it today — `repos/alchemy/packages/alchemy/bin/cli.js:19` — open
- The secrets reach `Command.Dev`'s env unredacted, so its log redactor masks neither
  `ANTHROPIC_API_KEY` nor `ALCHEMY_AWS_SECRET_ACCESS_KEY`. `Command.Dev` takes `Redacted` env values
  (`repos/alchemy/packages/alchemy/src/Command/Command.ts:54`), but an init binds every setting it
  reads as `Redacted` too (`repos/alchemy/packages/alchemy/src/Platform.ts:576`), so wrapping each
  bound value masked `WORKTREE_N`'s "1" across the output (`http.status: 20[REDACTED]`, tried in L2's
  review pass and dropped); a fix needs a secret told apart from a setting (ECS `secrets` in L5, or
  an upstream marker) — `deployment/platform/host.resource.ts:64`,
  `repos/alchemy/packages/alchemy/src/Runtime/Process.ts:81` — open
- "api stopped" and "worker stopped" never log on Ctrl-C: Alchemy's `runProcess` runs the program by
  `Effect.runPromise` and handles no signal, so the process dies with no finalizer; the line logs
  only when a failing runner ends the others — `deployment/platform/host.resource.ts:87-96`,
  `repos/alchemy/packages/alchemy/src/Runtime/Bootstrap.ts:114-133` — open
- Two trees under `make dev` at once were not run; L1 question 7 ran two stages on one floci —
  `docs/knowledge/tooling.md:177-178` — open
- `find-trace.sh` keeps its own copies of the api's port and the stage, which can drift from
  `deployment/deployment-ports.ts` and the Makefile's `DEV_STAGE` — `deployment/telemetry/find-trace.sh:6-10` — open
- Shape point 17.6's test checks the adapter through a stub handler; `WorkerHandlers` itself never
  runs behind it (L3) — `deployment/__tests__/queue-consumer.layer.test.ts:31` — open
- `make reset` no longer removes the old stand's `app-template-local-*` containers and volumes,
  which a tree that ran `make up` keeps — `Makefile:25` — open
- `deployment/platform/main.ts` reads and sets `process.env` directly, and `process.argv[2] as keyof`
  turns an unknown app name into a TypeError — `deployment/platform/main.ts:8-10,19` — open
- Naming, judgement: `platform-runtime-phase.ts` → `deployment-runtime-phase.ts`; `.layer` files that
  export `layerTelemetry` and `buildMessagesHandler`; PascalCase constants (`Queues`, `AppCompute`,
  `Inspect`) and noun-named functions (`Collector`, `FlociUi`, `WebDev`) need a naming.md row or a
  rename; `apps/CLAUDE.md:5-10` names live exports and its intro line passes 100 characters —
  `.claude/rules/naming.md` — open
