# The chat window

Flow: lab · Branch: `feat/chat-window` · Base: 7dd99e87 of `feat/web-identity`, whose PR into `main`
is not merged yet

## Intent

`[N:ai]` Proposed from the owner's words, for the owner to rewrite:

A person asks a question on `/`, lands on `/chats/<id>`, sees that a reply is being written, then the
reply, and asks on. After a reload the chat is still there. The look comes from the owner's design:
Home and the main column of Chat.

> Take as example main chat window for now. We should be able for now, create/communicate in single
> chat window.

No-gos: no sidebar, chat list, title, rename, delete or limit meter; no Retry button and no retry of
a request; no sign-in and no text that advises one; no protection from a question sent twice where
the api's answer was lost; no care for two tabs opened at once in a new browser.

## Context

This is L3 of `docs/tickets/2026-12-27-1436_frontend-architecture/lab.md`, which built what the chat
stands on, moved to a ticket of its own. Its items marked "for L3" and the items of
`docs/tickets/2026-12-28-1536_web-identity/lab.md` marked "to the chat's ticket" are this lab's.

The owner read a plan and agreed to it on 2026-12-28; its decisions are in Knowledge. Seen before the
plan, by runs over a scratch copy of the web:

- `[A:ai]` The messages read again every 2 s under a 503 that stays bring the lost api's notice back
  for 5 s of every 6, by 21 requests in 40 s; with 10 s after a failure, for 5 s of every 10, by 5.
- `[A:ai]` The route held in the Model of `Pages` changes the page inside `UserRecognition`'s slot
  with no second recognition.
- `[A:ai]` An `HttpClientError` kept in a Model drops the whole Model from the browser's history, so
  Back shows an empty field, unless `restore` returns the draft without it.
- `[A:ai]` A whole trial of the chat ran in Chromium on the code before PR 245, 247 and 248. On the
  code of today no part of the chat ran.

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | Ask, see the reply, ask on, in plain text, with every error and state; the "API status" panel goes · `make app-start`: ask on `/`, get the reply, ask again, reload | minimal | build | done |
| L2 | The design's look, split by the owner's roadmap into the tickets `kit-base`, `reply-markdown`, `chat-waiting`, `home-look`, `chat-history` and `chat-title` of `docs/knowledge/roadmap.md` on `main`, a PR each into `feat/chat-window` | minimal | build | moved to those tickets |

Resume: L1 goes into `main` on the owner's word of 2026-12-31, "merge everything into main", before
the lab's close: its `review all` and the fate of each `Later` item are open. Reread
`.claude/skills/lab/SKILL.md`, then `step.md` and `branches.md`.

## L1 — Ask and see the reply

### Shape

**Size.** One module, its feature and its pages, about 1,100 lines without tests. It fits one step and is not divided.

**Already there:**
- The recognition's slots, the lost api's notice and `ApiClientEvents`.
- `PagesRoute`, already read by both entries through `Router.props`, so `app/bootstrap/` does not change.
- The contract's `chats.create`, `askMessage` and `listMessages`. No contract change. `create` takes `{ message: { text } }`; `create` answers 201 and `askMessage` 202.
- The feature's fallbacks, `InlineAlert`, `Spinner`, `Card`.
- Nothing of a chat in `apps/ui`: `none, searched: chats\.|Chat[A-Z] in apps/ui`.

**Decisions:**

*Rules departed from:* none. Three rules decided against the agreed list of files or the first draft:
- `test-support-lives-with-its-users`: no chat test layer and no fake of `ChatRepository` in L1. One file, the query's test, would use them; the boundary beneath is one, the api. They move to `__tests__/testing/` with a second user.
- The lint zone "domain/ imports of the kernel its models alone": the module's domain holds only its own refusals. `ApiError` is joined to them in the query and Commands, as `AuthenticateUser` does.
- `interface-case-at-its-driver` and `rule-tested-once-at-its-lowest-unit`: a rule has its cases at its own unit, a whole-page Play shows only what the parts show together (Tests).

*First of their kind, and the data model:*
- **D1. The interface's `UserMessage` holds `runStatus`, not a Run.** `{ author: 'user', id, runStatus, text }` and `AssistantMessage { author: 'assistant', id, text }`, a union by `author` as the backend's and the api's are (L1.33, the owner's review). Cost: a Run's times or a retry (L2 or later) change this model.
- **D2. A poll.** Changed by L1.39, in Knowledge. `ListMessages.refetchInterval` gives 2 s, 10 s or nothing. `refetchOnVisibility` and `refetchOnConnectivity` are `false`.
  - Probed: with the defaults, a finished chat and a user unknown are read once more at each return to the tab, against "reads nothing more".
  - With both off, a read that fell due while the tab was hidden or offline still runs on return.
  - Cost: a question asked in another tab shows only after a reload or the next ask.
- **D3. An ask stores the question the api answered.** The 202 carries the message with its queued Run: `ChatRepository.askMessage` answers it, and `AskMessage` `writes` it after the messages last read (`ListMessages.peek`), with `invalidates` beside it for an ask that failed. The question stands at once, "Thinking" under it, and the field clears; the first read comes 2 s later. The first draft waited for a read (`Command.afterRefetch`): with that read failed or hanging, the question was nowhere on the page (seen).
- **D4. The open route held in the Model of `Pages`,** by `Router.subscription`, so the page changes with one recognition.
- **D5. A shared stand-in for the api,** at `fetch`, behind a new `/testing` entry of `ui-kernel` (row T1).
- **D6. `/chats/:chatId`** is an address people keep. An id that is no UUID gets the web's 404.

