**deployment/ the Alchemy way: design (beta.87, floci 2.4.0-alchemy.3)**

**Answer to the open question.** An app contract can stay free of Alchemy types. The SQS and S3 binding clients carry no `RuntimeContext` in their types, so a Layer in deployment/ can satisfy a plain contract; tsc confirmed this (scratch `exp/t1.ts`). The one binding we need that does declare it, `RDS.Connect`, is handled with `RuntimeContext.phantom` inside deployment/. What the types hide is a value: building any binding Layer needs a `RuntimeContext` service. A host provides it. Without one the build dies, as the `exp/e1.ts` run showed. So implementation Layers are built only inside a host's init, and mode 1 needs a small host of its own.

Path prefixes: `alchemy/…` is `repos/alchemy/packages/alchemy/src/…`, `aws/…` is `repos/alchemy/packages/aws/src/…`, `docker/…` is `repos/alchemy/packages/docker/src/…`. "Run" marks what a scratch experiment showed (`/private/tmp/claude-501/-Users-v-lab-app-template/844c0684-f19e-4cec-8302-db17d0147850/scratchpad/guides/exp/`). Everything else comes from reading source.

---

## 1. Files of deployment/

| File | One purpose |
|---|---|
| `alchemy.run.ts` | The stack: `Alchemy.Stack(name, { providers, state }, effect)` (alchemy/Stack.ts:147-190). Providers come from `AWS.providers()`. State is `Alchemy.localState()` for modes 1 and 2 (alchemy/State/LocalState.ts:34-40, alchemy/index.ts:35) and the AWS store for prod (aws/StateStore/Store.ts:117). It picks the hosts from `mode.ts`, provides each host Layer (a host Tag that is never provided fails with MissingImplementationError, alchemy/Resource.ts:282-329), and returns the endpoints as stack output. |
| `mode.ts` | Reads `DEPLOY_HOSTS=process\|ecs` through `Config`. Both local modes run `alchemy dev` and both set `ALCHEMY_DEV=true` (alchemy/Cli/commands/dev.ts:120, alchemy/Phase.ts:65), so that variable cannot tell them apart. |
| `infra/resources.ts` | Data resources as values, in the style of examples/aws-ecs/src/infra.ts:18-30: three `AWS.SQS.Queue`s with DLQs, the attachments `AWS.S3.Bucket`, the database. Names are literal `ResourceName.build(stage, name)` from the kernel (kernel/aws/resources/resources-naming.ts:5-9, inventory resources.ts:9-34), passed as `queueName` / `bucketName` (aws/SQS/Queue.ts:30-34, 383-399; aws/S3/Bucket.ts:593-603). deployment/ already imports the kernel (deployment/aws/database.ts:3). Prod decorations: `RemovalPolicy.protect(stage === "prod")` (alchemy/RemovalPolicy.ts:142-151), RDS `deletionProtection: true` and `skipFinalSnapshot: false` (aws/RDS/DBInstance.ts:254, 297). |
| `infra/platform.ts` | Compute resources for modes 2 and 3: network, `ECS.Cluster` and the shared ALB, as in examples/aws-ecs/src/infra.ts:18-40. |
| `layers/queue-sender.ts` | `QueueSender` (packages/aws/queue/queue.sender.ts:11-22) built from `AWS.SQS.SendMessage` (aws/SQS/SendMessage.ts:50-60) and `SendMessageHttp` (aws/SQS/SendMessageHttp.ts:6-13). |
| `layers/s3-bucket.ts` | `S3Bucket` (packages/aws/s3/s3.client.ts:152-174) built from the S3 bindings `PutObject`, `CreateMultipartUpload`, `UploadPart`, `CompleteMultipartUpload`, `AbortMultipartUpload`, `GetObject`, `HeadObject`, `PresignGetObject` (aws/S3/PresignGetObject.ts:72-80) and `DeleteObjects`, each with its `*Http` Layer (all present in aws/S3/). |
| `layers/pg-client.ts` | `PgClient` built from `AWS.RDS.Connect` (aws/RDS/Connect.ts:181-195). It hands `refreshPassword` (Connect.ts:36-42) to sql-pg's lazy password, and applies `Effect.provide(RuntimeContext.phantom)`. |
| `layers/queue-consumers.ts` | One `AWS.SQS.consumeQueueMessages(queue, props, handler)` per inventory queue (aws/SQS/QueueEventSource.ts:97-120), wired to `QueueConsumer.consume` (packages/aws/queue/queue.consumer.ts:38-89). |
| `hosts/api.ts` | `class Api extends AWS.ECS.Service<Api>()("Api")` plus `Api.make(props, apiInit)` (alchemy/Platform.ts:222-236; examples/aws-ecs/src/Api.ts:38-143). `apiInit` is exported separately so mode 1 can reuse it. It returns `{ fetch }` from `HttpRouter.toHttpEffect(apiLayer)` (repos/effect/packages/effect/src/http/HttpRouter.ts:695-705). |
| `hosts/worker.ts` | `class Worker extends AWS.ECS.Service<Worker>()("Worker")`. Its init runs `layers/queue-consumers.ts` and declares no `fetch`, so no HTTP server boots (alchemy/Runtime/Process.ts:169-173). |
| `hosts/dev-process.ts` | The mode-1 host, about 40 lines. At plan it runs `apiInit` / `workerInit` under `createHostRuntimeContext("DevProcess")(id)` (alchemy/Runtime/Process.ts:66-99) and collects that context's `env`, a map of binding key to `Output`. It passes the map, with the variables listed in §2, to `Command.Dev({ command: "bun --watch deployment/hosts/dev-entry.ts api", port, env })` (alchemy/Command/Dev.ts:21-152). |
| `hosts/dev-entry.ts` | The process side of mode 1. It sets `globalThis.__ALCHEMY_RUNTIME__ = true` (alchemy/Phase.ts:4-17) and runs the init under the same host context. It provides `ServerHost` from that context's `run` (Process.ts:34), plus `stackFromEnv`, `Credentials.fromChain()`, `Region.fromEnv()`, `Endpoint.fromEnv()` and `BunHttpServer()`, copied from aws/Bootstrap/Ecs.ts:31-67. It then runs `exports.program` (Process.ts:100-121) through `runProcess` (alchemy/Runtime/Bootstrap.ts:101-125). |
| `telemetry/collector.ts`, `telemetry/collector.yaml` | The OpenTelemetry collector: a `Docker.Container` in modes 1 and 2 (docker/Providers.ts:28-40 has no dual registration, so it behaves the same in every mode), a task sidecar in prod (aws/ECS/Task.ts:158, example :428-441). The YAML is the collector config. |

