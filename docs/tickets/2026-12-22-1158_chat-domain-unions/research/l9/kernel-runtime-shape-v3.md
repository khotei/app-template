### Shape

Third revision. It adds what you decided in parts 319 and 355, each such row or line marked *Changed (part 319)* or *Changed (part 355)*; the rest stands as you settled it in part 298. "I" is the `shaper`. The other marks (*as in the first draft*, *changed (review: …)*, *new*) compare the second draft with the first and its [review](kernel-runtime-shape-v1-review.md).

What I ran, I ran in my own copy. *The stack* there is now `HEAD` (`54dbabf062`) with L4's eighth revision, L6's three code diffs, L7's second and L8's third. Line numbers are the stack's.

- [kernel-runtime-shape-v3.diff](kernel-runtime-shape-v3.diff) applies on `HEAD`. It type checks only with L4 and L6 under it.
- [kernel-runtime-shape-v3-stack.diff](kernel-runtime-shape-v3-stack.diff) is the same change for a tree that holds L4 and L6; it differs in two lines of docs context and one test file's imports, which those steps move.

**In short:** no behaviour a user sees changes; the one visible trace is a tracing span's new name. The choice over a provider's error reasons names all 19 reasons. Five facts written twice get one source or a comparing test. Names, docs, entries and unused dependencies that no longer say the truth go. *Changed (part 319):* the check on an unfinished answer hands nothing back. *Changed (part 355):* one type parameter that changed no answer goes, and one comment stops naming a type L8 deletes.

**Nothing waits for you in it but the word on the build.** Part 298 settled decision 1 as (a), 2 as (b), 3 as (a), question 1 as (b), question 2 as yes. This revision asks nothing new.

**What moved from the first draft to the second:** one row changes code, row 5, whose function now picks the port itself; before, the two ports could be swapped in the stack with every test green. The tests of the ports and of the cascades are sharper (rows 5, 6, 13). Seven doc lines are corrected with the commits that make them false. Question 1 (b) is now two rule edits, and (a) has its true cost. Each line below is marked *as in the first draft*, *changed* with the review's finding, or *new*.

#### Already there

*As in the first draft.*

