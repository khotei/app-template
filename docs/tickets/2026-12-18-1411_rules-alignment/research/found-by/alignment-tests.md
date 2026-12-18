# Alignment owed by tests.md

Lab `rules-cleanup`, 2026-12-17. Tree `/Users/v/lab/app-template`, branch `docs/rules-cleanup`, read
only. Every place below breaks a clause of `tests.md` that was restored (owner's word) or settled to
one reading toward the flag; each group names the command that counted it. A place is one assertion
or one case. Paths are relative to the tree. The file list of the scans is
`git ls-files '**/__tests__/**/*.ts' '**/__e2e__/**/*.ts' 'apps/e2e/**/*.ts' | grep -E '\.(test|e2e)\.ts$'`
(78 files).

Totals: 21 cases with several acts, 23 cases without the blank lines, 22 tuple assertions, 12
failures not compared whole, 4 foreign-key cases, 1 split-size case (+2 limit cases the r4 replays
found), 27 helper declarations (25 names), 46 `assertEquals`. 158 places.

## 1. case-reads-whole: one act per case (restored)

Command: a Python scan over the file list (run with `python3 -I`, no file written) that takes each
`it`/`it.effect`/`it.live` case's body by brace matching, drops `const x = yield* Tag` service
reads, and reports a case whose paragraph before its first assertion holds two or more `yield*`
statements; plus `git grep -nE "Effect\.forEach\(\s*$|Effect\.forEach\(\[" -- '**/__tests__/**'
'**/__e2e__/**' 'apps/e2e/**'` for acts over a literal list. Of 285 cases, 55 flagged, read one by
one: 18 hold several acts (21 below with 2 found only by the second grep, 1 by the r4-a replay), 23 are in
§2, 6 are a race's, an interrupt's or a delay's steps (allowed: `chat-replier.service.test.ts:155,240,601,669,716`,
`reply-to-message.handler.test.ts:96`), 8 are setup before an act written inside its assertion
(no finding). Limit: a second act written inside an assertion is found only where the scan's
paragraph holds a `yield*`, so this list is a floor.

Each changes to: one case, or one row of an `it.effect.each` table, per act; the other acts' calls
become setup where the act needs their state.

| rule | path:line | the acts |
|---|---|---|
| case-reads-whole | application/core/chat/__e2e__/data/chat.repository.e2e.ts:90 | untitled and titled chat each inserted and read |
| case-reads-whole | application/core/chat/__e2e__/data/chat.repository.e2e.ts:115 | owner's read, stranger's read |
| case-reads-whole | application/core/chat/__e2e__/data/chat.repository.e2e.ts:244 | delete of an unknown chat, of another user's |
| case-reads-whole | application/core/chat/__e2e__/data/chat.repository.e2e.ts:354 | rename that holds, rename of an unknown chat |
| case-reads-whole | application/core/chat/__e2e__/data/message.repository.e2e.ts:144 | three reads by three keys |
| case-reads-whole | application/core/chat/__e2e__/data/message.repository.e2e.ts:165 | read of a chat's first message, of an empty chat |
| case-reads-whole | application/core/chat/__e2e__/data/run.repository.e2e.ts:80 | owner's read, stranger's read |
| case-reads-whole | application/core/chat/__e2e__/data/run.repository.e2e.ts:95 | status inside the where, outside it |
| case-reads-whole | application/core/chat/__e2e__/data/run.repository.e2e.ts:114 | own user message, another's |
| case-reads-whole | application/core/chat/__e2e__/data/run.repository.e2e.ts:133 | update under the old status, then the update that dies |
| case-reads-whole | application/core/chat/__tests__/domain/run/run-move.test.ts:92 | `start` and `complete` both checked |
| case-reads-whole | application/generic/user/__e2e__/data/user.repository.e2e.ts:32 | read by id, read by credential |
| case-reads-whole | application/generic/user/__e2e__/data/user.repository.e2e.ts:47 | unknown credential, unknown id |
| case-reads-whole | kernel/data/__e2e__/file/file.repository.e2e.ts:95 | download of a stored id, of a missing one |
| case-reads-whole | packages/aws/s3/__e2e__/s3.client.e2e.ts:131 | `deleteMany` of three keys, then of none |
| case-reads-whole | apps/api/__tests__/chat/chat.handler.test.ts:70 | raw GET, then the api client's `list` |
| case-reads-whole | apps/api/__tests__/chat/chat.handler.test.ts:310 | api client's list, raw wire read |
| case-reads-whole | apps/api/__tests__/chat/chat.handler.test.ts:362 | rename, then ask (two routes) |
| case-reads-whole | apps/api/__tests__/chat/chat.handler.test.ts:377 | two routes in one `Effect.forEach`, assertions in a loop |
| case-reads-whole | apps/api/__tests__/chat/chat.handler.test.ts:413 | message route, Run route |
| case-reads-whole | apps/api/__tests__/chat/chat.handler.test.ts:456 | Run route and chat route in one `Effect.forEach` |

