L5's unit 3, `kernel/` with `runtime/`: every reason of a provider's error named, one source for each copied fact, names and docs that say the truth. This is the fourth revision: the third, settled by parts 298, 319 and 355, brought up to `5c9c20eab2` with L8's fifth revision on top (*BASE* below; L7 is not under it). "I" is the `shaper`; line numbers are BASE's. "kernel-N" and "runtime-N" are findings of [research/l5/kernel.md](../l5/kernel.md) and [research/l5/runtime.md](../l5/runtime.md). Files beside this one: `kernel-runtime-shape-v4.diff` (44 files, +285 −233), `commits/commit-1.diff` to `commit-13.diff`, which apply in turn and give the same tree, `kernel-runtime-shape-v4-over-l7.diff`, the same change for a tree that holds L7's fourth revision, three instruction diffs, and `runs/`.

**In short:** no behaviour a user sees changes. The choice over a provider's error reasons names all 19. Five facts written twice get one source or a comparing test. Names, docs, entries, unread schemas and unused dependencies that no longer say the truth go. The check on an unfinished answer hands nothing back. **Nothing waits for you but the word on the build.**

**What changed since the third revision**

*Rebuilt over the tree, the same change as before* (L4, L6 and L11 had moved the text around them):

| Place | What moved |
|---|---|
| `docs/knowledge/architecture.md`, the rows on a module's services, on tables, on the stack and on the settings | the tables' row no longer speaks of entities, so row 13's words go into today's row |
| `docs/knowledge/database.md:18-19`, `:135-136` | the first line, which now defines `<Name>Columns`, says when one is written |
| `docs/knowledge/tooling.md:114` | L6 already rewrote the table's row the third revision corrected; the bullet on the suites is left |
| `kernel/data/__tests__/data-where.test.ts`, `kernel/data/__e2e__/user/user.table.e2e.ts` | L4 and L6 added cases beside the ones this step edits |
| `application/CLAUDE.md`, `principles/choices.md` | the not-landed rule diffs move the lines beside both edits: `claude-line-v4.diff`, `rule-choices-v4.diff`, the same lines added and removed |

*Redrawn, each by what decides it:*

| Row | Was | Is | Decided by |
|---|---|---|---|
| 5, the test | every word of the stack's command stands in the `dev` script | the two hold the same words, but for the settings file the script alone names | a run (`runs/dev-command-weak-case.txt`): the settled case stays green when the command loses `--watch`, the root `.env`, or the inspector with the port the case's name promises. Now each turns both rows red (`runs/wrong-bodies.txt`) |
| 13 | two unread column schemas go | four: `LlmPriceColumns` and `LlmUsageColumns` too | `minimal-inside-each-unit` (form) and the third revision's own `Later` line, "as row 13, after L4 lands": L4 has landed, and their tables' tests alone read them, as types. The audit names all four |
| 13 | the two tests of `CredentialColumns` are the kernel's | a hunk in `application/generic/user/__e2e__/data/user.repository.e2e.ts:5`, `:95` | the tree: L6's new case reads the schema, so its removal does not compile without the hunk. It cannot wait for another step |
| 16, docs | — | `docs/knowledge/roadmap.md:991-992` stops naming `toUnfinishedError` | the tree: that item names a function this row removes |

*Left the Shape, as the tree already holds it:* the third revision's `tooling.md` row on what the data ring compares, and its worry over `data-where.ts` after L4 (Decision 7 is answered again below). Every row, 1 to 18, is still to build: none of its code changes is in the tree.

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
1. **The No-go on `CLAUDE.md` lines is lifted for one clause** (part 298, 1a): `application/CLAUDE.md` forbids "`relations` or `migrationsFolder`" of the kernel's data; it now forbids "its `/migrations` entry". The edit is `claude-line-v4.diff`, apart from the code, and you land it. Until then the line bans two names the entry no longer has, and is not false.
2. **The api's 60 seconds sit in `runtime/apps/api-deadline.ts`** (part 298, 2b), beside its two readers, which may not import each other.
3. **The numbers printed in `README.md` and `tooling.md` stay uncompared** (part 298, 3a).
4. **A total choice may be a table whose rows are functions** (part 298, question 1b): two rule edits, `rule-choices-v4.diff`; no code. **Two rule files load where they can be broken** (question 2, yes): `rule-scopes-v2.diff`.
5. **`LlmCall.ensureFinished` hands nothing back** (part 319). It takes the answer and says `Result<void, LlmError>`; `ask` raises it in an `Effect.tap`. `ask` is its one caller and keeps its signature. Cost: a `Result` left unraised (`Effect.succeed` for `Effect.fromResult`) passes the type check and the lint; two cases hold it.
6. **`AuroraDatabase` takes `id: string`; one comment stops naming `Handled<…>`** (part 355).
7. **A cut answer from the provider keeps today's behaviour** (part 274, answer 12): `InvalidOutputError` stays "not a transport error", so a 200 with a cut body is still sent again, up to three times, and billed. I add no case, as it would protect a defect the roadmap lists under "Billing and metering"; the change that ends it writes the case.

