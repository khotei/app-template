L5's unit 2, `packages/`: an interrupted settings write leaves no file behind and a failed cleanup is heard, `QueueError` says what failed, the tests hold three poll limits and one invariant, and the queue, S3 and codec files take their final form. "packages-N" is a finding of [research/l5/packages.md](../l5/packages.md). This is the fifth revision: the third, settled by parts 282, 283 and 355, brought up to `1b3e00b3bf`, whose code is L6's, by the fourth, with the ends of the fourth's review; L7 is not under it. Files: `packages-shape-v5.diff` (26 files, +546 −231: source 12 files, +198 −116; tests and test support 12, +346 −110; docs 2, +2 −5), `commits/commit-1.diff` to `commit-6.diff`, which apply in turn and give the same tree, and `runs/`. No rule file or `CLAUDE.md` changes, so there is no rules diff.

**What changed since the fourth revision**

Each by an end of its review; commits 1 to 3 are the fourth revision's, byte for byte.

| Where | Was | Is |
|---|---|---|
| Rows 6 and 7, code | `encode`, `decode` and `ReadableModel` ask for a `Schema.Constraint` with the members listed by hand | they ask for Effect's own interface of those members, `Schema.ConstraintCodec` (`repos/effect/packages/effect/src/Schema.ts:855`), which `application/core/chat/__tests__/testing/chat.test-util.ts:47` already takes |
| Row 7, code | `makeUpdate` leaves its answer inferred | it states it, in a spelling that holds its body (Decision 8) |
| Row 17, docs | `testing.md` alone | also `docs/knowledge/roadmap.md`: its item on "`selectMany` rows encoded by hand" goes, as neither file it names holds such a row any more (`git grep`) |
| Commits | ids `L8.1` to `L8.6` | `L8.<r>`, as `L8.1` is taken |
| "What this buys" | both slips refused "in each of the six" | the wrong answer in all six; the dropped `orDie` in the four that have one |
| `Later`, `encodeInsert` | "one case holds it" | the type check does not refuse it; four unit cases do |
| "With L7" | no file in common | `roadmap.md` in common, no hunk near another; the two diffs apply together and are green |
| `Assumed:` | `encodeRow`'s empty call cites `one-home-per-requirement` | it rests on the `Later` lines alone |

At run time nothing changed: `schema-codec.ts` and `schema-row-codec.ts`, transpiled by Bun, are the same JavaScript as the fourth revision's. So the runs on Postgres, on real files and on the stand-ins are carried over, each file saying over which source it ran.

**What the fourth revision changed against the third** (its rows 6 and 7 say what now stands)

Rebuilt over the tree, the same change as before:
- Rows 7 and 12: the hunks of `schema-row-codec.ts`, `schema-field.test.ts` and `schema-row-codec.test.ts`, which L11 and L6 had moved. Every other hunk of the third revision applied as it was.

Redrawn, each by what decides it:

| Row | Was | Is | Decided by |
|---|---|---|---|
| 6 | `SchemaCodec.encode` and `decode` state their answer by the codec's own members (`Effect<Codec['Encoded'], …>`) | the same answer by three type parameters (`<A, I, R>`), row 16's spelling | a run (`runs/types-hold-the-bodies.txt`): with the settled spelling, a body that answers the value unencoded, or the row undecoded, compiles with 0 errors; today's inferred types refuse it with 11 and 4. With the parameters each is refused at its own line. He took this spelling for `decodeUnknownOne` and `decodeUnknownMany` in part 355, "so that the compiler holds their bodies" |
| 7 | `SchemaRowCodec.decodeOne` and `decodeMany` state theirs by the model's members | by type parameters, through a type `ReadableModel` | the same run: 0 errors for an undecoded row, 3 and 2 today |
| 7 | `makeUpdate` states its answer through a new type `Written`, read off the model's own members | the same `Written`, by three type parameters defaulted to those members, which no caller names; the marker at `keepWritten`'s cast stays. The fourth revision had left the answer inferred | two runs (`runs/types-hold-the-bodies.txt`) and `composed-function-states-its-type`. As settled, a body that answers the set as the row, or the row as the set, compiles with 0 errors; inferred, 6 and 2 errors at its callers and tests, none at its line; by parameters, one error at its line for each. Decision 8 |
| 7 | `makeInsert` states its answer | `SchemaModel.generateMinted` states its own, with the marker at its cast | `makeInsert` left the tree in L6. Of what replaced it, `encodeInsert` already states its answer; `generateMinted` does not (`composed-function-states-its-type`, `comment-says-why`, both form) |
| 17 | — | two sentences and one example that say `encodeRow` stubs a repository's `selectOne`, a method only `FileRepository` has | L6's `Later` line, which gives them to this step |