(21 rows: `chat.handler.test.ts:377` and `:456` came from the `Effect.forEach` grep, `s3.client.e2e.ts:131`
from tier-r4-a's dropped readings; the scan's own count is 18.)

## 2. case-reads-whole: setup, act and checks with a blank line between each (restored)

Command: the same scan; these cases hold one act, but setup and the act, or the act and a read the
check needs, share one paragraph. Each changes to: setup, a blank line, the act, a blank line, the
checks (reads the check needs included).

| rule | path:line | what shares the paragraph |
|---|---|---|
| case-reads-whole | application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:164 | first reply and clock move (setup) with the second reply |
| case-reads-whole | application/core/chat/__tests__/services/facade/chat-replier.service.test.ts:393 | counts read before the act, with the act |
| case-reads-whole | application/generic/user/__e2e__/data/user.repository.e2e.ts:62 | four inserts with the read |
| case-reads-whole | application/generic/user/__e2e__/data/user.repository.e2e.ts:110 | insert with the refused insert |
| case-reads-whole | application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts:47 | insert with the read-back |
| case-reads-whole | application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts:101 | update with the read-back |
| case-reads-whole | apps/e2e/api/chat.e2e.ts:48 | ask with its polls and reads |
| case-reads-whole | apps/e2e/api/chat.e2e.ts:123 | the race's one call with the read of messages |
| case-reads-whole | apps/e2e/api/chat.e2e.ts:199 | ask with its poll and read |
| case-reads-whole | apps/e2e/api/chat.e2e.ts:234 | retry with its poll and reads |
| case-reads-whole | apps/e2e/api/chat.e2e.ts:282 | the race's one call with the SQL read |
| case-reads-whole | apps/e2e/api/identity.e2e.ts:14 | `recognise` (setup) with `get` |
| case-reads-whole | kernel/data/__e2e__/chat/run.entity.e2e.ts:97 | inserts with the read |
| case-reads-whole | kernel/data/__e2e__/chat/run.entity.e2e.ts:108 | inserts with the refused insert |
| case-reads-whole | kernel/data/__e2e__/chat/run.entity.e2e.ts:158 | inserts with the refused insert |
| case-reads-whole | kernel/data/__e2e__/chat/run.entity.e2e.ts:171 | insert with the refused insert |
| case-reads-whole | kernel/data/__e2e__/chat/run.entity.e2e.ts:183 | insert with the refused insert |
| case-reads-whole | kernel/data/__e2e__/chat/run.entity.e2e.ts:199 | insert with the refused insert |
| case-reads-whole | kernel/data/__e2e__/chat/run.entity.e2e.ts:211 | insert with the refused insert |
| case-reads-whole | kernel/data/__e2e__/file/file.repository.e2e.ts:37 | insert with the bucket's head |
| case-reads-whole | kernel/data/__e2e__/file/file.repository.e2e.ts:128 | delete with the reads |
| case-reads-whole | kernel/data/__e2e__/llm/llm-usage.table.e2e.ts:82 | parent insert with the insert |
| case-reads-whole | scripts/__tests__/worktree/create-worktree.command.test.ts:81 | first run (setup) with the second |

A case whose first assertion shares a paragraph with a read (15 by the same scan) is no finding:
the read is part of its checks.

## 3. assertion-sees-what-it-claims: no tuple whose positions nothing names (restored)

