# AWS

How the app reaches S3 and SQS, locally and on AWS, and how the resources it needs are described,
created and tested. The code: the kernel's `aws` part (the inventory, the naming rule with the
dead-letter suffix, the e2e's S3 and SQS clients and, in its e2e support, the provisioner),
`packages/aws` (the inventory's types and two sub-entries, `queue` and `s3`, the clients over SQS
and S3) and `runtime/` (the Alchemy stack, its resources, the binding layers the apps run on,
the apps' Lambdas and their processes under `make dev`); the e2e support,
[tooling.md › Tests](tooling.md#tests).

## The local stand-in

`make dev` runs `alchemy dev` on the tree's stage, `<app name>_<tree name>`
([tooling.md › Worktrees](tooling.md#worktrees)), where the e2e stack lives too, with the apps as
processes on this machine; `make deploy` runs `alchemy deploy` on `prod` or `pr-<n>` with the apps
as Lambdas on AWS. The stack picks where the apps run by `APP_COMPUTE`, `host` (this machine) or
`cloud` (the shape the cloud runs them in, Lambdas today): `make dev` passes `host`, `make deploy`
passes `cloud`, and the variable has no default, so an `alchemy dev` or `alchemy deploy` run by
hand names it too; the stage's name picks floci or AWS. Under
`alchemy dev` every AWS resource of the stack has a local provider over floci, the AWS emulator
Alchemy starts once per machine as the container `alchemy-floci` on port 4566, shared by every
tree: the queues, the bucket and the Aurora Serverless v2 cluster with its network, Postgres 18
in a container of floci's own, which the processes reach on the host's 5432 with floci's CA.
The cluster sits in a public VPC without NAT and opens 5432 to any address, as the Lambdas run
outside any VPC; on AWS they verify its certificate against the Lambda runtime's CA bundle, which
`bindDatabase` names in `NODE_EXTRA_CA_CERTS` beside the cluster's address and the database's
name. It never pauses on floci
(0.5 ACU at least) and pauses after five idle minutes on AWS
(`runtime/resources/database.resource.ts`). On a deploy the worker runs as a Lambda per queue
(`runtime/functions/worker/<queue>.function.ts`), which Lambda starts when its queue has a
message. The api runs as a plain Lambda `Function` (`runtime/functions/api.function.ts`) on its
Function URL, which the web's CloudFront fronts.
Not a `WebFunction`: Alchemy's bundle always leaves `@aws-sdk/*` out
(`repos/alchemy/packages/aws/src/Lambda/FunctionBundle.ts:185`), which a Function's Node runtime
provides and a Web Function's runtime does not, by design, so a Web Function api that sends on a
queue dies on load (alchemy-run/alchemy#3753). A Function serves one request at a time, so the
api holds one pool connection per environment, kept across invocations: an api environment alive
keeps the database from pausing. Alchemy serves a Function URL's request on the bare effect, which
runs no pre-response handler, so the api's init runs its routes as a request root, where the
identity's cookie (`HttpApiBuilder.securitySetCookie`, a pre-response handler) reaches its
response. A Lambda takes another's URL in one direction only: Alchemy
refuses the cycle of two URLs on a deploy that creates or replaces both, as a fresh stage does,
when one of them has no `precreate`, as a `WebFunction` has none. The browser reaches the web
and the api on one origin
(`runtime/resources/web.resource.ts`): an `AWS.Website.Router`, one CloudFront distribution whose
edge function sends `/api/*` to the api's Function URL with the prefix taken off
(`/api/health` reaches the api as `/health`), waiting 60 s for its answer, the api Lambda's
timeout, where the Router's origin waits 20 s, and every other path to the web, an
`AWS.Website.EffectUI` attached to it. That site runs effect/ui's `vite build` of `apps/web`,
uploads the client's files to S3, lists each in the edge's key-value store so a request for one,
a `public/` file too, is served from S3, and sends every other path to its server entry on a
Lambda `WebFunction`; the client hydrates the page and calls the api under `/api` on the page's
own origin (`apps/web/shared/api.client.ts`), so the page names no address and the api
answers no CORS. The stack's output `url` is the Router's domain over HTTPS. With `DOMAIN` set
where `make deploy` runs, the Router serves `prod` on `https://<DOMAIN>` and `pr-<n>` on
`https://pr-<n>.<DOMAIN>`, which `url` then names (`AlchemyStage.buildHostName`), the CloudFront
domain still serving too: Alchemy requests the certificate in ACM in `us-east-1`, validates it
and writes the alias records in the account's public Route 53 hosted zone that holds the host,
found by walking its parent domains (`repos/alchemy/packages/aws/src/Website/shared.ts`,
`hostedZoneId`). The deployer needs that zone in the account and nothing more: no certificate
and no zone id.
Alchemy names every resource after the stack, its logical id and the stage
(`app-template-user-message-created-<stage>-<suffix>`), so two trees' stages share none.

Under `make dev` each app runs as a process of its own over the leaves and settings its
environment holds, never a binding: the api and the worker from their entries
`runtime/host/<app>.host.ts` under `bun --watch`, which starts each again on a save of any file it
imports, and the web as Vite's dev server of `apps/web`. The stack starts the api and the worker
as Alchemy's `Command.Dev` (`runtime/resources/host.resource.ts`) and hands each, as variables,
the queues' URLs, the database's address and name with the master user (its secret, read from
floci when the stack plans), floci's address, region and CA, the settings the app's Lambda gets,
and the api's port, the tree's port base ([tooling.md › Worktrees](tooling.md#worktrees)). The
web is `AWS.Website.EffectUI` with no Router (`WebDev` in `runtime/resources/web.resource.ts`),
which under `alchemy dev` starts Vite itself, on `127.0.0.1` at the port past the api's, and
makes nothing in floci; the stack's `url` is its address. A unit fails when another process
holds its port, the web's when the port is taken on `127.0.0.1`: held on every address alone,
Vite moves to the next port, which `url` then names, and held on `::1` alone, `localhost` at the
port can answer from that process, so reach the web by its `url`. `Command.Dev` starts a process
that exited again only at the stack's next run, which a save of a file the stack imports
triggers; the web's dev server, once it exits, starts again only with `make dev` itself, as
Alchemy's local provider of the site's build never learns of the exit and its next run plans no
change, `url` still naming the dead address. `make deploy` starts none of the three, as it runs
the stack with `APP_COMPUTE=cloud`; an `alchemy deploy` run by hand with `APP_COMPUTE=host` would
start no process, yet make the web a site of its own (a bucket, a distribution and a Web
Function), as `AWS.Website.EffectUI`, unlike `Command.Dev`, declares resources outside dev. Under
`make dev`:

- the api serves its routes on `PORT` over the database its `DATABASE_*` settings name (the
  password a `Config.Redacted`, over TLS with the certificate verified against floci's CA in
  `NODE_EXTRA_CA_CERTS`) and the queues at their URLs, with `LOG_LEVEL`;
- the worker runs each queue's `QueueWorker` under `QueueReceiver.poll` on the queue at its URL,
  over the same database and the assistant (`ANTHROPIC_API_KEY`, `LLM_*`), until a receive fails;
- the web is Vite's dev server with effect's plugin, `effect/ui/html/HtmlServerVite`
  (`apps/web/vite.config.ts`): it renders `/` through the plugin's server entry
  (`apps/web/server/main.ts`) into `apps/web/index.html`, serves the client's modules from the
  sources, reloads the open page on a save of any module of the client or the server, the
  server's taken again on the next request, and passes the page's `/api` on to the api's process
  without the prefix, its address in `API_PROXY_URL`, which `WebDev` gives the dev server from
  the api's `url`, as the Router does on a deploy. No Router, domain or https under `make dev`:
  floci's CloudFront edge answers 502 for an origin floci runs itself and keeps only the last
  `Set-Cookie` of a response (alchemy-run/alchemy#4082, #2197). `vite build` runs on a deploy
  alone, in the same `AWS.Website.EffectUI`, attached to the Router (`WebSite`).

A save showed in the open page within half a second, measured in headless Chrome from the write
to the page showing the new text, in the lab `alchemy-move`: the client's entry `app/main.ts` 71
to 450 ms in six runs, save the first after the start, 1.7 s; the health panel, which both sides
import, 135 to 175 ms in three; the server's `layer.ts` 147 to 151 ms in three; each by one reload.
`alchemy dev` plans the stack again on a save of any file the stack loaded, outside
`node_modules` (`repos/alchemy/packages/alchemy/src/Cli/exec.ts`, `runBunDevWatcher`), so the
stack loads no app's code under `make dev`: it takes the settings from `runtime/settings/`, the
migrations folder alone from `@app-template/kernel/data/migrations`, and the Lambdas of
`runtime/resources/cloud.resource.ts` only when it runs them.

The AWS SDK's client reads `AWS_REGION`, `AWS_ENDPOINT_URL` and the credentials. Run by hand
against a stage, the values come from the stage's outputs
(`.alchemy/state/<stack>/<stage>/__stack_output__.json`) and its database's secret:
`bun --env-file=<file> runtime/host/<app>.host.ts`, with `NODE_EXTRA_CA_CERTS` in the shell's own
environment, as Bun reads it before the file.

A stage on floci keeps its state in the root's gitignored `.alchemy/`, as a state file holds
every setting an init read: `make` runs the CLI at the root (`-c runtime/app.stack.ts`), and
the e2e run's setup deploys there too, since the harness keeps the folder in its working directory
whatever its `dotAlchemy` option says. A stage CI deploys to AWS (`prod`, a pull
request's `pr-<n>`, in lower case) keeps it in `AWS.state()`. The stack tells them apart by the
stage's kind, `AlchemyStage.buildKind` of `@app-template/kernel/config`, not by dev mode, as the
CLI's `destroy` and `drift` run a floci stage in live mode. A restart of
floci, or of Docker, loses every resource of every stage while the states keep them: `make dev`
first runs `alchemy drift --repair`, which recreates the lost ones under the same names and
applies the migrations again (13 s after a restart, about 1.5 s on a healthy stage, measured in
the lab `alchemy-move`). floci runs on the image Alchemy pins: Alchemy recreates the shared
container when a run asks for another image (`ALCHEMY_FLOCI_IMAGE`), which wipes every stage
([runtime/CLAUDE.md](../../runtime/CLAUDE.md) says what to check before a run).

| Target | Does |
|---|---|
| `make dev` | `alchemy drift --repair`, then `alchemy dev` on the tree's stage, both with `APP_COMPUTE=host`: deploys what changed, starts the api, the web and the worker as processes, and watches; Ctrl-C stops the watch and the processes, the resources stay. |
| `make reset` | the scripts' `reset`: `alchemy destroy` of the tree's stage, each of its stacks by the file that declares it: the dev stack and the e2e run's database; then of its preview stage's dev stack. floci stays: it holds every tree's stage. |

Credentials never pass through the configuration: a Lambda signs as the role its bindings
grant; floci accepts any. Nor does a secret: at the plan, Alchemy's config hook records every
setting a Lambda's init reads as that Lambda's environment
(`repos/alchemy/packages/alchemy/src/Platform.ts:612-633`), above what `bind({ env })` gives it
(`:703-707`), and a setting missing on the deployer's machine fails the deploy with a
`ConfigError`. The value is `Redacted`, so the Lambda keeps it in an SSM `SecureString`, not in
its plain environment (`separateSecretEnv`, `repos/alchemy/packages/aws/src/Lambda/Function.ts:1976`),
but the stage's state holds it as plain text (below). Anthropic's key is a Secrets Manager
secret instead, `anthropic-api-key`, which the stack creates from the deployer's
`ANTHROPIC_API_KEY` before the worker Lambdas
(`runtime/resources/anthropic.resource.ts`); each reads it once per environment through a
`GetSecretValue` binding, as each Lambda reads the database's master user from the cluster's
secret (`DatabaseUserFromSecret`) into `DATABASE_USER` and `DATABASE_PASSWORD`, the settings a
process reads. Under `make dev` the worker's process takes the key from the tree's `.env`, and
both processes the master user the stack read from floci, as variables. The secret's value is a
prop, and Alchemy writes a `Redacted` prop to the stage's state as plain text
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
| you want a clean slate | `make reset`, then `make dev`: a new database, queues and bucket |

## The inventory

`kernel/aws/resources/resources.ts` lists every bucket and queue as plain data, keyed by an
identifier and carrying its logical `name`. On the stack a resource's logical id is its `name`
and Alchemy builds the physical name, which the bindings hand the processes. In the e2e,
physical names are `ResourceName.build(stage, name)`: `app-template-<stage>-<name>`, so every e2e
test holds its own set.

| Resource | Carries | Provisioned as |
|---|---|---|
| a bucket | its `lifecycle` days | the bucket and its lifecycle rule, which aborts incomplete multipart uploads. |
| a queue | `maxReceiveCount`, `visibilityTimeoutSeconds` | its dead-letter queue first, named by `ResourceName.buildDeadLetter` from the physical name (`app-template-<stage>-<name>-dlq`), then the queue with a `RedrivePolicy` to it. A queue definition in a module's `infrastructure/` reads its `name` from here, so the two cannot disagree. |

`make dev` declares the inventory on the stack (`runtime/resources/queue.resource.ts`,
`runtime/resources/s3.resource.ts`), each queue with its dead-letter queue; the e2e tests create
each test's stage with `provision(resources, stage)` from the e2e support of
`kernel/aws`, in milliseconds and on floci: the provisioner names each resource by
`ResourceName.build`. It creates the buckets and the queues, without the lifecycle rules
(none would run in a test's life), and is idempotent: `CreateBucket` on a bucket the account holds and
`CreateQueue` on an identical queue both succeed. `CreateQueue` compares a repeated
`RedrivePolicy` as a string, so its JSON is built with a fixed key order. A queue whose
`maxReceiveCount` changed in the inventory fails with `QueueNameExists`, because SQS never updates
on create; the stack updates the queue in place. A queue whose `name` changed is a new logical
id, as SQS renames none: the next `make dev` creates the new queue and its dead-letter queue and
deletes the old two with the messages they held; an e2e stage is new on every e2e run.

### Adding a resource

1. Add the entry to `resources.ts`; a queue's dead-letter queue is derived, not listed.
2. For a queue, add its event and `<Event>Queue` in
   `application/<module>/infrastructure/<event>.queue.ts`, its definition reading `name` from the
   entry, its layer in the api's `ApiQueues`, and its row in the worker's handlers
   (`apps/worker/layer.ts`), which typecheck asks for. A bucket's
   entry alone reaches no code: a module that stores files adds its client
   ([architecture.md › Add a store's client](architecture.md#add-a-stores-client)).
   Code that names a missing entry fails typecheck.
3. `make dev` creates it locally.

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
decodes each body by it. A module declares an `<Event>Queue` per event, which reads its queue's URL
from `<NAME>_QUEUE_URL` (`QueueUrl.buildKey`): the stack binds each URL into the api Lambda's
environment with the send's IAM (`bindQueueSends`), hands it to an app run as a process of its own,
and the e2e creates a queue of the test's own per name (`layerQueueUrlsTest`).
`EventQueue` is the base of one event's queue,
`class <Event>Queue extends EventQueue<<Event>Queue>()(key, { name, schema })`: its `send` puts the
event on the queue over the `SQSService` in context, at the URL its `<NAME>_QUEUE_URL` holds, and
logs a refused send as `event not queued` under the queue's name and the event's fields; its
static `queue` is the definition `QueueWorker.make` decodes the queue's records by.

- **SQS invokes the worker.** Each queue has its Lambda (`createWorkerFunction` in
  `runtime/functions/worker/worker.init.ts`), whose init builds the worker's services once per
  environment and subscribes the queue's `QueueWorker` (`queueWorkers` in `apps/worker/layer.ts`)
  through an event source mapping of one message per invocation (`SQS.consumeQueueMessages`,
  `batchSize: 1`), as a timeout retries the whole batch; the mapping reports batch item failures
  (`ReportBatchItemFailures`, Alchemy's default for SQS), so SQS deletes the message once the
  invocation succeeds and does not list it in `batchItemFailures`. One Lambda per queue, as one
  consuming several hands every batch to its first listener. A Lambda's id and init come from one
  worker, the id its queue with `-worker`, so a queue of the inventory with no Lambda, or with
  another queue's, fails typecheck (`WorkerFunctions` in
  `runtime/functions/worker/worker.function.ts`). The Lambda opens a database pool per
  invocation, so a frozen environment keeps no socket. Where no event source invokes it, a
  process feeds a worker by `QueueReceiver.poll` (`packages/aws/queue`), the queue given by URL,
  which receives 1 s at a time and deletes as the event source does, every message of the batch
  but those `consume` reports failed; the e2e's `WorkerTest` runs it on each queue of the test's
  stage, and `runtime/host/worker.host.ts` on each queue at its URL
  (`StageQueueReceiver.pollUrl`).
- **The work's record keeps a queue message's work to one.** A queue's handler reads the record of
  its work (the Run and the chat's title, through `ReplyChatService` and `TitleChatService`, which
  report one settled, started or gone as a typed error) and skips work already settled; it ends its
  own work on any outcome but success, an interrupt included
  ([database.md › Stuck Runs](database.md#stuck-runs)). A body that does not decode is logged and
  reported failed, unrun, so its third delivery leaves it in the dead-letter queue.
- **Delivery is at-least-once:** the reply fails a Run it finds started, as the worker that
  started it died, so a copy delivered while the first is still handled fails a live Run, a rare
  case accepted; of two delivered at the same instant, the one that loses its start's write dies
  and fails nothing.
- **A failed record returns to the queue.** A queue's `QueueWorker` lists its handlers by id
  (`QueueWorker.make(<Event>, { <id>: <handler> })`), which run concurrently on each record, their
  logs annotated `queue=<name>` and `handler=<id>`. A handler settles the failures of its work it
  can; one that fails or dies is logged once (`queue message failed`) while the others run on, and
  its record is reported in `batchItemFailures`; every other record is acknowledged. A reported
  record, or one whose Lambda died or timed out (at 14 min, its tail given 10 s more), is not
  acknowledged; SQS delivers it again once the queue's visibility timeout, 900 s, Lambda's
  ceiling, has passed, and every handler of its queue runs again, so each is safe to run twice;
  after `maxReceiveCount`, 3, SQS redrives it to `<queue>-dlq`. A delivery after the work settled
  skips it.
- **Nothing consumes a dead-letter queue.** It keeps the records that failed three deliveries. A
  Run's worker writes `failed` on any outcome but success; one that no worker settles stays active
  ([database.md › Stuck Runs](database.md#stuck-runs)).

`QueueWorker` calls no SQS, so its suite needs none.

## Tests on Docker

The e2e run's floci, and where its harnesses live: [tooling.md › Tests](tooling.md#tests).
`AwsTest` gives each test a stage of its own (`e2e` and eight hex digits),
provisions the inventory's bucket and queues under it (the bucket too, as the e2e stack owns
none) and provides a `ConfigProvider` naming the region, the endpoint and that stage under the
settings' names (`kernel/config`); it publishes the SDK clients too, and the stage's
`S3Bucket`. The `s3` suite
creates one bucket, named as a stage is, for its `S3Bucket`. floci, which every tree shares,
outlives the run, so each stage goes with its test: `AwsTest` deletes its queues and its emptied
bucket when the test's scope closes, and the `s3` suite its bucket when its block ends.

The e2e never sees a lifecycle rule run, and whether floci enforces the 5 MiB minimum part size
is unchecked. What depends on those is checked on real AWS in the deploy ticket; on floci, the
`s3` suite's part counts (`TotalPartsCount`) prove where an upload cuts its parts.