The apps change in two ways. They export their composable Layers without a server or exporter: today `ApiHttp` (apps/api/layer.ts:36-45) and the worker's handlers. And `BunHttpServer` and `Otlp.layerFromConfig` (apps/worker/layer.ts:19-22, 41) leave the apps, because the host now provides them. The Pulumi folders deployment/aws and deployment/local are retired once mode 3 works.

---

## 2. Per mode

```
mode 1  alchemy dev   floci: queues, bucket, db, collector;  host: bun --watch api, worker, web
mode 2  alchemy dev   floci: everything, incl. ECS Services on oven/bun:1 + ALB
mode 3  alchemy deploy  AWS: same graph as mode 2
```

**Mode 1, local dev.** Proposed `make dev`, which runs `DEPLOY_HOSTS=process alchemy dev --stage dev_$USER_<tree>`.

- **What the stack declares:** `infra/resources.ts`, the collector container, and three `Command.Dev`: api, worker, and web (Vite). No network and no ECS.
- **What runs where:** floci (the `alchemy-floci` container on :4566, aws/Local/Floci.ts:50, 113). The collector container. Three processes in the dev sidecar. `Command.Dev` is a no-op under deploy (alchemy/Command/Dev.ts:154-160).
- **How each process gets each resource:** through `Command.Dev` env:
  - the captured binding keys (key = `sanitizeKey(output.toString())`, alchemy/Output.ts:139-144);
  - `ALCHEMY_STACK_NAME` and `ALCHEMY_STAGE`, read by `stackFromEnv` (alchemy/Runtime/Bootstrap.ts:64-72);
  - `AWS_ENDPOINT_URL=http://localhost:4566` (aws/AuthProvider.ts:58), region us-east-1 and dummy credentials (aws/Local/FlociServices.ts:20-24);
  - `PORT`.
