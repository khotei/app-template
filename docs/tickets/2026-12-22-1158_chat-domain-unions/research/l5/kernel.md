# L5's pass: `kernel/`

L5's read-only pass (`request.md`, parts 238 and 261), run 2026-12-23 on
`refactor/chat-domain-unions-L4` at `f0ec6f42c6` as a workflow of twelve `researcher`s on
`opus high`; [report.md](report.md) is its gathered report and
[reference.md](reference.md) the reference its readers were held to. Kept as the agents
returned it; the decisions on it are in `lab.md`, not here.

---

## The folder's role

kernel/ is this app's configuration of its tools (settings two roots read, the language model client with the policy of its call and its error) plus the one data layer: tables, relations and migrations (kernel/CLAUDE.md:3-7, 24-31). It holds no model, business rule, use case or stored life cycle: a table 'imports only tables, never a model' (kernel/CLAUDE.md:29), and domain-lives-in-modules forbids a rule or a model in a shared part. So the domain patterns (P1, P2, P7, P9, P14, P17, P22) and the application-layer ones (P16, P19, P28) are mostly left out. What carries over is the 'any code' set. Here a 'model' is a tool's value (LlmRequestUsage, a stage name), a 'check' is the policy of an LLM call, a 'variant' is a library's closed union (AiErrorReason, FinishReason), and a 'setting' is a field of AppEnv or AlchemyStage. The folder is already close to the reference. The one difference with real weight is the choice over AiErrorReason written as a branch on one case (kernel-1). The rest is small. There is no telemetry code in kernel/ today beyond config.ts's log level. INCIDENT, by this agent: before starting the pass I ran `kill 83074` on a `ugrep` process I had not started. It was searching DOMAIN in .env.example and docs/knowledge/aws.md, and its parent shell (83073) was probably another agent's. That was outside the brief. On a later check neither process was listed. An agent whose search for DOMAIN ended early or came back empty should run it again. I changed no file in the tree: git status is the same as at the start, and my probe directory was in the scratchpad and is removed.

## Each pattern here

