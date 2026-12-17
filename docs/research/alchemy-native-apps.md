# Alchemy-native apps: issue log

**The evidence log of the move to Alchemy-native apps, merged into `feat/alchemy-move` in #102;
the decisions it backs are in [decisions.md](../knowledge/decisions.md).** It records option A,
as tried on the experiment branch `refactor/alchemy-native-apps`: one Alchemy stack that
`make dev` and a deploy both run, the api and the worker as Lambdas in both, no
`Command.Dev`, one entry per app, and each resource reached from app code through an Alchemy
binding instead of an environment variable. Alchemy is imported in `runtime/` alone: packages and
the kernel declare service tags (`QueueSender`), the apps require them, and `runtime/` provides
them over the bindings.

This log compares what Alchemy's docs promise with what happened here. Each entry has four parts:

- **Docs say:** the promise, by `path:line` in `repos/alchemy` (2.0.0-beta.88).
- **Here:** the command run on this branch and its output.
- **Workaround:** what the code does about it.
- **Cost:** the lines and concepts the workaround adds.

An entry marked **not run** is a claim from the design plan that no run on this branch has shown.
Every run was on floci (`ghcr.io/alchemy-run/floci:2.4.0-alchemy.6`) on this tree's stage
`app-template_alchemy-native-apps`, on 2026-12-08; nothing was deployed to AWS.

## What works end to end

`make dev` on a fresh stage planned 27 resources and 4 bindings and finished in 21.3 s
(`Dev · …` 12:34:03.485 to `Done: 27 succeeded` 12:34:24.831). Then, through Vite on
`localhost:3031` and on the api's Function URL alike:

```sh
curl -i <apiUrl>/health                  # 200 {"status":"ok"}
curl -i localhost:3031/api/health        # 200 {"status":"ok"}
curl -c jar -X POST localhost:3031/api/identity   # 201, set-cookie: user_secret=…; HttpOnly; SameSite=Lax
curl -b jar localhost:3031/api/chats     # 200 []   (RDS.Connect, Secrets Manager, the pool)
# POST /api/chats, POST /api/chats/<id>/messages {"text":"Say hello in three words."}
# 3 s later the messages list the assistant's "Hello, my friend!", the Run done;
# 5 s later the chat's title is "Greeting in Three Words"
```

The stage's state (`.alchemy/state/app-template/<stage>/{api,worker}.json`) holds, per Lambda,
one IAM statement per binding and the binding's environment keys: the api
`secretsmanager:GetSecretValue`/`DescribeSecret` on the database's secret and `sqs:SendMessage` on
the chat's queue; the worker the secret's two actions and `sqs:ReceiveMessage`, `DeleteMessage`,
`GetQueueAttributes`. Env keys: `Cluster_endpoint`, `Cluster_port`, `Cluster_engine`,
`database_secret_secretArn`, `NODE_EXTRA_CA_CERTS`, `SCHEMA_VERSION`, the api
`chat_events_queueUrl`, the worker alone `ANTHROPIC_API_KEY`. `make test-e2e` and `make check`
passed with `make dev` up.

## Entries

### Reload time

- **Docs say:** "Code changes hot reload in ~100–500ms"
  (`repos/alchemy/website/src/content/docs/aws/local-development.mdx:15`); "Save the file and the
  running function serves the new code in **~100–500ms** — no redeploy, no restart" (`:83-84`).
- **Here:** five saves each, medians. The api, a string in its health handler, `curl` every 50 ms
  through Vite until it changed: 1.90 s (runs 4.10, 4.34, 1.90, 1.83, 1.83 s); Alchemy logged
  `[api] code swapped in` 1169 to 3317 ms. The worker, a `logWarning('probe-<n>')` in a handler:
  3.52 s from the save to `[worker] code swapped in …ms` (1.41 to 3.58 s), then 3.13 s from the
  ask to the probe in its logs, 7.0 s from the save in all. Each save of an app's file also plans
  the whole stack again, as the stack now imports the apps: `Plan ready` 2.0 to 4.5 s over 13
  saves. One worker save logged two swaps, 3595 ms and 553 ms apart. The web, a string of its
  health panel, `curl` of `/` until it changed: 121 ms (49 to 243 ms).
- **Workaround:** none.
- **Cost:** against the processes of `refactor/app-config-env` (a reload of about 0.35 s), the api
  is 5 to 12 times slower and the worker 20 times; the web is as fast.

### The first request after a swap

- **Docs say:** the swap is "no redeploy, no restart"
  (`repos/alchemy/website/src/content/docs/aws/local-development.mdx:83-84`).
- **Here:** the request that first showed the new api code took 598 ms at the median (568 to
  716 ms): the swap drains the warm containers (`repos/alchemy/packages/aws/src/Lambda/FlociFunctionProvider.ts:13-17`),
  so it is a cold start.
- **Workaround:** none.
- **Cost:** a cold start per save.

### A warm request

- **Docs say:** nothing on latency.
- **Here:** `curl -w '%{time_total}'` of `GET /chats`, 20 warm runs: 110 ms at the median on the
  Function URL (p95 176 ms), 117 ms through Vite (p95 183 ms), against 3.2 ms as a process.
- **Workaround:** none: each invocation reads the master user's secret through `RDS.Connect`
  (`repos/alchemy/packages/aws/src/RDS/ConnectHttp.ts:216`) and opens its pool and TLS, then
  closes them (`repos/alchemy/packages/sql/src/Postgres.ts:46-50`).
- **Cost:** a Secrets Manager read and a connection per request; on AWS the read is a billed call.

### The identity's cookie

- **Docs say:** the example serves the bare `HttpRouter.toHttpEffect`
  (`repos/alchemy/examples/aws-lambda-httpapi/src/JobFunction.ts:17`).
