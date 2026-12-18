# Alignment: where the code changes to meet effect.md and typescript.md

Lab `rules-cleanup`, L1 final pass, 2026-12-17. Tree `/Users/v/lab/app-template` at `fc554c4f7a`,
read only. Each section names the clause the code breaks, the command that found the places and
its count. The scan scripts sit in
`/private/tmp/claude-501/-Users-v-lab-app-template/fdc580cc-5787-4dd9-9de2-8a80f7443a2b/scratchpad/audit/et-tools/`
(outside the tree; each takes the tree as its argument; `et-tools/` below is that folder). They
read text, not types: a call split across lines in an unusual way may be missed, and each hit was
read at its line before it was listed.

Totals: 111 places. By rule: effect-function-form 33, callback-is-a-lambda 27,
effect-module-for-the-shape 27 (17 of them `discard`), layers-are-statics-of-their-service 6,
static-calls-static-by-class-name 6, absence-spelled-by-its-kind 4, operations-grouped-by-meaning
4, service-key-is-unique-by-its-path 2, effect-generator-form 2.

## effect-module-for-the-shape (form): `Effect.forEach` whose results are not read, with no `{ discard: true }` (restored)

Command: `python3 -I et-tools/foreach.py /Users/v/lab/app-template` (every `Effect.forEach(`, its
call balanced to its closing paren; "statement" = a line that is only `yield* Effect.forEach(…)`,
its result unread) → 42 calls; 23 statements, 6 with `discard: true`, 17 without. No call outside
a statement drops its result. 17 places, each → add `{ discard: true }`:

| rule | `path:line` | what the code changes to |
|---|---|---|
| effect-module-for-the-shape | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:112` | `{ discard: true }` |
| effect-module-for-the-shape | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:155` | `{ discard: true }` |
| effect-module-for-the-shape | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:156` | `{ discard: true }` |
| effect-module-for-the-shape | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:175` | `{ discard: true }` |
| effect-module-for-the-shape | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:197` | `{ discard: true }` |
| effect-module-for-the-shape | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:219` | `{ discard: true }` |
| effect-module-for-the-shape | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:220` | `{ discard: true }` |
| effect-module-for-the-shape | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:241` | `{ discard: true }` |
| effect-module-for-the-shape | `application/core/chat/__e2e__/data/message.repository.e2e.ts:99` | `{ discard: true }` |
| effect-module-for-the-shape | `application/core/chat/__e2e__/data/message.repository.e2e.ts:123` | `{ discard: true }` |
| effect-module-for-the-shape | `application/core/chat/__e2e__/data/message.repository.e2e.ts:199` | `{ discard: true }` |
| effect-module-for-the-shape | `application/supporting/usage/__e2e__/data/llm-usage.repository.e2e.ts:125` | `{ discard: true }` |
| effect-module-for-the-shape | `application/supporting/usage/__e2e__/data/llm-usage.repository.e2e.ts:149` | `{ discard: true }` |
| effect-module-for-the-shape | `application/supporting/usage/__e2e__/data/llm-usage.repository.e2e.ts:202` | `{ discard: true }` |
| effect-module-for-the-shape | `apps/api/__tests__/chat/chat.handler.test.ts:382` | `{ discard: true }` |
| effect-module-for-the-shape | `scripts/llm-price/refresh-llm-price.command.ts:32` | `{ discard: true }` |
| effect-module-for-the-shape | `scripts/llm-price/refresh-llm-price.command.ts:33` | `{ discard: true }` |

## effect-module-for-the-shape (form): the other clauses

