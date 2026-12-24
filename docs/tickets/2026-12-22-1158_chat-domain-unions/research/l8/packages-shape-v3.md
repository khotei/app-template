### Shape

L5's unit 2, `packages/`: an interrupted settings write leaves no file behind and a failed cleanup is heard, `QueueError` says what failed, the tests hold three poll limits and one invariant, and the queue, S3 and codec files take their final form. "packages-N" is a finding of [research/l5/packages.md](../l5/packages.md). The code is drawn whole in `packages-shape-v3.diff`, and `git apply --check` passes on `HEAD` `b2bb260e24`.

Third revision: it adds what the owner took in part 355, and each row or line it alters is marked *Changed (part 355)*. The rest stands as settled by parts 282 and 283. "The second revision" is `packages-shape-v2.diff`.

**Already there:**
- The settings file is replaced only by an atomic rename (`packages/config/writer/config-writer.ts:80-86`).
- `QueuePoll`, `SqsEvent`, `S3Bucket`'s service shape and `DbClient.create` are not edited.
- A stated result type is already the form of `SchemaRowCodec.decodeUnknownOne` and `HandledQueue.buildConsume`; row 16 respells the first one's answer.
- No doc names a unit renamed here, and the glossary's *a refused send* stays the word for a send that failed. No doc line changes. *Changed (part 355):* one comment outside this step goes false with row 4, `runtime/templates/lambda-worker.template.ts:15`, which names `Handled<…>`; L9 rewords it.

**Decisions:**