Command: `git grep -nE "^[[:space:]]+\[\[?'[A-Za-z]+'," -- '**/__tests__/**' '**/__e2e__/**' 'apps/e2e/**'`
(31 lines) and `git grep -nE "Arr\.take\(|Arr\.map\(logs|levels\(" -- …` (same folders), read one by
one: 22 assertions below; lists of like values (command lines, `remove-worktree.command.test.ts:77,146,204`,
`create-worktree.command.test.ts:65,171`; tag lists, `chat-messager.service.test.ts:288`,
`queues.test.ts:75`; `user-llm-usage-meter.service.test.ts:289`) and tuples named on the actual
side (`message-queue.test.ts:102,163`, `chat.e2e.ts:87,241`) are no finding.

The log lines change at one place first: `packages/testing/log.test-fake.ts:11` `recordLogs` records
each line as `{ level, message, …annotations }` (named), and every log assertion below compares those
fields. A recorded call changes to `{ method, … }` with its arguments named.

| rule | path:line | now | changes to |
|---|---|---|---|
| assertion-sees-what-it-claims | apps/api/__tests__/chat/chat.handler.test.ts:120 | `['getOne', where], ['ask', id, text]` | named calls |
| assertion-sees-what-it-claims | apps/api/__tests__/chat/chat.handler.test.ts:155 | `['getOne', where], ['retry', id]` | named calls |
| assertion-sees-what-it-claims | apps/api/__tests__/chat/chat.handler.test.ts:342 | `[[where, title]]` | `{ where, title }` |
| assertion-sees-what-it-claims | application/generic/user/__tests__/services/facade/user-store.service.test.ts:63 | `['insert', …], ['insertCredential', …]` | named calls |
| assertion-sees-what-it-claims | packages/aws/queue/__tests__/queue-poll.test.ts:240 | `['hide', ['0']], ['delete', …]` | `{ action, ids }` (the recorder already has them) |
| assertion-sees-what-it-claims | application/core/chat/__tests__/services/facade/chat-messager/chat-messager.service.test.ts:306 | log `['Info', …]` | named log line |
| assertion-sees-what-it-claims | application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts:264 | log tuple | named log line |
| assertion-sees-what-it-claims | apps/queues/__tests__/chat/chat-initialized.handler.test.ts:44 | log tuple | named log line |
| assertion-sees-what-it-claims | apps/queues/__tests__/chat/chat-initialized.handler.test.ts:55 | log tuple | named log line |
| assertion-sees-what-it-claims | apps/queues/__tests__/chat/chat-initialized.handler.test.ts:66 | log tuple with ids | named log line |
| assertion-sees-what-it-claims | apps/queues/__tests__/chat/reply-to-message.handler.test.ts:53 | `levels(logs)` tuple | named log line |
| assertion-sees-what-it-claims | apps/queues/__tests__/chat/reply-to-message.handler.test.ts:64 | log tuple with ids | named log line |
| assertion-sees-what-it-claims | apps/queues/__tests__/chat/reply-to-message.handler.test.ts:77 | `levels(logs)` tuple | named log line |
| assertion-sees-what-it-claims | apps/queues/__tests__/chat/reply-to-message.handler.test.ts:100 | `levels(logs)` tuple | named log line |
| assertion-sees-what-it-claims | kernel/config/__tests__/app-env.test.ts:25 | `[['Info', message]]` | named log line |
| assertion-sees-what-it-claims | packages/aws/queue/__tests__/message-queue.test.ts:148 | log tuple | named log line |
| assertion-sees-what-it-claims | packages/aws/queue/__tests__/queue-poll.test.ts:187 | log tuple | named log line |
| assertion-sees-what-it-claims | packages/aws/queue/__tests__/queue-poll.test.ts:209 | log tuple | named log line |
| assertion-sees-what-it-claims | packages/aws/queue/__tests__/queue-poll.test.ts:279 | log tuple | named log line |
| assertion-sees-what-it-claims | packages/aws/queue/__tests__/queues.test.ts:125 | log tuple | named log line |
| assertion-sees-what-it-claims | packages/aws/queue/__tests__/queues.test.ts:215 | two log tuples | named log lines |
| assertion-sees-what-it-claims | packages/db/__e2e__/db.client.e2e.ts:35 | expected `[['Debug', 'sql', …]]` | named log line |