*Never deferred:*
- **Security.** A question and a reply are drawn as text children, never as HTML. The draft and "may have been sent" are kept in the browser's history for that tab, for Back and Forward: a reload empties the field (seen in Chromium).
- **Data loss.**
  - The draft goes only once the api took the question, and never on a failure.
  - Words typed on while a first question makes its chat would stay behind on `/`: the field is read-only for that time.
  - A bug of the chat itself puts the fallback in place of the chat, its form and draft with it.
  - Leaving mid-send interrupts the call. Back returns the text with "Your message may have been sent." (seen in a Play and in Chromium).
  - A question sent twice after a lost answer stays a no-go.
- **Contracts.** None changes.

### Where the words live

`apps/ui/application/CLAUDE.md` settles it: a sentence of `domain/` says what happened, in words any interface can say; what its user does next is the interface's. `HealthText.broken` shows that "a bug broke it" is such a sentence. So:

| In `domain/` | In the web |
|---|---|
| `ChatText`: "Loading…", "Chat not found.", "The messages could not be read. Checking again.", "Thinking", "The chat broke.", "Reply failed.", "The assistant is replying", "Reply received" | "Ask again.", "Reload the page.", the link "Start a new chat" |
| `AskText`: "The message is too long.", "Your message may have been sent.", "No message can be sent now." (the form broke), "Your message was not sent." followed by "Your limit is reached.", "The budget all users share is spent.", "Too many of your messages wait for a reply.", "The assistant was still replying." or "The chat does not exist." | the names of controls: "Message", "Ask anything", "Send" |
| `IdentityText.unknown`: "The app no longer recognises you, and your chats are out of reach." | "The page broke. Reload it.", as only the web has a page |

- "Checking again." is in `domain/`: the query reads again, whatever interface shows it.
- "The server is not answering" stands today as a literal of `ApiClientNotifier` and says what happened, so by the same line it belongs to `api-client`. L1 does not touch it: a line for `Later`.

### Rows

`U` = `apps/ui/application`, `W` = `apps/ui/web`, `E` = `repos/effect/packages/effect/src/ui`.

**Domain, `U/core/chat/domain/`**

| Unit | Neighbour |
|---|---|
| `chat/chat.util.ts` `ChatId`; `chat/chat.model.ts` `ChatNotFoundError` | `application/core/chat/domain/chat/chat.util.ts:3` |
| `chat/chat-text.ts` `ChatText`; `ask/ask-text.ts` `AskText` | `U/generic/identity/domain/identity-text.ts:2` |
| `message/message.util.ts` `MessageId`, `MessageText`, `MessageLength` | `application/core/chat/domain/message/message.util.ts:5-12` |
| `message/message.model.ts` `UserMessage`, `AssistantMessage`, `Message` (D1) | `application/core/chat/domain/message/message.model.ts:41,54` |
| `message/message-policy.ts` `MessagePolicy.hasActiveRun` | `application/core/chat/domain/run/run-policy.ts:4` |
| `run/run.model.ts` `RunStatus`, `RunActiveError`; `ask/ask.model.ts`, the refusals | `application/core/chat/domain/run/run.model.ts:28` |
| `U/generic/identity/domain/identity.model.ts` `IdentityUnknownError`; `IdentityText.unknown` | `U/generic/identity/domain/identity-text.ts:2` |

```ts
export const ChatId = Schema.String.check(Schema.isUUID()).pipe(Schema.brand('ChatId'))
export const MessageText = Schema.String.check(
  Schema.isPattern(/^[^\0]*$/u),
  Schema.makeFilter((text) => Str.isNonEmpty(Str.trim(text))),
  Schema.isMaxCodePoints(20_000),
).pipe(Schema.brand('MessageText'))
export class MessagePolicy { static readonly hasActiveRun: (messages: ReadonlyArray<Message>) => boolean }

export const AskLimitError = Schema.Union([LlmUsageGlobalBudgetReachedError, LlmUsageLimitReachedError, RunLimitReachedError])
export const AskRefusedError = Schema.Union([AskLimitError, ChatNotFoundError, RunActiveError])  // each `{}`
```

- `isUUID` and `isMaxCodePoints`: `repos/effect/packages/effect/src/Schema.ts:7041,8727`.
- `domain/index.ts` must export each error class, not only the union. Without that the web fails with TS2883 (seen).

**Reads and acts, `U/core/chat/`**

| Unit | Neighbour |
|---|---|
| `infra/chat.repository.ts` `ChatRepository` | first of `apps/ui`, searched: `Repository`; its form from `application/core/chat/infra/data/chat.repository.ts` |
| `queries/list-messages.query.ts` `ListMessages` (D2) | `U/generic/health/queries/get-health.query.ts:7`; the poll first of its kind, searched: `refetchInterval` |
| `commands/create-chat.command.ts`, `commands/ask-message.command.ts` (D3) | `U/generic/identity/commands/authenticate-user.command.ts:10` |

```ts
class ChatRepository extends Context.Service<ChatRepository, {
  readonly create: (ask: { readonly text: MessageText }) =>
    Effect.Effect<ChatId, ApiError | AskLimitError | IdentityUnknownError>
  readonly askMessage: (ask: { readonly chatId: ChatId; readonly text: MessageText }) =>
    Effect.Effect<UserMessage, ApiError | AskRefusedError | IdentityUnknownError>
  readonly listMessages: (ask: { readonly chatId: ChatId }) =>
    Effect.Effect<ReadonlyArray<Message>, ApiError | ChatNotFoundError | IdentityUnknownError>
}>()('@app-template/apps/ui/application/core/chat/infra/ChatRepository', …) { static readonly layer }

class ListMessages extends Query.Service<ListMessages>()(key, {
  args: { chatId: ChatId }, error: ListMessagesError, success: Schema.Array(Message), staleTime: 0,
  refetchOnConnectivity: false, refetchOnVisibility: false,            // E/Query.ts:136-138
  refetchInterval: (result) => AsyncResult.matchWithError(result, …),  // E/Query.ts:547
}) { static readonly layerNoDeps; static readonly layer }

class AskMessage extends Command.Service<AskMessage>()(key, {
  args: { chatId: ChatId, text: MessageText }, success: Schema.Array(Message),
  error: Schema.Union([ApiError, AskRefusedError, IdentityUnknownError]),
  invalidates: ({ chatId }) => [ListMessages.entry({ chatId })],       // E/Command.ts:376, after a failure too
  writes: (messages, { chatId }) => [ListMessages.set({ chatId }, messages)],
}) {}
// CreateChat: args { text }, success ChatId, error ApiError | AskLimitError | IdentityUnknownError
```

