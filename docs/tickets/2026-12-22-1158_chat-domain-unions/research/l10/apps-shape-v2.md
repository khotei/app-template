### Shape

L5's unit 4, `apps/`: a message's text is counted as the contract publishes its limit, the ask answers the user's own message, the endpoint is `retryMessage`, one poll loop serves the process and the e2e, and the handlers' missing cases are written. "apps-N" is a finding of [research/l5/apps.md](../l5/apps.md); the ids in brackets (RC, RD, D) are findings of [the review of the first draft](apps-shape-v1-review.md). The code is drawn whole in `apps-shape-v2.diff`, over `HEAD` with L4's eighth revision, L6's three code diffs, L7's v2 and L8's v2. It needs L6 before it, as both edit the api's test support. It is one step: 11 source files, no part that waits on another.

**For you:** two questions, Decisions 2 and 3, and two `Assumed:` lines you may strike.

**Already there:**
- `ApiUserMessage` (`apps/rest-api/chat/chat-api.model.ts:28`), the user's message on the wire.
- `UserChatController.askMessage` already answers a `UserMessage`, and the service's method is already `retryMessage`.
- `HandledQueue.poll`, as L8 retypes it, needs no change here.
- The published limit is already right: `openapi.json:482` says `maxLength: 20000`, which JSON Schema and the generated client count in code points. Only the api counted UTF-16 units.
- The rule against U+0000 is tested at the domain (`application/core/chat/__tests__/domain/chat/chat.model.test.ts:34`, `…/domain/message/message.model.test.ts:25`).
- The web line of `apps/CLAUDE.md` was ended by `L3.15` (`4816c45925`), so its `Later` item can be struck.

**Decisions:**

1. *Changed (D5).* **The HTTP contract changes in three places, a kind never deferred.** The owner decided each (part 274: 16 and 17; part 276). Nobody reads the old form: the roadmap says no stack was ever deployed (`docs/knowledge/roadmap.md:144,171`), and `apps/web` calls only the health check. So `deployed-name-renamed-by-migration` lets it be a plain rename.

   | Change | A client sees before | After | In `openapi.json` and the generated client |
   |---|---|---|---|
   | The text's count | 10,001 to 20,000 emoji: accepted by the generated client, then `400` from the api | `202`; from 20,001 emoji on, `400` from both | nothing changes, `maxLength` stays 20000 |
   | The text of that `400`, in `issues[].message` | `Expected a value with a length of at most 20000` | `Expected a string with at most 20000 code points` | nothing |
   | The ask's `202` | type `ApiMessage`, either author | type `ApiUserMessage`; the bytes are the same | the `$ref` and its description; `ChatsAsk202` |
   | The retry's operation | `chats.retryRun` | `chats.retryMessage`; path, status and bytes are the same | the `operationId`; `ChatsRetryMessage…` types; the call `chats.retryMessage` |

   - The server's tracing span changes with it, `ChatHandler.retryRun` to `ChatHandler.retryMessage`.
   - **A consequence for the spend limit.** A request the provider leaves unanswered is priced by the bytes it sent (`kernel/llm/llm.client.ts:91`, `LlmUsageCost.buildEstimated`). The most a message of ordinary text adds to that estimate goes from 60,000 bytes (20,000 three-byte letters) to 80,000 (20,000 emoji). The most any message can add stays 120,000: 20,000 control characters, which the api already takes.
2. *As in the first draft.* **[Q:ai] Does the Intent's No-go on `CLAUDE.md` lines stay for L10?** My commits make no line of any `CLAUDE.md` or rule false: none names `pollProcess`, `retryRun`, `queues.ts` or another name changed here.
   - (a) The No-go stays. Cost: a line that the review finds false waits for the owner's word.
   - (b) It is lifted as for L7 (part 285). Cost: a permission nothing here uses.
   - Recommended: (a).
