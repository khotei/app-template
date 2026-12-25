### Shape

L5's unit 4, `apps/`, third draft, over the tree as built at `2cbbc1b9a2`. A message's text is counted as the contract publishes its limit, the ask answers the user's own message, the retry's endpoint is `retryMessage`, one poll loop serves the process and the e2e, and the handlers' missing cases are written. The code is drawn whole in `apps-shape-v3.diff` and commit by commit in `v3-commits/`. "apps-N" is a finding of `research/l5/apps.md`; HB5, RB1 and RB2 are findings of the review of the lab's branch.

**For you:** one question, Decision 7, on the Intent's words. Every question of v2 is answered (parts 274, 290 and 292). Three `Assumed:` lines are new; you may strike any of them.

#### What changed since v2

Nothing of L10 was built by the steps since (L6 to L9, L11 to L13). v2's diff applied but for seven hunks, redrawn by hand.

| v2's row | Now | Why |
|---|---|---|
| 1, the text's count | kept | - |
| 2, the ask's answer | kept | - |
| 3, `retryMessage` | kept | - |
| 4, `pollQueues` | kept, two doc lines added | L9 left two docs that name a `poll` the list does not have; this row is that work |
| 5, `RequestInvalidError`'s text | dropped | your answer in part 292; its patch and its fallback `Later` line are not needed |
| 6, the api's cases and doubles | redrawn at the base | L6 landed in another form than v2's stack: one `IdentityAuthenticator` holds `authenticate` and `recognise`. The cases are v2's |
| 7, the queue handlers' tables | kept | - |
| 8, the web's cases | kept | - |
| 9, `app.queues.ts` | redrawn in `architecture.md` | the line around the path had changed |
| 10, exports, comments, e2e names | kept, two names added | `ApiCompletedRun` and `ApiAssistantMessage` are also exported and read only in their own file |
| the vite table (apps-14) | dropped | L13's rule text admits a table of functions where one call fits every row (part 298, item 4), so `serverByCommand` stands |
| "L6 goes first" | done by L6 | - |
| - | new: row 11 | the refusing queue double, which `Later` leaves to L10 |

The three findings added since, each read at its line, all still hold:

| Finding | At `2cbbc1b9a2` | Ended by |
|---|---|---|
| HB5: no unit case holds what `list`, `create`, `get`, `delete` hand `UserChatController` | another user's id in each of the four leaves all 37 cases of `apps/api` green | row 6; each now turns one case red |
| RB1: `apps/rest-api/index.ts:2` exports `ApiChat`, read by nothing outside | holds | row 10 |
| RB2: the type aliases `ApiRun` and `ApiChat` are read by nothing | holds (`chat-api.model.ts:17,26`) | row 10 |

**Already there:**
- `ApiUserMessage` (`apps/rest-api/chat/chat-api.model.ts:28`). `UserChatController.askMessage` already answers a `UserMessage`, and its other method is already `retryMessage`.
- `HandledQueue.poll` and `QueueHandlers.map` (`packages/aws/queue/queues.ts:250`) need no change of code.
- `openapi.json` already publishes `maxLength: 20000`, which JSON Schema and the generated client count in code points. Only the api counts UTF-16 units.
- The rule against U+0000 is proved at the domain, so the api's rows check only the field named.

**Decisions:**

1. **Settled (parts 274: 16, 17; 276; 290). The HTTP contract changes in three places, a kind never deferred.** Nothing is deployed (`docs/knowledge/roadmap.md:143`, `:171`), and `apps/web` calls only the health check, so `deployed-name-renamed-by-migration` allows a plain rename.

   | Change | A deployed client would meet | `openapi.json` | `api.generated.ts` |
   |---|---|---|---|
   | The text's count | 10,001 to 20,000 emoji: `202`, before `400`. Over the limit, `issues[].message` reads `Expected a string with at most 20000 code points`, before `Expected a value with a length of at most 20000` | none | none |
   | The ask's `202` | the same bytes; the type is `ApiUserMessage`, before `ApiMessage` | the `$ref` and its description | `ChatsAsk202` |
   | The retry's operation | the same path, status and bytes. A client built from the old file still works over HTTP; one regenerated must call `chats.retryMessage` | `operationId`: `chats.retryRun` to `chats.retryMessage` | six `ChatsRetryRun…` pairs to `ChatsRetryMessage…`, and the endpoint |

