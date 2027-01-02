# Database

Everything the app must remember is in one Postgres database: users, their chats, the messages in
them, and the work of answering each message. The api and the workers read and write the same rows
at the same time. This page follows one question of a user through those rows, shows what keeps them
correct when two processes race, and ends with how to change a table.

## The tables

```text
users ──┬─< credentials    the hash of the secret by which a browser is recognised
        ├─< chats ──┬─< messages    what the user and the assistant said
        │           └─< runs        the work of answering one user message
        └─< llm_usages     one billed request to the language model

llm_prices                 the price of a token, one row per model

runs.user_message_id      ──> messages    the question a Run answers
runs.assistant_message_id ──> messages    the reply it wrote, once it is completed
```

A **Run** is one attempt to answer one user message. A retry is a new Run of the same message, so a
message may have several. Nothing stores "the state of a chat": a chat is busy when its newest Run
is still active.

Deleting a chat is one statement, because its messages and Runs are deleted with it by the foreign
keys. `llm_usages` is the deliberate exception: a user who has usages cannot be deleted. Their rows
are what the spending limit adds up, so removing them would give the limit back.

`messages` and `runs` repeat the chat's `user_id`, so a query can filter by owner without a join.
The copy cannot drift: the foreign key covers the pair of chat and owner.

## From a row to a model

Four kinds of file take part. Here they are for a chat:

| File | What it holds |
|---|---|
| [`chat.table.ts`](../../application/core/kernel/data/chat/chat.table.ts) | the columns, keys, checks and indexes |
| [`chat.model.ts`](../../domain/core/chat/chat/chat.model.ts) | the `Chat` class that the business rules read |
| [`chat.repository.ts`](../../application/core/modules/core/chat/infra/data/chat.repository.ts) | the queries: takes and returns `Chat`, never a row |
| [`relations.ts`](../../application/core/kernel/data/relations.ts) | which rows a query can nest, such as a chat's Run |

All tables live together in
[`application/core/kernel/data/`](../../application/core/kernel/data/), because foreign keys cross
modules. Each repository lives in the module that writes its table.

There is no mapper between a row and its model. A model is an Effect `Schema` class that describes
both sides: how a value is stored, and what the code sees. A nullable `title` column is an `Option`
in the code, and a timestamp is a `DateTime`. The repository encodes the model on a write and
decodes the row on a read, so a row the model refuses is never returned.

An *entity* (`.entity.ts`) is a stored shape kept apart from a model. No table needs one: the only
entity describes files in a bucket, which the running app does not use yet.

The app makes every id and timestamp itself, which lets a test control the clock. The database has a
default for `id` alone, so an `INSERT` you write by hand must give `created_at` and `updated_at`.

## What one ask writes

A user sends a message in a chat.
[`AskMessageUseCase`](../../application/core/modules/core/chat/use-cases/ask-message.use-case.ts)
does this, in order:

1. It reads the chat with its newest Run. An active Run refuses the ask with `409`.
2. It checks the user's limits. Nothing has been written so far.
3. In one transaction it inserts the message, then its Run with the status `queued`.
4. After the commit it sends the event `UserMessageCreated`, which holds only ids.
5. It answers `202` with the message and its Run.

A worker receives the event and [`ReplyRunFlow`][flow] continues. It moves the Run to `started` and
has `ReplyToMessageUseCase` call the language model. Then, in one transaction, it stores the reply,
moves the Run to `completed`, and updates the chat if its context was summarised.

[flow]: ../../application/core/modules/core/chat/services/reply-run-flow.ts

## Transactions

Rows that make sense only together are written in one transaction: a message with its Run, a reply
with the Run it completes, a new user with their credential. If any write fails, none is kept.

The code that orders the writes, a use case or a Run's flow, opens the transaction by passing
`transaction.run`, from `DbTransaction`, over the function that holds them. A repository neither
opens one nor takes one as a parameter. Effect carries the open connection with the running code, so
every query made inside joins it.

No call to the outside happens inside a transaction. A reply can take minutes, and it would hold a
database connection for all of them.

## A Run's life

![An ask makes a Run queued. A worker takes it, and it is started; the reply is stored, and it is
completed. The user can cancel it while queued or started. It fails when the event could not be sent
or on an error, and a retry of a failed Run makes a new one](../images/run-states.png)

`queued` and `started` are the active statuses. The other three are final: no move leaves them.
[`RunFlow`](../../application/core/kernel/runs/run-flow.ts) decides when a Run starts, completes and
fails, the same for every kind of Run.
[`RunMover`](../../application/core/modules/core/chat/services/run-mover.ts) writes every move of a
chat's Runs after the insert, the user's Cancel too. The table itself refuses a `failed` Run
with no failure, or a `completed` one with no reply.

## Guards

Two processes can read the same Run and both decide to move it. The app takes no lock, neither in
memory nor by `SELECT … FOR UPDATE`. A lock in memory would not stop a second process, and a row
lock would hold rows while other work runs. Instead, a write states what must still be true, and the
database refuses it otherwise. That condition is a *guard*. There are two kinds.

**An update names the status it read.** A worker starts a Run like this:

