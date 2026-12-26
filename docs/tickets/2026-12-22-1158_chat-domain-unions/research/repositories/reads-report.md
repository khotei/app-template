# One list read with a limit: parts 339, 342, 343 built over the seven repositories

Base: a copy of 6d3606bbbf; every patch passes `git apply --check` at HEAD 5df939778d.

## Answer

The form works, in all seven repositories, with no cast. `getOne` is the list read with a limit of
one, and in chat, message and Run it is three steps. Two of the three production callers of
`selectOne` are themselves a `getOne` that raises a not-found error, so they need no `Option`
either; one caller (`LlmUsageStore.getFirst`) takes the head as an `Option`. Pick: **C1 with the
ordered limit** (`c1-ordered-limit.patch`).

One cost is left that he has not answered: once `limit` is an option and the order becomes
optional, `chats.selectMany({ userId }, { limit: 5 })` compiles and answers any five chats. Two
types in place of one in `kernel/data/relations.ts` refuse it (built, see "A").

His literal lines: `select({ limit: 1 })` with no where does not compile (the user is required), and
`select(…).pipe(Arr.head)` does not either (TS2345: the read is an effect, `Arr.head` takes an
array). They are `selectMany(where, { limit: 1 })` and `Effect.map((rows) => Arr.head(rows))`.

## Options

| Option | Patch | Source | Integration tests | Unit tests, stubs |
|---|---|---|---|---|
| **C1** no `selectOne`; a caller takes the head | `c1.patch` | 12 files, +134 -119 | 7 files, +70 -51 | 9 files, +25 -22 |
| **C1 + ordered limit** | `c1-ordered-limit.patch` | 12 files, +138 -120 | as C1 | as C1 |
| C1, both stores by `Arr.head` | `c1-arr-head.patch` | 12 files, +131 -114 | as C1 | as C1 |
| C1, `const [row] =` at the three calls | `c1-destructure.patch` | 12 files, +145 -130 | as C1 | as C1 |
| **C2** `selectOne` a wrapper, as `getOne` is | `c2.patch` | 8 files, +150 -96 | 3 files, +39 | 0 |
| C1 + Run reads generic by status | `c1-run-status.patch` | 12 files, +171 -121 | as C1 | as C1 |

39 of the added integration lines are new cases of the list read (a limit in an order, Runs by
status, messages by author), the same in every option.

## A. The list read and its limit

- Name kept, `selectMany`. Renaming it to `select` touches 85 lines in 31 files after C1, 63 in 21
  after C2 (40 in 17 at HEAD), by `git grep -nw selectMany` over the code folders.
- The limit is a field of the second argument, beside the order. As a field of the where it is
  refused today (TS2353), and `repository-question-is-a-where` says "an order or a limit is an
  option of a read"; `Where.encode` would make it a column's condition.
- Plain C1 makes both fields optional; usage's read keeps its order required, as today. The ordered
  form, compiled over all seven:

```diff
// kernel/data/relations.ts:40
- export type SelectOptionsOf<Name> = { readonly orderBy: … }
+ export type OrderedOptionsOf<Name> = { readonly limit?: number; readonly orderBy: … }
+ export type SelectOptionsOf<Name> = OrderedOptionsOf<Name> | { readonly limit: 1 }
```

  `{ limit: 5 }` is then TS2345. `{ limit: 1 }` with a where that names no id still compiles.
- Two forms differ. Prices: the where may be left out, because the refresh compares every row.
  Files: no options, as the where names the ids and each is its own S3 request; no `getOne`, as no
  not-found error for a file exists.
- `llmPrices` joins `relations`, so its read is `db.query.llmPrices.findMany`, as L4's diff does.

## B. getOne

```diff
// application/core/chat/infra/data/chat.repository.ts:71
- getOne: Effect.fn('ChatRepository.getOne')(function* (where) {
-   const row = yield* DbQuery.orDie(
-     db.query.chats.findFirst({ where: Where.encode(where), with: withNewestRun }),
-   )
-   const found = yield* SchemaRowCodec.decodeUnknownOne(Chat)(Option.fromUndefinedOr(row))
-   return yield* Effect.fromOption(found, () => new ChatNotFoundError({ id: where.id }))
- }),
+ getOne: Effect.fn('ChatRepository.getOne')(
+   (where) => selectMany(where, { limit: 1 }),
+   Effect.head,
+   (found, where) => Effect.mapError(found, () => new ChatNotFoundError({ id: where.id })),
+ ),
```

- Message and Run have the same body. `Effect.head` answers the first element or fails
  `NoSuchElementError` (`repos/effect/packages/effect/src/internal/effect.ts:5120`), which the last
  step turns into the record's own error. In user and usage `getOne` stays in the Store: their
  `data/` may not import `domain/`, where the error is declared (`application/CLAUDE.md`).
- SQL, logged by the project's driver on Postgres 18, before and after: identical text and
  parameters for chat (with and without `title`), message (with and without `author`), user and
  usage. Run and price keep their condition and limit but go through the relational builder: the
  table is aliased `d0` and each column named. (`sql-base.txt`, `sql-c1.txt`.)
- An order that picks one of many: only usage has it. Its three integration cases (the earliest of
  three rows) pass before and after.
