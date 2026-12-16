# Code audit: chat (`application/core/chat`)

Scope: all 72 tracked files of `application/core/chat` (36 source, 23 unit tests, 6 test helpers + barrel, 3 e2e, 3 entry files), read in full except the second half of the four largest tests (replier, messager, llm, chat e2e), which were sampled and grepped.
No rule file, `docs/knowledge/` page or `CLAUDE.md` was opened. Commands run from `/Users/v/lab/app-template`; `S=application/core/chat`.

History note: the most recent commit `e059c1c526` (2026-12-16, spend-limits) added the whole folder as new files (`git show -M --stat e059c1c526 -- $S` → `72 files changed, 6875 insertions(+)`, 0 renames). The old home was `application/chat/` (flat `domain/`, services named `*-chat.service.ts`). So `git log -3 -- <file>` shows only `e059c1c526` for every file; "newer" below compares against `e059c1c526~1:application/chat/...`.

## 1. Conventions (what the code does every time)

| # | Convention | Exemplar | Followed / broken | Counted by |
|---|---|---|---|---|
| 1 | Source lives in five kind folders: `adapters/`, `data/`, `domain/<aggregate>/`, `queues/`, `services/<entity>/` or `services/facade/`, plus `index.ts`. | `$S/services/facade/chat-replier.service.ts` | 38 / 0 | `git ls-files $S \| grep -v "__tests__\|__e2e__" \| cut -d/ -f4 \| sort \| uniq -c` |
| 2 | A file whose kind has a name is `<entity>.<kind>.ts` (`.model`, `.util`, `.entity`, `.repository`, `.service`, `.events`, `.queues`, `.llm`); a pure domain unit is `<entity>-<role>.ts` (`-policy`, `-state`, `-move`, `-tokenizer`). | `$S/domain/run/run-policy.ts:7` | 28 dotted + 8 domain role files / 0 (2 service-side config files, `user-run-limit.ts`, `chat-context-tokens-limit.ts`, have neither) | `git ls-files $S \| grep -v "__tests__\|__e2e__" \| grep -vE '/[a-z-]+\.[a-z-]+\.ts$'` |
| 3 | Every test mirrors its source path under `__tests__/` (`.test.ts`) or `__e2e__/` (`.e2e.ts`). | `$S/__tests__/domain/run/run-policy.test.ts` | 26 / 0 (10 sources have no test: ids, entities, queues, config) | loop: strip `__tests__/` and `.test.ts`, test `-f` |
| 4 | Imports inside the module use the `#chat/...` alias (tests: `#testing/chat/<file>`); no relative import. | `$S/services/chat/chat-store.service.ts:8` | 219 / 0 | `git grep -c "from '#chat/" -- $S`; `git grep -nE "from '\.\.?/" -- $S` |
| 5 | Three import groups in order, blank line between: packages, `@app-template/*`, `#chat`/`#testing`. | `$S/services/facade/chat-replier.service.ts:1-12` | 72 / 0 files | awk over each file's `from '...'` lines |
| 6 | Effect modules that clash with globals are aliased `Array as Arr`, `String as Str`, `Number as Num`. | `$S/domain/chat/chat-context-tokenizer.ts:1` | 25 / 0 | `git grep -hoE "(Array\|String\|Number) as [A-Za-z]+" -- $S \| sort \| uniq -c` |
| 7 | A service is `class X extends Context.Service<X, { shape }>()('<id>', { make: Effect.gen(...) })`, its id `@app-template/application/<path of its folder>/<X>`. | `$S/services/run/run-store.service.ts:34-46` | 15 / 0 ids match the path | loop comparing id to `dirname` |
| 8 | A service with dependencies has `static readonly layerNoDeps = Layer.effect(this, this.make)` and `layer = this.layerNoDeps.pipe(Layer.provide(...))`, which provides the module's own services and leaves adapters, queues and config open; a repository has only `layer`. | `$S/services/facade/chat-title-generator.service.ts:59-62` | 9 layerNoDeps (8 with `layer`, `ChatMessager` with `layerWithLimits`), 3 repositories `layer` | `git grep -n "static readonly layerNoDeps" -- $S`; `git grep -n "static readonly layer = " -- $S` |
| 9 | Each public method is `const m = Effect.fn('<Class>.<m>')(...)` in `make`, returned as an object; `delete` is built as `const remove` and returned as `delete: remove`. | `$S/services/chat/chat-store.service.ts:46-88` | 50 spans; 48 named for their const, 2 `remove → 'X.delete'` (both the same idiom) | `git grep -n "Effect.fn('" -- $S` + name compare |
| 10 | `Effect.fn` takes a generator when the body has steps, an arrow plus pipeline arguments when it is one call then transforms. | gen `$S/services/chat/chat-store.service.ts:67`; arrow `$S/services/message/message-store.service.ts:43-50` | 19 gen / 31 arrow, no single-call generator found | script classifying the line after each `Effect.fn('...')(` |
| 11 | Dependencies yielded in `make` are named for what they hold, in the plural: `chats`, `messages`, `runs` (store or repository), `aggregates`, `contexts`; `db` for `DatabaseClient`; singular for a single thing (`assistant`, `meter`, `transaction`). | `$S/services/chat/chat-aggregator.service.ts:63-66` | 36 in source, 0 named `service` | `git grep -hoE "const [a-zA-Z]+ = yield\* [A-Z][A-Za-z]+$" -- $S \| sort \| uniq -c` |
| 12 | A repository's methods are an object literal of `Effect.fn('XRepository.m')((args) => <drizzle>, ...transforms, DbQuery.orDie)`; every one ends in `DbQuery.orDie`. | `$S/data/run.repository.ts:30-55` | 12 / 0 | `git grep -c "DbQuery.orDie" -- $S/data` |
| 13 | A guarded write (`update`, `delete`) returns ids and dies on none: `.returning({ id })`, `Effect.filterOrFail(Arr.isReadonlyArrayNonEmpty)`, `Effect.asVoid`. | `$S/data/chat.repository.ts:40-50` | 3 / 0 | `git grep -n "filterOrFail((rows) => Arr.isReadonlyArrayNonEmpty" -- $S` |
| 14 | A store's `create` is `RowCodec.makeInsert(Model)(fields)` → `repo.insert(row)` → `new Model(set)`; `getOne` is select → `RowCodec.decodeOne` → `Effect.fromOption(..., () => new XNotFoundError(...))`. | `$S/services/message/message-store.service.ts:34-50` | create 3/3, getOne 3/3 | `git grep -n "RowCodec.makeInsert\|Effect.fromOption(" -- $S/services` |
| 15 | An entity file holds `XEntity` (schema + type), `XEntityWhere` (write), `XEntitySelectWhere` (read), `XEntitySet` and a `XStatement` class of statics. | `$S/data/chat.entity.ts:10-34` | chat 5/5; message: Entity, Where, Statement (no writes); run: no Entity schema (row is `RunColumns`, explained at `run.entity.ts:8`) | `git grep -n "^export" -- $S/data/*.entity.ts` |
| 16 | An id brand is `export const XId = SchemaId.build('XId')` + same-name type, in `<entity>.util.ts`. | `$S/domain/run/run.util.ts:3-4` | 3 / 0 | `git grep -n "SchemaId.build" -- $S` |
| 17 | An exported schema has a same-name type: `export type X = typeof X.Type`. | `$S/domain/run/run.model.ts:11-12` | 12 / 0 (only `ChatState.values` is a schema without a named type) | `git grep -nE "^export type [A-Z][A-Za-z]+ = typeof [A-Z][A-Za-z]+\.Type" -- $S` |
| 18 | A persisted model is `Model.Class<X>('X')` with `id: Model.UuidV7Insert(XId)`, immutable keys `.pipe(Model.FieldExcept(['update', 'jsonUpdate']))`, nullable fields `Schema.OptionFromNullOr(...).pipe(Schema.withConstructorDefault(Effect.succeedNone))`, joined reads `Model.FieldOnly(['select'])`. | `$S/domain/run/run.model.ts:83-105` | 4 classes; FieldExcept 7, OptionFromNullOr 7 / 7 with default | `git grep -c "Model.FieldExcept(\['update', 'jsonUpdate'\])" -- $S/domain` etc. |
| 19 | Pure domain logic is a class of `static readonly` members only, never instantiated. | `$S/domain/run/run-policy.ts:7-31` | 13 classes, 56 `static readonly`, 0 non-readonly static | `git grep -nE "^(export )?class [A-Z][A-Za-z]+ \{" -- $S`; `git grep -n "^  static " -- $S \| grep -v readonly` |
| 20 | A check that can refuse is `ensure<Condition>` and fails with `return yield* new XError(...)`; a boolean check is `is<Condition>`; a pure constructor is `build<Thing>`. | `$S/domain/run-limit/run-limit-policy.ts:10-17` | `ensure*` 5, `return yield* new …Error` 5 / 0 other forms inside generators | `git grep -nE "return yield\* new [A-Z][A-Za-z]+Error" -- $S` |
| 21 | An error that reaches HTTP is `Schema.TaggedError<X>()('X', fields, { httpApiStatus })` in its model file; one that never does is `Data.TaggedError('X')`. | `$S/domain/chat/chat.model.ts:31-39` | 6 Schema (all with status) + 2 Data (`RunStatusInvalidError` dies, `RunStartedError` is logged by the queue handler `apps/queues/chat/reply-to-message.handler.ts:23`) / 0 | `git grep -nE "class [A-Za-z]+Error extends" -- $S` |
| 22 | Fixed lists and lookup tables are `as const satisfies <type>`. | `$S/domain/run/run-move.ts:13-18` | 5 / 0 | `git grep -n "as const satisfies" -- $S` |
| 23 | A service's input filter is an exported `<Prefix>Where` type built as `Types.Simplify<Pick<Model, ...>>`, declared in that service's file even when another file has the same shape. | `$S/services/facade/chat-replier.service.ts:18` | 11 / 1 (`MessageManyWhere`, see I-8) | `git grep -nE "^export type [A-Za-z]*Where" -- $S` |
| 24 | The module exports through three entries, named re-exports only: `index.ts` (facades, `ChatAssistant`, `UserRunLimit`), `domain/index.ts`, `queues/index.ts`; the testing barrel uses `export *`. Other code imports only these. | `$S/index.ts:1-14` | 30 outside imports through entries / 0 deep | `git grep -hoE "from '@app-template/application/chat[^']*'" -- ':!application/core/chat' \| sort \| uniq -c` |
| 25 | Inside the module nobody imports an entry file: every import names the defining file. | `$S/services/facade/chat-replier.service.ts:6-12` | 0 entry imports | `git grep -nE "from '#chat/(index\|domain/index\|queues/index)'" -- $S` |
| 26 | Imports from one module are one statement, with inline `type` for type names (`import type` when all are types). | `$S/data/chat.repository.ts:3` | 30 files with inline `type`, 68 `import type` lines / 4 files split one module in two (I-12) | `git grep -lE "^  type [A-Za-z]+,?$" -- $S`; uniq -d over each file's modules |
| 27 | Comments: JSDoc `/** */` on exported declarations and shape methods; one-line `//` inside bodies; a multi-line note inside a body is `/* */`, never stacked `//`. | `$S/services/chat/chat-aggregator.service.ts:82-85` | exported decls 65 doc / 32 not; shape methods 36 / 10 (plain CRUD); `/* */` 5, stacked `//` 0 | awk over `^export` and `^    readonly` lines; `git grep -nE "^[[:space:]]*/\*[[:space:]]*$" -- $S` |
| 28 | A test is `it.effect('<sentence>', () => Effect.gen(function* () {...}).pipe(Effect.provide(<layer>)))` from `@effect/vitest`; a failure is read with `.pipe(Effect.flip)`, a defect with `Effect.exit`. | `$S/__tests__/services/message/message-store.service.test.ts:41-49` | 111 `it.effect`, 24 plain `it` (pure functions); 0 imports from `vitest` or `bun:test` | `git grep -cE "it\.effect(\.each\|\.prop)?\(" -- $S` |
| 29 | A Schema error is asserted with `assertSchemaEquals(X, error, new X(...))`; a Data error with `assert.instanceOf` + `Struct.pick`. | `$S/__tests__/domain/run/run-policy.test.ts:50-52` | 35 + 4 / 0 | `git grep -c "assertSchemaEquals(" -- $S`; `git grep -n "assert.instanceOf(" -- $S` |
| 30 | Tests import helpers from the file (`#testing/chat/chat.test-fixture`), never the barrel; other modules use the barrel `@app-template/application/chat/testing`. | `$S/__tests__/services/run/run-store.service.test.ts:16-24` | 35 / 0 | `git grep -n "from '#testing/chat'" -- $S` → 0 |
| 31 | A test helper that allocates state when called (`Ref.makeUnsafe`, `Deferred.makeUnsafe`) is a `function` declaration returning `{ <reads>, mock \| layer }`; a stateless helper is a `const` arrow. | `$S/__tests__/testing/chat-repository.test-fake.ts:15-35` | 8 functions, all allocate / 0 allocating arrows | `git grep -nE "^(export )?function " -- $S` + `-B3 Ref.makeUnsafe` |