Left the Shape, as the tree no longer needs them:
- The hunk of `application/core/chat/infra/data/run.repository.ts` (row 16), with Decision 9: the repository now decodes by the whole `Run`, and both calls compile unchanged. Row 16 touches one file of `packages/` alone.

Stayed, though the audit (`research/l11/domain-acts-audit.md`) names it:
- **`toDotEnvLine` refuses and makes the line in one function (row 2).** The audit asks for a check that ends in nothing and a line made after it. No rule does:
  - `verb-marks-the-kind-of-work` binds an `ensure…`; `ensureWritable` already hands back nothing.
  - `pure-code-returns-plain-values`, in L11's text (not landed), says a computation that refuses returns "a `Result` of what it answers, if anything, and its failure", which is this function's type.
  - `act-that-refuses-is-one-static` holds for "a module's domain". It does say that elsewhere the unit runs the checks itself; `write` does so, by the one call that refuses.
  - Cost of splitting: a `write` that forgets the check would compile and store a value no reader reads back.
- **The unnamed `{ row, set }` of `makeUpdate` (row 7).** The audit calls it weak and ties it to an insert that takes a named variant. That is settled: an update takes the whole model (part 383). No rule asks the pair for a name.
- **Its other lines on `packages/`:** `DbClient.create`, `S3Bucket.download`'s `{ head, blob }`. The settled Shape leaves both; no rule text settles either.

With L7: the two steps share one file, `docs/knowledge/roadmap.md`: this step's hunk is at line 809, L7's at 490, 915, 1087 and 1129. L7's fourth revision passes `git apply --check` over this whole diff, and this diff over L7's. With both applied the type check and the lint exit 0 and the unit tests give 586 passed (`runs/apply-check.txt`), so neither step has a hunk to rebuild for the other.

`Already there:`
- The settings file is replaced only by an atomic rename (`packages/config/writer/config-writer.ts:80-86`).
- `QueuePoll`, `SqsEvent`, `S3Bucket`'s service shape, `DbClient.create` and `ConfigToggle` are not edited.
- `ConfigToggle.build`, `SchemaUnion.toTagged`, `DbFilter.encode` and `SchemaRowCodec.encodeInsert` state their answers.
- The glossary's *a refused send* stays the word for a send that failed.
- One comment outside this step goes false with row 4: `runtime/templates/lambda-worker.template.ts:15` names `Handled<…>`. L9 rewords it.

**Decisions:** 3, 4, 5 and 7 are the owner's; none is reopened.

1. **None of the kinds never deferred is met.**
   - **A security hole: no.** A settings file holds secrets. Its temporary copy is created at mode 0600, and git ignores both places (`.gitignore:10,24`). Interrupted 600 times, today's writer left 150 temporary files, every one empty; the fixed one left none (`runs/interrupts.txt`). What remains: a killed process may leave a copy with content, at 0600, and so may a removal the system refuses, which now warns.
   - **A loss of stored data: no.** In both runs the settings file was always whole, the old one or the new.
   - **A contract that cannot change once deployed: no.** No table, queue message, queue name or endpoint changes.
2. **Behaviour that changes:** the table under "What a caller or an operator can see".
3. **His, part 282: `DbTransaction.run` stays departed from `error-channel-holds-what-callers-settle`** (packages-3). Its type still carries the `SqlError` that `run` turns into a defect; this step says so in the doc, and the difference stays a `Later` line.
   - **Cost:** a `catchTag('SqlError')` past `run` compiles, is green over `DbTransaction.layerTest` and dies in production. No caller writes one today.
4. **His, part 283: the two queue tests share `Pinged` of `{ chatId, messageId }`** (row 13), as the log case checks two ids.
5. **His, part 283: the property runs 25 times,** each a file of at least 20 values (row 10), as each run starts a Bun process. Five broken writers were caught 50 times of 50.
6. **No commit edits a rule file or a `CLAUDE.md`.**
7. **His, part 355: what was taken and what was not.**
   - Taken: two casts and two `WORKAROUND` blocks of `queues.ts` (row 4); the cast of `ConfigFields.buildKeys` and one of the two of `ConfigFields.encode` (row 8); the exported types `Handled` and `HandledQueue` (row 4); the answers of `decodeUnknownOne` and `decodeUnknownMany` (row 16).
   - Not taken: the cast of `ConfigFields.build`; a fold of `decodeOne` and `decodeMany`, which stay two functions; `FileRepository`.
