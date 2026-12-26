# L5's pass: `runtime/`

L5's read-only pass (`request.md`, parts 238 and 261), run 2026-12-23 on
`refactor/chat-domain-unions-L4` at `f0ec6f42c6` as a workflow of twelve `researcher`s on
`opus high`; [report.md](report.md) is its gathered report and
[reference.md](reference.md) the reference its readers were held to. Kept as the agents
returned it; the decisions on it are in `lab.md`, not here.

---

## The folder's role

`runtime/` declares things and assembles them. It holds two Alchemy stacks (`app.stack.ts`, `app.e2e.stack.ts`), three Lambda or site composition roots (`apps/`), one resource, three templates and four small files in `common/`. It has no stored model, no life cycle, no use case and no business rule, and `runtime/CLAUDE.md` admits none, so the patterns that need a domain fall away. What chat calls a model is here a resource declaration or a settings record (`AppEnv.written`, owned by the kernel). A variant is the stage's kind, the app's mode or Alchemy's provider mode. A check is a decode of a value Alchemy types too widely. A service is what a Lambda's init takes through a binding. Resource life cycles are Alchemy's, so a move or a guard in the write is the tool's matter. The folder already follows the catalogue closely where it can: every choice by kind or shape is a total table read through `CurrentStage.pick`, outside values are decoded at the edge, and settings are read by the root that knows them. What is left is small: one false statement about Alchemy, two facts copied into files that cannot import them, and form clauses. No wrong behaviour in today's configuration was found or shown. The unit tests pass (`bun --bun vitest run --project unit runtime`: 3 files, 7 tests passed). No stack, floci or deploy was run.

Two forms this folder has that the catalogue lacks. (1) A table row can hold an unread `Config` or a function (`shapeByKind`, `stateByKind`, `databaseOutputByKind` in `app.stack.ts`), so only the chosen row's setting is read. It is the many-case sibling of P26's `Config.flatMap` with `Boolean.match`. (2) `CurrentStage.pick(byKind)` is one selector, and each table stays beside its reader, so no caller computes the kind itself.

## Each pattern here