3. *Changed (RD8, D2, RD6).* **[Q:ai] Does `RequestInvalidError` get a text (apps-13, row 5)?**
   - **For it:** `error-carries-what-its-readers-read` asks for a text, and seven of the contract's other nine errors have one. Without it a printed failure of the api's typed client reads `RequestInvalidError: ` with nothing after it.
   - **Against it:** no log, record or span ever holds this error, so the harm that rule's Purpose names is absent. The review searched for one, and ran a refused request with a recording tracer. The one reader is a developer at a failed test.
   - (a) Dropped, as drawn. Cost: that developer reads the issues in the object's dump instead of a sentence.
   - (b) Kept: [`apps-shape-v2-error-text.diff`](apps-shape-v2-error-text.diff), a commit of its own, a getter and one case (577 unit cases). It says `the request is invalid: Missing key at ["text"]; Expected object at []`, and the wire body does not change. Cost: code for a sentence no user or operator meets, and one more `Later` line: "`RunActiveError` and `RunNotRetryableError` (`application/core/chat/domain/run/run.model.ts:57,63`) are the two errors of the contract with no text (`error-carries-what-its-readers-read`, form)."
   - Recommended: (a).
4. *As in the first draft.* **`ApiRun` keeps calling `Schema.toTaggedUnion` directly: no row.** `SchemaUnion.toTagged` exists only to keep the variant unions of a `Model.Union` in the type (`packages/schema/schema-union.ts:5-11`), and `Run.json` has none that a caller reads. Likeness alone is no harm.
5. *Changed (RC1, RD1, RD2, D1).* **The title keeps its count (the owner, 16).** The rename request publishes no limit, because the title is trimmed before its checks read it (`chat.http.ts:37`). So every title the api refuses for length (over 120 UTF-16 units) passes the generated client and gets a `400`. The 120 code points stand on the answer's `ApiChat` alone.

   | Title sent | Api | Generated client's request |
   |---|---|---|
   | 60 emoji; 120 letters | 200 | accepts |
   | 61, 120 and 121 emoji; 121 and 5,000 letters | 400 | accepts |
   | blank | 400 | accepts |

   The answer he took at 16 also sends that missing limit to the roadmap (`research/l5/report.md`, question 5, option A), and nothing had recorded it. Commit 1 adds the item, beside the one on the blank text.
6. *Changed (D4).* **Left with a reason:**
   - **apps-14** (a table of functions) is question 1 of L9's Shape. Under its answer (b) nothing changes here. Under (a), this step gains one row and one commit after commit 8, [`apps-shape-v2-vite-match.diff`](apps-shape-v2-vite-match.diff) (1 file, +8 −12; it passes with 576 unit cases):

     ```diff
     // apps/web/vite.config.ts
     -const serverByCommand = {
     -  build: () => ({}),
     -  serve: () => ({ ...listen, proxy: buildApiProxy(Effect.runSync(apiProxyUrl)) }),
     -} as const satisfies Record<ConfigEnv['command'], () => ServerOptions>
     -  server: serverByCommand[command](),
     +  // The proxy is read under `serve` alone, so `vite build` never asks for the api's address.
     +  server: Match.value(command).pipe(
     +    Match.when('build', () => ({})),
     +    Match.when('serve', () => ({ ...listen, proxy: buildApiProxy(Effect.runSync(apiProxyUrl)) })),
     +    Match.exhaustive,
     +  ),
     ```

     The two places in `scripts/` that the same answer would change are not L10's.
   - **Of apps-19**, two docs stay (`identity.handler.ts:18`, `web.layer.ts:9`), as each says what its name does not.
   - **Of apps-17**, the case at `chat.handler.test.ts:276-308` stays, as it reads one listing for two different facts.
7. *As in the first draft.* **Rules departed from:** none. **`first of its kind`:** one, row 1.
8. *New (RD6).* **`Later` items this step ends, or proposes to end:**

   | Item | End |
   |---|---|
   | "`apps/CLAUDE.md`, The web, …" | struck: ended by `L3.15` |
   | "`RequestInvalidError` has no `message`, …" | by the answer to Decision 3: struck with the review's search as its reason under (a), as built under (b) |
   | "`ApiRun` … calls `Schema.toTaggedUnion('status')` directly, …" | proposed dropped at L10's close, on the owner's yes: `SchemaUnion.toTagged`'s own doc limits it to a `Model.Union` |
   | "For L5: "signed in" stays in …" | struck: row 6 |

**Rows**