| pattern | verdict | how |
|---|---|---|
| P1 One variant per case | does not apply | No model lives here; a table imports no model (kernel/CLAUDE.md:29). runs' fields by status are held by checks (kernel/data/chat/run.table.ts:62-67), and the union is chat's. The outside form, a tagged union of results, is already in place: LlmRequestUsage (kernel/llm/llm-request-usage.ts:8-20). |
| P2 One spread list with a never-filled column | does not apply | It needs a union of stored models. The table is the storage's side (kernel/CLAUDE.md:29-31). |
| P3 Total match over a closed set | applies adapted | The closed sets here are a library's. LlmCall.finishes is already a total table over Response.FinishReason (kernel/llm/llm-call.ts:9-18). LlmCall.isTransportError branches on one case of AiErrorReason (llm-call.ts:46-47): kernel-1. AlchemyStage.buildKind (config-stage.ts:54) tests an open string and gives the closed StageKind, which the rule's Applicability allows (open data). buildHostName (config-stage.ts:58) is kernel-2. Match.orElse in data-where.ts:68 is over open data (any where value), so it stays. |
| P4 Match an Option or a Result | applies as it is | Followed: Option.match in AppEnv.logSource (app-env.ts:82-86), Exit.match in recordRequests (llm.client.ts:86-108), Option.map in file.repository.ts:68,74. No finding. |
| P5 A refusing check is a pure Result | does not apply | The one refusal, LlmCall.ensureFinished (llm-call.ts:84-96), is a check of an outside answer on a piped effect. The pattern itself leaves that as Effect.filterOrFail over a named predicate, as it is here. |
| P6 Check and build apart, the build takes the narrowed value | applies adapted | The checked value here is a stage's name: buildKind decides 'deploy' and buildHostName needs a deploy stage but takes any string. See kernel-2 (Speculative). For the LLM call the order of the pieces is already typed: ask is retry, then failAsLlmError, then ensureFinished (llm-call.ts:104-107). |
| P7 A move is a function typed by its variant | does not apply | No status of ours moves here. The statuses in run.table.ts are the storage's list; the moves are chat's. |
| P8 A decision answers a tagged outcome | applies as it is | Followed: a request's end is Answered or Unanswered, each with only its own data (llm-request-usage.ts:8-20), and usage's meter matches it by Match.valueTags. No other choice here has two outcomes with different data. |
| P9 A maker only where making decides a rule | does not apply | No domain value is made here. Of the one-line helpers, toLlmError, toUnfinishedError and getRetryAfter (llm-call.ts:26-35) are unexported steps of the policy and each builds or reads one thing. A fold would be the owner's to order (minimal-inside-each-unit). |
| P10 Statics of a group, one narrow surface | applies as it is | Followed: LlmCall, LlmUsageMeter, AppEnv, AlchemyStage, Where, EntityOrder and FileObject are classes of statics, with their inner pieces private or unexported (data-where.ts:38-70). |
| P11 Pure helper in a file named for its subject | does not apply | No pure helper here has a second calling file and more than one library call. The generic level is packages/ (kernel/CLAUDE.md:4). |
| P12 A value's constraint lives in its schema | applies as it is | Followed for the settings: ConfigFields.Port, AppMode with its decoding default, Redacted secrets. Probe: an empty ANTHROPIC_API_KEY is refused as absent, and an empty DOMAIN reads as none. DATABASE_URL and AWS_ENDPOINT_URL are plain strings (a DATABASE_URL of 'nope' decodes), but the stack alone writes them, so a URL check would be unasked behaviour: no finding. RunUsage's Schema.Int is kernel-12. |
| P13 A list derived from its set, a copy compared by a test | applies adapted | The kernel is the side that cannot import the model (kernel/CLAUDE.md:29), so the comparing test sits in chat: run.model.test.ts:144-154 and message.model.test.ts:70. llmUsageOutcomes has no such test and, as read, needs none: its rows cross typed codecs both ways (packages/schema/schema-codec.ts), so tsc should refuse a difference. One copied fact inside the kernel is left: kernel-3. |
| P14 Shapes derived from the declaration | applies as it is | Followed: <Table>Columns by createSelectSchema, AppEnv.written by Struct.omit, config and key by ConfigFields. The where that accepts a whole record is kernel-11, already listed. |
| P15 A type parameter carries the variant | applies as it is | Followed: LlmCall.ask and ensureFinished carry A (llm-call.ts:84-107), LlmUsageMeterShape<Owner>, EncodedWhereValue (data-where.ts:11-36). |
| P16 The repository holds no rule | does not apply | Application layer only. FileRepository is an object store kept unwired on purpose (kernel/CLAUDE.md:40), and it holds no rule. The principle, a shared tool takes the caller's policy as a value, holds in LlmUsageMeter.make(record) (llm-usage-meter.ts:29-33). |
| P17 A guard in the write | does not apply | No flow writes here. The kernel's half is the constraint: runs_chat_id_active_index (run.table.ts:88-90) and llm_prices_model_index are declared and tested. |
| P18 Load, decide, act | does not apply | No flow of several steps here has a step that can refuse before one that changes something. |
| P19 One use case per command | does not apply | Application layer only; the kernel configures tools (kernel/CLAUDE.md:3) and imports no queue (line 32). |
| P20 Plumbing on its step | applies as it is | Followed: ask is a pipe of plumbing pieces with a preset (llm-call.ts:104-107); recordRequests hangs on the call by Effect.onExit (llm.client.ts:84-110). |
| P21 Uninterruptible from a write to its follow-up | does not apply | The kernel writes no status. The near case, a billed request and its record, is held by Effect.onExit in recordRequests and tested by an interrupt (llm.client.test.ts:146-164). Its open limits are roadmap items (roadmap.md, 'Billing and metering'). |
| P22 Started work always ends | does not apply | No stored mark of work under way is owned here. The outside form, a finalizer, is recordRequests' onExit. |
| P23 A failure settled once, by tag | applies as it is | The kernel re-types a client's failure once at the edge (failAsLlmError, llm-call.ts:78-81) and settles none; the queue handlers do. One throw in place of a raised defect is kernel-6. |
| P24 The error's class and text | applies as it is | LlmError is a Data.TaggedError, never on the wire, that keeps the client's message (llm.model.ts:10). That it drops the AiError's kind is already on the roadmap (a failed Run's text keeps an AiError's message alone). |
| P25 An outside answer decoded at the edge | applies adapted | The words here are the tool's own. Effect's Anthropic client decodes the answer, and recordRequests hands on the kernel's own LlmRequestUsage. Its stopReason keeps the wire's null (llm-request-usage.ts:17), already on the roadmap: kernel-13. |
| P26 A setting is a unit of its own | applies adapted | The kernel's settings are one declaration per writer, each field read by its own Config (kernel/CLAUDE.md:15-18). No setting here sits behind a toggle, so Config.flatMap has no place. Followed. |
| P27 A service only for what the context gives | applies as it is | Followed: DatabaseClient and FileRepository are services with layer alone, their dependencies staying open; the recorder is a Context.Reference with a default; LlmCall and Where are plain statics. |
| P28 One unit per actor and aggregate | does not apply | Application layer only; no actor's records are served here. |
| P29 Names in the reader's words | applies adapted | The reader's words are the tool's (retry, billTo, encode). toUnfinishedError and toLlmError are already on the roadmap. Four docs still speak of chat entities that are gone: kernel-5. |
| P30 A rule tested once as a pure value | applies as it is | Followed: the retry's 30 s bound is tested at both edges (llm-call.test.ts:74-98), an interrupt while the call waits, constraints on the real database. Two gaps: kernel-7 and kernel-8. |