*Settled by a line already written:*

8. **No case of a kind never deferred.** Two rows touch what a deploy would hold. The secret's JSON is the same text before and after for 4 passwords of 4, quotes and a newline among them (`runs/same-answers.txt`). A dead-letter queue's logical id is still `<queue>-dlq`, by reading the template string. Nothing is deployed (`docs/knowledge/roadmap.md:144`).
9. **The parameter group's comment gets no workaround marker** (part of runtime-4), because its reason looks false: at the pinned tag floci picks the image from `engineVersion` (read by the second draft, not run). It stays, with a `Later` line.
10. **The case of types alone goes** (kernel-8, `test-checks-a-requirement`): it checks the type checker, and its one run-time line repeats the case above it. Seen again on BASE: with the mapped key of `EncodedWhereValue` made optional, `tsc` fails in that test file alone (`runs/where-bound.txt`).
11. **The rows of two tests are compared as plain data** (row 13). `effect-test-comparators` (form) asks for a stored row to be compared encoded through the read's shape; `minimal-inside-each-unit` (form) asks that no export live for its tests. Neither loss is concrete harm, so the side is the one the Shape you settled in part 298 took, the removal. Cost: these two assertions use another comparator than their neighbours. Nothing is lost by it: a credential's three columns are strings, which no codec changes.
12. **First of its kind:** none.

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

All still to build. "Stage" says whether a deployed stage would see a difference; each answer is from reading the code, no plan was run.