## 2. Inconsistencies (same job, two or more ways)

### I-1. Tracing a domain function: `Effect.fnUntraced` vs `Effect.fn('<Class>.<m>')`
- **A, untraced:** `ChatPolicy.ensureNoActiveRun` `$S/domain/chat/chat-policy.ts:12`; also `RunPolicy` ×2, `RunLimitPolicy.ensureBelow`. Count 4.
- **B, span:** `RunMove.start` `$S/domain/run/run-move.ts:41`; `complete`, `fail`. Count 3.
- **Same job:** each is a public static effectful step of a domain class, called from a service.
- **Newer:** both come from `8f08e9be12` (2026-11-26, "Keep models pure and services composed"); `RunLimitPolicy` (new in `e059c1c526`) copied A.
- **Copy risk:** a new `XPolicy.ensureY` gets a span or not depending on which file the agent opened; review then argues over the trace.
- Counted: `git grep -n "Effect.fnUntraced\|Effect.fn('" -- $S/domain`.

### I-2. A private helper inside a service's `make`: untraced vs its own span
- **A, `Effect.fnUntraced`:** `answer` `$S/services/facade/chat-replier.service.ts:52`. Count 1 (the 2 untraced `ask`/`retry` in `layerWithLimitsNoDeps` are wrappers).
- **B, `Effect.fn('<Class>.<helper>')`:** `ensureBelowLimits` `$S/services/facade/chat-messager/chat-messager.service.ts:141`. Count 1.
- **C, plain arrow returning an effect:** `getMessagesInContext` `$S/services/chat/chat-context-builder/chat-context-builder.service.ts:51`, `failRunOnRefusal` `chat-messager.service.ts:81`. Count 2.
- **Same job:** a step used by one or two methods of the same service, not in its shape.
- **Newer:** before the move, `reply-chat.service.ts` had 4 such helpers, all `fnUntraced` (`git show e059c1c526~1:application/chat/services/reply-chat.service.ts | grep -n Effect.fn` → lines 58, 67, 79, 94). `e059c1c526` turned 3 of them into `ChatAggregator` methods with spans and added `ensureBelowLimits` with a span: the newer code traces.
- **Copy risk:** an agent copying `chat-replier` writes `fnUntraced`, one copying `chat-messager` writes a span named for a method that is not in the shape.

