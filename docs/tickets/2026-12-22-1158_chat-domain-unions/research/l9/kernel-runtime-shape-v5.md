L5's unit 3, `kernel/` with `runtime/`: every reason of a provider's error named, one source for each copied fact, names and docs that say the truth. This is the fifth revision; parts 298, 319 and 355 settled the third. *BASE* below is the lab's branch at `1356ea0752`, with L7 and L8 merged, and the six instruction diffs of L13 applied on it (part 414). "I" is the `shaper`; line numbers are BASE's. "kernel-N" and "runtime-N" are findings of [research/l5/kernel.md](../l5/kernel.md) and [research/l5/runtime.md](../l5/runtime.md). Files beside this one: `kernel-runtime-shape-v5.diff` (44 files, +293 −236), the one code diff, `v5-commits/commit-1.diff` to `commit-13.diff`, which apply in turn and give the same tree, `rule-tap-v5.diff`, a rule's edit no commit needs, and `v5-runs/`; a run this revision did not repeat is in `v4-runs/`.

**In short:** no behaviour a user sees changes. The choice over a provider's error reasons names all 19. Five facts written twice get one source or a comparing test. Names, docs, entries, unread schemas and unused dependencies that no longer say the truth go. The check on an unfinished answer hands nothing back. **Three things wait for you: the word on the build, Decision 13 and Question 1. No row depends on the last two.**

**What changed since the fourth revision**

Eight findings of its review, three of the review of the lab's whole branch. No row's behaviour moves but the word order of row 5's command.

