### Shape

First draft. "I" is the `shaper`; what I ran, I ran in my own copy: `5a2ee25dd7` with the drafts of L4 (sixth revision), L6, L7 and L8 applied, called *the stack* here. Line numbers are the stack's. The change is [kernel-runtime-shape-v1.diff](kernel-runtime-shape-v1.diff); the rule texts are proposed apart and are not in it.

**In short:** no behaviour a user sees changes; the one visible trace is a tracing span's new name. The choice over a provider's error reasons names all 19 reasons. Five facts written twice get one source or a comparing test. Names, docs, entries and unused dependencies that no longer say the truth go.

**Three things wait for the owner:** decision 1 (one idle clause in a `CLAUDE.md`), question 1 (tables whose rows are functions) and question 2 (where two rule files load).

#### Already there

- `LlmCall.finishes` (`kernel/llm/llm-call.ts:9-18`) is a total table over a library's closed set, and `HealthPanel` matches one by `Match.valueTags` (`apps/web/features/health/health-panel.ts:46`). Row 1 takes that match.
- `runtime/__tests__/common/app-env.test.ts:57-67` reads a shell script and compares the key it copies. Rows 5 and 6 compare the `Makefile` and the `dev` scripts the same way.
- `@app-template/kernel/data/migrations` is already the entry for the migrations folder; the stack reads it (`runtime/resources/database.resource.ts:8`).
- Ended before this step: runtime-1 (L7's draft drops the doc), and the fourth doc of kernel-5, on `Where` (the stack words it anew, `kernel/data/data-where.ts:72`).

#### Decisions

**1. The No-go on `CLAUDE.md` lines, for one clause.** The Intent says "No edit of a rule or a `CLAUDE.md` line before the code is accepted"; you lifted it for L4 and L7. My commits make no line false. One becomes idle: `application/CLAUDE.md:26-27` forbids three things of `@app-template/kernel/data`, and commit 7 stops exporting two of them, `relations` and `migrationsFolder`.
```diff
-  `@app-template/packages/aws/queue`, and of `@app-template/kernel/data` no `Database…` name,
-  `relations` or `migrationsFolder`.
+  `@app-template/packages/aws/queue`, and of `@app-template/kernel/data` no `Database…`
+  name.
```
   - (a) Lifted for this clause; it changes in commit 7. Cost: the No-go bends once more, and a rejected round takes the clause back with it.
   - (b) The No-go stands; the clause goes after the code is accepted. Cost: until then agents read a ban on two names the type checker already refuses.

   No line of `kernel/CLAUDE.md`, `runtime/CLAUDE.md` or the root's changes either way. My pick: **(a)**, as for L7. **Do we lift the No-go for this one clause?** ([claude-line-v1.diff](claude-line-v1.diff))

**2. A cut answer from the provider keeps today's behaviour** (your answer 12). `InvalidOutputError` stays "not a transport error", so a 200 with a cut body is still sent again, up to three times, and billed. No test fixes that: with the arm turned to `true`, the 206 unit cases of `kernel/llm` and the chat pass. I add no case, as it would protect a defect the roadmap lists under "Billing and metering"; the change that ends it writes the case.

**3. No case of a kind never deferred.** Two rows touch what a deploy would hold. The secret's JSON is the same text before and after (4 passwords of 4, quotes and a newline among them). A dead-letter queue's logical id is still `<queue>-dlq`, by reading the template string. Nothing is deployed (`docs/knowledge/roadmap.md:144`: "Built, never run on AWS").

**4. The parameter group's comment gets no workaround marker, because its reason looks false** (part of runtime-4). `runtime/templates/aurora-database.template.ts:129` says floci starts Postgres 16 unless the family is named. At the pinned tag floci picks the image from `engineVersion`: `imageForRequestedVersion("postgres:16-alpine", "18")` builds `postgres:18-alpine` (`RdsService.java:9122-9132`, `:9221-9254` in `alchemy-run/floci` at `2.4.0-alchemy.6`; read, not run). A marker would record a workaround that may not exist. The line stays, and a `Later` line names the run that settles it.

**5. A reason of the report is out of date** (kernel-8). It says `tsc` holds the type at the sum of usages once the test is gone. Over the stack it does not: with the mapped key made optional, `tsc` fails in the test file alone. The case still goes, for another reason: it checks the type checker, which `test-checks-a-requirement` turns down, and its one run-time line repeats the case above it. No production code needs that type today.

**6. First of its kind:** none. Each new unit has a neighbour below.

#### Rows

All still to build.

| # | Unit | Change | Finding | Neighbour |
|---|---|---|---|---|
| 1 | `kernel/llm/llm-call.ts:46` | `isTransportError` names every reason | kernel-1, 9 | `apps/web/features/health/health-panel.ts:46` |
| 2 | `kernel/config/app-env.ts:84` | the log line reads `appEnvFileName` | kernel-3 | the same file, `:7` |
| 3 | `runtime/templates/aurora-database.template.ts:21-44` | one schema for the master user | runtime-11 | `kernel/config/config-stage.ts:6` |
| 4 | `runtime/apps/api-deadline.ts`, new; `api.app.ts:78`, `web.app.ts:41` | the 60 seconds once | runtime-12 | `kernel/config/app-env.ts:7` |
| 5 | `runtime/common/app-process.ts`, new; `app.stack.ts:84-93` | the `dev` command built once, compared with each `dev` script | runtime-3 (A) | `runtime/common/app-env.ts:88` |
| 6 | `runtime/__tests__/common/app-process.test.ts`, new | each inspector's port compared with its own make target | runtime-2 | `runtime/__tests__/common/app-env.test.ts:57` |
| 7 | `runtime/templates/sqs-queue.template.ts:22`; `runtime/common/project-name.ts` | `ResourceName` folded in; its file named for what is left | runtime-7 | the same line |
| 8 | `runtime/common/app-env.ts:102` | `AppEnvResource.write` → `declare` | runtime-8 | |
| 9 | `app.stack.ts`, `web.app.ts`, `app-env.ts`, `aurora-database.template.ts` | services read first; a lambda; four docs that restate go; two markers | runtime-4, 5, 14, 15 | `app.stack.ts:128` (the marker) |
| 10 | `runtime/__tests__/common/app-env.test.ts:18-55` | a deploy case and a destroy case | runtime-9 | |
| 11 | `kernel/data/index.ts`, `kernel/data/file/index.ts`, `kernel/llm/index.ts`; `runtime/__tests__/testing/e2e/e2e.test-setup.ts:11` | names, not wildcards; one entry for `migrationsFolder` | kernel-4 | `packages/db/index.ts` |
| 12 | `kernel/data/database.client.ts:48`, `kernel/config/config-stage.ts:58` | stated types | kernel-10 | `kernel/llm/llm.client.ts:36` |
| 13 | `chat.table.ts`, `user.table.ts`, `message.table.ts`, `run.table.ts` in `kernel/data/` | two unread schemas go; three stale docs go | kernel-5; `Later` | |
| 14 | `kernel/data/__e2e__/chat/`, `kernel/data/__tests__/data-where.test.ts` | three renames, one row more, one case less | kernel-7, 8, 14 | `kernel/data/__e2e__/user/user.table.e2e.ts` |
| 15 | `kernel/package.json`, `bun.lock` | three dependencies go, one becomes a dev dependency | kernel-15 | |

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
Its own file, as the api's Lambda may not import `web.app.ts`, which holds the `@alchemy.run/aws` barrel. The edge still waits 60 s while Lambda's own limit is 61 (`repos/alchemy/packages/aws/src/Lambda/InvocationDeadline.ts:35`): the handler is cut at 60, so the doc now says "how long the api may work on a request".

**5. The command**
```ts
export class AppProcess {
  static readonly buildCommand = (
    app: 'api' | 'workers',
    { inspectorPort }: { readonly inspectorPort: number },
  ): string =>
    `bun --env-file=../../.env --watch --inspect=localhost:${inspectorPort}/${app} ${app}.main.ts`
}
```
The two commands the stack gives Alchemy are, by reading, the same text as today.

**7. The dead letter:** ``SQS.Queue(`${queueName}-dlq`, {})``. `projectName` is then the one name of `resource-name.ts`, so the file becomes `project-name.ts` (`name-carries-its-role`: a file no suffix fits takes the kebab form of the one name it exports).

**9. The two markers**, each also a row of the roadmap's table of workarounds:
- `ClusterEndpoint` and `ClusterPort`, under one doc: Alchemy types both `| undefined` (`repos/alchemy/packages/aws/src/RDS/DBCluster.ts:248`, `:256`).
- The long fake AWS secret: Alchemy's redactor cuts a secret's text out of any word. Run: the secret `test` turns "the latest contest" into "the la[REDACTED] con[REDACTED]", and today's secret leaves it whole.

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

**13. The unread schemas.** `ChatColumns` and `CredentialColumns` are read only by their tables' tests, so they go. `ChatContext`, then a schema nobody decodes with, becomes an interface of the same two fields. The two cascade cases stay and compare the rows with `[]`.

#### Examples

"Break" is the edit that turned the case red in my copy.

| Given / When / Then | Seam | Break |
|---|---|---|
| a `NetworkError` of `TransportError` / `LlmCall.retry` / asked once, its own error | unit, there today | `TransportError: false` |
| the same through the client / `createMessage` / one unanswered usage recorded | unit, there today | the same |
| a reason with no arm / the type check / refused at `llm-call.ts` | `tsc` | an arm deleted |
| each of the 19 reasons, `NetworkError` in its three forms / old and new `isTransportError` / the same answer, 21 of 21 | a probe, not kept | |
| the `dev` script of `apps/api`, `apps/workers` / `AppProcess.buildCommand` / every word of the command stands in the script | unit, new, 2 rows | the entry, the inspector's path, the root `.env` or `--watch` changed in one script |
| the `Makefile` / the line of `api-dev`, of `workers-dev` / each holds its own offset of `buildPorts` | unit, new, 2 rows | the offsets swapped between the targets; `base + 2` made `+ 4` in the code |
| a file the stack declared / a destroy / the file is gone | unit, split | a `delete` that does nothing |
| a queued Run holding a failure / its insert / refused by `runs_failure_check` | integration, new row | the check weakened to "failed implies a failure": this row alone turned red |
| a user with a chat, with a credential / the user deleted / no row left | integration, edited | the key without its cascade |
| a kernel file importing `type-fest`, the SQS client or `platform-bun` / the type check / `TS2307` | `tsc` | before the change all three compile |
| a file of `runtime/` importing `relations` or `migrationsFolder` from `/data` / the type check / `TS2305` | `tsc` | |

**Cases that go or change, and what holds their claim** (`removed-case-leaves-its-claim-proven`):

| Case | After |
|---|---|
| `Where.encode › keeps at compile time a bound the range requires as required` | none needed: it checked the type checker. Its run-time line: `turns a range into its bounds, each included, one left out when absent` |
| `AppEnvResource.File › writes values Bun reads back …`, its check of the destroy | `removes the file on a destroy` |
| The cascade cases of chats and credentials, by their column schemas | the same cases, compared with `[]` |
| The three suites `<name>.entity.e2e.ts` | the same cases under `<name>.table.e2e.ts` |

#### Assumed

- [N:ai] Assumed: **where the 60 seconds sit.** (a) `runtime/common/`, as the roadmap says. (b) `runtime/apps/`, beside its two readers. Taken: (b), one file. `runtime/common/` holds what knows no app, and this value is the api's.
- [N:ai] Assumed: **how much of the two `dev` commands is compared.** (a) The entry, the inspector's path and the root `.env`. (b) Every word of the stack's command, the port aside. Taken: (b), the same two rows. The script's own words (`.alchemy/app.env`, `INSPECT_PORT`) stay free, as they differ on purpose.
- [N:ai] Assumed: **the file left with `projectName` alone.** (a) It keeps the name `resource-name.ts`. (b) It is renamed `project-name.ts`, one import line in each stack. Taken: (b).
- [N:ai] Assumed: **`ChatColumns` and `CredentialColumns`** (the `Later` item "settled once for both in L5"). (a) Kept for their tests. (b) Removed: two table files, two tests. Taken: (b), by `minimal-inside-each-unit`. `LlmPriceColumns` and `LlmUsageColumns` are in the same state once L4 is built. I leave them, as L4 still moves those files; a `Later` line below.
- [N:ai] Assumed: **the numbers printed in `README.md` and `docs/knowledge/tooling.md`** (`3002`, `<base+2>`, the `dev` commands) stay uncompared. A test over prose would hold its wording.

#### Questions

- [Q:ai] **1. A total choice written as a table whose rows are functions or effects: a match, or allowed by the rule?** `choice-over-a-closed-set-is-total` asks for a match where an arm calls something and a table where a row is data. Its strict half holds everywhere: each table is checked total. Eight places break the form:

  | Where | Places |
  |---|---|
  | `runtime/` | 5: `stateByKind`, `shapeByKind`, `databaseOutputByKind`, `appsByShape` (`app.stack.ts:22`, `:30`, `:60`, `:145`), `webByKind` (`web.app.ts:128`) |
  | `kernel/` | none |
  | `scripts/` | 2: `stage.service.ts:90`, and `refusalByKind` in `stage.model.ts`, which the `Later` line does not name |
  | `apps/web/` | 1: `vite.config.ts:80` |

  - (a) Each becomes a match. `runtime/` alone: 3 files, 47 lines added and 45 removed ([option-a-matches.diff](option-a-matches.diff); type check, lint and 571 unit cases pass). `CurrentStage.pick` stays for the tables of data, and a new `CurrentStage.kind` serves the matches:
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
    Cost: `APP_MODE` is then read after the resources are declared, and the three places in `scripts/` and `apps/web/` go to L10 or a round of their own.
  - (b) The rule gains a detail, four lines ([rule-choices-v1.diff](rule-choices-v1.diff)); no code changes:
    ```diff
    +  - A row may be a function or an effect not yet run, all rows of one shape, where the code that
    +    picks the row calls or runs it at once (`{ deploy: publish, dev: preview }[stage](site)`):
    +    the table only selects, as one of data does. An arm that reads its own variant's fields is a
    +    match all the same.
    ```

  I recommend **(b)**. The rule exists so a new case fails the type check until it has its row, and these tables give that; a match would add code and catch nothing more. **Do we take the detail?** It is a rule edit, so it lands on your word alone, in a commit of its own.

- [Q:ai] **2. Do two rule files stop loading where nothing can break them?** This is the `Later` item on the scope of `principles/arguments.md`. I read the Subject of the principles files whose subjects speak of modules. Two can be narrowed by `rule-loads-where-it-can-be-broken`:
  - `principles/arguments.md` (57 lines) binds a module's units and repositories. The kernel holds one repository, `FileRepository`; `packages/` and `runtime/` hold none. Its scope drops those two and keeps `kernel/data/`.
  - `principles/module-flows.md` (51 lines) binds one module's flow reaching another's. Its scope drops `kernel/`, `packages/` and `runtime/`.
  - The others stay: as I read their Subjects, each has a rule those folders can break (`domain-lives-in-modules` names shared parts, `delivery-is-safe-to-repeat` binds the queue package, `one-repository-per-record` binds `FileRepository`).

  [rule-scopes-v1.diff](rule-scopes-v1.diff): five globs go and one narrows, no rule text changes. With it `make review-rules` lists neither file for `llm-call.ts`, `db-filter.ts` or `app.stack.ts`, and still lists `arguments.md` for `file.repository.ts`. I recommend **yes**, in a commit of its own. **Do we narrow both?**

#### The `Later` lines that name L5 for these folders

| Line | End here |
|---|---|
| The scope of `principles/arguments.md` and its like | question 2 |
| Three `<name>.entity.e2e.ts` in `kernel/data/__e2e__/chat/` | row 14 |
| `kernel/config/config-stage.ts`, a ternary over the stage (kernel-2) | left, and the line can go: a stage's name is an open set, for which the rule allows a default arm |
| `CredentialColumns` and `ChatColumns` | row 13 |
| A table whose rows are functions | question 1 |
| `WhereOf`, a type that refuses a whole record as a where (kernel-11) | stays in `Later`: the second reader found no caller that passes one, and the type would touch each module's wheres, outside this step |
| `RunUsage` in `Schema.Int` (kernel-12), the name of `runtime/common/`, the capacity's choice (runtime-6) | stay where they are listed: the next lab, the roadmap, the lab's close |

**Lines to add to `Later`:**
- `runtime/templates/aurora-database.template.ts:129`: the comment on the parameter group's family gives a reason floci's code at the pinned tag does not bear out (decision 4). Way out: one `make test-e2e` with `parameterGroup` removed and `select version()` read. If it answers 18, the property and its comment go.
- `LlmPriceColumns` and `LlmUsageColumns` (`kernel/data/llm/`) are read only by their tables' tests once L4 is built. Way out: as row 13, after L4 lands.

#### What each added thing is for (`behaviour-only-as-asked`)

| Added | Asked by | Without it |
|---|---|---|
| 18 arms that answer `false` | your answer 12 | a new reason counts as "not sent" with nobody asked |
| `AppProcess` | runtime-3, option A | the test would have to load the whole stack file to read the command |
| `apiDeadline` | runtime-12 | one 60 changes alone and the edge gives up before the api |
| Four rows over the `dev` scripts and the `Makefile` | runtime-2, 3 | a debugger's address differs between `make app-start` and `make api-dev` |
| The row on a queued Run's failure | kernel-7 | a check weakened in one direction passes the suite |

No setting, no option and no new behaviour is added.

#### Commits, in order

Each was built on the one before and seen green there: type check, lint, format and the unit project.

| # | Commit | Rows | Unit cases |
|---|---|---|---|
| 1 | Name every reason in the transport check | 1 | 567 |
| 2 | Give three copied facts one source; two roadmap items go | 2, 3, 4 | 567 |
| 3 | Compare the dev commands and the inspectors' ports | 5, 6 | 571 |
| 4 | Rename and fold what the names no longer say, with the docs | 7, 8 | 571 |
| 5 | Mark two workarounds; services first; docs that restate go | 9 | 571 |
| 6 | Split the env file's case (tests only) | 10 | 572 |
| 7 | Export by name; one entry for the migrations; with decision 1 (a), the clause | 11 | 572 |
| 8 | State two return types | 12 | 572 |
| 9 | Drop two unread column schemas and three stale docs | 13 | 572 |
| 10 | Name the table suites for their tables (tests only) | 14 | 571 |
| 11 | Drop the kernel's unused dependencies | 15 | 571 |

`make doc-lint` reports two errors on the stack before and after every commit, both at `docs/knowledge/architecture.md:330-331`. They come from a hunk of L6's docs diff that does not apply over L4's, and go when that is redrawn.

**Size**, by `git diff --numstat`:

| | Files | Added | Removed |
|---|---|---|---|
| Source | 22 | 118 | 100 |
| Tests | 8 | 95 | 28 |
| Docs | 3 | 11 | 16 |
| Manifest and lock file | 2 | 3 | 9 |

**Visible check**
```sh
bun --bun vitest run --project unit kernel runtime
git grep -nE "ResourceName|AppEnvResource\.write|ChatColumns|CredentialColumns|\.entity\.e2e" -- kernel runtime docs/knowledge   # nothing
git grep -n "WORKAROUND(" -- runtime                                                                                            # two more than before
make check
```

#### What L4's last choices can move

- **L4's seventh revision:** the diff applies over a stack with v7 in place of v6. There the type check, lint and format pass, with 573 unit cases and 97 integration cases on my Postgres.
- **L4's option B** (sixth or seventh) shares two files with this step: `docs/knowledge/architecture.md` and `docs/knowledge/roadmap.md` (the latter in the seventh alone). I did not apply it. Only the doc lines of rows 4, 7, 8 and 9 can need a new context.
- No row edits a file of `usage`, `llm-price.table.ts` or its migration. Decision 5 and the second `Later` line describe L4's code, so they are read again once it lands.

**Unverified:**
- `make test-e2e`, `make app-start` and a deploy were not run: they reach the shared floci. So commit 7's import in `runtime/__tests__/testing/e2e/e2e.test-setup.ts` is type-checked, not run. My own setup read the folder from the same entry and applied it.
- `kernel/data/__e2e__/file/file.repository.e2e.ts`, the one reader of `client-s3` in the kernel, talks to S3 and was only type-checked after the fresh install.
- Alchemy's own Lambda bundle was not built. A `Bun.build` of `api.app.ts` and `workers.app.ts` succeeds after a fresh install, and its list of modules differs from before by `api-deadline.ts`, `resource-name.ts` and `kernel/llm/index.ts` alone.
- That the edge waits 60 s, and what CloudFront does at the limit, is read, never run on AWS.
- floci's choice of its Postgres image is read at the tag, not run.