### I-3. A domain error's `message`: getter vs none
- **A, `override get message()`:** `ChatNotFoundError` `$S/domain/chat/chat.model.ts:36`. Count 6.
- **B, no getter (meaning only in JSDoc):** `RunActiveError` `$S/domain/run/run.model.ts:65`, `RunNotRetryableError` `:71`. Count 2.
- **Same job:** all are `Schema.TaggedError`s with an HTTP status, refused at the API.
- **Newer:** unknown (both styles sit in `run.model.ts`, last touched by `e059c1c526`).
- **Copy risk:** a new 409 error copied from `RunActiveError` logs and answers with an empty message.
- Counted: `git grep -n "override get message" -- $S` (6) vs `git grep -nE "class [A-Za-z]+Error extends" -- $S` (8).

### I-4. A named domain constant: exported top-level `const` vs `static readonly` on a class
- **A, top-level export:** `maxTitleLength` `$S/domain/chat/chat.model.ts:10`, `textPattern` `$S/domain/message/message.util.ts:9`, `activeRunStatuses` `$S/domain/run/run.model.ts:111`. Count 3.
- **B, class static:** `MessageText.openingLength` `$S/domain/message/message.util.ts:14`, `ChatContextPolicy.cutShare` `$S/domain/chat/chat-context-policy.ts:4`, `ChatContextTokenizer.keepShare`, `.summaryLead` `$S/domain/chat/chat-context-tokenizer.ts:14,17`. Count 4.
- **Same job:** a fixed number, pattern or list that domain rules read. `maxTitleLength` (title length) and `openingLength` (opening length) are the same kind of thing, placed differently.
- **Newer:** `openingLength` and `MessageText` were added in `e059c1c526` (`git log --follow -S isBlank` → `e059c1c526`): the newer code uses B.
- **Copy risk:** the next limit lands as a loose export in one file and a static in another.

