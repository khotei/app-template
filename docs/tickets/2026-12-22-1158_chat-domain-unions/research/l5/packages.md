# L5's pass: `packages/`

L5's read-only pass (`request.md`, parts 238 and 261), run 2026-12-23 on
`refactor/chat-domain-unions-L4` at `f0ec6f42c6` as a workflow of twelve `researcher`s on
`opus high`; [report.md](report.md) is its gathered report and
[reference.md](reference.md) the reference its readers were held to. Kept as the agents
returned it; the decisions on it are in `lab.md`, not here.

---

## The folder's role

`packages/` is the lowest part of the tree: `schema` < `config` < `db`, `aws`, `ui`, with `testing` as test support over `schema`. `packages/CLAUDE.md:3-6` says a package knows no app and takes the app's things as a parameter; the settings the web reads are the one exception. It has no domain, no stored model, no use case and no actor, so the patterns that need one (P1, P2, P7, P9, P16, P17, P19, P22, P28) have nothing to hold on to. `packages/` is instead where the mechanisms behind chat's patterns live: `SchemaUnion`, `SchemaField.Never`, `SchemaRowCodec`, `DbTransaction`, `MessageQueue`, `ConfigFields`. For this folder I read "model" as a tool's own record (an SQS event, an upload's state, a declaration of settings), "check" as a refusal over a value handed in, "variant" as a queue of a list or the Option in a fold, and "setting" as a parameter. What carries over in full: pure code apart from effects, failures typed exactly, a step and its cleanup shielded from interrupts, outside answers decoded at the edge, and rules tested at their edges. The folder is already close to the reference. The real gaps are one interrupt bug in the settings writer, limits of the queue poll that no test holds, one method whose error type is wider than what it raises, and a handful of form breaks. All probes ran in a copy of the folder under the scratchpad, since removed; the tree was not edited (`git status --short packages` is empty). Nothing against floci or Postgres was run. HEAD was `9467f2c1dd`.

## Each pattern here