| # | Unit | Change | Finding | Neighbour | Stage |
|---|---|---|---|---|---|
| 1 | `kernel/llm/llm-call.ts:46` | `isTransportError` names every reason | kernel-1, 9 | `apps/web/features/health/health-panel.ts:46` | the Lambdas' code alone |
| 2 | `kernel/config/app-env.ts:84` | the log line reads `appEnvFileName` | kernel-3 | the same file, `:7` | no: processes' line; its text is the same |
| 3 | `runtime/templates/aurora-database.template.ts:24-46` | one schema for the master user | runtime-11 | `kernel/config/config-stage.ts:6` | no: the same JSON, seen |
| 4 | `runtime/apps/api-deadline.ts`, new; `api.app.ts:78`, `web.app.ts:41` | the 60 seconds once | runtime-12 | `kernel/config/app-env.ts:7` | no: 60 s in both places, as today |
| 5 | `runtime/common/app-process.ts`, new; `app.stack.ts:88-97` | the `dev` command built once and compared with each `dev` script; it picks the app's port itself | runtime-3 (A) | `runtime/common/app-env.ts:88` | no: `dev` shape only, the same text, seen |
| 6 | `runtime/__tests__/common/app-process.test.ts`, new | each inspector's port compared with its own make target | runtime-2 | `runtime/__tests__/common/app-env.test.ts:57` | no: a test |
| 7 | `runtime/templates/sqs-queue.template.ts:22`; `runtime/common/project-name.ts` | `ResourceName` folded into its one caller; its file named for what is left | runtime-7 | the same line | no: the id is the same string, and so is the stacks' name |
| 8 | `runtime/common/app-env.ts:102` | `AppEnvResource.write` → `declare` | runtime-8 | `runtime/templates/sqs-queue.template.ts:12` ("declares") | no: `dev` and `local` only; the resource's id does not move |
| 9 | `app.stack.ts`, `web.app.ts`, `app-env.ts`, `aurora-database.template.ts` | services read first; a lambda for a bare function; docs that restate go; two markers | runtime-4, 5, 14, 15 | `runtime/app.stack.ts:132` (the marker) | no: order of reads and comments |
| 10 | `runtime/__tests__/common/app-env.test.ts:18-55` | a deploy case and a destroy case | runtime-9 | the same suite | no: a test |
| 11 | `kernel/data/index.ts`, `kernel/data/file/index.ts`, `kernel/llm/index.ts`; `runtime/__tests__/testing/e2e/e2e.test-setup.ts:11` | names, not wildcards; one entry for `migrationsFolder` | kernel-4 | `packages/db/index.ts:1` | no |
| 12 | `kernel/data/database.client.ts:48`, `kernel/config/config-stage.ts:58` | stated types | kernel-10 | `kernel/llm/llm.client.ts:52` | no |
| 13 | `chat.table.ts`, `user.table.ts`, `llm-price.table.ts`, `llm-usage.table.ts`, `message.table.ts`, `run.table.ts` in `kernel/data/`; five test files | four unread schemas go; two stale docs go; `ChatContext` becomes an interface | kernel-5; `Later` | `kernel/data/user/user.table.ts`, `users`: a table with no columns' schema | no: `make migration-check` finds no change, exit 0 |
| 14 | `kernel/data/__e2e__/chat/`, `kernel/data/__tests__/data-where.test.ts` | three renames; one row more, one case less | kernel-7, 8, 14 | `kernel/data/__e2e__/user/user.table.e2e.ts` | no: tests |
| 15 | `kernel/package.json`, `bun.lock` | three dependencies go, one becomes a dev dependency | kernel-15 | | no: nothing imported them |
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
    `bun --env-file=../../.env --watch --inspect=localhost:${ports[`${app}Inspector`]}/${app} ${app}.main.ts`
}
```
*Changed (a run of mine):* its test compares both ways.
```diff
// runtime/__tests__/common/app-process.test.ts, against the third revision
- const script = scripts.dev.replace('${INSPECT_PORT:-0}', String(ports[`${app}Inspector`]))
- assert.includeMembers(script.split(' '), command.split(' '))
+ const script = scripts.dev
+   .replace(settingsFile, '')   // '--env-file=../../.alchemy/app.env ', which the stack hands itself
+   .replace('${INSPECT_PORT:-0}', String(ports[`${app}Inspector`]))
+ assert.sameMembers(command.split(' '), script.split(' '))
```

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
// user.table.e2e.ts and user.repository.e2e.ts
-assertSchemaEquals(Schema.Array(CredentialColumns), rows, [everyDigit])
+assert.deepStrictEqual(rows, [everyDigit])
```
`ChatContext`, a schema nobody decodes with, becomes an interface of the same two fields. The two cascade cases compare a count, `assert.lengthOf(rows, 0)`.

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

**Stated types hold their bodies** (`runs/stated-types.txt`). Each wrong body is refused where it stands: `buildHostName` answering `undefined`; `buildCommand` answering a list, or reading a port `buildPorts` lacks; `layerClientFromUrl` answering a layer that needs a service of its caller; `ensureFinished` handing the answer back, or refusing with a text; `buildSecretString` over an unwrapped password. `AuroraDatabase` given a number as its id is refused too, but the first errors printed are in `app.e2e.stack.ts`.

**Examples**

"Break" is the edit that turned the case red in my copy (`runs/wrong-bodies.txt`, `runs/stated-types.txt`).