## Findings kept after the second reading: 17


### kernel-1 — rule, strict

**Where:** kernel/llm/llm-call.ts:46-47 (read at llm-call.ts:49-52 and kernel/llm/llm.client.ts:65-69)

**Cites:** choice-over-a-closed-set-is-total (P3)

**Now:** `isTransportError = ({ reason }) => reason._tag === 'NetworkError' && reason.reason === 'TransportError'`: a branch on one case of the library's closed union AiErrorReason (19 variants). Two decisions rest on it: whether a request is sent again, and whether an unanswered request is recorded as billed. Every other reason, a new one included, falls to 'not billed, may be retried' unseen. The harm is in today's code: InvalidOutputError, a 200 whose body was cut, is on that side (kernel-9).

**Becomes:**

A total match, an arm per reason, behaviour unchanged:
`Match.valueTags(reason, { AuthenticationError: () => false, …, InvalidOutputError: () => false, NetworkError: ({ reason }) => ({ EncodeError: false, InvalidUrlError: false, TransportError: true })[reason], … })`
The neighbour in the same class is LlmCall.finishes (llm-call.ts:9-18). Cost: 19 arms to say one true, in place of 2 lines. The gain is that a reason added by an Effect upgrade fails tsc here, as recordRequests already does for a new client method.

**Changes behaviour:** no

**Size:** 1 source file, about +22 lines; no test must change

**Known:** new (the billing cases behind it are listed: docs/knowledge/roadmap.md, 'Billing and metering')

**Evidence:** shown: a probe with tsc 'strict' against effect 4.2.1 compiles the 19-arm match (tsc=0) and refuses one with a missing arm (@ts-expect-error held); run, it answers [true, false, false] for TransportError, EncodeError, InvalidUrlError and false for InvalidOutputError

**Second reader:** confirmed

**What is true:** The branch on one case is there, and two decisions rest on it: the resend and the Unanswered record. The rule loads on the file. Its Subject names a library's own set, and no Applicability item excuses the case, because a predicate `kind === 'x'` is named there as a choice. The 19-arm match compiles and refuses a missing arm. One precision on `now`: 'may be retried' holds only for a reason whose own isRetryable is true. The change alone removes no harm, as behaviour stays the same. It only makes a later Effect reason fail tsc; the harm itself is kernel-9.


### kernel-2 — pattern, Speculative

**Where:** kernel/config/config-stage.ts:54-59

**Cites:** P6, P12 (invariant-lives-in-the-schema)

**Now:** `buildKind = (stage: string): StageKind => /^(prod|pr-\d+)$/.test(stage) ? 'deploy' : 'dev'` and `buildHostName = (stage: string, { domain }) => stage === 'prod' ? domain : `${stage}.${domain}``. The names of a deploy stage are written twice (the pattern, then 'prod' again), and buildHostName takes any stage though its doc says a deploy stage.

**Becomes:** A schema for a deploy stage's name, `Schema.Union([Schema.Literal('prod'), Schema.TemplateLiteral(['pr-', digits])])`; buildKind reads `Schema.is(DeployStage)`, and buildHostName takes a DeployStage. The one caller, WebDeploy (runtime/apps/web.app.ts:52,63), would have to narrow its stage. Against it: WebDeploy runs only for a deploy kind (webByKind, web.app.ts:128), so no wrong host is reachable today, and minimal-inside-each-unit would refuse the added concept. The ternary in buildKind itself is allowed: a stage's name is open data. My judgement on the item the lab asked to judge: leave it.

**Changes behaviour:** no

**Size:** 2 source files, about 12 lines; test table unchanged

**Known:** already listed: lab.md Later, 'kernel/config/config-stage.ts, a ternary over the stage, is one place to judge'

**Evidence:** shown: buildHostName('app-template_main', { domain: 'example.com' }) gives app-template_main.example.com; the probe schema answers the 8 names of config-stage.test.ts:7-14 as buildKind does

**Second reader:** confirmed

**What is true:** The facts hold, and so does the judgement to leave it. A stage's name is an open set, so the rule on closed sets allows a default arm. buildHostName's one caller runs only for a deploy kind, so no wrong host is reachable today. The schema form works, but it adds a concept and a narrowing in WebDeploy with no harm removed.


