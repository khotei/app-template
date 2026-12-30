# AWS

The app keeps its records in a Postgres database and hands slow work to queues. This page says which
AWS resources those are, how they run on your machine, how a message travels through a queue, and
how the same code gets to a real account. Nobody has deployed it to real AWS yet: what this page
says of a deploy is read from the code.

```text
apps/web ──HTTP──▶ apps/server ──rows──▶ Aurora Postgres ◀──rows── apps/workers ──▶ Anthropic
                        │                                               ▲
                        │ sends UserMessageCreated                      │ delivers it
                        ▼                                               │
                  SQS user-message-created ─────────────────────────────┘
                        │ after three failed deliveries
                        ▼
                  SQS user-message-created-dlq   (nothing reads it)
```

## The resources

All of them are declared in one file, [`runtime/app.stack.ts`](../../runtime/app.stack.ts), with
Alchemy. Alchemy is infrastructure as code in TypeScript: the file says what must exist, and a
command creates, changes or deletes resources until that is true. The stack declares:

- one Aurora Postgres cluster with its network and the secret that holds its password;
- three SQS queues, each with a dead-letter queue, which takes the messages that keep failing;
- the api, the workers and the web, in the form the start mode asks for.

A stage is one full copy of the stack under its own name: your main tree has one, each git worktree
another, and `prod` would be one more. Two stages never share a queue or a database.

## The local stand-in

On your machine AWS is played by floci, an emulator that Alchemy starts in Docker as the container
`alchemy-floci` on port 4566. It runs a real Postgres, answers the SQS API and can run Lambdas. One
container serves every worktree, so removing it wipes the stages of all of them.

`make app-start` first repairs the stage, then deploys what changed and keeps watching. floci loses
everything when it restarts, but Alchemy remembers in `.alchemy/` what it had created. The repair
makes the lost resources again; the data in them is gone.

The database and the queues are the same in every mode, so switching keeps your data. `MODE` only
decides which apps start, and how:

| `MODE` | The apps | Use it to |
|---|---|---|
| `dev`, the default | Bun processes, restarted on a save | write code |
| `local` | nothing, the page included: you start each by hand | attach a debugger, start one app alone |
| `stack` | the api and the workers as Lambdas inside floci | check the Lambda form of the code |