| rule | `path:line` | what the code changes to |
|---|---|---|
| effect-module-for-the-shape (`filterOrFail` over a named predicate, restored) | `application/core/chat/adapters/chat-assistant.llm.ts:160` | the inline `pipe(summary, Str.trim, Str.isNonEmpty)` becomes a named predicate called in the lambda; the module already names one, `MessageText.isBlank` (`application/core/chat/domain/message/message.util.ts:16`): `(summary) => !MessageText.isBlank(summary)` |
| effect-module-for-the-shape (`Types.Simplify` on a named alias, restored) | `application/supporting/usage/data/llm-usage.entity.ts:11` | `LlmUsageEntityFilter = Types.Simplify<Omit<…> & { … }>` |
| effect-module-for-the-shape (a global function the module repeats) | `application/core/chat/domain/chat/chat-context-tokenizer.ts:68` | `Math.min(index, last)` → `Num.min(index, last)` |
| effect-module-for-the-shape (same) | `packages/schema/schema-row-codec.ts:48` | `Object.keys(model.update.fields)` → `Struct.keys(model.update.fields)` |
| effect-module-for-the-shape (same) | `scripts/__tests__/testing/spawner.test-fake.ts:24` | `Object.entries(…)` → `Record.toEntries(…)` |
| effect-module-for-the-shape (a predicate of one value made of two) | `kernel/data/data-where.ts:33-35` | `isWhereRange` → `Predicate.and` over `Predicate.isObject` and a `Predicate.or` of the two `hasProperty` tests, each called in a lambda |
| effect-module-for-the-shape (an effect per element) | `apps/e2e/testing/stand.test-layer.ts:40` | `Effect.all(AppQueues.queues.map(f))` → `Effect.forEach(AppQueues.queues.classes, f)` |
| effect-module-for-the-shape (same) | `runtime/app.stack.ts:41` | same change |
| effect-module-for-the-shape (same) | `apps/workers/workers.main.ts:20` | `Effect.all(AppQueues.map(f), { concurrency, discard })` → `Effect.forEach` over the list's handled entries with the same options; the queue list exposes them only through its own `map` today, so the list gains the method that runs `Effect.forEach` |
| effect-module-for-the-shape (same) | `apps/workers/__tests__/testing/workers.test-layer.ts:17` | same change |

