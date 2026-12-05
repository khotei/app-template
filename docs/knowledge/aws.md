# AWS

How the app reaches S3 and SQS, locally and on AWS, and how the resources it needs are described,
created and tested. The code: the kernel's `aws` part (the inventory of buckets, the naming rule
with the dead-letter suffix, the e2e's S3 and SQS clients and, in its e2e support, the provisioner),
`packages/aws` (the inventory's types and two sub-entries, `queue` and `s3`, the clients over SQS
and S3) and `runtime/` (the Alchemy stack, its resources, the binding layers the apps run on,
the apps' Lambdas and their processes under `make dev`); the e2e support,
[tooling.md › Tests](tooling.md#tests).

## The local stand-in

`make dev` runs `alchemy dev` on the tree's stage, `<app name>_<tree name>`
([tooling.md › Worktrees](tooling.md#worktrees)), where the e2e stack lives too, with the apps as
processes on this machine; `make deploy` runs `alchemy deploy` on `prod` or `pr-<n>` with the apps
as Lambdas on AWS. Each way is a stack of its own, both named `app-template`, and the scripts
pick the file by the stage's kind (`AlchemyStage.buildKind` of `@app-template/kernel/config`;
`scripts/stage/stage-command.ts`): a tree's stage takes `runtime/app.dev.stack.ts`, which runs
the apps on this machine and keeps its state in the tree, `prod` and `pr-<n>` take
`runtime/app.prod.stack.ts`, the Lambdas, its state in AWS's store; `make dev` refuses a
deploy's stage and `make deploy` a tree's. Under
`alchemy dev` every AWS resource of the stack has a local provider over floci, the AWS emulator
Alchemy starts once per machine as the container `alchemy-floci` on port 4566, shared by every
tree: the queue, the bucket and the Aurora Serverless v2 cluster with its network, Postgres 18
in a container of floci's own, which the processes reach on the host's 5432 with floci's CA.
The cluster sits in a public VPC without NAT and opens 5432 to any address, as the Lambdas run
outside any VPC; on AWS they verify its certificate against the Lambda runtime's CA bundle, which
`Database.layerPgClient` binds as `NODE_EXTRA_CA_CERTS` into each Lambda whose init builds it.
It never pauses on floci
(0.5 ACU at least) and pauses after five idle minutes on AWS; its master user is a secret, its
password an `Alchemy.Random` the stage's state keeps, on floci and AWS alike (`PostgresDatabase`
in `runtime/resources/postgres-database.ts`, which the app's `Database` extends). On a deploy the
worker runs as one Lambda
(`runtime/stack/worker.prod.ts`), which Lambda starts when the chat's events' queue has a
message. The api runs as a plain Lambda `Function` (`runtime/stack/api.prod.ts`) on its
Function URL, which the web's CloudFront fronts.
Not a `WebFunction`: Alchemy's bundle always leaves `@aws-sdk/*` out
(`repos/alchemy/packages/aws/src/Lambda/FunctionBundle.ts:185`), which a Function's Node runtime
provides and a Web Function's runtime does not, by design, so a Web Function api that sends on a
queue dies on load (alchemy-run/alchemy#3753). No Lambda keeps a database pool across
invocations, the api's as a worker's: Alchemy opens it on an invocation's first statement and
closes it when the invocation settles (`Database.layerPgClient`), as an init may acquire no
connection (`repos/alchemy/AGENTS.md` › Isolate scope vs request scope), so a frozen environment
keeps no socket, none keeps the database from pausing, and a connection waits up to 45 s for one
that wakes. The pool is opened on the scope of the request and closed with it: Alchemy's Lambda
bridge gives each invocation a scope, and the api's request root, below, one of its own inside
it, which the middlewares, the handler, its transaction and the cookie's handler all run in.
Alchemy serves a Function URL's request on the bare effect, which
runs no pre-response handler, so the api's init runs its routes as a request root, where the
identity's cookie (`HttpApiBuilder.securitySetCookie`, a pre-response handler) reaches its
response. A Lambda takes another's URL in one direction only: Alchemy
refuses the cycle of two URLs on a deploy that creates or replaces both, as a fresh stage does,
when one of them has no `precreate`, as a `WebFunction` has none. The browser reaches the web
and the api on one origin
(`runtime/stack/web.prod.ts`): an `AWS.Website.Router`, one CloudFront distribution whose
edge function sends `/api/*` to the api's Function URL with the prefix taken off
(`/api/health` reaches the api as `/health`), waiting 60 s for its answer, the api Lambda's
timeout, where the Router's origin waits 20 s, and every other path to the web, an
`AWS.Website.EffectUI` attached to it. That site runs effect/ui's `vite build` of `apps/web`,
uploads the client's files to S3, lists each in the edge's key-value store so a request for one,
a `public/` file too, is served from S3, and sends every other path to its server entry on a
Lambda `WebFunction`; the client hydrates the page and calls the api under `/api` on the page's
own origin (`apps/web/shared/api.client.ts`), so the page names no address and the api
answers no CORS. The stack's output `webUrl` is the Router's domain over HTTPS. With `DOMAIN` set
where `make deploy` runs, the Router serves `prod` on `https://<DOMAIN>` and `pr-<n>` on
`https://pr-<n>.<DOMAIN>`, which `webUrl` then names (`AlchemyStage.buildHostName`), the CloudFront
domain still serving too: Alchemy requests the certificate in ACM in `us-east-1`, validates it
and writes the alias records in the account's public Route 53 hosted zone that holds the host,
found by walking its parent domains (`repos/alchemy/packages/aws/src/Website/shared.ts`,
`hostedZoneId`). The deployer needs that zone in the account and nothing more: no certificate
and no zone id.
Alchemy names every resource after the stack, its logical id and the stage
(`app-template-chat-events-<stage>-<suffix>`), so two trees' stages share none.

Under `make dev` each app runs as a process of its own over the leaves and settings its
environment holds, where a Lambda takes its send to a queue and the database's secret over
Alchemy's bindings (`SendMessage`, `RDS.Connect`), which only a deploy gives, and the worker's
Anthropic key through Alchemy's config hook, an SSM `SecureString`: the api and the worker from
their entries `runtime/stack/<app>.dev.ts` under `bun --watch`, which starts each again on a save
of any file it imports, and the web as Vite's dev server of `apps/web`. The stack starts the api
and the worker as Alchemy's `Command.Dev` (`runtime/app.dev.stack.ts`), naming each entry by its
path, and hands each, as variables,
the queue's URL, the database's URL (`DATABASE_URL`) with the fixed master user the cluster has
on floci, floci's address, region and CA, the worker's Anthropic key, and the api's port, the tree's
port base ([tooling.md › Worktrees](tooling.md#worktrees)). The
URL each gets also reads the cluster's writer, which applies the migrations as it is made, so
Alchemy starts both after it, and the web after the api: on a fresh stage the first request finds
its tables (before, the api started beside the writer and answered 500 for about ten seconds). The
web is a `Command.Dev` too, `bun --bun vite` in `apps/web` at the port past the api's, which
makes nothing in floci; the stack's `webUrl` is its address, `http://localhost:<port>`. A unit
fails when another process listens on its port on either loopback address, as Alchemy checks
before it starts one, and Vite's `--strictPort` refuses a port taken since. `Command.Dev` starts
a process that exited again only at the stack's next run, which a save of a file the stack imports
triggers. `make deploy` starts none of the three, as it takes `prod` or `pr-<n>` alone, whose kind
runs the Lambdas; outside dev a `Command.Dev` starts nothing. Under
`make dev`:

- each entry reads its variables once (`Config.all`) and passes them down as arguments; a process
  logs at `LOG_LEVEL`, `Info` unless its environment names one;
- the api serves its routes on `PORT`, its cookie not `Secure`, over the database
  `DATABASE_URL` names (a `Config.Redacted`, over TLS with the certificate verified against
  floci's CA in `NODE_EXTRA_CA_CERTS`) and the chat's events' queue at
  `CHAT_EVENTS_QUEUE_URL`;
- the worker runs `chatEventWorker` under `QueueReceiver.poll` on its queue at its URL,
  over the same database and the assistant (`ANTHROPIC_API_KEY`), until a receive or a delete
  fails;
- the web is Vite's dev server with effect's plugin, `effect/ui/html/HtmlServerVite`
  (`apps/web/vite.config.ts`): it renders `/` through the plugin's server entry
  (`apps/web/server/main.ts`) into `apps/web/index.html`, serves the client's modules from the
  sources, reloads the open page on a save of any module of the client or the server, the
  server's taken again on the next request, and passes the page's `/api` on to the api's process
  without the prefix, its address in `API_PROXY_URL`, which the stack gives the dev server from
  the api's `url`, as the Router does on a deploy: the client, the proxy and the Router read the
  prefix, the paths that are the api's (a glob for the Router, a regular expression for the
  proxy) and the rewrite from one value, `apiRoute` of `packages/ui`, the one package the web and
  the stack both import. No Router, domain or https under `make dev`:
  floci's CloudFront edge answers 502 for an origin floci runs itself and keeps only the last
  `Set-Cookie` of a response (alchemy-run/alchemy#4082, #2197). `vite build` runs on a deploy
  alone, in `AWS.Website.EffectUI`, attached to the Router (`WebSite`).

A save showed in the open page within half a second, measured in headless Chrome from the write
to the page showing the new text, in the lab `alchemy-move`: the client's entry `app/main.ts` 71
to 450 ms in six runs, save the first after the start, 1.7 s; the health panel, which both sides
import, 135 to 175 ms in three; the server's `layer.ts` 147 to 151 ms in three; each by one reload.
`alchemy dev` plans the stack again on a save of any file the stack loaded, outside
`node_modules` (`repos/alchemy/packages/alchemy/src/Cli/exec.ts`, `runBunDevWatcher`), so the
stack loads no app's code under `make dev`: it takes the migrations folder alone from
`@app-template/kernel/data/migrations`, and imports neither an app's entry, which it names by
path, nor a `runtime/stack/<app>.prod.ts`, which `app.prod.stack.ts` alone imports.

The AWS SDK's client reads `AWS_REGION`, `AWS_ENDPOINT_URL` and the credentials. Run by hand
against a stage, the values come from the stage's outputs
(`.alchemy/state/<stack>/<stage>/__stack_output__.json`) and its database's secret:
`bun --env-file=<file> runtime/stack/<app>.dev.ts`, with `NODE_EXTRA_CA_CERTS` in the shell's own
environment, as Bun reads it before the file.

A stage on floci keeps its state in the root's gitignored `.alchemy/`, as a state file holds
every setting an init read: `make` runs the CLI at the root (`-c runtime/app.dev.stack.ts`), and
the e2e run's setup deploys there too, since the harness keeps the folder in its working directory
whatever its `dotAlchemy` option says. A stage CI deploys to AWS (`prod`, a pull
request's `pr-<n>`, in lower case) keeps it in `AWS.state()`. Each stack file names its own
store, so the CLI's `destroy` and `drift`, which run a floci stage in live mode, still read the
tree's. A restart of
floci, or of Docker, loses every resource of every stage while the states keep them: `make dev`
first runs `alchemy drift --repair`, which recreates the lost ones under the same names and
applies the migrations again (13 s after a restart, about 1.5 s on a healthy stage, measured in
the lab `alchemy-move`). floci runs on the image Alchemy pins: Alchemy recreates the shared
container when a run asks for another image (`ALCHEMY_FLOCI_IMAGE`), which wipes every stage
([runtime/CLAUDE.md](../../runtime/CLAUDE.md) says what to check before a run).

| Target | Does |
|---|---|
| `make dev` | `alchemy drift --repair`, then `alchemy dev` on the tree's stage: deploys what changed, starts the api, the web and the worker as processes, and watches; Ctrl-C stops the watch and the processes, the resources stay. |
| `make reset` | the scripts' `reset`: `alchemy destroy` of the tree's stage, each of its stacks by the file that declares it: the dev stack and the e2e run's database; then of its preview stage's dev stack. floci stays: it holds every tree's stage. |

Credentials never pass through the configuration: a Lambda signs as the role its bindings
grant; floci accepts any. Nor does a secret: at the plan, Alchemy's config hook records every
setting a Lambda's init reads as that Lambda's environment
(`repos/alchemy/packages/alchemy/src/Platform.ts:612-633`), above what `bind({ env })` gives it
(`:703-707`), and a setting missing on the deployer's machine fails the deploy with a
`ConfigError`. The value is `Redacted`, so the Lambda keeps it in an SSM `SecureString`, not in
its plain environment (`separateSecretEnv`, `repos/alchemy/packages/aws/src/Lambda/Function.ts:1976`),
but the stage's state holds it as plain text (below). Anthropic's key is such a setting: the
worker's init reads the deployer's `ANTHROPIC_API_KEY` as it builds the assistant, which Alchemy
loads from the `SecureString` into the Lambda's environment before its code runs
(`repos/alchemy/packages/aws/src/Lambda/SecretEnv.ts:1-9`). Each Lambda reads the database's
address and master user through Alchemy's `RDS.Connect` binding to the cluster and its secret,
which grants the secret's read, and its client keeps them once per environment
(`Database.layerPgClient`). Under `make dev` the
worker's process takes the key from the tree's `.env`, and both processes the fixed master user
the cluster has on floci, in their `DATABASE_URL`. The key is a prop of the Lambda's environment, and
Alchemy writes a `Redacted` prop to the stage's state as plain text
(`repos/alchemy/packages/alchemy/src/State/StateEncoding.ts`): whoever reads the state reads the
key, in `.alchemy/` for a floci stage and in the `AWS.state()` store for a deploy, unless the
store is given `stateEncryption`, which is off by default
(`repos/alchemy/packages/alchemy/src/State/StateEncryption.ts`).

### When the stand fails

| When | Then |
|---|---|
| Docker is not running | `make dev` fails starting floci; start Docker and run it again |
| `make dev` fails `Busy` on a port | another process listens on one of the tree's ports: a `make dev` of a tree with the same `PORT_BASE`, or a process its run left; stop it, or give the tree a free base |
| a deploy fails midway | `alchemy dev` stays up and retries on the next file change; fix and save, or run `make dev` again |
| the api answers 500 and its log says `password authentication failed for user "app"` | the cluster keeps the password it was created with, and its secret now holds another: a stage whose secret changed after its cluster was made; `make reset`, then `make dev`, at the cost of the tree's dev data |
| you want a clean slate | `make reset`, then `make dev`: a new database, queue and bucket |

## The inventory

`kernel/aws/resources/resources.ts` lists every bucket as plain data, keyed by an identifier
and carrying its logical `name`. On the stack a resource's logical id is its `name` and Alchemy
builds the physical name, which the bindings hand the processes. In the e2e, physical names are
`ResourceName.build(stage, name)`: `app-template-<stage>-<name>`, so every e2e test holds its own
set.

| Resource | Carries | Provisioned as |
|---|---|---|
| a bucket | its `lifecycle` days | the bucket and its lifecycle rule, which aborts incomplete multipart uploads. |
 The queue is no entry of the inventory: its name is written once, on its module's event queue
(`ChatEventQueue`, `chat-events`), and the stack's queue (`ChatQueue` in
`runtime/stack/chat.queue.ts`) repeats it as its id, a literal checked against that class by type
alone, as the stack loads no app; a rename on one side fails typecheck until the other follows.
`ChatQueue` extends `QueueWithDeadLetter(id, delivery)` (`runtime/resources/queue-with-dead-letter.ts`),
a class that is itself the queue's Effect, as Alchemy's `Lambda.Function` class is: yielding
`ChatQueue` declares the dead-letter queue, named by `ResourceName.buildDeadLetter` (`<name>-dlq`),
and the queue with a redrive policy to it, under flat logical ids. Its static keeps `delivery`, its
visibility and `maxReceiveCount`; the worker Lambda sets its timeout a minute
below that visibility (`runtime/stack/worker.prod.ts`). A queue whose name changed is a new logical id, as SQS renames
none: the next `make dev` creates the new queue and its dead-letter queue and deletes the old two
with the messages they held.

`make dev` declares the bucket and the queue on the stack (`runtime/stack/attachments.bucket.ts`,
`runtime/stack/chat.queue.ts`); the e2e tests create each test's stage with
`provision(resources, stage)` from the e2e support of `kernel/aws`, in milliseconds and on floci:
the provisioner names each bucket by `ResourceName.build` and creates it without its lifecycle
rule (none would run in a test's life), idempotent, as `CreateBucket` on a bucket the account
holds succeeds. A test that needs a queue creates its own, a plain queue with no dead-letter
queue (`createQueue`); an e2e stage is new on every e2e run.

### Adding a resource

1. A bucket: add its entry to `resources.ts`, which alone reaches no code: a module that stores
   files adds its client
   ([architecture.md › Add a store's client](architecture.md#add-a-stores-client)). Code that
   names a missing entry fails typecheck.
2. An event: add its `Schema.TaggedClass` to its module's `<module>-event.queue.ts` and to the
   union there (`ChatEvent`); typecheck then asks for its handlers under its tag in the worker's
   `QueueWorker.make` (`apps/worker/layer.ts`), and nothing else: the queue, its bindings and the
   api's roots stay as they are.
3. `make dev` creates a new resource locally.

## Files

`FileRepository`, in the data layer, stores a file's bytes in the `attachments` bucket under
`attachments/<id>` (`FileObject.buildKey`): it holds only the keys, which its entity file
declares, and the headers; the upload itself is `S3Bucket` in `packages/aws/s3`, taken from the
context. No app provides either today, nor builds an S3 client or binds the bucket to a Lambda:
no module stores bytes since attachments were removed
([decisions.md › Attachments removed](decisions.md#attachments-removed)), and the bucket keeps
the name and the key prefix they had. The store joins no transaction, so a flow that writes a row
and its bytes keeps the bytes before the row that binds them and deletes them once the rows are
gone.

- **Upload.** The file streams in and is never buffered whole: up to 5 MiB it is one `PutObject`,
  above that a multipart upload in 5 MiB parts. The latest part is held back until the stream
  ends, so a failing or interrupted upload is aborted and leaves neither an object nor a stray
  upload; the bucket's rule that aborts incomplete uploads is the backstop for a crashed process.
- **The object says how it is served.** Its media type and an `inline` disposition with the file
  name are written at upload, so the URL a read signs needs no overrides.
- **The signed URL.** A read returns a `GetObject` URL presigned for 300 seconds.
- **The signed host.** The host is part of the signature, so the browser must reach the host the
  process signs with. With an endpoint set, S3 uses path-style addressing and the URL is
  `http://localhost:<port>/<bucket>/attachments/<id>?X-Amz-…`, which the browser reaches because
  the emulator is published on the host. A process running inside Docker would sign with a host the
  browser cannot reach; that needs a presign-only client on the public endpoint.

## Queues

`EventQueue` and `QueueWorker` (`packages/aws/queue`) are the two sides of SQS: the first encodes
an event by its queue's definition ([database.md › The sends](database.md#the-sends)), the second
decodes each body by it. A module declares one `<Module>EventQueue` for its events, their union
its schema, each event told apart in the body by its class's `_tag`, and each of the api's roots
gives it one of its two layers; a root that leaves it out fails typecheck, as `EventQueue` types
each queue's class by its key. A process and
the e2e give `layer(queueUrl)` (`ChatEventQueue.layer`), the send over the `SQSService` in context
to the queue at the URL given: the process's entry reads it from `CHAT_EVENTS_QUEUE_URL`, which
the stack hands it, and the e2e creates a queue of the test's own (`createQueue`). The api's
Lambda gives `layerOver` Alchemy's `SendMessage` binding to the queue
(`layerChatEventQueueFromBinding` in `runtime/stack/chat.queue.ts`, yielded in its init):
the binding grants the Lambda `sqs:SendMessage` on that queue alone and puts the queue's URL in
its environment under a key of its own, so the init reads no setting for it. No Lambda runs on
this machine, so the send over the binding shows on a deploy alone.
`EventQueue` is the base of a queue of events,
`class <Module>EventQueue extends EventQueue<<Module>EventQueue>()(key, { name, schema })`: its
`send` encodes the event, puts it on the queue through what its layer is over, and
logs a refused send as `event not queued` under the queue's name and the event's fields; its
static `queue` is the definition `QueueWorker.make` decodes the queue's records by.

- **SQS invokes the worker.** The chat's events' queue has one Lambda
  (`runtime/stack/worker.prod.ts`), whose init builds the worker's services once per
  environment and subscribes `chatEventWorker` (`apps/worker/layer.ts`), which runs each event's
  handler, through an event source mapping of one message per invocation
  (`SQS.consumeQueueMessages`, `batchSize: 1`), as a timeout retries the whole batch; the mapping
  reports batch item failures (`ReportBatchItemFailures`, Alchemy's default for SQS), so SQS
  deletes the message once the invocation succeeds and does not list it in `batchItemFailures`.
  One Lambda per queue, as one consuming several hands every batch to its first listener; a
  module's queue carries all of its events. The Lambda opens a database pool
  per invocation, so a frozen environment keeps no socket. Where no event source invokes it, a
  process feeds the worker by `QueueReceiver.poll` (`packages/aws/queue`), on its queue at the
  URL its root gives, which receives 1 s at a time, up to 10 batches handled at once, so a long
  reply holds up no other event, and deletes as the event source does, every message of the
  batch but those `consume` reports failed: the e2e's `layerWorkerTest` on the
  test's own queue, and `runtime/stack/worker.dev.ts` on the stage's.
- **The work's record keeps a queue message's work to one.** A queue's handler reads the record of
  its work (the Run and the chat's title, through `ReplyChatService` and `TitleChatService`, which
  report one settled, started or gone as a typed error) and skips work already settled; it ends its
  own work on any outcome but success, an interrupt included
  ([database.md › Stuck Runs](database.md#stuck-runs)). A body that does not decode, or whose
  tag has no handler (`queue message has no handler`), is logged and reported failed, unrun, so
  its third delivery leaves it in the dead-letter queue, while the batch's other records run.
- **Delivery is at-least-once:** the reply fails a Run it finds started, as the worker that
  started it died, so a copy delivered while the first is still handled fails a live Run, a rare
  case accepted; of two delivered at the same instant, the one that loses its start's write dies
  and fails nothing.
- **A failed record returns to the queue.** A queue's `QueueWorker` takes one handler per event,
  entered by the event's class (`QueueWorker.make(<Queue>, [QueueWorker.on(<Event>, <handler>),
  …])`), so an event with no handler, one the queue does not carry or one entered twice fails
  typecheck, the error naming it (`{ missing: '<Event>' }`); a record's handler runs on it, its logs
  annotated `queue=<name>` and `event=<tag>`. A handler settles the failures of its work it can;
  one that fails or dies is logged once (`queue message failed`), and its record is reported in
  `batchItemFailures`; every other record is acknowledged. A reported
  record, or one whose Lambda died or timed out (at 14 min, its tail given 10 s more), is not
  acknowledged; SQS delivers it again once the queue's visibility timeout, 900 s, Lambda's
  ceiling, has passed, and its event's handler runs again, so each is safe to run twice;
  after `maxReceiveCount`, 3, SQS redrives it to `<queue>-dlq`, which holds every event of the
  queue that failed. A delivery after the work settled
  skips it.
- **Nothing consumes a dead-letter queue.** It keeps the records that failed three deliveries. A
  Run's worker writes `failed` on any outcome but success; one that no worker settles stays active
  ([database.md › Stuck Runs](database.md#stuck-runs)).

`QueueWorker` calls no SQS, so its suite needs none.

## Tests on Docker

The e2e run's floci, and where its harnesses live: [tooling.md › Tests](tooling.md#tests).
`AwsTest` gives each test a stage of its own (`e2e` and eight hex digits), provisions the
inventory's bucket under it (as the e2e stack owns none) and provides a `ConfigProvider` naming
the region, the endpoint and that stage under the settings' names (`kernel/config`); it
publishes the SDK clients too, and the stage's `S3Bucket`. The `s3` suite creates one bucket,
named as a stage is, for its `S3Bucket`. floci, which every tree shares, outlives the run, so
each stage goes with its test: `AwsTest` deletes its emptied bucket, and `createQueue` its
queue, when the test's scope closes, and the `s3` suite its bucket when its block ends.

The e2e never sees a lifecycle rule run, and whether floci enforces the 5 MiB minimum part size
is unchecked. What depends on those is checked on real AWS in the deploy ticket; on floci, the
`s3` suite's part counts (`TotalPartsCount`) prove where an upload cuts its parts.