### I-5. "Is this text blank?": the domain helper vs an inline pipe
- **A:** `MessageText.isBlank` `$S/domain/message/message.util.ts:16`, used by `Message.text` `$S/domain/message/message.model.ts:33`. Count 1 use.
- **B:** `pipe(summary, Str.trim, Str.isNonEmpty)` `$S/adapters/chat-assistant.llm.ts:160`. Count 1.
- **Same job:** reject a text with no non-whitespace character.
- **Newer:** B from `1bd5a029a9` (2026-11-27); A from `e059c1c526` (2026-12-16) is newer, and B was not switched.
- **Copy risk:** a third blank check gets written inline again.

### I-6. A store's `create` input: three shapes
- **A, the field itself:** `ChatStore.create(userId: UserId)` `$S/services/chat/chat-store.service.ts:22`.
- **B, the model's variant:** `MessageStore.create(fields: typeof Message.jsonCreate.Type)` `$S/services/message/message-store.service.ts:25`.
- **C, a hand-made type:** `RunStore.create(fields: RunCreate)` `$S/services/run/run-store.service.ts:28-37`.
- Count 1 / 1 / 1. **Same job:** take what an insert needs and return the model.
- **Newer:** B and C both from `02629d1107` (2026-11-24); A carried over.
- **Copy risk:** a fourth store picks whichever neighbour was open; a reviewer cannot point to "the" form.