**Logic, `U/core/chat/logic/`**

| Unit | Neighbour |
|---|---|
| `chat-screen.logic.ts` `ChatScreen`, `ChatScreenPolicy` | `U/generic/identity/logic/user-recognition.logic.ts:32` |
| `chat-news.logic.ts` `ChatNews`, `ChatNewsPolicy` | first of its kind, searched: `role.*status` with a change told |
| `chat.logic.ts` `ChatLogic` | `U/generic/health/logic/health-panel.logic.ts:7` |
| `ask-form.logic.ts` `AskFormLogic`, `AskDelivery`, `AskFormPolicy` | first form, searched: `textarea\|<form` |

```ts
export const ChatScreen = UiSchema.TaggedEnum({ Loading, NotFound, Ready, Replying, Unavailable, UserUnknown }) // each { messages }
class ChatScreenPolicy {
  static readonly build: (result: AsyncResult.AsyncResult<ReadonlyArray<Message>, ListMessagesError>) => ChatScreen
  static readonly isOpenToAsk: (screen: ChatScreen) => boolean   // Ready alone
  static readonly hasForm: (screen: ChatScreen) => boolean    // all but NotFound with no messages
}
export const ChatNews = Schema.Literals(['none', 'replying', 'replied', 'replyFailed'])
class ChatNewsPolicy { static readonly build: (news: ChatNews, screen: ChatScreen) => ChatNews }

export const ChatLogic      // props { chatId }, model { news }, query messages, restore: false,
                            // slots ['loading', 'notFound', 'unavailable']
export const AskDelivery = UiSchema.TaggedEnum({ Asking: {}, Idle: {}, Invalid: {}, Lost: {}, Refused: { error: AskRefusedError }, UserUnknown: {} })
export const AskFormLogic   // props { chatId: Option<ChatId>, takesAsk: boolean }, model { delivery, draft },
                            // event CreatedChat { chatId }, restore: Asking and Lost → Lost, the rest → Idle; the draft kept
class AskFormPolicy { static readonly buildAsk: (model, props) => Option.Option<MessageText> }
```

- `Command.match` `E/Command.ts:1729`, `restore` `E/Component.ts:3937`.
- A change of the draft ends `Refused`, `Invalid` and `Lost` as `Idle`, as what they say is of the text before; never `Asking` or `UserUnknown`.
- `AskDelivery` holds no client error, so the history keeps the Model.

**Web, `W/`**

| Unit | Neighbour |
|---|---|
| `features/chat/ask-form.component.ts` `AskFormNoDeps`, `AskForm`; `chat.component.ts` `ChatNoDeps`, `Chat`; both provided with `{ server: false }` | `W/features/health/health-panel.component.ts:9,28` |
| `features/chat/ask-form.view.ts` `AskNotice`, `AskField`, `SendButton`; `messages.view.ts` `Messages` | `W/kit/card.view.ts:4,8` |
| `features/chat/index.ts`, exports `AskForm`, `Chat` | `W/features/identity/index.ts` |
| `kit/button.view.ts` `Button(h, props: ButtonProps = {})`, with its off look | itself, `:5` |
| `kit/page-frame.view.ts` gains `foot` and `opensAt: 'top' \| 'end'` | itself, `:8` |
| `pages/pages.route.ts` gains `Chat: Route.make('/chats/:chatId', { params: { chatId: ChatId } })` (D6) | itself, `:4` |
| `pages/home/home.page.ts`, a component: `AskForm`, then `Router.navigable(PagesRoute).Chat.push(…)` (`E/Router.ts:556`) | itself, `:11` |
| `pages/chat/chat.page.ts` `ChatPage(h, { chatId })`: `fallback`, `key: chatId`, `props`, the three slots | `W/pages/home/home.page.ts:11` |
| `pages/user-unknown-notifier.component.ts` `UserUnknownNotifier` | `W/pages/api-client-notifier.component.ts:20` |
| `pages/pages.component.ts`: the route in the Model (D4), `recognised: [Page, UserUnknownNotifier(h, {})]` | itself, `:28,72` |

- **Field.** Enter sends; Shift+Enter and a word being composed do not. `autofocus` on the field: `BrowserRouter` puts the focus there after a navigation (`E/html/BrowserRouter.ts:499`). Without it the focus fell to the body on the way from `/` to the chat (seen both ways).
- **Focus outline.** On the box around the field, the field itself `outline-hidden` (`focus-shown-by-an-outline`).
- **Send.** Off while there is nothing to send, with `focusableWhenDisabled`, so a test reads `aria-disabled`, not `disabled`.
- **`opensAt: 'end'`** is `flex-col-reverse`. In Chromium a long chat stayed at its last message.
- **`UserUnknownNotifier`.** Hears each `ApiClientEvents` event with status 401, and adds a toast with id `user-unknown`, `priority: 'high'`, `timeout: 0` (`E/kit/Toast.ts:255`), saying "… Reload the page.". It stands inside the slot of a recognised user, so a cookie never kept raises no notice (a Play).
- **A defect** of the read is not `Unavailable`: effect/ui draws the fallback, "The chat broke. Reload the page." (a Play). The `onDefect` arms exist only because the match is exhaustive.