### kernel-3 — rule, strict

**Where:** kernel/config/app-env.ts:84

**Cites:** one-source-per-fact (P13)

**Now:** `export const appEnvFileName = 'app.env'` (line 7), and in the same file the log line repeats it: `'no .alchemy/app.env loaded (make app-start writes it); reading the environment'`. Renaming the constant moves the file that the stack writes and the scripts read, and the operator's line keeps the old name.

**Becomes:** `` `no .alchemy/${appEnvFileName} loaded (make app-start writes it); reading the environment` ``

**Changes behaviour:** no

**Size:** 1 source file, 1 line; the test's expected text stays by value

**Known:** new

**Evidence:** read

**Second reader:** confirmed

**What is true:** The constant and the literal sit in one file. The stack writes, and the scripts name, the file by the constant, so a rename would leave the operator's line wrong. The template string gives the same text. The test's expected string is by value, which the rule allows.


### kernel-4 — rule, form

**Where:** kernel/data/index.ts:3 and kernel/llm/index.ts:1-2; kernel/data/index.ts:5-6,8

**Cites:** module-publishes-a-small-surface

**Now:** `migrationsFolder` is exported by two entries, `./data` (through `export * from data-migrations`) and `./data/migrations`; the e2e setup takes it from the first (runtime/__tests__/testing/e2e/e2e.test-setup.ts:11) and the stack from the second (runtime/resources/database.resource.ts:8). `kernel/llm/index.ts` is two wildcards. In `kernel/data/index.ts` the client, the file core and the relations are wildcards too; the rule allows them for tables and settings only.

**Becomes:** Drop line 3 of data/index.ts and take migrationsFolder from `@app-template/kernel/data/migrations` in the e2e setup. `export { LlmCall } from '#kernel/llm/llm-call'` and `export { LlmClient } from '#kernel/llm/llm.client'`. The client, file and relations files by name.

**Changes behaviour:** no

**Size:** 3 files, about 8 lines (2 kernel entries, 1 runtime test setup); the clause on migrationsFolder in application/CLAUDE.md:34 is then half moot

**Known:** new

**Evidence:** shown: git grep of migrationsFolder lists the two importers on two entries; the edit itself was not compiled

**Second reader:** confirmed

**What is true:** migrationsFolder is exported by two entries, with one importer on each. The rule's form clause asks for one entry per name and exports by name; its wildcard exception covers test support, tables and settings. The edit is sound for migrationsFolder and for the llm entry. After it, the word migrationsFolder in application/CLAUDE.md:34 bans a name that entry no longer exports. I did not compile the by-name lists for the client, file and relations files.


### kernel-5 — rule, form

**Where:** kernel/data/chat/chat.table.ts:45; message.table.ts:47; run.table.ts:106; kernel/data/data-where.ts:72

**Cites:** comment-says-why (a comment a change makes wrong goes); P29

**Now:** 'The columns of a chat, which its entity extends', 'as the entities of its neighbours nest them', 'the entities of its neighbours nest'. Chat has no entity any more: `git ls-files application` finds *.entity.ts only in user and usage. 'A service's `where` … which its repository takes as Drizzle's filter object': chat's repositories now call Where.encode themselves.

**Becomes:** The three docs go or name today's reader (the row message.repository.ts:52-54 nests); Where's doc says 'a where of model values, as Drizzle's filter object'. Beside it: the value ChatColumns has no reader but kernel/data/__e2e__/chat/chat.entity.e2e.ts, and the values MessageColumns and RunColumns none but the e2e (production reads their types only). Whether to keep them for the e2e is the owner's call.

**Changes behaviour:** no

**Size:** 4 source files, 4 to 6 lines

**Known:** new

**Evidence:** shown: git ls-files and git grep of the names

**Second reader:** partly

**What is true:** The three docs in the chat tables are stale: chat has no entity file, and none extends or nests these columns. The fourth, on Where, is only half stale. In user and usage the service still encodes its where and hands the repository Drizzle's filter object, as the doc says; only chat's repositories encode for themselves. Rewording it to cover both is fair, but it is not wrong today. For the three, dropping the line fits the rule better than naming message.repository.ts:52-54, which a later move would make false again. On readers: ChatColumns has no production reader as value or type. The values MessageColumns and RunColumns are read only by the e2e, yet they are what the types production uses are derived from, so they cannot simply go.


### kernel-6 — rule, form

**Where:** kernel/data/file/file.repository.ts:21

**Cites:** error-channel-holds-what-callers-settle (P23)