| Given / When / Then | Seam | Break |
|---|---|---|
| a `NetworkError` of `TransportError` / `LlmCall.retry` / asked once, its own error | unit, there today | `TransportError: false`: this case and the next |
| the same through the client / `createMessage` / one unanswered usage recorded | unit, there today | the same |
| a reason with no arm / the type check / refused in `llm-call.ts` | `tsc` | an arm deleted: `TS2345`; a word of `NetworkError` left out: `TS2339` |
| each of the 19 reasons, `NetworkError` in its three forms / old and new `isTransportError` / the same answer, 21 of 21 | a probe, not kept | |
| *Changed.* The `dev` script of `apps/api`, `apps/workers` / `AppProcess.buildCommand(app, ports)` / the script's words but the settings file, on the app's own port | unit, new, 2 rows | the two ports swapped, or `--watch`, the inspector or the root `.env` gone from the command: 2 red each. In the api's script the entry, the inspector's path, the root `.env` or `--watch` changed: 1 red each |
| the `Makefile` / the recipe under `api-dev`, under `workers-dev` / each holds its own offset of `buildPorts` | unit, new, 2 rows | the two offsets swapped: 2 red. `+ 2` made `+ 4` in the `Makefile`: 1 red; in `buildPorts`: this row and the ports' own case. Green, as it should be: the arithmetic respaced, an `@` before `cd` |
| a file the stack declared / a destroy / the file is gone | unit, split | a `delete` that removes nothing: this case alone |
| a file the stack declared / a deploy / Bun reads the values back, for its owner alone | unit, there today | written at 0644: this case |
| a queued Run holding a failure / its insert / refused by `runs_failure_check` | integration, new row | the check weakened to "a failed Run has a failure": this row alone |
| a user with a chat, with a credential / the user deleted / no row left | integration, edited | the key to the user dropped: each case red, with the one that needs that key |
| *Changed.* A credential of every hex digit / its insert / the row comes back as sent | integration, edited | the check narrowed to `[0-9a-e]`: this case alone |
| *New here.* Ada's credential / `UserRepository.insertCredential` / the stored row is the one given | integration, edited | another hash stored: this case and `getOne`'s |
| *New here.* A price, a usage with one negative count / its insert / refused by its check | integration, their fixtures retyped | the check on the input price, on the input count, dropped: its own row alone. A column left out or a word the enum lacks: refused at the fixture |
| a kernel file importing `type-fest`, the SQS client or `platform-bun` / the type check / `TS2307` | `tsc`, on a fresh install | |
| a file of `runtime/` importing `relations` or `migrationsFolder` from `/data` / the type check / `TS2305` | `tsc` | |
| an answer ended by `stop` / `LlmCall.ensureFinished` / `Result.void`, nothing handed back | unit, redrawn | `stop: false` in `finishes`: this case, with 14 more of `kernel/llm` and the chat |
| an answer ended by `length` / `LlmCall.ensureFinished` / an `LlmError` naming the reason | unit, redrawn | `length: true`: this case and the next |
| an unfinished answer / `LlmCall.ask` / asked once, an `LlmError` | unit, there today | the check left out of `ask`, or its `Result` not raised: this case and the assistant's "reply on a refusal" |
| one retryable failure, then an answer / `LlmCall.ask` / that answer | unit, there today, now compares it | `Effect.flatMap` for `Effect.tap`: refused by the type check (`TS2375`), and red when run |

**Assumed**

- [N:ai] Assumed: **how much of the two `dev` commands is compared.** (a) The entry, the inspector's path and the root `.env`. (b) Every word of the stack's command, the port aside. (c) *New:* the same words in both, the settings file aside. Taken: (c), as a run showed (b) green over a command that lost a word; the third revision took (b).
- [N:ai] Assumed: **the file left with `projectName` alone.** (a) It keeps the name `resource-name.ts`. (b) It is renamed `project-name.ts`, one import line in each stack. Taken: (b).
- [N:ai] Assumed: **the columns' schemas only tests read.** (a) Kept for their tests. (b) Removed. Taken: (b), by `minimal-inside-each-unit`; now four, not two.

**What a caller, an operator or a deployed stage can see**

- A tracing span's name: `AppEnvResource.write` is `AppEnvResource.declare` (row 8).
- An import that no longer compiles: `relations`, `migrationsFolder` and `FileObject` from the kernel's data entry; the four columns' schemas; three packages inside the kernel (rows 11, 13, 15). No reader of any is left in the tree.
- A person running `make`: nothing. The two `dev` commands are the same text (`runs/same-answers.txt`), and so is the log line on a missing `app.env` (by reading).
- A deployed stage: the bundled code of the Lambdas, as after any change of their sources. No resource, id, name, timeout or secret moves, by reading the props before and after; no Alchemy plan was run.

