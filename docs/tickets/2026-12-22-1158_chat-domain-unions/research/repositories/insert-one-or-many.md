# One `insert` and `update` for a record or many: the research

What a workflow of four `researcher`s (`opus high`) returned on 2026-12-24 for the owner's parts 300
and 301 of [request.md](../../request.md): one read Drizzle's pages and its code at the pin and ran
statements on its own Postgres; one listed every write of the repositories with its callers and read
the rules; one built four forms in a scratch copy under the type check and the lint; one tried to
disprove the three. 782,638 tokens, 131 tool calls. The main session reran none of it. Nothing is
drawn into a Shape: the owner picks first.

The letters differ between the reports. In this file's first section and in the skeptic's text: (A)
an overload, (B) `insert` with `insertMany`, (C) always a list, (D) one row and the caller's loop, as
drawn. The report on the types names its own four under its heading. Beside this file, that
report's diffs over the ninth revision of L4: `insert-overload-declarations.diff`,
`insert-conditional-generic.diff`, `insert-and-insert-many.diff`, `insert-always-many.diff`.

## The skeptic: what stands, what the three missed, its recommendation

**CLAIMS**

My runs are in `/private/tmp/claude-501/s/081770698815/scratchpad/rsm-skeptic` (`p.ts`, `t/q.ts`): drizzle-orm 1.0.0-rc.6 and effect 4.2.1, on my own Postgres 18 container, since removed.

1. `.values([...]).onConflictDoNothing().returning()` answers only the inserted rows, always as an array. **Stands.**
   - `insert.ts:151-152`: both `values` overloads return one type. `pg-core/effect/insert.ts`: the answer is `TReturning[]`.
   - Run: sent c, b, a with b taken; c and a came back and stayed stored.

2. `batch`, `pipeline`, `parallel`, `bulkInsert`, `bulkUpdate` are absent from our driver. **Stands.**
   - Run: `m in db` is false for all five. The pinned comments name them only for `drizzle-orm/postgres/effect`.

3. An overloaded method on one `Effect.fn` fails without a cast. **Stands.**
   - Run: TS2322. Overload declarations compile without `as`, but they also compiled with the two answers swapped.

4. A function passed by name takes the last overload. **Stands, but costs little here.**
   - Run: `Effect.forEach(fs, p.insert)` gives TS2769; the lambda compiles.
   - `callback-is-a-lambda` (`effect/functions.md:83`, form for this case) already asks for the lambda, and the plan writes one.

5. Rules as quoted. **Stands in part.**
   - `variation-is-a-value` (`units.md:62`, form): the sentence is real, but it is an Applicability line, and "sets other values on each record" reads most naturally as updates. Applying it to inserts is an interpretation. It is weak ground against a list insert.
   - `repository-question-is-a-where`: "one method per kind of statement" is form. `name-carries-its-role` is form and lists no `insertMany`.
   - `write-opens-no-transaction` is strict: one statement, so no loop inside a repository.
   - `overloads-are-call-signatures` is strict and permits A.
   - `generic-carries-the-variant` is form and concerns variants of a union; one-or-many is arguably outside it.

6. One production flow writes many. **Stands.**
   - Grep of the copy: 7 one-row inserts, 1 `insertCredential`, 1 loop; 9 updates, each one call per record. `llmModels` has two entries.

7. A many-row insert can still name the taken version. **Stands, if rows are compared by id.**
   - C.diff compares minted ids and names the first missing. It names one, not all, unless the error changes shape.

**CONTRADICTIONS**