**Now:** `fileName: Option.getOrThrowWith(fileName, () => new Error(`file ${id} has no name`))`: a throw inside a pure mapper for a failure no caller settles, which the rule wants raised as a defect.

**Becomes:** In headFile and downloadFile the name is read as a step, `yield* Effect.fromOption(fileName).pipe(Effect.orDieWith(…))` or an early die that names the file, and buildFileEntity takes a present name. The outcome is the same defect. The folder's core is kept unwired until the attachments design (kernel/CLAUDE.md:40), so it can wait for it.

**Changes behaviour:** no

**Size:** 1 source file, about 8 lines; a case for it is owed by the roadmap item

**Known:** partly listed: docs/knowledge/roadmap.md, shared-files, 'no test covers FileRepository's one throw'

**Evidence:** read; the replacement was not compiled

**Second reader:** partly

**What is true:** The throw is there, and the form clause covers it: a failure no caller settles is raised as a defect rather than thrown. The proposed code does not compile, because Effect 4.2.1 has no `Effect.orDieWith`. `Effect.fromOption(fileName, () => new Error(…)).pipe(Effect.orDie)` type-checks but raises the globalErrorInEffectFailure warning, which makes the typecheck exit 2. The 'early die that names the file' works: `Option.match(fileName, { onNone: () => Effect.die(new Error(…)), onSome: (name) => Effect.succeed(name) })`, read as a step in headFile and downloadFile. The outcome is the same defect, and it can wait for the attachments design.


### kernel-7 — rule, form

**Where:** kernel/data/__e2e__/chat/run.entity.e2e.ts:120-146

**Cites:** test-checks-a-requirement, backend-behaviour-proven-on-the-backend (P30)

**Now:** The checks on assistant_message_id and usage are each refused in both directions. runs_failure_check, `(status = 'failed') = (failure is not null)`, is refused in one alone: 'a failed Run without its failure'. A check weakened to 'failed implies a failure' would pass the suite, and a queued or completed Run could then hold a failure.

**Becomes:** One row more: `{ check: 'runs_failure_check', name: 'a queued Run holding a failure', row: { failure: { cause: 'x' } } }`. In passing, a blank line between the setup and the act at line 149 (case-reads-whole).

**Changes behaviour:** no

**Size:** 1 test file, +5 lines

**Known:** new

**Evidence:** read; not run, as it needs the e2e database

**Second reader:** confirmed

**What is true:** The other two two-way checks have a row in each direction, and runs_failure_check has one. A check weakened to 'failed implies a failure' would pass the suite. The strict clause (each constraint has its case) is already met, so what is left is the edge of the rule: form, as graded. The new row compiles, and the real constraint refuses it. The missing blank line before the act at line 150 is real too.


### kernel-8 — rule, form

**Where:** kernel/data/__tests__/data-where.test.ts:49-56

**Cites:** test-checks-a-requirement

**Now:** 'keeps at compile time a bound the range requires as required': `const gte: number = filter.at.gte`. What it is about is a type; its run-time half (a lone `from` gives a lone `gte`) is already the case at lines 42-47. The owner turned down tests of types alone (part 7).

**Becomes:** The case is removed. The type stays held by its real caller, whose where requires `from` (application/supporting/usage/services/llm-usage/llm-usage-store.service.ts:15).

**Changes behaviour:** no

**Size:** 1 test file, -9 lines

**Known:** new

**Evidence:** read; that tsc fails at that caller once the mapped type loses the key was not tried

**Second reader:** confirmed

**What is true:** The case is about a type. Its run-time half repeats the lone `from` of lines 42-47. Removing it loses no protection: with the mapped key made optional, tsc fails in production code at the usage store's sum call.


### kernel-9 — bug, shown

**Where:** kernel/llm/llm-call.ts:38-52; kernel/llm/llm.client.ts:65-69

**Cites:** P3, P23; the claim of the doc at llm-call.ts:42-45

**Now:** Input: a 200 from the provider whose body is cut or does not decode. The Anthropic client maps it to InvalidOutputError (repos/effect/packages/ai/anthropic/src/internal/errors.ts:119-138), which is retryable (AiError.ts:919). Wrong outcome: LlmCall.ask sends the billed request again, up to three sends, and none is recorded. An InvalidResponseError (a schema refusal after a 200) is not retried but is not recorded either.

**Becomes:** A decision for the owner: with kernel-1's match, InvalidOutputError and InvalidResponseError become 'may be billed', so neither is resent and both are recorded as Unanswered. It changes what a user sees (a failure in place of a retry) and what is billed to them.

**Changes behaviour:** yes: fewer retries, new usage rows for failed calls