**Settled by the review of this Shape** (Rules and Design, 2026-12-28; where a row above or below says otherwise, this holds)
- Each fallback of `Chat` and `HomePage` stands inside `PageFrame`, as `NotRecognised` does. `Chat` draws `PageFrame` itself, as one state fills both its content and its foot.
- `chat.page.ts` ends its slots with `satisfies Record<Component.Slots<typeof Chat>, unknown>`: one left out is an error of `tsc`.
- `runStatus` in `messages.view.ts` is read by a table `satisfies Record<RunStatus, …>`, no `=== 'failed'`.
- `ChatNotFoundError` and `RunActiveError` carry the chat's id and a `message` naming it.
- Lambdas as callbacks, `Arr.map` and `Arr.some`, `buildLastNews` for `newsOfLast`.
- `scriptApi`: a call the case does not script is a defect that names the call; `unreached` is scripted where it is meant.
- The client's own outcomes (not reached, a 503, another shape, no JSON, a refused request) have their cases in `apps/ui/kernel/api-client/__tests__/`; `ChatRepository` keeps one that a client's error passes on as it is, told by its reason and status.
- `MessageText` is compared with the contract's bound on the same values, taken and refused.
- `AskMessage` and `CreateChat` land with a case each; each doc line lands in the commit that makes it true; `apps/ui/application/CLAUDE.md:33` ("which the first repository declares") among them; chat's lint zone comes in 8, health's goes in 10.
- News: a reply that comes in the read after an ask is told as "Reply received", also where an earlier reply was told before.
- The return to the tab (D2): `stale-time-counts-every-writer` would read once more at each return, the owner's "reads nothing more" would not; the owner's words win (`two-rules-pull-apart`, 1). Cost: a question asked in another tab shows after a reload or the next ask.
- The read after a 401 of an ask bends "sends and reads nothing more" by one read, which turns the screen to `UserUnknown`.

**What goes, and the wiring**
- `U/generic/health/`, `W/features/health/`, their tests, aliases and exports. `GET /health` of the api and its contract stay.
- `bunfig.toml:82`: health's zone becomes chat's, seen failing on one probe import (`check-change-seen-failing`).
- `U/package.json`: `#chat/*`, `#testing/chat/*`, `./chat/{domain,logic,testing}`. `W/package.json`: `#chat/*`, `./chat`, `#testing/*` out. `apps/ui/kernel/package.json`: row T1.
- Docs:
  - `README.md:30,104,137`; `docs/knowledge/architecture.md:378,380`; `docs/knowledge/roadmap.md:71`.
  - `docs/knowledge/regression.md:119` (S14: "no `GET /health`"), plus a new scenario for the chat.
  - `apps/ui/application/CLAUDE.md:9,19` (the module list, "a health check").
  - `.claude/rules/ui/data.md:32` is generic and stays.

**What the system loses without each added thing** (`behaviour-only-as-asked`)
- `ChatNews`: a screen reader's user is not told that a reply came (`change-unasked-is-announced`).
- `foot`, `opensAt`: the form scrolls away, and a chat opens at its first message.
- `autofocus`: the second question needs a click.
- `MessageLength`: a long text turns Send off with no word why.
- `restore`: Back loses the text.

### Tests

Redrawn by the audit of 2026-12-28. The measure: a rule has its cases at its own unit, in a `Story` or a plain table; words in a `Scene`; what a query does over time at its layer; a whole-page `Play` only for what the parts show together. By a run of the draft, one wrong bound ("a 500 is a loss") now fails one case, where the audit saw five.

How the backend does it, and the counterpart here:

| Backend | Here |
|---|---|
| Fixtures through the model's constructor, variants by spread | the same, `chat.test-fixture.ts` |
| One stand-in per boundary, shared by a `/testing` entry | the same: the one outer boundary is the api, `scriptApi` at `fetch` |
| One test layer of `layerNoDeps` under many use-case tests | not here: one outer boundary, one user (Decisions); `TestQuery.layer()` is the library's cache for a test (`E/testing/TestQuery.ts:184`) |
| Unit, integration, system | `Story` and tables, `Scene`, few `Play` over `Root` |

`apps/ui` may not import `packages/testing` (lint zone), so `ranWith` and `assertSchemaEquals` are out of reach. Errors are compared by `Schema.encode…` and `deepStrictEqual`.

**Support**

- **T1.** `apps/ui/kernel/api-client/__tests__/testing/{api-client.test-fake,index}.ts`, entry `./api-client/testing`, alias `#testing/api-client/*`. First of its kind, searched: `/testing"` in `apps/ui/*/package.json`; its form from `buildApi` in `W/__tests__/pages/pages.component.test.ts`.

```ts
export const apiUrl = 'http://api.test'
export const unreachedError: HttpClientError.HttpClientError   // a call no answer came back to
export const otherShapeError: Schema.SchemaError               // an answer of another shape
export type ApiAnswer = () => Promise<Response>
export const answerJson: (body: unknown, status?: number) => ApiAnswer
export const answerDown: ApiAnswer; export const unreached: ApiAnswer; export const unanswered: ApiAnswer
export const scriptApi: (answers: Readonly<Record<string, ReadonlyArray<ApiAnswer>>>) => {
  readonly calls: Effect.Effect<ReadonlyArray<string>>   // 'GET /chats/…/messages', in order
  readonly fetch: Layer.Layer<never>                     // for a Play over Root
  readonly layer: Layer.Layer<ApiClient>                 // for a repository or a Command
}
```

