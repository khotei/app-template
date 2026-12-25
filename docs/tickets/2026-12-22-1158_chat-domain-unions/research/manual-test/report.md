# The test by hand of part 477

One workflow on the tree `chat-domain-unions-L19-rules` at `96c90acbcc` (the code of the lab's branch with
the five answers of part 473): a `researcher` (`opus high`) started the app on the tree's stage, sent real
requests as a user would and stopped what it started; a `reviewer` (`opus high`) checked each defect against
the code. Two agents, 403,711 tokens. Its answer: 37 steps: 28 as expected, 3 defect, 5 surprise, 1 not run; 4 defects reported; second reader: 4 confirmed (0 that count), 5 refuted, 0 unsettled.

## The report

**The app starts and a user's journey works end to end, both as processes (`make app-start`) and as Lambdas (`MODE=stack`).** I found no lost reply, no data shown to the wrong user, and no secret, cookie or message text in a log. Four things are wrong:
- one 500, which the roadmap already records;
- one 202 that echoes a character the system does not store, which the lab already records;
- two smaller ones that I did not find in docs/knowledge.

An Anthropic key is set (count 1), so the replies were real.

Tree HEAD was 96c90acbcc. All saved files are in /private/tmp/claude-501/s/964436684703/scratchpad/manual-test/ (M below).

## What works
- **First visit:** POST /identity answers 201 with an HttpOnly cookie. A second call with the same cookie keeps the same user.
- **First ask:** 202 at once, with the Run `queued`. The reply was there in about 0.8 s and the chat's title in about 2.4 s.
- **Context reaches the model:** "My cat is called Zorblax…", then "What is my cat called? One word." was answered "Zorblax."
- **Reads:** messages come oldest first and chats newest first. Each message carries its Run. No answer showed a Run's `usage` or `failure`.
- **Second user:** a second cookie jar got 404 on every read, ask, retry, rename and delete of the first user's chat.
- **All three limits refuse with 429.** They are off by default, so I turned them on through the shell for my own runs.
- **Failed Run:** I started one run with a made-up key. The Run went `failed` with no provider text on the wire. A retry made a new Run, and after a restart with the real key a further retry completed.
- **Ctrl-C during a reply:** the Run was already `failed`, not stuck, when I looked after the restart. It was retried successfully later, in stack mode.
- **`make llm-prices`:** the first run stored claude-sonnet-5-5 and claude-haiku-5-5; the second printed `unchanged`.
- **MODE=stack:** `runtime/app.stack.ts` deployed, `Done: 11 succeeded (7.2s)`: the api, three workers and their event sources. Recognise, ask, reply (2.5 s), title (3.0 s), list, retry and delete all passed through the web's origin.

## What is wrong (detail in `defects`)
1. Two asks sent to one chat at the same instant: one gets 202, the other a bare 500. Known: `docs/knowledge/roadmap.md`, "From reply-run", and `database.md`, Guards.
2. A text with half an emoji pair is answered 202 as sent, but stored with a replacement character. Known: the lab's `lab.md:11970`.
3. A wrong content type gets a plain-text 415. The published contract lists no 415 and no such body.
4. In the `make app-start` terminal the app's errors and warnings show as INFO. Alchemy strips the level the app printed.

## What surprised me (not counted as defects)
- **The web has no chat yet.** Its page shows only "API status: ok" (checked in headless Chrome), so the whole journey is api calls.
- **An interrupted reply is charged at the worst case.** Stopping the app during one reply put $0.1615 on that user, against $0.0044 for another user's nine real calls. The code does this on purpose (`llm-usage-cost.ts:19-27`), but with a spend limit on, a few worker restarts would eat a user's limit.
- **A chat whose title call failed stays untitled,** even after its retry succeeds. ai.md says a failed title leaves the chat untitled.
- **Deleting a chat while its reply is being written** works for the user (204, then 404). The worker then logs a full stack trace, as its write hits a missing chat. ai.md describes this.
- **With a spend limit on, `spentUsd` is capped at the limit:** 0.001 shown, 0.0043692 really spent. This is intended (`UserLlmUsageState`).
- **Smaller:** a wrong method gets an empty 404, not 405. A body with no Content-Type header is accepted as JSON. Unknown fields are ignored. A retry names the chat, not a message, so "retry a message that does not exist" can only be tried as a chat that does not exist (404).

