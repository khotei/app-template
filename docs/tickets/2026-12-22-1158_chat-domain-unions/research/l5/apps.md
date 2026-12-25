# L5's pass: `apps/`

L5's read-only pass (`request.md`, parts 238 and 261), run 2026-12-23 on
`refactor/chat-domain-unions-L4` at `f0ec6f42c6` as a workflow of twelve `researcher`s on
`opus high`; [report.md](report.md) is its gathered report and
[reference.md](reference.md) the reference its readers were held to. Kept as the agents
returned it; the decisions on it are in `lab.md`, not here.

---

## The folder's role

`apps/` holds the edges of three processes (`api`, `workers`, `web`), two contracts that run as no process (`rest-api`, `queues`) and a test app (`e2e`). By `apps/CLAUDE.md` and `transport-stays-in-the-handler` it admits no model, business rule, repository or use case. So the patterns that need a domain (P1, P2, P6, P7, P9, P14, P16, P17, P19, P22, P28) are checked here from the other side: does a handler make one call and leave the rule below it? Every handler does (read: ChatHandler, IdentityHandler, UsageHandler, HealthHandler, ReplyToMessageHandler, ChatInitializedHandler). The other patterns take the edge's words: a "model" is a wire schema derived from the domain's `.json`, a "variant" is an outcome on the wire or a library's closed set (the kind of an HTTP client error, Vite's command), and a "setting" is what a host or the stack hands the root. The folder is already close to the reference. The differences that matter are: a length limit that the server and its published contract count differently, one test file whose concurrent cases share a global, wiring and facts written twice (the workers' poll loop, the page's root id), and thin tests at the contract. Everything was read at 9467f2c1dd. The branch moved to f0ec6f42c6 during the pass; at e4b175ec74 a diff of apps, application, packages, kernel and .claude against the base was empty, and f0ec6f42c6 was not compared. 'Shown' results come from a copy of the tracked files in a temp folder, now deleted; the project tree was not edited.

## Each pattern here