- **T2.** `U/core/chat/__tests__/testing/{chat.test-fixture,chat-api.test-fixture,index}.ts`, entry `./chat/testing`. Neighbour `application/core/chat/__tests__/testing/chat.test-fixture.ts`.
  - Models: `chatId`, `firstQuestion`, `firstMessage`, `firstMessageAt(status)`, `sureMessage`.
  - The api's answers: `apiFirstMessageAt(status)`, `apiSureMessage`, `apiChat`, `messagesPath`. The real client decodes them, so a wrong one fails its case.

**The three proofs that were missing, before the chat** (`*` = ran in the draft)

- **P1.** `U/generic/identity/__tests__/logic/user-recognition.logic.test.ts` · `UserRecognitionLogic`, `Story`
  - holds the page back until the api knows the user*
  - a table of the four errors: a user unknown ends as `cookieNotKept`; a lost api, a refused call and an answer of another shape end as `notRecognised`*
  - Seen red: `RequestInvalidError` → `recognised`, `SchemaError` → `cookieNotKept`, one case each.
- **P2.** `U/generic/api-client/__tests__/logic/api-client-listener.logic.test.ts` · `ApiClientListener`, a new `describe('ApiClientEvents')` beside its three Stories, mounted by `TestHost.mount` (`E/testing/TestHost.ts:827`) under a small reader of its list, as a component with no view cannot be mounted alone
  - a table: a request not reached and a 500 are a loss, a 499 an answer, each sent before it listened*
  - drops a lost read once it is answered, and keeps an ask of the same address*
  - Seen red: the method lost, the bound at 499 and at 501, an answer unheard.
- **P3.** `apps/api/__tests__/api.layer.test.ts:61`, the preflight case: its `headers` become `b3,content-type,traceparent,x-requested-with`*. No code changes. Seen red: `allowedHeaders` without it.
- **P4.** `W/__tests__/pages/api-client-notifier.component.test.ts` · `ApiClientNotifier`, `Story`: raises its notice for 5,000 ms at a loss, takes it away once none is lost, and raises it again*.

**The chat's files, describe trees and cases**

- `domain/message/message.util.test.ts` · `MessageText`: takes 20,000 code points, refuses 20,001; counts an emoji as one; refuses a blank text, a NUL · `MessageLength.isOver`: the same edge.
- `domain/message/message-policy.test.ts` · `MessagePolicy.hasActiveRun`: a table of the four statuses; no messages.
- `infra/chat.repository.test.ts`, over `scriptApi(…).layer` · `ChatRepository`
  - `create`: answers the new chat's id; each limit's refusal becomes the interface's own.
  - `askMessage`: sends the longest question the form lets through*, which ties our bound to the contract's (red with the bound at 19,000 and at 20,001); a table of the refusals*; a 401.
  - `listMessages`: the messages in order, a user's with its Run's status*; passes on an unreached api*, a 503*, an answer of another shape*, one that is no JSON, a refused request with its fields.
- `queries/list-messages.query.test.ts`, `TestClock` and `TestQuery` · `ListMessages`: again 2 s after an answer that awaits a reply, not at 1,999 ms*; again 10 s after a failed read*; no more after a reply*, a chat not found*, a user unknown*, nor as its tab is shown again*; nothing in a hidden tab, and the overdue read as it is shown*.
- `logic/chat-screen.logic.test.ts`, plain tables · `build`: a row per state, and a failure that keeps the messages read before · `isOpenToAsk` · `hasForm`.
- `logic/chat-news.logic.test.ts`, a plain table · `build`: replying; replied; failed; none for a reply that was there at the opening; unchanged through a failed read.
- `logic/chat.logic.test.ts`, `Story`: tells of a reply that came while the chat was open*.
- `logic/ask-form.logic.test.ts`, `Story` · `RequestedAsk`: makes a chat and says which*; keeps what is typed on meanwhile, and asks once*; keeps the draft of an ask refused, of a user unknown, whose answer was lost*; asks nothing for a blank text, one too long, or a chat that takes none.
- `W/__tests__/features/chat/ask-form.component.test.ts`, `HtmlScene`: Enter sends, Shift+Enter and a composed word do not*; a table of what the notice says; Send off, still focusable.
- `W/__tests__/features/chat/chat.component.test.ts`, `HtmlScene`: a row per line of the states table (messages, slot, form); a chat gone keeps its messages*; a user unknown draws no slot*; "Reply failed. Ask again." under its question.

**`W/__tests__/pages/pages.component.test.ts`, 12 Plays over `Root`,** with `Router.memory` and `Router.props`. All ran.

| Play | What only the parts show |
|---|---|
| *recognition* · a spinner, and no other call, while the api is asked for the user* | the slot, and the page held back |
| · no cookie kept: said in place of the page, in no notice* | the slot, and `UserUnknownNotifier` not there yet |
| · the page is drawn by another try* | the button, the new `key` |
| · the recognition itself broke* | the fallback |
| *the notice* · goes by itself after 5 s, and is back at the next loss* | the toast's own end clears the listener |
| · stays closed as another request is answered, back at the next loss* | Dismiss clears the listener |
| *a chat* · opens at its own address as a question makes it, and its reply comes* | form, Command, route, query, the exact calls |
| · keeps a question the api took on the page while the read after it fails | form, Command, query and screen; a component with slots cannot be a Play's root, so not lower |
| · not found, leads to a new one, the user recognised once* | the route changes inside the slot |
| · of a user the api lost keeps the draft, says so for good, calls no more* | client's event, notice, screen, form |
| · broken by a bug says so in its place* | the page's fallback |
| · left in the middle of an ask gives the draft back by Back* | the history and `restore` |

**Existing cases, and what proves each claim now** (`removed-case-leaves-its-claim-proven`)