Commands: `git grep -n -A3 "Effect.filterOrFail" -- '*.ts' ':!repos'` → 9 calls, 8 over a named
predicate, 1 inline. `python3 -I et-tools/aliases.py /Users/v/lab/app-template` → 23 aliases
wrapped, 7 flagged; 6 of the 7 are cases the Applicability names (`run-store.service.ts:14` a
union of wrapped members, `user.entity.ts:14` and `llm-usage-pricing.ts:12` another named
generic, `db-filter.ts:16` a generic helper's conditional type, `database.client.ts:24` an
intersection with `Effect.Effect`, `schema-row-codec.ts:16` with a class type), 1 stays.
`git grep -nE "Math\.[a-z]+\(" -- '*.ts' ':!repos'` → 2 (`Math.ceil` in `s3.client.e2e.ts:25`
has no `Num` function, `effect@4.2.1` `Number.ts` exports `round`, not `ceil`), and
`git grep -nE "Object\.(keys|values|entries|fromEntries)\(" -- '*.ts' ':!repos'` → 2.
`git grep -nE "(isObject|hasProperty|is[A-Z][a-zA-Z]*)\(.*\) (&&|\|\|)" -- '*.ts' ':!repos'` → 8
lines: `data-where.ts:34-35` one predicate of one value; `schema-row-codec.ts:41-43` a chain whose
later parts read what the earlier proved (the Applicability's case); two test assertions and one
`if` condition over two values. `git grep -n -A1 "Effect\.all(" -- '*.ts' ':!repos'` with a
`.map(` on the call's line or the next → 5; `llm-price-page.client.ts:78` maps a record, not a
list, and stays.

## effect-function-form (form): a function that returns an effect, called by its name, not written as `Effect.fn` or `Effect.fnUntraced` (restored)

Commands: `python3 -I et-tools/arrows.py /Users/v/lab/app-template` (every `const`, `let` or
`static` declaration of an arrow whose body starts with an Effect constructor, a call, a pipe or
`Effect.gen`) → 71, and `python3 -I et-tools/arrows2.py /Users/v/lab/app-template` (the same, with a
body that starts with any namespace's call) → 116, the 71 among them. Each hit read at its line.
Left out as the Applicability says: a `Layer`, a stream, a class or a function returned; a body
that only builds its answer (`Effect.succeed`, `Effect.fail`,
`Effect.fromNullishOr(…).pipe(Effect.map(…))`); a combinator over an effect
(`llm-call.ts:54,66,72,92`, `db-query.ts:22`, `sql-error.test-util.ts:7`, `chat.e2e.ts:11`,
`scripts-program.service.ts:28`); and the pure values a `pipe(` or a call computes. 31 places,
each → `Effect.fnUntraced` (a helper, a construction, a loop for its process's life, or a test's
helper), the arrow's body a generator or a lambda over the one call it starts from:

| rule | `path:line` | what the code changes to |
|---|---|---|
| effect-function-form | `application/core/chat/services/chat/chat-context-builder/chat-context-builder.service.ts:51` | `getMessagesInContext` → `Effect.fnUntraced` |
| effect-function-form | `application/supporting/usage/adapters/llm-price-page.client.ts:77` | `readPrice` → `Effect.fnUntraced` |
| effect-function-form | `apps/workers/workers.layer.ts:62` | `WorkersApp.pollProcess`, an arrow over `Effect.gen` → `Effect.fnUntraced(function* …)` (a loop for its process's life) |
| effect-function-form | `kernel/data/file/file.repository.ts:63` | `signUrl` → `Effect.fnUntraced` |
| effect-function-form | `packages/aws/queue/message-queue.ts:144` | `run` → `Effect.fnUntraced` |
| effect-function-form | `packages/aws/queue/queue-poll.ts:113` | `hide` → `Effect.fnUntraced` |
| effect-function-form | `packages/aws/queue/queues.ts:91` | `buildContext`, an arrow over `Effect.gen` → `Effect.fnUntraced(function* …)` |
| effect-function-form | `packages/aws/s3/s3.client.ts:289` | `deleteBatch` → `Effect.fnUntraced` |
| effect-function-form | `packages/db/db.client.ts:8` | `DbClient.create` → `Effect.fnUntraced`, its stated type as `Effect.fn.Return` on the generator |
| effect-function-form | `runtime/apps/api.app.ts:46` | `runAsRequestRoot`, an arrow over `Effect.gen` → `Effect.fnUntraced(function* …)` |
| effect-function-form | `scripts/stage/stage.service.ts:75` | `runAll` → `Effect.fnUntraced` |
| effect-function-form | `scripts/worktree/worktree.service.ts:101` | `readGit` → `Effect.fnUntraced` |
| effect-function-form | `application/core/chat/__e2e__/data/message.repository.e2e.ts:67` | `insertOwnedChats` (arrow over `Effect.gen`) → `Effect.fnUntraced` |
| effect-function-form | `application/core/chat/__tests__/testing/chat.test-util.ts:24` | `interruptWhileHeld` (arrow over `Effect.gen`) → `Effect.fnUntraced` |
| effect-function-form | `application/core/chat/__tests__/services/facade/user-chat-controller.service.test.ts:89` | `record` → `Effect.fnUntraced` |
| effect-function-form | `application/generic/identity/__tests__/services/facade/identity-authenticator.service.test.ts:25` | `hashWithWebCrypto` → `Effect.fnUntraced` |
| effect-function-form | `apps/web/__tests__/web.layer.test.ts:9` | `serveRoutes` → `Effect.fnUntraced` |
| effect-function-form | `kernel/llm/__tests__/llm.client.test.ts:69` | `createMessage` → `Effect.fnUntraced` |
| effect-function-form | `packages/aws/queue/__tests__/queues.test.ts:134` | `read` → `Effect.fnUntraced` |
| effect-function-form | `packages/aws/queue/__tests__/queues.test.ts:159` | `read` → `Effect.fnUntraced` |
| effect-function-form | `packages/aws/s3/__e2e__/s3.client.e2e.ts:130` | `put` → `Effect.fnUntraced` |
| effect-function-form | `packages/db/__tests__/testing/e2e/postgres.test-layer.ts:20` | `runAdmin` (arrow over `Effect.gen`) → `Effect.fnUntraced` |
| effect-function-form | `runtime/__tests__/common/app-env.test.ts:10` | `readWithBun` → `Effect.fnUntraced` |
| effect-function-form | `scripts/__tests__/stage/deploy-app.command.test.ts:13` | `runCli` → `Effect.fnUntraced` |
| effect-function-form | `scripts/__tests__/stage/deploy-app.command.test.ts:17` | `runIn` → `Effect.fnUntraced` |
| effect-function-form | `scripts/__tests__/stage/reset.command.test.ts:18` | `runCli` → `Effect.fnUntraced` |
| effect-function-form | `scripts/__tests__/stage/start-app.command.test.ts:19` | `runCli` → `Effect.fnUntraced` |
| effect-function-form | `scripts/__tests__/stage/start-app.command.test.ts:23` | `runIn` → `Effect.fnUntraced` |
| effect-function-form | `scripts/__tests__/stage/test-e2e.command.test.ts:12` | `runCli` → `Effect.fnUntraced` |
| effect-function-form | `scripts/__tests__/worktree/create-worktree.command.test.ts:19` | `runCli` → `Effect.fnUntraced` |
| effect-function-form | `scripts/__tests__/worktree/remove-worktree.command.test.ts:16` | `runCli` → `Effect.fnUntraced` |

Also under the same rule, a test's helper traced: `git grep -nE "Effect\.fn\('" -- '*.ts' ':!repos'`
filtered to test files → 2 places:

| rule | `path:line` | what the code changes to |
|---|---|---|
| effect-function-form (a test's helper is untraced) | `packages/aws/__tests__/testing/e2e/bucket.test-util.ts:8` | `deleteBucket` → `Effect.fnUntraced` |
| effect-function-form (same) | `runtime/__tests__/testing/e2e/e2e.test-setup.ts:39` | `rebuildTemplate` → `Effect.fnUntraced` |

Not swept: each production `Effect.fn`/`Effect.fnUntraced` against the tracing criterion one by
one. The two places the code sweep names (`queue-poll.ts:101` untraced, `app-env.ts:98` traced)
already meet it.

## effect-generator-form (form)

| rule | `path:line` | what the code changes to |
|---|---|---|
| effect-generator-form (every step feeds the next, no service: a pipe) | `packages/aws/queue/message-queue.ts:121-125` | `send`'s generator → a lambda over `encode(message)` with `Effect.flatMap((body) => sendBody(body))` as a further argument before the tap and the annotation |
| effect-generator-form (a service read at the top, before an early return) | `scripts/scripts-confirm.ts:34-35` | `yield* TerminalCapabilities.TerminalCapabilities` before `if (confirmed) return` |

Found by the round-4 replays (`tier-r4-a.md` F4, `tier-r4-b.md` D14); no command sweeps either
clause over the code.

## callback-is-a-lambda (form): a partial call passed as a callback (restored), and a function passed by its name

Command: `python3 -I et-tools/partial2.py /Users/v/lab/app-template` (an Effect, Arr, Option,
Stream, Ref, Record, Struct, Result or Match combinator whose callback argument is a call of a
library module's function, multi-line, type arguments allowed) → 34 hits; 16 hand an effect or a
value (`Effect.andThen(Effect.die(…))`, `Option.some(DateTime.makeUnsafe(…))`, `Arr.some(…)` as a
value, an `Order` to `Arr.sort`), 18 a partial call. Own curried functions:
`git grep -nE "(Effect|Option|Arr|Stream)\.(tap|map|flatMap|filter|filterMap|mapError|tapError|forEach)\(([a-zA-Z.]+, )?([A-Z][A-Za-z]+\.)?[a-z][A-Za-z]*\([^()]*\)\)" -- '*.ts' ':!repos'`
→ 2 beyond the library's. By name: `git grep -nE "Match\.(when|not)\(([A-Z][A-Za-z]+\.)?[a-z][A-Za-z]+," -- '*.ts' ':!repos'`
→ 4, the `Arr.filter(Messages, …)` pair and the `onSome:` scan (`git grep -nE "on(Some|None|…): ([A-Z][A-Za-z]+\.)?[a-z][A-Za-z]+,?$"`)
→ 1. 27 places:

| rule | `path:line` | what the code changes to |
|---|---|---|
| callback-is-a-lambda (partial call) | `application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:50` | `Effect.map(Arr.map(({ body }) => body))` → `Effect.map((requests) => Arr.map(requests, ({ body }) => body))` |
| callback-is-a-lambda (partial call) | `application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:51` | same, for `at` |
| callback-is-a-lambda (partial call) | `application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts:264` | `Arr.map(logs, Arr.take(3))` → `Arr.map(logs, (log) => Arr.take(log, 3))` |
| callback-is-a-lambda (partial call) | `apps/queues/__tests__/chat/chat-initialized.handler.test.ts:44` | same form, `2` |
| callback-is-a-lambda (partial call) | `apps/queues/__tests__/chat/chat-initialized.handler.test.ts:55` | same form, `2` |
| callback-is-a-lambda (partial call) | `apps/queues/__tests__/chat/chat-initialized.handler.test.ts:66` | same form, `5` |
| callback-is-a-lambda (partial call) | `apps/queues/__tests__/chat/reply-to-message.handler.test.ts:64` | same form, `5` |
| callback-is-a-lambda (partial call) | `packages/aws/queue/__tests__/queue-poll.test.ts:187` | same form, `2` |
| callback-is-a-lambda (partial call) | `packages/aws/queue/__tests__/queue-poll.test.ts:209` | same form, `2` |
| callback-is-a-lambda (partial call) | `packages/aws/queue/__tests__/queues.test.ts:125` | same form, `3` |
| callback-is-a-lambda (partial call) | `packages/aws/queue/__tests__/message-queue.test.ts:50` | `Ref.update(sent, Arr.append([…]))` → `Ref.update(sent, (all) => Arr.append(all, […]))` |
| callback-is-a-lambda (partial call) | `packages/aws/queue/__tests__/message-queue.test.ts:122` | same form |
| callback-is-a-lambda (partial call) | `packages/aws/queue/__tests__/queue-poll.test.ts:65` | same form |
| callback-is-a-lambda (partial call) | `packages/aws/queue/__tests__/queue-poll.test.ts:80` | same form |
| callback-is-a-lambda (partial call) | `packages/aws/queue/__tests__/queue-poll.test.ts:90` | same form |
| callback-is-a-lambda (partial call) | `packages/aws/queue/__tests__/queues.test.ts:184` | same form |
| callback-is-a-lambda (partial call) | `packages/aws/queue/__tests__/testing/queue.test-fake.ts:16` | same form |
| callback-is-a-lambda (partial call) | `scripts/__tests__/testing/cli.test-layer.ts:25` | same form |
| callback-is-a-lambda (partial call of an own curried function) | `packages/aws/queue/queue-poll.ts:144` | `Effect.tap(logRefused('message not hidden', retried))` → `Effect.tap((response) => logRefused('message not hidden', retried, response))`, `logRefused` taking its three arguments at once |
| callback-is-a-lambda (same) | `packages/aws/queue/queue-poll.ts:150` | same change |
| callback-is-a-lambda (by name) | `packages/aws/queue/queue-poll.ts:139` | `Arr.filter(Messages, isFailed)` → `(message) => isFailed(message)` |
| callback-is-a-lambda (built by a combinator) | `packages/aws/queue/queue-poll.ts:140` | `Predicate.not(isFailed)` → `(message) => !isFailed(message)` |
| callback-is-a-lambda (by name) | `application/core/chat/domain/chat/chat-context-tokenizer.ts:37` | `onSome: ChatContextTokenizer.usageTokensSize` → `onSome: (usage) => ChatContextTokenizer.usageTokensSize(usage)` |
| callback-is-a-lambda (by name) | `kernel/data/data-where.ts:43` | `Match.when(Option.isOption, …)` → `Match.when((value) => Option.isOption(value), …)` |
| callback-is-a-lambda (by name) | `kernel/data/data-where.ts:44` | same form, `DateTime.isDateTime` |
| callback-is-a-lambda (by name) | `kernel/data/data-where.ts:45` | same form, `Arr.isArray` |
| callback-is-a-lambda (by name) | `kernel/data/data-where.ts:46` | same form, `isWhereRange` |

Kept by the Applicability: `kernel/data/data-where.ts:62` `Struct.map(where, encodeWhereValue)`
(a `Struct.lambda`), `application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts:86`
(an `Order`), `packages/aws/queue/queues.ts:149` `this.buildConsume(context)` (built after work of
its own). Unverified: that each `Match.when` lambda keeps its narrowing (TypeScript infers a type
predicate from a one-expression arrow over a refinement); the change is checked by `make check`.
Not swept: every function passed by its name to any combinator; the scans name prefixes and
combinators, not types.

## absence-spelled-by-its-kind

| rule | `path:line` | what the code changes to |
|---|---|---|
| absence-spelled-by-its-kind (strict: a library's cast drops `undefined`) | `runtime/app.stack.ts:134` | `api.functionUrl.as<string>()` → the absence the type shows handled (an `Output` mapped to a value that fails the deploy naming the missing URL), no cast |
| absence-spelled-by-its-kind (same) | `runtime/templates/aurora-database.template.ts:135` | `aurora.cluster.endpoint.as<string>()` → same |
| absence-spelled-by-its-kind (same) | `runtime/templates/aurora-database.template.ts:136` | `aurora.cluster.port.as<number>()` → same |
| absence-spelled-by-its-kind (form: an object built without the key) | `runtime/templates/aurora-database.template.ts:99-104` | `Option.fromUndefinedOr(migrations).pipe(Option.match({ onNone: () => ({}), … }))` → `UndefinedOr.map(migrations, (folder) => ({ migrations: folder, migrationsTransport: 'direct' as const }))`, spread |

Commands: `git grep -nE "\.as<[^>]+>\(\)" -- '*.ts' ':!repos'` → 3; a postfix `!`
(`git grep -nE "[A-Za-z0-9_)\]]![.)\],;]" -- '*.ts' ':!repos' | grep -vE "!="`) → 0;
`git grep -nE " as (string|number|boolean)\b" -- '*.ts' ':!repos'` → 0; the other `as` casts
(`queues.ts:184,192,223`, `schema-row-codec.ts:81`, `app-env.test.ts:14`) drop no absence.
`git grep -n -B3 "onNone: () => ({})" -- '*.ts' ':!repos'` → 5; 4 read an `Option` the code
holds, 1 turns an `undefined` into an `Option` to match it.

## layers-are-statics-of-their-service (form)

| rule | `path:line` | what the code changes to |
|---|---|---|
| layers-are-statics (a library client's layer names its source) | `packages/aws/queue/message-queue.ts:97` | `MessageQueue.layerClient` → `MessageQueue.layerClientFromEnvironment` |
| layers-are-statics (a test's layer is `<Subject>Test`) | `apps/rest-api/__tests__/testing/rest-api.test-layer.ts:23` | `layerApiClient(…)` → `layerApiClientTest(…)` |
| layers-are-statics (same) | `packages/aws/queue/__tests__/message-queue.test.ts:47` | `layerSqsSends(…)` → `layerSqsSendsTest(…)` |
| layers-are-statics (same) | `packages/aws/queue/__tests__/queue-poll.test.ts:56` | `layerSqs(…)` → `layerSqsTest(…)` |
| layers-are-statics (same) | `packages/aws/queue/__tests__/queues.test.ts:56` | `RepliesLayer` → `RepliesTest` |
| layers-are-statics (same) | `packages/aws/queue/__tests__/testing/queue.test-fake.ts:24` | `layerSqsDeliveringOnce(…)` → `layerSqsDeliveringOnceTest(…)` |

Commands: `git grep -nE "static readonly layerClient" -- '*.ts' ':!repos'` → 5, 1 without its
source. `git grep -nE "(const|function) (layer[A-Z][A-Za-z]*|[A-Z][A-Za-z]*Layer|[A-Z][A-Za-z]*Test) =" -- '*.ts' ':!repos'`
filtered to test folders and to names without `Test` → 5.

## service-key-is-unique-by-its-path (form clause)

| rule | `path:line` | what the code changes to |
|---|---|---|
| service-key-is-unique-by-its-path | `packages/aws/queue/__tests__/queues.test.ts:46` | `'@app-template/packages/aws/queue/Replies'` → `'@app-template/packages/aws/queue/__tests__/Replies'` |
| service-key-is-unique-by-its-path | `packages/aws/queue/__tests__/queues.test.ts:51` | `…/queue/Database'` → `…/queue/__tests__/Database'` |

Command: `python3 -I et-tools/keys.py /Users/v/lab/app-template` (every `)('@…')` key against its
file's folder) → 49 keys, none twice, 2 off their folder; the three `Context.Reference` keys
(`git grep -n -A1 "Context.Reference<" -- '*.ts' ':!repos'`) follow the form.

## static-calls-static-by-class-name (form clause: a static arrow that names `this`)

| rule | `path:line` | what the code changes to |
|---|---|---|
| static-calls-static-by-class-name | `application/core/chat/adapters/chat-assistant.llm.ts:174` | `Layer.effect(this, this.make(models))` → `Layer.effect(ChatAssistant, ChatAssistant.make(models))` |
| static-calls-static-by-class-name | `apps/queues/queues.ts:43` | `Layer.succeed(this, urls)` → the class's name |
| static-calls-static-by-class-name | `apps/rest-api/__tests__/testing/rest-api.test-layer.ts:11` | `Layer.effect(this, …)` → `ApiClient` |
| static-calls-static-by-class-name | `apps/rest-api/__tests__/testing/rest-api.test-layer.ts:44` | `Layer.effect(this, …)` → `StrangerApiClient` |
| static-calls-static-by-class-name | `packages/aws/s3/s3.client.ts:315` | `Layer.effect(this, this.make(options))` → `S3Bucket` |
| static-calls-static-by-class-name | `packages/db/db-transaction.ts:28` | `Layer.succeed(this, this.of(…))` → `Transaction` |

Command: `python3 -I et-tools/staticthis.py /Users/v/lab/app-template` (each static arrow's body
and each static method's block, searched for `this`) → 6 arrows, 0 methods. The check file found 3
by a one-line grep; the multi-line scan finds 3 more. Its note that no static function's body
uses `this` is false, as the check file said.

## operations-grouped-by-meaning (form): a fixed value held as a static and read outside its class (restored)

| rule | `path:line` | what the code changes to |
|---|---|---|
| operations-grouped-by-meaning | `kernel/config/app-env.ts:27` | `AppEnv.fileName`, read by `runtime/common/app-env.ts:110` and `scripts/scripts-app-env.ts:6` → an exported top-level constant |
| operations-grouped-by-meaning | `runtime/common/resource-name.ts:3` | `ResourceName.project`, read by `runtime/app.stack.ts:161` and `runtime/app.e2e.stack.ts:25` → an exported top-level constant |
| operations-grouped-by-meaning | `application/supporting/usage/adapters/llm-price-page.client.ts:92` | `LlmPricePage.url`, read only in `LlmPricePageClient`'s construction (`:133`, inside its `extends` expression) → a top-level constant |
| operations-grouped-by-meaning | `packages/aws/s3/s3.client.ts:132` | `ObjectDelete.batchSize`, read only in `S3Bucket`'s construction (`:307`, inside its `extends` expression) → a top-level constant |

Commands: `python3 -I et-tools/statics.py /Users/v/lab/app-template` (each `static readonly` of a
number, a string, a pattern, a `Duration` or a `Schedule`, and every `<Class>.<name>` read of it)
→ 19, 4 read outside their class. `python3 -I et-tools/consts.py /Users/v/lab/app-template` (each
top-level constant of the same kinds read by one class only) → 3, none a departure when read at
its line: `file.repository.ts:14` and `worktree.service.ts:44` are read in their class's `extends`
expression, `aurora-database.template.ts:12` by a top-level function.
