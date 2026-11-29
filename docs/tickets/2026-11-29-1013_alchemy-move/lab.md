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
| L1 | Answer the brief's L1 questions by runs: mode 1 host (A or B), RDS in floci, ECS on Bun in floci, the bundle, collector → floci, a resources-only stack's deploy and destroy, two stages on one floci, mode 2's command · visible: the step's Output table, each row a command and its output | minimal | learn | todo |
| L2 | The resources and mode 1 on Alchemy; Pulumi and MiniStack leave `make up` and `make dev` · visible: `make dev`, a message gets its reply, its trace and logs in local CloudWatch | minimal | build | todo |
| L3 | The worker reads its queues through `SQSQueueEventSource`; `POST /events` goes · visible: the e2e journey message → reply | minimal | build | todo |
| L4 | The e2e on Alchemy; testcontainers go · visible: `make test-e2e` in two worktrees at once | minimal | build | todo |
| L5 | Mode 2: the api and the worker as ECS services in floci, a smoke suite outside `make check` · visible: `make local-prod`, then the smoke suite | minimal | build | todo |
| L6 | The whole feature played from one script; docs, rules and the decisions it crossed · visible: the script, `make check` | minimal | build | todo |
| L7 | Later: the items of the open list the owner picks | hard | build | todo |

L1's Output may redraw L2–L6.

## L1 — Answer the move's open questions by runs

