# Create a chat with its first message

Flow: lab · Branch: `feat/create-chat-with-message`

## Intent

`[N:ai]` Proposed, for the owner to rewrite:

When the user presses Enter in a new chat, one request creates the chat with its first message, and
with a title if they gave one. The reply starts from that same request. A refused request leaves
nothing behind, so no empty chat is ever stored. From then on the client uses the messages API as it
is today. The request is `{ title?, message: { text } }`; the answer is the chat with its Run.

No-gos: `[N:ai]` no change to the ask's, the retry's or the messages' routes; no way left to create
an empty chat; nothing in `message` but `text`; no page of the chat in the web; no table, queue or
event added.

## Context

The owner's words, from a voice call on 2026-12-27, translated from Russian:

> A chat is created at once with its first message. When the user presses Enter in a new chat, on
> creating the chat they may pass a title, optional, and a message, the first message, which we then
> create, and we create the chat. Once the chat exists we just use the messages API we already have.
> So not: first create the chat, then send the first message. Think about the API contract, how it
> should look; I imagine title, then an object message, inside it text, something like that.

**The idea.** The roadmap already holds it
([entry](https://github.com/khotei/app-template/blob/9074edc8/docs/knowledge/roadmap.md#L527-L534)),
from the owner's words of 2026-12-23, and leaves two points open: whether the chat stays when a limit
refuses the ask, and whether `ChatInitialized` is sent for a chat that came with a title.

- `[A:ai]` "`POST /chats` takes no body" was requirement R5 of `chat-core` (2026-10-17); no reason for
  it was found.
- `[A:ai]` OpenAI's Conversations and Anthropic's Managed Agents take the first messages as an
  optional array and still allow an empty conversation; Intercom requires the message's text. The
  first two answer the conversation alone, none answers 202
  ([OpenAI](https://raw.githubusercontent.com/openai/openai-openapi/master/openapi.yaml),
  [Anthropic](https://platform.claude.com/docs/en/api/http/beta/sessions/create),
  [Intercom](https://developers.intercom.com/docs/references/rest-api/api.intercom.io/conversations/createconversation.md)).

**The requirements.**

- `[A:ai]` Creation has one caller, `apps/api/chat/chat.handler.ts:21`; the web calls only `health`.
  It is also in `README.md:111`, five calls of `apps/e2e/api/chat.e2e.ts`, the regression's S2 to R4.
- `[A:ai]` `ApiChat` with its Run already gives a client what it needs to show the chat and wait for
  the reply: the chat's id, the Run's id and status, the user message's id. It lacks the message's
  text and time.
- `[A:ai]` What exists only for a chat with no message: `ChatPolicy.isNew`, the branch in
  `AskMessageUseCase` that sends `ChatInitialized`, four of its cases, prose in the glossary.
- `[A:ai]` `Chat.run` stays an `Option`: a chat stored without a message still reads, and a list
  decodes a user's rows together.

**The risks.**

- `[A:ai]` The same create sent twice makes two chats, two replies and two bills: the one active Run
  a chat guards a repeated ask, not two chats. Seen on a throwaway Postgres: two at once stored two
  chats, two messages, two Runs; past an active-Runs limit of 1 too, as the count is not a lock.
- `[A:ai]` `TitleChatUseCase` asks the model, billed, before it reads whether the chat is titled
  (`title-chat.use-case.ts:54`, `:62`), so the event sent for a titled chat pays for nothing.
- `[A:ai]` A client's abort must not leave a Run queued with no event: the ask is uninterruptible,
  `createChat` is not. A process killed between the commit and the send leaves the Run stuck, as
  an ask's does today (`docs/knowledge/database.md`, Stuck Runs).
- `[A:ai]` The queue refusing the message's event is no refusal of the create: the chat is stored, its
  Run `failed`, and the user retries it. A client that takes it for a failed create makes a second chat.

**The constraints.**

- `[A:ai]` `flow-commits-whole-or-writes-nothing` settles the roadmap's first point: the limits run
  before the first write, so a refusal stores no chat.
- `[A:ai]` `command-runs-in-its-use-case` makes the create a use case; `fact-sent-after-its-commit`
  forbids calling today's `ask` inside its transaction. Seen: the outer transaction rolled back with
  both events already sent.
- `[A:ai]` `absence-spelled-by-its-kind` makes a title left out an absent key. By a probe on Effect
  4.2.2, `Schema.optionalKey` refuses `null` at `["title"]`, a missing message at `["message"]`, a
  blank text at `["message","text"]`, each a 400.
- `[A:ai]` Nothing is deployed (the roadmap: "Built, never run on AWS"), so a body-less `POST /chats`
  becoming a 400 breaks no caller outside this repository.
- `[A:ai]` The `frontend-architecture` lab waits for this one: its next step moves the contract, and
  its chat part is drawn over `chats.create`.

## Fit

`Already there:` `ApiChat` serves the chat's newest Run (`apps/rest-api/chat/chat-api.model.ts:22`);
`ChatFactory.buildChat` takes a title and a Run (`domain/chat/chat-factory.ts:16`); `askLimitErrors`
(`apps/rest-api/chat/chat.http.ts:28`). No table, column, queue, event or dependency is added.

### The wire

```
POST /chats   { "title"?: string, "message": { "text": string } }
201 ApiChat   { id, userId, title: string|null, createdAt, updatedAt,
                run: { id, chatId, userId, userMessageId, status, createdAt, updatedAt } }
```

- `run` is nullable in `ApiChat`'s schema, but a create's answer always holds it.
- `text`: 1 to 20,000 code points, not blank, no NUL, as an ask's. `title`: trimmed, then 1 to 120,
  as a rename's; left out when there is none.
- `400 RequestInvalidError`: no body, no `message` (path `["message"]`), a blank text
  (`["message","text"]`), a `null` or blank title (`["title"]`).
- `401 IdentityUnknownError`.
- `429 LlmUsageLimitReachedError`, `LlmUsageGlobalBudgetReachedError` or `RunLimitReachedError`:
  nothing is stored.
- The queue refused the message's event: still `201`, `run.status` is `"failed"` and no cause is on
  the wire. The chat and its message are stored; the client retries by `POST /chats/:chatId/runs`,
  never by a second create.
- Next: `GET /chats/:chatId/runs/:runId` until it ends, then the messages API as today.

### Across the layers

| Unit | Change | Neighbour |
|---|---|---|
| `ApiUserMessageFields`, `ApiChatTitle` | new in `chat-api.model.ts`; taken by ask and create, by rename and create; the code-points note of `chat.http.ts:61` moves with the field | inline today, `chat.http.ts:60`, `:45` |
| `ChatHttp` `create` | payload and `askLimitErrors`, whose comment (`:27`) names the create too | `askMessage`, `chat.http.ts:58` |
| `ChatHandler.create` | hands on title and text | `askMessage`, `apps/api/chat/chat.handler.ts` |
| `chat.handler.test.ts` | the create with a title and without one; rows in the 400 and 429 tables | its ask's rows |
| `openapi.json`, `apps/web/shared/api.generated.ts` | regenerated; only `create` changes on the wire | `make api-snapshot` |
| `apps/e2e/api/chat.e2e.ts` | five creates carry a message; the journey keeps a second ask; the stranger's delete (`:96`) compares the id, as the worker now changes that chat meanwhile | itself |
| Docs | `README.md:111`; `.misc/readme/build.py:258`, `:262` and its svg; glossary `:76`, `:136`, `:571`; `architecture.md:231`; `database.md:314`, `:335`, `:376`, `:380`; regression S2 to S4, S8, R2, R4, R8, F1, F5, E8; `roadmap.md:440` (the entry at `:527` goes at the lab's close) | themselves |

### Through `chat`

| Unit | Change | Neighbour |
|---|---|---|
| `CreateChatUseCase` | new: limits; chat, message and Run in one transaction; then the message's event; then, for an untitled chat, `ChatInitialized`, tried whether the queue took or refused the first; uninterruptible whole | `use-cases/ask-message.use-case.ts:24` |
| `ChatPolicy.isUntitled` | new, over `Pick<Chat, 'title'>`: whether the title's event is sent; in place of `isNew`; comment `:7` | `ChatPolicy.isNew`, `domain/chat/chat-policy.ts:25` |
| `ChatFactory.buildChat`, `RunFactory.buildQueuedRun`, `buildRetryRun`, `MessageFactory.build…` | each an Effect that runs its `generateFields` for the id and times its fields lack, a field given winning; a copy hands the whole record; the create makes the queued Run, then the message from it; L1.14 | `generateFields` beside them |
| `MessageAdmission.buildUserMessage` | takes the chat and the text: its policy, then the same two makings; no `UserMessageParts`; L1.14 | `RunRetry.buildQueuedRun`, `domain/run/run-retry.ts` |
| `UserChatController.createChat` | forwards the command; comments `:21`, `:43` | its `askMessage` |
| `AskMessageUseCase` | loses the `ChatInitialized` branch (`:89`) and that queue; doc `:28-31` | `RetryMessageUseCase`, one send |
| `Chat.run`, `ChatInitialized` | comments only: `chat.model.ts:42`, no Run only in a chat stored empty; `chat.events.ts`, the chat was created untitled | themselves |

| Test | Claims |
|---|---|
| `create-chat.use-case.test.ts` | both events in order; the title's event still tried when the message's is refused; an interrupt during the store still sends both; a refused initialization logged at Info; a refused message event answers the chat with its Run failed; a limit's refusal stores nothing; a titled chat sends one event; the chat returned holds its Run |
| `create-chat.use-case.e2e.ts` | Postgres refuses the Run: no chat and no message stay (`__e2e__/use-cases/ask-message.use-case.e2e.ts:30`) |
| `ask-message.use-case.test.ts`, `user-chat-controller.test.ts` | lose the four new-chat cases and `createChat`'s, which move to the create's file |
| `chat-factory.test.ts`, `run-factory.test.ts`, `message-factory.test.ts`, `message-admission.test.ts` | each build generates what it is not given and keeps what it is; a message holds its own time, not its Run's; the admission's refusal and one pass stay; L1.14 |
| the cases of the rename, the title, the cut reply, the create's and the ask's refused send | the copy keeps its record's id and times; L1.14 |
| `chat-policy.test.ts`, `chat.test-layer.ts` | `isUntitled` both ways in place of `isNew`; the new use case |

```ts
// apps/rest-api/chat/chat-api.model.ts
export const ApiChatTitle = Schema.Trim.pipe(Schema.decodeTo(ChatTitle))
export const ApiUserMessageFields = Schema.Struct({
  text: UserMessage.fields.text.check(Schema.isMaxCodePoints(20_000)),
})
// chat.http.ts, create (optionalKey: repos/effect/packages/effect/src/Schema.ts:2406)
payload: Schema.Struct({ message: ApiUserMessageFields, title: Schema.optionalKey(ApiChatTitle) })

// use-cases/create-chat.use-case.ts
export type CreateChatFields = Types.Simplify<Pick<Chat, 'title' | 'userId'>>
readonly create: (fields: CreateChatFields, text: string) => Effect.Effect<Chat, AskLimitError>
// domain/chat/chat-policy.ts
static readonly isUntitled: (chat: Pick<Chat, 'title'>) => boolean
// controllers/user-chat-controller.ts; UserChatFields = Pick<Chat, 'title' | 'userId'>
readonly createChat: (fields: UserChatFields, text: string) => Effect.Effect<Chat, AskLimitError>
```

### Assumed

- `[N:ai] Assumed:` what does the create answer? (a) `ApiChat` as it is. (b) `ApiAskedChat`, the
  same with `run` required: a second chat schema, whose value does not fit where a client keeps its
  `ApiChat` list. (c) `ApiUserMessage`, as the ask: no title, no chat to put in the list.
  (d) `{ chat, message }`: a new shape that holds the Run twice. (e) `run` required on `Chat` and
  `ApiChat` everywhere: six source files, seven test files, and one old empty row then fails its
  user's whole list. Pick: (a), what the client already lists, and its Run gives the message's id.
  (e) can come later without breaking a client, since an answer that stops being `null` is safe to
  read. Cost: a typed client handles a `null` a create never sends, and the message's own
  `createdAt` needs a read.
- `[N:ai] Assumed:` which status? (a) `201`; (b) `202`, as the ask. Pick: (a): the chat exists when
  it answers, and none of the APIs compared answers 202. The reply still pending is in
  `run.status`.
- `[N:ai] Assumed:` where is the text's bound of 20,000 declared? (a) In the contract, once, in
  `ApiUserMessageFields`, which ask and create both take; (b) in chat's `domain/`. Pick: (a): it
  caps what a request may carry, and `UserMessage` reads stored rows, which a bound added there
  could refuse. No rule settles it; the frontend's copy compares itself with the contract's.
- `[N:ai] Assumed:` what do create and ask share? (a) No unit: each use case writes its own store
  and its own recovery of a refused send. (b) A service for the store and the send: a new role in
  `application/CLAUDE.md`. (c) The create calls the ask: a refusal would leave an empty chat. Pick:
  (a): `command-runs-in-its-use-case` gives each command its own store and sends,
  `one-source-per-fact` lets each flow write its own recovery, and `RetryMessageUseCase` does
  (`:53`). Cost: that recovery, about seven lines, stands a third time.
- `[N:ai] Assumed:` what builds a new chat's message? (a) `buildAskedMessage`, called by both; (b)
  the admission, its impossible `RunActiveError` turned into a defect. Pick: (a): no policy refuses
  a create, so `act-that-refuses-is-one-static` stands.
  Redrawn by the owner's word, L1.9: (c) no unit, the create and the admission each make the queued
  Run, then its message; the factory's makings all take a Run. Cost: the two calls stand twice.
  Again, L1.14: the builds generate the ids and times they are not given, so neither caller makes a
  list of them first. Cost: a copy that leaves its id out compiles; the copies' cases hold it.
- `[N:ai] Assumed:` is `ChatInitialized` sent for a chat given a title? (a) No, the create skips
  it. (b) Yes, and `TitleChatUseCase` reads the chat before it asks the model. (c) Both. Pick: (a);
  (b) changes a second use case nobody asked to change. Cost: the event's name says less than its
  narrowed meaning, "created untitled", and a second listener that wants every new chat would need
  the sender changed.
- `[N:ai] Assumed:` what becomes of `isNew` and the ask's own `ChatInitialized`? (a) Both go; (b)
  both stay for empty chats already stored. Pick: (a): no caller can make an empty chat any more.
  Cost: an old empty chat in a developer's database takes an ask but gets no proposed title.
  `Chat.run` stays an `Option`, so it still reads.
- `[N:ai] Assumed:` how does an absent title travel? (a) A key left out on the wire, made the
  model's `Option` in the handler; (b) `Schema.OptionFromOptionalKey` in the contract: the same
  wire, but every Effect client must pass `Option.none()`; (c) an optional key down to the factory.
  Pick: (a).
- `[Q:ai]` A create sent twice makes two chats, two replies and two bills. Accept it for now?
  Recommended: yes, to `Later`. No data is lost, the user sees and can delete the second chat, and
  an optional client-made `id` can join the payload later without breaking a caller.

### Evidence

The medium size was built in a copy of the tree: every source type-checks and the unit project
passed, 518 tests. With `Effect.uninterruptible` removed the interrupt case fails; with the bare
insert returned, two cases do. On a throwaway Postgres 16 a refused Run rolled back the chat, the
message and the Run of a prototype.

`[N:ai]` Unverified: `make test-e2e` and the integration case, as no Docker daemon runs here; the
requests under Map; `bun lint` over the new code.

## Options

`[N:ai]` Recommended: **medium**. The wire is the same in minimal and medium. Counts are changed
lines, added plus removed; medium's code and unit tests were measured on the draft, the rest is
estimated.

| | Minimal | Medium | Full |
|---|---|---|---|
| What | the create; the ask untouched, so `isNew` and its branch stay beside `isUntitled` | the Fit whole | medium, a guard against a repeated create, and the title's listener reading the chat before the billed call |
| Lines | ~750 | ~900 | ~1,150 |
| Trade-off | the smallest change to working code, but a branch and four cases no new chat reaches stay, and two places send `ChatInitialized` | one place sends each event and no dead code stays; the ask is edited, by removal alone | a repeat costs nothing and few titles are paid for twice; two behaviours nobody asked for yet |
| Risk | `minimal-inside-each-unit` asks for the dead branch to go, so a review raises it again | an old empty chat in a developer's database gets no proposed title | a client-made id is a new wire promise: what a repeat answers, and whose id it is, is settled first |
| To `Later` | the ask's branch, and all of medium's | the guard, the title's early read, `run` required | `run` required |

Steps: minimal and medium are one build step, L1; full adds L2, a create repeated with the same
client-made `id` makes one chat and one Run (the request sent twice, then `GET /chats` lists one),
and L3, a chat titled before its event is handled costs no title call (`make test-unit`).

In every size `message` is required, so a chat cannot exist as a draft before its first message,
which a past idea for files used (the roadmap's `shared-files`). Making it optional later breaks no
caller.

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | A chat is created with its first message, and nothing can create an empty one · visible: `make test-e2e`, and the requests below | minimal | build | in progress |
| L2 | A chat titled before its event is handled costs no title call · visible: `bun --bun vitest run --project unit application/core/chat/__tests__/use-cases/title-chat.use-case.test.ts` | minimal | build | in progress |

```sh
curl -s -c jar -X POST localhost:3001/api/identity
curl -s -b jar -X POST localhost:3001/api/chats -H 'content-type: application/json' \
  -d '{"message":{"text":"Hello"}}'             # 201, run.status "queued"
curl -s -b jar localhost:3001/api/chats/<id>    # soon: run "completed", a proposed title
curl -s -b jar -X POST localhost:3001/api/chats -H 'content-type: application/json' -d '{}'
                                                # 400, path ["message"]
```

Resume: L2, `close`, after L1's. Each step is a branch and a PR into the lab's, as `branches.md`
says. Reread `SKILL.md`, `step.md`, `review.md`, `branches.md`.

## L1 — A chat is created with its first message

Examples:

- Given a user with no chat, when they create one with `{ message: { text: "Hello" } }`, then the
  chat, the message and a queued Run are stored, `UserMessageCreated` then `ChatInitialized` are
  sent, and the answer is 201 with that Run · `CreateChatUseCase.create`, `chats.create`
- Given a title, when the chat is created, then it holds the title and `UserMessageCreated` alone is
  sent · `CreateChatUseCase.create`
- Given a user past a limit, when they create a chat, then it is refused 429 and nothing is stored ·
  `CreateChatUseCase.create`, `chats.create`
- Given a queue that refuses the message's event, when the chat is created, then it is answered with
  its Run failed, and a retry works as after an ask · `CreateChatUseCase.create`
- Given a database that refuses the Run, when the chat is created, then no chat and no message
  stay · `create-chat.use-case.e2e.ts`
- Given no `message`, when a create is sent, then it is 400 at `["message"]` · `chats.create`

### Shape

Fit's tables, wire, signatures and the picks of its `Assumed:` lines, as reviewed and settled, none
redrawn.

### Notes

- `[N:ai]` The e2e run needs the floci image, which this session's network refuses: the step's
  integration case and system cases are written here and run where Docker can pull it. The create's
  integration case passed on a throwaway Postgres 18 with the repository's migrations, and fails with
  the transaction removed.
- `[N:ai] Assumed:` the limits run before the ids are generated, though the ask and the retry
  generate first: only their admission needs the parts before the limits. No rule settles it.
- `[N:ai]` Reviewed to L1.4: Intent, Hunt, Rules, Design and Outside. No bug in the transaction, the
  sends or the interruption. Fixed: four texts and one missing case. To `Later`: the race below. To
  the PR's description: the two system cases whose expectation changed, and what shows that no caller
  outside this repository breaks.
- `[DO]` 2026-12-27, on PR 238: "maybe if (isuntitled) { ... } show that this logic grouped?" and, of
  `buildAskedMessage`, "Interface is not align with others ... And maybe inline it? Without creation
  of interface." The first is built in L1.8, the second in L1.9.

## L2 — A chat titled before its event is handled costs no title call

Examples:

- Given a chat renamed before its `ChatInitialized` is handled, or a second delivery after the title
  was written, when the event is handled, then it ends with no model call, nothing billed and no
  line in the log · `TitleChatUseCase.title`
- Given a chat deleted before the title is written, when the event is handled, then it ends in one
  `title skipped` · `TitleChatUseCase.title`, `ChatInitializedHandler.handle`
- Given a chat renamed while the model proposes, when the proposal comes, then the user's title
  stays · `TitleChatUseCase.title`

### Shape

`Already there:` the read of the untitled chat, right before the write (`title-chat.use-case.ts:75`).
`Decisions:` none.

| Unit | Change | Neighbour |
|---|---|---|
| `TitleChatUseCase.title` | its `getUntitled` reads the chat and answers it while untitled, none once titled; it runs after the message, the title asked for only where a chat is there, and again right before the write, as `update-takes-the-record-just-read` asks, the write under its guard; L2.11 | the create's `ChatPolicy.isUntitled` |
| `title-chat.use-case.test.ts` | a titled chat: nothing asked, billed or written, and it succeeds; one renamed during the ask: billed, nothing written, and it succeeds; one gone before or during the ask fails; L2.10 | itself |
| `ChatWhere` | loses its `title`, which no read names any more, with its integration case; L2.10 | `RunWhere`, `infra/data/run.repository.ts:31` |

### Notes

- `[N:ai]` Reviewed to L2.1: Intent, Hunt and Rules. No bug in the code. Fixed in L2.2: a test's name
  and two comments, which said that a chat deleted before its event is handled reaches this read; its
  message is gone with it, so `MessageNotFoundError` comes first, as before.
- `[D]` 2026-12-27 A push never skips the pre-push hook: "let us not skip it". It replaces his word
  for one push without it, which L0 and L1 used. The e2e cannot run in the cloud session, so L2's
  push is made from the owner's computer.
- `[N:ai]` `review all` ran over L0.1 to L2.3 before the steps merge, so its fixes land in the steps:
  Intent, Hunt, Rules, Design and Outside. No bug in the code. Fixed in L1.11, L1.12 and L2.6: five
  stale lines, a default no caller used, a read written twice. L1.13 adds the proof of two claims no
  case held: the asked message's own time, and that a create's three ids differ. To `Later`: one
  builder of the events' ids. To the lab PR's description: a few pushed bodies run to 74 characters,
  past the 72 asked.
- `[DO]` 2026-12-27, on PR 239, of the read that filtered by no title: "Maybe instead of it get chat,
  look on title if empty set before immediately update?" Built in L2.10: the title is checked in
  code, at both reads.
- `[DO]` 2026-12-27, on PR 239, of the title's code: "if (ChatPolicy.isUntitled(chat)) { ... } group
  and comment", then "this the rule if if and code are binded wrap like this". The rule is L2.9.
- `[DO]` 2026-12-27, of the read written twice in L2.10: "maybe wirte/create getUntitiled and check if
  exists". Built in L2.11.
- `[DO]` 2026-12-27, of L1 and L2: "and then merge prs into single base", the lab's branch.

## Knowledge

- `[D]` 2026-12-27 A create sent twice makes two chats; nothing guards against it: "if a person sent
  the request twice, then that is it, as with messages". It answers Fit's `[Q:ai]` and leaves out
  full's step for that guard.
- `[D]` 2026-12-27 The size is full, less that guard: medium as L1, then the title's early read as L2.
  "We do the full one. We do not need the old create chat, and all the rest: a new chat is created
  the new way." The `Assumed:` picks of Fit stand with it.
- `[D]` 2026-12-27 The branches and PRs are the lab's own: "open pull requests on GitHub and start
  implementing; the full flow that we have in the lab"; "the lab prescribes the branch names".
- `[D]` 2026-12-27 The regression runs once, "at the end, not on a given step, when all the code is
  ready", on the owner's computer with the real key: the rows of the use cases and the contract.

## Later

- A create sent twice makes two chats and two bills; way out: an optional client-made `id`, a repeat
  of which answers the chat already stored — `CreateChatUseCase` — dropped: the owner's word, above
- A create whose event SQS took but answered as refused, while a worker already moved its Run, dies on
  the write's guard: a 500 with the chat stored, whose id the client never got, and no title asked.
  The ask has the same race, but there the client holds the chat's id —
  `create-chat.use-case.ts:71` — open
- `run` is nullable on `Chat` and `ApiChat`, though every new chat has one; way out: required on
  both, once no empty chat is stored — `chat.model.ts:43` — open
- The ids of an event are taken from a stored message by hand in three flows; way out: one builder
  beside the events, from the Run — `create-chat.use-case.ts:63`, `ask-message.use-case.ts:66`,
  `retry-message.use-case.ts:45` — open
- The builds of a user, a usage and the prices still take `generated`, where chat's generate the id
  and times they are not given; way out: the same optional fields — `RegisterUserUseCase`,
  `UserLlmUsageMeter`, `RefreshLlmPriceUseCase` — open
- Two factories spread last an argument whose type names no `id`, so a value passed with one would
  replace the record's unseen; no call passes one; way out: set the named fields one by one —
  `RunFactory.moveToCompleted`, `LlmPriceFactory.buildLlmPrice` — open
- Steps under a condition still follow a bare `return` on its opposite; way out: the steps inside the
  `if`, for the poll's empty receive an `if … else` — `RunLimiter`, `LlmUsageGlobalBudgetLimiter`,
  `UserLlmUsageLimiter`, `QueuePoll` (the empty delete, the empty receive), `Confirmation.ask` — open
