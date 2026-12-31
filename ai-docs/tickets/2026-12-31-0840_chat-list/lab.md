# The user's chats in the side panel

Flow: lab · Branch: `feat/chat-list` · Base: c48b2e3d of `main`

## Intent

`[N:ai]` Proposed from roadmap 45 and the owner's words, for the owner to rewrite:

The side panel lists the user's chats, newest first: the open one is marked, a reply under way or
failed is shown by a dot, a chat with no title yet has words in its place. Older chats load as the
user scrolls down. An empty list, a first load, a failed page and the end each look like what they are.

> `chat-list`: список чатов в боковой панели с подгрузкой при прокрутке. Оболочка и страницы в api
> для него уже готовы. (2026-12-31 08:11 UTC)

> with any change and features, TDD, DDD, we should start from application/ui/modules, like this
> module should be well tested and prepared for feature, have anything needed and flexible. Then we
> as with apps/api, workers just plugin into web, and add feature web related things. (2026-12-31)

> each ticket check with chrome (2026-12-29)

No-gos: no rename, delete or menu "more" of a row (`chat-actions`); no title over the messages
(`chat-title`); no messages by pages (`chat-history`, built at the same time in another branch); no
order by last activity; no change of the api, the workers or the tables.

## Context

Seeded from entry 45 of `ai-docs/roadmap.md` at c48b2e3d. How other products page chats was
researched in `chat-pages` (`ai-docs/tickets/2026-12-29-0705_chat-pages/lab.md`). `[A:ai]` below is
from three `researcher` runs of 2026-12-31; "run" was executed, "read" is code alone.

**Requirements** (read; `C/` is `application/core/modules/core/chat/`)
- `GET /chats?cursor=` answers `{ items, nextCursor }`, 50 a page, by `id` descending; the cursor is
  the next page's first id, inclusive (`C/controllers/user-chat-controller.ts:122-129`). A chat
  created between two pages shifts nothing and shows only once page 1 is read again; a deleted
  cursor still works.
- `ApiChat` holds `createdAt, id, title, updatedAt, userId, run`; `run` is the newest Run, null only
  for a chat stored empty, which the api never makes. `GET /chats/:chatId` answers the same or 404.
- The title is written by a worker from the first message, asked at the chat's creation: seconds as a
  rule, by about 5 minutes at the latest (three deliveries), and never where the model or the queue
  failed. No field tells "coming" from "never": the chat's age alone hints at it.
- A Run has no upper bound while active (a lost event leaves it until a Cancel). A new ask or a
  retry makes another Run the chat's; neither writes the chat's row.
- `application/ui` has no `UiChat` and calls neither `chats.list` nor `chats.get`; `ChatPolicy.isUntitled`
  and `RunPolicy.isActive` of the domain serve an interface's model too.

**Risks** (run, effect 4.2.2, Chromium 159 for the scroll)
- `Query.InfiniteService` answers `{ items, pages, more }`, `more` = `End | Available | Loading | Failed`.
  A failed next page keeps the pages and is not retried by itself; `$.loadMore` again retries it.
- An `invalidate` reads every held page again, one after another. After a failed refetch `more` says
  `End` though more pages exist: the arm of a failure must offer a retry itself.
- No `set`, and an `optimistic` patch re-reads all pages, so a new chat cannot be written into page 1.
  A second query of page 1 alone, invalidated by `CreateChat` and joined by id, costs one request.
- A query a row (`GET /chats/:chatId`, args `undefined` where nothing is awaited): 50 rows, 3 active,
  two lists mounted: 3 requests a tick. A row whose condition turns false falls back to the page's
  value; and a chat asked in after its page was read is not active in that page, so its row would
  never start by the page's word alone.
- `HtmlMount.OnScreen` gives a value once and ignores `rootMargin` in a nested scroller. A mark drawn
  only while `more` is `Available` goes on loading until the box overflows, then waits for the
  scroll; one that overlaps the last rows fires early.

**Constraints** (run in copies of the tree)
- `[A:ai]` corrected by the Design pass (run): form C with `refetchOnVisibility: false`,
  `refetchOnConnectivity: false` and `staleTime: 'Infinity'` repeats no failed `POST`, keeps each reader's
  own `fallback` for a defect, and all 41 cases of the root and the layout pass. It is the recommended one.
- One recognition for the gate and the list has three forms, each one `POST /identity`: A, a provider
  hosted on the root (a defect takes the root down, no fallback); B, the same provider drawn in the
  root's view around the layout (a defect shows the root's fallback in place of panel and page); C, a
  query (a hidden and shown tab repeats a failed `POST` unasked). In A and B `{ server: false }` is
  not needed, as `init`'s Commands never run on the server.
- The list drawn beside the page and in the drawer with keys `panel` and `drawer`: one `GET /chats`.
  `SideDrawer`'s types refuse a child with requirements today (`side-drawer.view.ts:12`).