**Asked of each added thing** (`behaviour-only-as-asked`): 18 arms that answer `false` (part 274, answer 12: without them a new reason counts as "not sent" with nobody asked); `AppProcess` (runtime-3: without it a test loads the whole stack file to read the command); `apiDeadline` (runtime-12: one 60 changes alone and the edge gives up before the api); four rows over the `dev` scripts and the `Makefile` (a debugger's address differs between `make app-start` and `make api-dev`); the row on a queued Run's failure (a check weakened in one direction passes the suite). No setting, option or default is added.

**Commits, in order**

Each id is set at the build. Each commit passed the type check, lint, format, `make doc-lint` and the unit project alone (`runs/commit-<n>-checks.txt`); BASE has 570 unit cases.

| # | Subject | Rows | Docs | Unit | `Decision:` paragraphs |
|---|---|---|---|---|---|
| 1 | `:recycle: refactor(chat-domain-unions): L9.<r> Name every reason of the transport check` | 1 | | 570 | a match over a table; `InvalidOutputError` stays (Decision 7) |
| 2 | `:recycle: refactor(chat-domain-unions): L9.<r> Give three copied facts one source` | 2, 3, 4 | `architecture.md`, the static graph's row; two items leave `roadmap.md` | 570 | the deadline's own file (2); the secret's text unchanged (8) |
| 3 | `:recycle: refactor(chat-domain-unions): L9.<r> Build each dev command once, compared` | 5, 6 | `architecture.md`, the paragraph on `runtime/common/` | 574 | the same words, not a subset (Assumed, first) |
| 4 | `:recycle: refactor(chat-domain-unions): L9.<r> Rename what the names no longer say` | 7, 8 | `declare` in `architecture.md` and `tooling.md`; `aws.md:7` | 574 | the file named for what is left; the dead letter's id unchanged (8) |
| 5 | `:recycle: refactor(chat-domain-unions): L9.<r> Mark two workarounds, cut stale docs` | 9, 18 | two rows of `roadmap.md`'s table of workarounds | 574 | the parameter group left unmarked (9) |
| 6 | `:white_check_mark: test(chat-domain-unions): L9.<r> Split the env file's case in two` | 10 | | 575 | |
| 7 | `:recycle: refactor(chat-domain-unions): L9.<r> Export the kernel's parts by name` | 11 | `architecture.md:89` | 575 | the topics' wildcards stay |
| 8 | `:recycle: refactor(chat-domain-unions): L9.<r> State two return types and an id` | 12, 17 | | 575 | |
| 9 | `:recycle: refactor(chat-domain-unions): L9.<r> Drop four unread column schemas` | 13 | `architecture.md:332`, `database.md:18`, `:135` | 575 | the comparator, with both rules named (11) |
| 10 | `:white_check_mark: test(chat-domain-unions): L9.<r> Name the table suites for their tables` | 14, the renames | `tooling.md:114` | 575 | |
| 11 | `:white_check_mark: test(chat-domain-unions): L9.<r> Refuse a failure on a queued Run` | 14, the cases | | 574 | the case of types alone goes (10) |
| 12 | `:fire: chore(chat-domain-unions): L9.<r> Drop the kernel's unused packages` | 15 | | 574 | |
| 13 | `:recycle: refactor(chat-domain-unions): L9.<r> Hand nothing back from the check` | 16 | `roadmap.md:991-992` | 574 | the tap, and what holds it (5) |

No commit needs an instruction diff to be green; the three land apart, on your word.

**Cases removed or edited, by commit**

| Commit | Case | What holds its claim now |
|---|---|---|
| 3 | none removed; 4 rows new | |
| 6 | `AppEnvResource.File › writes values Bun reads back …`, its check of the destroy | `removes the file on a destroy` |
| 9 | the cascade cases of chats and of credentials; `takes a hash of every lower-case hex digit …`; `insertCredential › stores the credential with its user and returns nothing` | the same cases, by a count or by the row as plain data |
| 9 | the cases of `llm_prices` and `llm_usages` | the same; only their fixtures' type changes |
| 10 | the three suites `<name>.entity.e2e.ts` | the same cases under `<name>.table.e2e.ts` |
| 11 | `Where.encode › keeps at compile time a bound the range requires as required` | none needed: it checked the type checker. Its run-time line: `turns a range into its bounds, each included, one left out when absent` |
| 13 | `LlmCall.ensureFinished › an answer the language model finished passes as it is` | that it passes: the redrawn case. That the answer comes back whole: `LlmCall.ask › a retryable failure is asked again, then answered`, which now compares the answer |
| 13 | `LlmCall.ensureFinished › an unfinished answer fails as an LlmError …` | the same claim over the `Result`, "is refused with" |

The tests of commits 6, 9 and 11 pass over the source before them; commit 3's file finds no `AppProcess` there, and commit 13's two redrawn cases are red (`runs/tests-over-the-source-before.txt`).

**Size**, by `git diff --numstat -M` over BASE: source 25 files, +144 −139; tests 12, +114 −57; docs 5, +24 −28; manifest and lock file 2, +3 −9.

**Outside `kernel/`, `runtime/` and `docs/knowledge/`:** `application/generic/user/__e2e__/data/user.repository.e2e.ts` (row 13, above) and `bun.lock` (row 15).

**Visible check**
```sh
bun --bun vitest run --project unit kernel runtime   # 54 cases
git grep -nE "ResourceName|AppEnvResource\.write|(Chat|Credential|LlmPrice|LlmUsage)Columns|\.entity\.e2e" -- application kernel runtime docs/knowledge   # nothing
git grep -n "WORKAROUND(" -- runtime | wc -l          # 12, two more than before
make check
```

**What the other steps can move**

- **L7** (its fourth revision): four files in common, `runtime/app.stack.ts`, `docs/knowledge/aws.md`, `roadmap.md` and `tooling.md`. `git apply --check` of its diff over this whole one refuses one hunk, `tooling.md:108`, where the two edit lines three apart. A git merge or a cherry-pick of the 13 commits joins them with no conflict, and the joined tree is green (590 unit cases; `runs/with-l7-checks.txt`). With L7 in the tree, build from `kernel-runtime-shape-v4-over-l7.diff`, or pick the commits.
- One anchor goes stale with commit 2: `roadmap.md:1143` cites `aurora-database.template.ts:142,147`, which become `:130,135`. L7 rewrites the line above it, so I left it out of the diff; at the build commit 2 changes it to the names, `ClusterEndpoint` and `ClusterPort`, as L7 does with its neighbours.
- **L8** was built while I drew. Its build (`63a630f8f7`) differs from BASE in tests and the record; the 13 commits apply on it in turn and the joined tree is green (`runs/on-l8-built-checks.txt`).
- **L10** meets this step in `architecture.md` and `roadmap.md`; I did not apply its diff over BASE.

**Lines for `Later`**

*New or sharper:*
- `runtime/templates/aurora-database.template.ts:129-130` (`comment-says-why`): the comment on the parameter group gives a reason floci's code at the pinned tag does not bear out (Decision 9). Way out: one `make test-e2e` with `parameterGroup` removed and `select version()` read; if it answers 18, the property and its comment go.
- `EncodedWhereValue` (`kernel/data/data-where.ts:26`, `minimal-inside-each-unit`): nothing needs the required bound its mapped key keeps. Seen over the whole step: with the bounds optional the type check exits 0 and 574 unit cases pass (`runs/where-bound.txt`), `LlmUsagesWhere`'s required `from` included. Asked at L9's close, as listed.
- `runtime/common/app-process.ts` and the `dev` scripts (`one-source-per-fact`): the command is written twice and compared by words. Way out: the stack runs `bun run dev` with `INSPECT_PORT` in its environment, once a save, Ctrl+C and a crash are seen under `alchemy dev`.

*Already there, left, and why:*
- `.claude/skills/review-brief/example.md:50-51`, its invented `shipment.entity.e2e.ts`: a skill's edit, on your word. After commit 10 no suite has that form.
- `principles/deliveries.md` on `kernel/**`: no rule-by-rule read yet; asked at this step's close.
- `WhereOf`, a type that refuses a whole record as a where: no caller passes one, and the type would touch each module's wheres.
- `RunUsage` in `Schema.Int`, the name of `runtime/common/`, the database's capacity by provider mode, relations per module: the next lab, the roadmap, the lab's close, as each line says.
- *It can go:* `config-stage.ts`, a ternary over the stage. A stage's name is an open set, for which `choice-over-a-closed-set-is-total` allows a default arm.
- *It can go:* `roadmap.md`'s anchor `kernel/data/relations.ts:8-22`: the item now reads `:11-28`.

**Unverified**
- `make test-e2e`, `make app-start` and a deploy were not run: they reach the shared floci. So `e2e.test-setup.ts` with its new import is type-checked, not run; my own setup read the folder from the same entry and applied it. `kernel/data/__e2e__/file/file.repository.e2e.ts`, the one reader of `client-s3` in the kernel, was only type-checked, on a fresh install too.
- The integration cases ran on a plain Postgres 18.6 of my own, not on floci's: 128 of 128 with the step, 127 of 127 on BASE (`runs/integration-postgres.txt`). After that run commit 3's test and doc, and one line of `roadmap.md`, changed; no file those cases read did.
- That no resource of a deployed stage moves is by reading. No Lambda was started from the smaller manifest.
- That the edge waits 60 s, and floci's choice of its Postgres image, are read, not run.
