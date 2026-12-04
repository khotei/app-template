# Alchemy beta.87: binding services and infrastructure across local dev, local prod and prod

All paths are relative to `/Users/v/lab/app-template/repos/alchemy`. Nothing was run. Every claim was read from source or docs, and checker corrections are applied. "N places" means the authors do it in N independent places. "One example" means one example does it, and copies of a file count once.

## 1. Practices

### Stack and stages

**S1. One stack program serves every mode, and the engine picks a live or local provider per resource.** None of the 7 example stacks we read branches on dev. The engine decides the mode, and the CLI sets `dev: true` in one place, `packages/alchemy/src/Cli/exec.ts:81`.
```ts
// packages/alchemy/src/ProviderMode.ts:162-169
export const defaultProviderMode: Effect.Effect<ProviderMode> = Effect.gen(function* () {
  if (yield* ProviderModePolicy) return "live" as const;
  const ctx = yield* Effect.serviceOption(AlchemyContext);
  return Option.match(ctx, {
    onNone: () => "live" as const,
    onSome: (c) => (c.dev ? ("local" as const) : ("live" as const)),
  });
});
```
The authors do allow a branch in user code, which corrects the first reading. `Phase.ts:53-62` says "Read it from user code to branch on dev mode: `if (yield* ALCHEMY_DEV)`". The composites branch on `ctx.dev && remoted !== true` in 5 files (aws `StaticSite.ts:277`, `Nextjs.ts:206`, `FrameworkSite.ts:279`, `Vinext.ts:75`, cloudflare `StaticSite.ts:312`). `aws/src/Website/DevRouterRoute.ts:41-43` says the opposite: "no `ctx.dev` branch … must be a `providerMode` change on the same graph, not a different graph". The authors disagree with each other here.
For us: one program. Any branch goes into one helper, never across the stack.

**S2. Change props and removal policy by stage, never which resources exist.** `Stack.useSync` appears in 4 files under `examples/` and `stage === "prod"` in 8. `RemovalPolicy.retain(stack.stage === "prod")` is one example in three identical copies (`examples/aws-lambda-httpapi/src/JobStorage.ts:44-46`). The authors' own stacks pick dataset names by stage in 3 places (`stacks/src/otel/Datasets.ts:15-23`).
```ts
// examples/aws-rds/src/ServiceFunction.ts:12-14
Stack.useSync((stack) => ({
  main: import.meta.url,
  memory: stack.stage === "prod" ? 1024 : 512,
```
For us: one `isProd` decides `desiredCount`, cpu and memory, log retention, `RemovalPolicy` and `deletionProtection`.

**S3. Use one stage per worktree and per mode.** Moving a resource between local and live replaces it. The default stages are `dev_$USER`, `live_$USER` and `test_$USER` (`packages/alchemy/src/Cli/commands/flags.ts:22-31`), so worktrees collide (`website/src/content/docs/environments/worktrees.mdx:12-23`). The replacement rule is in `ProviderMode.ts:12-20` and `AGENTS.md:973`. Only the test runner adds the worktree to the stage name in code (`packages/alchemy-test/src/WorktreeStage.ts:32-45`).
```sh
# worktrees.mdx:60
"dev": "alchemy dev --stage dev_${USER}_$(basename \"$(git rev-parse --show-toplevel)\")"
```
For us: the Makefile builds the stage from the worktree folder. Our `<ticket>-<step>-<topic>` names fit the stage pattern `[a-z0-9][-_a-z0-9]*` (`stages.mdx:64`).

**S4. The stack file only wires things together: name, providers, state, yields and outputs.** The docs say so (`file-layout.mdx:~195-217`: "If alchemy.run.ts is growing, something is missing a home in src/"). 189 of 191 examples keep the file at the root. A stack file in a subfolder is documented only as `--config ./infra/app.ts` (`file-layout.mdx:215`, `cli/deploy.mdx:77`), and `examples/neon/package.json:10-13` uses `--config` for root-level alternates.
```ts
// examples/aws-rds/alchemy.run.ts:8-17
export default Alchemy.Stack(
  "AwsRdsExample",
  { providers: aws, state: Alchemy.localState() },
  Effect.gen(function* () {
    const service = yield* ServiceFunction;
    return { url: service.functionUrl };
  }),
);
```
For us: `deployment/` runs its own stack with cwd = `deployment/`, or the root runs it with `--config`. Paths are anchored with `import.meta.dirname`, because relative paths resolve from cwd (`monorepo-single-stack.mdx:62-80`).

**S5. `state` is a fixed Layer per Stack, so give local and prod different state stores.** `Stack.ts:126,268`. The authors' 4 production stacks each use `Cloudflare.state()` (`stacks/src/otel.ts:37`, `github.ts:25`, `pkg.ts:13`, `nuke.ts:42`). Examples use `Alchemy.localState()` (156 stack files) or `AWS.state()` (11).
For us: two thin stack files (local and prod) share one program module.

**S6. Start with a single stack.** Split per package only for different deploy cadences or separate destroys (`project-structure/monorepo.mdx:44-52`). One example uses cross-stack handles (`examples/monorepo-multi-stack/backend/src/Stack.ts:3-8`).
For us: one stack, since every app shares Postgres, the bucket and the queues.