## 4. assertion-sees-what-it-claims: a failure compared whole (settled toward the flag)

Commands: `git grep -n "assert.instanceOf(" -- '**/__tests__/**' '**/__e2e__/**' 'apps/e2e/**'`
(41 lines; a scan of the next four lines for a field of the same variable left 15 alone, read one by
one: `UserNotFoundError`, `StageMissingError`, `ConfirmationRefusedError` hold no field and are whole;
three `StageKindError` cases are about the text a person reads and check its words, and three
`ChildExitError` cases read `code` through `Runtime.getErrorExitCode`, so 6 are whole);
`git grep -nE "assert\.(strictEqual|equal|deepStrictEqual)\([a-zA-Z?.]*_tag|_tag, '|\{ _tag[,:]" -- …`
(30 lines; 17 `reason._tag` sites also name the constraint and are whole by the library case).

| rule | path:line | now | changes to |
|---|---|---|---|
| assertion-sees-what-it-claims | scripts/__tests__/worktree/remove-worktree.command.test.ts:162 | `instanceOf(ChildExitError)` | class and `code` (128) |
| assertion-sees-what-it-claims | scripts/__tests__/worktree/remove-worktree.command.test.ts:174 | `instanceOf(ConfirmationRequiredError)` | class and `question` |
| assertion-sees-what-it-claims | scripts/__tests__/worktree/remove-worktree.command.test.ts:128 | `failure._tag` | class and fields, per row of the table |
| assertion-sees-what-it-claims | scripts/__tests__/worktree/create-worktree.command.test.ts:190 | `failure._tag` | class and `dir` |
| assertion-sees-what-it-claims | application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:224 | `error._tag` of `LlmError` | class and `message` (`strictEqual`) |
| assertion-sees-what-it-claims | apps/api/__tests__/chat/chat.handler.test.ts:283 | wire body `deepInclude({ _tag })` | the encoded error whole |
| assertion-sees-what-it-claims | application/generic/user/__e2e__/data/user.repository.e2e.ts:87 | `reason._tag` alone | and the unique constraint's name in its cause |
| assertion-sees-what-it-claims | application/supporting/usage/__tests__/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget.test.ts:52 | `instanceOf(Config.ConfigError)` | and the key of the setting refused |
| assertion-sees-what-it-claims | application/supporting/usage/__tests__/services/facade/user-llm-usage-calculator/user-llm-usage-limit.test.ts:49 | `instanceOf(Config.ConfigError)` | and the key |
| assertion-sees-what-it-claims | packages/aws/queue/__tests__/queues.test.ts:140 | `instanceOf(Config.ConfigError)` | and the key |
| assertion-sees-what-it-claims | packages/aws/queue/__tests__/queues.test.ts:166 | `instanceOf(Config.ConfigError)` | and the key |
| assertion-sees-what-it-claims | packages/aws/queue/__tests__/message-queue.test.ts:168 | `Schema.isSchemaError(error)` | and the refused path (`chatId`) |

## 5. backend-behaviour-proven-on-the-backend: each foreign key's delete outcome (settled toward the flag)