8. **`makeUpdate` states its answer by three type parameters.** `[D:ai]`, taken for the owner under his leave, his to strike. Its source: part 355, which chose this spelling for `decodeUnknownOne` and `decodeUnknownMany` "so that the compiler holds their bodies"; `composed-function-states-its-type`; and two runs (`runs/types-hold-the-bodies.txt`). The three options:
   - **(a) Taken: `A`, `I` and `RS`, defaulted to the update variant's own members, with `NoInfer` where the model is given.** The set answered as the row, the row answered as the set, and a `makeRowWith` that drops its `orDie` are each refused inside `schema-row-codec.ts`. Cost: three type parameters no caller names, on 16 more lines, on a function the `Later` list proposes to replace.
   - **(b) Inferred, as today and in the fourth revision.** Cost: it departs from the rule, and each of those slips is reported at its callers and tests, not at its line.
   - **(c) `Written` read off the model's members, as settled in the third revision.** Cost: the rule is met in words, but both swapped bodies compile with 0 errors.
   - Two details carry (a), each seen to fail without: the inner call is `makeRowWith(model.update)`, as naming `M['update']` there refuses the right body (TS2375, TS377004); without the defaults and `NoInfer`, `Run.cases[run.status]` does not compile (`run.repository.ts:67`, TS2345).
9. **`first of its kind` rows:** none.

**Names.** New: `toDotEnvLines`, `ConfigEntry` (`config-writer.ts`), `ReadableModel` and `Written` (`schema-row-codec.ts`, unexported), `QueueError.queue`, `buildPingedBody` and `Ponged.ping` (test support). Renamed: `provideHandle` → `toProvidedHandle`, `createUpload` → `buildUpload` (both private). Gone: `toQueueHandlers`, the type `Handled`, the type export of `HandledQueue`. No name holds `Aggregate` or `Service`.

**Flows**

```
write(entries)
  toDotEnvLines ──refused──▶ defect naming the key, no file made
  writeFileString(temporary, 0600)   an interrupt waits here
  chmod ─▶ rename(temporary, path)
     └─ failure, interrupt, defect ─▶ remove(temporary, force) ──refused──▶ Warn, own error kept
```

```
send(message) ──▶ host's send ──fails──▶ QueueError { cause, queue }
  ask, retry: catchTag('QueueError') ─▶ the Run is failed, its stored text names the queue
```

**Rows.** Neighbours are at `1b3e00b3bf`.