| pattern | verdict | how |
|---|---|---|
| P1 One variant per case | does not apply | No stored model lives here (`domain-lives-in-modules`; apps/CLAUDE.md: a group takes the domain's schemas as they are). The wire already keeps the domain's unions: `ApiRun` by status and `ApiMessage` by author (apps/rest-api/chat/chat-api.model.ts:16,36). The one place that widens a variant back to the union is apps-3, under P15. |
| P2 Spread columns, never-filled column | does not apply | It needs a stored model. The json variants leave a never-filled key off the wire, which `fields-by-status-are-a-union` puts outside the rule; the case at apps/api/__tests__/chat/chat.handler.test.ts:441-459 holds that. |
| P3 Total match over a closed set | applies adapted | The closed sets here are the library's or the wire's. Followed at apps/web/features/health/health-panel.ts:28 (a total table over the client error's kinds) and :46 (`Match.valueTags`), apps/api/request/request-middleware.layer.ts:7-14 (a total table over the schema error's kinds), and apps/e2e/api/chat.e2e.ts:19 (`ApiRun.match`). Differences: apps-14 (form) and apps-20 (Speculative). |
| P4 Match an Option or a Result | applies as it is | Followed at apps/web/vite.config.ts:48 (`Option.match`) and apps/web/server/main.ts:24 (`UndefinedOr.match`). No other Option in production code here gives a value on both sides. |
| P5 A refusing check returns a Result | does not apply | No check of the codebase's own refuses here: requests are refused by their schemas, callers by the middleware over `IdentityAuthenticator`, commands by use cases. `transport-stays-in-the-handler` (strict) forbids a rule in a handler. |
| P6 Check and build apart | does not apply | No check and no build of a domain value sits in a handler. The part of narrowing by decoding is played by the endpoint's params and payload schemas (apps/rest-api/chat/chat.http.ts:24,37,58). |
| P7 A status move is a typed function | does not apply | No status is written here. The handlers forward to use cases that own the moves. |
| P8 A decision answers a tagged outcome | does not apply | No decision is made here. The nearest thing, a delivery's end, is settled by tag in the handler's tail (apps/queues/chat/reply-to-message.handler.ts:22), which is P23. |
| P9 A maker only where making decides a rule | applies adapted | Outside a domain it reads as `step-used-once-stays-in-its-flow`. Followed in production code: handlers write each where as a literal at the call (chat.handler.ts:16-19). In tests see apps-19. |
| P10 Pure functions as statics of a named group | applies as it is | No exported loose function in production code. Handlers of messages are statics (`ReplyToMessageHandler.handle`), assemblies are `ApiApp`, `WorkersApp`, `WebApp`, and `toRequestInvalidError` and `buildApiProxy` are unexported beside their one caller. No finding. |
| P11 A pure helper in a file named for its subject | applies as it is | No pure helper is shared by two production files here. `apps/web/shared/` is a folder named for being shared: already listed (lab.md Later, to the roadmap). |
| P12 A constraint lives in its schema | applies adapted | The value is an input of the contract. Ids and the title take the domain's schemas; the text's 20,000 bound stands at the contract alone, which the roadmap already states as a fact (From context-window). What is wrong is the unit both limits count in: apps-1. |
| P13 A derived list, or a copy compared by a test | applies as it is | Followed: the web's client is generated from openapi.json, which a test compares with `Api` (apps/rest-api/__tests__/openapi.test.ts:8); `apiRoute` is one value; queue URLs are decoded by the list's names (apps/queues/queues.ts:50). Differences: apps-4 (the poll loop written twice) and apps-5 (the page's root id). |
| P14 Shapes derived from the declaration | applies adapted | The declaration is the domain's `.json`; the wire shape is derived by `.mapFields` as apps/CLAUDE.md says (chat-api.model.ts, usage-api.model.ts, identity-api.model.ts). Two derived types nobody reads are apps-11. |
| P15 A type parameter carries the variant | applies adapted | An endpoint has no type parameter; its success schema names the variant its service answers. `retryRun` answers what the controller answers (`Run`). `ask` does not: apps-3. |
| P16 The repository holds no rule | does not apply | No storage access here: only `<app>.layer.ts` may import `kernel/data`, and it provides the client alone. The principle (a shared tool takes its caller's policy as a value) lands on `QueuePoll.batchesInFlight`, whose way out names a caller in apps/workers: already listed (roadmap, From the sweep of chat-domain-unions). |
| P17 A guard in the write | does not apply | No write here. The e2e holds the races from outside (apps/e2e/api/chat.e2e.ts:100,284). |
| P18 Load, decide, act | applies adapted | For a handler: decode, at most one resolving read, one call, map. Every handler is decode, `yield* Identity`, one call. `IdentityHandler.recognise` calls the service, then sets the cookie, the only order it can have. No finding. |
| P19 One use case per command | does not apply | Checked from the other side: each handler makes exactly one application call and orders nothing (chat.handler.ts, reply-to-message.handler.ts:14, chat-initialized.handler.ts:14). No finding. |
| P20 Plumbing on its step | applies as it is | Followed: both queue handlers pass the catches, the interrupt's log and the annotations as further arguments of `Effect.fn` (reply-to-message.handler.ts:22-42). No finding. |
| P21 Uninterruptible from a write to its follow-up | does not apply | No status is written here. `recognise` stores a user below the handler and then sets a cookie; an abort between them leaves a user no browser knows, but shielding it would not deliver the cookie to a client that is gone, so there is no follow-up to protect (read). |
| P22 Started work always ends | does not apply | The Run is ended by the use case; the handler ends only the delivery. The four causes that leave a Run active for good are already listed (roadmap, From queue-events). |
| P23 A failure settled once, by tag | applies as it is | Followed in both message handlers with `Effect.catchTags`, one log line per outcome, and a defect let through (tested at reply-to-message.handler.test.ts:116). HTTP failures pass through to the contract's declared errors. No finding in code; the comment on the reply's tail is apps-12. |
| P24 The error's class and its text | applies as it is | One error class is declared here, `RequestInvalidError`, rightly a `Schema.TaggedError` with its 400; it has no text: apps-13. |
| P25 An outside answer decoded at the edge | applies as it is | Followed: requests by the contract, the api's answers in the browser by the generated client, `QUEUE_URLS` by `decodeUrls`. The one cast, `JSON.parse(...) as Renderer.State` (apps/web/app/main.ts:17), reads what this app's own server wrote with the same library; Effect's own hydration example does the same (repos/effect/ai-docs/src/90_ui/09_server/20_hydration.ts:14). No finding. |
| P26 A setting is a unit of its own | applies adapted | The setting is what a host decides. Followed: `SecureCookie` is a reference with a safe default that each root provides, `AppQueueUrls.layerFromConfig` reads the stack's record, the model names are arguments in `WorkersApp.layer`. No toggle is read here; the copies of the toggle in usage are listed for L4. |
| P27 A service only for what the context gives | applies as it is | `ApiClient`, `AppQueueUrls`, `Identity` and `GetHealth` each give a seam or a host's value. Handler groups leave their services open and the assembly closes them, as `unit-closes-over-its-own-dependencies` says for a framework's group. No finding. |
| P28 One unit per actor and aggregate | applies adapted | Checked from the other side: every chat handler calls `UserChatController` once, with the user of `Identity` in the where. No finding in code; that `list` and `delete` hand the user on is tested by no api case: apps-6. |
| P29 Names in the reader's words | applies as it is | The words are HTTP's, the queue's and the glossary's. Differences: apps-15 (the file `queues.ts`) and apps-21 (`retryRun` beside `retryMessage`). |
| P30 A rule tested once; a flow by what it hands on | applies adapted | A handler's test checks what it hands its one call, the status and the wire shape, over `Layer.mock`. Mostly followed. Differences: apps-2, apps-6, apps-7, apps-8, apps-9, apps-10, apps-16. |

## Findings kept after the second reading: 23


### apps-1 — bug, shown

**Where:** apps/rest-api/chat/chat.http.ts:59 (the text); the title's half: application/core/chat/domain/chat/chat.model.ts:17

**Cites:** P12; invariant-lives-in-the-schema

**Now:**

The server counts UTF-16 code units, while the published contract says `maxLength`, which the web's client, generated from it, reads as code points (`Schema.isMaxCodePoints(20000)` and `(120)` in api.generated.ts).
```ts
text: UserMessage.fields.text.check(Schema.isMaxLength(20_000)),
```
Input: a title of 61 emoji, or a text of 10,001 emoji. Wrong outcome: the contract and the generated schema accept it, and the api refuses it with 400.

**Becomes:**

One unit on both sides:
```ts
text: UserMessage.fields.text.check(Schema.isMaxCodePoints(20_000)),
// chat.model.ts
Schema.isMaxCodePoints(maxTitleLength),
```
The title is the chat module's file, and its doc says the UTF-16 count is meant, so that half is the owner's choice. The other way out is to keep the count and accept the round trip.

**Changes behaviour:** yes: the api accepts longer texts of characters outside the basic plane. For the text, openapi.json does not change: with the edit, the snapshot test reported no difference for this field.

**Size:** 2 source files, 2 lines and one doc line; tests: apps-2 for the text, one case for the title

**Known:** new; a neighbour of the roadmap's item on the blank text the contract does not carry (From the design audit of 2026-11-19)

**Evidence:** shown: a probe over `layerApiTest`: `rename 60 emoji -> 200`, `rename 61 emoji -> 400 {"message":"Expected a value with a length of at most 120"}`, `ask 10001 emoji -> 400`; `web ApiChat title 61 emoji accepted: true  server ChatTitle: false`

**Second reader:** partly

**What is true:** The text half holds. The request body of `ask` publishes `maxLength: 20000`, the generated client reads it as `isMaxCodePoints(20000)`, and the server counts UTF-16 units, so 10,001 emoji pass the contract and get a 400. The one-line change fixes that. The title half is misdescribed. The rename request in the contract has no maximum at all (`ChatsRenameRequestJson = Struct({ title: Schema.String })`), because the payload is `Schema.Trim.pipe(Schema.decodeTo(ChatTitle))`. The `isMaxCodePoints(120)` the reader probed is the title in the response, `ApiChat`. A title of 121 plain letters would pass the client and be refused too, so changing the unit does not align the rename with its contract; it only lets 61 to 120 emoji through. The title's doc states the UTF-16 count on purpose, so that half is the owner's choice, as the finding says.


### apps-2 — rule, strict

**Where:** apps/rest-api/chat/chat.http.ts:59; apps/api/__tests__/chat/chat.handler.test.ts:81-101

**Cites:** test-checks-a-requirement

**Now:** The limit of a message's text, 20,000, is declared by the contract alone, and no case checks its edges. The table of refused payloads has only `{ text: 1 }` and `{ text: '  ' }`.

**Becomes:**

One accepted and one refused value at the edge:
```ts
{ name: 'a text one past 20,000', text: 'a'.repeat(20_001) } // 400, path ['text']
// and a case: 20,000 characters reach askMessage, 202
```

**Changes behaviour:** no

**Size:** 1 test file, about 15 lines

**Known:** new; the roadmap (From context-window) only states that the bound is the contract's alone

**Evidence:** shown: `git grep` of 20_000 and 20_001 over apps, application, packages and runtime finds no test of this limit; the probe of apps-1 sent both edges, and 20,001 was refused. A change of the number is seen by the OpenAPI snapshot; the edge itself is not.

**Second reader:** confirmed

**What is true:** The 20,000 bound is declared at the endpoint alone, and no case checks either edge. The strict clause asks for the last value accepted and the first refused. The other uses of 20_000 in tests are a message size in the context cutter's test, not this limit.


### apps-3 — pattern, Worth exploring

**Where:** apps/rest-api/chat/chat.http.ts:49-62

**Cites:** P15

**Now:**

`askMessage` answers a `UserMessage`, but the endpoint declares the union of both authors:
```ts
success: ApiMessage.pipe(HttpApiSchema.status(202)),
```
So every client must rule out an assistant's message in the answer to an ask.

**Becomes:**

```ts
success: ApiUserMessage.pipe(HttpApiSchema.status(202)),
```
`ApiUserMessage` exists already (chat-api.model.ts:28). No harm today, as no client in the repo reads the author of this answer; the chat UI of the web-app ticket is the first to pay it.

**Changes behaviour:** yes, a contract: the 202 of `POST /chats/{chatId}/messages` in openapi.json and the generated client narrow from `ApiMessage` to `ApiUserMessage`. The bytes served stay the same, so a reader of the union still decodes them.

**Size:** 1 source file, 2 lines; openapi.json 2 lines and the generated client, by `make api-snapshot`

**Known:** new

**Evidence:** shown: in a copy of the tree `tsc -b` passes with the change, and the snapshot test's only difference is that 202

**Second reader:** confirmed

**What is true:** The controller's `askMessage` returns `UserMessage`, and the endpoint declares the union `ApiMessage`. The narrowing compiles, and the served bytes stay the same. It is a contract change, as stated, and removes no harm met in today's code.


### apps-4 — rule, strict

**Where:** apps/workers/workers.main.ts:18-22 and apps/workers/__tests__/testing/workers.test-layer.ts:17-21

**Cites:** one-source-per-fact (P13)

**Now:**

The loop that polls every queue is written twice, once for the process and once for the e2e, whose doc says it runs them `as the process's entry runs them`:
```ts
Effect.forEach(
  AppQueues.map((handled) => handled),
  (handled) => WorkersApp.pollProcess(handled),
  { concurrency: 'unbounded', discard: true },
)
```
A change of the process's loop leaves the e2e green over the old one.

**Becomes:**

One static that both run, in place of `pollProcess` and the hand-written interface `WorkersHandled`:
```ts
static readonly pollQueues = Effect.gen(function* () {
  const urls = yield* AppQueueUrls
  return yield* Effect.forEach(
    AppQueues.map((handled) => handled),
    (handled) => handled.poll(urls[handled.queue.queueName]),
    { concurrency: 'unbounded', discard: true },
  )
})
```
It folds `pollProcess` into its caller, so by `minimal-inside-each-unit` it is put to the owner. The purpose `pollProcess` holds (a queue's URL by its name) lives on in `pollQueues`. The exported type `AppQueue` then has no reader outside its file.

**Changes behaviour:** no

**Size:** 3 files, about 25 lines fewer (2 source, 1 test support); apps/queues/index.ts one name fewer

**Known:** new; the roadmap's item on renaming `WorkersHandled` (From ddd-structure) would end with it

**Evidence:** shown: in a copy `tsc -b`, `bun lint` and 57 of the 58 unit cases of apps pass with it (the one failure is the snapshot of apps-3); the e2e was not run

**Second reader:** confirmed

**What is true:** The same loop stands in the process's entry and in the e2e's support, so a change to one leaves the other behind. `pollQueues` compiles and leaves `AppQueue` with no reader outside its file. It drops `pollProcess`, so it goes to the owner, as the finding says. The size is understated: besides the 3 files, seven lines of docs/knowledge name `pollProcess` (architecture.md:356,368,377; aws.md:119,300,322; roadmap.md:795), and roadmap.md:851 names `WorkersHandled`.


### apps-5 — rule, strict

**Where:** apps/web/app/web-page.ts:8 and apps/web/index.html:9

**Cites:** one-source-per-fact (P13)

**Now:**

The id of the page's root is written in the HTML and in code, and no test compares them:
```ts
export const rootId = 'root'      // web-page.ts
<main id="root"><!--app-html-->   // index.html
```
`web.layer.test.ts:29` renders into a template of its own. A rename in index.html ends in main.ts:11's throw, in the browser alone: the page stays at `checking…`.

**Becomes:**

The case renders into the web's real document and checks both ids the browser looks up:
```ts
const template = yield* fs.readFileString(indexHtmlPath)
assert.include(html, `id="${rootId}"`)
assert.include(html, `id="${stateId}"`)
```
This also holds `stateId`, a copy of the id `HtmlServer.document` writes and exports under no name (repos/effect/packages/effect/src/ui/html/HtmlServer.ts:362).

**Changes behaviour:** no

**Size:** 1 test file, about 8 lines

**Known:** new

**Evidence:** shown: with `id="app"` in index.html of a copy, all 9 unit cases of apps/web pass; the browser's throw is read, not run. The test edit itself was not compiled.

**Second reader:** confirmed

**What is true:** The page root's id is written in index.html and in web-page.ts, and nothing compares them. The proposed edit compiles and catches the drift. The current case does already check the literal `id="state"` in the library's output (web.layer.test.ts:42), but not against the `stateId` constant.


### apps-6 — pattern, Worth exploring

**Where:** apps/api/chat/chat.handler.ts:21-28,49-52; apps/api/__tests__/chat/chat.handler.test.ts

**Cites:** P30 (P28 from the handler's side)

**Now:** No api case checks what `list`, `create` and `delete` hand their call, or their success status. `GET /chats` appears only in the 401 case. `create` runs only as a set-up step of the e2e, and `delete` only where it is refused.

**Becomes:** Three rows beside `rename`'s case, each over a recording `Layer.mock`: `list` hands `{ userId: owner }` and answers 200, `create` hands `{ userId: owner }` and answers 201, `delete` hands `{ id, userId: owner }` and answers 204.

**Changes behaviour:** no

**Size:** 1 test file, about 50 lines

**Known:** new

**Evidence:** shown: in a copy, with `list` answering `[]` and `delete` doing nothing, all 37 unit cases of apps/api pass; the e2e cases were read, not run

**Second reader:** confirmed

**What is true:** No api case would notice `list`, `create` or `delete` handing on the wrong where or answering the wrong status. `list` appears only in the 401 case, `create` only as e2e set-up, and `delete` only where it is refused.


### apps-7 — rule, strict

**Where:** apps/web/__tests__/health-panel.test.ts:9-11,37

**Cites:** case-owns-its-environment

**Now:**

Four concurrent rows each stub the global `location`, and one hook removes every stub as soon as any row ends:
```ts
afterEach(() => { vi.unstubAllGlobals() })
// in each row
vi.stubGlobal('location', new URL('https://web.test/'))
```
A row that sends its request after another row has ended finds no `location` and fails.

**Becomes:**

The suite says its rows run in turn, as the root CLAUDE.md spells it:
```ts
describe('HealthPanel', { concurrent: false }, () => {
```

**Changes behaviour:** no

**Size:** 1 test file, 1 line

**Known:** new

**Evidence:** shown: a probe with two rows of the same form, one mounting 300 ms later: with `sequence.concurrent` on, the later row fails with `API unavailable: it could not be reached…`; with it off, both pass. The real file passed in the one run made; its rows start together, so there the failure is a matter of timing.

**Second reader:** confirmed

**What is true:** The four rows run at once, each stubs the global `location`, and the file's `afterEach` removes every stub when any row ends. `{ concurrent: false }` is the form the root CLAUDE.md names and removes the overlap. The real file does not fail today.


### apps-8 — rule, strict

**Where:** apps/api/__tests__/chat/chat.handler.test.ts:347-355

**Cites:** assertion-sees-what-it-claims

**Now:**

The case `$name holding U+0000 is 400 before a service is asked` checks the status alone:
```ts
assert.strictEqual(response.status, 400)
```
Any other 400, a wrong key in the body for one, passes it.

**Becomes:** The path of the refused field too, as the case at :91-99 of the same file does: `[['title']]` for the rename, `[['text']]` for the ask. The two rows can then join that table.

**Changes behaviour:** no

**Size:** 1 test file, about 10 lines

**Known:** new

**Evidence:** read

**Second reader:** partly

**What is true:** The case does check the status alone, and the rule asks for the path of each refused field, so the break and the direction of the change hold. The example is wrong: a wrong key in the body gives the very same path, so the proposed assertion would still pass it. What the path rules out is a 400 on another field or on the whole body. To tell a NUL refusal from a missing key, a case would need the accepted twin of the value or the issue's text. Joining the table at :81 also needs a method and a path column, as that table posts to `/messages` only.


### apps-9 — rule, form

**Where:** apps/e2e/api/chat.e2e.ts:154

**Cites:** effect-test-comparators

**Now:**

A decoded error class is compared by its `_tag` string:
```ts
assert.deepInclude(refused, { _tag: 'ChatNotFoundError', id: chat.id })
```

**Becomes:**

```ts
assertSchemaEquals(ChatNotFoundError, refused, new ChatNotFoundError({ id: chat.id }))
```
as chat.handler.test.ts:73 and :270 do.

**Changes behaviour:** no

**Size:** 1 test file, 3 lines with the imports

**Known:** new

**Evidence:** shown: `tsc -b` passes in a copy; the e2e was not run

**Second reader:** confirmed

**What is true:** `refused` is an error class the typed client decoded, not a body read off the wire, so the `_tag` string is the comparator the rule excludes. The clause is form. The replacement compiles.


### apps-11 — rule, form

**Where:** apps/rest-api/index.ts:2; apps/rest-api/chat/chat-api.model.ts:17,26; apps/rest-api/request/request-api.model.ts:4,8

**Cites:** module-publishes-a-small-surface; minimal-inside-each-unit

**Now:** The entry exports `ApiChat`, which nothing outside reads. The types `ApiChat`, `ApiRun` and `RequestIssue` are declared and read nowhere, and `RequestIssue` is exported from its file with no other reader.

**Becomes:** `export { ApiRun } from …`, the three type lines gone, `const RequestIssue` unexported.

**Changes behaviour:** no

**Size:** 3 files, 5 lines; docs/knowledge/architecture.md:340 names `ApiChat` and `RequestIssue` as shapes, which stays true

**Known:** new

**Evidence:** shown: `git grep -nw` finds no other reader, and `tsc -b` passes in a copy without them

**Second reader:** confirmed

**What is true:** `ApiChat` in the entry, the three types and the export of `RequestIssue` have no reader. Removing them is dead code under minimal-inside-each-unit, so it needs no proposal to the owner.


### apps-12 — rule, form

**Where:** apps/queues/chat/reply-to-message.handler.ts:20-21

**Cites:** comment-says-why

**Now:**

```ts
// On an LlmError or a RunStartedError the Run holds the failure and the assistant's now, so
// the handling ends.
```
The first sentence does not read (`and the assistant's now`), and a note of several lines in a body takes a `/* … */` block.

**Becomes:**

```ts
// The Run already keeps an LlmError's or a RunStartedError's text, so a redelivery has no work.
```

**Changes behaviour:** no

**Size:** 1 file, 2 lines

**Known:** new

**Evidence:** read; `git blame` gives both lines to 4e31a77c48

**Second reader:** confirmed

**What is true:** The first sentence does not read, and a two-line note in a body stands as `//` where the rule asks for `/* … */`. The new sentence is true of the code: both failures store the Run as failed with its text, and a later delivery then finds no active Run and is skipped.


### apps-13 — rule, form

**Where:** apps/rest-api/request/request-api.model.ts:10-14

**Cites:** error-carries-what-its-readers-read (P24)

**Now:** `RequestInvalidError` has no `message`, so a log or a cause that carries it says nothing of the field refused.

**Becomes:**

```ts
override get message() {
  return `the request is invalid at ${Arr.join(Arr.map(this.issues, ({ path }) => path.join('.')), ', ')}`
}
```
A getter is not encoded, so the wire keeps its fields. Chat's `RunActiveError` and `RunNotRetryableError` have none either, so in a review of a change they would count as neighbours; this pass reads the clause from its text.

**Changes behaviour:** no on the wire; yes for a reader of a log that prints the error

**Size:** 1 file, 4 lines

**Known:** new

**Evidence:** shown: a like getter (`this.issues.map(…).join(', ')`) type-checks in a copy and leaves the OpenAPI snapshot as it is. Read: no line of the api logs this error today.

**Second reader:** partly

**What is true:** The error has no text, and the form clause asks for one, so the finding holds. The proposed getter compiles and leaves the wire as it is, but its sentence is empty where an issue has no path: a body that is not an object gives `the request is invalid at `. It needs an arm or a wording for the empty path, or the issue's own message. The benefit is small, as the finding admits.


### apps-14 — rule, form

**Where:** apps/web/vite.config.ts:80-83,94

**Cites:** choice-over-a-closed-set-is-total (P3)

**Now:**

A table whose rows are functions, one of which reads the environment:
```ts
const serverByCommand = {
  build: () => ({}),
  serve: () => ({ ...listen, proxy: buildApiProxy(Effect.runSync(apiProxyUrl)) }),
} as const satisfies Record<ConfigEnv['command'], () => ServerOptions>
```
The choice is total already; the rule keeps a table for rows that call nothing.

**Becomes:**

```ts
Match.value(command).pipe(
  Match.when('build', () => ({})),
  Match.when('serve', () => ({ ...listen, proxy: buildApiProxy(Effect.runSync(apiProxyUrl)) })),
  Match.exhaustive,
)
```
It gains consistency alone.

**Changes behaviour:** no

**Size:** 1 file, about 10 lines

**Known:** new

**Evidence:** shown: in a copy `tsc -b`, lint and the 3 cases of vite.config.test.ts pass

**Second reader:** confirmed

**What is true:** The rows are functions, one of which reads the environment, and the rule gives a table to rows that hold data and call nothing. The clause (match or table) is form, and the choice is total already. The match compiles. The table's doc, which says why each row is a function, must be rewritten or go.


### apps-15 — rule, form

**Where:** apps/queues/queues.ts

**Cites:** name-carries-its-role

**Now:** The file is `queues.ts`: it has no suffix of the closed list, is no entry, and is named neither `<part>-<what>` nor for its export.

**Becomes:** `app.queues.ts`, with the list's `.queues` suffix, for `AppQueues`.

**Changes behaviour:** no

**Size:** 1 rename and the one import, apps/queues/index.ts:1

**Known:** new

**Evidence:** shown: `git grep 'queues/queues'` outside docs and repos finds index.ts alone

**Second reader:** partly

**What is true:** The name does break the form clause: `queues.ts` has no suffix, is no entry, and is not the kebab form of `AppQueues`; `app.queues.ts` takes a suffix of the closed list. The size is wrong: five doc lines name the path, and `make doc-lint` fails until they change too.


### apps-16 — rule, form

**Where:** apps/queues/__tests__/chat/reply-to-message.handler.test.ts:48-114; apps/queues/__tests__/chat/chat-initialized.handler.test.ts:38-84

**Cites:** case-reads-whole

**Now:** One rule, an expected error ends the handling with one log line at its level, is written as four cases in one file and three in the other, equal but for the error, the level and the text.

**Becomes:**

A table per file, each row checking the annotations too, which three of the seven do today:
```ts
it.effect.each([
  { error: new LlmError({ message }), level: 'Warn', message: 'reply failed', name: 'an LlmError' },
  { error: new RunNotFoundError({ where }), level: 'Info', message: 'reply skipped', name: 'no active Run' },
])('ends on $name, logged under the event\'s ids', …)
```

**Changes behaviour:** no

**Size:** 2 test files, about 110 lines become about 60

**Known:** new; the roadmap's item on `Arr.take` passed as a callback at :44,55 of the title's file is stale there: the code passes lambdas now

**Evidence:** read

**Second reader:** confirmed

**What is true:** Four cases in one file and three in the other differ only in the error, the level, the text and whether the annotations are checked (three of the seven check them). A table per file fits the clause on the cases of one rule. It is form. The roadmap's note on `Arr.take` at :44,55 of the title's file is stale, as said.


### apps-17 — rule, form

**Where:** apps/api/__tests__/chat/chat.handler.test.ts:63-79,276-308,357-391,393-439

**Cites:** case-reads-whole

**Now:** Four cases make two acts each: the same request through the typed client and the raw one (:68-69, :284-289), or two routes with two errors (`getMessage` and `getRun` at :400-401, the chat and its messages at :361).

**Becomes:** A row, or a case, per route and per client, as the rule asks for a requirement checked through several of them.

**Changes behaviour:** no

**Size:** 1 test file, about 60 lines moved

**Known:** already listed in part: roadmap, From rules-alignment, `L13: the asserts of 'a chat not found …' run inside an Effect.forEach`; the other three are new

**Evidence:** read

**Second reader:** partly

**What is true:** It holds for three of the four: the 401 of `GET /chats` through two clients (:68-69), the 404 through two routes (:361) and the two routes with two errors (:400-401). The rule asks for a row or a case for each route and client. The fourth (:276-308) is less clear: it reads one listing through two readers to check two different things (the decoded message, and the absence of `failure` on the wire), and the Applicability allows reads of one stored state through several readers in one case. Whether a mock's answer is a stored state is a matter of reading. The case at :357 is already on the list.


### apps-18 — rule, form

**Where:** apps/web/__tests__/api.client.test.ts; apps/web/__tests__/health-panel.test.ts

**Cites:** The root CLAUDE.md's line on tests (`each mirroring its source`); files-sit-with-what-changes-with-them states the same for modules

**Now:** Two tests sit at the root of `__tests__/`, while their sources are `apps/web/shared/api.client.ts` and `apps/web/features/health/health-panel.ts`.

**Becomes:** `__tests__/shared/api.client.test.ts` and `__tests__/features/health/health-panel.test.ts`. If `apps/web/shared/` is renamed as already listed, move the first with it.

**Changes behaviour:** no

**Size:** 2 renames; imports go by `#web` and `#testing`, so no line changes

**Known:** new; of one kind with the lab's Later item on three e2e names of kernel/data

**Evidence:** read

**Second reader:** confirmed

**What is true:** Both tests sit at the root of `__tests__/` while their sources are in `shared/` and `features/health/`. The line that binds is the root CLAUDE.md's; files-sit-with-what-changes-with-them speaks of files inside a module only. The tests of apps/api and apps/queues do mirror their folders.


### apps-19 — rule, form

**Where:** apps/web/__tests__/vite.config.test.ts:12; apps/e2e/testing/stand.test-layer.ts:38,64; apps/web/web.layer.ts:7,9; apps/api/identity/identity.handler.ts:18; apps/queues/queues.ts:34

**Cites:** test-support-lives-with-its-users; layers-are-statics-of-their-service; comment-says-why

**Now:** Small breaks of form: `findFreePort` is a helper that one case alone uses; the test layers `Apps` and `Browsers` lack the `Test` of their neighbours `ChatAssistantTest` and `StandTest`; four docs restate the name they sit on (`/** The web's layers. */`, `/** A queue of AppQueues. */`).

**Becomes:** The free port acquired in its case; `AppsTest` and `BrowsersTest`; the four docs removed.

**Changes behaviour:** no

**Size:** 5 files, about 20 lines

**Known:** new

**Evidence:** read

**Second reader:** partly

**What is true:** These hold: `findFreePort` serves one case alone, which the rule calls a helper; `Apps` and `Browsers` lack the `Test` ending the rule gives a test's Layer constant; and the docs at web.layer.ts:7 and queues.ts:34 only restate the name. The other two docs are weaker. identity.handler.ts:18 says the cookie follows `SecureCookie`, which neither the name nor the layer's type shows, as a `Context.Reference` with a default is no requirement. web.layer.ts:9 says the pages are filled into `document`. Removing those two is a matter of judgement.


### apps-20 — pattern, Speculative

**Where:** apps/web/features/health/health-panel.ts:42-57

**Cites:** P3

**Now:** `AsyncResult.builder(…).onInitial().onError().onSuccess().render()` leaves the defect and the interrupt without an arm: there `render()` throws the squashed cause inside the view (repos/effect/packages/effect/src/reactivity/AsyncResult.ts:1000-1007). The builder offers `exhaustive()` only once every case has its arm.

**Becomes:** `.onDefect(…)` and `.onInterrupt(…)` with a text each, then `.exhaustive()`. `behaviour-only-as-asked` refuses it as it stands: it adds two texts nobody asked for, and a defect no one settles may crash the view. To weigh when the chat UI takes this panel as its precedent.

**Changes behaviour:** yes: after a defect the panel would show a text where the view now throws

**Size:** 1 source file about 6 lines, 1 test row

**Known:** new

**Evidence:** read; no input that ends the query in a defect was found

**Second reader:** confirmed

**What is true:** The facts hold: with no arm for a defect or an interrupt, `render()` throws the squashed cause, and the builder type offers `exhaustive()` only once every case has its arm. The change compiles, but it is not to be made now, as the finding itself says: it adds two texts nobody asked for (behaviour-only-as-asked, strict).


### apps-21 — pattern, Speculative

**Where:** apps/rest-api/chat/chat.http.ts:63; apps/api/chat/chat.handler.ts:64-67

**Cites:** P29; one-concept-one-form

**Now:** One act has two objects: the endpoint is `retryRun`, while the controller's method is `retryMessage`, the use case `RetryMessageUseCase` and the event `MessageRetried`.

**Becomes:** `retryMessage` for the endpoint, or the name kept: its route is `/chats/:chatId/runs` and it answers a Run, and the root CLAUDE.md says `a failed Run is retried by a new Run`. The owner's choice.

**Changes behaviour:** yes, a contract: the operation's name in openapi.json and the generated client; the route stays

**Size:** 2 source files, 2 lines; openapi.json and the generated client; about 4 calls in tests

**Known:** new

**Evidence:** read

**Second reader:** confirmed

**What is true:** The endpoint is `retryRun` where the controller, the use case and the event say message. It is a naming choice for the owner and a contract change (`operationId` and the generated client's names), while the route stays. No decision of the owner on the endpoint's name was found in the lab's Knowledge. Tests hold 3 calls, not about 4.


### apps-22 — better-form, Worth exploring

**Where:** apps/rest-api/__tests__/openapi.test.ts:8-12

**Cites:** P13; deployed-name-renamed-by-migration

**Now:** The HTTP contract is held by a checked-in snapshot, so any change of a name or a field on the wire fails a test and shows in the diff. The chat's events, which another process reads across a deploy, have no such check: a renamed tag or field in application/core/chat/infra/queues/chat.events.ts passes typecheck and shows nowhere as a wire change.

**Becomes:** The same form for the queues: one test beside `AppQueues` that writes each queue's name and its message's JSON Schema to a checked-in file, failing with the same kind of message. An addition nobody asked for, so proposed and not owed.

**Changes behaviour:** no

**Size:** 1 new test of about 15 lines and its snapshot

**Known:** new

**Evidence:** read: a search of the tests for the events finds only values built by their classes, which a rename would follow; the test was not written

**Second reader:** partly

**What is true:** Half of `now` is false. A renamed tag does show: three unit cases compare the sent events' tags with the literals 'UserMessageCreated', 'ChatInitialized' and 'MessageRetried', and fail. What nothing shows is a field renamed throughout the code: tsc forces every place to follow, and no test compares the message's encoded form with a literal. No test holds the queues' names either. So a snapshot would add the fields, the names and a message saying "wire change", not a check where there is none. It stays a proposal nobody asked for.


### apps-23 — better-form, Worth exploring

**Where:** apps/web/features/health/health-panel.ts:20-28; apps/api/request/request-middleware.layer.ts:7-14

**Cites:** P3

**Now:**

A choice over a library's closed set is a total table keyed by the library's own type:
```ts
} as const satisfies Record<HttpApiClientError.HttpApiClientError['kind'], string>
```
So a library update that adds a case fails typecheck.

**Becomes:** Nothing to change here. A form the catalogue's P3 can name beside its matches, for data chosen by a case of a set the codebase does not own.

**Changes behaviour:** no

**Size:** none

**Known:** new

**Evidence:** read

**Second reader:** confirmed

**What is true:** Both tables are total over the library's own type, and there is nothing to change. The form needs no new word in a rule: choice-over-a-closed-set-is-total already covers "the codebase's own set or a library's" and names a table checked by `as const satisfies Record<…>`. The catalogue's own text was not available to me.


### apps-24 — rule, form

**Where:** apps/rest-api/chat/chat-api.model.ts:16; apps/workers/workers.layer.ts:22,29; the four test files of apps/api/__tests__; apps/web/shared/

**Cites:** one-concept-one-form; comment-says-why; the root CLAUDE.md's layout of a test file; step-used-once-stays-in-its-flow

**Now:** Differences already on a list, still true in the code: `ApiRun` calls `Schema.toTaggedUnion` directly; the docs say `the workers' handlers`, which live in apps/queues; the api's tests hold their cases under one `describe` (`chats`, `identity`, `usage`, `health`); the folder is named for being shared.

**Becomes:** As their items say; no new proposal.

**Changes behaviour:** no

**Size:** as listed there

**Known:** already listed: lab.md Later (`ApiRun … calls Schema.toTaggedUnion directly`; `Folders named for being shared stay`); roadmap, From ddd-structure (`apps/workers/workers.layer.ts:22,29`) and From rules-cleanup (`The test-file layout the root CLAUDE.md states`)

**Evidence:** read

**Second reader:** confirmed

**What is true:** All four differences are still in the code and all four are already listed. One line number is off: the second "the workers' handlers" in workers.layer.ts is at :30, not :29 (the roadmap has the same slip).


## Findings refuted by the second reading: 1


### apps-10 — rule, form

**Where:** apps/e2e/api/chat.e2e.ts:121-127,183-189,314-320,380-384

**Cites:** test-support-lives-with-its-users

**Now:**

Four cases repeat the same seven lines that read a bare 500 as a refusal:
```ts
Effect.catchTag('HttpClientError', (error) =>
  Option.fromUndefinedOr(error.response).pipe(Option.exists(({ status }) => status === 500))
    ? Effect.succeed('refused') : Effect.fail(error))
```

**Becomes:**

One function of the file, whose doc holds the sentence now repeated in comments:
```ts
/** The api answers a defect, such as a write Postgres refuses, with a bare `500`. */
const refuseOnDefect = <A, E, R>(call: Effect.Effect<A, E, R>) =>
  call.pipe(Effect.catchIf(
    (error) => HttpClientError.isHttpClientError(error) && error.response?.status === 500,
    () => Effect.succeed('refused' as const)))
```
The polls of the file (`Effect.repeat` with `Effect.timeout`) stay in their cases, as the rule names a poll. When the lost race gets its typed error, one place narrows instead of four.

**Changes behaviour:** no

**Size:** 1 test file, 401 to about 390 lines

**Known:** new; the roadmap's item on the lost race's bare 500 (From reply-run) will edit two of the four

**Evidence:** shown: `tsc -b` passes in a copy with all four replaced; the e2e was not run

**Second reader:** refuted

**What is true:** The repetition is real and the helper compiles, but the cited rule does not ask for it; read from its text it says the opposite. A one-call step stays in each case's own text however many cases of one file repeat it, and a helper is written only where two or more test files need it. Only a setup or a read of several calls may become a function of the file, and `refuseOnDefect` is one catch on one call. As a rule finding it falls. Taste could still favour it, against that clause. Also, only two of the four cases carry the repeated sentence (:182, :379); the other two have longer comments of their own about who loses the race (:108-112, :307-310).


## Rules read

Listed by `make review-rules` for the six sub-folders and read whole.
Findings: tests/cases (apps-2, 16, 17), tests/verdicts (apps-7, 8), tests/effect (apps-9), tests/doubles (apps-10, 19), principles/simplicity (apps-4, 5, 11), principles/imports (apps-11), principles/comments (apps-12, 19, 24), principles/choices (apps-14, 20), principles/names (apps-15), principles/words (apps-21, 24), effect/errors (apps-13), effect/layers (apps-19), effect/schemas (apps-1), principles/steps (apps-24).
None: always/always, always/rules-for-rules, deploy/deploy, effect/functions, effect/modules, principles/arguments, business-rules, deliveries, deployed-names, failures, flows, functions, module-edges, module-flows, modules, records, services, units, writes, tests/backend, typescript/typescript. For principles/modules, whose clause on test paths binds modules alone, the like line of the root CLAUDE.md gives apps-18. From data/models only `stored-record-declared-once` can bind apps/rest-api, and it is met.
Inconclusive: tests/checks (it judges a change to a package.json or tsconfig.json, and this pass changes none), ui/screens (judged on the rendered screen; the page is one line and was not rendered), and workflow/agents, commit-scope, commits and pull-requests (they bind commits and sessions, not this code).
On scope, for the item L5 settles: principles/arguments, business-rules, records, writes and module-flows load on all of apps/, and I found no clause of theirs a file here could break except through a handler, which principles/flows already covers.

## Not read

Not read whole: apps/web/shared/api.generated.ts (376 lines, generated from the contract; its first 40 lines were read and it was searched) and apps/rest-api/openapi.json (1,692 lines, a snapshot a test generates; searched, and the parts around `maxLength` read). Every other tracked file of apps/ was read whole. Not run: the e2e suites, a browser and a deploy, so the claims on e2e cases rest on reading and, for apps-9 and apps-10, on `tsc -b`.