- Unmounted under 5 minutes (a rail, another page) the list comes back filled, then is read again.
- The panel has no box that scrolls (`side-panel.view.ts:52`); the drawer's popup scrolls whole.
- `GET /chats` breaks 7 to 22 of `Root`'s 35 cases; one shared scenario of the panel's answers, 0.

**Open:** what stands in place of a title, and for how long it is asked for; how a defect of the
recognition is said; how a new chat and a new Run reach the list.

## Fit

`C/` is `application/ui/modules/core/chat/`. Nothing changes in `api/`, `application/core/`, the
workers, the tables or `runtime/`. The two cuts draw no unit apart.

- **Module `chat` of `application/ui`** (`C/`): `domain/chat/chat.model.ts` `UiChat`, `UiChatPage`
  (neighbour `C/domain/message/message.model.ts:5`); `domain/chat/chat-read-policy.ts`
  (`domain/core/chat/chat/chat-policy.ts:29`); `infra/chat.repository.ts` `get`, `list` (itself);
  `queries/get-chat.query.ts` (`C/queries/list-messages.query.ts:10`); `queries/list-chats.query.ts`
  (first of its kind, searched: `InfiniteService`); `invalidates` of both Commands
  (`ask-message.command.ts:22`); `presentation/chat-list-presentation.logic.ts`
  (`chat-presentation.logic.ts:14`), `chat-row-presentation.logic.ts` (`chat-news.logic.ts:20`),
  `chat-list-text.ts` (`chat-text.ts:13`).
- **`web-kit`:** `RowLink` gets a current look by `aria-[current=page]:` (`row-link.view.ts:4`);
  `StatusDot`, with a name (`apps/web/features/chat/elements/chat-message/chat-message.view.ts:42`);
  `Skeleton` (first of its kind, searched: `skeleton|shimmer`); the types of `SideDrawer` take a
  child with requirements (`side-drawer.view.ts:12`).
- **The recognition** becomes a query of `application/ui/modules/generic/identity` (neighbour
  `C/queries/list-messages.query.ts:10`), read by the gate, as today through `IdentityRecognition`, and by
  the list: form C of Context.
- **`apps/web/features/chat-list/elements/{chat-list,chat-row}`**, new (neighbour
  `features/identity`), with its line in `package.json` and its zone in `bunfig.toml`.
- **`apps/web/pages/layout`:** the list in a box that scrolls, in the panel and in the drawer, New chat
  outside it; `PagesLayout` starts to read its `path`, for the current row.
- **`apps/web/CLAUDE.md`** and the doc of `PagesLayout`: "nothing in it but its slot calls the api".

## Options

| Size | Steps | Gains | Costs |
|---|---|---|---|
| Minimal | L1 without `GetChat` and its policy, L2, L3 | about a third less in L1 (estimate), no poll | the dot stays lit after the reply ended and a new chat untitled until the list is read again |
| **Medium**, recommended | L1, L2, L3 | a row with something still to come reads itself | per awaited chat one `GET /chats/:id` each 2 s, shared by panel and drawer; per ask or create one `GET /chats` a held page (run) |
| Full | medium and L4: a virtual list, groups by date, arrow keys, a kept scroll | | behaviours nobody asked for |

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | The module knows the user's chats: pages, one chat kept fresh, what a list and a row show · `bun --bun vitest run --project unit application/ui/modules/core/chat` | minimal | build | in progress |
| L2 | One recognition for the gate and what stands beside it, no other behaviour changed · `Root`'s tests, one `POST /identity` | minimal | build | in progress |
| L3 | The list in the panel and in the drawer · `Root`'s tests, and Chrome: scroll, ask, reply, fail, a phone's width | minimal | build | in progress |

Resume: L1, L2 and L3 are built and reviewed; their PRs are open as drafts. Next: Chrome on the real api, then
`close L1`, `close L2`, `close L3` on the owner's word. Reread `.claude/skills/lab/SKILL.md`, then `step.md`,
`review.md`, `branches.md`.

## L1 — The module knows the user's chats

Examples (seams under `C/__tests__/`):
- Given two pages, When the next is loaded, Then both pages' chats stand in order and there is no
  more. `queries/list-chats.query.test.ts`
- Given a cursor, or none, When the list is asked, Then the request has `?cursor=<id>`, or no search.
  `queries/list-chats.query.test.ts`
- Given a chat whose Run is `started`, When 1999 ms pass, Then it was read once, at 2000 ms twice;
  after an api not reached, 9999 and 10 000 ms. `queries/get-chat.query.test.ts`
- Given a completed titled chat, one not found, or a user unknown, When a minute passes, Then no
  second read. Same file.
- Given a replied chat with no title, When read at 299 999 ms of its age, Then it is awaited, at 5
  minutes not. `domain/chat/chat-read-policy.test.ts`
- Given a screen with the list and a chat, When an ask is taken, or its answer lost, Then the
  list is read again. `commands/ask-message.command.test.ts`
