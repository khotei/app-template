# Alignment: principles-roles-naming

Places of the code that break a clause of `principles-roles-naming.md` as settled in this step
(tree `/Users/v/lab/app-template`, branch `docs/rules-cleanup`, read only). Each becomes part of the
first `Later` line; callers and tests change with each rename.

## How counted

- Function and method names of own source, tests excluded: a `python3 -I` pass over
  `git ls-files -- application apps kernel packages runtime scripts` (`.ts`, no `__tests__/`,
  `__e2e__/`, `.d.ts`) that keeps each line matching
  `^\s*(?:private |protected )?static (?:readonly )?([a-z][A-Za-z0-9]*)\s*(=|\(|<)` whose value
  (up to the next `static` or blank line) opens with `(`, `<…>(`, `function`, `async` or
  `Effect.fn…(` and holds `=>`, `function` or `Effect.fn`; each `^\s*readonly ([a-z][A-Za-z0-9]*)\s*:\s*(\(|<)`
  (a service shape's member); and each `^export (?:const|function) ([a-z]…)` whose value holds
  `=>`, `Effect.fn` or `function` (227 names); and
  `git grep -nE "^\s*(export )?const [a-z][A-Za-z0-9]* = (\(|<[A-Z]|Effect\.fn|async \(|[a-z][A-Za-z]* =>|function)" -- application apps kernel packages runtime scripts ':!**/__tests__/**' ':!**/__e2e__/**'`
  (local function constants: 39 names); first words tallied with `sed -E 's/^([a-z]+).*/\1/' | sort | uniq -c`,
  then every first word outside a verb read by hand. Left as passing: `layer…` (9, a library's
  construction), `provider` (an Alchemy provider, a construction), `with…` of
  `withRequestUsageRecorder` (the library's `with<Thing>` form, `repos/effect/packages/effect/src/Effect.ts:9076`
  `withSpan`), `orDie` (`Effect.ts:3991`), `id`, `createdAt`, `updatedAt` of the column group
  (the library's builder form, `repos/drizzle/drizzle-orm/src/pg-core/columns/timestamp.ts:124`
  `timestamp`), `head` (the protocol's `HeadObject`), `to…` (3 conversions), `read…` of an outside
  page or process (7), `title`, `make`, `test…` (verbs).
- `ensure` functions: `git grep -nE "ensure[A-Z][A-Za-z]* = Effect\.fn(Untraced)?\(" -- application apps kernel packages runtime scripts ':!**/__tests__/**'`
  (17), each body's `return` read: 16 hand back nothing or the checked value narrowed.
- Types a service's method takes: `git grep -nE "^export (type|interface) [A-Z][A-Za-z]*" -- 'application/*/*/services/**/*.ts'`
  (20 types), each read against the derivation clause.
- A group's name against its `<part>-<what>` file: `grep -oE "^export (default )?class [A-Z][A-Za-z0-9]*"`
  over each unsuffixed file of `packages/db`, `packages/schema`, `packages/ui`, `kernel/data`,
  `kernel/config` (code-sweep entry "A group class's name vs its <owner>-<what>.ts file",
  `real: true`); a place is listed only where two or more folder neighbours agree.

14 places.

| rule | `path:line` | what the code changes to |
|---|---|---|
| verb-marks-the-kind-of-work (pure: `build`) | `application/core/chat/domain/chat/chat-context-tokenizer.ts:21` | `usageTokensSize` → `buildUsageTokensSize`; callers `:37`, `application/core/chat/services/facade/chat-replier.service.ts:62`; tests `chat-context-tokenizer.test.ts:20,22` |
| verb-marks-the-kind-of-work (pure: `build`) | `application/core/chat/domain/chat/chat-context-tokenizer.ts:31` | `tokensSize` → `buildTokensSize`; caller `:54`; tests `chat-context-tokenizer.test.ts:26,28,32` |
| verb-marks-the-kind-of-work (pure: `build`) | `application/core/chat/domain/chat/chat-context-tokenizer.ts:80` | `withContext` (a pure list, not a combinator over a computation) → `buildWithContext`; callers `chat-context-builder.service.ts:67,89`; tests `chat-context-tokenizer.test.ts:154,160` |
| verb-marks-the-kind-of-work (pure: `build`) | `application/supporting/usage/domain/llm-usage/llm-usage-cost.ts:24` | `estimate` → `buildEstimated` (the group already holds `build` at `:8`); caller `llm-usage-pricing.ts:65`; test `llm-usage-cost.test.ts:31` |
| verb-marks-the-kind-of-work (pure: `get<Field>`) | `kernel/llm/llm-call.ts:22` | `retryAfterOf` → `getRetryAfter`; callers `:28`, `:46` |
| verb-marks-the-kind-of-work (pure: `get<Field>`) | `packages/aws/queue/queues.ts:28` | `nameOf` → `getQueueName`; callers `:264`, `:318`, `:355` |
| verb-marks-the-kind-of-work (`to<Result>`) | `packages/aws/queue/queues.ts:182` | `asOwn` (a cast) → `toHandledOf`; callers `:254`, `:270` |
| verb-marks-the-kind-of-work (`to<Result>`) | `packages/aws/queue/queues.ts:190` | `asComplete` (a cast) → `toQueueHandlers`; callers `:254`, `:262` |
| verb-marks-the-kind-of-work (pure: `build`) | `packages/schema/schema-row-codec.ts:47` | `renewedKeys` → `buildRenewedKeys`; caller `:108` |
| verb-marks-the-kind-of-work (starts with a verb; the owner's call 3 of round 4) | `packages/aws/s3/s3.client.ts:173` | `url` → `signUrl`, its implementation `:279` (`Effect.fn('S3Bucket.url')` → `'S3Bucket.signUrl'`); caller `kernel/data/file/file.repository.ts:63`, which already names the act `signUrl` |
| verb-marks-the-kind-of-work (`ensure` hands back nothing or the checked value, narrowed) | `scripts/worktree/worktree-policy.ts:26` | `ensureLinked(tree, dirs)` hands back nothing in place of the common dir (`:32`); its caller `scripts/worktree/worktree.service.ts:113` reads the common dir from `dirs` itself (a `get<Field>` of the state group); test `worktree-policy.test.ts:38` |
| argument-shapes-derive-from-the-model (derived from the model's fields; pending row 12) | `application/supporting/usage/services/facade/user-llm-usage-meter.service.ts:15` | the hand-written `interface UserLlmUsageOwner { userId; purpose }` → `export type UserLlmUsageOwner = Types.Simplify<Pick<LlmUsage, 'userId' \| 'purpose'>>`; its uses (`:27`, `:38`, the entry `application/supporting/usage/index.ts:9`, two test files) keep the name |
| one-concept-one-form (a group's name follows its file's name, as its folder neighbours `DbColumn`, `DbFilter`, `DbQuery` do) | `packages/db/db-transaction.ts:4` | `Transaction` → `DbTransaction` (`git grep -lw Transaction -- application apps kernel packages runtime scripts`: 11 files); the project line that names the transaction's one way changes with it |
| one-concept-one-form (as its folder neighbours `SchemaCodec`, `SchemaId` do) | `packages/schema/schema-row-codec.ts:89` | `RowCodec` → `SchemaRowCodec` (`git grep -lw RowCodec -- …`: 12 files); the project line that names the row coding function changes with it |

## Looked at, not listed

- `packages/aws/s3/s3.client.ts:154` `S3Bucket` in a `.client.ts` file: the code-sweep's "File
  name vs class name" (`real: true`); no `.client` file in its folder, so no neighbour of the
  same kind under one-concept-one-form (the six `<Name>Client` files sit in other folders).
- `kernel/data/data-where.ts:55` `Where`, `kernel/data/data-entity-order.ts:2` `EntityOrder`: the
  two folder neighbours agree with each other (prefix dropped), so neither departs.
- `UserCredential`, `UserWhere` (`application/generic/user/services/facade/user-store.service.ts:11,17`):
  the credential is a row no model declares, part of its parent's storage, so no derivation gives
  it; `LlmPriceRefresh` (`llm-price-refresher.service.ts:11`) is a return type, outside the rule.
- Repository verbs by span (`git grep -nE "Effect\.fn(Untraced)?\('[A-Za-z]+Repository\.[a-zA-Z]+'"`):
  `download` and `insertCredential` pass the row's settled verbs; Store verbs by span: all 21 in
  the row.
