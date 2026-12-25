### Shape

L5's unit 4, `apps/`: a message's text is counted as the contract publishes its limit, the ask answers the user's own message, the endpoint is `retryMessage`, one poll loop serves the process and the e2e, and the handlers' missing cases are written. "apps-N" is a finding of [research/l5/apps.md](../l5/apps.md). The code is drawn whole in `apps-shape-v1.diff`, over the stack L4 v6, L6, L7 v2, L8 v2. It is one step: 11 source files, no part that waits on another.

**Already there:**
- `ApiUserMessage` (`apps/rest-api/chat/chat-api.model.ts:28`), the user's message on the wire.
- `UserChatController.askMessage` already answers a `UserMessage`, and the service's method is already `retryMessage`.
- `HandledQueue.poll`, as L8 retypes it, needs no change here.
- The published limit is already right: `openapi.json:482` says `maxLength: 20000`, which JSON Schema and the generated client count in code points. Only the api counted UTF-16 units.
- The rule against U+0000 is tested at the domain (`application/core/chat/__tests__/domain/chat/chat.model.test.ts:34`, `…/domain/message/message.model.test.ts:25`).
- The web line of `apps/CLAUDE.md` was ended by `L3.15` (`4816c45925`); only its `Later` item is left to strike.

**Decisions:**

1. **The HTTP contract changes in three places, a kind never deferred.** The owner decided each (part 274: 16 and 17; part 276). Nobody reads the old form: the roadmap says no stack was ever deployed (`docs/knowledge/roadmap.md:144,171`), and `apps/web` calls only the health check. So `deployed-name-renamed-by-migration` lets it be a plain rename.

   | Change | A client sees before | After | In `openapi.json` and the generated client |
   |---|---|---|---|
   | The text's count | 10,001 to 20,000 emoji: accepted by the generated client, then `400` from the api | `202`; from 20,001 emoji on, `400` from both | nothing changes, `maxLength` stays 20000 |
   | The text of that `400`, in `issues[].message` | `Expected a value with a length of at most 20000` | `Expected a string with at most 20000 code points` | nothing |
   | The ask's `202` | type `ApiMessage`, either author | type `ApiUserMessage`; the bytes are the same | the `$ref` and its description; `ChatsAsk202` |
   | The retry's operation | `chats.retryRun` | `chats.retryMessage`; path, status and bytes are the same | the `operationId`; `ChatsRetryMessage…` types; the call `chats.retryMessage` |

   The server's tracing span changes with it, `ChatHandler.retryRun` to `ChatHandler.retryMessage`.
2. **[Q:ai] Does the Intent's No-go on `CLAUDE.md` lines stay for L10?** My commits make no line of any `CLAUDE.md` or rule false: none names `pollProcess`, `retryRun`, `queues.ts` or another name changed here.
   - (a) The No-go stays. Cost: a line that the review finds false waits for the owner's word.
   - (b) It is lifted as for L7 (part 285). Cost: a permission nothing here uses.
   - Recommended: (a).
3. **`RequestInvalidError` gets a text (apps-13): a row.** `error-carries-what-its-readers-read` asks for one, and L8 does the same for `QueueError`. Without it, a printed failure of the api's client reads `RequestInvalidError: ` and names no field. The text is not served. The benefit is small: the api itself logs this error nowhere, so row 5 can be dropped alone.
4. **`ApiRun` keeps calling `Schema.toTaggedUnion` directly: no row.** `SchemaUnion.toTagged` exists only to keep the variant unions of a `Model.Union` in the type (`packages/schema/schema-union.ts:5-11`), and `Run.json` has none that a caller reads. Likeness alone is no harm.
5. **The title keeps its count (the owner, 16).** It has the same mismatch: the api counts 120 UTF-16 units, the generated client 120 code points. So a title of 61 to 120 emoji still passes the client and is refused by the api (read from the two schemas, not run).
6. **Left with a reason:** apps-14 (a table of functions, `apps/web/vite.config.ts:80`) is one question for the owner at L9; if he picks the matches there, this place becomes a row here. Of apps-19, two docs stay (`identity.handler.ts:18`, `web.layer.ts:9`), as each says what its name does not. Of apps-17, the case at `chat.handler.test.ts:276-308` stays, as it reads one listing for two different facts.
7. **Rules departed from:** none. **`first of its kind`:** one, row 1.