| Today | Proven by |
|---|---|
| `pages`: the calls once the user is known | Play "opens at its own address…" |
| `pages`: spinner; cookie not kept; another try; the recognition broke | kept |
| `pages`: the health check broke | Play "broken by a bug…" |
| `pages`: the notice goes by itself, the status unavailable | Play "goes by itself…"; the 5,000 ms in P4; the words in the state rows of `Chat` |
| `pages`: a 500, a 499 | P2's table |
| `pages`: back at the next failure after a close | Play "stays closed…" |
| `pages`: goes once the api answers | P2 "drops a lost read…", P4 |
| `pages`: services still building; a loss from before the page | P2's table, sent before it listened; `ApiClientEvents.subscribe`'s own case |
| `pages`: raised again at a new loss | the listener's Story "lost again after the list was cleared", P4 |
| `pages`: one lost, another answered | the listener's Story "drops an answered request alone" |
| `pages`: closed until the broken one fails again; one of two answered | Play "stays closed…", which loses two |
| `pages`: raised at each loss after the last went by itself | Play "goes by itself…" |
| `get-health.query.test.ts`, 5 cases | the rows of `ChatRepository.listMessages` |
| `health-panel`: checking, the status, unavailable | the state rows of `Chat` |
| `health-panel`: asks again when the user comes back | dropped with the behaviour (D2); the overdue read has its case |

- `authenticate-user.command.test.ts` and `root.component.test.ts` move to `scriptApi`.
- `root.layer.test.ts` reads `credentials`, which `scriptApi` does not keep: it declares its own double, being its one user, and `W/__tests__/testing/` goes.
- `api-client-events.service.test.ts` keeps its own client, as it tests that client.

### Examples

1. *A first question.* Given a recognised user on `/`; when they ask "Plan a weekend in Lisbon"; then `/chats/<id>` shows the question and "Thinking", and 2 s later the reply. Seam: Play over `Root`.
2. *The poll.* Given a chat whose last read failed; when 9,999 ms pass, no read; at 10,000 ms, one. Seam: `ListMessages.layerNoDeps`.
3. *The poll ends.* Given a read that ends in a user unknown; when 10 minutes pass and the tab is hidden and shown; then nothing more is read. Same seam.
4. *A refused ask.* Given a draft; when the api answers 429 `RunLimitReachedError`; then the draft stays, and "Your message was not sent. Too many of your messages wait for a reply." shows. Seam: Story, and Scene for the words.
5. *A lost cookie.* Given an open chat with a draft; when the ask gets a 401; then messages and draft stay, Send is off, and the notice asks to reload and stays. Seam: Play over `Root`.
6. *Leaving mid-send.* Given an ask with no answer yet; when the user goes elsewhere and Back; then the text is there with "Your message may have been sent.". Seam: Play over `Root`.
7. *The chat gone, read before.* Given two messages shown; when the next read says not found; then both stay with "Chat not found." under them and Send off. Seam: Scene.
8. *A recognition refused.* Given a page that opens; when the api refuses the call as invalid; then the state is `notRecognised`, not `cookieNotKept`. Seam: Story of `UserRecognitionLogic`.
9. *A lost ask beside an answered read.* Given a `POST` and a `GET` of one address lost; when the `GET` is answered; then the `POST` is still lost. Seam: the listener under `ApiClientEvents`.

### Assumed