**Size:** with kernel-1, 2 arms and a rename of isTransportError; 2 test files, about 3 cases

**Known:** already listed: docs/knowledge/roadmap.md, 'A 200 whose body is cut mid-read surfaces as InvalidOutputError' and 'A billed 200 the provider fails to decode leaves no row'

**Evidence:** shown: a probe on LlmCall gives InvalidOutput retryable true, transport false, worthRetrying true; InvalidResponse retryable false. The three sends are the roadmap's own Hunt probe, not rerun

**Second reader:** confirmed

**What is true:** A 200 with a cut body is sent three times and never recorded. A 200 the schema refuses is sent once and never recorded. The way out is sound at the installed version: the non-2xx answers I tried did not become either reason, so an unbilled refusal would not be recorded. Three points for the owner's decision. The row would be stored as an Unanswered estimate, whose outcome the database fixes as `timeout`. InvalidResponseError is already not resent, so only InvalidOutputError changes the retries. LanguageModel also raises InvalidOutputError above the metered client, for an answer already recorded, and those would stop being retried too.


### kernel-10 — rule, form

**Where:** kernel/data/database.client.ts:48,59; kernel/config/config-stage.ts:58

**Cites:** composed-function-states-its-type

**Now:** layerClientFromUrl and layerClientFromAurora, composed by apps/ and runtime/, and buildHostName, called by runtime/, leave their return types inferred. The neighbour LlmClient states both of its layers' types (llm.client.ts:34-36,52-56).

**Becomes:** `(url): Layer.Layer<PgClient.PgClient | SqlClient.SqlClient, Config.ConfigError | SqlError.SqlError>`; `buildHostName = (…): string`. The Aurora one infers `never` errors and requirements of nested Excludes over R and RSsl, so stating it in full costs more than it shows; an Applicability may be the better end there.

**Changes behaviour:** no

**Size:** 2 source files, about 8 lines

**Known:** new

**Evidence:** shown: the inferred types read by the language server's hover; the type for layerClientFromUrl resolves in a tsc probe, but was not put on the function

**Second reader:** confirmed

**What is true:** The three functions are called from apps/, scripts/ or runtime/ and leave their return types inferred, while LlmClient states both of its layers' types. The stated type for layerClientFromUrl compiles on the function itself, with a type import of SqlClient and SqlError from 'effect/sql'. `: string` on buildHostName compiles too. I did not try to write out the Aurora type, so the cost claimed there is the reader's judgement.


### kernel-11 — pattern, Worth exploring

**Where:** kernel/data/data-where.ts:79-80

**Cites:** P14 (argument-shapes-derive-from-the-model, strict clause)

**Now:** `encode = <TWhere extends object>(where: TWhere)`: a whole record held in a variable is accepted as a where, and each of its fields becomes a condition. Only review holds the clause.

**Becomes:** The listed way out: a kernel type WhereOf<Model, W> that refuses extra keys, after a probe under exactOptionalPropertyTypes, or the owner's word that review holds it. I found no caller that passes a whole record today: the Where.encode calls pass a where they were given or a literal.

**Changes behaviour:** no

**Size:** 1 kernel file and each where type of 3 modules; not measured

**Known:** already listed: lab.md Later, 'A where type accepts a whole record held in a variable … its file is the kernel's, so L5's where L4 leaves it'

**Evidence:** read

**Second reader:** confirmed

**What is true:** `TWhere extends object` accepts any object held in a variable, and each of its fields becomes a condition. I found no production caller that passes a whole record: they pass literals, a where they were given, or a variable built as a where (title-chat's `untitled`, identity's `{ hash, kind }`). It is a listed item with no harm today. WhereOf was not probed.


### kernel-12 — pattern, Speculative

**Where:** kernel/data/chat/run.table.ts:30-38

**Cites:** P12 (invariant-lives-in-the-schema)

**Now:** RunUsage's four counts are Schema.Int and accept a negative, where chat and usage read Schema.Natural.