2. **Settled (part 274: 16). The title keeps its count.** The rename publishes no limit, as the title is trimmed before its checks read it. Commit `L10.2` adds the roadmap item you sent there. Run again today:

   | Title sent | Api | Generated client's request |
   |---|---|---|
   | 60 emoji; 120 letters | 200 | accepts |
   | 61, 120, 121 emoji; 121, 5,000 letters; blank | 400 | accepts |

3. **Settled (part 292).** The No-go on `CLAUDE.md` lines stays: no `CLAUDE.md` line or rule names anything renamed here. `RequestInvalidError` gets no text.
4. **`ApiRun` keeps calling `Schema.toTaggedUnion`: no row.** `SchemaUnion.toTagged` serves only a `Model.Union`. Its `Later` item is proposed dropped at L10's close, on your yes.
5. **Left with a reason.** Of apps-19, the doc at `identity.handler.ts:18` and the one on `WebApp.layer` stay, as each says what its name does not. Of apps-17, the case that reads one listing for two facts stays.
6. **Rules departed from:** none. **`first of its kind`:** one, row 1.
7. **[Q:ai] Does the Intent say what L10 changes for a client?** As redrawn in `L10.6`, its paragraph "Users and operators see four changes" says the routes, the refusals a user gets and the limits stay the same. The changes you settled make that untrue once, as a text of 10,001 to 20,000 emoji is no longer refused, and it is silent on the generated client's new call, `chats.retryMessage`. No file of the code depends on the answer.
   - (a) One sentence joins that paragraph at L10's close: "A message's text is counted in code points, so one of 10,001 to 20,000 emoji is taken where it was refused; the ask's answer is typed as the user's message, and the retry's operation is `chats.retryMessage`, its path unchanged." The span `ChatHandler.retryMessage` joins the count. Cost: you accept one more edit of the Intent.
   - (b) The Intent stays, and the description of PR #173 alone says it. Cost: the Intent states something the code contradicts.
   - Recommended: (a).

**Rows**

| # | Unit | Finding | Neighbour | Commit |
|---|---|---|---|---|
| 1 | `apps/rest-api/chat/chat.http.ts:59`: the text's limit in code points; the roadmap item of Decision 2 | apps-1, 2 | first of its kind, searched: `isMaxCodePoints` (only the generated client has it) | L10.2 |
| 2 | `chat.http.ts:61`: the ask answers `ApiUserMessage` | apps-3 | `chat.http.ts:72`, the retry's `202` | L10.3 |
| 3 | `chat.http.ts:63`, `apps/api/chat/chat.handler.ts:64`: `retryMessage` | apps-21 | `chat.http.ts:74`, `getMessage` | L10.4 |
| 4 | `apps/workers/workers.layer.ts:64`: `WorkersApp.pollQueues`; `pollProcess`, `WorkersHandled` and `AppQueue` go; the docs that name them, and two on `poll` | apps-4, 19 | `kernel/config/app-env.ts:78`, `logSource` | L10.5 |
| 6 | `apps/api/__tests__/chat/chat.handler.test.ts`; the doubles `recognised` (was `signedIn`) and `unrecognised` in `apps/api/__tests__/testing/api.test-layer.ts`; the identity's and usage's tests that read them | apps-2, 6, 8, 17; HB5 | its own `rename` case, `chat.handler.test.ts:310` | L10.6 |
| 7 | `apps/queues/__tests__/chat/*.handler.test.ts`: one table each | apps-16 | the refusal table, `chat.handler.test.ts:160` | L10.7 |
| 8 | `apps/web/__tests__/`: the real `index.html`, the health suite in turn, two files moved, `findFreePort` into its one case | apps-5, 7, 18, 19 | `apps/web/__tests__/vite.config.test.ts:5`; `apps/e2e/api/chat.e2e.ts:26` | L10.8 |
| 9 | `apps/queues/queues.ts` to `app.queues.ts` | apps-15 | `application/core/chat/infra/queues/chat.queues.ts` | L10.9 |
| 10 | Unread exports; two comments; two test layers' names and one comparison | apps-9, 11, 12, 19; RB1, RB2 | `StandTest`, `apps/e2e/testing/stand.test-layer.ts:71` | L10.10, L10.11, L10.12 |
| 11 | `application/core/chat/__tests__/testing/chat-queue.test-fake.ts:24`: the refusal names the queue sent to | L8's `Later` item | `packages/aws/queue/__tests__/testing/queue.test-fake.ts:9` | L10.13 |

**Signatures**

Rows 1 to 3:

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