- **IAM and restarts:** no host identity exists, so nothing is bound and no IAM is created (aws/AWSBindings.ts:259-261). A changed env restarts the process (alchemy/Local/LocalProvider.ts:96-123). Bun's own `--watch` reloads on code changes.
- **Credentials:** no AWS credentials are needed (aws/Providers.ts:1924-1940).

**Mode 2, local prod.** Proposed `make local-prod`, which runs `DEPLOY_HOSTS=ecs alchemy dev --stage localprod_$USER_<tree>`.

- **What the stack declares:** everything in mode 3. `ECS.Service` uses a hand-written floci provider that runs real Docker containers (aws/Providers.ts:1276-1285).
- **How each process gets each resource:** bindings write env into the task definition. `AWS_ENDPOINT_URL` is injected only under dev (aws/AWSBindings.ts:428-433), and the bootstrap reads it (aws/Bootstrap/Ecs.ts:53).
- **Stage:** mode 2 needs its own stage. Modes 1 and 2 declare different hosts, and a row switched between modes is planned as a replacement (repos/alchemy/AGENTS.md:973).
- **Networking:** tasks reachable from outside floci need `networkMode: "bridge"` (integration-tests EcsDev.local.test.ts:17-19).

**Mode 3, prod.** Proposed `make deploy`, which runs `alchemy deploy --stage prod`. Give the stage explicitly: the deploy default is `live_$USER` (alchemy/Cli/commands/flags.ts:21-26, 57-90).

- **State and access:** the AWS state store (aws/StateStore/Store.ts:117), real credentials, IAM on the task role (aws/AWSBindings.ts:130-141).
- **Secrets:** a `Config` read in init is baked into the task definition's plain `environment` (alchemy/Platform.ts:559-600, 654-660; aws/ECS/Service.ts:3138-3142). So the Anthropic key goes through the Service `secrets` prop (Service.ts:808), or is read only in handlers.

**Other targets.** `make destroy STAGE=…`. `make outputs`, which runs `alchemy state read app-template/<stage>/output` (alchemy/Cli/commands/state.ts:156-175). The output exists only after a full apply (alchemy/Apply.ts:418-427). Note that `Redacted` values are stored in clear in state (alchemy/State/StateEncoding.ts:74-92).

**Blocked by the worktree rule.** Floci's port 4566 and container name are hard-coded (aws/Local/FlociServices.ts:60; Floci.ts:50, 113). A stage per worktree isolates state and resource names, but not floci, ports, or RDS's 5432. A floci per worktree needs a patch to the vendored Alchemy.

---

## 3. RuntimeContext: how a plain contract is implemented

1. **Type level.** The client types we need have no `RuntimeContext`: SendMessage (aws/SQS/SendMessage.ts:55-56), PresignGetObject (aws/S3/PresignGetObject.ts:77), and no other S3 or SQS file. So `Layer.effect(QueueSender, …)` has R = `Providers | SendMessage`, and the contract method has R = never (run: tsc on `exp/t1.ts`).
   ```ts
   export const QueueSenderLive = Layer.effect(QueueSender, Effect.gen(function* () {
     const bySend = new Map(yield* Effect.forEach(queueValues, ([name, q]) =>
       Effect.map(Effect.flatMap(q, AWS.SQS.SendMessage), (send) => [name, send] as const)))
     return { send: (definition, message) => /* encode, traceparent, bySend.get(definition.name) or die, map to QueueError */ }
   })).pipe(Layer.provide(AWS.SQS.SendMessageHttp))
   ```
   Cost: `send(definition, …)` takes any definition, while a binding serves one queue. The Layer therefore keeps a map from queue name to a bound sender, built from the inventory, and an unknown definition is a defect.
2. **Clients that declare it.** `RDS.Connect` declares `RuntimeContext` (aws/RDS/Connect.ts:187-191). Wrap the method in `Effect.provide(RuntimeContext.phantom)` (alchemy/RuntimeContext.ts:217), as Alchemy itself does (cloudflare/src/StateStore/Api.ts:171). The import stays inside deployment/. What is lost: the type no longer stops a call from init.
3. **Value level.** `yield* resource.attr` needs a `RuntimeContext` service (alchemy/Output.ts:139-144). Without one the build dies with `Service not found: RuntimeContext` (run: `e1.ts`). A plain process also needs `Stack`/`Stage` (run: `e2.ts`, `Service not found: Stack`). Rule: implementation Layers are provided to a host's init, which gets `RuntimeContext` and `ServerHost` from the Platform (alchemy/Platform.ts:618-632). They are never built at module top level. In mode 1, `dev-process.ts` and `dev-entry.ts` supply the same pieces (Process.ts:66-99; Bootstrap.ts:64-72).