### I-7. Reading many rows: `list` vs `getMany` vs `getMessages`
- **A, `list`:** `ChatStore.list(userId)` `$S/services/chat/chat-store.service.ts:24`, `UserChatController.list` `$S/services/facade/user-chat-controller.service.ts:31`. Count 2.
- **B, `getMany(where)`:** `MessageStore.getMany` `$S/services/message/message-store.service.ts:28`. Count 1.
- **C, `get<Plural>`:** `UserChatController.getMessages`, `ChatContextBuilder.getMessages`. Count 2.
- **Same job:** return the records a filter finds, in a fixed order. (Repositories are consistent: `selectOne` / `selectMany`.)
- **Copy risk:** a `RunStore` read of many gets any of three names.

### I-8. An optional narrowing field in a `Where`: three type idioms
- **A, type-fest:** `ChatWhere = Types.Simplify<SetOptional<Pick<Chat, ...>, 'userId' | 'title'>>` `$S/services/chat/chat-store.service.ts:15`.
- **B, hand-written object:** `MessageManyWhere = { readonly chatId: Message['chatId']; readonly id?: ...; readonly userId?: ... }` `$S/services/message/message-store.service.ts:16`.
- **C, union of shapes:** `RunWhere = Simplify<Pick<...>> | Simplify<Pick<...> & {...}>` `$S/services/run/run-store.service.ts:14`.
- Count 1 / 1 / 1 (the other 9 Where types have no optional field).
- **Same job:** a store's filter with a required key and optional narrowing. C differs rightly (two different keys), but A vs B is the same need.
- **Copy risk:** a new optional field gets written by hand or with `SetOptional`.

### I-9. The same Where shape declared again under another name
- `Pick<Message, 'id' | 'chatId' | 'userId'>`: `MessageWhere` (`message-store.service.ts:10`), `TitleChatWhere` (`chat-title-generator.service.ts:14`), `UserMessageWhere` (`user-chat-controller.service.ts:16`). Count 3.
- `Pick<Run, 'userMessageId' | 'chatId' | 'userId'>`: `AggregateChatWhere` (`chat-aggregator.service.ts:24`), `ReplyChatWhere` (`chat-replier.service.ts:18`). Count 2.
- `ContextChatWhere = Pick<Message, 'chatId'> & Pick<Chat, 'userId'>` (`chat-context-builder.service.ts:18`) mixes two models where every other Where picks from one.
- This is consistent with convention 23 (each service names its own input), so it is a choice, not drift; it is listed because the duplicates can diverge silently and an agent may "fix" them in review.