| pattern | verdict | how |
|---|---|---|
| P1 One variant per case | does not apply | No model with a life cycle or kind is stored or decoded here (`packages/CLAUDE.md:3-6`). The nearest thing is the fold state of a multipart upload, `UploadState` (`packages/aws/s3/s3.client.ts:77-83`), where `uploadId` is none exactly while `parts` is empty. It is a tool's private state; see packages-20, Speculative. |
| P2 One spread list with a never-filled column | does not apply | No union of stored variants is declared here. The package supplies the mechanism (`SchemaField.Never`, `packages/schema/schema-field.ts:11`) and uses it in tests alone. |
| P3 Total match over a closed set | applies adapted | The closed sets are type-level: the queues of a list. Totality is held by the type `Complete` (`packages/aws/queue/queues.ts:71-75`), which refuses `map`, `poll` and `fromConfig` while a queue lacks its handler. One run-time ternary over a closed union is left, `Redacted \| string` (packages-9). |
| P4 Match an Option or Result, or return early | applies as it is | Followed: `Option.match` at `s3.client.ts:198`, `UndefinedOr.match` at `config-writer.ts:72` and `db-filter.ts:35`; early returns where one side leaves at `queue-poll.ts:116` and `s3.client.ts:218,227`. No finding. |
| P5 A refusing check is a pure function returning a Result | applies adapted | The 'check' is a refusal over a value of a file format or of an SDK's answer. Two pure functions answer an Effect instead: `toDotEnvLine` (packages-8) and `ObjectMetadata.decode` (packages-7). `DbQuery.unwrapError` stays: its two outcomes are a failure and a defect, which a Result cannot hold. |
| P6 Check and build apart | does not apply | The one check a caller composes is `ConfigWriter.ensureWritable` (`config-writer.ts:103`), called by `scripts/worktree/worktree.service.ts:163` before its first change. `write` makes the same check itself, so a skipped call only loses the early refusal. A narrowed `WritableEntries` type would make `write` rely on an earlier call, which `method-applies-its-own-rules` refuses. |
| P7 Each arrow of a life cycle is a typed function | does not apply | No status of the codebase's own is here. A queue message's visibility and an upload's opening are SQS's and S3's life cycles. |
| P8 A decision answers a tagged outcome | does not apply | No choice here has two or more outcomes that carry different data to different effects. `handleBatch` splits one list into retried and done (`queue-poll.ts:145-148`): a filter. |
| P9 A maker only where making decides a rule | does not apply | No business rule (`domain-lives-in-modules`). Its outside reading, no name for a single library call, holds: no one-call wrapper was found in production code. |
| P10 Pure functions as statics of a named group | applies as it is | Every exported function is a static of a group: `SchemaCodec`, `SchemaId`, `DbFilter`, `DbQuery`, `ConfigFields`, `ClassName`. Inner pieces are unexported above the class, as `packages/CLAUDE.md:12-13` says. One file holds three groups (packages-18). |
| P11 A pure helper in a file named for its subject | applies as it is | `packages/schema` and `packages/config` are the generic level the pattern names; there is no `utils` or `common` folder. No finding. |
| P12 A constraint lives in its schema | applies as it is | `ConfigFields.Port` (`config-fields.ts:34`), `SchemaId.build`, `SqsEvent` (`sqs-event.ts:4`). The one outside number read past a schema is SQS's visibility (packages-6). `WebEnv.API_PROXY_URL` is a plain string (`ui-web-env.ts:12`): one reader, written by the stack, so no finding. |
| P13 Derived subsets; an unavoidable copy compared by a test | applies as it is | `apiRoute` derives its glob, regex and rewrite from one prefix (`ui-api-route.ts:1-15`). `ConfigFields.Port` copies Effect's unexported `PortSchema` (`repos/effect/packages/effect/src/Config.ts:902`) and is compared with `Config.Port` by a table (`config-fields.test.ts:28-47`). No finding. |
| P14 Shapes derived from the declaration | applies adapted | The 'model' is a queue's class or a struct of settings: `MessageOf`, `QueueServices`, `ConfigEntriesOf`, `SqsEvent['Records'][number]` are all derived. The where types and their names need a model and do not apply. No finding. |
| P15 A type parameter carries the variant | applies as it is | The variant is a queue of the list or a model's variant: `HandledQueue<K, …>`, `QueueHandlers.handle<K>`, `SchemaRowCodec.makeUpdate<M>`, `ConfigFields.build<F>`. No overload per variant and no cast at a caller. No finding. |
| P16 The repository holds no rule | does not apply | No record and no repository. Its principle, policy passed in as a value, is `packages/CLAUDE.md:5`. The one policy held here is `QueuePoll.batchesInFlight`, already on the roadmap (:731). |
| P17 A rival's rule is a guard in the write | does not apply | No stored state of ours has rival writers here. The settings file is replaced whole by an atomic rename (`config-writer.ts:81-83`), a different problem. |
| P18 Load, decide, act | applies as it is | `ConfigWriter.write` refuses every value before it touches the disk (`config-writer.ts:70-81`); `QueuePoll.poll` reads the queue's visibility before the first receive (`queue-poll.ts:112-119`), and a test holds that order (`queue-poll.test.ts:138`). No finding. |
| P19 One use case per command | does not apply | Application layer only. `packages/` holds what it uses, `DbTransaction.run` and `MessageQueue`. |
| P20 Plumbing on the step it serves | applies as it is | Followed: the further arguments of `Effect.fn` at `s3.client.ts:258-289` and `message-queue.ts:130-135`, pipes on a step at `queue-poll.ts:171-176`. One function wraps `Effect.gen` where its sibling is a pipe (packages-11). |
| P21 Uninterruptible from a write to its follow-up | applies adapted | The 'write' here is a file on disk and its 'follow-up' is the cleanup that must see it. `config-writer.ts:81-86` lets an interrupt land inside the file write, so the cleanup runs too early (packages-1). The S3 multipart upload is safe: it opens in `Effect.acquireRelease` (`s3.client.ts:186`). |
| P22 Started work always ends | applies adapted | No stored status. The part it plays here is a resource cleaned on any exit: the upload is aborted (`s3.client.ts:190-193`), a batch is given back to the queue within 30 s. The settings writer's cleanup fails silently (packages-5). |
| P23 A failure settled once, by tag | applies as it is | `catchTag('NoSuchKey')` and `catchTag('NotFound')` at `s3.client.ts:266,274`; a refused send typed as `QueueError`. Three departures: the error type of `DbTransaction.run` (packages-3), a bare `ignore` (packages-5), a typed error for a case that cannot come (packages-10). |
| P24 The error's class tells where it goes | applies as it is | `QueueError` is a `Data.TaggedError` that never reaches the wire and keeps the client's error as `cause`, as asked; it has no text of its own (packages-4). |
| P25 An outside answer decoded at the edge | applies adapted | The words are the tool's, as there is no domain. An SQS batch is decoded by `SqsEvent` (`queue-poll.ts:132`), an object's head by `ObjectMetadata.decode`. The queue's visibility is read by `Number(…)`, so a malformed one passes (packages-6). |
| P26 A setting is a unit of its own | applies adapted | A package takes a setting as a parameter: `layerClientFromConfig(config)`, `S3Bucket.layer({ bucket })`, `ConfigWriter.layer({ path, header })`. It reads none by name, except `WebEnv`, the exception `packages/CLAUDE.md:5-6` states. No toggle exists here. |
| P27 A service only for what the context gives | applies as it is | `S3Bucket`, `ConfigWriter`, `DbTransaction` and the queues' sends are services with their layers as statics; every dependency stays open, so there is no `layerNoDeps`, as the rule asks. `QueuePoll.poll` and `DbMigration.apply` read a client from the context as programs a process runs once. No finding. |
| P28 One unit per actor and aggregate | does not apply | No actor and no aggregate. |
| P29 Names tell the act | applies adapted | The reader's words are the tool's. Three names depart from the closed list of verbs: `provideHandle`, `createUpload`, `DbClient.create` (packages-12). |
| P30 A rule tested once as a value; a flow by its order | applies as it is | The limits of the poll loop and a round trip stated over any value lack their cases (packages-2, packages-13), and two cases accept any failure of a kind (packages-14). No file of the folder uses a property (`git grep -ln 'prop(' -- packages` lists none), where other parts have four. |

## Findings kept after the second reading: 23


### packages-1 — bug, shown

**Where:** packages/config/writer/config-writer.ts:81-86

**Cites:** P21 (with P22); the method's own doc, `packages/config/writer/config-writer.ts:52-56`

**Now:**

An interrupt that lands while the temporary file is being written leaves that file beside the target.
```ts
yield* fs.writeFileString(temporary, text, { mode: 0o600 }).pipe(
  Effect.andThen(fs.chmod(temporary, 0o600)),
  Effect.andThen(fs.rename(temporary, path)),
  Effect.onError(() => fs.remove(temporary).pipe(Effect.ignore)),
)
```
My reading of the cause: on an interrupt the platform only aborts Node's `writeFile` by a signal and does not wait for it (`repos/effect/packages/platform/node-shared/src/NodeFileSystem.ts:743-760`), so the removal can run before the file exists. The present test interrupts at the `chmod`, after the write, and misses this.

**Becomes:**

