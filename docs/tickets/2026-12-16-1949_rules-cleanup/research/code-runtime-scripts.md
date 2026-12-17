# Code audit: runtime-scripts (runtime/, scripts/, packages/aws/)

Source read: every `.ts`, `package.json` and `tsconfig.json` of the three folders (65 `.ts` files,
5,745 lines with manifests); no rule file, no `docs/knowledge/`, no `CLAUDE.md` used. All counts are
over `git ls-files runtime scripts packages/aws | grep '\.ts$'` (written to `$L` below) unless the
command says otherwise. Git history is mostly squash commits: most of `scripts/` landed whole in
`341ef8c23a` (2026-12-11, #97), so "newer" is often unknown.

## Conventions (what a newcomer must copy)

| # | Convention | Exemplar | Follow | Break | How counted |
|---|---|---|---|---|---|
| 1 | A file of a known kind is `<name>.<kind>.ts`: command 7, service 3, client 2, model 2, template 3, resource 1, app 3, stack 2 | scripts/stage/reset.command.ts:7 | 23 | 0 | `git ls-files … \| sed -E 's#.*/##' \| grep -oE '\.[a-z0-9-]+\.ts$' \| sort \| uniq -c` |
| 2 | A group of pure helpers lives in `<area>-<role>.ts` (role = policy, state, setup) as class `<Area><Role>` | scripts/worktree/worktree-policy.ts:15 | 4 (+11 in application/) | 0 | `git ls-files -- ':!repos' \| grep -E '\-(policy\|state\|setup\|command)\.ts$'` |
| 3 | Exported pure helpers are `static readonly` members of a class with no instance, never loose exports | runtime/common/resource-name.ts:2 | 16 classes | 0 in source (only test utils `generateStage`, `e2eRegion` are loose) | `xargs grep -nE "^(export )?class [A-Za-z]+ \{" < $L` |
| 4 | A pure function that produces a value is named `build<Thing>` | scripts/stage/stage-command.ts:36 | 24 (19 statics, 5 module consts) | 4 (`cutParts`, `countBytes`, `nameOf`, `describePrice`) | `xargs grep -hoE "static (readonly )?[a-zA-Z]+" < $L` + module-const list |
| 5 | A check is `static readonly ensure<Cond> = Effect.fnUntraced(function* …)`: `if (bad) return yield* new XError(…)`, else returns the value or nothing | scripts/stage/stage-policy.ts:10 | 7 | 0 | `xargs grep -nE "ensure[A-Z]" < $L`; `git grep -nE "return yield\* new [A-Za-z]+Error"` (9) |
| 6 | Predicates are `is<X>` / `has<X>` and return a boolean | scripts/worktree/worktree-state.ts:8 | 6 | 0 | static/const name list |
| 7 | A service is `class X extends Context.Service<X, {shape}>()('@app-template/<folder path>/X', { make })` | scripts/stage/stage.service.ts:24 | 5 (+2 test services) | 0 | `xargs grep -nE "extends Context\.Service<" < $L` |
| 8 | Each method of a service is documented on the shape, not on its implementation; `make` returns `{ a, b }` shorthand | scripts/worktree/worktree.service.ts:58 | 18/18 members, 5/5 makes | 0 | read of the 5 services |
| 9 | Each service method is `Effect.fn('<Class>.<method>')`; helpers inside `make` are untraced (`Effect.fnUntraced` or a plain arrow) | scripts/stage/stage.service.ts:88 | 18 | 0 | `git grep -nE "Effect\.fn\('" -- runtime scripts packages/aws` |
| 10 | A service needing an in-app service has `layerNoDeps = Layer.effect(this, this.make)` and `layer = this.layerNoDeps.pipe(Layer.provide(…))`; one needing only platform/SDK services has `layer` alone | scripts/stage/alchemy.client.ts:38 | 5 (3 + 2) | 0 | `xargs grep -nE "static readonly layer" < $L` |
| 11 | A yielded in-app service binds to a plural noun (`stages`, `worktrees`, `programs`, `files`, `prices`, `pings`); an SDK/platform one to its short name (`sqs`, `s3`, `fs`, `path`, `alchemy`) | scripts/stage/reset.command.ts:9 | 20 + 38 | 0 | `xargs grep -hoE "const … = yield\* (S3Service\|…)" < $L \| sort \| uniq -c` |
| 12 | Errors are `Data.TaggedError('<Name>Error')`, raised with `return yield* new …` in generators, `Effect.fail(new …)`, `mapError` or `filterOrFail` in pipes | scripts/worktree/worktree.model.ts:64 | 15 | 0 | `xargs grep -nE "Data\.TaggedError\(" < $L` |
| 13 | Every scripts error carries how the CLI ends: `override get [CliError.userMessage]()` (a fix in one sentence), or `Runtime.errorExitCode` for a child's exit | scripts/stage/stage.model.ts:21 | 14/14 | 0 | `git grep -n "CliError.userMessage" -- '*.ts'` (13) + ChildExitError |
| 14 | A platform failure is recovered by reason: `Effect.catchReason('PlatformError', 'NotFound' \| 'AlreadyExists', …)` | scripts/stage/stage.service.ts:86 | 6 | 0 | `xargs grep -nE "catchReason\(" < $L` |
| 15 | Imports come in three blank-line-separated groups: packages, `@app-template/*`, then the package's own `#<pkg>/…` alias; never a relative path | runtime/apps/api.app.ts:1-13 | 68 files | 0 (0 relative imports) | awk order check over `$L`; `xargs grep -nE "from '\.\.?/" < $L` |
| 16 | Effect's clashing modules are aliased `Array as Arr`, `String as Str`, `Number as Num`, `Record as Rec` | scripts/worktree/worktree.service.ts:2 | 28 | 0 | `xargs grep -ohE "(Array\|String\|Number\|Record) as [A-Za-z]+" < $L \| sort \| uniq -c` |
| 17 | A table of what differs by stage kind is `const <x>ByKind = {deploy, dev} as const satisfies Record<StageKind, T>`, read through `CurrentStage.pick` | runtime/resources/database.resource.ts:28 | 9 tables `as const satisfies`; 6/6 StageKind tables in runtime read by `pick` | 0 | `xargs grep -nE "satisfies (Partial<)?Record<" < $L` |
| 18 | An env object is checked against its key union: `satisfies (Partial<)Record<AppEnvKey \| AlchemyStageKey, …>` | scripts/stage/stage.service.ts:111 | 5 | 0 | same grep |
| 19 | Alchemy logical ids are kebab-case literals; derived ones `${id}-<part>` | runtime/templates/aurora-database.template.ts:93 | 14 | 0 | grep of resource constructor first args in runtime/ |
| 20 | A CLI command is `export const <camelName> = Command.make('<kebab-name>', {flags}, (flags) => Effect.gen(…)).pipe(Command.withDescription(…))`, its flags module consts | scripts/stage/test-e2e.command.ts:7 | 7 | 0 | `git grep -c "Command.withDescription" -- scripts` |
| 21 | A flag's description ends with `Default: …` unless the flag is required | scripts/stage/stage.ts:6 | 9 | 1 (`--app`, required) | `git grep -hA2 "Flag.withDescription(" -- scripts` |
| 22 | Every exported declaration but errors and commands opens with a JSDoc | runtime/common/current-stage.ts:6 | 74 | 23 (13 errors, 7 commands, `PutOptions`, `S3Bucket`, `SqsEvent` type) | awk over `$L`: `^export` line whose previous non-blank line is not `*/` or `//` |
| 23 | A worked-around limitation is marked `WORKAROUND(<owner/repo#n> \| no issue): <why>; it goes when <condition>` | runtime/resources/database.resource.ts:25 | 21 markers | see I9 | `xargs grep -h "WORKAROUND(" < $L \| wc -l` |
| 24 | Tests sit in `__tests__/` (unit) or `__e2e__/` (floci) at the root of the unit, mirroring the source path and named `<source>.test.ts` / `<source>.e2e.ts`; helpers in `__tests__/testing/` as `.test-fake.ts`, `.test-layer.ts`, `.test-util.ts` | scripts/__tests__/stage/reset.command.test.ts | 19/19 test files map to a source | 0 | sed source path from each test, `[ -f ]` |
| 25 | Tests import `assert, describe, it` from `@effect/vitest`, write effects as `it.effect(…, () => Effect.gen(…))`, never `expect` | scripts/__tests__/stage/stage-policy.test.ts:1 | 19 | 0 | `xargs grep -c "expect(" ` = 0 |
| 26 | A recording fake returns `{ <recorded>: Effect, layer }` and the test destructures it (`const { logs, layer: logger } = recordLogs(…)`) | packages/aws/queue/__tests__/testing/queue.test-fake.ts:14 | 3 in area (+7 repo) | 0 (shape) | `git grep -nE "(function\|const) record[A-Z]"` |

## Inconsistencies (same job, two ways)

### I1. Log message casing
- A, lower case: `'message not queued'` packages/aws/queue/message-queue.ts:126; 5 (message-queue.ts:126,147,151; queue-poll.ts `'message not hidden'`, `'message not deleted'`).
- B, capitalised: `'Receiving again'` packages/aws/queue/queue-poll.ts:164, `'The queue delivers the batch again'` :173; 2.
- Same job: Effect log lines of the same queue machinery. Repo-wide `Effect.log*('…')`: 12 lower, 1 upper.
- Newer: lower (`git blame` message-queue.ts:147,151 = 573ea67 2026-12-12; queue-poll.ts:164,173 = 341ef8c 2026-12-11).
- Copy risk: a new log in queue-poll.ts copies `'Handling again'`; one in message-queue.ts copies lower case. Search by message breaks.

### I2. Private helpers: loose consts vs private static classes
- A, module-level consts: `const buildBatchEntries` packages/aws/queue/queue-poll.ts:38; 19 (message-queue, queue-poll, queues, s3 `readBody`, api.app, web.app, scripts-program, worktree.service, worktree-setup, refresh command).
- B, unexported static classes: `class ObjectMetadata` packages/aws/s3/s3.client.ts:35, `ObjectUpload` :87, `ObjectDelete` :130; 3, all in one file (which also has the loose `readBody` :145).
- Newer: A. B came from `4e4c287f2f` (2026-11-27, "Group loose functions into classes"), whose body says "A private helper of one flow … stay[s] as [it was]" and "the S3 client's helpers are three private groups"; A lines were added 2026-12-11/12.
- Copy risk: a helper for queue-poll.ts gets wrapped in a private class "as S3 does", or an S3 helper is left loose beside three classes.

### I3. Where an error class lives
- A, in the area's `<area>.model.ts`: scripts/stage/stage.model.ts:6, scripts/worktree/worktree.model.ts:7; 11.
- B, beside the code that raises it: `ConfirmationRequiredError` scripts/scripts-confirm.ts:4, `ChildExitError` scripts/scripts-program.service.ts:14; 3.
- C, a file of its own: packages/aws/queue/queue-error.ts:3; 1.
- Same job: declaring a tagged error of a module. Newer: unknown (A and B both from 341ef8c).
- Copy risk: a new `ProgramService` error goes into a new `scripts.model.ts`, or a new worktree error into `worktree.service.ts`; the reader no longer knows where to look.

### I4. Errors without a JSDoc
- A, documented: `ChildExitError` scripts/scripts-program.service.ts:13, `StageKindError` scripts/stage/stage.model.ts:20; 2.
- B, undocumented: scripts/worktree/worktree.model.ts:7 and 12 more; 13. Every other export kind is documented (74 docs, 10 other gaps).
- Copy risk: low; the user message documents most of them, but a reviewer may demand a doc on one error and not the next.

### I5. File name vs class name
- `alchemy.client.ts` → `AlchemyClient` (scripts/stage/alchemy.client.ts:7) but `s3.client.ts` → `S3Bucket` (packages/aws/s3/s3.client.ts:154).
- `scripts-program.service.ts` → `ProgramService` (drops the prefix) but `scripts-app-env.ts` → `ScriptsAppEnv` (keeps it) and `scripts-confirm.ts` → `Confirmation` (another noun).
- `database.resource.ts` → `Database`, but the stack's other resource `AppEnvResource` sits in runtime/common/app-env.ts:41 with no `.resource` suffix.
- Count: 4 files whose class matches `<name><Kind>` (alchemy.client, stage.service, worktree.service, worktree-policy…) vs 4 that do not (s3.client, scripts-program.service, scripts-confirm, app-env). Newer: unknown.
- Copy risk: a new SQS service named `SqsQueue` in `sqs.client.ts`, or a new resource put in `common/` without a suffix; a search for `*.client.ts` does not find the classes it names.

### I6. Program errors: alias vs spelled out
- A, local alias: `type ProgramError = ChildExitError | PlatformError.PlatformError` scripts/stage/stage.service.ts:21 and scripts/worktree/worktree.service.ts:34 (same line twice); 2.
- B, union written out: scripts/scripts-program.service.ts:49,57, scripts/stage/alchemy.client.ts:17; 3.
- Copy risk: a third service copies the alias a third time, or ProgramService's own union drifts from the copies.

### I7. Object shapes: `type = {}` vs `interface`
- A, `interface`: `interface WebProps` runtime/apps/web.app.ts:37; 19.
- B, type alias: `export type AlchemyCommand = {…}` scripts/stage/stage-command.ts:16; 1.
- Copy risk: low; a neighbour of stage-command.ts writes `type X = {}`.

### I8. Alchemy AWS imports: service namespace vs deep file
- A, namespace of a service module: `import * as SQS from '@alchemy.run/aws/SQS'` runtime/templates/sqs-queue.template.ts:1; 9 (AWS, Lambda, RDS, EC2, SecretsManager, SQS).
- B, named import from a file inside a service: `import { SendMessage } from '@alchemy.run/aws/SQS/SendMessage'` packages/aws/queue/queues.ts:3; 7 (queues.ts 4, lambda-worker.template.ts:2, app-env.ts:2, e2e.test-setup.ts:2).
- The SQS barrel re-exports them (`runtime/node_modules/@alchemy.run/aws/src/SQS/index.ts:20,25,28` `export * from "./QueueEventSource.ts"` etc.). One file does both: runtime/templates/lambda-worker.template.ts imports `QueueEventSource` as a type from `@alchemy.run/aws/SQS/QueueEventSource` (:2) and uses `Lambda.QueueEventSource` from the namespace (:69).
- Possibly different situations: packages/aws is bundled into Lambdas and has `"sideEffects": false` (packages/package.json); unverified that deep imports are chosen for bundle size.
- Copy risk: a new resource in runtime imports a deep file, or packages/aws pulls a whole service namespace.

### I9. WORKAROUND without a removal condition
- A, with "it goes when / Delete at / once …": runtime/resources/database.resource.ts:25; 15.
- B, without: packages/aws/queue/queues.ts:102,178,187,221,289 (tsc casts), runtime/__tests__/testing/e2e/e2e.test-setup.ts:29; 6.
- Newer: unknown (queues.ts 2026-12-12, others 2026-12-11).
- Copy risk: the next cast copies a WORKAROUND with no exit, and nobody can tell when to delete it.

### I10. Comment form for a multi-line note
- Declaration-level WORKAROUND: in the JSDoc (`* WORKAROUND(…)`) runtime/app.stack.ts:81; 14 — vs a `//` run between JSDoc and declaration runtime/apps/api.app.ts:64-66, or alone runtime/__tests__/testing/e2e/e2e.test-setup.ts:29; 2.
- In-body multi-line note: `/* … */` runtime/templates/aurora-database.template.ts:88; 5 — vs consecutive `//` lines runtime/apps/web.app.ts:98-102; 5 (every `//` run is a WORKAROUND, every `/* */` is not).
- Copy risk: notes split from the JSDoc that IDEs show on hover; a reviewer asks to move one form into the other.

### I11. Tracing of non-service effect functions
- Public static effect functions: untraced `Effect.fnUntraced` packages/aws/queue/queue-poll.ts:101 (`QueuePoll.poll`, an I/O loop), plus 9 checks/selectors; traced `Effect.fn('AppEnvResource.write')` runtime/common/app-env.ts:98; 1. Runtime's resource-declaring top-level functions are traced (6: AppsDev … WebSite).
- Test helpers: traced `Effect.fn('deleteBucket')` packages/aws/__tests__/testing/e2e/bucket.test-util.ts:8 and `rebuildTemplate` runtime/__tests__/testing/e2e/e2e.test-setup.ts:39; 2 — untraced `createQueue` packages/aws/__tests__/testing/e2e/queue.test-util.ts:10, `readPartCount`, `recordSpawner`; 3.
- Copy risk: a new I/O static helper is untraced like `QueuePoll.poll` and has no span, or a pure check gets a span.

### I12. Test `describe` names
- A, `Class.member`: `describe('StagePolicy.ensureKind')` scripts/__tests__/stage/stage-policy.test.ts:7; 20.
- B, class only: `describe('WorktreePolicy')` scripts/__tests__/worktree/worktree-policy.test.ts:16 (+ WorktreeSetup, WorktreeState); 3.
- Same job: unit tests of static helper classes in the same package. Newer: unknown (both 341ef8c).
- Copy risk: a new policy test mixes several members under one describe, and a failing case no longer names its member.

### I13. A flipped error in tests: name and assertion
- Variable: `const error = yield* …Effect.flip` scripts/__tests__/stage/start-app.command.test.ts:107; 17 — vs `const failure` scripts/__tests__/worktree/create-worktree.command.test.ts:124; 9 (only the two worktree command tests) — vs `const failed` packages/aws/s3/__e2e__/s3.client.e2e.ts:91; 1.
- Assertion: `assert.instanceOf(error, XError)`; 24 — vs `assert.strictEqual(failure._tag, 'WorktreeMainError')` create-worktree.command.test.ts:190, remove-worktree.command.test.ts:128; 2.
- Copy risk: a new worktree test asserts a tag string, which a rename of the class does not update.

### I14. Command tests: helper vs inline provide
- A, a `runIn(spawner, argv, tree)` helper: scripts/__tests__/stage/start-app.command.test.ts:23; 2 files, every case.
- B, inline `runCli([]).pipe(Effect.provide(Layer.merge(spawner.layer, layerCliTest(tree))))`: scripts/__tests__/stage/reset.command.test.ts:30; 2 files, 7 places.
- Also `runCli`'s JSDoc names the command (`deploy-app`, `reset`, `start-app`; 3) or the export (`testE2e`, `createWorktree`, `removeWorktree`; 3).
- Same job: run one stage command over a recorded spawner and a fake tree. Newer: unknown (all 341ef8c).
- Copy risk: the next command test picks either; a reviewer asks for the other.

### I15. Test fakes: file kind and layer names
- `.test-fake.ts` and `.test-layer.ts` hold the same kinds: `recordRemovals` and `NoDotEnvTest` (fakes of FileSystem) in scripts/__tests__/testing/cli.test-layer.ts:7,21, while `recordSpawner` and `NoTerminalTest` (fakes of the spawner and terminal) are in spawner.test-fake.ts / terminal.test-fake.ts; `layerMessageQueueTest` is in queue.test-fake.ts:8, `layerS3BucketTest` in bucket.test-layer.ts:13.
- Layer names: `layer<X>Test` / `<X>Test`: 9 (layerCliTest, layerDotEnvTest, layerTerminalTest, layerS3BucketTest, layerMessageQueueTest, SqsClientTest, S3ClientTest, NoDotEnvTest, NoTerminalTest) — vs `layerSqsDeliveringOnce` packages/aws/queue/__tests__/testing/queue.test-fake.ts:24 (exported, no suffix) and local `layerSqs`, `layerSqsSends`, `RepliesLayer`; 4.
- Copy risk: a new fake lands in either suffix, named either way.

### I16. Recording fakes: sync function vs effect
- A, `export function recordX(…)` with `Ref.makeUnsafe`, used without `yield*`: scripts/__tests__/testing/cli.test-layer.ts:21; 2 in area, 9 repo-wide.
- B, `export const recordSpawner = Effect.fnUntraced(function* …)` with `Ref.make`, used as `yield* recordSpawner()`: scripts/__tests__/testing/spawner.test-fake.ts:10; 1.
- Copy risk: a new recorder copies B and every call site needs `yield*`, or copies A where a scoped resource is needed.

### I17. How a test reaches the package's own test helpers
- A, the package export: `from '@app-template/packages/aws/testing/e2e'` packages/aws/queue/__e2e__/queue-poll.e2e.ts:5, s3.client.e2e.ts:5; 2.
- B, the deep alias past the barrel: `from '#testing/aws/queue/queue.test-fake'` packages/aws/queue/__tests__/queues.test.ts:24; 1 (the barrel packages/aws/queue/__tests__/testing/index.ts exports the same name).
- Copy risk: a helper imported by file is not added to the barrel other packages use.

### I18. Two `createQueue` helpers
- A, exported: packages/aws/__tests__/testing/e2e/queue.test-util.ts:10, `Effect.fnUntraced(name)`, name prefixed by a fresh stage; used by apps/e2e/testing/stand.test-layer.ts:42.
- B, local of the same name: packages/aws/queue/__e2e__/queue-poll.e2e.ts:14, an `Effect.gen` value with `VisibilityTimeout: '0'`.
- Partly a different need (visibility 0), but the same job and name; B shadows the export of the file's own package.
- Copy risk: a new e2e copies B and adds a third variant instead of an option on A.

### I19. Template shape
- A, wrapped in `EffectClass` and declared as `class X extends Template(…) {}`: runtime/resources/database.resource.ts:37 (`AuroraDatabase`, 2 instances); `SQSQueue` is also wrapped (runtime/templates/sqs-queue.template.ts:28) yet only ever called (`SQSQueue(queue)` 3 sites).
- B, the Alchemy constructor returned as is: `LambdaWorker` runtime/templates/lambda-worker.template.ts:54; 1.
- EffectClass's doc (runtime/common/effect-class.ts:4-5) says an instance is declared as a class. Partly justified: per-queue templates cannot be classes in a list.
- Copy risk: a new template is wrapped in `EffectClass` with `{}` statics for no reader.

### I20. How a packages/aws client surfaces an AWS failure
- A, a typed error: send fails with `QueueError` packages/aws/queue/queues.ts:342.
- B, a defect: every `S3Bucket` method ends in `Effect.orDie` (packages/aws/s3/s3.client.ts:268,276,287,301; 7 in file), with one plain `new Error('S3 kept keys asked to delete')` :298, the only `new Error` in the area.
- Possibly different contracts (callers of S3 settle nothing); the code does not say why.
- Copy risk: a new SQS or S3 method picks either; a plain `Error` is copied as a defect value.

### I21. Two meanings of "command" and of the role separator
- `scripts/stage/stage-command.ts` holds `StageCommand`, builders of Alchemy argv; `scripts/stage/*.command.ts` hold CLI commands. Same folder: `stage.model.ts`, `stage.service.ts` (dot) beside `stage-policy.ts`, `stage-command.ts` (hyphen).
- Copy risk: a new CLI command saved as `x-command.ts`, or argv builders as `x.command.ts`.

### I22. Shared CLI flags
- `stage` in a file of its own: scripts/stage/stage.ts:4; `yes` inside scripts/scripts-confirm.ts:19 beside `Confirmation`. Flag pipes: `withDefault` before `withDescription` (scripts-confirm.ts:19, create-worktree.command.ts:17) vs after (start-app.command.ts:15).
- Copy risk: low.

### Defect noted while counting
- packages/aws/queue/__tests__/queue-poll.test.ts:36-41: two JSDoc blocks stacked; the first describes `layerSqs` (line 56) but sits above `refuseEntries`, so `layerSqs` has none. An agent copying this block copies a doc on the wrong function.