```ts
yield* runs.update(RunFactory.moveToStarted(run), { status: [run.status] })
// UPDATE runs SET status = 'started', … WHERE id = … AND status IN ('queued') RETURNING …
```

If the user cancelled the Run in between, no row matches. The statement changes nothing.

![The api and a worker both read the Run as queued. The api's update to cancelled changes one row.
The worker's update to started, which still asks for queued, changes none, so its delivery fails and
the next one skips the ended Run](../images/guard-race.png)

**A unique index allows one active Run per chat.** `runs_chat_id_active_index` covers only the rows
whose status is active. When two asks both find the chat free, the second insert is refused, and its
transaction takes its message back.

The normal check always comes first and gives the user a readable answer, such as `409`. So a guard
fires only when a rival wrote between the check and the write. The loser is treated as a defect, not
as an expected error, and its write leaves nothing behind:

- in the api the request ends with `500`;
- in a worker the queue delivers the event again later. By then the Run has usually ended, and the
  delivery skips it.

An update that lost dies with the text `no row updated of Run <id> (while queued)`. If you see it
every time, the status passed is wrong. If you pass none, `update` still compiles, and the last
writer wins.

Two rules are left without a guard on purpose:

- A limit counts many rows, which no single statement can hold. Parallel asks may pass it by one Run
  each.
- A rename writes the whole chat it has just read, so the last writer wins. The automatic title does
  have a guard, "still untitled", and never replaces a title the user gave.

## The sends

The event is sent after the commit, never inside the transaction. A worker is fast: an event sent
earlier could arrive before the rows exist, or announce rows that were rolled back. The api finishes
the ask even if the browser disconnects, so a closed tab cannot stop it between the two steps.

The queue may refuse the event. The Run's flow then moves the Run to `failed` at once, and the user
sees a failed message they can retry. A lost title event is only logged, and the chat stays
untitled.

The queue may also deliver an event twice. The worker decides by the Run's status:

- On a `queued` Run it answers, and on one that has ended it skips the event.
- On a `started` Run it takes the earlier worker for dead and fails the Run. A dead worker and a
  slow one look the same from the outside, and answering again could bill the user twice.

One gap is accepted. If the process dies between the commit and the send, the event is lost, and
nothing sends it again. Closing it would take an outbox: a table of unsent events, written in the
same transaction. The app does not have one.

## Stuck Runs

A worker that is killed leaves its Run `started`. The queue delivers the event again and the Run is
failed as above. That takes up to 30 seconds for a worker run as a process, and up to 15 minutes for
a Lambda.

Some Runs get no such delivery and stay active:

- the event was lost in the gap above;
- the database was down during all three deliveries, so not even `failed` could be written;
- the event could not be decoded.

After three failed deliveries an event moves to a dead-letter queue, which nothing reads. Nothing
looks for old Runs either, because age alone cannot tell a lost Run from one that waits in a long
queue.

The way out is the user's. While the Run is active, each new ask in the chat gets `409`, and the Run
counts towards the user's limit. Cancelling the Run (`POST /chats/:chatId/runs/:runId/cancel`) or
deleting the chat ends both. The page has no button for either yet, so today this goes through the
api.

A Cancel only writes `cancelled`; it does not call the worker. A worker that is answering reads its
Run every two seconds, and stops the model's call when the Run has ended. It reads once more before
it stores the reply. What the model wrote until then still counts as the user's usage
([ai.md › Each request's usage](ai.md#each-requests-usage)).

## Migrations

The table files are the only description of the schema. The tool `drizzle-kit` compares them with
the last migration and writes the SQL, without a database. Each deploy applies the migrations from
the machine that deploys, `make app-start` included. The apps never migrate when they start.

There is one migration today, `init`. Until a deployed database holds data, it is regenerated on
every change, so the whole schema can be read in one SQL file. To change a table:

1. Edit its `.table.ts`, and the same field in its model. For a new table, follow
   [architecture.md › Add a stored model](architecture.md#add-a-stored-model).
2. Delete the folder `application/core/kernel/data/migrations/`.
3. Run `make migration NAME=init`, which writes `migration.sql` and `snapshot.json`.
4. Run `make migration-check`, which fails if the table files and the migration differ.
5. Run `make reset && make app-start`. This **deletes your local data**. Without the reset the start
   fails with `RewrittenMigrationHistoryError`, as an applied migration must not change.
6. Commit both generated files. The check passes locally without that, but fails in CI.

If two branches both regenerated `init`, their merge has two folders, and `make migration-check`
reports two base snapshots. Repeat steps 2 and 3.

Once a deployed database holds data, this ends: a committed migration is never edited, and each
change adds one with `make migration NAME=<name>`.

## The local database

`make app-start` runs the same cluster definition as a real deploy, inside the local AWS emulator
([aws.md › The local stand-in](aws.md#the-local-stand-in)). Each worktree has its own database.
Its address is `DATABASE_URL` in `.alchemy/app.env`. The address asks for a verified certificate,
but the emulator signs its own, so change `sslmode` to `require` for `psql`.

The e2e tests never touch it: each copies a template database on a cluster of their own.