| # | Unit | Finding | Neighbour |
|---|---|---|---|
| 1 | `packages/config/writer/config-writer.ts`: `write` shields its file write, logs a failed cleanup | 1, 5 | `application/core/chat/use-cases/ask-message.use-case.ts:116`; `packages/aws/queue/queue-poll.ts:181` |
| 2 | same file: `toDotEnvLine`, `toDotEnvLines`, `ensureWritable` | 8, 9 | `application/supporting/usage/adapters/llm-price-page.client.ts:103` (a value or a refusing text as a `Result`); `kernel/data/data-where.ts:49` (`Match.when`) |
| 3 | `packages/aws/queue/queue-error.ts`: `QueueError`; the docs of `QueueSend.send` (`message-queue.ts:24`) and `layerSend` (`queues.ts`) say "fails", not "refuses" | 4 | `application/core/chat/domain/run/run.model.ts:38` |
| 4 | `packages/aws/queue/queues.ts`: names, `consume` as a pipe, `fromConfig`'s defect, stated types, marker; `toQueueHandlers` and two casts go; `Handled` goes, and `index.ts` no longer exports `HandledQueue` | 10, 11, 12, 15, 19; part 355 | `HandledQueue.poll`, same file; for `& this` and `& Q`, `QueueHandlers.handle`'s `queue: Admitted<Q, H, K> & K` |
| 5 | `packages/aws/s3/s3.client.ts`: `ObjectMetadata.decode`, `.build`, `buildUpload` | 7, 12 | `ObjectMetadata.buildInlineFileName`, same file |
| 6 | *Redrawn.* `packages/schema/schema-codec.ts`: `encode`, `decode` | 15 | row 16's `<A>` |
| 7 | *Redrawn.* `packages/schema/schema-row-codec.ts`: `decodeOne`, `decodeMany`, `makeUpdate`, the marker at `keepWritten`; `schema-model.ts`: `generateMinted` | 15, 19 | `encodeInsert` and `WritableModel`, same file |
| 8 | `packages/config/config-fields.ts`, `packages/db/db-filter.ts`: a marker at each cast; `buildKeys` with no cast, `encode` with one | 19; part 355 | the marker over the cast at `queues.ts:103`; for `buildKeys`, `ConfigFields.build` beside it |
| 9 | `packages/db/db-transaction.ts`: doc of `run` | 3 | — |
| 10 | `config-writer.test.ts`: three cases, one renamed, a property | 1, 5, 13 | `application/core/chat/__tests__/domain/run/run.model.test.ts:37`; `scripts/__tests__/testing/cli.test-layer.ts:7` |
| 11 | `queue-poll.test.ts`: three limits | 2 | its own `yieldNow` counts |
| 12 | `schema-row-codec.test.ts`, `schema-field.test.ts`: the refused path | 14 | `run.model.test.ts:76` |
| 13 | new `packages/aws/queue/__tests__/testing/queue.test-fixture.ts`, used by `message-queue.test.ts` and `queues.test.ts` | 16 | `application/generic/user/__tests__/testing/user.test-fixture.ts` |
| 14 | `packages/aws/__tests__/testing/e2e/queue.test-util.ts`: `createQueue` takes `Attributes`; `queue-poll.e2e.ts` drops its own | 16 | itself |
| 15 | `queue-poll.e2e.ts:6`, `s3.client.e2e.ts:6`: inner aliases | 17 | `packages/db/__e2e__/db-transaction.e2e.ts:6` |
| 16 | `packages/schema/schema-row-codec.ts`: `decodeUnknownOne`, `decodeUnknownMany` answer by the member's own type | part 355 | the `<A>` of `kernel/data/file/file.repository.ts:29` |
| 17 | *New.* `packages/testing/schema.test-util.ts`: the doc of `encodeRow`; `docs/knowledge/testing.md`: the example of scripted reads; `docs/knowledge/roadmap.md`: a stale item goes | L6's `Later` line; the fourth revision's review | `issuesOf`'s doc, same file; `application/core/chat/__tests__/use-cases/ask-message.use-case.test.ts:60` (`getOne` stubbed by the model) |

One hunk sits outside `packages/` and `docs/knowledge/`: `application/core/chat/__tests__/testing/chat-queue.test-fake.ts` builds a `QueueError`, whose `queue` is now required, so it cannot wait.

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
- Its two `catchTag` readers stay (`ask-message.use-case.ts:102`, `retry-message.use-case.ts:80`), and their cases pass.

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
map<X>(this: Complete<Q, H, E, R, S> & this, build: (handled: HandledOf<Q, E, R, S>) => X): Array<X>
fromConfig(this: Complete<Q, H, E, R, S> & this, key: string): Config.Config<HandledOf<Q, E, R, S>>
//   its inner mapError to a ConfigError becomes:
//   // `Config.Literals` admits only a name of the list.
//   Effect.orDie
// Queues
static make<const Q extends ReadonlyArray<QueueClass>>(...queues: OneQueueEach<Q> & Q): Queues<Q>
decodeUrls(urls): Config.Config<ByQueue<Q, string>>
layerSendFromUrls(urls): Layer.Layer<QueueServices<Q>, never, SQSService>
layerSendFromBinding<RQ>(declare):
  Layer.Layer<QueueServices<Q>, never, Exclude<Exclude<RQ, Scope.Scope>, SendMessage>>