The write itself is uninterruptible, so the cleanup always runs after it:
```ts
yield* fs.writeFileString(temporary, text, { mode: 0o600 }).pipe(
  Effect.uninterruptible,
  Effect.andThen(fs.chmod(temporary, 0o600)),
  …
```
With a case that interrupts during the write.

**Changes behaviour:** yes: an interrupted write leaves no `<path>.<random>.tmp` file; an interrupt waits for one small file write.

**Size:** 1 source file, 1 line; 1 test file, about 25 lines

**Known:** new

**Evidence:** shown: a loop in a scratch copy forked `write`, interrupted it within a few yields and listed the folder 20 ms later: 93 of 1000 runs left a `.tmp` file with a small value, all 93 empty, so no secret was seen in them; 241 of 1500 with a 200 kB value (3 ms wait, sizes not looked at). With `Effect.uninterruptible` on the write: 0 of 1000, and the 25 config unit cases pass.

**Second reader:** confirmed

**What is true:** An interrupt during the temporary file's write can leave an empty .tmp file beside the target, against write's own doc ('writes nothing, even when interrupted'). Effect.uninterruptible on the write alone removes it. changesBehaviour is right. The reader's cause fits the source: the write callback passes Node an abort signal and returns no finalizer, so the interrupt does not wait for Node.


### packages-2 — rule, strict

**Where:** packages/aws/queue/__tests__/queue-poll.test.ts:118-331 (the code: packages/aws/queue/queue-poll.ts:75,87-90,151)

**Cites:** test-checks-a-requirement (P30)

**Now:** Three rules of the poll loop have no case at their edge: at most 10 batches in flight (`batchesInFlight`), the wait after a failed receive never past 5 seconds (`receiveRetry`), and a failed message handed back for the queue's own visibility (`hide(retried, queueVisibility)`). The nearest cases check that a second batch is handled beside a slow one, that a receive is retried within 5 seconds, and only the entries' ids of the final hide.

**Becomes:** Three cases: with every handler held, the 10th batch is received and the 11th only after one ends; after several failed receives in a row the next comes within 5 seconds; the final hide of a failed message asks for 900, the visibility the double already reports.

**Changes behaviour:** no

**Size:** 1 test file, about 70 lines

**Known:** new. The roadmap (:731) lists only that the number 10 is held in the package.

**Evidence:** shown: in a scratch copy each change alone left the queue suite green, `Tests 21 passed (21)`: `batchesInFlight = 100000`; the cap at `'60 seconds'`; `hide(retried, 0)`. A probe with handlers that never end counted 10 in flight and 10 received, so the limit works today.

**Second reader:** confirmed

**What is true:** The in-flight limit, the cap of the receive retry and the visibility a failed message is handed back with have no case that fails when they change. The first two are bounds the code applies itself, so the strict clause on limits covers them. The third is a stated rule of poll's doc. The double already records the visibility of a hide.


### packages-3 — rule, strict

**Where:** packages/db/db-transaction.ts:7-16,22,28-32

**Cites:** error-channel-holds-what-callers-settle (P23)

**Now:**

`run` turns every `SqlError` into a defect, the work's own included, yet its type hands the work's errors back unchanged:
```ts
readonly run: <A, E, R>(self: Effect.Effect<A, E, R>) => Effect.Effect<A, E, R>
…
sql.withTransaction(self).pipe(Effect.catchTag('SqlError', (error) => Effect.die(error)))
```
A caller that writes `transaction.run(statement).pipe(Effect.catchTag('SqlError', …))` compiles and its catch never runs. The unit double `layerTest` returns `self` as it is, so there the same catch does run: the double and the real one disagree.

**Becomes:**

The type says what is raised, and one shared function does it for the real layer and both doubles:
```ts
readonly run: <A, E, R>(self: Effect.Effect<A, E, R>) =>
  Effect.Effect<A, Exclude<E, SqlError.SqlError>, R>
```
Not a finished form: with a shared `Effect.catchIf(SqlError.isSqlError, …)` the real layer compiled and `layerTest` was still refused by tsc (`Exclude<E, NoInfer<E> & SqlError>` is not `Exclude<E, SqlError>`), so the shared function needs a stated type or a marked cast. The other way out is a doc line that names the work's `SqlError` too.

**Changes behaviour:** no for today's callers: outside e2e files no code under `application`, `apps` or `kernel` names `SqlError`. A later catch of it would stop compiling.

**Size:** 1 source file, about 12 lines; its e2e case stays

**Known:** new

**Evidence:** shown for the type: a file with that `catchTag` passed tsc in a scratch copy. read for the run: `packages/db/__e2e__/db-transaction.e2e.ts:71-81` asserts the work's `SqlError` dies; I did not run the e2e.

**Second reader:** partly

**What is true:** The facts hold: run's type passes the work's SqlError through while the real layer makes it a defect, and layerTest returns self, so the double and the real layer disagree. The grade 'strict' does not hold: the rule's strict tier covers a failure some caller settles, and no caller under application, apps or kernel settles a SqlError. The harm is only to a future caller. The proposed form is not finished, and a plain cast is also refused by this project's tsc. The second way out, a doc line naming the work's SqlError, is sound and cheap.


### packages-4 — rule, form

**Where:** packages/aws/queue/queue-error.ts:3

**Cites:** error-carries-what-its-readers-read (P24)

**Now:** `export class QueueError extends Data.TaggedError('QueueError')<{ readonly cause: unknown }> {}`: no text and no queue. Its readers are the operator's log and the failed Run's stored text, which `RunFactory.fail` builds by `Cause.pretty`.

**Becomes:**

```ts
export class QueueError extends Data.TaggedError('QueueError')<{
  readonly cause: unknown
  readonly queue: string
}> {
  override get message() { return `the queue ${this.queue} refused a message` }
}
```
built at `queues.ts:342` with `queue: queue.queueName`.

