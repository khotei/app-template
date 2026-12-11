# Brief v2: the whole move to Alchemy (for `/lab`)

The owner's brief for the lab `alchemy-move` ([lab.md](lab.md)). It replaces brief v1 (this
file's previous version in git), whose "Settled" list still holds except where this one says
otherwise. Research of 2026-11-29 (six workflows, about 70 agents, claims checked against the
source) is in `research/` and the files listed at the end.

---

Move the local stack, the e2e and the deploy description from Pulumi + MiniStack +
testcontainers to Alchemy alone (`alchemy@2.0.0-beta.87`, vendored in `repos/alchemy`). One
system or none. The app's code works as it does today; what changes is how the processes get
their resources, the queue's transport and `deployment/`.

## Settled (the owner, 2026-11-29)

- **Three modes from one stack.**
  - mode 1, local dev: `alchemy dev` declares the resources in floci; the api, worker and web run
    as host processes under `bun --watch` through `Command.Dev` (no-op on deploy).
  - mode 2, local prod: the whole stack on Alchemy in floci, as prod, only to verify the stack
    before AWS. No reload or watch is needed there.
  - mode 3, prod: the same stack on AWS (`alchemy deploy --stage prod`); the real deploy stays
    roadmap ticket `aws-deployment` (9).
- **Hosting v1: `AWS.ECS.Service` with `main` on `oven/bun:1`** (bindings work there:
  `repos/alchemy/examples/aws-ecs/src/Api.ts`). Pin the image by digest: Alchemy `main` flips the
  ECS default to Node 26.
- **Lambda on Bun is out of v1.** A `Later` item and an upstream issue (a Bun runtime for `main`
  Lambdas). Why: a zip Lambda is Node only (`aws/src/Lambda/Function.ts:420`); an image Lambda
  (Bun's guide, Lambda Web Adapter) works in floci but gets no typed bindings, only `fn.bind`
  by hand (`Function.ts:450-472`, `alchemy/src/Resource.ts:228-232`).
- **Everything of Alchemy lives in `deployment/` and is bound the Alchemy way** (Infrastructure
  as Effects: `website/.../what-is-alchemy.mdx`, `infrastructure-as-effects/layers.mdx`):
  resources are values; each app contract the apps need (`QueueSender`, `S3Bucket`, `PgClient`)
  gets a `Layer` in `deployment/` built from bindings; a runtime provides those layers to the
  app's routes and handlers. The apps import no Alchemy.
- **How things reach the apps:**
  1. resources: the binding layers above (IAM and env come from the binding); `AWS_REGION`,
     `AWS_ENDPOINT_URL`, `STAGE`, `DATABASE_URL` and the `@effect-aws` clients leave the apps;
  2. settings: kernel `Config`, read in the runtime's init (captured at plan, bound to the
     runtime's env, `alchemy/src/Platform.ts`); a key read at request time is not captured
     (`LLM_CHAT_CONTEXT_TOKENS_LIMIT` in `ReplyChatService`): read it when the layer is built;
  3. secrets: the ECS Service `secrets` prop (`aws/ECS/Service.ts:808`), never a `Config` read in
     init, which lands in the task definition as plain text (`aws/ECS/Task.ts:1005-1008`);
  4. HTTP server and telemetry: from the runtime (`{ fetch }`, `Alchemy.Telemetry.layerOtlp`).
  The api exports its routes with their services without `HttpRouter.serve`; the worker its
  queue handlers.
- **`deployment/` may import `apps/api` and `apps/worker`.** One new arrow; the apps still never
  import `deployment`. Rewrite the import guard (`.misc/lint/biome-imports.grit`), the line in
  `.claude/rules/modules.md` and the decision in `docs/knowledge/decisions.md` in the commit that
  adds the first such import, each ban probed red first (`.claude/rules/tooling.md`).
- **Layout of `deployment/`:** folders by concern named after existing ones, files
  `<name>.<role>.ts`, `alchemy.run.ts` the composition root only (`project-structure/file-layout.mdx`):
  ```
  deployment/
    alchemy.run.ts               stack: name, providers, state, yields, outputs
    queue/   queue.resource.ts, queue-sender.layer.ts, queue-consumer.layer.ts
    s3/      s3.resource.ts, s3-bucket.layer.ts
    postgres/ postgres.resource.ts, pg-client.layer.ts
    telemetry/ collector.resource.ts, collector.yaml, telemetry.layer.ts
    platform/ platform.resource.ts   (network, ECS cluster, shared ALB; modes 2 and 3)
    api/ api.runtime.ts   worker/ worker.runtime.ts   web/ web.runtime.ts
  ```
  Add the rows `.resource` and `.runtime` to `.claude/rules/naming.md`, `deployment/` to the
  `.layer` row's Where, and the files to `architecture.md › Where things live`, in the commit that
  adds the first files.
- **The worker reads its queues the Alchemy way** in modes 2 and 3: `SQS.consumeQueueMessages` +
  `AWS.Server.SQSQueueEventSource` (`aws/Server/SQSQueueEventSource.ts`, example
  `examples/aws-ec2/src/Server.ts`). `POST /events` and the ARN router go. Set
  `receiveMessageWaitTime: 20` on each queue (the loop does not apply the documented default).
- **Telemetry: no Grafana; CloudWatch locally and in prod.** The app keeps OTLP; an OTel
  collector (contrib, `awsxray` + `awscloudwatchlogs`) turns it into CloudWatch calls: a
  `Docker.Container` locally, a sidecar in each ECS task in prod. No alarms, dashboards or
  metrics goods. Bootstrap's `consolePretty` logger → JSON for CloudWatch.
- **Stages per mode and worktree**, built by `make` from the tree (`environments/worktrees.mdx`):
  `dev_<user>_<tree>`, a separate local-prod stage, `test_<user>_<tree>`. Never call `alchemy`
  directly; `make` targets only, and say so in `deployment/CLAUDE.md`.

## Open, answered by L1 (the owner decides on its Output)

1. **mode 1 host (variant A vs B).** A: a small dev entry (~40 lines) that does for a host
   process what Alchemy's ECS bootstrap does (`aws/src/Bootstrap/Ecs.ts:31-67`): stack env,
   floci endpoint, dummy credentials, `ServerHost`, then runs the same runtime init, so mode 1
   uses the same binding layers and queue reading as prod. It leans on Alchemy internals
   (`createHostRuntimeContext`, `stackFromEnv`, `__ALCHEMY_RUNTIME__`). B, the fallback: a second
   layer over the SDK per contract, reading names from `Command.Dev` env, plus our own poll loop.
2. **Local CloudWatch images.** The pinned floci `2.4.0-alchemy.3` has no X-Ray; the native
   `alchemy.6` answers X-Ray with 500; `ghcr.io/alchemy-run/floci:2.4.0-alchemy.6-jvm` works (a
   run: collector → floci, `BatchGetTraces` and `FilterLogEvents` found the trace and its log).
   `alchemy dev` starts `floci-ui` 0.7.0 (logs, no traces); 0.8.0 has a trace browser. Owner to
   decide: the `-jvm` override plus `floci-ui` 0.8.0 now, or logs only until Alchemy pins a floci
   with working X-Ray.

## L1, learn, in a throwaway worktree (`alchemy-move-L1-probe`, its own N)

Answer each with a run, the command and its output in the step's Reference:
1. variant A end to end: a host process with binding layers sends to and reads from floci SQS
   and S3; else B.
2. `AWS.RDS.DBInstance` Postgres 18 in floci reached over TCP from the host; `RDS.Connect`;
   `CREATE DATABASE … TEMPLATE`, ten in parallel, timed. Fallback: `Docker.Container` Postgres.
3. an ECS Service on `oven/bun:1` with bindings in floci (bridge mode), behind its ALB; a worker
   Service with no `fetch` draining a queue.
4. rolldown bundles the api and the worker (sql-pg, drizzle) into a working image.
5. collector → floci for traces and logs, with the image of question 2; what floci-ui shows.
6. deploy and destroy of a resources-only stack (queues, bucket, RDS with migrations): cold,
   warm, after destroy. Decides the e2e (today about 5 s for the whole run).
7. two worktrees' stages on the one floci at once; port 5432; `docker restart alchemy-floci`
   and the shortest recovery.
8. `ALCHEMY_DEV_ONCE=1 alchemy dev --stage <local-prod>` as mode 2's command (semi-internal flag,
   `alchemy/src/Cli/exec.ts:65-69`).