```

- **`fromConfig`'s old error could not be reached:** the names given to `Config.Literals` and the list searched are the same `handled`.
- **What goes:** `toQueueHandlers` with its cast and `WORKAROUND`, the cast and `WORKAROUND` in `Queues.make`, the exported type `Handled`. The class `HandledQueue` stays exported from `queues.ts`, as its unit file builds it.
- **What a wrong list gets** (the third revision's probe, not rerun): still refused with `noHandlerFor: "b"`, `handledTwice: "a"` and `two queues share the name: a`, the last in four lines where it was one.
- The last type is nested because tsc refuses `Exclude<RQ, Scope.Scope | SendMessage>` while `RQ` is open.
- `consumeQueueMessages`: `repos/alchemy/packages/aws/src/SQS/QueueEventSource.ts:98-121`. On a stand-in event source, `consume` gave the same declaration, batch size, handled messages and one build of the services before and after (`runs/consume-and-s3.txt`).

**Row 5, `s3.client.ts`:**

```ts
static readonly decode = ({ ContentDisposition, ContentType }): Option.Option<ObjectHead>
// download and head: Effect.fromOption(ObjectMetadata.decode(object))
ContentDisposition: UndefinedOr.map(fileName, (name) => ObjectMetadata.buildInlineDisposition(name)),
function buildUpload(key: string, options: PutOptions)   // was createUpload
```

On a stubbed S3, `put`, `head` and `download` gave the same results before and after, but for the defect's text (same file).

**Rows 6, 7 and 16, the codecs.** *Rows 6 and 7 redrawn.*

```ts
// SchemaCodec
static readonly encode = <A, I, R>(codec: Schema.ConstraintCodec<A, I, unknown, R>) => …
                                    // (value: A): Effect.Effect<I, never, R>
static readonly decode = <A, I, R>(codec: Schema.ConstraintCodec<A, I, R, unknown>) => …
                                    // (encoded: I): Effect.Effect<A, never, R>

/** A model that decodes the row `I` into `A`. */
type ReadableModel<A, I, R> = Model.Any & Schema.ConstraintCodec<A, I, R, unknown>
/** What an update writes of its variant's value or row `A`: the keys its input holds, and `K`. */
type Written<A, K> = Types.Simplify<Partial<A> & Pick<A, Extract<K, keyof A>>>
// SchemaRowCodec
decodeOne<A, I, R>(model: ReadableModel<A, I, R>):
  (row: Option.Option<I>) => Effect.Effect<Option.Option<A>, never, R>
decodeMany<A, I, R>(model: ReadableModel<A, I, R>):
  (rows: ReadonlyArray<I>) => Effect.Effect<ReadonlyArray<A>, never, R>
decodeUnknownOne<A>(model: Schema.Top & { readonly DecodingServices: never; readonly Type: A }):
  (row: Option.Option<unknown>) => Effect.Effect<Option.Option<A>>
decodeUnknownMany<A>(the same): (rows: ReadonlyArray<unknown>) => Effect.Effect<ReadonlyArray<A>>
/** …
 * `A`, `I` and `RS` are the variant's own, never named by a caller: read off `M` in the answer's
 * type, they would let a body that answers the value as the row compile.
 */
static readonly makeUpdate = <
  M extends UpdatableModel,
  A extends object = M['update']['Type'],
  I extends object = M['update']['Encoded'],
  RS = M['update']['EncodingServices'],
>(
  model: M & {
    readonly update: Schema.ConstraintCodec<NoInfer<A>, NoInfer<I>, unknown, NoInfer<RS>>
  },
) => …  // makeRowWith(model.update), no type argument; its input's type and its body unchanged
  // (input): Effect.fn.Return<
  //   { readonly row: Written<I, Renewed<M>>; readonly set: Written<A, Renewed<M>> }, never, RS>
// SchemaModel
generateMinted<M extends InsertableModel>(model: M): Effect.Effect<Minted<M>>
```

- **What this buys:** a body that answers its input is refused on the function's own line in all six (`encode`, `decode`, `decodeOne`, `decodeMany`, `decodeUnknownOne`, `decodeUnknownMany`), and a dropped `Effect.orDie` in the four that have one: `decodeOne` and `decodeMany` call `SchemaCodec.decode`. `makeUpdate`'s two swapped bodies are refused on its line too (Decision 8).
- **Its cost:** two callers that hold a codec left generic name the three types as type arguments, as tsc infers `unknown` there: `makeRowWith` in `schema-row-codec.ts` and `encodeRow` in `packages/testing/schema.test-util.ts`. Every other caller compiles unchanged, `makeUpdate`'s three among them (`chat.repository.ts:87`, `run.repository.ts:67`, `llm-price.repository.ts:57`).
- A run-time case already turns red under a codec that decodes no row (`runs/wrong-bodies.txt`), so the types are a second hold, not the only one.
- `encodeInsert` compiles when it answers its record unencoded, today and after; four unit cases turn red. It is not a row of this step: `For Later`.

**Row 8, the markers.** Each is `WORKAROUND(no issue):`, at its own cast, with what the cast asserts and when it goes.

```ts
/** Each field's key, for a text that names it. */
static readonly buildKeys = <K extends string>({ fields }: {
  readonly fields: Readonly<Record<K, ConfigField>>
}): Readonly<Record<K, string>> => Rec.map(fields, (_, key) => key)
// encode, inside its Effect.map
(encoded) =>
  Rec.filter(encoded, (setting) => Predicate.isNotUndefined(setting)) as ConfigEntriesOf<F>