- `[N:ai] Assumed:` what follows a return to the tab: nothing but an overdue read, or a fresh read of every chat (effect/ui's default). Units: `ListMessages`. Picked the first, for "reads nothing more" after a lost cookie. It drops the panel's "asks again when the user comes back".
- `[N:ai] Assumed:` one read after an ask refused with a 401, or none. One: `invalidates` runs after each ask, as a lost answer may have been taken, and that read is what turns the screen to `UserUnknown`. None costs a second way from the form to the chat.
- `[N:ai] Assumed:` a request the api refuses as invalid (400) says "Your message was not sent." alone, as `Invalid`: a 400 is an answer, so the message was not taken, and our own `MessageText` stops such a text before it is sent.
- `[N:ai] Assumed:` a limit's refusal with the time it renews, or without. Without, until L2: a time needs the reader's zone in `RootLayer`, a port no interface closes yet.
- `[N:ai] Assumed:` `message.view`, `thinking.component`, `reply.view` and `welcome.view` now, or in L2. L2: in plain text `messages.view.ts` draws each message in a few lines, and "Thinking" has no seconds yet.
- `[N:ai] Assumed:` the form's state tied to its chat by the page's `key: chatId`, or by a handler of changed props. The key: one renderer draws the logic today.
- `[N:ai] Assumed:` `AuthenticateUser` moves to the interface's own `IdentityUnknownError`, or stays on the kernel's. Stays: the kernel "stays as it is". Two classes carry one name until then.
- `[N:ai] Assumed:` a component between `Pages` and the recognition's screens now, or later. Later: the chat adds one element to a slot and one subscription.

No `[Q:ai]`.

### The items left to this lab

From the architecture lab, "for L3":
- A text past 20,000 ends as a `SchemaError`: taken in L1, stopped by `MessageText` before the send.
- Nothing logs an `ApiError`: left.
- Polls for good on an answer of another shape: L1, every 10 s by the owner's decision; no bound.
- A chat created after its user left `/` is named nowhere: left; Back says it may have been sent.
- "Try again" empties the form: gone, there is no such button.
- A child with no `fallback` draws nothing: taken in L1, fallbacks and a case.
- No test that a refusal leaves out the value sent: left, the api's.
- A text with a lone surrogate: left.
- The notice flips while one endpoint fails: done before, by PR 247's listener per request.
- A time needs the reader's zone: L2.
- One predicate of "lost": not needed; the chat tells failures by their tag.
- The home of the 20,000 bound: L1, the interface's own copy, tied to the contract by a case.
- An entry `/api/model`: not needed.
- `ApiClient.layer` built by hand in four test files: L1, T1.

From the web-identity lab, "to the chat's ticket":
- The cookie deleted while a page is open: taken in L1, `UserUnknownNotifier`.
- A query keeps its failure once the api is back: taken in L1, read again after 10 s.
- `Pages` holds the recognition's screens: left (Assumed).
- L5, registering again: dropped by the owner's decision.

New, for `Later`: the words "The server is not answering" sit in the web, not in `api-client/domain/`.

### Commits, one PR

Where marked **red**, the unit lands in two commits. The first holds signatures, bodies that die, and each case as `it.effect.fails` or `it.fails`. The second holds the bodies and makes the cases plain. `each` has no `fails` beside it in `@effect/vitest`, so a table is written with its bodies, or as single cases first.

Before the chat, tests alone, no behaviour changed:
1. `test`: the api's stand-in (T1), existing tests moved to it.
2. `test`: the missing proofs P1 to P4. The code they hold is right today, so none comes red; the message names the mutation that turned each one red.
3. `test`: `pages.component.test.ts` cut to its recognition and notice Plays, the panel's still over `GET /health`; the message holds the table above.

The chat:

4. `feat`: the chat's domain and `IdentityUnknownError`, with their tests and T2's models. **red** for `MessageText`, `MessageLength`, `hasActiveRun`.
5. `feat`: `ChatRepository`, with the api's fixtures. **red**
6. `feat`: `ListMessages`, `AskMessage`, `CreateChat`. **red** for the poll; the Commands' own claims are shown in 9.
7. `feat`: the four logics. **red**
8. `feat`: `kit/` changes, then the feature `chat`, its zone and its Scenes. **red** for the Scenes.
9. `feat`: routes, the chat's page, Home as the form, the lost user's notice; the chat's six Plays, and the others open the chat in place of the panel. **red** for the Plays.
10. `chore` (removal): the health module and panel, their tests and wiring.
11. `docs`: README, architecture, regression, the `CLAUDE.md` lines.

Reading order in each: model, its callers, their tests.

**Visible check:** `make app-start`; ask on `/`, land on `/chats/<id>`, see "Thinking", then the reply; ask again; reload. Then delete the cookie and ask: the notice stays and the text is kept. `make test-unit` for the rest.

**Unverified:**
- The draft ran on the tree before `main` was merged into it (957424a8, which changes tooling alone). There `tsc -b` had no error, `vitest --project unit` passed 598 of 598, and each mutation named above was run.
- `make check`, `make docs`, the e2e run and `make app-start` with the real api and the emulator: Docker does not run here. The browser run used a stand-in api that sets no cookie; its 401 was forced, not caused by a deleted cookie. It came before the last changes of words and of `refetchOnVisibility`.
- Cases with no `*` were not written. The commits were not made one by one, so that each is green alone is not shown; nor were the red ones tried.
- The new zone line was swapped in the draft, but no import was seen refused by it.
- `authenticate-user.command.test.ts`, `root.component.test.ts` and `root.layer.test.ts` were not moved in the draft.
- Safari, Firefox, a narrow screen, and what a screen reader says of the news, the notice and the change of page.
- Whether the api still takes a question whose call the browser dropped as its user left. The text "may have been sent" covers both.
- The history was seen restored within one tab only.
- The web's build and the server bundle with the chat in it. Its `memo` already lists `U/core/` (`runtime/apps/web.app.ts:32`, read).

### Notes

- `[N:ai]` Reviewed to L1.22: Intent, Hunt and Rules over L1.3 to L1.21, their fixes in L1.22. The Hunt
  found one bug that costs money: a held Enter asked again and again where the answer was lost, 20
  chats by one press of 1.2 s. One press asks once now.
- `[N:ai]` The Scenes of L1.16 were run red over dying views, but no commit shows it: L1.15 was
  refused by the hook and does not exist, as L1.17 says. L1.9's body claims a check that L1.10
  corrects.
- `[N:ai]` Departures from the Shape: `AskFormPolicy.buildRestored`, a rule with a table of its own;
  `Button` takes a `tone`; `CenteredPage` in `pages/`; toasts fit a narrow screen; two Plays more than
  six (a lost ask has the chat read at once; a replying chat takes a draft and no ask).
- `[N:ai]` `Loading` shows the spinner, where the table of states says a placeholder of messages: L2.
- `[N:ai]` Back to a form that lost its user brings it as `Idle`, so one more ask can go out and be
  refused: the history outlives a reload, after which the user is a new one and may ask.

- `[N:ai]` 2026-12-29, L1.24 on the owner's machine: `make check` passed, and S15, R14, R15 and F8 of
  `docs/knowledge/regression.md` held in Chrome with the real api, 2 asks billed.

## Knowledge

- `[D]` 2026-12-28 No retry of a request for now: a failure is said at once by the notice of PR 247.
  While a reply is being written the messages are read every 2 s, and 10 s after a failed read. The
  reads end on a chat not found and a user unknown.
- `[D]` 2026-12-28 The "API status" panel goes, with the health module of `ui/application` and of the
  web. `GET /health` of the api stays.
- `[D]` 2026-12-28 A guest whose cookie is lost while the page is open is not brought back. Any 401 is
  said by a notice that asks to reload the page and stays until it is closed, for every feature at
  once; the chat keeps its messages and the typed text, and sends and reads nothing more. The kernel
  stays as it is.
- `[D]` 2026-12-28 What a state shows where the page can choose it comes from the page, by slots.
- `[D]` 2026-12-28 The draft goes only once the api took the question. Back after leaving in the
  middle of a send returns the text with "Your message may have been sent".
- `[D]` 2026-12-28 Two steps, each a PR into `feat/chat-window`: the working chat, then its look.
- `[D]` 2026-12-28 The code of the UI is built test first too, seen in the commits, and its tests are
  held to how the backend's are written.
- `[D]` 2026-12-29 Inside one workspace of `apps/ui/` a part is imported by `#`: "if this under the
  same package (package json) then they should use '#'". The backend's workspaces
  follow later: `Later`.
- `[D]` 2026-12-29 The kit is `web-kit` of `ui/packages`: "move kit to packages. name it web-kit."
- `[D]` 2026-12-29 `feat/chat-window` stays the base for the rest of the chat.
- `[D]` 2026-12-29, the review of PR 257: "Add author?" of the message's model: `author` tells a
  message, not a tag of its class (L1.33).
- `[D]` 2026-12-29, the same review: "Why we create own copy of errors on ui? Should we use errors
  yielded from api client?" The copies go, `IdentityUnknownError`'s too, and the repository passes
  the client's errors on (L1.34). Then, "Is it good place to re-export? […] Or inside repository??":
  inside the repository, which takes the chat's errors from the contract, and the kernel names none
  of them (L1.35). The files and types of the steps above are as they were planned.
- `[D]` 2026-12-29, the same review: "What about factories like we have on backend? […] I assume we
  should have same quality of factories which we have backend application domains." The interface's
  messages are made by its own `MessageFactory` (L1.37). Then, "could effect simplify this chain?":
  the contract's `ApiMessage` is a tagged union, as `ApiRun` is, and the repository calls its
  `match` (L1.38).
- `[D]` 2026-12-29, the same review: "Could we make simple/minimalistic list query and extend it
  inside feature or page?" `ListMessages` only reads, and `ChatLogic` reads it again by a
  Subscription, as `ChatScreenPolicy.findNextRead` says (L1.39). This ends D2's "reads nothing
  more": the messages are read again as the tab is shown or back online, so a question asked in
  another tab shows. A hidden tab and an offline one go on reading while a reply is to come or the
  last read failed.
- `[D]` 2026-12-30 `apps/web/modules`: "Where we will hold DDD logic for specific to web logic, and
  feature will compose it for specific page/feature. […] web/modules should act same as we have on
  core and ui but specifically for web." and "modules is compositions of application/ui
  application/*". A module holds the web's pieces of one subject, a feature their use in one place
  (L1.57).

The states of the chat, as the owner agreed to them:

| `ChatScreen` | What shows | Send | Drawn by |
|---|---|---|---|
| `Loading` | a placeholder of messages | off | slot `loading` |
| `Ready` | the messages; under a question whose reply failed, "Reply failed. Ask again." | on | the chat |
| `Replying` | the messages and "Thinking" | off | the chat |
| `NotFound`, never read | "Chat not found" and a link to a new chat | no form | slot `notFound` |
| `NotFound`, read before | the messages, and the same line under them | off | slot `notFound` |
| `UserUnknown` | the messages; the notice asks for a reload | off | the chat |
| `Unavailable` | the messages read so far and "Checking again" | off | slot `unavailable` |

## Later

- A retry inside a request, the owner's to order: "a retry is not an error yet", so nothing is said
  until it gives up. `GET` alone, up to 3 more times at 1, 2 and 4 s with jitter, by
  `HttpClient.retryTransient` before `ApiClientEvents.publishTo` in `RootLayer`, never a `POST`. Tried
  on a scratch copy: a short failure stays unseen, and under a 503 that stays the notice comes at 7 s
  — `apps/ui/web/app/bootstrap/root.layer.ts` — open
- Two tabs opened at once in a new browser register two users, and a chat begun in the first is then
  out of reach — `apps/ui/headless/generic/identity/commands/recognise-identity.command.ts` — open
- "The server is not answering" sits in the web and says what happened, so it belongs to `api-client/domain/` — `apps/ui/web/pages/api-client-notifier.component.ts` — open
- That a 401 means a user unknown is said in the web; a second interface would want it in `generic/identity/logic/` — `apps/ui/web/pages/user-unknown-notifier.component.ts` — open
- A question sent twice where the api took it and its answer was lost on the way — L1 — open
- A draft is lost on a reload, also on the one the notice of a user unknown asks for; keeping it needs
  a store of the browser — `apps/ui/headless/core/chat/logic/ask-form.logic.ts` — open, left here
  by the owner on 2026-12-29
- At a width of 1100 px a notice covers the first question of a chat —
  `apps/ui/packages/web-kit/toasts.view.ts` — open, for `chat-waiting`
- No page has a title, so effect/ui's router announces the bare address to a screen reader —
  `apps/ui/web/pages/pages.route.ts` — open, for `home-look` and `chat-title`
- A reply that came or failed between a lost ask and the next read is drawn and not announced to a
  screen reader — `apps/ui/headless/core/chat/logic/chat-news.logic.ts` — open
- A text with a NUL turns Send off with no word why —
  `apps/ui/web/features/chat/ask-form.view.ts` — open
- The page's script is 528 kB, 183 kB gzipped, over the 500 kB Vite warns at; Markdown adds to it —
  `apps/ui/web/vite.config.ts` — open, for `reply-markdown`
- The backend's workspaces import another part of their own by the package's name, where `apps/ui/`
  takes `#`: a PR of its own now that `chat-pages` and `stuck-runs`, merged, no longer change the same
  files, and with it the line on imports of the root `CLAUDE.md` — `application/`, `packages/`,
  `kernel/` — open
- `ApiClientListener` reads `ApiClientEvents` by `Effect.map`, where `effect-generator-form` asks for a
  generator — `apps/ui/headless/generic/api-client/logic/api-client-listener.logic.ts` — open