In `dev` and `local` the stack writes the addresses it created to `.alchemy/app.env`: the database's
URL with its password, the queues' URLs, the ports. An app you start by hand reads that file; in
`dev` the stack hands its processes the same values. Both read your `.env`. [tooling.md › Run and
debug](tooling.md#run-and-debug) has the commands of each mode.

A Lambda ([`runtime/apps/`](../../runtime/apps/)) gets the same addresses from Alchemy's bindings: a
binding grants it access to one resource and tells it where that is. A process keeps one database
pool for its life, a Lambda opens one per invocation. AWS freezes an idle Lambda, and an open
connection would keep the database from pausing.

Three local behaviours surprise people:

- Open the page at `localhost`, not `127.0.0.1`. The api answers only the page's own origin, and to
  a browser those are two different ones.
- In `stack` mode the page cannot reach the api. floci answers the browser's CORS check itself,
  without the headers the browser needs, and the api's Lambda sends none, as on a deploy it shares
  the page's address. Call the api with `curl` there.
- A Lambda's logs are not in the terminal. They go to floci's CloudWatch Logs, in the group
  `/aws/lambda/<function name>`; the stack prints the workers' function names as `apps.workers`.

## Queues

A reply takes from seconds to minutes, too long to hold an HTTP request open. So the api only stores
the question and sends a message; the workers do the rest. A message is an event that carries ids
and never the user's text. Each kind of event has a queue of its own:

| Queue | Sent when the user | Hidden after a delivery |
|---|---|---|
| `user-message-created` | asks a question | 15 minutes |
| `message-retried` | retries a failed question | 15 minutes |
| `chat-initialized` | creates a chat with no title | 2 minutes |

One question travels like this:

1. The api commits the user's message together with its Run, the record of the work of answering it.
2. Only then it sends `UserMessageCreated` with the Run's id. If SQS refuses the message, the api
   marks the Run `failed` at once, so the user can retry and the chat is not stuck.
3. A worker receives the message, and SQS hides it from other receivers meanwhile.
4. The handler in [`application/core/queues/chat/`](../../application/core/queues/chat/) starts the
   Run, asks the language model and stores the reply. Then the message is deleted.

![An event waits in the queue, then is hidden while a worker is on it, and is deleted when the
handler ends. If the handler crashed or the worker died it waits again, and after three deliveries
it moves to the dead-letter queue](../images/queue.png)

A failed reply is not a failed message. If the language model refuses, the handler marks the Run
`failed` and finishes normally, the message is deleted, and another attempt is the user's choice
([ai.md](ai.md)). SQS delivers a message again only when the handler crashed, the body could not be
read, or the worker disappeared. It comes back once its hidden time is over. After three failed
deliveries SQS moves it to the dead-letter queue, where it waits for a person.

SQS may also deliver a message twice, so each handler first reads the stored state. It skips a Run
that has ended and a chat that has a title. A Run found `started` it marks `failed`, because nobody
can tell a dead worker's Run from a slow one's. A rare double delivery can therefore fail a reply
that was still being written; that was preferred to a Run that stays active for ever
([database.md › Stuck Runs](database.md#stuck-runs)).

On AWS and in `stack` mode each queue has its own Lambda, which SQS invokes with one message at a
time. The Lambda is stopped a minute before the message would reappear, so a reply has at most 14
minutes. In `dev` and `local` one process polls all the queues
([`queue-poll.ts`](../../application/core/packages/aws/queue/queue-poll.ts)). It hides a batch for
only 30 seconds and renews that while it works. When a save restarts the process, a message it
dropped comes back within 30 seconds instead of 15 minutes.

[`app.queues.ts`](../../application/core/queues/app.queues.ts) lists every queue once with its
handler. The api's senders, the pollers, the Lambdas and the queues in the stack all derive from
that list, and a queue without a handler does not compile.

## Adding a resource

To add a queue:

1. Declare the event and its queue in the module's `infra/queues/`, as
   [chat does](../../application/core/modules/core/chat/infra/queues/), and export both.
2. For a module's first queue, add the entry `<module>/queues` to `imports` and `exports` in
   [`application/core/package.json`](../../application/core/package.json).
3. Write the handler in `application/core/queues/<module>/`.
4. Add the queue, its handler and the services the handler needs to `app.queues.ts`.
5. Yield the queue's class in the service that sends, and call `send` after the commit.
6. Run `make app-start`, which creates the queue, its dead-letter queue and, in `stack`, a Lambda.

Renaming a queue makes a new one and deletes the old one with its messages.

To add a bucket or another resource, declare it in [`runtime/resources/`](../../runtime/resources/)
and yield it in `Resources` of `app.stack.ts`. Give a bucket a lifecycle rule that aborts incomplete
uploads, for those a crash leaves behind. Then the code needs a client: [architecture.md › Add
a database, bucket or queue client](architecture.md#add-a-database-bucket-or-queue-client).

## Files

The code to store files exists, but no app uses it yet and the stack declares no bucket.
[`FileRepository`](../../application/core/kernel/data/file/file.repository.ts) keeps a file's bytes
in S3 and returns a signed URL that lets a browser read them for five minutes. Two things to know
before you wire it:

- S3 takes no part in a database transaction. Store the bytes before the row that points at them,
  and delete them after the row is gone.
- A signed URL works only on the host it was signed for. An api process signs for `localhost`, which
  the browser reaches; one inside a container would sign for a host the browser cannot reach.

## Getting to a real account

A deploy runs the same stack against AWS, with the apps as Lambdas. Three things change. The web and
the api share one CloudFront address, the api under `/api`. The database pauses after five idle
minutes, and the next request waits, for at most 45 seconds, while it wakes. Alchemy keeps its state
in the account, with the secrets in it encrypted, where the local `.alchemy/` holds them in clear.

Before the first deploy, read [item 9 of the roadmap](../roadmap.md#9-aws-deployment). It lists what
is not safe yet, first of all that CloudFront may give one user's answer to another.

1. In `.env` set the names [`.env.example`](../../.env.example) lists under "Yours".
2. Run `make app-deploy STAGE=prod`, or `STAGE=pr-<n>` for a pull request. It shows a plan and asks;
   `YES=1` approves it unasked.

The deploy copies the key and the limits from your `.env` to the Lambdas, encrypted, so a changed
value needs another deploy. No CI workflow deploys, and no `make` target removes a deployed stage:
`make reset` refuses `prod` and `pr-<n>`.

## When the stand fails

`make reset`, then `make app-start`, gives you a clean stage and fixes most of these. It deletes
this tree's local data and touches no other tree's.

| Symptom | Cause | Fix |
|---|---|---|
| fails while starting floci | Docker is not running | start Docker, run it again |
| the api's or the web's port is taken | another start still runs, or shares `PORT_BASE` | stop it, or change `PORT_BASE` in `.env` |
| `no .alchemy/app.env loaded`, or Vite names the file | the stage never ran, was reset, or ran in `stack` mode | `make app-start MODE=local` |
| a deploy fails midway | an error in the code or the stack | fix and save; the watcher tries again |
| exits with code 3 after the repair, every time | an earlier start was stopped midway | `make reset` |
| `password authentication failed for user "app"` | the secret changed after the database was made | `make reset` |
| `InvalidVpcID.NotFound` in the repair | floci restarted and lost the network | `make reset` |
| `make test-e2e`, `make check` or a push hangs | floci restarted, perhaps for lack of memory | stop it, `make reset`, run it again |

If memory runs out, too many worktrees may have a stage up: `make worktree-remove` removes one.
