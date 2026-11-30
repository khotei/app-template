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
| L2 | The resources and mode 1 on Alchemy, one stack with a required `APP_COMPUTE` (`host` here), ports and names from `WORKTREE_N` and the stage, `alchemy drift --repair` before the deploy; Pulumi and MiniStack leave `make up` and `make dev` · visible: `make dev`, a message gets its reply, its trace and logs in local CloudWatch | minimal | build | review |
| L3 | `POST /events` and its ARN router go; the e2e journey runs on the worker's queue reading of L2 · visible: the e2e journey message → reply | minimal | build | todo |
| L4 | The e2e on Alchemy's test harness (`@alchemy.run/test`, `dev: true`), its stage kept up between runs and destroyed by `make reset`; testcontainers go · visible: `make test-e2e` in two worktrees at once | minimal | build | todo |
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

The commands run in the probe worktree /Users/v/lab/app-template/.claude/worktrees/alchemy-move-L1-probe (branch wt/alchemy-move-L1-probe), kept until L2 closes on the owner's word; the decisions L1 settled are in Knowledge.

## L2 — The resources and mode 1 on Alchemy

### Shape

Settled by the owner, 2026-11-29: every point is a [D].

1. [D] **Resources** (`.resource`: a declaration the root yields): `queue/queue.resource.ts`, a queue
   and its dead-letter queue per entry of `kernel/aws/resources`, `receiveMessageWaitTime: '20 seconds'`;
   `s3/s3.resource.ts`, the bucket with its rule; `postgres/postgres.resource.ts`, an
   `AWS.RDS.DBInstance` on Postgres 18 · visible: `make dev` prints their outputs.