### I-10. A local alias for the assistant's errors, copied three times with drifting text
- `type ChatAssistantError = Effect.Error<ReturnType<ChatAssistant['Service']['<method>']>>` in `chat-context-builder.service.ts:15`, `chat-replier.service.ts:21`, `chat-title-generator.service.ts:17`. Count 3.
- Comment: "as a service imports no part of the kernel that calls out." (2) vs "as a service imports no part of the kernel." (1, `chat-title-generator.service.ts:16`).
- **Same job:** the same type, the same reason. Carried over from `e059c1c526~1` (`context-chat`, `reply-chat`, `title-chat`).
- **Copy risk:** a fourth copy, and a reader cannot tell which comment states the rule.

### I-11. Recording what a mock saw: `Ref` vs a mutable array
- **A, `Ref.makeUnsafe<ReadonlyArray<X>>([])` + `Ref.update(..., Arr.append)`:** `$S/__tests__/services/facade/chat-title-generator.service.test.ts:28`. Count 15 in test files + 8 in `testing/`.
- **B, `const xs: Array<X> = []` + `.push`:** `$S/__tests__/services/chat/chat-context-builder/chat-context-builder.service.test.ts:67-68,83,89`; `counted` in `chat-aggregator.service.test.ts:129,163` and `chat-replier.service.test.ts:391`. Count 5 variables in 3 files.
- **Same job:** keep each argument a mocked method received, then assert on the list.
- **Newer:** B existed before the move (`git show e059c1c526~1:application/chat/__tests__/services/context-chat.service.test.ts | grep -c .push(` → 2); both styles carried.
- **Copy risk:** a new test mutates a plain array from inside an effect.
- Counted: `git grep -n "Ref.makeUnsafe<ReadonlyArray" -- $S/__tests__`; `git grep -nE ": Array<[A-Za-z]+> = \[\]|\.push\(" -- $S/__tests__`.

### I-12. Store tests: the service's variable and its layer
- **Variable:** store tests name it `service` (`$S/__tests__/services/run/run-store.service.test.ts`, 13 uses: ChatStore 6, RunStore 5, MessageStore 2); every other test names it for its role (`aggregates`, `replies`, `contexts`, `titles`, `asks`, `userChats`, `assistant`, 34 uses), as source does (convention 11).
- **Layer:** `ChatStore` tests build their own `chatServiceOver` (`$S/__tests__/services/chat/chat-store.service.test.ts:18-22`, 6 uses); `MessageStore` and `RunStore` tests use the shared `layerChatTest` (`message-store.service.test.ts:48`, 4 uses).
- **Same job:** provide a store over mocked repositories and call it.
- **Newer:** both pairs predate the move (`e059c1c526~1`: `chat.service.test.ts` 7 `chatServiceOver`, `run.service.test.ts` 5 `layerChatTest`).
- **Copy risk:** a new store test copies `chatServiceOver` and `service`, unlike every other test.

### I-13. Equality of an `Option` field in a test
- **A, `assertEquals` (Equal-based):** `assertEquals(updated.title, Option.some(lisbonWeekend))` `$S/__tests__/services/chat/chat-store.service.test.ts:142`.
- **B, `assert.deepStrictEqual`:** `assert.deepStrictEqual(renamed.title, Option.some(lisbonWeekend))` `$S/__tests__/services/facade/user-chat-controller.service.test.ts:39`; also `run-move.test.ts:84-85`.
- Overall 29 `assertEquals` vs 119 `deepStrictEqual`; the exact pair above is the same assertion on the same field.
- **Copy risk:** review asks to switch one to the other with no rule visible in the code.

### I-14. Grouping a domain unit's tests
- **A, `describe('<Class>.<method>')`:** `$S/__tests__/domain/run/run-policy.test.ts:14`. Count 13 describes in 9 files.
- **B, top-level `it` with no describe:** `$S/__tests__/domain/run/run-move.test.ts:37,47,90`, `run-state.test.ts:5`. Count 4.
- (Service tests use a third, consistent form: `describe('<Class>')` with nested `describe('<method>')`, 11 files, 26 nested.)
- Counted: `git grep -nE "^describe\(" -- $S`; `git grep -nE "^it(\.effect)?(\.each\|\.prop)?[\(\.]" -- $S`.