**Rows**

| # | Unit | Finding | Neighbour |
|---|---|---|---|
| 1 | `apps/rest-api/chat/chat.http.ts:59`: the text's limit in code points | 1, 2 | first of its kind, searched: `isMaxCodePoints` (only the generated client has it) |
| 2 | `chat.http.ts:61`: the ask answers `ApiUserMessage` | 3 | `chat.http.ts:72`, the retry's `202` |
| 3 | `chat.http.ts:63`, `apps/api/chat/chat.handler.ts:64`: `retryMessage` | 21 | `getMessage` in both files |
| 4 | `apps/workers/workers.layer.ts:58`: `WorkersApp.pollQueues`; `pollProcess`, `WorkersHandled` and `AppQueue` go | 4, 19 | `kernel/config/app-env.ts:78` (`logSource`, a static effect) |
| 5 | `apps/rest-api/request/request-api.model.ts:10`: the error's text | 13 | `application/core/chat/domain/chat/chat.model.ts:27` |
| 6 | `apps/api/__tests__/chat/chat.handler.test.ts` | 2, 6, 8, 17 | its own `rename` case, `:310` |
| 7 | `apps/queues/__tests__/chat/*.handler.test.ts`: one table each | 16 | the refusal table, `chat.handler.test.ts:160` |
| 8 | `apps/web/__tests__/`: the real document, one suite in turn, two files moved, `findFreePort` into its case | 5, 7, 18, 19 | `apps/web/__tests__/vite.config.test.ts` (`NodeFileSystem`); `apps/e2e/api/chat.e2e.ts:26` (`concurrent: false`) |
| 9 | `apps/queues/queues.ts` → `app.queues.ts` | 15 | `application/core/chat/infra/queues/chat.queues.ts` |
| 10 | Unread exports, two docs, two test layers' names, one comparator | 9, 11, 12, 19 | `StandTest`, `apps/e2e/testing/stand.test-layer.ts` |

**Rows 1 to 3, the contract:**

```ts
HttpApiEndpoint.post('ask', '/chats/:chatId/messages', {
  // …
  payload: Schema.Struct({
    // In code points, as the published `maxLength` counts: an emoji is one.
    text: UserMessage.fields.text.check(Schema.isMaxCodePoints(20_000)),
  }),
  success: ApiUserMessage.pipe(HttpApiSchema.status(202)),
}),
HttpApiEndpoint.post('retryMessage', '/chats/:chatId/runs', { /* unchanged */ }),
```

- `Schema.isMaxCodePoints`: `repos/effect/packages/effect/src/Schema.ts:8719`. It publishes the same `maxLength` as `isMaxLength` (`:8571`), which counts UTF-16 units.
- The model sets no limit of its own: `UserMessage.fields.text` accepted all six probed texts.
- Nothing after the api assumes 20,000 UTF-16 units: the context's cut shares tokens out by relative length, and a title reads the first 2,000 code points.

**Row 4, one poll loop:**

```ts
// WorkersApp
static readonly pollQueues = Effect.gen(function* () {
  const urls = yield* AppQueueUrls
  return yield* Effect.forEach(
    AppQueues.map((handled) => handled),
    (handled) => handled.poll(urls[handled.queue.queueName]),
    { concurrency: 'unbounded', discard: true },
  )
})
// workers.main.ts:       WorkersApp.pollQueues.pipe(Effect.provide([/* as today */]))
// workers.test-layer.ts: WorkersApp.pollQueues.pipe(Effect.provide([/* as today */]), Effect.forkScoped)
```

- `Effect.forEach`: `repos/effect/packages/effect/src/Effect.ts:844`.
- The class now imports `AppQueues` as a value. The workers' Lambda already imports it (`runtime/apps/workers.app.ts`), and no other Lambda loads `WorkersApp`.
- Two docs in this file say "the workers' handlers"; they become "the queues' handlers", which ends a roadmap item.