- **Here:** with the routes run as a request root, `POST /api/identity` set `user_secret`. Without
  it: not run on this branch; commit 5028c1d625 recorded that the bare effect drops the cookie
  (alchemy-run/alchemy#4079).
- **Workaround:** `runAsRequestRoot` in `runtime/apps/api.app.ts`, `HttpEffect.toHandled` around the
  routes; delete at the release that carries alchemy-run/alchemy#4092.
- **Cost:** 15 lines, one concept.

### TLS of `RDS.Connect`

- **Docs say:** "The RDS binding currently emits `sslmode=no-verify`"
  (`repos/alchemy/website/src/content/docs/aws/data/drizzle-aurora.mdx:76`;
  `repos/alchemy/packages/aws/src/RDS/ConnectHttp.ts:202`, `:246`).
- **Here:** with `ssl: { rejectUnauthorized: false }` on a tree's stage the first statement
  passed (`GET /api/chats` 200). A verified connection on floci: not run here; the earlier run
  failed with `self-signed certificate in certificate chain` (`refactor/app-config-env`).
- **Workaround:** `sslByKind` in `runtime/resources/database.resource.ts`: `true` on a deploy,
  which wins over the URL's `no-verify` (`repos/alchemy/packages/sql/src/PostgresTls.ts:29`), and
  no check on a tree's stage.
- **Cost:** 8 lines; a dev run proves no TLS. The deploy's check is not run.

### Order after the migrations

- **Docs say:** the example orders its Lambda after the migrations through `SCHEMA_VERSION` in
  props given as an Effect (`repos/alchemy/examples/aws-aurora-drizzle/src/Api.ts:16-26`).
- **Here:** on a fresh stage the log shows `[database/Writer] created` at 12:34:19.931 and
  `[api] creating`, `[worker] creating` in the same millisecond; the first `GET /api/chats` found
  its tables.
- **Workaround:** `lambdaEnv.SCHEMA_VERSION`, the count of the writer's `migrationsHashes`, in
  each Lambda's props, which are an Effect for it.
- **Cost:** 10 lines; props as an Effect.

### The types and the binding

- **Docs say:** "A Layer that needs an environment the host can't supply is a compile error"
  (`repos/alchemy/website/src/content/docs/infrastructure-as-effects/layers.mdx:188-200`); a
  contract and a Layer, the tag/Layer split (`:184-185`).
- **Here:** the split holds for this branch's decision: `QueueSender` is a plain tag in
  `packages/aws`, provided in `runtime/` over `SQS.SendMessage`, and `make typecheck` refuses an
  entry that leaves it open. The emitted class of each entry requires `Providers` alone
  (`node_modules/.cache/tsc/runtime/stack/api.d.ts`), and `grep -c 'never, any>'` over
  `runtime/stack/*.d.ts` gave 0. What the types do not hold: the queue's name. `QueueSender`
  takes any string, and nothing ties the queues an app sends to to the record
  `layerQueueSender` binds.
- **Workaround:** a send to a name the record lacks fails with a `QueueError` naming it.
- **Cost:** a missing queue shows at run time, on the first send.

### Declaration emit

- **Docs say:** nothing.
- **Here:** the plan expected TS4023 on a factory and `any` without `@distilled.cloud/s3` in an
  app's manifest. With Alchemy in `runtime/` alone, neither showed: `make typecheck` after
  `rm -rf node_modules/.cache/tsc` printed no error.
- **Workaround:** none needed.
- **Cost:** none.

### An init runs at the plan on Bun

- **Docs say:** "Construction … At plantime **and** at cold start"
  (`repos/alchemy/website/src/content/docs/infrastructure-as-effects/phases.mdx:36-38`), and
  `alchemy dev` is a plantime phase (`:102`).
- **Here:** both inits built their app layer at the plan (the plan listed both Lambdas'
  bindings) under `bun --bun runtime/node_modules/.bin/alchemy dev`. `NodeHttpClient.layerUndici`
  closing on Bun: not run; the assistant takes `layerUndiciNoDispatcher` over
  `dispatcherLayerGlobal` from the start, which owns nothing to close.
- **Workaround:** that pair in `apps/workers/workers.layer.ts`; an app's layer must be safe to
  build at a plan (a lazy pool, no `Config` of a stack-owned value), a rule in
  `runtime/CLAUDE.md`.
- **Cost:** 4 lines; one rule every app's layer must keep.

### The config hook

- **Docs say:** "Any `Config` value that is evaluated with `yield*` in the Construction phase … is
  automatically bound to its environment at deploy time. It is always bound as a secret"
  (`repos/alchemy/website/src/content/docs/environments/secrets.mdx:18-24`).
- **Here:** the worker's env held `ANTHROPIC_API_KEY`, the api's did not; `LOG_LEVEL`, unset in
  `.env`, reached neither. Binding any name the shell holds (alchemy-run/alchemy#3944): not run.
- **Workaround:** none.
- **Cost:** the key lives in the stage's state as plain text.

### The Router on floci

- **Docs say:** not documented.
- **Here:** not run; a tree's stage serves the web as Vite's dev server, no Router
  (alchemy-run/alchemy#4082, #2197).
- **Workaround:** `webByKind` in `runtime/apps/web.app.ts`; Vite's proxy sends `/api` to the
  Function URL with `changeOrigin: true`, as floci routes a Function URL by its host.
- **Cost:** 25 lines; the deploy's Router never runs locally.

### A debugger

- **Docs say:** "Because your code runs locally, you can attach a debugger: Set breakpoints in
  your IDE" (`repos/alchemy/website/src/content/docs/environments/local-development.mdx:94-100`).
- **Here:** the Lambda runs in a container floci starts on Docker's bridge, `Ports {}`; its
  `NODE_OPTIONS` is `--enable-source-maps`, which Alchemy appends
  (`repos/alchemy/packages/aws/src/Lambda/Function.ts:2172-2180`), and the floci provider opens no
  inspector (`repos/alchemy/packages/aws/src/Lambda/FlociFunctionProvider.ts`). With
  `env: { NODE_OPTIONS: '--inspect=0.0.0.0:9229' }` on the api, the container ran
  `--inspect=0.0.0.0:9229 --enable-source-maps`; `curl --max-time 3 http://172.17.0.12:9229/json/list`
  from the host timed out (exit 28); a throwaway container on the bridge read
  `"title": "/var/runtime/index.mjs"`. A relay container (`-p 127.0.0.1:9239:9229`, forwarding to
  the Lambda's address) let the host attach over CDP: `Runtime.evaluate` returned the function's
  name, and `Debugger.scriptParsed` listed `file:///var/task/index.mjs` with `index.js.map`, whose
  sources are the repository's files (`../../../apps/api/health/health.handler.ts`). A breakpoint
  set in an IDE: not run. The container is replaced on each update (its name changed), so its
  address changes and the relay must follow.
- **Workaround:** none kept; the probe was reverted. What stays debuggable as a process: the unit
  tests and the e2e's in-process stand (`StandTest`) under `bun --inspect`.
- **Cost:** a relay container and an env flag per debug session, by hand.

### Where a Lambda's logs are

- **Docs say:** not stated for floci.
- **Here:** the terminal of `make dev` shows none; `docker logs` of the Lambda's container is
  empty. floci keeps them in CloudWatch Logs under `/aws/lambda/<function name>`, read with a raw
  `Logs_20140328.FilterLogEvents` call to `localhost:4566` (no AWS CLI on this machine).
- **Workaround:** none in the repository.
- **Cost:** a log line of the app costs a query to floci, where it was the terminal's.

### Plan cost

- **Docs say:** nothing.
- **Here:** `Plan ready` took 2.0 to 4.5 s per save (13 saves), where the dev stack loaded no app
  and planned on its own files alone.
- **Workaround:** none.
- **Cost:** part of every reload above.

### Bundles

- **Docs say:** nothing on size.
- **Here:** `.alchemy/bundles/<stack>-<stage>-api/index.js` 1,251,271 bytes (364,605 gzip), the
  worker's 2,167,522 (605,898 gzip), each with a 10 to 12 MB source map. Each bundle warned
  `UNRESOLVED_IMPORT` for `mysql2/promise` (`@alchemy.run/sql`'s MySQL driver) and
  `react-devtools-core` (`@alchemy.run/sigil`), treated as external.
- **Workaround:** none; the warnings are noise in `make dev`'s output on each save.
- **Cost:** none measured.

### Tests of the bound leaves

- **Here:** no unit or e2e test builds `ApiBound` or `WorkerBound`, nor `layerQueueSender` and
  `Database.layerDatabaseClient`; `make dev` alone runs them.

### `QueueReceiver`

- **Here:** with the worker a Lambda, `QueueReceiver` had no production caller:
  `git grep QueueReceiver -- '*.ts'` found the e2e's `layerWorkerTest` and its own tests alone.
  Kept, as the plan advised; the run modes below give it one, the worker's process.

## Size before and after

`git ls-files <workspace>`, `.ts` files, split on `__tests__` and `__e2e__`, then `wc -l`.

| Workspace | Source before | Source after | Tests before | Tests after |
|---|---|---|---|---|
| runtime | 16 / 759 | 12 / 646 | 3 / 159 | 2 / 120 |
| apps/api | 7 / 309 | 7 / 313 | 6 / 658 | 6 / 652 |
| apps/workers | 5 / 165 | 5 / 175 | 5 / 445 | 5 / 445 |
| application | 54 / 1783 | 54 / 1783 | 28 / 3658 | 28 / 3658 |
| kernel | 35 / 1057 | 35 / 1039 | 15 / 1568 | 15 / 1549 |
| packages | 31 / 1073 | 32 / 1095 | 20 / 1223 | 21 / 1237 |
| scripts | 20 / 1041 | 20 / 1035 | 14 / 1158 | 14 / 1148 |

Files / lines. In all, source 168 / 6187 before and 165 / 6086 after (101 lines fewer), tests
91 / 8869 before and 91 / 8809 after.

- **Concepts removed:** `Command.Dev` and the dev stack, the `.dev`/`.prod` pair per app,
  `runtimeOnly`, ``bind`AppEnv` ``, the hand-written `sqs:SendMessage` statement, `AppOutputs`,
  the preview stage (`buildPreview`, `isPreview`), `EventQueue.layer(url)` and `layerConfig`,
  three settings (`DATABASE_URL`, `CHAT_EVENTS_QUEUE_URL`, `SECURE_COOKIE`) and `namedLogLevel`,
  `lambdaCaEnv`.
- **Concepts added:** `QueueSender` (a tag) and `layerQueueSender` over `SQS.SendMessage`,
  `layerQueueSenderTest`; `QueueConsumer.toHandler`; `Database.layerDatabaseClient` over
  `RDS.Connect` and `lambdaEnv` with `SCHEMA_VERSION`; props as an Effect; `<App>Bound`;
  `SecureCookie`, a `Context.Reference`; three lookups by the stage's kind (`sslByKind`,
  `secureCookieByKind`, `webByKind`) beside the state store's; `runAsRequestRoot` again; the rule
  "an app's layer is safe to build at a plan".

## Measurements

Five runs each, medians, on floci, against the earlier ones with the apps as processes
(`refactor/app-config-env`, 2026-12-06).

| What | Processes (before) | Lambdas (this branch) |
|---|---|---|
| first deploy, `make dev` to `Done` on a reset stage | not measured | 22.5 s (22.4 to 23.0); its `Dev` phase 20.4 s |
| `make reset` of the stage | not measured | 34.6 s (34.4 to 34.8; the first, with the e2e stack, 65.6 s) |
| save to visible, api | about 0.35 s | 1.90 s (1.83 to 4.34) |
| save to visible, worker | about 0.35 s (a restart) | 3.52 s to the swap; 7.0 s to a handled message |
| save to visible, web (server render, `curl`) | 0.15 to 0.16 s (in a browser) | 0.12 s (0.05 to 0.24) |
| `Plan ready` per save | none for an app's file | 2.0 to 4.5 s (13 saves) |
| warm `GET /chats`, 20 runs | 3.2 ms | 110 ms on the Function URL, 117 ms through Vite |
| first request after a swap | 0.6 to 0.7 s (a Lambda, on the preview stage) | 0.60 s (0.57 to 0.72) |
| `make test-e2e`, first run on a fresh e2e stack | 25.3 s | 23.6 s wall, 21.9 s in vitest |
| `make test-e2e`, later runs | 9.8 to 10.3 s | 9.5 and 8.0 s wall, 7.1 and 5.9 s in vitest (two runs) |
| bundles | not measured | api 1.25 MB (365 KB gzip), worker 2.17 MB (606 KB gzip) |

The e2e runs the apps as layers in the test's own process, as before, so its times are not the
Lambdas'.

## Not run

- A deploy to AWS (`make deploy`): the Router, the verified TLS, the `Secure` cookie and the
  deploy's state store.
- The chat in a browser on `webUrl`: `curl` through Vite's proxy only.
- The api without `runAsRequestRoot`; `NodeHttpClient.layerUndici` at a plan on Bun; the config
  hook on a name the shell holds (alchemy-run/alchemy#3944); a verified TLS connection on floci; a
  breakpoint set in an IDE.

## Run modes

A later change on this branch runs a tree's stage in one of three modes, the resources declared
once: `make app-start` (`dev`, the api and the worker as `Command.Dev` processes), `MODE=local`
(the resources alone, the apps started by hand over `.alchemy/app.env`) and `MODE=stack` (the
Lambdas above). Runs on this tree's stage, 2026-12-08.

### Probes before the change

- **`Command.Exec` under `alchemy dev`:** with `memo: false` it ran on every apply and its child
  got the `Redacted` `DATABASE_URL` unwrapped (`[app-env] wrote …/.alchemy/app.env`).
- **A switch of shape:** the apps' rows alone were deleted or created; the three resources
  planned `noop` and kept their data.
- **`APP_MODE` from the shell** reached Alchemy, as the scripts spawn it with `extendEnv`.
- **The Lambdas' classes by a dynamic import** built their bundles and answered, and in the
  other shapes a save under `apps/` planned nothing.
- **The api's Function URL** changed when the Lambdas were recreated.

### What the change met

- **TLS from a process.** `PgClient.layer` with `sslmode=no-verify` in the URL failed with
  `Unrecognized sslmode in URL: "no-verify"` (`@effect/sql-pg` 4.2.0 knows `disable`, `require`,
  `verify-ca`, `verify-full`, `prefer`, `allow`, and verifies under each but `disable`); Bun takes
  no `NODE_EXTRA_CA_CERTS` from an env file. The stack writes `DATABASE_CA_PATH`, floci's CA,
  and `PgClientFromConfig` passes `ssl: { ca }`: `GET /api/chats` answered 200 in each process.
- **Bun's env files.** `bunfig.toml`'s `env = false` loads no `.env` by itself, so the worker's
  `Command.Dev` first failed on a missing `ANTHROPIC_API_KEY`; the processes name the root `.env`
  by `--env-file`. A missing `--env-file` path is passed over without a word: the api then
  failed at start with `Expected string at ["PORT"]: the stack writes it to .alchemy/app.env; run
  make app-start MODE=local …`. In a double-quoted value Bun unescapes `\$` alone and keeps the
  backslash of `\"` and `\\`, so the writer escapes `$` alone.
- **The worker's `HttpClient` on Bun.** `NodeHttpClient.layerUndiciNoDispatcher` over
  `dispatcherLayerGlobal` failed every call under Bun: `dispatcher.request is not a function`.
  The worker's layer now leaves its `HttpClient` to the root: undici on the Lambda, Bun's
  `fetch` in the process; after it a message got its reply ("Hello, lovely human!") and the
  chat its title.
- **Two debuggers.** With the api's inspector on Bun's default port 6499, the worker's printed
  the same port and a CDP connection to its address failed four times of four;
  `BUN_OPTIONS=--inspect=…` did not move a script's own `--inspect`. The debug scripts listen on
  `INSPECT_PORT`, which `make api-debug` and `make worker-debug` set to the tree's base plus 2 and
  plus 3: both answered `Runtime.evaluate`.
- **Ctrl-C** of `make app-start` stopped the `Command.Dev` processes with it.

### Measurements

| What | Result |
|---|---|
| save of an api file to the changed answer through Vite, `dev` | 356 ms median of five (308 to 362), no plan |
| the same by hand, `local` (`make api-debug`) | 374 ms median of three (321 to 377), no plan |
| a save under `apps/` in `stack` | `Reloading stack: changed apps/api/health/health.handler.ts`, the api swapped in 1.3 to 3.4 s: in stack mode the stack loads the app code, so a save re-plans (2.0 to 4.5 s measured above) |
| switches dev, local, stack, dev on one stage | the chats kept; each plan deleted and created the apps' rows alone |
| `make reset` of a stage in `dev` shape, no `APP_MODE` | 27 and 20 rows deleted, 66 s, `.alchemy/app.env` removed |
| `make app-start` on the reset stage | 27 created, `Done` 19.3 s after the plan, 22.3 s from the command |
| `make test-e2e` with `dev` up | 15 files, 86 tests passed, 23.9 s wall |
| health on the Function URL, `stack` | `{"status":"ok"}` 200 in 0.75 s (the first, a cold start) |

Size after, by the same count as above: runtime 15 / 868 source, 3 / 153 tests; apps/api
8 / 347 and 6 / 652; apps/workers 6 / 213 and 5 / 445; kernel 36 / 1121 and 15 / 1560; packages
32 / 1116 and 21 / 1272; scripts 20 / 1073 and 14 / 1203.

### The probes' commands, rerun after review

The facts above that the commits state without a command, each rerun on 2026-12-08 with Bun
1.4.5 and `@effect/sql-pg` 4.2.0, the script written in the app's folder and removed after:

| Fact | Command | Output |
|---|---|---|
| `no-verify` is no sslmode of `@effect/sql-pg` | `bun probe.ts` in `apps/api`: `Layer.build(PgClient.layer({ url }))`, the URL's `sslmode=no-verify` | `SqlError: PgConnection: Unrecognized sslmode in URL: "no-verify"` |
| `require` still verifies | `bun --env-file=../../.alchemy/app.env probe.ts` in `apps/api`: `select 1` over `PgClient.layer`, the written `DATABASE_URL`'s sslmode set to `require` | `PgConnection: Failed to connect (cause: Error: self signed certificate in certificate chain)` |
| undici's client has no dispatcher on Bun | `bun probe.ts` in `apps/workers`: `HttpClient.get` of a `Bun.serve` URL over `NodeHttpClient.layerUndiciNoDispatcher` and `dispatcherLayerGlobal` | `Transport error (…) (cause: TypeError: dispatcher.request is not a function …)` |
| two inspectors on Bun's default port | `env -u INSPECT_PORT bun run debug` in `apps/api`, then in `apps/workers`; a `WebSocket` sending `Runtime.evaluate` to each printed `ws://localhost:6499/<id>` | the worker's: `Expected 101 status code: 404` four times of four; the api's: `{"result":{"result":{"type":"number","value":13584…` |
| a shell variable wins over `--env-file` | `DATABASE_URL=from-shell bun --env-file=a.env -e 'console.log(process.env.DATABASE_URL)'`, the file holding `from-file`; then `DATABASE_URL=` | `from-shell`; `""` |
| `bun --watch` waits for no async step at a restart | a script whose `SIGTERM` handler logs, then logs again after 500 ms; `bun --watch` on it, a line appended to it | `sigterm` and the restart's `start` 13 ms apart, never the second line |
| `BUN_OPTIONS=--inspect=…` does not move a script's own `--inspect` | not rerun | |

After the review's fixes: a worker killed (`kill -9`) 0.6 s into a reply under `make worker-dev`
and started again, its Run settled `failed` 31 s after the kill (it had settled after the
queue's 15 minutes before), as the receive loop hides a batch for 30 s at a time.

## One home per setting, fetch everywhere, labelled workarounds

A later round on this branch, 2026-12-08: each setting of `.alchemy/app.env` a static of `AppEnv`
(`kernel/config/app-env.ts`) holding its key and its `Config`; the stack's work with the file in
`AppEnvResource` (then in runtime/stack/app-env.ts, its writer `app-env.main.ts` beside it); a process's
pool `Db.layerPgClient(AppEnv.DATABASE_URL.config)`, the certificate unchecked, so
`DATABASE_CA_PATH` and `PgClientFromConfig` go; the api's sender `QueueSender.layerSqsConfig`; the
assistant over `FetchHttpClient.layer` inside `WorkerApp` on every host, `@effect/platform-node`
out of the worker; each workaround's comment opening with `WORKAROUND(<issue> | no issue):`,
listed by `git grep -n "WORKAROUND("`.

| Run | Output |
|---|---|
| an api by hand, `bun --env-file=../../.env --env-file=../../.alchemy/app.env api.main.ts` in `apps/api`, no CA path read | `POST /identity` 201, `GET /chats` 200 `[]` |
| the record of settings with a key left out, then with one added (`make typecheck`) | TS2741 `Property 'WEB_PORT' is missing`; TS2353 `'EXTRA' does not exist` |
| `make app-start`, one message through Vite | the reply "Hello, wonderful friend!" 2 s after the ask, the Run `done` |
| save of `apps/api/health/health.handler.ts` (its answer toggled between 200 and 500) to the changed status through Vite, `dev` | 300 ms median of five (291 to 345), no plan after the first |
| `make app-start MODE=local`, then `make api-dev`, `make worker-dev`, `make web-dev` | `Plan: 1 to update, 3 to delete`; the reply "Hello, dear friend!" in 2 s |
| `make app-start MODE=stack` | `Done: 5 succeeded (4.9s)`, the worker a Lambda; the reply "Hello, lovely human!" in 5 s (an earlier run: "Hello, lovely friend!" in 2 s) |
| back to `make app-start`, the chat a user made in `stack` read with that user's cookie | its id listed, `GET /api/chats` 200; the plan created and deleted the apps' rows alone |
| `make test-e2e`, the stage in `dev` shape, stopped | 15 files, 86 tests passed, 10.8 s wall |
| `make check` at each of the round's commits | green each time, about 27 s |

- **Where the brief differed.** The api serves `/chats`; `/api/chats` is the path through Vite.
  Every `make app-start MODE=stack` printed `UNRESOLVED_IMPORT` warnings for `mysql2/promise` and
  `react-devtools-core` in Alchemy's own packages; the Lambdas answered all the same.


After the review's fixes, 2026-12-08:

- **A correction.** The round's commit "Build a process's pool as Db.layerPgClient" says the
  certificate goes unchecked "as Bun and @effect/sql-pg leave no other way". That is wrong: the
  code it removed checked floci's certificate in a process, against the CA read from
  `DATABASE_CA_PATH`. The check was dropped as it takes that file read in every process, Bun
  taking no `NODE_EXTRA_CA_CERTS` from an env file; the comment and `aws.md` now say so.
- **Labels.** The Vite proxy and `WebDev` name alchemy-run/alchemy#2197 (the edge keeps only the
  last `Set-Cookie`) beside #4082; the drift repairs name #4090 beside #2822; the assistant's
  `fetch` carries a label; the rule loads for the `Makefile` and `package.json` too.

| Run | Output |
|---|---|
| `bun remove @effect/sql-pg` in `apps/api` and `apps/workers`, then an api and a worker by hand on `.alchemy/app.env`, the stage in `dev` shape | `POST /identity` 201, `GET /chats` 200 `[]`; the reply "Hello, lovely friend!" 1.5 s after the ask, the Run `done` |
| `make check` at each of the fix commits | green each time |

The env file, the paths and one class per client, 2026-12-08:

- **The env file is a resource of ours.** `EnvFile` (then runtime/resources/env-file.ts) writes
  `.alchemy/app.env` with Alchemy's `systemdEnvFile` and `writeFileAtomic` at mode 0600 on every
  apply and removes it on delete; the spawned writer script went. `make reset` still removes the
  file after the destroy, for a file the old `Command.Exec` wrote, whose delete leaves it.
- **Paths through Effect's `Path`.** The stack files resolve their folders with the `Path`
  service Alchemy gives a stack, from Bun's `import.meta.dir`; `kernel/data/data-migrations.ts`
  keeps `node:path`, a constant a Lambda on Node reads before any effect runs.
- **One class per client.** `Db` is `Database`; its statics `layerClientFromUrl` (a process) and
  `layerClientFromAurora` (a Lambda, over `RDS.Connect`); the runtime's resource is
  `DatabaseAurora`. `QueueSender.layerSqsBinding` replaces the runtime's `layerQueueSender`;
  `QueueReceiver.subscribe` is the Lambda's receive beside `poll`, the event source's
  implementation (`Lambda.QueueEventSource`) left to the Lambda.
- **The barrels cost a process 0.15 s per save.** With `@alchemy.run/aws/RDS`, `/SQS` and
  `/Lambda` imported in `packages/` and `kernel/`, the api's save to its changed answer took 474,
  491 and 512 ms at the median of five, against 329 and 365 ms before. A `bun` import of `effect`
  alone took 58 to 62 ms; with those barrels and `@alchemy.run/sql/Postgres`, 277 to 316 ms; with
  the files alone (`RDS/Connect`, `RDS/ConnectHttp`, `SQS/SendMessage`, `SQS/SendMessageHttp`,
  `SQS/QueueEventSource`), 119 to 197 ms. The code imports the files.
- **A latent break.** With `node_modules/.cache/tsc` empty, `make typecheck` failed at the round's
  start: the apps' layer types name `@effect/sql-pg/PgClient`, which the e2e resolves from the
  apps, whose manifests had dropped it; the incremental cache hid it. It is back as a
  devDependency of each.

| Run | Output |
|---|---|
| `make app-start` on a fresh stage | `[app-env-file] created`, `Done: 27 succeeded`; `.alchemy/app.env` `-rw-------`, its header naming the stage, no timestamp |
| a second `make app-start` | `[app-env-file] update` … `updated (3ms)`, `Done: 4 succeeded` |
| `make app-start MODE=local`, then `make api-dev` | `[app-env-file] updated`; the api `Listening on http://[::]:3030` from the file's `PORT`, `GET /health` 200 |
| `make app-start MODE=stack` | `[app-env-file] delete` … `deleted (1ms)`, `Done: 5 succeeded`; no `.alchemy/app.env` |
| back to `make app-start` | `[app-env-file] create` … `created (1ms)`, `Done: 7 succeeded`, the file at 0600 |
| `make reset` | `[app-env-file] deleted (9ms)`, `Done: 27 succeeded`; no `.alchemy/app.env` |
| the password (64 characters) searched in every run's output and Alchemy's last 12 logs | 0 lines |
| the stack's `Path` under `alchemy dev` | `[api-dev] Listening`, the web at `http://localhost:3031/`, `Done: 27 succeeded` |
| api save to the changed status through Vite, `dev`, median of five | before 329 and 365 ms; after 379 and 372 ms |
| worker: save of the title service to the suffixed title, `dev`, median of five | before 1372 ms; after 1431 ms |
| `bun api.main.ts` to `Listening`, median of five | before 335 and 308 ms; after 357 ms |
| `make test-unit` wall, three runs | before 2.66, 2.42, 2.59 s; after 2.73, 2.58, 2.42 s |
| the Lambdas' bundles, `stack` | api 1,397,199 → 1,397,419 bytes (405,053 → 405,686 gzip); worker 1,537,356 → 1,549,173 (410,203 → 412,235) |
| Alchemy modules a `bun build` of each unit test of `packages/` and `kernel/` bundles | before none; after `queue.sender.test.ts` 49 of 411, `event-queue.test.ts` 49 of 418, `queue-receiver.test.ts` 12 of 240, the rest none |
| the web's `vite build` | the browser bundle byte-identical (443,559 bytes, the same hash), no Alchemy module |
| `make app-start MODE=stack`, one message through Vite | the chat titled "Quick Test" 4.4 s after the send |

After the review of that round, 2026-12-08:

- **A correction.** The round's report said `make check` passes at each of its commits. It does
  not from an empty `node_modules/.cache/tsc`: "Write the env file as a resource of ours" and
  "Resolve the stack's paths with Effect's Path" fail `make typecheck` (TS2379 in
  `apps/e2e/api/chat.e2e.ts`) until "Declare @effect/sql-pg for the apps' layer types", which
  came after them; the cause predates the round. Moving the fix under them needs a rebase,
  left to the owner.
- **The stale file in `stack`.** A tree whose state holds the old `app-env` `Command.Exec` row
  kept `.alchemy/app.env` through a switch to `stack`: the Exec's delete leaves it, and no
  `EnvFile` is declared there. `start-app` removes the file before Alchemy runs in `stack`
  alone. The transition from that row itself was not run: no stage seeded from the earlier
  commit was at hand.
- **What Alchemy costs at run time.** The round counted Alchemy's modules in a `bun build`,
  which drops unused exports, and found them only in the queue's tests. Counted by importing
  each unit test file under `bun` and reading `require.cache`, the `kernel/data` and
  `packages/aws/queue` barrels load them into every test and process that reaches them.

| Run | Output |
|---|---|
| `make app-start MODE=stack`, the stage in `dev` shape | `[app-env-file] deleted (3ms)`, `Done: 7 succeeded`; no `.alchemy/app.env` |
| a file planted by hand (`DATABASE_URL=stale`, no row in the state), then `make app-start MODE=stack` | `Done: 3 succeeded`, no `app-env-file` line; no `.alchemy/app.env` |
| back to `make app-start` | `[app-env-file] created (2ms)`, `Done: 7 succeeded`, the file at 0600 |
| `bun` import of `@app-template/kernel/data`, Alchemy's modules in `require.cache` | 91 of 690 (`@app-template/kernel/config` 0 of 264, `effect` 0 of 260) |
| the same of `@app-template/packages/aws/queue` | 87 of 489 |
| the same of each of the 41 unit test files of `application/`, `apps/`, `kernel/`, `packages/` | 18 load Alchemy: the service, use case and handler tests 91 to 95 each, the queue's 24 to 86; the rest none |
| `git grep "from '@alchemy.run\|from 'alchemy" 3d8234f29b -- kernel packages application apps` | 0 lines: none before the round |

## One env class, the runtime by folder, the inspector on

A later round on this branch, 2026-12-08:

- **One name per key.** `AppEnvResource` extends no `AppEnv`, so a key is `AppEnv.<KEY>` alone;
  the web's site reads `AppEnv.API_PROXY_URL`. Biome's `noStaticOnlyClass`, which then refused
  the class, is off for `runtime/` as for `scripts/`.
- **One env class.** `AppEnvResource` (`runtime/common/app-env.ts`) holds `File`, the resource of
  type `App.EnvFile`, its `provider`, `buildPorts` and `write`; the logical id stays
  `app-env-file`, so no state row changed.
- **The runtime by folder.** `runtime/apps/` (`<app>.app.ts`: the api's and the worker's Lambdas,
  the web's site), `runtime/resources/` (`<name>.resource.ts`: the chat's queue, the attachments'
  bucket, the database), `runtime/common/` (the factories and the env class, no suffix);
  runtime/stack/ went.
- **The inspector on by default.** The `Command.Dev`s of `dev` pass `--inspect`, the api's on the
  tree's base plus 2, the worker's on plus 3, from `AppEnvResource.buildPorts`; the apps' `dev`
  scripts take `INSPECT_PORT`, which `make api-dev` and `make worker-dev` set; the `debug` scripts
  and `make api-debug`, `make worker-debug` went. The rows above that name those targets are
  this log's history.

| Run | Output |
|---|---|
| `make check` from an empty `node_modules/.cache/tsc` at each of the round's commits | green each time; unit 54 files, then 349 tests with the ports' test; e2e 15 files, 86 tests |
| `make app-start MODE=stack` after the move | `Done: 7 succeeded (5.3s)`; the bundles' source maps name `runtime/apps/api.app.ts` and `runtime/apps/workers.app.ts`, api 1,397,419 bytes, worker 1,549,173 |
| `/health` on the Function URL, then through Vite, `stack` | 200 `{"status":"ok"}` in 0.76 s; 200 |
| one message through Vite, `stack` | the reply "Hello, lovely friend!" 5 s after the ask, the Run `done` |
| `make app-start` with the inspector | `[api-dev]   ws://localhost:3032/…` and `[worker-dev]   ws://localhost:3033/…`, each in a `Bun Inspector` block |
| a `WebSocket` sending `Runtime.evaluate` of `process.argv.at(-1)` to each | `…/apps/api/api.main.ts` and `…/apps/workers/worker.main.ts` |
| the stack's outputs with the inspector | `webUrl: 'http://localhost:3031/'`, `apiUrl: 'http://localhost:3030'`, as before |
| readiness, a `Command.Dev` update | api-dev 430 ms without the flag, 436 and 550 ms with; worker-dev 5.0 s either way |
| save of `apps/api/health/health.handler.ts` (its answer toggled between 200 and 500) to the changed status through Vite, `dev`, median of five | at the commit ahead 340 and 335 ms; the flags taken out by hand in the same session 350 and 331 ms; with the inspector 374, 397, 366 and 368 ms |
| one message through Vite, `dev` with the inspector | the reply "Hello, my friend!" 2 s after the ask, the Run `done` |

- **Where the brief differed.** The worker's `Command.Dev` names no port, so Alchemy scans its
  output for a URL: with the inspector its `url` is the banner's
  `https://debug.bun.sh/#localhost:3033/…` (`ready at` that link) instead of none, still after the
  5 s it waits for a local one. No output of the stack reads it.

## The inspector at a fixed address

A review round on the same day: under `--watch` Bun's inspector took a new path on each restart,
so a debugger attached to the printed address dropped at the first save and the worker's
`Command.Dev` kept a dead link; two `bun run dev` started by hand met on Bun's default port, the
second unreachable. Each inspector now has a fixed path, `/api` or `/worker`; `make app-start`,
`make api-dev` and `make worker-dev` keep the tree's ports, and a `dev` script without
`INSPECT_PORT` takes a free port Bun picks (`localhost:0`), a new one on each restart.

| Run | Output |
|---|---|
| `bun --inspect=localhost:0/api --watch app.ts` (a scratch file), one save | `ws://localhost:59514/api`, then `ws://localhost:59515/api` |
| `bun --inspect=localhost:6795/api --watch app.ts`, one save, then a `WebSocket` to the first address | `ws://localhost:6795/api` printed both times; `open` |
| `make app-start` | `[api-dev]   ws://localhost:3032/api`, `[worker-dev]   ws://localhost:3033/worker`; `webUrl: 'http://localhost:3031/'`, `apiUrl: 'http://localhost:3030'`; `Done: 4 succeeded (5.1s)` |
| readiness, `updating` to `ready at` | api-dev 547 ms; worker-dev 5.0 s, `ready at https://debug.bun.sh/#localhost:3033/worker` |
| save of `apps/api/health/health.handler.ts` (`Effect.die` and back) to the 500 through Vite, a `fetch` every 50 ms, five saves | 382, 383, 384, 386, 440 ms; median 384 |
| after those ten saves, a `WebSocket` sending `Runtime.evaluate` to each first-printed address | `…/apps/api/api.main.ts pid 29920`, `…/apps/workers/worker.main.ts pid 29919` |

## Verification of the run modes, one tree and two

A run of every mode at b33e19d4ff on this tree's stage, then with a second worktree beside it,
2026-12-08, Bun 1.4.5, floci `2.4.0-alchemy.6`; nothing deployed to AWS. Every request went through
the web's origin, `localhost:<base + 1>/api`, unless a row says otherwise.

How each number was taken, so it compares with the rounds above:

- **A save** is a script's write of the file, then a poll every 20 ms. The api's health handler
  toggled between `Effect.succeed` and `Effect.die` (200 and 500), timed to the first changed
  status. The worker: a module-top `console.log` probe in the user message's queue handler (then
  in the worker; since one file with the retry's, `ReplyToMessageHandler`), timed to
  its line in the output; in `stack`, to `[worker] code swapped in`. Each file was restored by `git
  restore` after.
- **A start** is `make app-start MODE=<mode>` to the `Done:` of its `Dev` phase, the stage already
  in that shape; **a switch**, the same from the other shape.
- **Message to Run done** is the `POST` of a message in a new chat to the message's Run `done`,
  polled every 100 ms: the model's answer is in it.
- Medians of five, the range in brackets, unless a row says otherwise.

### One tree

| Check | Command | Output |
|---|---|---|
| the app end to end, each mode | `curl` through the web: health, `POST /identity`, a chat, two messages, the list | 200 `{"status":"ok"}`; 201 `set-cookie: user_secret=…; HttpOnly; SameSite=Lax`; each Run `done` with a reply ("Hello, dear friend!", "Goodbye, friend!"); the title "Greeting in Three Words" (`stack`: "Three Word Greeting Request") |
| a save of an app's file, `dev` and `local` | the api's and the worker's saves above | the new answer, and the worker's `probe-handled-…` line on the next message; no `Reloading stack` or `Plan` line after any save |
| a save, `stack` | the same | `Reloading stack: changed apps/api/health/health.handler.ts`, `[api] code swapped in 1277ms` to `3890ms`, `Plan ready (2.3s)` to `(4.4s)`, `Plan: no changes`; the worker's probe in floci's CloudWatch Logs |
| the inspectors, `dev` | `make app-start`, then a `WebSocket` sending `Runtime.evaluate` | `[api-dev]   ws://localhost:3032/api`, `[worker-dev]   ws://localhost:3033/worker`; each answered with its entry and pid |
| the inspectors, `local` | `make api-dev`, `make worker-dev`, the same `WebSocket` | `ws://localhost:3032/api`, `ws://localhost:3033/worker`; both answered |
| no debug target | `make debug-api`; `git grep -E 'api-debug\|worker-debug\|"debug"'` | `No rule to make target`; no match outside this log |
| an app before the stack wrote its file | `.alchemy/app.env` moved aside, then `make api-dev`, `make worker-dev` | `Expected string at ["PORT"]: the stack writes it to .alchemy/app.env; run make app-start MODE=local (or make app-start) on the tree's stage first`, the worker's naming `CHAT_EVENTS_QUEUE_URL`; `error: script "dev" exited with code 1` |
| switches dev, local, stack, dev | `make app-start MODE=…` | `Plan: 1 to update, 3 to delete`; `4 to create, 1 to delete, 4 binding changes`; `3 to create, 1 to update, 3 to delete, 4 binding changes`: the apps' rows and `app-env-file` alone, every resource `noop`; the first user's seven chats listed in each mode |
| `make check` with `dev` up | `make check` | exit 0 in 26 s: unit 54 files, 349 tests; e2e 15 files, 86 tests |
| `make test-e2e` with `dev` up | twice | 15 files, 86 tests passed, each time |

### Two trees

The second tree came from `git worktree add -b app-run-modes-parallel` at this branch's head and
`make worktree NAME=app-run-modes-parallel` inside it: branch `wt/app-run-modes-parallel`, stage
`app-template_app-run-modes-parallel`, `PORT_BASE=3040`, in 5 s.

| Check | Output |
|---|---|
| both in `dev` | stages, `PORT_BASE`s 3030 and 3040, `.alchemy/app.env` files, queues and database hosts distinct; health 200 on 3031 and 3041; each inspector answered from its own tree's entry |
| a chat in one tree | absent from the other: a cookie of one tree got 401 `IdentityUnknownError` on the other |
| the queues | with a `handled-by-<tree>` log in each tree's handler, the second tree's two messages appeared in its worker's output alone, the first tree's one in its own |
| a save in the second tree | its api restarted three times (two saves and the restoring write); the first tree's output showed no restart and no `Plan` |
| `make test-e2e` in both at once | both 15 files, 86 tests passed: 12.2 s wall, and 27.1 s for the second tree's first run, which created its e2e stack (`Plan: 20 to create`) |
| the first in `dev`, the second in `stack` | a message in each reached `done`: 0.86 s and 3.4 s; the second tree's Function URL `/health` 200 |
| the second tree removed | `make worktree-remove DIR=… YES=1`: `Plan: 27 to delete`, `Done: 27 succeeded (36.1s)`, `Plan: 20 to delete`, `Done: 20 succeeded (32.6s)`, exit 0 in 81 s; its folder, branch (`git branch -d`) and ports gone |
| the first tree after | health 200; the ten chats listed before the removal all listed; a message `done` in 1.0 s |

### Measurements

The earlier columns are this log's: processes from `refactor/app-config-env` (2026-12-06) and
the rounds above, Lambdas from the first round.

| What | Processes, earlier | Lambdas, earlier | `dev` | `local` | `stack` |
|---|---|---|---|---|---|
| save to the changed answer, api | 0.35 s; 384 ms at b33e19d4ff | 1.90 s | 408 ms (398 to 560) | 398 ms (366 to 404) | 3.95 s (2.25 to 4.10) |
| save to the new code, worker | 1.43 s to a suffixed title | 3.52 s to the swap | 350 ms (312 to 379) | 374 ms (373 to 375) | 1.22 s to the swap (1.14 to 3.45) |
| `Plan ready` per save | none | 2.0 to 4.5 s | none | none | 2.3 to 4.4 s |
| start to `Done`, the stage in that shape | 22.3 s from a reset stage | 22.5 s from a reset stage | 9.47 s (9.30 to 9.78) | 4.25 s (4.12 to 5.35) | 10.33 s (10.19 to 13.59) |
| switch to the mode | not measured | not measured | 10.27 s from `local` (9.82 to 11.09); 12.95 s from `stack` (one) | 5.43 s from `dev` (4.99 to 6.79) | 10.36 s from `local` (one); 12.2 s from `dev`, second tree (one) |
| warm `GET /chats`, 30 runs, median and p95 | 3.2 ms | 110 and 176 ms (Function URL, 20 runs) | 4.0 and 6.9 ms; 2.6 and 4.0 ms on the api's port | 6.7 and 12.0 ms | 160.5 and 256.6 ms; 157.0 and 226.6 ms on the Function URL |
| message to Run done | not measured | about 3 s | 832 ms (668 to 970) | 822 ms (791 to 1005) | 2.02 s (1.66 to 2.55) |
| `make test-e2e`, first and second run | 25.3 s fresh; 9.8 to 10.3 s | 23.6 s fresh; 9.5 and 8.0 s | 11.1 and 8.7 s wall, the e2e stack existing; 27.1 and 12.8 s in the second tree, the first creating its stack | | |
| idle memory, RSS | not measured | not measured | api 110 MB, worker 121 MB, 30 s after a start | api 163 MB, worker 155 MB, after six restarts each | |
| api save without and with `--inspect`, the raw `bun --env-file=… --watch api.main.ts` on port 3039 | | | 374 ms (343 to 390) without; 433 ms (377 to 487) with | | |
| save in the first tree while the second ran `make test-e2e` | | | api 517 ms (402 to 600); worker 393 ms (324 to 442) | | |

The raw lines ran beside `make app-start`'s api, which restarted on the same saves. The worker's
`dev` and `local` rows time its restart, not a handled message: a message after a save reached
`done` with the probe's `handled` line in about 1 s.

### What a developer trips on

- **`make worktree-remove` from the main tree** stopped with `No rule to make target
  'worktree-remove'`: the main tree is on `main`, whose `Makefile` predates the target. Run from
  this tree, it removed the worktree. The docs say to run it from the main tree.
- **`make web-dev` without `.alchemy/app.env`** started Vite on its default port, `5173`, with no
  word of the missing file; the api and the worker name the fix.
- **The cookie's path is `/api/`**: one set through the web's origin is not sent to the api's own
  port, so `curl` of `localhost:3030/chats` with it answered 401.
- **A mode switch** answers through the web before its apps exist: a `POST /api/chats` while the
  Lambdas were created returned no JSON.
- **The second `make app-start` of a fresh stage** repaired drift before its `Dev` phase:
  `Plan: 1 to update`, `[database/Cluster] update`; later starts planned no changes.
- **Every `dev` start waits 5 s for the worker**: `[worker-dev] updated (local) (5.0s)`, as its
  `Command.Dev` names no port; the api was ready in 0.5 s.
- **A restart under `--watch` keeps the pid**: the api's RSS was 110 MB fresh and 141 to 163 MB
  after six to eleven saves.
- **`stack` prints 16 `UNRESOLVED_IMPORT` warning lines per start**, as recorded above.
- **Without a terminal**, the inspector's banner lines interleave out of order in a log file.

Not run: a breakpoint set from an IDE; a save of the web's files; `make test-e2e` with `stack` up;
the chat in a browser.

## The apps' classes

A round on the same day, 2026-12-08: `ApiApp` and `WorkerApp` became classes with `layer` and
`layerProcess`, the Lambdas' layers the constants `ApiAppLambda` and `WorkerAppLambda` in
`runtime/apps/`. Bun 1.4.5, floci `2.4.0-alchemy.6`, this tree's stage; nothing deployed to AWS.

A save is a script's write of `apps/api/health/health.handler.ts` (`Effect.succeed` and
`Effect.die` in turn), then a `fetch` of `localhost:3031/api/health` every 20 ms, timed to the
status the new code answers (500, then 200), not to the first changed one: the api's restart
answers 502 through Vite within 3 ms of the write. Five saves to the 500 each, the median first.

| Run | Output |
|---|---|
| `make check` from an empty `node_modules/.cache/tsc`, at each commit of the round | exit 0 each time; 28.6 s after the api's class, 30.9 s after the worker's; unit 54 files and 349 tests, 350 with the web's new case; e2e 15 files, 86 tests |
| save to the 500, `dev`, the commit before the round's code (its three files put back by hand) | 367 ms (362 to 384) |
| the same after the api's class | 353 ms (350 to 358), then 360 ms (351 to 368) |
| the same at the round's last code commit | 359 ms (353 to 367) |
| a Lambda's entry over `<App>App.layerProcess` in place of `.layer`, `make typecheck` | TS2379 in both: `'ConfigError \| SqlError' is not assignable to … 'ConfigError'` |
| `make app-start MODE=stack` | `Plan: 3 to create, 1 to update, 3 to delete, 4 binding changes`; `Done: 7 succeeded (5.8s)` |
| `/health` through the web's origin, `stack` | 200 `{"status":"ok"}` in 0.72 s |
| one message through the web's origin, `stack` | the reply "Hello, nice to meet you!" |
| the Lambdas' bundles, `stack` | api 1,398,954 bytes, worker 1,550,534 (1,397,419 and 1,549,173 before); each source map names `kernel/config/app-env.ts` |
| back to `make app-start`, one message | `Done: 7 succeeded (8.1s)`; the reply "Hello, how are you?" |
| the database by hand, `bun --env-file=.alchemy/app.env -e` with `Bun.SQL` | 40 chats with `tls: { rejectUnauthorized: false }`; `SELF_SIGNED_CERT_IN_CHAIN` without |
| the queues by hand, `curl --aws-sigv4` `ListQueues`, `GetQueueAttributes` | the chat's events' queue and its `-dlq-` queue; 0 messages in each; `maxReceiveCount` 3 |

- **Where the brief differed.** The design study measured nothing of the save after the change;
  its census put one module in each Lambda's graph, `kernel/config/app-env.ts`, which the source
  maps show and which the bundles' 1,535 and 1,361 more bytes hold.
- **Not explained.** One message sent right after the fifth save's restoring write got 201 on
  `POST /identity`, then `IdentityUnknownError` on the next request with that cookie; a second
  run a few seconds later passed. Not rerun.

## The worker's run on its class

A round on the same day, 2026-12-08: `WorkerApp.runProcess` holds the worker's run as a process,
the read of `CHAT_EVENTS_QUEUE_URL`, the handler of `chatEventConsumer` over `layerProcess`,
`QueueReceiver.poll` and the SQS client, so `apps/workers/workers.main.ts` keeps the scope and
`BunRuntime.runMain` alone, as `apps/api/api.main.ts` keeps Bun's server and the launch. Bun
1.4.5, floci `2.4.0-alchemy.6`, this tree's stage; nothing deployed to AWS. A message is a
script's `POST /api/identity`, `POST /api/chats` and `POST /api/chats/<id>/messages` through the
web's origin, `localhost:3031`, then a poll every 200 ms until the chat has an assistant's
message and a title.

| Run | Output |
|---|---|
| `make app-start MODE=stack` before the change | `Done: 7 succeeded (5.7s)`; bundles api 1,398,954 bytes, worker 1,550,534 |
| the same after it | `Plan: 3 to update`, `Done: 3 succeeded (5.4s)`; bundles api 1,398,954 bytes, worker 1,550,761 (412,704 gzip); the source map names `apps/workers/workers.layer.ts`, not `worker.main.ts` |
| one message, `stack` | the reply "Hello! How can I help you today?" and the title "Greeting and Introduction" in 7.0 s, no worker process running |
| `make worker-dev` with no `.alchemy/app.env` (`stack` deletes it) | `ConfigError … at ["CHAT_EVENTS_QUEUE_URL"]): the stack writes it to .alchemy/app.env; run make app-start MODE=local (or make app-start) on the tree's stage first`, at `worker.main.ts:10:22`; exit 1 |
| `make app-start`, back to `dev` | `Plan: 3 to create, 1 to update, 3 to delete, 4 binding changes`; `Done: 7 succeeded (9.0s)` |
| one message, `dev` | the reply and the title in 1.5 s |
| a save of `chat-initialized.handler.ts`, then of `worker.layer.ts`, each written and put back | the worker's inspector banner once per write, four in all; no `Reloading` or `Plan` line |
| one message after the saves | the reply and the title in 2.0 s |
| `yield* WorkerApp.runProcess` added to the worker's Lambda init, `make typecheck` | TS2379: `Type 'unknown' is not assignable to type 'ConfigError'` |
| `make check` from an empty `node_modules/.cache/tsc` | exit 0 in 31 s; unit 54 files and 350 tests, e2e 15 files and 86 tests |

- **Where the brief differed.** The name is the lead's, `runProcess`: the naming rules list no
  verb for a program a process runs, `layer<Variant>` is a `Layer`'s, and `run` with the variant's
  word `Process` reads as the call does, beside `layerProcess`.
- **Not run.** What a Lambda's init over `runProcess` would do at a plan, past the typecheck: by
  reading, it would read `CHAT_EVENTS_QUEUE_URL` through the config hook and poll until a poll
  failed, so the plan would not end. The chat in a browser.


A review the same day renamed `WorkerApp.runProcess`, the name the rows above give, to
`WorkerApp.pollProcess`: `runProcess` is Alchemy's runner of a program as a process
(`repos/alchemy/packages/alchemy/src/Runtime/Bootstrap.ts`), which
`docs/tickets/2026-11-29-1013_alchemy-move/research/upstream/inventory.md` names in M1, and the
static is the program a runner takes, named for its work as a `Layer` that runs work is
(`layers-are-statics-of-their-service`). The runs above were not repeated for the rename; `make
check` from an empty `node_modules/.cache/tsc` typechecks every reference.