- Each `getOne` now opens two spans, `ChatRepository.getOne` and `ChatRepository.selectMany` in it.

## C. The three production calls

| Call | HEAD | C1 | `Arr.head` | `const [row]` | C2 |
|---|---|---|---|---|---|
| `UserStore.getOne` | 5 lines | 6 | 6 | 5 | 5 |
| `LlmPriceStore.getOne` | 8 | 7 | 9 | 8 | 8 |
| `LlmUsageStore.getFirst` | 5 | 9 | 9 | 9 | 5 |

```diff
// application/supporting/usage/services/llm-price/llm-price-store.service.ts:50, C1
- (where: LlmPriceWhere) => prices.selectOne(Where.encode(where)),
- Effect.flatMap((row) => SchemaRowCodec.decodeOne(LlmPrice)(row)),
+ (where: LlmPriceWhere) => prices.selectMany(Where.encode(where), { limit: 1 }),
+ Effect.flatMap((rows) => SchemaRowCodec.decodeMany(LlmPrice)(rows)),
+ Effect.head,
  (found, where) =>
-   Effect.flatMap(found, (price) =>
-     Effect.fromOption(price, () => new LlmPriceNotFoundError({ model: where.model })),
-   ),
+   Effect.mapError(found, () => new LlmPriceNotFoundError({ model: where.model })),
```

```diff
// the same call, by destructuring: `row` is `… | undefined`, so it is wrapped again
+ const [row] = yield* prices.selectMany(Where.encode(where), { limit: 1 })
+ const found = yield* SchemaRowCodec.decodeOne(LlmPrice)(Option.fromUndefinedOr(row))
+ return yield* Effect.fromOption(found, () => new LlmPriceNotFoundError({ model: where.model }))
```

```diff
// application/supporting/usage/services/llm-usage/llm-usage-store.service.ts:55, C1
- usages.selectOne(Where.encode(where), { orderBy: EntityOrder.inCreationOrder }),
+ usages.selectMany(Where.encode(where), { limit: 1, orderBy: EntityOrder.inCreationOrder }),
+ Effect.map((rows) => Arr.head(rows)),
```

At the call, C2 reads better for the one caller that wants an `Option`; for the two that raise an
error C1 reads better. C2 pays for the one caller with a `selectOne` in four repositories.

## Answer follows argument (part 344)

- `MessageRepository.selectMany` gains the author generic `getOne` has: a where with
  `author: 'user'` answers `ReadonlyArray<UserMessage>`, asking for assistants from it is TS2322.
  The generic, its narrowing decode and its one WORKAROUND marker move from `getOne` to the list
  read; nothing is added. No production caller names an author on the list read; `getOne` does.
- Runs by status (L2.38, removed in L3.8 as no caller passed a status): rebuilt on the list read
  and `getOne`, it compiles with no cast and gives `FailedRun` for `status: ['failed']`. It costs 35
  more net source lines in `run.repository.ts` and a second WORKAROUND marker, and still has no
  caller. Not in the pick.
- An overload that answers an `Option` for `limit: 1` is not drawn: the rule forbids an option that
  changes the return type.

## D. Fakes

- The shared chat fakes do not change: they stand in for the whole service, `getOne` included, so a
  case still scripts `getOne` itself. No code leaves them.
- C1 rewrites the 11 `selectOne` mocks to answer a list. No fake honours an order or a limit; each
  answers what its case scripts.
- One case changes in kind: in the refresher's test one mock now answers two questions (every
  price, one model's), so it must read its where. A mock that ignores it fails that case (run).
- One assertion changes: the usage store's case now expects `limit: 1` in the options.

## E. Rules bent, lines to edit

- C1 bends the form line "one method per kind of statement: select one, select many"
  (`repositories.md:22`) and the verb list of `verb-marks-the-kind-of-work`. It folds `selectOne`
  away, which `minimal-inside-each-unit` allows on his word. Parts 67, 212 and 332 hold.
- C2 bends none of those, but keeps `FileRepository.selectOne`, which no production code calls.
- Both publish a list read on Run, user and usage whose only production use is one row.
- `.claude/rules/data/repositories.md:22`: "one select, taking an order and a limit; `getOne` over it".
- `.claude/rules/principles/names.md:58`, `:85`: drop `selectOne`; `getOne` is `selectMany` of one.
- `docs/knowledge/database.md:176`: add that `getOne` is the list read with a limit of one.
- `docs/knowledge/testing.md:78`: the example's `selectOne` becomes `getOne` or a `selectMany`.
- Unchanged and still true: `failures.md:50`, `functions.md:51`, `steps.md:17`, `units.md:79-82`,
  `glossary.md:502`, `ai.md:58` and `:136`, `roadmap.md:249` and `:822`.
- The drafts of L11 and L4 do not apply over C1 as they are: they edit the same files.

## Runs

- For each patch: type check 0 errors, `bun lint` no problems in 365 files; unit 87 files, 550
  tests passed (550 at HEAD).
- Integration, on my own Postgres 18 with the project's migrations: the six relational
  repositories' files and one probe, 53 passed at HEAD, 55 with C1, C2 and the status generic.
  Not rerun for the ordered limit, whose change is types alone, nor for the destructured form.
- Not run: `file.repository.e2e.ts`, which needs the S3 emulator; it compiles and lints.