**Changes behaviour:** yes: the first line of the log's cause and of a failed Run's stored text gains a sentence; the text is not served.

**Size:** 2 source files, 7 lines; 1 double outside the folder builds it (`application/core/chat/__tests__/testing/chat-queue.test-fake.ts:27`)

**Known:** new

**Evidence:** shown: `Cause.pretty` of it opens with `QueueError: ` and nothing after, the SQS error following under `[cause]`; `message` is `""`. The new form passed tsc and the 72 unit cases of the folder in a scratch copy.

**Second reader:** confirmed

**What is true:** QueueError has an empty message and names no queue. The form clause applies (a text naming what failed; keeping `cause` already meets the strict clause). The gain is small in the log, where buildSend already annotates the queue's name. It is real in the failed Run's stored text, which has no such annotation.


### packages-5 — rule, form

**Where:** packages/config/writer/config-writer.ts:85

**Cites:** log-recover-annotate-apart (P22, P23)

**Now:** `Effect.onError(() => fs.remove(temporary).pipe(Effect.ignore))`: if the removal fails, a file holding the settings, secrets among them, stays on disk and nothing says so. The rule allows a bare `ignore` only where a loop repeats the step.

**Becomes:**

```ts
fs.remove(temporary, { force: true }).pipe(
  Effect.ignore({ log: 'Warn', message: 'temporary settings file not removed' }),
)
```
`force` keeps a file that was never created from logging (`repos/effect/packages/effect/src/FileSystem.ts:348-351`).

**Changes behaviour:** yes: one warning line when the cleanup fails.

**Size:** 1 source file, 3 lines; same line as packages-1, so one edit

**Known:** new

**Evidence:** read for the silence. The new form ran in a scratch copy with the config suite green (25 passed); a failing removal was not provoked.

**Second reader:** confirmed

**What is true:** The bare ignore hides a failed removal of a file that may hold secrets, and the rule allows a bare ignore only where a loop repeats the step. The proposed form is right, and `force: true` is needed: without it a file that was never created would log a warning.


### packages-6 — pattern, Speculative

**Where:** packages/aws/queue/queue-poll.ts:115-119

**Cites:** P25; effect-module-for-the-shape (form) for `Number(…)`

**Now:**

```ts
const visibility = Option.fromUndefinedOr(Attributes?.VisibilityTimeout)
if (Option.isNone(visibility)) return yield* Effect.die(`${queueUrl} reported no VisibilityTimeout`)
const queueVisibility = Number(visibility.value)
```
An absent answer ends the process with its reason; a malformed one passes as `NaN` into the later hide.

**Becomes:**

```ts
const visibility = Option.fromUndefinedOr(Attributes?.VisibilityTimeout).pipe(
  Option.flatMap((text) => Num.parse(text)),
)
```
The same `die` then covers both, and `queueVisibility` goes.

**Changes behaviour:** yes, only for an answer that is no number: the process ends at its start. No real SQS answer of that kind is known to me, hence the grade.

**Size:** 1 source file, 5 lines

**Known:** new

**Evidence:** shown: with a double answering `'abc'` the final hide asked SQS for `[ NaN ]`. The new form passed tsc and the 72 unit cases in a scratch copy.

**Second reader:** partly

**What is true:** The facts hold: a non-numeric visibility becomes NaN and reaches the hide. The change is weaker than stated. Num.parse('NaN') answers Some(NaN), so one malformed text still passes, and the die text 'reported no VisibilityTimeout' would be untrue for a malformed answer. The check is behaviour nobody asked for, and no known SQS answer needs it, so behaviour-only-as-asked (strict) weighs against it. What remains is the form point, Number(...) where Effect's Number module has parse. Speculative is the right grade.


### packages-7 — rule, form

**Where:** packages/aws/s3/s3.client.ts:54-74

**Cites:** pure-code-returns-plain-values; effect-module-for-the-shape (P5)

**Now:** `ObjectMetadata.decode` reads no service and returns an Effect (`Effect.fromNullishOr(ContentType).pipe(Effect.map(…))`). Beside it, `build` turns an optional name into an Option and back (`Option.fromNullishOr(fileName).pipe(Option.map(…), Option.getOrUndefined)`).

**Becomes:** `decode` returns `Option<ObjectHead>` and its two callers raise it by `Effect.fromOption(ObjectMetadata.decode(object))`; `build` uses `UndefinedOr.map(fileName, (name) => ObjectMetadata.buildInlineDisposition(name))`.

**Changes behaviour:** no

**Size:** 1 source file, about 12 lines

**Known:** new

**Evidence:** The break is read. The new form passed tsc and the 72 unit cases in a scratch copy; the S3 e2e was not run.

**Second reader:** confirmed

**What is true:** ObjectMetadata.decode reads no service and performs no effect, yet returns an Effect, and build turns an optional name into an Option and back. Both are form breaks, and the proposed forms work. Behaviour stays the same: a missing ContentType still ends as a NoSuchElementError made a defect by Effect.orDie.


### packages-8 — rule, form

**Where:** packages/config/writer/config-writer.ts:32-40,103-108

**Cites:** pure-code-returns-plain-values (P5)

**Now:** `toDotEnvLine` computes a line from a key and a value and answers `Effect.die(text)` or `Effect.succeed(line)`, so a pure rule is reached only by running an effect, and `ensureWritable` runs effects to throw their values away.

**Becomes:**