Commands: `git grep -nE "references\(|foreignKey\(|onDelete" -- 'kernel/data/**/*.table.ts'`
(7 keys) and `git grep -nE "it(\.effect|\.live)?(\.each\(.*\))?\(['\"].*(delet|cascade|remov)" --
'**/__e2e__/**' 'apps/e2e/**'`. Covered: `message.table.ts:29` and `run.table.ts:74` by
`chat.repository.e2e.ts:207` (a chat's delete drops its messages and Runs); `chat.table.ts:26` has
no delete action and no total behind it, so its case is the refused insert (`chat.entity.e2e.ts:53`).

| rule | path:line | the case owed |
|---|---|---|
| backend-behaviour-proven-on-the-backend | kernel/data/user/user.table.ts:29 | a user's delete drops its credential rows |
| backend-behaviour-proven-on-the-backend | kernel/data/llm/llm-usage.table.ts:41 | a user's delete is refused while a usage names it |
| backend-behaviour-proven-on-the-backend | kernel/data/chat/run.table.ts:55 | an assistant message's delete drops the Run that names it |
| backend-behaviour-proven-on-the-backend | kernel/data/chat/run.table.ts:80 | a user message's delete drops its Runs |

## 6. test-checks-a-requirement: a limit at its edges

| rule | path:line | the case owed | source |
|---|---|---|---|
| test-checks-a-requirement | packages/aws/s3/s3.client.ts:132 (`batchSize = 1000`) | `deleteMany` of 1000 keys in one request and of 1001 in two, every key gone | settled here (r4-a W8); `packages/aws/s3` has no unit test folder |
| test-checks-a-requirement | application/supporting/usage/__tests__/domain/llm-usage-totals/llm-usage-totals-policy.test.ts:19 | `ensureBelow` at the limit's last accepted and first refused value, not 990,000,000 | clause unchanged; r4-a F7, unrecorded |
| test-checks-a-requirement | kernel/llm/__tests__/llm-call.test.ts:90 | the 30 s `retryAfter` bound at 30 s, beside 31 s | clause unchanged; r4-a T3, recorded at `docs/knowledge/roadmap.md:877` |

## 7. test-support-lives-with-its-users: a helper only across files (restored)

Command: a Python scan of the file list for top-level `const`/`function` declarations holding a
function (82 in 40 files), each read and sorted: the file's flow per operation (`runCli`, `runIn`,
`<unit>Over`, `reply`, `ask`, `titlingWith`, …), fixture builders and variants, and doubles stay; the
25 below are helpers. Each changes to: its steps written in the cases that call it; where two files
hold the same one, one helper in the shared support.

| rule | path:line | helper | changes to |
|---|---|---|---|
| test-support-lives-with-its-users | application/core/chat/__tests__/services/chat/chat-aggregator.service.test.ts:44 | `runMoves` | one shared helper (also declared at `chat-replier.service.test.ts:124`) |
| test-support-lives-with-its-users | application/core/chat/__tests__/services/facade/chat-replier.service.test.ts:124 | `runMoves` | the shared one |
| test-support-lives-with-its-users | application/core/chat/__tests__/services/chat/chat-aggregator.service.test.ts:31 | `withNewest` | one shared fixture variant (also at `chat-messager.service.test.ts:51`) |
| test-support-lives-with-its-users | application/core/chat/__tests__/services/facade/chat-messager/chat-messager.service.test.ts:51 | `withNewest` | the shared one |
| test-support-lives-with-its-users | application/core/chat/__e2e__/data/chat.repository.e2e.ts:66 | `insertUser` | inline, or one shared parent-row insert with the next four if their statements agree |
| test-support-lives-with-its-users | application/core/chat/__e2e__/data/message.repository.e2e.ts:67 | `insertOwnedChats` | as above |
| test-support-lives-with-its-users | kernel/data/__e2e__/chat/run.entity.e2e.ts:76 | `insertRun` | inline |
| test-support-lives-with-its-users | kernel/data/__e2e__/llm/llm-price.table.e2e.ts:21 | `insertPrice` | inline |
| test-support-lives-with-its-users | kernel/data/__e2e__/llm/llm-usage.table.e2e.ts:34 | `insertUsage` | inline |
| test-support-lives-with-its-users | application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:19 | `readBody` | inline |
| test-support-lives-with-its-users | application/core/chat/__tests__/domain/chat/chat-context-tokenizer.test.ts:45 | `splitAt` | inline |
| test-support-lives-with-its-users | application/core/chat/__tests__/services/facade/chat-messager/chat-messager.service.test.ts:117 | `idsOf` | inline |
| test-support-lives-with-its-users | application/core/chat/__tests__/services/facade/chat-replier.service.test.ts:128 | `lastRunWrite` | inline |
| test-support-lives-with-its-users | application/generic/identity/__tests__/services/facade/identity-authenticator.service.test.ts:25 | `hashWithWebCrypto` | inline |
| test-support-lives-with-its-users | application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts:159 | `sendBilledTo` | inline |
| test-support-lives-with-its-users | application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts:169 | `billedOf` | inline |
| test-support-lives-with-its-users | apps/api/__tests__/chat/chat.handler.test.ts:58 | `getJson` | inline |
| test-support-lives-with-its-users | apps/api/__tests__/identity/identity.handler.test.ts:17 | `readUserSecretCookie` | inline |
| test-support-lives-with-its-users | apps/e2e/api/chat.e2e.ts:11 | `poll` | inline in each case that polls |
| test-support-lives-with-its-users | apps/e2e/api/chat.e2e.ts:18 | `pollSettledRun` | inline |
| test-support-lives-with-its-users | apps/e2e/api/chat.e2e.ts:26 | `pollTitledChat` | inline |
| test-support-lives-with-its-users | apps/e2e/api/chat.e2e.ts:32 | `isDefectAnswer` | inline |
| test-support-lives-with-its-users | apps/e2e/api/chat.e2e.ts:35 | `selectMessages` | inline |
| test-support-lives-with-its-users | apps/queues/__tests__/chat/reply-to-message.handler.test.ts:22 | `levels` | goes with §3's named log lines |
| test-support-lives-with-its-users | scripts/__tests__/stage/start-app.command.test.ts:35 | `buildRun` | inline |
| test-support-lives-with-its-users | scripts/__tests__/worktree/create-worktree.command.test.ts:51 | `renames` | inline |
| test-support-lives-with-its-users | scripts/__tests__/worktree/remove-worktree.command.test.ts:59 | `changes` | inline |