Reference: [brief.md › L1](brief.md#l1-learn-in-a-throwaway-worktree-alchemy-move-l1-probe-its-own-n),
[research/](research/) · Budget: the probes live in their own worktree and never reach this branch

### Shape

The owner's: the questions and their order are the brief's L1 list.

### Notes

[N:ai] The owner leans to variant A for mode 1 (2026-11-29). Variant A is the Custom Runtime
pattern applied to a host process, on public surfaces: `createHostRuntimeContext` from
`alchemy/Runtime/Process` (the guide's own reference, `website/src/content/docs/infrastructure-as-effects/custom-runtime.mdx:27,137`),
`stackFromEnv` and `runProcess` from `alchemy/Runtime/Bootstrap` (an explicit package export,
`repos/alchemy/packages/alchemy/package.json:43`; `Runtime/Bootstrap.ts:64,97`), and the
`__ALCHEMY_RUNTIME__` define the guide names (`custom-runtime.mdx:268-272`). No platform in
the vendored tree runs a host process with a runtime context: every `Platform(...)` is a cloud
or container host (`git grep 'Platform("' packages/*/src`); `Command.Dev` gives none on purpose
(`packages/integration-tests/test/AWS/LocalDataPlane.test.ts:9-30`).

[A:ai] L1 question 3 (ECS api behind its ALB, a worker draining a queue): yes, both work in
floci under `alchemy dev` on the `-jvm` image. An api `AWS.ECS.Service` (`main`, `oven/bun:1`
by digest, `networkMode: "bridge"`, `requiresCompatibilities: ["EC2"]`, `launchType: "EC2"`,
`loadBalancer: true`, `healthCheckPath: "/health"`, `port: 3000`) answers through its owned ALB;
the target group is `instance` type with health path `/health` and the target healthy; the
container gets `PORT=3000` from the generated Dockerfile. A worker Service with no `port`, no
`loadBalancer` and no `fetch` (`return {}`) runs `SQS.consumeQueueMessages` over
`SQSQueueEventSource` and stays up
(`repos/alchemy/packages/alchemy/src/Runtime/Bootstrap.ts:110-114`); a message the api sends
through its `SQS.SendMessage` binding is drained, written to S3 by the worker's
`S3.PutObject` binding and read back by the api's `S3.GetObject`, and the queue is left empty.
Deploy 26.9 s cold and 30 s warm (one run each; only the 30 s run is shown below); destroy 10.3 s (`Done: 9 succeeded`), no task container left.
Code: `probe/L1-3/` in the probe tree (commit `10e3970940` on `wt/alchemy-move-L1-probe`).

```
$ /Users/v/lab/app-template/.claude/worktrees/alchemy-move-L1-probe/probe/L1-3/run.sh
deployed in 30 s; api url: http://probel13nlexhkzsdxxjjzk6mzk7doqd-a3ddc85d73874f0a.elb.localhost.floci.io
--- GET …/health (through the ALB)
{"ok":true,"port":"3000"}
--- POST …/enqueue (api -> SQS.SendMessage binding)
{"messageId":"e6eef8d0-57ab-406e-ad40-79618ab2f844"}
--- GET …/drained/e6eef8d0-… (worker drained it into S3, api reads it back)
{"drained":true,"body":"probe-1795941309"}
--- the queue after the drain (SQS GetQueueAttributes on floci)
{"Attributes":{"ApproximateNumberOfMessages":"0","ApproximateNumberOfMessagesNotVisible":"0","ReceiveMessageWaitTimeSeconds":"20"}}
--- task containers floci runs
/floci-aws-ecs-…-probel13-api-task-… network=bridge ports={"3000/tcp":[{"HostIp":"0.0.0.0","HostPort":"3000"},…]}
/floci-aws-ecs-…-probel13-worker-task-… network=bridge ports={}
FROM oven/bun:1@sha256:3aa040e5445efa09d75bb428a64ba50db13e2b3ac9b6b0c7f145615f62b2ee18
--- worker log line
[08:35:09.806] INFO (#25): drained e6eef8d0-57ab-406e-ad40-79618ab2f844: probe-1795941309
--- destroy
destroyed
```

The ALB target, read on floci's ELBv2 API (`DescribeTargetGroups`, `DescribeTargetHealth`) during
the first run: `TargetType instance`, `HealthCheckPath /health`, target `172.17.0.5:3000`
`healthy`.

[Q:ai] Bridge mode publishes the container port on the host as is (`hostPort: props.port`,
`repos/alchemy/packages/aws/src/ECS/Task.ts:995-1003`; the run showed `HostPort 3000`), so in
mode 2 the api's `port` is a host port: it must differ per worktree (N) and from mode 1's
`API_PORT`, or the task cannot bind. Proposal: in mode 2 the api's `port` is the tree's
`API_PORT` (3020 for N=2) passed from `make`, and `PORT` follows it. Take that?
[A] Settled otherwise by the owner, 2026-11-29: local prod runs once per machine (Knowledge).

[A:ai] L1 question 5 (collector → floci for traces and logs, and what floci-ui shows): works on
the `-jvm` image, with one rewrite the collector must do. The contrib collector 0.166.0
(`otel/opentelemetry-collector-contrib`) as a `Docker.Container`, and `floci/floci-ui` 0.8.0 as a
second one, deploy through `alchemy deploy` in 1 s (images cached; `Docker.providers()`,
`Alchemy.localState()`). The real `apps/api` (`bun apps/api/main.ts`, OTLP from `Otlp.layerFromConfig`
as `apps/api/layer.ts:65`) answered `POST /identity`, `/chats`, `/chats/{id}/messages` (202), and
`BatchGetTraces` returned the 202 trace (46 ms, segment `api` with subsegments
`IdentityService.authenticate` and `ChatHandler.ask`) while `FilterLogEvents` found its log by the
trace id. **The rewrite:** Effect draws trace ids at random (`OtlpTracer.ts:267-269`, Effect 4.1.5);
without the collector's `transform` a control run's trace was not stored (`BatchGetTraces`: 0 found,
1 unprocessed; no warning in the collector log) while its logs arrived; so `collector.yaml` sets the
first 4 bytes of every span's and log's trace id to an epoch hour, the same for both signals (I
assume floci applies X-Ray's 30-day rule to the id's time part; I did not isolate whether the exporter
or floci drops it). **floci-ui 0.8.0:** `ui.sh` below shows its health and one trace row (the api's,
46 ms, 202). What its X-Ray and Logs panes show beyond that row (detail tabs, the absence of a
waterfall or a trace-to-log link, the Logs Insights query) has no output behind it here, so it is
not shown. Code:
`probe/L1-5/` in the probe tree (commit `dd70215ed6` on `wt/alchemy-move-L1-probe`).

```
$ /Users/v/lab/app-template/.claude/worktrees/alchemy-move-L1-probe/probe/L1-5/run.sh keep
deployed in 1 s
l1p5-floci-ui Up 2 seconds 0.0.0.0:3023->4500/tcp
l1p5-collector Up 2 seconds 0.0.0.0:4338->4318/tcp
POST /chats/{id}/messages -> 202
--- BatchGetTraces: the sender's trace and the api's POST /messages trace
1-6b0be990-535091dfb8bd924ff2123690 24 ms probe.request
1-6b0be990-68d4fdcf11d69aefa09daf9f 46 ms api
--- FilterLogEvents by the api trace id 6b0be990-68d4fdcf11d69aefa09daf9f
api 6b0be99068d4fdcf11d69aefa09daf9f Sent HTTP response
--- FilterLogEvents by the sender token
probe-sender 6b0be990535091dfb8bd924ff2123690 probe request probe-1795942855
$ /Users/v/lab/app-template/.claude/worktrees/alchemy-move-L1-probe/probe/L1-5/ui.sh
{"cloud":"aws","runtime":"reachable","endpoint":"http://host.docker.internal:4566","region":"us-east-1"}
1-6b0be990-68d4fdcf11d69aefa09daf9f 46 ms api 202 ok
$ /Users/v/lab/app-template/.claude/worktrees/alchemy-move-L1-probe/probe/L1-5/no-transform.sh      # control: the same collector without the rewrite
--- BatchGetTraces 1-7e79401f-e276f1c67638b9be97b592b3   ->  "found": 0, "unprocessed": [that id]
--- FilterLogEvents raw-1795942995                       ->  2
```

The `collector.yaml` that worked (`/Users/v/lab/app-template/.claude/worktrees/alchemy-move-L1-probe/probe/L1-5/collector.yaml`, comments dropped; the container gets
`AWS_ACCESS_KEY_ID=test` and `AWS_SECRET_ACCESS_KEY=test`, port 4318 published, the file mounted
read-only, `--config=/etc/otelcol/collector.yaml`):

```yaml
receivers: {otlp: {protocols: {http: {endpoint: 0.0.0.0:4318}}}}
processors:
  batch: {timeout: 1s}
  transform/xray_trace_id:
    error_mode: ignore
    trace_statements:
      - set(span.trace_id, TraceID(Concat([Format("%08x", [(UnixSeconds(span.start_time) / 3600) * 3600]), Substring(span.trace_id.string, 8, 24)], "")))
    log_statements:
      - set(log.trace_id, TraceID(Concat([Format("%08x", [(UnixSeconds(log.time) / 3600) * 3600]), Substring(log.trace_id.string, 8, 24)], ""))) where log.trace_id.string != "00000000000000000000000000000000"
exporters:
  awsxray: {endpoint: "http://host.docker.internal:4566", region: us-east-1, no_verify_ssl: true, local_mode: true}
  awscloudwatchlogs: {endpoint: "http://host.docker.internal:4566", region: us-east-1, log_group_name: /app-template/probe-l15/otel, log_stream_name: otel}
  nop:
service:
  pipelines:
    traces:  {receivers: [otlp], processors: [transform/xray_trace_id, batch], exporters: [awsxray]}
    logs:    {receivers: [otlp], processors: [transform/xray_trace_id], exporters: [awscloudwatchlogs]}
    metrics: {receivers: [otlp], exporters: [nop]}   # else POST /v1/metrics answers 404 (predecessor's note; I did not re-measure)
```

[Q:ai] The rewrite makes the stored trace id differ from the id the app holds (its first 4 bytes
change), so an id the app prints or returns would not find the trace in X-Ray; logs and traces
match each other, since the collector rewrites both. Real X-Ray has the same rule about the id's
time part (I assume, from AWS's documented format; not run), so the prod sidecar needs the same
`transform`. Alternative: the app draws X-Ray-shaped ids itself, in kernel telemetry code. Keep the
collector rewrite and no app change?
[A] Yes, the owner, 2026-11-29 (Knowledge).

[R] Can what `make worktree N=<n> NAME=<name>` gives a tree today (N, names, ports, `.env`, the
database) move into `deployment/`, the stack deriving it per stage?

[A:ai] Mostly yes (a `researcher`, opus high, read and one throwaway Docker run). Physical names
come from the stage (`repos/alchemy/packages/alchemy/src/PhysicalName.ts:28`); bindings and stack
outputs replace `DATABASE_URL`, `AWS_ENDPOINT_URL` and `RDS_BASE_PORT`; `Command.Dev`'s `port` sets
`PORT` and fails if the port is taken (`alchemy/src/Command/Dev.ts:31-40`). Outside the stack stay
`bun install`, git, the secrets' `.env`, a `destroy` before the tree goes (state in
`<tree>/.alchemy/state`) and the stage name: the CLI picks it before the stack runs and reads
`--stage` or `$ALCHEMY_STAGE`, never `$STAGE` (`alchemy/src/Cli/commands/flags.ts:61-75`). A stack
sees no other tree's state, so it cannot steer around another tree's ports; a port picked at run
time moves (a container on `-p 8080/tcp`: 51732, then 51734 after `docker restart`, 51735 after
stop and start). Options weighed: a number per tree (chosen), a hash of the stage, an
`Alchemy.Random` in state, a port picked at each run.

[A:ai] L1 question 1 (mode 1 host, variant A or B): variant A works end to end for the host
process, so B was not built. The brief's "the same runtime init as prod" was not run: no one init
value was given to both the host platform and `AWS.ECS.Service` (see Later). The 8 s deploy below
is one run. Under `alchemy dev` on the `-jvm` floci, `Command.Dev` starts the api and the worker as host
processes (`bun --watch dev.ts <app>`); each runs its platform init through Alchemy's own ECS
bootstrap (`bootstrap` from `@alchemy.run/aws/Bootstrap/Ecs`), with the app's `QueueSender` and
`S3Bucket` tags implemented over the `SQS.SendMessage`, `S3.PutObject` and `S3.GetObject`
bindings, and the worker reading its queue by `SQS.consumeQueueMessages` over
`SQSQueueEventSource` into the app's own `QueueConsumer.consume`. The run: deploy 8 s cold,
`POST /messages` 202, the worker's reply put in S3 and read back through the api, the queue at 0,
both processes gone once `alchemy dev` stops, destroy `Done: 12 succeeded`. The env a process
needs comes from a custom `Platform` on `createHostRuntimeContext` whose provider returns what
init's bindings set on the runtime context, plus the stack's name, stage and phase; its type is not
one that runs as an IAM role, so each binding goes the "any other host" way and creates an IAM
User, AccessKey and Role per process in floci, with `ALCHEMY_AWS_*` and `AWS_ENDPOINT_URL` in the
env (`repos/alchemy/packages/aws/src/AWSBindings.ts:133-150,387-436`). Code: `probe/L1-1/` in the
probe tree (commit `f743b72364` on `wt/alchemy-move-L1-probe`).

**Size and what it leans on.** The dev entry is `dev.ts`, 14 lines (7 of code), plus
`runtime-phase.ts`, 3 lines; the host platform and its provider, `src/host.ts`, 43 lines (34 of
code); about 60 lines in all against the brief's 40. It leans on:
- `bootstrap` of `@alchemy.run/aws/Bootstrap/Ecs`, a package export meant for generated entries
  (`repos/alchemy/packages/aws/package.json:31`, `aws/src/Bootstrap/Ecs.ts:31-67`), and its env
  contract: `ALCHEMY_STACK_NAME` and `ALCHEMY_STAGE` (`stackFromEnv`,
  `alchemy/src/Runtime/Bootstrap.ts:64-68`), `ALCHEMY_PHASE=runtime` copied from the ECS provider
  (`aws/src/ECS/Task.ts:1302-1306`), and what ECS gives a task: without a dummy
  `AWS_ACCESS_KEY_ID` the worker died with `Failed to resolve credentials from chain`, without
  `AWS_REGION` with `Resolved credentials, but no region is configured`;
- `globalThis.__ALCHEMY_RUNTIME__ = true` set by hand before any Alchemy code runs, the define the
  bundler folds in (`alchemy/src/Bundle/Bundle.ts:160-172`);
- `createHostRuntimeContext` (`alchemy/src/Runtime/Process.ts:66`), with the public `Platform`
  and `Provider.effect`.

The run cannot show which key signed the bound calls: floci gave `SenderId 000000000000` for the
message, as for any caller; I assume the assumed-role path the source takes
(`AWSBindings.ts:563-600`). A trap met: a Platform instance is its resource with the runtime
context assigned over it (`alchemy/src/Platform.ts:514`), so an attribute named `env` reads as
the context's own map of Outputs; `Command.Dev` got 2 of 11 keys until the attribute was renamed
`processEnv`.

```
$ /Users/v/lab/app-template/.claude/worktrees/alchemy-move-L1-probe/probe/L1-1/run.sh
deployed in 8 s
  apiEnvKeys: 'ALCHEMY_AWS_ACCESS_KEY_ID,ALCHEMY_AWS_REGION,ALCHEMY_AWS_ROLE_ARN,ALCHEMY_AWS_SECRET_ACCESS_KEY,ALCHEMY_PHASE,ALCHEMY_STACK_NAME,ALCHEMY_STAGE,AWS_ENDPOINT_URL,Files_bucketName,Files_region,Jobs_queueUrl',
--- host processes Command.Dev started
  73776 bun --watch dev.ts worker
  73777 bun --watch dev.ts api
--- POST http://localhost:3020/messages (api: QueueSender over the SQS.SendMessage binding)
{"id":"b61061a0-31d1-45c8-9390-7256f1b14ee3"}
--- GET …/replies/b61061a0-… (worker drained the queue on the host, put the reply through S3Bucket; api reads it back)
{"reply":"reply to: probe-1795944197"}
--- the queue after the drain (SQS GetQueueAttributes on floci)
{"Attributes":{"ApproximateNumberOfMessages":"0","ApproximateNumberOfMessagesNotVisible":"0"}}
--- the reply object in floci S3 (GET probel11-files-…/replies/b61061a0-…, path style)
reply to: probe-1795944197
--- worker log line
[11:23:17.198] INFO: [WorkerDev] replying to b61061a0-31d1-45c8-9390-7256f1b14ee3
[11:23:17.198] INFO: [WorkerDev] batch of 1, SenderId 000000000000
--- host processes after stopping alchemy dev
  none
--- destroy
destroyed
```

[Q:ai] The host platform must exist only in mode 1. On `alchemy deploy`, `Command.Dev` does
nothing (`DevProviderLive`, `repos/alchemy/packages/alchemy/src/Command/Dev.ts:154-160`), but the
host resource is deployed like any other, and its bindings would create an IAM User and AccessKey
per app in AWS. Proposal: one stack where each app's init is one value; the stack gives it to the
host platform and its `Command.Dev` when `ALCHEMY_DEV` is true (`alchemy/src/Phase.ts:45-65`), and
to `AWS.ECS.Service` otherwise (mode 2 runs `alchemy dev` too, so mode 2 needs its own switch, such
as the stage). Take that?
[A] Settled otherwise by the owner, 2026-11-29: a required config key, not the stage (Knowledge).

[A:ai] L1 question 2 (RDS Postgres 18 in floci from the host, `RDS.Connect`, ten template
clones timed): yes, all of it works, so the `Docker.Container` fallback was not built. Under
`alchemy dev` on the `-jvm` floci, an `AWS.RDS.DBInstance` (`engine: "postgres"`,
`engineVersion: "18"`, `manageMasterUserPassword: true`, `publiclyAccessible: true`, the repo's
`kernel/data/migrations` with `migrationsTransport: "direct"`) comes up as PostgreSQL 18.7 with the
repo's five tables and `__alchemy_migrations`. The instance took 11.5 s and 12.2 s cold, and the
host process answered 16 s and 19 s after the command (two cold runs). A host process on the
L1 question 1 platform gets `AWS.RDS.Connect` (the managed secret, `ssl: true`) and reaches the
instance at `<id>.rds.localhost.floci.io:5432`, which resolves to 127.0.0.1, the port floci
publishes. Ten `CREATE DATABASE … TEMPLATE app` at once from the `postgres` database took 112 to
181 ms in all over nine rounds in three runs, the first round of each run the slowest; the output
below shows one of the three runs (120 to 171 ms). A re-run by the reviewer on 2026-11-29: three
rounds of ten clones took 168.7, 127.7 and 126.3 ms. Each clone had the six tables, and ten
`DROP DATABASE … WITH (FORCE)` took 17 to 34 ms. Code: `probe/L1-2/` in
the probe tree (commit `acdd0d81a8` on `wt/alchemy-move-L1-probe`).

**One extra dependency:** the direct transport loads `pg` (node-postgres), an optional peer of
`@alchemy.run/sql`; without it the first deploy failed with `MigrationError: … Failed to load the
'pg' driver` (`repos/alchemy/packages/sql/src/PostgresDriver.ts:26-35`). The probe adds
`pg@8.23.1`.

```
$ /Users/v/lab/app-template/.claude/worktrees/alchemy-move-L1-probe/probe/L1-2/run.sh
deployed and answering in 16 s
  endpointAddress: 'probel12-db-probe-l12-y7mzvqeho6u4cdwk.c0ddd4c66556.us-east-1.rds.localhost.floci.io',
--- GET http://localhost:3020/info (host process: RDS.Connect on database app, a query over TCP)
{"info":{"host":"probel12-db-…rds.localhost.floci.io","port":5432,"database":"app","username":"app_admin","ssl":true},
 "version":"PostgreSQL 18.7 on aarch64-unknown-linux-musl, …","tables":"__alchemy_migrations,chats,credentials,messages,runs,users"}
--- POST http://localhost:3020/clone?n=10, round 1 (ten CREATE DATABASE … TEMPLATE app at once, then DROP)
{"n":10,"totalMs":171.2,"eachMs":[168.6,168.9,170.3,…,170],"cloned":10,"tablesInFirst":6,"dropAllMs":33.9}
--- round 2
{"n":10,"totalMs":120,"eachMs":[63.5,63.4,63.1,117.5,…,119.2],"cloned":10,"tablesInFirst":6,"dropAllMs":22}
--- round 3
{"n":10,"totalMs":143,"eachMs":[122.3,141.4,…,140.1],"cloned":10,"tablesInFirst":6,"dropAllMs":20.6}
--- the host side: probel12-db-…rds.localhost.floci.io resolves to
ip_address: 127.0.0.1
--- who listens on 5432 on the host
alchemy-floci 5432/tcp -> 127.0.0.1:5432
floci-aws-rds-db-F30E270E4AC94ECB8A09D7E8-733f2c 5432/tcp
--- destroy
destroyed
```

The dev log of that run: `[Db] created (local) (11.5s)`, `Done: 6 succeeded (12.5s)`; destroy
`Done: 6 succeeded (190ms)`, and no `floci-aws-rds-*` container was left.

[A:ai] L1 question 4 (rolldown bundles the real api and worker into a working image): yes, with
nothing externalised or patched. Each app's own `main.ts` is the `main` of an `AWS.ECS.Service`
declared with no inline impl, so Alchemy bundles it as is (`isExternal`,
`repos/alchemy/packages/alchemy/src/Platform.ts:349-364`) with the ECS image options (rolldown,
`platform: "node"`, `bun` condition, only `bun` and `bun:*` external:
`repos/alchemy/packages/docker/src/ImageSource.ts:489-519`) into `index.mjs` plus two chunks
(api 4.6 MB, worker 4.3 MB) on `oven/bun:1` by digest; the dev log had no bundler warning and the
only imports left outside the bundles are `node:*` built-ins. Drizzle (`drizzle-orm/effect-postgres`)
and `@effect/sql-pg` bundle whole: `@effect/sql-pg` 4.1.5 has no dependencies (its own wire protocol,
`kernel/node_modules/@effect/sql-pg/package.json`), so neither `pg` nor `pg-native` is in play. In
floci (bridge mode, the api behind its ALB) the api answered `/health`, wrote the chat, message and
Run through drizzle and sent to SQS; the worker, handed that SQS message on `POST /events`, read the
chat from Postgres, called Anthropic and stored the Run as `failed` (a dummy key, so the owner's
key stays out of the task definition, where `env` is plain text). The app's `NODE_ENV` was
`development`: `production` makes the identity cookie `Secure`
(`apps/api/identity/identity.handler.ts:26`), which curl dropped over the ALB's http. Postgres
was a plain container with the repo's migrations, reached from the tasks at
`host.docker.internal:15454` (RDS is question 2). Code: `probe/L1-4/` in the probe tree (commit
`cb998e5b90` on `wt/alchemy-move-L1-probe`).

```
$ /Users/v/lab/app-template/.claude/worktrees/alchemy-move-L1-probe/probe/L1-4/run.sh
deployed in 27 s; 0 bundler warnings in the dev log
Api bundle: es5-CZKQRoj4.js index.mjs rolldown-runtime-JJ0R4FiC.js (4.6M); imports left outside it: node:buffer node:child_process node:crypto node:fs node:fs/promises node:module node:net node:os node:path node:process node:readline node:stream node:tls node:url node:zlib
Worker bundle: es5-CZKQRoj4.js index.mjs rolldown-runtime-JJ0R4FiC.js (4.3M); imports left outside it: (the same node:* list)
FROM oven/bun:1@sha256:3aa040e5445efa09d75bb428a64ba50db13e2b3ac9b6b0c7f145615f62b2ee18
ENTRYPOINT ["bun", "/app/index.mjs"]
--- GET /health through the ALB, and on the task's host port
{"status":"ok"}
{"status":"ok"}
POST /chats/{id}/messages -> 202
--- the queue's message, handed to the worker's POST /events as an SQS mapping would
{"batchItemFailures":[]} -> 200
--- read back through the api: the message and its Run
user 'hello probe-1795946078' run: failed
authentication_error reply failed
--- the rows in Postgres (psql in l1p4-postgres)
chats|1  messages|1  runs failed|1
run failure: {"cause": "LlmError: \n    at toLlmError (/app/index.mjs:115793:43)\n …
destroyed
left: 0 containers
```

[A:ai] L1 question 6 (a resources-only stack's deploy and destroy: cold, warm, after destroy):
three queues with their dead-letter queues (`receiveMessageWaitTime: "20 seconds"`), the bucket
with its lifecycle rule and an `AWS.RDS.DBInstance` Postgres 18, deployed by
`ALCHEMY_DEV_ONCE=1 alchemy dev` on the `-jvm` floci, take 13.3 to 13.8 s cold (a new stage),
13.1 to 13.9 s after destroy, 1.8 to 2.1 s warm (no change) and 1.6 to 2.3 s to destroy. Those are
three rounds of each in each of three variants: 27 deploys and 18 destroys (45 rows of
`results.tsv`). Each cold and after-destroy deploy was checked by a send and a receive on every
queue, an S3 put and get and a SQL query, except the 3 cold deploys of the `none` variant, which
`probe/L1-6/run.sh:42` skips and I did not check. Of a cold
deploy, 11.3 to 12.1 s is the `Db` resource, and about 10 s of that is Alchemy waiting:
`waitForInstance` polls `DescribeDBInstances` every 10 s
(`Schedule.fixed("10 seconds")`, `repos/alchemy/packages/aws/src/RDS/DBInstance.ts:1700`). Its
first poll, 1.2 to 1.8 s after `CreateDBInstance`, finds the instance not yet available though
Postgres is ready 0.9 to 1.1 s after create, so every create waits for the second poll at 11.2
to 11.8 s (24 creates in floci's log). The queues and the bucket run beside it (17 to 64 ms each
in the first run's log); the other 1.8 s of the wall time is the CLI's start and its plan (plan
0.85 to 0.95 s). **Migrations cost about 0.2 s either way:** the RDS `migrations` prop (transport
`direct`, run inside `Db`'s reconcile, `DBInstance.ts:2423-2436`) gave `Db` 11.4 to 12.1 s against
11.3 to 11.4 s without schema; our migrator (`DbMigration.apply`, the one `make migrate` runs) as
an `Alchemy.Action` on the instance's endpoint ran in 132 to 196 ms. They differ in bookkeeping and
in what reruns them. The prop writes `public.__alchemy_migrations` and reruns when a file's hash differs
at plan (`DBInstance.ts:2013`). The Action keeps drizzle's `drizzle.__drizzle_migrations` and
reruns only when its input changes (`repos/alchemy/packages/alchemy/src/Action.ts:17-18`), so the
probe passes the folder's hash as input (a warm deploy logged `[Probe.Migrate] skipped`). The
Action also needs the master password at deploy: the probe sets a fixed one. Code: `probe/L1-6/`
in the probe tree (commit `6f07e7188b` on `wt/alchemy-move-L1-probe`).

```
$ /Users/v/lab/app-template/.claude/worktrees/alchemy-move-L1-probe/probe/L1-6/run.sh      # 3 rounds × prop action none, about 6 min
prop r1 cold: 13.40 s (apply 11.6s, Db 11.6s, migrate -)
    sqs UserMessageCreated wait=20 visibility=600 maxReceive=3 sent+received=true
    s3 probel16-attachments put=200 get=true
    sql postgres 18.7: public.__alchemy_migrations,public.chats,public.credentials,public.messages,public.runs,public.users
action r1 cold: 13.77 s (apply 11.6s, Db 11.3s, migrate 182ms)
    sql postgres 18.7: drizzle.__drizzle_migrations,public.chats,public.credentials,public.messages,public.runs,public.users
--- RDS containers left: 0
--- summary: min / median / max wall seconds over 3 rounds   (Db column dropped)
prop   cold          13.31 / 13.37 / 13.40
prop   warm           1.82 /  1.87 /  2.07
prop   destroy        1.64 /  2.01 /  2.18
prop   after-destroy 13.21 / 13.37 / 13.86
action cold          13.35 / 13.38 / 13.77  migrate 182ms,168ms,183ms
action warm           1.89 /  1.94 /  2.02
action after-destroy 13.41 / 13.50 / 13.52  migrate 184ms,196ms,132ms
none   cold          13.25 / 13.37 / 13.43
none   warm           1.84 /  1.84 /  1.89
none   after-destroy 13.14 / 13.14 / 13.18
$ /Users/v/lab/app-template/.claude/worktrees/alchemy-move-L1-probe/probe/L1-6/poll.sh 40m | head -1     # 24 lines, all alike
Postgres ready +1.1 s after CreateDBInstance; DescribeDBInstances polls at +1.8 +11.8 +11.8 s
```

[Q:ai] A stage deployed per e2e run costs about 13.4 s plus a destroy of about 2 s (medians 1.84 to
2.01 s), against about 5 s for
today's whole run; the 10 s poll is most of it. Options:
(a) keep the test stage up between runs: `make test-e2e` deploys `test_<user>_<tree>`, 1.9 s
when nothing changed, 13.4 s the first time and after a floci restart; each test copies the migrated
database by `CREATE DATABASE … TEMPLATE` (question 2: ten in 112 to 181 ms);
(b) the e2e's Postgres as a `Docker.Container` instead of RDS, with no RDS poll (I assume about
3 s a deploy, from Postgres ready in about 1 s here; not run);
(c) an upstream PR for a shorter poll under floci, in Later either way.
Proposal: (a), with (c) filed. Take that?
[A] (a), the stage kept up between runs, deployed through Alchemy's test harness; the owner,
2026-11-29 (Knowledge).

[A:ai] L1 question 7 (two worktrees' stages on one floci, port 5432, restart and recovery): two
stages, `test_v_a` and `test_v_b`, each deployed from its own folder with its own `.alchemy/state`,
deploy at once (14.3 s each) and run side by side. Names do not clash: each carries the stage and
a random suffix (`repos/alchemy/packages/alchemy/src/PhysicalName.ts:68-76`), and each stage's SQL
reaches its own instance. **Port 5432 on the host belongs to `alchemy-floci` alone**
(`127.0.0.1:5432`, `repos/alchemy/packages/aws/src/Local/Floci.ts:87`). The RDS containers
publish nothing, and every `*.rds.localhost.floci.io` name resolves to 127.0.0.1. Once two
instances share the port, floci picks one by the TLS server name and refuses a plain connection.
`@effect/sql-pg` reaches the right instance with `ssl: { ca }` (floci's CA, `~/.floci/ca.pem`);
in a bare `bun effect-pg.ts`, outside `alchemy dev`, `ssl: true` failed with
`self signed certificate` (in question 2 `ssl: true` worked through `@effect/sql-pg` on a host
process). `alchemy dev` sets `NODE_EXTRA_CA_CERTS` itself
(`repos/alchemy/packages/aws/src/Local/Floci.ts:164-166`,
`repos/alchemy/packages/alchemy/src/Cli/commands/dev.ts:113-124`), so mode 1 may need no CA
handling; read from the source, not run. **`docker restart
alchemy-floci` loses every stage's resources:** floci is healthy again after 4.9 s with 0 queues,
0 buckets, 0 instances and no RDS container, while each tree's state still lists them all (floci
runs in memory: `ensureFloci({ port })`, no `storageDir`, `aws/src/Local/FlociServices.ts:60`).
**The shortest recovery is `destroy` then the deploy, in each tree:** run in both trees at once,
both stages passed their checks 21.3 s after the restart. A redeploy in place does not recover
anything. The queues plan as `noop`. The bucket fails `NoSuchBucket`: its reconcile skips the
create when the state holds an output (`aws/src/S3/Bucket.ts:2110`). `--force` re-creates the queues
and the instance, but the bucket fails the same way. Under `ALCHEMY_DEV_ONCE=1` the failed run never
exits (`alchemy/src/Cli/exec.ts:235-242`). Dropping the stage's state folder instead of `destroy`
took 14.6 s against 15.9 s, but it leaves behind whatever floci still holds. Code: `probe/L1-7/` in
the probe tree (commit `14e8a0fa8a` on `wt/alchemy-move-L1-probe`). The script restarts
`alchemy-floci` twice, so every other tree's floci state goes with it.

```
$ /Users/v/lab/app-template/.claude/worktrees/alchemy-move-L1-probe/probe/L1-7/run.sh      # about 2 min
test_v_a: Done: 8 succeeded (11.7s), wall 14.3 s          # both at once, cold
test_v_b: Done: 8 succeeded (11.7s), wall 14.3 s
a sql: server 172.17.0.4 sysid 7713537145703325741 tables 7; rows before (no table), after a
b sql: server 172.17.0.5 sysid 7713537145705754669 tables 7; rows before (no table), after b
alchemy-floci publishes 5432 on 127.0.0.1:5432             # the RDS containers: ports=5432/tcp
plain connection: Several DB instances share port 5432 on this Floci host and this connection names
  none of them. Connect over TLS (for PostgreSQL, sslmode=require or stricter) so the endpoint's host name selects the database, …
@effect/sql-pg test_v_a ssl {ca}: server 172.17.0.4/32, rows a  ·  ssl true: FAIL self signed certificate  ·  no ssl: FAIL
docker restart alchemy-floci: healthy again after 4.9 s
queues 0 · buckets 0 · rds 0 · rds containers: none
a sqs …: FAIL QueueDoesNotExist · a s3 put+get: FAIL NoSuchBucket · a sql: FAIL Connection terminated unexpectedly
test_v_b: state dropped; deploy Done: 8 succeeded (12.0s); wall 14.6 s
test_v_a: destroy Done: 8 succeeded (101ms); deploy Done: 8 succeeded (11.7s); wall 15.9 s
from the restart until both stages are back: 21.3 s       # every check ok in both
test_v_a plain redeploy: Failed: 1 succeeded, 1 failed (11.9s)   # 6 queues noop, [Attachments] NoSuchBucket
test_v_b redeploy --force: Failed: 7 succeeded, 1 failed (11.5s) # [Attachments] NoSuchBucket
test_v_b destroy: Done: 8 succeeded (217ms) · test_v_a destroy: Done: 8 succeeded (326ms) · queues 0, rds containers: none
```

[Q:ai] The e2e option (a) that question 6's [Q:ai] proposes (still open), a test stage kept up
between runs, needs `make test-e2e` to tell a lost floci from a live stage. A plain redeploy after a restart does not repair
the stage, and it does not exit. Proposal: the deploy writes floci's `State.StartedAt` (`docker
inspect alchemy-floci`) beside the tree's state. When the stamp differs, `make` runs `destroy` and
then the deploy; when it matches, the warm deploy (1.9 s). Mode 1 (`make dev`) does the same. Take
that?
[A] Settled otherwise by the owner, 2026-11-29: `alchemy drift --repair`, no restart detector
(Knowledge).

[N:ai] L1 question 8 (`ALCHEMY_DEV_ONCE=1 alchemy dev` as mode 2's command) dropped on the owner's
word of 2026-11-29: both local modes run plain `alchemy dev`, which holds the terminal and watches
(Knowledge); its probe was stopped unanswered and its stack destroyed.

[R] What does the watcher of `alchemy dev` watch, and what restarts on a change under Bun?

[A:ai] The whole import graph of the stack, not the entry alone (a `researcher`, opus high, read
only): under Bun the exec child records every `.[cm]?[jt]sx?` file it loads under the directory
`alchemy dev` started from, outside `node_modules`
(`repos/alchemy/packages/alchemy/src/Cli/exec.ts:196-203`,
`packages/node-utils/src/watch/bun-import-tracker.ts:55-63`); a file counts once its sha256
changes (`dependency-watcher.ts:94-116`). No option sets the watched paths: `--include` and
`--exclude` pick resources (`Cli/commands/flags.ts:140-148`). On a change the exec child exits with
code 75 and the supervisor starts a new one that plans and applies again (`exec.ts:208-218`,
`Cli/commands/dev.ts:83-88,178-180`); a `Command.Dev` process lives in the sidecar, survives it
and restarts only when its props' hash changes (`Command/Dev.ts:64-66`,
`Local/LocalProvider.ts:234-237`). An ECS service built from `main` has its own `Bundle.watch` and
rebuilds its image on an edit of its module graph (`aws/src/Local/ImageSourceTrigger.ts:27-31,44-72`).
So once `deployment/` imports `apps/api`, an edit there replans the stack in mode 1 and rebuilds
the image in mode 2. Not run; upstream issue 3565 (open) reports resources marked `update` on each
reload: https://github.com/alchemy-run/alchemy/issues/3565

[R] How does Alchemy declare one stack for three modes (mode 1 host processes, modes 2 and 3 ECS)?

[A:ai] One stack with a typed config value read inside it, its branches yielding different
compute, each value on its own stage (a `researcher`, opus high, read only):
`repos/alchemy/examples/cluster-domain/alchemy.run.ts:19-45` branches on
`Config.Literals([...], "BANK_TARGET")`, and its README says "Give each target its own stage"
(`README.md:92`). A branch on the stage cannot tell mode 1 from mode 2; two entry files or a data
stack plus compute stacks are used in the docs only for other concerns
(`project-structure/monorepo.mdx:44-52`: "Start with a Single Stack"); `--include`/`--exclude`
and `Alchemy.remote()` never decide whether a resource exists (`Cli/commands/flags.ts:140-148`,
`ProviderMode.ts:7-28`). `destroy` runs no program and empties the state whatever the key is
(`Destroy.ts:18`, `Plan.ts:2744-2752`). A host process declared in prod gets an IAM User and
AccessKey (`packages/aws/src/AWSBindings.ts:229,397-405`), hence no default for the key.

[R] When floci restarts and its resources go while the stack's state keeps them, what does
Alchemy offer to detect and recover?

[A:ai] `alchemy drift --repair` (a `researcher`, opus high, read only; not run on a local stage).
A deploy reads no resource it has state for (`repos/alchemy/packages/alchemy/src/Plan.ts:1749,1870-1893`),
so the queues plan `noop`; even with `--force` the bucket skips its create when state holds its
output (`packages/aws/src/S3/Bucket.ts:2110`). `drift` reads each row with the provider of its
stamped mode, local included (`Drift.ts:195-198`), recreates a missing one under the same id
(`Drift.ts:300-316`) and exits 2 on drift without `--repair` (`Cli/commands/drift.ts:66-71`).
Upstream PR 2822 (open, mergeable, 2026-11-11) makes `alchemy dev` recreate lost resources itself:
https://github.com/alchemy-run/alchemy/pull/2822; issue 2724 is open with no comments.

[A:ai] L1 floci repair (alchemy drift --repair after a restart): yes, it repairs a local stage
whole. L1 question 6's stack (six queues, the bucket, RDS Postgres 18 with the `migrations` prop),
deployed by plain `alchemy dev` and stopped, came back after `docker restart alchemy-floci` under
the same names (the three queues' URLs, the bucket, the instance id and endpoint diffed equal in
the state, and floci listed all six queues again), with the repo's tables and `__alchemy_migrations` on the new instance, so the migrations ran again
inside the recreate; `drift --repair` took 13.32 to 13.44 s, exit 0, of which 12.0 to 12.1 s is
`Db` (the 10 s poll, `repos/alchemy/packages/aws/src/RDS/DBInstance.ts:1700`). On a healthy stage
`drift` took 1.41 to 4.05 s (median 1.47 s, one 4.05 s outlier I did not explain) and
`drift --repair` 1.37 to 1.49 s, both exit 0, so `make dev` and `make test-e2e` pay about 1.5 s
for it; after a restart plain `drift` exits 2 (`Cli/commands/drift.ts:66-71`). `drift` reads and
recreates local rows with the local provider (each row `noop (local)`, `create (local)`), so
issue 2724's "no flag for dev mode" does not hold at beta.87, as `Drift.ts:195-198` says; the
guide says to pass `--stage` for a dev stage (`website/src/content/docs/environments/local-development.mdx:156-157`).
Then `alchemy dev` on the repaired stage planned all 8 as `noop` and the SQS, S3 and SQL checks
passed; nothing failed to come back. Three runs of the script, each with its own stage, destroyed
at its end. Code: `probe/L1-repair/` in the probe tree (commit `c273170aba` on
`wt/alchemy-move-L1-probe`).

```
$ /Users/v/lab/app-template/.claude/worktrees/alchemy-move-L1-probe/probe/L1-repair/run.sh      # about 1.5 min, restarts alchemy-floci
dev cold: Done: 8 succeeded (11.5s); wall 14.64 s                  # then check.ts: sqs, s3, sql ok
drift          #1: 2.18 s, exit 0  ·  #2: 1.42 s, exit 0  ·  #3: 1.44 s, exit 0     # each row: noop (local)
drift --repair #1: 1.40 s, exit 0  ·  #2: 1.39 s, exit 0  ·  #3: 1.38 s, exit 0
docker restart alchemy-floci: healthy again after 5.03 s
floci holds: queues 0 · buckets 0 · rds 0 · rds containers: 0
drift (no repair): 1.45 s, exit 2                                  # each of the 8 rows: create (local)
drift --repair: 13.32 s, exit 0  ·  Done: 8 succeeded (12.0s)      # [Db] created (12.0s), queues 19-23 ms, bucket 70 ms
floci holds: queues 6 · buckets 1 · rds 1 · rds containers: 1
names in state: the same before and after (logs/names-*.txt)
check on the state alone, before any deploy:
  sqs UserMessageCreated wait=20 visibility=600 maxReceive=3 sent+received=true     # and the other two queues
  s3 probel16-attachments put=200 get=true
  sql postgres 18.7: public.__alchemy_migrations,public.chats,public.credentials,public.messages,public.runs,public.users
drift again after the repair: 1.43 s, exit 0
dev: Done: 0 succeeded (9ms); wall 1.62 s                          # all 8 noop (local); check.ts ok again
destroy: Done: 8 succeeded (209ms) · floci holds: queues 0 · buckets 0 · rds 0 · rds containers: 0
```

### Output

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