- Given the same screen, When a chat is created, Then the list is read again.
  `commands/create-chat.command.test.ts`
- Given chats read and a next page that failed, When shown, Then the chats stay and `older` is
  `failed`; where the user is unknown, `UserUnknown`. `presentation/chat-list-presentation.logic.test.ts`
- Given a page that holds a chat untitled and its own later read titled, When its row is built, Then
  the title is the later one, also after a further read failed.
  `presentation/chat-row-presentation.logic.test.ts`
- Given a list read after the chat's own read, When its row is built, Then an own read that follows it is
  asked for; after a 404 or a 401 of the own read the row has no mark. `queries/get-chat.query.test.ts`
- Given no title, or each `ChatRowReply`, When named, Then the words below.
  `presentation/chat-list-text.test.ts`

### Shape

Built, and redrawn as the code stands at L1.15, over `UiHttpApi`.

**Already there:** both endpoints and their errors; `Chat`, `ChatPolicy.isUntitled`,
`RunPolicy.isActive` of `@app-template/domain/chat`; `ApiCodec.decodeOne`; the words "The assistant is
replying" and "Reply failed" (`C/presentation/chat-text.ts:3,9`).

**Decisions:**
1. `[Q1]` The rule `paged-list-is-not-polled` asks for a query of its own for the newest records. Here
   they are page 1 of `ListChats`, read again through `invalidates`. Proposed detail of the rule:
   records that this user's own Commands alone add are kept fresh so. Cost: a chat made in another tab
   shows only when the list is next read, and an ask or a create reads each held page again.
2. `[Q2]`, for L2: the recognition becomes a query of `application/ui/modules`, which today's line of
   that folder's `CLAUDE.md` names as a Command.
3. For L3: the line of `apps/web/CLAUDE.md` that nothing in the layout calls the api but its slot.
4. `query-result-drawn-in-every-outcome`: a row whose own read failed keeps its last known mark; the
   web's notice tells of a lost api, nothing tells of an answer that did not decode.
5. First of its kind: `ListChats`, a `Query.InfiniteService`.
6. Data model: `UiChat`, a view of the domain's chat; nothing stored.
7. The rule "a title may still come" and its limit are `ChatPolicy`'s, in `domain/`, compared with the
   queue's settings by a test in `application/core`. The lambda's one minute less is written again there.
8. No case of a kind never deferred.

**Rows**

| Unit | Does | Lost without it |
|---|---|---|
| `UiChat` | what a screen shows of a chat | nothing to list |
| `ChatPolicy.isTitleAwaited`, `maxTitleWait`, in `domain/` | whether a title may still come | a chat never titled is read for ever |
| `ChatReadPolicy` | whether a later read may tell more, and the two waits | every row polls, or none |
| `ListChats` | pages, the newest first | no older chats |
| `GetChat` | one chat, read again while awaited | a dot or a missing title never changes |
| `CreateChat.invalidates` | names `ListChats` | a new chat is not listed |
| `AskMessage.invalidates` | adds `ListChats`, and `GetChat` whole | an ask in an old chat shows no dot, or none where the list is not read again |
| `ChatListPresentationPolicy.findReadAt` | when the list was read, the key of the own reads | an older word can win |
| `ChatListPresentation`, its policy | the list's states | each interface decides them again |
| `ChatRowPresentationPolicy` | the chat's own read over the page it follows | a stale page wins |
| `ChatListText` | the words | words in a view |

```ts
// domain/chat/chat.model.ts
UiChat = Chat.json.mapFields(({ createdAt, id, title }) => ({ createdAt, id,
  run: Schema.OptionFromNullOr(Schema.Struct({ status: RunStatus })), title }))
// domain/core/chat/chat/chat-policy.ts, of the root's domain
maxTitleWait = Duration.minutes(5)
ChatPolicy.isTitleAwaited: (chat: Pick<Chat, 'createdAt' | 'title'>, now: DateTime.Utc) => boolean
// domain/chat/chat-read-policy.ts: an active newest Run, or a title still to come
ChatReadPolicy.isChangeAwaited: (chat: Omit<UiChat, 'id'>, now: DateTime.Utc) => boolean
changeWait, failedReadWait: two exported constants    // 2 s and 10 s, read by `findNextRead` too
// queries
ListChats: UiHttpApi.InfiniteService of `chats.list`, staleTime '1 minute'
GetChat: UiHttpApi.QueryService of `chats.get`, args { chatId, after: DateTimeUtc }, staleTime 0, refetchInterval 2 s
  while awaited, 10 s after a failed read, undefined once ended, on ChatNotFoundError and IdentityUnknownError
// commands
CreateChat.invalidates: () => [ListChats]
AskMessage.invalidates: ({ chatId }) => [ListMessages.entry({ chatId }), ListChats, GetChat]
// presentation
OlderChats = Schema.Literals(['available', 'failed', 'loading', 'none'])
ChatListPresentation = Empty | Loading | Ready { chats, older } | Unavailable { chats, retrying }
  | UserUnknown { chats }
ChatListPresentationPolicy.findReadAt: (result) => Option<DateTime.Utc>
ChatListPresentationPolicy.build: (result: AsyncResult<{ items, more }, typeof ListChats.error.Type>) => ChatListPresentation
ChatRowReply = Schema.Literals(['failed', 'none', 'replying'])
ChatRowPresentationPolicy.build: (chat: UiChat, own: AsyncResult<UiChat, typeof GetChat.error.Type>) => { reply, title }
ChatListText: loading 'Loading your chats…', empty 'No chats yet', start 'Your first question starts one.',
  unavailable 'Your chats could not be read.', olderUnavailable 'Older chats could not be read.',
  broken 'The chat list broke.', buildTitle(title), buildReply(reply)
```