1. **None of the three kinds never deferred is met.**
   - **A security hole: no.** A settings file holds secrets (the database's URL, keys). Its temporary copy is created at mode 0600, so its owner alone reads it, and git ignores both places (`.gitignore:10,24`). I interrupted today's writer 1,700 times (20 bytes, 200 kB, 3 MB): 464 temporary files stayed, every one empty. The Design pass interrupted it 12,000 times: 2,943 stayed, every one empty. With the fix my 1,700 interrupts left none, and neither did the Design pass's 3,000. What remains: a killed process may leave a copy with content, at 0600, and so may a removal the system refuses, which now warns.
   - **A loss of stored data: no.** In my 1,700 interrupts of today's writer the settings file was always whole: the old one 1,699 times, the new one once.
   - **An irreversible contract: no.** No table, queue message, queue name or endpoint changes.
2. **Behaviour that changes:**

   | Who | Before | After |
   |---|---|---|
   | Operator who interrupts a command while it writes settings (`runtime/common/app-env.ts:71`, `scripts/worktree/worktree.service.ts:182`) | may find an empty `app.env.<x>.tmp` or `.env.<x>.tmp` | finds none; the interrupt waits for that one small write |
   | The same, when the removal itself fails | silence | one `Warn`, `temporary settings file not removed`, with the platform's error, which names the path and no value |
   | Operator reading the log, or the stored text of a Run whose send failed | `QueueError: ` and an empty text, then `[cause]: Error: …` | `QueueError: a send to the queue user-message-created failed`, then the same `[cause]` |
   | Operator reading the defect of a stored object with no content type | `NoSuchElementError` with an empty text | the same error, its text `Effect.fromOption: Option.none` |
   | User | — | nothing: neither text is served |

   The third text says a send failed, never that the queue refused it: a timeout is wrapped too, and SQS may hold the message all the same. The fourth is a side effect of row 5's form.
3. **A rule the step leaves departed from: `error-channel-holds-what-callers-settle`, by `DbTransaction.run`** (packages-3). `run` turns every `SqlError` into a defect, but its type still carries the one `self` fails with. This step only says so in the doc, the end L5's report chose, so the difference stays open as a `Later` line.
   - **Cost:** a `catchTag('SqlError')` past `run` compiles, is green over `DbTransaction.layerTest` and dies in production. No caller writes one today.
   - **Other end, the type excludes it:** `run` returns `Effect<A, Exclude<E, SqlError.SqlError>, R>`. Written plainly, tsc refuses it at the layer and at both doubles. It takes one helper whose result is asserted by a cast, with the language service's `unsafeEffectTypeAssertion` switched off on that line (the code has no such directive today), used by the layer and both doubles. Tried so in my copy: the whole repository type-checks and all 553 unit cases pass, and the doubles then die as the real layer does.
   - **Other end, the rule:** an Applicability detail, on the owner's word.
4. **Which `Pinged` do the two queue tests share?** (a) `{ chatId, messageId }`; (b) `{ id }`. Row 13. Pick (a): the log case checks two ids, and (b) would lose that. No rule decides it.
5. **How much does the property run?** (a) 25 runs, each a file of at least 20 values; (b) the library's default count. Row 10. Pick (a): each run starts a Bun process, and the writer's test file takes about half a second. With these numbers five broken writers were caught 50 times of 50. With few values a run, 25 runs missed the break in 5 tries of 18. No rule names a count.
6. **No commit edits a rule file or a `CLAUDE.md`**, so the No-go on those lines is not touched.
7. **`first of its kind` rows:** none.
8. ***Changed (part 355):* what the owner took.** All of it is types and casts; nothing a user or an operator sees changes.
   - Taken: two casts and two `WORKAROUND` blocks of `queues.ts` (row 4); the cast of `ConfigFields.buildKeys` and one of the two of `ConfigFields.encode` (row 8); the exported types `Handled` and `HandledQueue` (row 4); the answers of `SchemaRowCodec.decodeUnknownOne` and `decodeUnknownMany`, so that the compiler holds their bodies (row 16).
   - Not taken: the cast of `ConfigFields.build` stays as it is; `decodeOne` and `decodeMany` stay two functions, as rows 6 and 7 draw them; `FileRepository` is not touched.
9. ***Changed (part 355):* row 16 reaches one file outside `packages/`.** `RunRepository.insert` and `update` decode by a variant their type parameter picks, and tsc cannot infer the answer there: 2 errors in `application/core/chat/infra/data/run.repository.ts`. (a) Each of the two calls names its answer as a type argument, the same type the method already declares; (b) the codec's change waits for L11, which redraws both methods. Pick (a): L8 is then green alone, and what runs is the same. Cost: L11 rewrites those two calls. If L11 lands first, that file's hunk is left out of L8. Commit 5 holds row 16 alone, so (b) stays one commit left out.

Decided by the `shaper`: 6, the `Assumed:` lines below.

**Rows.** "Stack" marks a file that L6's diff also changes (`user-identity-commit2-v4.diff`). The diffs of L4 (tenth revision), L7, L9 and L10 change none of these files. L11's fourth draft changes two: `run.repository.ts` (row 16) and `schema-field.test.ts` (row 12), where two of its hunks do not apply over this step's.

| # | Unit | Finding | Neighbour |
|---|---|---|---|
| 1 | `packages/config/writer/config-writer.ts`: `write` shields its file write, logs a failed cleanup | 1, 5 | `application/core/chat/use-cases/ask-message.use-case.ts:101`; `packages/aws/queue/queue-poll.ts:181` |
| 2 | same file: `toDotEnvLine`, `toDotEnvLines`, `ensureWritable` | 8, 9 | `application/core/chat/domain/chat/chat-ask.ts:29` (`Result`); `kernel/data/data-where.ts:49` (`Match.when`) |
| 3 | `packages/aws/queue/queue-error.ts`: `QueueError`; the docs of `QueueSend.send` (`message-queue.ts:24`) and `layerSend` (`queues.ts`) say "fails", not "refuses" | 4 | `application/core/chat/domain/run/run.model.ts:38` |
| 4 | *Changed (part 355).* `packages/aws/queue/queues.ts`: names, `consume` as a pipe, `fromConfig`'s defect, stated types, marker; `toQueueHandlers` and two casts go; `Handled` goes, and `index.ts` no longer exports `HandledQueue` | 10, 11, 12, 15, 19; part 355 | `HandledQueue.poll` in the same file; for `& this` and `& Q`, `QueueHandlers.handle`'s `queue: Admitted<Q, H, K> & K` |
| 5 | `packages/aws/s3/s3.client.ts`: `ObjectMetadata.decode`, `.build`, `buildUpload` | 7, 12 | `ObjectMetadata.buildInlineFileName`, same file |
| 6 | `packages/schema/schema-codec.ts`: `encode`, `decode` | 15 | `SchemaRowCodec.decodeUnknownOne` |
| 7 | `packages/schema/schema-row-codec.ts` (stack): four statics, `Written`, marker | 15, 19 | the same; `packages/db/db-migrate.ts:16` (`Effect.fn.Return`) |
| 8 | *Changed (part 355).* `packages/config/config-fields.ts`, `packages/db/db-filter.ts` (stack): a marker at each cast; `buildKeys` with no cast, `encode` with one | 19; part 355 | the marker over `toProvidedHandle`'s cast in `queues.ts`; for `buildKeys`, `ConfigFields.build` beside it |
| 9 | `packages/db/db-transaction.ts`: doc of `run` | 3 | — |
| 10 | `config-writer.test.ts`: three cases, one renamed, a property | 1, 5, 13 | `application/core/chat/__tests__/domain/run/run.model.test.ts:36`; `scripts/__tests__/testing/cli.test-layer.ts:7` |
| 11 | `queue-poll.test.ts`: three limits | 2 | its own `yieldNow` counts |
| 12 | `schema-row-codec.test.ts`, `schema-field.test.ts`: the refused path | 14 | `run.model.test.ts:75` |
| 13 | new `packages/aws/queue/__tests__/testing/queue.test-fixture.ts`, used by `message-queue.test.ts` and `queues.test.ts` | 16 | `application/generic/user/__tests__/testing/user.test-fixture.ts` |
| 14 | `packages/aws/__tests__/testing/e2e/queue.test-util.ts`: `createQueue` takes `Attributes`; `queue-poll.e2e.ts` drops its own | 16 | itself |
| 15 | `queue-poll.e2e.ts:6`, `s3.client.e2e.ts:6`: inner aliases | 17 | `packages/db/__e2e__/db-transaction.e2e.ts:6` |
| 16 | *New (part 355).* `packages/schema/schema-row-codec.ts` (stack): `decodeUnknownOne`, `decodeUnknownMany` answer by the member's own type; two calls in `application/core/chat/infra/data/run.repository.ts` name their answer | part 355 | `UpdatableModel`'s `readonly Type` in the same file; the `<A>` of `kernel/data/file/file.repository.ts:29` |

**Rows 1 and 2, `config-writer.ts`:**

```ts
type ConfigEntry = readonly [key: string, value: ConfigEntries[string]]

const toDotEnvLine = ([key, value]: ConfigEntry): Result.Result<string, string> => {
  const text = Match.value(value).pipe(
    Match.when((candidate: unknown) => Predicate.isString(candidate), (plain) => plain),
    Match.when((candidate: unknown) => Redacted.isRedacted(candidate), (secret) => Redacted.value(secret)),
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

Library facts, under `repos/effect/packages/`:
- Node's write gets an abort `signal` and is not awaited after it: `platform/node-shared/src/NodeFileSystem.ts:743-760`.
- `force`: `effect/src/FileSystem.ts:351`. `Result.all` stops at the first failure: `effect/src/Result.ts:1429`.
- `Effect.fromResult`: `effect/src/Effect.ts:1964`; `Effect.ignore`'s options: `:4610`.

**Row 3, `queue-error.ts`:**

```ts
/** The queue may hold the message all the same, as a send that timed out fails so too. */
export class QueueError extends Data.TaggedError('QueueError')<{
  readonly cause: unknown
  readonly queue: string
}> {
  override get message() { return `a send to the queue ${this.queue} failed` }
}
```

- It is built once in source, in `Queues`' private `layerSend`: `new QueueError({ cause, queue: queue.queueName })`.
- Chat's double `application/core/chat/__tests__/testing/chat-queue.test-fake.ts:27` adds `queue: UserMessageCreatedQueue.queueName`, a queue of its own list.
- Its two `catchTag` readers stay (`ask-message.use-case.ts:86`, `retry-message.use-case.ts:70`). Their cases read of the stored text only that it includes `SQS is unavailable`, and they pass.

**Row 4, `queues.ts`.** *Changed (part 355):* `map`, `fromConfig`, `Queues.make` and what goes.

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
map<X>(this: Complete<Q, H, E, R, S> & this, build: (handled: HandledOf<Q, E, R, S>) => X): Array<X>
//   Arr.map(this.handled, (handled) => build(toHandledOf(handled)))
fromConfig(this: Complete<Q, H, E, R, S> & this, key: string): Config.Config<HandledOf<Q, E, R, S>>
//   const { handled } = this
//   its inner mapError to a ConfigError becomes:
//   // `Config.Literals` admits only a name of the list.
//   Effect.orDie
// Queues
static make<const Q extends ReadonlyArray<QueueClass>>(...queues: OneQueueEach<Q> & Q): Queues<Q>
//   return new Queues<Q>(queues)
decodeUrls(urls): Config.Config<ByQueue<Q, string>>
layerSendFromUrls(urls): Layer.Layer<QueueServices<Q>, never, SQSService>
layerSendFromBinding<RQ>(declare):
  Layer.Layer<QueueServices<Q>, never, Exclude<Exclude<RQ, Scope.Scope>, SendMessage>>
```

- **`fromConfig`'s old error could not be reached:** the names given to `Config.Literals` and the list searched for the name are the same `handled` (`queues.ts:265-281`), and `Config.Literals` refuses any other name first (`repos/effect/packages/effect/src/Config.ts:1147`).
- **What goes:** the function `toQueueHandlers` with its cast and its `WORKAROUND`, the cast and the `WORKAROUND` in `Queues.make`, and the exported type `Handled`. Both markers stood before this step. The class `HandledQueue` stays exported from `queues.ts`, as its unit file builds it; only the type export of `packages/aws/queue/index.ts` goes, which nobody imports.
- **What a wrong list gets** (compared before and after on a probe file): a queue left unhandled is still refused with `noHandlerFor: "b"`, one handled twice with `handledTwice: "a"`. Two queues of one name are still refused with `two queues share the name: a`, in four lines where it was one.
- The last type is nested because tsc refuses `Exclude<RQ, Scope.Scope | SendMessage>` while `RQ` is open.
- `getQueueName`'s doc opens its reason with `WORKAROUND(no issue):` and says when it goes.
- `consumeQueueMessages`: `repos/alchemy/packages/aws/src/SQS/QueueEventSource.ts:98-121`. I ran `consume` on a stand-in event source before and after: the same declaration, batch size, handled messages and one build of the services.

**Row 5, `s3.client.ts`:**

```ts
static readonly decode = ({ ContentDisposition, ContentType }): Option.Option<ObjectHead>
// download and head: Effect.fromOption(ObjectMetadata.decode(object))
ContentDisposition: UndefinedOr.map(fileName, (name) => ObjectMetadata.buildInlineDisposition(name)),
function buildUpload(key: string, options: PutOptions)   // was createUpload
```

On a stubbed S3, `put`, `head` and `download` gave the same results before and after, but for the text in Decision 2.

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

What this buys: with `Effect.orDie` dropped from `SchemaCodec.encode`, tsc reports the slip in three other files today. With the stated types it reports it on the line itself.

**Row 8, the markers.** *Changed (part 355).* Each is `WORKAROUND(no issue):`, at its own cast, with what the cast asserts. The marker the second revision added at `ConfigFields.buildKeys` is deleted with that cast, and the one at `encode` is reworded for the one cast left there.

```ts
/** Each field's key, for a text that names it. */
static readonly buildKeys = <K extends string>({ fields }: {
  readonly fields: Readonly<Record<K, ConfigField>>
}): Readonly<Record<K, string>> => Rec.map(fields, (_, key) => key)
// encode, inside its Effect.map
(encoded) =>
  Rec.filter(encoded, (setting) => Predicate.isNotUndefined(setting)) as ConfigEntriesOf<F>
```

`buildKeys` answers a `string` a key where it answered the key's own literal; no caller reads the literal (`kernel/config/app-env.ts:56`, `config-stage.ts:48`). `Rec.filter` keeps the same entries as the `Option` round trip did: `repos/effect/packages/effect/src/Record.ts:817-831`.

| Cast | Asserts | Goes when |
|---|---|---|
| `ConfigFields.build` | each field's key and the type its `Config` reads | `Rec.map` keeps a generic record's keys |
| `ConfigFields.encode` | each field's key and its encoded type: "the values keep theirs" | a filter over a generic record keeps each key with its own value type |
| `DbFilter.encode` | a table's filter is one Drizzle's own queries take | `relationsFilterToSQL` takes a table's own filter |

**Row 9, doc of `run`:** "Runs `self` in one transaction. Under `DbTransaction.layer` a `SqlError` is a defect, the transaction's own and one `self` fails with, which the type still carries: a catch of it past `run` never runs there, though it does under the two test layers, which hand it on."

**Row 16, the codec's answers.** *New (part 355).*

```ts
static readonly decodeUnknownOne =
  <A>(model: Schema.Top & { readonly DecodingServices: never; readonly Type: A }) =>
  (row: Option.Option<unknown>): Effect.Effect<Option.Option<A>> => …     // body unchanged
static readonly decodeUnknownMany =
  <A>(model: Schema.Top & { readonly DecodingServices: never; readonly Type: A }) =>
  (rows: ReadonlyArray<unknown>): Effect.Effect<ReadonlyArray<A>> => …    // body unchanged
// run.repository.ts, insert; update the same with T and set
SchemaRowCodec.decodeUnknownOne<(typeof Run.cases)[F['status']]['Type']>(Run.cases[fields.status])
```

What this buys: a body that answers the undecoded row is refused by tsc at its own line (TS2375, each of the two tried). Today it compiles and only the unit cases catch it. The other callers, the chat's and the message's repositories and the tests, compile unchanged.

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
  { Attributes }: { readonly Attributes?: { readonly VisibilityTimeout: string } } = {},
)   // sqs.createQueue({ Attributes, QueueName: … })
```

`apps/e2e/testing/stand.test-layer.ts:41` passes no options, so its queue keeps SQS's own attributes. `sendPinged` moves into the one case that uses it.

**Who calls what is retyped.** The whole repository type-checks with these types.
- **L10 (`apps/`):** `HandledQueue.poll` at `apps/workers/workers.layer.ts:68`, in `WorkersApp.pollProcess`, which becomes `pollQueues`; `QueueHandlers.map` at `apps/workers/workers.main.ts:19`; `layerSendFromUrls` at `apps/api/api.layer.ts:80`; `provide` and `decodeUrls` at `apps/queues/queues.ts:32,52`.
- **L9 (`runtime/`):** `consume` at `runtime/templates/lambda-worker.template.ts:69`; `map` and `fromConfig` at `runtime/apps/workers.app.ts:30,38`; `layerSendFromBinding` at `runtime/apps/api.app.ts:30`.
- **L7 (`scripts/`):** `ConfigWriter` at `scripts/worktree/worktree.service.ts:163,182`, signatures unchanged.
- **L4 and L6:** the repositories' calls of `SchemaRowCodec`, whose arguments are unchanged.

**Examples.** Each was seen red in a copy under the break named.

| Given / When / Then | Seam | Turned red by |
|---|---|---|
| Given a settings write held open, when its fiber is interrupted and the write then ends, then the temporary file is removed after it | `ConfigWriter.write` over `FileSystem.layerNoop` | today's code (`['removed']`) |
| Given a refused `chmod` and a refused removal, when settings are written, then the write fails with the `chmod`'s error and one `Warn` carries the removal's | same | today's code (no log) |
| Given a missing folder, when settings are written, then `writeFile` fails `NotFound` on a path that starts `<folder>/absent/app.env.`, and nothing is logged | `ConfigWriter.write` on real files | the fix without `force: true`; a temporary file made elsewhere, so that `chmod` or `rename` fails instead |
| Given any value the writer accepts, of the pieces a reader treats apart, when it is written, then Bun and Effect read it back alike (property) | same | the writer accepting `$`, `"`, `\` or a carriage return, or writing bare all but blanks, `#`, quotes, `$` and `\`: 10 of 10 runs each |
| Given ten batches in handling, when one ends, then the eleventh is received and not before | `QueuePoll.poll` over the test's SQS | `batchesInFlight` 9, 11 or 100,000 |
| Given five failed receives, when 12,499 ms have passed, then there were five receives, and at 12,500 six | same | the cap at 4 s, 5.001 s or 60 s |
| Given a message its consume reported failed, when the batch settles, then it is hidden for 900 s, the queue's own visibility | same | `hide(retried, 0)`, or the poll's own visibility |
| Given a send SQS's client fails, when it fails, then `error.message` is `a send to the queue pinged failed` | the queue class's `send` | an empty text, as today |
| Given a row of another shape, when it is decoded, then it dies at `['value', 'createdAt']` | `SchemaRowCodec.decodeOne` | a codec that decodes no row; today's case stays green under it |
| Given a value for a column the variant never fills, when the variant is made, then it is refused at `['carrier', 'value']` | `SchemaField.Never` through `makeEffect` | `Schema.String` in place of `Schema.Never` |