**Row 5, the error's text:**

```ts
override get message() {
  const issues = Arr.map(this.issues, ({ message, path }) => `${message} at ${Formatter.format(path)}`)
  return `the request is invalid: ${Arr.join(issues, '; ')}`
}
// the request is invalid: Missing key at ["text"]; Expected object at []
```

`Formatter.format`: `repos/effect/packages/effect/src/Formatter.ts:113`. The finding's own form left the sentence empty for a body that is no object; this one says `Expected object at []`.

**Row 10:** `apps/rest-api/index.ts` exports `ApiRun` alone; the types `ApiRun`, `ApiChat` and `RequestIssue` go, and `RequestIssue` is no longer exported. `Apps` and `Browsers` become `AppsTest` and `BrowsersTest`. The reply handler's comment becomes "The Run already keeps an LlmError's or a RunStartedError's text, so a redelivery has no work." The e2e's refused delete is compared by `assertSchemaEquals(ChatNotFoundError, …)`.

**Examples.** Each was seen red under the break named. "Old" is what the suite before this step did under the same break.

| Given / When / Then | Seam | Turned red by | Old |
|---|---|---|---|
| Given a text of 20,000 emoji (40,000 UTF-16 units), when it is asked, then `202` and the service gets it whole | the api over its mocked services, unit | today's code (`400`); a limit of 19,999 | no case |
| Given 20,001 emoji, when it is asked, then `400` at `['text']`, no service asked | same | a limit of 20,001 | no case |
| Given a text or a title holding U+0000, when it is sent, then `400` at its field | same | the pattern that lets it through; a dropped path | status alone |
| Given a user, when chats are listed, one is created, one is deleted, then the service gets that user's id, and the answer is `200`, `201`, `204` | same | another user's id; an answer of `[]`; a delete that does nothing | green |
| Given a chat, its messages, a message or a Run not found, when it is read, then `404`, its wire form, and the where asked | same | another user's id in `get` | green |
| Given any skipped or failed event, when it is handled, then one line with its level, text, three ids and the error | the queue handlers, unit | another level; another chat's id on one line | green for the id |
| Given the web's own `index.html`, when a page is served, then it is filled under `rootId` and `stateId` | `WebApp.layer`, unit | either id changed; the document without its outlet | green |
| Given two issues, one with no path, when the error is printed, then its text names both | `RequestInvalidError`, unit | no getter | no case |

The text's edges, by who counts:

| Text | Api before | Api after | Generated client | Model |
|---|---|---|---|---|
| 20,000 letters | 202 | 202 | accepts | accepts |
| 20,001 letters | 400 | 400 | refuses | accepts |
| 10,000 emoji | 202 | 202 | accepts | accepts |
| 10,001 and 20,000 emoji | 400 | 202 | accepts | accepts |
| 20,001 emoji | 400 | 400 | refuses | accepts |

**Tests by level.** Unit: 567 cases on the stack, 576 after. Integration: none added or changed. System: `apps/e2e` gets two renamed calls and one stricter comparison, no new case. `pollQueues` gets no unit case: it is wiring, and the system journey runs it.

| Case removed or replaced | What proves its claim after |
|---|---|
| `GET /chats` without a cookie, by two clients in one case | two cases: the raw answer, and the typed client's error |
| Two rows, U+0000 `is 400 before a service is asked` | two rows of the refused-payload table, which also check the field |
| A chat not found, "with its messages", asserted in a loop | two rows: the chat, its messages |
| A message or Run not found, two routes in one case | two rows |
| Three `ChatInitializedHandler` cases | three rows of one table; the ids are now checked in every row |
| Four `ReplyToMessageHandler` cases | four rows of one table |
| `WebApp.layer` over a document written in the test | the same case over `index.html` |

Every other case of `apps/` stands: I compared the two lists of names, and only two refused-payload rows got a longer title. No case turns red because of the code (`red-test-questions-the-code-first`).