**Five states of the list:** loading `Loading`; empty `Empty`; error `Unavailable`, which keeps the
rows read before, or `UserUnknown`; partial `Ready` with `older` `available`, `loading` or `failed`;
ideal `Ready` with `older` `none`.

**Where it meets `chat-history`:** the `invalidates` of `AskMessage`, its test and the shared fixtures.
Whichever merges second keeps both entries.

**Assumed:**
- `[N:ai] Assumed:` `open` How long is the list fresh? 0 or 1 minute (`ListChats`). Pick 1 minute.
- `[N:ai] Assumed:` `decided` An awaited chat is read each 2 s, after a failed read in 10 s, as an open
  chat is; one home, `ChatReadPolicy` (`one-source-per-fact`).
- `[N:ai] Assumed:` `decided` This host's clock tells a chat's age, as the api does not change.
- `[N:ai] Assumed:` `decided` One wording for a title still to come and one that never comes.
- `[N:ai] Assumed:` `decided` The dot is named by `ChatText`'s "The assistant is replying"; the design
  says "Reply in work".

**Questions**, with Decisions 1 and 2:
- `[Q3:ai]` What stands in place of a missing title, and how long is one asked for? "Untitled chat", and
  until the chat is 5 minutes old, recommended: it appears by itself, at up to about 150 small reads
  where none ever comes (149 in a run).

### Notes

- `[D:ai]` 2026-12-31: Q1, Q2 and Q3 go by the recommendation, and the size is medium, until the owner
  answers: the project's coordinator (a Claude session) asked not to wait, as each is easy to undo. The
  edits of a rule and of a `CLAUDE.md` are commits of their own, so that each reverts alone.
- `[N:ai]` The plan's Rules and Design passes ran on 2026-12-31; each finding is applied above. Shown by a
  run: the first draft's row kept the older of its two reads.