| # | Unit | Finding | Neighbour | Since the first draft |
|---|---|---|---|---|
| 1 | `apps/rest-api/chat/chat.http.ts:59`: the text's limit in code points; the roadmap item of Decision 5 | 1, 2 | first of its kind, searched: `isMaxCodePoints` (only the generated client has it) | changed (RC4, RD2, RD7) |
| 2 | `chat.http.ts:61`: the ask answers `ApiUserMessage` | 3 | `chat.http.ts:72`, the retry's `202` | as it was |
| 3 | `chat.http.ts:63`, `apps/api/chat/chat.handler.ts:64`: `retryMessage` | 21 | `getMessage` in both files | as it was |
| 4 | `apps/workers/workers.layer.ts:58`: `WorkersApp.pollQueues`; `pollProcess`, `WorkersHandled` and `AppQueue` go | 4, 19 | `kernel/config/app-env.ts:78` (`logSource`, a static effect) | changed (D3): one comment |
| 5 | `RequestInvalidError`'s text | 13 | — | dropped (Decision 3) |
| 6 | `apps/api/__tests__/chat/chat.handler.test.ts`; the two doubles `recognised` and `unrecognised` in `apps/api/__tests__/testing/api.test-layer.ts`, read by the chat's, the identity's and the usage's tests | 2, 6, 8, 17 | its own `rename` case, `:310`; `recognised` was `signedIn`, same file | changed (RC2, RC4, RD5) |
| 7 | `apps/queues/__tests__/chat/*.handler.test.ts`: one table each; the roadmap's stale item on partial calls passed as callbacks is struck | 16 | the refusal table, `chat.handler.test.ts:160` | changed (RD4) |
| 8 | `apps/web/__tests__/`: the real document, one suite in turn, two files moved, `findFreePort` into its case | 5, 7, 18, 19 | `apps/web/__tests__/vite.config.test.ts` (`NodeFileSystem`); `apps/e2e/api/chat.e2e.ts:26` (`concurrent: false`) | changed (the refuter's addition): the state script still stands right before `</body>` |
| 9 | `apps/queues/queues.ts` → `app.queues.ts` | 15 | `application/core/chat/infra/queues/chat.queues.ts` | as it was |
| 10 | Unread exports; two comments; two test layers' names and one comparator | 9, 11, 12, 19 | `StandTest`, `apps/e2e/testing/stand.test-layer.ts` | changed (RC3): three commits |

**Rows 1 to 3, the contract:**

```ts
HttpApiEndpoint.post('ask', '/chats/:chatId/messages', {
  // …
  payload: Schema.Struct({
    // In code points, as the published `maxLength` counts, not in UTF-16 units.
    text: UserMessage.fields.text.check(Schema.isMaxCodePoints(20_000)),
  }),
  success: ApiUserMessage.pipe(HttpApiSchema.status(202)),
}),
HttpApiEndpoint.post('retryMessage', '/chats/:chatId/runs', { /* unchanged */ }),
```

- `Schema.isMaxCodePoints`: `repos/effect/packages/effect/src/Schema.ts:8719`. It publishes the same `maxLength` as `isMaxLength` (`:8571`), which counts UTF-16 units.
- The model sets no limit of its own: `UserMessage.fields.text` accepted all six probed texts.
- **What still counts UTF-16 units or bytes after the api:** the context's cut (`chat-context-cutter.ts:55`) uses `text.length` as a relative share of a token count, so an emoji weighs double beside a letter and no bound breaks. The estimate of Decision 1 counts bytes. A title reads the first 2,000 code points.
- **The planned body limit still holds:** a body of 20,000 emoji as escaped JSON is 240,011 bytes, under the 256 KiB the roadmap plans (262,144).

**Row 4, one poll loop:**

```ts
// WorkersApp
static readonly pollQueues = Effect.gen(function* () {
  const urls = yield* AppQueueUrls
  return yield* Effect.forEach(
    // By `map`, not `handled`: `map` takes only a list whose every queue has its handler.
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
- With one queue's handler removed, `map` fails the type check in `apps/workers`; `handled` compiles there, and only `runtime/` fails.
- Two docs in this file say "the workers' handlers"; they become "the queues' handlers", which ends a roadmap item.

**Row 6, one double for "no secret known":**

```ts
// api.test-layer.ts
/** A stub of `IdentityAuthenticator`: it authenticates any secret as `owner`. */
export const recognised = { authenticate: () => Effect.succeed(new IdentityClaims({ userId: owner })) } …
/** A stub of `IdentityAuthenticator`: it knows no secret. */
export const unrecognised = { authenticate: () => Effect.fail(new IdentityUnknownError()) } …
```

`signedIn` becomes `recognised`, the glossary's word, as a user has no account to sign in to. No other "signed in" is left in `apps/`; the ones in `docs/knowledge/` speak of a future sign-in and stay.

**Row 10, by commit:**
- **Exports:** `apps/rest-api/index.ts` exports `ApiRun` alone; the types `ApiRun`, `ApiChat` and `RequestIssue` go, and `RequestIssue` is no longer exported.
- **Comments:** the reply handler's becomes "The Run already keeps an LlmError's or a RunStartedError's text, so a redelivery has no work."; `/** The web's layers. */` goes.
- **The e2e:** `Apps` and `Browsers` become `AppsTest` and `BrowsersTest`, and the refused delete is compared by `assertSchemaEquals(ChatNotFoundError, …)`.

"Emoji" below means one of a single code point; a family or a flag counts as several.

**Examples.** Each was seen red under the break named, the marked ones again for this draft. "Old" is what the suite before this step did under the same break.

| Given / When / Then | Seam | Turned red by | Old |
|---|---|---|---|
| Given a text of 20,000 emoji (40,000 UTF-16 units), when it is asked, then `202` and the service gets it whole | the api over its mocked services, unit | today's code (`400`), run again; a limit of 19,999 | no case |
| Given 20,001 emoji, when it is asked, then `400` at `['text']`, no service asked | same | a limit of 20,001, run again | no case |
| *New:* given 20,001 letters, when it is asked, then the same | same | a limit of 40,000 UTF-16 units that still publishes 20000: this row alone goes red | no case |
| Given a browser no secret of which is known, when it reads chats, usage or its identity, then `401` | same | *new run:* `unrecognised` answering `owner`: 5 cases go red | not run |
| Given a text or a title holding U+0000, when it is sent, then `400` at its field | same | the pattern that lets it through; a dropped path | status alone |
| Given a user, when chats are listed, one is created, one is deleted, then the service gets that user's id, and the answer is `200`, `201`, `204` | same | another user's id; an answer of `[]`; a delete that does nothing | green |
| Given a chat, its messages, a message or a Run not found, when it is read, then `404`, its wire form, and the where asked | same | another user's id in `get` | green |
| Given any skipped or failed event, when it is handled, then one line with its level, text, three ids and the error | the queue handlers, unit | another level; another chat's id on one line | green for the id |
| Given the web's own `index.html`, when a page is served, then it is filled under `rootId` and `stateId`, the state right before `</body>` | `WebApp.layer`, unit | either id changed; the document without its outlet; *new run:* the document without `</body>` | green for the first two |

The text's edges, by who counts:

| Text | Api before | Api after | Generated client | Model |
|---|---|---|---|---|
| 20,000 letters | 202 | 202 | accepts | accepts |
| 20,001 letters | 400 | 400 | refuses | accepts |
| 10,000 emoji | 202 | 202 | accepts | accepts |
| 10,001 and 20,000 emoji | 400 | 202 | accepts | accepts |
| 20,001 emoji | 400 | 400 | refuses | accepts |

**Tests by level.** Unit: 567 cases on the stack, 576 after; in `apps`, 58 and 67. Integration: none added or changed. System: `apps/e2e` gets two renamed calls and one stricter comparison, no new case. `pollQueues` gets no unit case: it is wiring, and the system journey runs it.

| Case removed or replaced | What proves its claim after |
|---|---|
| `GET /chats` without a cookie, by two clients in one case | two cases: the raw answer, and the typed client's error |
| Two rows, U+0000 `is 400 before a service is asked` | two rows of the refused-payload table, which also check the field |
| A chat not found, "with its messages", asserted in a loop | two rows: the chat, its messages |
| A message or Run not found, two routes in one case | two rows |
| Three `ChatInitializedHandler` cases | three rows of one table; the ids are now checked in every row |
| Four `ReplyToMessageHandler` cases | four rows of one table |
| `WebApp.layer` over a document written in the test | the same case over `index.html`, its three assertions kept |

Every other case of `apps/` stands: I compared the names the two runs report, and only two refused-payload rows got a longer title. (`vitest list` prints a table of rows as one line, so it shows less.) No case turns red because of the code (`red-test-questions-the-code-first`).

**Assumed:**
- [N:ai] *Changed (RC4).* Assumed (decided, `test-checks-a-requirement`): which texts show the limit? (a) emoji at 20,000 and 20,001, and letters at 20,001; (b) emoji alone. Rows 1 and 6. Pick (a): a limit of 40,000 UTF-16 units passes both emoji cases, and only the letters refuse it.
- [N:ai] *As in the first draft.* Assumed (decided, `rule-tested-once-at-its-lowest-unit`): does the api's case tell U+0000 from a missing key? (a) no, it checks the field; (b) yes, with an accepted twin. Row 6. Pick (a): the domain already proves the rule.
- [N:ai] *Changed (D6).* Assumed (decided, `case-owns-its-environment`): how do the health panel's rows stop disturbing each other? (a) the suite runs in turn; (b) the address becomes an argument. Row 8. Pick (a): (b) changes source for a test. With waits of 5, 15, 25 and 35 ms before the mount, today's form fails 1 row of 4; with the same waits in falling order, 2 of 4. (a) passes 4 of 4 both times.
- [N:ai] *Changed (the tags).* Assumed, for you to strike: is `pollQueues` a value or a function? (a) a value; (b) a function of no argument. Row 4. Pick (a), as its neighbour `AppEnv.logSource` is and as L5's apps-4 drew it.
- [N:ai] *New.* Assumed, for you to strike: what is the double that knows no secret called? (a) `unrecognised`; (b) `unknown`. Row 6. Pick (a), the opposite of `recognised` beside it.

**Asked of each added thing** (`behaviour-only-as-asked`): the code-point count is the owner's 16, and without it the api refuses a text its own client accepts. Nothing else is added: no option, default or setting. One export is added, to test support (`unrecognised`).

**Where this meets other steps:**
- **L9:** both edit `docs/knowledge/architecture.md` and `docs/knowledge/roadmap.md`, in different places in its first draft, and no other file. Its second draft was not out when I wrote this. L9 alone edits `docs/knowledge/tooling.md` and `runtime/apps/*.app.ts`; L10 alone edits `docs/knowledge/aws.md`.
- **L6** goes first: row 6 edits `api.test-layer.ts` and `identity.handler.test.ts`, which its diff also edits.
- **L4's eighth revision** changes no file of `apps/` and moves no row. If its review moves `usage` or `scripts/llm-price` again, the shared docs are the only place to look.
- **The later `apps/e2e/core/`** (part 275): rows 3 and 10 edit `apps/e2e/api/chat.e2e.ts` and `apps/e2e/testing/stand.test-layer.ts` in place. Nothing here moves them.

**Commits, in order.** Each passed type check, lint, format, `make api-client-check` and the whole unit suite. *Changed (RC3, Decision 3):* the first draft's commit 5 is gone and its commit 10 is three.
1. `:bug: fix`: row 1 with its three edges and the roadmap item (570 cases).
2. `:sparkles: feat`: row 2, with `openapi.json` and the client regenerated (570).
3. `:sparkles: feat`: row 3, with both regenerated, the handler and the calls in tests (570).
4. `:recycle: refactor`: row 4 with its doc lines (570).
5. `:white_check_mark: test`: the rest of row 6, and the roadmap item it ends (576).
6. `:white_check_mark: test`: row 7, and the roadmap item it ends (576).
7. `:white_check_mark: test`: row 8 (576).
8. `:recycle: refactor`: row 9 with its doc lines (576).
9. `:fire: chore`: row 10's unread exports (576). The pair for a removal: no code reads them.
10. `:memo: docs`: row 10's two comments (576). The pair for docs: no code changes.
11. `:white_check_mark: test`: row 10's e2e names and comparator (576). Tests only, and the comparison is stricter.

**Size:** source 11 files, +27 −41; tests 13 files, +310 −267; docs 3 files, +20 −22; regenerated 2 files, +21 −21.

**Visible check:**

```sh
bun --bun vitest run --project unit apps   # 58 cases on the stack, 67 after
make api-snapshot && make api-client-check # and `git status` stays clean
make check
```

`Unverified:`
- **The system tests** (`apps/e2e`) were not run, only type-checked: `retryMessage` through the real api, `pollQueues` over floci, and the stricter comparison of the refused delete.
- **`pollQueues` in a real process.** Over a stand-in SQS it asked the three queues' URLs, the same as the old loop.
- **A text of 20,000 emoji at the language model.** In Postgres it holds: the review stored a message of 20,000 emoji and one of 20,000 letters on a Postgres 18 of its own and read both back whole.
- **The ask over HTTP into Postgres** as one flow.
- **`make check` whole.** Not run: its e2e and migration checks. `make doc-lint` stops on two lines of `architecture.md` (`:332,333`), on the bare stack too: they name files L6 removes, and L6's docs diff, which rewrites them, is not in this stack.
- **L9's second draft** over this one.