- `LlmCall.finishes` (`kernel/llm/llm-call.ts:9-18`) is a total table over a library's closed set, and `HealthPanel` matches one by `Match.valueTags` (`apps/web/features/health/health-panel.ts:46`). Row 1 takes that match.
- `runtime/__tests__/common/app-env.test.ts:57-67` reads a shell script and compares the key it copies. Rows 5 and 6 compare the `Makefile` and the `dev` scripts the same way.
- `@app-template/kernel/data/migrations` is already the entry for the migrations folder; the stack reads it (`runtime/resources/database.resource.ts:8`).
- Ended before this step: runtime-1 (L7's draft drops the doc), and the fourth doc of kernel-5, on `Where` (the stack words it anew, `kernel/data/data-where.ts:72`).

#### Decisions

**Yours, three, settled in part 298:** 1 as (a), 2 as (b), 3 as (a). Their texts stand as you read them.

**1. The No-go on `CLAUDE.md` lines, for one clause.** *Changed (review: RD9).* The Intent says "No edit of a rule or a `CLAUDE.md` line before the code is accepted"; you lifted it for L4 and L7. My commits make no line false. One becomes idle: `application/CLAUDE.md:31-32` forbids three things of `@app-template/kernel/data`, and commit 7 stops exporting two of them, `relations` and `migrationsFolder`.
```diff
-  `@app-template/packages/aws/queue`, and of `@app-template/kernel/data` no `Database…` name,
-  `relations` or `migrationsFolder`.
+  `@app-template/packages/aws/queue`, and of `@app-template/kernel/data` no `Database…` name,
+  nor its `/migrations` entry.
```
   - (a) Lifted for this clause; it changes in commit 7. Cost: the No-go bends once more, and a rejected round takes the clause back with it.
   - (b) The No-go stands; the clause goes after the code is accepted. Cost: until then agents read a ban on two names the type checker already refuses from that entry.

   *Changed by the main session (the rules pass: 4).* The entry stops exporting both names, but `kernel/package.json:13` still exports `./data/migrations`, so the clause keeps that entry banned by its path; the draft's "no `Database…` name." alone would have left no line to hold it by. No line of `kernel/CLAUDE.md`, `runtime/CLAUDE.md` or the root's changes either way. My pick: **(a)**, as for L7. **Do we lift the No-go for this one clause?** ([claude-line-v3.diff](claude-line-v3.diff))

**2. Where the api's 60 seconds sit.** *Changed (review: RC3, D9, and the tag `open`); an `Assumed:` line before.*
   - (a) `runtime/common/`, as the roadmap says. Cost: the value lies a folder away from the two files it binds.
   - (b) `runtime/apps/api-deadline.ts`, beside its two readers. Cost: one file for one constant.

   Neither reader can hold it: the api's Lambda may not import `web.app.ts`, which brings the whole of `@alchemy.run/aws` into its bundle, and the stack loads `web.app.ts` statically, so that file may not import `api.app.ts` (`runtime/CLAUDE.md:7-20`). My pick: **(b)**. The same reason leaves `app-process.ts` in `runtime/common/`, beside the ports it reads. **Do we take `runtime/apps/`?**

**3. The numbers printed in `README.md` and `docs/knowledge/tooling.md`** (`3002`, `<base+2>`, the `dev` commands). *Changed (the review's tag `open`); an `Assumed:` line before.*
   - (a) They stay uncompared. Cost: a changed port leaves the prose false until someone reads it.
   - (b) A test compares them too. Cost: it holds the wording of a text for people, and a rewritten sentence turns it red.

   My pick: **(a)**. **Do we leave them uncompared?**

**Decided, eleven:** the eight below and the three `Assumed:` lines. A line already written, or your word, settles each, so nothing here asks you.

**4. A cut answer from the provider keeps today's behaviour** (your answer 12). *As in the first draft (there 2).* `InvalidOutputError` stays "not a transport error", so a 200 with a cut body is still sent again, up to three times, and billed. No test fixes that: with the arm turned to `true`, the 206 unit cases of `kernel/llm` and the chat pass. I add no case, as it would protect a defect the roadmap lists under "Billing and metering"; the change that ends it writes the case.

**5. No case of a kind never deferred.** *As in the first draft (there 3).* Two rows touch what a deploy would hold. The secret's JSON is the same text before and after (4 passwords of 4, quotes and a newline among them). A dead-letter queue's logical id is still `<queue>-dlq`, by reading the template string. Nothing is deployed (`docs/knowledge/roadmap.md:144`: "Built, never run on AWS").

**6. The parameter group's comment gets no workaround marker, because its reason looks false** (part of runtime-4). *As in the first draft (there 4).* `runtime/templates/aurora-database.template.ts:129` says floci starts Postgres 16 unless the family is named. At the pinned tag floci picks the image from `engineVersion`: `imageForRequestedVersion("postgres:16-alpine", "18")` builds `postgres:18-alpine` (`RdsService.java:9122-9132`, `:9221-9254` in `alchemy-run/floci` at `2.4.0-alchemy.6`; read, not run). A marker would record a workaround that may not exist. The line stays, and a `Later` line names the run that settles it.

**7. A reason of the report is out of date** (kernel-8). *Changed (review: RC2): what stays behind is a `Later` line.* It says `tsc` holds the type at the sum of usages once the test is gone. Over the stack it does not: with the mapped key made optional, `tsc` fails in the test file alone. The case still goes, for another reason: it checks the type checker, which `test-checks-a-requirement` turns down, and its one run-time line repeats the case above it.

**8. First of its kind:** none. *As in the first draft (there 6).* Each new unit has a neighbour below.

**9. `LlmCall.ensureFinished` answers `Result<void, LlmError>`** (your word, part 319: a check hands nothing back). *Changed (part 319).* It takes the answer, no longer an `Effect` of it. The form fits the pipe, so there is no question: `LlmCall.ask` runs the check in an `Effect.tap`, which raises its failure and passes the answer on.
   - **Callers.** One changes: `LlmCall.ask`, the only caller in production. Its signature stays, so its own three callers (`application/core/chat/infra/adapters/chat-assistant.llm.ts:154`, `:176`, `:186`) keep every line.
   - **No refinement beside it.** Nothing is narrowed: no caller reads `finishReason` after the check.
   - **Cost.** The step is no longer one bare name in the pipe. A `Result` left unraised (`Effect.succeed` for `Effect.fromResult`) passes the type check and the lint, so a case has to hold it; two do today (Examples).

**10. `AuroraDatabase` takes `id: string`** (your word, part 355: "This is OK."). *Changed (part 355).* The literal type reached no answer: the id goes into resource names and a label. The two callers keep their lines.

**11. One comment stops naming `Handled<…>`,** a type L8 deletes (part 355). *Changed (part 355).* It names `QueueHandlers`, which the package still exports, with the two methods that give the pair: `map` for each queue, `fromConfig` for the one a Lambda's variable names. It is true before L8 lands and after.

#### Rows

All still to build. The last column says what moved in the second draft; "=" is *as in the first draft*. Rows 16 to 18 are this revision's; rows 1 to 15 keep their text.

| # | Unit | Change | Finding | Neighbour | Since the first draft |
|---|---|---|---|---|---|
| 1 | `kernel/llm/llm-call.ts:46` | `isTransportError` names every reason | kernel-1, 9 | `apps/web/features/health/health-panel.ts:46` | = |
| 2 | `kernel/config/app-env.ts:84` | the log line reads `appEnvFileName` | kernel-3 | the same file, `:7` | = |
| 3 | `runtime/templates/aurora-database.template.ts:21-44` | one schema for the master user | runtime-11 | `kernel/config/config-stage.ts:6` | = |
| 4 | `runtime/apps/api-deadline.ts`, new; `api.app.ts:78`, `web.app.ts:41` | the 60 seconds once | runtime-12 | `kernel/config/app-env.ts:7` | changed (review: D9 and the refuter's third item): the file joins the static graph's row, `architecture.md:103` |
| 5 | `runtime/common/app-process.ts`, new; `app.stack.ts:84-93` | the `dev` command built once, compared with each `dev` script; it picks the app's port itself | runtime-3 (A) | `runtime/common/app-env.ts:88` | changed (review: D1, D3, RC3, RD6, RD7) |
| 6 | `runtime/__tests__/common/app-process.test.ts`, new | each inspector's port compared with its own make target | runtime-2 | `runtime/__tests__/common/app-env.test.ts:57` | changed (review: RC1, D2) |
| 7 | `runtime/templates/sqs-queue.template.ts:22`; `runtime/common/project-name.ts` | `ResourceName` folded in; its file named for what is left | runtime-7 | the same line | changed (the refuter's fourth item): `aws.md:7` |
| 8 | `runtime/common/app-env.ts:102` | `AppEnvResource.write` → `declare` | runtime-8 | | = |
| 9 | `app.stack.ts`, `web.app.ts`, `app-env.ts`, `aurora-database.template.ts` | services read first; a lambda; four docs that restate go; two markers | runtime-4, 5, 14, 15 | `app.stack.ts:128` (the marker) | changed (review: RC4 and the refuter's first item) |
| 10 | `runtime/__tests__/common/app-env.test.ts:18-55` | a deploy case and a destroy case | runtime-9 | | = |
| 11 | `kernel/data/index.ts`, `kernel/data/file/index.ts`, `kernel/llm/index.ts`; `runtime/__tests__/testing/e2e/e2e.test-setup.ts:11` | names, not wildcards; one entry for `migrationsFolder` | kernel-4 | `packages/db/index.ts` | changed (review: RD10): `architecture.md:89` |
| 12 | `kernel/data/database.client.ts:48`, `kernel/config/config-stage.ts:58` | stated types | kernel-10 | `kernel/llm/llm.client.ts:36` | = |
| 13 | `chat.table.ts`, `user.table.ts`, `message.table.ts`, `run.table.ts` in `kernel/data/` | two unread schemas go; three stale docs go | kernel-5; `Later` | | changed (review: RC5, RD5, D6 and the refuter's second item) |
| 14 | `kernel/data/__e2e__/chat/`, `kernel/data/__tests__/data-where.test.ts` | three renames; one row more, one case less | kernel-7, 8, 14 | `kernel/data/__e2e__/user/user.table.e2e.ts` | changed (review: RC7, RD8): two commits; `tooling.md:106` |
| 15 | `kernel/package.json`, `bun.lock` | three dependencies go, one becomes a dev dependency | kernel-15 | | = |
| 16 | `kernel/llm/llm-call.ts:84` (`ensureFinished`), `:107` (`ask`) | the check takes the answer and hands nothing back; `ask` raises it in a tap; the two private helpers it alone used go into its body | part 319 | `application/core/chat/domain/run-limit/run-limit-policy.ts:10` (the check), `application/core/chat/services/run-limiter.ts:48` (raised by `Effect.fromResult`), `packages/aws/queue/queue-poll.ts:158` (the tap) | *Changed (part 319)* |
| 17 | `runtime/templates/aurora-database.template.ts:93` | `id: string`; the type parameter `Id` goes | part 355 | `kernel/config/config-stage.ts`, `buildHostName(…): string` of row 12: a name built from plain strings | *Changed (part 355)* |
| 18 | `runtime/templates/lambda-worker.template.ts:14` | the comment names `QueueHandlers`, its `map` and `fromConfig` | part 355 | `apps/workers/workers.layer.ts:10` ("as `AppQueues.map` gives each") | *Changed (part 355)* |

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
Why its own file: decision 2. The edge still waits 60 s while Lambda's own limit is 61 (`repos/alchemy/packages/aws/src/Lambda/InvocationDeadline.ts:35`): the handler is cut at 60, so the doc now says "how long the api may work on a request".

**5. The command.** *Changed (review: D1).*
```ts
export class AppProcess {
  static readonly buildCommand = (
    app: 'api' | 'workers',
    ports: ReturnType<typeof AppEnvResource.buildPorts>,
  ): string =>
    `bun --env-file=../../.env --watch --inspect=localhost:${ports[`${app}Inspector`]}/${app} ${app}.main.ts`
}
```
```diff
// runtime/app.stack.ts, against the first draft
- command: AppProcess.buildCommand('api', { inspectorPort: ports.apiInspector }),
+ command: AppProcess.buildCommand('api', ports),
```
The two commands the stack gives Alchemy are, by reading, the same text as today. I do not draw the report's option B, where the stack runs `bun run dev` itself: it is one process more and loads `.alchemy/app.env`, the accepted unit takes option A, and the review ran B on a stand-in alone, never under `alchemy dev`. It is a `Later` line.

`docs/knowledge/architecture.md` said `runtime/common/` "holds what else knows no app", which was untrue of `AppEnvResource.buildPorts` already. It now says the folder holds what the rest of `runtime/` shares, and names `AppProcess` and `AppEnvResource` apart, as what the stack does for the apps it runs as processes.

**6. The ports.** *Changed (review: RC1, D2).* The case finds the recipe by its target's name and compares the offset alone:
```ts
const recipe = makefile.match(
  new RegExp(`^${app}-dev:.*\\n\\t@?cd apps/${app} && .*?\\+ *(\\d+)`, 'm'),
)
assert.strictEqual(recipe?.[1], String(ports[`${app}Inspector`]))
```

**7. The dead letter:** ``SQS.Queue(`${queueName}-dlq`, {})``. `projectName` is then the one name of `resource-name.ts`, so the file becomes `project-name.ts` (`name-carries-its-role`: a file no suffix fits takes the kebab form of the one name it exports).

**9. The two markers**, each also a row of the roadmap's table of workarounds:
- `ClusterEndpoint` and `ClusterPort`, under one doc: Alchemy types both `| undefined` (`repos/alchemy/packages/aws/src/RDS/DBCluster.ts:248`, `:256`).
- The long fake AWS secret. *Changed (review: RC4), but not to the words the review gave.* The note is now a `/* … */` block. The review asked it to say "a common word of four letters or more", from `SHORT_SECRET_LENGTH = 4`. That limit holds in `redactText` alone, which cleans a command's errors. What a process prints goes through `redactStream`, which has no limit: "Every form of every secret matches as a substring" (`repos/alchemy/packages/alchemy/src/Util/Redaction.ts:162-168`; used at `Command/Dev.ts:218`). Run on "the latest contest of a monkey, key test":

  | Secret | An error's text | What a process prints |
  |---|---|---|
  | `key` | `… a monkey, [REDACTED] test` | `… a mon[REDACTED], [REDACTED] test` |
  | `tes` | whole | `the la[REDACTED]t con[REDACTED]t …` |
  | `test` | `the la[REDACTED] con[REDACTED] …` | the same |
  | today's `floci-secret-access-key` | whole | whole |

  So the note and the roadmap's row say "a secret's text, whatever its length", and the row points at `redactStream`.

**11. The entries**
```ts
// kernel/data/index.ts, beside the four topic folders' wildcards
export { type AuroraDatabaseAccess, type AuroraDatabaseResource, DatabaseClient } from '#kernel/data/database.client'
export type { SelectOptionsOf } from '#kernel/data/relations'
// kernel/llm/index.ts
export { LlmClient } from '#kernel/llm/llm.client'
export { LlmCall } from '#kernel/llm/llm-call'
```
`relations` and `FileObject` leave the entry too: a search of every import finds no reader outside the kernel. The wildcards over `chat/`, `llm/`, `user/` and `config/` stay, as `module-publishes-a-small-surface` allows for tables and settings.

**12. The type:** `Layer.Layer<PgClient.PgClient | SqlClient.SqlClient, Config.ConfigError | SqlError.SqlError>`; `buildHostName(…): string`. The Aurora layer stays inferred, as the report settled.

**13. The unread schemas.** *Changed (review: RC5).* `ChatColumns` and `CredentialColumns` are read only by their tables' tests, so they go. `ChatContext`, then a schema nobody decodes with, becomes an interface of the same two fields. The two cascade cases stay and compare a count, `assert.lengthOf(rows, 0)`.

**16. The finish check.** *Changed (part 319).* (`Result.void` `repos/effect/packages/effect/src/Result.ts:347`, `Effect.fromResult` `Effect.ts:1964`, `Effect.tap` `:2352`: "ignores the result of the function passed to it", and "if the side effect fails, the entire chain will fail too")
```diff
-static readonly ensureFinished = <A extends { readonly finishReason: Response.FinishReason }, E, R>(
-  answer: Effect.Effect<A, E, R>,
-): Effect.Effect<A, E | LlmError, R> =>
-  answer.pipe(Effect.filterOrFail((answer) => LlmCall.isFinished(answer), (answer) => LlmCall.toUnfinishedError(answer)))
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
The doc of `ask` says its pieces stand "in their one order tsc admits". It stays true: I ran the check first, the check second, and `failAsLlmError` first, and the type check refused each (`TS2345`). The three lines of `docs/knowledge/ai.md` that name `ensureFinished` (`:12`, `:28`, `:182`) stay true too.

**17. The id.** *Changed (part 355).*
```diff
-export const AuroraDatabase = <const Id extends string, RCapacity, RSsl>(
-  id: Id,
+export const AuroraDatabase = <RCapacity, RSsl>(
+  id: string,
```

**18. The comment.** *Changed (part 355).*
```diff
- * A queue with its handler, as a list of handlers maps each (`Handled<…>` of
- * `@app-template/packages/aws/queue`): its run on the event source of the queue `declare`
+ * A queue with its handler, as an app's `QueueHandlers` (`@app-template/packages/aws/queue`) gives
+ * each by `map` and one by `fromConfig`: its run on the event source of the queue `declare`
  * declares, over `leaves`, requiring no more than a Lambda's init provides and the event source.
```

**Doc lines corrected, and where L6 meets them.** *New (review: RD5, RD8, RD10, D6, RD7).*

| Line | New text | Commit | L6's docs diff (`user-identity-commit2-docs-v5.diff`) |
|---|---|---|---|
| `architecture.md:89` | "✓, but `DatabaseClient`" ("and the relations" goes) | 7 | this row is context of its hunk `:86` |
| `architecture.md:332` | "and, where a read nests its row, its `<Name>Columns`", with `kernel/data/chat/run.table.ts`, `runs`, `RunColumns` as the example | 9 | rewrites the same row: its rebuild takes this text |
| `database.md:144-145` | "declared beside the table, as a schema where the row's columns schema reads it" | 9 | rewrites the same line: its rebuild takes this text |
| `tooling.md:106` | "in rows; the bucket's in entities" | 10 | not touched |
| `database.md:458` (`:454` in the review's stack) | left here | — | already rewrites it: "A table's e2e checks, in its rows" |

These three hunks of L6's docs diff (`architecture.md:86`, `:328`, `database.md:134`) are the only ones my change adds to those the stack already refuses.

#### Examples

"Break" is the edit that turned the case red in my copy. *Changed or new since the first draft: the rows marked so.*

| Given / When / Then | Seam | Break |
|---|---|---|
| a `NetworkError` of `TransportError` / `LlmCall.retry` / asked once, its own error | unit, there today | `TransportError: false` (run for the first draft) |
| the same through the client / `createMessage` / one unanswered usage recorded | unit, there today | the same |
| a reason with no arm / the type check / refused at `llm-call.ts` | `tsc` | an arm deleted (run for the first draft) |
| each of the 19 reasons, `NetworkError` in its three forms / old and new `isTransportError` / the same answer, 21 of 21 | a probe, not kept | |
| *Changed (D1).* The `dev` script of `apps/api`, `apps/workers` / `AppProcess.buildCommand(app, ports)` / every word of the command, on the app's own port, stands in the script | unit, new, 2 rows | the two ports swapped in `buildCommand`: 2 red. In the api's script the entry, the inspector's path, the root `.env` or `--watch` changed: 1 red each |
| *Changed (RC1, D2).* The `Makefile` / the recipe under `api-dev`, under `workers-dev` / each holds its own offset of `buildPorts` | unit, new, 2 rows | the two recipes swapped under their targets: 2 red. `+ 2` made `+ 4` in the `Makefile`, or in `buildPorts`: 1 red. Green, as they should be: the arithmetic respaced to `$(($(TREE_PORT_BASE)+2))`, an `@` before `cd` |
| a file the stack declared / a destroy / the file is gone | unit, split | a `delete` that does nothing (run for the first draft) |
| a queued Run holding a failure / its insert / refused by `runs_failure_check` | integration, new row | the check weakened to "failed implies a failure": this row alone red |
| *Changed (RC5).* A user with a chat, with a credential / the user deleted / no row left | integration, edited | the key dropped: "expected … to have a length of +0 but got 1", in each. Its cascade alone dropped: red at the delete |
| a kernel file importing `type-fest`, the SQS client or `platform-bun` / the type check / `TS2307` | `tsc` | before the change all three compile |
| a file of `runtime/` importing `relations` or `migrationsFolder` from `/data` / the type check / `TS2305` | `tsc` | |
| *Changed (part 319).* An answer ended by `stop` / `LlmCall.ensureFinished` / `Result.void`, nothing handed back | unit, redrawn | `stop: false` in `finishes`: this case red, with 14 more of `kernel/llm` and the chat |
| *Changed (part 319).* An answer ended by `length` / `LlmCall.ensureFinished` / an `LlmError` naming the reason | unit, redrawn | `length: true`: red, and the next row's |
| *Changed (part 319).* An unfinished answer / `LlmCall.ask` / asked once, an `LlmError` | unit, there today | the check left out of `ask`, or its `Result` not raised: this case and the assistant's "reply on a refusal" red, each time |
| *Changed (part 319).* One retryable failure, then an answer / `LlmCall.ask` / that answer | unit, there today, now compares it | `Effect.flatMap` for `Effect.tap`: refused by the type check (`TS2375`); with a cast to silence it, red |

**Cases that go or change, and what holds their claim** (`removed-case-leaves-its-claim-proven`):

| Case | After |
|---|---|
| `Where.encode › keeps at compile time a bound the range requires as required` | none needed: it checked the type checker. Its run-time line: `turns a range into its bounds, each included, one left out when absent` |
| `AppEnvResource.File › writes values Bun reads back …`, its check of the destroy | `removes the file on a destroy` |
| The cascade cases of chats and credentials, by their column schemas | the same cases, by the count of rows left |
| The three suites `<name>.entity.e2e.ts` | the same cases under `<name>.table.e2e.ts` |
| *Changed (part 319).* `LlmCall.ensureFinished › an answer the language model finished passes as it is` | that it passes: the redrawn case. That the answer comes back whole: `LlmCall.ask › a retryable failure is asked again, then answered`, which now compares the answer |
| *Changed (part 319).* `LlmCall.ensureFinished › an unfinished answer fails as an LlmError …` | the same claim over the `Result`, "is refused with" |

#### Assumed

All three *as in the first draft* and `decided`; two more lines are now decisions 2 and 3.

- [N:ai] Assumed: **how much of the two `dev` commands is compared.** (a) The entry, the inspector's path and the root `.env`. (b) Every word of the stack's command, the port aside. Taken: (b), the same two rows. The script's own words (`.alchemy/app.env`, `INSPECT_PORT`) stay free, as they differ on purpose.
- [N:ai] Assumed: **the file left with `projectName` alone.** (a) It keeps the name `resource-name.ts`. (b) It is renamed `project-name.ts`, one import line in each stack. Taken: (b).
- [N:ai] Assumed: **`ChatColumns` and `CredentialColumns`** (the `Later` item "settled once for both in L5"). (a) Kept for their tests. (b) Removed: two table files, two tests. Taken: (b), by `minimal-inside-each-unit`. `LlmPriceColumns` and `LlmUsageColumns` are in the same state once L4 is built. I leave them, as L4 still moves those files; a `Later` line below.

#### Questions

Both settled in part 298: 1 as (b), 2 as yes.

- [Q:ai] **1. A total choice written as a table whose rows are functions or effects: a match, or a table by the rule?** *Changed (review: RD1, RD2, RD3, RD4, D4, RC6, D5).* Two rules ask for a match today, and both load on every code file: `choice-over-a-closed-set-is-total` (an arm that calls something is a match, a row of data a table) and `effect-module-for-the-shape` (a total choice of behaviour over a literal is `Match.value`). Their strict half holds everywhere: each table is checked total. Eight places break the form:

  | Where | Places |
  |---|---|
  | `runtime/` | 5: `stateByKind`, `shapeByKind`, `databaseOutputByKind`, `appsByShape` (`app.stack.ts:22`, `:30`, `:60`, `:145`), `webByKind` (`web.app.ts:128`) |
  | `kernel/` | none |
  | `scripts/` | 2: `stage.service.ts:90`, and `refusalByKind` in `stage.model.ts:19`, which the `Later` line does not name |
  | `apps/web/` | 1: `vite.config.ts:80` |

  - (a) Each becomes a match ([option-a-matches-v2.diff](option-a-matches-v2.diff); type check, lint, format and 571 unit cases pass over this step). `CurrentStage.pick` stays for the tables of data, and a new `CurrentStage.kind` serves the matches:
    ```diff
    - const web = yield* CurrentStage.pick(webByKind)
    - return yield* web(props)
    + const kind = yield* CurrentStage.kind
    + return yield* Match.value(kind).pipe(
    +   Match.when('deploy', () => WebDeploy(props)),
    +   Match.when('dev', () => WebDev(props)),
    +   Match.exhaustive,
    + )
    ```
    Cost: 3 files of `runtime/` (48 lines added, 46 removed) and two docs (`aws.md:26-32`, `architecture.md:345` with its paragraph on `runtime/common/`). `CurrentStage` gets a second reader, and the flat table of four shapes becomes two nested choices. Nothing a plan or a destroy does changes, and a new stage kind or mode fails the type check in both ends. The two places in `scripts/` and the one in `apps/web/` go to a round of their own after L7 and L10, whose draft leaves `vite.config.ts:80` to this answer.
  - (b) The rules say so, by two edits that go together ([rule-choices-v3.diff](rule-choices-v3.diff)); no code changes. With the first alone, the second rule would still report all eight. *Changed by the main session (the rules pass: 1, 2, 3): the wording is the third.*
    ```diff
    // choice-over-a-closed-set-is-total, Applicability (.claude/rules/principles/choices.md, 65 lines after)
    +  - Behaviour over a plain key (`stage`, never a field that tells a union's variants apart) is a
    +    table checked total where one call fits every row, `table[stage](site)`, or each row runs as
    +    it is (an effect, a config): no row is called or run while the table is built, and the code
    +    that asks for a row calls or runs it. Where the cases need different arguments it stays a
    +    match, never rows that close over the flow's values to fit
    +    (`{ dev: () => preview(site), prod: () => publish(site, key) }[stage]()` → a match whose
    +    `prod` arm calls `publish(site, key)`).
    // effect-module-for-the-shape, Applicability (.claude/rules/effect/modules.md, 111 lines after)
    +  - A choice written as a table keyed by the literal, its rows functions or effects included, is
    +    outside the `Match.value` clause; whether a choice is a match or a table is not decided here.
    ```
    The case decides the form, so one form is left for each. An arm that reads its own variant's fields stays a match, by the rule's Requirement as it stands. The rules pass read each of the eight against this text, and it admits all eight:

    | Place | Its rows | Asked for, then called or run |
    |---|---|---|
    | `stateByKind` | functions, no arguments | picked, called in the next line |
    | `shapeByKind` | configs | picked, run in the next line |
    | `databaseOutputByKind` | functions of the database | picked before the resources, called in the object the same flow returns |
    | `appsByShape` | functions of the resources | at once |
    | `webByKind` | functions of the props | picked, called in the next line |
    | `stage.service.ts:90` | effects | at once |
    | `refusalByKind` | functions of the stage | at once |
    | `serverByCommand` | functions, no arguments | at once |

    No match in the code today is over a key's literal, so the new text turns none into a break (searched: `Match.value(`, `Match.when(`, `Match.valueTags(`).

  I recommend **(b)**. The rules exist so a new case fails the type check until it has its row, and these tables give that; a match would add code and catch nothing more. **Do we take the two edits?** They are rule edits, so they land on your word alone, in a commit of their own.

- [Q:ai] **2. Do two rule files stop loading where nothing can break them?** *As in the first draft.* This is the `Later` item on the scope of `principles/arguments.md`. I read the Subject of the principles files whose subjects speak of modules. Two can be narrowed by `rule-loads-where-it-can-be-broken`:
  - `principles/arguments.md` (57 lines) binds a module's units and repositories. The kernel holds one repository, `FileRepository`; `packages/` and `runtime/` hold none. Its scope drops those two and keeps `kernel/data/`.
  - `principles/module-flows.md` (51 lines) binds one module's flow reaching another's. Its scope drops `kernel/`, `packages/` and `runtime/`.
  - The others stay: as I read their Subjects, each has a rule those folders can break (`domain-lives-in-modules` names shared parts, `delivery-is-safe-to-repeat` binds the queue package, `one-repository-per-record` binds `FileRepository`). *Added by the main session (the rules pass: 5):* the pass reads `principles/deliveries.md` as narrowable for `kernel/` too, as no kernel file imports the queue package; it is claimed, not read rule by rule, so it is a `Later` line and not a third file here.

  [rule-scopes-v2.diff](rule-scopes-v2.diff): five globs go and one narrows, no rule text changes. With it `make review-rules` lists neither file for `llm-call.ts`, `db-filter.ts` or `app.stack.ts`, and still lists `arguments.md` for `file.repository.ts`. I recommend **yes**, in a commit of its own. **Do we narrow both?**

#### The `Later` lines that name L5 for these folders

*As in the first draft.*

| Line | End here |
|---|---|
| The scope of `principles/arguments.md` and its like | question 2 |
| Three `<name>.entity.e2e.ts` in `kernel/data/__e2e__/chat/` | row 14 |
| `kernel/config/config-stage.ts`, a ternary over the stage (kernel-2) | left, and the line can go: a stage's name is an open set, for which the rule allows a default arm |
| `CredentialColumns` and `ChatColumns` | row 13 |
| A table whose rows are functions | question 1 |
| `WhereOf`, a type that refuses a whole record as a where (kernel-11) | stays in `Later`: the second reader found no caller that passes one, and the type would touch each module's wheres, outside this step |
| `RunUsage` in `Schema.Int` (kernel-12), the name of `runtime/common/`, the capacity's choice (runtime-6) | stay where they are listed: the next lab, the roadmap, the lab's close |

**Lines to add to `Later`:** *changed (review: RD11): each names its rule; the last three are new (RC2, D3, the tags).*
- `runtime/templates/aurora-database.template.ts:129` (`comment-says-why`): the comment on the parameter group's family gives a reason floci's code at the pinned tag does not bear out (decision 6). Way out: one `make test-e2e` with `parameterGroup` removed and `select version()` read. If it answers 18, the property and its comment go.
- `LlmPriceColumns` and `LlmUsageColumns` in `kernel/data/llm/` (`minimal-inside-each-unit`) are read only by their tables' tests once L4 is built. Way out: as row 13, after L4 lands.
- `EncodedWhereValue`, `kernel/data/data-where.ts:26-33` (`minimal-inside-each-unit`): after row 14 nothing needs the required bound it keeps, though the type itself is read, and L4's `LlmUsagesWhere` declares a required `from`. Asked at L9's close, after L4 is built.
- `runtime/common/app-process.ts` and the `dev` scripts (`one-source-per-fact`): the command is written twice and compared by words. Way out: the stack runs `bun run dev` with `INSPECT_PORT` in its environment, once a save, Ctrl+C and a crash are seen under `alchemy dev`; so far run on a stand-in alone.
- `.claude/skills/review-brief/example.md:50-51`: its invented `shipment.entity.e2e.ts` has a form no suite has after the renames. A skill's edit, on your word.

#### What each added thing is for (`behaviour-only-as-asked`)

*As in the first draft.*

| Added | Asked by | Without it |
|---|---|---|
| 18 arms that answer `false` | your answer 12 | a new reason counts as "not sent" with nobody asked |
| `AppProcess` | runtime-3, option A | the test would have to load the whole stack file to read the command |
| `apiDeadline` | runtime-12 | one 60 changes alone and the edge gives up before the api |
| Four rows over the `dev` scripts and the `Makefile` | runtime-2, 3 | a debugger's address differs between `make app-start` and `make api-dev` |
| The row on a queued Run's failure | kernel-7 | a check weakened in one direction passes the suite |

*Changed (parts 319, 355):* rows 16 to 18 add no unit; they change one signature each, or a comment.

No setting, no option and no new behaviour is added.

#### Commits, in order

*Changed (review: RC7, RD7): the renames of the table suites apart; each says its docs. Changed (parts 319, 355): thirteen, the last one new; rows 17 and 18 join the commits that touch the same thing.* Each was built on the one before, over the new stack, and seen green there: type check, lint, format and the unit project (567 cases before the first).

| # | Commit | Rows | Docs it carries (`docs/knowledge/`) | Unit cases |
|---|---|---|---|---|
| 1 | Name every reason in the transport check | 1 | | 567 |
| 2 | Give three copied facts one source | 2, 3, 4 | `architecture.md:103`; two items leave `roadmap.md` | 567 |
| 3 | Compare the dev commands and the inspectors' ports | 5, 6 | `architecture.md`, the paragraph on `runtime/common/` | 571 |
| 4 | Rename and fold what the names no longer say | 7, 8 | `architecture.md` and `tooling.md`, `declare`; `aws.md:7` | 571 |
| 5 | Mark two workarounds; services first; docs that restate go; *changed:* one comment reworded | 9, 18 | two rows of `roadmap.md`'s table of workarounds | 571 |
| 6 | Split the env file's case (tests only) | 10 | | 572 |
| 7 | Export by name; one entry for the migrations; with decision 1 (a), the clause | 11 | `architecture.md:89` | 572 |
| 8 | State two return types; *changed:* one id as a `string` | 12, 17 | | 572 |
| 9 | Drop two unread column schemas and three stale docs | 13 | `architecture.md:332`, `database.md:144-145` | 572 |
| 10 | Name the table suites for their tables (tests only) | 14, the renames | `tooling.md:106` and its item on the data layer's suites | 572 |
| 11 | Test a queued Run's failure; drop a case of types alone (tests only) | 14, the cases | | 571 |
| 12 | Drop the kernel's unused dependencies | 15 | | 571 |
| 13 | *New (part 319).* Hand nothing back from the finish check | 16 | | 571 |

`make doc-lint` reports two errors on the stack before and after every commit, both at `docs/knowledge/architecture.md:332-333`: paths L6's code moves and its docs diff, not in this stack, corrects.

**Size**, by `git diff --numstat` over the stack. *Changed (parts 319, 355):* counted the same way, the second draft had 22 source files, +123 −100, and 8 test files, +88 −28 (its table put `runtime/app.e2e.stack.ts` among the tests; it is source here).

| | Files | Added | Removed |
|---|---|---|---|
| Source | 23 | 143 | 131 |
| Tests | 9 | 98 | 46 |
| Docs | 5 | 21 | 25 |
| Manifest and lock file | 2 | 3 | 9 |

**Visible check**
```sh
bun --bun vitest run --project unit kernel runtime
git grep -nE "ResourceName|AppEnvResource\.write|ChatColumns|CredentialColumns|\.entity\.e2e" -- kernel runtime docs/knowledge   # nothing
git grep -n "WORKAROUND(" -- runtime                                                                                            # two more than before
make check
```

#### What the other steps can move

*Changed (this revision): checked again on the diffs as they stand on 2026-12-24.*

- **L4:** built over its eighth revision. Over its tenth (the form without history) two hunks of this step are refused, `docs/knowledge/tooling.md:103` and `kernel/data/__tests__/data-where.test.ts:46`; they are redrawn if it lands. Decision 7 and the second and third `Later` lines describe L4's code, so they are read again then.
- **L6:** its docs diff meets three hunks of this one, named above.
- **L7:** over L4's eighth, three hunks of `scripts-shape-v2.diff` are refused with or without this step. In my copy I merged one by hand, `scripts/llm-price/refresh-llm-price.command.ts`; the other two, in `roadmap.md` and `tooling.md`, are left out.
- **L8:** its third revision applies under this one, and rows 1 to 18 hold over it.
- **L10** meets this step in one hunk, `docs/knowledge/architecture.md:326`; the step that lands second redraws it.
- **L11:** its fourth draft meets no file of this step. Its rule text on checks (`names.md`, `pure-code-returns-plain-values`) is what row 16 is written to; under today's text the row holds too, as `RunLimitPolicy.ensureBelow` does.
- **Decision 1's clause:** `claude-line-v3.diff` is refused on `HEAD` and applies once L4's instruction diff is in, which moves the lines beside it.

**Unverified:**
- `make test-e2e`, `make app-start` and a deploy were not run: they reach the shared floci. So commit 7's import in `runtime/__tests__/testing/e2e/e2e.test-setup.ts` is type-checked, not run. My own setup read the folder from the same entry and applied it. The two dev commands and the queue's logical id are the same by reading alone.
- `kernel/data/__e2e__/file/file.repository.e2e.ts`, the one reader of `client-s3` in the kernel, talks to S3 and was only type-checked after the fresh install.
- *Changed (review: D7).* No Lambda was started from the smaller manifest. The review built both with rolldown 1.2.16 and Alchemy's options, on two fresh installs: the api's bundle holds 902 modules before and after, the workers' 842 and 841, differing only by the files this step adds and removes. It is still a stand-in: Alchemy's own plugins and minifying are left out. I did not repeat it.
- That the edge waits 60 s, and what CloudFront does at the limit, is read, never run on AWS.
- floci's choice of its Postgres image is read at the tag, not run. The review adds that the pinned floci's image override for RDS is commented out.
- *Changed (parts 319, 355).* The integration suites were type-checked, not run again, for this revision: I was to use no container. Their code is the second draft's but for `user.table.e2e.ts` in the diff for `HEAD`, whose imports and assertion I fitted to `HEAD`'s text.
- *Changed (part 355).* That the resources' names and the label stay the same under `id: string` is by reading: the template strings do not change.
