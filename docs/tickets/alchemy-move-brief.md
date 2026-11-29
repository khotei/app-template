# Brief: the whole move to Alchemy (for `/lab`)

Paste after `/lab ` in a fresh session on `main`. It replaces PR #95 (`feat/alchemy-stack`),
which is closed, not continued.

---

Move the local stack, the e2e and the deploy description from Pulumi + MiniStack +
testcontainers to Alchemy alone. One system or none: no step leaves MiniStack, Pulumi or
testcontainers running beside Alchemy, except a probe in a throwaway worktree. The app's code
(`application/`, `kernel/data`, the handlers) works as it does today; what changes is the
processes' wiring, the queue's transport and `deployment/`.

## Read first

1. `docs/knowledge/roadmap.md › Alchemy in place of Pulumi`: what MiniStack gives today, the
   eight gaps with their upstream issues, and "The whole move" (seven items). It is the result
   of a source review on 2026-11-29; every claim there cites a file.
2. `docs/tickets/2026-11-28-1551_alchemy-stack/lab.md` on the branch `feat/alchemy-stack`
   (`git show origin/feat/alchemy-stack:docs/tickets/2026-11-28-1551_alchemy-stack/lab.md`):
   the probe's measured numbers (L1 table) and what went wrong. Its Knowledge is void: Node,
   Lambda and "one mode" are reversed below.
3. `.claude/rules/alchemy.md` on that branch: where to look in the vendored tree.

## Settled (the owner, 2026-11-29)

- **Bun runs the api and the worker everywhere.** Deployed as `AWS.ECS.Service` with `main`
  (Fargate); Lambda is dropped, and with it every Lambda workaround of PR #95 (the
  `HttpEffect.toHandled` cookie wrapper, `memorySize`, the undici dispatcher for Node's 300 s
  `fetch` limit, Function URLs, the `Router` to a Function URL). No Node migration.
- **Three modes from one stack file:**
  - development: Alchemy declares the resources in floci (queues, bucket, RDS, the telemetry
    container); the api and the worker run on the host under `bun --watch` through
    `Command.Dev`, their settings from the stack's outputs;
  - local production: the same api and worker as ECS services inside floci;
  - deploy: the same stack to AWS.
- **The worker polls.** SQS pushes to nobody; Lambda's event source mapping is AWS polling for
  you, and floci delivers only to a function inside it. One poll loop of ours over a transport
  it is given (as `QueueSender` takes its transport): the SDK's on the host, Alchemy's
  `ReceiveMessage` / `DeleteMessageBatch` bindings in ECS. `POST /events` and the routing by
  `eventSourceARN` go.