## Logs
- **500s:** exactly one, the race above (M/dev-1.log:836-874).
- **Handler defects:** exactly one, the delete during a reply (M/dev-1.log:983-1034).
- **Warnings:** the only lines Alchemy marked WARN are 16 `UNRESOLVED_IMPORT` lines in M/stack-1.log, for `mysql2/promise` and `react-devtools-core`, optional imports inside Alchemy's packages. The Lambdas ran without them.
- **Expected failures:** `reply failed` and `title skipped` for the made-up key (M/dev-2.log:213-346).
- **Leaks:** a count over each of my logs found 0 cookie values, 0 message texts and 0 real keys. The stack's output prints the tree's database URL with its password (M/dev-1.log:167, once in each of the first five start logs; I did not count local-1.log). tooling.md and the stack's comment say this is on purpose for a tree's stage. Those logs are mode 0600; delete them when done.

## Cost
12 asks or retries reached the provider, out of 14 allowed. Two of them used the made-up key.

## Left behind
- The first start found no app resources on this stage and created them, so its database container now runs in floci, and `.alchemy/app.env` exists.
- I ran `MODE=local` once at the end, only to remove the Lambdas.
- Removing the rest needs `make reset`, which my limits forbid.

## Started

I checked first that the running floci image equals the one Alchemy pins (2.4.0-alchemy.6) and that ALCHEMY_FLOCI_IMAGE is unset, so no start could recreate the shared container.

Six starts, each in its own process group with its pid recorded:
1. `make app-start` (M/dev-1.log): created the stage, `Done: 30 succeeded (20.2s)`, `[api-dev] Listening on http://[::]:3290`, web on 3291, GET /health 200.
2. The same with a made-up ANTHROPIC_API_KEY, a user limit of 1 active Run and a $0.001 user spend limit, all in the shell only (M/dev-2.log).
3. The same with a $0.001 global daily budget (M/dev-3.log).
4. Plain `make app-start` (M/dev-4.log).
5. `make app-start MODE=stack` (M/stack-1.log): `Done: 11 succeeded (7.2s)`, GET /api/health through the web 200.
6. `make app-start MODE=local` (M/local-1.log): only to delete the Lambdas, `Done: 9 succeeded (3.0s)`.

## Stopped

Each start was stopped by SIGINT to its own recorded process group, after printing its command lines (`make app-start …`, pids 294, 8864, 9553, 9817, 10427, 12066). Each log ends with `Exited.` and nothing was left in the group.

At the end:
- `lsof` on ports 3290-3293 showed no listener.
- `ps` showed no process naming the tree.
- The four Lambda containers were gone.
- `alchemy-floci` was still up; I touched no container.

`git status --short` in the tree is not empty. It shows one untracked folder, `docs/tickets/2026-12-22-1158_chat-domain-unions/research/l21/`, holding `tests-audit.md` written at 20:59. I did not write it; it looks like another agent's report, and I left it alone. No tracked file changed.

## The steps