`toDotEnvLine` returns `Result<string, string>`; `write` and `ensureWritable` raise it once, as the same defect:
```ts
Result.all(Arr.map(entries, (entry) => toDotEnvLine(entry)))
// at the two callers
Effect.fromResult(…).pipe(Effect.catch((text) => Effect.die(text)))
```
The gain is small: no caller settles the refusal, and P5's precondition asks for one that does. The rule's text decides, not the pattern.

**Changes behaviour:** no: the same defect text

**Size:** 1 source file, about 15 lines

**Known:** new. The roadmap (:1153) lists only that `ensureWritable` has no case of its own.

**Evidence:** The break is read. The new form passed tsc and the 72 unit cases in a scratch copy.

**Second reader:** confirmed

**What is true:** toDotEnvLine is a pure check that refuses but answers an Effect. The rule asks for a Result, form tier. The change removes no present harm and adds a raise at two callers, as the reader says. ensureWritable also needs its value dropped (Effect.asVoid) to keep its type.


### packages-9 — rule, strict

**Where:** packages/config/writer/config-writer.ts:34

**Cites:** choice-over-a-closed-set-is-total (P3)

**Now:** `const text = Redacted.isRedacted(value) ? Redacted.value(value) : value`, a ternary on one case of the closed union `Redacted<string> | string`.

**Becomes:**

```ts
const text = Match.value(value).pipe(
  Match.when(Match.string, (plain) => plain),
  Match.when(Redacted.isRedacted, (secret) => Redacted.value(secret)),
  Match.exhaustive,
)
```
Strict by the rule's text only: a third kind of value would make `text` no string, and `unwritableValue.test(text)` two lines below would then refuse it, so the Purpose already holds. The other end is a detail in the rule for such a branch; that is the owner's.

**Changes behaviour:** no

**Size:** 1 source file, 5 lines

**Known:** new

**Evidence:** The break is read. The new form passed tsc and the 72 unit cases in a scratch copy.

**Second reader:** confirmed

**What is true:** The ternary is a branch on one case of the closed union Redacted<string> | string, which the rule's text refuses at strict tier. No Applicability item leaves it out. The harm is not present today, as the reader says, so the other end is a detail in the rule, on the owner's word.


### packages-10 — rule, form

**Where:** packages/aws/queue/queues.ts:272-278

**Cites:** error-channel-holds-what-callers-settle; behaviour-only-as-asked (P23)

**Now:**

`Config.Literals` has just admitted one of the listed names, and the find by that name still ends in a typed error whose whole text is the name:
```ts
Effect.mapError(() => new Config.ConfigError(new ConfigProvider.SourceError({ message: name })))
```
The case cannot come, and if it did the operator would read a bare name.

**Becomes:** `Effect.orDie` in place of the three lines; the import of `ConfigProvider` goes. The refusal of an unknown name stays with `Config.Literals`.

**Changes behaviour:** no

**Size:** 1 source file, 4 lines

**Known:** new

**Evidence:** The break is read. The new form passed tsc and the 72 unit cases in a scratch copy, the `fromConfig` case among them.

**Second reader:** confirmed

**What is true:** After Config.Literals admits a name taken from the same list, the find cannot miss, so its ConfigError with the bare name is a typed failure no caller settles. Effect.orDie is the plainer form, and the refusal of an unknown name stays with Config.Literals. Form tier, no behaviour change.


### packages-11 — rule, form

**Where:** packages/aws/queue/queues.ts:161-173

**Cites:** effect-function-form (P20)

**Now:** `HandledQueue.consume` is a plain method that returns `Effect.gen(function* () { … })`, where its sibling `poll` (:148-154) is one pipe.

**Becomes:**

```ts
return buildContext(handled.services).pipe(
  Effect.map((context) => handled.buildConsume(context)),
  Effect.flatMap((consume) =>
    consumeQueueMessages(declare(handled.queue), { batchSize: 1 }, (event) => consume(event)),
  ),
)
```

**Changes behaviour:** no

**Size:** 1 source file, 8 lines

**Known:** new

**Evidence:** The break is read. The new form passed tsc in a scratch copy; no unit case of the folder reaches `consume`, and no Lambda was deployed.

**Second reader:** confirmed

**What is true:** consume is a named method that only builds a value and returns Effect.gen, which effect-function-form refuses, while its sibling poll is a pipe. Form only; it changes how the code reads and nothing else.


### packages-12 — rule, form

**Where:** packages/aws/queue/queues.ts:106; packages/aws/s3/s3.client.ts:182; packages/db/db.client.ts:9

**Cites:** verb-marks-the-kind-of-work; name-and-body-say-one-thing (P29)

**Now:** `provideHandle` provides nothing: its body is only a cast, while the file's two other casts are `toHandledOf` and `toQueueHandlers`. `createUpload` creates nothing: it returns two functions, and S3's upload opens on the first part. `DbClient.create` stores no record, which is what `create` means in the rule.

**Becomes:** `toProvidedHandle`; `buildUpload`; `DbClient.make`, the word its own body calls (`PgDrizzle.make`) and its kernel caller gives it (`make: DbClient.create(relations)`).

**Changes behaviour:** no

**Size:** 4 code files and `docs/knowledge/database.md`, about 10 lines (`DbClient.create` has 1 caller in the kernel and 1 e2e)

**Known:** new

**Evidence:** read; callers by `git grep`

**Second reader:** partly

**What is true:** provideHandle holds: its body is one cast, and the rule names such a conversion to<Result>. createUpload holds: it stores nothing and returns two functions. DbClient.create is arguable: the rule's Applicability puts a library's dependency-injection construction outside it, and this function is the `make` of a service. The case for `make` rests on one word for one concept (PgDrizzle.make, `make: DbClient.create(relations)`), not on the verb list.


### packages-13 — rule, strict

