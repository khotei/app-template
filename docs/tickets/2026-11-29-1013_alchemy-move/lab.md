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
| L4 | The e2e on Alchemy's test harness (`@alchemy.run/test`, `dev: true`), its stage kept up between runs and destroyed by `make reset`; testcontainers go; with it `POST /events`, its ARN router, the MiniStack Lambda proxy and `LambdaClientTest` go, the e2e journey running on the worker's queue reading of L2 · visible: `make test-e2e` in two worktrees at once | minimal | build | done |
| L5 | Native Alchemy AWS, on the owner's word of 2026-12-01 (replaces mode 2, ECS on Bun and the host processes): the api as a `WebFunction`, a `Lambda.Function` per queue made by one factory, SQS, Aurora Serverless v2, Layers on each runtime's init, plain `alchemy dev` on floci's defaults · visible: `alchemy dev`, a message gets its reply; `make test-e2e`; `make check` | minimal | build | in progress |
| L6 | A `scripts/` workspace, one Effect CLI the Makefile calls, where the task layer's logic moves from bash and `sed`; prompts only when a flag is missing on a terminal · visible: `make worktree-remove DIR=…` through it, `bun scripts/main.ts --help`, `make check` | minimal | build | review |
| L7 | `deployment/` becomes `runtime/`, laid out by Alchemy's patterns with the apps kept free of Alchemy: one `.function.ts` per Lambda, its class the default export with its init, `.resource.ts` per concern, `app.stack.ts` and `e2e.stack.ts` · visible: `make dev` answers `/health`, `make test-e2e`, `make check` | right | build | todo |
| L8 | Effect 4.2.0 and the web on `effect/ui`: the server renders the page in the web Lambda, the browser hydrates it and asks the api itself; the client bundle typed by a real module · visible: `make dev`, the page shows "API status: ok" in a browser; `make check` | right | build | in progress |
| L9 | The whole feature played from one script; docs, rules and the decisions it crossed · visible: the script, `make check` | minimal | build | todo |
| L10 | Later: the items of the open list the owner picks | hard | build | todo |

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

### Output