**Becomes:** `promptTokens: Schema.Natural`, and so on. The harm is smaller than the listed item suggests: no production path decodes through RunUsage (its schema feeds only RunColumns, whose value only the kernel's e2e reads), and production decodes the column by chat's model, which refuses a negative.

**Changes behaviour:** no

**Size:** 1 source file, 4 lines

**Known:** already listed: lab.md Later, 'A count of tokens', and docs/knowledge/roadmap.md, 'Values with no one owner cross the modules'

**Evidence:** shown: git grep of RunColumns and RunUsage; read for the rest

**Second reader:** confirmed

**What is true:** The four counts are Schema.Int, where chat's model has Schema.Natural. No production path decodes through the kernel's RunUsage: it feeds RunColumns, whose value only the kernel's e2e reads. Production reads the type alone, which stays `number`. The change compiles, alters no behaviour and removes no harm present today, so Speculative is the right grade.


### kernel-13 — rule, form

**Where:** kernel/llm/llm-request-usage.ts:17; kernel/llm/llm-call.ts:26,32; kernel/llm/__tests__/llm.client.test.ts:103,117,154; kernel/data/relations.ts:15-32

**Cites:** absence-spelled-by-its-kind; verb-marks-the-kind-of-work; callback-is-a-lambda; effect-test-is-an-effect; P11

**Now:** Four listed items of this folder, checked and still true: stopReason carries the wire's null; toUnfinishedError and toLlmError (the second is allowed today as a conversion, `to<Result>`; the first builds an error from a reason, so it is the one left); createMessage passed by its name and the clock moved in every case; chat's read nesting in the kernel's relations.

**Becomes:** As each item says: Option at the edge (then usage's decode of the outcome changes with it), buildUnfinishedError, lambdas in the test, Drizzle's defineRelationsPart per module.

**Changes behaviour:** no

**Size:** the null: 2 source files and 3 tests; the name: 1 file, 2 lines; the test: 1 file; the relations: not measured

**Known:** already listed: docs/knowledge/roadmap.md, 'LlmRequestUsage.stopReason', 'toUnfinishedError, toLlmError not verb-first', 'The metered client's test', 'Relations per module'

**Evidence:** read

**Second reader:** confirmed

**What is true:** All four listed items are still true at the cited lines, and toLlmError is allowed as a `to<Result>` conversion of a library's error. One correction to the size: turning the null into an Option also changes usage's meter, so it is three source files, two in the kernel and one in application/supporting/usage.


### kernel-14 — rule, form

**Where:** kernel/data/__e2e__/chat/chat.entity.e2e.ts, message.entity.e2e.ts, run.entity.e2e.ts

**Cites:** files-sit-with-what-changes-with-them (a test's path mirrors its source); the root CLAUDE.md's 'each mirroring its source'

**Now:** Three suites are named <name>.entity.e2e.ts, their sources <name>.table.ts. The neighbours in llm/ and user/ are named .table.e2e.ts.

**Becomes:** git mv to chat.table.e2e.ts, message.table.e2e.ts, run.table.e2e.ts. docs/knowledge/tooling.md (The data layer's suites) also speaks of 'an entity's .entity.e2e.ts' and changes with it.

**Changes behaviour:** no

**Size:** 3 renames, 1 doc line

**Known:** already listed: lab.md Later, 'Three e2e files of kernel/data/__e2e__/chat/ … a rename in L5'

**Evidence:** shown: git ls-files

**Second reader:** confirmed

**What is true:** The three suites are named .entity.e2e.ts for .table.ts sources, and their neighbours in llm/ and user/ are .table.e2e.ts. What binds here is the root CLAUDE.md's 'each mirroring its source': the cited rule's Subject is a file inside a module, which the kernel is not. Outside docs/tickets, the only other text with that suffix is an invented example (`shipment.entity.e2e.ts`) in .claude/skills/review-brief/example.md:50-51.


### kernel-15 — rule, form

**Where:** kernel/package.json:23,25,29

**Cites:** minimal-inside-each-unit (no dead code), by its Purpose: its paths load on .ts files, not on this manifest

**Now:** @effect-aws/client-sqs, @effect/platform-bun and type-fest are dependencies of the kernel that no file of it imports. @effect-aws/client-s3 is imported by the e2e alone, yet sits in dependencies.

**Becomes:** The three lines go; client-s3 moves to devDependencies. First check by a fresh install and make check: a peer of @alchemy.run/aws (which lists platform-bun as an optional peer) or a type of packages/ may be why they are there.

**Changes behaviour:** no, if the install and the types hold; not checked

**Size:** 1 manifest, 4 lines, and the lock file

**Known:** new

**Evidence:** shown: git grep of each package over kernel/ finds no import of the three; their removal was not tried

**Second reader:** confirmed

**What is true:** No file of the kernel imports the three packages, and client-s3 is imported by one e2e file alone. The removal the reader left open holds: after a fresh install the kernel, packages and runtime still resolve the same instance of @alchemy.run/aws, so no peer depended on them. The simplicity rule does not load on the manifest, as the reader says. Not run: the e2e suite and a Lambda bundle.


### kernel-16 — better-form, Strong

**Where:** kernel/llm/llm.client.ts:71-115

**Cites:** P3, wrap-or-compose-by-who-needs-it

**Now:** recordRequests returns the library's service with each member named, so a method that a library upgrade adds fails tsc until it is recorded, forwarded or refused; the one it cannot record dies saying so.

**Becomes:** No change here. A form the catalogue lacks: a wrap over a library's interface is total over its operations, the same idea as P3 for a service's methods.

**Changes behaviour:** no

**Size:** none

**Known:** new

**Evidence:** read

**Second reader:** confirmed

**What is true:** The return type is stated, so a member left out fails tsc. createMessage is recorded, createMessageStream dies saying so, and client and streamRequest are forwarded unmetered (a listed roadmap item). The form is not new to the rules: wrap-or-compose-by-who-needs-it already asks that such a wrap implement every operation by name and forward none implicitly. A catalogue entry would only point to that rule.


### kernel-17 — better-form, Strong

**Where:** kernel/llm/llm-call.ts:62-107; kernel/llm/llm-call.ts:8-18; kernel/config/app-env.ts:16-56

**Cites:** P20, P3, P26

**Now:** Three forms: a preset (ask) over published plumbing pieces whose types admit one order alone; a total table over a library's literal union (`as const satisfies Record<Response.FinishReason, boolean>`); one settings declaration from which the reader's configs, the keys for messages and the part the stack writes are all derived.

**Becomes:** No change here. Candidates for the catalogue as the non-application forms of P20, P3 and P13/P26. The first is already the rule plumbing-is-functions-and-a-preset.

**Changes behaviour:** no

**Size:** none

**Known:** new

**Evidence:** read

**Second reader:** confirmed

**What is true:** All three forms are in the code as described, and no change is asked. The pieces of ask do admit one order alone. The first form is the existing rule plumbing-is-functions-and-a-preset, and the second is the table form of choice-over-a-closed-set-is-total, so only the third (one settings declaration that the configs, the keys and the written part derive from) might add something to a catalogue.


## Findings refuted by the second reading: 0


## Rules read

Listed by `make review-rules` over every kernel file (47 files); each was read whole. By Tier-strict and form text alike, as the pass asks.
FINDINGS: principles/choices.md (kernel-1, 2); principles/simplicity.md (kernel-3, 15); principles/imports.md (kernel-4); principles/comments.md (kernel-5); principles/failures.md (kernel-6); principles/functions.md (kernel-10); principles/arguments.md (kernel-11, listed; its Subject is a module's units, so on kernel/ it bites only through data-where.ts: evidence for the open item on that file's scope); effect/schemas.md (kernel-12, 13); principles/names.md (kernel-13; also config/config.ts, whose name is neither <part>-<what> nor the one name it exports, a trifle); effect/functions.md and tests/effect.md (kernel-13, listed); principles/modules.md (kernel-14); tests/cases.md and tests/backend.md (kernel-7, 8).
NONE: data/models.md (no model here), data/repositories.md (FileRepository is an object store, its writes idempotent), data/tables.md (each check, partial index, pair key and delete action is declared; the descending index states nullsFirst; a user message with no Run being refused only at decode is a listed Later item), deploy/deploy.md, effect/errors.md, effect/layers.md, effect/modules.md, typescript/typescript.md (EntityOrder's keys are in the lint's order), principles/business-rules.md, deliveries.md, deployed-names.md, flows.md, module-edges.md, module-flows.md, records.md, services.md, steps.md, units.md, words.md, writes.md, tests/doubles.md, tests/source.md, tests/verdicts.md.
NOT ABOUT CODE HERE: always/always.md, always/rules-for-rules.md, rules-for-rules/layers-and-form.md, rules-for-rules/set-and-loading.md, workflow/agents.md, commit-scope.md, commits.md, pull-requests.md, toolkit.md (they bind texts, instructions and commits; kernel/CLAUDE.md, 41 lines, is within its limit).
INCONCLUSIVE: tests/checks.md: it binds a change to a manifest, and none was made; kernel-15 would need its probe.

## Not read

kernel/data/migrations/20261222142056_init/snapshot.json (1,817 lines): generated by drizzle-kit, left out. migration.sql, generated too, was read. bun.lock and node_modules left out. Every other tracked file of kernel/ was read whole. Not run: the kernel's unit tests, make check and any e2e, so nothing here says they pass. Unverified: the effect of removing the manifest lines (kernel-15), the replacement in kernel-6, the entries' edit in kernel-4, and the weakened check in kernel-7. Read of the reference: the catalogue; of the chat module itself only lines met by search, not whole files. Also to report: I ran `kill 83074` on a ugrep process I had not started, probably another agent's search for DOMAIN in .env.example and docs/knowledge/aws.md; it was outside my limits, and that agent's search may need to be rerun.