**Assumed:**
- [N:ai] Assumed (decided, `test-checks-a-requirement`): which texts show the limit? (a) emoji alone, at 20,000 and 20,001; (b) letters too. Row 6. Pick (a): emoji show both the number and the unit.
- [N:ai] Assumed (decided, `rule-tested-once-at-its-lowest-unit`): does the api's case tell U+0000 from a missing key? (a) no, it checks the field; (b) yes, with an accepted twin. Row 6. Pick (a): the domain already proves the rule.
- [N:ai] Assumed (decided, `case-owns-its-environment`): how do the health panel's rows stop disturbing each other? (a) the suite runs in turn; (b) the address becomes an argument. Row 8. Pick (a): (b) changes source for a test. With a short wait added to each row, today's form fails 2 of 4 and (a) passes 4 of 4.
- [N:ai] Assumed (decided, `error-carries-what-its-readers-read`): what does the error's text say? (a) each issue's message and path; (b) the paths alone. Row 5. Pick (a): (b) says nothing for an empty path. No message I probed quotes what the user sent.
- [N:ai] Assumed (decided, the owner's answer 18): is `pollQueues` a value or a function? (a) a value; (b) a function of no argument. Row 4. Pick (a), as `logSource` is.

**Asked of each added thing** (`behaviour-only-as-asked`): the code-point count is the owner's 16, and without it the api refuses a text its own client accepts. The error's text is row 5, by the rule Decision 3 names. No option, default, export or setting is added.

**Where this meets other steps:**
- **L9** (`kernel-runtime-shape-v1.diff`): both edit `docs/knowledge/architecture.md` and `docs/knowledge/roadmap.md`, in different places, and no other file. Its diff applies over this one, and the two together pass type check, lint, format and 580 unit cases. L9 alone edits `docs/knowledge/tooling.md` and `runtime/apps/*.app.ts`; L10 alone edits `docs/knowledge/aws.md`.
- **L4's seventh revision** moves no row. It changes no file of `apps/`; it shares the same two docs, and the diff applies over it as it is.
- **The later `apps/e2e/core/`** (part 275): rows 3 and 10 edit `apps/e2e/api/chat.e2e.ts` and `apps/e2e/testing/stand.test-layer.ts` in place. Nothing here moves them.

**Commits, in order.** Each passed type check, lint, format and the whole unit suite. Types are proposed.
1. `:bug: fix`: row 1 with its two edges (569 cases).
2. `:sparkles: feat`: row 2, with `openapi.json` and the client regenerated (569).
3. `:sparkles: feat`: row 3, with both regenerated, the handler and the calls in tests (569).
4. `:recycle: refactor`: row 4 with its doc lines (569).
5. `:bug: fix`: row 5 with its case (570).
6. `:white_check_mark: test`: the rest of row 6, and the roadmap item it ends (576).
7. `:white_check_mark: test`: row 7 (576).
8. `:white_check_mark: test`: row 8 (576).
9. `:recycle: refactor`: row 9 with its doc lines (576).
10. `:recycle: refactor`: row 10 (576).

**Size:** source 11 files, +36 −43; tests 11 files, +297 −237; docs 3 files, +15 −19; regenerated 2 files, +21 −21.

**Visible check:**

```sh
bun --bun vitest run --project unit apps   # 67 cases on the stack
make api-snapshot && make api-client-check # and `git status` stays clean
make check
```

`Unverified:`
- **The system tests** (`apps/e2e`) were not run, only type-checked: `retryMessage` through the real api, `pollQueues` over floci, and the stricter comparison of the refused delete.
- **`pollQueues` in a real process.** Over a stand-in SQS it asked the three queues' URLs, the same as the old loop.
- **A text of 40,000 UTF-16 units** in Postgres and at the language model.
- **`make check` whole.** Not run: its e2e and migration checks. `make doc-lint` stops on two lines of `architecture.md` (`:330,331`) that L6's docs diff no longer fits; they stop it on the bare stack too.
- **L4's eighth revision**, which was not written yet.