```

`buildKeys` answers a `string` a key where it answered the key's own literal; no caller reads the literal (`kernel/config/app-env.ts:56`, `config-stage.ts:48`).

| Cast | Asserts | Goes when |
|---|---|---|
| `ConfigFields.build` | each field's key and the type its `Config` reads | `Rec.map` keeps a generic record's keys |
| `ConfigFields.encode` | each field's key and its encoded type | a filter over a generic record keeps each key with its own value type |
| `DbFilter.encode` | a table's filter is one Drizzle's own queries take | `relationsFilterToSQL` takes a table's own filter |
| `keepWritten`, `SchemaModel.generateMinted` | the type of keys picked at run time | a pick by keys known at run time alone can be typed |

**Row 9, doc of `run`:** "Runs `self` in one transaction. Under `DbTransaction.layer` a `SqlError` is a defect, the transaction's own and one `self` fails with, which the type still carries: a catch of it past `run` never runs there, though it does under the two test layers, which hand it on." Seen on Postgres (`runs/postgres-cases.txt`).

**Rows 13, 14 and 17, test support:**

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
)
// schema.test-util.ts
/** A helper: a read of one row that finds `value`, encoded as `model`'s row. */
export const encodeRow = …           // its signature unchanged
// docs/knowledge/testing.md
const orders = { getOne: () => Ref.get(found) }
// docs/knowledge/roadmap.md: the two lines of "`selectMany` rows encoded by hand; …" go
```

`apps/e2e/testing/stand.test-layer.ts:41` passes no options to `createQueue`, so its queue keeps SQS's own attributes.

**Examples.** Each was seen red under the body named (`runs/wrong-bodies.txt`).

| Given / When / Then | Seam | Turned red by |
|---|---|---|
| Given a settings write held open, when its fiber is interrupted and the write then ends, then the temporary file is removed after it | `ConfigWriter.write` over `FileSystem.layerNoop` | today's code |
| Given a refused `chmod` and a refused removal, when settings are written, then the write fails with the `chmod`'s error and one `Warn` carries the removal's | same | today's code; the line at `Error` |
| Given a missing folder, when settings are written, then `writeFile` fails `NotFound` on a path that starts `<folder>/absent/app.env.`, and nothing is logged | `ConfigWriter.write` on real files | the fix without `force: true`; a temporary file made elsewhere |
| Given any value the writer accepts, of the pieces a reader treats apart, when it is written, then Bun and Effect read it back alike (property) | same | the writer accepting `$`, `"`, `\` or a carriage return, or writing bare all but blanks, `#`, quotes, `$` and `\`: 10 of 10 runs each |
| Given ten batches in handling, when one ends, then the eleventh is received and not before | `QueuePoll.poll` over the test's SQS | `batchesInFlight` 9, 11 or 100,000 |
| Given failing receives, when 12,499 ms have passed, then there were five, and at 12,500 six | same | the cap at 4 s, 5.001 s or 60 s |
| Given a message its consume reported failed, when the batch settles, then it is hidden for 900 s, the queue's own visibility | same | `hide(retried, 0)`, or the poll's own visibility |
| Given a send SQS's client fails, when it fails, then `error.message` is `a send to the queue pinged failed` | the queue class's `send` | an empty text, as today |
| Given a row of another shape, when it is decoded, then it dies at `['value', 'createdAt']` | `SchemaRowCodec.decodeOne` | a codec that decodes no row; today's case stays green under it |
| Given a value for a column the variant never fills, when the variant is made, then it is refused at `['carrier', 'value']` | `SchemaField.Never` through `makeEffect` | `Schema.String` in place of `Schema.Never` |

Rows 4 to 9, 16 and 17 owe no new case, as no behaviour of theirs changes but the defect's text of row 5, which no case reads.