| Finding | Was | Is |
|---|---|---|
| R1, D1 | row 5's case compared the two `dev` commands as sets of words, so an entry before its flags passed, and so did an api script without its settings file | `--inspect` stands before `--watch`, as in the scripts and `README.md:86`; the two are compared whole, in order (`v5-runs/wrong-bodies.txt`) |
| R2 | commit 13's message gave the cost of the tap, not the line it bends | it names the "effect operations" clause of `effect-module-for-the-shape`; a detail for that clause is Question 1 |
| R3 | Decision 11 called the plain comparison of two stored rows a pull of two rules | there is none: the test builds the schema from the table and keeps `assertSchemaEquals`; the four exports still go |
| R4 | "one anchor goes stale" | six did, all now by name. L7 did one of them (the stack's list of workers). The diff does `roadmap.md:872`, `:878`, `:917`, `:1140` and `:1141`. The review did not name `:917`; I found it by comparing each cited line before and after |
| D2 | row 15 "no" for a deployed stage | the next deploy runs the web's build once more, as its memo hashes `bun.lock` |
| R5, R6 | two `Assumed:` lines open | all three `decided`, each by its rule |
| D3 (branch) | — | already so in the fourth revision: `LlmPriceColumns` and `LlmUsageColumns` go. On BASE only their own tables' tests read them, as types. Those tests compare no stored row, so their fixtures take the table's insert type and need no schema |
| RC5 (branch) | — | already so: `ChatColumns` goes with its doc, and the docs of `MessageColumns` and `RunColumns`, which named entities, go |
| HD2 (branch) | — | already so: the new row, "a queued Run holding a failure", is the missing direction; the weakened check turns it alone red |

*The tree moved under it:*

- **L7 is merged.** The diff drawn for a tree with L7 is now the one code diff, cut again into the thirteen commits. The code of the 18 rows did not change; some lines cited in `roadmap.md` and `runtime/app.stack.ts` have new numbers.
- **The three instruction diffs left this Shape.** You said yes to landing them with three others as L13, before L9's code (part 414). They answer both of its earlier questions on rules, and the commits are drawn with all six applied.
- **L12 merges first and moves one file this step edits;** see "What the other steps can move".

Two things are new and not drawn: Decision 13 and Question 1. What the fourth revision changed over the third is in [kernel-runtime-shape-v4.md](kernel-runtime-shape-v4.md). Every row, 1 to 18, is still to build.

*Stayed, though the audit names it.* No rule, today's or not landed, decides any of these: `act-that-refuses-is-one-static` binds a module's domain, and says that elsewhere the unit that reads runs the checks itself.

| Named by the audit | Why it stays |
|---|---|
| the unnamed answers of `AppEnvResource.buildPorts` (`runtime/common/app-env.ts:88`) and of `write` (`:102`) | configuration, no model; `AppProcess` takes the ports' type from the function, one source |
| the two literals of `MasterUser` in the Aurora template | row 3's schema types both at their call |
| `AppEnvSources` (`runtime/common/app-env.ts`) | the audit calls it weak itself: its fields are outputs known at a deploy |
| `FileEntityInsert`, `FileEntity`, `buildFileEntity` (`kernel/data/file/`) | kept unwired until the attachments' design (`kernel/CLAUDE.md`); row 11 only names their exports |
| `MessageColumns`, `RunColumns` | read by `application/core/chat/infra/data/message.repository.ts`, which decodes them before it answers |
| `EntityOrder`, `AlchemyStage.buildHostName` over any string | a name and a type settled as they are in part 298 (kernel-2); no rule breaks |
| `LlmRequestUsage`'s inner object of counts | two named variants already; the audit draws no change |

*Taken from `Later`:* the three renames of `<name>.entity.e2e.ts` and the sentence of `tooling.md:114` (from `L6.5`); `LlmCall.ensureFinished` (RD16); `CredentialColumns`, `ChatColumns`, `LlmPriceColumns`, `LlmUsageColumns`; the scope of `principles/arguments.md` and the table whose rows are functions (part 298, as separate instruction diffs). What stays there is at the end.

**Already there**

- `LlmCall.finishes` (`kernel/llm/llm-call.ts:9-18`) is a total table over a library's closed set, and `HealthPanel` matches one by `Match.valueTags` (`apps/web/features/health/health-panel.ts:46`). Row 1 takes that match.
- `runtime/__tests__/common/app-env.test.ts:57-67` reads a shell script and compares the key it copies. Rows 5 and 6 read the `Makefile` and the `dev` scripts the same way.
- `@app-template/kernel/data/migrations` is already the entry for the migrations folder; the stack reads it (`runtime/resources/database.resource.ts:8`).
- `kernel/data/__e2e__/user/user.table.e2e.ts` and the two suites of `kernel/data/__e2e__/llm/` already bear their tables' names.

**Decisions**

*Yours, none reopened:*
1. **The kernel's data entry closes its `relations` and `migrationsFolder`** (part 298, 1a). The line of `application/CLAUDE.md` that says so lands with L13 (part 414), so row 11 makes it true.
2. **The api's 60 seconds sit in `runtime/apps/api-deadline.ts`** (part 298, 2b), beside its two readers, which may not import each other.
3. **The numbers printed in `README.md` and `tooling.md` stay uncompared** (part 298, 3a).
4. **A total choice may be a table whose rows are functions, and two rule files load where they can be broken** (part 298, questions 1b and 2). Rules alone, landed by L13; no code here.
5. **`LlmCall.ensureFinished` hands nothing back** (part 319), as `verb-marks-the-kind-of-work` asks of every `ensure` once L13 lands. It takes the answer and says `Result<void, LlmError>`; `ask` raises it in an `Effect.tap`. `ask` is its one caller and keeps its signature. Cost: a `Result` left unraised (`Effect.succeed` for `Effect.fromResult`) passes the type check and the lint; two cases hold it. The line it bends: the "effect operations" clause of `effect-module-for-the-shape`, which names `Effect.flatMap` into `Effect.fromResult` for a refusal and `Effect.filterOrFail` for a check of an outside answer. Neither fits a check that hands nothing back: `Effect.flatMap` would lose the answer. Question 1 asks whether the clause takes the case.
6. **`AuroraDatabase` takes `id: string`; one comment stops naming `Handled<…>`** (part 355).
7. **A cut answer from the provider keeps today's behaviour** (part 274, answer 12): `InvalidOutputError` stays "not a transport error", so a 200 with a cut body is still sent again, up to three times, and billed. I add no case, as it would protect a defect the roadmap lists under "Billing and metering"; the change that ends it writes the case.

*Settled by a line already written:*

8. **No case of a kind never deferred.** Two rows touch what a deploy would hold. The secret's JSON is the same text before and after for 4 passwords of 4, quotes and a newline among them (`v4-runs/same-answers.txt`). A dead-letter queue's logical id is still `<queue>-dlq`, by reading the template string. Nothing is deployed (`docs/knowledge/roadmap.md:144`).
9. **The parameter group's comment gets no workaround marker** (part of runtime-4), because its reason looks false: at the pinned tag floci picks the image from `engineVersion` (read by the second draft, not run). It stays, with a `Later` line.
10. **The case of types alone goes** (kernel-8, `test-checks-a-requirement`): it checks the type checker, and its one run-time line repeats the case above it. Seen again on BASE: with the mapped key of `EncodedWhereValue` made optional, `tsc` fails in that test file alone (`v4-runs/where-bound.txt`).
11. **Two tests build the credentials' schema themselves** (row 13), `createSelectSchema(credentials)`, and compare the stored row by `assertSchemaEquals`, as their neighbours do. So `effect-test-comparators` holds, and no export lives for its tests (`minimal-inside-each-unit`).
12. **First of its kind:** none.

*Open, for you. Not drawn, and no row waits for it:*

13. [D:ai] **What `Where.encode` makes of a `DateTime` alone** (`kernel/data/data-where.ts:52-55`; D1 of the branch's review). It makes a bare `Date`, which Drizzle reads as no condition (`repos/drizzle/drizzle-orm/src/relations.ts:1603-1607`, `:2014-2015`). Seen: `{ id, updatedAt: <DateTime> }` renders `"id" = $1` and nothing on `updated_at` (`v5-runs/datetime-alone.txt`). No unguarded write compiles today, as the type check refuses the form at `DbFilter.encode`; the cost is that the price's where takes a list of one.
    - (a) *Drop the arm.* Touches `EncodedWhereValue`, the arm, the method's doc, the unit case and the fact line `application/CLAUDE.md:105-106`. The bare form stays refused and the list of one stays.
    - (b) *Make it an equality*, `{ eq: Date }`. Touches the same five. Seen: it renders `"updated_at" = $2` and compiles. The price's where can then take a plain time: `llm-price.repository.ts:16-18`, its caller `llm-price-refresher.service.ts:58` and their tests, at L12's new paths. The example of `update-takes-the-record-just-read` (`[order.updatedAt]`) stays true, as a list of one still works. An `Option` of some `DateTime` has the same hole, refused by the type too, and would go with it.
    - (c) *Keep*, and say in the method's doc that a lone `DateTime` needs a list.

    My pick: (b). `WhereValue<A>` promises "the value itself", and only (b) makes that true for a time. It belongs to this step, as a commit of its own drawn after your yes: row 14 already edits that test file, and L12 will have settled the usage module's paths. Without your word it goes to `Later`. Do I draw (b)?

**Questions**

1. [Q:ai] **Does the clause on effect operations name the tap?** `effect-module-for-the-shape` (`.claude/rules/effect/modules.md:46-48`) sends a refusal on a piped effect to `Effect.flatMap` into `Effect.fromResult`. This is a new edit of a rule: your yes of part 414 covers the six diffs, and this is none of them. No commit depends on it.
    - (a) *Add it:* "`Effect.tap` where the check hands nothing back", one line more, 112 in the file (`rule-tap-v5.diff`, drawn over BASE). Every `ensure` hands nothing back once L13 lands, so each one raised in a pipe meets the clause.
    - (b) *Leave the clause.* Then commit 13 bends it on your word, and each later `ensure` in a pipe has to say so again or be raised in a generator.

    I recommend (a). Do we take it?

**Names**

| New | Instead of | Why |
|---|---|---|
| `AppEnvResource.declare` | `write` | it declares a resource; Alchemy's provider writes the file |
| `runtime/common/project-name.ts` | `resource-name.ts` | `projectName` is all that is left in it |
| `AppProcess.buildCommand` | two template strings in the stack | the command of an app run as a process |
| `apiDeadline` | `60` twice | how long the api may work on a request |
| `<name>.table.e2e.ts`, three | `<name>.entity.e2e.ts` | the source is `<name>.table.ts`; chat has no entity |

**Flows**

```
request ──AiError──▶ LlmCall.retry ──asks isTransportError(reason): 19 arms──▶ resend, or fail
answer ──▶ LlmCall.ask ──tap──▶ ensureFinished(answer): Result<void, LlmError>
             │                       └─ failure ──▶ ask fails with it
             └──────────── success ──▶ the same answer goes on
```
```
buildPorts(base) ──ports──▶ AppProcess.buildCommand('api' | 'workers', ports) ──text──▶ Command.Dev
apps/<app>/package.json "dev" ─┐
Makefile <app>-dev: base + n  ─┴─ compared with it in app-process.test.ts
apiDeadline ──60 s──▶ the api's Lambda timeout, and the Router's readTimeout
```

**Units**

All still to build. "Stage" says whether a deployed stage would see a difference; each answer is from reading the code, no plan was run, except where a run is named.

| # | Unit | Change | Finding | Neighbour | Stage |
|---|---|---|---|---|---|
| 1 | `kernel/llm/llm-call.ts:46` | `isTransportError` names every reason | kernel-1, 9 | `apps/web/features/health/health-panel.ts:46` | the Lambdas' code alone |
| 2 | `kernel/config/app-env.ts:84` | the log line reads `appEnvFileName` | kernel-3 | the same file, `:7` | no: processes' line; its text is the same |
| 3 | `runtime/templates/aurora-database.template.ts:24-46` | one schema for the master user | runtime-11 | `kernel/config/config-stage.ts:6` | no: the same JSON, seen |
| 4 | `runtime/apps/api-deadline.ts`, new; `api.app.ts:78`, `web.app.ts:41` | the 60 seconds once | runtime-12 | `kernel/config/app-env.ts:7` | no: 60 s in both places, as today |
| 5 | `runtime/common/app-process.ts`, new; `app.stack.ts:84-93` | the `dev` command built once and compared whole with each `dev` script; it picks the app's port itself; `--inspect` moves before `--watch` | runtime-3 (A) | `runtime/common/app-env.ts:88` | no: `dev` shape only, the same words in another order, seen |
| 6 | `runtime/__tests__/common/app-process.test.ts`, new | each inspector's port compared with its own make target | runtime-2 | `runtime/__tests__/common/app-env.test.ts:57` | no: a test |
| 7 | `runtime/templates/sqs-queue.template.ts:22`; `runtime/common/project-name.ts` | `ResourceName` folded into its one caller; its file named for what is left | runtime-7 | the same line | no: the id is the same string, and so is the stacks' name |
| 8 | `runtime/common/app-env.ts:102` | `AppEnvResource.write` → `declare` | runtime-8 | `runtime/templates/sqs-queue.template.ts:12` ("declares") | no: `dev` and `local` only; the resource's id does not move |
| 9 | `app.stack.ts`, `web.app.ts`, `app-env.ts`, `aurora-database.template.ts` | services read first; a lambda for a bare function; docs that restate go; two markers | runtime-4, 5, 14, 15 | `runtime/app.stack.ts:128` (the marker) | no: order of reads and comments |
| 10 | `runtime/__tests__/common/app-env.test.ts:18-55` | a deploy case and a destroy case | runtime-9 | the same suite | no: a test |
| 11 | `kernel/data/index.ts`, `kernel/data/file/index.ts`, `kernel/llm/index.ts`; `runtime/__tests__/testing/e2e/e2e.test-setup.ts:11` | names, not wildcards; one entry for `migrationsFolder` | kernel-4 | `packages/db/index.ts:1` | no |
| 12 | `kernel/data/database.client.ts:48`, `kernel/config/config-stage.ts:58` | stated types | kernel-10 | `kernel/llm/llm.client.ts:52` | no |
| 13 | `chat.table.ts`, `user.table.ts`, `llm-price.table.ts`, `llm-usage.table.ts`, `message.table.ts`, `run.table.ts` in `kernel/data/`; five test files | four unread schemas go; two stale docs go; `ChatContext` becomes an interface | kernel-5; `Later` | `kernel/data/user/user.table.ts`, `users`: a table with no columns' schema | no: `make migration-check` finds no change, exit 0 |
| 14 | `kernel/data/__e2e__/chat/`, `kernel/data/__tests__/data-where.test.ts` | three renames; one row more, one case less | kernel-7, 8, 14 | `kernel/data/__e2e__/user/user.table.e2e.ts` | no: tests |
| 15 | `kernel/package.json`, `bun.lock` | three dependencies go, one becomes a dev dependency | kernel-15 | | yes, once: the web's build runs again on the next deploy, as its memo hashes `bun.lock` (`lockfile: true`, `runtime/apps/web.app.ts:27-34`); no resource is replaced or renamed |
| 16 | `kernel/llm/llm-call.ts:84`, `:104` | the check takes the answer and hands nothing back; its two private helpers go into its body | part 319 | `application/core/chat/domain/run-limit/run-limit-policy.ts:13` (the check), `application/core/chat/services/run-limiter.ts:48` (raised), `packages/aws/queue/queue-poll.ts:152` (the tap) | the Lambdas' code alone |
| 17 | `runtime/templates/aurora-database.template.ts:93` | `id: string`; the type parameter `Id` goes | part 355 | row 12's `buildHostName(…): string` | no: types |
| 18 | `runtime/templates/lambda-worker.template.ts:15` | the comment names `QueueHandlers`, its `map` and `fromConfig` | part 355 | `apps/workers/workers.layer.ts:10` | no |

**1. The reasons** (`Match.valueTags` `repos/effect/packages/effect/src/Match.ts:481`; the 19 members `ai/AiError.ts:1552`; `NetworkError.reason` `:102`)
```ts
static readonly isTransportError = ({ reason }: AiError.AiError) =>
  Match.valueTags(reason, {
    AuthenticationError: () => false,
    // … one arm per reason, each `() => false`, but:
    NetworkError: ({ reason }) =>
      ({ EncodeError: false, InvalidUrlError: false, TransportError: true })[reason],
  })
```
A match, not a table, as one arm reads its own case's field.

**3. The master user** (`Schema.RedactedFromValue` `Schema.ts:16912`, `Schema.fromJsonString` `:9836`)
```ts
const MasterUser = Schema.Struct({
  password: Schema.RedactedFromValue(Schema.String),
  username: Schema.String,
})
type MasterUser = typeof MasterUser.Type

static readonly buildSecretString = (user: MasterUser) =>
  Redacted.make(Schema.encodeSync(Schema.fromJsonString(MasterUser))(user))
```

**4. The deadline** (`Duration.toSeconds` `Duration.ts:915`)
```ts
export const apiDeadline = Duration.seconds(60)          // runtime/apps/api-deadline.ts
timeout: apiDeadline                                     // api.app.ts
readTimeout: Duration.toSeconds(apiDeadline)             // web.app.ts
```
Lambda keeps a cut invocation alive one second more for its finalizers (`repos/alchemy/packages/aws/src/Lambda/InvocationDeadline.ts:35`), so the doc says "how long the api may work on a request".

**5. The command**
```ts
export class AppProcess {
  static readonly buildCommand = (
    app: 'api' | 'workers',
    ports: ReturnType<typeof AppEnvResource.buildPorts>,
  ): string =>
    `bun --env-file=../../.env --inspect=localhost:${ports[`${app}Inspector`]}/${app} --watch ${app}.main.ts`
}
```
*Changed (R1, D1):* the order of its words, and its test, which compares the two texts whole.
```ts
// runtime/__tests__/common/app-process.test.ts
const rootEnv = '--env-file=../../.env'
/** What an app's `dev` script holds alone: the stack gives a process those settings itself. */
const settingsFile = '--env-file=../../.alchemy/app.env'

const script = scripts.dev.replace('${INSPECT_PORT:-0}', String(ports[`${app}Inspector`]))
assert.strictEqual(command.replace(rootEnv, `${rootEnv} ${settingsFile}`), script)
```
What `make app-start` starts the api with, on a tree whose ports start at 3000 (`v5-runs/dev-command.txt`; the workers alike, with `3003/workers` and `workers.main.ts`):
```diff
-bun --env-file=../../.env --watch --inspect=localhost:3002/api api.main.ts
+bun --env-file=../../.env --inspect=localhost:3002/api --watch api.main.ts
```
The same words, `--inspect` before `--watch`. Under Bun 1.5.0 both orders open the inspector on the port and restart the script on a save (the same file).

**6. The ports:** the case finds the recipe by its target's name and compares the offset alone.
```ts
const recipe = makefile.match(
  new RegExp(`^${app}-dev:.*\\n\\t@?cd apps/${app} && .*?\\+ *(\\d+)`, 'm'),
)
assert.strictEqual(recipe?.[1], String(ports[`${app}Inspector`]))
```

**7. The dead letter:** ``SQS.Queue(`${queueName}-dlq`, {})``.

**9. The two markers**, each also a row of the roadmap's table of workarounds:
- `ClusterEndpoint` and `ClusterPort`, under one doc: Alchemy types both `| undefined` (`repos/alchemy/packages/aws/src/RDS/DBCluster.ts:248`, `:256`).
- The long fake AWS secret: what a process prints goes through `redactStream`, whose doc says "Every form of every secret matches as a substring" (`repos/alchemy/packages/alchemy/src/Util/Redaction.ts:160-168`, used at `Command/Dev.ts:218`), so a short or common secret would garble the logs.

**11. The entries**
```ts
// kernel/data/index.ts, beside the four topic folders' wildcards
export { type AuroraDatabaseAccess, type AuroraDatabaseResource, DatabaseClient } from '#kernel/data/database.client'
export type { SelectOptionsOf } from '#kernel/data/relations'
// kernel/llm/index.ts
export { LlmClient } from '#kernel/llm/llm.client'
export { LlmCall } from '#kernel/llm/llm-call'
```
`relations`, `migrationsFolder` and `FileObject` leave the entry: nothing outside the kernel reads them there once the e2e's setup takes `/migrations`. The wildcards over `chat/`, `llm/`, `user/` and `config/` stay, as `module-publishes-a-small-surface` allows for tables and settings.

**12. The types:** `Layer.Layer<PgClient.PgClient | SqlClient.SqlClient, Config.ConfigError | SqlError.SqlError>`, the library's own answer of `PgClient.layerConfig` (`repos/effect/packages/sql/pg/src/PgClient.ts:563-568`); `buildHostName(…): string`. The Aurora layer stays inferred.

**13. The unread schemas.** `ChatColumns`, `CredentialColumns`, `LlmPriceColumns` and `LlmUsageColumns` are read by tests alone.
```diff
-export const LlmPriceColumns = createSelectSchema(llmPrices)
-export type LlmPriceColumns = typeof LlmPriceColumns.Type
// kernel/data/__e2e__/llm/llm-price.table.e2e.ts; llm-usage and user alike
-const sonnet: LlmPriceColumns = { … }
+const sonnet = { … } satisfies typeof llmPrices.$inferInsert
// user.table.e2e.ts; user.repository.e2e.ts alike
+import { createSelectSchema } from 'drizzle-orm/effect-schema'
-assertSchemaEquals(Schema.Array(CredentialColumns), rows, [everyDigit])
+assertSchemaEquals(Schema.Array(createSelectSchema(credentials)), rows, [everyDigit])
```
`ChatContext`, a schema nobody decodes with, becomes an interface of the same two fields. The two cascade cases compare a count, `assert.lengthOf(rows, 0)`. `MessageColumns` and `RunColumns` stay, as the message repository reads them, and lose the docs that named entities.

**16. The finish check** (`Result.void` `Result.ts:347`, `Effect.fromResult` `Effect.ts:1964`, `Effect.tap` `:2352`)
```diff
-static readonly ensureFinished = <A extends { readonly finishReason: Response.FinishReason }, E, R>(
-  answer: Effect.Effect<A, E, R>,
-): Effect.Effect<A, E | LlmError, R> => …
+/** An answer the language model did not finish is an `LlmError` naming its finish reason. */
+static readonly ensureFinished = ({
+  finishReason,
+}: {
+  readonly finishReason: Response.FinishReason
+}): Result.Result<void, LlmError> =>
+  LlmCall.finishes[finishReason]
+    ? Result.void
+    : Result.fail(
+        new LlmError({ message: `the model stopped with finish reason ${finishReason}` }),
+      )

 // ask, its signature as it was
-request.pipe(LlmCall.retry, LlmCall.failAsLlmError, LlmCall.ensureFinished)
+request.pipe(
+  LlmCall.retry,
+  LlmCall.failAsLlmError,
+  Effect.tap((answer) => Effect.fromResult(LlmCall.ensureFinished(answer))),
+)
```
The three lines of `docs/knowledge/ai.md` that name it (`:12`, `:28`, `:178`) stay true.

**17 and 18**
```diff
-export const AuroraDatabase = <const Id extends string, RCapacity, RSsl>(
-  id: Id,
+export const AuroraDatabase = <RCapacity, RSsl>(
+  id: string,
```
```diff
- * A queue with its handler, as a list of handlers maps each (`Handled<…>` of
- * `@app-template/packages/aws/queue`): its run on the event source of the queue `declare`
+ * A queue with its handler, as an app's `QueueHandlers` (`@app-template/packages/aws/queue`) gives
+ * each by `map` and one by `fromConfig`: its run on the event source of the queue `declare`
```

**Stated types hold their bodies** (`v5-runs/stated-types.txt`). Each wrong body is refused where it stands: `buildHostName` answering `undefined`; `buildCommand` answering a list, or reading a port `buildPorts` lacks; `layerClientFromUrl` answering a layer that needs a service of its caller; `ensureFinished` handing the answer back, or refusing with a text; `buildSecretString` over an unwrapped password. `AuroraDatabase` given a number as its id is refused too, but the first errors printed are in `app.e2e.stack.ts`.

**Examples**

"Break" is the edit that turned the case red in my copy (`v5-runs/wrong-bodies.txt`, `v5-runs/stated-types.txt`).

| Given / When / Then | Seam | Break |
|---|---|---|
| a `NetworkError` of `TransportError` / `LlmCall.retry` / asked once, its own error | unit, there today | `TransportError: false`: this case and the next |
| the same through the client / `createMessage` / one unanswered usage recorded | unit, there today | the same |
| a reason with no arm / the type check / refused in `llm-call.ts` | `tsc` | an arm deleted: `TS2345`; a word of `NetworkError` left out: `TS2339` |
| each of the 19 reasons, `NetworkError` in its three forms / old and new `isTransportError` / the same answer, 21 of 21 | a probe, not kept | |
| *Changed.* The `dev` script of `apps/api`, `apps/workers`, its port filled in / `AppProcess.buildCommand(app, ports)`, the settings file put after the root `.env` / the same text | unit, new, 2 rows | in the command, the entry before its flags, `--watch` before `--inspect`, the two ports swapped, or `--watch`, the inspector or the root `.env` gone: 2 red each. In the api's script, `--env-file=../../.alchemy/app.env` gone, or the entry, the inspector's path, the root `.env` or `--watch` changed: 1 red each |
| the `Makefile` / the recipe under `api-dev`, under `workers-dev` / each holds its own offset of `buildPorts` | unit, new, 2 rows | the two offsets swapped: 2 red. `+ 2` made `+ 4` in the `Makefile`: 1 red; in `buildPorts`: this row and the ports' own case. Green, as it should be: the arithmetic respaced, an `@` before `cd` |
| a file the stack declared / a destroy / the file is gone | unit, split | a `delete` that removes nothing: this case alone |
| a file the stack declared / a deploy / Bun reads the values back, for its owner alone | unit, there today | written at 0644: this case |
| a queued Run holding a failure / its insert / refused by `runs_failure_check` | integration, new row | the check weakened to "a failed Run has a failure": this row alone |
| a user with a chat, with a credential / the user deleted / no row left | integration, edited | the key to the user dropped: each case red, with the one that needs that key |
| A credential of every hex digit / its insert / the row comes back as sent | integration, edited | the check narrowed to `[0-9a-e]`: this case alone |
| Ada's credential / `UserRepository.insertCredential` / the stored row is the one given | integration, edited | another hash stored: this case and `getOne`'s |
| A price, a usage with one negative count / its insert / refused by its check | integration, their fixtures retyped | the check on the input price, on the input count, dropped: its own row alone. A column left out or a word the enum lacks: refused at the fixture |
| a kernel file importing `type-fest`, the SQS client or `platform-bun` / the type check / `TS2307` | `tsc`, on a fresh install | |
| a file of `runtime/` importing `relations` or `migrationsFolder` from `/data` / the type check / `TS2305` | `tsc` | |
| an answer ended by `stop` / `LlmCall.ensureFinished` / `Result.void`, nothing handed back | unit, redrawn | `stop: false` in `finishes`: this case, with 14 more of `kernel/llm` and the chat |
| an answer ended by `length` / `LlmCall.ensureFinished` / an `LlmError` naming the reason | unit, redrawn | `length: true`: this case and the next |
| an unfinished answer / `LlmCall.ask` / asked once, an `LlmError` | unit, there today | the check left out of `ask`, or its `Result` not raised: this case and the assistant's "reply on a refusal" |
| one retryable failure, then an answer / `LlmCall.ask` / that answer | unit, there today, now compares it | `Effect.flatMap` for `Effect.tap`: refused by the type check (`TS2375`), and red when run |

**Assumed**

None is open: each is `decided` by a rule already written.

- [N:ai] Assumed: **how much of the two `dev` commands is compared.** (a) The entry, the inspector's path and the root `.env`. (b) Every word of the stack's command, the port aside. (c) The same words in both, the settings file aside. (d) The whole texts, in order, the settings file put in. Taken: (d), `decided` by `assertion-sees-what-it-claims` and `one-source-per-fact`: (b) and (c) each stayed green over a command that does not do what the script does.
- [N:ai] Assumed: **the file left with `projectName` alone.** (a) It keeps the name `resource-name.ts`. (b) It is renamed `project-name.ts`, one import line in each stack. Taken: (b), `decided` by `name-carries-its-role`.
- [N:ai] Assumed: **the columns' schemas only tests read.** (a) Kept for their tests. (b) Removed. Taken: (b), four of them, `decided` by the dead-code clause of `minimal-inside-each-unit`.

**What a caller, an operator or a deployed stage can see**

- A tracing span's name: `AppEnvResource.write` is `AppEnvResource.declare` (row 8).
- An import that no longer compiles: `relations`, `migrationsFolder` and `FileObject` from the kernel's data entry; the four columns' schemas; three packages inside the kernel (rows 11, 13, 15). No reader of any is left in the tree.
- A person running `make`: in the process list, the api and the workers of `make app-start` have `--inspect` before `--watch`; row 5 shows both texts. Ports, debugger addresses and the restart on a save are as before. The log line on a missing `app.env` is the same text (by reading).
- A deployed stage: the bundled code of the Lambdas, as after any change of their sources, and one more run of the web's build, whose memo hashes `bun.lock` (commit 12). The review saw that hash move, and stay when the lockfile is left out. The files `vite build` writes are the same bytes before and after: 3 of 3, on BASE, commit 11, commit 12 and the last (`v5-runs/web-build.txt`). No resource is replaced or renamed, and no id, timeout or secret moves, by reading the props before and after; no Alchemy plan was run.

**Asked of each added thing** (`behaviour-only-as-asked`): 18 arms that answer `false` (part 274, answer 12: without them a new reason counts as "not sent" with nobody asked); `AppProcess` (runtime-3: without it a test loads the whole stack file to read the command); `apiDeadline` (runtime-12: one 60 changes alone and the edge gives up before the api); four rows over the `dev` scripts and the `Makefile` (a debugger's address differs between `make app-start` and `make api-dev`); the row on a queued Run's failure (a check weakened in one direction passes the suite). No setting, option or default is added.

**Commits, in order**

Each id is set at the build. Each commit passed the type check, lint, format, `make doc-lint` and the unit project alone (`v5-runs/commit-<n>-checks.txt`); BASE has 602 unit cases (`commit-0-checks.txt`).

| # | Subject | Rows | Docs | Unit | `Decision:` paragraphs |
|---|---|---|---|---|---|
| 1 | `:recycle: refactor(chat-domain-unions): L9.<r> Name every reason of the transport check` | 1 | `roadmap.md:872`, `:878` | 602 | a match over a table; `InvalidOutputError` stays (Decision 7) |
| 2 | `:recycle: refactor(chat-domain-unions): L9.<r> Give three copied facts one source` | 2, 3, 4 | `architecture.md`, the static graph's row; two items leave `roadmap.md`; its `:917`, `:1141` | 602 | the deadline's own file (2); the secret's text unchanged (8) |
| 3 | `:recycle: refactor(chat-domain-unions): L9.<r> Build each dev command once, compared` | 5, 6 | `architecture.md`, the paragraph on `runtime/common/`; `roadmap.md:1140` | 606 | `--inspect` before `--watch`, as the scripts have it; the texts compared whole (Assumed, first) |
| 4 | `:recycle: refactor(chat-domain-unions): L9.<r> Rename what the names no longer say` | 7, 8 | `declare` in `architecture.md` and `tooling.md`; `aws.md:7` | 606 | the file named for what is left; the dead letter's id unchanged (8) |
| 5 | `:recycle: refactor(chat-domain-unions): L9.<r> Mark two workarounds, cut stale docs` | 9, 18 | two rows of `roadmap.md`'s table of workarounds | 606 | the parameter group left unmarked (9) |
| 6 | `:white_check_mark: test(chat-domain-unions): L9.<r> Split the env file's case in two` | 10 | | 607 | |
| 7 | `:recycle: refactor(chat-domain-unions): L9.<r> Export the kernel's parts by name` | 11 | `architecture.md:89` | 607 | the topics' wildcards stay |
| 8 | `:recycle: refactor(chat-domain-unions): L9.<r> State two return types and an id` | 12, 17 | | 607 | |
| 9 | `:recycle: refactor(chat-domain-unions): L9.<r> Drop four unread column schemas` | 13 | `architecture.md:332`, `database.md:18`, `:135` | 607 | the schema built in the two tests, not exported for them (11) |
| 10 | `:white_check_mark: test(chat-domain-unions): L9.<r> Name the table suites for their tables` | 14, the renames | `tooling.md:114` | 607 | |
| 11 | `:white_check_mark: test(chat-domain-unions): L9.<r> Refuse a failure on a queued Run` | 14, the cases | | 606 | the case of types alone goes (10) |
| 12 | `:fire: chore(chat-domain-unions): L9.<r> Drop the kernel's unused packages` | 15 | | 606 | |
| 13 | `:recycle: refactor(chat-domain-unions): L9.<r> Hand nothing back from the check` | 16 | `roadmap.md:989-990` | 606 | the tap: the line it bends, the "effect operations" clause of `effect-module-for-the-shape`, and its cost, a `Result` left unraised that only two cases refuse (5) |

No commit needs an instruction diff to be green, L13's or Question 1's.

**Cases removed or edited, by commit**

| Commit | Case | What holds its claim now |
|---|---|---|
| 3 | none removed; 4 rows new | |
| 6 | `AppEnvResource.File › writes values Bun reads back …`, its check of the destroy | `removes the file on a destroy` |
| 9 | the cascade cases of chats and of credentials; `takes a hash of every lower-case hex digit …`; `insertCredential › stores the credential with its user and returns nothing` | the same cases: the two cascades by a count, the other two by a schema the test builds from the table |
| 9 | the cases of `llm_prices` and `llm_usages` | the same; only their fixtures' type changes |
| 10 | the three suites `<name>.entity.e2e.ts` | the same cases under `<name>.table.e2e.ts` |
| 11 | `Where.encode › keeps at compile time a bound the range requires as required` | none needed: it checked the type checker. Its run-time line: `turns a range into its bounds, each included, one left out when absent` |
| 13 | `LlmCall.ensureFinished › an answer the language model finished passes as it is` | that it passes: the redrawn case. That the answer comes back whole: `LlmCall.ask › a retryable failure is asked again, then answered`, which now compares the answer |
| 13 | `LlmCall.ensureFinished › an unfinished answer fails as an LlmError …` | the same claim over the `Result`, "is refused with" |

The tests of commits 6, 9 and 11 pass over the source before them; commit 3's file finds no `AppProcess` there, and commit 13's two redrawn cases are red (`v5-runs/tests-over-the-source-before.txt` for 3 and 9, the same name in `v4-runs/` for the rest).

**Size**, by `git diff --numstat -M` over BASE: source 25 files, +144 −139; tests 12, +117 −55; docs 5, +29 −33; manifest and lock file 2, +3 −9.

**Outside `kernel/`, `runtime/` and `docs/knowledge/`:** `application/generic/user/__e2e__/data/user.repository.e2e.ts` (row 13, above; under `__e2e__/infra/data/` after L12) and `bun.lock` (row 15).

**Visible check**
```sh
bun --bun vitest run --project unit kernel runtime   # 54 cases
git grep -nE "ResourceName|AppEnvResource\.write|(Chat|Credential|LlmPrice|LlmUsage)Columns|\.entity\.e2e" -- application kernel runtime docs/knowledge   # nothing
git grep -n "WORKAROUND(" -- runtime | wc -l          # 12, two more than before
make check
```

**What the other steps can move**

- **L7 and L8** are in BASE. **L13**, the six instruction diffs, lands before this step's code; if one changes on its way, no hunk here moves, as none touches a rule or a `CLAUDE.md`.
- **L12** (its first draft; the renames hold in the second) merges before this step. What meets it:
  - `application/generic/user/__e2e__/data/user.repository.e2e.ts` goes to `application/generic/user/__e2e__/infra/data/`. Its two hunks, the import and the case of `insertCredential`, are the same there. It is the only file of `application/` in this diff: if L12 has merged, build commit 9 at the new path.
  - `docs/knowledge/architecture.md:89` and `:332`: both steps rewrite the row or its neighbour, the one conflict of a git merge. Take L12's words and paths, with this step's "but `DatabaseClient`" at `:89` and its row on tables.
  - `docs/knowledge/database.md`, `roadmap.md`, `tooling.md`: shared, joined without a conflict.
  - No other hunk names a path of `usage` or `user`. In this text Decision 13 does: `llm-price.repository.ts` goes to `usage/infra/data/`, `llm-price-refresher.service.ts` to `usage/use-cases/llm-price-refresher.use-case.ts`.

  Joined so, the type check, the lint, the format and 606 unit cases pass. `make doc-lint` refuses four `paths:` filters of rules, which L12's own Shape removes in a diff I did not apply (`v5-runs/with-l12-checks.txt`).
- **The chat's fixes** (`L11.7` on) share `docs/knowledge/database.md` (`:18-19`, `:135-136`) and `roadmap.md` with this step. I have not seen their diff.
- **L10** meets this step in `architecture.md` and `roadmap.md`; I did not apply its diff over BASE.

**Lines for `Later`**

*New or sharper:*
- `runtime/templates/aurora-database.template.ts:129-130` (`comment-says-why`): the comment on the parameter group gives a reason floci's code at the pinned tag does not bear out (Decision 9). Way out: one `make test-e2e` with `parameterGroup` removed and `select version()` read; if it answers 18, the property and its comment go.
- `EncodedWhereValue` (`kernel/data/data-where.ts:26`, `minimal-inside-each-unit`): nothing needs the required bound its mapped key keeps. Seen over the whole step: with the bounds optional the type check exits 0 and every unit case passes (seen on the fourth revision, `v4-runs/where-bound.txt`), `LlmUsagesWhere`'s required `from` included. Asked at L9's close, as listed.
- `runtime/common/app-process.ts` and the `dev` scripts (`one-source-per-fact`): the command is written twice, held together by a test. Way out: the stack runs `bun run dev` with `INSPECT_PORT` in its environment, once a save, Ctrl+C and a crash are seen under `alchemy dev`.

*Already there, left, and why:*
- `.claude/skills/review-brief/example.md:50-51`, its invented `shipment.entity.e2e.ts`: a skill's edit, on your word. After commit 10 no suite has that form.
- `principles/deliveries.md` on `kernel/**`: no rule-by-rule read yet; asked at this step's close.
- `WhereOf`, a type that refuses a whole record as a where: no caller passes one, and the type would touch each module's wheres.
- `RunUsage` in `Schema.Int`, the name of `runtime/common/`, the database's capacity by provider mode, relations per module: the next lab, the roadmap, the lab's close, as each line says.
- *It can go:* `config-stage.ts`, a ternary over the stage. A stage's name is an open set, for which `choice-over-a-closed-set-is-total` allows a default arm.
- *It can go:* `roadmap.md`'s anchor `kernel/data/relations.ts:8-22`: the item now reads `:11-28`.

**Unverified**
- `make test-e2e`, `make app-start` and a deploy were not run: they reach the shared floci. So `e2e.test-setup.ts` with its new import is type-checked, not run; my own setup read the folder from the same entry and applied it. `kernel/data/__e2e__/file/file.repository.e2e.ts`, the one reader of `client-s3` in the kernel, was only type-checked, on a fresh install too (`v4-runs/fresh-install.txt`).
- The integration cases ran on a plain Postgres 18.6 of my own, not on floci's: 128 of 128 with the step, 127 of 127 on BASE (`v5-runs/integration-postgres.txt`). That run and every other in `v5-runs/`, but the checks of each commit and of L12, were over `9df3ddff48`. BASE moved no `.ts` file of `application/`, `kernel/`, `runtime/`, `apps/` or `packages/` since, but one comment in `runtime/app.stack.ts`, and no `bun.lock` (by `git diff`).
- That no resource of a deployed stage is replaced or renamed is by reading. No Lambda was started from the smaller manifest.
- The web's build was run by `vite build` on its own config, not by Alchemy's build, which passes its options inline; so the same bytes there are likely, not seen.
- That the edge waits 60 s, and floci's choice of its Postgres image, are read, not run.