**Where:** packages/config/__tests__/writer/config-writer.test.ts:22-31,47-91 (the code: packages/config/writer/config-writer.ts:18-30)

**Cites:** test-checks-a-requirement (P30)

**Now:** The writer states an invariant over any value: what it does not refuse, Bun and Effect read back alike. One case checks it on eight chosen values.

**Becomes:** A property over generated strings that the writer accepts, read back by `ConfigProvider.fromDotEnvContents`; Bun's reader over one file of many generated values, as each read of it starts a process.

**Changes behaviour:** no

**Size:** 1 test file, about 30 lines

**Known:** new

**Evidence:** The missing property is read. I ran such a check once by hand: 600 generated values built from quotes, blanks, line breaks, NUL, U+2028, a BOM, `#`, `=`, emoji and `\nKEY=`-like pieces gave 0 differences in Bun and 0 in Effect. So the invariant held; no bug here.

**Second reader:** confirmed

**What is true:** The writer states an invariant over any value (what it accepts, both readers read back alike) and one case checks it on eight chosen values. The strict clause asks for a property. No bug is behind it.


### packages-14 — rule, strict

**Where:** packages/schema/__tests__/schema-row-codec.test.ts:75-85; packages/schema/__tests__/schema-field.test.ts:30-33

**Cites:** assertion-sees-what-it-claims

**Now:** 'dies on a row of another shape' asserts only `Schema.isSchemaError(defect)`, so any refused field passes. 'refuses a value' uses `assert.throws(() => new PlacedOrder({ carrier: Option.some('post'), … }))`, so any throw passes. The neighbouring cases name the path (`issuesOf(defect)`, :113).

**Becomes:** The first adds `assert.deepStrictEqual(issuePathsOf(defect), [['value', 'createdAt']])` (the path expected, not run). The second reads the thrown error and compares its path, `carrier`.

**Changes behaviour:** no

**Size:** 2 test files, about 8 lines

**Known:** new

**Evidence:** read

**Second reader:** confirmed

**What is true:** Both assertions accept any failure of the kind, and the rule asks for the path of each refused field. The expected path of the first is right. For the second, the thrown value is a plain Error whose `cause` is the schema issue, not a SchemaError, so the shared issuePathsOf and issuesOf do not read it: the case must format error.cause itself or build the value through an effect.


### packages-15 — rule, form

**Where:** packages/schema/schema-codec.ts:5-13; packages/schema/schema-row-codec.ts:97-101,118-138; packages/aws/queue/message-queue.ts:113-121; packages/aws/queue/queues.ts:126,135,149,162,237,258,266,316,352,367

**Cites:** composed-function-states-its-type

**Now:** Functions other parts compose leave their type to inference, while neighbours state it: `decodeUnknownOne` does and `decodeOne`, in the same class, does not; `ConfigFields.encode` does and `SchemaCodec.encode` does not. If an `Effect.orDie` fell out of `SchemaCodec.encode`, the error would show in the modules that call it, not here.

**Becomes:** The error and requirement types stated where they carry the contract, for example `(value: Codec['Type']): Effect.Effect<Codec['Encoded'], never, Codec['EncodingServices']>`. That spelling is a sketch, not compiled; the generic queue methods may need a type of their own.

**Changes behaviour:** no

**Size:** 4 source files, about 15 signatures

**Known:** new

**Evidence:** read

**Second reader:** partly

**What is true:** It holds for the functions other parts compose: SchemaCodec.encode and decode, SchemaRowCodec.decodeOne, decodeMany, makeInsert and makeUpdate, and in queues.ts poll, consume, QueueHandlers.provide, map, fromConfig, decodeUrls, layerSendFromUrls and layerSendFromBinding. It does not hold for three cited places used only inside packages/aws/queue and its test support: MessageQueue.layerSends, HandledQueue.buildConsume and HandledQueue.provide. The rule leaves a helper used inside its own module inferred. Form tier.


### packages-16 — rule, form

**Where:** packages/aws/queue/__e2e__/queue-poll.e2e.ts:15-22; packages/aws/__tests__/testing/e2e/queue.test-util.ts:11-18; packages/aws/queue/__tests__/message-queue.test.ts:24-49,68; packages/aws/queue/__tests__/queues.test.ts:28-45

**Cites:** test-support-lives-with-its-users; one-concept-one-form

**Now:** `createQueue` is written twice under one name, the second differing by `VisibilityTimeout: '0'` alone. `delivery` and `urls` stand identical in two test files, with near-equal `Pinged` and `Ponged` queues. `sendPinged` in `message-queue.test.ts` serves one case.

**Becomes:** The shared `createQueue` takes the queue's attributes and the e2e calls it; the two test queues, `delivery` and `urls` move to `packages/aws/queue/__tests__/testing/`; `sendPinged` goes into its case.

**Changes behaviour:** no

**Size:** 5 test files, about 50 lines, fewer after than before

**Known:** new

**Evidence:** read; `git grep` for the callers (the shared `createQueue` has one outside caller, `apps/e2e/testing/stand.test-layer.ts`)

**Second reader:** confirmed

**What is true:** createQueue exists twice, delivery and urls are identical in two test files, and sendPinged serves one case. Two details are off: the two createQueue also differ in form (an effect value against a function of a name) and in the queue's name, not by VisibilityTimeout alone; and the two Pinged messages have different fields, so sharing the queues means choosing one message shape. Form tier.


### packages-17 — rule, form

**Where:** packages/aws/__tests__/testing/e2e/index.ts:1-4; packages/aws/queue/__e2e__/queue-poll.e2e.ts:6; packages/aws/s3/__e2e__/s3.client.e2e.ts:6

**Cites:** module-publishes-a-small-surface