Before any run: `bun install` (the root `node_modules/effect` links 4.0.6, the pin is 4.1.5).

## Steps after L1 (a proposal; L1's Output may redraw them)

- L2, build: the resources and mode 1 (`make dev`); Pulumi and MiniStack leave `make up` and
  `make dev` in the same step; the naming rows and the import guard as above.
- L3, build: the worker on `SQSQueueEventSource`, `POST /events` goes.
- L4, build: the e2e on Alchemy; testcontainers go.
- L5, build: mode 2 (`make local-prod`), ECS in floci, a smoke suite outside `make check`.
- L6, build: docs, rules, the decisions crossed.
- The minimal pass ends with one script that plays the whole feature.

## Known traps (each from the source or a run)

- One floci per machine (port 4566, `aws/Local/FlociServices.ts:60`): a Docker restart or a pin
  bump wipes every tree's emulated state (issue 2724). Breaks the owner's worktree rule until an
  upstream PR makes the port and name configurable; file it.
- Local prod will not show: Lambda freeze, `architecture` mismatch, Fargate `awsvpc`, NAT and VPC
  endpoints.
- ECS listens on `PORT` (default 3000), not `API_PORT`; ALB health check needs
  `healthCheckPath: "/health"`.
- The event-source contract erases the handler's requirements (`aws/SQS/QueueEventSource.ts:177-181`):
  a missing service fails only at runtime; provide the job layer inside the handler.
- Bindings return distilled types and errors: the `QueueError` mapping and the S3 multipart choice
  move into the `deployment/` layers.
- Migrations: the RDS `migrations` prop converts drizzle's history one way into
  `__alchemy_migrations` (`aws/RDS/DBInstance.ts:312-334`); alternatives: a one-off ECS task, or
  our migrator as an `Alchemy.Action`. Owner to decide in L2.
- About 35 USD a month floor in prod (two Fargate tasks, an ALB), plus NAT.
- Rules of work from brief v1 still hold: the source decides, read the pinned version, measure
  before building, name every crossing before making it, pass the stage from `make`.

## Read


- the research: [research/design-guides.md](research/design-guides.md) (the 22 guide pages of
  Infrastructure as Code and as Effects mapped onto `deployment/`) and
  [research/practices.md](research/practices.md) (the authors' practices from their examples,
  stacks and docs); leads to recheck in the source, as the rules of work say. Their Grafana,
  Lambda and layout lines are superseded by this brief.
- the roadmap section [Alchemy in place of Pulumi](../../knowledge/roadmap.md#alchemy-in-place-of-pulumi)
  and brief v1 (this file's previous version).
- PR #95 (`gh pr diff 95`), its `lab.md`: the probe's numbers and its mistakes.
- `.claude/rules/alchemy.md`: where to look in the vendored tree.