`Schema.isMaxCodePoints`: `repos/effect/packages/effect/src/Schema.ts:8719`. `isMaxLength` (`:8571`) counts UTF-16 units and publishes the same `maxLength`.

Row 4:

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

`Effect.forEach`: `repos/effect/packages/effect/src/Effect.ts:844`. `workers.main.ts` already imported `AppQueues`, so the process loads nothing more.

Row 6:

```ts
/** A stub of `IdentityAuthenticator`: it authenticates any secret as `owner`. */
export const recognised = {
  authenticate: () => Effect.succeed(new IdentityClaims({ userId: owner })),
} satisfies ApiServiceMocks['identity']
/** A stub of `IdentityAuthenticator`: it knows no secret. */
export const unrecognised = {
  authenticate: () => Effect.fail(new IdentityUnknownError()),
} satisfies ApiServiceMocks['identity']
```

Row 11:

```ts
export const layerRefusingQueueTest = (before: Effect.Effect<void> = Effect.void) =>
  MessageQueue.layerSends(chatQueues, ({ queueName }) =>
    Effect.succeed({ send: () => before.pipe(Effect.andThen(Effect.fail(
      new QueueError({ cause: new Error('SQS is unavailable'), queue: queueName })))) }),
  )
```

`MessageQueue.layerSends`: `packages/aws/queue/message-queue.ts:113`. `layerMessageQueueTest` keeps its other reader, `chat.test-layer.ts`.

**Examples**, each with the wrong bodies seen red over this draft. An "emoji" is one of a single code point; a family or a flag counts as several.

| Given / When / Then | Seam | Turned red by |
|---|---|---|
| Given a text of 20,000 emoji, when it is asked, then `202` and the service gets it whole | the api over its mocked services, unit | today's code (`400`); a limit of 19,999 |
| Given 20,001 letters, or 20,001 emoji, when it is asked, then `400` at `['text']`, no service asked | same | a limit of 20,001 (both rows); 40,000 UTF-16 units published as 20000 (the letters alone) |
| Given a text or a title holding U+0000, when it is sent, then `400` at its field | same | the pattern let it through (2 rows); the path dropped (all 6 rows of the table) |
| Given a user, when chats are listed, one is created, one is deleted, then the service gets that user's id, and the answer is `200`, `201`, `204` | same | another user's id in each; a list of `[]`; a delete that does nothing: one case each |
| Given a chat, its messages, a message or a Run not found, when it is read, then `404`, its wire form, and the where asked | same | another user's id in `get`, `listMessages`, `getMessage`, `getRun` |
| Given a browser no secret of which is known, when it reads chats, usage or its identity, then `401` | same | `unrecognised` answering `owner`: 5 cases |
| Given any skipped or failed event, when it is handled, then one line with its level, text, three ids and the error | the queue handlers, unit | another level or text in 6 handler arms (1 row each); a wrong id (3 and 4 rows) |
| Given the web's own `index.html`, when a page is served, then it is filled under `rootId` and `stateId`, the state right before `</body>` | `WebApp.layer`, unit | either id changed; the document's id changed, without its outlet, without `</body>` |
| Given a queue left without its handler, when the tree is type-checked, then `apps/workers` fails | `tsc` | through `map` it fails there; through `handled` only `runtime/` fails |
| Given the three queues, when a message is asked, then the workers reply and title it | `apps/e2e`, system | the first queue never polled: 6 of 11 cases |

- The contract's snapshot test went red before each regeneration of `L10.3` and `L10.4`, and again with the ask put back to `ApiMessage`.
- The health suite in turn has no red run today: its 4 rows also pass at once. v2's review made one row fail with waits before the mount; I did not repeat that.
- Row 11 has no red case: no assertion reads the queue's name.

**Cases by level.** Unit: 608 before, 617 after; in `apps`, 58 and 67. Integration: none changed. System: two calls renamed and one comparison stricter, no new case.

| Case removed or replaced | What proves its claim after |
|---|---|
| `GET /chats` without a cookie, by two clients in one case | two cases: the raw answer, and the typed client's error |
| Two cases of U+0000, status alone | two rows of the refused-payload table, which also check the field |
| A chat not found, "with its messages", asserted in a loop | two rows: the chat, its messages |
| A message or Run not found, in one case | two rows |
| Three `ChatInitializedHandler` cases | three rows of one table, the ids now checked in each |
| Four `ReplyToMessageHandler` cases | four rows of one table |
| `WebApp.layer` over a document written in the test | the same case over `index.html` |

