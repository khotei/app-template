# Chats and messages by pages

Flow: lab · Branch: `feat/chat-pages` · Base: 8fe14eeb of `feat/chat-window`, which its PR goes into

## Intent

`[N:ai]` Proposed from the owner's words, for the owner to rewrite:

`GET /chats` answers a user's chats in parts, newest first, so a sidebar can load more as one
scrolls. No chat is lost or repeated when chats are added or deleted between two parts. The same
shape will serve a chat's messages.

> look how others solve this issues of pagination for chats and messages. How scrolling work, what is
> the best shape for pagination from api to database.

> Yes, run in parallel.

> yes, also each ticket check with chrome

No-gos: no screen or sidebar; no paging of messages; no order by last activity; no `limit`
parameter; no total; no newer direction (`after`, `around`); no search.

## Context

Three `researcher`s, 2026-12-29. What they ran is named; the rest is read from sources.

- `[A:ai]` **What recurs elsewhere:** a cursor, newest first, `limit + 1` rows to learn whether more
  exist, `null` or `has_more` at the end, no total: Slack `conversations.history`, OpenAI
  conversation items, Anthropic's lists, Stripe; of the open chats LibreChat (25 a page) and Vercel's
  chatbot (20). Open WebUI, HF chat-ui and LobeHub page chats by offset.
- `[A:ai]` **Messages** are read whole by LibreChat, Vercel, HF; Open WebUI holds them whole and draws
  the last 8, more on scroll up; LobeHub pages them, backward from the newest, by `{createdAt, id}`.
- `[A:ai]` **Bugs they had:** no unique second sort key, so one chat on two pages (Open WebUI #22387);
  a cursor from the extra row read, used as an exclusive bound, so a row skipped at each page
  (LibreChat #11242); a cursor whose chat was deleted fails the page (Vercel, read in its code);
  microseconds of `timestamptz` lost in a `Date`, so rows leak between pages (LobeHub); messages read
  oldest first with a limit, so a long chat loses its newest (LobeHub #17313).
- `[A:ai]` **Order:** by last activity in LibreChat, Open WebUI, HF and LobeHub; by creation in
  Vercel's, and here. `updatedAt` is no activity here: an ask writes no chat row.
- `[A:ai]` **Database,** a run on Postgres 18.7, 100k chats of one user, a page of 31 with the nested
  Run, at row 90,000: the whole list 590 ms, offset 33 ms, `(createdAt, id)` as an OR alone 13 ms,
  the same with `createdAt <=` beside it 0.28 ms, `id` alone over `(user_id, id)` under 0.3 ms.
  Offset repeated a row after an insert and skipped one after a delete; the keysets did neither.
- `[A:ai]` **An id bound needs an id order:** `id` and `createdAt` are two reads of the clock, apart in
  about 130 of 200,000 chats, and under today's `createdAt, id` order an `id` bound lost a row.
- `[A:ai]` **The web:** `Query.InfiniteService` takes a page and one line that reads its next cursor,
  appends only, drops a repeat by its key, and refetches every page it holds, so a cursor may not
  expire. Older rows put above moved the view by 0 px in Chromium in a `column-reverse` list; a plain
  column jumped by their whole height at its top. Safari was not run.
- `[A:ai]` **The breaking step** is array to object; a `limit` or a newer direction can follow
  without one. On `feat/chat-window-L1` nothing reads `GET /chats`, and the whole list of messages is
  polled, oldest first, so messages by pages change the api and the web together.

## Fit

- `kernel/data/chat/chat.table.ts`: the unique key turned to `(userId, id)`,
  `chats_user_id_created_at_index` gone, `init` regenerated; neighbour: the same file.
- `EntityOrder.latestById`, a new static; neighbour: `kernel/data/data-entity-order.ts:4`.
- `ChatsWhere.id` takes a `WhereValue`; neighbour: `RunsWhere`, `run.repository.ts`.
- `UserChatController.listChats` takes a cursor and answers a page; neighbour: its other reads.
- `ApiChatPage`, the endpoint `list`, `ChatHandler.list`; neighbour: `ApiChat`,
  `chat-api.model.ts:22`.

## Options

| Size | Map rows | Gains | Costs and risks | To `Later` |
|---|---|---|---|---|
| Minimal (recommended) | L1: `GET /chats` by pages | The page both lists need, in one module | An array becomes an object; nothing deployed reads it | messages, last activity, `limit` |
| Medium | L1; L2: `GET /chats/:chatId/messages` the same way | Both lists alike | The web polls that whole list, so api and web change together: the ticket `chat-history` | last activity, `limit` |
| Full | L1; L2; L3: chats by last activity | The order most chat apps use | A column, an index, a chat write in the ask and the reply, which `stuck-runs` is changing, a composite bound in `Where.encode` | `limit` |

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | `GET /chats` by pages · 120 seeded chats read page by page from the web's page in Chrome: `50 50 20`, 120 distinct | minimal | build | done |

Closed: the one step is built on this branch, whose PR 259 goes into `feat/chat-window`.

## L1 — `GET /chats` by pages

### Output

`GET /chats?cursor=<id>` answers `{ items, nextCursor }`: 50 chats at most, the newest first by their
id, and the id of the chat past the page, null after the last. `UserChatController.listChats` reads 51
rows from the cursor on, that chat included, over the key `(user_id, id)` of `chats`. A cursor whose
chat was deleted, or is another user's, starts at its place; one of no shape is a 400.

Seen on the owner's Mac on 2026-12-29: `make check`, 578 unit and 152 e2e tests; in Chrome 159, by
`fetch` from the web's page, 120 seeded chats as `50 50 20` in order, and `50 50 19` with the cursor's
chat deleted after the first page.

## Knowledge

- `[D]` 2026-12-29: PR 259 is merged into `feat/chat-window` ("ok merge it").
- `[D]` 2026-12-29: chats are listed by creation, the newest first, and the code starts by this plan
  (minimal). An order by last activity is a ticket of its own, after `stuck-runs`.

## Later

- Messages by pages, the same shape — in the roadmap's `chat-history`, with what it must settle
- The sidebar that scrolls — in the roadmap's `chat-list`
- Chats by last activity — L1's question — roadmap Later
- The planner's walk of the primary key — L1's review — roadmap Later
- A `limit` parameter — L1 — dropped: nothing asks for one, and it can be added with no break
- An unknown parameter is ignored — L1's review — dropped: as every endpoint does, and the typed
  client cannot send one