- **Worktrees:** a stage per tree on the one floci (Alchemy's own `environments/worktrees`);
  the host processes keep their ports by `N`.
- **E2e without testcontainers:** a `globalSetup` deploys a resources-only stack through
  `alchemy/src/Deploy.ts` to the tree's stage `test_<tree>`, state on disk; each test copies its
  database from the migrated one inside that RDS instance and makes its own queues through the
  SDK under a prefix of its own. A crashed run leaves the stage, and the next `deploy`
  converges it. The journeys through the ECS stack are a slow smoke suite outside `make check`.
- **Telemetry:** the app keeps sending OTLP (`Otlp.layerFromConfig`). Locally to a Grafana
  container (`grafana/otel-lgtm`) declared as a dev-only `Docker.Container`; deployed to AWS's
  OTLP endpoints. Floci's CloudWatch and X-Ray do not take OTLP (see the roadmap, gap 7).

## How values reach the code (checked in Alchemy's `main` at `32b476f5`)

- **A host's init runs twice:** at plan, to record bindings, and at cold start, to build clients
  (`website/.../infrastructure-as-effects/phases.mdx`). At plan, `yield*` of an `Output` calls
  `RuntimeContext.set` (`packages/alchemy/src/Output.ts:142`) and the host stores it in its env;
  at runtime `RuntimeContext.get` reads `process.env[key]` (`packages/aws/src/Lambda/Function.ts`,
  `createRuntimeContext`). A binding also writes its IAM statement at plan
  (`packages/aws/src/SQS/BindingHttp.ts`, `GrantOnQueue`).
- **`Config` read in init is bound:** `packages/alchemy/src/Platform.ts` swaps the
  `ConfigProvider` during init; at plan each value read is written to the host's env as
  `Redacted`, at runtime read back. A `Config.withDefault` default is not bound.
- **Stack to stack:** a typed handle (`Alchemy.Stack<Self, Outputs>()(name)`) yielded in another
  stack reads the persisted outputs of the same stage at plan (`Output.ts`, `isStackRefExpr`,
  `state.getOutput`); a missing stage fails with `InvalidReferenceError`. The consumer's code
  still gets the value through its env.
- **A host process has no `RuntimeContext`:** in development the api and the worker get the
  stack's outputs through `Command.Dev({ env })`, the outputs joined into one record first.
  `ExternalProcess` (issue 3288) would change this; it exists in no release and not on `main`.
- **Decide before L2 (the owner's):** Alchemy's own style lets a service's layer declare its
  resource and binding (`infrastructure-as-effects/layers.mdx`), which puts Alchemy into
  `application/`; the alternative keeps every Alchemy import in `deployment/`, which hands the
  layers a transport built from bindings. Name what each breaks in `decisions.md`.

## Rules of work (the mistakes PR #95 made)

1. **The source decides, the docs point.** Before a Shape, a plan line or code names an Alchemy
   or floci API, find it in the vendored tree and quote `path:line` in the notes. PR #95 built
   on agents' summaries of the docs and had to correct its own notes four times (the cookie, the
   Postgres layer's lifetime, the worktree stage, the queue's timeout). A guide that the source
   contradicts loses; a claim the source does not show is marked `assumed`.
2. **Read the version you pin.** beta.87 and `main` differ where it matters: an ECS `main`
   bundles onto `oven/bun:1` in beta.87 (`packages/docker/src/ImageSource.ts`) but onto Node 26
   on `main` unless `runtime: "bun1"` (`packages/docker/src/ContainerRuntime.ts:36`); secrets
   move to SSM on `main` (PR 3741). Check `npm view alchemy dist-tags` first, pin one release,
   vendor exactly that tag (`make vendor-alchemy`), and read only that tree.
3. **Measure before building.** PR #95 rewrote the apps for Node in L2 before the runtime was
   settled and reversed it after L3. The first step is a learn step whose numbers decide go or
   no-go; nothing on the branch is built before its Output is accepted.
4. **Name every crossing before making it.** No blanket "break the rules for now": each guard,
   rule or decision a step crosses (`decisions.md › Independent apps`, `Jobs as queue messages`,
   `One initial migration`, the import guard, the naming rule) is named with what it costs, and
   rewritten in the commit that crosses it.
5. **Alchemy derives no stage.** Pass it (`--stage`, `ALCHEMY_STAGE`, `ALCHEMY_TEST_STAGE`) from
   `make`, built from the tree as `make worktree` builds `STAGE` today.
6. **Floci is one per machine.** Port 4566 and the container `alchemy-floci` are fixed on the
   dev path (`packages/aws/src/Local/FlociServices.ts:60`); a second floci would skip the taken
   database ports and lose its databases (`packages/aws/src/Local/Floci.ts:498`). Never start
   floci by hand to work around it: that is a hack by the owner's rule.

## Steps (a proposal; L1's Output may redraw them)

- **L1, learn, in a throwaway worktree.** Answer each with a number or a run:
  1. `deploy` and `destroy` of a resources-only stack (three queues with their dead letters,
     the bucket, an RDS Postgres 18 with `kernel/data/migrations`) on floci: cold, warm, and
     after `destroy`. Decides the e2e: today the whole e2e run takes about 5 s.
  2. `CREATE DATABASE … TEMPLATE` inside that RDS instance, ten in parallel, timed.
  3. The api and the worker under `Command.Dev` with `bun --watch`: an edit to the next
     response (today 0.31 s), the env from outputs joined into one record (`PropsInput` is one
     level deep, `packages/alchemy/src/Input.ts:46`).
  4. A poll loop on the host against floci's SQS: a message from the api reaches the worker;
     a process killed mid-message gets it again after the visibility timeout.
  5. One ECS service on Bun in floci: the reload time (Alchemy's comment says about 6 s), its
     queue consumed through `AWS.Server.SQSQueueEventSource`, its OTLP reaching the host's
     Grafana (floci rewrites a task's `localhost` URL, `EcsContainerManager.java:2088`).
  6. `docker restart alchemy-floci`, then `alchemy dev`: what fails (issue 2724) and the shortest
     recovery a `make` target can run.
  7. Whether `destroy` and `destroyFloci()` remove floci's own containers (the RDS Postgres,
     ECS tasks); what `docker ps -a` shows after each.
  8. Two stages from two worktrees at once, development and e2e.
  9. What the floci console (`/_floci/ui`) shows: logs, traces, nothing.
- **L2, build:** the resources and the development mode on Alchemy, the poll loop with its two
  transports, Grafana as a dev-only container; Pulumi and MiniStack leave `make up` and
  `make dev` in the same step.
- **L3, build:** the e2e on Alchemy as settled above; testcontainers leave.
- **L4, build:** the api and the worker as ECS services for local production, and the smoke
  suite.
- **L5, build:** the docs (`aws.md`, `tooling.md`, `architecture.md`, `observability.md`), the
  decisions it crossed, the guards, and the roadmap entry rewritten to what holds.
- Deploying to a real AWS account stays the roadmap's `aws-deployment` (9).

## What PR #95 holds that may be reused, each reviewed first

- The vendoring: `repos/alchemy` as a subtree at the pin, `make vendor-alchemy`, the doc lint's
  larger buffer (L0.8), `.claude/rules/alchemy.md`.
- `QueueSender` over a transport it is given (`fd8dbeac`, L2.4) and the worker's batch route as
  a function (`155bf680`, L2.3), if the poll loop wants their shape.
- Not reused: the move to Node (L2.2, L2.5, L2.6), `kernel/llm`'s undici client, the Lambda
  functions (`deployment/Api.ts`, `Worker.ts`), the Function URL and `Web.ts` as a `Command.Dev`
  behind a Function URL.

## Issues to file upstream as the lab meets them

1. Alchemy: the emulator's gateway port, database ports, container name and storage per stack
   or stage, reachable from `AWS.providers()`.
2. Alchemy, a comment on 2724: the restart case with this repo's numbers.
3. Alchemy, a comment on 3288: a queue consumed in a process Alchemy does not deploy.
4. Alchemy: an emulator per test run, or a run stage the next run reaps.
5. floci: OTLP on `/v1/traces` and `/v1/logs`, as AWS takes it.