---

## 4. The worker's queue

The same code runs in all three modes. In the worker's init, provide `AWS.Server.SQSQueueEventSource` (aws/Server/SQSQueueEventSource.ts:10-119) with `ReceiveMessageHttp` and `DeleteMessageBatchHttp` (aws/SQS/ReceiveMessageHttp.ts:6-13, DeleteMessageBatchHttp.ts:6-14). The working example is examples/aws-ec2/src/Server.ts:24-90.

- **Mode 1:** `ServerHost.run` comes from the dev host context. The worker long-polls floci directly. No IAM.
- **Modes 2 and 3:** the ECS Service provides `ServerHost` (aws/ECS/Service.ts:965). IAM for `sqs:ReceiveMessage` and `sqs:DeleteMessage` lands on the task role.
- **What goes away:** `POST /events` and the ARN router (apps/worker/worker.handler.ts:21-44). There is one consume call per queue.
- **The service trap:** the event-source contract erases the handler's requirements (aws/SQS/QueueEventSource.ts:177-181), so a missing service type-checks and fails only at runtime. The handler must provide its own job Layer, built once: `consume(event).pipe(Effect.provide(jobLayer))`.
- **Polling:** set `receiveMessageWaitTime: 20` on each queue (aws/SQS/Queue.ts:62). The JSDoc default of 20 s is not applied by the Server implementation (Server/SQSQueueEventSource.ts:39-40), so the loop polls in a tight loop otherwise.
- **Failure handling:** a failed batch is polled again with no backoff (:98). A failed ReceiveMessage ends the process (:115), and ECS restarts it. DLQs keep `maxReceiveCount: 3` from the inventory.

---

## 5. Telemetry toward CloudWatch

- **Logs, prod:** the ECS task creates a log group and uses the `awslogs` driver (aws/ECS/Task.ts:815-830, 1011). Stdout reaches CloudWatch Logs with no extra code.
- **Traces and metrics, prod:** CloudWatch's OTLP endpoints accept JSON and protobuf, but need SigV4 or a long-lived key (AWS CloudWatch-OTLPEndpoint page, scratch `otlp.html`). `Telemetry.layerOtlp` sends static headers only (alchemy/Telemetry.ts:119, 290-311). So: an ADOT collector sidecar with `sigv4auth`, and the app sends to `http://localhost:4318` through `layerOtlp` in the host init. `ECS.Service` has no `sidecars` prop, so it uses the `task:` reference form (Service.ts:~765) to a `Task` with `sidecars` (Task.ts:158).
- **Mode 2:** the same, but the collector exports to floci on :4566. Logs go through `awscloudwatchlogs`, metrics as EMF logs through `awsemf`.
- **Mode 1:** the collector is a `Docker.Container`. Its URL is `Output.interpolate` over `ports["4318/tcp"]` (docker/Container.ts:279-282, 541-544; alchemy/Output.ts:579). It is passed as `OTEL_EXPORTER_OTLP_ENDPOINT`, which process telemetry reads (alchemy/TelemetryRuntime.ts:245-265, provideProcessTelemetry at Telemetry.ts:64-68).

**Blocked at the pin:** floci has no X-Ray and no OTLP route, so local traces have nowhere to land in CloudWatch. Whether floci's ECS sends `awslogs` output to its CloudWatch Logs is not known. CloudWatch on floci is still on the audit list (floci-coverage.md:104, 125).

---

## 6. Lambda on Bun

**Not the Alchemy way today.** The zip runtime allows only `nodejs22.x | nodejs24.x` (aws/Lambda/Function.ts:420, 2339). An image function has `main` / `handler` / `runtime` set to `never` (Function.ts:450-472), so it gets no typed bindings, only raw `fn.bind` env and IAM (alchemy/Resource.ts:228-232; Function.ts:870-873, 1606-1645).

