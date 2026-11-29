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
| L2 | The resources and mode 1 on Alchemy, one stack with a required `APP_COMPUTE` (`host` here), ports and names from `WORKTREE_N` and the stage, `alchemy drift --repair` before the deploy; Pulumi and MiniStack leave `make up` and `make dev` · visible: `make dev`, a message gets its reply, its trace and logs in local CloudWatch | minimal | build | todo |
| L3 | The worker reads its queues through `SQSQueueEventSource`; `POST /events` goes · visible: the e2e journey message → reply | minimal | build | todo |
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

## Later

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
  `probe/L1-5/collector.yaml` (`awscloudwatchlogs`) — open
- `alchemy dev` starts its own `floci-ui` 0.7.0 beside the 0.8.0 container; how the two coexist
  (ports, a second console) was not run — `repos/alchemy/packages/aws/src/Local/FlociServices.ts:60`
  — open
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
  for `deployment/` in L2 — `repos/alchemy/packages/sql/src/PostgresDriver.ts:26-35` — open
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
