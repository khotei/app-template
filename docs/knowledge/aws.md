# AWS

How the app reaches S3 and SQS, locally and on AWS, and how the resources it needs are described,
created and tested. The code: `application/core/packages/aws` (two sub-entries, `queue` and `s3`,
the queue's tags with their layers, over the SQS client and over Alchemy's bindings, and the client
over S3, and in its e2e support the S3 and SQS clients on floci and a test's own bucket and queue)
and `runtime/` (the Alchemy stack, its resources, the apps' Lambdas); the e2e support, [tooling.md ›
Tests](tooling.md#tests).

## The local stand-in

One stack, `runtime/app.stack.ts`, runs under `make app-start` on the tree's stage,
`<app name>_<tree name>` ([tooling.md › Worktrees](tooling.md#worktrees)), where the e2e stack
lives too, and under `make app-deploy` on `prod` or `pr-<n>`. It declares the resources once,
then the apps by the stage's shape: a deploy's, the api and the worker as Lambdas on AWS; a
tree's by `MODE`, the api and the worker as processes (`dev`), started by hand (`local`), or
Lambdas in floci (`stack`) ([tooling.md › Run and debug](tooling.md#run-and-debug)).
`make app-start` refuses a deploy's stage and `make app-deploy` a tree's (`AlchemyStage.buildKind`
of `@app-template/kernel/config`). Under `alchemy dev` every AWS resource of the stack has a local
provider over floci, the AWS emulator Alchemy starts once per machine as the container
`alchemy-floci` on port 4566, shared by every tree: the queues, the Aurora Serverless
v2 cluster with its network, Postgres 18 in a container of floci's own, and, in `stack` mode,
each Lambda in a runtime container of floci's behind a working Function URL
(`http://<id>.lambda-url.us-east-1.localhost:4566/`). The stage differs from a deploy in four
places, each a table by kind next to what it affects, its row picked by `CurrentStage.pick`
(`runtime/common/current-stage.ts`, `AlchemyStage.buildKind` of the stage): the state store
(`app.stack.ts`), the web (`runtime/apps/web.app.ts`), the cookie's `Secure`
(`runtime/apps/server.app.ts`) and the database's certificate check
(`runtime/resources/database.resource.ts`).

Each Lambda's entry (`runtime/apps/server.app.ts`, `runtime/apps/workers.app.ts`) builds its app's layer
with its resources provided (`ServerAppLambda`, `WorkersAppLambda`) in its init, which Alchemy runs
at the
plan too, on Bun: there each binding the layer yields registers its IAM statement and the
environment its runtime half reads, so no stack binds an environment by hand. The api sends
through `AppQueues.queues.layerSendFromBinding` (`application/core/packages/aws/queue/queues.ts`),
Alchemy's `SQS.SendMessage` bound to the resource `SQSQueue(queue)` declares, and both read the
database through `DatabaseClient.layerClientFromAurora`
(`application/core/kernel/data/database.client.ts`), Alchemy's `RDS.Connect` bound to the cluster
and its secret, which `Database` declares: the Lambda reads the master user's secret and the
cluster's address on an invocation's first statement, and the pool (`SQL.PostgresLayer`) opens then
and closes as the invocation settles, so a frozen environment keeps no socket and the database can
pause; a connection waits up to 45 s for one that wakes. The certificate is checked against the
Lambda runtime's CA bundle on a deploy (`NODE_EXTRA_CA_CERTS`, part of the database's `lambdaEnv`)
and not on a tree's stage, whose Lambda trusts no CA of floci's. `lambdaEnv` also carries
`SCHEMA_VERSION`, the count of the migrations the writer applied, which orders each Lambda's update
after them. Each worker Lambda's init builds `WorkersAppLambda` once (`Layer.build`) and consumes
its own queue, one message per invocation (`SQS.consumeQueueMessages`). The cluster sits in a public
VPC without NAT and opens 5432 to any address, as the Lambdas run outside any VPC; it never pauses
on floci (0.5 ACU at least) and pauses after five idle minutes on AWS; its master user is a secret,
its password an `Alchemy.Random` the stage's state keeps (`AuroraDatabase`).

The api is a plain Lambda `Function` on its Function URL. Not a `WebFunction`: Alchemy's bundle
always leaves `@aws-sdk/*` out (`repos/alchemy/packages/aws/src/Lambda/FunctionBundle.ts:185`),
which a Function's Node runtime provides and a Web Function's runtime does not, so a Web Function
api that sends on a queue dies on load (alchemy-run/alchemy#3753). Alchemy beta.88 serves a
Function URL's request on the bare effect, which runs no pre-response handler, so the api's init
runs its routes as a request root (`runAsRequestRoot`), or the identity's cookie would reach no
response (alchemy-run/alchemy#4079, fixed by #4092 in a later release). A Lambda takes another's
URL in one direction only: Alchemy refuses the cycle of two URLs on a deploy that creates or
replaces both. Alchemy names every resource after the stack, its logical id and the stage
(`app-template-user-message-created-<stage>-<suffix>`), so two trees' stages share none.

The web's page calls the api at the address the stack hands Vite as `VITE_API_URL`, which its client
reads (`apps/web/app/bootstrap/root.layer.ts`). On a deploy (`WebDeploy`) that is `/api`:
an `AWS.Website.Router`, one CloudFront distribution, sends `/api/*` to the api's Function URL with
the prefix taken off (`/api/health` reaches the api as `/health`), waiting 60 s for its answer
(its cache leaves the cookie out of the key: [`aws-deployment`](./roadmap.md#9-aws-deployment)),
and every other path to the web, an `AWS.Website.EffectUI` attached to it, which runs effect/ui's
`vite build` of `apps/web`, serves the client's files from S3 and every other path from its
server entry on a Lambda `WebFunction`. With `DOMAIN` set where `make app-deploy` runs, the Router
serves `prod` on `https://<DOMAIN>` and `pr-<n>` on `https://pr-<n>.<DOMAIN>`
(`AlchemyStage.buildHostName`), Alchemy making the certificate and the records in the account's
public Route 53 hosted zone. On a tree's stage (`WebDev`) the same `AWS.Website.EffectUI` runs
Vite's dev server on the port past the tree's base, its `apps.web.url` `http://localhost:<port>`,
and the address is the api's own, its process's or its Function URL: another origin than the
page's, so the api's process answers a call with the page's origin, `WEB_ORIGIN`, and with
credentials (`WebCorsLayer` in `apps/server/server.layer.ts`), as a browser refuses `*` to a call with
a cookie; a page opened at `127.0.0.1` is another origin and is refused. The Lambda names no other
origin (`runtime/apps/server.app.ts`), as on a deploy page and api share one; under
`MODE=stack` it names none either. A browser sends a
preflight first, before a plain `GET` too, as Effect's client adds the tracing headers `b3` and
`traceparent`. In `stack` mode the page does not reach the api: at a Function URL floci answers the
preflight itself, 200 with no CORS
header, so the browser refuses the call, while `curl` is answered. No Router under
`make app-start`: floci's CloudFront edge answers 502 for an origin floci runs and keeps only the
last `Set-Cookie` of a response (alchemy-run/alchemy#4082, #2197).

`alchemy dev` plans the stack again on a save of any file the stack loaded, outside
`node_modules` (`repos/alchemy/packages/alchemy/src/Cli/exec.ts`, `runBunDevWatcher`). The stack
loads the apps' code in `stack` mode alone, by a dynamic import of the Lambdas' classes: there a
save of an app's file swaps the code under its Lambda's Function URL and plans the stack again; in
`dev` and `local` it reaches `bun --watch` alone. A process's logs go to the terminal; a Lambda's
to floci's CloudWatch Logs: `/aws/lambda/<function name>`, the name the stack's output
`apps.workers.<queue>.functionName` gives for each worker Lambda.

In `dev` and `local` the stack writes `.alchemy/app.env`, the processes' settings
(`runtime/common/app-env.ts`): floci's address and region, the database's URL, each queue's
URL, the api's and the web's ports. A process's pool leaves the database's certificate unchecked
(`DatabaseClient.layerClientFromUrl`), as a Lambda on floci does: checking it takes floci's CA read
from a file in every process, as Bun takes no `NODE_EXTRA_CA_CERTS` from an env file. The file holds
the database's password in clear, mode 0600, as the stage's state beside it does. It is a resource
of the stack's (`AppEnvResource.File`): each run rewrites it, and a switch to `stack` or a destroy
removes it; `make reset` removes it after the destroy too, for one the stage's state does not
hold. A switch of mode deletes the apps' rows of the other mode (`server-dev` and `workers-dev`, or
the Lambdas) and leaves the resources as they are, with their data.

What the stack declares in each mode, the resources always the same rows (a switch plans them
`noop`):

| Mode | The resources | The apps' rows |
|---|---|---|
| `dev` | the database cluster with its network and secret, a queue per queue message with its dead-letter queue | `server-dev`, `workers-dev` (`Command.Dev`), the web's site, `app-env-file` |
| `local` | the same | `app-env-file` alone |
| `stack`, a deploy | the same | the `api` Lambda and a `worker-<queue>` Lambda per queue, with their bindings, each worker's event source on its queue, the web's site; on a deploy the Router too |

**The queues and the database are built once and reached two ways.** A process reaches them by the
URLs the stack wrote, a Lambda by Alchemy's bindings, and each way is a method of the same class, so
the two hosts read as mirrors: the api's send `AppQueues.queues.layerSendFromUrls`
(`ServerApp.layerProcess`, `apps/server/server.layer.ts`) or `AppQueues.queues.layerSendFromBinding`
(`runtime/apps/server.app.ts`); the workers' receive a pair's `poll` (`WorkersApp.pollQueues`,
`apps/workers/workers.layer.ts`) or its `consume` (`runtime/apps/workers.app.ts`), each of
`AppQueues.map`; the
database's client `DatabaseClient.layerClientFromUrl` or `DatabaseClient.layerClientFromAurora`
([architecture.md › Where things live](architecture.md#where-things-live)). What differs in
behaviour:

| | A process (`dev`, `local`) | A Lambda (`stack`, a deploy) |
|---|---|---|
| the database's pool | one for the process's life, on `DATABASE_URL` | one per invocation, the secret read through `RDS.Connect` first, closed as the invocation settles; a warm `GET /chats` took about 160 ms in `stack` against about 4 ms as a process in `dev` (medians of 30 runs), the Lambda's whole cost on floci, the pool's within it |
| the certificate | unchecked | unchecked on floci, checked against the runtime's CA bundle on a deploy |
| the queues' receive | every queue polled at once over one pool, each pair's `poll` by its loop (`QueuePoll.poll`) over a build of its handler's services, its logs under its queue's name: long polls of 1 s, up to 10 batches at once, each hidden 30 s at a time while it runs, so a stopped process gives its batch back within 30 s | a Lambda per queue, its event source one message per invocation; a failed or killed one comes back after its queue's visibility (15 minutes for a reply, 2 for a title) |
| a send | the SQS client to the queue's URL, from `QUEUE_URLS` decoded by the list's names, sent to floci's endpoint (`MessageQueue.layerClientFromConfig(AppEnv.awsClient)`, `useQueueUrlAsEndpoint: false`, a `WORKAROUND`: floci's queue URLs are https, its endpoint http) | `SQS.SendMessage` bound to each queue, which grants `sqs:SendMessage` on it alone |
| a save of its code | `bun --watch` restarts it, no plan | the stack plans again and swaps the Lambda's code |
| its logs | the terminal | floci's CloudWatch Logs |

A failure in either is the same to the queue: a handler that dies reports its record in
`batchItemFailures`, which comes back after the queue's visibility, and a third delivery leaves
it in the dead-letter queue ([Queues](#queues)). The e2e run reaches neither stack's queue: each
test creates its own queue (`createQueue`) and copies its own database from the template the
run's setup migrates on the e2e stack's cluster
([Tests on Docker](#tests-on-docker), [tooling.md › Tests](tooling.md#tests)).

A stage on floci keeps its state in the root's gitignored `.alchemy/`: `make` runs the CLI at the
root, and the e2e run's setup deploys there too. A stage CI deploys to AWS (`prod`, a pull
request's `pr-<n>`, in lower case) keeps it in `AWS.state()`, the state store picked by the stage's
kind, so the CLI's `destroy` and `drift`, which run a floci stage in live mode, still read the
tree's. A restart of floci, or of Docker, loses every resource of every stage while the states
keep them: `make app-start` first runs `alchemy drift --repair`, which recreates the lost ones
from the props the state holds and applies the migrations again; where a repair fails, `make reset`
is the way back (see [below](#when-the-stand-fails)). floci runs on the image Alchemy pins: Alchemy
recreates the shared container when a run asks for another image (`ALCHEMY_FLOCI_IMAGE`), which
wipes every stage ([runtime/CLAUDE.md](../../runtime/CLAUDE.md) says what to check before a run).

| Target | Does |
|---|---|
| `make app-start [MODE=dev\|local\|stack]` | `alchemy drift --repair`, then `alchemy dev` on the tree's stage with `APP_MODE`: deploys what changed, the apps as the mode says, and watches; Ctrl-C stops the watch and the processes, the resources stay. In `stack` the scripts first remove `.alchemy/app.env`, for a file an earlier `Command.Exec` wrote, which the state does not hold. |
| `make reset` | the scripts' `reset`: `alchemy destroy` of the tree's stage, each of its stacks by the file that declares it: the app stack, whose destroy removes `.alchemy/app.env`, and the e2e run's database, then removes that file if a destroy left it. A destroy plans no shape: it deletes every row the state holds. floci stays: it holds every tree's stage. |

Credentials never pass through the configuration: a Lambda signs as the role its bindings
grant; floci accepts any. The database's password never enters a Lambda's environment: the
binding grants the read of its secret, which the Lambda reads per invocation. What a Lambda's
init reads of `Config` at the plan, Alchemy's config hook records as its environment, from the
deployer's shell or the tree's `.env`, always as a secret
(`repos/alchemy/packages/alchemy/src/Platform.ts:612-633`): the worker's `ANTHROPIC_API_KEY`, the
api's `USER_SPEND_LIMIT_ENABLED`, `USER_SPEND_LIMIT_USD`, `USER_ACTIVE_RUNS_LIMIT_ENABLED`,
`USER_ACTIVE_RUNS_LIMIT`, `GLOBAL_BUDGET_PER_DAY_ENABLED` and `GLOBAL_BUDGET_PER_DAY_USD`, and
`LOG_LEVEL`, each where it is set. A `Redacted` value of a Lambda's env goes to its SSM
`SecureString`, not its plain environment
(`repos/alchemy/packages/aws/src/Lambda/Function.ts:1893-1919`), and
Alchemy writes it to the stage's state as plain text
(`repos/alchemy/packages/alchemy/src/State/StateEncoding.ts`): whoever reads the state reads the
key, unless the state store is given `stateEncryption`, off by default.

### When the stand fails

| When | Then |
|---|---|
| Docker is not running | `make app-start` fails starting floci; start Docker and run it again |
| `make app-start` fails on the api's or the web's port | another process listens on the tree's base or the port past it: an app started by hand, a `make app-start` of a tree with the same `PORT_BASE`, or a process its run left; stop it, or give the tree a free base |
| an app started by hand logs `no .alchemy/app.env loaded`, then fails on a missing setting; the web's Vite fails naming `make app-start MODE=local` | `.alchemy/app.env` is missing: the stage last ran in `stack` mode, was reset, or never ran; run `make app-start MODE=local` |
| a deploy fails midway | `alchemy dev` stays up and retries on the next file change; fix and save, or run `make app-start` again |
| `make app-start` exits with `Error 3` right after its repair, each time | an earlier start was stopped before `[workers-dev] updated`, and the repair skips a resource left mid-flight ([roadmap.md](roadmap.md#from-chat-domain-unions)); `make reset`, then `make app-start`, at the cost of the tree's dev data |
| the api answers 500 and its log says `password authentication failed for user "app"` | the cluster keeps the password it was created with, and its secret now holds another: a stage whose secret changed after its cluster was made; `make reset`, then `make app-start`, at the cost of the tree's dev data |
| after a restart of floci the repair fails with `InvalidVpcID.NotFound` | it recreates a resource with the lost VPC's id from the stored props (seen on the e2e stack); `make reset`, then the command again, at the cost of the tree's dev data |
| a `git push`, `make check` or `make test-e2e` hangs | the e2e run's `alchemy drift --repair` may not return after floci restarted without its resources, as when Docker killed it for memory with many trees' stages up (seen with 33 database containers in 7.7 GiB); stop the command, `make reset`, then run it again, at the cost of the tree's dev data; `make worktree-remove` destroys the stage of a tree you no longer use ([tooling.md › Worktrees](tooling.md#worktrees)), and the database containers from before the restart stay up, reached by no stage, until removed by hand |
| you want a clean slate | `make reset`, then `make app-start`: a new database and queues |

## The resources

The stack holds the database, declared in `runtime/resources/` and named for its role
([runtime/CLAUDE.md](../../runtime/CLAUDE.md)), and the queues, by the template below; it holds no
bucket ([Files](#files)). On the stack a resource's logical id is the name its declaration gives,
and Alchemy builds the physical name after the stack and the stage, which the bindings hand the
Lambdas.

One template declares every queue, `SQSQueue(queue)` (`runtime/templates/sqs-queue.template.ts`):
the queue with a redrive policy to its dead-letter queue, `<name>-dlq`, under flat logical ids, from
the queue's class. The stack calls it for each queue of the app's list, `AppQueues`
(`application/core/queues/app.queues.ts`, `Effect.forEach` over `AppQueues.queues.classes`), in
every shape, and outputs each queue's URL with its name, which the processes' `QUEUE_URLS` lists;
the api's send binds the resource `SQSQueue` declares for each queue
(`AppQueues.queues.layerSendFromBinding((queue) => SQSQueue(queue))`), and each worker Lambda reads
its own, its timeout a minute below its queue's visibility (`runtime/apps/workers.app.ts`). A queue
whose name changed is a new logical id, as SQS renames none: the next `make app-start` creates the
new queue and its dead-letter queue and deletes the old two with the messages they held.

A test that needs a queue or a bucket creates its own on floci, in milliseconds
([Tests on Docker](#tests-on-docker)): a plain queue with no dead-letter queue, a bucket with no
lifecycle rule, as none would run in a test's life.

### Adding a resource

1. A bucket: declare it in `runtime/resources/`, named for its role, with a rule that aborts
   incomplete multipart uploads, and yield it in the stack's resources; a module that stores files
   adds its client ([architecture.md › Add a database, bucket or queue
   client](architecture.md#add-a-database-bucket-or-queue-client)).
2. A queue message: add its class to its module's `infra/queues/<module>.events.ts` and its
   queue's class (`MessageQueue.Class`, with the queue's name and delivery) to its
   `infra/queues/<module>.queues.ts`, both by name to `infra/queues/index.ts`, and the queue
   to `AppQueues`; typecheck then asks for its handler there
   (`application/core/queues/app.queues.ts`, the handler in `application/core/queues/<module>/`),
   and nothing else: its queue, dead-letter queue, worker Lambda, the api's binding and `QUEUE_URLS`
   are derived. A new module adds its queues' entry (`./<module>/queues` in
   `application/core/modules/package.json`) and its services' layer, which `AppQueues` provides.
3. `make app-start` creates a new resource locally.

## Files

`FileRepository`, in the data layer, stores a file's bytes in the bucket of the `S3Bucket` in
the context, under `files/<id>` (`FileObject.buildKey`): it holds only the keys, which its entity
file declares, and the headers; the upload itself is `S3Bucket` in
`application/core/packages/aws/s3`, which takes the bucket's name as an argument. No app provides
either today and the stack declares no bucket, as no module stores bytes; the integration tests
prove both on a bucket of the test's own. The bucket joins no transaction, so a flow that writes a
row and its bytes keeps the bytes before the row that binds them and deletes them once the rows are
gone.

- **Upload.** The file streams in and is never buffered whole: up to 5 MiB it is one `PutObject`,
  above that a multipart upload in 5 MiB parts. The latest part is held back until the stream
  ends, so a failing or interrupted upload is aborted and leaves neither an object nor a stray
  upload; a bucket's rule that aborts incomplete uploads is the backstop for a crashed process.
- **The object says how it is served.** Its media type and an `inline` disposition with the file
  name are written at upload, so the URL a read signs needs no overrides.
- **The signed URL.** A read returns a `GetObject` URL presigned for 300 seconds.
- **The signed host.** The host is part of the signature, so the browser must reach the host the
  process signs with. With an endpoint set, S3 uses path-style addressing and the URL is
  `http://localhost:<port>/<bucket>/files/<id>?X-Amz-…`, which the browser reaches because
  the emulator is published on the host. A process running inside Docker would sign with a host the
  browser cannot reach; that needs a presign-only client on the public endpoint.

## Queues

One message, one queue. A queue is a class, declared as Effect declares a service:

```ts
export class OrderPlacedQueue extends MessageQueue.Class<OrderPlacedQueue>()('order-placed', {
  message: OrderPlaced, // a Schema.TaggedClass of ids
  visibilityTimeout: Duration.minutes(2),
  maxReceiveCount: 3,
}) {}
```

`application/core/packages/aws/queue/message-queue.ts` gives the class its send and a batch's run of
a handler; `application/core/packages/aws/queue/queues.ts` lists an app's queues, `AppQueues =
Queues.make(<Queue>, …)` (`application/core/queues/app.queues.ts`), and derives every other piece
from that list, so no code reads a queue, a sender, a handler or a URL by a string:

- **Send.** The class is the `Context.Service` of its send: a module's service yields it in its
  `make` (`const orders = yield* OrderPlacedQueue`) and calls `orders.send(message)`, which encodes
  the message by its schema and logs a refusal as `message not queued` under the queue's name and
  the message's fields. The host provides one service per queue: `AppQueues.queues.layerSendFromUrls`
  over the SQS client in a process, `AppQueues.queues.layerSendFromBinding` over Alchemy's
  `SQS.SendMessage` on a Lambda, `recordMessages` or `layerMessageQueueTest` in a test. A send to a
  queue its host provides no service of leaves the queue's class required, which fails typecheck.
- **Handle.** `AppQueues.handle(OrderPlacedQueue, (message) => ShipOrderHandler.handle(message))`
  starts the handlers, each `.handle(…)` adds one, and `.provide(…)` gives them the module's
  services, built by each pair's host; the leaves those reach stay for each host. The handlers are a
  list of pairs, a queue with its handler each (`HandledQueue`), never looked up by a queue's name:
  a pair's run decodes each record by the message's schema, runs the handler, which settles every
  error or dies, and reports the records that failed to decode or died in `batchItemFailures`, each
  batch in its run's own context (scope, log annotations, span).
- **Run.** `AppQueues.map` gives each pair to its host, alike in both: in a process its
  `poll(url)` long-polls its queue, SQS's failures as defects, every pair's at once; on a Lambda
  its `consume((queue) => SQSQueue(queue), <leaves>)` builds the services on the init's scope and
  hands its handler to its queue's event source; each builds its handler's services once; `AppQueues.fromConfig('WORKER_QUEUE')`
  picks the pair of a Lambda's entry.
- **Create.** `SQSQueue(queue)` in `runtime/` declares the queue and its dead-letter queue, and
  the stack calls it for each queue of `AppQueues.queues.classes`; a binding takes it as a function
  of its
  queue, `(queue) => SQSQueue(queue)`, so no queue is bound to another's resource.

```
module service ──yield* OrderPlacedQueue; send(msg)──▶ AppQueues.queues.layerSend… (URL or binding) ──▶ SQS
SQS ──batch──▶ handled.poll (process) | handled.consume (Lambda) ──▶ ShipOrderHandler.handle
app.stack ──Effect.forEach(AppQueues.queues.classes, (queue) => SQSQueue(queue))──▶ queue + <name>-dlq
```

A process decodes `QUEUE_URLS` once, as `AppQueueUrls.layerFromConfig` builds, by the list's names
(`AppQueues.queues.decodeUrls`, a `ConfigError` naming a queue it lacks), and a worker Lambda reads
its queue from `WORKER_QUEUE` by them (`AppQueues.fromConfig`, a `ConfigError` for another value). A
module's `infra/queues/<module>.events.ts` holds its events, and its
`infra/queues/<module>.queues.ts` their queues; `application/core/queues/<module>/` holds their
handlers, and `AppQueues` (`application/core/queues/app.queues.ts`) hands each queue its handler,
which the workers alone run (`WorkersApp.pollQueues`, `runtime/apps/workers.app.ts`): TS2307 refuses
another app in the api but `application/core/queues`, and in `runtime` a subpath of the workers
their `exports` lack, while `import/no-restricted-paths` refuses their `/testing` there; the stack's
static graph loads the handlers through `@app-template/queues`. tsc refuses a send of a message of
another queue, a send with no host's service, two queues of one name in the list, a queue not in the
list (`notInTheList`), handled twice (`handledTwice`) or left unhandled at a poll or a Lambda
(`noHandlerFor`), a record of URLs missing a queue, and a handler that takes another message or
fails.

- **SQS invokes a worker Lambda per queue.** The stack declares a `worker-<queue>` Lambda for each
  queue of `AppQueues` (`workerFunctions`, `runtime/apps/workers.app.ts`, each from the template
  `LambdaWorker`, `runtime/templates/lambda-worker.template.ts`), its timeout a minute below its
  queue's visibility; its init builds the handlers' services once per environment and hands its
  queue's handler to its event source, through an event source mapping of one message per invocation
  (`SQS.consumeQueueMessages`, `batchSize: 1`), as a timeout retries the whole batch; the mapping
  reports batch item failures (`ReportBatchItemFailures`, Alchemy's default for SQS), so SQS deletes
  the message once the invocation succeeds and does not list it in `batchItemFailures`. The Lambdas
  share one file, as Alchemy's bootstrap imports a `main`'s `default` export alone
  (`repos/alchemy/packages/aws/src/Lambda/FunctionBundle.ts`): its default builds the Lambda of the
  queue `WORKER_QUEUE` names, which each Lambda's environment sets to its queue, read as one of the
  queues' names (`AppQueues.fromConfig`), so another value fails as a `ConfigError`. The
  Lambda opens a database pool per invocation, so a frozen environment keeps no socket. Where no
  event source invokes it, the workers' process polls every queue at once (`WorkersApp.pollQueues`,
  one pool for them all, `apps/workers/workers.main.ts`), each by `QueuePoll.poll` at its
  URL in `QUEUE_URLS`, which receives 1 s at a time, up to 10 batches handled at once, so a long
  reply holds up no other message, and deletes as the event source does, every message of the batch
  but those `consume` reports failed, which it hands back for the queue's visibility. It hides a
  batch for 30 s at a time while it runs, so a process stopped mid-batch (a save under `bun
  --watch`, which waits for no finalizer) gives it back within 30 s, and retries a failed receive
  with a backoff of at most 5 s; the e2e's `layerWorkersTest` does the same on the test's own
  queues.
- **The work's record keeps a queue message's work to one.** A queue's handler reads the record of
  its work (the Run and the chat's title, through `ReplyToMessageUseCase`, which reports one settled,
  started or gone as a typed error, and `TitleChatUseCase`, which reports its message gone so and ends
  with success on a chat titled already or gone since) and skips work already settled; it ends its
  own work on any outcome but success, an interrupt included
  ([database.md › Stuck Runs](database.md#stuck-runs)). A body that does not decode by the
  queue's message schema is logged and reported failed, unrun, so its third delivery leaves it in
  the
  dead-letter queue, while the batch's other records run.
- **Delivery is at-least-once:** the reply fails a Run it finds started, as the worker that
  started it died, so a copy delivered while the first is still handled fails a live Run, a rare
  case accepted; of two delivered at the same instant, the one that loses its start's write dies
  and fails nothing.
- **A failed record returns to the queue.** A record's handler runs on it, its logs annotated
  `queue=<name>`. A handler settles the failures of its work it can and dies on the rest, as
  `AppQueues` takes no handler that fails; one that dies is logged once (`queue message
  failed`), and its record is reported in `batchItemFailures`; every other record is acknowledged. A
  reported record, or one whose Lambda died or timed out (a minute below its queue's visibility, its
  tail given 10 s more), is not acknowledged; SQS delivers it again once its queue's visibility
  timeout has passed (900 s for a reply, Lambda's maximum timeout; 120 s for a title), and its
  handler runs again, so each is safe to run twice; after
  `maxReceiveCount`, 3, SQS redrives it to `<queue>-dlq`. A delivery after the work settled skips
  it.
- **Nothing consumes a dead-letter queue.** It keeps the records that failed three deliveries. A
  Run's worker writes `failed` on any outcome but success; one that no worker settles stays active
  until its user cancels it or deletes the chat
  ([database.md › Stuck Runs](database.md#stuck-runs)).

`MessageQueue`'s consumers call no SQS, so their suite needs none.

## Tests on Docker

The e2e run's floci, and where its harnesses live: [tooling.md › Tests](tooling.md#tests).
The e2e stack owns no bucket and no queue: a test creates its own, named by `generateStage()`
(`e2e` and eight hex digits), from `@app-template/core-packages/aws/testing/e2e`.
`layerS3BucketTest(bucket)` creates a bucket for its `S3Bucket` and publishes the S3 client
beside it; `createQueue` a plain queue over `SqsClientTest`. floci, which every tree shares,
outlives the run, so each goes with its test: the layer deletes its emptied bucket when its scope
closes, and `createQueue` its queue.

The e2e never sees a lifecycle rule run, and whether floci enforces the 5 MiB minimum part size
is unchecked. What depends on those is checked on real AWS in the deploy ticket; on floci, the
`s3` suite's part counts (`TotalPartsCount`) prove where an upload cuts its parts.