### I-15. Test helpers re-declared per file
- `runMoves` identical in `chat-aggregator.service.test.ts:44` and `chat-replier.service.test.ts:124`; `withNewest` in `chat-aggregator.service.test.ts:31` and `chat-messager.service.test.ts:51`; `generating = buildRunAt('generating')` in aggregator `:33` and replier `:71`; `at` three times with different units (seconds in `chat.repository.e2e.ts:23`, `message.repository.e2e.ts:22`; milliseconds in `chat-replier.service.test.ts:54`).
- The shared fixture file already holds this kind of helper (`buildRunAt`, `answeredBy`, `$S/__tests__/testing/chat.test-fixture.ts:82,94`).
- **Copy risk:** `at(1000)` means one second in e2e and one millisecond in the replier test.

### I-16. Naming of the e2e layer
- `RepositoriesTest` `$S/__e2e__/data/chat.repository.e2e.ts:15`, `message.repository.e2e.ts:14` (2) vs `RepositoryTest` `$S/__e2e__/data/run.repository.e2e.ts:18` (1). All three merge several repositories over `DatabaseClientTest`.
- Origin: `aaf033494f` (2026-11-03) vs `0c3a3dd20f` (2026-11-13), via `git log --follow -S`.

### I-17. One module imported in two statements
- `import type { FilterOf } from '@app-template/kernel/data'` + `import { ChatColumns, type chats, RunColumns } from '@app-template/kernel/data'` `$S/data/chat.entity.ts:5-6`; same in `message.entity.ts:3-4`, `chat.repository.e2e.ts:4-5`, `message.repository.e2e.ts:4-5`. Count 4 files vs 30 files that merge with inline `type` (convention 26). `chat.entity.ts:6` itself uses an inline `type chats`, so the split is not a type/value rule.

### I-18. Numeric separators in tests
- Source always uses them (`16_000`, `1_000_000`: 5/5). Tests mix: `1_000_000` `$S/__tests__/testing/chat.test-layer.ts:74` vs `chatContextTokensLimit: 1000` `chat-context-builder.service.test.ts:180`; `chat-context-tokenizer.test.ts` has both `10_000` (`:93`) and `9000` (`:89`). Count 22 with, 16 without (all in tests).

### I-19. Fixture docs
- 5 of 14 exports in `$S/__tests__/testing/chat.test-fixture.ts` open their JSDoc with "A fixture:" (`:15-29`), 9 do not (`:31-101`). Low impact.

### Differ for a reason (same-looking, different situations)
- **Schema vs Data errors** (convention 21): Data errors never reach HTTP; the tests follow the same split (convention 29). Not drift, but no code comment says so.
- **Run reads use the SQL builder** (`db.select().from(runs)`, `TableFilter`) while chat and message reads use relational `db.query.*` (`FilterOf`): a Run nests nothing (`$S/data/run.entity.ts:8`). An agent adding a nested read to runs must switch both the query API and the filter type.
- **`ChatState` vs `RunState`**: same `-state` suffix; `ChatState` builds a literal from a Run (`chat-state.ts:20`), `RunState` holds predicates (`run-state.ts:7`). Different jobs under one suffix.
- **Store `update(fields, where)` vs `RunStore.update(from, to)`**: the Run write is guarded by the status it was read in (`run-store.service.ts:70`), so it needs the old Run.

## Unverified
- Which style is "newer" for most pairs: the whole folder was added as new files in `e059c1c526`, so `git log -3 -- <file>` shows that commit alone; the comparison used `e059c1c526~1:application/chat/...` and `git log --follow -S`, which may credit the move commit with older lines.
- Whether `assertEquals` vs `deepStrictEqual` gives different results for these `Option`s was not run.
- The second halves of `chat-replier.service.test.ts` (764 lines), `chat-messager.service.test.ts` (609), `chat-assistant.llm.test.ts` (386) and `chat.repository.e2e.ts` (366) were covered by grep, not read line by line.