**Now:** The entry publishes `S3ClientTest`, `e2eRegion` and `deleteBucket`, which no file outside `packages/aws` imports. Two e2e files of `aws` import `aws`'s own entry (`@app-template/packages/aws/testing/e2e`), where the `db` e2e files use `#testing/db/e2e/…`, the alias the root `CLAUDE.md` gives for the inside.

**Becomes:** The three names leave the entry; the two files import `#testing/aws/e2e/<file>`. `docs/knowledge/architecture.md:360` names `deleteBucket` as an example of a test util and stays true.

**Changes behaviour:** no

**Size:** 3 test files, 5 lines

**Known:** new

**Evidence:** shown: `git grep` for the three names over `*.ts` finds them only in `packages/aws`

**Second reader:** partly

**What is true:** The second half holds: the two e2e files of aws import aws's own entry, which 'Inside a module a file imports the file that defines a name, never its own module's entry' refuses, and the db e2e files use the inner alias. The first half is weak: the rule lets an entry whose folder publishes every file whole, test support named, re-export each file by wildcard, and this entry publishes all five files whole. So three names with no outside reader are not a clear break.


### packages-18 — rule, form

**Where:** packages/aws/queue/queues.ts:93-174,203-374

**Cites:** `packages/CLAUDE.md:12` ('A file holds one service or one group with the types they take')

**Now:** One file of 374 lines holds three exported classes: `HandledQueue`, `QueueHandlers`, `Queues`.

**Becomes:** `HandledQueue` with `buildContext` and `provideHandle` moves to `handled-queue.ts`. `QueueHandlers` and `Queues` stay together: each names the other, and a split would make an import cycle, which `dependencies-point-one-way` refuses. The other end is the line saying so.

**Changes behaviour:** no

**Size:** 2 source files, about 85 lines moved; the entry's export and 1 test import

**Known:** new

**Evidence:** read

**Second reader:** confirmed

**What is true:** queues.ts holds three exported classes against the line 'A file holds one service or one group with the types they take'. Moving HandledQueue out works with no cycle. provideHandle must then be exported from the new file, as QueueHandlers.provide calls it too. The pair left (QueueHandlers and Queues) still breaks the line's letter, so the line needs a word either way. The docs that list the folder's files need the new name.


### packages-19 — rule, form

**Where:** packages/db/db-filter.ts:31-34; packages/schema/schema-row-codec.ts:74-78; packages/config/config-fields.ts:57; packages/aws/queue/queue-poll.ts:174; packages/aws/queue/queues.ts:26-29

**Cites:** comment-says-why

**Now:** Five comments explain a cast, an `orDie` or a helper that exists only because a type of tsc, Drizzle or Effect cannot say more, without the `WORKAROUND(no issue):` marker. Five neighbours in `queues.ts` and one in `schema-union.ts` carry it for the same kind of limit, so the search by the marker misses these.

**Becomes:** Each opens with `WORKAROUND(no issue):` and says when it goes. Whether a type that is merely wide counts as 'a limit of a tool' can be read two ways; if not, the rule wants that word.

**Changes behaviour:** no

**Size:** 5 source files, about 8 comment lines

**Known:** new

**Evidence:** shown: `git grep -n 'WORKAROUND(' -- packages` lists ten markers, none at these places

**Second reader:** partly

**What is true:** The five comments and the missing marker are as described, and the ten markers are counted right. Whether the rule covers all five is a reading: 'a defect or limit of a tool'. It fits best the casts and the helper that exist only because tsc or a library's type widens (db-filter.ts, schema-row-codec.ts, config-fields.ts, queues.ts:26-29), as the marked neighbours in queues.ts do. The orDie at queue-poll.ts:174 is the least clear, since it explains why no failure is left. Form tier; a word in the rule would settle it.


### packages-20 — pattern, Speculative

**Where:** packages/aws/s3/s3.client.ts:77-95,216-239

**Cites:** P1 / P8 (as a plain tagged union)

**Now:** `UploadState` is one record: `held` and `uploadId` are Options, `parts` a list. It admits states the fold never makes: parts with no upload, an open upload with nothing held. For the second, `finishUpload` would send an empty last part (`Option.getOrElse(state.held, () => new Uint8Array())`, :226).

**Becomes:** A `Data.taggedEnum` of `Empty`, `Held { held }` and `Open { uploadId, parts, held }`, matched in `receivePart` and `finishUpload`.

**Changes behaviour:** no

**Size:** 1 source file, about 45 lines

**Known:** new

**Evidence:** read; not compiled. The e2e holds the sizes 0, 5 MiB, 5 MiB + 1 and 12 MiB, and the breaks and the interrupt around them. `minimal-inside-each-unit` would refuse it: three variants and two matches in place of two Options, for states nothing reaches.

**Second reader:** partly

**What is true:** The facts hold: UploadState admits parts with no upload and an open upload with nothing held, and finishUpload would send an empty last part for the second. The change is not sound as a proposal: receivePart always sets `held`, so no input reaches those states, no rule covers it (fields-by-status-are-a-union binds a model stored or decoded into the domain) and it removes no present harm. The proposed variants also leave out `size`, which every state carries. Better dropped, as the reader's own evidence suggests.


### packages-21 — pattern, Speculative

**Where:** packages/config/writer/config-writer.ts:80-82

**Cites:** minimal-inside-each-unit (no catalogue pattern)

**Now:** The temporary file is created at mode 0600 and then given `fs.chmod(temporary, 0o600)`. A umask only takes bits away, so for a new file the second call adds nothing under a usual umask.

**Becomes:** The `chmod` and its comment go. The interrupt case holds the flow at `chmod` and would hold it at `rename` instead.