- How to find the taken row: "drizzle" compares (model, version) pairs, "types" compares ids. **Ids hold.** With a key sent twice, one row is skipped but its pair is still returned, so the pair comparison misses it. Production cannot send duplicates today, because the page decoder maps over `llmModels`.
- Casts: "codebase" says an overload compiles without a cast; "types" says it needs `as` or a declaration. They agree: the declaration is the cast-free form. Checking each side in its own `Effect.fn` leaves only the dispatch unproven.
- Atomicity: "drizzle" option 4 calls one statement atomic without a transaction; its option 1 needs one. Both hold: a plain insert fails whole, a conditional one does not.
- The plan contradicts itself. `usage-shape-v9.md:605` says "one statement would commit whole by itself". That is **false** for its own `on conflict do nothing` insert (claim 1's run). Every form needs `transaction.run`.

**MISSED**

- Drizzle's Insert page says `onConflictDoNothing` "will cancel the insert if there's a conflict". For many rows it skips only the conflicting ones.
- Two kinds of refusal differ. Without a transaction, when a column refused the second row, one statement stored nothing and the loop kept the first row. So under A, B or C the e2e "dies and stores no price when Postgres refuses the second" would pass without the transaction. The rival e2e would still need it, by reading.
- Order of rivals: two loops in opposite order deadlocked (`DeadlockError`, a defect here). In the same order, the second failed typed. One statement in opposite order did not deadlock in one run, which is no guarantee. The refresh is safe because both rivals follow `llmModels` order.
- Order of `returning`: the insert kept the sent order. `update ... from (values ...)`, sent c, a, zz, b, returned a, b, c and silently dropped the unmatched zz. An `update` of many must therefore match by key and compare counts, since a missed row must be a defect (`write-names-its-rows`, strict).
- `update` does not mirror `insert`: it takes `set` and `where`. One set over many rows is a wider where; different sets need a new statement shape. No production caller needs either.

**RECOMMENDATION**

1. Take (D), one row with the caller looping, for every repository and for both `insert` and `update`, because only one flow writes many and it writes at most two rows.
2. It costs one extra round trip on a two-price refresh and edits no rule line, though `usage-shape-v9.md:605` should drop its false reason.
3. If you want a many-row insert now, take (B) on `LlmPriceRepository` alone: `insertMany` compiles without a cast, its body is checked, and it mirrors `selectOne`/`selectMany`.
4. (B) costs a second body, an empty-list branch, a comparison by id and a one-row `insert` that only tests call, and it edits three form lines: the `Repository` verbs in `name-carries-its-role`, "one method per kind of statement" in `repository-question-is-a-where`, and the "one call per record" line of `variation-is-a-value`.
5. I would not take (A), your overload: it reads well at the call, but the compiler does not prove that one record gives one model, the test double needs the same overload, and it needs the last two of those edits plus an exception in `effect-function-form`.
6. I would not take (C) either: it would make the seven one-row production inserts wrap and unwrap an array for one caller's benefit, and it edits the same two lines, "one method per kind of statement" (to say an insert takes a list) and "one call per record".

**Unverified:** no form was run in the repository's own e2e; the effect on those tests is reasoned from their code and my SQL runs.

## Drizzle at the pin, under its Effect driver

Drizzle at the pin inserts many rows with one statement, `db.insert(t).values([a, b]).returning()`, which runs as an Effect under the project's driver. `values` is overloaded for one row or an array, but `returning()` always yields an array, even for one row. "Model in, model out; array in, array out" would therefore be our repository's overload, not Drizzle's. With `onConflictDoNothing`, only the inserted rows come back, so the taken ones are found by comparing sent with returned. An empty array throws, and nothing chunks. For many updates with different values, our driver has no dedicated method: it takes `update ... from (values ...)`, `case when`, or an upsert with `excluded`. The "Advanced" section also lists `batch` and "Bulk inserts & updates" (`bulkInsert`, `bulkUpdate`), but those belong to another Drizzle driver, `drizzle-orm/postgres`, and are absent from ours. For the refresh, one statement and the loop are equally atomic inside `transaction.run`. The app has two models, so one statement saves at most one round trip; its other gain is that the error can name every taken version.

### Facts

- (read) The project's driver is drizzle-orm/effect-postgres over PgClient; installed: drizzle-orm 1.0.0-rc.6, effect and @effect/sql-pg 4.2.1. What showed it: kernel/data/database.client.ts:1,35-38; packages/db/db.client.ts:12; package.json files under packages/node_modules
- (run) values() takes one row or an array; the result with returning is TReturning[] in both cases; values([]) throws synchronously. What showed it: repos/drizzle/drizzle-orm/src/pg-core/query-builders/insert.ts:151-158,384; probe: 'values() must be called with at least one value'
- (run) Sent c, b, a with b taken: c and a came back, in sent order. All taken: []. Without returning: a result object with rowCount. What showed it: probe.ts on postgres:18-alpine through effect-postgres
- (run) A key repeated inside one statement: do nothing keeps the first row; do update fails with 'cannot affect row a second time'. What showed it: probe.ts
- (run) These also run under our driver: insert..select, with..insert, $dynamic, placeholders inside values([...]), upsert with excluded. What showed it: probe.ts, probe2.ts
- (run) batch, pipeline, parallel, bulkInsert and bulkUpdate are absent from our db object. What showed it: probe.ts: `m in db` is false for all five
- (read) drizzle-orm/postgres/effect has all five as Effects, but needs DrizzlePostgresClient instead of PgClient. batch and pipeline refuse to run inside a transaction; bulkInsert joins one. What showed it: drizzle-orm/src/postgres/effect/driver.ts (make, class methods), session.ts:181-190; postgres/utils.ts:60; repos/drizzle/postgres/src/effect/DrizzlePostgresClient.ts:72-80
- (read) bulkInsert offers no conflict clause or returning, only chunk, atomic, onProgress; it chunks by at most 64 rows by default. bulkUpdate takes different values per row, matched by `by`, through unnest. What showed it: drizzle-orm/src/postgres/session.ts:32-44; postgres/effect/driver.ts; repos/drizzle/postgres/src/connection.ts:224-236; https://orm.drizzle.team/docs/bulk-inserts-updates.md
- (run) Different values per row under our driver: update().set().from(sql`(values ...) as v(...)`).where().returning() and `case when` in set both work. The same set for many rows is one update with a wider where. What showed it: update.ts:116,487; probe2.ts
- (run) Our driver does not chunk: 65,535 parameters pass and 65,538 fail with 'Bind parameter count exceeds 65535'. At 8 columns that is 8,191 prices. What showed it: probe.ts; repos/effect/packages/sql/pg/src/PgProtocol.ts:726; the row count is arithmetic
- (read) A builder is itself an Effect, failing with EffectDrizzleQueryError; DbQuery.orDie turns that into a defect. What showed it: effect-core/query-effect.ts:17-27; effect-postgres/session.ts:17-20; packages/db/db-query.ts:23
- (run) Drizzle queries join DbTransaction.run, which is SqlClient.withTransaction on the same client: a failure after a partial insert left no row. What showed it: packages/db/db-transaction.ts:14; probe.ts 'rolled' case, using withTransaction directly
- (run) The loop sends one statement per row, in turn. 200 rows took 659 ms against 4.7 ms for one statement (one local run in Docker, statement logging on). What showed it: probe.ts; the server log shows 400 single-row inserts for the two 200-row loops
- (read) The refresh stores at most two prices: the page is read only for llmModels, which lists two. What showed it: l4v9d-check: llm-usage.util.ts:9; llm-price-page.client.ts:107
- (run) @effect/sql has sql.insert([...]), sql.updateValues([...], alias) and sql.in. The first two ran; they are the alternative the project's instructions name, not the proposal. What showed it: repos/effect/packages/effect/src/sql/Statement.ts:580-611; probe2.ts

### Options

**1. One statement for many**

```ts
insertMany: (prices: Arr.NonEmptyReadonlyArray<LlmPriceFields>) => Effect<ReadonlyArray<LlmPrice>, LlmPriceVersionTakenError>

db.insert(llmPrices).values(rows)
  .onConflictDoNothing({ target: [llmPrices.model, llmPrices.version] })
  .returning({ model: llmPrices.model, version: llmPrices.version })
// taken = sent pairs missing from the returned ones; any taken: fail

prices.insertMany(changes).pipe(transaction.run)
```

- **Gains:** One insert round trip. The error can name every taken version (or the first, keeping today's shape).
- **Costs:** Needs a comparison of sent with returned, and a guard for an empty diff. The other rows are already inserted when the refusal is seen, so it still needs the transaction to roll back.

**2. The loop as drawn**

```ts
insert: (price: LlmPriceFields) => Effect<LlmPrice, LlmPriceVersionTakenError>

Effect.forEach(changes, (price) => prices.insert(price)).pipe(transaction.run)
```

- **Gains:** One single-row method; no row back means this one is taken. An empty diff needs no guard. The transaction makes it atomic.
- **Costs:** N insert round trips, here at most 2. Stops at the first taken version, so the error names only that one.

**3. Overload over option 1's statement (the owner's idea)**

```ts
insert: {
  (price: LlmPriceFields): Effect<LlmPrice, LlmPriceVersionTakenError>
  (prices: Arr.NonEmptyReadonlyArray<LlmPriceFields>): Effect<ReadonlyArray<LlmPrice>, LlmPriceVersionTakenError>
}

prices.insert(changes).pipe(transaction.run)
```

- **Gains:** One name for both. Round trips, error and atomicity as option 1.
- **Costs:** Our code must unwrap the single row, since Drizzle always returns an array. How it types through Effect.fn and Layer.mock was not tried.

**4. Plain many-row insert, reading the unique violation**

```ts
db.insert(llmPrices).values(rows)
// catch SqlError with reason UniqueViolation, constraint 'llm_prices_model_version_index'
```

- **Gains:** One round trip, and the statement is atomic without a transaction.
- **Costs:** The typed reason holds only the constraint name. The model and version sit in the driver's detail text, for the first conflict only: 'Key (model, version)=(c, 1) already exists.'

### What contradicted the question or the brief

- Drizzle's own overload is on the input only; its output is always an array.
- Today's Advanced list has a 'Bulk inserts & updates' page that the brief did not name. Its methods exist at rc.6, but only on drizzle-orm/postgres and its Effect twin.
- The bulk page says the HTTP drivers lack these methods, and does not say effect-postgres lacks them too.
- The tree's current LlmPriceRepository.insert already takes a non-empty array and writes one statement (application/supporting/usage/data/llm-price.repository.ts:16,30); the ninth plan replaces it with the one-row insert.

### Not done

- That RETURNING always keeps the sent order was observed, not confirmed as a Postgres guarantee; match by key.
- drizzle-orm/postgres/effect was read, not run; moving kernel/data and Alchemy's PostgresLayer to it was not assessed.
- No option was built or type-checked in the repository; two real rival transactions were not run.
- The Postgres container I started was removed; the probes remain in /private/tmp/claude-501/s/081770698815/scratchpad/rsm-drizzle.

## The codebase and the rules

Only one production flow, the price refresh, writes several rows through a repository, and it can write at most two (`llmModels` has two entries). With the plan applied there are 9 production insert calls: 7 one-row inserts, 1 credential insert, and that loop. All 9 production update calls write one record, and none would send several rows different values.
The rules favour (D) as drawn. `variation-is-a-value` (form) says "A write that sets other values on each record is one call per record", and no rule forbids an overload outright. (B) goes against two form lists that name one `insert`; (A) and (C) need edits to three or four rules.
For the plan's conditional insert, "many" is one statement that returns only the rows it stored. The refused row must then be found by comparing sent with returned, and the transaction is still needed because the other rows are stored.
"Many" for `update` is either what the where already allows (one set, several rows) or a new statement form that nobody calls.
In my type probe, the overload keeps the variant only for lists of one variant. It also stops today's one-row doubles from compiling, unless they only die.

### Facts

- (read) ChatRepository, same in both trees. insert(ChatFields) returns Chat; update(set, where) returns {updatedAt}; delete(where) returns void. One-row callers: insert user-chat-controller.ts:93; update :115, reply-to-message.use-case.ts:132, title-chat.use-case.ts:63; delete user-chat-controller.ts:125. Many: none. Tests: chat.repository.e2e.ts:51-321, one row a call. What showed it: application/core/chat/infra/data/chat.repository.ts:38,43,55; grep of write calls over tracked files
- (read) MessageRepository, same in both trees. insert<F extends MessageFields>(fields: F) returns F & {createdAt, id}; no update or delete. One-row callers: ask-message.use-case.ts:59, reply-to-message.use-case.ts:138. Many: none in production. One test loop, message.repository.e2e.ts:147, moves the clock a second after each item, so one statement could not replace it. What showed it: application/core/chat/infra/data/message.repository.ts:83; same grep
- (read) RunRepository, same in both trees. insert<F extends RunFields> returns the variant of F's status; update<T extends Run>(set, where) returns the variant of T's status. One-row callers: insert ask-message.use-case.ts:60, retry-message.use-case.ts:58; update ask:87, reply:79, 81, 86, 143, retry:71. Many: none. Its update where takes one id. What showed it: application/core/chat/infra/data/run.repository.ts:20,32,40; same grep
- (read) UserRepository, same in both trees. insert(UserEntity) and insertCredential(CredentialColumns) return void, not a model. One-row callers: user-store.service.ts:45 and :46; tests user.repository.e2e.ts:30-135. Many: none. What showed it: application/generic/user/data/user.repository.ts:17-18
- (read) LlmUsageRepository. HEAD: insert(row) returns void, called at llm-usage-store.service.ts:44, plus three test loops (llm-usage.repository.e2e.ts:123, 153, 216). Plan: insert(fields) returns LlmUsage, called at user-llm-usage-meter.ts:77 and by one test helper (:61); no loop is left. What showed it: application/supporting/usage/data/llm-usage.repository.ts:35; copy: infra/data/llm-usage.repository.ts:56
- (read) LlmPriceRepository at HEAD. insert(NonEmptyReadonlyArray<LlmPriceColumns>) returns void, one statement; its one production caller, llm-price-store.service.ts:45, maps rows and guards the empty list (:44). update(set, where) returns void and is looped at :60-68: the only place that gives several rows different values. What showed it: application/supporting/usage/data/llm-price.repository.ts:16-18,29-32
- (read) LlmPriceRepository in the plan. insert(LlmPriceFields) returns LlmPrice or fails LlmPriceVersionTakenError; there is no update. Many: refresh-llm-price.use-case.ts:35-37 only. Tests write one row a call. What showed it: copy: application/supporting/usage/infra/data/llm-price.repository.ts:33,63-79
- (read) FileRepository has no production caller. insert(file) returns the byte count. Its delete already takes one id or a list as a value of the where (`Arr.ensure`): a one-or-many precedent without overloads. What showed it: kernel/data/file/file.repository.ts:47,56,83-90; file.entity.ts:23; kernel/CLAUDE.md
- (read) Why the plan moved to one row: Decision 6 (a refresh only inserts), Decisions 10 and 11 (a version guard, a typed refusal). The plan's own assumption weighs a list in one statement plus an empty-list branch, and picks one insert each by variation-is-a-value, at the cost of keeping the transaction. Its history: e059c1c526 introduced the list; b90981661c and 4e31a77c48 followed. What showed it: research/l4/usage-shape-v9.md:605 and Decisions 6, 10, 11; git log -S 'NonEmptyReadonlyArray<LlmPrice'
- (run) Narrowing under an overload: a one-variant list keeps its variant for message and Run inserts. A mixed literal such as [user, assistant] matches no overload. A mapped-tuple generic did keep each element's variant. Run's update<T> is by reasoning only: a mixed list would widen T to the union. What showed it: tsc 7.0.2 over scratchpad/rsm-codebase/probe.ts: m1, m2, r1, r2 pass; lines 70 and 85 give TS2769; m4 passes
- (run) One Effect.fn over `one | many` is not assignable to the overloaded method. Overload declarations over two Effect.fn's, split by `'model' in fields`, compile without a cast. A ReadonlyArray that may be empty matches no overload. What showed it: probe.ts:24 TS2322, :56 TS2769; probe2.ts `ok` passes
- (read) variation-is-a-value (form): "A write that sets other values on each record is one call per record". Favours D; against A, B and C. The plan and its review read it as covering inserts; the text says only "a write". What showed it: .claude/rules/principles/units.md:71; usage-shape-v5-review.md, D3
- (read) repository-question-is-a-where: "one method per kind of statement: select one, select many, insert, update, delete" (form). name-carries-its-role lists `insert`, no `insertMany` (form). Both are against B; A, C and D fit. What showed it: .claude/rules/data/repositories.md:22; principles/names.md:58
- (read) write-names-its-rows: "an insert or an update returns the record as stored" (form). Fits D; silent on a list. "A typed answer to a lost race is added behaviour, outside this rule." What showed it: .claude/rules/data/repositories.md
- (read) write-opens-no-transaction (strict): "a write is one statement". A list form must be one statement, never a loop inside the repository. D fits: each call is one statement. What showed it: .claude/rules/data/repositories.md
- (read) overloads-are-call-signatures (strict) allows A in one spelling: "the call signatures of one object type, or a function's overload declarations". generic-carries-the-variant (form) bans "an overload per variant" of a union; one-or-many is not such a variant, so it is silent on A. What showed it: .claude/rules/typescript/typescript.md:66-90
- (read) effect-function-form (form) makes a service's method an `Effect.fn`: A departs, since its outer function cannot be one. effect-module-for-the-shape (form) names "an effect per element of a list `Effect.forEach`": favours D. What showed it: .claude/rules/effect/functions.md; effect/modules.md:44
- (read) minimal-inside-each-unit (form) removes code "no production path" reads: against a list side on the repositories without a many-caller (A, B). behaviour-only-as-asked (strict) allows only what is asked: A on every repository needs the owner's request. What showed it: .claude/rules/principles/simplicity.md
- (read) one-concept-one-form (form): every relational insert in the plan takes one record, so A, B and C each depart from their neighbours. parameters-readable-at-the-call, unit-keeps-one-purpose, name-and-body-say-one-thing and update-writes-only-what-it-changes do not decide between the forms. What showed it: .claude/rules/principles/{words,functions,units}.md; data/repositories.md
- (run) No rule names a non-empty array type for a parameter. What showed it: grep -rniE 'NonEmpty|non-empty|array' .claude/rules: only a filterOrFail example and unrelated lines
- (run) A two-row conditional insert with one row taken returned 1 row and stored it. A pair repeated inside one statement returned 1 row, with no error. What showed it: psql on my own postgres:18-alpine container (since removed): `values ('haiku',1),('sonnet',1) on conflict (model, version) do nothing returning model, version` gave haiku only
- (read) Drizzle's values() takes one value or an array, and throws on an empty array, so a list form needs an empty branch that forEach does not. What showed it: repos/drizzle/drizzle-orm/src/pg-core/query-builders/insert.ts:151-158
- (read) What the tests hold: the repository case and the use-case case compare the error's {model, version} with Sonnet and 1; the command's case reads error.model. The unit test expects two recorded inserts. The error can still name one row if the repository picks the first missing pair; naming all needs a new error shape. What showed it: copy: llm-price.repository.e2e.ts:76-96; refresh-llm-price.use-case.e2e.ts:67-87; refresh-llm-price.use-case.test.ts:66-69; refresh-llm-price.command.ts:39
- (run) Different values per row in one update is `update ... from (values ...)`, which returned both changed rows in Postgres. Drizzle's update builder has `from`, typed for a table, subquery, view or SQL. What showed it: same psql run; repos/drizzle/drizzle-orm/src/pg-core/query-builders/update.ts:487
- (read) Doubles that answer an insert, in the plan (8): chat-repository.test-fake.ts:47, 95, 120; ask-message test :405; retry-message test :238; user-store test :72; user-llm-usage-meter test :115; refresh-llm-price test :29. There is no FileRepository double. What showed it: grep of Layer.mock and double methods over tracked tests
- (read) Doubles that answer an update (7): chat-repository.test-fake.ts:49, 122; ask-message test :222; retry-message test :185; reply-to-message test :137, 759; user-chat-controller test :133. Two more only die (reply-to-message test :755, 846). What showed it: same grep
- (run) Against an overloaded model-returning insert, one-row doubles fail to compile, with typed, untyped or no arguments. A double that only dies compiles; so does one with the same two-way dispatch. What showed it: probe.ts:45, 48; probe2.ts:33 TS2322; `double` and `dies` pass

### Options

**(A) overload: one in, one out; list in, list out**

```ts
readonly insert: {
  (fields: LlmPriceFields): Effect.Effect<LlmPrice, LlmPriceVersionTakenError>
  (fields: Arr.NonEmptyReadonlyArray<LlmPriceFields>): Effect.Effect<Arr.NonEmptyReadonlyArray<LlmPrice>, LlmPriceVersionTakenError>
}
prices.insert(price)
prices.insert(changes) // after an empty-list check
```

- **Gains:** One name. The 7 one-row production inserts stay as written. The refresh sends one statement instead of up to two.
- **Costs:** On all 6 relational repositories: 6 signatures and bodies, and up to 8 insert doubles (7 more if update is overloaded), for 1 caller. A list side without a caller is dead code under minimal-inside-each-unit. The price repository alone: 1 body, 1 caller, 1 double. Rule edits: variation-is-a-value: "An update that sets other values on each record is one call per record; an insert of several is one call." repository-question-is-a-where: "an insert takes one record's fields, or a non-empty list of them, by overload declarations." write-names-its-rows: "an insert of a list returns the records in the order given, and fails when it stores fewer; its caller runs it in a transaction." effect-function-form: "an overloaded method is overload declarations over one Effect.fn per side."

**(B) insert and insertMany**

```ts
readonly insert: (fields: LlmPriceFields) => Effect.Effect<LlmPrice, LlmPriceVersionTakenError>
readonly insertMany: (fields: Arr.NonEmptyReadonlyArray<LlmPriceFields>) => Effect.Effect<Arr.NonEmptyReadonlyArray<LlmPrice>, LlmPriceVersionTakenError>
prices.insertMany(changes)
```

- **Gains:** Mirrors selectOne and selectMany. Plain Effect.fn's, no overload. Added to the price repository alone: 1 repository, 1 caller and 1 double change; the rest stay.
- **Costs:** In production the price's one-row insert would have no caller left, only tests. Rule edits: name-carries-its-role, the Repository row: add `insertMany`. repository-question-is-a-where: "insert one, insert many". The same edits of variation-is-a-value and write-names-its-rows as (A).

**(C) always a list**

```ts
readonly insert: (fields: Arr.NonEmptyReadonlyArray<LlmPriceFields>) => Effect.Effect<Arr.NonEmptyReadonlyArray<LlmPrice>, LlmPriceVersionTakenError>
const [chat] = yield* chats.insert([{ userId }])
```

- **Gains:** One signature and one body. The shape the price insert has at HEAD.
- **Costs:** Everywhere: 6 repositories, 7 one-row production callers and about 69 test calls (my regex count) wrap and unwrap, and 8 doubles change. The price alone: 1 repository, 1 caller, 15 test calls, 1 double, and it differs from its neighbours. A mixed list loses its variant. Rule edits: repository-question-is-a-where: "an insert takes a non-empty list of records' fields"; plus the edits of variation-is-a-value and write-names-its-rows as in (A).

**(D) as drawn: one row, the caller loops**

```ts
readonly insert: (fields: LlmPriceFields) => Effect.Effect<LlmPrice, LlmPriceVersionTakenError>
Effect.forEach(changes, (price) => prices.insert(price)).pipe(transaction.run)
```

- **Gains:** 0 repositories, callers, doubles or rules change. The refusal names its row with no comparison. An empty list writes nothing without a branch. Generics keep each record's variant.
- **Costs:** One round trip per row, at most 2 today. The refresh keeps its transaction. A future flow of many rows would pay per row.

### What contradicted the question or the brief

- This choice was already weighed: the plan's assumption (usage-shape-v9.md:605) and review item D3 (usage-shape-v5-review.md) both consider one insert of a list. D3 calls one multi-row insert atomic by itself; that predates the conditional insert, and my run shows a conflict now leaves the other rows stored.
- So the drawn doc comment 'fails, storing nothing' would be false for a list called outside a transaction.
- 'A record in, a model out' does not hold everywhere: UserRepository.insert returns void, and MessageRepository.insert returns the fields with id and time, not the Message.
- The atomicity test (Postgres refuses the second price) would probably stop proving the transaction under a list form, since one statement fails whole. The lost-race test should still prove it. Reasoned, not run.

### Not done

- The optional patch in the copy's working tree is included: it changes the read (selectLatest to selectMany), not the insert.
- Drizzle's web pages (Insert, Update, Advanced) were not opened; I read only the pinned insert and update builders.
- No repository was rebuilt in any of the forms and no project test was run. The probes check types against the real models, and SQL in plain psql.
- How the lint and the Effect language service treat overload declarations is unverified; my probe ran with the plugin off.
- Callers were found by text search, not by the compiler's reference search.

## Four forms built under the type check (its letters: A overloads, B a conditional generic, C `insert` and `insertMany`, D always a list)

Yes at the call site, but not inside the method: a call can be typed "record in, model out; array in, array out", yet the compiler never proves the body keeps that promise.
Overloads (A) and the conditional generic (B) both pass the type check and lint, but only through an `as` or a `function` overload declaration, whose body TypeScript barely checks.
With the two answers swapped on purpose, A and B still compiled with 0 errors, and at run time one record returned an array.
`insert` plus `insertMany` (C) and always-an-array (D) compile and lint clean with no `as`, and the compiler checks their bodies.
Drizzle's `.values(one | many)` is not the single/many precedent it looks like: both overloads return the same type, and `.returning()` always gives an array.
In the places I read, Effect pairs names where the answer differs: `offer`/`offerAll`, `set`/`setMany`.
The many-row conditional insert is 19 lines against 17 for one row, and the error still names one model and version, the first refused in the order sent.
It needs the transaction as much as today's loop does, because Postgres stores the rows that did not conflict.

### Facts

- (run) The untouched copy of the plan is green: type check, lint and format. What showed it: effect-tsgo 0.77.1 `-b --force` exit 0; `bun lint` 'No problems in 365 files'; `bun fmt --check` exit 0
- (run) Effect.fn does not keep overloads: given an overloaded generator it returns only the last signature. A parametric generator keeps its type parameter. What showed it: Emitted d.ts: `o1: (many: readonly number[]) => Effect<readonly string[]>`, `o3: <A>(value: A) => Effect<A>`. Signature: repos/effect/packages/effect/src/Effect.ts:12654-12665
- (read) Drizzle: `.values(one)` and `.values(many)` both return PgInsertKind<TBuilderHKT, TTable, TQueryResult>. `.returning()` answers TReturning[] for either. What showed it: repos/drizzle/drizzle-orm/src/pg-core/query-builders/insert.ts:151-152; pg-core/effect/insert.ts (PgEffectInsertBase extends Effect<... TReturning[]>); the installed insert.d.ts:59-60 agrees
- (read) Drizzle's update has no single/many form: `set(values)` takes one object, and `returning()` is documented as an array. What showed it: repos/drizzle/drizzle-orm/src/pg-core/query-builders/update.ts:116-118, 631-643
- (read) Effect SQL's `sql.insert` overloads record and non-empty array, but both return RecordInsertHelper. What showed it: repos/effect/packages/effect/src/sql/Statement.ts:585-590, 711-715
- (read) Effect uses two names where the answer differs: Queue.offer gives boolean and offerAll gives Array<A>; PubSub has publish/publishAll; Persistence has set/setMany and getMany. SqlModel's repository insert takes one record. What showed it: repos/effect/packages/effect/src: Queue.ts:692, 814; PubSub.ts:1099, 1206; persistence/Persistence.ts:84-97; sql/SqlModel.ts:46-47
- (run) Many-row body, two rows sent: with one refused the error names that one; with both refused it names the first sent. What showed it: Repository run over a stub database: 'one refused: version 1 of the price of claude-haiku-5-5 is taken'; 'both refused: ... claude-sonnet-5-5 is taken'. Same in A, B, C, D
- (run) In Postgres the many-row statement stores the rows that do not conflict. The same key sent twice stores the first and skips the second. What showed it: Own postgres:18-alpine container on a small table with the same unique key: sent ids 2,3 with 2 taken, returned 3; sent 6,7 with one key, returned 6. Container removed
- (run) An empty array is refused by the type in every variant. Forced past the type, the many-row body dies. What showed it: 'Source has 0 element(s) but target requires 1' (A, B, D); C's `insert([])` gives TS2740. Run: 'Die(Error: values() must be called with at least one value)', thrown at insert.ts:158
- (run) Effect's Arr.isArray does not narrow `F | NonEmptyReadonlyArray<F>`: the elements become unknown. The A and B bodies use `'model' in input` instead. What showed it: First form of A failed with TS2345 'unknown is not assignable'; repos/effect/packages/effect/src/Array.ts:833-836
- (read) Two project rules bear on this. overloads-are-call-signatures allows call signatures or overload declarations. generic-carries-the-variant (form tier) asks for a type parameter, never an overload per variant. What showed it: .claude/rules/typescript/typescript.md:66-90. Whether one-or-many counts as a 'variant of a union' is a reading, not stated there
- (run) The usage unit tests pass with each variant's double. What showed it: `bun --bun vitest run --project unit application/supporting/usage/__tests__`: 61 passed for A, B, C and D

### Options

**A: overloads**

```ts
readonly insert: {
  (fields: LlmPriceFields): Effect.Effect<LlmPrice, E>
  (fields: Arr.NonEmptyReadonlyArray<LlmPriceFields>): Effect.Effect<Arr.NonEmptyReadonlyArray<LlmPrice>, E>
}
// body: Effect.fn `write` over the union, then
// function insert(one): ...; function insert(many): ...; function insert(input) { return write(input) }
yield* prices.insert(one)   // LlmPrice
yield* prices.insert(many)  // NonEmptyReadonlyArray<LlmPrice>
```

- **Gains:** Direct calls infer exactly. An extra key in a literal is refused. One statement serves both, with one branch on the input and one on the answer.
- **Costs:** Effect.fn alone fails: 'Type LlmPrice | NonEmptyReadonlyArray<LlmPrice> is not assignable to type LlmPrice'. It needs `as LlmPriceInsert` or the function declaration; both lint clean, neither proves the body. Passed as a value, TypeScript takes the last (array) overload: `Effect.forEach(items, prices.insert)`, and `flatMap`/`andThen` over one record, fail; a lambda works. A union argument is refused: TS2769 'No overload matches this call ... F is not assignable to NonEmptyReadonlyArray<F>'. ReturnType reads the array form only. Repository +40/-19 lines (+31/-14 with `as`); double +13/-4, itself an overloaded function.

**B: generic with a conditional answer**

```ts
type LlmPriceInserted<I> = I extends ReadonlyArray<unknown> ? Arr.NonEmptyReadonlyArray<LlmPrice> : LlmPrice
readonly insert: <I extends Arr.NonEmptyReadonlyArray<LlmPriceFields> | LlmPriceFields>(input: I) => Effect.Effect<LlmPriceInserted<I>, E>
// last line of the body:
// return ('model' in input ? Arr.headNonEmpty(inserted) : inserted) as LlmPriceInserted<I>
Effect.forEach(items, prices.insert) // Effect<LlmPrice[], E>
```

- **Gains:** Every call site infers: one, many, `forEach`, `flatMap` and `andThen` by value. A union argument is accepted and answers the union. Effect.fn keeps the type parameter.
- **Costs:** Without a cast the body fails: 'Type LlmPrice is not assignable to type LlmPriceInserted<I>'. It needs `as`, or a one-signature function declaration (+40/-19 lines, no `as`, still unproven). An extra key in a literal (`typo: 1`) compiles, unlike in A, C and D; at run time it is dropped. Repository +25/-13 lines; double +14/-5, and it needs the cast too.

**C: insert and insertMany**

```ts
readonly insert: (fields: LlmPriceFields) => Effect.Effect<LlmPrice, E>
readonly insertMany: (fields: Arr.NonEmptyReadonlyArray<LlmPriceFields>) => Effect.Effect<Arr.NonEmptyReadonlyArray<LlmPrice>, E>
yield* prices.insert(one)
yield* prices.insertMany(changes)
```

- **Gains:** Compiles and lints clean, no `as`, no branch, bodies checked. `forEach`, `flatMap` and `andThen` by value work for one record. Existing callers of insert are untouched. The double implements only the method its test uses (+3/-3 lines). Matches Effect's own pairs and the project's selectOne/selectMany.
- **Costs:** Two bodies of 17 and 19 lines holding the same conflict clause: repository +27/-1. A union argument is refused by both methods. In this plan, once the refresh moves to insertMany, only e2e tests still call insert.

**D: always a non-empty array**

```ts
readonly insert: (fields: Arr.NonEmptyReadonlyArray<LlmPriceFields>) => Effect.Effect<Arr.NonEmptyReadonlyArray<LlmPrice>, E>
const [stored] = yield* prices.insert([one]) // LlmPrice, no undefined
yield* prices.insert(changes)
```

- **Gains:** One method and one statement, no branch, no `as`, body checked. The smallest repository change (+16/-12). Double +2/-2.
- **Costs:** A single record is wrapped and unwrapped: 15 lines changed across the two e2e files. `Effect.forEach(items, prices.insert)` and single-record `flatMap`/`andThen` are refused. A union argument is refused.

### What contradicted the question or the brief

- The branch's current tree already has form D: `insert(prices: NonEmptyReadonlyArray<LlmPriceColumns>) => Effect<void>` (application/supporting/usage/data/llm-price.repository.ts:16). The plan narrows it to one row.
- In every variant that sends many rows, the refresh gains an emptiness check, because `LlmPriceChanges.diff` may return []: `if (!Arr.isReadonlyArrayNonEmpty(changes)) return []`. Today's forEach needs none.
- I did not link node_modules as the brief said. The workspace links would have resolved @app-template/kernel to the real tree, and the type check writes into node_modules/.cache. The copy has its own node_modules folders holding the same links, plus one link to the real .bun store.
- Not made by me: the real node_modules/.bun holds stray nested entries, such as type-fest/type-fest and drizzle-orm/drizzle-orm, created 11:38-11:40 today. My folder was created at 11:52. I left them alone; the main session may want to look.

### Not done

- No variant's repository ran against a real database: bodies ran over a stub, and the SQL ran separately on a small table. The e2e files were only type-checked.
- Drizzle's website pages (Insert, Update, Advanced) were not opened; every Drizzle fact here comes from the pinned source.
- The copy is the plan's commit only, without the optional working-tree patch in l4v9d-check.
- A repository `update` with one or many was not built.
- Everything is in /private/tmp/claude-501/s/081770698815/scratchpad/rsm-types: A3.diff (A by function declaration), A2.diff (A by `as`), B2.diff (`as`), B3.diff (no `as`), C.diff, D.diff; A4.diff and B4.diff are the deliberately swapped ones.