I compared the names of both runs: beside these, only the two rows "a text not a string" and "a blank text" got a longer title.

**Commits, in order.** Each has its own diff in `v3-commits/` and was green alone.

| Diff | Subject | Files | Lines | Unit cases |
|---|---|---|---|---|
| `commit-L10.2.diff` | `:bug: fix(chat-domain-unions): L10.2 Count a message's text in code points` | 3 | +34 -4 | 611 |
| `commit-L10.3.diff` | `:sparkles: feat(chat-domain-unions): L10.3 Answer an ask with the user's own message` | 3 | +6 -6 | 611 |
| `commit-L10.4.diff` | `:sparkles: feat(chat-domain-unions): L10.4 Name the retry's endpoint retryMessage` | 6 | +22 -22 | 611 |
| `commit-L10.5.diff` | `:recycle: refactor(chat-domain-unions): L10.5 Poll every queue by one loop` | 9 | +36 -52 | 611 |
| `commit-L10.6.diff` | `:white_check_mark: test(chat-domain-unions): L10.6 Hold what each handler asks of its service` | 5 | +202 -151 | 617 |
| `commit-L10.7.diff` | `:white_check_mark: test(chat-domain-unions): L10.7 Write each queue handler's ends as one table` | 3 | +42 -86 | 617 |
| `commit-L10.8.diff` | `:white_check_mark: test(chat-domain-unions): L10.8 Serve the web's own document in its case` | 4 | +26 -16 | 617 |
| `commit-L10.9.diff` | `:recycle: refactor(chat-domain-unions): L10.9 Give the app's queues their file suffix` | 4 | +6 -6 | 617 |
| `commit-L10.10.diff` | `:fire: chore(chat-domain-unions): L10.10 Drop the contract's unread exports` | 3 | +4 -7 | 617 |
| `commit-L10.11.diff` | `:memo: docs(chat-domain-unions): L10.11 Say why a failed reply is not redelivered` | 2 | +1 -3 | 617 |
| `commit-L10.12.diff` | `:white_check_mark: test(chat-domain-unions): L10.12 Compare a refused delete by its class` | 2 | +7 -5 | 617 |
| `commit-L10.13.diff` | `:white_check_mark: test(chat-domain-unions): L10.13 Refuse a send under the queue it was sent to` | 1 | +11 -12 | 617 |

- **The numbers have moved.** While I drew, notes commits took `L10.2` to `L10.7` on the branch (its head was `72103515ae` when I finished). The order holds; each subject takes the next free number when it is committed, and the diffs keep their file names.
- The whole is 31 files, +393 -366, and passes `git apply --check` on the worktree at `72103515ae`.

**What each reader sees**
- **A user:** nothing today, as the web has no chat screen. Through the api, a text of 10,001 to 20,000 emoji is taken.
- **An operator:** the span `ChatHandler.retryRun` becomes `ChatHandler.retryMessage`. The Intent as redrawn in `L10.6` counts 38 span names gone and 22 new, a count made before this step; L10 adds one to each (Decision 7). Logs do not change.
- **The spend limit:** a request the provider leaves unanswered is priced by its bytes. The most a message of ordinary text adds goes from 60,000 to 80,000 bytes; the most any message can add stays 120,000 (figures from v2).
- **A deployed stage:** no resource, setting, queue, event or table changes. The queues' file is renamed, not a queue.

**Asked of each added thing** (`behaviour-only-as-asked`)
- The code-point count is your answer 16; without it the api refuses a text its own client accepts.
- `pollQueues` replaces `pollProcess`, your answer 18. No option, default or setting is added.
- One export is added, to test support: `unrecognised`, read by three test files.