| Step | Sent | Expected | Got | Verdict |
|---|---|---|---|---|
| Health |  | 200 {status: ok} (apps/rest-api/health/health.http.ts:5) | 200 {"status":"ok"} | as expected |
| First visit is recognised |  | 201 with the user's id, cookie set (apps/rest-api/identity/identity.http.ts:11; apps/api/identity/identity.handler.ts:34) | 201 {userId}; an HttpOnly user_secret cookie, not Secure on http | as expected |
| Same browser comes back |  | 201 and 200 with the same userId | 201 and 200, same userId | as expected |
| make llm-prices, twice |  | stores the listed prices, then changes nothing (docs/knowledge/ai.md, Each request's usage) | `created claude-sonnet-5-5…`, `created claude-haiku-5-5…`; the second run printed `unchanged`; both exit 0 | as expected |
| New chat |  | 201 ApiChat, title null, run null (apps/rest-api/chat/chat.http.ts:35) | 201, title null, run null | as expected |
| First ask |  | 202 with the user message and its queued Run (chat.http.ts:57-65) | 202, run.status queued; completed about 0.8 s after the ask, titled after about 2.4 s | as expected |
| Second ask that needs the first |  | a reply that uses the earlier message | 202, then "Zorblax." in about 1 s | as expected |
| List chats and messages |  | chats newest first, messages in creation order, each with its Run and no usage or failure (user-chat-controller.ts:46, :57; chat-api.model.ts:11-16) | 200, in that order; run keys: assistantMessageId, chatId, createdAt, id, status, updatedAt, userId, userMessageId | as expected |
| One message and one Run by id |  | 200 (chat.http.ts:71-80) | 200 for all three | as expected |
| Rename |  | trimmed and stored; 400 for the others (chat.http.ts:42-47; chat.model.ts:12-20) | 200 with "My cat"; 400 for each of the others, naming title | as expected |
| Delete, then read again |  | 204, then 404 ChatNotFoundError (chat.http.ts:48-51) | 204, 404; gone from the list | as expected |
| Delete while its Run is active |  | 204; the reply's write then dies on the missing chat (docs/knowledge/ai.md, The context and its cut) | 204, 404 on every read; the worker logs `queue message failed` with a foreign key violation and stack (M/dev-1.log:983-1034) | surprise |
| Usage |  | 200 with spend, limit, period, totals (apps/rest-api/usage/usage-api.model.ts:15-23) | 200, two calls and $0.0004084 after the first ask | as expected |
| Web's origin |  | the page loads and /api reaches the api without its prefix (docs/knowledge/aws.md) | 200 page, rendered "API status: ok"; /api answers as the api does; /apis 404. The page has no chat | surprise |
| Ask while the Run is active |  | 409 RunActiveError with the Run's id (chat.http.ts:58; run.model.ts:57) | 409 RunActiveError both times | as expected |
| Two asks at the same instant |  | one 202 and one 409 by the contract; database.md, Guards, accepts a 500 in this window | 202 and 500 with an empty body; one message stored | defect |
| Retry a completed or an active Run, or a chat with none |  | 409 RunNotRetryableError (chat.http.ts:66-70) | 409 in all three | as expected |
| Retry, ask, read or delete a chat that does not exist |  | 404 ChatNotFoundError, MessageNotFoundError or RunNotFoundError | 404 with the matching tag each time | as expected |
| Second user on the first user's chat |  | 404, as if absent (user-chat-controller.ts:37-40) | 404 for all; their own list was empty | as expected |
| No cookie, garbage cookie, empty cookie |  | 401 IdentityUnknownError (identity.middleware.ts:18) | 401 each time, also with a bad body or a bad id; POST /identity with a garbage cookie gives a new user, 201 | as expected |
| An id that is no id |  | 400 RequestInvalidError (apps/rest-api/request/request-api.model.ts) | 400, "Expected a UUID", with the path | as expected |
| Empty, blank, NUL and 20 001-character messages |  | 400 (chat.http.ts:60-63; message.model.ts:26-31) | 400 each, naming text; nothing stored | as expected |
| Not JSON, cut JSON, no body, array, missing, null or number text |  | 400 RequestInvalidError | 400 each | as expected |
| Wrong content type |  | a status the contract lists: 202, 400, 401, 404, 409, 429 (apps/rest-api/openapi.json) | 415 text/plain "Unsupported content-type: …" | defect |
| No Content-Type header at all |  | not stated by the contract | 202, read as JSON | surprise |
| Unknown field |  | not stated by the contract | 200 and 202; the extra fields are ignored and changed nothing | as expected |
| Half an emoji pair in a message |  | 400, or the text returned as stored | 202 echoing \ud800; later reads show U+FFFD | defect |
| Unknown route, wrong method |  | 404; for a wrong method 405 would be usual, the contract says nothing | 404 with an empty body for all | surprise |
| User spend limit |  | 429 LlmUsageLimitReachedError with renewsAt (llm-usage-limit.model.ts:18) | 429 with renewsAt; nothing stored | as expected |
| Active Runs limit of 1 |  | 429 RunLimitReachedError (run-limit.model.ts:14) | 429 both times | as expected |
| Global budget |  | 429 LlmUsageGlobalBudgetReachedError until 00:00 UTC | 429 for all three, renewsAt 2026-12-26T00:00Z | as expected |
| A Run that fails |  | Run failed, no failure text on the wire (chat-api.model.ts:11-16) | failed in about 0.3 s, no failure field, not billed; the worker logs the 401 | as expected |
| Its retry |  | 202 with a new queued Run of the same message; the old Run stays failed | 202 with a new Run id, failed again; then completed with "Hello, how are you?"; the chat stays untitled | as expected |
| App stopped during a reply |  | the Run ends failed, not stuck (reply-to-message.use-case.ts:76-81, :153-155) | failed; retried later with success. $0.1615141 charged for the two cut calls, an estimate by design | surprise |
| MODE=stack: deploy |  | api and three workers as Lambdas (docs/knowledge/aws.md, mode table) | Done: 11 succeeded (7.2s); all created | as expected |
| MODE=stack: journey |  | the same answers as in dev | the same: reply in 2.5 s, title in 3.0 s, 409, 400, 404, 204; retry of the interrupted Run completed in 3.3 s | as expected |
| Same instant race, 500 handling and content type on Lambdas |  |  |  | not run |

## Defects a second reader confirmed, none that counts

- D1 [defect] Two asks to one chat at the same instant: the second gets a bare 500 — sent: Two parallel POST /chats/:id/messages with the same text — expected: 409 RunActiveError, as the contract lists for an ask (apps/rest-api/chat/chat.http.ts:58); openapi.json lists no 500 — got: One 202, one 500 with an empty body and no content type. Data stays right: one message, one Run. Already known and left open: docs/knowledge/roadmap.md, "From reply-run", 2026-11-13; database.md, Guards, accepts it — second reader: confirmed, by design, does not count: The bare 500 is real. Both asks read the chat with no active Run, so both pass ChatPolicy.ensureNoActiveRun (called from message-admission.ts:16). The second ask's runs.insert is then refused by runs_chat_id_active_index. DbQuery.orDie makes that a defect, so the client gets an empty 500 and the ask's transaction is rolled back whole. dev-1.log:836-874 shows the index's name and the 500. docs/knowledge/database.md, Guards, 'Insert under a partial unique index', states this result: 'a lost race of that narrow window responds with 500'. roadmap.md:612 keeps it as open work. A second ask sent after the first is stored gets the proper 409 (20b-ask2-same). By the owner's standard it needs two overlapping calls of one user, it is loud, and nothing is stored twice, lost or billed twice, so it earns no code. — at application/core/chat/use-cases/ask-message.use-case.ts:49-52; application/core/chat/infra/data/run.repository.ts:133; application/core/chat/domain/chat/chat-policy.ts:12-22; docs/knowledge/database.md (Guards); docs/knowledge/roadmap.md:612 — fix: None now; the roadmap already holds it. If the owner ever wants the 409: RunRepository.insert fails a typed error on that index, and the ask and the retry map it to their own 409. That is an exception to write-names-its-rows, as the roadmap says.

- D2 [defect] A message with half a surrogate pair is echoed as sent but stored changed — sent: POST /chats/:id/messages {"text":"Say hi in three words \ud800"} — expected: 400, or an answer that shows what is stored — got: 202 with \ud800 in the text; GET messages then shows U+FFFD in its place. Already recorded in the lab: docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:11970 — second reader: confirmed, bug, does not count: The mismatch is real. textPattern /^[^\0]*$/u refuses only NUL, so a lone surrogate passes the payload's check. The 202 is built from the in-memory message and echoes \ud800 (46-surrogate-extra.body). The Postgres client writes the text with TextEncoder.encodeInto, which puts U+FFFD in its place, so later reads show U+FFFD (48.body). The comment on the pattern, 'A text Postgres can store: no NUL character', is therefore too wide. The result is silent, not a loud error, so the owner's rule for rare input does not cover it word for word. It still does not count: half a pair encodes no character, the change happens before storing, and no stored data is lost. No client in the repo sends such a text today, as the web has no chat. It is already recorded in lab.md:11970 and in research/l10/apps-build-review.md (H3), left to the owner because the fix changes the published pattern. — at application/core/chat/domain/message/message.util.ts:8-9, used by message.model.ts:27 and chat.model.ts:19; node_modules/.bun/@effect+sql-pg@4.2.1+5a9dfbd81439c91b/node_modules/@effect/sql-pg/dist/PgProtocol.js:307 — fix: None needed now. The smallest change, if the owner wants it: textPattern = /^[^\0\ud800-\udfff]*$/u, then regenerate openapi.json and the web's client. The lab's earlier review reports running that pattern alone: it refuses a lone surrogate and takes emoji. I did not rerun it.

- D3 [defect] A wrong content type is answered 415 text/plain, which the published contract does not list — sent: POST /chats/:id/messages with content-type text/plain, or a form — expected: One of the statuses in apps/rest-api/openapi.json for this route (202, 400, 401, 404, 409, 429), with a JSON body carrying _tag — got: 415, text/plain, "Unsupported content-type: text/plain". I found no mention of 415 in docs/knowledge or lab.md. The effect is small: a client that parses every error as JSON fails on it — second reader: confirmed, contract, does not count: The 415 is real and comes from Effect. decodePayload looks the request's content type up among the endpoint's payload encodings and, when it is missing, returns Response.text('Unsupported content-type: ...', { status: 415 }). That is a finished response, not a schema error, so SchemaErrorsLayer, which transforms schema errors only, never sees it. openapi.json lists 202, 400, 401, 404, 409 and 429 for the ask, with application/json as the only request type, and no 415. The same holds for the rename, the only other endpoint with a payload. The request itself broke the published contract, and the refusal is loud, clear and stores nothing. The web's generated client declares a JSON payload, so only a hand-written client meets it. It earns no code. — at repos/effect/packages/effect/src/http-api/HttpApiBuilder.ts:809-816 (the same in the installed effect@4.2.1, dist/http-api/HttpApiBuilder.js:292-296); apps/api/request/request-middleware.layer.ts:32-35; apps/rest-api/chat/chat.http.ts:57-65 — fix: None. If the owner wants every status published, declare the 415 as text/plain in the contract of the two endpoints that take a body; no handler changes.

- D4 [defect] In the make app-start terminal the app's errors and warnings appear as INFO — sent: Any failure in the api or a worker in MODE=dev — expected: The level the code logs: logError for `queue message failed` (packages/aws/queue/message-queue.ts:162), logWarning for `reply failed` (apps/queues/chat/reply-to-message.handler.ts); docs/knowledge/observability.md sends an operator to this terminal — got: `INFO: [workers-dev] queue message failed effect/sql/SqlError…`. No line of the api or the workers in the dev logs shows WARN or ERROR, so searching by level finds nothing. Not caused by this repo's code. I did not find it in docs/knowledge — second reader: confirmed, by design, does not count: Real, and caused by Alchemy, not by this repo. The app logs the right levels: logError at packages/aws/queue/message-queue.ts:162, logWarning in reply-to-message.handler.ts:22 and :25. In MODE=dev the api and the workers are Command.Dev children. Alchemy strips the child's '[time] LEVEL (#n):' prefix (stripChildEffectPrefix), then logs every line that is not one of its own JSON records with Effect.logInfo. Its comment says both streams log at Info on purpose. So the terminal shows INFO for everything, and the level is gone from the text too. The messages, causes and annotations all survive. observability.md:21 says only that a process logs to that terminal and promises no level, so it is incomplete, not wrong. No user is affected. The captured lambda-api.log keeps the level the app logged (INFO lines seen; I saw no WARN or ERROR line there to compare). — at repos/alchemy/packages/alchemy/src/Util/ResourceOutput.ts:17-56 and Util/LogRecord.ts:379; runtime/app.stack.ts:89-95; docs/knowledge/observability.md:21 — fix: No code. One sentence in docs/knowledge/observability.md, Where to look: under MODE=dev Alchemy prints every line of the api and the workers as INFO without its own level, so search by the message ('queue message failed', 'reply failed'). By the code, MODE=local with make api-dev and make workers-dev keeps the level, as those processes do not run under Alchemy; I did not see that run.

## Surprises a second reader refuted as defects

- S1 [surprise] Delete while its Run is active — sent: DELETE /chats/:id 0.4 s after an ask — expected: 204; the reply's write then dies on the missing chat (docs/knowledge/ai.md, The context and its cut) — got: 204, 404 on every read; the worker logs `queue message failed` with a foreign key violation and stack (M/dev-1.log:983-1034) — second reader: refuted, by design, does not count: The behaviour is the documented one. A chat's delete is one statement that cascades to its messages and Runs (database.md:69-70). The reply already in flight then dies on the missing chat, which ai.md:74-75 says in those words. In the log the insert of the assistant's message breaks messages_chat_id_user_id_fk. The tail's runs.update then finds no row and dies too, the NoSuchElementError in the same entry, as database.md's Guards says of a Run that is gone. By the code, the record is reported failed and delivered again; the next delivery finds no message, logs 'reply skipped' at Info and is acknowledged. That second delivery is not in the logs, as the app was stopped first. The user sees 204, then 404 on every read. The model's call is billed before the write, so no charge is missed. The one cost is an error with a stack in the log for an ordinary user action. — at application/core/chat/use-cases/reply-to-message.use-case.ts:91-95, 107, 146; apps/queues/chat/reply-to-message.handler.ts:23; packages/aws/queue/message-queue.ts:162; docs/knowledge/ai.md:74-75; docs/knowledge/database.md:69-70, 264-268 — fix: None.

- S2 [surprise] Web's origin — sent: GET / on 3291, also in headless Chrome; GET /api/health, /api/chats, POST /api/identity; GET /apis/health — expected: the page loads and /api reaches the api without its prefix (docs/knowledge/aws.md) — got: 200 page, rendered "API status: ok"; /api answers as the api does; /apis 404. The page has no chat — second reader: refuted, by design, does not count: All as intended. apiRoute sends /api and the paths below it to the api with the prefix taken off, by the match ^/api(/|\?|$), so /apis is not the api's path and the web answers it 404. aws.md:68-80 describes the same. The page holds the health check alone: apps/web/features has only health/, and the chat UI is the planned item web-app of the roadmap (docs/knowledge/roadmap.md, section 7). — at packages/ui/ui-api-route.ts; apps/web/features/; docs/knowledge/aws.md:68-80; docs/knowledge/roadmap.md (7. web-app) — fix: None.

- S3 [surprise] No Content-Type header at all — sent: POST /chats/:id/messages, header removed, JSON body — expected: not stated by the contract — got: 202, read as JSON — second reader: refuted, by design, does not count: Effect's own default: decodePayload reads a request with no Content-Type as application/json (headers['content-type'] ?? 'application/json'). The body is then decoded and checked like any other, so nothing invalid gets in. openapi.json declares application/json as the only request type, so reading a missing header as JSON contradicts nothing. The cookie is SameSite=Lax, so a cross-site POST without the header would carry no identity. — at repos/effect/packages/effect/src/http-api/HttpApiBuilder.ts:811; apps/api/identity/identity.handler.ts (sameSite: 'lax') — fix: None.

- S4 [surprise] Unknown route, wrong method — sent: GET /nope; PUT /chats/:id; DELETE /chats; PATCH …/messages — expected: 404; for a wrong method 405 would be usual, the contract says nothing — got: 404 with an empty body for all — second reader: refuted, by design, does not count: Effect's router looks a route up by method and path together. When nothing matches it fails with RouteNotFound, whose response is an empty 404, so an unknown path and a wrong method look the same. The contract describes only the routes it declares and promises neither a 405 nor a body for others. Only a hand-written client sends such a request, and the 404 is a loud refusal. — at repos/effect/packages/effect/src/http/HttpRouter.ts:222-236; repos/effect/packages/effect/src/http/HttpServerError.ts:134-143 — fix: None.

- S5 [surprise] App stopped during a reply — sent: POST ask, Ctrl-C 0.5 s later, start again, GET chat, GET /usage — expected: the Run ends failed, not stuck (reply-to-message.use-case.ts:76-81, :153-155) — got: failed; retried later with success. $0.1615141 charged for the two cut calls, an estimate by design — second reader: refuted, by design, does not count: The Run ends as the code says. An interrupt cuts the model's call, and withRun's onError writes the started Run failed (80-interrupted-run.body: failed, updatedAt 18:58:22, the moment of the stop). The redelivered event then finds no active Run and logs 'reply skipped' (dev-2.log:319), and a later retry got its reply. The charge is also deliberate: a request cut with no answer is priced by LlmUsageCost.buildEstimated, each byte sent as an input token plus the whole max_tokens as output, 'as the provider bills it unseen and the overcount errs toward the owner's budget'. The sum fits the code's default prices: 16 000 x $10 per million = $0.16 for the reply, 1 000 x $0.50 per million = $0.0005 for the title, the rest for the bytes. Each cut request has one usage row (calls: 2), so nothing is billed twice or missed. The consequence to know: where the spend limit is on, one stop in mid-reply takes about $0.16 of that user's allowance. — at application/core/chat/use-cases/reply-to-message.use-case.ts:76-95, 152-172; application/supporting/usage/domain/llm-usage/llm-usage-cost.ts (buildEstimated); application/core/chat/infra/adapters/chat-assistant.llm.ts:137, 149; docs/knowledge/ai.md:135-138; docs/knowledge/glossary.md:160, 173-177 — fix: None.

## Not run

- not run: - **On Lambdas:** the same-instant race, the wrong content type, and a second ask that needs the context. I kept the number of billed asks down.
- **Redelivery after a handler defect:** the message that failed when its chat was deleted (dev-1.log:983) had not come back in any later log I checked. I did not see its second delivery or its end in the dead-letter queue.
- **A worker killed outright (SIGKILL) during a reply:** I tried only a clean Ctrl-C.
- **A message the provider itself refuses for its content:** the failure I caused was a made-up key.
- **The context cut and its summary:** it starts near 800 000 tokens, too costly to reach.
- **An Anthropic timeout or overload:** I could not cause one.
- **A real browser session in the web:** the page has no chat; I only loaded it in headless Chrome.
- **`make reset`:** forbidden by my limits, so the stage's database and queues stay.
