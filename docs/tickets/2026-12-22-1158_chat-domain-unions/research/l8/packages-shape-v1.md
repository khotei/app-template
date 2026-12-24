# L8's Shape, first draft: `packages/`, the settings writer, the queue's limits, stated types

What L8's `shaper` (`opus high`) returned on 2026-12-24 (140,148 tokens, 69 tool calls, 13
minutes), before any review. Its draft of the code is `packages-shape-v1.diff`, kept beside
this file. Not settled and not yet read by Rules and Design; nothing of it is built. Kept as
returned.

---

The draft below was built whole in my own copy. It type-checks there over L4's and L6's stack, and each of its four commits passes the unit suite. No question is left for the owner.

- **Diff:** `packages-shape-v1.diff`, kept beside this file. `git apply --check` passes on `HEAD` `29b8fc8de4`, and I changed nothing in the tree.
- **Before `run`:** the stack I used holds L4's v4. L4 is now being redrawn as v5, so apply this diff over v5 and type-check again.

---

### Shape

**Already there:**
- The settings file is replaced only by an atomic rename (`packages/config/writer/config-writer.ts:80-86`).
- `ConfigWriter`'s case of an interrupt at `chmod` stays.
- `SqsEvent`, `QueuePoll`, `S3Bucket`'s service shape and `DbClient.create` are not edited.
- A stated result type is already the form of `SchemaRowCodec.decodeUnknownOne` and `HandledQueue.buildConsume`.
- No doc names a unit renamed here, so no doc line changes.

**Decisions:**

