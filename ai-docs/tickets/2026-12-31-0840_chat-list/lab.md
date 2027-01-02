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
| L1 | The module knows the user's chats: pages, one chat kept fresh, what a list and a row show · `bun --bun vitest run --project unit application/ui/modules/core/chat` | minimal | build | done |
| L2 | One recognition for the gate and what stands beside it, no other behaviour changed · `Root`'s tests, one `POST /identity` | minimal | build | done |
| L3 | The list in the panel and in the drawer · `Root`'s tests, and Chrome: scroll, ask, reply, fail, a phone's width | minimal | build | done |

Closed: the three steps are merged into this branch by PRs 289, 290 and 292, `review all` ran over the whole
of it, and its fixes are L0.5 and L0.6. The branch's PR goes into `main` on the owner's word.

## L1 — The module knows the user's chats

### Output

The module `chat` of `application/ui` reads the user's chats by pages (`ListChats`) and one chat by itself
(`GetChat`). A chat is read by itself every 2 s while its reply is under way or its title, for 5 minutes at
most, is still to come; `ChatReadPolicy` holds that rule, and `ChatListPresentationPolicy.findOwnReads` says
which chats of a list it takes. A create or an ask has the list read again. What a list and a row show stand
in `ChatListPresentation` and `ChatRowPresentationPolicy`, the words in `ChatListText`.

## L2 — One recognition for the gate and what stands beside it

### Output

`RecogniseIdentity` is a query, which every reader shares by one `POST /identity`, and which nothing repeats
but "Try again" and a page opened anew after 5 minutes. `IdentityPresentation` says what it shows, once for
the gate and the list.

## L3 — The list in the panel and in the drawer

### Output

The side panel and a phone's drawer list the chats, the newest first: the open one marked, a dot for a reply
under way or failed, "Untitled chat" where a title is missing. Older chats are read as the end comes near.
Each failure is said where it stands, with "Try again", and no row moves under the pointer for it. The layout
draws the gate, so that another try after a bug draws the lists anew too.

Seen on the owner's Mac on 2026-12-31, in Chrome on the real api with no worker, a reply and a title written
into the database by hand: a new chat listed in 83 ms; the dot gone and the title there 1.9 s after; 61 chats
by two `GET /chats`, none twice; the api stopped, then "Try again" for the whole list and for an older page;
a phone's drawer closed by any row; one `POST /identity` a try. Not seen: a worker's own reply, an ask sent
while the api is down, Safari, Firefox, a real phone, a screen reader.

## Knowledge

- `[D]` 2026-12-31 09:22 UTC: the module `chat` stands on `UiHttpApi`, with no `ChatRepository` ("yes").
- `[D]` 2026-12-31 11:49 UTC: the three steps merge into this branch, and its PR opens into `main`, which
  changes only on a word of its own (the owner's pick on a card).
- `[N:ai]` Built on the recommendation, asked of the owner and not answered: every held page is read
  again after a create or an ask, with its detail in the rule `paged-list-is-not-polled`; the recognition is
  a query, though it writes; "Untitled chat", and 5 minutes of waiting for a title.
- `[N:ai]` Effect UI 4.2.3, by runs: an infinite query's `timestamp` moves at a read from the first page on,
  not at a further page nor at a failed read; `HtmlMount.OnScreen` ignores its `rootMargin` in a box that
  scrolls; a box that goes between `absolute` and the flow in such a box loses Chrome's scroll anchoring.

## Later

- What the ask form keeps is lost on the way back by a link — `review all` — roadmap Later
- An ask in an ended chat whose list read then fails has no dot — `review all` — roadmap Later
- A page left while its `POST` is out has the list read before the write lands — `review all` — roadmap Later
- "Reply received" said of a reply that landed while the user was in another chat — `review all` — roadmap Later
- An answer of a chat's own read that does not decode is said nowhere — `review all` — roadmap Later
- The rule on an empty live region against `LoadStatus` — `review all` — roadmap Later
- A Run stuck active is polled without end — L1 — roadmap Later
- A clock off by minutes, and a title later than 5 minutes — L1 — roadmap Later
- Where the recognition failed the drawer shows "Chats" over nothing — L3 — roadmap Later
- A failure of the whole list is out of sight of a user scrolled down — L3 — roadmap Later
- The design's drawing for an empty list, and arrow keys by the kit's `NavigationLinks` — L3 — roadmap Later
- The one minute a Lambda ends before its visibility, a literal twice — L1 — roadmap Later
- `RecogniseIdentity` alone still takes `ApiError` — L2 — roadmap Later
- `GetChat` needs the time of a list, which `chat-title` may not have — `review all` — in the roadmap's `chat-title`
- The strip of `LoadMore` stands at the bottom alone — `review all` — in the roadmap's `chat-history`
- A chat deleted elsewhere keeps its row until the list is read again — L1 — in the roadmap's `chat-actions`
- Every held page is read again after an ask; `ListMessages` and `GetChat` both poll the open chat under
  reply — L1 — dropped: requests alone, and `chat-history` changes the second
- A Run asked elsewhere between two pages' reads, and an older list that lands after an own read whose next
  one fails — L1 — dropped: narrow, and the next read mends both
- A failed first read repeated by a shown tab takes the focus — L3 — dropped: narrow
- A Ctrl or Cmd click on a row closes the drawer — L3 — dropped: as New chat does
- The end of the list draws nothing — `review all` — dropped: a list that ends shows its end by itself
- A row's missing mark as an `Option`, "the user is known" as one function — `review all` — dropped: neither
  takes a case away