| pattern | verdict | how |
|---|---|---|
| P1 One variant per case | does not apply | No stored or decoded model lives here. The closed sets (StageKind, AppMode, ProviderMode) select values and are served by P3. The shapes' differing outputs (`app.stack.ts:103,113,139`) are read by people, and no code branches on them. |
| P2 One spread list of columns, SchemaField.Never | does not apply | No stored variants. Tables are the kernel's. |
| P3 Total match over a closed set | applies as it is | Already followed: `stateByKind`, `shapeByKind`, `databaseOutputByKind`, `appsByShape` (`app.stack.ts:22,34,64,149`), `secureCookieByKind` (`api.app.ts:17`), `webByKind` (`web.app.ts:128`), `capacityByMode`, `sslByKind` (`database.resource.ts:17,29`), all `as const satisfies Record<…>`. No default arm and no branch on one case was found. runtime-6 is about which set keys one of the tables. |
| P4 Match an Option or a Result | applies as it is | Followed: `Option.match` over the stage (`e2e.test-setup.ts:82`), `UndefinedOr.map` over the migrations (`aurora-database.template.ts:109`). `Option.getOrNull` at `web.app.ts:62` gives a library the null it takes. |
| P5 A refusing check is a pure Result | does not apply | No check here refuses with a failure a caller settles. The stage's refusal is the scripts' (`StagePolicy.ensureKind`, `scripts/CLAUDE.md`). A missing address is a defect at the edge (P25). The one possible check is runtime-10, Speculative. |
| P6 Check and build apart | does not apply | No check precedes a build here. |
| P7 A move is a typed function | does not apply | A resource's status is Alchemy's life cycle, not the code's own status field. |
| P8 A decision answers a tagged outcome | does not apply | The one decision, which shape to run, is a literal that picks a table row (`app.stack.ts:178-182`). Its outcomes carry no differing data. |
| P9 A maker only where it decides a rule | applies adapted | Here a named function earns its name by a fact others read. `buildPorts`, `buildSecretString` and `buildDatabaseUrl` do. `ResourceName.buildDeadLetter` has one caller in another file: runtime-7. |
| P10 Statics of a group named for its meaning | applies as it is | Followed: `CurrentStage`, `AppEnvResource`, `AuroraMasterUser`. The templates, `EffectClass` and `WebSite` are factories that declare an instance, which `operations-grouped-by-meaning` leaves out. |
| P11 A pure helper in a file named for its subject | applies adapted | `runtime/common/` is a folder named for being shared, already listed in lab.md's Later for the roadmap. Its files are named by subject. runtime-7 takes one name back to its only caller. |
| P12 A constraint lives in its schema | applies adapted | The settings' schemas are the kernel's (`AlchemyStage`, `AppEnv`) and are read here through them. The values declared here are resource props whose types are Alchemy's. The master user's double declaration is known: runtime-11. |
| P13 A copy is derived or compared by a test | applies as it is | Followed for the database URL's key in `.misc/claude/postgres-mcp.sh` (`app-env.test.ts:57-67`). Missing for the port offsets and for the processes' commands: runtime-2, runtime-3. Also the known 60 seconds, runtime-12. |
| P14 Shapes derived from the declaration | applies adapted | The model is a library's props or a resource's output: `type Resources = Effect.Success<typeof Resources>` (`app.stack.ts:55`), `RDS.DBClusterProps[…]`, `WebEnv.schema.mapFields(Struct.pick(…))` (`web.app.ts:92`) are derived. `AppEnvSources` and `LambdaWorkerHandled` are written by hand on purpose, as what a lower file needs of a higher one. |
| P15 A type parameter carries the variant | applies as it is | `CurrentStage.pick<ByKind>`, `AuroraDatabase<Id, RCapacity, RSsl>` and `EffectClass<…, const Statics>` keep the caller's types. |
| P16 The repository holds no rule | does not apply | No stored record. The principle holds already: a template takes `capacity` and `ssl` from its instance, as `runtime/CLAUDE.md` says a template knows no app. |
| P17 A guard in the write | does not apply | No relational write. `.alchemy/app.env` is replaced whole by a rename, with one writer per tree's stage (`packages/config/writer`). |
| P18 Load, decide, act | applies adapted | A stack is declarative: resources come first, then the apps, and the shape is picked before any resource is declared (`app.stack.ts:178-182`). Nothing refuses after a change. What departs is the read of `Path` after other steps: runtime-5. |
| P19 One use case per command | does not apply | No command here. The scripts start the stack. |
| P20 Plumbing sits on its step | applies as it is | Followed in `runAsRequestRoot`, `rebuildTemplate` (the provide as `Effect.fnUntraced`'s further argument) and the layers' pipes. The writer built and provided inside `reconcile` is known: runtime-13. |
| P21 Uninterruptible from a write to its follow-up | applies adapted | The write with a follow-up is the e2e template's CREATE, migrate, mark (`e2e.test-setup.ts:52-60`). An interrupt or a failure between them is the roadmap's open line at 1038. `runAsRequestRoot` uses `Effect.interruptible` on purpose, as `toHandled` masks interrupts. The rule's Subject is a status write, so it names neither. |
| P22 Started work always ends | does not apply | No stored mark of work under way. A worker's margin (`lambda-worker.template.ts:64-65`) only gives the module's own tail its time. |
| P23 A failure settled once, by tag | applies as it is | A missing address is a defect by `Effect.orDie` where it is read. The one ignored cause (`api.app.ts:54`) says in its doc that the logger inside has logged it. |
| P24 The error's class tells where it goes | does not apply | The folder declares no error. |
| P25 An outside answer decoded at the edge | applies as it is | The outside answer is what Alchemy learns at a deploy. `ApiUrl`, `ClusterEndpoint` and `ClusterPort` are local schemas, decoded once where read. Only a marker is missing: runtime-4. The repeated spelling is known: runtime-13. |
| P26 A setting is a unit of its own | applies adapted | This is the root that receives settings. `APP_MODE`, `PORT_BASE` and `DOMAIN` are read through `AlchemyStage.config`, each only in the row or shape that needs it. The memory sizes and the 60 seconds are nobody's per-stage value, so they stay constants. |
| P27 A service only for what the context gives | applies as it is | The folder declares no service. The Lambda layers are constants because a part may not import upward into `runtime/`. `CurrentStage.pick` leaves `Stage` open, which Alchemy provides. |
| P28 One unit per actor and aggregate | does not apply | No actor and no aggregate. |
| P29 Names tell the act in the reader's words | applies adapted | The reader's words are Alchemy's: declare, provider, reconcile. `AppEnvResource.write` declares: runtime-8. |
| P30 A rule tested once as a value | applies adapted | The pure values with a rule (the secret's JSON, the URL, the ports, the pick) have their cases. Wiring rightly has none. One case holds two acts: runtime-9. |

## Findings kept after the second reading: 14


### runtime-1 — rule, strict

**Where:** runtime/app.stack.ts:30-33

**Cites:** library-facts-from-the-pinned-version (strict); comment-says-why (form)

**Now:** The doc of `shapeByKind` says: "The shape by the stage's kind, not by dev mode: `drift`, which the scripts run before `dev`, plans a floci stage outside it, and must plan the shape `dev` runs." At the pinned Alchemy, `drift` never runs the stack's program: it reads the state, the providers and the state store, and repairs from the stored props. So it plans no shape and never reads `shapeByKind`.

**Becomes:** The doc gives the reason that holds: "A deploy's stage runs its own shape whatever `APP_MODE` holds; a tree's stage runs the shape its mode names." The code stays. The comment at `app.stack.ts:166-169` on the state store stays too, because `destroy` and `drift` do build the state layer. The same false reason stands outside this folder: `scripts/stage/stage-command.ts:32-34`, `scripts/stage/stage.model.ts:6`, `scripts/CLAUDE.md:33-34`, `docs/knowledge/tooling.md:275-277`. Whether `buildStart` still needs to hand `APP_MODE` to `drift` is a question for the scripts' reader.

**Changes behaviour:** no

**Size:** runtime: 1 file, 4 lines; with the other texts 5 files, about 12 lines; no test

**Known:** new

**Evidence:** read: `repos/alchemy/packages/alchemy/src/Alchemist/Drift.ts` (`scan`: "Drift reads state and providers only, so the stack's program never runs", over `buildWithoutProgram`) and `Alchemist/Operations.ts:123-148`. shown: `grep -c` finds that sentence in both installed copies, each at version 2.0.0-beta.88. `alchemy drift` itself was not run.

**Second reader:** confirmed

**What is true:** The doc's reason is false at the pin: `drift` never runs the stack's program, so it never reads `shapeByKind` or APP_MODE. The proposed text is true, and keeping the state-store comment at app.stack.ts:166-169 is right, as drift and destroy do build the state layer. The finding's list of other places with the same false reason is short by two: docs/knowledge/aws.md:147 (`drift --repair` 'in the same MODE') and, more weakly, docs/knowledge/tooling.md:167. scripts/stage/stage-command.ts:32-34, stage.model.ts:6, scripts/CLAUDE.md:33 and tooling.md:275-277 do say it. No behaviour changes.


### runtime-2 — rule, strict

**Where:** runtime/common/app-env.ts:88-93 (copy at Makefile:122,125)

**Cites:** one-source-per-fact (strict); pattern P13

**Now:** `buildPorts` gives `apiInspector: base + 2` and `workersInspector: base + 3`. The Makefile writes the same offsets again (`INSPECT_PORT=$$(( $(TREE_PORT_BASE) + 2 ))`, `+ 3`) and names `AppEnvResource.buildPorts` as their source. No test compares them. If one changes alone, `make api-dev` listens on another port than `make app-start`, and may take a port another process of the tree uses.

**Becomes:**

The Makefile cannot import, so a test compares the text, as `app-env.test.ts:57-67` does for the shell script:
```ts
const ports = AppEnvResource.buildPorts(0)
assert.include(text, `$(TREE_PORT_BASE) + ${ports.apiInspector}`)
assert.include(text, `$(TREE_PORT_BASE) + ${ports.workersInspector}`)
```
written as two rows of `it.effect.each`, one per target.

**Changes behaviour:** no

**Size:** 1 test file, about 15 lines; no source

**Known:** new to the Later lists; the rules-cleanup lab saw it and did not raise it (`docs/tickets/2026-12-16-1949_rules-cleanup/research/tier-r4-b-verify.md`, 'Considered and not raised', Unit 18)

**Evidence:** read: both files. shown: `git grep -n "TREE_PORT_BASE\|api\.main\.ts\|workers\.main\.ts" -- '*.test.ts' '*.e2e.ts' apps scripts runtime` finds no test.

**Second reader:** partly

**What is true:** The finding holds: Makefile:122,125 copy `+ 2` and `+ 3`, the Makefile cannot import, and no test compares them, which `one-source-per-fact` asks for such a copy. The test as sketched is too weak: two `assert.include(text, '$(TREE_PORT_BASE) + N')` pass if the two offsets are swapped between the targets, and they do not tie an offset to its target. Each row must match its target's line, for example `cd apps/api && ... + ${ports.apiInspector} ))`. The help texts at Makefile:121,124, README.md:85-86 and tooling.md repeat the numbers too and stay uncompared.


### runtime-3 — rule, strict

**Where:** runtime/app.stack.ts:88-100 (copies at apps/api/package.json:14, apps/workers/package.json:14)

**Cites:** one-source-per-fact (strict); pattern P13

**Now:** The stack writes `bun --env-file=../../.env --watch --inspect=localhost:<port>/api api.main.ts`, and each app's `dev` script writes the same command with `.alchemy/app.env` added and `INSPECT_PORT` for the port. The entry's file, the inspector's path (`/api`, `/workers`) and the root `.env` path are held twice. A changed inspector path in one makes a debugger's address differ between `make app-start` and `make api-dev`.

**Becomes:**

A (recommended, no behaviour changed): a test reads the two `package.json` files and checks that each `dev` script holds the entry and the inspector path the stack uses, both taken from one exported constant of `app.stack.ts` or a small file beside it.
B: the stack runs the script itself, `command: 'bun run dev'` with `env: { ...env, INSPECT_PORT }`. One definition is left, but an extra `bun run` process sits between Alchemy and the app, and the process also loads `.alchemy/app.env`. How a stop and a save behave through it was not checked.

**Changes behaviour:** A: no. B: yes, the process tree and the files a dev process loads

**Size:** A: 1 or 2 source files and 1 test file, about 25 lines. B: 1 file, about 10 lines

**Known:** new

**Evidence:** read: the three files; no test names the entries (the search of runtime-2). shown for B: `X=proc bun --env-file=a.env e.ts`, with `X=file` in `a.env`, prints `proc`, so the stack's values would win.

**Second reader:** partly

**What is true:** The duplication is real: the entry file, the inspector path (`/api`, `/workers`) and `../../.env` are written in app.stack.ts:88-98 and in both apps' `dev` scripts, with no comparing test, and README.md:79 presents one address for both ways of starting. A package.json script cannot import the source, so option A (a comparing test) is what the rule asks. The harm is limited to a developer's debugger address; nothing goes wrong in a run. The commands as wholes are not copies: they differ on purpose in the second --env-file and in where the port comes from, so only the entry, the path and the root env path should be compared. Option B is possible in principle, but how it behaves on a stop or a save is unchecked, so it is not a sound proposal yet. 'A: no behaviour change, B: yes' is right.


### runtime-4 — rule, form

**Where:** runtime/templates/aurora-database.template.ts:12-19,129,131; runtime/common/app-env.ts:123-125

**Cites:** comment-says-why (the workaround's marker)

**Now:**

Comments on code that works around a tool's limit lack the marker:
- `ClusterEndpoint` and `ClusterPort` are decoded because Alchemy types them optional. The same reason at `app.stack.ts:132` does carry `WORKAROUND(no issue)`.
- Line 129: "Postgres 18 needs its parameter group's family named, or floci starts its default 16."
- Line 131: Aurora's own `secretString` takes no output.
- `app-env.ts:123`: a long fake secret, because the redactor of Alchemy's `Command` would cut a short word out of the output.
The project finds its workarounds by `git grep "WORKAROUND("`, so these are missed at the release that ends their reason.

**Becomes:** Each opens with `WORKAROUND(no issue):` and says when it goes, for example: "WORKAROUND(no issue): Alchemy types a cluster's host `string | undefined` though it is set once the cluster is available; decoded, so a deploy that got none dies naming it. The decode goes when the type follows." The roadmap's table of workarounds then gains these rows.

**Changes behaviour:** no

**Size:** 2 files, about 12 lines of comments; 1 doc table, up to 4 rows

**Known:** new (the roadmap's table, line 488, lists `apiUrl` alone)

**Evidence:** read: `repos/alchemy/packages/aws/src/RDS/DBCluster.ts:248` (`endpoint: string | undefined`) and `RDS/Aurora.ts` (`secretString?: Redacted.Redacted<string>`, no `Input`). The floci default and the redactor's behaviour were not checked.

**Second reader:** partly

**What is true:** Clear for ClusterEndpoint and ClusterPort: Alchemy types both `| undefined`, the code decodes them for the same reason as `apiUrl` at app.stack.ts:132, which carries `WORKAROUND(no issue)`, and the rule covers a doc comment. Reasonable for the parameter group's family (line 129) and the long fake secret (app-env.ts:123), whose comments each name a tool's limit. Weak for line 131: a separate Secret handed over as `secret.resource` is Alchemy's own documented option and the project's stated design (runtime/CLAUDE.md, 'a SecretsManager.Secret the cluster takes whole'), so whether that is a workaround is a judgement. No behaviour changes.


### runtime-5 — rule, form

**Where:** runtime/app.stack.ts:86-87; runtime/apps/web.app.ts:57-59,107-108; runtime/common/app-env.ts:106-109

**Cites:** effect-generator-form

**Now:**

`Path.Path` is taken from the context after other steps ran:
```ts
const { env, ports, apiUrl, path } = yield* AppEnvResource.write(resources)
const { resolve } = yield* Path.Path
```
In the other three places it follows a `Config` read.

**Becomes:**

```ts
const { resolve } = yield* Path.Path
const { env, ports, apiUrl, path } = yield* AppEnvResource.write(resources)
```
and likewise in `WebDeploy`, `WebDev` and `AppEnvResource.write`: services first, then settings.

**Changes behaviour:** no

**Size:** 3 files, 4 lines moved; no test

**Known:** new

**Evidence:** read

**Second reader:** confirmed

**What is true:** `Path.Path` is a service read after other statements in all four places, against the clause 'at the top of the generator that uses it, before any other statement'. In app-env.ts it follows a Config read and `dotAlchemyDirectory`; in web.app.ts it follows a Config read. The moves compile in principle and change nothing at run time. It is a form clause, and the four places agree with each other, so a review of one change would raise nothing here; it counts because L5 reads every clause from its text.


### runtime-6 — pattern, Speculative

**Where:** runtime/resources/database.resource.ts:17-20,39

**Cites:** P3 with one-concept-one-form (form)

**Now:** The database's capacity is picked by Alchemy's provider mode (`live`, `local`), while its certificate check, the cookie, the state store, the outputs and the web are picked by the stage's kind. Both sets answer one question here: AWS or floci. They agree under every `make` target. They part only under a bare command: `alchemy deploy` on a tree's stage name would make a live cluster with the capacity of a deploy, and the unchecked certificate and full URL output of a tree's stage.

**Becomes:**

```ts
const capacityByKind = {
  deploy: { MaxCapacity: 4, MinCapacity: 0, SecondsUntilAutoPause: 300 },
  dev: { MaxCapacity: 4, MinCapacity: 0.5 },
} as const satisfies Record<StageKind, …>
capacity: CurrentStage.pick(capacityByKind)
```
This removes the only use of `defaultProviderMode`. It does not make the bare command safe, so the gain is one word for one question. `minimal-inside-each-unit` leaves the pick to the owner.

**Changes behaviour:** no under the make targets; yes for a bare `alchemy` command whose mode and stage name disagree

**Size:** 1 file, about 8 lines; one clause of docs/knowledge/architecture.md:346

**Known:** new

**Evidence:** read: `repos/alchemy/packages/alchemy/src/ProviderMode.ts` (`defaultProviderMode`), `kernel/config/config-stage.ts` (`buildKind`). Not run.

**Second reader:** partly

**What is true:** The facts hold: capacity is picked by provider mode, everything else by the stage's kind, and the two agree under every make target. `becomes` compiles. The argument for it does not hold. `one-concept-one-form` has as its Subject a new name or signature, not accepted code. And the two keys are not quite one question: capacity follows where the cluster is really created. In the one case where they part, a bare `alchemy deploy` on a tree's stage name, today's code gives the live cluster the auto-pausing capacity (MinCapacity 0), while the change would give a real AWS cluster 0.5 ACU always awake, so that case gets slightly worse. It is a uniformity change for the owner to weigh, not the removal of a harm.


### runtime-7 — rule, form

**Where:** runtime/common/resource-name.ts:4-7

**Cites:** step-used-once-stays-in-its-flow; pattern P9

**Now:** `ResourceName.buildDeadLetter` has one caller, `templates/sqs-queue.template.ts:22`, in another file. The class exists for that one line, and its name says it builds a dead letter where it builds a queue's name. The import also gives a template the file that holds the app's own `projectName`, though a template knows no app.

**Becomes:** An unexported line in the template: `const deadLetter = yield* SQS.Queue(`${queueName}-dlq`, {})`, with the doc's mention dropped. `resource-name.ts` keeps `projectName`, which both stacks read. The logical id must stay exactly `<queue>-dlq`, as a changed one replaces the queue with its messages. The fold is the owner's to accept (`minimal-inside-each-unit`).

**Changes behaviour:** no, while the id's text stays the same

**Size:** 2 files, about 8 lines; no test

**Known:** new

**Evidence:** shown: `git grep -n "ResourceName\|buildDeadLetter" -- '*.ts' '*.md' ':!repos' ':!docs/tickets'` lists only `resource-name.ts` and `sqs-queue.template.ts`

**Second reader:** confirmed

**What is true:** `ResourceName.buildDeadLetter` has one caller, in another file, and the class holds only it, so by `step-used-once-stays-in-its-flow` the step belongs in the template. The fold compiles, and the logical id stays `<queue>-dlq`. It needs the owner's word under `minimal-inside-each-unit`, as the finding says. The side argument about the name is weaker: read whole, `ResourceName.buildDeadLetter` does say it builds a resource's name.


### runtime-8 — rule, form

**Where:** runtime/common/app-env.ts:102-142

**Cites:** name-and-body-say-one-thing; one-concept-one-form; pattern P29

**Now:** `AppEnvResource.write` writes nothing: its own doc opens with "Declares the `File`". The write happens later, in `provider`'s `reconcile`. It also returns the ports and the api's address, which its callers take from it.

**Becomes:** `AppEnvResource.declare(resources)`, with a doc that says it returns the record, its path and the addresses the record holds. The verb `declare` is the one the docs of this folder already use for a resource.

**Changes behaviour:** the tracing span's name changes (`AppEnvResource.write`); nothing else

**Size:** 2 source files, about 5 lines; docs/knowledge/architecture.md:348

**Known:** new

**Evidence:** read

**Second reader:** confirmed

**What is true:** `AppEnvResource.write` declares the resource and returns the record, the ports, the api's address and the path; the file is written later, in the provider's `reconcile`. Its own doc opens with 'Declares the `File`'. `declare` is legal as a static's name, and only the span's name changes. It is a form matter (the strict half of the rule is about hidden writes, the opposite case). The docs to change are more than the finding lists: docs/knowledge/architecture.md:345, 348 and 389-391, and docs/knowledge/tooling.md:394.


### runtime-9 — rule, form

**Where:** runtime/__tests__/common/app-env.test.ts:18-55

**Cites:** case-reads-whole

**Now:** One case makes two acts, `stack.deploy(…)` and `stack.destroy()`, and checks both. Its title names only the first. A file left behind by a destroy fails under a name about reading values back.

**Becomes:** Two cases of `describe('AppEnvResource.File')`: the first deploys and checks the values, the mode and the header; the second deploys as its setup, destroys as its act, and checks that the file is gone.

**Changes behaviour:** no

**Size:** 1 test file, about 20 lines

**Known:** new

**Evidence:** read; shown: the suite passes today (7 tests)

**Second reader:** confirmed

**What is true:** The case makes two acts (deploy, then destroy) and checks both, while its title names only the first; `case-reads-whole` asks for one act. The split is sound: a deploy may be the setup of the destroy case, and the first case needs no destroy of its own, as `test.provider` always tears the scratch stack down. Form only.


### runtime-11 — rule, strict

**Where:** runtime/templates/aurora-database.template.ts:25-44

**Cites:** one-source-per-fact (strict); pattern P12, P14

**Now:** The master user is declared twice, an interface and a schema that differ in the password's wrapper, and `buildSecretString` copies both fields by hand.

**Becomes:** As the roadmap says: one schema whose password is `Schema.RedactedFromValue(Schema.String)`, its type taken from it, and `buildSecretString` one encode of it. The secret's JSON keeps its two keys, which `RDS.Connect` reads; the existing test compares them.

**Changes behaviour:** no, while the JSON stays `{ password, username }`

**Size:** 1 file, about 15 lines; the test stands

**Known:** already listed: roadmap.md:724, 'the master user is declared twice'

**Evidence:** read. `Schema.RedactedFromValue` is the roadmap's name and was not checked in `repos/effect` in this pass.

**Second reader:** confirmed

**What is true:** The master user is declared twice and `buildSecretString` copies the fields by hand. The roadmap's way out works: `Schema.RedactedFromValue` exists at the pin, one encode gives the same two-key JSON, and the types check. Already listed, so nothing new.


### runtime-12 — rule, strict

**Where:** runtime/apps/api.app.ts:78 and runtime/apps/web.app.ts:41

**Cites:** one-source-per-fact (strict); pattern P13

**Now:** The api's deadline of 60 seconds is written in both files. Two details the roadmap's entry lacks: (1) Alchemy sets Lambda's own timeout to `timeout` plus a default margin of 1 second, so the Lambda may run to 61 s while the edge waits 60, against the comment "as long as the api's Lambda may run"; (2) Alchemy types a route's `origin` as `Record<string, any>`, so a misspelt `readTimeout` compiles and the edge silently waits its default 20 s.

**Becomes:** One value read by both, as the roadmap proposes. Its name and type would also cover (2), for example `const apiDeadline = Duration.seconds(60)` with `readTimeout: Duration.toSeconds(apiDeadline)`. Whether the edge should wait the margin too is a separate question of behaviour.

**Changes behaviour:** no for the single value; yes if the edge's wait is raised

**Size:** 2 or 3 files, about 8 lines; no test

**Known:** already listed: roadmap.md:728, 'the api's deadline, 60 seconds, is written in both'; the two details are new

**Evidence:** read: `repos/alchemy/packages/aws/src/Lambda/InvocationDeadline.ts:35`, `Website/shared.ts:339,358`, `Website/cfcode.ts:237`, `Website/Router.ts:279`. Not run on AWS.

**Second reader:** partly

**What is true:** The double 60 is real and already on the roadmap (728), and one shared value is sound. Detail 1 holds as configuration: with no `timeoutMargin` the api's Lambda timeout is 61 s. But the handler itself is interrupted at 60 s, and the extra second is for finalizers and the telemetry flush, so the web's comment is wrong only in that second. Detail 2 holds halfway: `origin` is `Record<string, any>`, so a misspelt key compiles and is passed on as written, and the placeholder origin's read timeout is 20 s. That CloudFront then silently waits 20 s, rather than refusing the unknown key, is not shown.


### runtime-13 — rule, form

**Where:** runtime/app.stack.ts:130,134; runtime/templates/aurora-database.template.ts:142-151; runtime/common/app-env.ts:69-78; runtime/__tests__/testing/e2e/e2e.test-setup.ts:43-63; runtime/apps/web.app.ts:27-34

**Cites:** effect-module-for-the-shape; one-source-per-fact; patterns P11, P20, P21, P25

**Now:**

The other known items of this folder, met again and unchanged:
- `Effect.all(workerFunctions)` over a list mapped to effects;
- three decodes spelt alike, each ending in `Effect.orDie`;
- the writer built and provided inside `reconcile`, as in the scripts;
- a rebuild of the e2e template stopped halfway blocks later runs;
- `buildWebMemo` leaves out `packages/schema`;
- the folder `runtime/common/` is named for being shared.

**Becomes:** As each entry says. No new way out was found in this pass.

**Changes behaviour:** `buildWebMemo`: yes, a deploy would rebuild the web after a change in `packages/schema` alone. The rest: no

**Size:** each 1 or 2 files, under 15 lines

**Known:** already listed: roadmap.md:717 (buildWebMemo), 1038 (e2e template), 1167 (`Effect.all`), 1173 (`ConfigWriter` callers), 1176 (three decodes); lab.md Later, 'Folders named for being shared stay'

**Evidence:** read

**Second reader:** confirmed

**What is true:** Each of the six items is in the code as described and already listed, so this adds nothing to do. `buildWebMemo` is the only one that changes a deploy, as the finding says. The roadmap leaves open whether `Output`-typed results allow `Effect.forEach` in place of `Effect.all(workerFunctions)`, and I did not check it either.


### runtime-14 — rule, form

**Where:** runtime/app.stack.ts:68

**Cites:** callback-is-a-lambda

**Now:** `url: url.pipe(Output.map(Redacted.value))` passes a library's function by its name to a combinator.

**Becomes:** `url: url.pipe(Output.map((secret) => Redacted.value(secret)))`, as `kernel/config/app-env.ts` writes the same step.

**Changes behaviour:** no

**Size:** 1 file, 1 line

**Known:** new

**Evidence:** shown: `git grep -n "Redacted.value)" -- '*.ts' ':!repos'` finds this as the one place that passes it by name

**Second reader:** confirmed

**What is true:** `Output.map(Redacted.value)` passes a declared function by its name to a combinator, which `callback-is-a-lambda` asks to be a lambda at the call; the clause names 'any other combinator', so Alchemy's `Output.map` is covered. `Redacted.value` takes one parameter, so this is the form half with no wrong value today. The lambda compiles and matches kernel/config/app-env.ts.


### runtime-15 — rule, form

**Where:** runtime/templates/aurora-database.template.ts:21,24; runtime/apps/web.app.ts:127; runtime/app.stack.ts:148

**Cites:** comment-says-why

**Now:** Docs that only restate the name and the type: "The name of a cluster's master user." over `masterUsername`, "A cluster's master user." over `MasterUser`, "The web's site by the stage's kind." over `webByKind`, "The apps by the shape the stage runs." over `appsByShape`.

**Becomes:** The four lines go.

**Changes behaviour:** no

**Size:** 3 files, 4 lines

**Known:** new

**Evidence:** read

**Second reader:** confirmed

**What is true:** The four one-line docs add nothing beyond the name and the type (`masterUsername`, `MasterUser`, `webByKind`, `appsByShape`), and the rule gives a declaration a doc only where it has something more to say. Removing them is sound and form only. If runtime-11 is done, the doc at line 24 goes with the interface, so the two overlap.


## Findings refuted by the second reading: 1


### runtime-10 — pattern, Speculative

**Where:** runtime/templates/lambda-worker.template.ts:64

**Cites:** P5 and P12 (a value's bound); pulls against behaviour-only-as-asked (strict)

**Now:** `timeout: Duration.subtract(handled.queue.visibilityTimeout, Duration.minutes(1))` has no lower bound. A queue declared with a visibility of a minute or less gets a timeout of 0, and Alchemy then interrupts each handling at once, so its messages end in the dead-letter queue. The queues today take 15 and 2 minutes, so no wrong outcome exists now.

**Becomes:** Either nothing until a queue needs a short visibility, or a bound on the queue's own declaration (`MessageQueue.Class` in `packages/aws/queue`), where every host would meet it. A check in this template alone would be behaviour nobody asked for.

**Changes behaviour:** yes if a bound is added: such a queue would be refused as it is declared

**Size:** 1 source file and 1 test file, about 15 lines, in packages/aws rather than here

**Known:** new

**Evidence:** shown: a probe over the vendored `Duration` with the formula of `repos/alchemy/packages/aws/src/Lambda/InvocationDeadline.ts` gave: 15 min → 840000 ms, 2 min → 60000 ms, 1 min → 0 ms, 0.5 min → 0 ms. The interrupt at 0 ms is read, not run.

**Second reader:** refuted

**What is true:** The timeout does become 0 for a visibility of a minute or less, but Alchemy does not then interrupt each handling at once. With a timeout of 0 and the 10 s margin, Lambda is configured with 10 s and a grace of 10 s, so the budget is 0 or less and `withInvocationDeadline` runs the handler unguarded. A handling that ends within Lambda's 10 s succeeds; a longer one is killed by Lambda itself without the clean interrupt. So messages do not all end in the dead-letter queue. What is left is that such a queue would silently get a 10 s hard limit with no clean interrupt. No queue has such a visibility today (15 and 2 minutes), and adding a check now is behaviour nobody asked for, so nothing is to be done.


## Rules read

`make review-rules` over the tracked files of `runtime/` listed 43 rule files. All were read whole; the always and workflow ones came loaded with the session.
- always/always.md: runtime-1. always/rules-for-rules.md: none (used for how to read the tiers).
- deploy/deploy.md: none. The Lambdas' inits take the database and the queues through bindings; the settings read by `Config` at the plan are the operator's or the owner's, which the rule leaves out.
- effect/errors.md: none (no error class here). effect/functions.md: runtime-5, runtime-14. effect/layers.md: none. effect/modules.md: runtime-13 (known). effect/schemas.md: none beyond the known runtime-11.
- principles/arguments.md, business-rules.md, deliveries.md, flows.md, module-edges.md, module-flows.md, modules.md, records.md, writes.md: none. They bind modules, models or stored records, and `runtime/` holds none; lab.md's Later already leaves the scope of such files to L5.
- principles/choices.md: none. comments.md: runtime-1, runtime-4, runtime-15. deployed-names.md: none (its limit is noted in runtime-7). failures.md, functions.md: none. imports.md: none in `runtime/`; seen beside it, the kernel publishes `migrationsFolder` by two entries, `/data` and `/data/migrations`, and `runtime/` reads one of each, which is the kernel's item. names.md: none. services.md: none. simplicity.md: runtime-2, runtime-3, runtime-11, runtime-12. steps.md: runtime-7. units.md: none. words.md: runtime-8 (runtime-6 leans on it).
- typescript/typescript.md: none.
- tests/backend.md, checks.md, doubles.md, effect.md, source.md, verdicts.md: none. tests/cases.md: runtime-9. Inconclusive on one point: the record `AppEnvResource.write` builds (each queue's URL by its name) has no case of its own, and `test-checks-a-requirement` may read it as wiring, which takes none.
- rules-for-rules/layers-and-form.md, set-and-loading.md and workflow/toolkit.md load through `runtime/CLAUDE.md`: none found in it (45 lines).
- workflow/agents.md, commit-scope.md, commits.md, pull-requests.md: none (no commit or PR in this pass).

## Not read

None: all 19 tracked files of `runtime/` were read whole, `CLAUDE.md`, `package.json` and `tsconfig.json` included. The folder tracks no generated file and no lock file; `node_modules` was left out. Not verified: anything that needs a run of Alchemy, floci or AWS (those commands were barred), so the behaviour of `drift`, of the edge's timeout and of a zero Lambda timeout is read from the pinned source. Also not checked: why `package.json` lists `@app-template/application`, `@distilled.cloud/aws`, `@alchemy.run/sql`, `pg` and `@alchemy.run/frontend-frameworks`, which no file here imports. Two of them, `pg` and `@alchemy.run/frontend-frameworks`, are optional peers of `@alchemy.run/aws`; the reason for the others was not found, so no finding is raised.
