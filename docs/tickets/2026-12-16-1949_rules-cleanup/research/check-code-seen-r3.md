# Round 3: the consolidated rule set against the 25 units of accepted code

Researcher, 2026-12-17. Tree `/Users/v/lab/app-template` at `1d75635821`; read-only. Read whole: `lab.md` (Intent, L1 Notes), `research/readiness.md`, `research/replay-code.md` (its 25 units), round 2 (`check-code-seen-r2.md`), the seven consolidated files, `claude-md-lines.md`, `pending-owner.md`; every unit read whole (all 477 lines of `chat.handler.test.ts`); `code-sweep.json` read row by row (111 rows with their `verified` twin).

**How the review was held.** Only the seven consolidated files bind; where a rule defers to "the project's instructions", the drafted `claude-md-lines.md` lines stand in. A spot is **T** (true, not counted) when `code-sweep.json` marks it `real: true`, or, as round 2 did, when `docs/knowledge/roadmap.md:888-899,1099-1114` records it as an open defect of the code. Read strictly (sweep only), #21 also turns unclean (`RunEntitySelectWhere`, roadmap :1113-1114) and clean falls to 14; #2, #5 and #19 are unclean either way.

## Answer

**Not accepted yet.** 15 of 25 units draw no false or two-way finding (round 2: 13). The set raises **11 counted failures over 10 units**: 5 rule-made false findings, 2 drifts (the rule is right, the code moved; false by the task's definition, kept from round 2), 2 pulls between two rules, 2 lines that read two ways. Round 2's nine text fixes all hold. Every one of the nine new failures sits in a clause that **widened its source** (a `Struct.pick` for any copy, a `check` for any value, an index for any descending query, a closed comparator list) or that **lost a case its source named** (the controller's per-model filter), and none needs a `CLAUDE.md` line.

## 1. Per unit

| # | Unit | T (not counted) | counted |
|---|---|---|---|
| 1 | `application/core/chat/services/chat/chat-store.service.ts` | — | **clean** |
| 2 | `.../services/facade/chat-replier.service.ts` | `LlmError` across the facade (roadmap :1102-1104); `ReplyChatWhere` (roadmap :894-897, :1105-1107) | P-1 (`:53-54`) |
| 3 | `.../domain/run/run-policy.ts` + `domain/chat/chat-policy.ts` | — | **clean** |
| 4 | `apps/api/chat/chat.handler.ts` | local names `userChats`/`messager` (#58) | **clean** |
| 5 | `apps/queues/chat/reply-to-message.handler.ts` | `LlmError` caught (roadmap :1102); `replies` (#58) | F-1 (`:35-40`), P-1 (`:14-18`) |
| 6 | `.../domain/run/run.model.ts` | `RunActiveError`, `RunNotRetryableError` with no `message` (#2) | **clean** |
| 7 | `.../data/chat.repository.ts` | — | **clean** |
| 8 | `apps/api/api.layer.ts` | — | **clean** |
| 9 | `kernel/llm/llm.client.ts` | `private static` helpers (#44) | **clean** |
| 10 | `apps/rest-api/chat/chat-api.model.ts` | — | **clean** |
| 11 | `.../__tests__/domain/run/run-policy.test.ts` | — | F-2 (`:19`, `:40`) |
| 12 | `.../__tests__/services/chat/chat-store.service.test.ts` | `assertEquals` (#12, #99); `const service` (#11, #108); `chatServiceOver` (#19, #97) | F-3 (`:131`, `:183`) |
| 13 | `apps/queues/__tests__/chat/reply-to-message.handler.test.ts` | mutable `asked` (#55, #96); `levels` vs inline take (#57) | F-1 (`:13-19`, `:35-37`) |
| 14 | `application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts` | `RepositoryTest`, `Option.toArray`, `isTrue(Option.isNone)` (#35, #101) | **clean** |
| 15 | `scripts/__tests__/stage/reset.command.test.ts` | `runCli` inline provide (#87); `recordSpawner` (#89, #102) | **clean** |
| 16 | `apps/api/__tests__/chat/chat.handler.test.ts` | mutable recorders (#55); `{ _tag }` and the decode forms (#56) | P-2 (`:30-31`) |
| 17 | `runtime/resources/database.resource.ts` | — | **clean** |
| 18 | `scripts/stage/reset.command.ts` | — | **clean** |
| 19 | `.../services/chat/chat-aggregator.service.ts` | check before the transaction (roadmap :1099-1101); `type =` among interfaces (#80); `AggregateChatWhere` (roadmap :894, :1105) | T-2 (`:54-57`) |
| 20 | `.../services/facade/chat-messager/chat-messager.service.ts` | — | D-1 (`:145`, `:150-151`) |
| 21 | `.../data/run.entity.ts` | `RunEntitySelectWhere` keyed by `userId` (roadmap :1113-1114) | **clean** |
| 22 | `.../domain/run/run-move.ts` | — | **clean** |
| 23 | `.../services/facade/user-chat-controller.service.ts` | — | P-1 (`:63-92`), T-1 (`:16`, `:19`) |
| 24 | `application/core/chat/index.ts` | — | **clean** |
| 25 | `kernel/data/chat/run.table.ts` | — | F-4 (`:53`, `:56`), F-5 (`:85`), D-2 (`:55`) |

`checked` 25, `clean` 15 (#1, #3, #4, #6, #7, #8, #9, #10, #14, #15, #17, #18, #21, #22, #24).

## 2. Counted failures and their fixes

### F-1. `effect` › `effect-module-for-the-shape`: "named fields copied by `Struct.pick`" (false finding; #5, #13)

`effect.md:14-15` asks `Struct.pick` for any copy of named fields; its only exception is a getter. Read as written it flags `Effect.annotateLogs(reply, { messageId: event.messageId, chatId: event.chatId, userId: event.userId })` (`reply-to-message.handler.ts:35-40`) and the test's input and expected value (`reply-to-message.handler.test.ts:13-19`, `:35-37`). The code splits by kind of value, consistently: `Struct.pick` spreads build a new record or message (9 of the 15 `Struct.pick` in source: `chat-aggregator.service.ts:94,106,141`, `chat-messager.service.ts:98,106,120`, `llm-usage-pricing.ts:43,59`, `llm-price-store.service.ts:63`), while a where, a log's annotations and test data name each field (10 literals copying two or more same-name fields in source, 16 in tests; none in the sweep). The source line (today's `style.md` › `builder-for-a-rule-of-its-own`: "A create passes the fields it copies under their own names as one `Struct.pick`") bound creates only. A strict reader also extends it to one field (`new ChatNotFoundError({ id: where.id })`, `chat-store.service.ts:63`).

**Fix** (`effect.md`, Requirement, the "over a value" list): replace "named fields copied by `Struct.pick`" with "the fields a new record or message copies from another under their own names: one `Struct.pick`, spread beside those it sets (`new Invoice({ ...Struct.pick(order, ['customerId', 'currency']), total })`)"; Applicability, a new bullet: "An argument written for one call (a where, a log's annotations, an error's fields) and a test's data may name each field in a literal: the literal shows what that call reads."

### P-1. `effect-module-for-the-shape` × `principles-roles-naming` › `argument-shapes-derive-from-the-model`: a where built from a record's fields (pull; #2, #5, #23)

`principles-roles-naming.md:225-226`: "A caller writes the filter as a literal of the fields it filters by, never as a whole record passed in." `effect.md:14-15` asks `Struct.pick` for the same object. `user-chat-controller.service.ts:63,68,72,88,92` (`{ id: where.id, userId: where.userId }`, its comment at `:58-61` says why) passes the first and fails the second; `chat-replier.service.ts:53-54` (`const where = Struct.pick(started, ['chatId', 'userId'])`, then `contexts.getMessages(where)`) passes the second and fails a strict reading of "a literal"; `reply-to-message.handler.ts:14-18` sits between. The tie-break settles nothing here: neither Applicability names the other's case.

**Fix:** F-1's change to `effect-module-for-the-shape`, and in `argument-shapes-derive-from-the-model` the bullet → "A caller hands the filter only the fields it filters by, as a literal or a pick of a record's fields, never a whole record passed in."

### F-2. `tests` › `effect-test-comparators` and `assertion-sees-what-it-claims`: a value the unit hands back unchanged (false finding; #11)

`run-policy.test.ts:19` `assert.strictEqual(yield* RunPolicy.ensureUnstarted(queued), queued)` and `:40` `assert.strictEqual(newest, failed)`: the check hands its Run back, and the case asserts the same object. `tests.md:330-331` closes plain data "returned by the unit" to `assert.deepStrictEqual` or `assert.deepInclude`; identity is allowed only for "a failure the unit passes on unchanged from a double" (`tests.md:196`, and the Applicability at `:337`). The same closed list leaves open which comparator a primitive takes (`assert.strictEqual(response.status, 401)`, `chat.handler.test.ts:73`), which the Purpose ("no choice to differ on") claims to close. The two lines at `:19`, `:40` are the only identity checks of a returned non-failure in own tests (script over test files: 9 `assert.strictEqual(x, <object const>)`, the other 7 on a failure).

**Fix:** `assertion-sees-what-it-claims`, the case → "a value the unit hands on unchanged (a failure a double raised, the record a check passes through): by identity, which also proves it was not rebuilt"; `effect-test-comparators`, a new first bullet → "a primitive (a status, a count, a text), or a value the unit hands on unchanged: `assert.strictEqual`"; its Applicability "and a failure passed on unchanged" → "and a value passed on unchanged".

### F-3. `effect` › `callback-is-a-lambda`: a function a call of ours builds (false finding; #12)

`chat-store.service.test.ts:131`, `:183` `Effect.andThen(encodeRow(Chat)(chat))`: `encodeRow(model)(value)` returns a thunk (`packages/testing/schema.test-util.ts:26-30`), so `andThen` gets a function that is neither a lambda nor a named function expression. The Requirement admits only those two; the Applicability frees "a partial call of a library's data-last function" (`effect.md:162-163`), so ours is caught. Ten such sites in seven test files, all of one form; none in the sweep. (A reviewer who does not open `encodeRow` reads it as an effect and passes it, so the outcome also hangs on what the reviewer knows.)

**Fix** (`effect.md:162-163`): "A function a call builds at the site (a partial call of a data-last or curried function, the library's or the codebase's: `Arr.map(lines, Arr.take(2))`, `Effect.andThen(rowOf(Order)(order))`) keeps its generics and may be passed as it is." This joins `pending-owner.md` item 15: if the owner restores "a partial call … which a lambda wraps", these ten sites join that Later line.

### P-2. `effect` › `layers-are-statics-of-their-service` × `principles-roles-naming` › `verb-marks-the-kind-of-work`: a test file's helper over the shared test assembly (pull; #16)

`chat.handler.test.ts:30-31` `asOwner(mocks)` hands its cases the shared `layerApiTest` with the signed-in identity. `effect.md:220-221`: "a test's assembly of real `Layer`s over doubles: a constant `<Subject>Test`, or `layer<Subject>Test(…)` when it takes options" names it `layer…Test`; `principles-roles-naming.md:365-366` gives `asCustomer(doubles)` as the example of a test helper named for what it gives. The same split meets `reply-to-message.handler.test.ts:26-27` `replyingWith(answer)` (a one-file `Layer.mock`) against "a test's double: `static layer<Variant>` (`layerTest`)" (`effect.md:207-209`), which `test-support-lives-with-its-users` ("one that a single test file uses stays in that file") contradicts.

**Fix** (`layers-are-statics-of-their-service`, Applicability, a new bullet): "The test names above are those test support shares. A test file's helper that fixes some options of a shared assembly for its cases (a signed-in caller) is named for what it gives, as a test's helper is; a double one file alone uses is a `Layer.mock` in that file." This keeps sweep #97/#19 (per-file builders that rebuild an assembly beside a shared one) true findings.

### T-1. `principles-roles-naming` › `argument-shapes-derive-from-the-model`: which model `<Aspect><Model>Where` names (two readings; #23)

`principles-roles-naming.md:216-219`: "names its own filter `<Aspect><Model>Where`, its `<Aspect>` the actor or aspect its class adds to the model's name". Reader A takes `<Model>` as the class's model: `UserChatController`'s `UserMessageWhere` and `UserRunWhere` (`user-chat-controller.service.ts:16`, `:19`, picks of `Message` and `Run`) fail, and nothing records them. Reader B takes the model whose fields the filter picks: `ReplyChatWhere` and `AggregateChatWhere` (`chat-replier.service.ts:18`, `chat-aggregator.service.ts:24`, picks of `Run`) fail, which the roadmap records (`:894-897`). Today's `naming-symbols.md` › `method-argument-types-from-the-model` settled it ("an `<Actor><Root>Controller` declares one `<Actor><Model>Where` per model it serves"); the merge lost that clause.

**Fix** (the bullet): "… names its own filter `<Aspect><Model>Where`, `<Model>` the model whose fields it picks and `<Aspect>` the actor or aspect its class adds to its own model's name, else the verb its role's noun is made from (`CustomerOrderWhere` and `CustomerOrderLineWhere` for `CustomerOrderController`, `AggregateOrderWhere` for `OrderAggregator`)." Cost: `pending-owner.md` item 6 says the text "keeps `ReplyChatWhere`, `AggregateChatWhere`"; under this fix their word order stays and their model does not (they stay the roadmap's rename). The owner confirms.

### T-2. `principles-roles-naming` › `error-channel-holds-what-callers-settle`: "some caller" of which operation (two readings; #19)

`principles-roles-naming.md:431-436`: "A failure some caller settles is a typed failure … A failure no caller settles is a defect where it is read." `ChatAggregator.complete` declares `ChatNotFoundError` (`chat-aggregator.service.ts:54-57`, from `ChatStore.update`); its one caller, `ChatReplier.reply`, dies on it in its tail (`chat-replier.service.ts:83-84`, "a chat not found is a defect"); `ChatStore.update`'s other caller, the rename, serves it as 404 (`apps/rest-api/chat/chat.http.ts:32-47`). Reader A counts the callers of `complete`: none settles it, so `complete` must die on it and declare none. Reader B counts the callers of the operation that raises it: typed through `complete`, a defect at the replier, as the code has it.

**Fix** (the bullet): "A failure that no caller of an operation settles is made a defect in the tail of that operation or of a caller above it; each operation on the way declares it."

### F-4. `data-and-deploy` › `invariant-held-by-the-database`: "each value the model checks" and a JSON column (false finding; #25)

`data-and-deploy.md:16-17`: "each value the model checks: a `check` no stricter than the model's, unless the column's type already refuses what the model refuses". `runs.failure` and `runs.usage` (`run.table.ts:53`, `:56`) are `jsonb`, which refuses no shape, while the model checks `cause: Schema.String` and five `Schema.Int` (`run.model.ts:15-28`). The codebase checks only scalar columns: 16 `check(…)` in `kernel/data`, none over a JSON path, `chats.context` (`chat.table.ts:29`) unchecked too. The source (today's `entities.md` › `table-holds-what-two-writers-could-break`: "a checked value → a `check` no stricter than the brand") bound a branded value.

**Fix** (the bullet): "each value of a scalar column the model checks (a brand, a range, a pattern): a `check` no stricter than the model's, unless …; a JSON column's inner shape takes none, as the row's decode through the model's schema refuses it."

### F-5. `data-and-deploy` › `drizzle-descending-index-states-its-null-order` (owner-optional): "an index for a query that sorts descending" (false finding; #25)

Subject (`data-and-deploy.md:247-248`): "an index declared in Drizzle for a query that sorts a column in descending order". `runs_chat_id_created_at_id_index` (`run.table.ts:85`) is ascending and serves `EntityOrder.newestFirst` (`createdAt: 'desc', id: 'desc'`, `kernel/data/data-entity-order.ts:3`) by a backward scan, on columns declared not null (`packages/db/db-column.ts:14`); the Requirement asks `.desc().nullsFirst()`. The source (`docs/knowledge/database.md:57-59`) bound "a descending index", which `chats_user_id_created_at_index` is (`chat.table.ts:38`). Counted only if the owner keeps the optional rule.

**Fix:** Subject → "a column an index declares descending (`.desc()`) in Drizzle on Postgres"; Applicability, add: "A column declared not null needs nothing, nor does an ascending index a descending query scans backward."

### D-1. `principles-structure` › `comment-says-why`: ticket ids (drift; #20)

`chat-messager.service.ts:145` "roadmap 39", `:150-151` "roadmap 39 (`active-runs-hardening`)" against "never carries a ticket id or the change's history" (`principles-structure.md:457`). Not in the sweep. **Fix:** none to the text; a Later line (the comments lose the ids). Kept from round 2.

### D-2. `data-and-deploy` › `invariant-held-by-the-database`: a sibling reference without the pair key (drift; #25)

`run.table.ts:55` `assistantMessageId: uuid().references(() => messages.id, …)`, one column, against "a child naming a sibling of the same parent: a foreign key over the pair" (`data-and-deploy.md:13-15`); its neighbour `userMessageId` has the pair (`:75-80`). Not in the sweep. **Fix:** none to the text; a Later line (`(assistant_message_id, chat_id)` → `messages (id, chat_id)`). If the owner rejects it, the clause narrows to "a column copied from the parent". Kept from round 2.

## 3. Latent (no unit counted)

- **`effect-function-form` × `composed-function-states-its-type`.** `effect.md:108-109` puts a composed function's type "as `Effect.fn.Return<A, E, R>` on its generator"; `principles-structure.md:563-566` covers "a service's method" too and asks it "in its declaration", which for a service is its shape. No unit has a service method another module composes (the processes are no modules), so none is counted; usage's limiters, which `ChatMessager` calls, would split. **Fix:** "A function another module composes, unless a service's shape declares it, states its type …".
- **`comment-says-why`, a doc that restates.** "never restates … a name or a type" beside "may carry a doc … that says what its name and types do not": `/** The Run of the user's chat `where` names, by its id. */` (`user-chat-controller.service.ts:45`) is read as a restatement or as the domain's words. A reader's call on each doc; not counted.
- **`setting-read-by-who-knows-it` on the SQS client.** `api.layer.ts:73-74` says "The SQS client reads floci's address, region and credentials from the environment itself", against "never read by a variable name inside the unit that uses it"; the client is `MessageQueue.layerClient` (`packages/aws/queue/message-queue.ts:97`, `SQSService.layer({ useQueueUrlAsEndpoint: false })`), outside the 25 units. Whether a library's own credential chain counts is not settled by the text.

## 4. What the round shows

- Round 2's nine text fixes hold: the doc's length, the returned value, the handler group, the dropped failure's line, the log capture, the exit's kind, the partial text, the routes of one requirement, the brand and the cascade.
- Five of the nine new failures come from a clause widened past its source (F-1, F-2's closed list, F-4, F-5) or one that lost the source's case (T-1). The check that finds them is mechanical: for each clause whose Subject or Requirement says "any", "each" or "for a query", compare it with the line it was taken from and grep the code's form.
- P-1 and P-2 are two groups stating one form differently; the set's own form ("no two rules state one requirement") is broken in each.
- No failure needs a `CLAUDE.md` line.

## Evidence

- `git rev-parse --short HEAD` → `1d75635821`.
- Sweep: `python3 -I` over `code-sweep.json`, `inconsistencies[i]` with `verified[i]`, all 111 rows; the `real: true` rows cited by number; reasons printed for #8, #13, #44, #51, #55-#58, #80, #88, #96-#99, #101.
- Recorded defects: `docs/knowledge/roadmap.md:888-899` (argument type names), `:1099-1114`.
- Same-name field copies (F-1, P-1): a `python3 -I` scan of object literals over `git ls-files` → 10 literals with two or more same-name copies from one source in source, 16 in tests; `git grep -n "Struct\.pick("` over source → 15.
- Identity on returned values (F-2): a `python3 -I` scan for `assert.strictEqual(x, <const bound to an object>)` over test files → 9, 2 of them non-failures (`run-policy.test.ts:19,40`).
- `encodeRow` returns a thunk: `packages/testing/schema.test-util.ts:26-30`; `git grep -n "andThen(encodeRow"` → 10 sites in 7 files.
- JSON columns and checks (F-4): `git grep -nE "jsonb\(|check\(" -- kernel/data` → 3 `jsonb`, 16 checks, none over a JSON path.
- The index (F-5): `kernel/data/migrations/20261216142514_init/migration.sql:95-96` (ascending); `kernel/data/data-entity-order.ts:3`; `packages/db/db-column.ts:14,16`; `docs/knowledge/database.md:57-59`.
- `ChatNotFoundError` on the wire (T-2): `apps/rest-api/chat/chat.http.ts:32-47`; `complete`'s one caller: `git grep -n "\.complete("` → `chat-replier.service.ts:79`.
- `ChatContextTokensLimit` is a `Context.Reference` with a default (`chat-context-tokens-limit.ts:7-10`), so leaving it open in `ChatReplier.layer` breaks nothing.
- CLI handlers: every `Command.make` in `scripts/` takes `(flags) => Effect.gen(…)` (6 of 6), outside `effect-function-form`'s Subject.

## Unverified

- No agent ran as a reviewer; each class is my reading of the text against the code. P-1's `chat-replier.service.ts:53` side, T-2 and F-3 are the ones a second reader is likeliest to pass.
- I do not have round 2's text, so I cannot say whether F-1 to F-5 and P-1, P-2 are new in the text or were missed by round 2 on the same text.
- Whether the owner keeps `drizzle-descending-index-states-its-null-order` (F-5 counts only then).
- Clean drops to 14 if roadmap-recorded defects are not treated as true (only #21 changes).