1. **No stored data is lost today, so no never-deferred kind is met.** I interrupted today's writer 1,700 times over an existing file (20 bytes, 200 kB, 3 MB). The settings file was always whole: the old one 1,699 times, the new one once. What stayed behind was an empty `.tmp` beside it, 464 times. With the fix, 1,500 runs at the first two sizes left none.
2. **Behaviour that changes** (the report's three, each checked):

   | Who | Before | After |
   |---|---|---|
   | Operator who interrupts a command while it writes settings (`runtime/common/app-env.ts:71`, `scripts/worktree/worktree.service.ts:182`) | may find an empty `app.env.<x>.tmp` or `.env.<x>.tmp` | finds none; the interrupt waits for that one small write |
   | The same, when the removal itself fails | silence, and a file that may hold secrets | one `Warn`, `temporary settings file not removed`, with the platform's error, which names the path and no value |
   | Operator reading the log, or the stored text of a Run whose send was refused | `QueueError: ` and an empty text, then `[cause]: Error: …` | `QueueError: the queue chat-events refused a message`, then the same `[cause]` |
   | User | — | nothing: the stored text is not served |

3. **packages-3 ends as a doc line of `DbTransaction.run`** (`difference-ends-in-rule-or-code`: the code changes, its type does not). `run` turns every `SqlError` into a defect but keeps it in the type. No caller catches it past `run`, so a type with `Exclude<E, SqlError>` would serve nobody. Cost: the type still promises an error that never comes.
4. **`first of its kind` rows:** none. **Rules departed from:** none.

Decided by the `shaper`: 8, the `Assumed:` lines below.

**Rows.** "Stack" marks a file that L4's or L6's diffs also change.

| # | Unit | Finding | Neighbour |
|---|---|---|---|
| 1 | `packages/config/writer/config-writer.ts`: `write` shields its file write, logs a failed cleanup | 1 | `application/core/chat/use-cases/ask-message.use-case.ts:101`; `packages/aws/queue/queue-poll.ts:181` |
| 2 | same file: `toDotEnvLine`, `toDotEnvLines`, `ensureWritable` | 5, 8, 9 | `application/core/chat/domain/chat/chat-ask.ts:29` (`Result`); `kernel/data/data-where.ts:49` (`Match.when`) |
| 3 | `packages/aws/queue/queue-error.ts`: `QueueError` | 4 | `application/core/chat/domain/run/run.model.ts:38` |
| 4 | `packages/aws/queue/queues.ts`: names, `consume` as a pipe, `fromConfig`'s defect, stated types, marker | 10, 11, 12, 15, 19 | `HandledQueue.poll` in the same file |
| 5 | `packages/aws/s3/s3.client.ts`: `ObjectMetadata.decode`, `.build`, `buildUpload` | 7, 12 | `ObjectMetadata.buildInlineFileName`, same file |
| 6 | `packages/schema/schema-codec.ts`: `encode`, `decode` | 15 | `SchemaRowCodec.decodeUnknownOne` |
| 7 | `packages/schema/schema-row-codec.ts` (stack): four statics, `Written`, marker | 15, 19 | the same; `packages/db/db-migrate.ts:16` (`Effect.fn.Return`) |
| 8 | `packages/config/config-fields.ts`, `packages/db/db-filter.ts` (stack): markers | 19 | the marker over `buildContext`'s cast in `queues.ts` |
| 9 | `packages/db/db-transaction.ts`: doc of `run` | 3 | — |
| 10 | `config-writer.test.ts`: three cases and a property | 1, 13 | `application/core/chat/__tests__/domain/run/run.model.test.ts:36`; `scripts/__tests__/testing/cli.test-layer.ts:7` |
| 11 | `queue-poll.test.ts`: three limits | 2 | its own `yieldNow` counts |
| 12 | `schema-row-codec.test.ts`, `schema-field.test.ts`: the refused path | 14 | `run.model.test.ts:75` |
| 13 | new `packages/aws/queue/__tests__/testing/queue.test-fixture.ts`, used by `message-queue.test.ts` and `queues.test.ts` | 16 | `application/generic/user/__tests__/testing/user.test-fixture.ts` |
| 14 | `packages/aws/__tests__/testing/e2e/queue.test-util.ts`: `createQueue` takes options; `queue-poll.e2e.ts` drops its own | 16 | itself |
| 15 | `queue-poll.e2e.ts:6`, `s3.client.e2e.ts:6`: inner aliases | 17 | `packages/db/__e2e__/db-transaction.e2e.ts:6` |

**Rows 1 and 2, `config-writer.ts`:**

```ts
type ConfigEntry = readonly [key: string, value: ConfigEntries[string]]

const toDotEnvLine = ([key, value]: ConfigEntry): Result.Result<string, string> => {
  const text = Match.value(value).pipe(
    Match.when(Predicate.isString, (plain) => plain),
    Match.when(Redacted.isRedacted, (secret) => Redacted.value(secret)),
    Match.exhaustive,
  )
  if (unwritableValue.test(text)) return Result.fail(`${key}: …`) // today's text, unchanged
  return Result.succeed(bareValue.test(text) ? `${key}=${text}` : `${key}="${text}"`)
}
const toDotEnvLines = (entries: ReadonlyArray<ConfigEntry>) =>
  Result.all(Arr.map(entries, (entry) => toDotEnvLine(entry)))

// write
const lines = yield* Effect.fromResult(toDotEnvLines(sorted)).pipe(Effect.orDie)
yield* fs.writeFileString(temporary, text, { mode: 0o600 }).pipe(
  // An interrupted write is not awaited, so its file could land after the removal.
  Effect.uninterruptible,
  Effect.andThen(fs.chmod(temporary, 0o600)),
  Effect.andThen(fs.rename(temporary, path)),
  // On an interrupt or a defect too, as the file holds the secrets.
  Effect.onError(() =>
    fs.remove(temporary, { force: true })
      .pipe(Effect.ignore({ log: 'Warn', message: 'temporary settings file not removed' })),
  ),
)

static readonly ensureWritable = (entries: ConfigEntries): Effect.Effect<void> =>
  Effect.fromResult(toDotEnvLines(Rec.toEntries(entries))).pipe(Effect.asVoid, Effect.orDie)
```

Library facts:
- Node's write gets an abort `signal` and is not awaited after it: `repos/effect/packages/platform/node-shared/src/NodeFileSystem.ts:743-760`.
- `force`: `repos/effect/packages/effect/src/FileSystem.ts:351`.
- `Result.all` stops at the first failure: `repos/effect/packages/effect/src/Result.ts:1429`.
- `Effect.fromResult`: `Effect.ts:1964`, and `Effect.ignore`'s options: `Effect.ts:4610`, both in that same folder.

**Row 3, `queue-error.ts`:**

```ts
/** A send that `queue` refused, for the client's error `cause`. */
export class QueueError extends Data.TaggedError('QueueError')<{
  readonly cause: unknown
  readonly queue: string
}> {
  override get message() { return `the queue ${this.queue} refused a message` }
}
```

- It is built once in source, in `Queues`' private `layerSend`: `new QueueError({ cause, queue: queue.queueName })`.
- Chat's double `application/core/chat/__tests__/testing/chat-queue.test-fake.ts:27` adds `queue: 'refusing'`.
- Its two `catchTag` readers stay as they are (`ask-message.use-case.ts:86`, `retry-message.use-case.ts:70`).

**Row 4, `queues.ts`:**

```ts
const toProvidedHandle = …                              // was provideHandle, body unchanged
// HandledQueue
poll(url: string): Effect.Effect<void, E, Exclude<R, Scope.Scope> | SQSService>
consume<RQ, ROut, E2, RIn>(declare, leaves):
  Effect.Effect<void, E | E2, Exclude<R, ROut> | QueueEventSource | RIn | RQ | Scope.Scope> {
  const handled = this.provide(leaves)
  return buildContext(handled.services).pipe(
    Effect.map((context) => handled.buildConsume(context)),
    Effect.flatMap((consume) =>
      consumeQueueMessages(declare(handled.queue), { batchSize: 1 }, (event) => consume(event)),
    ),
  )
}
// QueueHandlers
provide<ROut, E2, RIn>(layer): QueueHandlers<Q, H, E | E2, Exclude<R, ROut> | RIn, ROut | S>
map<X>(this, build): Array<X>
fromConfig(this, key: string): Config.Config<HandledOf<Q, E, R, S>>
//   its inner mapError to a ConfigError becomes:
//   // `Config.Literals` admits only a name of the list.
//   Effect.orDie
// Queues
decodeUrls(urls): Config.Config<ByQueue<Q, string>>
layerSendFromUrls(urls): Layer.Layer<QueueServices<Q>, never, SQSService>
layerSendFromBinding<RQ>(declare): Layer.Layer<QueueServices<Q>, never, Exclude<RQ, Scope.Scope>>
```

- `getQueueName`'s doc opens its reason with `WORKAROUND(no issue):` and says when it goes.
- `consumeQueueMessages`: `repos/alchemy/packages/aws/src/SQS/QueueEventSource.ts:98-121`.
- I ran `consume` on a stand-in event source before and after the change. It gave the same declaration, batch size, handled messages and a single build of the services.

**Row 5, `s3.client.ts`:**

```ts
static readonly decode = ({ ContentDisposition, ContentType }): Option.Option<ObjectHead>
// download and head: Effect.fromOption(ObjectMetadata.decode(object))
ContentDisposition: UndefinedOr.map(fileName, (name) => ObjectMetadata.buildInlineDisposition(name)),
function buildUpload(key: string, options: PutOptions)   // was createUpload
```

On a stubbed S3, `put`, `head` and `download` gave the same results before and after. One text differs: an object with no content type still dies with a `NoSuchElementError`, whose message is now `Effect.fromOption: Option.none`.

**Rows 6 and 7, the codecs:**

```ts
// SchemaCodec
encode(codec): (value: Codec['Type']) => Effect.Effect<Codec['Encoded'], never, Codec['EncodingServices']>
decode(codec): (encoded: Codec['Encoded']) => Effect.Effect<Codec['Type'], never, Codec['DecodingServices']>
// SchemaRowCodec
decodeOne(model): (row: Option.Option<M['Encoded']>) =>
  Effect.Effect<Option.Option<M['Type']>, never, M['DecodingServices']>
decodeMany(model): (rows: ReadonlyArray<M['Encoded']>) =>
  Effect.Effect<ReadonlyArray<M['Type']>, never, M['DecodingServices']>
makeInsert(model): (input: M['insert']['~type.make.in']) => Effect.Effect<
  { readonly row: M['insert']['Encoded']; readonly set: M['insert']['Type'] },
  never, M['insert']['EncodingServices']>
/** What an update writes of its variant's value or row `A`: the keys its input holds, and `K`. */
type Written<A, K> = Types.Simplify<Partial<A> & Pick<A, Extract<K, keyof A>>>
makeUpdate(model): (input /* unchanged */) => Effect.fn.Return<
  { readonly row: Written<M['update']['Encoded'], Renewed<M>>
    readonly set: Written<M['update']['Type'], Renewed<M>> },
  never, M['update']['EncodingServices']>
```

What this buys: I dropped `Effect.orDie` in `SchemaCodec.encode`. Without the stated types, tsc reports the slip in three other files. With them, it reports it on the line itself.

**Row 9, doc of `run`:** "Runs `self` in one transaction. A `SqlError` is a defect, the transaction's own and one `self` fails with, which the type still carries: a catch of it past `run` never runs."

**Rows 13 and 14, test support:**

```ts
// queue.test-fixture.ts, by '#testing/aws/queue/queue.test-fixture'; not exported from the entry
export class Pinged  // { chatId, messageId }
export class Ponged  // { ping }
export class PingedQueue; export class PongedQueue
export const urls
export const buildPingedBody = (messageId: string) => string
// queue.test-util.ts
export const createQueue = Effect.fnUntraced(function* (
  name: string,
  options: { readonly Attributes?: { readonly VisibilityTimeout: string } } = {},
)
```

`apps/e2e/testing/stand.test-layer.ts:41` passes no options, so the request it sends is the same. `sendPinged` moves into the one case that uses it.

**Who calls what is retyped.** The whole repository type-checks with these types.
- **L10 (`apps/`):** `HandledQueue.poll` at `apps/workers/workers.layer.ts:68`, in `WorkersApp.pollProcess`, which becomes `pollQueues`; `QueueHandlers.map` at `apps/workers/workers.main.ts:19`; `layerSendFromUrls` at `apps/api/api.layer.ts:80`; `provide` and `decodeUrls` at `apps/queues/queues.ts:32,52`.
- **L9 (`runtime/`):** `consume` at `runtime/templates/lambda-worker.template.ts:69`; `map` and `fromConfig` at `runtime/apps/workers.app.ts:30,38`; `layerSendFromBinding` at `runtime/apps/api.app.ts:30`.
- **L7 (`scripts/`):** `ConfigWriter` at `scripts/worktree/worktree.service.ts:163,182`, signatures unchanged.
- **L4 and L6:** the repositories' calls of `SchemaRowCodec`, whose arguments are unchanged.

**Examples.** Each was seen red in the copy under the break named.

| Given / When / Then | Seam | Turned red by |
|---|---|---|
| Given a settings write held open, when its fiber is interrupted and the write then ends, then the temporary file is removed after it | `ConfigWriter.write` over `FileSystem.layerNoop` | today's code (`['removed']`) |
| Given a refused `chmod` and a refused removal, when settings are written, then the write fails with the `chmod`'s error and one `Warn` carries the removal's | same | today's code (no log) |
| Given a missing folder, when settings are written, then it fails `NotFound` and logs nothing | `ConfigWriter.write` on real files | the fix without `force: true` |
| Given any value the writer accepts, when it is written, then Bun and Effect read it back alike (property, 25 runs) | same | `bareValue` widened to all but blanks, `#`, quotes, `$` and `\`: 4 of 4 runs |
| Given ten batches in handling, when one ends, then the eleventh is received and not before | `QueuePoll.poll` over the test's SQS | `batchesInFlight` 9, 11 or 100,000 |
| Given five failed receives, when 12,499 ms have passed, then there were five receives, and at 12,500 six | same | the cap at 4 s, 5.001 s or 60 s |
| Given a message its consume reported failed, when the batch settles, then it is hidden for 900 s, the queue's own visibility | same | `hide(retried, 0)`, or the poll's own visibility |
| Given a refused send, when it fails, then `error.message` is `the queue pinged refused a message` | the queue class's `send` | an empty text, as today |
| Given a row of another shape, when it is decoded, then it dies at `['value', 'createdAt']` | `SchemaRowCodec.decodeOne` | a codec that decodes no row; today's case stays green under it |
| Given a value for a column the variant never fills, when the variant is made, then it is refused at `['carrier', 'value']` | `SchemaField.Never` through `makeEffect` | `Schema.String` in place of `Schema.Never` |

The report's form for the last case did not work: `new PlacedOrder(…)` throws a plain `Error`, not a schema error, so the case reads the issue from `makeEffect`.

**Assumed:**
- [N:ai] Assumed: what does the shield cover? (a) the file write alone; (b) write, `chmod` and rename. Row 1. Pick (a): an interrupt at the other two leaves nothing behind, and (b) would hold it longer.
- [N:ai] Assumed: how does a failed cleanup speak? (a) `Warn`, "temporary settings file not removed"; (b) `Error`. Row 1. Pick (a): the write already fails with its own error.
- [N:ai] Assumed: what does `QueueError` carry? (a) the queue's name in a field and in its text; (b) a fixed text. Row 3 and chat's double. Pick (a): a failed Run's text then says which queue.
- [N:ai] Assumed: which of two bad keys does `ensureWritable` name? (a) the first as given, as today; (b) the first sorted, as `write` does. Row 2. Pick (a): (b) changes behaviour nobody asked for.
- [N:ai] Assumed: how is the interrupt shown? (a) by call order over the library's no-op file system; (b) on real files. Row 10. Pick (a): on real files today's code passed about two times in three.
- [N:ai] Assumed: which `Pinged` do the two queue tests share? (a) `{ chatId, messageId }`; (b) `{ id }`. Row 13. Pick (a): the log cases need two ids.
- [N:ai] Assumed: how does `createQueue` take a visibility? (a) an optional `Attributes`, as SQS names it; (b) a second helper. Row 14. Pick (a).
- [N:ai] Assumed: how many runs does the property make? (a) 25; (b) the library's default. Row 10. Pick (a): each run starts a Bun process.

**Asked of each added thing** (`behaviour-only-as-asked`): the shield, the warning and the text are packages-1 and packages-4. `force: true` is not in the report. It is needed because the new warning would otherwise fire each time the write failed before making its file. No setting, option or export is added outside test support.

**What stays because a rule already holds there:**
- `Effect.orDie` at `queue-poll.ts:174`.
- `MessageQueue.layerSends`, `HandledQueue.buildConsume` and `HandledQueue.provide`, which are internal.
- The casts themselves in rows 7 and 8: only their reason gains the marker.

**Commits, in order.** Each passed type check, lint, format and the unit suite in the copy.
1. `:bug: fix`: rows 1 and 10. In my run the property came with this commit; it is green on today's writer, so it guards commit 4.
2. `:bug: fix`: row 3, its assertion and chat's double.
3. `:white_check_mark: test`: rows 11 to 15.
4. `:recycle: refactor`: rows 2, 4 to 9.

**Size:** source 9 files, +144 −65; tests 11 files, +319 −104.

**Visible check:**

```sh
bun --bun vitest run --project unit packages   # 86 cases in the copy
make check
```

In the copy the whole unit suite went from 545 to 553 cases, all passing.

---

`Unverified:`
- **The e2e run and all of `make check` but type check, lint, format and unit tests.** The e2e needs Docker and floci. Not run: `createQueue` with `VisibilityTimeout: '0'`, `QueuePoll` and `S3Bucket` on the emulator, and `HandledQueue.consume` in a real Lambda.
- **Row 9's sentence** is read from `DbTransaction.layer`'s code. No run on Postgres showed it.
- **L4's v5**, which I have not seen. By the lab's record it removes the price update, so `makeUpdate` would lose one caller.
- **The fix at 3 MB:** I reran it only at 20 bytes and 200 kB.
- **Two roadmap entries** cite lines of `queues.test.ts` (`docs/knowledge/roadmap.md:849,852`, in the copy). Both were already off before L8, and row 13 moves the file's lines again. I left them alone.
