# Alignment: code that changes to meet data-and-deploy and always

Tree `/Users/v/lab/app-template`, branch `docs/rules-cleanup` at `fc554c4f7a`, read only. Each
section opens with the command that counted its places and what it printed. A place is listed
once, under the clause it breaks. always.md asks no code change.

## 1. Places the settled clauses now flag

| rule | `path:line` | what the code changes to |
|---|---|---|
| invariant-held-by-the-database (delete action, restored: every child of a record it belongs to takes its action, whether or not anything deletes the parent today) | `kernel/data/chat/chat.table.ts:24-26` (`chats.user_id`, `.references(() => users.id)`) | `.references(() => users.id, { onDelete: 'cascade' })`, with its migration. A chat is no row a past-period total sums, so it dies with its user. By `backend-behaviour-proven-on-the-backend` it gets its case: a user's delete drops their chats. |
| invariant-held-by-the-database (a closed set the write checks; the exception "values allowed must grow without a migration" removed) | `kernel/data/llm/llm-price.table.ts:12` (`model: text()`) | a `check` that `model` is one of the models the write accepts (`LlmModel`, `application/supporting/usage/domain/llm-usage/llm-usage.util.ts:9-11`). The list is declared in the table's file, because the data layer imports no model (`kernel/CLAUDE.md:24-26`). |
| invariant-held-by-the-database (same clause) | `kernel/data/llm/llm-usage.table.ts:45` (`model: text()`) | the same `check`. It keeps every model a stored usage holds, even after the app stops calling that model, so it is never stricter than the stored rows. |
| invariant-held-by-the-database (same clause; the comment that states the removed exception) | `application/supporting/usage/domain/llm-price/llm-price.model.ts:20-23` ("a new model needs no migration") | Rewrite the comment: a new model is a migration of the two checks. The stored field stays `Schema.String`, so a read never refuses a retired model. The usage's comment (`llm-usage.model.ts:35-38`) stays true. |
| invariant-held-by-the-database (a document column: a `check` on each field by its path, the field's type included) | `kernel/data/chat/chat.table.ts:29` (`context: jsonb()`) | `check`s, each passing on null: `compacted` is a string, and `headMessageId` is a string of a UUID's form (`MessageId`, `chat.model.ts:25-28`). |
| invariant-held-by-the-database (same clause) | `kernel/data/chat/run.table.ts:53` (`failure: jsonb()`) | a `check`, passing on null: `cause` is a string (`run.model.ts:15`). |
| invariant-held-by-the-database (same clause) | `kernel/data/chat/run.table.ts:56` (`usage: jsonb()`) | `check`s, passing on null: `model` is a string, and `promptTokens`, `outputTokens`, `cacheReadTokens`, `cacheWriteTokens` are integers (`run.model.ts:22-28`). |
| invariant-held-by-the-database (a `check` for each check SQL can state, detailed in this pass) | `kernel/data/chat/chat.table.ts:34-37` (`chats_title_check`, trim and non-empty only) | add `char_length(title) <= 120`. The model caps a title at 120 UTF-16 code units (`chat.model.ts:10-16`). `char_length` counts code points, which are never more than UTF-16 units, so the check never refuses a title the model accepts. |
| invariant-held-by-the-database (a check that existed before this pass, unstated in the table) | `kernel/data/chat/message.table.ts:20` (`text: text()`, no `check`) | a `check` that the text is not blank, e.g. `btrim(text) <> ''`. The model refuses blank text (`message.model.ts:31-35`). `btrim` trims spaces only, so this check is looser than the model's and never stricter. |
| repository-question-is-a-where (catalogue restored: a select-many takes a where with a record key) | `application/supporting/usage/data/llm-price.repository.ts:23-24` (`selectMany: () =>`) | `selectMany: (where: LlmPriceEntitySelectWhere) =>`. The where requires `model` as a value or a list. |
| repository-question-is-a-where (same) | `application/supporting/usage/data/llm-price.repository.ts:50-53` | `(where) => db.select().from(llmPrices).where(DbFilter.encode(llmPrices, where))`. |
| repository-question-is-a-where (same; T3 of the r4 fresh replay, already true under the draft) | `application/supporting/usage/data/llm-price.entity.ts:11-14` (`SetRequired<TableFilter<…>, 'model'>`, which admits `{ isNotNull: true }`) | a where whose `model` is a plain value or `{ in: […] }`, as `Keyed` makes a key a plain value (`packages/db/db-filter.ts:16-18`). |
| repository-question-is-a-where (same) | `application/supporting/usage/services/llm-price/llm-price-store.service.ts:72-75` (`list` → `prices.selectMany()`) | the store's read takes a where of the models it reads, handed on as `Where.encode(where)`. Its verb follows the naming rules (a read over a where). |
| repository-question-is-a-where (same) | `application/supporting/usage/services/facade/llm-price-refresher.service.ts:38` (`prices.list()`) | read the stored prices of the models the page listed: a where of `listed`'s models. `LlmPricePolicy.diff` (`llm-price-policy.ts:17-31`) matches a stored row only by a listed model, so it returns the same create and update sets (check file, row 2). |
| repository-question-is-a-where (same; the tests of the changed signature) | `application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts:76-81`; `application/supporting/usage/__tests__/services/facade/llm-price-refresher.service.test.ts:96,119,151`; `application/supporting/usage/__tests__/services/llm-price/llm-price-store.service.test.ts:147` | each passes or asserts the where. The e2e case reads by a list of models, and a stored model left out of the list is not returned. |

Counted by:

```
git grep -n -E "references\(|foreignKey\(" -- 'kernel/data/**/*.table.ts'      → 7 keys
git grep -n "onDelete" -- 'kernel/data/**/*.table.ts'                          → 5 cascades
  the 2 keys with no action: chat.table.ts:26 (changes), llm-usage.table.ts:41 (a summed child, kept)
git grep -n "model: text()" -- 'kernel/data/**/*.table.ts'                     → 2 (llm-price.table.ts:12, llm-usage.table.ts:45)
git grep -n "jsonb()" -- 'kernel/data/**/*.table.ts'                           → 3 (chat.table.ts:29, run.table.ts:53, :56)
git grep -n "check(" -- 'kernel/data/**/*.table.ts' | wc -l                    → 16
git grep -n -E "\.check\(|isMaxLength|isPattern|isNonEmpty|isTrimmed|isGreaterThan|NonEmptyString|makeFilter|Schema\.Int\b" \
  -- 'application/**/domain/**/*.ts' ':!**/__tests__/**'
  → the refinements of stored values: ChatTitle (chat.model.ts:13-17), message text
    (message.model.ts:31-35), LlmUsagePurpose (llm-usage.model.ts:12), NonNegativeInt / Nanousd
    (llm-usage.util.ts:14,17). RunLimit and LlmUsageLimit are settings, not stored. Compared
    with the 16 checks, two are unstated: the title's length and the message's non-blank text.
git grep -n "readonly selectMany: () =>" -- '*.ts' ':!repos'                   → 1 (llm-price.repository.ts:24)
git grep -n -E "selectMany\(\)|prices\.list\(\)" -- '*.ts' ':!repos'           → 3 callers (repository e2e :81, store :73, refresher :38)
git grep -n "selectMany: () =>" -- '*.ts' ':!repos'                            → the 4 price doubles above, plus 2 message doubles in
  chat tests that ignore their where (chat-context-builder.service.test.ts:42, chat-replier.service.test.ts:93): no change
```

Also, outside code (the rule no longer carries the claim):

- `docs/knowledge/database.md:60-62` lists the tables that cascade (`credentials`, `messages`,
  `runs`), and `chats` joins them. Its sentence on a key with no delete action, a row a limit
  sums, stays true.
- `tests.md › backend-behaviour-proven-on-the-backend` uses "a chat under a user nothing deletes"
  as its example of a key with no delete outcome (fix-r4.md:34, edit 10). Under the restored
  clause no such key exists, so the example goes with it. That edit is in tests.md, not in my two
  files.

## 2. Places the replays already found under these rules, the rule text unchanged

| rule | `path:line` | what the code changes to | where it was found |
|---|---|---|---|
| stored-record-declared-once (spelled by effect-model-variants) | `application/supporting/usage/domain/llm-usage/llm-usage.model.ts:25-46` (`outcome`, `model`, the four counts, `costNanousd`, `costEstimated`) | each takes `Model.FieldExcept(['update', 'jsonUpdate'])`, because the insert alone sets it | tier-r4-fresh.md T2, verified TRUE; `roadmap.md:1123-1125` |
| invariant-held-by-the-database (a sibling of the same parent: a key over the pair) | `kernel/data/chat/run.table.ts:55` (`assistantMessageId`, one-column key) | a foreign key over `(assistant_message_id, chat_id)` on `messages (id, chat_id)`, whose target `messages_id_chat_id_unique` exists (`message.table.ts:32`) | tier-replay-seen.md F2 (drift, the rule right) |

## Unverified

- A check like `title !~ '^\s|\s$'` would state the model's trim (`Schema.isTrimmed`) closer
  than today's `title = btrim(title)`, which trims spaces only. I have not checked whether
  Postgres's `\s` covers every character JavaScript's `trim` removes, so the title's trim is not
  listed as a place.
- That nothing outside the tree deletes users (check file, row 1).
- The SQL of the JSON-path checks is a sketch. None was run against Postgres.