**Changes behaviour:** no under a usual umask; under one that masks the owner's own bits the file would come out narrower than 0600.

**Size:** 1 source file, 2 lines; 1 test, 1 line

**Known:** new

**Evidence:** shown: without the line, in a scratch copy, 24 of 25 config cases pass, both mode cases among them; the one that fails is the interrupt case that waits at `chmod`.

**Second reader:** confirmed

**What is true:** For a new file under a usual umask the chmod adds nothing, as the file is created at 0600. It still guarantees exactly 0600 under a umask that masks the owner's bits, and for a leftover file of the same random name, whose mode a write does not change. Its removal is a matter of plainness only, so Speculative is right.


### packages-22 — better-form, Worth exploring

**Where:** packages/aws/queue/queues.ts:37-75

**Cites:** no pattern of the catalogue; near P3

**Now:** A wrong call is refused by a type whose one key says why: `{ handledTwice: 'x' }`, `{ notInTheList: 'x' }`, `{ noHandlerFor: 'x' }`, `two queues share the name: x`. The compiler's error then names the queue at fault.

**Becomes:** A pattern for the catalogue: where a builder's completeness is checked by types, the refusal is an object type that names the culprit, not `never`. Chat has no builder of this kind today, so nothing there changes.

**Changes behaviour:** no

**Size:** 0 files; a line of the catalogue

**Known:** new

**Evidence:** read

**Second reader:** confirmed

**What is true:** The builder's refusals do name the queue at fault in the compiler's error. Three are an object type with one key; the shared-name one is a string literal type. No code changes; whether the catalogue takes the line is for the gathering step.


### packages-23 — better-form, Worth exploring

**Where:** packages/config/__tests__/config-fields.test.ts:28-47

**Cites:** near P13

**Now:** A copy of a schema the library does not export is compared with the library by behaviour: each edge text goes through `ConfigFields.Port` and `Config.Port`, and the two results must agree.

**Becomes:** A second form for P13: chat's test compares two lists (`run.model.test.ts:144-154`); where the copy is a check and not a list, compare what both accept and refuse.

**Changes behaviour:** no

**Size:** 0 files; a line of the catalogue

**Known:** new

**Evidence:** shown: the case is among the 72 unit cases that pass

**Second reader:** confirmed

**What is true:** The Port copy is compared with Config.Port by what each accepts and refuses, over eight edge texts, while chat's test compares lists. one-source-per-fact already asks for this form ('the same values accepted and refused'), so the catalogue line would point to that rule rather than add something new.


## Findings refuted by the second reading: 0


## Rules read

All 48 files that `make review-rules` lists for the folder were read.

With findings:
- `principles/failures.md` (packages-3, 10); `principles/choices.md` (9); `principles/names.md` and `principles/words.md` (12, 16); `principles/functions.md` (15; its strict clause on two swappable positional parameters: none); `principles/imports.md` (17; the direction of imports: none); `principles/comments.md` (19); `principles/simplicity.md` (10, 21).
- `effect/errors.md` (4, 5; its uninterruptible rule speaks of a written status, so packages-1 is cited to the pattern and the method's doc); `effect/modules.md` (6, 7, 8); `effect/functions.md` (11).
- `tests/cases.md` (2, 13); `tests/verdicts.md` (14); `tests/doubles.md` (16).

None:
- `principles/services.md`, `units.md`, `steps.md`, `modules.md`, `module-edges.md`; `effect/layers.md`, `effect/schemas.md`; `typescript/typescript.md`; `data/repositories.md` (`DbFilter.encode` is the one function its Drizzle rule asks for), `data/tables.md`, `data/models.md`; `deploy/deploy.md`; `tests/effect.md`, `tests/source.md`.

Loaded, their Subject not here (no module, record, handler, delivery's work, event or screen): `principles/arguments.md` (its scope is already an L5 item of the lab's Later), `business-rules.md`, `deliveries.md`, `flows.md`, `module-flows.md`, `records.md`, `writes.md`, `deployed-names.md`; `ui/screens.md` (`packages/ui` draws no screen).

About changes or texts, not standing code: `tests/checks.md`; `always/always.md`, `always/rules-for-rules.md`; `rules-for-rules/layers-and-form.md`, `set-and-loading.md`; `workflow/agents.md`, `commit-scope.md`, `commits.md`, `pull-requests.md`, `toolkit.md`.

Inconclusive:
- `effect-module-for-the-shape` on native methods: `names.filter(…).join(' ')` in `packages/ui/ui-class-name.ts:3` turns on whether a native array method is a 'hand-written equivalent', an open roadmap question, so it is not raised.
- `tests/backend.md`: the outcomes of S3, the poll, the migration and the transaction have e2e cases by reading; none was run.

Already listed, met again and not raised: `QueuePoll.batchesInFlight` held in the package; no success case of `layerClientFromConfig`; no test of an interrupt of `buildConsume`; `ensureWritable` with no case of its own; the six lines both `ConfigWriter` callers repeat; `PgDrizzle.DefaultServices`; a `SchemaCodec.decodeUnknown`; `SchemaUnion.toTagged` assigning twice, and its test of the library; `encodeRow`'s doc. The roadmap's two test items at :855-862 look ended in the code: `queues.test.ts` holds no `Arr.take(3)` and its two keys name `__tests__`; its half on `apps/queues` was not checked.

## Not read

None: all 63 tracked files were read whole, `package.json`, `tsconfig.json` and `CLAUDE.md` included. The folder tracks no generated or lock file; `packages/node_modules` was left out. Not run: the e2e suites (they need Docker and the tree's stage), `make check` and `bun lint`. tsc ran only over a scratch copy of `packages/`, so the effect of a proposed form on callers in other folders is not compiled.