### Resources and infra

**R1. Export each resource as an Effect value from an infra module.** The stack and every host or Layer yield the same value, and the engine returns one instance per logical id. Two AWS examples do this (`examples/aws-ecs/src/infra.ts`, and `aws-ecs-sandboxes/src/Infra.ts` without the double yield). The authors' otel stack yields its datasets from 5 files. The engine side is `packages/alchemy/src/Resource.ts:475-516`.
```ts
// examples/aws-ecs/src/infra.ts:4-9 (comment) and 24
 * Each export is an Effect that declares a resource. Resources are memoized
 * by logical id, so these can be yielded from the stack program AND from a
 * service's init effect (e.g. `Api` binds the table and cluster) and always
 * converge on the same single resource instance.
export const OrdersCluster = AWS.ECS.Cluster("OrdersCluster", {});
```
A second declaration of the same id with different props is silently dropped: `Resource.ts:515` reads `// TODO(sam): check if props are different and die`.
For us: `deployment/src/infra/*` exports `Bucket`, `JobsQueue`, `DeadLetterQueue`, `Database`, `Network`, `Cluster` and `Ingress`. Each id is declared once.

**R2. Let Alchemy generate physical names, reference other resources through their Outputs, and never build ARNs or names from strings.** Local ids carry `dev:` and the account is `000000000000` (`ProviderMode.ts:~75`, `examples/aws-dev/test/dev.test.ts:98-105`). A literal string instead of an Output breaks resource ordering (`stacks/src/otel/IngestToken.ts:13-15`).
For us: names stay generated, so floci and AWS never collide.

