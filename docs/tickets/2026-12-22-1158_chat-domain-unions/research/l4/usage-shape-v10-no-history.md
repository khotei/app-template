# L4 without the history of prices: a delta over the ninth revision

Everything the ninth says stands unless a line here changes it. "Run" means I ran it in my copy
(the tree's code at `64d5737041`; `git diff --stat 64d5737041 HEAD -- . ':!docs/tickets'` is empty at
`cb7e773657`) on a Postgres 18 container of my own; "read" means I read the code.

**What waits for the owner: one question, the form of `update` (Decision 18).**

## What goes, returns, stays

- **Go:** Decisions 6, 8, 9, 10, 11, 12, 13, 15 and 16; rows 13 and 14 and the command's test; commit
  6; the `version` column and the regenerated `init`; `distinct on`; `LlmPriceVersionTakenError`;
  the clock case; the `Assumed:` lines on the typed error, on `stored` and on one insert each.
- **Return:** the table and its migration as at HEAD (one row a model, unique
  `llm_prices_model_index`, `updated_at`); `update`; the diff's two lists (`create`, `update`); the
  command's `created`, `updated` and `unchanged`.
- **Do not return:** `LlmPriceSet` and `LlmPriceUpdateWhere`; Decision 18's pick needs neither.
- **Stay:** Decisions 1 to 5, 7 and 14 (list the stored prices, then read the page: the guard needs
  that order); rows 1 to 6 and 10. Rows 7, 8, 9, 11 and 12 stay with the bodies below.
- **No migration and no `make reset`.** `make migration-check` exits 0.
- **No rename** of the reads (part 332).

## Decisions

**17. Decided (part 333): no history, and the update is guarded by what the refresh read.** The where
is `{ model, updatedAt }`, `updatedAt` as listed before the page was read. Two whole refreshes, run
through the real use case (Sonnet stored at 2000):

| | Guarded by `updatedAt` | No guard |
|---|---|---|
| our page 2010, the rival stores 2020 meanwhile | ours dies, 2020 stays | ours, the older page, overwrites 2020 |
| both pages 2010 | ours dies, 2010 stays: an empty alarm | written twice |
| our page 2000, the rival stores 2010 | ours writes nothing | the same |
| started together, five times | one stores, one dies, each time | both store, each time |
| no price stored, the rival inserts Sonnet | ours dies on `llm_prices_model_index`, its Haiku not kept; a rerun stores both | the same |

- **No guard** breaks two strict rules: `concurrent-rule-is-a-guard-in-the-write` (two refreshes are
  two writers) and `update-writes-only-what-it-changes` (four prices written as read).
- **Not taken:** the four read prices as the guard (run: the same answers, five fields in the where);
  a `revision` column (run: the same, but a new column and `make reset`).
- **A reach into `kernel/data`.** `Where.encode` made a `DateTime` a bare `Date`. Drizzle's filter
  type refuses that, and past the types it builds **no condition**: the statement was
  `where "id" = $1` alone (run). It now makes `{ eq: Date }`. No where used an exact time before.
- **Precision:** a `DateTime` holds milliseconds, the column microseconds. The app writes
  milliseconds, so they match. A row whose `updated_at` was written by hand with microseconds is
  never matched: every update of it dies (run).

**18. `open`: the argument of `update` (part 334).** The body's where is
`DbFilter.encode(llmPrices, Where.encode(where))` in each form (part 331).

| | (A) `update(set)` | (B) `update(set \| { set, where })` | (C) `update(price)`, drawn |
|---|---|---|---|
| The refresh's call | `prices.update(update)` | `prices.update(Arr.map(update, (price) => ({ set: price, where: { id: price.id, updatedAt: price.updatedAt } })))` | `prices.update(update)` |
| The body's where | `{ id: set.id }` | the pair's where, else `{ id: set.id }` | `{ model: price.model, updatedAt: price.updatedAt }` |
| The guard | none | the caller writes it | always there, from the price as read |
| Lost race (run) | **overwrites the rival's price** | dies with the pair | dies |
| Types | `LlmPriceSet`, the update variant | `LlmPriceSet`, `LlmPriceUpdateWhere`, `LlmPriceUpdate` | none new: the model |
| `update-writes-only-what-it-changes` | breaks it here | meets it with the pair | meets it: a whole record under a guard |

- **My pick: (C).** It is your "model instead of set" with your single argument, and it builds the
  where for the caller, as part 333 asks. The diff hands back each stored price at the listed
  values, with `updatedAt` still as read, so one model holds the key, the guard and the new values.
  `model`, `createdAt` and `id` are not written.
- **Why not (B) here.** A price passed bare to (B) compiles, since a price has every field of a set,
  and it loses the guard without a word (that is run (A)). The price has no second where to need.
- **What (C) costs.** `repository-question-is-a-where` says a write takes a where; here the
  repository writes it. Its strict part holds: the key is required, so no update reaches every row.
  The form part departs, and chat's two updates side against it, so it rests on your word.