| Option | What it is | Cost |
|---|---|---|
| B1, possible now, partly Alchemy | Image function with `FROM oven/bun` and the Lambda Web Adapter. SQS reaches it as `POST /events` (the LWA default), which matches today's worker route. Trigger through `Lambda.EventSourceMapping` (aws/Lambda/QueueEventSource.ts:54-60). | No typed bindings, IAM written by hand, no flush at the end of an invocation (unverified). Small. |
| B2, possible now, the Alchemy way | Our own Platform `BunLambdaFunction` (custom-runtime.mdx): the ECS Bun image pipeline (aws/ECR/ImageSource.ts:161-170) plus a provider that creates an image Lambda. It cannot delegate to `Lambda.Function`, because image sources must be literal (Function.ts:955-957). It needs its own SQS event-source Layer, because `eventSourceHost` yields `Lambda.Function` (Function.ts:817-827). | My estimate by analogy with WebFunction.ts (1539 lines) and ECS/Task.ts (1638): 700 to 1500 lines of provider, plus about 100 of bootstrap and about 60 of event source. |
| Later, upstream | Ask Alchemy for `runtime: "bun"` or typed bindings on image functions. | Our cost: none. Timing unknown. |

**Recommendation:** v1 runs on ECS only. Take B2 only if several functions need typed bindings.

---

## 7. Guide pages that do not apply

- **dns-adapters:** no custom domain yet. Later it is one prop, `loadBalancer.domain` (aws/ECS/Service.ts:156-231).
- **contributions:** we ship no provider package. Only its facts matter: the `aws` / `aws-s3` state backend names, and that `devEnv` CA variables never reach a process we start by hand.
- **custom-provider:** every resource we use already has a provider.
- **provider:** a model of how providers work; we write none.
- **local-provider:** nothing to write. Our resources are already registered for floci (`flociDual` or hand-written dual) (aws/Providers.ts:1253-1567).
- **circular-bindings:** api → SQS → worker has no cycle.
- **identity-federation:** ECS is a role host, and nothing crosses clouds.
- **sinks:** we send one message at a time with `traceparent`. A sink's element is a raw batch entry (aws/SQS/QueueSink.ts:13, 59-65).
- **references:** one stack, so nothing to reference across stacks.
- **renaming:** not now. It becomes a rule: every change of logical id carries `renamedFrom` (alchemy/Rename.ts:131-134).
- **action:** optional. Migrations stay with packages/db/db-migrate.ts unless the DBInstance `migrations` prop is chosen (aws/RDS/DBInstance.ts:305-334). A prod RDS is not reachable from the deployer.

---

## 8. Open questions only a run answers (for L1)

1. Mode 1 end to end: does `dev-entry.ts` (host context, `stackFromEnv`, `__ALCHEMY_RUNTIME__ = true` set before imports, perhaps via `bun --preload`) send to and receive from floci SQS and S3?
2. Does capturing init env at plan and passing it to `Command.Dev` resolve the Outputs and restart the process on change?
3. Does `RDS.DBInstance` Postgres work on floci? No local test exists (only Aurora.local.test.ts). Does `RDS.Connect` work there? Fallback: a `Docker.Container` Postgres.
4. Does `toHttpEffect(apiLayer)` in init open a pg pool in the deployer at plan (alchemy/Platform.ts:58-77)? Does a lazy or cached build avoid it?
5. Does floci ECS run `oven/bun:1` with bindings, and does its ALB reach bridge-mode tasks?
6. Does rolldown bundle api and worker (sql-pg, drizzle, any `bun:*` imports) into a working image?
7. Is `lambda.SQSEvent` assignable to our `SqsEvent` under `exactOptionalPropertyTypes` (tsconfig.base.json:28)?
8. Does `phantom` type-check for an `RDS.Connect` contract with R = never? The `t1.ts` check for this was vacuous.
9. Does the collector container reach floci over the Docker network (aws/Local/Floci.ts:611-612)? Do `awscloudwatchlogs` and `awsemf` work against :4566? Does floci ECS forward `awslogs`?
10. Two worktrees on one floci: do stacks on separate stages coexist, and what happens on 5432?

Before any run: the root `node_modules/effect` symlink points at the old 4.0.6 while 4.1.5 is pinned, so run `bun install` first.