**R3. Share one ALB and listener. Each service attaches its own path rule with an explicit priority, and outputs come from `service.url`.** One example does this (`examples/aws-ecs`).
```ts
// examples/aws-ecs/alchemy.run.ts:94-98
// Service-derived URLs, not `http://${alb.dnsName}`: in `alchemy dev`
// the emulated ALB is host-routed on the emulator gateway port, and
// the service attribute is the only place that port is known.
url: web.url,
apiUrl: Output.interpolate`${api.url}/api/orders`,
```
For us: api and web share `Ingress`. The outputs read `api.url` and `web.url`.

**R4. Seed at deploy time with `Alchemy.Action`, using the same binding clients.** The engine sends each client to floci or AWS according to the bound resource's mode. One example does this (`examples/aws-dev/alchemy.run.ts:23-43`). The routing is in `packages/alchemy/src/Binding.ts:161-~200`, and a client that spans both floci and AWS dies at `:193`.
```ts
// examples/aws-dev/alchemy.run.ts:24-28
const SeedObject = Alchemy.Action(
  "SeedObject",
  Effect.gen(function* () {
    const putObject = yield* S3.PutObject(bucket);
    const getObject = yield* S3.GetObject(bucket);
```
For us: first-time seeds go in `deployment/src/seed.ts` with no per-mode code. The schema goes into the database resource's `migrations` prop where it has one (`RDS/Aurora.ts:565-575`).

### Services and bindings (contract plus implementation Layer)

**B1. Bind inside the host's init Effect with `yield* AWS.X.Op(resource)`, and provide the matching `*Http` layers on that same Effect.** Each binding adds an IAM statement and env to the host. Every AWS-host example does this: 5 examples, about 15 files (`examples/aws-ecs/src/Api.ts:70-74,138-142`, `aws-dev/src/ApiFunction.ts:62-67,221-233`, `aws-rds`, `aws-ecs-sandboxes`, `dev-stress`). The docs are `aws/compute/ecs.mdx:~74`.
```ts
// examples/aws-ecs/src/Api.ts:70-72, 139-140
const scan = yield* AWS.DynamoDB.Scan(table);
const getItem = yield* AWS.DynamoDB.GetItem(table);
const runSeedTask = yield* AWS.ECS.RunTask(cluster, seedTask);
...
  Layer.mergeAll(AWS.DynamoDB.ScanHttp, AWS.DynamoDB.GetItemHttp, AWS.ECS.RunTaskHttp),
```
For us: bucket names and queue URLs never travel through hand-written env in modes 2 and 3.

**B2. Write the app contract as a `Context.Service`, and build its implementation as a `Layer.effect` that yields resources, binds them and returns the contract.** Consumers only `yield* Contract`. This happens in 3 independent places: the Job example (one design copied into 3 examples, `examples/aws-lambda-httpapi/src/JobStorage.ts:25-137`), `aws-rds/src/Database.ts:15-61` and `cloudflare-domain` (`LedgerStore.ts:36`, `D1LedgerStore.ts:13`). The recipe is `infrastructure-as-effects/layers.mdx:22-135`.
```ts
// examples/aws-lambda-httpapi/src/JobStorage.ts:25-28
export class JobStorage extends Context.Service<JobStorage, {
    putJob(job: Job): Effect.Effect<Job, PutJobError>;
    getJob(jobId: string): Effect.Effect<Job | undefined, GetJobError>;
  }>()("JobStorage") {}
```
Two corrections apply. In the authors' usual style the Layer declares its resource inline, and only `cloudflare-domain/.../D1LedgerStore.ts:13-16` yields a resource value imported from another module. The split "contract in the app, Layer in `deployment/`" is our extension: only `cloudflare-domain` separates the two packages, and in AWS examples they share a file.
For us: the app holds `Files`, `Jobs` and `Database`. `deployment/src/layers/*Live.ts` yield the `infra/*` values.

**B3. Contract methods carry `RuntimeContext` so they can only be called inside a handler.** This is a recommendation, not a mandate. It is mandatory only on a `Binding.Service` callable (`AGENTS.md` "Runtime-only methods"). Two examples put it on user contracts (`aws-rds/src/Database.ts:21`, `cloudflare-domain/packages/domain/src/Ledger/LedgerStore.ts:2,36-46`, plus `cloudflare-domain-better-auth/src/Auth.ts:15-20`).
For us: decide whether our contracts import the `RuntimeContext` type from `alchemy`. It is the only infra leak the authors accept.

**B4. The host file provides the implementation Layers, so swapping an implementation is one line at that `provide` call.** About 8 hosts do this. A swap is shown in `layers.mdx:~169-176` and `examples/aws-lambda/src/JobFunction.ts:76-82` (a commented-out `// JobStorageS3,`).
```ts
// examples/aws-rds/src/ServiceFunction.ts:60-66
}).pipe(
  Effect.provide(
    Layer.provideMerge(
      Layer.mergeAll(DatabaseAurora),
      Layer.mergeAll(NetworkLive, AWS.RDS.ConnectHttp),
    ),
  ),
```
For us: `hosts/Api.ts` provides `FilesLive`, `JobsLive` and `DatabaseLive`. No example swaps a Layer by mode.

**B5. Config and secrets come in through `effect/Config` during construction, never inside `fetch`.** The ECS bootstrap turns bound config into a `ConfigProvider` (`aws/src/Bootstrap/Ecs.ts:~58-59`). A `Config` read inside `fetch` binds nothing (`environments/secrets.mdx:97-132`). ECS has a native `secrets` prop.
```ts
// packages/aws/src/ECS/Service.ts:802-808
   * Secrets injected into the primary container as environment variables:
   * env-var name → SSM Parameter Store parameter ARN or Secrets Manager
   * secret ARN. Wired as container `secrets` (`valueFrom`), with the
   * execution role granted `ssm:GetParameters` /
   * `secretsmanager:GetSecretValue` on exactly the referenced ARNs.
   */
  secrets?: Record<string, string>;
```
For us: the database password is a Secrets Manager secret passed through `secrets`, never through plain env.

### Hosts (ECS and Command.Dev)

**H1. Host Bun on `AWS.ECS.Service` with `main: import.meta.url` and the default base image `oven/bun:1`.** The ECS entrypoint is Bun-native. This is documented (`aws/compute/ecs.mdx:76`, `ECS/Task.ts:355`), the bootstrap is `aws/src/Bootstrap/Ecs.ts` (`BunServices`, `BunHttpServer()`, `Endpoint.fromEnv()`), and one example uses it (`examples/aws-ecs`).
```ts
// examples/aws-ecs/src/Api.ts:46-56
return {
  cluster,
  main: import.meta.url,
  image: "oven/bun:1",
  port: 3000,
  ...
  runtimePlatform: { cpuArchitecture: "ARM64", operatingSystemFamily: "LINUX" },
```
Lambda on Bun is not possible the Alchemy way in beta.87:
- `Lambda/Function.ts:420` allows only `"nodejs22.x" | "nodejs24.x"`, and `Bootstrap/Lambda.ts` imports `platform-node`.
- The container-image form has `main?: never` (`Function.ts:~451`).
- `WebFunction.ts:140` allows only `nodejs24.x`.
- Bun appears only in `MicrovmImage.ts:75`, a preview sandbox.

For us: this confirms the owner's rule. Use ECS Service on `oven/bun:1` with ARM64 and public subnets with `assignPublicIp`, so no NAT gateway is needed (`aws/networking/index.mdx:82`).

**H2. A host has two forms, tagged and untagged.** The tagged form is `class X extends AWS.ECS.Service<X>()("X") {}` plus a default-exported `X.make(propsEffect, implEffect)`, which the stack provides. It appears in `examples/aws-ecs/src/Api.ts:38-48` and `aws-eks/src/Api.ts:12,41`. The untagged form `(id, props, impl)` is used more often: `aws-dev`, `aws-rds`, `aws-ecs-sandboxes`, `aws-ecs/src/SeedTask.ts` and the docs (`aws/compute/ecs.mdx`).
For us: the tagged form lets props be an Effect that yields `infra/*`. Use it for Api and Worker.

**H3. Consume SQS in a long-running host with `SQS.consumeQueueMessages` plus the `Server/SQSQueueEventSource` layer.** The layer is a receive loop that keeps the `batchItemFailures` contract. ECS Service provides `ServerHost` (`ECS/Service.ts:965`). The layer is `aws/src/Server/SQSQueueEventSource.ts:10-36`, the contract is `SQS/QueueEventSource.ts:120-130`, and the docs are `aws/messaging/sqs.mdx:110`. One example uses it, and that one is EC2 (`examples/aws-ec2/src/Server.ts:30,81`).
```ts
// examples/aws-ec2/src/Server.ts:80-86
Layer.provideMerge(
  Layer.mergeAll(NetworkLive, SQSQueueEventSource),
  Layer.mergeAll(
    AWS.SQS.DeleteMessageBatchHttp,
    AWS.SQS.ReceiveMessageHttp,
    AWS.SQS.SendMessageHttp,
  ),
),
```
For us: the worker is an ECS Service that polls by itself, so no emulator push and no local provider are needed. A Service without `port` and `fetch` type-checks (`Service.ts:457`), but its documented shape is `{ fetch }` (`:968-969`), so this needs a spike.

**H4. `Command.Dev` runs a host process under `alchemy dev` and does nothing on `alchemy deploy`.** Its `env` takes resource Outputs, and its `port` sets `PORT` and waits for the port to open. The live provider is a no-op (`packages/alchemy/src/Command/Dev.ts:154-160`) and the local one is `LocalProvider.make` (`:162-288`). The process lives in the dev sidecar and survives stack reloads (`command/dev-servers.mdx`). It appears in 8 doc files and 8 provider StaticSite composites, and no example declares it directly.
```ts
// website/src/content/docs/better-auth/databases/sqlite.mdx:92-95
const server = yield* Command.Dev("AuthApi", {
  command: "bun run src/server.ts",
  env: { AUTH_SECRET: secret.text },
});
return { url: server.url };
```
For us: this is the authors' only tool for mode 1. A `Command.Dev` process is not a binding host, though: "this explicit command binding replaces the automatic binding" (`sqlite.mdx:101`). If `port` is omitted, the OS picks one, which is the safe choice for worktrees (`worktrees.mdx:65-67`).

**H5. The one sanctioned dev branch is a composite that declares `Command.Dev` instead of cloud resources and returns the same outputs.**
```ts
// packages/aws/src/Website/StaticSite.ts:277-285
const isLocal = ctx.dev && remoted !== true;

if (isLocal && props.dev) {
  const dev = yield* Command.Dev("Dev", {
    command: props.dev.command,
    cwd: props.dev.cwd ?? (typeof props.path === "string" ? props.path : undefined),
    env: props.dev.env,
  });
  const devUrl = Output.map(dev.url, (url) => url ?? props.dev?.url);
```
For us: web uses `AWS.Website.StaticSite` with `dev: { command, env }` as it ships. For api and worker we write one helper of the same shape (section 3).

### Local dev on floci

**L1. `alchemy dev` is the authors' local mode.** It re-runs the stack under `bun --watch` and routes every AWS resource to floci through `flociDual`. ECS tasks run as real containers behind an emulated ALB, with about 6 s per reload. One `alchemy-floci` container on port 4566 is shared by all projects. This is in `aws/local-development.mdx:35-37,118-150,161-178` (about 40 services, including RDS, SQS, S3, Secrets Manager and CloudWatch Logs) and `aws/src/Providers.ts` (430 `flociDual(` lines). The only hand-written duals are compute: ECS.Service, ECS.Task, Lambda.Function and Lambda.MicrovmImage (`:1276,1282,1394,1405`).
For us: S3, SQS, RDS, IAM and logs need no code of ours in mode 1.

**L2. Containers get `AWS_ENDPOINT_URL` automatically, but host processes do not.** It is read in `Bootstrap/Ecs.ts:48-53`, set only for hosts the engine runs in dev (`AWSBindings.ts:431-435`), and documented "into every dev container" (`aws/local-development.mdx:80-82`). A script without a host uses the deployer's credentials (`AWSBindings.ts:48-49`). `alchemy dev` does give every child the floci CA certificate through `NODE_EXTRA_CA_CERTS` (`Cli/commands/dev.ts:33-45,113-124`). That covers `Command.Dev` too; this is inferred from the code, not shown.
For us: in mode 1 the stack must pass, through `Command.Dev.env`:
- `AWS_ENDPOINT_URL=http://localhost:4566`
- the dummy credentials `test`/`test` and region `us-east-1` (`FlociServices.ts:31-37`)
- every resource name and URL.

**L3. `Alchemy.remote()` pins one resource to real AWS inside `alchemy dev`.** Switching it is a replacement, and there is deliberately no `local()`. The engine side is `ProviderMode.ts:~106-139`. One of the 7 examples we read uses it (`examples/cloudflare-dev/alchemy.run.ts:123,156`), and `prisma-tutorial` is a second.
For us: this is the fallback for a service floci does not emulate well, such as CloudWatch metrics. Both sides of a binding must be in the same mode (`Binding.ts:193`).

### Local prod

**P1. No authors' mode means "the whole stack in floci, as prod".** Three routes exist, none documented as a prod rehearsal:
- (a) `ALCHEMY_DEV_ONCE=1 alchemy dev --stage <s>` runs a single pass with `dev: true` and exits (`exec.ts:65-69,105-109`). It is semi-internal: it appears only there and in `examples/cloudflare-microvm-shell/README.md:40`.
- (b) `Test.make({ providers: AWS.providers(), dev: true })`, or `ALCHEMY_DEV=1` on a suite that leaves `dev` unset. This is documented (`aws/local-development.mdx:229-246`, `environments/local-development.mdx:177-194`) and used by 26 integration tests.
- (c) Live providers pointed at floci through `AWS.providers().pipe(Layer.provide(environment))`. The override is documented for a deploy role (`aws/src/Providers.ts:228-258`), and the environment can be copied from `FlociServices.ts:30-62`. Nobody has run this against floci.
```ts
// packages/alchemy/src/Cli/exec.ts:65-69
/** `alchemy dev` normally parks forever; set for single-pass runs (tests). */
const devOnce = Config.String("ALCHEMY_DEV_ONCE").pipe(
  Config.withDefault(""),
  Effect.map((value) => value === "1" || value === "true"),
);
```
For us: (a) or (b) gives ECS in floci containers with dev hot-reload watchers. That is close to prod but not identical: images go through a local registry and the ALB is host-routed. Only (c) uses the real ECS provider. If (a) or (b) is used, a helper that branches on `ctx.dev` would also pick `Command.Dev` here, so mode 1 needs its own flag (section 3).

### Prod

**D1. CI deploys with env credentials only, from an AWS OIDC role that a separate stack creates.** It names the stage from the CI event, makes destroy an allowlist and serializes runs per stage. The OIDC setup is docs only (`environments/ci.mdx:602-698`). The concurrency and allowlist pattern is the authors' own workflow (`.github/workflows/website.yml:~49-64,~179-190`), which deploys to Cloudflare. CI runs with `CI=true` and env credentials (`profiles.mdx:162-196`). The docs mark `AdministratorAccess` as a placeholder to tighten (`ci.mdx:691-698`).
```sh
# .github/workflows/website.yml:~179-190
case "${{ env.STAGE }}" in
  pr-[0-9]*) ;;
  *) echo "ERROR: destroy only removes pr-* stages ..."; exit 1 ;;
esac
```
For us: add a `deployment/ci.run.ts` stack for the OIDC role, kept apart from the app stack as the authors keep `stacks/src/github.ts` apart. Prod uses `AWS.state()`, bootstrapped by `alchemy state bootstrap --backend aws` (`aws/setup.mdx:91-95`).

**D2. Never lower retention on live data.** The authors deleted months of prod telemetry this way (`stacks/src/otel/Datasets.ts:4-12`).
For us: retain the bucket, queues and database on prod, and set `deletionProtection` on the database (`aws/data/rds.mdx:131-139`).

### Telemetry

**T1. Telemetry is an OTLP exporter Layer provided with the host's bindings, and the backend is declared as stack resources.** The authors' own pipeline is Axiom behind a Worker relay (`stacks/src/otel.ts:22-49`). The runtime layer is `Alchemy.Telemetry.layerOtlp({ url, headers })` (`infrastructure-as-effects/telemetry.mdx:20-72`). Server runtimes build exporters once and flush at shutdown (`:153-156`). Every signal carries `service.name`, `alchemy.stack` and `alchemy.stage`.
```ts
// telemetry.mdx (provide site)
Effect.provide(
  Layer.mergeAll(
    Cloudflare.R2.ReadWriteBucketBinding,
    Alchemy.Telemetry.layerOtlp({ url: "https://collector.example.com", headers: { "x-api-key": apiKey } }),
  ),
)
```
For us: no CloudWatch exporter exists, and `layerOtlp` has no request signing (`Telemetry.ts:137-160`). The hook for one is `Alchemy.Telemetry.layer(exporterLayer)` (`Telemetry.ts:102`). Without code, ECS gives a log group per task with `logging.retention`, and alarms and dashboards are resources (`aws/observability/cloudwatch.mdx:10-117`). See gap G5.

### Tests

**E1. Each stack is tested twice from the same file.** A dev test spawns the real `alchemy dev --stage` and reads outputs from stdout. A `Test.make` test deploys and drives the outputs over HTTP. 41 examples have both `test/dev.test.ts` and `test/integ.test.ts`. The CLI driver is `packages/alchemy-test/src/DevCli.ts:112-129`, and the dev flag order is `ALCHEMY_TEST_DEV`, then the option, then `ALCHEMY_DEV` (`Core.ts:166-170`). `examples/aws-dev/test/dev.test.ts:44-60` strips credentials so the suite is hermetic.
```ts
// examples/aws-ecs/test/integ.test.ts:20-23
const { test, beforeAll, afterAll, deploy, destroy } = Test.make({
  providers: AWS.providers(),
  state: Alchemy.localState(),
});
```
For us: `make test-e2e` uses `Test.make({ providers: AWS.providers(), dev: true })` against floci. Polling uses `Effect.retry` or `repeat` with a bounded `Schedule` (`AGENTS.md` Test Fixtures).

### Custom and local providers

**C1. Write a custom provider only for a resource type Alchemy lacks.** A provider is `Resource<Type, Props, Attrs>` plus `Provider.succeed(Res, { reconcile, delete, list })`, bundled into a `providers()` collection and merged next to `AWS.providers()`. One worked example in the docs covers this (`infrastructure-as-code/custom-provider.mdx:44-140,508-574`). In-tree, the provider packages neon, prisma and domain do it. No example defines a provider in user code.
```ts
// custom-provider.mdx:518-522
export const providers = () =>
  Layer.effect(
    Providers,
    Provider.collection([StripeProduct]),
  ).pipe(Layer.provide(StripeProductProvider()));
```
For us: we need none for S3, SQS, RDS, ECS, ALB or CloudWatch. A provider with a single implementation is mode-agnostic and runs live even under `alchemy dev` (`AGENTS.md:974`).

**C2. Give a resource a local implementation only through `ProviderLayer.dual(cls, { live, local, dataPlane })`.** Build the mode-specific dependencies inside the `local` thunk, and never choose a variant when the layer is built. The rule is `AGENTS.md:972` and `local-provider.mdx:26-76`. In-tree, 46 files use it (cloudflare 16, prisma 12, neon 1, domain 1, core Command.Dev and Website/Server, the aws compute duals). For an AWS API the authors reuse the live code in the floci context:
```ts
// packages/aws/src/Local/FlociServices.ts:90-101
export const flociDual = <R extends ResourceLike, ROut, E, RIn>(
  cls: ResourceClassLike<R> | Platform<R, any, any, any, any> | { Type: R["Type"] },
  live: () => Layer.Layer<ROut, E, RIn>,
) =>
  ProviderLayer.dual(cls, {
    live,
    local: () => provideProviderContext(live(), flociServices()),
    dataPlane: flociServices,
  });
```
For us: a custom resource of ours that only calls AWS APIs gets floci for free with `flociDual(Res, () => LiveProvider())`.

**C3. When the local resource is a running process, use `LocalProvider.make(cls, providersUrl, { resolveConfig, start, stop })`.** The provider group lives in a second module that default-exports its Layer, because the sidecar imports it by URL. Never hand-roll registries, hashes or locks. There are exactly 4 call sites, all in-tree: `Command/Dev.ts:163` (127 lines), `Website/Server.ts:483`, cloudflare `LocalWorkerProvider.ts:129` (1730 lines) and neon `LocalFunctionProvider.ts:20` (179 lines). The rules are `AGENTS.md:978-986`, and the sidecar requirement is `Local/Sidecar.ts:30-41`.
```ts
// packages/alchemy/src/Command/Local.ts:10-12
export default DevProviderLocal().pipe(
  Layer.provide(CommandExecutorLive()),
) satisfies RpcServer.ProviderLayer;
```
For us: `Command.Dev` already is this provider ("spawn, wait for a port, restart on prop change"), so do not write our own. Any local provider of ours costs one extra file of about 10 lines plus the `moduleExtension` resolve call.

**C4. A local "instance" that is only an in-memory registry is a plain provider under `dual`, not `LocalProvider.make`.** One precedent exists, the Cloudflare queue consumer (`cloudflare/src/Queues/Consumer.ts:694-760`, `Queue.ts`, `LocalWorkerProvider.ts:172-186`). Its pull loop lives inside workerd.
For us: there is no AWS equivalent, and we do not need one (H3).

**C5. The authors fix emulator and SDK gaps upstream, never in the consuming code.** "Patch the SDK, never the consumer" (`AGENTS.md:130`). A release lands as one alchemy PR, at most one distilled PR and one floci PR (`.claude/skills/prepare-release/SKILL.md:155`). Applying this to floci settings is our inference.
For us: a missing floci setting becomes an upstream PR, not a fork.

## 2. Anti-patterns the authors warn against

- **Branching the graph by mode.** `DevRouterRoute.ts:41-43` says switching must be "a `providerMode` change on the same graph, not a different graph". The composites do branch, but inside one helper. Never spread a dev test through the stack.
- **Moving a resource between local and live on one stage.** It replaces the resource, and delete uses the provider of the mode stamped in state (`ProviderMode.ts:12-20`, `AGENTS.md:973`, `stages.mdx:41-43`). `alchemy dev --stage prod` against prod state would plan replacements.
- **Sharing one stage between worktrees, or pinning fixed dev ports** (`worktrees.mdx:12-23,65-67`).
- **Declaring the same logical id twice.** Different props are dropped silently (`Resource.ts:515`). A different type dies with `DuplicateLogicalIdError` (`:477-490`), and conflicting mode decorations die with `ConflictingProviderModeError` (`:495-512`).
- **A binding client that spans a floci and a real-AWS resource**: "Binding client spans mixed data planes" (`Binding.ts:193`).
- **Relying on automatic binding in a host Alchemy does not know.** A host-less script gets the deployer's credentials (`AWSBindings.ts:48-49`). A `Command.Dev` resource has no emulator data plane on purpose (`integration-tests/test/AWS/LocalDataPlane.test.ts:9-30`).
- **Reading `Config` inside `fetch`** (it binds nothing, `secrets.mdx:97-116`), or calling `RuntimeContext` methods during construction (`layers.mdx:203-219`).
- **Relative paths in a stack run from the workspace root** (`monorepo-single-stack.mdx:62-69`).
- **A growing `alchemy.run.ts`** (`file-layout.mdx:217`).
- **Splitting stacks early** (`monorepo.mdx:44-52`).
- **Using `lookup` on a resource your own stack declares**: `LookupOfManagedResourceError` (`references.mdx:120-125`).
- **Deploy-time wiring in the runtime bundle.** It is fenced by `__ALCHEMY_RUNTIME__` (`ECS/Service.ts:1707`), and "your app is not marked pure" for tree-shaking (`:1073-1078`).
- **Mistakes in provider code** (`AGENTS.md` Reconciler doctrine; `custom-provider.mdx:172-176`; `local-provider.mdx:151-156`; `AGENTS.md:984`):
  - `Effect.orDie`, `async`/`await`, raw `fetch`, `process.env` or `node:fs` in lifecycle code;
  - `if (output === undefined) create else update` in a reconciler;
  - closures in `resolveConfig`;
  - comparing configs with `Hash.structure`;
  - choosing the live or local variant at layer build.
- **Lowering retention on a live dataset** (`stacks/src/otel/Datasets.ts:4-12`).
- **Test mistakes**: polling in `while (Date.now() < deadline)` loops, or `skipIf`-gating on Docker availability (`AGENTS.md` testing conventions).
- **Using `AdministratorAccess` on the CI role in production, or one profile for CI and daily work** (`ci.mdx:344-350,691-698`).

## 3. Our `deployment/`

The decision this layout needs: mode 1 (host processes) and mode 2 (local prod through `alchemy dev`) both see `ctx.dev = true`, so `ctx.dev` alone cannot pick `Command.Dev` over ECS. The layout adds one flag of ours, `APP_HOST_PROCESSES`, read with `effect/Config` in one helper, `hosts/runtime.ts`. That is the StaticSite shape (H5) with our own switch instead of `ctx.dev`, and it is the only branch in the stack.

```
deployment/
  package.json            only package that depends on alchemy and @alchemy.run/aws
  alchemy.run.ts          local stack: AWS.providers(), Alchemy.localState(), runs src/program.ts
  alchemy.prod.ts         prod stack: AWS.providers(), AWS.state(), same program (--config)
  ci.run.ts               separate stack: GitHub OIDC provider and deploy role
  src/program.ts          the one program: yields hosts, seed; returns api.url, web.url
  src/stage.ts            isProd from Stack.useSync; sizes, retention, RemovalPolicy
  src/infra/Network.ts    VPC, public subnets (assignPublicIp, no NAT)
  src/infra/Cluster.ts    ECS cluster
  src/infra/Ingress.ts    ALB and listener; services attach their own path rule
  src/infra/Database.ts   Postgres (RDS in floci and AWS; see G3), password secret
  src/infra/Files.ts      S3 bucket, retained on prod
  src/infra/Queues.ts     JobsQueue and DeadLetterQueue, retained on prod
  src/infra/Alarms.ts     CloudWatch alarms and dashboard (prod only props)
  src/layers/FilesLive.ts     Layer.effect(Files): yield Bucket, Get/PutObject, *Http
  src/layers/JobsLive.ts      Layer.effect(Jobs): yield JobsQueue, SendMessage, *Http
  src/layers/DatabaseLive.ts  Layer.effect(Database): yield Database, connect, SQL client
  src/layers/TelemetryLive.ts Alchemy.Telemetry.layer(...) or layerOtlp (see G5)
  src/hosts/runtime.ts    helper: APP_HOST_PROCESSES ? Command.Dev(env) : ECS.Service
  src/hosts/Api.ts        ECS.Service<Api> on oven/bun:1; app HttpApi + layers -> { fetch }
  src/hosts/Worker.ts     ECS.Service<Worker>; consumeQueueMessages + SQSQueueEventSource
  src/hosts/Web.ts        AWS.Website.StaticSite with dev: { command, env }
  src/seed.ts             Alchemy.Action: first-time seeds via bindings
  test/dev.test.ts        DevCli: spawn alchemy dev --stage, probe outputs
  test/integ.test.ts      Test.make({ dev: true }) in CI (floci); live on release
```

The app packages export contracts, schemas and handlers only, and `deployment/` imports them. Whether `main: import.meta.url` in `hosts/Api.ts` bundles an app entry from another package without pulling in infra is unverified. `rolldown` tree-shakes Alchemy and Effect, but not our code (`ECS/Service.ts:1073-1078`).

What starts each mode (the stage is computed by `make` from the worktree folder):

```
mode 1  local dev   make dev
        └─ APP_HOST_PROCESSES=1 alchemy dev --stage dev_${USER}_<wt>
           runs: alchemy.run.ts, program, infra/*, hosts/runtime -> Command.Dev
                 (api, worker: bun --watch), Web dev server; resources in floci
           not:  layers/* (the processes get env, not bindings; see G1)

mode 2  local prod  make up-local-prod
        └─ ALCHEMY_DEV_ONCE=1 alchemy dev --stage lp_${USER}_<wt>
           runs: everything; Api, Worker as ECS containers in floci, ALB, layers/*
        (alt: Test.make({ dev: true }) in make test-e2e; or route (c), unverified)

mode 3  prod        CI: alchemy deploy --config alchemy.prod.ts --stage prod --yes
           runs: alchemy.prod.ts, program, every file; Command.Dev is a no-op
```

## 4. Gaps no example covers, and the cheapest way to close each

**G1. Mode 1: an app with bindings running as a host process.** No example does this. `Command.Dev` is not a binding host, so `FilesLive` and the other Layers built from bindings cannot run inside a `bun --watch` process.
- (a) **Our code, recommended:** for each contract, a second Layer of about 20-40 lines that reads names and URLs from Config and calls the same distilled clients with `AWS_ENDPOINT_URL`. The stack hands the values in through `Command.Dev.env`. The downside is a second implementation per contract, used only in mode 1.
- (b) **No code:** drop the mode as specified and run api and worker as ECS containers in floci under `alchemy dev`. This is the authors' path, at about 6 s per reload instead of milliseconds.
- (c) **Custom platform:** a `Platform` resource for host processes, plus a local provider that hands out bindings. It would be 600+ lines on internal surfaces (`makeDevWatchProvider` is marked INTERNAL in `Local/DevWatchProvider.ts:3`). Not worth it.
- `alchemy dev` has `include` and `exclude` options (`exec.ts:83-84`). They might replace `APP_HOST_PROCESSES` by excluding the ECS services, but this is unverified.

**G2. Mode 2 as a real deploy into floci.** Not documented.
- The cheapest route is `ALCHEMY_DEV_ONCE` or `Test.make({ dev: true })`, at zero cost, with dev-style compute.
- For the real ECS provider, route (c): an `AWSEnvironment` layer of about 20-30 lines copied from `FlociServices.ts:30-62`, plus our own `Floci.ensureFloci`. This is public API (`aws/package.json` exports `./*`), and a one-day spike decides whether IAM, STS, ECR and ECS work against floci on `deploy`.
- If it fails, file an upstream issue.

**G3. Postgres in all three modes.** floci lists RDS and publishes port 5432 (`Floci.ts:79-87`), and Aurora defaults to the Data API because "Floci omits" a field (`RDS/Aurora.ts:565-575`). No test opens a TCP connection to it.
- Cheapest: a spike of `AWS.RDS.DBInstance` in floci with `psql` from the host, about half a day.
- If floci is too thin, write **our own dual resource** `Postgres`: `live` is RDS, `local` is a Docker container through `LocalProvider.make`. That is about 150-250 lines plus the 10-line sidecar module, with no authors' example.
- The cheaper alternative is a `Docker.Container` behind the same `hosts/runtime.ts`-style branch (`examples/docker-postgres/alchemy.run.ts:24-56`), at about 30 lines, but it is a different resource type from RDS.
- In prod, ECS-to-RDS traffic needs the VPC and security groups, and SQS from private subnets needs NAT or an interface endpoint, which the docs do not show (`aws/networking/index.mdx:86-98`).

**G4. A worker as an ECS Service with no port and no `fetch`.** Types allow it (`Service.ts:457`), but the documented shape is `{ fetch }` (`:968-969`), and nobody has drained a floci queue from an ECS container.
- Cheapest: a 2-hour spike.
- Fallback: return a `/health` `fetch` from the worker, with no load balancer rule.

**G5. Telemetry to CloudWatch.** No exporter exists, `layerOtlp` has no SigV4, and floci lists only CloudWatch Logs.
- Cheapest, no code: structured logs to stdout, which land in the ECS task's log group (`ECS/Task.ts:~357`), with metrics written as EMF (Embedded Metric Format) log lines. This is our convention, about 20 lines.
- Next: an exporter Layer of ours passed to `Alchemy.Telemetry.layer` (`Telemetry.ts:102`) that signs requests to the CloudWatch OTLP endpoint. That is about 80-150 lines, and it needs `remote()` or a stub in floci.
- Or an ADOT (AWS Distro for OpenTelemetry) collector sidecar, whose ECS support is unverified.
- Upstream issue: "AWS telemetry layer (SigV4 OTLP)".

**G6. One floci per worktree.** The owner's rule says each worktree gets its own containers and ports. `flociServices()` hard-codes port 4566 (`FlociServices.ts:60`, `AuthProvider.ts:58`, `AWSBindings.ts:434`). The only env overrides are `ALCHEMY_FLOCI_IMAGE` and `ALCHEMY_FLOCI_EXTERNAL`, which also uses 4566. A second container silently loses the fixed host ports, including 5432 (`Floci.ts:84-87,407-421`).
- Today: one floci, one stage per worktree. The cost is zero, but it breaks the owner's rule.
- Upstream PR (C5): read the port and container name from Config and use them for the endpoint, about 10-30 lines.
- Mode 2 alone can take a per-worktree container now through route (c), about 30-40 lines of our code.

**G7. Emulator data lost on restart.** The managed floci keeps data in memory (no `storageDir`, `FlociServices.ts:60`). After a Docker restart, state and emulator disagree (issue alchemy-run/alchemy#2724, reported against beta.84).
- Cheapest: `make` destroys the local stage after a restart. This is our code, a few lines.
- Upstream: a persistence option.

**G8. A stack in `deployment/` run with `--config`, and `main` pointing at an app entry in another package.** Both are documented as options, but no example does either. A spike of about 1 hour on the first `make dev` answers both.

**G9. Bun on Lambda.** It cannot be done the Alchemy way (H1). Closing it would take an upstream issue for a `LambdaBun` bootstrap next to `Bootstrap/Lambda.ts` (98 lines) plus a change to the runtime union. A GitHub search found no plans for it. A project-side Lambda platform would be 600-1000 lines, my estimate. Stay on ECS.

Unverified, all of it: nothing was run. The 5 spikes are G2 route (c), G3, G4, G8 and the `include`/`exclude` idea from G1.