- **Not taken from part 333's reading:** the diff handing back `{ set, where }`; a kernel function
  `Where.buildAsRead(read, key)`, which I built and which passed every check, reusable for any guard
  on `updatedAt`; `update(set, read)`. (C) needs none of them.
- **In chat (L11's, not drawn).** Of chat's 8 update calls in the source (3 of `chats`, 5 of `runs`)
  **none is (A) and all 8 are (B)**: a chat's where adds `userId`, once also "no title"; a Run's adds
  its earlier status, which the new Run no longer holds, so (C) as drawn cannot serve it. Usage's one
  statement is by `model` alone today. One signature `({ set, where })` would change both of chat's
  repositories, those 8 calls and about 15 in tests.

**19. `insert` and `update` take one record or a list (part 332).** One answers its model, a list
the list, in its order; an empty list writes nothing. Both are written as overload declarations.
- **`insert` of a list is one plain statement;** a taken model stores none of it.
- **`update` of a list is one guarded statement a record**, inside the caller's transaction.
  - If the third of five matches no row, it dies there, and the transaction takes back the first two.
    Outside a transaction those two would stay (run with a list of two). The defect does not name the
    record.
  - **It bends two rules, on your word:** `variation-is-a-value` (form: "a write that sets other
    values on each record is one call per record") and the letter of `write-opens-no-transaction`
    (strict: "a write is one statement"; it still opens none).
  - **Not taken, one statement:** Drizzle's driver we use has no builder for it, so each price column
    is a hand-written `case id when … then …::integer end`. It runs, but a stale record answers one
    row fewer and the others are written, so it needs a count and the transaction all the same.
  - **Not taken, a loop in the use case:** no rule bends, but it is against your word.
- **The cost:** only tests call the form for one record, and `selectMany`'s `options`. The compiler
  accepts a wrong answer from an overload's body, so two integration cases hold the answers.

**20. A lost race is a defect,** in the insert and the update, as for every write of the tree and as
`write-names-its-rows` asks. The transaction stays, since a refresh is one insert and several updates.
The command stores nothing, exits 1 and prints a stack trace, not a sentence (run in a real process):
```
ERROR (#2): NoSuchElementError: NoSuchElementError                 the update
ERROR (#2): effect/sql/SqlError: PgConnection: Query failed        the insert
  … [cause]: duplicate key value violates unique constraint "llm_prices_model_index"
```
- **Not taken: a typed refusal.** You asked for a sentence in part 287, for the versions now gone. It
  would bring back an error, the command's refusal and its test (the ninth's commit 6, about 250
  lines). It must be caught outside the transaction, which a refused insert leaves aborted.

**21. The read of one is `getOne`,** failing `LlmPriceNotFoundError`, as chat's `getOne` does. The
meter turns that failure into the code's default price. Chat has no `selectOne`; `selectOne` with an
`Option` stays on `LlmUsageRepository`, where no usage is an answer.

## Examples that change

- Sonnet stored at 2,000 and a page that lists 2,010: the row holds 2,010 and a moved `updatedAt`.
- Sonnet stored as listed: nothing is written, and `updatedAt` stays.
- A page of Haiku and Sonnet both dearer, a rival changing Sonnet as it is read: the refresh dies,
  the rival's price stays, and Haiku's change is taken back.

## Assumed

- `[N:ai] Assumed:` **the price's row is found by `model`, not `id`.** Options: `model`, as today and
  as you wrote it (parts 276, 331); `id`. Both are unique. Pick `model`.
- `[N:ai] Assumed:` **a lost race stays a defect** (Decision 20). Options: that; a sentence. Pick the
  first.
- `[N:ai] Assumed:` **`updated` prints the whole new price**, as today.

## Question

`[Q:ai]` **Does `LlmPriceRepository.update` take the price itself, as read and with its new values
(C), for one or a list?** Recommended: yes. (B) then stays for chat, in L11.

## Size, and what ran

| `git diff -M` against HEAD's code | The ninth | This |
|---|---|---|
| Source | 38 files, +673 −780 | 36 files, +652 −755 |
| Tests | 31 files, +1,262 −1,434 | 30 files, +1,197 −1,433 |
| Docs and instructions | 12 files, +181 −203 | 11 files, +169 −195 |

- **Clean:** type check, lint, format, `make doc-lint`, `make migration-check`, 540 unit cases, 35
  integration cases (usage's and the two `llm` tables').
- **21 breaks, each seen red:** the guard, the key, the whole where, the check for no row, the moved
  `updatedAt`, the transaction, the order of the two reads, the list insert one by one, the three
  overload answers, the empty insert, both reads' wheres, the options, the kernel's bare `Date`, two
  of the diff, three of the refresh's calls.
- **The commits** are the ninth's 1 to 5 and 7. Commit 5 holds the prices, the kernel's change first.
- **The diffs** apply to an export of HEAD `cb7e773657` (`git apply --check`).

## Unverified

- `make check` whole, `make test-e2e`, `make llm-prices` on the live page or a real stage.
- (B) is built and run, but its unit double is not adapted, so its patch leaves one test file red.
- Each commit of the new order on its own: only the whole was checked.
- The new doc lines, as they act on an agent.