**Assumed:**
- [N:ai] Assumed (`decided`, a run of mine, part 355 and `composed-function-states-its-type`): how do rows 6 and 7 state their types? (a) by type parameters, two generic callers naming them; (b) not at all, as today: a wrong body is refused at its callers, a dropped `orDie` in other files; (c) as settled: a wrong body compiles. Pick (a).
- [D:ai] Assumed (`decided` for the owner under his leave, his to strike; part 355, `composed-function-states-its-type` and two runs): how does `makeUpdate` state its answer? (a) by three type parameters defaulted to the variant's members, which no caller names, 16 more lines; (b) not at all, as today: a departure from the rule, a wrong body refused at its callers alone; (c) through `Written` read off the model, as settled: a set passes as the row. Row 7, Decision 8. Pick (a).
- [N:ai] Assumed (`decided`, the brief's "redrawn on what replaced it"): does `generateMinted` take row 7's stated type and row 8's marker? (a) yes; (b) no, left with its cast and a plain comment. Pick (a): with its `orDie` and cast dropped, tsc then reports two errors on its line instead of 41 elsewhere.
- [N:ai] Assumed (`decided`, L6's `Later` lines): does `encodeRow` keep its last empty call, `encodeRow(model)(value)()`? (a) yes, its doc alone corrected; (b) no, with four callers in `application/` edited. Row 17. Pick (a).
- [N:ai] Assumed (`decided`, `behaviour-only-as-asked`): what does the shield cover? (a) the file write alone; (b) write, `chmod` and rename. Row 1. Pick (a): an interrupt at the other two leaves nothing behind.
- [N:ai] Assumed (`decided`, `log-recover-annotate-apart`): how does a failed cleanup speak? (a) `Warn`; (b) `Error`. Row 1. Pick (a): the write already fails with its own error.
- [N:ai] Assumed (`decided`, `error-carries-what-its-readers-read`): what does `QueueError` carry? (a) the queue's name in a field and in its text; (b) a fixed text. Row 3. Pick (a).
- [N:ai] Assumed (`decided`, the Intent's "Preserve existing policies and behavior"): which of two bad keys does `ensureWritable` name? (a) the first as given, as today; (b) the first sorted, as `write` does. Row 2. Pick (a).
- [N:ai] Assumed (`decided`, `test-verdict-is-determined`): how is the interrupt shown? (a) by call order over the no-op file system; (b) on real files, where today's code often leaves no file. Row 10. Pick (a).
- [N:ai] Assumed (`decided`, `variation-is-a-value`): how does `createQueue` take a visibility? (a) an optional `Attributes`, as SQS names it; (b) a second helper. Row 14. Pick (a).

No `[Q:ai]`: each choice above has a source.

**What a caller or an operator can see**

| Who | Before | After | Reason |
|---|---|---|---|
| Operator who interrupts a command while it writes settings (`runtime/common/app-env.ts:71`, `scripts/worktree/worktree.service.ts:182`) | may find an empty `app.env.<x>.tmp` or `.env.<x>.tmp` | finds none; the interrupt waits for that one small write | packages-1 |
| The same, when the removal itself fails | silence | one `Warn`, `temporary settings file not removed`, with the platform's error, which names the path and no value | packages-5 |
| Operator reading the log, or the stored text of a Run whose send failed | `QueueError: ` and an empty text, then `[cause]: Error: …` | `QueueError: a send to the queue user-message-created failed`, then the same `[cause]` | packages-4 |
| Operator reading the defect of a stored object with no content type | `NoSuchElementError` with no text of its own | the same error, its text `Effect.fromOption: Option.none` | a side effect of row 5's form |
| User; a person running `make` otherwise | — | nothing | neither text is served |

The third text says a send failed, never that the queue refused it: a timeout is wrapped too, and SQS may hold the message all the same.

**Asked of each added thing** (`behaviour-only-as-asked`): the shield is packages-1; without it a temporary file outlives the interrupt. The warning is packages-5; without it a copy of the secrets stays unheard. `force: true` keeps that warning from firing each time a write failed before making its file. The text is packages-4; without it a failed Run's record names no queue. No setting, option or export is added outside test support.

**Who calls what is retyped.** The whole repository type-checks with these types.
- **L9 (`runtime/`):** `consume` at `runtime/templates/lambda-worker.template.ts:69`; `map` and `fromConfig` at `runtime/apps/workers.app.ts:30,38`; `layerSendFromBinding` at `runtime/apps/api.app.ts:30`.
- **L10 (`apps/`):** `HandledQueue.poll` at `apps/workers/workers.layer.ts:68`; `QueueHandlers.map` at `apps/workers/workers.main.ts:19`; `layerSendFromUrls` at `apps/api/api.layer.ts:80`; `provide` and `decodeUrls` at `apps/queues/queues.ts:32,52`.

**Commits, in order.** Each is whole and green alone (`runs/commit-<n>-checks.txt`; 0 is the BASE). `<r>` is set at the build from the next free id, in the table's order.

| # | Subject | Holds | Unit cases, whole project |
|---|---|---|---|
| 1 | `:bug: fix(chat-domain-unions): L8.<r> Leave no temporary settings file behind` | row 1, its three cases, the renamed one | 565 |
| 2 | `:bug: fix(chat-domain-unions): L8.<r> Name the queue whose send failed` | row 3, its assertion, chat's double | 565 |
| 3 | `:white_check_mark: test(chat-domain-unions): L8.<r> Hold the poll's limits and the writer` | the property of row 10, rows 11 to 15 | 570 |
| 4 | `:recycle: refactor(chat-domain-unions): L8.<r> State the packages' types and drop casts` | rows 2 and 4 to 9 | 570 |
| 5 | `:recycle: refactor(chat-domain-unions): L8.<r> Hold an unknown row's decode to its type` | row 16 | 570 |
| 6 | `:memo: docs(chat-domain-unions): L8.<r> Say what encodeRow and a scripted read do` | row 17 | 570 |

The BASE has 562. Commit 3 is green on today's writer, so it guards commit 4. Commit 4's message names the S3 defect's new text as a side effect of the form, and `fromConfig`'s old error as unreachable; it carries a `Decision:` paragraph for the type-parameter spelling of rows 6 and 7, and one for `makeUpdate` with Decision 8's three options.

**Cases removed or edited, by commit**

| Commit | Case | What happens | What holds its claim now |
|---|---|---|---|
| 1 | `leaves no file behind when interrupted while it writes` | renamed `… interrupted after its write, before the rename`, as it interrupts at `chmod`; its body unchanged | itself; the interrupt during the write is the new `removes its temporary file once the write an interrupt met has ended` |
| 2 | `fails a send SQS refuses with a QueueError of its cause, …` | renamed, one assertion added on the text | itself |
| 3 | `writes each value bare or in double quotes, …` | its two readings move into `readBack`; the same values expected | itself |
| 3 | `is none on a variant built without it, and refuses a value` | split: `assert.throws` passed on any throw | `is none on a variant built without it` and `refuses a value a variant is built with, naming the column` |
| 3 | `dies on a row of another shape` | made stricter: the path in place of "is a schema error" | itself |
| 3 | the cases of `message-queue.test.ts`, `queues.test.ts`, `queue-poll.e2e.ts` | take the shared fixture or `createQueue`; no expectation changes | themselves |

No case is removed, and no existing case turned red under this step.

**Visible check:**

```sh
bun --bun vitest run --project unit packages   # 81 cases before the step, 89 after
make check
```

**For `Later`:**
- packages-3's end (Decision 3).
- A text that names the object's key when a stored object has no content type.
- `SchemaRowCodec.encodeInsert` compiles when it answers its record unencoded: the type check does not refuse it; four unit cases do (three of its own and one of `SchemaField.Never`, `runs/types-hold-the-bodies.txt`). `makeUpdate`'s spelling may hold it too, not tried here.
- `makeUpdate`, `keepWritten` and `makeRowWith` still serve a partial record no production caller hands them (L4's D5): an `encodeUpdate(model)(record)` would take their place, and could be held to its type.
- `docs/knowledge/architecture.md:337` gives `QueueHandlers` a `poll(urls)`; the code has `HandledQueue.poll(url)` alone.
- `packages/aws/queue/queues.ts` holds three exported classes (packages-18), asked at this step's close.

`Unverified:`
- **Everything on the AWS emulator:** `createQueue` with `VisibilityTimeout: '0'`, `queue-poll.e2e.ts`, `s3.client.e2e.ts`, `kernel/data/__e2e__/file/file.repository.e2e.ts`, `apps/e2e`, and `HandledQueue.consume` in a real Lambda.
- **What else `make check` holds** beyond type check, lint, format, unit tests and doc-lint: `api-client-check`, `link-check`, `migration-check`, `sh-lint`, the e2e run.
- **A send that times out after SQS took the message** was not provoked.
- **The interrupt runs** were made on macOS under Bun alone, not on Linux.
- **The compile errors of a wrong queue list** are the third revision's probe, not rerun.
- **Over L7's code:** the final cut applies over L7's fourth revision, with type check, lint and unit tests green; its Postgres and emulator cases were not run there.
- **The runs carried over** (Postgres, interrupts, `consume` and S3, 27 of the 30 wrong bodies) were made over the fourth revision's source or an earlier one, not repeated over this one.