**Assumed:**
- [N:ai] *New.* Assumed, for you to strike: does L10 take the refusing double, a file of `application/`? (a) yes, `chat-queue.test-fake.ts`; (b) no, it goes to the roadmap. Pick (a): `Later` names L10 as its end and the file is in no other open step. No rule departed from.
- [N:ai] *New.* Assumed, for you to strike: does `L10.5` correct the two docs L9 left naming a list's `poll` (`packages/aws/queue/queues.ts:74`, `architecture.md:334`)? (a) yes; (b) no, to the roadmap. Pick (a): `pollQueues` is that work, and its docs would stand beside a false line. No rule departed from.
- [N:ai] *New.* Assumed, for you to strike: do `ApiCompletedRun` and `ApiAssistantMessage` stop being exported with RB1 and RB2? (a) yes, `chat-api.model.ts`; (b) only what RB1 and RB2 name. Pick (a), by `module-publishes-a-small-surface`. No rule departed from.
- [N:ai] *From v2.* Assumed (decided, `test-checks-a-requirement`): which texts show the limit? (a) emoji and letters; (b) emoji alone. Row 1. Pick (a): only the letters refuse a limit of 40,000 UTF-16 units.
- [N:ai] *From v2.* Assumed (decided, `rule-tested-once-at-its-lowest-unit`): does the api's case tell U+0000 from a missing key? (a) no, it checks the field; (b) yes. Row 6. Pick (a): the domain proves the rule.
- [N:ai] *From v2.* Assumed (decided, `case-owns-its-environment`): how do the health panel's rows stop disturbing each other? (a) the suite runs in turn; (b) the address becomes an argument. Row 8. Pick (a): (b) changes source for a test.
- [N:ai] *From v2, told to you in part 292.* `pollQueues` is a value, not a function of no argument; the double that knows no secret is `unrecognised`, not `unknown`.

#### What a later merge will meet

I merged L11's fix into this draft in my copy, twice: its fifth Shape's diff, and the code of `fix/chat-domain-unions-L11.7` as built at `6be7492059`. Neither merge had a conflict. Each result passed type check, lint, format, `make doc-lint`, `make api-client-check` and 618 unit cases.

| File | L10's hunks | L11's hunks | Together |
|---|---|---|---|
| `docs/knowledge/roadmap.md` | the title's item after `:681`; the queue loop's name `:780`; two items under "Names and docs" `:830` and one under "Tests" `:837`; the struck "L13" item `:1119` | `:654`, `:1006`, `:1114` | nearest at `:1114` and `:1119`: separate hunks, merged clean |
| `apps/queues/chat/chat-initialized.handler.ts` | none; its test becomes a table (`L10.7`) | its doc alone | the table's rows stay true: the handler's arms do not change |
| `application/core/chat/__tests__/testing/` | `chat-queue.test-fake.ts` | `chat-repository.test-fake.ts`, `chat.test-fixture.ts` | no shared file |

- After L11's fix, `RunActiveError` and `RunNotRetryableError` have texts, so `RequestInvalidError` is the contract's one error without one, as you chose.
- The step after L12 (`usage`, `user`, `identity`) meets no file of L10 by its row in the Map; its draft is not out.

**For Later**

| Item | End |
|---|---|
| "`RequestInvalidError` has no `message`, …" | struck at L10's close: the review found no log, record or span that holds it |
| "A total choice written as a table …", its `vite.config.ts` half | struck: part 298, item 4 |
| "`apps/CLAUDE.md`, The web, …" | struck: ended by `L3.15` |
| L8's item: the two docs on `poll`, the refusing double | struck by `L10.5` and `L10.13`; its other parts stay |
| "`ApiRun` … calls `Schema.toTaggedUnion('status')` directly, …" | proposed dropped, on your yes at the close |
| The chat's events have no snapshot (apps-22); `AsyncResult.builder` with no arm for a defect (apps-20); `apps/web/shared/` named for being shared | not L10's: each keeps the end its line proposes |

**Visible check:**

```sh
bun --bun vitest run --project unit apps   # 58 cases before, 67 after
make api-snapshot && make api-client-check # and `git status` stays clean
make check
```

**What was run**, in a copy of the tree:
- **Per commit, each alone:** `make typecheck`, `make lint` (lint and format), `make doc-lint`, `make api-client-check` and the whole unit project, with the counts of the table above. `make api-snapshot` left the copy clean after `L10.2` and `L10.10`, and wrote the committed files in `L10.3` and `L10.4`.
- **The diffs:** the whole and the twelve in order apply to a clean copy of the base and give the same files.
- **On a Postgres 18.6 and an SQS emulator of my own**, at the image the project pins, both removed after: `apps/e2e` 11 of 11, and with the integration tests of the chat module and of the queue package 50 of 50. A probe asked a text of 20,000 emoji through HTTP, the queue and Postgres; the Run completed and the text was read back whole.

`Unverified:`
- **`make check` and `make test-e2e`** were not run: my run of `apps/e2e` had its own setup, not the stack's.
- **`workers.main.ts` as a process** was not started. The e2e runs the same `pollQueues` over other layers.
- **A text of 20,000 emoji at the real language model.** The assistant was scripted.
- **The spend figures and the waits of the health suite** are v2's and its review's, not run again.