- `[N:ai]` L1.2 to L1.6 built. `ChatPolicy.maxTitleWait` is a static, not an exported constant.
- `[N:ai]` Redrawn after the build's Hunt: a chat's own read is keyed by the read of the page it follows
  (`after`, the page's `readAt`), in place of a join by the later `readAt` and of both Commands naming
  `GetChat`. Shown by the Hunt's probe: when a list's older "started" lands after the own "completed",
  the dot stayed lit 30 minutes later, as the ended poll was never started again. Keyed so, each read
  of the page that still awaits something starts an own read that begins after it, so the own read is
  the later one by construction. Cost: one `GET /chats/:id` per awaited chat at each read of its page.
- `[N:ai]` Declined, its end: the two `onDefect` arms without a case, as a fetcher's defect is never in a
  result (`query-result-drawn-in-every-outcome`), and the arm is there for the type alone.
- `[N:ai]` Design and Outside did not run on the build: its departures are the place of one constant and
  one exported type. `review all` at the close runs them.
- `[N:ai]` Reviewed to L1.6; its fix pass, L1.8 and L1.9, by a Hunt of its own.
- `[D]` 2026-12-31 09:22 UTC, the owner's "yes" in the project's chat to the coordinator's proposal: the
  module `chat` of `application/ui` stands on `UiHttpApi` of Effect 4.2.3, with no `ChatRepository`;
  `ListChats` a `UiHttpApi.InfiniteService`, `GetChat` a `UiHttpApi.QueryService`, the Commands
  `UiHttpApi.CommandService`; a result's `timestamp` in place of `readAt`. Another thread builds the bump
  and the move of what `main` holds; the two queries and the `invalidates` that name them are this lab's.
  L1 is reworked over it: `ChatRepository`, `UiChatPage`, `readAt` are gone (L1.12, L1.13).
- `[N:ai]` L1.14, shown by a probe of the Hunt: an ask whose refetch of the list fails left the chat's ended
  own read as it was, so a live Run had no dot; after a 401 of the own read the row still said "replying".
- `[N:ai]` `after` is the list result's `timestamp`: a refetch that lands moves it, a further page and a failed
  refetch do not (run on 4.2.3). The library calls it display-only (`Query.ts:4359`); one case of `ListChats`
  guards it.
- `[N:ai]` Reviewed to L1.15 by a Hunt over the rework: no bug to fix, two narrow cases in `Later`.

## L2 — One recognition for the gate and what stands beside it

Examples:
- Given a recognised user, When the query is read again, Then no second `POST /identity`.
  `application/ui/modules/generic/identity/__tests__/queries/recognise-identity.query.test.ts`
- Given a failed `POST` and someone still reading, When the tab is hidden and shown, or the network
  drops and is back, Then nothing is asked. Same file.
- Given the gate and a neighbour that waits for the user, When the first `POST` fails and "Try again" is
  pressed, Then both are drawn, after `POST, POST, GET`. `identity-gate.component.test.ts`
- Given a failed answer being asked again, When drawn, Then the spinner stands, not the alert.
  `identity-recognition.component.test.ts`
- Given a recognition broken by a bug, When "Try again" is pressed, Then the page is drawn, by one more
  `POST`. `apps/web/__tests__/app/root/root.component.test.ts`
- Given a page left and opened again from history, When drawn, Then the spinner stands and the user is
  asked for anew. Same file.

### Shape

The draft that compiles and passes: `/mnt/project-files/chat-list/L2-draft.patch`, 12 files.

**Already there:** the match of each error to its slot, the texts, "Try again", the notice of a later 401
(`ApiFailure`). The library gives a query with `server: false` for "reads with side effects"
(`repos/effect/packages/effect/src/ui/Query.ts:444`).

**Decisions:**
1. The recognition becomes a query (L1's Decision 2). It follows the strict
   clause of `interface-work-by-its-lifetime` (data a view shows is a query) at the cost of the form one
   (one act is a Command). Cost: one
   query writes. Two lines of `application/ui/modules/CLAUDE.md` say so, a commit of their own.
2. `staleTime: '5 minutes'`, the cache's idle time, not `'Infinity'`, so `stale-time-counts-every-writer`
   stands as it is: a reader that joins never asks again, and with no reader left either value asks anew
   after 5 minutes (run by the plan's Rules pass, 49 cases).
3. `IdentityRecognition` and `IdentityGate` stay two: a defect fails the component that holds the query,
   so a parent draws its words and button (run).
4. The four slots stay, by the owner's `[D]` of 2026-12-28 in `web-identity`; departs from a form clause
   of `interface-piece-is-the-plainest-that-holds-it`.
5. No first of its kind, no data model, no case of a kind never deferred.

| Unit | Neighbour | Does | Lost without it |
|---|---|---|---|
| `RecogniseIdentity`, `queries/recognise-identity.query.ts`, in place of the Command | `C/queries/list-messages.query.ts:11` | `POST`, then `GET /identity`, once for all readers | two readers send two `POST`s |
| its `server: false` | the library's doc, `Query.ts:444` | no call as the server renders, whoever provides it | a guest registered per render |
| its `refetchOn…: false`, twice | none | no repeat by itself | a shown tab repeats a failed `POST` |
| `IdentityRecognition` | itself | reads the query, draws a slot | – |
| its `waiting` arm | none | the spinner during another try | the old alert stays |
| `IdentityGate`, `AskAgain` | itself; `web-kit/elements/copy-button/copy-button.logic.ts:29` | one press: a new key and an `invalidate` | see below |
| `answerBroken`, test support | `answerDown`, same file | a defect a case can script | no case of a retry after a defect |

```ts
class RecogniseIdentity extends Query.Service<RecogniseIdentity>()('…/queries/RecogniseIdentity', {
  error: Schema.Union([ApiError, IdentityUnknownError]), success: Schema.Void,
  server: false, staleTime: '5 minutes', refetchOnVisibility: false, refetchOnConnectivity: false })
// IdentityRecognition: message Schema.Never, model {}, restore: false, slots as today
queries: { recognition: { args: () => ({}), query: RecogniseIdentity } }
// IdentityGate: slots, texts and Model as today
const AskAgain = Command.make('AskAgain', {}, () => RecogniseIdentity.invalidate())
ClickedTryAgain: ($) => $.evolve({ attempt: Num.increment }).run(AskAgain.make().pipe(Command.asNoop))
```

"Try again" is one act for both failures (run): a new key alone asks nothing after a typed failure with
two readers; an `invalidate` alone asks nothing after a defect; both send one `POST` in every case.

**For L3, nothing built:** the list reads `RecogniseIdentity` in its `queries` with
`restore: false` (without it Back restores the old success and the page is drawn before the new `POST`
answers: run), and its own query's args
are `{}` once the user is known. L3.7 has both read one `IdentityPresentation`.

**States:** loading or another try: the spinner. Error: "The app could not load…" with "Try again", or
blocked cookies with no button. Defect: the first, by the gate's `fallback`. Ideal: the page. No empty
or partial state.

**Rejected:** the Command under a provider that shares its state: a defect takes the panel with the page.

**Assumed:**
- `[N:ai] Assumed:` `AskAgain` stands beside the gate, not as a `Command.Service` of the module.
- `[N:ai] Assumed:` The cases of the tab and the network are at the query, not at `Root`.

**Visible check:** `bun --bun vitest run --project unit application/ui/modules/generic/identity
apps/web/__tests__/app apps/web/__tests__/features/identity apps/web/__tests__/modules/generic/identity`;
then Chrome: one `POST /identity` at the opening, the alert with the api stopped, none more on a tab
switch, the page on "Try again" with the api back.

### Notes

- `[N:ai]` The plan's Rules and Design passes ran on 2026-12-31; each finding is applied above.
- `[N:ai]` Reviewed to L2.7. L2.5 and L2.6 settle its two notes: the gate's test stands beside its source, the
  line of `application/ui/modules/CLAUDE.md` retells no option.

## L3 — The list in the panel and in the drawer

Examples (`W/` is `apps/web/__tests__/`; `list` is
`W/features/chat-list/components/chat-list/chat-list.component.test.ts`, `root` is
`W/app/root/root.component.test.ts`):
- Given a user not known yet, or asked for by another try, When the list is drawn, Then it loads and asks
  for no chats; Given one not recognised, Then it says nothing. `list`, and no early `GET /chats` in `root`
- Given a recognition broken by a bug, When the gate's "Try again" is pressed, Then the page and the list
  are drawn, by one more `POST`. `root`
- Given no chats, Then "No chats yet"; given two, Then two links, the open one with
  `aria-current="page"`. `list`
- Given a chat whose reply is to come, When its own read says it came, Then the dot goes; When a later
  read of the list says another is to come, Then it is back; Given a failed one, Then "Reply failed". `list`
- Given older chats, When the strip is on screen, and not before, Then the next page is read. `list`
- Given the first page still loading, Then both regions that say a failure stand, with no text. `list`
- Given a page that failed, Then it is said under the last row; When "Try again" is pressed, Then it is
  read and the last row read before it has the focus. `list`
- Given a failed refetch, Then "Your chats could not be read." stands over the rows, which stay; When
  pressed, Then the list is read anew and its box has the focus. `list`
- Given rows read, When the api knows the user no more, Then the rows stay and the list says nothing. `list`
- Given a list broken by a bug, Then "The chat list broke. Reload the page." beside the page. `root`
- Given a rail, Then no list; an open panel, Then one. `W/pages/layout/pages-layout.component.test.ts`
- Given a phone's drawer, When the open chat's own row is pressed, Then it closes. `root`
- Given the panel and the drawer, Then one `POST /identity` and one `GET /chats`. `root`
- Given a question on the home page, Then its chat is listed, current and marked, until its reply. `root`
- Given either address on the server, Then no call of the api. `root`

### Shape

The draft that compiles and passes: `/mnt/project-files/chat-list/L3-draft.patch`, 23 files over L2.3;
298 unit tests of `apps/web` and `application/ui`, and Chromium over a stand-in api
(`/mnt/project-files/chat-list/shots/`).

**Already there:** every state, rule and word of the list (L1); the recognition as a query (L2);
`RowLink`, `Overline`, `Spinner`, `Button`; the drawer's close on a changed `path`.

**Decisions:**
1. The layout draws the gate around its slot, in place of the root, and the list beside it. The gate emits
   `AskedAgain`, the layout counts it in `attempt` and keys the list by it (`try-again-fits-what-failed`): one
   event, one field. Rejected: through the root, which adds a prop of the layout; a typed error in place of the
   defect, which hides a bug. The line of `apps/web/CLAUDE.md` that nothing in the layout but its slot calls the
   api changes in the layout's commit.
2. A feature, not a module's component: its rows are links the route union prints, and a module imports
   nothing of `pages/`. `ChatRow` takes a ready `href`, so it is the module's element.
3. One `queryMany` of the list, not a row component: the row stays an element of plain values, and the
   list maps. Its types refuse `dropPrevious`, whose effect holds without it, as a new `after` is a new key
   (a case shows it). Cost: each own answer draws the whole list again; and a phone reads the list and follows
   its active chats though its drawer was never opened, as the panel is hidden by CSS alone (run: one
   `GET /chats`, then the active chat each 2 s).
4. Where the recognition failed the list draws nothing, by an arm of its own: the gate says it, and its
   "Try again" brings both back (run: two `POST`s in all).
5. A failure is said where its user is: of the whole list over the rows, of older chats under the last. Both
   regions are drawn in every state but Decision 4's, each one node (run: the same nodes from the load to
   the rows, and from the rows through a failure and its retry).
6. First of its kind: `LoadMore`, `Skeleton`, `ChatList` over an `InfiniteService`. No data model; no case
   of a kind never deferred.

| Unit | Neighbour | Does | Lost without it |
|---|---|---|---|
| `web-kit` `StatusDot` | `apps/web/modules/core/chat/elements/message/message.view.ts:54`, which now calls it | a state as a named dot | the look twice |
| `web-kit` `Skeleton` | first of its kind, searched: `skeleton\|shimmer` | a line to come | a bare panel while loading |
| `web-kit` `LoadStatus` | `Spinner`, which it draws | how a read goes: spinner, or failure and its button; always in the flow, its own room around it | the same three parts over the rows and under them |
| `web-kit` `LoadMore` | first of its kind, searched: `OnScreen\|loadMore` | the strip, over a `LoadStatus` | no older chats |
| `RowLink(h, { current, href })` | itself | writes `aria-current`, and the bar by it | the open chat unmarked |
| `SideDrawer`, one type | itself | takes a child with requirements | does not compile |
| tokens `shadow-accent-glow`, `animate-breathe` | `shadow-danger-glow`, `animate-spin` | the dot's glow and pulse | a still dot |
| `ChatRow`, `modules/core/chat/elements/chat-row/` | `message.view.ts:46` | one chat as a link | no rows |
| `ChatList`, `features/chat-list/components/chat-list/` | first of its kind, searched: `InfiniteService`; its form `features/chat/components/chat/chat.component.ts:37` | the queries, the states, the focus | no list |
| its fragments `Rows`, `Shown` | first of their kind, searched: `\.fragment(` | the rows; a state between its two regions | one view of five states |
| `IdentityPresentation`, its policy, in `application/ui/modules/generic/identity/presentation/` | `C/presentation/chat-list-presentation.logic.ts:51` | what the recognition shows, one match for the gate and the list | matched twice |
| `@app-template/ui/identity/testing` | `@app-template/ui/chat/testing` | the answers of a known user | built in two files |
| `ReadChatsAgain`, same file | `identity-gate.component.ts:12` | reads the list anew | a failed list stays failed |
| `IdentityGate`, the event `AskedAgain` | itself | tells the layout of another try | the list stays broken beside the page |
| `PagesLayout`, `attempt` and the gate | itself; the gate's own `attempt` | draws the gate, and the list by a new key | the same |
| `Chats`, private to `pages/layout/side-panel.view.ts` | `NewChatRow`, same file | the heading and the one box that scrolls, over the list it is handed | New chat scrolls away |
| the zone of `features/chat-list` in `bunfig.toml`, the line of `apps/web/package.json` | those of `features/chat` | refuses an import of another feature; `#features/chat-list` | a feature may import the gate |
| `scriptPage`, in `root` | `knownUser`, same file | answers the panel, leaves its calls out of `calls` | each new request of the panel edits 7 to 22 cases |

The zone's probe (run): a `.component.ts` in `features/chat-list` with
`import { IdentityGate } from '#features/identity'` is refused by `bun lint`, `import/no-restricted-paths`,
"a feature imports no other feature"; without the zone it passes.

```ts
// web-kit
StatusDot(h, { label: Option<string>, tone: 'accent' | 'danger' })
Skeleton(h)                                        // its caller gives the width
LoadStatus(h, { onRetry: M, state: 'failed' | 'loading' | 'quiet', texts })
LoadMore(h, { onReach: M, onRetry: M, state: 'end' | 'failed' | 'idle' | 'loading',
  texts: { failed: string, loading: string, retry: string } })
// modules/core/chat
ChatRow(h, { current: boolean, href: string, reply: ChatRowReply, title: string })   // returns the link
// features/chat-list
ChatListEvent = UiSchema.TaggedEnum({ PickedChat: {} })
ChatListMessage = ClickedChat | ClickedReadAgain | ClickedReadOlder | ReachedOlder
ReadChatsAgain = Command.make('ReadChatsAgain', {}, () => ListChats.invalidate())
ChatListDef: props { path: string }, model {}, restore: false, queries: {
  chats: { query: ListChats, args: IdentityPresentation `Known` ? {} : undefined },
  own: { queryMany: GetChat, args: each chat isChangeAwaited(chat, after), { after: findReadAt(chats), chatId } },
  recognition: { query: RecogniseIdentity, args: () => ({}) } }
Rows = ChatListDef.fragment((h, chats) => …)       // repos/effect/packages/effect/src/ui/Component.ts:3000
Shown = ChatListDef.fragment((h, presentation) => [LoadStatus, the state, LoadMore])
view: IdentityPresentation.match(…)                // a failure: nothing; another try: Loading; a group "Your chats"
IdentityPresentation = ApiFailed | Known | Loading | UserUnknown    // application/ui/modules/generic/identity
// features/identity
IdentityGateEvent = UiSchema.TaggedEnum({ AskedAgain: {} })
// pages/layout
PagesLayoutModel = { attempt: Int, drawerOpen, sidePanelOpen }
ChatList(h, { key: `${'drawer' | 'panel'} ${attempt}`, fallback, onEmit: PickedChat closes the drawer })
SidePanel(h, drawer, { chats: C, onToggle, open })              // C extends View.Content<M, unknown>
SidePanelDrawer(h, drawer, { chats: C, onNewChat })
```

**Five states:** loading, five skeleton rows under one status, "Loading your chats…", which the server's
HTML holds too; empty, two lines of words; error, `Unavailable` over the rows it keeps, with "Try again",
`UserUnknown` with the rows kept and the web's notice, a defect as "The chat list broke. Reload the page.";
partial, a strip over the last 320 px drawn only at `idle`, a spinner, or the failure with its button, under
the last row; ideal, nothing under the rows.

**The focus** when a button goes as its work starts: after an older page to the last chat read, after the
whole list to its box (a case each, and both run in Chromium).

**Where it meets `chat-history`:** the names `state`, `texts`, `onReach`, `onRetry` and the four states of
`LoadMore`; no `page`, as the strip is drawn anew after each page; no `retrying`, `lost` or side; `end` is its
own. `LoadStatus` serves it too.

**Assumed:**
- `[N:ai] Assumed:` A list broken by a bug of its own says "Reload the page." and has no button.
- `[N:ai] Assumed:` After a defect of the recognition a drawer opened before the gate's "Try again" asks for
  the user by itself, as a defect is kept in no cache: one more `POST /identity` (run, on a phone).
- `[N:ai] Assumed:` A failure of the whole list is not said to a user scrolled down, but by the web's notice.
- `[N:ai] Assumed:` The whole title of a cut row is the link's `title`, not a `Tooltip` a row.
- `[N:ai] Assumed:` The heading "Chats" stands over the list, outside the box that scrolls.
- `[N:ai] Assumed:` The open chat's row far down is not scrolled to.
- `[N:ai] Assumed:` A plain list, not the kit's `NavigationLinks`.
- `[N:ai] Assumed:` One pulse, 1.6 s, for the dot and the skeleton; the design has two.
- `[N:ai] Assumed:` The empty list is words alone, without the design's stack of sheets.

**Commits:** the kit's pieces; `root`'s `scriptPage`, no behaviour changed; the row, the list, its zone, the
gate's event, the layout with its `CLAUDE.md` line, and all cases.

**Visible check:** `bun --bun vitest run --project unit apps/web`; then Chrome under `make app-start`: scroll
past 50 chats, ask, see the dot go and the title come, stop the api and press "Try again", a phone's width.

### Notes

- `[N:ai]` The plan's Rules and Design passes ran on 2026-12-31 over the first draft; each finding is applied
  above. Declined: a name of `OlderChats` as `LoadMore` has it, as the module's words follow no piece of the
  kit; the current row's bar kept inside its link, a choice of look.
- `[N:ai]` Built as L3.3 to L3.5, beside the Shape one row of `ai-docs/knowledge/architecture.md`. Its Intent,
  Hunt and Rules passes: L3.7 and L3.8 settle them. Shown in Chrome by the Hunt: as a refetch failed, the rows
  of a scrolled list jumped 72 px and a click opened another chat; they now stay (444 px before and after).
  At the very top they still move down for the message, as nothing stands above to scroll by.
- `[N:ai]` The redraws above are of L3.6 to L3.8. Design and Outside have not read them, nor the gate's move into
  the layout as built: `review all` does.
- `[N:ai]` Reviewed to L3.5.

## Knowledge

## Later

- A Run stuck active is polled every 2 s without end: no field tells a stuck Run — `GetChat` — open
- A chat deleted elsewhere keeps its row until the pages are read again — `ListChats` — open
- After an ask, a user scrolled far down has every held page read again — `AskMessage` — open
- For the open chat under reply `ListMessages` and `GetChat` both poll — `GetChat` — open
- This host's clock off by minutes hides or prolongs the wait for a title — `ChatReadPolicy` — open
- The design's drawing for an empty list — L3 — open
- A title that waited in the queue can come after the 5 minutes, unseen until the list is read again —
  `ChatPolicy.maxTitleWait` — open
- The kit's `NavigationLinks` in place of a plain list, which brings arrow keys — L3's Shape — open
- `chat-history` builds a `LoadMore` of `web-kit` too; the first on `main` keeps its piece — L3 — open
- The one minute a Lambda ends before its visibility is a literal twice —
  `runtime/templates/lambda-worker.template.ts:64`, `chat.queues.test.ts:9` — open
- A Ctrl or Cmd click on a row of the drawer closes it too, as New chat does — `side-panel.view.ts` — open
- A failed first read said while the tab is hidden is read by itself, its button goes and the focus falls to the
  body — `ChatList` — open
- A list whose first page said "ended" while its further pages were still being read: a Run asked elsewhere in
  that time has no mark until the next read — `GetChat` — open
- An older list that lands after the own read, whose next own read fails: the row falls back to the list's word
  until a read succeeds — `ChatRowPresentationPolicy` — open
- Where the recognition failed a phone's drawer shows "Chats" over nothing, and covers the gate that says why —
  `ChatList` — open
- `RecogniseIdentity` alone still takes `ApiError`; its errors could be read from the endpoint — open