2. [D] **Layers and runtimes** (`.layer`: an app contract's `Layer` from bindings; `.runtime`: a
   process's platform resource, its props and the init that provides those layers):
   `queue/queue-sender.layer.ts`, `queue/queue-consumer.layer.ts`, `postgres/pg-client.layer.ts`,
   `telemetry/telemetry.layer.ts`, `api/api.runtime.ts`, `worker/worker.runtime.ts` · visible: `make dev`.
3. [D] **Left out:** `s3/s3-bucket.layer.ts`, as no process provides `S3Bucket` while no module
   stores files (decisions.md › Clients from the context); mode 2's files of `platform/`; the web is
   `web/web.resource.ts`, a `Command.Dev`; the host platform is `platform/host.resource.ts`, no
   `host/` folder · visible:
   `git ls-files deployment`.
4. [D] **`QueueSender` over bindings:** its `make` takes the transport, the one value that varies
   (`SQSService` by URL until L4; an `AWS.SQS.SendMessage` binding per queue here), so the encode and
   the `traceparent` stay once in `packages/aws/queue/queue.sender.ts`, never a copy as in
   `probe/L1-1/src/queue-sender.layer.ts` · visible: its unit tests on a recorded transport.
5. [D] **`PgClient` over bindings:** `SQL.PostgresLayer` (`repos/alchemy/packages/sql/src/Postgres.ts:103`)
   over `AWS.RDS.Connect` (`aws/src/RDS/Connect.ts:195`), named `PgClientFromBindings` beside
   `QueueSenderFromBindings`; floci's CA through `NODE_EXTRA_CA_CERTS`, which `Command.Dev` passes on
   from `alchemy dev` (`alchemy/src/Command/Command.ts:49`, source only) · visible: a message stored.
6. [D] **The apps read no store setting:** `apps/api/layer.ts` exports its routes with their
   services, with no `HttpRouter.serve` and no client; `apps/worker/layer.ts` its queue handlers with
   theirs; both `main.ts` go. What the e2e runs on until L3 and L4 (`serve`, `POST /events`, the kernel's
   clients) moves to the apps' `__tests__/testing/` · visible: `git grep -nE '(QueueSender|PgClient)FromConfig|awsConfig|@effect-aws' -- apps/api apps/worker ':(exclude,glob)**/__tests__/**'` empty.
7. [D] **Variant A:** each process is a `Command.Dev` running `bun --watch deployment/platform/main.ts <app>`,
   an entry that marks the runtime phase, sets floci's credentials and calls `bootstrap`
   (`aws/src/Bootstrap/Ecs.ts:31`); `platform/host.resource.ts`, the platform over `createHostRuntimeContext`
   (`alchemy/src/Runtime/Process.ts:66`), written anew and typed after `probe/L1-1/src/host.ts` and `dev.ts` · visible: `/health`.
8. [D] **The inits:** the api's returns `{ fetch }` from `HttpRouter.toHttpEffect`
   (`repos/effect/packages/effect/src/http/HttpRouter.ts:695`) over its routes; the worker's runs
   `AWS.SQS.consumeQueueMessages` (`aws/src/SQS/QueueEventSource.ts:97`) per queue over its handler,
   so mode 1's worker reads its queues the Alchemy way in L2 (Q1) · visible: a message gets its reply.
9. [D] **One key:** `APP_COMPUTE` is `Config.Literals(['host'], 'APP_COMPUTE')` with no default,
   declared and read in `deployment/alchemy.run.ts`, as `BANK_TARGET` is in
   `repos/alchemy/examples/cluster-domain/alchemy.run.ts:19-21`; `ecs` comes with its branch in L5, since no branch reads it before · visible: the
   stack run without the key fails with a `ConfigError` naming it.
10. [D] **The tree:** `WORKTREE_N` (`Config.Int`, `kernel/config`) feeds `deployment/deployment-ports.ts`,
    a pure function: api `3000+10N`, web `3001+10N`, OTLP `4318+10N`, floci-ui `3003+10N`; every name
    comes from the stage (Alchemy's physical names, the log group `/app-template/<stage>`); `WORKER_PORT`,
    `RDS_BASE_PORT`, `GRAFANA_PORT`, `STAGE`, `AWS_*` leave `.env` · visible: `make dev` in two trees at once.
11. [D] **Settings:** `.env` holds `WORKTREE_N` and the secrets; `NODE_ENV`, `LOG_LEVEL`, the models
    and the context limit become one `ConfigProvider` of the stack's, whose reads in an init Alchemy
    binds to the process (`alchemy/src/Platform.ts:560-590`; I assume a provider of the stack reaches
    the init, not run) · visible: `cat .env` shows `WORKTREE_N` and the secrets alone.
12. [D] **Make:** `make worktree` writes `WORKTREE_N=<n>` and the main tree's secrets, refusing an N
    another tree's `.env` holds; `make dev` sets `ALCHEMY_FLOCI_IMAGE` and `APP_COMPUTE=host`, then runs
    `alchemy drift --repair` and `alchemy dev`, both `--stage dev_<user>_<tree>`; `make reset` destroys
    that stage and the tree's MCP containers, never floci; `up`, `down`, `stack` and `dev-<app>` go;
    `debug-<app>` becomes `make dev INSPECT=<app>`, which adds `--inspect` to that one `Command.Dev`;
    the Postgres MCP is off until L6 · visible: `make help`.
13. [D] **Migrations through the RDS `migrations` prop,** direct (`aws/src/RDS/DBInstance.ts:304-334`): no
    code of ours, `pg` in `deployment/`, drizzle's history converted one way while the e2e keeps `DbMigration`
    until L4, a regenerated `init` failing the deploy until `make reset`; our migrator and `make migrate` go
    (L1 question 6: about 0.2 s) · visible: piece 2's.
14. [D] **Telemetry:** `telemetry/collector.resource.ts`, the contrib collector as a `Docker.Container` with
    `collector.yaml`'s trace-id rewrite (after `probe/L1-5/`); `telemetry/floci-ui.resource.ts`, floci-ui 0.8.0;
    `make dev` sets the `-jvm` floci image; `telemetry.layer.ts` is `Alchemy.Telemetry.layerOtlp`
    (`alchemy/src/Telemetry.ts:290`); images by digest in Grafana's place · visible: the trace and log in floci-ui.
15. [D] **What goes:** `deployment/local/`, `aws/`, `shared/`, the `pulumi` catalog, `.env.pulumi`, `make migrate`,
    `make up`, `make down`, our migrator (`DbMigration` with the e2e's switch in L4), the Pulumi lines of the Makefile and `.gitignore`, `rdsBasePort`, `telemetryConfig`, Grafana's image;
    MiniStack stays in the e2e's `globalSetup` until L4 · visible: `git grep -il pulumi -- ':!repos' ':!docs/tickets'` prints nothing.
16. [D] **Guard and docs:** with the first files, naming.md's rows `.resource` and `.runtime`,
    `deployment/` in `.layer`'s Where, and architecture.md › Where things live; with `api.runtime.ts`, the
    first import of an app, `.misc/lint/biome-imports.grit` (`deployment` may import `@app-template/api`
    and `/worker`, each exporting `.` → `layer.ts`), `.claude/rules/modules.md`, decisions.md, `deployment/CLAUDE.md` (make targets only).
17. [D] **The pieces,** each about 100 lines apart from tests, its failing test first:
    1. `.gitignore` gets `.alchemy/` first (today `git check-ignore .alchemy/state/x` matches nothing, so the
       state, with config values in plain text, would be committed); then resources, root, key and ports,
       `make dev` with the repair, `make worktree` · test: `deployment/__tests__/deployment-ports.test.ts`
       · visible: `git check-ignore .alchemy/state/x` prints the path; `make dev` prints the outputs.
    2. Migrations through the RDS prop · test: none (no code of ours) · visible: a second `make dev` applies nothing.
    3. `QueueSender`'s transport, `queue-sender.layer.ts`, `pg-client.layer.ts` · test: `queue.sender.test.ts` · visible: `make test-unit`.
    4. The apps' `layer.ts` exports, the old wiring into their test support · test: the e2e as is · visible: `make test-e2e`.
    5. `platform/host.resource.ts`, `api.runtime.ts`, the guard · test: a probe import of `@app-template/web` from `deployment/`, refused · visible: `/health`.
    6. `worker.runtime.ts`, `queue-consumer.layer.ts`, `web.resource.ts` · test: an Alchemy SQS event
       through the worker's handler (the probe cast it, `probe/L1-1/src/worker.ts:28`) · visible: a reply in the web.
    7. Telemetry · test: a script that finds the message's trace by id in floci fails before the collector · visible: point 14's.
    8. What goes, `.env.example`, `aws.md`, `tooling.md`, `observability.md` · visible: point 15's, `make check`.

### Notes

The questions of stops.md asked of this draft:

1. What breaks if removed: each file fails its point's check; `s3-bucket.layer.ts` and `ecs` break nothing in L2, so they wait.
2. Already in Effect or the code: variant B's poll loop is Alchemy's `consumeQueueMessages`; `PgClient` is `SQL.PostgresLayer` as is.
3. A rule as a pure function: no domain rule here; the ports are one pure function.
4. Pass-through, wrap or compose: the probe's `QueueSender` layer was a copy per variant; point 4 makes the transport the varying value.
5. Test helpers: the recorded transport lives in `queue.sender.test.ts` alone.
6. Who reads it: `APP_COMPUTE` is read by the root, which in L2 only refuses another value; kept, as Knowledge and the Map name it.
7. Each unit its own: the apps know no Alchemy, stage or queue URL; the runtimes import the apps, never the reverse.
8. Top to bottom, one tail: the root reads, yields, returns; `make dev` chains the repair and the deploy with `&&`.
9. Neighbours' shape: `<name>.<role>.ts` in folders named after the kernel's; `<Service>FromBindings` beside `<Service>FromConfig`.

- [Q:ai] Q1: floci has no MiniStack proxy to hand batches to `POST /events` (`deployment/local/index.ts:18-22`), so L2's
  worker reads its queues by `consumeQueueMessages`, and L3 keeps only `POST /events` and the e2e journey: redraw L3 so?
  [A] yes, the worker reads its queues by `consumeQueueMessages` already in L2; the Map's L3 Goal is changed, the owner, 2026-11-29.
- [Q:ai] Q2: migrations by (a) the RDS prop or (b) our migrator as an Action (point 13)?
  [A] (a), migrations through the RDS `migrations` prop; our migrator and `make migrate` go, the owner, 2026-11-29.
- [Q:ai] Q3: `deployment/host/` (mode 1's platform and entry), a folder Knowledge's layout lacks, or `platform/host.resource.ts` now?
  [A] the host platform is `deployment/platform/host.resource.ts`, no `host/` folder, the owner, 2026-11-29.
- [Q:ai] Q4: `web/web.resource.ts`, a `Command.Dev`, for the brief's `web/web.runtime.ts`, as mode 1's web runs no init?
  [A] yes, the owner, 2026-11-29.
- [Q:ai] Q5: the worker's init reads `ANTHROPIC_API_KEY`, which Alchemy binds at plan into the process's env and state
  (`alchemy/src/Platform.ts:572-577`): keep it in the gitignored local state until L5's `secrets` prop, or read it outside the init?
  [A] add `.alchemy/` to `.gitignore` as the first piece of L2; how the worker reads `ANTHROPIC_API_KEY` is left for later (Later), the owner, 2026-11-29.
- [Q:ai] Q6: `make up` and `make down` go (`alchemy dev` deploys and Ctrl-C stops); `dev-<app>` goes and
  `debug-<app>` becomes `make dev INSPECT=<app>`, which adds `--inspect` to that one `Command.Dev`?
  [A] yes, the owner, 2026-11-29.
- [Q:ai] Q7: the Postgres MCP reads `DATABASE_URL` from `.env.pulumi` (`.misc/claude/postgres-mcp.sh:8`): from a
  stack output (the password in the terminal), or out until L6?
  [A] the Postgres MCP is off until L6, the owner, 2026-11-29.

- [D:ai] The worker dies for good on one SQS receive error (`deployment/worker/worker.runtime.ts:26`).
  Scenario: a queue goes (a reviewer deleted `message-retried`), or floci restarts; the receive
  fails with `QueueDoesNotExist`, `SQSQueueEventSource` turns it into a defect with `orDie`
  (`repos/alchemy/packages/aws/src/Server/SQSQueueEventSource.ts:115`), `Effect.all` over the
  runners fails fast, and the bootstrap calls `process.exit(1)`; `Command.Dev` restarts the worker
  only on the next plan, so the api keeps answering 202 while the queues fill. Shown, by the review.
  No message is lost: they stay in SQS. Options: (a) a QueueEventSource of ours that retries
  receive and delete on a schedule; (b) a restart loop around the worker's command; (c) leave it,
  rerun `make dev`, and file an upstream issue. Without a fix the system loses its replies until
  someone reruns `make dev`. Not implemented: a proposal for the owner.
  [R] Research in the code, the docs and the issues: what Alchemy intends on a failed receive or
  delete, and the supported way to keep consuming; the owner, 2026-11-30.
  [A:ai] Intended to die, to be restarted by the host. The loop ends in `Effect.forever(...).pipe(Effect.orDie)`
  and catches only the handler's result (`repos/alchemy/packages/aws/src/Server/SQSQueueEventSource.ts:30-115`,
  `:98-100`); the runners run under `Effect.all` (`packages/alchemy/src/Runtime/Process.ts:104-120`), then
  `process.exit(1)` (`Runtime/Bootstrap.ts:128-131`). Throttling, server and network errors are retried
  first, up to 8 times (distilled `core/src/retry.ts:256-268`); `QueueDoesNotExist` is a bad request,
  never retried (`aws/src/services/sqs.ts:306-317`). Hosts: ECS restarts the task (`ECS/Service.ts:700`,
  one essential container, `ECS/Task.ts:991`; floci's scheduler too, `ECS/FlociServiceProvider.ts:23-25`);
  under `Command.Dev` the instance is only invalidated until the next plan (`Command/Dev.ts:275-282`,
  `Local/LocalProvider.ts:68-75`), and `bun --watch` exits with its child (a run in a temp folder:
  `exit=1`). `main` at `449ba5c01d` still ends in `orDie`; no upstream issue exists (searched 6 terms;
  #706 is unrelated). The docs' retry settings cover handler failures only (`website/.../event-sources.mdx:184-214`).
  Cheapest own fix: retrying `ReceiveMessage` and `DeleteMessageBatch` in `deployment/queue/queue-consumer.layer.ts:11-13`,
  about 10 lines, which also retries a missing queue forever.
  [D] (c): left as it is, a Later line and an upstream issue; the owner, 2026-11-30.
- [R] Does floci honour `publiclyAccessible`: can the host reach an RDS instance declared without it
  (`deployment/postgres/postgres.resource.ts:18`)? If not, the line goes; the owner, 2026-11-30.
  [A:ai] It does not: floci only stores the flag and returns it from Describe. At
  `alchemy-run/floci@4bfeedbb9e` (the revision label of `2.4.0-alchemy.6-jvm`), its one reader is
  `RdsQueryHandler.java:3399`; the endpoint is built before it is set (`RdsService.java:877-882`, set at
  `:908`). Alchemy publishes 5432 on `alchemy-floci` for every instance (`repos/alchemy/packages/aws/src/Local/Floci.ts:87,498-525`;
  `docker port alchemy-floci` → `5432/tcp -> 127.0.0.1:5432`). Without the flag floci reports `false`
  (`RdsService.java:4264`), and the host still reaches the instance. Not run, the source settled it.
- [D] The queue inventory stays keyed as it is; `Queues` keeps its re-keying
  (`deployment/queue/queue.resource.ts:23-27`); the owner, 2026-11-30.

Decisions of decisions.md this draft reverses:

- **One kernel:** `deployment` imports `apps/api` and `apps/worker`; the CLI then loads both apps'
  layers at plan, so an app that fails to load fails the deploy, and the plugin's rule and message change.
- **Clients from the context:** the processes' clients come from `deployment/`'s binding layers, not the kernel's
  `*FromConfig`; until L4 each is built two ways, and a process's clients are named in its runtime, not its `layer.ts`.
- **Files in the data layer** and One kernel's naming rule: the bucket's and the queues' names become
  Alchemy's physical names per stage, which the bindings deliver, not `ResourceName.build(stage, name)`;
  a name is no longer known from the stage alone, and `ResourceName` serves only the e2e until L4.
  [A] Accepted with their costs; decisions.md is rewritten in the commit of the first app import, the owner, 2026-11-29.
- Not reversed, rewritten as facts: Independent apps (`deployment/aws`'s Lambda), Jobs as queue messages (`make up`);
  no decision holds Pulumi or MiniStack, whose reasons live in `docs/knowledge/aws.md › The local stand-in`.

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

## Later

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
- The probe worktree alchemy-move-L1-probe and its branch wt/alchemy-move-L1-probe go when L2 closes: `make reset` inside it, `git worktree remove --force`, `git branch -D` — the owner, 2026-11-29 — open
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
- `make dev INSPECT=<app>` starts Bun's inspector on its fixed port 6499, so two trees inspecting at
  once collide; `--inspect=<port>` from `WORKTREE_N` if it bites — `deployment/alchemy.run.ts:48` — open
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