- The property asks the writer what it accepts: its pieces include the four refused ones, and each value first passes `ConfigWriter.ensureWritable`. Its title names the pieces, as a lone surrogate, which no setting holds, is accepted and reads back changed.
- The old case "leaves no file behind when interrupted while it writes" interrupts at `chmod`, so it becomes "… interrupted after its write, before the rename".
- The case of the refused column reads the issue from `makeEffect`: `new PlacedOrder(…)` throws a plain `Error`, not a schema error.
- *Changed (part 355):* rows 4, 8 and 16 owe no new case, as no behaviour changes. `ConfigFields.encode`'s own case turns red when the filter keeps an absent setting.
- `red-test-questions-the-code-first`: no existing case turns red under this step. Two are made stricter (row 12), one gains an assertion (row 3), one is renamed.

**Assumed:**
- [N:ai] Assumed (decided, `behaviour-only-as-asked`): what does the shield cover? (a) the file write alone; (b) write, `chmod` and rename. Row 1. Pick (a): an interrupt at the other two leaves nothing behind.
- [N:ai] Assumed (decided, `log-recover-annotate-apart`): how does a failed cleanup speak? (a) `Warn`, "temporary settings file not removed"; (b) `Error`. Row 1. Pick (a): the write already fails with its own error.
- [N:ai] Assumed (decided, `error-carries-what-its-readers-read`): what does `QueueError` carry? (a) the queue's name in a field and in its text; (b) a fixed text. Row 3. Pick (a): a failed Run's text then says which queue.
- [N:ai] Assumed (decided, the Intent's "Preserve existing policies and behavior"): which of two bad keys does `ensureWritable` name? (a) the first as given, as today; (b) the first sorted, as `write` does. Row 2. Pick (a).
- [N:ai] Assumed (decided, `test-verdict-is-determined`): how is the interrupt shown? (a) by call order over the library's no-op file system; (b) on real files. Row 10. Pick (a): on real files today's code left no file about two times in three, so the case would often pass.
- [N:ai] Assumed (decided, `variation-is-a-value`): how does `createQueue` take a visibility? (a) an optional `Attributes`, as SQS names it; (b) a second helper. Row 14. Pick (a).

**Asked of each added thing** (`behaviour-only-as-asked`): the shield is packages-1, the warning and `force: true` are packages-5, and the text is packages-4. Without `force: true` the new warning would fire each time the write failed before making its file. No setting, option or export is added outside test support.

**What stays because a rule already holds there:**
- `Effect.orDie` at `queue-poll.ts:174`.
- `MessageQueue.layerSends`, `HandledQueue.buildConsume` and `HandledQueue.provide`, which are internal.
- *Changed (part 355):* the casts of row 7, of `ConfigFields.build` and of `DbFilter.encode`: only their reason gains the marker.

**For `Later`:** packages-3's end (Decision 3); a text that names the object's key when a stored object has no content type.

**Commits, in order.** *Changed (part 355):* the second revision's four, and a fifth. The first three are as they were, each green then on the stack of L4's fifth revision and L6. Commits 4 and 5 were checked on `HEAD`: type check, lint and format clean, 558 unit cases each.
1. `:bug: fix`: row 1, with its three cases and the renamed one.
2. `:bug: fix`: row 3, its assertion and chat's double.
3. `:white_check_mark: test`: the property with `settingValue`, `isAccepted` and `readBack` of row 10, and rows 11 to 15. It is green on today's writer, so it guards commit 4.
4. `:recycle: refactor`: rows 2 and 4 to 9. Its message names the S3 defect's new text as a side effect of the form, and `fromConfig`'s old error as unreachable.
5. `:recycle: refactor`: row 16.

**Size:** *Changed (part 355):* source 12 files, +195 −117; tests 11 files, +342 −105. Against the second revision: 5 files, +38 −61.

**Visible check:**

```sh
bun --bun vitest run --project unit packages   # 80 cases on HEAD; more once L4 has landed
make check
```

`Unverified:`
- **The e2e run and what else `make check` holds** beyond type check, lint, format and unit tests. Not run: `createQueue` with `VisibilityTimeout: '0'`, `QueuePoll` and `S3Bucket` on floci, and `HandledQueue.consume` in a real Lambda.
- **Row 9's sentence** on Postgres. The refuter showed it over the real layer on a stubbed `SqlClient`.
- **A send that times out after SQS took the message** was not provoked.
- **The interrupt runs** were made on macOS under Bun alone, not on Linux.
- **The whole stack.** *Changed (part 355):* over L4's tenth revision, L6's code and L7's v2 this diff applies whole, the type check is clean and 565 of 566 unit cases pass. The one red case is there without this diff too: a hunk of L7's `refresh-llm-price.command.ts` does not apply over L4's tenth revision. With L10's v2 and L11's fourth draft added, and L11's own text of `schema-field.test.ts` taken for the two hunks that clash, the type check is clean. L11's next draft is not seen.
