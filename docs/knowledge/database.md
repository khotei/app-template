# Database

How the app stores its records in Postgres: where the tables are declared, how a row becomes a
domain model, how the schema changes, and how tests get a database. The code:
`@app-template/core-packages/db`, which knows no table (the client factory `DbClient.make`,
`DbTransaction`, the shared columns and the query helpers); `DatabaseClient.layerClientFromUrl` on
`DATABASE_URL` in an app's `layerProcess` (`apps/<app>/<app>.layer.ts`),
`DatabaseClient.layerClientFromAurora`,
Alchemy's `SQL.PostgresLayer` over `RDS.Connect`, in a Lambda's init; the data layer,
`application/core/kernel/data/` (the client `DatabaseClient`, made by `DbClient.make(relations)`
over the `PgClient` in the context, the tables and the migrations); a module's repositories over
them; and its models, each the codec of its own row. Drizzle runs on `@effect/sql-pg` and is reached
only through Effect: every query is an `Effect`, never a promise.

## Schema and entity files

The data layer, `application/core/kernel/data/<topic>/`, declares each table in `<name>.table.ts`,
with its columns' schema `<Name>Columns` (`createSelectSchema(<table>)`) where a repository types a
read's row by it. No table has an entity: the repositories speak their modules' models, chat's
keeping the shape of a read's row in their own file; the bucket's entity is
`application/core/kernel/data/file/file.entity.ts`. What each may import:
[application/core/kernel/CLAUDE.md](../../application/core/kernel/CLAUDE.md), and for a module's
`infra/data/`, [application/core/modules/CLAUDE.md](../../application/core/modules/CLAUDE.md). The
tables form a DAG, so a read's row nests a neighbour's `<Name>Columns` from the table file without a
cycle: a chat's and a message's nest `RunColumns`. A Run nests nothing, so its row is `RunColumns`
itself and its messages are the ids it holds. The tables are the one declaration of the schema: the
migrations are generated from them.

- **Names.** A table is declared with `snakeCase.table` from `drizzle-orm/pg-core`, so the
  `camelCase` keys in code (`createdAt`) become `snake_case` columns (`created_at`) with no name
  spelled twice.
- **Shared columns** come from `@app-template/core-packages/db`: `id()`, a `uuid` primary key with
  `DEFAULT uuidv7()`, and `createdAt()` and `updatedAt()`, `timestamptz` columns with no default
  and no `$onUpdate`. A model's insert and update variants make every id and every timestamp
  from the app's clock ([Entities and models](#entities-and-models)), so `TestClock` holds and
  the database's clock is never read; the `uuidv7()` default serves only
  hand-written SQL, and needs Postgres 18 or later.