(27 rows for 25 helper names: `runMoves` and `withNewest` each sit in two files.)

## 8. effect-test-comparators: a model or plain data by `assert.deepStrictEqual` (pending-owner row 2, settled)

Command: `git grep -n "assertEquals(" -- '**/__tests__/**' '**/__e2e__/**' 'apps/e2e/**' | grep -v import`
→ 46 lines in 12 files. Each changes to `assert.deepStrictEqual` (or `assert.deepInclude` for the
fields a case is about); one that compares an error takes the error's comparator instead.

| rule | path | lines |
|---|---|---|
| effect-test-comparators | application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts | 143, 301, 338, 382 |
| effect-test-comparators | application/core/chat/__tests__/services/chat/chat-context-builder/chat-context-builder.service.test.ts | 74, 114, 117, 170, 194 |
| effect-test-comparators | application/core/chat/__tests__/services/chat/chat-store.service.test.ts | 84, 113, 142, 159 |
| effect-test-comparators | application/core/chat/__tests__/services/facade/chat-messager/chat-messager.service.test.ts | 152, 177, 236, 400, 441 |
| effect-test-comparators | application/core/chat/__tests__/services/facade/chat-replier.service.test.ts | 310, 329, 361, 581, 582, 633, 759 |
| effect-test-comparators | application/core/chat/__tests__/services/facade/chat-title-generator.service.test.ts | 43, 44, 81, 116 |
| effect-test-comparators | application/generic/user/__tests__/services/facade/user-store.service.test.ts | 30 |
| effect-test-comparators | application/supporting/usage/__tests__/services/facade/llm-price-refresher.service.test.ts | 70, 71 |
| effect-test-comparators | application/supporting/usage/__tests__/services/llm-price/llm-price-store.service.test.ts | 51, 108, 145 |
| effect-test-comparators | application/supporting/usage/__tests__/services/llm-usage/llm-usage-store.service.test.ts | 100, 156 |
| effect-test-comparators | kernel/llm/__tests__/llm-call.test.ts | 80, 121, 145, 167, 194 |
| effect-test-comparators | kernel/llm/__tests__/llm.client.test.ts | 119, 143, 156, 178 |

## Not counted here

- Form clauses the code departs from with agreeing neighbours (sweep #10 recorders in mutable
  arrays, `chat-context-builder.service.test.ts:67-68`; #86 `failure._tag` style): already
  `real: true` in `research/code-sweep.json`; the strict part of #86 is in §4.
- Whether each scan caught every place: §1 and §2 rest on a paragraph heuristic, §7 on a
  declaration regex; each list was read by hand, and none was compiled or run after a change.