| What | Shown by | Repeat |
|---|---|---|
| `make test-e2e` needs no `make dev`: the run's `globalSetup` deploys the e2e stack (the database alone) through `@alchemy.run/test` with `dev: true` to the tree's stage, where it stays up between runs, rebuilds `e2e_template` every run and hands each file `databaseUrl` and `awsEndpoint` (`runtime/__tests__/testing/e2e/e2e.test-setup.ts:63-82`, `runtime/e2e.stack.ts:16-34`). Since L4, L5 piece 8 made the database Aurora and L7 moved it from `deployment/` | L4.10: red first, "10 of 11 files (Invalid URL, input undefined)"; then two runs: "15 files and 86 tests passed each time, the deploy planned noop both times, the run took 9.0 s and 8.8 s, and alchemy-floci kept its container id" (on L4's RDS instance; on Aurora L5 measured about 21 s, lab.md:460) | `make test-e2e`, twice |
| Two trees run `make test-e2e` at once, each on its own stage, on one floci | 2026-12-02 at L8.17, run at the same time: this tree "Plan: no changes", 86 passed in 7.9 s; a fresh tree `alchemy-move-L4-e2e-twin` "Plan: 19 to create", 86 passed in 24.8 s; `alchemy-floci` kept its id `71b70a295b38`; `make worktree-remove … YES=1` then destroyed its 19 resources ("Done: 19 succeeded") and removed the tree | `make test-e2e` in two worktrees at once |
| The test stage is repaired before each run and destroyed by `make reset`, after the dev stack (`scripts/stage/test-e2e.command.ts:16`, `scripts/stage/reset.command.ts:11-12`) | lab.md:808-810 (L6 piece 2): `make reset` "destroyed the dev stack, then the e2e stack, and a second one planned \"no resources\""; then the repair ran and 86 e2e tests passed | `make reset && make test-e2e` (destroys the tree's dev data) |
| One open layer per app, which the runtimes and the e2e both run: `ApiApp` (`apps/api/layer.ts:49`), `WorkerApp` (`apps/worker/layer.ts:43`); the roots give only the leaves | L4.6: "make check passed (unit 237 tests, e2e 86 tests)"; under `make dev` a message got its reply and title | `make check` |
| The e2e runs both apps in the test process: `ApiServerTest` on port 0 through `serveTest` (`apps/api/__tests__/testing/api.test-layer.ts:22-29`), `WorkerTest` with one receive loop per queue (`apps/worker/__tests__/testing/worker.test-layer.ts:47-68`), over `StandTest`'s leaves with `Layer.mock(ChatAssistant)` (`apps/e2e/testing/stand.test-layer.ts:41-72`) | L4.9: with the loop body `Effect.die('todo')`, "5 of 10 cases failed on \"Operation timed out after '15s'\""; with the body, "86 of 86" | `make test-e2e` |
| `POST /events`, its ARN router, the MiniStack Lambda proxy, `LambdaClientTest`, testcontainers and MiniStack are gone | `git grep -niE "ministack\|testcontainers\|/events\|WorkerEvents\|LambdaClient" -- ':!repos' ':!docs/tickets'` lists only `docs/knowledge/roadmap.md` (run 2026-12-02 on 867934b445) | that grep |
| A test deletes its own queues, their `-dlq` and its emptied bucket at its end (`kernel/aws/__tests__/testing/e2e/aws.test-layer.ts:24-25`, `kernel/aws/__tests__/testing/e2e/provision.test-util.ts:90`, `packages/aws/__tests__/testing/e2e/bucket.test-util.ts:8`) | L4.11: without the release, a passing run "left 60 e2e queues and 11 e2e buckets in floci"; with it, "floci listed no e2e queue or bucket" | `make test-e2e`, then ListQueues and ListBuckets on `http://localhost:4566` |
| CI runs each gate as its own parallel job; the e2e job pulls floci's and `postgres:18-alpine`'s images in the background while Bun installs, with no Docker Hub login (`.github/workflows/ci.yml:18-94`) | CI run 46912552810 on 867934b445: 9 of 9 jobs succeeded; the e2e job logged "pulled in 8 s", "15 passed (15)", "86 passed (86)", "Duration 39.39s" | `gh run view <run id>` on the PR's latest run |
| A clean install typechecks: `apps/api` and `apps/worker` declare `@effect/sql-pg` (`apps/api/package.json:18`, `apps/worker/package.json:18`) | L4.16: on a `git archive HEAD` copy after `bun install --frozen-lockfile`, "the same clean copy's `make typecheck` passes"; the `typecheck` job of 46912552810 is green | `make typecheck` on a fresh clone |
| The docs and rules describe the e2e on floci: `.claude/rules/effect-tests.md:40-42` (a fresh app layer gets its clients from the test), `runtime/CLAUDE.md:14-22` (what a run reaches; ask before destroying), `docs/knowledge/aws.md:42` (where a stage's state lives), `docs/knowledge/tooling.md:405-407` (CI jobs) | L4.17: "`make doc-lint` passes on a fresh clone"; `doc-lint` job green in 46912552810 | `make doc-lint` |

The review (Intent, Hunt, Rules) ran on L4.5–L4.14. Its fixes are L4.16, L4.17 and L4.19; the owner's words are L4.18 and L4.20. The decisions L4 settled are in Knowledge.

Replaced later: `FlociImage` and its pinned image went in L5.6; the RDS instance became Aurora in L5 piece 8 (a run about 21 s instead of 9); the stage `test_<user>_<tree>` became the tree's `STAGE` (L5.53); `deployment/` became `runtime/` (L7); the Makefile's stage commands moved into `scripts/` (L6). The Shape's points 1-6 were built as drafted, point 1 reversed by L5. The stop on a hand-run `alchemy drift` became guidance in `runtime/CLAUDE.md`, with no pair for `stops.md` (owner, 2026-12-02).

## L5 — Native Alchemy AWS

### Shape

Round L5.1, 2026-12-01, from the owner's words of that day: "the simplest way is to inline everything",
native Alchemy AWS as in the docs' examples; "use factory pattern ... to create queues and workers.
remember each message on worker could be handled by multiple handlers"; "FlociImage, floci-ui - let's
leave for now everything default"; "I better pick Aurora Serverless v2"; "let's build it like we plan
and after will think about how to deal with sleep". Facts below are from the 2026-12-01 probes and
research (worktree `wt/native-probe`, N=2), each with its source in Notes.

- **Runtimes.** The api is a class-form `AWS.Lambda.WebFunction` whose init returns `{ fetch }` from
  `ApiApp`; the worker is one `AWS.Lambda.Function` per queue (`functionUrl: false`). A Lambda in
  Effect form starts only from its `main`'s default export (`Lambda/WebFunction.ts:603-608`), so each
  has a `main.ts`; a factory builds the worker's init, the class stays in its `main.ts`, entries
  export by name. Both run on Node 24; `BunCrypto` runs there unchanged.
- **Layers on each runtime's init,** never at the stack's top level (`Platform.ts:159`). A layer
  that holds a resource (the pg pool) is built once per environment with `Layer.build` in the init,
  as `provideForProcess` does; `Effect.provide` there closes it when the init returns (probe: 500
  `InterruptError` on every call).
- **Queues and workers.** One list in the worker app, no Alchemy: `QueueWorker.make(<Event>,
  { <handler>, ... })`, its key the handler's id, logged as `handler`; every handler runs on each
  message. The queue definitions live below the apps, so the api's senders never import the worker.
  `WorkerHandlers`, `ChatHandler`'s string keys and `QueueSender`'s lookup go.
- **Sends.** One `Context.Service` per queue, which `<Model>Queue` yields; `deployment/` provides
  each from a layer over `AWS.SQS.SendMessage(queue)`. `traceparent` goes: no collector reads it.
- **Database.** Aurora Serverless v2 PostgreSQL through `AWS.RDS.Connect` and one `@effect/sql-pg`
  pool per environment; no Data API (the app connects over Postgres's protocol through its pool). Sleep and wake are
  settled later.
- **Floci on Alchemy's defaults:** no `FlociImage`, no `floci-ui` 0.8.0 container, no collector;
  locally, logs on stdout.
- **Web** is a `WebFunction` too, on the owner's word ("web,api -> web lambda"): the page built to
  `dist`, served by a small Node handler that forwards `/api/*` to the api. `Bun.serve` with HTML
  imports does not run on Node (`apps/web/main.ts:3,20`).
- **The stack for now** costs about $0 when idle: SQS, Lambda and `WebFunction` billed per request,
  Aurora at 0 ACU, no VPC and no NAT (a public Aurora, Lambdas outside a VPC).
- **The LLM wait on Node:** the worker's root gives `WorkerAssistant` `NodeHttpClient.layerUndici`
  by `Layer.provide` on that leaf; no app code changes. Node's fetch cuts a silent answer at 301 s;
  this client waited 400 s in a rolldown bundle on Node 24; through `Effect.provide` on the init
  the client is destroyed when the init returns.
- **Worker timeouts:** a worker Lambda's `timeout` is 14 min and its queue's visibility 15 min (900 s,
  Lambda's ceiling); Alchemy's default timeout is 3 s.
- **e2e.** Repository tests keep the database-only stack and a database per test; `AwsTest` splits
  into a bucket and a queue layer over one shared stage. Journey tests stay in-process stands over
  URL-built leaves, with `Layer.mock(ChatAssistant)`; a deployed stack per stand is measured
  against them once the Lambdas exist, and a deployed stack fakes the assistant with a fixture
  worker.
- **Goes:** `HostProcess`, `provideForProcess`'s host, `Command.Dev` for api and worker,
  `APP_COMPUTE`, the ports helper, `QueueEventSourceFromBindings`, the telemetry layers, mode 2.

### Shape after the design review

Round L5.5, 2026-12-01: the design review against Alchemy's docs and examples, and the owner's
answers to it. These lines amend the Shape above; where they differ, these hold.

- **Workers.** `batchSize: 1` on every queue (Alchemy's default is 10, and a timeout retries the
  whole batch: `SQS/QueueEventSource.ts:162-167`, `Lambda/QueueEventSource.ts:69`);
  `timeout: Duration.minutes(14)`, `timeoutMargin: Duration.seconds(10)`, visibility 900 s.
  The init is `Layer.build(WorkerLive)`, whose context the handlers get. The worker opens a
  connection per invocation (`SQL.PostgresLayer`), as Alchemy advises for Event Functions
  (`infrastructure-as-effects/runtime.mdx:340-365`): its sockets rarely survive a freeze and an open
  one keeps Aurora awake. A failed reply's tail gets the 10 s margin.
- **Api.** `HttpRouter.toHttpEffect` builds its layers on the environment's scope
  (`effect/http/HttpRouter.ts:706-709`, `examples/aws-lambda-httpapi/src/JobFunction.ts:17-27`), so
  no helper. `authType: 'ApplicationManaged'`, `timeout: Duration.seconds(60)`; one pool per
  environment, its size per runtime, `connectTimeout` 45 s, no `select 1` in the init.
- **Logs.** The bootstrap sets its own logger and level; ours go in the init's layers.
- **Config.** `ANTHROPIC_API_KEY` and the model settings are `Config` read in a layer built in the
  init, which is how Alchemy binds them into a Lambda (`environments/secrets.mdx:19-22`).
- **Imports.** `deployment` is the runtime's root and may import a module's entry (no subpath):
  `architecture.md`, `biome-imports.grit` and the decision change with it. The queue definitions
  live in `application/chat` as `ChatQueues`.
- **Web** is a `WebFunction` with its own Effect `HttpRouter` server, the seed of a full-stack
  framework (Effect UI, foldkit) to come: `GET /` renders the page server-side, the client bundle
  (built at deploy) hydrates it, `/api/*` is forwarded to the api. In dev no HMR; a save makes a new
  revision in about 4 s.
- **Aurora.** A VPC with public subnets and no NAT (Aurora needs `subnetIds` and
  `securityGroupIds`, `RDS/Aurora.ts:119,123`), `publiclyAccessible: true`, TLS `verify-full`
  (Connect's URL says `no-verify`, `ConnectHttp.ts:202,246`), `dataApi: false`,
  `engineVersion: '18'` with `parameterGroup: { family: 'aurora-postgresql18' }`,
  `MaxCapacity: 4`; `MinCapacity` 0.5 under `alchemy dev` and in tests (no sleep locally), 0 with
  `SecondsUntilAutoPause` elsewhere. This reverses the Knowledge line "The database is private".
- **Dev without sleep:** Aurora as above; floci's Lambda eviction after 300 s stays (Alchemy passes
  floci no env; an upstream draft asks for it).
- **Goes too:** `WORKTREE_N`, `INSPECT`, `ALCHEMY_ENV` and the ports; addresses come from the
  stack's outputs, a debugger only in an in-process stand. This reverses the Knowledge line
  "Worktrees at the deployment level".
- **A deployed smoke test** (ask, then a reply from a fixture worker with a scripted assistant)
  lands with the api, since the in-process e2e runs none of `deployment/`.

### Pieces

Each piece opens with its failing test, goes to a fresh implementer, one after another, and keeps
`make check` green; docs change in the piece that changes what they describe.

1. Floci's defaults: `FlociImage`, `floci-ui`, the collector, the telemetry layers go
   (`deployment/platform/floci-image.ts`, `deployment/telemetry/*`, both runtimes, both stacks,
   `deployment-ports.ts` and its test, `ci.yml`).
2. The import rule: `deployment` may import a module's entry.
3. `QueueWorker.make(<Event>, { <handlerId>: handler })`, the handler's id in its failure log;
   `WorkerHandlers` and `ChatHandler`'s string keys go (`packages/aws/queue`, `apps/worker`, the host
   worker runtime, their tests).
4. A service per queue and `ChatQueues`; the senders from `SQS.SendMessage` in `deployment`; the
   e2e builds them by URL through a generic kernel factory; `QueueSender`'s lookup goes.
5. The worker Lambdas: the init factory, three `main.ts`, the stack's loop typed by `QueueName`,
   `layerUndici` on the assistant, `@effect/platform-node` in `deployment`; the host worker goes.
6. The api `WebFunction`, its pool and timeouts, the deployed smoke test; the host platform, ports,
   `APP_COMPUTE`, `WORKTREE_N`, `INSPECT`, `ALCHEMY_ENV` go.
7. The web `WebFunction`: SSR, the client bundle and hydration, the `/api/*` forward.
8. Aurora Serverless v2 and its network, as above.
9. The test harness (`AwsTest` split over one stage), Makefile, docs and the decisions this reverses.

**Amended after the review against Alchemy's worktree and testing docs** (owner "ok",
2026-12-01; each item verified against Alchemy beta.87's source):

- Piece 6: the smoke test deploys one stack definition with inputs (the fixture worker in place of
  the assistant, no host process, no `.env` secret) as the stack `<project>-smoke` on the tree's
  test stage, once per file, the reply read through `getWhenReady`, `afterAll.skipIf`, a deploy
  `timeout` above 120 s. Its first check: floci serves a `WebFunction`'s URL. Ports, `WORKTREE_N`
  and the inspector go everywhere they are named (also `README.md`, `.env.example`, `aws.md`,
  `architecture.md`, `tooling.md`, `deployment-ports.test.ts`); addresses come from the outputs.
- Piece 8: first a run of `CREATE DATABASE … TEMPLATE` and `DROP DATABASE … WITH (FORCE)` on
  Aurora in floci; the e2e database follows the app's resource only if both pass. Stages on AWS
  keep their state in `AWS.state()`; floci's stages keep `Alchemy.localState()`.
- Piece 9: the test stage is passed once as `ALCHEMY_TEST_STAGE`; a tree's stage is named from
  its readable name (`WORKTREE_NAME` in `.env`); `make worktree-remove DIR=` refuses when DIR's
  floci image differs from the running `alchemy-floci`, then asks and runs DIR's reset and
  `git worktree remove`; queues keep a stage per stand, a bucket is shared only if the stack owns
  it and no test deletes it. Whether e2e takes a stage per run (parallel runs in one tree) or keeps
  one per tree (a doc line "one `make test-e2e` per tree at a time") is decided by a measured
  deploy from scratch: up to ~20 s, a stage per run.
- [A:ai] Owner, 2026-12-01, overrides the brief's `ALCHEMY_TEST_STAGE` line for piece 9: with a
  stage per run, the setup names it once, `Test.make({ dev: true, stage: <tree + hash> })`, deploys,
  runs and destroys it; no `ALCHEMY_TEST_STAGE`, no `drift --repair` for the test stage, and
  `make reset` destroys this tree's leftover run stages found by prefix in `.alchemy/state`. Only a
  stage per tree (the measurement over ~20 s) passes the name from the Makefile as
  `ALCHEMY_TEST_STAGE`.
- [A:ai] Owner, 2026-12-01, overrides the line above and the amended "a tree's stage is named
  from its readable name (`WORKTREE_NAME`)": one stage per tree, `STAGE` in the tree's `.env`,
  written by `make worktree` (and `make setup` in the main tree), read as an optional `Config`
  (absent on a deploy, where the stage comes from the CLI). No `ALCHEMY_TEST_STAGE`, no
  `WORKTREE_NAME`, no stage formula. The stacks differ by name instead (state is keyed by stack and
  stage, `State/LocalState.ts:87-88`): the e2e stack becomes `<project>-e2e` beside
  `<project>-smoke`. The Makefile passes `--stage $(STAGE)` when set; the e2e setup gives
  `Test.make` the stage (with a hash per run if the measurement allows). Check against the
  kernel's `STAGE` in `awsConfig` (`kernel/config/config.ts:9`), which a stand overrides.
- [A:ai] Owner, 2026-12-01, the stages: deployed ones are `prod` and `pr-<n>` (a PR's preview),
  named by the CLI in CI (`alchemy deploy --stage …`), on AWS with `AWS.state()`; local ones are
  the main tree's, each worktree's and the e2e's, on floci, from `.env`'s `STAGE`. The CI side
  (deploy on merge, preview per PR, destroy on close) belongs to `aws-deployment`, not this lab.
- [A:ai] Owner, 2026-12-01, after piece 7 and the measurement (a stage per run would take
  `make test-e2e` from 21 s to about 45-50 s, over the ~20 s bar: the stage stays per tree, one
  `make test-e2e` per tree at a time):
  - The deployed smoke test goes for now ("don't think we need it"): `alchemy.smoke.ts`,
    `deployment/__e2e__/smoke.e2e.ts`, its Makefile repair and reset lines, and the scripted
    fixture worker if nothing else uses it. This reverses the owner's earlier yes to it; what goes
    with it is the only run of the deployed bundles and bindings in `make check` (it caught the
    api's 502 on floci's Node 22). The e2e stack keeps its own name, `<project>-e2e`.
  - `make dev` runs from the repository root with `-c deployment/alchemy.run.ts` (piece 9), so a
    save under `apps/` reloads the stack: Alchemy's Bun watcher tracks only files under the CLI's
    cwd (`repos/alchemy/packages/alchemy/src/Cli/exec.ts:201`). The dev stage's state moves from
    `deployment/.alchemy` to `.alchemy`.
  - A tree's stage is `<app name>_<tree name>` (`app-template_main` in the main tree,
    `app-template_<worktree>` in a worktree), written as `STAGE` into `.env` by `make setup` and
    `make worktree`; no `$USER`.
- [A:ai] Owner, 2026-12-01, piece 10: the browser calls the api directly. The web's `/api/*`
  forward and its floci gateway client (`FLOCI_ENDPOINT`, `Host` over `node:http`) go; the page's
  server render puts `API_URL` into the HTML and the client's `baseUrl` reads it. The api allows
  the web's origin by CORS from a setting, `*` locally and the web's known domain on AWS (not the
  web function's output, which would make a cycle). This reverses "the web forwards `/api/*`".
  The piece first measures, then changes, then measures again: cold and warm starts (10 each,
  median and max) of `GET /health`, the chat list, one chat with its messages, and `POST` a
  message (to `202` and to the worker's reply, fake assistant), through the forward and direct;
  floci's `Init Duration` if it logs one; the api's bundle size.
- [A:ai] Owner, 2026-12-02, piece 11: "it should be in some way independent. We just build it, got
  urls and pass them where needed, without injecting resources", and CORS "should act in similar
  way". The web's bundle holds the api's code today: `deployment/web/main.ts:4` imports
  `ApiFunction` with its init, and the bundle's source map lists 37 files of `application/`, 7 of
  `apps/api` and `@effect/ai-anthropic`, `drizzle-orm`, `@effect/sql-pg`. Neither function's file imports the
  other's; the stack builds both, takes their URLs and passes them on: the web's `API_URL` from
  the api's URL, the api's `CORS_ORIGIN` from the web's URL, on every stage, so `*` goes. The two
  make a cycle, which Alchemy resolves by pre-creating functions
  (`repos/alchemy/website/src/content/docs/infrastructure-as-effects/circular-bindings.mdx`); a
  run on floci shows whether it does for `WebFunction`. Measured before and after: the web's
  bundle size and the api's sources in it.
- [A:ai] Owner, 2026-12-02, piece 11 narrowed (option A): a run on floci refused the cycle on a
  fresh stage, `UnsatisfiedResourceCycle ... Resources lacking a precreate handler: [a, b]`
  (`repos/alchemy/packages/alchemy/src/Plan.ts:2429`), as `AWS.Lambda.WebFunction` has no
  `precreate` (`AWS.Lambda.Function` has, `repos/alchemy/packages/aws/src/Lambda/Function.ts:3051`).
  So only the web's `API_URL` comes from the stack, through `web.bind(..., { env })`
  (`repos/alchemy/packages/alchemy/src/Resource.ts:518-531`), and the web's file imports nothing
  of the api; `CORS_ORIGIN` stays a setting by stage. A Later line and an upstream draft in
  `research/upstream/` ask for `precreate` on `WebFunction`, which would let the stack pass the
  web's URL to the api too.

### Notes

- [N:ai] 2026-12-01 Stop (my brief): a probe stack without the floci image pin recreated the
  shared `alchemy-floci` and wiped every stage; the owner allowed a reset and chose floci's
  defaults, which removes the pin. Probe briefs now say: external APIs only through a localhost fake.
- [N:ai] Probes of 2026-12-01: a Lambda on floci reaches its RDS through floci's DNS (5 pids per 5
  calls with the per-execution `SQL.PostgresLayer`, one pid with a pool built in init, 11-12 ms
  against 33-37 ms); a class-form `WebFunction` with an SQS binding runs on floci, reloads about
  4 s after a save; a `Lambda.Function` reloads in 1.3-3.4 s; Node 24's fetch cuts a silent answer
  at 301 s, `NodeHttpClient.layerUndici` waits past 330 s; three handlers on one message all run.
- [N:ai] One Lambda consuming several queues sends every batch to its first listener
  (`Lambda/QueueEventSource.ts:65-72`, `Function.ts:1482-1484`), hence one Lambda per queue.
- [N:ai] Floci on Alchemy's defaults (L5.6) reverses the Knowledge lines "Telemetry" (its
  collector), "Local traces" and "Trace ids", and ends the `Later` items on the `-jvm` image,
  `floci-ui` and the collector; piece 9 rewrites them. Until then, no `ALCHEMY_FLOCI_IMAGE` pin.
- [N:ai] The learn worktree `wt/native-probe` still pins the `-jvm` image in both stacks
  (`.claude/worktrees/native-probe/deployment/platform/floci-image.ts:9`); a `make dev` or
  `make test-e2e` there recreates the shared `alchemy-floci` and empties every stage, as L5.6's
  first run did here, so it goes before it runs again.
- [D:ai] **The deployed smoke test: with the worker (piece 5) or with the api (piece 6)?** The
  owner answered "YES" to "Один короткий тест развёрнутого стека (вопрос → ответ от тестовой
  обёртки worker'а) — в изменении с worker'ом?", but the Shape after the design review puts it
  with the api, and L5.19 left it out (piece 5's review, intent pass, `claimed`). Without it, a
  broken `createWorkerInit`, `PgClientPerInvocation` or `AnswerHttpClient` (an init that dies on
  floci) passes `make check`: the in-process `WorkerTest` runs no part of `deployment/worker`
  (`deployment/worker/worker.runtime.ts:49-60`); one curl run in L5.19's body is all that ran it.
  It is no fix within the Shape, as it needs choices the Shape does not make: a fixture worker's
  entry and how `createWorkerInit` takes its scripted assistant (a second argument, the layer);
  a stage of its own with the queues and the worker Lambdas, since each e2e test copies its own
  database and makes its own queues, which a deployed Lambda's bindings cannot follow
  (`deployment/alchemy.e2e.ts:14-25`); who asks while the api is still a host process (the
  in-process api over the deployed queue's URL, or wait for the `WebFunction`). Options: A) now,
  in its own piece before piece 6: the fixture worker and a smoke stage, the ask from the
  in-process api, about 150-250 lines, and every `make test-e2e` waits for the Lambdas' bundle
  and deploy; B) in piece 6 as the Shape says, the ask through the deployed api, one stage for
  both, the worker untested deployed until then. Recommendation: B, as one stage then covers
  both Lambdas and the owner's answer is kept by landing it in the same PR; the owner decides.
  - [A:ai] Owner, 2026-12-01: "yes" to B — the smoke test lands in piece 6, through the
    deployed api. Same day the probe worktree `wt/native-probe` (pinned to the `-jvm` image)
    was removed without `make reset`, which would have recreated `alchemy-floci`.
- [N:ai] Piece 6's review: the smoke test reads the reply by a bounded `Effect.repeat`, not
  through `getWhenReady` as the amended piece 6 says; `getWhenReady` retries only 404 and 5xx
  (`repos/alchemy/website/src/content/docs/testing/testing-a-stack.mdx:130`), and a chat not yet
  answered lists its messages with 200. It still rides out the api's cold start on `/health`
  (`deployment/__e2e__/smoke.e2e.ts:41,51-58`).
- [N:ai] Piece 7's review (L5.33): the forward's open host and the stale docs are fixed (L5.35,
  L5.36). The guard change, first seen red after the fact on 2026-12-01, each probe reverted: an
  import of `@app-template/web/server/client-bundle` in `deployment/web` is refused by the grit
  ("deployment imports no workspace but …") and by `tsc` (TS2307, the manifest's `exports`);
  without `"web"` in the grit's admission, `deployment/web/web.runtime.ts:15` is refused; an
  import of `@app-template/kernel/config` in `apps/web` is refused by the override that now holds
  every web file ("web client code may import only …"). Rejected: `ClientBundle` as a
  `Context.Service` stays, as a test and the deploy each provide their own bundle
  (`effect-services.md › Services`, the first kind); the comments on `healthPanelId` and
  `clientBundlePath` stay, as each names who reads the value (the client, the page's script
  tag); a check that `API_URL` parses at init is refused, as a read in the init is bound at plan
  (`repos/alchemy/packages/alchemy/src/Platform.ts:573-577`) and the deployer's value would win
  over the api's URL.
- [D:ai] **The web names the api by its whole class, not by a tag.** `deployment/web/main.ts:4,13`
  imports `ApiFunction` with its init, so the web's bundle carries the api's modules (1.8 MB
  against the api's 1.3 MB, L5.33's body) and evaluates them at each cold start; a
  `globalThis.__ALCHEMY_RUNTIME__` guard keeps the props from building the api's init at the
  web's start. Alchemy documents a tag for naming a Function without its runtime,
  `class X extends AWS.Lambda.WebFunction<X>()('X') {}` and `export default X.make(props, init)`,
  the stack providing the layers
  (`repos/alchemy/website/src/content/docs/infrastructure-as-effects/circular-bindings.mdx:36-38,
  144-167`, `aws/compute/effect-workflows.mdx:153-155`), but keeps the one-expression form for a
  graph without cycles (`circular-bindings.mdx:203-217`), which web → api is. `claimed`: no run
  showed whether the tag, yielded in the web's props at its start where no layer provides it,
  avoids the guard. Without the change the system loses about 0.5 MB and the api modules'
  evaluation per web cold start, nothing else. Options: A) the tag form for the api (its
  `main.ts` split into the class and a default `.make`, the stack providing its layer), after a
  probe that the web starts without the guard, about 30 lines; B) keep the class import and its
  guard. Recommendation: B until the web's cold start or bundle is measured as a cost; the owner
  decides.
- [N:ai] Smoke removal (L5.38, L5.39): the smoke stack and the e2e stack under its old name
  were destroyed on `test_v_alchemy-move` through `@alchemy.run/test`'s `Core.destroy` with
  `dev: true` (16 and 1 rows deleted "(local)"), not by `make reset`: the CLI's `destroy` and
  `drift` resolve live mode (`repos/alchemy/packages/alchemy/src/Cli/commands/deploy.ts:247-271`,
  `ProviderMode.ts:162-168`). `.alchemy/state` now lists `app-template-e2e` alone.
  `createWorkerInit` takes no assistant again, so the Later naming line's `AnthropicAssistant`
  is gone; `createAppStack` keeps its `workers` argument, as the brief kept its shape for dev.
- [N:ai] Smoke removal's review (L5.41): `createAppStack`, its `workers` argument and
  `deployment/deployment-stack.ts`, which L5.25 built only for the smoke stack's fixture workers,
  went back into `deployment/alchemy.run.ts`, the stack inline as Alchemy writes it
  (`repos/alchemy/website/src/content/docs/getting-started.mdx:43-56`); a queue with no worker
  still fails typecheck through `satisfies Record<QueueName, …>` (TS2741 with one key removed).
  So the Later naming line's `createAppStack` item is gone, and the Later `WorkerFunctions` line
  now points at `deployment/alchemy.run.ts:33-37`. Not fixed: L5.38's second `Decision:` names no
  command for the 502 (rules, hard); its source is L5.25's body (`d978102226`, the run with
  `"sideEffects": false` removed), and rewording a committed body needs a history rewrite, which
  this pass may not do; the PR's squash body replaces it.
- [N:ai] Piece 8's probe, 2026-12-01: an Aurora Serverless v2 cluster on floci (`engineVersion:
  '18'`, parameter group family `aurora-postgresql18`, `dataApi: false`, writer
  `publiclyAccessible`, in an `AWS.EC2.Network` without NAT; PostgreSQL 18.7, deployed in
  12.6 s) ran `CREATE DATABASE … TEMPLATE` and `DROP DATABASE … WITH (FORCE)`, both passed, so
  the e2e database follows the app's resource (L5.43); the probe stage was destroyed. The first
  `make test-e2e` after the cluster's create repaired one drift on `database/Cluster` (98 ms),
  none after; a warm run took 8.3 s. The Later line "Aurora on floci needs `engineVersion:
  '18'`…" is settled by L5.43. Not fixed: L5.45's body cites `drift.ts:121-122` for the CLI's
  live mode; the line is `repos/alchemy/packages/alchemy/src/Cli/commands/drift.ts:108`, and the
  PR's squash body replaces it.

- [D:ai] **Piece 8's AWS-only choices have no test.** The pieces' line "each piece opens with its
  failing test" is unmet for the two choices floci never takes (piece 8's review, intent pass,
  `shown`: `git diff --stat 71ea125b57 7a4f24e6f0` lists no test file but the e2e setup): the
  URL's `sslmode=verify-full` when `FLOCI_ENDPOINT` is absent
  (`deployment/postgres/pg-client.layer.ts:28-35`) and the pattern that keeps `prod` and
  `pr-<n>` in `AWS.state()` (`deployment/alchemy.run.ts:48`). A typo such as `pr_\d+`, or a
  flipped `Option.isSome`, passes `make check` and every floci run; the floci side runs in every
  `make test-e2e`. Neither has a seam the Shape names: a test needs each exported for it, the URL
  step out of `bindDatabaseUrl`'s pipe again (L5.48 inlined it as a step used once) and the
  pattern out of the stack file, whose import evaluates every Lambda's module. Without a test the
  system loses nothing it runs today; a broken choice shows at the first deploy to AWS. Options:
  A) both exported (the URL step beside `bindDatabaseUrl`, the pattern in a file of its own),
  one unit test each under `deployment/__tests__/`, about 40 lines; B) left to `aws-deployment`'s
  first deploy, which runs both on AWS, as it must for the Later lines on the CA path and the
  engine version, which no unit test reaches. Recommendation: B, as both are stack settings
  whose real check is that deploy; the owner decides.
- [N:ai] Piece 8's review (L5.47-L5.50): fixed `DatabaseNetwork` inlined into `databaseProps`
  (L5.47, rules, hard); `verifyOnAws` inlined into `bindDatabaseUrl`'s pipe as
  `requireVerifiedCertificateOnAws` (L5.48, rules, hard; the inline set the name, so the
  judgement on its name went with it); the e2e stage named "the cluster and its network" in
  `tooling.md` and `alchemy.e2e.ts` (L5.49, intent). Later: the worker's connect timeout, the CA
  path on a `WebFunction`, the choice by `FLOCI_ENDPOINT`, `engineVersion: '18'`, the CA `env`
  apart from the layer, `databaseProps`'s name. Rejected (rules, judgement): `databaseCaEnv` in a
  `.resource` file, as it is no resource and belongs beside the layer whose `verify-full` needs
  it; the stage pattern as a table, as the set is open (`pr-<n>`) and the Later line at
  `alchemy.run.ts:48` holds its cost; `aws.md`'s 0.5 ACU and five minutes, as the paragraph
  tells a reader of the stand-in what floci and AWS do and names `postgres.resource.ts`, which
  owns the values. Not run: no AWS deploy here, so every Later line below stays `claimed`.
- [N:ai] Piece 9 (L5.51-L5.56): the kernel's `STAGE` became `RESOURCE_STAGE`, as it prefixes an
  e2e test's own names, not the tree's Alchemy stage (L5.51); the CLI runs at the root, the dev
  state in `.alchemy/`, the stack's `secrets` left to the CLI's `.env` (L5.52); one `STAGE` per
  tree from `.env`, `app-template_main` and `app-template_<name>` (L5.53); `make
  worktree-remove DIR=` (L5.54); `aws.md`'s second `make dev` corrected (L5.55). `AwsTest` is
  unchanged: the e2e stack owns no bucket, so the bucket stays per stand. `decisions.md` records
  none of the choices L5 reverses; they are Knowledge lines, which the close rewrites: "Hosting
  v1", "What reaches the apps how" (ECS `secrets`, the runtime's telemetry), "Telemetry", "Local
  traces", "Worktrees at the deployment level", "Both local modes", "The e2e deploys through
  Alchemy's test harness" (its stage `test_<user>_<tree>`), "Trace ids", "One stack, three
  modes", "Mode 1", "The database is private", "A dead consume loop is restarted by its host".
  This tree's old stages `dev_v_alchemy-move` and `test_v_alchemy-move` were destroyed, and
  `deployment/.alchemy` removed.
- [D:ai] **`STAGE` or Alchemy's own `ALCHEMY_STAGE` in `.env`?** Alchemy's CLI reads
  `ALCHEMY_STAGE` from the shell or the cwd's `.env` when no `--stage` is given, and does not read
  `STAGE` (`repos/alchemy/packages/alchemy/src/Cli/commands/flags.ts:60-90`,
  `website/src/content/docs/environments/stages.mdx:48`). Under that name the Makefile's
  `sed` of `.env` and its `STAGE_FLAG` go, every command gets the tree's stage even run by hand
  (the Later line on a tree without `STAGE` goes too), and the kernel's key could have kept its
  name; the e2e setup still reads it, as `@alchemy.run/test` does not
  (`alchemy-test/src/Core.ts:69`). Options: A) rename to `ALCHEMY_STAGE`, about 15 lines in the
  Makefile, the two writers, the setup's `Config` and the docs; B) keep `STAGE`, as the owner
  named it. Recommendation: A, as it is Alchemy's documented way and drops our parsing; the owner
  decides.
- [N:ai] Piece 9's review (L5.57, L5.58): fixed `make worktree-remove`, which reset a tree before
  `git worktree remove` refused it (the main tree, uncommitted work), so the stage went and the
  tree stayed; it now refuses both before its prompt, and the skill commits a learn draft on its
  branch first (L5.57, intent and hunt); the stale `reset` comment (L5.58, intent). Later: a tree
  without `STAGE` under the removal, `ALCHEMY_FLOCI_IMAGE` in a tree's `.env` (added to the image
  line), `awsConfig.stage`'s name, the stage format restated (rules, judgement). Rejected: `git
  grep --untracked`, as L5.57's refusal stops a tree with an untracked file first (its probe: a
  dirty tree with an untracked `-jvm` pin, "refused: dirty has uncommitted work"); `STAGE=""`
  giving the setup stage `''`, refuted by a run: `env STAGE= bun -e …` printed `treeStage` as
  `none()`, `STAGE=x` as `some("x")`, as Effect's env provider reads an empty string as missing
  (`repos/effect/packages/effect/src/ConfigProvider.ts:912-913,1005`); `aws.md`'s second
  `make dev` line, as its run, date and open cause are the Later line on the worker Lambdas.
- [N:ai] Piece 10 (L5.61, L5.62), measured on this tree's dev stage under `make dev`, a fake
  Anthropic on the host (`host.docker.internal`) through an uncommitted edit of
  `kernel/llm/llm.client.ts`, reverted after; each request a new `curl` with floci's CA, 10 warm
  and 10 cold samples, median / max in ms. Cold: the case's setup runs warm, then `docker rm -f`
  of the api's Lambda container (and the web's, for the forward), so floci starts a new
  environment on the next request. "Chat" is `GET /chats/:id` then its messages; "reply" runs
  from the `POST` until an `assistant` message lists, polled every 100 ms. Floci logs no `Init
  Duration`; "init" is the api container's `bootstrap starting` to its first response.

  | Case | Forward, before: warm | cold | Direct, before: warm | cold | Direct, after: warm | cold |
  |---|---|---|---|---|---|---|
  | `GET /health` | 13 / 14 | 1530 / 1690 | 10 / 13 | 901 / 934 | 14 / 76 | 898 / 976 |
  | `GET /chats` | 16 / 16 | 1557 / 1628 | 13 / 15 | 936 / 987 | 13 / 15 | 921 / 995 |
  | chat | 30 / 37 | 1582 / 1619 | 26 / 71 | 949 / 1132 | 30 / 141 | 956 / 1000 |
  | `POST` to 202 | 21 / 32 | 1586 / 1653 | 19 / 20 | 938 / 973 | 19 / 23 | 948 / 981 |
  | `POST` to reply | 964 / 1112 | 2671 / 2753 | 921 / 1071 | 1715 / 1851 | 940 / 1065 | 1722 / 1834 |
  | init | | 364-417 | | 362-418 | | 366-415 |

  The direct path after sends the web's `Origin`; a browser's `POST` with JSON also sends a
  preflight first, 13 / 23 ms warm. The api's bundle: 1 295 046 bytes before, 1 297 030 after;
  the web's 1 856 687 before, 1 851 969 after. The forward costs about 1 ms warm and about
  630 ms cold, the web's own cold start in front of the api's.
- [D:ai] **`CORS_ORIGIN: '*'` reaches a stage on AWS.** The owner's piece 10 asks for "`*` locally
  and the web's known domain on AWS", but the stack's settings give every stage `*`, primary over
  the CLI's environment, and `prod` and `pr-<n>` go to AWS (`deployment/alchemy.run.ts:26,46`);
  `alchemy deploy --stage prod` would let any origin call the api (piece 10's review, intent
  pass, `claimed`: no AWS deploy here). Only the Later line on `CORS_ORIGIN` defers it, and the
  owner's word moves CI to `aws-deployment`, not this value. No web domain exists yet, and the
  stage pattern it would reuse waits on the owner's answer to "Piece 8's AWS-only choices have no
  test". Without the change the system loses nothing it runs today: no stage deploys to AWS in
  this lab. Options: A) the settings by stage, `*` only on a floci stage, an AWS stage taking
  `CORS_ORIGIN` from the deployer's environment, so a deploy without it fails at plan; about 10
  lines in `alchemy.run.ts`, no unit test, as the stack file has no seam; B) leave it to
  `aws-deployment` with `NODE_ENV`, which also holds `development` for every stage, as the Later
  line says. Recommendation: B, as both values are the deploy's settings and the domain comes
  with that ticket; the owner decides.
- [N:ai] Piece 10's review: fixed `aws.md`'s wrap (L5.64, intent and rules); the stale Later lines
  on the forward and on `FLOCI_ENDPOINT` in the web's init closed, the one on `deployment/`'s
  inits repointed (L5.65, intent). Run 2026-12-01 on this tree's dev stage under `make dev`, the
  code at `8423bf2e4a`: the api answered `GET /health` with the web's `Origin` by 200 and
  `access-control-allow-origin: *`, and the page, opened in headless Chrome
  (`--ignore-certificate-errors` on a throwaway profile, floci's CA being untrusted), showed
  "API status: ok" after its cross-origin call. Rejected: the hunt's "CORS headers only on
  preflights", as that path, `makeFunctionHttpHandler`, serves an `AWS.Lambda.Function`'s URL
  (`repos/alchemy/packages/aws/src/Lambda/Function.ts:1459`), while a `WebFunction` runs Effect's
  Node server (`repos/alchemy/packages/aws/src/Bootstrap/LambdaWeb.ts:77`,
  `repos/alchemy/packages/alchemy/src/Http.ts:197-220`), whose `serve` is a request root
  (`@effect/platform-node`'s `NodeHttpServer.ts:365`); the run above shows the header, and so did
  a probe that wrapped the api's `fetch` in `HttpEffect.toHandled` and one without it, each
  reverted; the hunt's "the CORS test's stand-in differs", as `toWebHandler` is a request root as
  that server is; the page's 500 on a missing `API_URL`, a defect as `effect.md › Failures` asks
  for a setting, which the stack binds from the api's URL (`deployment/web/main.ts:13`); the rules'
  "drop the preflight case" (judgement), as it is the one proof the setting reaches a
  preflight's `access-control-allow-origin`, which a browser checks before each JSON `POST`;
  `@effect/platform-node` in `apps/web`, a peer dependency of `@effect/openapi-generator`, which
  `make api-client-check` runs; the cookie across origins, already a Later line. Later: the
  missing `<meta>`, `API_URL` as a URL.
- [N:ai] Piece 11's review (`c9e7508bb6..3eee22cc7b`; no hunt bug, no `hard` rule finding): the
  Later line for the `precreate` draft that option A asks for (L5.70, intent); the cycle is
  refused only on a deploy that creates or replaces both Lambdas, as on a fresh stage
  (`repos/alchemy/packages/alchemy/src/Plan.ts:2397-2404`), in the stack's comment and `aws.md`
  (L5.71, hunt); `deployment/CLAUDE.md`'s bind line says one direction only and links `aws.md`
  (L5.72, intent). The owner confirms or drops that line, which option A did not ask for.
  Rejected: the example's nested backticks, as markdown-it renders the double-backtick span as
  one `<code>`; the facts restated in four files, as each says its own part (the rule in
  `CLAUDE.md`, the system in `aws.md`, the class's props in its docblock, the file's row in
  `architecture.md`) and the `CLAUDE.md` line now links the why; a stack yielding `WebFunction`
  without the bind, as `deployment/alchemy.run.ts` alone yields it and `deployment/CLAUDE.md`
  says to bind; the web updated on every api update, as `url` is not among the web's stable
  attributes (`repos/alchemy/packages/aws/src/Lambda/WebFunction.ts:1121`), which the range did
  not change; "no api code in the web's bundle" unshown, as the hunt's `grep -c` over both web
  bundles printed 0.

## L6 — The `scripts/` workspace

Reference: [research/scripts-workspace.md](research/scripts-workspace.md), with its experiments
run under bun 1.4.5 and `effect@4.1.5`

### Notes

- [A:ai] Owner, 2026-12-02: "I'd move to scripts and call them from Make file. Like create new
  workspace/module, maybe 'scripts' or something, and write research about how to build this in
  an effect way + our design. To easy support and extend. We even could add interactive mode,
  which I think interesting options for some scripts." The work is a step of this lab (option B),
  not its own ticket. The research's five design recommendations are accepted: the folder
  `scripts/`; it imports `kernel/config` and `packages/*` only and runs Alchemy as a child
  process; no Biome ring, its manifest and TS2307 hold its imports; the suffix `.command.ts`, a
  `naming.md` row first; prompts only through a flag's fallback prompt and `confirmOrFail`,
  `--wizard` never called from Make.
- [A:ai] Owner, 2026-12-02, the stage: `--stage` when passed, else the tree's stage from `.env`,
  else an error; the variable keeps its name `STAGE`. The owner asks whether the stage could also
  pick the command: `prod` and `pr-<n>` deploy, any other stage runs dev. Open: the stage kinds.
- [A:ai] Owner, 2026-12-02, the stage kinds: "one command like run --stage or -s
  prod|pr-<n>|branch_worktree_... and prod and pr runs deploy, branch/any local runs dev. prod/pr
  on CI by auto merge or manual run action." So `scripts run [-s <stage>]`: the stage from the
  flag, else `.env`'s `STAGE`, else an error; `prod` and `pr-<n>` run `alchemy deploy`, any other
  stage runs `alchemy dev`. One function decides the kind (lower case, `prod` and `pr-<n>` only),
  and the stack's `StateByStage` reads the same one. The CI workflow that runs `prod` on a merge
  and `pr-<n>` by hand belongs to `aws-deployment`; here the deploy branch is shown by a test with
  a fake spawner, no AWS run.
- [D:ai] **`run -s prod` and `run -s pr-<n>` cannot deploy from CI.** `run` spawns
  `alchemy deploy` without `--yes` (`scripts/run.command.ts:16`); without a terminal Alchemy
  cannot ask for the plan's approval, prints "re-run with --yes", changes nothing and exits 1
  (`repos/alchemy/packages/alchemy/src/Cli/commands/deploy.ts:203-214`), so a merge's or a manual
  action's deploy fails (piece 1's review, hunt, `claimed`: no deploy ran). The system loses
  nothing it runs today: no CI workflow exists until `aws-deployment`. Options: A) `--yes` in the
  `deploy` row of `alchemyCommandsByKind`, one token, as only CI deploys; a `run -s prod` on a
  laptop then deploys to AWS with no approval; B) a `--yes` flag on `run`, passed to `deploy`
  alone, which CI sets, about 5 lines and a test case; the same word piece 3 gives
  `remove-worktree`. Recommendation: B, as a laptop keeps Alchemy's approval before AWS; now or
  with `aws-deployment`'s workflow. The owner decides.
- [D:ai] **`run` checks a stage's name, which piece 1 does not ask.** `StageName` and
  `StageInvalidError` refuse a name Alchemy's CLI would refuse before anything is spawned
  (`scripts/scripts-stage.ts:7-24`, tested at `scripts/__tests__/run.command.test.ts:80-90`;
  piece 1's review, intent, `claimed` as not asked). Since piece 2 `reset` and `test-e2e` resolve
  their stage through the same `resolveStage`, so the check covers three commands (piece 2's
  review, intent, `claimed`); A still removes it in one place. Without it Alchemy refuses the same
  name itself, after the spawn, with its own message. Options: A) drop the check and the brand,
  about 20 lines and one test case less, `runAlchemy` taking a `string`; B) keep it and add it to
  piece 1's line in Pieces. Recommendation: A, as the goal names no such guard and Alchemy already
  refuses the name; the owner decides.
- [N:ai] Piece 1 (L6.3-L6.6): `bun --bun vitest run scripts/__tests__
  kernel/config/__tests__/config-stage.test.ts` passed 16 of 16, the name and exit-code checks
  each seen red when removed (L6.5); `make dev` on this tree's stage ran drift, then dev, and the
  api answered `/health` (L6.6). Its review (`58a64a9c26..a943aa551e`): fixed the lost "until PR
  2822" (L6.7, intent), `make dev`'s help offering a local prod deploy (L6.8, intent), and
  `scripts/CLAUDE.md`'s guard claim (L6.9, rules `hard`: a probe in `scripts/` showed TS2307 on
  `@app-template/deployment` and `@app-template/kernel/data` resolving, so review alone keeps the
  kernel to `/config`). Two `[D:ai]` above. Later: a child killed by a signal, `make dev`'s
  `STAGE` from the environment or empty, `scripts-alchemy.ts`'s exit check and doc,
  `runInForeground`'s one caller. Rejected: the prompt line in `scripts/CLAUDE.md`, as the owner
  accepted it with the research (Notes above); `readTreeStage` inlined, as its `NotFound`
  recovery is piped on the step it serves (`effect-style.md › Composition`), which inlining would
  move onto the flag's branch; `aws.md:12,57` and `deployment/CLAUDE.md:12` stale, as the tree's
  stage is a dev stage, on which `make dev` still runs drift then `alchemy dev`, and `make reset`
  and `make test-e2e` still pass `--stage`; a test for `stateByKind`, as `buildKind` is tested and
  the stack file has no seam.
- [N:ai] Piece 2 (L6.11-L6.13): `make reset` on this tree's stage destroyed the dev stack, then
  the e2e stack, and a second one planned "no resources"; `bun scripts/main.ts test-e2e` repaired
  the e2e stack and 86 e2e tests passed; after the reset `make dev` deployed 34 resources and the
  api answered `/health`. Its review (`510e2d4fc2..893791f860`): fixed CI's e2e job, which has no
  `.env` and so no stage (L6.15, intent and hunt, `shown`: "No stage …", exit 1; it now runs
  `make test-e2e STAGE=app-template_ci`, not a fallback to Alchemy's own stage, as the owner's
  order ends in an error); a `STAGE` from the shell's environment passed as `-s`, so a shell that
  loaded the main tree's `.env` would reset the main tree's stage from `make worktree-remove`
  (L6.14, intent and hunt, `shown` by `make -n`; `-s` only from make's command line now); the
  blank lines in the commands' short bodies (L6.16, rules `hard`); no test of a failure stopping
  `reset` and `test-e2e` (L6.17, each new case seen red with the step's failure ignored). The
  name check now covering three commands is in its `[D:ai]` above. Later: `reset` on a deploy
  stage with no prompt, `stage` naming a flag and a string, an unreadable `.env`. Rejected:
  `run`'s deploy without `--yes`, already the first `[D:ai]` above; the child killed by a signal,
  already in Later (its path updated); the flag beating `.env` tested per command, as
  `resolveStage` is one unit, tested once by `run`; the facts in L6.11's and L6.12's `Decision:`
  paragraphs, as a commit is never amended and the PR's squash body replaces both;
  `e2e.test-setup.ts:71`'s "absent, Alchemy's `test_<user>`", still true of a bare vitest run;
  `reset` and `test-e2e` as commands beside `run`, as the owner's "one command" is `run` choosing
  deploy or dev by the stage, and Pieces 2-4 name the others.
- [N:ai] Piece 3 (L6.19): `bun --bun vitest run --project unit
  scripts/__tests__/remove-worktree.command.test.ts` passed 8 of 8, each case seen red with its
  check broken; on a throwaway worktree `make worktree-remove` refused the main tree and
  uncommitted work, failed with no `YES` under `</dev/null`, and with `YES=1` destroyed the stage
  and removed the tree and its symlink. Its review (`7cf41e6dff..9dacf01bdc`): fixed git's reads,
  which dropped the exit code, so a failing `git rev-parse` or `git status` passed both git
  refusals and `--yes` reached the reset (L6.20, intent and hunt, `shown`; a new case, git exiting
  128, seen red with `make -C <tree> reset` among the calls); a tree with no Alchemy installed
  failing with a raw `PlatformError`, now unchecked as the script's `|| true` left it (L6.21,
  intent `shown`, rules judgement; such a tree, I assume, still stops at its own `make reset`,
  as the script's did, not run); `YES` from the shell's environment confirming (L6.22, intent and hunt, `shown`
  by `make -n`); `DIR` unquoted (L6.23, hunt `shown`); tooling.md's "memory only" (L6.24, intent).
  `make check` green after each. Later: `STAGE` leaking into the tree's `make reset`, the
  `ALCHEMY_FLOCI_IMAGE` override, the empty pick, `pickWorktree`'s defect, two names. Rejected:
  `YES=0` confirming, as `KEEP` takes any value the same way and `[YES=1]` is the documented
  form; a tagged error for the unknown image, as L6.21 leaves no such failure.
- [N:ai] Piece 4 (L6.26-L6.27): `bun --bun vitest run --project unit
  scripts/__tests__/create-worktree.command.test.ts` passed 8 of 8, each check seen red with it
  broken. Its review (`0317bd3a6b..7e8b4cfd7b`): fixed a name that makes no stage, which renamed
  the branch and wrote a `.env` every later `make dev` refuses, and with `KEEP=1` linked a path
  such as `../x` as is (L6.28, hunt, `shown`; now `StageInvalidError` before any change, so the
  stage check's `[D:ai]` above covers a fourth command, and its option A must keep a check of
  `/` and `.` here); a `<name>` link kept only when its target string was the tree's folder, so
  one to another tree, absolute or with a trailing `/` failed with a raw `AlreadyExists`, and a
  folder of that name with a raw `EINVAL` (L6.29, intent `shown`, hunt; any link is kept, as the
  script's `[ -L ]` did, anything else is `WorktreeNameTakenError`); a main tree with no `.env`
  failing with a raw `NotFound` after the rename (L6.30, intent `shown`; now
  `WorktreeEnvMissingError`, naming `make setup`, before any change). The failure cases now assert
  their error. `make check` green after each; the file passes 10 of 10. Later: `mainTreeOf` on a
  bare repository. Rejected: `NAME='a$b'` in double quotes, as make itself expands `$b` before
  the shell (`make -n worktree NAME='a$b'` prints `--name "a"`), so single quotes keep nothing,
  and a `"` breaks the line before anything runs; a case for no `--name` without a terminal, as
  the run fails with "Missing required flag: --name" from the library's `Flag.withFallbackPrompt`,
  which tests leave alone; `linked`'s `yield*` inside `||`, gone with L6.29; `isSecret`,
  `isLink` and `isLinkedWorktree` used once, as `effect-style.md` asks a named predicate for a
  filter; `mainTreeOf` refusing and returning, as its doc states the refusal as its contract;
  `readGit`'s "a shell's `set -e`", which names the idiom it keeps, not the deleted script;
  `WorktreeMainError`'s message, which names where the linked worktrees are; `renames`, used by
  six cases.

- [A:ai] Owner, 2026-12-02, on the two `[D:ai]` above: yes to both recommendations. `run` gains a
  `--yes` flag, passed to `deploy` alone, which CI sets (option B); the stage-name check leaves
  `run`, `reset` and `test-e2e`, and stays in `create-worktree`, where the name becomes the stage
  before anything is created (option A). Pieces 5 and 6.
- [N:ai] Piece 5 (L6.33): `bun --bun vitest run --project unit
  scripts/__tests__/run.command.test.ts` passed 10 of 10, its two new cases failed first with
  `--yes` unknown to `run`; the first `[D:ai]` above is done, its `run.command.ts:16` now the
  `dev` row. Its review (`e589fb6d55..60f249a8e3`): fixed the docs' "approves a deploy's plan
  alone", as `alchemy deploy` also reads `--yes` as `updateStateStore` and so bootstraps a
  missing state store and upgrades an outdated one unasked (L6.34, hunt, `claimed` and confirmed
  by reading `deploy.ts:161` and `Provisioning.ts:62,79` of the installed Alchemy). `make check`
  green after. Later: no Make target forwards `--yes` to `run`. Rejected: `yes`'s TSDoc
  "confirming a command's destructive step", as approving a deploy confirms that step, `run`
  handing the confirmation to Alchemy instead of asking, and its own description says so;
  `scripts/CLAUDE.md`'s `run --yes` bullet restating `tooling.md`, as its "a laptop leaves it
  out" is the invariant that keeps `--yes` out of `make dev`, which no code shows; the prompt
  bullet's `--yes` read as a confirm in the handler, as the `run --yes` bullet right below it
  names the one flag that passes it on.
- [N:ai] Piece 6 (L6.36): `bun --bun vitest run --project unit scripts/__tests__/` passed 33 of
  33, `create-worktree`'s refusal case seen red with its check disabled; the second `[D:ai]` above
  is done. Its review (`09b1b68e90..bdd2ac3329`): fixed a stage that reads as a flag, `-h`,
  `--help` or `--version`, which Alchemy's parser took as its own help or version flag, so
  `reset` destroyed nothing and exited 0 and `remove-worktree` then removed the tree, leaving its
  stage in floci (L6.37, hunt, `shown`: `alchemy plan --stage -h` exited 0; `test-e2e`'s case,
  `claimed`, ends at its repair's failure the same way); `runAlchemy` now passes one
  `--stage=<stage>` token, and `alchemy plan -c runtime/app.stack.ts --stage=<v>` exited 1 for
  `-h`, `--help`, `--version`, `Bad name` and an empty value, the first with "Invalid value for
  flag --stage"; reset's new case failed first. The same run backs L6.36's body's "Alchemy's CLI
  refuses a bad name itself" (rules, `hard`), now shown in L6.37's body, as a commit is never
  amended. `make check` green after. Later: none. Rejected: `architecture.md:201`'s "whose name
  Alchemy checks" and `resolveStage`'s doc (rules, judgement), as the run above shows Alchemy
  checks it; `StageInvalidError` in `create-worktree.command.ts` (rules, none), as it is that
  handler's refusal, beside `WorktreeNameTakenError` and `WorktreeEnvMissingError`.

- [A:ai] Owner, 2026-12-02: "divide scripts into folders, and simplify them". Accepted from the
  design (two designers and a judge, each claim run on a copy): `scripts/stage/` (run, reset,
  test-e2e, the stage and alchemy helpers) and `scripts/worktree/` (create-worktree,
  remove-worktree, the git helper), the shared helpers at the root, the tests mirroring the
  folders; a helper inside a folder named by the folder alone (`stage/alchemy.ts`), a line in
  `naming.md`; the tests' environment stated once (`layer(..., { buildPerTest: true })`), the
  stage tests' argv spelled once, `run`'s kind table taking `yes` alone. `mainTreeOf` from
  `git worktree list --porcelain` stays a Later line. Piece 7.
- [N:ai] Piece 7 (L6.40-L6.43): `bun --bun vitest run --project unit scripts/__tests__` passed
  34 of 34 before the move and after each round; no behaviour changed. Its review
  (`07c75149f2..cc8b77c8a0`): fixed the open Later lines still naming the pre-move files, their
  line numbers rechecked (L6.44, intent and hunt); `architecture.md`'s "named by the folder"
  against `naming.md`'s `<what>.ts`, the folder its owner (L6.45, intent); the tree's `.env`
  named `tree` in reset's and test-e2e's tests and `treeDotEnv` in run's (L6.46, intent). "The
  stage tests' argv spelled once" reads as once per file: a shared `stage.test-fixture.ts` would
  hold plain data alone, so each file still builds its `.env` layer, a test file more to save
  two lines (L6.46's `Decision:`). Noted: L6.41's `NoTerminalTest` in `layerCliTest` also takes
  the terminal from the stage tests, which never prompt; they pass as before and no longer read
  the machine's TTY (intent and hunt). `make check` green after each. Later: `scripts/CLAUDE.md`
  restating `naming.md`'s `.command` row. Rejected: `architecture.md:200-201` naming files by
  path (rules, judgement), as that table's second column is each kind's file, by path in every
  row.

### Pieces

1. The workspace and `run`: `scripts/` (`@app-template/scripts`, `main.ts`, the `.command.ts`
   row in `naming.md`, test support), the stage resolution and kind, `run` spawning
   `alchemy drift --repair` then `alchemy dev`, or `alchemy deploy`, with `--stage` always
   explicit; `make dev` calls it; `StateByStage` reads the shared kind.
2. `reset` and the e2e's drift through `scripts`; the Makefile's `sed` and `STAGE_FLAG` go.
3. `remove-worktree`, keeping its three refusals; `--yes` or a confirm on a terminal.
4. `create-worktree`, its errors surfaced instead of `|| true`.
5. `run --yes`: passed to `alchemy deploy` alone; without it, a deploy off a terminal still fails
   as Alchemy's own refusal; test first with the fake spawner.
6. The stage-name check (`StageName`, `StageInvalidError`) leaves `run`, `reset` and `test-e2e`,
   which pass the name to Alchemy as a string; `create-worktree` keeps its check.
7. `scripts/` in folders: `git mv` into `stage/` and `worktree/` with the imports, the docs and the
   `naming.md` line first; then each simplification its own commit (the tests' environment once,
   the stage tests' argv once, `run`'s table on `yes`). No behaviour changes.

## L7 — `runtime/`, laid out by Alchemy's patterns

Reference: Alchemy's `project-structure/file-layout.mdx` (one file per Resource or Layer, a
Function's declaration and its code in one file, `alchemy.run.ts` the composition root) and the
A-against-B report of 2026-12-02 (`scratchpad/apps-as-functions/review.md`, not in the repo)

### Notes

- [A:ai] Owner, 2026-12-02: "Lets A, but with Alchemy patterns". The apps stay free of Alchemy
  (option B, each app owning its Function, was weighed: it moves about 400 lines and removes
  about 90, as Lambda, floci and the in-process e2e cause the workarounds, not the layout). The
  folder is `runtime/`, "where code runs".
- [A:ai] Owner, 2026-12-02, the layout: the role by suffix, no `functions/` or `resources/`
  folder; a Lambda's class and its init in one `<name>.function.ts`, its class the default export
  (`export default class`, as Alchemy's examples, no named export); the worker's shared init in
  `worker/worker.init.ts` beside `worker/<queue>.function.ts` (one entry per Lambda: Alchemy
  starts a Lambda from its `main`'s default export, `FunctionBundle.ts:195-198`); a concern's
  resources and the layers over their bindings in one `<concern>.resource.ts`; the stacks
  `app.stack.ts` and `e2e.stack.ts`, which `scripts` names with `-c`. `naming.md` gains
  `.function`, `.init`, `.stack`; `.runtime` and `deployment/`'s `.layer` go.
- [N:ai] Open: whether `web-client-bundle.d.ts` can go; a research runs (2026-12-02). Answered:
  it goes, L8 piece 3 (L8.13) types the bundle by the real module `web-client-bundle.ts`.
- [N:ai] Piece 1 (L7.2): `make check` green; `make dev` on this tree's stage planned "5 to
  update, 1 binding changes", no replace, and `/health` answered `{"status":"ok"}`;
  `make test-e2e` passed 86 of 86; a probe import across the guard each way failed lint with its
  message. Its review (`cc10bd1630..837b9c142e`, intent, hunt, rules): fixed `QueueName`'s doc
  still calling `Queues` "the deployment's queues" (L7.3, rules). Later: the `runtime` ring
  taking a nested `runtime/` folder; the paths to `runtime/` files in the docs and the open
  Later lines, which piece 2 moves again. Rejected: `remove-worktree` skipping the floci check
  on a tree still on `deployment/`, as no such tree can exist: the layout lived only on this
  unmerged branch, and `git worktree list` shows main, which has no Alchemy, and this tree,
  whose pin sits under `runtime/` (hunt, `claimed`).
- [N:ai] Piece 2 (L7.5-L7.7): `make check` green, unit 278 of 278, e2e 86 of 86; `make dev` on
  this tree's stage planned "5 to update, 1 binding changes", no replace or delete, `/health`
  answered `{"status":"ok"}` and the web's page 200. Its review (`5387be3fb4..fb3e9f8b4a`,
  intent, hunt, rules): fixed the README's `runtime/` row naming the dropped runtimes (L7.8,
  intent), "a runtime" for a Lambda's init across the docs (L7.9, intent), the snippet naming
  `runtime/s3.resource.ts` for a `S3BucketFromBindings` no file holds (L7.10, rules, hard), and
  the open Later lines' `deployment/` pointers (L7.11, intent). Later: the worker bundles carrying
  the queues' senders (hunt, `shown`; rules, judgement). Rejected: a resource file holding both
  the declarations and the layers over their bindings, which the owner's layout above settles
  (rules, judgement); `runtime/CLAUDE.md:3-9` restating the suffixes and `layerPgClientFromBindings`
  fitting no row, as the open naming Later line of piece 6's review holds both (rules,
  judgement); `worker/<queue>.function.ts` not singular like its folder, as the owner's layout
  names it (rules, judgement); `naming.md`'s exemption for `main.ts` entries, as `scripts/main.ts`
  and `apps/web/app/main.ts` still take it (rules, judgement).
- [N:ai] Piece 3 (L7.13): `make check` green, unit 278 of 278, e2e 86 of 86; a `runtime/` probe
  mapping `'chat-initialized'` to `MessageRetriedWorker` failed typecheck (TS2375), and the ids
  stay `<queue>-worker`, so no Lambda is replaced. Its review (`52c6a6ae31..2f53abe75d`, intent,
  hunt, rules): fixed a function file giving its id and its init separately, so the id
  `chat-initialized-worker` over `messageRetried`'s init typechecked (intent and hunt, `shown`):
  `createWorkerFunction` builds both from one worker, and the same probe now fails (L7.14), with
  the function files' doc clause that restated the id (rules, judgement) and `WorkerFunctions`'
  doc, true again. Closed the `WorkerFunctions` Later line. Rejected: a queue's rename replacing
  its Lambda, as the queue and its event source mapping are replaced with it already and the id
  keeps naming the queue the Lambda reads (hunt, `claimed`).
- [A:ai] Owner, 2026-12-02, after L7's piece 3: "wrap them into sub folder, like functions": the
  Lambdas go to `runtime/functions/`, the resources to `runtime/resources/` (piece 4).
- [N:ai] Piece 4 (L7.17): `make check` green, unit 278 of 278, e2e 86 of 86; `make dev` on this
  tree's stage planned "5 to update, 1 binding changes", no replace or delete, `/health`
  answered `{"status":"ok"}` and the web's page 200. Its review (`65ca219509..3dac87b572`,
  intent, hunt, rules; hunt found none): fixed `runtime/CLAUDE.md` crediting the two folders to
  Alchemy's layout, which keeps its files flat in `src/` (L7.18, intent; rules, judgement), and
  the open Later lines' paths from before the move (L7.19, intent). Rejected: L7.17's body naming
  "tooling.md's neighbours" among the edited docs, as the history is not rewritten; marking the
  first layout note as superseded, as the Notes are a dated log and the owner line just above
  names piece 4 (intent, judgement); `runtime/CLAUDE.md:3-10` restating `naming.md`'s rows, as piece
  2's review rejected it already (rules, judgement).

- [A:ai] Owner, 2026-12-02, after piece 4: the worker's logic simpler, and the stack lighter.
  `createWorkerFunction` stays (its id and init from one worker); `createWorkerInit` folds into
  it; `WorkerFunctions` moves out of `app.stack.ts` into `functions/worker/`, its check named by a
  type beside the factory. `AppConfig` leaves the stack: each Lambda provides the settings it
  reads to its own init (the api `CORS_ORIGIN`, the worker the `LLM_*`), as a setting is read by
  the unit that uses it. Pieces 5 and 6.
- [N:ai] Piece 5 (L7.22): `make check` green, unit 280 of 280, e2e 86 of 86; `worker-functions.ts`
  with two queues' Lambdas swapped failed typecheck (TS2375), and `make dev` on this tree's stage
  planned "3 to update", the worker Lambdas' code, no replace or delete; `/health` answered
  `{"status":"ok"}` and the web's page 200. Its review (`592d6563f9..6dce36fa30`, intent, hunt,
  rules; hunt found no bug): fixed the open Later lines' pointers that the move shifted, and the
  one still naming `createWorkerInit` (L7.23, intent). Later: `WorkerFunction` checking a worker's
  id but not its `main` (hunt, `claimed`). Rejected: `runtime/CLAUDE.md:8-10` not naming
  `worker-functions.ts`, as `:22` already keeps a Lambda's file from importing the classes it
  holds and the open naming Later line questions that passage's file list (intent, judgement); a
  second `.function.ts` for one queue never deploying, as no stack yields it and no Lambda changes
  (hunt); L7.22 folding `createWorkerInit` without a `Decision:`, as the owner's line above names
  that fold and the history is not rewritten (rules, judgement); `createWorkerFunction`'s doc
  taking a second sentence, as it says why the init takes one message per invocation, the why
  `name-and-body.md` lets a TSDoc add (rules, judgement).
- [A:ai] Owner, 2026-12-02, "ok" to option A for piece 6. A `ConfigProvider` provided inside a
  Lambda's init never reaches that Lambda's environment: Alchemy's config hook sits below the init
  (`repos/alchemy/packages/alchemy/src/Platform.ts:559-595`) and the init's provider answers
  first, so nothing is recorded; provided where the stack yields the Lambda, it lands in that
  Lambda's env alone (seen in the `.alchemy` state's `.props.env`). So each Lambda's file exports
  its settings beside its default class, and the stack provides them where it yields that Lambda
  (`yield* ApiFunction.pipe(Effect.provide(ApiSettings))`); `AppConfig` leaves
  `runtime/app.stack.ts`.
- [N:ai] Piece 6 (L7.26): `make check` green, unit 281 of 281, e2e 86 of 86; by L7.26's body,
  `make dev` on this tree's stage planned "5 to update, 1 binding changes", no replace or delete,
  each Lambda's env keys in the `.alchemy` state matched those before the change (the api
  `CORS_ORIGIN`, `LOG_LEVEL`, `NODE_ENV`; each worker `LOG_LEVEL` and the `LLM_*`, no
  `CORS_ORIGIN`; the web none, its `API_URL` bound), and `/health` answered with
  `access-control-allow-origin: *`. Its review (`ed57887fa0..c503c5d7d9`, intent, hunt, rules;
  no correctness finding): fixed the docs placing a Lambda's settings in its own file alone, while
  the worker Lambdas' sit in their shared init and are provided once over the group, with
  `naming.md`'s `.function` row calling the class the file's one export (L7.27, intent; rules,
  judgement), and the settings' TSDocs giving "so they land in its environment alone" as the
  reason, as Alchemy's config hook binds into a Lambda's env only the keys its init reads (L7.28,
  hunt). Later: a setting read with a default and given only to another Lambda's settings deploying
  without an error (hunt, `claimed`). Rejected: `runtime/CLAUDE.md` citing the vendored hook by
  line range, as `alchemy.md` asks the source quoted as `path:line` (rules, judgement);
  `tooling.md` restating the hook's why, as its lines say where the settings live and link
  `runtime/CLAUDE.md`, never the hook (rules, judgement).
- [A:ai] Owner, 2026-12-02, asked to join the worker Lambdas into one file: "worker.function".
  One file cannot hold them (an Effect Lambda starts from its `main`'s default export,
  `repos/alchemy/packages/aws/src/Lambda/FunctionBundle.ts:195-200`), so the registry
  `worker-functions.ts` takes that name (L7.30).
- [N:ai] L7.30 widened `naming.md`'s `.function` row and `runtime/CLAUDE.md` to a folder's
  registry, `<app>.function.ts` with no default export; L7.31 excepts it from the ban on importing
  another Lambda's class. Its review (intent, rules): rejected the `<queue>.function.ts` pattern
  matching the registry, as `architecture.md:198` names it the next row (intent, judgement); the
  suffix's two roles, as no tooling globs it (rules, judgement).

### Pieces

1. Rename `deployment/` to `runtime/` (`@app-template/runtime`, `#runtime/*`), every reference
   outside the folder with it; nothing else changes.
2. Lay the files out by suffix as the Notes say; each Lambda's class becomes its file's default
   export; `naming.md`, `architecture.md` and `runtime/CLAUDE.md` follow. The plan of `make dev`
   replaces no resource.
3. A queue's Lambda is keyed by its worker's queue, so a Lambda on another queue's key fails
   typecheck (`deployment/alchemy.run.ts:36-40` today), test first.
4. The Lambdas move into `runtime/functions/` (`api.function.ts`, `web.function.ts` with
   `web-client-bundle.d.ts`, `worker/`) and the resources into `runtime/resources/`; the stacks
   stay at `runtime/`'s root; suffixes stay; docs and rules follow. The plan of `make dev`
   replaces no resource.
5. The worker: `createWorkerInit` folded into `createWorkerFunction`; `WorkerFunctions` in
   `runtime/functions/worker/`, its check `{ [Name in QueueName]: WorkerFunction<Name> }` with
   `WorkerFunction` beside the factory; the stack yields it in one line. No id changes.
6. Each Lambda's settings beside its class instead of `AppConfig` on the stack, by the Notes'
   option A: a Lambda's file exports the settings its code reads (the api `NODE_ENV`,
   `LOG_LEVEL`, `CORS_ORIGIN`; the worker Lambdas, through their shared init, `LOG_LEVEL` and the
   `LLM_*`; the web none, its `API_URL` bound by the stack), and the stack provides them where it
   yields that Lambda. Shown by a run: `make dev` plans no replace or delete; the api's env holds
   `CORS_ORIGIN`, a worker's the `LLM_*` and no `CORS_ORIGIN`, the web's neither; `/health`
   answers with `access-control-allow-origin`.

## L8 — The web on `effect/ui`

Reference: the probe branch `wt/effect-ui-web` (85037bb29b, on L7's layout before piece 4), run on
floci and checked by a second agent; `effect@4.2.0`'s `effect/ui` (every module
`@stability unstable`)

### Notes

- [A:ai] Owner, 2026-12-02: the web on `effect/ui` inside our `WebFunction` (option 1 of the two
  probes), not through `AWS.Website.Foldkit` (option 2, branch `wt/effect-ui-website`: it works
  only through a plugin that imitates Foldkit's contract, a `ConfigProvider` and a template
  workaround, and adds about seven AWS resources a stage). The client bundle is typed by a real
  module the plugin fills, `web-client-bundle.ts`, not a `.d.ts`; the `__ALCHEMY_RUNTIME__`
  branch goes with it.
- [N:ai] Piece 1 (L8.2): `make check` green, unit 280 of 280, e2e 86 of 86; `make dev` on this
  tree's stage planned "5 to update, 1 binding changes", no replace or delete; `/health` answered
  `{"status":"ok"}` with the CORS header and the web's page 200. Its review
  (`4997c0eb48..639c6b6eb1`, intent, hunt, rules; hunt found no bug): fixed the transaction
  decision's Sources citing effect 4.1.5's `SqlClient.ts` (L8.3, intent, hunt, rules) and the Jose
  entry's "catalog's `4.1.5`" (L8.4, intent, rules). Rejected: L8.2 lacking `Refs:`, as its
  message ends with `Refs: docs/tickets/2026-11-29-1013_alchemy-move/` (`git log -1 639c6b6eb1`)
  (rules, hard); L8.2 keeping `@effect/tsgo` at 0.73.2 and its two fixes in prose without a
  `Decision:`, and its body not naming the generated client's new `description: "<No Content>"`
  on `chats.delete`'s `204` (`apps/web/shared/api.generated.ts:286`, written by the generator,
  read by nothing), as the history is not rewritten (rules, judgement; intent).
- [N:ai] Piece 2 (L8.6): `make check` green, unit 281 of 281, e2e 86 of 86; `make dev` on this
  tree's stage planned "4 to update", no replace or delete; headless Chrome's dumped DOM held
  `<p class="health health--ok">API status: ok</p>`. Its review (`43044f8ed0..376cc77d5e`,
  intent, hunt, rules): fixed the panel's `onDefect` branch, which showed the network text for
  any defect and never runs, as the query cache stores typed failures alone (L8.7, intent, hunt,
  rules); the page test's widened assertion and its title (L8.8, intent); roadmap entry 7 still
  planning the web on React (L8.10, intent); the Map's `todo` (L8.11, intent). Found in the fix
  pass: the server renders a `{ server: false }` panel's view from its `init`, not the fallback,
  as `apps/CLAUDE.md` and the panel's doc said (L8.9, a probe of `renderToHtml`). Later: a fetch
  defect leaving "checking…" for good, `GET /` answering 200 on a failed root (hunt). Rejected:
  `renderPage`'s doc listing three parts, as the api's address, the state and the script are what
  the document adds to `rendered`, which neither the name nor the types say (rules, judgement);
  `HealthPanelNoDeps`, as the suffix names what sets it apart from `HealthPanel` beside it, its
  layer not yet provided (rules, judgement); one shared "checking" node, as the panel's
  `onInitial` renders before any answer and the fallback after a failure (L8.9), two parts the
  Later line on the fallback's text will split (rules, design, speculative); the state test's
  `"~query":{}`, as the state the browser hydrates from is what that test asserts, and checking
  that no `ApiClient` call ran needs a fake of it (rules, test note). After L8.7, `make dev` and
  headless Chrome showed "API status: ok" again; `make check` green after each round, unit 281 of
  281, e2e 86 of 86.
- [N:ai] Piece 3 (L8.13): `make dev` on this tree's stage planned "1 to update" (`web`);
  `GET /client.js` answered 200, `text/javascript`, 432222 bytes, the same
  bytes as before (`cmp`); headless Chrome's dumped DOM held "API status: ok". Its review
  (`7759f3d4fa..8136654dbb`, intent, hunt, rules): fixed L7's note still asking whether
  `web-client-bundle.d.ts` can go (L8.14, intent, rules). Later: the plugin spelling the module's
  path a second time, so a move that updates only the import serves an empty client bundle
  without a word (intent, hunt, rules). Rejected: the same miss through a symlinked tree path or
  a query suffix, as a probe that bundled `web.function.ts` through a symlink to this tree (the
  plugin's own `Bundle.build`) handed `load` the id
  `/Users/v/lab/app-template/.claude/worktrees/alchemy-move/runtime/functions/web-client-bundle.ts`,
  the path Bun's `import.meta.url` gave the same file, and the import carries no query (intent,
  hunt, `claimed`); L8.13's `Decision:` not naming that miss, as the history is not rewritten
  (intent). `make check` green after each round, unit 281 of 281, e2e 86 of 86.
- [A:ai] Owner, 2026-12-02, "yes" to option A for the client bundle. A research found
  `clientBundlePlugin` (`runtime/functions/web.function.ts`) a standard rolldown `load` hook, as
  Alchemy's own `rawPlugin` is (`repos/alchemy/packages/alchemy/src/Bundle/RawPlugin.ts:39-45`),
  placed unusually: Alchemy's AWS sites ship the client's JS from S3 behind CloudFront
  (`repos/alchemy/packages/aws/src/Website/FrameworkSite.ts:252-254`). Option A fixes the
  plugin's two defects now (piece 4); S3 and CloudFront wait for the roadmap's "bundle from S3"
  entry.
- [N:ai] Piece 4's first defect (L8.17), the module matched by the import's specifier and the
  build failing loudly when it was never filled; the second, `this.addWatchFile` so a save of the
  client rebuilds `/client.js` under `make dev`, waits for the owner's choice, its `Later` line
  open, and with it the run "an edit of the client's visible text reaches `/client.js`". On the
  restored tree `make dev` planned "3 to update" (the three workers), `web` `noop`, no replace or
  delete; `GET /client.js` answered 200, `text/javascript`, 432222 bytes; headless Chrome's
  dumped DOM held `<p class="health health--ok">API status: ok</p>`. Its review
  (`867934b445..a0841f0e3a`, intent, hunt, rules; hunt found no bug): the missing
  `addWatchFile` (intent, rules) is that second defect, left to the owner by the fix pass's brief;
  the missing "the plan replaces nothing" run (intent) is the run above. Rejected: the error
  saying "never imported" when the import stays and its value goes unused (hunt, `claimed` on a
  bare rolldown), as under `make dev` an import kept with its value unused built `web`
  ("Done: 1 succeeded", no such error), `verbatimModuleSyntax` (`tsconfig.base.json:14`) keeping
  the import; the doc's "above" (rules, judgement), as an import sits at its file's top; the
  specifier written twice (rules, judgement), as L8.17's `Decision:` records it and the build fails
  when the two drift. `make check` green, unit 281 of 281, e2e 86 of 86.
- [A:ai] Owner, 2026-12-02, "yes" to rewriting the roadmap's chat UI entry (`web-app`, 7) onto
  `effect/ui`, as the web now renders on it, with TanStack Start kept as the fallback should
  `effect/ui` (every module `@stability unstable`) fall short, and to dropping the entry's stale
  "nothing is called 'Effect UI'". The entry's Scope, Open questions and Facts were read from
  `effect` 4.2.0's `src/ui` (L8.19).
- [N:ai] L8.19's review (`890f26d5d8..7e07a35d02`, intent, rules; docs alone, so no hunt): the
  intent pass found the entry's `effect/ui` facts true in `effect` 4.2.0's `src/ui`. Fixed: the
  "Decided by the owner" bullet citing `apps/web/app/web-page.ts` for `renderToHtml`, which
  `git grep` finds only in `apps/web/layer.ts` (L8.20, intent). Later: entry 9 still deploying
  the web on Nitro's output, added to the open `Later` line on the roadmap's stale entries, whose
  line numbers L8.19 had shifted (intent). Rejected: the Facts naming `effect/ui`'s modules a
  listing gives back (rules, judgement), as they are dated to the 4.2.0 read the owner's decision
  rests on, as the roadmap's other `Facts (<date>)` blocks are; the fallback's pinned versions
  (rules, judgement), as they are the 2026-10-17 facts the fallback was weighed on, carried
  unchanged from the entry before L8.19. `make check` green after each round, unit 281 of 281,
  e2e 86 of 86.
- [A:ai] Owner, 2026-12-02, "ok" to option A for piece 4's second defect (a save of the web's
  client under `make dev` rebuilds no `/client.js`): its `Later` line stays open and an upstream
  draft, `research/upstream/webfunction-dev-rebuild.md`, asks Alchemy for a dev rebuild of a
  `WebFunction`; no watcher of ours (B), no move of the client to S3 now (C) (L8.22). The reason
  found: a `WebFunction` bundles only when the stack plans or applies, in its `diff` and
  `reconcile` (`repos/alchemy/packages/aws/src/Lambda/WebFunction.ts:649`, `:1136`, `:1240`), so
  a `this.addWatchFile` in our plugin has no watch to reach; of the Lambda resources only
  `Lambda.Function` has a dev watch loop, as the sidecar serves `FlociFunctionProvider`
  (`packages/aws/src/Local/Local.ts:19-24`) while a `WebFunction`'s local side is the live
  provider pointed at floci (`Providers.ts:1416`, `Local/FlociServices.ts:94-96`); and moving the
  web into that loop would lose the plugin's hooks, as functions in props serialize to `null` on
  the way to the sidecar (`packages/alchemy/src/Local/RpcSerialization.ts:353-354`). The draft's
  repro is not run on Alchemy alone; L5.52's run in this repo is the one on record.
- [A:ai] Owner, 2026-12-02, replacing option A above: "we need that watch (dev mode) works same
  as on during simple workflow of development"; then "yes, we should support worktrees+parallel
  e2e. So for dev we should span api web workers in Command.Dev without span lambdas. But for
  deploy it should run them inside lambdas. api,web WebFunction, workers in Lambda. In same time
  we should remain option to do dev with all lambdas to test prod on local. maybe we could remain
  stages in CLI scripts prod,pr -> deploy local,hash -> dev with Command.Dev." The api is a
  `WebFunction` too (`runtime/functions/api.function.ts:67`), so only the workers had a dev watch.
  Probes on throwaway worktrees, each re-run by a second agent: today a save of the api or the
  web's server shows after 12-17 s (the whole stack reruns) and one of the client-only entry
  never; a dev watch patched into `WebFunction` brings the client to 1.6-2.8 s, the server stays
  ~12 s; the apps as `bun --watch` processes under Alchemy's `Command.Dev`, whose `env` took the
  stack's outputs, show a save in 1.2-1.6 s, the page reloading itself. Upstream already holds
  the issue (#3427) and a PR for a `WebFunction` dev watch (#3516, open), so the draft
  `research/upstream/webfunction-dev-rebuild.md` is not filed. The design (how the shape is
  picked, ports per tree, the production shape on floci) waits on a research run.
- [A:ai] Owner, 2026-12-02, on the research run's four designs: "d2 ok, but I don't like command
  name. want one word. like dev -> dev, make <word> local prod, deploy -> deploy to prod,or pr";
  the word picked: `preview`. So `make dev` runs the apps as `Command.Dev` processes on the tree's
  stage, `make preview` runs every Lambda on floci on `<stage>-preview`, `make deploy` deploys
  `prod` or `pr-<n>` to AWS; the stage's name still picks deploy against floci alone
  (`kernel/config/config-stage.ts:13-14`). The research's facts: `alchemy dev` already runs
  `Lambda.Function`, `WebFunction` and the queue mappings on floci
  (`repos/alchemy/packages/aws/src/Providers.ts:1386-1404`), and no flag points `alchemy deploy`
  at floci; `Command.Dev` is a no-op on deploy (`packages/alchemy/src/Command/Dev.ts:148-153`);
  Alchemy's dev flag is true in both local shapes, so the stack reads a shape of its own; with a
  `port` Alchemy fails `Busy` on a taken port and gives no port per stage (`Dev.ts:173-186`).
  Taken by me, the owner told: a port base per tree in `.env`, written by `make worktree`; the
  worker in dev asks the real assistant, as `make dev` does today; no keep-alive after a dev
  process fails at start (a `Later` line).
- [N:ai] The scripts in the application's design, on the owner's word of 2026-12-02 ("Do same
  with our scripts"), no behaviour changed. Values: a stage's name (a string, its kind the
  kernel's `AlchemyStage.buildKind`), `StageName`, `Worktree` (its folder and branch), with
  their errors in `stage.model.ts` and `worktree.model.ts`. Rules, each piece tested alone:
  `StageCommand` (the Alchemy commands `run`, `reset` and `test-e2e` run), `WorktreeSetup`
  (a new worktree's stage, branch and `.env`), `WorktreeState` (linked or not, git's list of
  linked trees, the floci image a tree pins), `WorktreePolicy` (the stage's name, a linked tree,
  a clean tree, floci's image). Services, which `main.ts` provides: `ProgramService` (a program
  in the foreground, or read for its output), `AlchemyClient` (one command of Alchemy's CLI on
  a stage), `StageService` (the stage a script runs on, and its `run`, `reset`, `test-e2e`),
  `WorktreeService` (create, the removable tree, remove); a command parses, calls and reports.
- [N:ai] The review of L8.30-L8.34 (`20edc23899..2291ac4379`, intent, hunt, rules, design):
  the hunt's run of `remove-worktree --dir . --yes` inside this tree reset its stage, removed it
  and the three worktrees nested in it, and exited 0 (`shown`); L8.35 refuses the tree the
  command runs in and a tree that holds another worktree, before the reset, and
  `bun scripts/main.ts remove-worktree --dir .` here exited 1 with the first refusal. L8.36 moves
  `buildRun`'s boolean into `{ yes }` (rules, hard); L8.37 tests `StageCommand.reset` and
  `repairE2e` alone (intent). The Biome override's probe: without `scripts/**` in the
  `noStaticOnlyClass` override, the only one matching `scripts/`, `bunx biome lint scripts`
  reported 5 `noStaticOnlyClass` warnings, which `make lint` fails (`--error-on-warnings`); with
  it, none (rules). Rejected: `WorktreeCreate` as a `Schema.Class` (intent), as a service's input
  is a type beside its service, as `RunCreate` is (`application/chat/services/run.service.ts:8`);
  `pickWorktree` providing `WorktreeService.layer` itself (rules), as a fallback prompt is built
  over the CLI's environment alone (`repos/effect/packages/effect/src/cli/Param.ts:195`). Later
  lines below for the rest; the design pass's candidates and one hunt finding are the `[D:ai]`s
  that follow.
- [D:ai] **A stale `<name>` link stays, pointing at another tree.** `create-worktree --name x`
  from `agent-new`, with a link `x` → `agent-old` left beside it, exits 0 and `x` still names
  `agent-old` (hunt, `claimed`; `scripts/worktree/worktree.service.ts:126-139`). It is L6.29's
  choice, "an existing link is kept wherever it points, as the deleted script's `[ -L ]` did",
  which the test "keeps a link that already holds the name, wherever it points" asserts and
  `docs/knowledge/tooling.md:183` states. Options: keep it (a stale name misleads only a person
  who opens it); refuse a link to another tree with `WorktreeNameTakenError`, comparing
  `readLink(link)` with the tree's folder (the test and the doc line change); or repoint it (a
  link another session uses moves under it). Recommendation: refuse.
- [D:ai] **The stage's name sits in the worktree topic** (design 1, strong; rules, judgement):
  `StageName` and `StageInvalidError` (`scripts/worktree/worktree.model.ts:5,7`),
  `WorktreePolicy.ensureStage` and `WorktreeSetup.buildStage` describe a stage, and
  `stage/stage.model.ts` exists; `docs/knowledge/architecture.md:201` lists `StageName` under the
  worktree files. Without the move a reader looks for the stage's rules in two folders. Option:
  the two into `stage.model.ts` and a `StagePolicy.ensureName`; the `<app>_<name>` format beside
  `AlchemyStage.buildKind` in the kernel, which the design pass claims is its place.
- [D:ai] **git's command lines and their parsing sit in `WorktreeService` and its rules** (design
  2, strong): `readGit`, `getMain`, `list` and the branch and removal calls build git's argv
  (`scripts/worktree/worktree.service.ts:88-107`), `WorktreeState.isLinked` and
  `buildLinkedPaths` parse its output, and `WorktreePolicy.ensureLinked` takes raw lines, where
  `AlchemyClient` keeps Alchemy's CLI out of `StageService`. Option: a `GitClient`
  (`scripts/worktree/git.client.ts`) with `getDirs(tree)` → `{ gitDir, commonDir }`, `list()`,
  `getBranch(tree)`; the service calls it and the policy. Without it the service mixes git's
  syntax with the removal's order of checks.
- [D:ai] **floci's image check reads Alchemy's source and docker inside `WorktreeService`**
  (design 4, worth exploring; `scripts/worktree/worktree.service.ts:39,159-171`). Option: a
  floci client composed under the service, `getPinnedImage(tree)` (an `Option`) and
  `getRunningImage()`; it is also where the hunt's `docker inspect` exit code (Later) would be
  read.
- [D:ai] **`StageService` holds two jobs with no shared dependency** (design 3, worth exploring;
  `scripts/stage/stage.service.ts:29`): `resolve` needs the file system alone, `run`, `reset` and
  `testE2e` Alchemy and programs. Option: `Flag.withFallbackConfig(Config.String('STAGE'))`
  (`repos/effect/packages/effect/src/cli/Flag.ts:829`) with `ConfigProvider.fromDotEnv` in
  `main.ts`; its cost, the owner's call: the CLI's generic missing-flag message replaces
  `StageMissingError`'s, and a `STAGE` in the shell's environment wins over the `.env`'s.
- [D:ai] **`StageCommand` writes Alchemy's command-line syntax** (design 5, speculative;
  `scripts/stage/stage-command.ts:4`): `-c`, `--yes` and `drift --repair` live in the rule while
  `AlchemyClient.run` takes raw arguments. Option: the rule names verbs and stacks
  (`{ verb: 'repair', stack: 'app' }`) and the client spells them. Recommendation: leave it until
  a second Alchemy client needs the same syntax.
- [N:ai] The review of L8.39-L8.40 (`6457b6df58..12ade66c78`, intent, hunt, rules): L8.41
  refuses `prod` and `pr-<n>` to `reset`, which took any stage, so `make reset STAGE=prod` would
  have destroyed prod's state on AWS from a laptop, then `prod-preview` (intent, hunt, rules,
  `claimed`, not run); its new tests failed before it. L8.42 passes `--yes` for `YES=1` alone:
  `make -n deploy STAGE=prod YES=0` printed `--yes` before it (hunt), and `worktree-remove` had
  the same test. L8.43 says what the preview stage is today, a second stage of the same stack on
  floci, not the deploy's shape, which Piece 8 brings (intent), and names it in
  `runtime/CLAUDE.md`'s reach of `make reset` (intent). Piece 5's Visible "`make deploy` on a
  tree's stage refuses": `make deploy` here printed "app-template_alchemy-move is a tree's stage,
  which make dev, make preview and make reset run on floci: make deploy takes STAGE=prod or
  STAGE=pr-<n>." and make exited 2 (the script 1). Rejected: one `dev(stage, { preview })` or
  `preview` composed over `dev` (rules, composition), as `preview` already composes `buildDev` in
  `StageCommand.buildPreview`, a flag would pick the variant, and `dev` checking the kind on
  `<stage>-preview` would pass `prod` (`AlchemyStage.buildKind('prod-preview')` is `dev`);
  renaming the commands' `treeStage` flags (rules), as the flag and the kernel's `Config` hold
  one concept, a tree's stage, from the command line and from the `.env`, which
  `StageService.resolve` joins. The kind named `dev` stays, its doc naming the commands that take
  it (rules). Later: a stage already ending in `-preview`.
- [D:ai] **The mapping of SQS messages to `SqsEvent`'s input is a rule inside an effect** (design
  2, worth exploring, `claimed`; `packages/aws/queue/queue-receiver.ts:27-32`): only the e2e
  test on floci reaches it, and the `traceparent` line of Later grows it at this line. Option: a
  pure static beside `SqsEvent` in `queue-worker.ts` (an `SqsEventRecord.build(messages)`, a new
  exported group and a unit test), so a missing `Body` or a message attribute is a unit case.
  Without it the mapping stays three lines tested only through a stage; recommendation: take it
  with the `traceparent` fix, the first change that adds a case to it.
- [N:ai] The review of L8.45 (`f5fe4fcc60..9327865d2b`, intent, hunt, rules, design): L8.46
  makes `poll` one `Effect.fnUntraced` with `Effect.forever` as its pipeable (design 1, strong;
  `effect-services.md › Functions`), `receiveBatch` folded in as it had no caller but `poll`;
  `make typecheck` refused the bare `Effect.forever` (its second parameter is options), and a
  probe showed the generic `R` kept. Kept as they are (intent): `fromNullishOr` on the
  `QueueUrl` in `WorkerTest`, a louder failure than an `undefined` URL, and the receiver's e2e,
  which does not prove the delete runs after `consume`, which matters only when `consume` dies.
  Later: the delete's `Failed` and the duplicate `Id` (hunt); the loop's silent end (hunt) is the
  `WorkerTest` line already in Later. Rejected: a layer for the receiver's test queue (rules,
  judgement), as the queue is acquired in the test's scope with its release, so the test owns
  it, and no stage gives a queue of 0 s visibility; a layer for this test alone is the test
  helper the lab's review replaces with a plainer test. Runs: the hunt's `make test-e2e` on
  L8.45 passed 87 of 87; `make check` on L8.46 passed (unit 329 of 329, e2e 87 of 87).

- [N:ai] Piece 7 (L8.48-L8.51): `runtime/dev/api.dev.ts`, `worker.dev.ts` and `web.dev.ts`, each
  over the leaves and settings its environment holds, run by hand against the preview stage
  `app-template_alchemy-move-preview` (its database, its secret read from floci; three queues of
  the run's own on floci, `l8-probe-<queue>`, so the stage's worker Lambdas never got a message,
  deleted after). The api answered `GET /health` 200 `{"status":"ok"}`; a message through it (202)
  was received from SQS by the worker entry's `replyToMessage` and `titleChat`, which logged
  "reply failed LlmError" and "title skipped", as `ANTHROPIC_API_KEY` was a placeholder and
  `HTTPS_PROXY` a closed local port, so no request left the machine; the web served the page and
  a save of the panel's text reached `/client.js` after 0.17 s, `/reload` sending
  `retry: 250` then `data: built`. Not run: the page's reload in a browser. Found on the way: the
  floci CA must be in the process's real environment, as with it only in `--env-file` Postgres
  refused "self signed certificate in certificate chain"; `make lint` refused
  `@app-template/kernel/postgres` in `runtime/`, which L8.48 admits (its `Decision:`). Two
  commit bodies say more than their runs: L8.49's "bun --watch starts it again on the next save",
  which a probe (`bun --watch` of a script that exits 1, then a save) refutes, as `bun --watch`
  exits with its script; L8.51's "2 of 3 runs", where the loop after an edit failed 1 of 3, two
  earlier runs failing the same way. `make check` green after each round, unit 332 of 332 at the
  end, e2e 87 of 87.
- [N:ai] The review of piece 7 (`4480e46662..428e464b7e`, intent, hunt, rules, design): L8.53
  tests the bundle read per request, two requests over a `Ref` (intent), red on a probe reading
  it once at the router's build; L8.54 admits `kernel/postgres` under `runtime/dev/` alone, as
  L8.48 admitted it in all of `runtime/` (intent), a `runtime/functions/` probe refused; L8.55
  moves the worker entry's receive to `StageQueueReceiver.pollUrl` in `kernel/aws` (intent,
  judgement; rules' "a step used once" with it), L8.56 the web entry's bundle with the reload
  script to `BundleReload.layerBundle(key, path)` (intent, judgement), each red first; L8.57
  says in aws.md that the web's server render stays the code the process started with (hunt,
  `shown`); L8.58 keeps `PgClientFromConfig` off the Later line that would remove it (intent).
  The two bodies rules marks hard, L8.49's and L8.51's, stay as committed; the note above
  corrects them. Run on L8.56 (intent, the reload in a browser): `PORT=48733
  API_URL=http://localhost:1 bun runtime/dev/web.dev.ts` in headless Chrome over CDP; a save of
  the panel's text under `apps/web` reloaded the page (a load event, a `window` marker gone);
  after the process was killed and started again, the page reloaded, but its `/reload` came at
  23:30:45, 19 s after the server logged "Listening" at 23:30:26, not 250 ms (Later). Rejected:
  `layerWatch(entry, folder)` positional (rules, judgement), as two unbranded strings would
  swap unseen by `tsc`; `layerUrl` on a class of its own (design 5, speculative), as it pays
  off only with a third way of getting a queue's URL. `make check` green after each round, unit
  334 of 334, e2e 87 of 87.
- [D:ai] **`runtime/dev/` imports `kernel/postgres`, a guard widened and One kernel rewritten
  on L8.48's own `Decision:`** (intent, `claimed`; `.misc/lint/biome-imports.grit:90`,
  `docs/knowledge/decisions.md:1000`): `.claude/CLAUDE.md` asks the owner's word first. L8.54
  narrowed it to `runtime/dev/`. Options: A, keep it: one client built from `DATABASE_URL`,
  `PgClientFromConfig`, read by the dev entries as by the e2e; cost, `runtime/` reaches one more
  kernel part, held to a folder by a path in the plugin. B, the entries build their client from
  `packages/db`'s `DbClient` and `kernel/config`'s `databaseUrl`, which the plugin admits today;
  cost, a second builder of the same client, and the guard and decision go back as they were.
  Recommendation: A. Keep A?
- [D:ai] **A build between the page's `/client.js` and its `/reload` goes unheard** (hunt,
  `claimed`; `packages/bundle/bundle-reload.ts:52`): the route subscribes to `rebuilds` only
  after its `retry` event, so a save while the page loads leaves the old bundle until the next
  save. Option: a build number on each event, the first carrying the current one, and the
  script reloading when it differs from the number it loaded with; cost, `BundleClient`'s
  `rebuilds` and `buildScript` change shape. Recommendation: leave it to Later; the next save
  shows the change.
- [D:ai] **Two receive loops over the same workers** (design 1, strong, `claimed`;
  `apps/worker/__tests__/testing/worker.test-layer.ts:13`, `kernel/aws/aws.client.ts:95`): the
  e2e's `WorkerTest` looks each queue up by the stage's name, the dev entry reads its URL, and
  each repeats `QueueReceiver.poll(url, worker.consume)`, so a span or a concurrency limit added
  to one misses the other. Option: a `StageQueueReceiver.poll` beside `pollUrl`, by the queue's
  name in the stage, which `WorkerTest` calls; cost, piece 6 kept the e2e unchanged.
  Recommendation: take it with the first change to the loop.
- [D:ai] **The client is built by two bundlers** (design 2, worth exploring, `claimed`;
  `packages/bundle/bundle.client.ts:4`, `runtime/functions/web.function.ts:38`): `Bun.build` in
  dev, `alchemy/Bundle` (esm, minify) in the Lambda, so a construct one handles and the other
  does not breaks only on deploy. Option: a `BundleClient.build` the Lambda's plugin also calls,
  since `runtime/dev/` imports nothing of Alchemy; cost, the plugin's build leaves Alchemy's
  bundler. Recommendation: decide with piece 8, which settles how `make dev` builds the client.
  Done in L8.92, by the owner's word of 2026-12-03: Vite alone builds the client, `vite dev`
  under host and `vite build` for the Lambda, which no longer bundles it with `alchemy/Bundle`.
- [N:ai] Piece 8 (L8.60-L8.62): `make dev` sets `APP_COMPUTE=processes` on its repair and its dev
  run (`StageCommand.buildDev`, tested alone), and the stack then yields the api, the web and the
  worker as `Command.Dev` processes (`runtime/resources/process.resource.ts`) and no Lambda;
  `make preview` and a deploy leave it unset, `lambdas`. `make setup` writes the main tree's
  `PORT_BASE=3000`, `make worktree` the first base a step of 10 past it no other tree's `.env`
  holds (`WorktreeSetup.buildPortBase`, tested alone). The two-bundlers `[D:ai]` above stays open:
  the dev process builds with `Bun.build`, the Lambda with `alchemy/Bundle`. Runs, each with
  `HTTPS_PROXY=http://127.0.0.1:9`: this tree's stage held no app stack (only its preview did),
  so `PORT_BASE=3080 make dev` created it, "Done: 29 succeeded (12.0s)", its state holding
  `api-process`, `web-process`, `worker-process` and no Lambda; `/health` 200, `/identity` 201, a
  chat's message 202, whose handlers logged "title skipped" and "reply failed LlmError" (a
  `TransportError` to `api.anthropic.com` through the closed proxy). Saves, each timed from the
  write to the first response holding the new text, restored after: the health route's text in
  `/health` after 0.41 s, the page's title in `/` after 0.3 s, the health panel's text in
  `/client.js` after 0.32 s; each stack rerun planned noop. A throwaway worktree
  `alchemy-move-L8-p8-second`, set up by `make worktree` (it wrote `PORT_BASE=3010`), ran
  `make dev` beside it, "Done: 29 succeeded (11.9s)", six `bun --watch` processes running, both
  trees' `/health`, `/identity`, `/` and `/client.js` answering at 23:55:32; `make test-e2e` in
  both at once, 87 of 87 each (23:55:34-23:55:56); its `make preview` created the api, the web,
  the three worker Lambdas and their event sources, "Done: 34 succeeded (12.0s)". Ctrl-C
  (SIGINT) of each `alchemy dev` left no `bun --watch` process. The throwaway tree's stages went
  by its `make reset` (29, 19 and 34 destroyed) and the tree by `git worktree remove`, both from
  the main tree, whose `main` has no `worktree-remove` target yet; its branch deleted. L8.62's
  body says "POST /chats 201": the run printed the chat's JSON, not its status. This tree's
  `.env` still lacks `PORT_BASE` (Later).
- [N:ai] The review of piece 8 (`754bb10c1d..515bdb65de`, intent, hunt, rules, design). L8.64
  makes every run of the app stack's program name its shape (intent 1-3, hunt 1, design 1):
  `make dev` passes `APP_COMPUTE=processes`, `make preview` and `make deploy` `lambdas`, and
  `appCompute` loses its `lambdas` default, so a hand-run `alchemy dev` or `deploy` names it
  too; before, a `processes` in the shell or the root `.env`, which Alchemy's CLI reads
  (`repos/alchemy/packages/alchemy/src/Util/ConfigProvider.ts:126-145`), would have made a
  deploy plan no Lambda. The StageCommand tests asserted the new `env` first, red 3 of 6.
  `reset` names none: a destroy builds the stack without its program
  (`repos/alchemy/packages/alchemy/src/Alchemist/Operations.ts:272-273`). L8.65 types
  `appsByCompute`'s `E` and `R` (rules, hard), a probe without `Region` red (TS2375). L8.66
  refuses another tree's `PORT_BASE` that is no port with `WorktreeEnvInvalidError` (hunt 2,
  `shown`), its test red first on the raw `ConfigError`. Rejected: a stage-kind guard in the
  stack, `processes` on a dev stage alone (intent 1), as `make dev` and `make preview` both run
  dev stages, so it cannot tell them apart, while the required variable covers both; `apiSettings`
  → `apiSettingValues` (rules, judgement), as the record and its `ConfigProvider` layer are
  one concept in the two spellings `naming.md` asks for, a camelCase constant and a PascalCase
  `Layer`, and a new word would name no new concept. The race of two `make worktree` runs is a
  Later line. `make check` green after each round.
- [D:ai] **The dev ports' rule sits in three places** (design 2, strong, `claimed`; rules,
  judgement; `scripts/worktree/worktree-setup.ts:7-10`, `Makefile:19`,
  `runtime/resources/process.resource.ts:71`): the main tree's base 3000 in the Makefile and in
  `WorktreeSetup`, the step of 10 between trees in `WorktreeSetup`, sized for the per-app offsets
  in `process.resource.ts`. A change to one, or an app at offset 10, gives two trees one port,
  and no test links them. Option A: a `DevPort` group in `kernel/config` beside `portBase`
  (`main`, `step`, `offset`, `build(base, app)`), tested alone, which `WorktreeSetup` and
  `AppProcesses` import, the Makefile keeping its number with a comment to the group; cost, a
  new kernel export read by two workspaces. Option B: `buildPortBase` takes the main tree's base
  from its `.env`, already read, and refuses a main `.env` without one; cost, the main tree must
  run `make setup` before its first `make worktree`, and the step stays apart from the offsets.
  Without either, the system loses nothing today: the numbers agree. Recommendation: A, with the
  first change to a port. Take A then?
- [D:ai] **The processes' database URL is built inside an effect, untested** (design 3, worth
  exploring, `claimed`; `runtime/resources/process.resource.ts:57-61`): host, port, user,
  password and `sslmode=require` form the URL in the secret's read. Option: a
  `DatabaseUrl.build({ host, port, username, password })` static, tested alone, the effect only
  reading the secret; cost, a new group for four lines, and the Lambdas' URL stays Alchemy's
  (`RDS.Connect`, `database.resource.ts:80`), so no second builder of ours exists to drift from.
  Recommendation: leave it until a second reader of the URL appears.
- [D:ai] **The Lambdas' composition sits in the stack** (design 4, speculative, `claimed`;
  `runtime/app.stack.ts:46`): `AppProcesses` has its own file, `AppFunctions` is written in the
  composition root. Option: move it beside `WorkerFunctions` in `functions/`; cost, a file for a
  unit one caller reads. Recommendation: leave it; only a third compute or a second stack reading
  it would pay for the move.
- [N:ai] The review of L8.68 (`f59b8d42df..096338ccec`, intent, rules). L8.69 fixes the four
  untrue statements (intent): a process's entry provides a kernel layer over the URL or name
  `AppProcesses` passes, not `S3BucketFromConfig`, which names the bucket from `RESOURCE_STAGE`
  (`kernel/aws/aws.client.ts:50-58`), a variable the stack never passes a process
  (`runtime/resources/process.resource.ts:90`); Alchemy's `process <queue>` span exists under
  `make preview` and a deploy alone (`repos/alchemy/packages/aws/src/internal/EventSourceBatch.ts:39`),
  as the dev worker's loop is `Effect.fnUntraced` (`packages/aws/queue/queue-receiver.ts:17`);
  the README's `runtime/` row names `dev/`; the models and token limits are the worker's
  settings, which the process reads too (`process.resource.ts:107`), which also answers the
  README alt-text finding (rules, judgement). Rejected: `observability.md:19` (rules, judgement),
  as `Command.Dev` mirrors the output (`repos/alchemy/packages/alchemy/src/Command/Dev.ts:66,215-241`)
  and "its terminal" is `make dev`'s, the clause's subject. Two restatements are Later lines.
- [A:ai] Owner, 2026-12-03, on the values of `APP_COMPUTE`, as `processes` and `lambdas` name
  today's implementation while the choice is where the apps run, on this machine or in the shape
  the cloud runs them (Lambda today, containers maybe later, on floci or AWS): "host | cloud". So
  `make dev` passes `host` (the apps as `Command.Dev` processes) and `make preview` and
  `make deploy` pass `cloud` (the Lambdas); no behaviour changes. `AppProcesses` and
  `AppFunctions` keep their names, as they name what they build.
- [N:ai] Owner, 2026-12-03, after L8.70: "host: AppProcesses, cloud: AppFunctions rename this
  too to reflect compute host and cloud and any other to reflect last changes". Every name of the
  split's two sides says `host` or `cloud`; prose saying what a side runs today stays:

  | Was | Becomes | Why |
  |---|---|---|
  | `AppProcesses` | `HostApps` | the apps the stack runs when `APP_COMPUTE` is `host` |
  | `AppFunctions` | `CloudApps` | the apps the stack runs when `APP_COMPUTE` is `cloud` |
  | `runtime/resources/process.resource.ts` | `runtime/resources/host.resource.ts` | its concern, the apps on the host |
  | `runtime/dev/` | `runtime/host/` | the host side's entries, beside the cloud side's `functions/` |
  | `<app>.dev.ts` (naming row `.dev`) | `<app>.host.ts` (row `.host`) | the suffix names the side, as `.function` names the Lambda |
  | `ApiDev`, `WebDev`, `WorkerDev` | `ApiHost`, `WebHost`, `WorkerHost` | each entry's layer, after its file as `ApiFunction` is |
  | `Command.Dev` ids `api-process`, `web-process`, `worker-process` | `api-host`, `web-host`, `worker-host` | distinct from the Lambdas' `api` and `web`; only replaces a stage's local `Command.Dev` rows, whose delete is `Effect.void` (`repos/alchemy/packages/alchemy/src/Command/Dev.ts`) |
  | `runtime/dev/` in `biome-imports.grit`'s `/postgres` exception (L8.54) | `runtime/host/` | follows the folder |

  Kept: `make dev`, `make preview`, `make deploy` and `StageCommand.buildDev`, a command's name;
  Alchemy's `Command.Dev`, its API; the Lambda classes, `runtime/functions/` and `.function`,
  as they are Lambdas; `buildCommand`, `portOffset`, `flociClientEnv`, which name no side;
  prose such as "the apps as `bun --watch` processes" or "as Lambdas", which says what a side
  runs today; dated Notes, which stay as written.
- [N:ai] Owner, 2026-12-03: under `make dev` the web itself rebuilds and reloads its client on a
  save, through Effect 4.2.0's Vite plugin `effect/ui/html/HtmlServerVite`; the cloud keeps the
  Lambda's build. Files: add `apps/web/vite.config.ts`, `apps/web/index.html`, the plugin's server
  entry in `apps/web/server/`, a `PageDocument` service there (the document the page is filled
  into: Vite's `index.html` under `make dev`, the template that loads `/client.js` in the Lambda)
  and `vite` in the `tools` catalog as the web's devDependency; change `apps/web/layer.ts`,
  `apps/web/app/web-page.ts`, their test, `runtime/resources/host.resource.ts` (the web's
  `Command.Dev` runs `vite` in `apps/web`); delete `runtime/host/web.host.ts` and
  `packages/bundle/` with its export, tests and docs.
- [N:ai] L8.73-L8.75, the web's dev server (`HtmlServerVite`). Runs under `make dev`
  (`PORT_BASE=3010`, `HTTPS_PROXY=http://127.0.0.1:9`): the plan updated `api-host`, `web-host`
  and `worker-host` in place, "Done: 3 succeeded"; `GET http://localhost:3011/` 200 with the page,
  its state script and `<meta name="api-url" content="http://localhost:3010" />`; in headless
  Chrome the panel showed "API status: ok". Saves, from the write to the new text in the open
  page, one reload each (CDP `Page.frameNavigated`):

  | Saved file | Runs, ms |
  |---|---|
  | `app/main.ts` (client) | 1743, 88, 71; again 450, 76, 189 |
  | `features/health/health-panel.ts` (both) | 137, 175, 135 |
  | `layer.ts` (server only) | 151, 147, 151 |

  Without `reloadOnServerSave` a save of `layer.ts` showed nothing within 20 s (a hand run of
  `vite`, L8.74). One `effect` on each side: the server's census listed no module of `effect`
  among the 12 Vite transforms, and the browser's optimized entries (`effect.js`, `effect_ui.js`,
  `effect_http.js`, …) all import the one chunk `Schema-dtgOVDOG.js`. The two-bundlers `[D:ai]`
  stays: Vite serves the dev client from the sources, `alchemy/Bundle` builds the Lambda's; the
  `[D:ai]` of a build between `/client.js` and `/reload` ends with `packages/bundle`.
  `make preview` (same proxy) planned "5 to update, 1 binding changes", "Done: 5 succeeded"; the web
  Lambda's `GET /` 200 `text/html`, its script `/client.js` and the api's `<meta>`, and
  `GET /client.js` 200 `text/javascript`, 432222 bytes; stopped by its `alchemy dev`'s PID, the
  stage left up, no process left on 3010 or 3011.
- [N:ai] The review of L8.73-L8.75 (`8b7ff2de9b..4eac4a2f6a`; intent, hunt, rules, design).
  Fixed: L8.76 logs each response of the dev page, a failed render's cause included (hunt,
  `shown`: the plugin builds its handler with `disableLogger: true`, `HtmlServerVite.ts:334`);
  L8.77 runs `vite` with `--strictPort --host` (intent and hunt: it bound `[::1]` alone and moved
  to the next port when its own was taken); L8.78 gives `ClientBundle.code` as a string (design
  1: the `Effect` served only the deleted host and a test); L8.79 names in `PageDocument`'s doc
  the copy of `index.html` it holds (intent, hunt). Runs under `make dev` (`PORT_BASE=3010`,
  `HTTPS_PROXY=http://127.0.0.1:9`), after L8.79: `GET /` 200 `text/html` on both
  `localhost:3011` and `127.0.0.1:3011`, `lsof` `*:3011`, the page with its state script and the
  api's `<meta>`, and Vite's output the line "Sent HTTP response", `"http.status": 200`; in
  headless Chrome "API status: ok". Saves, from the write to the new content in the open page,
  each run a reload:

  | Saved file | Shown | Runs, ms |
  |---|---|---|
  | `packages/ui/ui-class-name.ts` (the panel's class) | `.health.probe-ui` | 337, 73, 173 |
  | `apps/web/index.html` (its title) | `document.title` | 59, 149, 154 |
  | `apps/web/layer.ts` (server only, a `<meta>`) | `meta[name=probe]` | 61, 146, 42 |

  Each file restored after its runs; the tree clean. `make preview` (same proxy) planned "4 to
  update", "Done: 4 succeeded"; the web Lambda's `GET /` 200 `text/html` with `/client.js` and the
  api's `<meta>`, `GET /client.js` 200 `text/javascript`, 432222 bytes; both stopped by their
  `alchemy dev`'s PID, the preview stage left up, nothing on 3010 or 3011, no Vite, Alchemy or
  Chrome process left. One `effect` on the server: not re-run by me; the intent review read it
  from `HtmlServerVite.ts:70-78` and the hunt saw one `?v=` hash for all of `effect` in the
  client's graph.
  Rejected: the `tooling.md` probe for the removed `./bundle` export (rules, judgement), as the
  range adds no ban: it deletes the module with its export, so no guard exists to see red;
  `runtime/CLAUDE.md` at 40 lines (rules, judgement), no violation, and `make doc-lint` holds the
  limit. The `apps/CLAUDE.md` narration (rules), the plugin's missing browser reload (design 4)
  and the page meta's builder in `web-page.ts` (design 5) are Later lines. L8.77's `Decision:`
  says `--host 127.0.0.1` "would refuse `localhost` where it resolves to `::1` first": not run, I
  assume it from the probe's `[::1]`-only bind, and a client that falls back to IPv4 would not
  be refused.
- [D:ai] **The page's shell is written twice** (design 2, strong, `claimed`; intent and hunt,
  `claimed`; `apps/web/server/page-document.ts:12`, `apps/web/index.html:9`): Vite fills
  `index.html`, the Lambda the template of `PageDocument.layerClientBundle`, which differ only in
  the script's `src`; a title or a meta changed in one differs quietly between `make dev` and the
  Lambda, a root id fails in the dev browser alone ("#root … missing"). Option A, one shell: the
  Lambda serves its bundle at `/app/main.ts`, the dev script's path, and fills `index.html` read
  as text; cost, the cloud side the owner kept changes, and `index.html` must reach both the
  Lambda's bundle (an import attribute `alchemy/Bundle` may not take, not run) and the module
  graph `vite` loads for `server/main.ts`, which would read it as a module. Option B, a unit test
  that fills `index.html` and the Lambda's template and compares them but for the script; cost, a
  test of two files' agreement, a guard the owner keeps out of test code. Without either, the
  system loses nothing while the two stay equal; L8.79 names the copy in the doc.
  Recommendation: neither now; A when the shell next changes. Leave it then?
  Done in L8.92, A by the owner's word of 2026-12-03: `index.html` is the one shell, filled
  under `vite dev` and, as `vite build` rewrote it, inside the Lambda's built server entry;
  `PageDocument.layerClientBundle` is gone.
- [D:ai] **`PageRoute` reads its document from a service no root chooses** (design 3, worth
  exploring; `apps/web/layer.ts:16`): `WebApp` provides `PageDocument.layerClientBundle` itself,
  `server/main.ts` the other, while effect/ui's `layerHttp` takes `document` as an option
  (`HtmlServerHttp.ts:147`). Option: `layerPageRoute(document)`, a function of the document;
  cost, `PageRoute` changes from a layer to a function and the test builds it so. Without it,
  nothing is lost: two roots give the service, as L8.73's `Decision:` chose. Recommendation:
  keep the service.
  Done in L8.93, the option by the owner's word of 2026-12-03: `layerPageRoute({ document })`,
  `PageDocument` gone; the route stays our own over `renderToHtml`, as `layerHttp` takes a routed
  root and builds its services once, while the page reads `API_URL` per request.
  Since L8.97 the pages are `layerHttp`'s, `layerWebPages({ document })`, `API_URL` read once
  when their layer is built, on the built handler's first request.
- [N:ai] Owner, 2026-12-03: the stack loads no Lambda file under host, so a save under `make dev`
  no longer re-plans it. Before: importing `runtime/app.stack.ts` loads 140 project files, among
  them 8 of `runtime/functions/`, 16 of `apps/` and 52 of `application/` (a probe over Alchemy's
  `trackBunImports`), as the stack and `host.resource.ts` import the Lambdas' files and
  `queue.resource.ts` imports `application/chat`. Files: add `runtime/settings/api.settings.ts`
  and `runtime/settings/worker.settings.ts` (a new `.settings` row in `naming.md`), and
  `runtime/resources/chat-queue.resource.ts`, which `ChatQueuesFromBindings` moves to; change
  `runtime/app.stack.ts` (`CloudApps` imports the Lambdas' files when it runs),
  `runtime/resources/host.resource.ts`, `runtime/resources/queue.resource.ts`,
  `runtime/functions/api.function.ts`, `runtime/functions/worker/worker.init.ts`, and
  `runtime/CLAUDE.md`, `naming.md`, `architecture.md`, `aws.md` where they say what holds these.
- [N:ai] L8.82-L8.84, the stack's load under host. L8.82 moves the settings to
  `runtime/settings/<app>.settings.ts` (`.settings` joins the `.function` row of `naming.md`,
  which sits at its 80 lines); L8.83 moves `ChatQueuesFromBindings` to
  `runtime/resources/chat-queue.resource.ts`; L8.84 has `CloudApps` import the three Lambdas'
  files through `import()` when it runs, as Alchemy's docs and examples show no lazy Lambda class,
  and a path-`main` Lambda (`examples/dev-stress/alchemy.run.ts:44`, a Cloudflare Worker) would
  drop the classes and inits. The probe then loads 60 project files, none under `apps/`,
  `application/` or `runtime/functions/`. Under `make dev` (`PORT_BASE=3010`,
  `HTTPS_PROXY=http://127.0.0.1:9`), after L8.83 with L8.84's change: a save of
  `apps/api/chat/chat.handler.ts` logged `[api-host] Listening on http://[::]:3010`, of
  `apps/web/app/main.ts` `[vite] (client) page reload app/main.ts`, of
  `apps/worker/chat/chat.handler.ts` with a `console.log` at its top
  `[worker-host] probe: worker module loaded`, each with no "Reloading stack" in the 8 s after;
  a save of `runtime/app.stack.ts` logged "Reloading stack: changed runtime/app.stack.ts",
  "Plan ready (1.5s)", "Plan: no changes". Each file restored, `alchemy dev` stopped by its PID,
  nothing on 3010 or 3011. `make preview` (same proxy): "Plan: 5 to update, 1 binding changes",
  "Done: 5 succeeded (4.3s)"; the web Lambda's `GET /` 200 `text/html` and the api's `/health`
  `{"status":"ok"}`, by `curl --cacert ~/.floci/ca.pem`; stopped by its PID, the stage left up.
  Not shown: a save under `make dev` before L8.84, to compare (the probe's 140 files stand for it).
- [N:ai] Review of L8.81-L8.85 (intent, hunt, rules, design), fixed in L8.86-L8.88. L8.86: the
  database's resource took `migrationsFolder` from the `kernel/data` barrel, which loads every
  store, so a save of a table or repository still planned the stack again; the kernel exports the
  folder alone as `@app-template/kernel/data/migrations` (Biome still refuses it in a module's
  services: probed in `chat.service.ts` and `ask-chat.service.ts`). L8.87: `CloudApps` moves into
  `runtime/resources/cloud.resource.ts`, which the stack imports when it runs the Lambdas, in
  place of three `import()` named by their place in a tuple (design 1); the `runtime/CLAUDE.md`
  line names no local constant (rules 2). L8.88: `README.md` and `.env.example` pointed to the
  old settings' place; the folder map of `runtime/CLAUDE.md` names `settings/` (rules 1). The
  probe of Bun's `require.cache` after importing `runtime/app.stack.ts` with `APP_COMPUTE=host`:
  60 project files before L8.86, 30 after L8.87 (`kernel/aws`, `kernel/config`,
  `data-migrations.ts`, `packages/aws`, `packages/schema`, `runtime/` but `functions/`), none under
  `apps/`, `application/` or `runtime/functions/`. Under `make dev` (`PORT_BASE=3010`,
  `HTTPS_PROXY=http://127.0.0.1:9`) at L8.88: a save of `apps/api/chat/chat.handler.ts` logged
  `[api-host] Listening on http://[::]:3010`; of `apps/web/app/main.ts`, after a `GET /` and a
  `GET /app/main.ts` loaded it into Vite's graph, `[vite] (client) page reload app/main.ts`; of
  `apps/worker/chat/chat.handler.ts` with a `console.log` `[worker-host] probe: worker module
  loaded`; of `kernel/data/chat/run.repository.ts` `[api-host] Listening …`; each with no
  "Reloading stack" in the 8 s after. A save of `runtime/app.stack.ts` logged "Reloading stack:
  changed runtime/app.stack.ts", "Plan ready (1.6s)", "Plan: no changes". Each file restored by
  `git restore`, `alchemy dev` stopped by its PID with SIGINT, nothing on 3010 or 3011.
  `make preview` (same proxy): "Plan: 5 to update, 1 binding changes", "Done: 5 succeeded
  (4.6s)"; the web Lambda's `GET /` 200 `text/html`, the api's `/health` `{"status":"ok"}`, by
  `curl --cacert ~/.floci/ca.pem`; stopped by its PID, the stage left up.
- [N:ai] The rest of that review. No test and no Biome ban hold "the stack loads no Lambda and
  no app under host" (intent 4, hunt 3): a module-graph test is test code the owner keeps out
  (decisions.md › Guards are configuration), and a ban in Biome's `noRestrictedImports` on the
  stack's files would have to admit the one dynamic import and `chat-queue.resource.ts`, an
  exception per file for a cost of a 1.6 s noop plan; the `runtime/CLAUDE.md` line and the probe
  hold it until a review misses one. Rejected: `Effect.tryPromise` with a named error around the
  `import()` (hunt 2): a Lambda's file that fails to load is a defect either way, and before L8.84
  it crashed the stack at load the same, untyped. Later: one function for the settings' layer
  (design 2); `chat-queue.resource.ts` as a `.binding` role (design 3, speculative: leave it until
  a second such file).
- [N:ai] Owner, 2026-12-03, decisions taken in chat: "Everything should go from effect ui" and
  "cloud build effect ui, host no": the web Lambda serves effect/ui's `vite build` (server entry
  through `serverOutDir`, `layerHttp(..., { document })`, one shell, `index.html`); under host
  `vite dev`, no build. This replaces "the Lambda's cloud build does not change" and settles both
  `[D:ai]` of the dev web's review (one shell; the document an option of `layerHttp`). The
  `production` condition (Q17) and the two bundlers' `[D:ai]` end with it; the browser's source
  map (Q18) comes from `vite build`. "1-6 ok": a stale `<name>` link to another tree is refused;
  `StageName` and its rule move to `stage.model.ts`; git's argv and parsing go to a `GitClient`;
  floci's image check stays in `WorktreeService` (the move had no second caller); `StageService`
  and `StageCommand` stay. Open: the other `[D:ai]` (SQS mapping, `kernel/postgres` under host,
  two receive loops, `DevPort`). The build-number reload's `[D:ai]` ended with `packages/bundle`.
- [N:ai] Owner, 2026-12-03, the apps' wiring: "alchemy build resources and provide them to api,
  worker. worker build events and provide to api how to send it", "like api worker output
  requirements which we fill by alchemy": the api and the worker state what they need as services
  in their layers' requirements (the worker owning each event's Schema and the service that sends
  it, which the api requires); `runtime/` fills them from Alchemy's resources and bindings. A
  research (opus and fable, then a check) reads whether Alchemy's bindings run in a host process
  too; its answer shapes the piece, and `kernel/postgres` under host goes with it.
- [N:ai] The web's cloud build from effect/ui, before building. Add
  `runtime/functions/web-server.ts`, the stand-in for the built server entry that the plan imports.
  Change `apps/web/layer.ts` (`PageRoute` and its `PageDocument` give way to the page filled into a
  `document` option), `apps/web/server/main.ts` (that option from `virtual:effect/ui/document`),
  `apps/web/vite.config.ts` (`serverOutDir`; the client to `dist/client`), `apps/web/app/web-page.ts`
  and its test, `runtime/functions/web.function.ts`, the two `package.json`, and the docs that say
  how the web is built. Delete `apps/web/server/page-document.ts`, `apps/web/server/client-bundle.ts`
  and `runtime/functions/web-client-bundle.ts`. The Lambda gets the build from its own bundler: a
  plugin of the web `WebFunction`'s build runs `vite build` in `apps/web` when Alchemy bundles the
  Lambda (the cloud path alone: under host the stack yields no Lambda), resolves the stand-in to
  `dist/server/index.js` and emits `dist/client`'s files but `index.html` into the zip under
  `client/`; the init serves those files first (`HttpStaticServer`) and passes the rest to the
  built `handler` (`HttpEffect.fromWebHandler`), as `HtmlServerVite.ts:31-33` asks of a host (the
  handler itself serves no file). Not Alchemy's `Command.Build`: the `WebFunction` bundles at the
  plan's diff (`WebFunction.ts:1136`), before an apply would run the build, and its class props
  cannot take the build's output; not `AWS.Website.Vite` or `SsrSite`: S3 and CloudFront, through
  `@alchemy.run/frontend-frameworks`, which the repo does not install.
- [N:ai] L8.91-L8.94, the web's cloud build from effect/ui. L8.92: the web Lambda ships
  `vite build` (`serverOutDir: 'dist/server'`, the client to `dist/client`), run by its bundle's
  plugin, the built entry in place of `runtime/functions/web-server.ts`, the client's files but
  `index.html` under `client/` in the zip, served first by `HttpStaticServer`, the rest by the
  entry's `handler` through `HttpEffect.fromWebHandler`; `ClientBundle`, the second shell and
  `web-client-bundle.ts` go, and `runtime/` no longer depends on `@app-template/web`. L8.93:
  `layerPageRoute({ document })` in place of `PageRoute` and `PageDocument`. L8.94: the dev log
  keyed on `import.meta.hot`, as `make dev`'s Vite runs with `NODE_ENV=production` (`ps eww`), so
  `import.meta.env.DEV` was false and the page's responses went unlogged. Facts checked:
  `HtmlServerVite.ts:28-34` emits `index.js` with `handler` and `dispose` and a declaration, and
  the host serves the client's files, not the handler (the brief said the handler does);
  `:472-478` refuses `--watch`; `:525` imports the built entry to read `prerender`, so the entry
  exports `prerender = []`, which ends Rolldown's `IMPORT_IS_UNDEFINED` warnings;
  `HtmlServerHttp.ts:119,147` `layerHttp(component, { routes, document, … })` over a root with
  a `route` prop, its services built once (`:59-66`). Alchemy's Lambda bundle: `sourcemap` true by
  default, `--enable-source-maps` (`FunctionBundle.ts:165,228`); every file past the entry goes
  into the zip (`:259-262`), so the emitted assets ship. `WebFunction` has no floci watcher, so
  `vite build` runs at each plan that bundles the web, never under host.
  Runs, each with `HTTPS_PROXY=http://127.0.0.1:9`, at L8.94. `make dev` (`PORT_BASE=3010`):
  "Done: 3 succeeded (5.0s)", no `apps/web/dist` written; `GET http://localhost:3011/` 200
  `text/html` with `<script type="module" src="/app/main.ts">`, the state script and
  `<meta name="api-url" content="http://localhost:3010" />`; Vite's output "Sent HTTP response",
  `"http.status": 200`; headless Chrome (CDP) "API status: ok", no exception. `make preview`:
  "Plan: 4 to update" (the web and the three workers), "[web] updated (local) (2.7s)", "Done: 4
  succeeded (4.4s)"; the web's `GET /` 200 `text/html` with
  `<script type="module" crossorigin src="/assets/index-HDUA5LHx.js">`, the state and the api's
  `<meta>`; `GET /assets/index-HDUA5LHx.js` 200 `text/javascript; charset=utf-8`, 395841 bytes;
  `GET /index.html` and `/nowhere` 404 (at L8.92); the api's `/health` `{"status":"ok"}`, all by
  `curl --cacert ~/.floci/ca.pem`; headless Chrome on the web's URL "API status: ok". Both
  stopped by their `alchemy dev`'s PID with SIGINT, the preview stage left up, nothing on 3010 or
  3011, no Vite, Alchemy or Chrome process left.

  | | Before (L8.90) | After (L8.94) |
  |---|---|---|
  | the client's build | `alchemy/Bundle` of `app/main.ts`: 369, 365, 380 ms (a probe of the plugin's call) | `vite build`, client and server: 0.65, 0.46, 0.47 s (`time`) |
  | `index.js` | 1681116 bytes | 958427 |
  | `index.js.map` | 8097437 | 7267069 |
  | the client in the zip | inside `index.js` (432218 characters) | `client/assets/index-HDUA5LHx.js`, 395841 |
  | the zip, `zip -9` of the bundle's folder | 2353483 | 2075165 |

  The zip sizes are `zip -9` of `.alchemy/bundles/…-preview-web/`, not the archive Alchemy
  uploads, which I did not read; the before is that folder as a preview at 11:50 left it, with the
  tree clean at L8.90, which I assume built it. Not shown: one log line per page response in floci's logs (a
  local call of the built `handler` logged one); a save under `apps/web` under `make preview`.
  Deviation: the route is ours over `renderToHtml`, not `layerHttp` (L8.93's `Decision:`).
- [N:ai] Review of L8.91-L8.95 (intent, hunt, rules, design), fixed in L8.96-L8.98. L8.96: the
  web's `exports`, `runtime/tsconfig.json`'s reference to `apps/web` and the guard's admission of
  `@app-template/web` in `runtime/` go (design 3, rules 2 and 5); a probe `import
  '@app-template/web'` in `runtime/` is refused by `bunx biome check` ("runtime imports no
  workspace but packages/*, … the entries of the api and the worker"), reverted; decisions.md ›
  One kernel says `runtime/` reads the web's build by path, its folders named in both files
  (intent 3). L8.97: the pages are effect/ui's `layerHttp(WebPage, { routes: WebRoute, document
  })` in `apps/web/server/web-pages.ts` (`layerWebPages`), `API_URL` read when the layer is
  built, which the built handler does on its first request (`HtmlServerVite.ts:333`), and with
  an empty `prerender` `vite build` never calls the handler (`:537`); `WebPage` takes `{ route }`,
  the client hydrates with `Router.props(WebRoute)` under `BrowserRouter.layer`;
  `apps/web/layer.ts` goes (intent 1, design 1, rules 1). The brief's "layerHttp" now holds, so
  L8.95's deviation ends.
  Runs at L8.97, each with `HTTPS_PROXY=http://127.0.0.1:9`. `make dev`: "Plan: 3 to update";
  `GET http://localhost:3011/` 200 with the page, the state script and `<meta name="api-url"
  content="http://localhost:3010" />`, `GET /nowhere` 404; headless Chrome (CDP) "API status:
  ok"; `apps/web/dist` untouched (its files dated 12:30, `make dev` from 12:37). `make preview`:
  "Plan: 4 to update", "[web] updated (local) (2.7s)", "Done: 4 succeeded (4.4s)", `dist`
  rewritten at 12:39:41; the web's `GET /` 200 `text/html` with `<script type="module"
  crossorigin src="/assets/index-C560n8Z3.js">`, the state and the api's `<meta>`; `GET
  /assets/index-C560n8Z3.js` 200 `text/javascript; charset=utf-8`, 443519 bytes; `/nowhere` 404;
  the api's `/health` `{"status":"ok"}`, all by `curl --cacert ~/.floci/ca.pem`; headless Chrome
  on the web's URL (`--ignore-certificate-errors`) "API status: ok". Both stopped by their
  `alchemy dev`'s PID with SIGINT, the preview stage left up, nothing on 3010 or 3011, no Vite,
  Alchemy or Chrome process left. `vite build` in `apps/web` by `time`: 0.76, 0.48, 0.48 s.
  The archive, by Alchemy's own `zipCode` (`alchemy/src/Util/zip.ts:19`) over the bundle's folder
  as `FunctionBundle.ts:255-294` builds it (`index.js` as `index.mjs`, the map kept, as
  `uploadSourceMap` defaults to true at `:166`, the client's files): 2154290 bytes at L8.95 (the
  folder the hunt's preview left at 12:30), 2227158 at L8.97, `index.js` 983 kB and the client's
  script 443519 bytes, up from 395841 with `BrowserRouter`. floci lists no `web-function` in
  `ListFunctions`, so its stored `CodeSize` was not read; the L8.90 archive was not rebuilt, so
  L8.94's `zip -9` table stays the only before. That listing printed the workers' environment,
  a key among it, which I neither used nor kept; I read names and sizes alone after.
- [N:ai] The rest of that review. Rejected: the `vite build` step and the client's files as
  inline steps (rules 3): a Rolldown hook is a promise, not an Effect flow, and each step's doc
  says what a lambda would not; the plugin's doc's "and" (rules 4): one purpose, shipping the
  web's build in the Lambda's bundle, over the hooks Rolldown's protocol splits it into;
  `layerHttp` in `apps/CLAUDE.md` (rules 6): a library API, a stable anchor. `POST` to a client
  file answered with the file (hunt 2): the bytes are public on `GET`, so nothing is lost; it
  joins the routing's test below. Later: `Cache-Control` (hunt 1); the folders spelled twice and
  a stale `dist` (hunt 3, design 4); the meta through `HtmlHead.meta` (design 2) joins the
  `buildApiUrlMeta` line. The server's source map (hunt 4) is its own open Later line.
- [D:ai] **The web Lambda's routing has no test** (intent 2, `claimed`; hunt 2, shown;
  `runtime/functions/web.function.ts:94-102`): client files first, `index.html` left out,
  `RouteNotFound` to the built handler, shown by the preview's curls alone. Cases a test would
  pin: `POST /assets/<file>` answers the file (curl); a stat error other than NotFound, as
  `GET /assets/<file>.js/x` (ENOTDIR), a 500 where the page's 404 is meant (claimed). Option A:
  `webInit` becomes a function of the client's folder and the handler, tested over a temporary
  folder and a stub handler; cost, a signature beside Alchemy's init and test code for a
  three-line composition. Option B: leave it to the preview's runs. Without A the system loses
  nothing it does today; a regression shows only on a `make preview`. Recommendation: B until
  the routing grows a branch (a cache header, a method filter). Leave it then?
- [N:ai] Owner, 2026-12-03, after two researches (Alchemy's own pattern: `sqs.mdx:61-67`,
  `layers.mdx:14-18`, `examples/aws-lambda/src/JobStorage.ts:25-51`, the smoke test's api and
  worker over one queue, `integration-tests/test/AWS/Smoke/fixtures/serverless-resources.ts`):
  "Yes, allow it" — Alchemy in the apps and modules. A queue is declared once, `AWS.SQS.Queue`
  beside its event's Schema in a module both the api and the worker import; the cloud layers
  that fill the apps' requirements from bindings sit beside the apps; our SQS factories in
  `packages/aws/queue` and `kernel/aws` go, and "One kernel", "Clients from the context" and
  `architecture.md` › what may import what are rewritten. Ours stays: the event's Schema and the
  handler per event (Alchemy's body is a string, its handler takes the batch), `kernel/data`,
  `packages/db`, the config. `make dev` stays on host processes (measured today: a save ready in
  0.3 s under host, 7.6-8.4 s under `make preview`'s Lambdas in floci), filled under host by
  small layers over the Alchemy resource's address in `runtime/host/`. Also, a loss of stored
  data never deferred: `QueueWorker` acknowledges every record whatever its handler did
  (`packages/aws/queue/queue-worker.ts:25-28,50-60`), so a failed event is neither retried nor
  dead-lettered; it returns `batchItemFailures` first, as its own piece.
- [N:ai] L8.100: `QueueWorker`'s `consume` answers SQS's partial-batch response, a record listed
  in `batchItemFailures` when its body does not decode or a handler fails or dies (a handler's
  error channel widened from `never` to `unknown`), after every handler ran; its logs carry
  `queue`. `QueueReceiver.poll` deletes all but the listed. The Lambda path needs no change:
  Alchemy's `EventSourceMapping` defaults `FunctionResponseTypes` to `ReportBatchItemFailures`
  for SQS (`runtime/node_modules/@alchemy.run/aws/src/Lambda/EventSourceMapping.ts:561-565`).
  Runs: the unit tests red, 4 of 7, before the change, 7 of 7 after; the receiver's new e2e,
  a message reported failed once and received again, timed out at 30 s before and passes
  after; `make check` 334 unit and 88 e2e tests. `make preview` (`HTTPS_PROXY` dead): "Plan: 3
  to update", the three workers, each `<queue>-EventSource` `noop`, "Done: 3 succeeded (4.4s)";
  floci's `ListEventSourceMappings` lists the three with `FunctionResponseTypes:
  ["ReportBatchItemFailures"]`, `BatchSize: 1`. A body `{"probe":"L8.100 undecodable"}` sent
  to the preview's `chat-initialized` at 10:50:47 UTC: the Lambda logged `queue message does
  not decode` once, with `queue: chat-initialized` and the `SchemaError`, the message stayed
  in flight (`ApproximateNumberOfMessagesNotVisible` 1), and floci's poller invoked the Lambda
  again at 11:05:48, 900 s later, which logged it again. Not shown: its move to the dead-letter
  queue after the third receive (another 15 to 30 min); the probe is left in that queue's
  path. Preview stopped by its PID with SIGINT, the stage left up.
- [N:ai] Owner, 2026-12-03, "ok" to: "The Anthropic key sits in the worker Lambdas' environment
  as plain text; on AWS anyone with lambda:GetFunctionConfiguration reads it. Move it to Secrets
  Manager: the stack creates the secret, the Lambda reads it when it runs, as it already reads
  the database's password." Before the change floci's `GetFunctionConfiguration` of each of the
  preview's three worker Lambdas listed `ANTHROPIC_API_KEY` among its environment's keys (key
  names alone printed). No other secret reaches a Lambda's environment so: of the two
  `Config.Redacted` in `kernel/config/config.ts`, `DATABASE_URL` is read by the host's processes
  alone, the Lambdas reading the database's password through `RDS.Connect`.
- [N:ai] L8.103: the cloud path creates the secret `anthropic-api-key` from the deployer's key;
  the worker Lambdas read it over a `GetSecretValue` binding once per environment and hand it to
  the assistant as `ANTHROPIC_API_KEY` through a `ConfigProvider` below Alchemy's config hook
  (`runtime/resources/anthropic.resource.ts`). `make dev` keeps the key from `.env`. Runs, with
  `HTTPS_PROXY` dead: `make preview`, "Plan: 1 to create, 3 to update, 3 binding changes",
  `[anthropic-api-key] create`, each worker `update` with its
  `Allow(<queue>-worker, AWS.SecretsManager.GetSecretValue(anthropic-api-key))` `create`; that
  first run still bound the key, as Effect's `ConfigProvider` takes the deploy's empty
  placeholder as missing and fell through to the hook; with `preserveEmptyStrings` the next plan,
  "Plan: 3 to update", "Done: 3 succeeded", left the three workers' environment keys (names
  alone printed) without `ANTHROPIC_API_KEY`, with `anthropic_api_key_secretArn`. A
  `UserMessageCreated` of fresh ids sent to the preview's `user-message-created` at 11:23:16 UTC:
  its Lambda's init built the assistant and the handler logged `reply skipped: no active Run for
  the event's message, chat and user` with `queue: user-message-created`. Not shown: a call
  reaching Anthropic and failing to connect, as `HTTPS_PROXY` is not in the Lambda's environment
  and a real reply would call Anthropic with the key. `make dev`: "Done: 3 succeeded", the
  `worker-host` updated and its process running. Both stopped by their `alchemy dev` PID with
  SIGINT; ports 3010 and 3011 free, the preview stage left up.
- [N:ai] The review of L8.103-L8.104 (`7f45b0e768..2db26c1063`, intent, hunt, rules). The
  owner's "ok" to the key's move is L8.104's `[N:ai]` above, not written again. Fixed: L8.105
  (hunt 2) deletes the `SecretString = ''` default, so a secret with no value fails the init on
  the missing `ANTHROPIC_API_KEY` rather than calling Anthropic with an empty key (claimed, not
  run: it needs the stage's secret emptied); L8.106 (intent 3) puts "stop" back in
  `runtime/CLAUDE.md`'s safety line; L8.107 (hunt 1) says in `aws.md` that Alchemy's state holds
  the key as plain text; L8.108 (intent 5, rules 3) names the preview's missing-key defect in
  `tooling.md`; L8.109 (hunt 3, intent 2) names the order the worker Lambdas need where their
  registry is declared. Rejected: intent 4, the "How it runs" pointer, as `runtime/CLAUDE.md`
  links `aws.md › The local stand-in` from two bullets still. Later: rules 1-2.
- [N:ai] Intent 1, the proof the brief asked for, run on the preview stage with `HTTPS_PROXY`
  dead and an uncommitted probe in `kernel/llm/llm.client.ts` (the client's `apiUrl`
  `http://127.0.0.1:9`, and a log of whether the key read is non-empty, no value), reverted
  after. `make preview`: "Plan: 3 to update", the three workers `update`, "Done: 3 succeeded";
  floci's `GetFunction` code of two workers held the probe's URL. Floci's
  `GetFunctionConfiguration` of the three workers, the environment's key names alone (`jq
  keys`): `anthropic_api_key_secretArn` among them, no `ANTHROPIC_API_KEY`. Through the api's
  URL, `POST /identity` 201, `POST /chats` 201, `POST /chats/<id>/messages` 202 at 11:51:40 UTC.
  The `user-message-created` and `chat-initialized` Lambdas' logs: `PROBE key non-empty` `true`
  at init, then `reply failed` and `title skipped: the assistant failed`, each an `LlmError`
  over `AnthropicClient.createMessage: Transport` "A network error occurred. (POST
  http://127.0.0.1:9/v1/messages?beta=true)"; the message's run listed `failed`. So the key
  read from the secret reached the client, which sent the request; no missing-key error. After
  the revert floci's code of the `user-message-created` worker held no probe. `make dev`:
  "Done: 3 succeeded", `worker-host` updated and `bun --watch runtime/host/worker.host.ts`
  running. Both stopped by their `alchemy dev` PID with SIGINT; ports 3010 and 3011 free, no
  process left, the preview stage left up with the probe's chat in its database.
- [D:ai] **Alchemy's state holds Anthropic's key as plain text** (hunt 1, shown on the preview
  stage; claimed for a deploy; `runtime/resources/anthropic.resource.ts:13-24`): the secret's
  value is a prop, and Alchemy writes a `Redacted` prop to state under `__redacted__`
  (`repos/alchemy/packages/alchemy/src/State/StateEncoding.ts:11`), so whoever reads the
  `AWS.state()` store of a deploy reads the key; before L8.103 I assume the worker Lambdas'
  state held it too, through their environment. L8.107 states it in `aws.md`. Option A: the
  stack creates the secret with no value, and a script outside Alchemy puts it once
  (`PutSecretValue` from the deployer's `.env`); cost, one more step per stage, and a fresh
  stage's workers fail their init until it runs. Option B: `Secret.lookup` of a secret the
  operator creates by hand; cost, a manual step per stage and a stage that plans only once it
  exists. Option C: keep it and restrict the state store's read to deployers, who hold the key
  anyway; cost, the state store becomes a secret's holder. Without A or B the system loses
  nothing it does today. Recommendation: C until a deploy has readers of state who must not
  hold the key, then A. Keep it so?
- [D:ai] **No check holds the key out of the worker Lambdas' environment** (intent 2, claimed;
  hunt 3, claimed; `runtime/resources/cloud.resource.ts:15`): only the order of `CloudApps`'s
  yields keeps it out, now named at the registry (L8.109). Option A: an e2e test that plans the
  cloud stack on floci and asserts the workers' environment key names leave out
  `ANTHROPIC_API_KEY`; cost, a new kind of test that builds every Lambda, the web's `vite build`
  among them, on each `make test-e2e`. Option B: the preview's runs, as now. Without A the
  system loses nothing it does today; a regression shows only when a preview lists the keys.
  Recommendation: B, as one place yields the workers. Leave it then?
- [N:ai] Owner, 2026-12-03: "update alchemy to latest" (npm's latest, `2.0.0-beta.88`), "use
  Effect UI", "all runs before you could drop", and the plan: `make dev` runs the api, the worker
  and the web as `Command.Dev` ("on dev web also on command.dev, on preview everything in
  cloud"); `make preview` runs plain `alchemy dev`, the Lambdas in floci and the web on
  `AWS.Website.EffectUI` under `Alchemy.remote()`; `make deploy` the same on AWS.
- [N:ai] Piece U, the upgrade: the `alchemy` catalog to `2.0.0-beta.88`, `@distilled.cloud/aws`
  to `1.0.0-rc.23`, `@alchemy.run/frontend-frameworks@2.0.0-beta.88` a dev dependency of
  `apps/web`. The first `make dev` on it recreated the shared container, as beta.88 pins
  floci `2.4.0-alchemy.6`: "floci: recreating alchemy-floci (image
  ghcr.io/alchemy-run/floci:2.4.0-alchemy.3 -> ghcr.io/alchemy-run/floci:2.4.0-alchemy.6, …)"
  at 14:13:14 local time. Its `drift --repair` then failed: "Plan: 26 to create", `network/Vpc`
  "VPC created: vpc-0d62f82c", then `network/InternetGateway`, both route tables and
  `database-access` "fail — InvalidVpcID.NotFound: The vpc ID 'vpc-584600fd' does not exist",
  the subnets left "creating" for 8 minutes until stopped by SIGINT. `make test-e2e` failed the
  same way on the e2e stack (a new `vpc-df5ba4ad`, the old `vpc-bca793f7` asked for). The cause:
  a repair recreates a lost resource from its stored props (`news: old.props`,
  `repos/alchemy/packages/alchemy/src/Drift.ts:318` and `:350`), which hold the lost VPC's id, so a
  stage whose network was emptied cannot be repaired, on beta.88 as on beta.87 (the two
  `Drift.ts` differ there only by the `protected` field). Blocked: the tree's dev, e2e and
  preview stages need their state dropped (`make reset`) before `make dev`, `make preview` or
  `make check`'s e2e can run; that destroys what this agent did not create, so it waits for the
  owner.
- [N:ai] Piece U, after the owner's word "all runs before you could drop": `make reset` emptied
  the tree's stages ("Done: 35 succeeded"; a second run "Done: 0 succeeded" on each of the
  three), and every stage was rebuilt from empty on beta.88. `make check` green twice (e2e "Test
  Files 16 passed (16)"). `make dev` (`HTTPS_PROXY=http://127.0.0.1:9`): "Done: 29 succeeded"
  17.6 s after the command, `/health` `{"status":"ok"}`, the web `200`, a message through the
  worker (`queue: "user-message-created"`, `handler: "replyToMessage"`, failing on the blocked
  Anthropic call as meant); a save of `apps/api/health/health.handler.ts` answered anew in
  0.36 s and 0.40 s. `make preview`: "Done: 35 succeeded" 18.7 s after the command, the api's
  `/health` `{"status":"ok"}`, the web `200`; a save reached "[api] ready" 7.9 s and 8.0 s after
  "Reloading stack" (later saves overlapped a sleep of the machine and are no measure). The
  preview's worker Lambda answered the message: floci's containers do not inherit the host's
  `HTTPS_PROXY`, so one real Anthropic call was made. No preview run stays offline once a
  message is sent: an empty `ANTHROPIC_API_KEY` stops its plan (`docs/knowledge/tooling.md`'s
  missing-key row), so only a probe like L8.110's, the client's `apiUrl` on a closed port,
  keeps the reply's call on the machine (see Later). The recreate itself is the line
  quoted above, from the first attempt; it cannot be shown again on the same image.
- [N:ai] The review of L8.111-L8.113 (`1f79768a52..c2b8bce5a0`, intent, rules, hunt). Fixed:
  L8.114 (intent 1) says in `tooling.md` that a message sent to the preview reaches Anthropic,
  as floci's Lambdas take no `HTTPS_PROXY` and an empty key stops the plan, and corrects the
  Note above that said the empty key keeps it offline; L8.115 (rules judgement, intent 2) names
  the current pin once in the roadmap and the X-Ray 500 at `2.4.0-alchemy.6` (a `POST
  /TraceSegments` to the running container answered 500 on 2026-12-03); L8.116 (hunt 1) moves
  the citations of the vendored source that beta.88 shifted, in the roadmap, `runtime/CLAUDE.md`
  and two code comments; L8.117 (intent 3) cites `Drift.ts` by its tracked path. Rejected:
  intent 2's `brief.md:11`, the owner's brief of 2026-11-29, a record of what was settled then;
  intent 4, the Notes' commit, as the next Note resolves the order and commits are not amended.
  Later: hunt 2 and hunt 3.
- [N:ai] L8.119, option A on the owner's "ok": on the cloud path the web is Alchemy's
  `Website.Server` (the effect/ui node target, under `Alchemy.remote()` alone), a
  `Lambda.WebFunction` on its `serverEntry` with `API_URL`, and an `AWS.Website.SsrSite` on its
  `clientDir`, assets under `/assets/*` (`runtime/resources/web.resource.ts`); our `WebFunction`,
  its plugin, `web-server.ts` and the `HttpStaticServer` init are gone. Runs, `HTTPS_PROXY` dead,
  no message sent: `make preview`, "Plan: 7 to create, 3 to update, 1 to delete",
  "[web-build] create (remote)", "created (remote) (814ms)", "Done: 11 succeeded (9.8s)", no
  `CredentialsRequired`. Floci's edge port for the distribution, `http://localhost:9500`,
  answered 502 "CloudFront origin host resolves to a blocked address" for the Web Function
  origin, with or without `:4566` in it; the distribution's domain over HTTPS,
  `https://eh9legbxs606ua.cloudfront.localhost.floci.io` (floci's CA), answered `GET /` 200 in
  0.03 s with the `api-url` meta and the `state` script, `/assets/index-C560n8Z3.js` 200 with
  `cache-control: max-age=31536000,public,immutable`, and headless Chrome showed "API status:
  ok"; that URL is now `webUrl`. A save of `apps/web/features/health/health-panel.ts` did not
  reach the site in 60 s (the stack loads no web file); a save of a stack file then re-planned
  "5 to update" and the site showed the change 6.8 s after it, the build "updated (remote)
  (749ms)", the Lambda "(452ms)". A save with no web change planned "[web-build] noop
  (remote)". The web Lambda's files zipped (`zip -r`, map included, as Alchemy ships it by
  default): 2,198,401 bytes before (`index.js`, its map and the client), 787,486 after
  (`index.js` 527,914 and its map); its reconcile 1.5 to 2.4 s before (earlier preview logs),
  0.75 to 0.81 s build plus 0.45 to 0.46 s Lambda after; `vite build` alone 0.69 s. `make dev`:
  "Done: 3 succeeded", `GET http://localhost:3011/` 200, `/health` on 3010 200, headless Chrome
  "API status: ok". Both stopped by their `alchemy dev` PID with SIGINT; ports 3010 and 3011
  free, no process or Chrome left; the preview stage left up, its old `web` Lambda deleted by
  the plan. Not shown: a deploy to AWS (forbidden here).
- [N:ai] The review of L8.119-L8.120 (`5fb839a665..6f6434eaa0`, intent, hunt, rules). Fixed:
  L8.121 (hunt 1, shown) puts `packages/ui` and the lockfile in the web build's `memo`, as its
  hash read `apps/web` alone and a change of `packages/ui` left the old web up; `make preview`
  (`HTTPS_PROXY` dead, no message sent) then planned "[web-build] update (remote)" on an edit
  of `ClassName.join`, the page named a new asset and headless Chrome showed its class, and a
  save with no web change "[web-build] noop (remote)"; the edit reverted, the preview stopped
  by its `alchemy dev` PID with SIGINT, ports 3010 and 3011 free, no process or Chrome left.
  L8.122 (hunt 3) says the edge is `SsrSite`, not what `EffectUI` puts in front, in the code,
  `aws.md` and the upstream draft; L8.123 (rules hard, and rules 4 on the same line) drops the
  deleted ``bind`Env`` from `runtime/CLAUDE.md` and narrows the roadmap's entry to its open
  half. Rejected: intent 1, the build's missing `env`, a recorded `Decision:` of L8.119;
  intent 2, the Lambda's timeout, as `WebFunction` defaults to 30 s
  (`repos/alchemy/packages/aws/src/Lambda/WebFunction.ts:99`), the value `FrameworkSite`
  sets; intent 3, the extra upstream draft, no fix asked; intent 4, the `vite.config.ts`
  comment, which is right: `vite build` writes the handler to `apps/web/dist/server/index.js`
  (`ls`), and Alchemy writes `serve-node.mjs` beside its copy in
  `apps/web/node_modules/.cache/alchemy/effect-ui/server/` (`ls`). Later: hunt 2, hunt 4,
  hunt 5, rules 2 and rules 3.
- [N:ai] The owner's decisions of 2026-12-03 on events, clients and the apps' files, quoted:
  - "infrastructure/chat-initialized exports chat initialized event and chat initialized queue
    put static and methods", "chat-initialized.queue file: ChatInitialized,
    ChatInitializedQueue": one file per event, `application/<module>/infrastructure/<event>.queue.ts`,
    exporting the event (a `Schema` class) and `<Event>Queue` (a `Context.Service` with `send`);
    the shared logging (`Effect.tapError` → `logError` "… not queued", `Effect.annotateLogs` of
    the event's ids) in a base class or helper in `packages/aws/queue`.
  - "In code we use services which required resources 'clients' which we provide from very
    higher level (alchemy, e2e tests)... Queues is api level, not runtime": `<Event>Queue`'s
    layer requires the SQS client (`@effect-aws` `SQSService`, kept: the owner chose "a") and
    reads its queue's URL from `Config`; it builds no client and imports no Alchemy. No transport
    callback in its make: one client everywhere.
  - "Runtime and Host should get configs (urls, ...) from top level", "a, but then do it for sql
    too": the top level (a Lambda's `.runtime.ts` in the cloud, the `.host.ts` entry under
    `make dev`, the e2e test layer) builds the same clients from `Config`:
    `PgClient.layerConfig`, `SQSService`, `S3Service`; the stack passes env (the queues' URLs,
    the bucket's name, the database's host, port, user, name and secret ARN, `AWS_ENDPOINT_URL`
    under host) and IAM through a resource's `.bind({ env, policyStatements })`. The database's
    password never enters a Lambda's env as plain text: the Lambda reads it from its secret at
    start, as `AnthropicApiKeyFromSecret` does, into the same `Config`. One pool per Lambda
    container (`PgClient.layerConfig`) in place of today's per-invocation pool, tested on floci
    (a call, a pause past the pool's idle timeout, a call); if connections break, the pool is
    tuned (idle timeout, validation) before a fallback to per-invocation for the cloud alone.
    Alchemy's `PostgresLayer` stays out of host and e2e (a pool per request under
    `HttpRouter`, which dies with no `Scope`).
  - "kernel/postgres I think this should be database, more agnostic or maybe joined with data
    kernel", then "good": `kernel/postgres` is deleted; the kernel and the modules see only
    `SqlClient`; what of the database stays in the kernel goes to `kernel/data`.
  - "on worker we create individual handlers of chat initialized event", "apps/worker/chat/functions,
    handlers", then the suffixes: `apps/worker/<module>/handlers/<event>.handler.ts`
    (`<Event>Handler.handle`), `apps/worker/<module>/runtimes/<event>.runtime.ts` (`export default
    class <Event>Runtime`, a Lambda per queue), `apps/worker/worker-runtime.ts` (the shared
    builder, not a Runtime); "why this is init worker.init.ts? Build functions inside": no `.init`
    role. `replyToMessage` "is part of application logic, and should be there where it was": it
    stays in `apps/worker/chat/chat.handler.ts`, and both reply handlers call it, no copy.
  - `.runtime` names a file whose default export is an Alchemy Runtime (`apps/api/api.runtime.ts`;
    `apps/web` has none, its cloud form being the stack's web site), `.host.ts` a `make dev`
    entry; `runtime/` keeps its name ("5 no"); the attachments bucket's fill stays in
    `kernel/aws` ("6 ok") until the top level builds it.
  - "on dev web also on command.dev, on preview everything in cloud"; `make preview` runs
    production builds and no watch is expected ("we don't expect to watch work on preview. It
    should run production ready images"), which closes Later's line on a web save under
    `make preview`.
- [N:ai] The review of L8.125-L8.126 (`32faa96fac..ed132b162d`, intent, hunt, rules, design).
  Fixed: L8.127 (rules 4 and 5) checks the refused send's logged error by identity, as
  `assert.deepStrictEqual` judges an `Error` by its name and message: a probe that logged a new
  `QueueError` left the old case green and turned the new one red; its test layer is
  `layerPingedQueueTest`. L8.128 (rules 1 and 2) names an `<Event>Queue`'s URL as the exception
  in `effect-services.md` and `tooling.md` › Environment, and a function returning the class a
  caller extends in `packages/CLAUDE.md`. L8.129 (rules 3) describes `EventQueue` in `aws.md` ›
  Queues. Rejected: hunt 4, a send whose encode fails dies with no log under its queue, as the
  event is a `Schema` class, checked when built, so an encode it refuses is a defect, as in
  `QueueSender.make` today (`packages/aws/queue/queue.sender.ts:38-42`); rules 4 and design 4,
  the consumer case that repeats `queue-worker.test.ts`, as the piece names that case ("a batch
  with an undecodable record and a failing handler reports both"); the `effect-style` note on
  `Cause.fail(error)` inside `tapError`, no finding and the owner's quoted shape. Later:
  design 2.
- [D:ai] **A send's log carries every field of its event** (intent 1, hunt 1 and 2, rules 7,
  `claimed`; `packages/aws/queue/event-queue.ts:50`): `Effect.annotateLogs(sent, { queue:
  queue.name, ...event })` annotates each field, where the owner's note says "the event's ids";
  only a doc line (`event-queue.ts:25`) keeps a user's text out, and an event field named `queue`
  would replace the queue's name in the log. Today's events hold ids alone
  (`application/chat/infrastructure/chat.queue.ts:16`), and `ChatQueue` annotates all of them
  today (`buildEventFields`, `:77`), so nothing is lost yet. Option A: the definition names its
  ids (`{ name, schema, ids: ['chatId', 'messageId'] }`) and the send annotates
  `Struct.pick(event, ids)`; cost, one more field per `<Event>Queue`, listing every field of
  today's events. Option B: `{ ...event, queue: queue.name }`, so the queue's name wins and
  the ids-only contract stays a doc line; cost, an event's `queue` field leaves the log, and a
  text field would still enter it. Option C: keep it. Recommendation: A, as it makes "the
  event's ids" hold in code and removes both cases. Do A?
- [D:ai] **The name of a queue's URL variable is built in two places** (hunt 3, design 1
  strong, `claimed`; `packages/aws/queue/event-queue.ts:40`, `kernel/config/config.ts:33`): the
  stack sets the variables by `buildQueueUrlKey` (`runtime/resources/host.resource.ts:92`),
  `EventQueue` reads them by its own copy, so a change to one fails the layer at start with a
  `ConfigError`. The kernel's copy does not go with the senders alone, as
  `StageQueueReceiver.pollUrl` reads it too (`kernel/aws/aws.client.ts:96`). Option A: one
  static in `packages/aws/queue` (`QueueUrl.buildKey`), which `EventQueue`, `kernel/config`'s
  `queueUrl` and the stack import, `buildQueueUrlKey` deleted; cost, `kernel/config` and
  `runtime/resources` change, beyond P1. Option B: both stay until the senders switch; cost, two
  formulas meanwhile, each pinned by a test to a literal name
  (`kernel/aws/__tests__/aws.client.test.ts:39`, `event-queue.test.ts:39`). Recommendation: A,
  in the piece that switches the senders. Do A there?
- [D:ai] **`ChatQueue`'s sends become pass-throughs once the events switch** (design 3, worth
  exploring, `claimed`; `application/chat/infrastructure/chat.queue.ts:113-126`): with the
  logging in each `<Event>Queue`, `sendUserMessageCreated` and `sendMessageRetried` add only the
  event's build from the message, and `sendChatInitialized` its `Effect.ignore`. Option A: the
  callers yield `<Event>Queue` and build the event, `ChatQueue` goes, and the `ignore` (with no
  log of its own, as the send logs) moves to its one caller; cost, each calling use case builds
  its event. Option B: `ChatQueue` stays without its logging; cost, a unit that builds an event
  and delegates. Recommendation: A, as the owner's "one file per event" makes `<Event>Queue` the
  send. Do A in the switch piece?
- [N:ai] P2, the worker's handlers (L8.131-L8.132): `ChatInitializedHandler.handle` holds
  `titleChat`'s body, moved, and `UserMessageCreatedHandler.handle` and
  `MessageRetriedHandler.handle` both call `replyToMessage`, which stays in
  `apps/worker/chat/chat.handler.ts`; each in `apps/worker/chat/handlers/<event>.handler.ts`, and
  `queueWorkers` runs each queue's own handler under its old id (`titleChat`, `replyToMessage`),
  so the logs keep their `handler` field. Biome's `noStaticOnlyClass` is off for
  `apps/worker/*/handlers/*.handler.ts`. A probe that gave `userMessageCreated` the title's
  handler typechecked, as the events share their fields, and failed `layer.test.ts`'s
  `userMessageCreated` case. `make check` passed (unit 337, e2e 88). Under
  `HTTPS_PROXY=http://127.0.0.1:9 make dev`: `/health` `{"status":"ok"}`, `/identity` 201, a
  chat's message 202, and the worker logged "title skipped: the assistant failed" under
  `handler: "titleChat"` and "reply failed" under `handler: "replyToMessage"`, each an `LlmError`
  of a `TransportError` to `api.anthropic.com`; stopped by its PID with SIGINT, ports
  3010-3012 free after.
- [D:ai] **`QueueWorker` still takes handlers by id, though each event now has one handler**
  (`packages/aws/queue/queue-worker.ts:28-77`): it runs a record of handlers concurrently, each
  annotated `handler=<id>`, as decided in [Jobs as queue
  messages](../../knowledge/decisions.md#jobs-as-queue-messages), `aws.md` › Queues and the
  glossary's Handler. Option A: `QueueWorker.make(<Event>, <Event>Handler.handle)`, one handler,
  the `Effect.validate` over ids, the `handler` annotation and three of its unit cases gone;
  cost, the decision, `aws.md`, the glossary and naming.md's listener line rewritten, and a
  second listener of one event composed inside its handler. Option B: keep it; cost, an id per
  queue that repeats the handler's name. Recommendation: A, with the switch to the event files,
  as the owner's "individual handlers" leaves one per event. Do A there?
- [N:ai] P3, each event on its own queue and the api a `Function` (L8.138-L8.140). Why the api is
  no `WebFunction` (the owner, 2026-12-03: "so let move api to lambda for now, and will track this
  issue of aws-sdk"): Alchemy's bundler always externalizes `@aws-sdk/*`
  (`repos/alchemy/packages/aws/src/Lambda/FunctionBundle.ts:185`), and a Web Function's runtime
  ships no SDK by design (AWS's web-functions-configuration page: "The package must include … all
  of its dependencies"; the public image `nodejs:24-lambda-web-preview` has none; floci mirrors it
  with `NODE_PATH=/var/task`), so the api `WebFunction` died on load once `@effect-aws` was in its
  bundle (`Runtime.ImportCodeError: Cannot find package '@aws-sdk/client-s3'`, 502); a plain
  `Function`'s runtime provides the SDK. Upstream: alchemy-run/alchemy#3753 (open), our comment
  <https://github.com/alchemy-run/alchemy/issues/3753#issuecomment-7384447602>. This reverses
  L5.24's "web,api -> web lambda" for the api only. The api's pool is one connection per
  environment, kept across invocations, as a `Function` serves one request at a time; the owner
  accepted that the database does not pause while an api environment lives. Three findings on the
  way, each from a run under `HTTPS_PROXY=http://127.0.0.1:9 make preview`: at Lambda's default
  128 MB the api's init was killed (floci: "exited unexpectedly (status 137)", 502), so its
  `memorySize` is 256, the worker's; Alchemy's Function URL handler runs no pre-response handler,
  so `HttpRouter.cors` put no `access-control-allow-origin` on a `GET`, fixed by running the
  routes as a request root in the init (`HttpEffect.toHandled`; draft
  `research/upstream/function-url-pre-response-handlers.md`); floci answers a Function URL's
  `OPTIONS` itself, with no CORS header and no Lambda invocation, also with the URL's `Cors`
  config set (a probe, reverted), so under `make preview` a browser's preflight before a JSON
  `POST` fails (draft `research/upstream/floci-function-url-options.md`). `SqsFromBindings` keeps
  its deploy-time stand-in: Alchemy's config hook is the `Platform`'s, a `Function`'s too
  (`runtime/node_modules/alchemy/src/Platform.ts:612-633`). Runs: `/health` 200 twice (0.68 s,
  then 0.009 s warm); a `GET` with the web's `Origin` 200 with `access-control-allow-origin: *` and
  `vary: Origin`; the page names `apiUrl` in its `<meta>`; no chat message sent.
- [N:ai] P3's review (L8.141-L8.144). Fixed: a request the api's routes ended in a failure (a
  404, a defect's 500) lost its CORS headers, as the request root returned `toHandled`'s failure
  and Alchemy built a second response (hunt, L8.141; the root's doc opens with its verb, rules 2);
  `runtime/CLAUDE.md` keeps "one direction only" without the `WebFunction` reason (intent 4,
  L8.142); `QueueUrl.buildConfig` is the one read of a queue's URL (design 1, L8.143); the queue
  fake reads `EventQueueShape`, which the entry keeps, as without it `make typecheck` failed with
  TS2883 on the three `<Event>Queue`s (design 2, L8.144). Runs, each under
  `HTTPS_PROXY=http://127.0.0.1:9`, stopped by the `alchemy dev` PID with SIGINT, ports 3010-3012
  free after. `make preview` at L8.141: "Plan: 1 to update", `[api] update (local)`,
  `[api/SendEvents] noop`, each queue, dead-letter queue, `EventSource` and worker `noop (local)`,
  `[database/Cluster] noop (local)`, `[database/Writer] noop (local)`; before the fix a `GET
  /missing-route` with the web's `Origin` answered 404 with no `access-control-allow-origin`,
  after it 404 with `access-control-allow-origin: *`; `/health` 200 twice (0.79 s, then 0.0099 s);
  the preflight `OPTIONS /chats` with that `Origin` 200 with only `Allow: HEAD, DELETE, POST, GET,
  OPTIONS, PATCH, PUT`. L8.139's plan, the `WebFunction` deleted and the `Function` created, is in
  no log kept (the scratchpad's logs hold no `[api] create` or `delete` of 2026-12-03); what shows
  nothing else was replaced: floci gives the three queues' `CreatedTimestamp` 2026-12-03 14:32:53
  and the three event source mappings' `LastModified` 14:32:59, and `docker ps` lists no RDS
  cluster container created after 14:32:53, while the api left the `WebFunction` after 17:36.
  `make dev` at L8.144: "Plan: 3 to update", `/health` `{"status":"ok"}`, `/identity` 201, a chat
  201, its message 202, and the worker logged "title skipped: the assistant failed" under
  `queue: "chat-initialized"`, `handler: "titleChat"` and "reply failed" under
  `queue: "user-message-created"`, `handler: "replyToMessage"`, each an `LlmError` of a
  `TransportError` to `api.anthropic.com`, and no "event not queued".
- [D:ai] **Under `make preview` the web page can no longer send a chat message** (intent 1,
  `shown`; `runtime/functions/api.function.ts`): floci answers a Function URL's `OPTIONS` itself,
  200 with no CORS header, with or without the URL's `Cors` config, so the browser's preflight
  before the JSON `POST` fails; the `WebFunction` api answered it from its routes. A `GET` works.
  Option A: the web's distribution routes the api's paths to the Function URL, so the page calls
  its own origin and sends no preflight; cost, a second origin on `SsrSite`, `CORS_ORIGIN` and
  `CorsFromConfig` lose their cloud use, floci's support of a Lambda URL origin unchecked. Option
  B: wait for floci (draft `research/upstream/floci-function-url-options.md`, filed on your word);
  cost, preview without a send from the page meanwhile, `curl` still sends. Option C: also set the
  Function URL's `cors` from `CORS_ORIGIN`, so AWS answers the preflight on a deploy (I assume, from
  the Lambda docs; not run on AWS); cost, the CORS rule in two places, and preview still broken.
  Recommendation: B with C, as A changes the web's edge for a stand-in's defect. Do B and C?
- [D:ai] **The three events declare the same fields and three places build them alike** (design
  3, worth exploring, `claimed`; `application/chat/services/ask-chat.service.ts:85,92`,
  `application/use-cases/chat/ask-chat.use-case.ts:29`): `UserMessageCreated`, `MessageRetried`
  and `ChatInitialized` are each `{ chatId, userId, messageId }`, built by
  `{ ...Struct.pick(message, ['chatId', 'userId']), messageId: message.id }`. Option A: the field
  set and a pure `buildMessageEventIds(message)` in `domain/message.util.ts`, each event keeping
  its class; cost, a domain export for the infrastructure's events, and three events tied to one
  field set that one of them may outgrow. Option B: keep each event's fields; cost, a field added
  to all is added three times. Recommendation: B, as each event is its own contract. Keep B?

- [N:ai] The owner removed `make preview`, 2026-12-03: "ok let's remove preview completely. I see
  this is a lot of issues", then "ok, remove preview". Why, as the brief gives it (not rerun
  here): running the Lambdas in floci kept meeting emulator gaps AWS does not have: floci's
  Function URL has no `OPTIONS` handler and ignores the URL's `Cors` config
  (`LambdaUrlInvocationController.java`, `GET`/`POST`/`PUT`/`DELETE`/`PATCH` only), and a
  CloudFront distribution with a function (`AWS.Website.Router`) refuses floci-hosted Lambda
  origins with 502 `BlockedOriginHostException`; no open upstream issues were found. A move of
  the stack to Cloudflare is being weighed; the Router work is paused. L8.146 removed the target,
  the scripts' `preview` command, `StageCommand.buildPreview` and their tests, and the docs that
  described the apps as Lambdas in floci; `make reset` still destroys a tree's `<stage>-preview`,
  so a preview stage left in floci can go on the owner's word (this tree's was not touched).
  `APP_COMPUTE` stays, as `make deploy` passes `cloud` and the stack reads it. L8.147 dropped the
  Lambdas' floci branch of the database's TLS (`FLOCI_ENDPOINT`). The `[D:ai]` above on the page's
  send under `make preview` is moot. Runs: `make check` green after each round (unit 325 of 325,
  e2e 86 of 86); `make help` lists no `preview` target (its `reset` line names the preview stage
  it destroys); `git grep -n "make preview"` outside `docs/tickets` finds nothing; `make dev`
  under `HTTPS_PROXY=http://127.0.0.1:9`: "Plan: no changes", `/health` 200 `{"status":"ok"}`,
  the web on 3011 200, stopped by the `alchemy dev` PID with SIGINT, ports 3010-3012 free after.

- [N:ai] P4, the clients at the top level from the settings (L8.153-L8.155). The database's
  settings are its parts, `DATABASE_HOST`, `_PORT`, `_NAME`, `_USER`, `_PASSWORD`
  (`kernel/config` › `databaseConfig`), which `layerPgClientFromConfig` in `runtime/clients/`
  reads, over TLS with the certificate verified; `kernel/postgres` is deleted. The stack binds the
  address, the name and the Lambda runtime's CA bundle into each Lambda (`bindDatabase`, a
  `.bind`); each Lambda reads the master user from the cluster's secret at start over a
  `GetSecretValue` binding (`DatabaseUserFromSecret`), which grants the IAM and sets the ARN
  itself, so the stack's bind adds neither. The api keeps one connection per environment; a
  worker keeps Alchemy's per-invocation `SQL.PostgresLayer`, now on the URL the settings make at
  its first statement, as `ReplyChatService` reads `LLM_CHAT_CONTEXT_TOKENS_LIMIT` when built
  (`application/chat/services/reply-chat.service.ts:52`), so `WorkerApp` must be built at the
  init for the config hook to bind it. `SqsServiceFromConfig` moved to `runtime/clients/`;
  `SqsFromBindings` keeps its deploy stand-in, as the hook still binds what an init reads at the
  deploy (`runtime/node_modules/alchemy/src/Platform.ts:612-633`). The Lambdas' TLS stays as it
  was, the certificate verified against `/var/runtime/ca-cert.pem`; the host's processes went from
  `sslmode=require` (TLS, the certificate unchecked) to the certificate verified against floci's
  CA, which the stack hands them in `NODE_EXTRA_CA_CERTS`, as `layerPgClientFromConfig` is the one
  builder of both (L8.153; corrected by L8.158). No S3
  client nor bucket bind: no app provides `S3Bucket`. `RDS.Connect` is gone. No unit test was
  added: `runtime/` has no `@effect/vitest`, and adding it changes `node_modules`, which the
  brief forbade; the secret's decode (`decodeMasterUser`) is shared with `HostApps`, so `make
  dev` runs it. Runs: `make check` green after each round (unit 325, e2e 86); under
  `HTTPS_PROXY=http://127.0.0.1:9 make dev` at L8.153 and L8.155: "Plan: 3 to update", `/health`
  `{"status":"ok"}`, `/identity` 201, a chat's message 202, the worker logged "title skipped" under
  `handler: "titleChat"` and "reply failed" under `handler: "replyToMessage"`, each a
  `TransportError` to `api.anthropic.com`, the web on 3011 200; stopped by the `alchemy dev` PID
  with SIGINT, ports 3010-3012 free after. A probe importing `@app-template/kernel/postgres` from
  `runtime/host/` failed `biome lint`. The cloud path ran nowhere: what a deploy alone shows is
  in Later.
- [N:ai] P4's review (L8.157-L8.158). Fixed: the docs named clients P4 deleted,
  `S3BucketFromConfig` in architecture.md's "Add a store's client", now in placeholders, the
  kernel's `*FromConfig` in aws.md and `PgClientFromConfig` in a roadmap Later line (rules 1,
  design's stale docs, L8.157); P4's note hid that the host's processes now verify the database's
  certificate (intent 1, L8.158). Later: the IAM of the secret's binding (intent 3); a setting
  missing in a worker Lambda (hunt 2, with the hunt's risk of the deployer's value). The unit
  tests the brief asked for (intent 4, hunt 1) stay the Later line on `runtime/`'s runner,
  which the second decision below closed (L8.160, L8.161). Rejected: the master user's decode leaking the
  secret into the logs (hunt 3): a probe of `decodeMasterUser`'s schema under `Effect.orDie` with
  a numeric password, a text that is no JSON and a missing key printed `SchemaError: Expected
  string at ["password"]`, `Expected a valid JSON string` and `Missing key at ["password"]`, and
  neither `Cause.pretty`, `JSON.stringify` nor `Bun.inspect` of the defect held the input;
  renaming `layerPgClientFromBindings` (rules 2): it reads what `bindDatabase` binds and the user
  over the secret's binding, named as `SqsFromBindings` is. Runs: `make check` green after each
  round (unit 325, e2e 86); no `make dev`, as no round changed code.
- [D] Owner, 2026-12-04: C (L8.163). **The e2e builds the database's client from a URL, not from the settings** (intent 2,
  `claimed`; `packages/db/__tests__/testing/e2e/postgres.test-layer.ts:47`,
  `runtime/__tests__/testing/e2e/e2e.test-setup.ts:29`): you asked the clients built "the same
  way on the host, in the e2e test layer and in the Lambdas"; `PgClientTest` copies a database per
  test from the URL the setup injects, `sslmode=require`, and `decisions.md › Clients from the
  context` names the e2e a way of its own. Without it the e2e never runs `databaseConfig` nor
  `layerPgClientFromConfig`, so a wrong variable name or TLS mode shows under `make dev` or a
  deploy alone. Option A: the setup injects the parts, and `PgClientTest` builds
  `PgClient.layer({ ...parts, database, ssl })` the way `layerPgClientFromConfig` does; cost,
  `packages/db` cannot import `runtime/clients/`, so the shape is copied, not shared. Option B: the
  builder moves to a part both may import (`kernel/data` or `packages/db`), the e2e providing the
  settings in a `ConfigProvider`; cost, the kernel or a package reads the boundary's settings,
  which `Clients from the context` rejects. Option C: keep the e2e on its URL, the decision's Cost
  line naming it; cost, the e2e proves the repositories, not the client's settings.
  Recommendation: C, as `make dev` runs `layerPgClientFromConfig` on every start. Keep C?
- [D] Owner, 2026-12-04: A (L8.160, L8.161). **The database's settings become a client in two places** (design 2, strong, `claimed`;
  `runtime/clients/database.client.ts:18`, `runtime/resources/database.resource.ts:150`):
  `layerPgClientFromConfig` builds pool options with `ssl: true`; `databaseUrlFromConfig`, in
  `resources/`, builds a URL with `sslmode=verify-full` for Alchemy's `SQL.PostgresLayer`. A
  setting or the TLS mode changed in one is missed in the other, and neither has a unit test, as
  `runtime/` has no runner. Option A: a pure `buildDatabaseUrl(settings)` in
  `runtime/clients/database.client.ts`, `resources/` keeping only `SQL.PostgresLayer` over it,
  and `@effect/vitest` added to `runtime/` (a dependency, `bun add -d --catalog=effect`) with unit
  tests of it and of `decodeMasterUser`; cost, a new dev dependency of `runtime/`, the TLS mode
  still spelled twice (`ssl: true`, `sslmode`). Option B: keep both; cost, two edits per change,
  caught by a deploy alone. Recommendation: A, as it gives `runtime/` the unit tests the brief
  asked for. Do A?
- [D] Owner, 2026-12-04: A (L8.162, L8.164). **A worker's pool takes the secret's user through the context alone** (design 1, strong,
  `claimed`; `runtime/functions/worker/worker.init.ts:49`,
  `runtime/resources/database.resource.ts:166`): `PgClientPerInvocation` reads `DATABASE_USER`
  and `DATABASE_PASSWORD` on each invocation's first statement from the `ConfigProvider` that
  `DatabaseUserFromSecret`, merged beside the worker's services, adds; the api's pool has it
  provided directly (`:145`). Drop the merge and the code still typechecks; each invocation then
  fails on a deploy alone, after its retries in the dead-letter queue. Option A: the pool's layer
  takes the provider at its build (`Layer.provide(DatabaseUserFromSecret)` on a layer that reads
  `ConfigProvider` and gives it to the URL's read), and the merge goes; cost, a wrapper around
  Alchemy's layer. Option B: the design's, a `DatabaseUser` effect the pool reads, the URL built
  from the settings and that user; cost, a settings read without the user beside
  `databaseConfig`. Option C: keep it; cost, as above. Recommendation: A, as it keeps one
  settings read for every client. Do A?
- [D] Owner, 2026-12-04: B, no change. **`awsConfig` (`RESOURCE_STAGE`) has a test as its one reader** (design 3, worth
  exploring, `claimed`; `kernel/config/config.ts:33`,
  `kernel/data/__e2e__/file/file.repository.e2e.ts:32,53`): P4 deleted `S3BucketOfStage`, its
  last app caller, and `composition.md` holds that what only tests use is no interface. Option A:
  the e2e test layer (`kernel/aws/__tests__/testing/e2e/aws.test-layer.ts`) exports the stage it
  generates and the endpoint, and `awsConfig` goes; cost, the file test reads them from the test
  layer, not the settings. Option B: keep it for the module that stores files next; cost, a
  setting no process reads. Recommendation: B until that module's design, as I assume its client
  reads the stage again. Keep B?
- [N:ai] P4's decisions (L8.160-L8.164): `buildDatabaseUrl` is the one place the settings become
  a URL (`runtime/clients/database.client.ts`); `runtime/` has `@effect/vitest` and unit tests of
  it and of `decodeMasterUser` (331 unit); `PgClientPerInvocation` is given
  `DatabaseUserFromSecret` itself, and the worker init's merge is gone. D3's aim, that dropping it
  fails a check, is not met: a probe removing the `Layer.provide` left `make typecheck` at exit 0,
  so `decisions.md › Clients from the context` names the gap (L8.164) and a deploy shows it.
  `make dev`: `/health` 200, chat 201, message 202, worker's reply a `TransportError` behind the
  proxy. Review: intent's lab lines settled here; hunt's gap recorded (L8.164); no other finding.
- [D] Owner, 2026-12-04: the runtimes and the host entries stay in `runtime/` ("leave it in
  runtime"); the piece that moved them into `apps/` is dropped. Next, one piece each: the short
  reply transaction, then one origin through `AWS.Website.Router` with the web on
  `AWS.Website.EffectUI`. The rest (ApiClient, source map, Q1-Q3, the upstream issues left, the
  old preview stage) waits until after them.
- [D] Owner, 2026-12-04: the database stays as its parts, `DATABASE_HOST`, `_PORT`, `_NAME` bound
  and the master user read from its secret at a Lambda's start; neither a URL the stack would
  assemble (the password in the Lambda's environment and the state, stale after a rotation) nor
  a secret of our own holding it. `.env.example` lists every setting (L8.168-L8.171).
- [N:ai] P6, the short reply transaction (L8.173-L8.179): `ContextChatService.summarise` returns
  the cut unwritten; the reply makes its model calls (answer, then the summary over the limit)
  outside any transaction, then one short `transaction.run` writes the cut through `ChatService`,
  the message and the Run's guarded move to `done`; an interrupt or failure fails the Run as
  before; layering.md and decisions.md › The chat's jobs in their services rewritten (cost: a reply
  computed for a Run settled meanwhile is thrown away). Test: both assistant calls counted before
  the transaction opens, red on the old code. Review: an interrupt during the short write logged
  `reply failed` over a stored reply, now `reply interrupted` (L8.176, hunt 1); rules and design
  cuts (L8.177-L8.179); Later: a lost update on a chat (hunt 2), an e2e rollback of the cut
  (hunt 3), the README figure. `make dev`: message 202, Run `failed` on the proxied model call.
- [N:ai] The chat's lost update (L8.181-L8.184, owner's yes on option A): `RowCodec.makeUpdate`
  writes the input's fields and `updatedAt` alone, so a field left out no longer takes the
  variant's default; `ChatService.update` passes `{ id, ...fields }`, so a rename, a title and a
  reply's cut each write their one column; models.md › An update passes the fields it changes,
  decisions.md › Models with variants and database.md › Guards rewritten. Test: the set handed to
  the repository holds one column for a title and for a cut, red on `{ ...chat, ...fields }`.
  Review: the race replay over the mocked repository gave way to each write's set (L8.183); the
  kept keys built once (L8.184); rejected a model without update defaults (moves the fix into
  every model) and a doc on the returned chat's stale column (no caller reads it).
- [N:ai] Correction of my words: "Alchemy puts what an init reads into the Lambda's environment as
  plain text" is wrong at beta.88: a `Redacted` env goes to an SSM `SecureString`
  (`separateSecretEnv`). The reasons that stand: a value an init reads at the plan wins over
  `bind({ env })` and a missing one fails the deploy; the state holds `Redacted` as plain text
  without `stateEncryption`. aws.md, runtime/CLAUDE.md, anthropic.resource.ts and the inventory's
  A3/A16 corrected (L8.186).
- [N:ai] P7, one origin (L8.187-L8.191): the web is `AWS.Website.EffectUI` attached to an
  `AWS.Website.Router`, which sends `/api/*` to the api's Function URL with the prefix taken off
  (`rewrite { regex: '^/api/?', to: '/' }`). The page calls `/api` on its own origin, so the
  api-url `<meta>`, `API_URL`, CORS, `CORS_ORIGIN` and `Alchemy.remote()` are gone, and the stack's
  output is one `url`. Under `make dev`, Vite proxies `/api` to the api's process
  (`API_PROXY_URL`). An optional `DOMAIN` serves `prod` on `DOMAIN` and `pr-<n>` on
  `pr-<n>.DOMAIN`; the deployer needs a public Route 53 zone holding the host, and Alchemy makes
  the us-east-1 certificate and the records. `runAsRequestRoot` stays for the identity cookie,
  set by a pre-response handler (`HttpApiBuilder.ts:636-649`), so A2 (alchemy#4079) still bites;
  F1 no longer does (no preflight), F2 and #2197 do not reach `make dev`. `make dev`: page 200,
  `/api/health` 200, identity 201 with `Set-Cookie`, chat 201, message 202, headless Chrome "API
  status: ok", no CORS header. No deploy or plan ran (no credentials). L8.187 rewrapped my
  L8.186, which had passed the commit hook but failed `make doc-lint`.
- [N:ai] Review of the one origin, fixes L8.192-L8.194: Vite's proxy took `/api` as a bare
  prefix, so `/apifoo` reached the api as `foo` where the Router serves the web; its key is now
  `^/api(/|\?|$)` and its rewrite the Router's (test: Vite's dev server in front of a Bun server,
  red with `/foo` and `/-docs/x`; L8.192). The Router's origin waits 20 s (`Router.ts:279`) and
  the api may run 60 s, so its route passes `origin.timeouts.readTimeout: 60`, no test, a deploy
  shows it (L8.193). The README figure draws the browser reaching the api through the web's
  `/api` (L8.194). Rejected: reverting `runtime/CLAUDE.md`'s rewrap (40-line limit); stubs inside
  the test (one test in the file); printing `apiUrl` under `make dev` (one `url` keeps dev and
  deploy alike; the api keeps its port); folding L8.191 into L8.188 (the PR is squash-merged).
- [D:ai] The `/api` route is written three times: `apps/web/shared/api.client.ts:12`
  (`apiPathPrefix`), `runtime/resources/web.resource.ts:28-34` (`apiRoute`),
  `apps/web/vite.config.ts:35-38`; a change to one leaves the others, and dev and deploy route a
  path differently, as `/apifoo` did before L8.192 (shown). A: one value in `packages/`
  (`{ prefix, pattern, rewrite }`) read by the client, the Router and Vite; cost, a new export.
  B: keep the copies; L8.192's test catches Vite drifting from the paths it lists, not a change of
  the Router's. Recommendation: A (review of L8.188, design 1). Done on the owner's OK of
  2026-12-04: `packages/ui/ui-api-route.ts` (L8.228, L8.229).
- [D:ai] The web under `make dev` could be EffectUI's own dev mode instead of the hand-written
  `Command.Dev('web-host', 'bun --bun vite …')` (`runtime/resources/host.resource.ts:99-105`):
  under `alchemy dev` EffectUI's `Server` starts Vite with `port`, `strictPort`, `host`, `runtime`
  and `env` (`repos/alchemy/packages/alchemy/src/Website/Server.ts:75-105`, `:519-563`), needing no
  Router. Claimed, not run: whether it reloads on a save as fast. Recommendation: a probe in a
  worktree first; it meets the local-domain research (no ports, by stage) (review of L8.188,
  design 2).
- [N:ai] `make dev` prints the web's `url` alone, as a deploy does; the api still answers on its
  own port. L8.188 imports `@alchemy.run/frontend-frameworks/effect-ui` before L8.191 declares it
  in `runtime`; the squash merge leaves no commit on `main` without it.
- [N:ai] Upstream, 2026-12-04: alchemy#4092 fixes A2 and #4089 A4, both unreleased after
  beta.88 (L8.196); filed A7 alchemy#4100 (`dev: { mode: "preview" }`), N3 #4101, N2 #4102, N1
  #4103, F7 #4104, F8 #4105, F9 #4106, all in alchemy-run/alchemy, as alchemy-run/floci has issues
  off (L8.197); the inventory opens with a Watch list (L8.198); roadmap 37 and
  `research/upstream/target-code.md` hold the target (L8.199-L8.205); khotei/app-template#99
  tracks the issues against the code each removes. A PR for alchemy#3753 was started and stopped
  on the owner's word; its fork khotei/alchemy waits for the owner's `delete_repo` scope.
- [N:ai] Minimal dev (L8.206-L8.207), on the owner's word of 2026-12-04 ("make minimal simple
  dev/deployment … align with alchemy patterns"): under `make dev` the web is
  `AWS.Website.EffectUI` with no Router (`WebDev`, `runtime/resources/web.resource.ts`), run by
  `alchemy dev` as Vite on `127.0.0.1:<PORT_BASE+1>` with `API_PROXY_URL` from the api's `url`;
  `Command.Dev('web-host')` is gone, the api and the worker stay `Command.Dev`, the deploy is
  unchanged; no custom or local provider (`Command.Dev` and EffectUI's `Server` are Alchemy's
  own). Roadmap 37 is rewritten to this shape, its two-host goal out of scope, `target-code.md`
  superseded. The `[D:ai]` above on EffectUI's dev mode is done by L8.206. Runs: plan
  `[web-host] delete`, `[web/Build] creating`; `/` 200, `/api/health` 200, identity 201 with
  `Set-Cookie`, chat 201, message 202; a save reached the page in 0.10-0.11 s (`full-reload`);
  `make reset` then `make dev` recreated 29 resources in 13.3 s; `make check` green (unit 336,
  e2e 86); `vite build` built. Review fixes L8.208-L8.213, docs and comments: the inventory marks
  F2, A7, N2, F7, F8, F9 dropped with the goal; `strictPort` covers 127.0.0.1 alone, so the docs
  point at the stack's `url`; only `make deploy` asking for `cloud` keeps a deploy off `HostApps`;
  a Vite that dies under `make dev` stays dead until `make dev` restarts (inventory N4). Rejected:
  reverting `host: '127.0.0.1'`. L8.206 and L8.208 carry the Opus 5.5 trailer, the rest Fable 5.2.
- [D:ai] The master user in dev is read from floci when the stack plans
  (`runtime/resources/host.resource.ts:36-64`, A14, M4). A: a fixed floci-only master user by
  mode, as `runtime/e2e.stack.ts:21-31` does; cost, one `make reset` per tree and a password in the
  source for floci. B: an `Alchemy.Action` over the `GetSecretValue` binding
  (`repos/alchemy/examples/aws-dev/alchemy.run.ts:17-43`), not run next to A14, the password in
  the Action's state. C: keep. Recommendation: A.
- [D:ai] `APP_COMPUTE` picks the stack's shape, though the stage's kind already picks its state
  store (`runtime/app.stack.ts:37-42`, `:61-70`; `scripts/stage/stage-command.ts:19-20`;
  `kernel/config/config.ts:51-52`). A: pick the apps by `AlchemyStage.buildKind(stage)`;
  `appCompute`, `buildComputeEnv` and the `.env.example` block go; cost, it reverses the owner's
  naming of 2026-12-03. B: keep. Recommendation: A.
- [D:ai] The cast on the api's `url` (`runtime/resources/host.resource.ts:93-94`) is not needed:
  `WebDev(apiUrl: Input<string | undefined>)` type-checks (shown by the reviewer); cost, an absent
  address gives Vite no `/api` proxy without an error, as the cast does today. Recommendation: do it.
- [D:ai] `WebSite` and `WebDev` each spell `AWS.Website.EffectUI('web', { rootDir, output:
  'server', … })` (`runtime/resources/web.resource.ts:54-69`, `:88-93`): B, one constant of the
  shared props spread into both, now; one `web(props)` once the stage's kind replaces
  `APP_COMPUTE`. Recommendation: B.
- [D:ai] A tree's port plan sits in two files (`host.resource.ts:90` sets the api's `base`,
  `web.resource.ts:74-86` the web's `base + 1` through a one-caller `buildDevPort`): `HostApps`
  passes `WebDev(api.url, base + 1)`; `buildDevPort` goes. Recommendation: do it with the cast.
- [D] Owner, 2026-12-04 ("ok" to the four findings sent by the rules-traits lab, checked against
  Alchemy beta.88's docs): the database closes to the internet before the first deploy (its variant
  waits: a VPC needs a NAT for Anthropic, ~$18-65/month, or the RDS Data API, whose rejection held
  while the reply's transaction lasted minutes, before P6); the api sends through
  `AWS.SQS.SendMessage(queue)` (`binding.mdx:105-106`), A3 rechecked first; the api's pool opens per
  invocation, as the worker's (`repos/alchemy/AGENTS.md:716`); `runtime/CLAUDE.md` stops allowing a
  direct `alchemy` call (`environments/worktrees.mdx:134`).
- [D] Owner, 2026-12-04, on the database's variant (VPC with a NAT ~$18-65/month, or the RDS
  Data API): "Don't do this. For no $0 ok". The database stays public on 5432 for now, to keep the
  stack at ~$0 idle; the Later line stays open with this word, the risk accepted by the owner.
- [N:ai] Minimal dev, second pass (L8.217-L8.224), on the owner's ok of 2026-12-04 to the five
  `[D:ai]` above, each done: the dev cluster's master user is fixed on floci (`localMasterUser`,
  `masterUserSecret` by the provider mode; AWS still generates it on a deploy), so `DatabaseEnv`
  reads nothing at the plan (L8.217); the stack picks `HostApps` or `CloudApps` by
  `AlchemyStage.buildKind(stage)`, `APP_COMPUTE` gone (L8.218); `WebDev(apiUrl, port)` takes the
  api's `url` uncast and its port from `HostApps` (L8.219, L8.220); `webProps` spells the web's
  EffectUI props once (L8.221). Review fixes: roadmap 37's line refs (L8.222),
  `buildMasterUserSecret(user)` for both fixed users (L8.223), aws.md names the `make reset` a
  stage made before L8.217 needs, shown by identity 500 `password authentication failed` (L8.224).
  Rejected: the secret by the stage's kind (by the kind a hand-run deploy of a tree's stage would
  give AWS the source's password), failing `HostApps` on an absent api `url`, a test of the kinds'
  table, one `StageKind` effect. `make check` green (unit 338, e2e 86). L8.217-L8.224 carry the
  Fable 5.2 trailer, the model that wrote them.
- [N:ai] On the owner's word (2026-12-04, "clean docker, reset alchemy, and test worktrees e2e"):
  every floci container (`alchemy-floci`, 17 `floci-aws-rds-*`, `floci-aws-ecr-registry`) and the
  old `app-template-local-ministack`/`-telemetry` removed, unused volumes pruned (2.53 GB), each
  tree's floci stage state deleted (rules-traits asked and agreed). Then a fresh worktree beside
  this one: `make test-e2e` in both at once, each `Plan: 19 to create`, 86 of 86, 25 s and 24 s;
  `make dev` in both at once, api on 3010 and 3050, web on 3011 and 3051, `/` 200, `/api/health`
  200, identity 201, chat 201, message 202 in each; SIGINT freed every port; the worktree removed
  by `make worktree-remove` (its stage's 29 and 19 resources destroyed).
- [N:ai] Dev follow-ups on the owner's word (2026-12-04: start race "YES", `NODE_ENV` and one
  `/api` value "OK"), L8.226-L8.228: `DatabaseEnv` builds `DATABASE_HOST` from the endpoint and
  the writer's `migrationsHashes`, so the api, the worker and (through `api.url`) the web start
  after the migrations (L8.226; fresh stage before: identity 500 `relation "users" does not
  exist`, after: 201); `apiSettingsByKind` gives a deploy's api `NODE_ENV=production` and the
  dev process `development` (L8.227; on AWS not shown, no deploy); `apiRoute` in
  `packages/ui/ui-api-route.ts` is read by the client, the Router and Vite (L8.228), its cost
  `packages/CLAUDE.md:3` "A package knows no app", taken on the owner's "в packages/". Review
  fixes: Vite's key comes from `apiRoute.match` (L8.229); the dev case of the settings test, green
  with the row's `NODE_ENV` removed, deleted (L8.230); `NODE_ENV` by kind said in aws.md alone
  (L8.231). Rejected: a repaired dev test (a copy of Alchemy's env merge), `buildApiSettings(kind)`,
  `migratedEndpoint` now (one reader, Later), the Router's `rewrite` shape out of `packages/ui`.
  `make check` green (unit 339, e2e 86); `make dev`: `/` 200, `/api/health` 200, `/apifoo` 404,
  identity 201 with a cookie not `Secure`, chat 201, message 202. L8.226-L8.231 carry the Fable
  5.2 trailer.
- [N:ai] Piece 2 of the rules-traits findings (L8.233, L8.234), on the owner's ok of 2026-12-04.
  The api's Lambda sends over `AWS.SQS.SendMessage(queue)`, yielded in its init
  (`layerEventQueueFromBinding`, `runtime/resources/queue.resource.ts`), through
  `EventQueue.layerOver(sendBody)`, a plain function, so `packages/` knows no Alchemy;
  `bindQueueSends`, `unboundQueueUrls` and `SqsFromBindings` are gone. `ApiApp` leaves its event
  queues to its root: a process and the e2e give `ApiQueues` (SQS by URL, unchanged), the Lambda
  each queue over its binding, both from the one list `apiEventQueues`, as tsc cannot tell the
  three queue classes apart (a probe with one left out passed `make typecheck`). A3 rechecked
  first: the config hook stands at beta.88 (`Platform.ts:612-633`) and never refused the binding; a
  plan-phase probe of a Lambda with the binding showed env `chat_initialized_queueUrl` and the
  statement `sqs:SendMessage`, no `*_QUEUE_URL`, while a `Config` read in the same init was copied.
  The api's pool is `PgClientPerInvocation`, as the worker's: `layerPgClientFromBindings`,
  `apiPool` and `PoolOptions` are gone, `layerPgClientFromConfig(pool)` is the constant
  `PgClientFromConfig`. The pool opens on the request's scope (`HttpEffect.toHandled`'s, inside the
  bridge's invocation scope) and closes before the invocation returns; middlewares, handler,
  transaction and the cookie's handler share it. `PgClientPerInvocation` now waits 45 s to connect,
  the api's old wait, so the worker's too ([D:ai] 2). Measured on floci's Postgres over loopback
  with TLS, 3 runs of 20: a pool opened, its first statement and its close 28-41 ms at the median,
  45-64 ms at p95; a statement on a kept connection 1 ms; not Aurora from a Lambda. Review (intent,
  hunt, rules, design), one fix pass, L8.235-L8.239, docs and one rule alone: the `.resource` row
  of naming.md (`<Service><Variant>`, `layer<Service><Variant>` for a function); decisions.md
  "Clients from the context", its Cost excepting the event queues from the type error and its
  Rejected line naming Drizzle's serverless guide and Alchemy's init rule; architecture.md "Add a
  store's client" showing a Lambda's per-invocation client; the roadmap's anchor
  `cloud.resource.ts:21-22`. Rejected: a rename of `layerOver` (its parameter and TSDoc say it),
  one function over how each queue's layer is built (no third root). Runs: `make check` green
  before each round (unit 340, e2e 86); `HTTPS_PROXY=http://127.0.0.1:9 make dev` after the piece's
  rounds and after the fix pass: identity 201, chat 201, message 202 through the web's `/api`, the
  worker's two handlers failing on the blocked Anthropic call. The Lambda path ran nowhere.
- [D:ai] 1 (review of L8.233-L8.234, design 1; shown) `packages/aws/queue/event-queue.ts:38-40`:
  `EventQueue` types its key `string`, so the queue classes of events with the same fields are one
  type to tsc, and a root that leaves one out typechecks (probe at HEAD: a call per queue,
  `MessageRetriedQueue` left out, `make typecheck` exit 0). It leads to a Lambda whose init fails
  on a deploy alone; today the one list `apiEventQueues` keeps the two roots in step, and a test or
  a third root that lists them by hand is unguarded. Options: (A) the key as its literal (`<const
  Key extends string, …>(key: Key, …): Context.ServiceClass<Self, Key, …>`) and the Lambda's merge
  as a call per queue, since `Arr.map(apiEventQueues, layerEventQueueFromBinding)` then stops
  typing (TS2345, one `Self` for three classes); a queue left out fails `make typecheck` (probe:
  exit 2, "Type 'MessageRetriedQueue' is not assignable to type 'FunctionServices |
  PlatformServices'"); cost: the Lambda's init names its three queues, `apiEventQueues` stays only
  for `ApiQueues` or goes, L8.236's exception in decisions.md is cut again; only `make typecheck`
  ran on the probe. (B) keep: the list guards both roots. Without A the system loses the type error
  for a missing queue. Recommendation: A. Question: do A? Owner, 2026-12-04: "ok", A.
- [D:ai] 2 (review of L8.233-L8.234, intent 1 and design 3; claimed, floci never pauses)
  `runtime/resources/database.resource.ts:186`: L8.234 put the api's 45 s connect wait into the
  shared `PgClientPerInvocation`, so a worker's connection waits 45 s where it waited 5 s, though
  the piece's brief said to keep the worker's side unless the change forces it; nothing forced it.
  Options: (A) keep 45 s for both: a worker's first statement after Aurora paused waits as the
  api's does, which closes the Later lines at lab.md:2792 and :3317; a worker's timeout of 14 min
  holds it (`runtime/functions/worker/worker.init.ts:23`). (B) the api alone:
  `PgClientPerInvocation` takes the wait from its caller and the 45 returns to `api.function.ts`,
  beside the 60 s `timeout` that depends on it; the worker stays at 5 s and those two Later lines
  stay open; cost: the layer becomes a function with an option, which L8.234 removed. (C) A, with
  the 45 s as one exported `databaseWakeWait`: today `runtime/functions/api.function.ts:13` and
  `runtime/resources/web.resource.ts:32` depend on it through comments alone; nothing computes from
  it. Recommendation: A, without the name. Question: keep 45 s for both (A)? Owner, 2026-12-04:
  "ok", A, 45 s for both.
- [D:ai] 3 (review of L8.233-L8.234, design 2; claimed)
  `runtime/resources/queue.resource.ts:32-37`: `layerEventQueueFromBinding` restates the type of
  `layerOver`'s argument, which `packages/aws/queue/event-queue.ts:23` declares as the unexported
  `SendBody`. Option: export `SendBody` from `packages/aws/queue/index.ts` and name it in the
  adapter; cost: one more public name of the package for one reader. Without it the system loses
  nothing a run shows: tsc holds the copy against `layerOver` at the call, so a drift that still
  compiles still sends rightly. Recommendation: no. Question: leave it? Owner, 2026-12-04: "ok",
  left as is.
- [N:ai] L8.242 (OWNER, [D:ai] 1 A): `EventQueue` types its key as the literal (`<Key extends
  string, …>(key: Key, …): Context.ServiceClass<Self, Key, EventQueueShape<A>>`,
  packages/aws/queue/event-queue.ts:41-44), so each `<Event>Queue` is its own type. The api
  Lambda's init names its three queues, a call per queue (runtime/functions/api.function.ts:29);
  `apiEventQueues` is gone and `ApiQueues` names its three layers (apps/api/layer.ts:62), its doc
  pointing to the Lambda's over its bindings. Probes with `MessageRetriedQueue` left out: the
  Lambda exit 0 before and exit 2 after (TS2379, 'Type MessageRetriedQueue is not assignable to
  type FunctionServices | PlatformServices'); `ApiQueues` exit 2 (TS377004 in
  runtime/host/api.host.ts:22 and apps/e2e); `chatQueues` exit 2 (TS377004 in the chat's unit
  tests). EventQueue's unit test pins it with a `@ts-expect-error` over `satisfies
  Layer.Layer<RepingedQueue, unknown, unknown>` (event-queue.test.ts:118), which fails as unused
  (TS2578) on a `string` key, even with an error type on `layerOver` (L8.243). The review's fixes:
  L8.243 that pin, L8.244 no `const` on `Key` (tsc infers the literal), L8.245 `ApiQueues`' doc,
  L8.246 a rewrap in decisions.md. L8.236's exception is cut from decisions.md › Clients from the
  context; aws.md and architecture.md no longer name the one list. Rejected: a second list of the
  chat's queues (typecheck already names each place) and dropping the type pin under
  effect-tests.md (it checks our own generic, as queue-worker.test.ts:109 does). make check green;
  make dev: identity 201, chat 201, message 202 through the web's /api, chat-initialized and
  user-message-created reaching the worker.

### Pieces

1. Effect and every `@effect/*` to 4.2.0 in the catalog, with what it breaks: the generated
   client's shorter names (`make api-snapshot`) and `exitStatus` in the spawner fake.
2. The page on `effect/ui`: `HtmlServer.renderToHtml` in the web's own `GET /` route, the health
   panel a component provided with `{ server: false }` so its query runs in the browser only,
   `HtmlHydrate.hydrate` in the client entry; a unit test of the server HTML first. Visible: the
   page in headless Chrome shows "API status: ok".
3. The client bundle typed by `runtime/functions/web-client-bundle.ts`, which the plugin fills;
   the `.d.ts` and the `__ALCHEMY_RUNTIME__` branch go.
4. The plugin's two defects of `Later`, by the Notes' option A: it finds the module it fills from
   the import's own specifier, and the web Lambda's build fails with a clear error when the
   module was never filled, instead of shipping an empty `/client.js`; and it registers the
   client's modules with `this.addWatchFile`, so under `make dev` a save of the web's client
   rebuilds `/client.js`. Shown by runs: the broken match first silent, then loud; an edit of the
   client's visible text reaches `/client.js` under `make dev`; the plan replaces nothing; the
   page shows "API status: ok". The second defect is left to Alchemy, by the owner's option A in
  the Notes (L8.22): its `Later` line stays open, with an upstream draft, and so does the run "an
  edit of the client's visible text reaches `/client.js`".
5. Three commands, by the owner's D2: `make dev` runs a tree's stage alone and refuses `prod` and
   `pr-<n>`; `make deploy` runs `prod` or `pr-<n>` alone and refuses a tree's; `make preview`
   runs today's `alchemy dev` on `<stage>-preview`; `make reset` destroys both of a tree's stages.
   The stack keeps its one shape here, so `make dev` and `make preview` still run the same
   Lambdas. Visible: `make preview` answers `/health`; `make deploy` on a tree's stage refuses.
6. The worker's receive loop leaves `apps/worker/__tests__/testing` for a module a process may
   import, its queue given by URL; the e2e use it unchanged. Visible: `make test-e2e`.
7. The dev processes: an entry per app in `runtime/dev/` serves `ApiApp`, runs `WorkerApp` under
   the receive loop and serves `WebApp` with its client bundle rebuilt on save and the page
   reloading itself, each over leaves read from its environment (the database's secret
   `Redacted`, the queues' URLs). Visible: each entry run by hand against a `make preview` stage.
8. The shape: under `make dev` the stack yields `Command.Dev` for the api, the web and the worker
   on ports from the tree's port base, and no Lambdas; under `make preview` and a deploy, the
   Lambdas as today. Visible: a save of the api, the web's server and its client shows in a few
   seconds; `make dev` in two trees at once; `make test-e2e` in two trees at once.
9. Docs and rules the change crosses: `docs/knowledge/tooling.md`, `aws.md`, `runtime/CLAUDE.md`,
   the decisions it reverses.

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
  `ALCHEMY_FLOCI_IMAGE`, which `FlociImage` adds to each stack's `secrets`
  (`deployment/platform/floci-image.ts`), and on `floci-ui` 0.8.0 as a container of its own, until a regular image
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
- **The e2e deploys through Alchemy's test harness** (`@alchemy.run/test`'s `Core.deploy` of
  `E2eStack`, the RDS instance alone, once per run from vitest's `globalSetup`, `dev: true`, the
  stage built by the setup as make builds it), never the CLI; its stage `test_<user>_<tree>` stays up between runs and goes on
  `make reset` — `repos/alchemy/website/src/content/docs/testing/test-harness.mdx:32-35,104-142`.
- **Trace ids:** the collector rewrites them into X-Ray's shape, locally and in prod; the app keeps
  drawing its own.
- **One stack, three modes** (the e2e's database aside, in `E2eStack`): a required config key `APP_COMPUTE=host|ecs`, with no default,
  branches the compute alone (`host`: `Command.Dev` processes; `ecs`: the ECS services, ALB and
  network); the data resources are declared once; `host` and `ecs` share the tree's dev stage and
  its data (the owner, 2026-11-30: "i worked on dev, create some data. and now want to test on
  local prod"), switching a mode deletes the other mode's app rows and keeps the data rows
  (`repos/alchemy/packages/alchemy/src/Plan.ts:2570-2602`, not run yet), and `make local-prod`
  refuses to start while `make dev` runs, as a deleted `Command.Dev` row leaves its process
  alive (`Command/Dev.ts:170-172`); `make` sets the key in each target.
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
  inspector port from `buildPorts`; the Postgres MCP is off until L9.
- **The database is private:** no `publiclyAccessible`; floci only stores the flag, and the host
  reaches the instance without it. On AWS, a subnet group and a security group come with the network in L5.
- **A dead consume loop is restarted by its host:** Alchemy's SQS loop dies on a receive or delete error
  by design; ECS restarts the task, and mode 1 waits for the next `make dev`. No retry of ours.
- **The queue inventory keeps its keys;** `Queues` re-keys it by the queue's name.

## Later

- CI pulls about 536 MB of images on every e2e run (floci `-jvm` 416 MB, `postgres:18-alpine` 120 MB); if the pull logged by L4 still adds more than 20-30 s, run on Blacksmith runners (`runs-on: blacksmith-2vcpu-ubuntu-2404`, $0.004/min, a Docker store that persists between jobs; Alchemy's own `check.yml:22` runs there) — `.github/workflows/ci.yml` — open
- floci's `-jvm` image ships its app twice (`COPY` then `chown -R`), 416 MB where about 308 MB would do; upstream draft `research/upstream/floci-jvm-image-double-layer.md` — done: moot, no `-jvm` image since L5.6, floci runs on Alchemy's default
- Split the stack into a resources stack and app stacks only when the AWS prod ticket (roadmap 9) needs the apps redeployed or destroyed without the database (local prod shares dev's stage instead, Knowledge "One stack, three modes"); Alchemy's own advice is to start with one stack (`repos/alchemy/website/src/content/docs/project-structure/monorepo.mdx:46-52`) — `runtime/app.stack.ts` — open
- An inspected worker's `Command.Dev` takes the inspector's URL as its own ("ready at
  https://debug.bun.sh/#localhost:6511/…"), as it has no port; nothing reads the worker's URL today —
  `runtime/app.stack.ts` (`worker-dev`) — open
- Run the api or the worker by hand (a terminal, an IDE) over the stack's resources: `make dev`
  without that app's `Command.Dev` (`alchemy dev --exclude api-dev`, unchecked: the stack's
  `apiUrl` output reads it, and an excluded dependency fails planning) and a target that hands the
  process its `processEnv`, whose names, secret ARN and process key only Alchemy holds, without
  printing it. Debugging is covered meanwhile by `make dev INSPECT=<app>` — `runtime/app.stack.ts:67-74`,
  `repos/alchemy/packages/alchemy/src/Cli/commands/flags.ts:142-145` — open
- The worker dies on one SQS receive or delete error and, in mode 1, stays down until the next
  `make dev`; ECS restarts its task. An upstream issue proposing a retry schedule for the consume loop (draft: `research/upstream/sqs-consume-or-die.md`) —
  `repos/alchemy/packages/aws/src/Server/SQSQueueEventSource.ts:30-115` — open
- Lambda on Bun: an upstream issue for a Bun runtime for `main` Lambdas; an image Lambda gets no
  typed bindings — `repos/alchemy/packages/aws/src/Lambda/Function.ts:530,560-590` — open
- One floci per worktree (port and container name per stack or stage): an upstream PR; until
  then the trees share one floci — `repos/alchemy/packages/aws/src/Local/FlociServices.ts:60` — open
- floci's state lost on a Docker restart: a comment on Alchemy issue 2724 with our case —
  `repos/alchemy/packages/aws/src/Local/Floci.ts` — open
- The local CloudWatch images: on each Alchemy or floci release, check whether the floci image
  Alchemy pins serves X-Ray and its `floci-ui` shows traces; then drop the `-jvm` override and the
  separate `floci-ui` container — `repos/alchemy/packages/aws/src/Local/Floci.ts:47`,
  `FlociServices.ts:60` — done: moot, floci runs on Alchemy's default image with no `floci-ui` or collector since L5.6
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
  block) — done: moot, floci runs on Alchemy's default image with no `floci-ui` or collector since L5.6
- The collector and floci-ui reach floci at `host.docker.internal:4566`, which Docker Desktop
  resolves; a Linux CI runner needs `extra_hosts: host-gateway` or the bridge address (I assume,
  not run) — `probe/L1-5/alchemy.run.ts:7` — done: moot, floci runs on Alchemy's default image with no `floci-ui` or collector since L5.6
- An RDS create in floci waits one whole 10 s poll though Postgres is ready in about 1 s (L1
  question 6): an upstream issue or PR for a shorter poll when the provider runs on floci —
  `repos/alchemy/packages/aws/src/RDS/DBInstance.ts:1700` — open
- Our migrator as an `Alchemy.Action` reruns only when its input changes, so the input has to
  carry the migrations folder's hash; it also needs the database password at deploy, which with
  `manageMasterUserPassword` means reading the managed secret in the Action (not run) —
  `repos/alchemy/packages/alchemy/src/Action.ts:17-18`, `probe/L1-6/src/resources.ts` — open
- The log group and stream are fixed in `collector.yaml` (`/app-template/probe-l15/otel`, `otel`);
  per stage and per service names, and who creates the group in prod (the exporter did it here) —
  `probe/L1-5/collector.yaml` (`awscloudwatchlogs`) — done: moot, floci runs on Alchemy's default image with no `floci-ui` or collector since L5.6; the logs go to stdout
  locally, and prod's log groups are the deployment ticket's
- `alchemy dev` starts its own `floci-ui` 0.7.0 beside the 0.8.0 container; how the two coexist
  (ports, a second console) was not run — `repos/alchemy/packages/aws/src/Local/FlociServices.ts:60`
  — done: moot, floci runs on Alchemy's default image with no `floci-ui` or collector since L5.6
- Whether floci-ui 0.8.0 shows a span tree and a trace-to-log link: not shown, `probe/L1-5/ui.sh`
  prints one trace row; if it shows neither, a Logs Insights query by trace id as a documented step
  instead — `probe/L1-5/ui.sh` — done: moot, floci runs on Alchemy's default image with no `floci-ui` or collector since L5.6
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
  serving"), so a script that waits for the stack (L5's smoke run, L9's play) must stop on
  `run failed` in the log, not on the process's exit: L1 question 1 waited 300 s twice so —
  `repos/alchemy/packages/alchemy/src/Cli/exec.ts:97-101`, `probe/L1-1/run.sh:20-21` — open
- Mode 1's edit loop: an edit of `apps/api` restarts its `bun --watch` process and replans the
  stack, which imports it; time both, and whether `Command.Dev` stays a noop, by a run —
  `repos/alchemy/packages/alchemy/src/Cli/exec.ts:196-218` — open
- `alchemy drift --repair` on a local stage after a floci restart: whether the bucket and RDS come
  back, whether migrations run again, and its cost on a healthy stage, by a run before L2 —
  `repos/alchemy/packages/alchemy/src/Drift.ts:195-198,300-316` — done: all 8 back under the
  same names with the migrations, 13.3 s; about 1.5 s on a healthy stage (L1 floci repair)
- On a release with PR 2822, drop the `drift --repair` call from `scripts/stage/run.command.ts:17` and `make test-e2e` —
  https://github.com/alchemy-run/alchemy/pull/2822 — open
- Upstream: the S3 bucket's reconcile skips its create when state holds an output, against
  Alchemy's own reconciler doctrine — `repos/alchemy/packages/aws/src/S3/Bucket.ts:2110` — open
- Upstream: on a failed apply `ALCHEMY_DEV_ONCE` waits forever, against its comment "Single-pass
  runs park nothing" — `repos/alchemy/packages/alchemy/src/Cli/exec.ts:235-240,259-260` — open
- How the worker reads `ANTHROPIC_API_KEY` so it never lands in `.alchemy/state` (Alchemy records every `Config` read of a runtime's init, `repos/alchemy/packages/alchemy/src/Platform.ts:572-577`); ECS `secrets` in L5 — the owner, 2026-11-29 — open
- A GitHub Actions workflow that runs the migrations of a chosen branch or main against a stage (the owner, 2026-11-29); with the RDS `migrations` prop that is a deploy of the database resource, e.g. `alchemy deploy --stage <s> --include <the Db's FQN>` (I assume, not run; `repos/alchemy/packages/alchemy/src/Cli/commands/flags.ts:140-143`); belongs to roadmap ticket aws-deployment (9) — open
- The Postgres MCP back on, its `DATABASE_URL` from the stack's output, in L9 — the owner, 2026-11-29 — open
- A stage on AWS must not keep the bucket's local-only `forceDestroy: true` (a destroy would empty
  it); the branch by `APP_COMPUTE` in L5, or by stage — `runtime/resources/s3.resource.ts:9` —
  open
- Any Alchemy run without the Makefile's `ALCHEMY_FLOCI_IMAGE` (a bare CLI call, another tree on an older
  Makefile, L4's test harness) recreates the shared `alchemy-floci` on the pinned `alchemy.3` image and every
  stage loses its resources, as a bare `alchemy drift` did in L2 —
  `repos/alchemy/packages/aws/src/Local/Floci.ts:315-318,506-516` — done in L4.5: `FlociImage` in
  each stack's `secrets`; still open for L5's ECS sidecar, which reads only the shell and
  `--env-file` (`repos/alchemy/packages/alchemy/src/Local/RpcServerEnvironment.ts:55-65`) — done:
  moot, no image pin since L5.6 and no ECS since L5's Shape; `make worktree-remove` refuses a tree
  that pins another image (L5.54)
- `alchemy drift` reads the state and runs no stack program, so `make dev`'s repair passes without
  `APP_COMPUTE` and only the deploy refuses it; harmless while make sets it —
  `repos/alchemy/packages/alchemy/src/Cli/commands/drift.ts:45-52` — open
- `@alchemy.run/aws` exports `./Bootstrap/*` with its types pointing at `src/`, so an import of
  `Bootstrap/Ecs` typechecks Alchemy's own sources under our options (TS2375 and TS2307 in
  `alchemy/src`); `deployment/platform/main.ts` is left out of `tsc -b` for it; an upstream issue for
  `lib/` types — `deployment/tsconfig.json:22`, the package's `exports["./Bootstrap/*"]` — open
- The main tree's `.env` needs `WORKTREE_N=0` by hand before its `make dev`, as `make worktree`
  writes only a worktree's, and `make setup` leaves an existing `.env` alone, so after the merge the
  main tree breaks on `make dev`; to settle before the PR merges — `kernel/config/config.ts:10` —
  done: moot, `WORKTREE_N` went in piece 6; `make setup` writes the main tree's `STAGE` into an
  existing `.env` too (L5.53)
- Alchemy's receive loop traces each long-poll and delete of every queue as a trace of its own, so
  X-Ray and floci-ui fill with poll traces (57 listed after a few minutes of `make dev`); drop them
  in the collector or ask upstream — `repos/alchemy/packages/aws/src/Server/SQSQueueEventSource.ts:35-110`,
  `deployment/telemetry/collector.yaml` — done: moot, no collector since L5.6 and no receive loop
  since the worker became a Lambda per queue (piece 5)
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
  `docs/knowledge/tooling.md:177-178` — done: L8.62's run, two trees on ports 3080 and 3010 (L8's
  Notes)
- `find-trace.sh` keeps its own copies of the api's port and the stage, which can drift from
  `deployment/deployment-ports.ts` and the Makefile's `DEV_STAGE` — `deployment/telemetry/find-trace.sh:6-10` —
  done: moot, `find-trace.sh` went with the collector (L5.6), the ports in piece 6, `DEV_STAGE`
  in L5.53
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
- A run killed mid-test (Ctrl-C, a crash) leaves its tests' `e2e<hex>` queues and buckets in floci;
  no Alchemy state holds them, so `make reset` misses them too —
  `kernel/aws/__tests__/testing/e2e/aws.test-layer.ts:20` — open
- `deleteBucket` reads only the first 1,000 keys and aborts no open multipart upload; enough for
  today's test buckets — `packages/aws/__tests__/testing/e2e/bucket.test-util.ts:8` — open
- `S3BucketFromConfig` has no reader left; removing it rewrites architecture.md › Add a store's
  client. `PgClientFromConfig` stays: `runtime/dev/api.dev.ts` and `worker.dev.ts` read it since
  L8.48 (`git grep PgClientFromConfig`) — `kernel/aws/aws.client.ts:57` — open
- `make check` passes on a warm `tsc` cache that hides failures in projects it does not rebuild
  (L4.8's TS377035, the TS377034 of CI run 46429555016); a cold typecheck before the PR or in a
  hook would catch them — `Makefile:128` — open
- CI's gate matrix lists `check`'s gates by hand, and its comment restates them: a gate added to
  `check` and missed in CI fails nothing — `.github/workflows/ci.yml:15-32` — open
- The e2e job's `wait` takes no PID, so a failed pull still logs "pulled in N s" and the test pulls
  again; the job sets no `timeout-minutes` — `.github/workflows/ci.yml:73-97` — open
- If CI gets 429 from Docker Hub (100 anonymous pulls per 6 hours per IP), log in through
  `docker/login-action` — the owner, 2026-11-30 — `.github/workflows/ci.yml` — open
- The tests verify floci's certificate through `NODE_EXTRA_CA_CERTS`, which Alchemy skips when the
  caller already set it: with `NODE_EXTRA_CA_CERTS=/etc/ssl/cert.pem` (a company proxy) 65 of 86
  tests fail on "self signed certificate in certificate chain" while the setup, which verifies
  nothing, passes (the review's run); one TLS policy for both —
  `packages/db/__tests__/testing/e2e/postgres.test-layer.ts:47`,
  `runtime/__tests__/testing/e2e/e2e.test-setup.ts:41` — open
- `WorkerTest`'s loop ends on one failed receive, delete or decode (`Effect.forever` then
  `orDie`), and the test then waits out its timeout with no cause shown; Alchemy's loop skips the
  batch by `Effect.exit` (claimed, not run) — `packages/aws/queue/queue-receiver.ts:43` (L8.46) — open
- A message whose `traceparent` attribute holds no string decodes to `{ stringValue: undefined }`,
  which `SqsEvent` refuses; `QueueSender` always sends one today —
  `packages/aws/queue/queue-receiver.ts:28` (L8.46), `deployment/queue/queue-consumer.layer.ts:15` — open
- `QueueReceiver.poll` drops `deleteMessageBatch`'s `Failed`: SQS answers a refused entry (a
  stale receipt handle) with success, the message returns after its visibility timeout and
  `consume` runs on it again, unseen (hunt, claimed, not run; it predates L8.45). Option: fail
  when `Failed` is not empty, which ends the loop as its doc says —
  `packages/aws/queue/queue-receiver.ts:35` (L8.47) — open
- `QueueReceiver.poll` gives each delete entry its `MessageId` as `Id`: a standard queue may
  return one message twice in one receive, SQS then refuses the batch with
  `BatchEntryIdsNotDistinct` and the loop ends as the `WorkerTest` line above says (hunt,
  claimed, rare, not reproducible on floci). Option: the index as `Id` —
  `packages/aws/queue/queue-receiver.ts:38` (L8.47) — open
- `DROP DATABASE e2e_template WITH (FORCE)` on every run: two `make test-e2e` in one tree at once
  (or `make check` beside it) kill each other's template copies (claimed) —
  `deployment/__tests__/testing/e2e/e2e.test-setup.ts:52` — done: settled by the owner's stage
  per tree, one `make test-e2e` per tree at a time, which `tooling.md` says (L5.53)
- The setup builds the test stage from `process.env.USER` and `process.cwd()` and the Makefile
  builds it again (`TEST_STAGE`): with `USER` unset they name different stages, and a change to one
  formula misses the other; pass it from make as one value read through a `Config` —
  `deployment/__tests__/testing/e2e/e2e.test-setup.ts:25`, `Makefile:72` — done: no stage
  formula; `make` passes the tree's `STAGE` from `.env`, the setup reads it through the kernel's
  `treeStage` (L5.53)
- `apps/api` does not declare `@effect/sql-pg`, which `ApiApp`'s emitted type names — `apps/api/package.json` — open
- Naming, judgement: `deployment/platform/floci-image.ts` exports a `ConfigProvider` layer with no
  role suffix; `apps/CLAUDE.md:5-14` narrates the apps' test wiring, which `tooling.md › Tests` owns —
  `.claude/rules/naming.md`, `.claude/rules/claude-md.md` — open
- This piece's first runs left a database named `template` on the test stage's instance (before
  the `e2e_template` rename); it goes with `make reset` — `deployment/alchemy.e2e.ts` — done: the
  old test stage was destroyed by `make reset` (L5.52, L5.53)
- Upstream: `@alchemy.run/test` ignores `MakeOptions.dotAlchemy` for the deploy's state —
  `repos/alchemy/packages/alchemy/src/EvalStack.ts:38-49`, `repos/alchemy/packages/alchemy-test/src/Core.ts:364-374` — open
- Aurora's sleep and wake: the 15-30 s resume from 0 ACU, whether a Lambda's pool keeps it awake, warm-up options; the owner settles it after L5 — research of 2026-12-01 — open
- Connection caps for AWS: api `maxConnections` and `maxEnvironments`, a `MaximumConcurrency` per
  queue (`consumeQueueMessages` passes only `batchSize`, `Lambda/QueueEventSource.ts:54-60`); the
  network stays public, no VPC or NAT, on the owner's word of 2026-12-01 — for the AWS deployment
  ticket; the api's `maxConnections: 1` went with `apiPool` (L8.234): an invocation's pool opens
  connections as its statements ask, up to `@effect/sql-pg`'s default 10 (`PgPool.ts:232`); no
  request path of the api runs statements concurrently today (grep, review of L8.233-L8.234, intent
  5) — open
- The reply's transaction stays open across the model's calls (`reply-chat.service.ts:98`); closing it before the call is what lets RDS Proxy help replies — done: the model's calls run before one short transaction that writes the cut, the reply and the Run (L8.173-L8.179)
- Stream the reply (`streamText`) so no idle cut applies on any runtime — open
- Upstream drafts: `Lambda.QueueEventSource` filters no ARN (`QueueEventSource.ts:65-72`, Kinesis does at `StreamEventSource.ts:91`); `SQS.SendMessage` writes no `traceparent` though the consumer reads it; floci is recreated silently on an image mismatch, wiping every stage (`Local/Floci.ts:547-574`) — `research/upstream/` — open
- A deployed stack per journey stand, timed against the in-process stand, with a fixture worker faking the assistant — after L5 piece 3 — open
- Aurora on floci needs `engineVersion: '18'` (floci's default image is postgres 16.3, our migrations call `uuidv7()`) and `parameterGroup: { family: 'aurora-postgresql18' }`; probe of 2026-12-01 passed with both, `direct` migrations, one pool pid per Lambda environment — L5 piece 5 — open
- Aurora's sleep, when the owner takes it up: `@effect/sql-pg`'s `connectTimeout` defaults to 5 s (`repos/effect/packages/sql/pg/src/internal/config.ts:103`) against a 15-30 s resume, and a WebFunction's default timeout is 30 s (`WebFunction.ts:87`); options: min 0.5 ACU ($43.8/month, no wait), min 0 with early wake from the page, a longer `SecondsUntilAutoPause`; floci can simulate the delay with `FLOCI_SERVICES_RDS_AURORA_RESUME_DELAY_MILLIS` — open
- Batch the title queue if titles ever come in volume; replies stay at `batchSize: 1` — open
- Upstream draft: let a stack pass env to floci (`FlociServices.ts:60` calls `ensureFloci({ port })` only), e.g. `FLOCI_SERVICES_LAMBDA_CONTAINER_IDLE_TIMEOUT_SECONDS` to keep dev Lambdas warm — `research/upstream/` — dropped: the owner removed `make preview`, 2026-12-03 ("ok let's remove preview completely. I see this is a lot of issues", then "ok, remove preview"; L8.146); no Lambda runs in floci now
- Deploy-time migrations connect with a fixed 15 s (`RDS/MigrationConnection.ts:19`), about Aurora's resume time; a deploy on a paused cluster may fail — open
- CI's e2e pull reads floci's image from `repos/alchemy`: a catalog bump without a new vendor
  pulls the old tag, and the step's bare `wait` passes a failed or empty pull, so the e2e pulls
  the image inside its timeout unseen; fail the wait step on an error in `pull.log`, or compare
  the vendored version with the catalog's — `.github/workflows/ci.yml:66-71` — open
- A dev stage deployed before L5.6 still holds the collector's and `floci-ui`'s
  `Docker.Container` rows, which the stack, without the Docker provider, cannot delete; L5.6's
  `Decision:` says to run `make reset` before pulling it. A troubleshooting row in
  `docs/knowledge/aws.md` once a run shows what `make dev` prints on such a stage (not run) —
  `runtime/app.stack.ts` — open
- `deployment`'s guard admits any one-segment `@app-template/application/<name>` but `http-api`
  and `use-cases`, so a new top-level entry of `application` that is no module (a `./shared`)
  passes unrefused (the L5.9 review's probe); an allow-list of the modules by name, or the
  deny-list's update as a line in `application/CLAUDE.md`, when such an entry is added —
  `.misc/lint/biome-imports.grit:72-80` — open
- `WorkerFunctions` checks that each queue has a key, not that the key's Lambda reads that queue:
  `'chat-initialized'` mapped to `MessageRetriedWorker`, or a `main.ts` passing another queue's
  `queueWorkers` entry, typechecks, and that queue's messages go unread to its dead-letter queue
  (piece 5's review, `claimed`); a key derived from `worker.queue`, or a Lambda type that carries
  its queue — `runtime/app.stack.ts:35-40`, `runtime/worker/<queue>.function.ts` — done: L7.13
  keys the record by the Lambda's id `<queue>-worker`, L7.14 builds the id and the init from one
  worker (`createWorkerFunction`)
- The worker Lambda has no startup database check (`PgClientPerInvocation` drops the host pool's
  `select 1`), and `QueueWorker.consume` acknowledges a failed handler, so with a wrong URL, a
  failed secret read or RDS down every message is deleted after one "queue message failed" log
  and its Run stays `queued`, unredelivered (piece 5's review, `claimed`); a connection failure
  that fails the invocation so the message reaches the dead-letter queue, or a probe in the init
  — `runtime/resources/database.resource.ts:123`, `packages/aws/queue/queue-worker.ts:22-26`,
  `application/chat/services/reply-chat.service.ts:63-65` — open
- On undici the assistant's 10-minute idle limit is not read (`waitForAnswer`'s
  `FetchHttpClient.RequestInit`), and `layerUndici` sets `bodyTimeout: 0`, so a silent Anthropic
  connection holds the call until the 14-minute interrupt; the Lambda then times out, the message
  returns after the 900 s visibility and logs `RunNotFoundError`, and `llm.client.ts`'s comment
  no longer covers this path (piece 5's review, `claimed`); a timeout on the answer call itself
  (`Effect.timeout`), not a client setting — `kernel/llm/llm.client.ts:7-13`,
  `runtime/functions/worker/worker.init.ts:32-34` — open
- `make worktree` writes an empty `.env` when the main tree has none: `grep … || true` also
  swallows grep's exit 2 for a missing file, and the first sign is a `ConfigError` for
  `ANTHROPIC_API_KEY` at deploy (piece 6's review, `claimed`) — `.claude/skills/lab/worktree.sh:17` — open
- The smoke test names the test stage a second time, as the e2e run's setup does; piece 9's stage
  named once by the setup removes the copy (piece 6's review, rules, judgement) —
  `deployment/__e2e__/smoke.e2e.ts:16`, `deployment/__tests__/testing/e2e/e2e.test-setup.ts:25` —
  done: the smoke test went (L5.38)
- Naming, judgement (piece 6's review): `AnthropicAssistant` → `ChatAssistantAnthropic`
  (`<Service><Variant>`); `layerPgClientFromBindings`, a module function, not a static, beside
  `<Service>FromBindings` constants; `createAppStack` returns the app's resources and outputs, not
  a stack; `runtime/CLAUDE.md:3-9` lists files the folder shows —
  `runtime/functions/worker/worker.init.ts:39`, `runtime/resources/database.resource.ts:103`,
  `deployment/deployment-stack.ts:36`, `.claude/rules/naming.md` — open
- Under `make dev` a save of the web's client (`apps/web/app/main.ts`, or a module only it
  imports) rebuilds no `/client.js`: the plugin builds it in a separate `Bundle.build` and calls
  no `this.addWatchFile`, and no dev watch runs over a `WebFunction` at all
  (`repos/alchemy/packages/aws/src/Providers.ts:1416`, `Local/FlociServices.ts:94-96`), so the Shape's "a save
  makes a new revision in about 4 s" holds only for the server's code (piece 7's review,
  `claimed`); a dev rebuild of a `WebFunction` that honours a plugin's `this.addWatchFile`, asked
  of Alchemy by the draft `research/upstream/webfunction-dev-rebuild.md` (the owner's option A,
  L8.22), which upstream's issue #3427 and open PR #3516 already cover, so it is not filed; the
  owner's later word moves dev to `Command.Dev` processes (L8's Notes); until then, restart `make dev` — `runtime/functions/web.function.ts:32-52` — done: under `make dev` the web runs as a process that rebuilds its client on a save (L8.62, 0.32 s); `make preview` keeps the Lambda's rebuild-free build: from
  the root an edit of `apps/web/app/main.ts` logged no reload in 30 s, while one of
  `apps/api/health/health.handler.ts` reloaded the api and the web (2026-12-01, L5.52); Alchemy's
  Bun watcher tracks only the modules the stack imports (`Cli/exec.ts:196-201`)
- The forward dies on every failure (`Effect.orDie`), so an api it cannot reach answers 500, not
  502, and only the logger's line records why (piece 7's review, `claimed`); transport errors
  mapped to a 502 — `apps/web/server/api-forward-route.ts:31` — done: moot, the forward and its
  file went in L5.62
- `FLOCI_ENDPOINT` is read through `Config` in the web's init, so a deployer whose shell or
  `.env` sets it binds that value at plan, and it wins over floci's inside the Lambda
  (`repos/alchemy/packages/alchemy/src/Platform.ts:573-577`); nothing sets it today (piece 7's
  review, `claimed`); a read Alchemy does not bind — `deployment/web/web.runtime.ts:77` — done:
  moot, the web's read went with the forward in L5.62; the one left,
  `deployment/postgres/pg-client.layer.ts:29`, runs inside the binding's connection at runtime,
  which a plan does not run (`claimed`), and its choice has the Later line "The certificate is
  verified unless `FLOCI_ENDPOINT` is set"
- `roadmap.md › security-hardening` and the entries before it still name what pieces 1-7 removed
  (`BunHttpServer.layer` in the apps' `layer.ts`, `deployment/local`, "the three dev servers"),
  and `aws-deployment` (9) still deploys the web on Nitro's `aws_lambda` output, which only entry
  7's fallback keeps since L8.19 (L8.19's review); piece 9's docs pass —
  `docs/knowledge/roadmap.md:155,177,191,391,401,416` — open
- `make reset` and `make test-e2e` run `alchemy destroy` and `alchemy drift --repair`, which
  resolve live mode, on stages whose rows are stamped `local`; whether they reach only floci (the
  row's stamped mode picks its provider, `ProviderMode.ts:15-19,109-112`) or build the real AWS
  chain first was not run — `Makefile:27-28,134`,
  `repos/alchemy/packages/alchemy/src/Cli/commands/deploy.ts:247-271` — open: on a machine with
  no AWS credentials (no `~/.aws`, no `AWS_*` variable) `make reset` deleted every row "(local)"
  (2026-12-01, L5.52, L5.53); with credentials present it was not run
- No test runs `runtime/` since the smoke test went (L5.38): the api's bundle importing no AWS
  SDK (`docs/knowledge/aws.md:22`; L5.25's run: with `"sideEffects": false` removed every request
  got 502) and a Lambda init that fails on floci (`createWorkerFunction`'s init,
  `PgClientPerInvocation`, `webInit`) show only on a deploy, as `make dev` runs the apps as
  processes (the smoke removal's review, `claimed`; reworded after L8.146); a deployed smoke test again, or a check that the api's built bundle imports
  no `@aws-sdk` —
  `runtime/functions/api.function.ts:53`, `runtime/functions/worker/worker.init.ts:59-69`,
  `runtime/resources/database.resource.ts:123`, `runtime/functions/web.function.ts:56` — open
- The stages on AWS are named by a pattern, `prod` and `pr-<n>`: a new deployed stage (a
  `staging`) left out of it deploys with its state on the deploying machine's disk, which CI
  discards, and its next deploy finds no state — `runtime/app.stack.ts:43-46` — open
- `SecondsUntilAutoPause` is 300 s, AWS's minimum and default, picked without a measure; the
  owner's sleep question (the Later line on Aurora's sleep) sets it —
  `runtime/resources/database.resource.ts:20` — open
- The worker's connection waits `@effect/sql-pg`'s default 5 s
  (`repos/effect/packages/sql/pg/src/internal/config.ts:103`), as `PgClientPerInvocation` gives
  `SQL.PostgresLayer` no `connectTimeout`, while the api's pool waits 45 s; on AWS the cluster
  pauses after 300 idle s (`runtime/resources/database.resource.ts:20`), so the first message after
  an idle spell may fail its connect and, as the Later line on the worker's missing database check
  says, be deleted with its Run `queued` (piece 8's review, `claimed`); `SQL.PostgresLayer` takes
  the pool's options beside `url` (`repos/alchemy/packages/sql/src/Postgres.ts:16-18`); part of the
  owner's sleep question — `runtime/resources/database.resource.ts:124` — done in L8.234 (45 s for
  both, the owner's ok to [D:ai] 2)
- `NODE_EXTRA_CA_CERTS=/var/runtime/ca-cert.pem` is documented for managed Lambda Node runtimes
  (`repos/alchemy/website/src/content/docs/aws/data/drizzle-aurora.mdx:93`); the api and the web
  are `WebFunction`s, built on `lambda-web`
  (`repos/alchemy/packages/aws/src/Lambda/WebFunction.ts:4`), where no source shows the file;
  when it is missing Node only warns, and `verify-full` fails every api query on AWS (piece 8's
  review, `claimed`); a check on a deployed `WebFunction`, or the RDS bundle shipped —
  `runtime/resources/database.resource.ts:70`, `runtime/functions/api.function.ts:19` — open
- The certificate is verified unless `FLOCI_ENDPOINT` is set, a variable the emulator owns: a
  Lambda on AWS given it by any env source drops to `no-verify` and nothing says so. Nothing binds
  it today: the URL, and the read with it, resolves only on connect
  (`repos/alchemy/packages/sql/src/Postgres.ts:49-50,68`), never at plan, where Alchemy binds a
  `Config` read (`repos/alchemy/packages/alchemy/src/Platform.ts:573-577`) (piece 8's review,
  `claimed`); a setting the stack binds on its AWS stages —
  `runtime/resources/database.resource.ts:85` — done: moot, L8.147 dropped the read with
  `make preview`, the Lambdas' only run on floci; the URL always asks for `verify-full`
- `engineVersion: '18'` reaches `ModifyDBCluster` on each update of a cluster that reports a full
  version (`18.7` in piece 8's probe), as reconcile sends it whenever it differs from the observed
  one (`repos/alchemy/packages/aws/src/RDS/DBCluster.ts:795`); AWS may refuse a version below the
  running minor, which fails the deploy (piece 8's review, `claimed`); Alchemy's guides pin a
  full version (`repos/alchemy/website/src/content/docs/aws/data/drizzle-aurora.mdx:29`); a full
  version that floci and AWS both serve — `runtime/resources/database.resource.ts:45` — open
- `verify-full` holds only where the function also spreads `databaseCaEnv`: a new Lambda that
  binds `Database` without that `env` typechecks and runs on floci, and on AWS fails its first
  query (piece 8's review, `claimed`); the `env` given with the layer as one value its runtimes
  spread — `runtime/resources/database.resource.ts:70`, `runtime/functions/api.function.ts:19`,
  `runtime/functions/worker/worker.init.ts:24` — open
- Naming, judgement (piece 8's review): `databaseProps` reads as plain props while it declares the
  network and the security group (name-and-body.md 3); a name for what is true after it, or the
  network taken out — `runtime/resources/database.resource.ts:30`,
  `runtime/e2e.stack.ts:20` — open
- Probe `@alchemy.run/test`'s own runner (`alchemy-test`, which names the run's stage itself,
  `repos/alchemy/packages/alchemy-test/src/cli.ts:205-235`) against our vitest `globalSetup`
  and `Core.deploy`: whether it would replace the setup and the Makefile's stage passing —
  `runtime/__tests__/testing/e2e/e2e.test-setup.ts` — open
- The worker Lambdas update on every deploy with no code change: a second `make dev` on
  `app-template_alchemy-move`, nothing changed since the first, logged "Plan: 3 to update", the
  three workers ("Done: 3 succeeded (4.5s)", 2026-12-01); a reload after an api edit planned only
  the api and the web, so it is the fresh process's plan, not every plan —
  `runtime/functions/worker/` — open
- A tree whose `.env` has no `STAGE` gets Alchemy's defaults, which differ per command:
  `dev_<user>` for `alchemy dev`, `live_<user>` for `drift` and `destroy`, `test_<user>` for the
  e2e setup, so its `make dev` repairs and its `make reset` destroys no stage it deployed (as the
  owner asked, `--stage` only when set) — `Makefile` (`STAGE_FLAG`),
  `repos/alchemy/packages/alchemy/src/Cli/commands/flags.ts:42-58` — done: moot, the scripts
  refuse a tree with no `STAGE` since L6.11 and L6.12, and CI names its own (L6.15)
- One e2e file runs only by a bare vitest, which deploys to `test_<user>`, not the tree's stage:
  `make test-e2e` takes no file — `Makefile` (`test-e2e`), `docs/knowledge/tooling.md` — open
- `README.md`'s quick start still shows the api and the web on the host (`localhost:3000`,
  `localhost:3001`, the curl session against them, "then the web on the host"), and
  `.misc/readme/infrastructure.svg` the old stand; pieces 6 and 7 moved both into floci's
  `WebFunction`s, whose URLs are the stack's outputs — `README.md:52-92` — open
- `make worktree-remove` reads a tree's floci image from a pin in its `deployment/*.ts` or its
  installed Alchemy's default; an image set elsewhere (`ALCHEMY_FLOCI_IMAGE` in the shell or the
  tree's `.env`, which Alchemy reads first, `repos/alchemy/packages/aws/src/Local/Floci.ts:314-323`;
  a pin outside `deployment/`) passes unseen — `.claude/skills/lab/worktree-remove.sh:18-22` — open
- `make worktree-remove` on a tree whose `.env` has no `STAGE` (or a tree made before L5.52, its
  state in `deployment/.alchemy`) resets a default stage, then removes the folder with the real
  stage's state, so its resources stay in `alchemy-floci` with nothing to destroy them; no tree
  in `git worktree list` is such on 2026-12-01; goes with the `ALCHEMY_STAGE` `[D:ai]`, else a
  refusal when `.env` has no `STAGE`; a tree with no `STAGE` now stops at its `make reset`, which
  refuses it since L6.11, before the removal (`set -eu`) — `.claude/skills/lab/worktree-remove.sh:31`
  — open
- `awsConfig.stage` keeps the word of the tree's Alchemy stage for the kernel's resource prefix,
  read from `RESOURCE_STAGE`, so its doc comment tells the two apart; `resourceStage` drops the
  pun (four callers) — `kernel/config/config.ts:7-13` — open
- The tree's stage format, `<app name>_<tree name>`, is restated beside its author
  (`docs/knowledge/tooling.md › Worktrees`) in `Makefile:11-13`, `.env.example:3-4`,
  `.claude/skills/lab/worktree.sh:3-5`, `kernel/config/config.ts:17-20` and
  `docs/knowledge/aws.md:12`; each could link it instead — open
- L5.54's body cites the recreate on an image mismatch as `Floci.ts:536-574`; it is
  `repos/alchemy/packages/aws/src/Local/Floci.ts:547-579`; the PR's squash body replaces it — open
- The page calls only `/health`; a call of a route behind the identity cookie from the page
  needs `credentials: 'include'` in its fetch, `HttpRouter.cors({ credentials: true })` with a
  named origin (never `*`), and the cookie `SameSite=None; Secure`, as the web and the api are two
  sites — `apps/api/identity/identity.handler.ts:24-26`, `kernel/config/config.ts:52` — done in L8.188-L8.189: the page calls `/api` on its own origin and the api sends no CORS
- `CORS_ORIGIN: '*'` sits in the stack's settings for every stage, primary over the CLI's env;
  a stage on AWS needs the web's domain there, with `NODE_ENV` beside it, in `aws-deployment` —
  `runtime/app.stack.ts:24-25` — done in L8.188-L8.189: the page calls `/api` on its own origin and the api sends no CORS
- A page without `<meta name="api-url">` calls the api on its own origin, as `baseUrl` is then
  `undefined`, and the panel says only "API unavailable"; the server always renders it under the
  name both share (piece 10's review, `claimed`); the layer dies naming the missing `<meta>`, as
  `apps/web/app/main.ts:7` does for the panel, once a unit test has a DOM (the root
  `vitest.config.ts` has none) — `apps/web/shared/api.client.ts:20` — done in L8.188-L8.189: the page calls `/api` on its own origin and the api sends no CORS
- `API_URL` is read as `Config.String`, where the forward read `Config.URL`, so a malformed value
  reaches the page unchecked; the stack binds it from the api's URL
  (`runtime/app.stack.ts:65`) (piece 10's review, `claimed`); `Config.URL`, rendering its
  `href` — `apps/web/layer.ts:16` — done in L8.188-L8.189: the page calls `/api` on its own origin and the api sends no CORS
- Each browser `POST` with JSON pays a preflight (13 ms warm on floci), as the CORS layer sets
  no `maxAge`; set it if the round trip shows on AWS — `kernel/config/config.ts:52` — done in L8.188-L8.189: the page calls `/api` on its own origin and the api sends no CORS
- The README's table and its picture still show `apps/api` and `apps/web` as host processes on
  :3000 and :3001; L9 rewrites both for the Lambdas — `README.md:66-80`,
  `.misc/readme/build.py:322-345` — open
- Upstream draft: `AWS.Lambda.WebFunction` has no `precreate`, so the stack cannot also pass the
  web's URL to the api as `CORS_ORIGIN` (a fresh stage refuses the cycle); with it, `*` goes —
  `research/upstream/webfunction-precreate.md` — open
- A child killed by a signal (SIGTERM, SIGKILL, the OOM killer) ends a command with exit 1 and a stack
  trace, not 128 plus the signal, against `scripts/CLAUDE.md`'s "its exit code becomes the
  script's"; Effect's spawner fails `exitCode` with a `PlatformError` whose message alone names the
  signal (`repos/effect/packages/platform/node-shared/src/NodeChildProcessSpawner.ts:755`); a
  Ctrl+C is fine, as Alchemy exits 130 itself (piece 1's review, hunt, `shown`; piece 2's, for
  vitest under `make test-e2e`) — `scripts/scripts-foreground.ts:43` — open
- `make dev STAGE=` passes `-s` with no value, and `STAGE=pr-12 make dev` runs the tree's `.env`
  stage, as the Makefile's `STAGE :=` parse makes `STAGE`'s origin `file` (piece 1's review, hunt,
  `shown` by `make -n`); piece 2 removes that parse, and then `$(if $(STAGE),-s $(STAGE))` covers
  both — `Makefile:87` — done: L6.14, `-s` only for a non-empty `STAGE` on make's command line
- `runAlchemy`'s exit check is a bare `if` where `effect-style.md` asks for `Effect.filterOrFail`
  with a named predicate, and its doc ends in history ("as the Makefile ran it"); fix with the next
  piece that edits the file (piece 1's review, rules, judgement) — `scripts/scripts-alchemy.ts:34,37`
  — done: L6.12, `Effect.filterOrFail(isSuccess, …)` in `scripts/scripts-foreground.ts`
- `runInForeground` has one caller, `runAlchemy`; inline it after pieces 3 and 4 unless one of
  them spawns another program through it (piece 1's review, rules, judgement) —
  `scripts/scripts-alchemy.ts:23` — done: moot, `test-e2e` runs vitest through it since L6.12
- `reset -s prod` or `-s pr-<n>` (`make reset STAGE=prod`) destroys a deploy stage on AWS with
  `--yes` and no prompt, as the Makefile's `destroy` did before; a refusal of the deploy kind, or
  a confirm behind `--yes` as piece 3 gives `remove-worktree`, with `aws-deployment`, before any
  such stage exists (piece 2's review, hunt `claimed`, rules judgement) —
  `scripts/stage/reset.command.ts:12` — open
- `stage` names the `-s` flag and, in `resolveStage`, the resolved string, which the commands
  call `name`; `stageFlag` for the flag, or `name` for the local (piece 2's review, rules,
  judgement) — `scripts/stage/stage.ts:20,28` — open
- A `.env` that exists but cannot be read (its permissions) fails with the raw `PlatformError`,
  not `StageMissingError`'s hint, as only `NotFound` is caught (piece 2's review, hunt,
  `claimed`) — `scripts/stage/stage.ts:17` — open
- `make worktree-remove DIR=<tree> STAGE=<x>` passes `STAGE` in `MAKEFLAGS` to the tree's
  `make -C <tree> reset`, which then resets `<x>`, the main tree's stage if named, and the tree is
  removed; the deleted script leaked the same. Run the child with `MAKEFLAGS` and `MAKEOVERRIDES`
  emptied, or refuse `STAGE` in the target (piece 3's review, hunt, `shown` by a two-Makefile
  copy) — `scripts/worktree/remove-worktree.command.ts:104`, `Makefile:49-51` — open
- The image check compares Alchemy's `DEFAULT_FLOCI_IMAGE` alone, while Alchemy also reads
  `ALCHEMY_FLOCI_IMAGE`, which the child `make reset` inherits; no `.env` of ours sets it today
  (piece 3's review, hunt, `claimed`) — `scripts/worktree/remove-worktree.command.ts:51,87`,
  `repos/alchemy/packages/aws/src/Local/Floci.ts:19,313-323` — open
- With no linked worktree, `remove-worktree` on a terminal without `--dir` offers an empty
  `Prompt.Select`, whose Enter reads `choices[0]` of nothing, a `TypeError` (piece 3's review,
  hunt, `claimed`, not run); fail before asking instead — `scripts/worktree/remove-worktree.command.ts:58-67`,
  `repos/effect/packages/effect/src/cli/Prompt.ts:3655-3656` — open
- `pickWorktree` ends in `Effect.orDie`, so a failing `git worktree list` is a defect with a stack
  trace after git's own message, not a refusal (piece 3's review, rules, judgement) —
  `scripts/worktree/remove-worktree.command.ts:66` — open
- `output` is a noun where `naming.md` asks verb-first (`readStdout`), and `pickWorktree` builds
  the prompt the flag's fallback runs (`worktreePrompt`) (piece 3's review, rules, judgement) —
  `scripts/worktree/remove-worktree.command.ts:40,58` — open
- `mainTreeOf` takes the main tree as the parent of git's common dir, true only where the main
  tree holds its `.git`; with a bare repository or `--separate-git-dir`, `create-worktree` reads
  the wrong folder's `.env` or refuses with `WorktreeEnvMissingError`; the deleted script did the
  same. The first `worktree` line of `git worktree list --porcelain` names it (piece 4's review,
  hunt, `claimed`) — `scripts/worktree/git.ts:49` — open
- `scripts/CLAUDE.md` restates `naming.md`'s `.command` row (a command in the folder of what it
  acts on) and lists the folders and the tests' layout that `ls` shows; keep the Make sentence and
  link `naming.md` for the layout (piece 7's review, rules, judgement) —
  `scripts/CLAUDE.md:3-5` — open
- The import guard's ring is the last ring folder on the absolute path, so a nested folder named
  `runtime` (`apps/api/src/runtime/`, `kernel/llm/runtime/`) would be judged as the runtime ring
  and could import the apps; none exists today (`find . -type d -name runtime` outside
  `node_modules` and `repos/` finds only `./runtime`), and `packages`, `kernel` and `application`
  have the same reach. Anchor the ring at the repository's root (L7 piece 1's review, hunt,
  `claimed`) — `.misc/lint/biome-imports.grit:26` — open
- The docs name `runtime/` files by path (`docs/knowledge/aws.md:23-30,42,85-86,144`,
  `docs/knowledge/architecture.md:196-199,210,347`, `kernel/aws/resources/resources.ts:4`), which
  `claude-md.md` bars ("a rename forces a doc edit: delete the line"): drop each path the
  sentence stands without (L7 piece 1's review, rules and intent, judgement) —
  `docs/knowledge/aws.md:23` — open; the open Later lines' pointers to files piece 2 moved name
  their `runtime/` files since L7.11, those to files gone before L7 stay as written

- The worker Lambdas' bundles carry `ChatQueuesFromBindings` and Alchemy's
  `lib/SQS/SendMessageHttp.js`, which no worker sends with, and build that layer's value at cold
  start: `worker.init.ts` imports `Queues` from `queue.resource.ts`, whose module-level
  `Layer.mergeAll` no bundler drops; the unminified worker bundle grew from 5,455,406 to 5,470,932
  bytes, the api's and the web's did not (L7 piece 2's review, hunt, `shown`; rules, judgement, on
  the stacks' declarations the Lambdas import with their layers); a `/* @__PURE__ */` on the call
  (not tried) — `runtime/resources/queue.resource.ts:46`,
  `runtime/functions/worker/worker.init.ts:13` — open (since L8.233 `queue.resource.ts` holds no
  module-level layer, only the function `layerEventQueueFromBinding`; whether the bundler drops it
  from a worker's bundle is not measured)

- No Make target forwards `--yes` to `run`: `make dev` passes only `-s`, so CI deploying `prod`
  or `pr-<n>` through Make would stop at Alchemy's refusal, exit 1 with nothing changed (L6
  piece 5's review, hunt, `claimed`); `aws-deployment`'s workflow picks its entry, a `YES`
  forwarded as `worktree-remove` does or a deploy target, while `make dev`'s help stays floci
  only — `Makefile:85` — open
- `WorkerFunction` checks a worker Lambda's id, not its `main`: a `<queue>.function.ts` copied
  from another worker that keeps its own `QueueWorker` but passes the other file's path as `main`
  typechecks, its event source maps the right queue, and the Lambda starts from the other file's
  default export, so that queue's messages meet the other queue's handlers and fail to decode
  (L7 piece 5's review, hunt, `claimed`); `main` derived from what the class is, not passed beside
  it — `runtime/functions/worker/worker.init.ts:54-58` — open
- A setting a Lambda reads with `Config.withDefault` (`NODE_ENV`, `LOG_LEVEL`,
  `kernel/config/config.ts:24-28`) but given only in another Lambda's settings deploys without an
  error: the plan's load finds no value of ours, so the Lambda takes the CLI's environment or the
  default, and no plan or log shows it; a required one (`CORS_ORIGIN`, the `LLM_*`) still fails the
  plan. Each setting sits with the Lambda that reads it today (L7 piece 6's review, hunt,
  `claimed`); a test that pins the keys each Lambda's env holds —
  `runtime/app.stack.ts:42,45` — open
- A defect in the panel's browser fetch (a bug in the generated client, `ApiClient.layer` dying
  while it builds) fails the panel, which then shows `WebPage`'s fallback, "API status:
  checking…", with no `health--down` class, for the rest of the page's life; only the browser's
  console logs it (L8 piece 2's review, hunt, `claimed` from effect 4.2.0's `src/ui/Query.ts:5853`
  and `internal/kernel.ts:581`; it held before L8.6 too); a fallback that says the check failed —
  `apps/web/app/web-page.ts:25` — open
- `GET /` reads `rendered.html` and `rendered.state` and ignores `rendered.model`, `undefined`
  when the root failed: a defect in `WebPage`'s `init` or `view` answers 200 with an empty
  `<main id="root">`, logged only by `effect/ui`'s `Effect.logError` (L8 piece 2's review, hunt,
  `claimed`); a 500 when `rendered.model` is `undefined` — `apps/web/layer.ts:19` — open
- The web Lambda's build plugin names `web-client-bundle.ts` a second time, as a URL beside the
  import `#runtime/functions/web-client-bundle` that tsc does not check: a move or rename that
  updates only the import makes `load` miss, the Lambda bundles the file's own `''`, and
  `GET /client.js` answers 200 with an empty body, so the page never hydrates and nothing reports
  it (L8 piece 3's review, intent, hunt, rules, `claimed`; before L8.13 the unresolved virtual id
  failed loudly); one spelling of the path, or the build failing when `load` never matched —
  `runtime/functions/web.function.ts:18` — done in L8.17: the plugin resolves the import's
  specifier to a module of its own, and the web Lambda's build fails, naming the specifier, when
  its module graph lacks that module
- `remove-worktree`'s floci check reads `docker inspect` through `readUnchecked`, so any docker
  failure (a socket that denies access) reads as "floci down" and passes the image check; I assume
  the `make reset` that follows meets the same docker and fails before it recreates floci (L8's
  review, hunt, `claimed`; the old script did the same); treat an empty answer as "not running"
  only on the exit code of a missing container — `scripts/worktree/worktree.service.ts:164` — open
- `StageCommand` is a group of Alchemy argument lists in a folder where a "command" is a CLI
  subcommand (`run.command.ts`), two meanings of one word (L8's review, rules, judgement); a name
  such as `StageAlchemyArgs` — `scripts/stage/stage-command.ts:25` — open
- `scripts/CLAUDE.md:9` says the values and their refusals sit in `<topic>.model.ts` and every
  effect behind a service, yet `ChildExitError` sits in `scripts/scripts-program.service.ts:14`,
  the confirm's two errors in `scripts/scripts-confirm.ts:4`, and `Confirmation.ask`, a static of
  a rules-style class, runs `Prompt.run` over Effect's `Terminal` (L8's review, intent, rules,
  judgement); move them, or narrow the line and name Effect's `Terminal` as the service —
  `scripts/CLAUDE.md:9` — open
- `pickWorktree` folds `WorktreeService`'s errors into `Effect.orDie`, so a failing
  `git worktree list` ends the prompt with a defect and a stack trace instead of git's exit code
  (L8's review, rules, judgement) — `scripts/worktree/remove-worktree.command.ts:16` — open
- `WorktreeService.getRemovable` runs five checks and `docker inspect` and fails with five
  refusals, where `get…` names a read (`naming.md` Symbols; L8's review, rules, judgement); a name
  such as `ensureRemovable` — `scripts/worktree/worktree.service.ts:149` — open
- `WorktreeService.create` decides inline whether a tree needs its `<name>` link (`here !== name`),
  a rule with no test of its own (L8's review, design); `WorktreeSetup.isLinkNeeded(tree, name)` —
  `scripts/worktree/worktree.service.ts:128` — open
- `AlchemyStage.buildPreview` appends `-preview` to any stage, so `make preview
  STAGE=<stage>-preview` runs a third stage, `<stage>-preview-preview`, which `make reset` never
  destroys, and a tree named `<name>-preview` gets the stage of tree `<name>`'s preview, each in
  its own tree's `.alchemy/` state (L8's review of L8.39-L8.40, hunt, `claimed`); refuse a stage
  ending in `-preview` in `StagePolicy` — `kernel/config/config-stage.ts:20` — dropped: the owner removed `make preview`, 2026-12-03 ("ok let's remove preview completely. I see this is a lot of issues", then "ok, remove preview"; L8.146); `make reset` still destroys `<stage>-preview`
- A dev process that exits ends its `bun --watch` too (a probe: `bun --watch` of a script that
  exits 1 reran nothing on the next save), so the worker entry, which ends when a receive fails,
  stays down until `make dev` runs again, as the Knowledge's "mode 1 waits for the next
  `make dev`" (piece 8) — `runtime/dev/worker.dev.ts:16` — open
- The dev entries read their settings (`CORS_ORIGIN`, `LOG_LEVEL`, `LLM_*`) from the environment,
  not from `ApiSettings` and `WorkerSettings`, which sit in the Lambdas' files; piece 8 passes
  them to each `Command.Dev`, from one place both read — `runtime/dev/api.dev.ts:20` — done:
  `apiSettings` and `workerSettings`, the records under both (L8.62)
- A failed client build logs only "AggregateError: Bundle failed", not Bun's message for the
  line; `Bun.build({ throw: false })` returns its `logs` — `packages/bundle/bundle.client.ts:4` —
  done: moot, `packages/bundle` deleted, Vite builds the dev client (L8.75)
- The web's dev process rebuilds its client on a save under `apps/web` alone, so a save in
  `packages/ui`, which the client imports, rebuilds nothing until the process restarts —
  `runtime/dev/web.dev.ts:15` — done: Vite's module graphs hold `packages/ui`, so a save there
  reloads the page: 337, 73, 173 ms from the write to the new class in the open page (L8.75;
  timed in the review run of L8.76-L8.79)
- Three processes of the deleted tree `web-dev-watch-client` (nested in this tree before
  2026-12-02) still run, `bun --env-file=.env runtime/dev/web-dev.ts` and two `vite` (PIDs 43907,
  46416, 49166 on 2026-12-02), their folder gone; not this session's, so left to the owner — open
- The dev page reconnects to `/reload` about 19 s after the web process restarts, not the 250 ms
  its `retry` asks (headless Chrome, L8's review run); cause not found —
  `packages/bundle/bundle-reload.ts:8` — done: moot, `/reload` gone with `packages/bundle` (L8.75)
- `BundleClient.layerWatch` logs a failed build, but a failed watch stream ends its fiber
  unlogged, so no save rebuilds and nothing says so (hunt, `claimed`); `Effect.tapCause` where
  the stream ends — `packages/bundle/bundle.client.ts:50` — done: moot, `packages/bundle` deleted
  (L8.75)
- `awsConfig` repeats `region` and `endpoint` beside `awsClientConfig`, while its readers take
  `stage` alone (design 3) — `kernel/config/config.ts:22` — open
- `runtime/dev/web.dev.ts` and `runtime/functions/web.function.ts` each compute the path of
  `apps/web/app/main.ts`; the web could export its client's entry (design 4) —
  `runtime/dev/web.dev.ts:17` — done: the web's host entry deleted, `web.function.ts` alone
  computes it (L8.75)
- Alchemy's `AWS.SecretsManager.GetSecretValue.execute(secret)` dies at plan with "Service not
  found: RuntimeContext": its client yields the secret's ARN, an `Output`, as a runtime read
  (`repos/alchemy/packages/aws/src/SecretsManager/BindingHttp.ts:32`); the stack reads it with
  distilled's call over `flociServices()` instead. Upstream, no draft yet —
  `runtime/resources/process.resource.ts:45` — open
- `alchemy dev` sets `NODE_EXTRA_CA_CERTS` on itself but a `Command.Dev` process lacked it
  (`ps eww` of the api's process), so the stack passes floci's CA itself; upstream, no draft yet,
  cause not read — `runtime/resources/process.resource.ts:26` — open
- The stack imports the apps through the Lambdas' files in both shapes, so under `make dev` every
  save of an app's file also reruns the stack, which plans noop (L8.62); importing the Lambdas
  only in the `lambdas` shape would stop it — `runtime/app.stack.ts:9-12` — open
- This tree's `.env` and the main tree's hold no `PORT_BASE` (L8.62's runs passed
  `PORT_BASE=3080` on the command line): the main tree's comes with its next `make setup` once
  this merges; this tree's needs a line by hand, a base no other tree holds — `.env` — open
- `make dev` gives the worker no port, so `Command.Dev` waits its 5 s for a URL before the run
  ends ("worker-process created (local) (5.0s)") — `runtime/resources/process.resource.ts:104` —
  open
- `MAIN_PORT_BASE` in the Makefile and `mainPortBase` in `WorktreeSetup` hold the same 3000,
  each pointing at the other by a comment — `Makefile:19`, `scripts/worktree/worktree-setup.ts:7`
  — open
- Two `make worktree` runs at once read the other trees' `.env` before either writes its own, so
  both may take one `PORT_BASE`; the second `make dev` then fails `Busy` (hunt, `claimed`) —
  `scripts/worktree/worktree.service.ts:139-149` — open
- `architecture.md › Add a store's client` restates, in its lead and step 4, how a process's
  entry provides its clients, which the decision Clients from the context owns; cut it to a link
  there (rules, judgement) — `docs/knowledge/architecture.md:342-343,366-368` — open
- `database.md › The local database` restates how the stack feeds `DATABASE_URL` under `make dev`
  and the Lambdas' `RDS.Connect` on a deploy, which `aws.md › The local stand-in` owns;
  keep one clause and the link (rules, judgement) — `docs/knowledge/database.md:378-380` — open
- The page's shell is written twice, `apps/web/index.html` for Vite and the template of
  `PageDocument.layerClientBundle` for the Lambda: the title, the metas and the root's id
  (`rootId`) must agree by hand, and no test links them; the doc names the copy (L8.79), one
  shell waits as the `[D:ai]` in L8's Notes — `apps/web/server/page-document.ts:12` — done:
  one shell, `index.html`, under `vite dev` and in the Lambda's `vite build` (L8.92)
- The first save of `app/main.ts` after `make dev` started showed after 1.7 s, the next five
  within 71-450 ms (L8.75's runs); cause not read — `apps/web/vite.config.ts` — open
- Vite listens on `[::1]:3011` alone (`lsof` under `make dev`), so the web answers
  `http://localhost:3011` but not `http://127.0.0.1:3011`; the api listens on both
  (`*:3010`) — `runtime/resources/host.resource.ts` — done: `--host`, `*:3011`, 200 on both
  (L8.77)
- `apps/CLAUDE.md` says how the web runs under `make dev` ("which Vite serves from its own
  folder, through its config and the plugin's server entry"), which `aws.md › The local
  stand-in` owns; keep that the web has no `runtime/host` entry and link there (L8's review of
  L8.73-L8.75, rules, judgement) — `apps/CLAUDE.md:6-8` — open
- `reloadOnServerSave` fills a gap of `HtmlServerVite`, which reimports the server entry on a
  save but never reloads the browser for a module the client lacks; any effect/ui app would need
  it. Upstream, no draft yet (`research/upstream/`), then a package if a second app needs it
  first (design 4) — `apps/web/vite.config.ts:8` — open
- `buildApiUrlMeta` and `escapeAttribute` sit in `app/web-page.ts`, the module the client
  imports, while only `layerWebPages` calls them (since L8.97); beside their caller (design 5,
  speculative); `HtmlHead.meta` in the page's `head` would need the address as a service or a
  model field, as `layerHttp`'s props are the route alone (L8.97's review, design 2) —
  `apps/web/app/web-page.ts:28-34` — open
- The stack still loads `kernel/data` whole (24 files in the probe) for `migrationsFolder`, so
  under `make dev` a save of a table or repository plans the stack again; a sub-entry holding the
  folder's path alone would end it — `runtime/resources/database.resource.ts:9` — done:
  `@app-template/kernel/data/migrations` (L8.86)
- `ApiSettings` and `WorkerSettings` repeat one `ConfigProvider.layerAdd(fromUnknown(…), {
  asPrimary: true })`, and the reason for `asPrimary` would be written twice; one function over
  the record (L8's review, design 2) — `runtime/settings/api.settings.ts:15`,
  `runtime/settings/worker.settings.ts:15` — open
- Under `make preview` a save under `apps/web` makes no new revision of the web until the stack
  runs again: the stack loads none of the web's files, and its `vite build` runs when the web's
  Lambda is bundled (L8.92); before, a save of the server's modules re-planned it. Option: the
  plugin adds the web's sources as watch files, or the stack loads one web file under cloud —
  `runtime/functions/web.function.ts` — closed: the owner, 2026-12-03, "we don't expect to watch
  work on preview. It should run production ready images" (L8's Notes)
- `make dev`'s Vite process runs with `NODE_ENV=production` (`ps eww` of the process on 3011),
  while the api's has `development`; cause not read (L8.94) — `runtime/resources/host.resource.ts`
  — open
- The web Lambda logs the page's responses (the built handler's own logger) but not its client
  files', which `HttpStaticServer` serves unlogged (L8.92) — `runtime/functions/web.function.ts` —
  open
- The built server entry ships without its source map: `vite build` writes none for the server,
  so the Lambda's map ends at `dist/server/index.js`, not `apps/web`'s sources; `build.sourcemap`
  and a `load` hook returning the map would chain them (L8.92) — `apps/web/vite.config.ts` — open
- The imports guard still admits `@app-template/web` in `runtime/`, which imports nothing of it
  since L8.92 — `.misc/lint/biome-imports.grit:101` — done: the web's `exports`, the guard's
  admission and `runtime/`'s `tsconfig` reference go (L8.96)
- The web Lambda serves the hashed `client/assets/*` with no `Cache-Control` (`etag` and
  `last-modified` alone, by the hunt's curl), so a browser re-asks or guesses; `cacheControl:
  'public, max-age=31536000, immutable'` for `assets/` alone (L8.95's review, hunt 1) —
  `runtime/functions/web.function.ts:96` — open
- The web's output folders are spelled twice, `apps/web/vite.config.ts` and `webBuild`, and
  nothing empties `apps/web/dist` before the plugin's `vite build`: a folder changed in the
  config alone ships the old build's leftovers, its page naming a script the zip lacks, while
  `vite build` exits 0 (claimed); so might two stages bundling the web in one tree at once.
  Options: remove `dist` in `buildStart`, or read both folders from Vite's resolved config
  (L8.95's review, hunt 3 and design 4) — `runtime/functions/web.function.ts:25` — open
- A handler that interrupts itself (`Effect.interrupt`) interrupts the whole `consume`: a unit
  probe (L8.100, removed) got no response; I assume a Lambda's invocation then fails and its
  batch returns; `docs/knowledge/roadmap.md:668` still says such a record is acknowledged, unchecked
  under the Lambda — `packages/aws/queue/queue-worker.ts` — done: wrong, `Effect.sandbox` takes
  the interrupt as the handler's failure: a vitest probe (L8.100's review, removed) of a batch
  whose record `a`'s handler runs `Effect.interrupt` and `b`'s `Effect.void` passed on
  `{ batchItemFailures: [{ itemIdentifier: 'a' }] }`; the roadmap line says so (L8.102)
- `QueueReceiver.poll` discards what `deleteMessageBatch` returns, whose `Failed` lists each entry
  SQS refuses without failing the call (`ReceiptHandleIsInvalid` after a batch outlived its 900 s
  visibility, claimed): the message runs every handler again with no log saying why; a
  `Effect.tap` logging `Failed` would show it (L8.100's review, hunt 1) —
  `packages/aws/queue/queue-receiver.ts:43` — open
- Nothing checks that the stack yields `AnthropicApiKey` before the worker Lambdas: yielded
  first in an init, its props read `ANTHROPIC_API_KEY` through Alchemy's config hook, which binds
  the key into the Lambda's environment again, unseen until a `make preview` lists the keys; a
  plan-level test of the cloud stack would catch it (L8.103) —
  `runtime/resources/cloud.resource.ts:15` — moved to the `[D:ai]` in L8's Notes; the order is
  named at the registry (L8.109)
- Under `make preview` a tree with no `ANTHROPIC_API_KEY` dies at plan with the `ConfigError` as a
  defect (the secret's props take no failure), not the plain `ConfigError` `make dev` gives,
  which `tooling.md`'s table names; I assume the message still names the key, unrun (L8.103) —
  `runtime/resources/anthropic.resource.ts:21` — done: the row names both (L8.108), the
  message still unrun
- `AnthropicApiKeyFromSecret` provides a `ConfigProvider` that answers `ANTHROPIC_API_KEY`, not
  the key, and its TSDoc opens with a fragment of four ideas; a name for what it provides
  (`AnthropicApiKeyConfig`) and a one-verb first sentence (review of L8.103, rules 1-2,
  judgement) — `runtime/resources/anthropic.resource.ts:27-32` — open
- A secret whose value was emptied out of band still reaches the assistant as the key `''`,
  kept by `preserveEmptyStrings`, and each message fails on Anthropic's answer; our stack never
  writes it, as the plan takes an empty key as missing (review of L8.103, hunt 2, claimed) —
  `runtime/resources/anthropic.resource.ts:49-52` — open
- Alchemy's guide says a `Redacted` secret value "stays out of logs and state", but its state
  encoding writes it as plain text under `__redacted__`; an upstream doc issue to draft
  (review of L8.103, hunt 1) —
  `repos/alchemy/website/src/content/docs/aws/security/secrets-env.mdx:58` — open
- `alchemy drift --repair` cannot rebuild a stage whose network floci lost (a recreated
  container): it recreates each missing resource from its stored props, which hold the lost
  VPC's id, so the subnets, route tables and security group fail with `InvalidVpcID.NotFound`;
  `make reset` and a fresh deploy stand in. Upstream draft
  `research/upstream/drift-repair-stale-props.md` (L8.113) —
  `repos/alchemy/packages/alchemy/src/Drift.ts:318`, `:350` — open
- An offline preview: floci's Lambdas take no `HTTPS_PROXY` from the host, so a message sent to
  `make preview` is answered by Anthropic over the tree's key, and an empty key stops the plan;
  options: the stack passes the deployer's `HTTPS_PROXY` into the worker Lambdas' environment
  when it is set, or the upstream draft letting a stack pass env to floci (above); until then an
  agent's brief sends no message to the preview, or runs L8.110's probe (review of L8.113,
  intent 1) — `runtime/resources/anthropic.resource.ts`, `docs/knowledge/tooling.md` › The
  preview stage — dropped: the owner removed `make preview`, 2026-12-03 ("ok let's remove preview completely. I see this is a lot of issues", then "ok, remove preview"; L8.146)
- The Later lines above L8.113 cite `repos/alchemy` lines as they stood at beta.87; beta.88
  moved many of them (the `Platform.ts` config hook from `:559-595` to `:609-635`, its runtime
  branch gone). L8.116 moved the citations in docs, rules and code; a line's citation is
  rechecked when it is taken up (review of L8.113, hunt 1) — `docs/tickets/2026-11-29-1013_alchemy-move/lab.md` › Later — open
- `@distilled.cloud/aws@1.0.0-rc.23` asks for the peer `effect` `~4.1.7`, which the catalog's
  `4.2.0` does not meet, while `@alchemy.run/aws@2.0.0-beta.88` asks for `~4.2.0` (`bun.lock`);
  bun links 4.2.0 without a warning, so a 4.1-to-4.2 change in distilled's client would show
  only when it runs; upstream, recheck on each release (review of L8.113, hunt 2) —
  `package.json` (catalog `alchemy`) — open
- `@alchemy.run/frontend-frameworks` is a dev dependency of `apps/web`, which imports nothing of
  it; what needs it is the optional peer of `alchemy` and `@alchemy.run/aws` in `runtime`, which
  resolves through the lock's peer variant alone; move it to `runtime/package.json` with the
  EffectUI piece's first import of it (review of L8.113, hunt 3, claimed) —
  `apps/web/package.json:13` — done in L8.191
- A framework site cannot deploy into floci from `alchemy dev`: `AWS.Website.EffectUI` reads
  one mode for all its resources, so it runs Vite there, or with `Alchemy.remote()` sends the
  bucket, CloudFront and its Lambda to AWS; L8.119 composes Alchemy's pieces by hand instead,
  which may drift from its releases. Upstream draft
  `research/upstream/framework-site-emulator-mode.md` (option D of the blocked attempt) —
  `repos/alchemy/packages/aws/src/Website/FrameworkSite.ts:277-279` — dropped: the owner removed `make preview`, 2026-12-03 ("ok let's remove preview completely. I see this is a lot of issues", then "ok, remove preview"; L8.146); what it
  leaves for a deploy is the line on `AWS.Website.EffectUI` below
- Floci's edge port for a distribution answers 502 for a Lambda Web Function origin, while the
  distribution's domain over HTTPS serves it; `webUrl` takes the domain. Upstream draft
  `research/upstream/floci-edge-port-web-function-origin.md` (L8.119) —
  `runtime/resources/cloud.resource.ts` — dropped: the owner removed `make preview`, 2026-12-03 ("ok let's remove preview completely. I see this is a lot of issues", then "ok, remove preview"; L8.146)
- The web Lambda's source map names Vite's 1.6 MB server bundle and `serve-node.mjs`, no
  `apps/web` or `packages/` file, so a crash in a page points into the bundle; Vite's SSR
  source map may chain through (unchecked) (review of L8.119, hunt 2, shown) —
  `apps/web/vite.config.ts` — open
- The web Lambda and the S3 upload of its assets reconcile in parallel, so a new Lambda can
  name an asset not yet uploaded, the browser gets a 403 and CloudFront may cache it until the
  invalidation; `FrameworkSite` has the same race; options: the Lambda waits on the asset
  files' version, or the race is accepted (review of L8.119, hunt 4, claimed) —
  `runtime/resources/web.resource.ts` — since L8.188 in Alchemy, `repos/alchemy/packages/aws/src/Website/FrameworkSite.ts:343-367` — open
- Alchemy's Node serve entry answers a thrown handler with `error.stack` as the body, so a
  deploy would show viewers the stack; upstream (review of L8.119, hunt 5) —
  `repos/alchemy/packages/frontend-frameworks/src/core/NodeServe.ts:408` — open
- `runtime/CLAUDE.md`'s `resources/` line says a concern's resources with the contracts' layers
  over their bindings; `web.resource.ts` composes a Lambda with its site and binds nothing; one
  clause would say a resource may compose a Lambda (review of L8.119, rules 2, judgement) —
  `runtime/CLAUDE.md:7` — open
- The preview's web topology (CloudFront's domain, 443, the edge-port 502) is written in
  `aws.md`, `tooling.md` › The preview stage, `architecture.md`'s `runtime` row and a comment in
  `cloud.resource.ts`; keep `aws.md` as its author and link it (review of L8.119, rules 3,
  judgement) — `docs/knowledge/tooling.md:161` — done: L8.146 removed those passages with
  `make preview`, on the owner's word of 2026-12-03 ("ok, remove preview")
- `QueueSender`, `QueueTransport`, `QueueSenderKey`, `SqsQueueSender` and `StageQueueSender`
  (`kernel/aws/aws.client.ts:82`) lose their purpose once the chat's queues are built on
  `EventQueue` ("one client everywhere", the owner on 2026-12-03); delete them in that move, with
  the old half of `architecture.md`'s row on the queue's two ends (review of L8.126, design 2) —
  `packages/aws/queue/queue.sender.ts` — done: L8.140
- api back to `WebFunction` once alchemy-run/alchemy#3753 bundles `@aws-sdk` for Web Functions
  (<https://github.com/alchemy-run/alchemy/issues/3753>, our comment
  <https://github.com/alchemy-run/alchemy/issues/3753#issuecomment-7384447602>); then the pool may
  grow again, as a Web Function serves many requests at once, and the request root in the api's
  init goes — `runtime/functions/api.function.ts` — open
- With the api a `Function`, which has a `precreate`, the cycle web ↔ api may now plan on a fresh
  stage (`runtime/node_modules/alchemy/src/Plan.ts:2435-2453` resolves a node with `precreate`
  first, then those whose dependencies are resolved; not run), so `CORS_ORIGIN` could name the
  web's URL instead of `*`; left as it is until asked — `runtime/settings/api.settings.ts` — done in L8.188-L8.189: the page calls `/api` on its own origin and the api sends no CORS
- floci answers a Function URL's `OPTIONS` itself, so a browser's preflight to the api gets no
  CORS headers under `make preview`; upstream draft
  `research/upstream/floci-function-url-options.md` — dropped: the owner removed `make preview`, 2026-12-03 ("ok let's remove preview completely. I see this is a lot of issues", then "ok, remove preview"; L8.146)
- Alchemy's Function URL handler skips Effect's pre-response handlers; upstream draft
  `research/upstream/function-url-pre-response-handlers.md`. With a tracer installed, the api's
  request root opens a second `http.server` span inside Alchemy's (I assume, from
  `repos/effect/packages/effect/src/http/HttpEffect.ts:123,144`; no exporter run) —
  `runtime/functions/api.function.ts` — open
- `.misc/readme/build.py` writes an `infrastructure.svg` that differs from the committed one (its
  title "three processes" against "two processes", the worktree ports line), so a run of it
  reverts that image; L8.140 kept the committed image — `.misc/readme/build.py` — open
- `runAsRequestRoot` has one caller, the `pipe` of the api's init, so `effect-style.md` ›
  Composition would keep it in that flow as a named function expression, its why kept as a comment
  (review of L8.139, rules 1, judgement) — `runtime/functions/api.function.ts:56` — open
- The upstream drafts on floci's gaps that only `make preview` met stay drafts, unfiled, as the
  owner has not decided on them since its removal (2026-12-03):
  `research/upstream/floci-function-url-options.md`,
  `research/upstream/floci-edge-port-web-function-origin.md`,
  `research/upstream/framework-site-emulator-mode.md` and
  `research/upstream/webfunction-dev-rebuild.md` — `research/upstream/` — open
- With `make preview` gone no run plans the cloud apps under `alchemy dev`, so the reasons the web
  composes Alchemy's pieces by hand (`AWS.Website.EffectUI` reads one mode, and runs Vite under
  `alchemy dev`) and pins its build with `Alchemy.remote()`, a no-op on a deploy
  (`repos/alchemy/packages/alchemy/src/ProviderMode.ts:115-117`), hold for no command today; the
  site whole may serve a deploy, though `SsrSite`'s edge for a `public/` file is a reason of its own
  (L8.146) — `runtime/resources/web.resource.ts:33-42` — done in L8.188: the web is `AWS.Website.EffectUI` behind an `AWS.Website.Router`; a `public/` file is served from S3 through the site's key-value file list
- `APP_COMPUTE` now follows the stage's kind (`make dev` on a `dev` stage passes `host`,
  `make deploy` on a `deploy` stage `cloud`), so the stack could read the kind instead of a
  variable every run names; kept, as `make deploy` reads it (L8.146) — `kernel/config/config.ts:41`
  — open
- `CORS_ORIGIN`'s comment says any origin may call the api "on floci", but the Lambdas now run on
  AWS alone and the value is `*` there too — `runtime/settings/api.settings.ts:7` — done in L8.188-L8.189: the page calls `/api` on its own origin and the api sends no CORS
- The first deploy shows whether each Lambda's environment holds `DATABASE_HOST`,
  `DATABASE_PORT`, `DATABASE_NAME` and `NODE_EXTRA_CA_CERTS` from `bindDatabase` (a port the
  cluster leaves unset would be the text `undefined`) (L8.154) —
  `runtime/resources/database.resource.ts` (`bindDatabase`) — open
- The first deploy shows whether `DatabaseUserFromSecret` reads AWS's generated secret as
  `{ username, password }` over its binding, at the deploy only binding it in the api's init and
  each worker's; floci's secret decodes so under `make dev` (L8.154) —
  `runtime/resources/database.resource.ts` (`DatabaseUserFromSecret`) — open
- The first deploy shows whether the api's deploy-time client, `PgClient.layer({ username: 'deploy'
  })`, builds on Bun without connecting, and whether its one-connection pool reaches Aurora with
  the certificate verified against `/var/runtime/ca-cert.pem` (L8.154) —
  `runtime/resources/database.resource.ts` (`layerPgClientFromBindings`) — moot: L8.234 deleted
  `layerPgClientFromBindings` with its stand-in
- The first deploy shows whether a Lambda's per-invocation pool, the api's as a worker's, reads
  `DATABASE_USER` and `DATABASE_PASSWORD` at its first statement from the `ConfigProvider` its
  layer was built with (`DatabaseUserFromSecret`, provided to `PgClientPerInvocation`); if not,
  each invocation fails with a `SqlError` over a `ConfigError` naming `DATABASE_USER` (L8.154,
  L8.162, L8.234) — `runtime/resources/database.resource.ts` (`PgClientPerInvocation`) — open
- A worker's pool waits 5 s to connect (`@effect/sql-pg`'s default, `internal/config.ts:103`), the
  api's 45 s, so a worker's first statement after Aurora paused may fail where the api's waits; as
  before L8.154, whose `PostgresLayer` set no timeout either —
  `runtime/resources/database.resource.ts` (`PgClientPerInvocation`) — done in L8.234 (45 s for
  both, the owner's ok to [D:ai] 2)
- The name of each database variable is written twice, where `bindDatabase` and `HostApps` set
  it and where `databaseConfig` reads it, and a mismatch fails a Lambda's init on a deploy alone;
  one record of the names, as `QueueUrl.buildKey` is for the queues (review of L8.126, design 1),
  would hold them (L8.153) — `kernel/config/config.ts` (`databaseConfig`) — open
- L8.155's `Decision:` says Lambda reserves `AWS_REGION` as a variable a function may not set: I
  assume it from AWS's Lambda docs, no run showed it (L8.155) —
  `runtime/resources/queue.resource.ts` (`SqsFromBindings`) — moot: no Lambda builds an SQS client
  from settings since L8.233
- A module that stores files binds the bucket's name and its object actions to the Lambdas that
  use it and builds `S3Bucket` at the top level, as "Add a store's client" shows; none does today
  (L8.155) — `docs/knowledge/architecture.md` (Add a store's client) — open
- `runtime/` has no unit test runner (`@effect/vitest`), so its seams (the secret's decode into the
  settings, the api's pool options) have no unit test; adding it is a dependency and a
  `node_modules` change (L8.154) — `runtime/package.json` — done: L8.160, L8.161
- The first deploy shows whether the `AWS.SecretsManager.GetSecretValue(secret)` binding in
  `DatabaseUserFromSecret` grants `secretsmanager:GetSecretValue` on the cluster's secret to the
  api and each worker, as `bindDatabase`'s `.bind` names no policy (`SecretsManager/BindingHttp.ts`
  grants it, by the review's reading; the secret has no customer KMS key, `RDS/Aurora.ts:436`)
  (review of L8.154, intent 3) — `runtime/resources/database.resource.ts:110` — open
- A setting missing in a worker Lambda (`DATABASE_HOST`, say) fails no init: Alchemy's
  per-invocation `SQL.PostgresLayer` reads the URL on each first statement and turns the
  `ConfigError` into a `SqlError`, so each message fails and lands in the dead-letter queue, where
  the api's init dies (`Layer.orDie`); a read of the settings in the worker's init at runtime would
  fail it the same, and must stay off the deploy, as a Lambda's environment is the bound env under
  what the config hook records (`Lambda/Function.ts:1893-1898`, `Platform.ts:703-707`), so a read
  there would put the deployer's value over the bound one (review of L8.154, hunt 2, claimed) —
  `runtime/resources/database.resource.ts:166` — open
- Nothing checks that `.env.example` lists every name the code reads (`Config.*` in
  `kernel/config/config.ts`, `QueueUrl.buildKey`, the web's `API_URL`); a name added without its
  commented line goes unseen until someone reads the file (owner's request after L8.167) —
  `.env.example:1` — open
- One layer that reads a list of secrets at a Lambda's start into its settings, each secret's JSON
  keys mapped to setting names, would replace `DatabaseUserFromSecret` and
  `AnthropicApiKeyFromSecret` and take a new secret in one line; the owner left it for now
  (2026-12-04) — `runtime/resources/database.resource.ts` (`DatabaseUserFromSecret`) — open
- At the first deploy, Anthropic's key could go to the worker Lambdas as a `Redacted` env through
  `bind({ env })`, which Alchemy keeps in an SSM `SecureString` since beta.88
  (`repos/alchemy/packages/aws/src/Lambda/Function.ts:1976`), with `stateEncryption` on the state
  store, dropping `AnthropicApiKey` and `AnthropicApiKeyFromSecret`; the owner accepted it as a
  Later line (2026-12-04) — `runtime/resources/anthropic.resource.ts` — open
- The api's errors may be cached for 10 s by CloudFront: the Router sets no custom error
  responses and its cache key holds no cookie (`repos/alchemy/packages/aws/src/Website/Router.ts:252-262`),
  so a 404 or 5xx of a `GET /api/...` could reach every caller of that path; claimed from AWS's
  default error caching, a deploy checks it; fix by `Cache-Control: no-store` on the api's errors or
  an upstream option (review of L8.188, hunt 2) — `runtime/resources/web.resource.ts:47` — open
- `WebSite`'s doc is a five-clause sentence; one for what it returns, the `DOMAIN` and Route 53
  clause a second paragraph (review of L8.188, rules) — `runtime/resources/web.resource.ts:36-42` — open
- `.env.example`'s first paragraph has a 116-character line since L8.190 (review of L8.190,
  rules) — `.env.example:3` — open
- The api's Function URL stays public (auth `NONE`), so the api is reachable around the Router;
  the roadmap's "An edge in front of the api" stays open (L8.188) — `runtime/functions/api.function.ts:30` — open
- `NODE_ENV` stays `development` on a deploy, so the identity cookie is set without `Secure`
  (`apps/api/identity/identity.handler.ts:26`); decide before the first deploy (L8.188) —
  `runtime/settings/api.settings.ts:5` — done in L8.227 (`apiSettingsByKind`)
- Alchemy#4092 (`d34f7d08a0`, merged 2026-12-04, closes #4079) runs pre-response handlers in the
  Lambda bridge through a shared `serveAsRequestRoot`, which also opens the `http.server` span;
  at the first release past beta.88, drop `runAsRequestRoot` and check the identity cookie's
  `Set-Cookie` on the api Lambda — `runtime/functions/api.function.ts:55` — open
- `make dev` on one origin with the deploy's Router, a domain per tree
  (`https://<tree>.app-template.localhost`), TLS and HMR: a probe (2026-12-04, worktree
  `alchemy-move-router-dev-probe`, removed 2026-12-04, its diff kept in
  `research/upstream/router-dev-probe.patch`) built it on floci, blocked by floci
  alchemy#4104 (alias → S3), #4105 (HTTP/2 → 502), #4106 (WebSocket skips the function) and typed
  around #4102 (`hostedZoneId`); #4101 (certificate kept on a rename) bites a renamed `DOMAIN`;
  until fixed, Vite's `/api` proxy stays, portless in front of Vite is the owner's open option —
  `runtime/resources/host.resource.ts:99-105` — open
- A local run of the deploy's web (build, `WebFunction`, S3, Router in floci) waits for
  alchemy#4100 (`dev: { mode: "preview" }`) and alchemy-run/floci#39; the owner keeps Vite under
  `alchemy dev` meanwhile (2026-12-04) — `runtime/resources/web.resource.ts` — open
- The database is open to any address on deploy: 5432 to `0.0.0.0/0` with the master secret
  (`runtime/resources/database.resource.ts:43`; `docs/knowledge/aws.md:24`). Alchemy: "A database
  has no public address" (`repos/alchemy/website/src/content/docs/aws/data/rds.mdx:30`), private
  subnets and `AWS.RDS.Connect(cluster, { auth: 'iam' })` (`aws/data/drizzle-aurora.mdx:57-66`).
  A security hole the lab would never defer; the owner kept it for now to stay at ~$0 idle
  (2026-12-04, "Don't do this. For no $0 ok") (from the rules-traits lab) — open
- The api sends to its queues by env and `policyStatements`
  (`runtime/resources/queue.resource.ts:38`; `aws.md:66` "never a binding"), where Alchemy writes
  `yield* AWS.SQS.SendMessage(queue)` (`infrastructure-as-effects/binding.mdx:105-106`,
  `aws/messaging/sqs.mdx:77-80`); recheck A3 at beta.88 first (rules-traits lab) — done in L8.233
  (A3 rechecked: it never refused the binding)
- The api's pool opens at init and lives across invocations
  (`runtime/functions/api.function.ts:27`; `aws.md:37`), where Alchemy's init "MUST NOT acquire
  disposable resources — connections, pools" (`repos/alchemy/AGENTS.md:716`); the worker already
  opens one per invocation (`database.resource.ts:167`); Drizzle's serverless guide says the
  opposite (rules-traits lab) — done in L8.234; Drizzle's guide answered in decisions.md (L8.237)
- `runtime/CLAUDE.md:22` allows a direct `alchemy` call, where Alchemy says "Never run alchemy
  deploy, alchemy dev, alchemy destroy, or the test runner directly" in a worktree
  (`environments/worktrees.mdx:134`) (rules-traits lab) — open
- Upstream, not filed (inventory N4): under `alchemy dev` a framework site's dev server that exits
  is never started again (`alchemy` beta.88 `src/Website/Server.ts:506` forks no `invalidate`,
  where `Command/Dev.ts:278-282` does); a crashed Vite stays down until `make dev` restarts —
  `runtime/resources/web.resource.ts` (`WebDev`) — open
- `make reset` fails on a tree that still holds a preview stage with a filled assets bucket:
  `web-site/AssetsBucket (AWS.S3.Bucket): BucketNotEmpty` (this tree, 2026-12-04, 40 of 41
  deleted) — `scripts/stage/stage-command.ts:58-60` — open
- Vite's dev child inherits the sidecar's whole environment, the tree's `.env` included
  (`repos/alchemy/packages/frontend-frameworks/src/core/DevChild.ts:180-190`), as a `Command.Dev`
  does; claimed from the source — `runtime/resources/web.resource.ts` — open
- The web's dev server binds `127.0.0.1` where `vite --host` bound every address: another machine
  or a container no longer reaches a tree's web — `runtime/resources/web.resource.ts:91` — open
- An `alchemy deploy` by hand with `APP_COMPUTE=host` would declare a standalone web site
  (`runtime/app.stack.ts:79-83`, `runtime/resources/host.resource.ts:68-74`); claimed; the
  stage's kind in place of `APP_COMPUTE` removes the path — superseded by the line on a hand-run `alchemy` above (L8.218)
- On a fresh stage `make dev` starts the api and the web before the database's writer and its
  migrations are ready: requests in the first ~10 s answered 500 `relation "users" does not exist`
  (2026-12-04, both trees after the floci wipe; the plan's `Done` came 4 s after the web's
  `ready`); the processes could wait on the writer, or the docs name the wait —
  `runtime/resources/host.resource.ts` (`HostApps`) — done in L8.226
- A hand-run `alchemy` may pair a stage's kind with the other mode, which nothing checks since
  `APP_COMPUTE` went (L8.218); `make` refuses both (`StagePolicy.ensureKind`) and
  `runtime/CLAUDE.md` forbids the hand run; a check in the stack that kind and
  `defaultProviderMode` agree is the owner's call — `runtime/app.stack.ts:81` — open
- At the merge every tree whose stage was made before L8.217 answers `POST /api/identity` 500 until
  its `make reset`, the main tree's at the cost of the owner's dev data; the PR's body should say
  so — `docs/knowledge/aws.md:170` — open
- Under `make dev` Vite does not watch the api's route: its config's watched files are
  `vite.config.ts` alone, a package import being left out of the config's bundle; a save of
  `packages/ui/ui-api-route.ts` would move the client's prefix while the proxy keeps the old one
  until `make dev` restarts (claimed, not run) (review of L8.228, hunt 2) —
  `apps/web/vite.config.ts:5` — open
- The order "a process starts after the writer's migrations" lives in `DatabaseEnv`
  (`Output.all(cluster.endpoint, writer.migrationsHashes)`); a fresh deploy is not ordered so,
  `bindDatabase` reading `cluster.endpoint` alone; when a deploy shows the race, move the read to
  `database.resource.ts` as `migratedEndpoint` for both (review of L8.226, design 2) —
  `runtime/resources/host.resource.ts:46`, `runtime/resources/database.resource.ts:143` — open
- The send over the binding and the api's pool per invocation ran in no Lambda (L8.233, L8.234):
  the first deploy shows a message 202 reaching its worker (the role's `sqs:SendMessage`, the
  `<queue>_queueUrl` env the binding sets) and a request after 5 idle minutes waiting for the
  cluster to wake within 45 s — `runtime/resources/queue.resource.ts:32`,
  `runtime/resources/database.resource.ts:186` — open
- `<Event>Queue` classes whose events have the same fields are one type to tsc: a root that
  provides one satisfies all three (probe at HEAD: `MessageRetriedQueue` left out of the Lambda's
  merge, `make typecheck` exit 0); `apiEventQueues` keeps the two roots in step, but a test or a
  third root that lists them by hand is unguarded; [D:ai] 1's literal key makes it a type error
  (L8.233, L8.236) — `packages/aws/queue/event-queue.ts:41` — done: L8.242
- Every api invocation opens a connection, 28-41 ms at the median on floci; Aurora from a Lambda is
  not measured, nor is RDS Proxy weighed (L8.234) — `runtime/resources/database.resource.ts:179` —
  open
- A missing or wrong database setting no longer fails the api Lambda's init: the pool reads its
  settings on an invocation's first statement, so `/health` would answer 200 while each route with
  a statement answers 500 (claimed, review of L8.233-L8.234, hunt 1; no Lambda ran); a deploy's
  check should call a route that runs a statement, such as `POST /api/identity` —
  `runtime/functions/api.function.ts:34` — open
- The api Lambda's bundle still imports `@effect-aws/client-sqs` through `ApiQueues`
  (`apps/api/layer.ts:69`), which the Lambda never builds; a cold start's load, not measured
  (review of L8.233-L8.234, hunt 5) — `packages/aws/queue/event-queue.ts:1` — open
- `HttpEffect.toHandled` enters the fiber uninterruptible
  (`repos/effect/packages/effect/src/http/HttpEffect.ts:227`); whether the Lambda's invocation
  deadline can still interrupt a request under `runAsRequestRoot`, so its pool closes at a timeout,
  is read nowhere and run nowhere — `runtime/functions/api.function.ts:52` — open
- `runtime/package.json` and `runtime/tsconfig.json:16` name `@app-template/application`, which no
  file of `runtime/` imports (true before this piece too: `git grep` at 4bd1877a0c) —
  `runtime/package.json` — open
- lab.md's open Later lines cite `runtime/functions/api.function.ts` and
  `runtime/resources/queue.resource.ts` by lines that L8.233 and L8.234 moved (for example
  `api.function.ts:27`, `queue.resource.ts:38`, `database.resource.ts:167` and `:202`) —
  `docs/tickets/2026-11-29-1013_alchemy-move/lab.md` — open
- `docs/knowledge/roadmap.md:949` cites `apps/api/layer.ts:48-53` for the lifecycle log's
  `Layer.merge`, lines that hold other code now and did before this piece (seen while checking
  L8.239's anchors) — `docs/knowledge/roadmap.md:949` — open
- Whether `/` can be prerendered now that the page names no address; hydration state not checked
  (L8.188) — `apps/web/server/main.ts:28` — open
- Lost update on a chat: `ChatService.update` (`application/chat/services/chat.service.ts:67-77`)
  reads the chat, then writes title and context together under `{ id, userId }`; a rename or
  `TitleChatService.title` committing between the reply's read and write gets its title reset by
  the cut, and in the other order the rename's set carries `context: null` and erases a `done`
  Run's cut (probe P2 of P6's hunt: `expected null to equal 'Trip'`; predates P6). Fix: the
  repository gets the changed columns and `updatedAt` alone, as `docs/knowledge/database.md:256`
  says, which changes `models.md › An update passes every field` (review of L8.174, hunt 2) — done
  in L8.181 (`RowCodec.makeUpdate` writes the input's fields and `updatedAt` alone) and L8.182
  (`ChatService.update` passes `{ id, ...fields }`); L8.183 asserts each write's set
- No run on Postgres shows the reply's cut rolled back with it: an e2e case where the reply passes
  its context limit and the Run's move to `done` is refused (as `apps/e2e/api/chat.e2e.ts:184`
  does) would assert `chats.context` stays null; the unit fake takes nothing back (review of
  L8.174, hunt 3) — `application/chat/__tests__/services/reply-chat.service.test.ts:473` — open
- The README's patterns figure shows `logFailed` and an older reply signature, sketch code already
  stale before P6 (review of L8.176) — `.misc/readme/build.py:580` — open