- **Enums and checks state the data layer's own values.** An enum takes its values from a tuple
  the table exports (`runStatuses = ['queued', …] as const`, then
  `pgEnum('run_status', runStatuses)`), and a check declares its own pattern or limit
  beside the table (`credentials_hash_check` the lower-case hex SHA-256 a credential's hash is;
  `chats_title_check` a non-empty title with no space at either end; `messages_text_check` a
  text that is not spaces alone), so a row written by hand cannot break the rule it states. A model
  that holds the value declares it again on its side and checks the rule there too, often with
  more, never importing the table's
  ([one-source-per-fact](../../.claude/rules/principles/simplicity.md#one-source-per-fact)). A
  credential has no model, and its hash's form is stated twice all the same, by the table's check
  and by `UserSecretHash` in user's domain, as a domain imports no kernel. drizzle-kit inlines the
  values into the DDL, so a changed literal, pattern or limit changes the schema, and
  `make migration-check` fails until a migration exists.
- **A check holds a business rule, not the model's form.** Each repository of `chats`,
  `messages`, `runs`, `llm_prices` and `llm_usages` encodes the row it writes through
  `SchemaRowCodec`, which runs the model's schema, and each read decodes by it; what that schema
  holds of a value's form takes no check. So `chats_title_check` and `messages_text_check` trim
  spaces only: `chats_title_check` caps no length, where `ChatTitle` trims every whitespace and caps
  the length, and `messages_text_check` lets through a text of tabs or line breaks alone, which
  `Message`'s text refuses as blank. A `jsonb` column
  (`chats.compacted`, `runs.failure`, `runs.usage`) has none
  ([invariant-held-by-the-database](../../.claude/rules/data/tables.md#invariant-held-by-the-database)).
  A row written past them can hold what a read then refuses. A `model` column is text in
  the model too, so a row of a model the app never called reads back; the closed `LlmModel` is
  checked above the repositories, by the meter's decode and the price page's list.
  Constraints and indexes are named as `application/core/kernel/CLAUDE.md` says
  (`runs_chat_id_active_index`).
- **A rule across rows is a partial unique index.** `runs_chat_id_active_index` allows one
  active Run per chat; its predicate reads the active statuses from `activeRunStatuses`, exported
  from `run.table.ts` beside the table.
- **An index over columns that hold no null ascends, whatever order its query asks.** Postgres
  can read it backward for `ORDER BY … DESC`: `chats_user_id_id_unique` serves a page of a user's
  chats, the newest first, from its bound on the id, though for a user who holds a large share of
  all chats the planner may walk `chats_pkey` backward instead. A unique constraint takes no `desc`
  at all. Over a column that may be null a descending index states its null order: Drizzle's `desc()`
  indexes nulls last while Postgres's `ORDER BY … DESC` sorts them first, so it is
  `.desc().nullsFirst()`.
- **Foreign keys say what a delete does.** `credentials`, `chats`, `messages` and `runs` cascade
  from their parent, so a chat's delete is one statement. A key with no delete action is deliberate:
  a row a limit sums refuses its parent's delete, as a cascade would drop it and so reset the
  limit. A Run names its user message and its reply each by a pair with `chat_id` over
  `messages (id, chat_id)` (`runs_user_message_id_chat_id_fk`,
  `runs_assistant_message_id_chat_id_fk`), so each can only be a message of the Run's chat. The
  cascade never reaches S3: a flow that stores bytes beside a row deletes them itself.
- **A message and a Run store their chat's owner.** `messages.user_id` and `runs.user_id` repeat
  `chats.user_id`, so a user's read filters the row itself (`{ id, userId }`), as a chat's does,
  with no relation to its chat. The insert writes it once: an ask takes it from the chat it was
  given, a retry from the failed Run, a reply from the Run it started. The key that names the
  chat holds the copy: the pair `(chat_id, user_id)` over `chats (id, user_id)`, whose key
  `chats_user_id_id_unique` holds the two the other way round, as a foreign key allows
  (`messages_chat_id_user_id_fk`, `runs_chat_id_user_id_fk`), in place of a key on `chat_id`
  alone and cascading as it did, so the database refuses a row whose owner is not its chat's.
- **A link lives in one foreign key, never in an array beside it.** Postgres cannot hold a
  foreign key on array elements, so a copy would drift: a message's Runs are the rows whose
  `runs.user_message_id` names it, and `messages` keeps no list of them.

## Entities and models

The modules' repositories speak their models, and keep the row on their side of the
crossing: an insert takes a whole record of its model less what only a read fills (`RunInsert`,
`MessageInsert`, `ChatInsert`, `UserInsert`, `LlmUsageInsert`, `LlmPriceInsert`, each an `InsertOf`
its model), its id and times already on it, or a list of them, and answers what it was handed. A
read takes a where typed over the model's fields (`ChatWhere`, `RunWhere`, `MessagesWhere`,
`LlmUsagesWhere`), or over what the model is found by (`UserWhere`, a user's credential),
and the caller passes the rules it reads by (a count's statuses, a read's order); it encodes the
where, and decodes its rows into the model, a chat's and a message's nesting their Run, whose row
nests nothing. Where a read's shape is not the model's encoded side, the repository's file holds the
function from the one to the other: a message's Run comes from two relations, the newest that
answers a user's message and the one that wrote an assistant's, so `toRow` in
`message.repository.ts` keeps the one its author has and the repository maps every read through it
before the decode.

A model is the codec of its own row: a `Model.Class` that declares each stored value as its row
holds it, a nullable column as `Schema.OptionFromNullOr(…)` and a timestamp as a `Date`
(`Model.DateTimeInsertFromDate`, `Model.DateTimeUpdateFromDate`), so its encoded side is its row
and its type side is what the rules read. No mapper sits between them: the repository codes a row
through the statics of `SchemaRowCodec` (`@app-template/packages/schema`), which take the model: a
read's through `decodeOne` or `decodeMany`, a write's through `encodeInsert` or `makeUpdate` over
its variant
([storage-crossed-in-one-place](../../.claude/rules/data/models.md#storage-crossed-in-one-place)). A
read decodes the row with the model in the read's shape, whose nested models decode their own
rows. A write encodes a variant: `insert` holds the id and both times, `update` the fields an
update may set and moves `updatedAt`, and neither holds a nested record, which is a field of the
select variant alone ([effect-model-variants](../../.claude/rules/data/models.md#effect-model-variants)).
A repository takes the model itself, whole, as its factory makes it, a new one with the id and times
that factory generates, and an insert or an update takes one or a list:

```ts
const created = yield* ChatFactory.buildChat({ title: Option.none(), userId }) // a new id and times
const chat = yield* chats.insert(created)
yield* chats.insert([first, second]) // one statement
const named = yield* ChatFactory.buildChat({ ...chat, title: Option.some(title) }) // the chat's own
const renamed = yield* chats.update(named)
yield* runs.update(started, { status: ['queued'] }) // while its row is still queued
yield* chats.update([first, second]) // one statement a chat, in the caller's transaction if any
yield* runs.update([
  { run: failed, where: { status: ['started'] } }, // each while its own row is as its where says
  { run: started, where: { status: ['queued'] } }, // tried after a miss too: the update dies once
])
```

- A model's encoded side is the row of its one table. A second stored form of a model brings
  back a mapper of its own, which lays the model's schemas over that form's columns.
- A repository encodes the model it is handed by `encodeInsert`, so a column the model lacks fails
  typecheck at Drizzle's `values`, but for one that is nullable or has a default in the database; a
  read drops it. A value whose types are the row's own (brands, literals) is passed as is:
  `UserRepository.insertCredential` takes the credential `{ hash, kind, userId }` with no codec, as
  no model declares its row, its caller setting `userId` from the user it stored; it takes one, no
  list, and answers nothing, as a span keeps what its effect answers and a hash belongs in none.
- A `jsonb` column carries its shape's type (`jsonb().$type<RunFailure>()`), declared beside the
  table, as a schema where the row's columns schema reads it, so the row Drizzle returns fits the
  model's.

## Relations

The data layer declares the relations once, with `defineRelations` over each table a relational
query reads or nests, and `DatabaseClient`
is built with them (`PgDrizzle.make({ relations })`), so `db.query.<table>` is typed. A relation
names its columns (`from`, `to`), may narrow the join by a `where`, and holds no order: a query
states it with `orderBy`. A relational query returns nested rows, which a
repository decodes into the model that nests them:

```ts
const run = { orderBy: EntityOrder.latest }
const rows = yield* db.query.chats.findMany({ with: { run } })
// rows: [{ id, userId, …, run: { id, chatId, status, … } | null }]
```

A repository whose model nests a relation reads its rows `with` the top-level relations it nests,
in one relational query, and never a nested `with`: `Chat.run` and `Message.run` are model
fields another table holds, read and never written by their own writes. A `one` relation over
many rows (a chat's Runs) is ordered by the read, as above, since a relation holds no order and
renders `limit 1`. A relational query aliases its table, so its `where` is the filter object, which
the query renders on that alias, never a condition built on the `chats` constant.

## Repositories

A repository is a `Layer` over `DatabaseClient` in its record's `.repository.ts` (its verbs:
[verb-marks-the-kind-of-work](../../.claude/rules/principles/names.md#verb-marks-the-kind-of-work)),
in the `infra/data/` of the module that writes its table (user's `UserRepository`), or in
`application/core/kernel/data/file/`, `FileRepository` over the bucket's objects ([aws.md ›
Files](aws.md#files)). The bucket's speaks entities: it takes a `FileEntityInsert` and a
`FileEntityWhere` and returns `FileEntity`. The others speak their models, as
[above](#entities-and-models), and a module's service or use case calls one directly, with no port
in front: a `getOne` answers the model or fails the record's not-found by its key
(`ChatNotFoundError { id }`; `UserNotFoundError` holds none, its key being the hash of a secret),
and a write of a model answers what it wrote (an insert what it was handed, a Run's update the Run
it stored, a chat's and a price's the record with its new `updatedAt`). Rows of several tables that
commit together are a method each, which their use case commits in one transaction
([Transactions](#transactions)), as `RegisterUserUseCase` does a user and its credential
([write-opens-no-transaction](../../.claude/rules/data/repositories.md#write-opens-no-transaction)).
Every method ends with `DbQuery.orDie` from `@app-template/core-packages/db`, but an `update` of one
record or a list, whose statements each do and which ends with `DbUpdate.orDieNotUpdated`.

The models are the codecs on either side: a write encodes the model into the row, the set takes
its fields from that row, and a read decodes the rows into models; a mapping failure, a value a
variant refuses included, dies as a `Schema.SchemaError`, whose message is the issue's text, so no
caller settles it.

A `where` has two forms, one on each side of the crossing. What a caller hands a service or a
repository is model values alone: a branded id, an `Option` for a field that may
be null (`{ id, title: Option.none() }` is a chat still untitled), a list for one of several
(`status: activeRunStatuses`). It is a plain type whose key is a required field, or a union where
one of two keys serves (`LlmUsageSumWhere`), and so is the owner on a type only a call on a user's
behalf takes (a `Pick` of the model's key and owner, `ChatWhere`'s `Pick<Chat, 'id' | 'userId'>`); a
narrowing a caller may leave out is an absent key, never an `Option` nor an `undefined`
([absence-spelled-by-its-kind](../../.claude/rules/effect/schemas.md#absence-spelled-by-its-kind)).
What reaches Drizzle is its filter object, which `Where.encode(where)` of
`@app-template/kernel/data` makes of that where, inside the repository: an `Option` of none becomes
`{ isNull: true }`, of some its value, a list `{ in: […] }`, a range (`WhereRange`, `{ from, to }`)
its bounds `{ gte, lte }` with either left out, a `DateTime` a `Date`, a range's bound too, any
other value stays itself (`db.query.chats.findMany({ where: Where.encode(where) })`); a field a
caller asks any of those three ways is typed `WhereValue<T>`. Every field of the value becomes a
condition, so a caller writes its where as a literal of the type's fields, which the compiler
checks, and never hands a record whole. So a where's operators appear in that one function, never in
a service, a handler or a use case, and no code above the data folder calls it. Neither an
`undefined` field, which `exactOptionalPropertyTypes` ([tooling.md ›
TypeScript](tooling.md#typescript)) refuses at `make typecheck`, nor an empty where has a rule:
Drizzle throws on the first, and the repository's key refuses the second.

A read that nests a relation or filters on one is a relational query (`db.query.<table>.findFirst`
and `findMany`), and so is a read that takes its order from its caller: its options are
`SelectOptionsOf<'<table>'>` of `@app-template/kernel/data`, picked from Drizzle's
`DBQueryConfig` as `orderBy` alone, beside which a read may add a `limit` of its own, as usage's
`select` requires; a key that picks columns or relations would change the row it returns
([repository-question-is-a-where](../../.claude/rules/data/repositories.md#repository-question-is-a-where));
a read of one table with neither goes through the core builder
(`db.select().from(<table>)`), and so do the writes
(`db.insert`, `db.update`, `db.delete`). In user's repository a relational read of at
most one row is a `findFirst`, which emits the `limit 1` itself, even where a key makes the row
unique, so the query states its intent; `Option.fromUndefinedOr` turns the `undefined` of none into
`Option.none()`, which `decodeOne` takes as it takes a row.
Chat's and usage's read one row as the head (`Arr.head`) of their many, read with `limit: 1` and
decoded into the model, and so does a core-builder read of one row. A filter on a relation
(`{ credentials: { kind, hash } }`) renders as `exists (…)`.

The where types of chat's and usage's repositories are model types
declared in the repository's file: a `<Model>Where` that names one record by its id, with its user
and, below a chat, its chat required; a `<Model>UpdateWhere` that holds only what the row must still
hold (a Run's statuses, a chat's title), as the record handed to the update names its own row; and a
`<Models>Where` for a read of many or a count, keyed by the user. A price is named by its model
(`LlmPriceWhere`), the refresh reads them all with no where, and a sum of usages is keyed by the
user or, for every user's, by the time they start from (`LlmUsageSumWhere`).
No repository lists the columns an update may write: an update sets the row the model's update
variant encodes, its id dropped (`Struct.omit(row, ['id'])`), so a chat's writes its title and its
context, a price's its four token prices and a Run's its status with the columns that status fills,
each with `updatedAt`; the repositories' integration tests prove the columns written.
A user is found by the credential they hold (`UserWhere`, keyed by the relation's name).
A relational query takes the filter object as it
is, and a core-builder statement as `DbFilter.encode(<table>, filter)`, which renders the same
object as that statement's condition. There a filter that names nothing matches no row
(`` sql`false` ``), so no write goes without its `WHERE`; the key each `where` type requires
keeps a read from one.
A column that is null is matched by `{ isNull: true }`: Drizzle throws on a `null` in a filter,
as on an `undefined`.

## Guards

A rule that two writers could break between a read and a write is held by the database, in the
statement that writes. The caller checks the rule first, so a write the guard refuses only lost
a race: every repository's `insert`, `update` and `delete` dies when Postgres refuses it, and an
update or a delete also when it touches no row. A write whose `RETURNING` holds only the id fails
on an empty list by `Effect.filterOrFail` on `Arr.isReadonlyArrayNonEmpty`; an update that answers
its whole row decodes the first and fails on none by `Effect.fromOption`. An update dies, through
`DbUpdate.orDieNotUpdated`, of its repository's `<Models>NotUpdatedError`, which names each record
it missed and the `where` it was under, a delete of a `NoSuchElementError`:

- **Insert under a partial unique index.** `RunRepository.insert` is a plain insert, so a second
  active Run in a chat fails on the index and dies. `AskMessageUseCase.ask` reads the chat with
  its newest Run and refuses a chat whose Run is active
  (the ask's check, `RunActiveError` naming that Run, 409);
  of two asks that both read none at once, the second's Run insert, its last write, dies on the
  index, rolled back whole with its message: a lost race of that narrow window responds
  with
  500.
- **Update under a `where`.** `RunRepository.update(run, where?)` writes the Run a factory made
  of the Run as read, `updatedAt` moved to now, `WHERE id = … AND status IN (…)`: the id is the
  Run's own, and each caller passes the status it was read in
  (`runs.update(started, { status: [queued.status] })`). No type asks for that `where`:
  `RunMover`'s own cases hold that it is passed. The update
  answers the Run as stored, the row the statement returns decoded as its variant. So a write
  whose expected status another worker has left, or whose Run is gone, changes nothing and dies,
  in the repository. The reply reads its Run again before either end of it: one finished meanwhile
  it leaves as the other writer left it, and only a write between that read and its own makes it
  die. A Run's completion writes the assistant's message, then moves the Run to `completed` naming
  it, in one transaction, so a lost race keeps no reply.
- **A message is never changed.** `MessageRepository` has no `update`: a user's message is
  finished when the user asks, an assistant's when its Run writes it. The Run names its reply:
  `runs_assistant_message_id_check` holds that a Run names one exactly when it is `completed`, and
  `runs_assistant_message_id_unique` that a reply belongs to one Run. The key sits on `runs`, so
  `messages` names no Run and the two tables never import each other.
- **A count per owner.** A limit on how many rows an owner holds fits no guard here: an insert
  that writes only while the owner's count is under the limit, even as one statement, lets two
  concurrent creates both count one under it and both insert. Such a create checks the count
  first and accepts the overshoot, one row per concurrent create; the `FOR UPDATE` read that
  would close it is rejected in
  [concurrent-rule-is-a-guard-in-the-write](../../.claude/rules/principles/writes.md#concurrent-rule-is-a-guard-in-the-write).
- **Update of a chat, whole.** `ChatRepository.update(chat, where?)` writes the title and the
  context of the chat it is handed, by the chat's id and user, and answers it with the `updatedAt`
  it wrote. The last writer wins, so its caller reads the chat right before. The automatic title
  adds the `where` `{ title: Option.none() }`, so it never replaces a title the user gave.

`ChatRepository.delete(chat)` is one statement: the chat's messages and Runs go by the cascade, and
`UserChatController.deleteChat` is all the api's delete calls. It takes the controller's filter of
a chat, its id and its user both required, reads the chat under them to name the refusal and
deletes under them again, so a call that names no user fails typecheck and another user's chat is
`ChatNotFoundError`.

## Transactions

A flow that writes several records of one module commits them together, and a use case over
modules opens none, each module's call committing its own
([cross-module-flow-is-one-use-case](../../.claude/rules/principles/module-flows.md#cross-module-flow-is-one-use-case)):
the
`Effect.fn` that holds the writes yields `DbTransaction` and pipes its `run` on them (`yield* writes.pipe(transaction.run)`;
`DbTransaction.layer` wraps `SqlClient.withTransaction` over the `PgClient` that
`DatabaseClient.layer` takes from the context, `PgClient.layerConfig` in a process,
`SQL.PostgresLayer` in a Lambda and `PgClientTest` in the e2e, so it runs
on the connection `DatabaseClient` uses), the one way to open a transaction. A `run` inside a `run`
is a savepoint of the outer one: it rolls back alone on its own failure and commits with the outer
([its integration test](../../application/core/packages/db/__e2e__/db-transaction.e2e.ts)). A use
case or service whose writes commit together passes `transaction.run` as the last argument of the
function that holds them, or pipes it on them inside a longer flow: `RegisterUserUseCase.register`'s
a new user and its credential, `CreateChatUseCase.create`'s a new chat, its first message and that
message's queued Run, `AskMessageUseCase.ask`'s the user's message and its queued Run,
`ReplyToMessageUseCase.reply`'s what is `compacted` of the chat's context and the reply with the
Run's `completed`, written once the language model's calls end, so no transaction or pooled
connection waits on them. Every repository call inside joins the transaction through the connection
`@effect/sql` keeps in the fiber's context, so no repository takes a transaction parameter. The
guards above hold their rules inside Postgres, with no lock in the process, and two api processes
behave as two fibers; an update with no guard lets the later write stand. S3 stays outside the
transaction: the bytes are kept before the row that binds them and deleted once the rows are gone,
so no row names bytes that are gone; a failure between the two leaves only bytes no row names. SQS
joins none either: the sends follow the commit ([The sends](#the-sends)).

## A Run's life

A Run has the statuses of `runStatuses` (`application/core/kernel/data/chat/run.table.ts`); `queued`
and `started` are active, `completed`, `failed` and `cancelled` end it. Each arrow is the model's
factory whose Run `RunRepository.insert` stores (the first) or `RunMover` writes by
`RunRepository.update` (every other), and in brackets its caller; every move is written under the
status read ([Guards](#guards)).

```mermaid
stateDiagram-v2
  [*] --> queued: RunFactory.buildQueuedRun, buildRetryRun (CreateChatUseCase, AskMessageUseCase, RetryMessageUseCase)
  queued --> started: RunFactory.moveToStarted (the reply)
  queued --> failed: RunFactory.moveToFailed (the create's, the ask's or the retry's refused send)
  started --> completed: RunFactory.moveToCompleted (the reply)
  started --> failed: RunFactory.moveToFailed (the reply's tail; its start, on a Run some
  worker started)
  queued --> cancelled: RunFactory.moveToCancelled (the user's Cancel)
  started --> cancelled: RunFactory.moveToCancelled (the user's Cancel)
  completed --> [*]
  failed --> [*]
  cancelled --> [*]
```

## Stuck Runs

A worker that dies (a killed process) is settled by the next delivery, up to the queue's visibility
timeout later, which finds the Run started, and fails it. Some Runs no worker settles: a database
unavailable under three deliveries of a handling, as every repository dies on a database error, so
the handler can neither start the Run nor write its `failed`; a process that dies between the
commit and the send; a queue message whose body does not decode, or whose every delivery fails or
kills its process. Nothing consumes the dead-letter queue such a message ends in
([aws.md › Queues](aws.md#queues)).

Such a Run stays active and its chat `queued`, so every next ask of the chat fails `RunActiveError`,
and it holds a place in the user's count of active Runs (`RunLimiter`), until the user cancels it or
deletes the chat. Nothing else ends it: no sweep over active Runs exists, and none is judged by its
age, which cannot tell a dead Run from one waiting in a backlog
([roadmap.md](roadmap.md#from-stuck-runs)).

A Cancel (`CancelRunUseCase`) writes the active Run `cancelled` under the status read, and the chat
takes the next ask at once. Nothing tells the worker, whose reply reads its Run every 2 s beside the
model's calls, and once more before it stores anything. An event still waiting is skipped; an answer
or a summary being written ends at the next read, billed by what came of it ([ai.md › Each request's
usage](ai.md#each-requests-usage)): one `reply skipped`, the message settled. A chat's delete ends
them alike; a read that fails is logged, `run not read while its answer comes` (Warning), and made
again 2 s later. Only a Cancel that lands between the last read and the write, a moment, still makes
the reply die, which leaves no reply either: one `queue message failed`, and the next delivery is
skipped. A cancelled Run has left the count of active Runs at once, so for those 2 s a user who asks
again holds more requests than the limit, as by deleting a chat. A Cancel that meets the worker's
start, the reply's end or another Cancel may die, a bare `500` that stores nothing. A refused send
reads its Run again before it fails it: one its user cancelled is answered as stored, `cancelled`,
and one whose chat was deleted as it was sent, `queued`, which the next read answers `404`.

An active Run may still hide behind a later one that has ended: another tab's ask is stored and
cancelled between an ask's read and its insert. The chat then reads that ended Run as its newest and
takes no ask until the active one ends by its delivery or, if its event is lost too, until that Run
is cancelled by its id or the chat deleted. Left, as it is rare.

## The sends

A queue message is an event, and no table holds it: the record of its work (the Run, the
chat's title) is the one the worker reads
([fact-sent-after-its-commit](../../.claude/rules/principles/deliveries.md#fact-sent-after-its-commit)).

- **`send(message)`** of a queue's service (`yield* <Message>Queue`,
  `application/core/packages/aws/queue`) encodes the message by its schema to a JSON string that
  carries its `_tag`, and sends it to that queue ([aws.md › Queues](aws.md#queues)). A use case
  sends its events after the commit of what they read, so a delivery always finds the record it
  names. A transaction that fails keeps no row and responds with `500`.
- **A send SQS refuses** is logged with its event's ids: its chat's, its user's, its message's and,
  for a reply's, its Run's.
  For the reply's two, `UserMessageCreated` and `MessageRetried`, the use case that sent it also
  fails the Run sent through `RunMover.fail`, by its id, with the queue's error's full text as its
  failure, unless it has ended meanwhile, and the request responds as if it was sent, with
  that failed Run: a retry's alone and an ask's inside its message, with `202`, a create's inside its
  chat, with `201`; the message is stored and shown failed with its retry,
  `POST /chats/:chatId/runs`, which a client sends in place of a second create. `ChatInitialized`'s
  send only logs it. A send that never
  happens after the commit: [Stuck Runs](#stuck-runs).

## Migrations

The schema changes only through SQL migrations that drizzle-kit generates from the table files
and that are committed. drizzle-kit's own guide to the folder, its snapshots, branches and errors,
at the pinned version: `repos/drizzle/drizzle-kit/skills/drizzle/migrations.md`.

| Command | Does |
|---|---|
| `make migration NAME=<name>` | `drizzle-kit generate --config application/core/kernel/data/drizzle.config.ts` from the root, whose paths it resolves against the working directory: compares the table files with the last snapshot and writes `application/core/kernel/data/migrations/<timestamp>_<name>/` (`migration.sql`, `snapshot.json`); needs no database |
| `make migration-check` | two dry runs of drizzle-kit that write nothing and ask nothing: `generate --explain` prints the SQL the migrations lack, or its report of a rename; the same with `--output json` fails unless its status is `no_changes`, so when the table files differ from the migrations |

- **`make migration-check` is soft locally and strict in CI.** In `make check` it counts every
  folder in the tree, committed or not, so a step that adds a migration stays green before its
  commit. CI runs it on a fresh checkout, which holds only committed migrations, so there an
  table changed without a committed migration fails the build.
- Commit `migration.sql` and `snapshot.json` together. The ledger `drizzle.__drizzle_migrations`
  records each migration once, so an edit never reaches a database that already applied it.
- **Until a deployed database holds data, the migrations stay one `init`, whose `migration.sql`
  reads as the whole schema in one file.** Every change to a table deletes
  `application/core/kernel/data/migrations/` and regenerates it with `make migration NAME=init`,
  never a second migration, a rename by `--hints` or hand-written SQL; a local database then
  rebuilds by `make reset && make app-start`, as the deploy refuses an applied migration that
  changed. Two branches that both regenerated it merge as two folders, which `make migration-check`
  refuses: regenerate once more. The first deployed database ends this: from then on a committed
  migration is never edited.
- The apps neither migrate nor check the schema at startup. The stack's database applies them
  at each deploy (the Aurora cluster's `migrations` prop, from this machine), recording them in
  Alchemy's `__alchemy_migrations`, which converts drizzle-kit's ledger once; the tests' setup
  applies them with `DbMigration.apply(folder)` to a template database it rebuilds on every e2e
  run.
- `bun fmt` skips `application/core/kernel/data/migrations/` (an `ignorePatterns` entry of the
  `[fmt]` of `bunfig.toml`): the files are drizzle-kit's output, and a reformatted snapshot would
  differ from the next one it writes.

## The local database

`make app-start` deploys it as the stack's Aurora Serverless v2 cluster in floci, Postgres 18, its
master password an `Alchemy.Random`. `yield* Database` returns the master user's `url`, which
the stack hands the processes as `DATABASE_URL` (`DatabaseClient.layerClientFromUrl`, one pool for
the
process's life, the certificate unchecked); a Lambda reads the address and the user through
`RDS.Connect`, its pool opened per invocation: [aws.md › The local
stand-in](aws.md#the-local-stand-in). On floci neither checks the certificate, the process's pool
overriding the URL's `sslmode=verify-full`
([aws.md › The local stand-in](aws.md#the-local-stand-in)). The e2e run's
databases are not this one: each test copies its own from a template database on the e2e stack's
cluster ([Tests](#tests)).

## Tests

A repository's integration test runs on `DatabaseClientTest`, in what the repository speaks
(models; for the bucket, entities), its parent rows written through `DatabaseClient`. A
table's integration test checks, in rows only, what the schema itself refuses (a check, a
foreign key, a partial unique index) and reads the `SqlError` of a refused statement with
`flipSqlError`. Each [guard](#guards) the database adds, and each constraint and each delete action
of its [foreign keys](#schema-and-entity-files), has its integration case
([backend-behaviour-proven-on-the-backend](../../.claude/rules/tests/backend.md#backend-behaviour-proven-on-the-backend)):
a unit test mocks the repository, so it sees none.
Where each suite and its support live, and the tests of a service's or use case's transaction:
[tooling.md › Tests](tooling.md#tests).
