# A chat's messages by pages

Flow: lab · Branch: `feat/chat-history` · Base: 0dd2e3f8 of `main`

## Intent

`[N:ai]` Proposed from the owner's words, for the owner to rewrite:

A long chat opens at once at its end. Older messages load as one scrolls up, and the text under the
eyes stays in place. A question shows as soon as it is taken, and its reply comes as today. A page that
failed says so and can be asked for again. The part that loads at a list's edge is one piece other lists
can use.

> `chat-history`: сообщения чата страницами, с ленивой подгрузкой вверх. (2026-12-31)

> Pagination for the list of chats AND for messages, with lazy loading as one scrolls (2026-12-29, as
> the project's memory retells it)

> look how others solve this issues of pagination for chats and messages. How scrolling work, what is
> the best shape for pagination from api to database. (2026-12-29)

> create flexible effect ui elements easy to support extend maintain build different compositions of ui
> and logic (2026-12-31)

> each ticket check with chrome (2026-12-29)

No-gos: no `VirtualList`; no Retry of a failed reply, no Cancel button; no reply shown as it is written;
no way back to the end and no new look of the waiting states (`chat-waiting`); no search, no jump to a
message, no `limit` parameter, no total; no list of chats (`chat-list`).

## Context

The entry [`chat-history`](https://github.com/khotei/app-template/blob/0dd2e3f8/ai-docs/roadmap.md#48-chat-history)
of the roadmap, and the owner's words of 2026-12-31: "`chat-history`: сообщения чата страницами, с
ленивой подгрузкой вверх." The page's shape is settled by the lab `chat-pages`
(`2026-12-29-0705_chat-pages/lab.md`). Three `researcher`s, 2026-12-31; "run" was executed, "read" was
not.

**The api and the database**

- `[A:ai]` Messages are read in two places: `UserChatController.listMessages`, whole, and
  `ChatContextReader`, bounded by the id under `createdAt, id` order (read).
- `[A:ai]` Order by the id alone is sound. Ids made by one process rise strictly, 100,000 of them in one
  millisecond too (run). It is worse in one case, the api's clock stepping back between two asks' ids
  while the worker's does not: a reply stands above its question. It is better in one, a step back
  between two asks of one process, whose questions today's order swaps. For the model's context it is
  safer: today a bound by the id under another order can drop a kept message or send one twice (read).
- `[A:ai]` One `unique (chat_id, id)` serves the page, the cascade and both foreign keys of `runs`, in
  place of `messages_chat_id_created_at_index` and `messages_id_chat_id_unique`: the newest page of a
  5,000-message chat 4.0 ms → 0.5 ms (run, Postgres 18.7, 205,000 messages).
- `[A:ai]` The test "reads the chat's messages in creation order, not id order" guards a convention
  chosen when ids ended in random bits; no bug stands behind it (read).
- `[A:ai]` 50 messages are 2.1 MB when every question and reply has the greatest length, 6.03 MB in the
  worst case computed, against the 6 MB a Function URL of Lambda answers at most, as Alchemy's code
  states it; 30 are 3.6 MB (computed from a run). Today's whole read has no bound.
- `[A:ai]` The `init` migration is regenerated, so a local stage needs `make reset` once. `chat-list`
  changes no table by its entry (read).
- `[A:ai]` An active Run stands in the newest page, but for the race `stuck-runs` left open. The Runs
  of older pages change no more (read).

**The web**

- `[A:ai]` `Query.InfiniteService` holds pages under one entry; `$.loadMore` adds one, a second call
  under way sends nothing, a repeat is dropped by its key, a page that failed leaves the rest and
  `more: Failed` (run). It has no `set`.
- `[A:ai]` A refetch, by `invalidate`, focus or online, reads every held page again and keeps their
  count, so new messages push the oldest held ones out: `[10 9 8 | 7 6 5]` with two new became
  `[12 11 10 | 9 8 7]` (run). To one reading at the top, that takes the text away.
- `[A:ai]` After a refetch that failed the pages stay, but `more` says `End` until a read succeeds (run).
- `[A:ai]` An optimistic patch is lost once the next read fails; a question kept in a plain query beside
  the pages, written by the Command's `writes`, is not (run).
- `[A:ai]` A Run polled by a plain query with `refetchInterval` goes on through failures and stops at
  `completed`, and the reply is then read by its id (run). The web's message drops the Run's `id` and
  `assistantMessageId`, which the api sends (read).
- `[A:ai]` Chromium 159, 50 messages put above in the real frame's CSS: the text moves by 0 px, in the
  middle and at the very top. But a row of 1 px or more that stays above them becomes the browser's
  anchor and throws the reader 7696 px up; `overflow-anchor: none` on that row ends it (run). So would
  `ChatNewsLine` once its parent is `relative`.
- `[A:ai]` `rootMargin` of `HtmlMount.OnScreen` does nothing inside the frame's scroller; a strip with a
  height of its own, or a message some places below the top, loads early (run).
- `[A:ai]` A first page shorter than the window: the edge says `true` once and loading stops. Keyed by
  the count of pages, the edge spoke for each page and the window filled (run).
- `[A:ai]` Safari and Firefox are not run: this container has neither. By the specifications a prepend
  needs no anchoring in a reversed box (read). A page that measures it by itself is
  `/mnt/project-files/chat-history/scroll-probe.html`. In Safari before 27, which has no anchoring, one
  who scrolled up is moved by a reply that comes, today too (read).

## Fit

A chat is two reads. `ListMessages` is the newest page, a plain query read again as today, joined to
what it held. `ListOlderMessages` is a `Query.InfiniteService` from that page's cursor down, never read
again. `paged-list-is-not-polled` asks for this split.

**Across the layers**

- Key of `messages`: `unique (chat_id, id)` in place of `messages_chat_id_created_at_index` and
  `messages_id_chat_id_unique`; `init` regenerated. Neighbour `chat.table.ts:36`; changes
  `message.table.ts:40,42`. A data-model row.
- `EntityOrder.earliestById`; neighbour `latestById`, `data-entity-order.ts:7`. `ChatContextReader.read`
  takes it: `chat-context-reader.ts:35`, its test `:69`.
- `MessageRepository.select` takes a `limit`; neighbour `ChatsSelectOptions`, `chat.repository.ts:36`.
- `UserChatController.listMessages(where, cursor: Message['id'] | undefined)` answers
  `{ items, nextCursor }`, newest first; the chat is still read first. Neighbour `listChats`,
  `user-chat-controller.ts:119`. `messagesPageSize = 30` stands beside `chatsPageSize`. The cut into page
  and cursor, then used twice, is one unexported function there. The cursor is required, as a caller
  that forgets an optional one compiles and gets the newest page for ever (run); `listChats` keeps
  `cursor?` (`Later`).
- `ApiMessagePage`, the endpoint's `query: { cursor }`, `ChatHandler.listMessages`; neighbours
  `chat-api.model.ts:30`, `chat.http.ts:50`. The body turns from an array into an object: a page left
  open across a deploy fails to decode until a reload.
- Tests: `user-chat-controller.test.ts:195-205`, with cases of 30 and 31 messages;
  `chat.handler.test.ts:396-415`; `message.repository.e2e.ts:177` turns to "by id, whatever their times";
  `chat.e2e.ts:75,146,194`. Doc: `ai-docs/regression.md:109,112`.

**Through `application/ui/modules/core/chat`**

- `UiMessagePage` `{ items, nextCursor }`, newest first; neighbour `UiMessage`, `message.model.ts:22`.
- `MessagePage`, a static group in `message.util.ts`; neighbour `MessageLength`, `:11`. Its arguments are
  one value in time order, the older first. `add(held, messages)`: the messages, then the held ones they
  lack, under the held cursor. `extend(held, newest)`: `add` where the last item of `newest` is held,
  else `newest` alone.
- `ChatRepository.listMessages({ chatId, cursor: MessageId | undefined })` answers the page; changes
  `chat.repository.ts:73`.
- `ListMessages`: `staleTime: 0`; its fetcher extends the value it holds, by `peek`; changes
  `list-messages.query.ts:10`.
- `ListOlderMessages`: args `{ chatId, cursor }`, `staleTime: 'Infinity'`. First of its kind, searched:
  `InfiniteService`; example `repos/effect/packages/effect/src/ui/Query.ts:1080`. Who writes an older
  message: its text, nobody; a delete of the chat elsewhere, told by the newest page's next read; its
  Run, which has ended, but for an active one hidden behind a later one (the roadmap's From
  `stuck-runs`), whose end is not shown there until a reload.
- `AskMessage`: `success` is the page. It calls `add` where the held page lacks the question, as a read
  that ended meanwhile may hold it, its reply too. `writes` and `invalidates` as today.
- `ChatPresentation`: each case holds `messages`, oldest first, turned round here once, and `nextCursor`.
  Its cases, `findNextRead` and `ChatNewsPolicy` stay.
- `OlderMessagesPresentation`, a union, and `OlderMessagesPresentationPolicy.build(result)`: Idle, Loading,
  Failed, NotFound, UserUnknown, Ended. `Failed` comes from a first page's `Failure` and from a later
  page's `more: Failed`, a test each. Neighbour `chat-presentation.logic.ts:14,25`. Its texts join
  `ChatText`.

**The web**

- `LoadMore`, a view of `web-kit`. First of its kind, searched: `OnScreen|LoadMore`.

  ```ts
  LoadMore<M>(h: Html.H<M>, options: {
    state: 'idle' | 'loading' | 'failed' | 'retrying' | 'lost' // lost: failed, no button
    page: number // the pages held: a new count makes the edge speak again
    texts: { failed: string; loading: string; retry: string }
    onReach: M
    onRetry: M
  })
  ```

  One row with `overflow-anchor: none` holds it all: the strip one window high, the spinner, a
  `role="status"` there before its words, the button. While `retrying` the button is off and keeps the
  focus. `chat-list` would add one option, the side the strip stands on.
- `OlderMessages`, a component in `features/chat/elements/older-messages/`; neighbour
  `chat.component.ts:37`. Model `asked: 'never' | 'reached' | 'retried'`, `restore: false`, its root
  `contents`. `Chat` draws it above its own list while there is a cursor, with `key` = the cursor and a
  `fallback`. A test: a changed cursor leaves none of the old ones on screen. In the chat's `NotFound` and
  `UserUnknown` the messages stay and no edge is drawn.
- The two lists are named: "Older messages" and "Newest messages".

**Seen in runs** (effect 4.2.2; Chrome 159, plain CSS, not the real page)

- A question outlives a failed next read, and focus sends one request.
- With the key, a new cursor clears the old pages at once; without it they stay above a gap.
- The strip loads about 650 px early. Four pages came one at a time and moved the text 0 px. A first page
  of 4 filled the window.
- A root of `OlderMessages` with a box of its own threw the reader 14,831 px; `contents`, 0 px.
- `extend` joined on the cursor in place of the last item kept a question `queued` for ever, its form
  closed; on the last item no such question is held.

**Assumed**, as the Rules pass tagged them; two it tagged `decided` are left out of the questions

- `[N:ai] Assumed:` (against the entry's Scope) what the infinite query holds: (1) the older pages alone;
  (2) all pages, plus a query of asked questions, a Run query, a one-message query and their merge. Pick
  1. **Departs from "`ListMessages` becomes a `Query.InfiniteService`"**; no rule.
- `[N:ai] Assumed:` (against the entry's Scope) what the wait reads every 2 s: (1) the newest page, at
  most 30 messages, the whole chat today; (2) the Run, one small record, then the page once, by three
  more units. Pick 1. **Departs from "The wait for a reply reads the Run, then the one reply"**; no rule.
- `[N:ai] Assumed:` (open) page size: the 50 of `chats`, or 30. Pick 30: at worst 50 pass the 6 MB a
  Function URL answers, 30 are 3.6 MB.
- `[N:ai] Assumed:` (open) where older messages are drawn: in `Chat`, one list; or in a component of
  their own, two lists. Pick its own: not drawn again at each read of 2 s.
- `[N:ai] Assumed:` (decided, "lazy loading as one scrolls") the first older page loads at the edge, not
  with the chat.
- `[N:ai] Assumed:` (decided, `application/ui/CLAUDE.md` on dead code) `LoadMore` is made by the branch
  that reaches `main` first; the second drops its copy at its merge forward.

## Options

Two sizes: nothing between them is worth a row. Recommended: minimal.

| | Minimal | Full |
|---|---|---|
| Map | L1 to L3 | L1 to L5 |
| Gains | All that was asked | A lighter wait; no lost place after a long absence |
| Costs | The wait reads up to 30 messages every 2 s | Three more units; a loop of reads that needs a limit |
| Risks | Safari and Firefox not run; `chat-list` makes `LoadMore` too | The same, and two queries that must agree on when a reply came |

| Step | Goal, and how to see it |
|---|---|
| L1 | `GET /chats/:chatId/messages` by pages · a seeded chat of 70 reads `30 30 10` in Chrome. The web's `ChatRepository` turns the page's items round, so on the lab's branch the web shows the newest 30 until L3 |
| L2 | The module of `application/ui`, tested, no screen · its unit tests; in Chrome a chat of 30 grows past 30 as one asks |
| L3 | The web plugs it in · in Chrome: scroll up a long chat, a failed page and its button, a short first page |
| L4, full | The wait by the Run · in Chrome's network tab one small read every 2 s, then one page |
| L5, full | A gap filled down to the held page · 40 messages from another tab, and one who scrolled up keeps their place |

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | `GET /chats/:chatId/messages` by pages · visible: a seeded chat of 70 reads `30 30 10` in Chrome. On the lab's branch alone the web shows the newest 30 until L3 | minimal | build | in progress |
| L2 | The module of `application/ui`, no screen · visible: its unit tests; in Chrome a chat of 30 grows past 30 as one asks | minimal | build | in progress |
| L3 | The web plugs it in · visible in Chrome: scroll up a long chat, a failed page and its button, a short first page | minimal | build | todo |
| L4 | The wait by the Run · visible in Chrome's network tab: one small read every 2 s, then one page | right | build | todo |
| L5 | A gap filled down to the held page · visible in Chrome: 40 messages from another tab, and one who scrolled up keeps their place | hard | build | todo |

Resume: L2, built and reviewed; its check in Chrome and its push wait. L1 is built, reviewed and merged with `main` (L1.8); its e2e on that merge, its push and
its PR wait for the owner's word. Reread `.claude/skills/lab/SKILL.md`, `step.md`, `branches.md`, `review.md`.

## L1 — `GET /chats/:chatId/messages` by pages

### Shape

Drawn from a trial of the whole step in a copy of the tree: `make typecheck`, `bun lint`,
`make migration-check` and `make test-unit` (846 passed) were green; the e2e cases were type-checked, not
run.

`Already there:` the page's form `{ items, nextCursor }` with an inclusive cursor, `EntityOrder.latestById`,
and `MessagesWhere.id` as a range (`message.repository.ts:22`).

`Decisions:`

1. No rule is departed from; no row is first of its kind.
2. Data-model row: the key of `messages` turns to `(chat_id, id)`. `init` is regenerated, so each local
   stage needs `make reset` once, which deletes its data.
3. The endpoint's body turns from an array into an object. No deployed environment is known to hold it. A
   page left open across a deploy fails to decode until a reload.
4. `Assumed:` lines: four, below.

| Unit | Change | Neighbour |
|---|---|---|
| `kernel/data/chat/message.table.ts:40,42` | `unique('messages_chat_id_id_unique')` in place of the index and `messages_id_chat_id_unique` | `chat.table.ts:36` |
| `kernel/data/migrations/<time>_init/` | regenerated: the folder deleted, then `make migration NAME=init` | `ai-docs/knowledge/database.md` › Migrations |
| `EntityOrder.earliestById` | new static | `latestById`, `data-entity-order.ts:7` |
| `ChatContextReader.read` | orders by `earliestById` | its own `:35` |
| `SelectOptionsOf` | takes the optional `limit` three repositories add by hand; `messages.select` stays as written, its inner `read` takes the partial one, `ChatsSelectOptions` becomes the partial one | its own `relations.ts:31` |
| `messagesPageSize`, `cutPage` | unexported, at the top of `user-chat-controller.ts` | `chatsPageSize`, `:30` |
| `UserChatController.listMessages` | a page, with a required cursor | `listChats`, `:119` |
| `ApiMessagePage`; endpoint `listMessages` | the page; `query` | `chat-api.model.ts:30`; `chat.http.ts:50` |
| `ChatHandler.listMessages` | hands on `query.cursor` | `list`, `chat.handler.ts:60` |
| ui `ChatRepository.listMessages` | the page's items, turned round | its own `:73` |

```ts
// message.table.ts; the foreign keys of `runs` stay as written
unique('messages_chat_id_id_unique').on(table.chatId, table.id)

// data-entity-order.ts
static readonly earliestById = { id: 'asc' } as const

// relations.ts; a limit with no order does not compile where a repository's read is given options
export type SelectOptionsOf<Name extends keyof typeof relations> = Types.Simplify<{
  readonly limit?: number
  readonly orderBy: DBQueryConfigRelationsOrderBy<(typeof relations)[Name], typeof relations>
}>
// chat.repository.ts
export type ChatsSelectOptions = Partial<SelectOptionsOf<'chats'>>

// user-chat-controller.ts
const messagesPageSize = 30
/** The page of `size` that `found`, read one past it, holds, and the id the next page starts at. */
const cutPage = <A extends { readonly id: string }>(found: ReadonlyArray<A>, size: number) => {
  const [items, rest] = Arr.splitAt(found, size)
  return { items, nextCursor: Option.map(Arr.head(rest), ({ id }): A['id'] => id) }
}
readonly listMessages: (
  where: UserChatWhere,
  cursor: Message['id'] | undefined,
) => Effect.Effect<
  {
    readonly items: ReadonlyArray<Message>
    readonly nextCursor: Option.Option<Message['id']>
  },
  ChatNotFoundError
>

// chat-api.model.ts
export const ApiMessagePage = Schema.Struct({
  items: Schema.Array(ApiMessage),
  nextCursor: Schema.OptionFromNullOr(MessageId),
}).annotate({ identifier: 'ApiMessagePage' })

// chat.http.ts, `listMessages`
query: { cursor: Schema.optionalKey(MessageId) },
success: ApiMessagePage,

// the ui's chat.repository.ts: the method's type, `ListMessages` and `AskMessage` stay until L2
listMessages: Effect.fn('ChatRepository.listMessages')(
  ({ chatId }) => chats.listMessages({ params: { chatId }, query: {} }),
  Effect.flatMap(({ items }) => ApiCodec.decodeMany(UiMessage)(Arr.reverse(items))),
),
```

The chat is still read before its messages. The read is `{ limit: messagesPageSize + 1, orderBy:
EntityOrder.latestById }`, the cursor `id: { to: cursor }`. One fixture is added to
`chat-api.test-fixture.ts`: `apiMessagePage(items, nextCursor = null)`, whose cursor L2 needs.

| Cursor | Answer | Test |
|---|---|---|
| Of another chat | from its place on, this chat's own messages alone | `message.repository.e2e.ts`, new |
| Of a deleted message | none exists alone: a message goes only with its chat, then 404 `ChatNotFoundError` | `chat.handler.test.ts:639`, as it stands |
| Of no shape | 400 `RequestInvalidError` naming `cursor`, no service asked | `chat.handler.test.ts:518`, over both paths |

**Tests and docs**

- `message.repository.e2e.ts:177`, the pinned case, becomes "reads the chat's messages by id, whatever
  their times": the first asked carries the later time; `latestById` answers the newer id first and
  `earliestById` the older, which alone holds the order of the model's context. Its claim, creation order
  over id order, is dropped on purpose. The file's other reads (`:169,239,261`) take
  `earliestById`.
- The same file, new: "reads at most the limit back from an id, its message included, from another chat's
  id the chat's own messages alone", whole rows compared; neighbour `chat.repository.e2e.ts:197-216`.
- `user-chat-controller.test.ts:195`: with and without a cursor, `limit: 31`; new, 30 and 31 found.
- `chat-context-reader.test.ts:58,69`: `earliestById`, the case's name too. `chat.handler.test.ts:396`: with
  and without a cursor, the whole body compared as `GET /chats` does.
- `chat.e2e.ts:75,146,194`: `query: {}`, `.items`, newest first. `chat.repository.test.ts:66` of the ui and
  `root.component.test.ts:65,66,554`: `apiMessagePage(…)`.
- `ai-docs/regression.md` S3 (`:109`) and S6 (`:112`): messages under `items`, newest first.

`Examples:`

- *A page is cut by the id.* Given 31 messages, when the first page is asked, then it holds the newest 30
  and `nextCursor` is the oldest's id; given 30, `nextCursor` is none · `UserChatController.listMessages`,
  unit. Given a message asked first but stamped later, then the id decides · `MessageRepository.select`,
  e2e.
- *A cursor reaches only its own chat.* Given a cursor that names another chat's message, then only this
  chat's messages from that place on come · `MessageRepository.select`, e2e. Given `?cursor=abc`, then 400 ·
  the handler over HTTP, unit.
- *The web shows the newest page, oldest first.* Given a page of a reply and its question, then the
  question stands first · the ui's `ChatRepository.listMessages`, unit.

**Assumed**

- `[N:ai] Assumed:` how the page is cut in two methods: `splitAt` written in each, or one unexported
  `cutPage` in the file (touches `listChats`' last two lines). Pick `cutPage`.
- `[N:ai] Assumed:` where the order is turned round until L2: in `ListMessages`, or in the ui's
  `ChatRepository`. Pick the repository: `ListMessages` and its doc then change once, in L2.
- `[N:ai] Assumed:` how the contract's two pages are declared: one builder over an item and an id, or two
  structs. Pick two, each naming itself.
- `[N:ai] Assumed:` the commits: one, or two. Pick two: **Read a chat's messages by id** (the table, the
  regenerated `init`, `earliestById`, the context's read, `listMessages` still whole by `earliestById`, the
  tests and docs of the order); **Answer a chat's messages by pages** (the rest).

**Visible check.** On a stage this lab creates itself, in a worktree of its own, so no reset is needed (a
stage that applied the old `init` is reset on the owner's word alone); after `make app-start`, the web opened once so the api knows the
browser's user: `seed-chat.sql` of this folder makes that user a chat of 70; its page's console then reads
every page by `fetch` and prints `30 30 10 70 true`, the sizes, the distinct ids, and whether they fall strictly.

### Notes

- `[N:ai]` Reviewed to L1.5: Intent, Rules and Hunt, no bug found. Hunt ran, in a copy, the repositories'
  e2e cases and `e2e/system/api/chat.e2e.ts` on Postgres 18.4 with a stub of SQS: green, but for the S3
  cases, which had no S3. Chats of 1 to 70 messages walked by `nextCursor` gave each message once. L1.6
  settles the rest.
- `[N:ai]` The bound of 3.6 MB for 30 messages holds for questions; a reply is held by the model's
  `max_tokens`, not by a length, so it is an estimate for a page with replies.

- `[N:ai]` L1.8 merges `main` forward, and with it `ChatRepository` is gone: the Shape's last row and its
  tests hold no longer. `ListMessages` asks with an empty `query` and holds the api's page, `AskMessage` puts
  the question on top of that page, and `ChatPresentationPolicy.build` turns the items round. Each has its
  case in the module's tests.
- `[N:ai]` The code of L1 starts on the coordinator's word (2026-12-31, 09:18 UTC), before the owner's own
  answer on this Shape: a choice easy to change, on a branch. `make reset` stays the owner's.
- `[N:ai]` The Shape was read by the Rules and Design passes; each finding is in it. With `earliestById`
  ordered by time every drafted test stayed green (run), so the order of the context has its own read
  now; a `limit` with no order compiled (run), so the kernel's type holds both.

## L2 — a chat's messages held by pages in the module

### Shape

Drawn from a trial of the whole step in a copy of the tree. `make typecheck`, `make lint` and `make
migration-check` were green, and `make test-unit` passed 861 (840 before). `make docs` and the e2e were not
run.

`Already there:`
- The endpoint's page and cursor.
- `AskMessage` writing the taken question over what was last read (`ask-message.command.ts:43`). It needs no
  change, so Fit's `MessagePage.add` is dropped.
- `ChatText.loading` and `ChatText.notFound`, which the older messages reuse.
- `messagePage` and `apiMessagePage`.

`Decisions:`

1. **`ListMessages` becomes a hand-written `Query.Service` over `ApiClient`, which joins each read to what it
   holds, by `peek`.**
   - It bends the owner's decision of 2026-12-31, the module `chat` on `UiHttpApi` with no `ChatRepository`.
     The second half holds; of the first, `ListMessages` keeps `UiHttpApi.schemas` alone.
   - It departs from `api-call-derived-from-its-endpoint`, which allows a hand-written query where no one
     endpoint's answer is its own, but in its nearest case ("two answers joined") asks for a repository and an
     interface's model. Here the client is called and `success` stays the endpoint's. See Q1.
   - Cost: `HttpApiClientError.wrap` and the call are written by hand here, as in `AskMessage`.
2. **`ListOlderMessages` has `staleTime: 'Infinity'`, a departure from the strict clause of
   `stale-time-counts-every-writer`, for the owner to settle.** An active Run hidden behind a later one (the
   roadmap's From `stuck-runs`) can end while its question stands in an older page, and nothing tells that
   page. A delete of the chat is told by the next read of `ListMessages`, and a retry takes only the chat's
   newest Run.
   - `'Infinity'`, recommended. Cost: that one question shows its Run as active until the pages are read anew,
     by a reload.
   - A finite time, which keeps the rule. Cost: each time the tab is shown again or comes back online past
     that time, one request per page held, one after the other; and after one that failed `more` reads `End`
     (Context, run), so the older pages stop loading until a read succeeds.
3. First of its kind: `ListOlderMessages`.
4. Data model: `ChatPresentation` gains `nextCursor` in each case. Nothing is stored.
5. No case of a kind never deferred.
6. One `Assumed:` line `open`, five `decided`, and one question, below.

**Where the join lives: the forms weighed**

The probe: an api of 70 messages, 30 a page, a reader two older pages up, then two new messages. Every row but
(c2) and (c3) was run again on the `extend` below. (c3) ran on the first draft; its claim does not rest on
`extend`.

| Form | On screen after the two came | Verdict |
|---|---|---|
| before | `70..1` | |
| **(a)** hand-written query, joined by `peek` | `72..1`, one read | picked |
| (b1) `ListMessages` as it stands, older pages kept at their first cursor | `72..43`, then `40..1`: 42 and 41 are gone | loses text |
| (b2) the same, older pages keyed by the new cursor | `72..13`: 12 to 1 are gone, one more read at each exchange | loses the reader's place |
| (c1) every page in one infinite query | `72..13`, each held page read again | loses text; no `set` for `AskMessage` |
| (c2) a `StreamService` that accumulates | not run | has no `set` (`Query.ts:1252`), so `AskMessage` cannot write |
| (c3) `UiHttpApi.QueryService` with its `layer` overridden, wrapping `super.layer` | compiles, and its fetcher sees both pages; the full join was not written | runner-up: the derived read takes no cursor, so L5 would undo it |

The whole web in a play, a page of 30, one ask, then its reply: the draft draws 30, 31, 32 messages, and
"Thinking" goes with the reply (run again on this `extend`); the code that stands draws 30, 31, 30.

**Where a read meets what is held**

The held messages go on from the api's own `nextCursor`, and only where that is below the newest held one:

| The newest page | Then | Why |
|---|---|---|
| has no cursor | it stands alone | it is the whole chat |
| ends just above the newest held one (index 0) | it stands alone | that question's reply may have come, or a gap lie under it |
| ends lower among the held ones | joined | the newest held one was read again, and any gap under it filled |
| ends above them all | it stands alone | 30 or more were missed: L5 |

- The gap: `AskMessage` puts its question over what was last read, and others may have come unread. In a
  probe with 79 held over `70..41`, 71 to 78 missed, then 29 more, the draft shows `108..79` with the cursor
  78, where the first draft's join on the last message gave `108..79 | 70..41` (the Design pass's run).
- A gap under the second held one takes two asks with no good read between them. While a Run is active the
  form is closed until a read succeeds; an ask answered with an ended Run has the chat read at once (L2.4).

**What later steps change of it**
- L4: only when `ListMessages` is read again (`findNextRead`'s `Replying` wait). The query and its join stay.
- L5: only the arm of `extend` that answers `newest` alone, which then reads on, in the same fetcher, until a
  page's cursor is held below the newest held one. In a probe on this `extend`, 40 missed messages gave
  `110..41`, and the gap above gave `108..41`, by two reads each, the held cursor kept.

**Rows** (`C/` is `application/ui/modules/core/chat/`)

| Unit | Change | Neighbour | Lost without it |
|---|---|---|---|
| `ListMessages`, `C/queries/list-messages.query.ts` | hand-written, joined to what it held | `C/commands/ask-message.command.ts:22` (form); itself `:9` | a message leaves the screen at each new one |
| `extend`, unexported in that file | the join | none in `queries/`, searched: `^const .* =>` | the same |
| `ListOlderMessages`, `C/queries/list-older-messages.query.ts` | new | first of its kind, searched: `InfiniteService`; example `repos/effect/packages/effect/src/ui/UiHttpApi.ts:530` | no older messages |
| `ChatPresentation`, `ChatPresentationPolicy.build` | `nextCursor` beside `messages` | itself, `chat-presentation.logic.ts:11,27` | L3 would match the result a second time (`screen-state-is-one-union`) |
| `OlderMessagesPresentation` and its policy, `C/presentation/older-messages-presentation.logic.ts` | new | `chat-presentation.logic.ts:14,25` | each interface decides the states again |
| `ChatText.olderUnavailable` | new text | `ChatText.unavailable`, `chat-text.ts:18` | a failed page says nothing |
| `messagePage`, `C/__tests__/testing/chat.test-fixture.ts:43` | takes an optional cursor | `apiMessagePage`, `chat-api.test-fixture.ts:84` | no case of a page with older ones |

`CreateChat`, `ChatNewsPolicy`, `findNextRead` and all of `apps/web` stay as written; `AskMessage` gains one line
(L2.4). `C/index.ts` stays too: `ListOlderMessages`, `OlderMessagesPresentation` and its policy join it in L3,
with their first reader.

```ts
// list-messages.query.ts
const { error, success } = UiHttpApi.schemas({ api: Api, endpoint: 'listMessages', group: 'chats' })
type MessagePage = typeof success.Type

/**
 * `newest` with the held messages from its cursor on. Where that is the newest held one, `newest`
 * alone: a question's reply may have come since, and what an ask added has a gap under it where
 * others came unread.
 */
const extend = (held: MessagePage, newest: MessagePage): MessagePage =>
  newest.nextCursor.pipe(
    Option.flatMap((cursor) => Arr.findFirstIndex(held.items, ({ id }) => id === cursor)),
    Option.filter((index) => index > 0),
    Option.match({
      onNone: () => newest,
      onSome: (index) => ({
        items: Arr.appendAll(newest.items, Arr.drop(held.items, index)),
        nextCursor: held.nextCursor,
      }),
    }),
  )

export class ListMessages extends Query.Service<ListMessages>()(
  '@app-template/application/ui/modules/core/chat/queries/ListMessages',
  { args: { chatId: ChatId }, error, staleTime: 0, success },
) {
  static readonly layer = ListMessages.toLayer(
    Effect.gen(function* () {
      const { chats } = yield* ApiClient

      return ({ chatId }: { readonly chatId: ChatId }) =>
        chats.listMessages({ params: { chatId }, query: {} }).pipe(
          HttpApiClientError.wrap,
          Effect.zipWith(ListMessages.peek({ chatId }), (newest, held) =>
            Option.match(AsyncResult.value(held), {
              onNone: () => newest,
              onSome: (page) => extend(page, newest),
            }),
          ),
        )
    }),
  )
}

// list-older-messages.query.ts
/**
 * A chat's messages from `from` back, the newest first, page by page. `from` is the list's fixed start,
 * never a page's cursor. A page held is not read again: a delete of the chat is told by the next read
 * of `ListMessages`, while a Run still active behind a later one ends here untold.
 */
export class ListOlderMessages extends UiHttpApi.InfiniteService<ListOlderMessages>()(
  '@app-template/application/ui/modules/core/chat/queries/ListOlderMessages',
  {
    api: Api,
    args: { chatId: ChatId, from: MessageId },
    client: ApiClient,
    cursor: MessageId,
    endpoint: 'listMessages',
    group: 'chats',
    items: ({ items }) => items,
    key: ({ id }) => id,
    next: ({ nextCursor }) => nextCursor,
    request: ({ chatId, from }, cursor) => ({
      params: { chatId },
      query: { cursor: Option.getOrElse(cursor, () => from) },
    }),
    staleTime: 'Infinity',
  },
) {}

// chat-presentation.logic.ts: `read`, the fields of each case
{ messages: Schema.Array(UiMessage), nextCursor: Schema.Option(MessageId) }

// older-messages-presentation.logic.ts: each case holds `messages`, oldest first
OlderMessagesPresentation = UiSchema.TaggedEnum({
  Available, Ended, Failed, Invalid, Loading, NotFound, UserUnknown,
})
OlderMessagesPresentationPolicy.build: (
  result: AsyncResult.AsyncResult<
    { readonly items: ReadonlyArray<UiMessage>; readonly more: Query.More<ListOlderMessagesError> },
    ListOlderMessagesError
  >,
) => OlderMessagesPresentation

// chat-text.ts
static readonly olderUnavailable = 'Older messages could not be read.'
```

Library constructs, at `repos/effect/packages/effect/src/ui/`:
- `Query.Service` and `peek`: `Query.ts:347`.
- A fetcher may read the cache it runs in: `Query.ts`, doc of `Service`, "`toLayer` takes a fetcher function".
- `UiHttpApi.schemas`: `UiHttpApi.ts:334`. `UiHttpApi.InfiniteService`: `:555`.
- `More`: `Query.ts`, doc "Whether a list holds more pages to load".

Notes for the `implementer`:
- The fetcher is an arrow over one pipe. As `Effect.fnUntraced` inside that `Effect.gen` it fails to compile
  (TS2345: `Cache` is not assignable to `never`), its argument annotated or not.
- `onError: (error) => buildFailed(error)` stays a lambda: `callback-is-a-lambda` (form) refuses a function
  passed by its name.
- `peek` comes after the call. A write that lands while a read is out makes the cache replace that read
  (`Query.ts:7031`).

What `OlderMessagesPresentationPolicy.build` tells apart (seen on the cache with a scripted api):

| Result | Case |
|---|---|
| nothing asked | `Available` |
| anything `waiting`, a first page tried again after it failed included | `Loading` |
| the first page's `Failure`, or `more: Failed` | by the error: `Failed` (`HttpApiClientError`), which alone can be asked for again; `Invalid` (`RequestInvalidError`), `NotFound`, `UserUnknown` |
| `more` is `Available`, `Loading`, `End` | `Available`, `Loading`, `Ended` |

**Tests**
- `__tests__/queries/list-messages.query.test.ts`, new, 5 rows. Six wrong forms each turned at least one red:
  index 0 taken, joined on the last message, no join, the held cursor lost, only a success extended, off by
  one.
- `__tests__/queries/list-older-messages.query.test.ts`, new, 1 case: both cursors sent, the items in order,
  no more.
- `__tests__/presentation/older-messages-presentation.logic.test.ts`, new, 14 rows; each of the four errors
  once for a first page and once for a next one.
- `__tests__/presentation/chat-presentation.logic.test.ts`: one row with a cursor. Its constants and those of
  `chat-news.logic.test.ts` gain `nextCursor`; what the cases check is unchanged.

`Examples:`
- *What was on the screen stays.* Given a reply and its question held, when a read answers a newer question
  and that reply, then all three stand, the newest first, and the first question is kept · `ListMessages`,
  unit. The same after a read that failed in between.
- *A held question is never kept unread.* Given a question held as `started`, when a read answers a page whose
  cursor names it, then that page alone stands, with its cursor · `ListMessages`, unit.
- *No gap is shown as a chat read whole.* Given a question held over an older message, one unread between
  them, when a read answers a reply and that question, its cursor the unread one, then that page alone stands
  · `ListMessages`, unit.
- *Older messages load from where the newest ones end.* Given the message at the cursor, when one page and
  then the next are read, then the api is asked from that message, then from the first page's cursor ·
  `ListOlderMessages`, unit.

**Assumed**
- `[N:ai] Assumed:` `open` texts: one new text and `ChatText.loading` for the spinner, or a loading text of
  their own. Pick one. The words of the button and the names of the two lists are the web's, in L3.
- `[N:ai]` Five `decided`:
  - `extend` stands unexported beside its one caller, not as a static in `domain/`.
  - `OlderMessagesPresentation` and `nextCursor` come now, not with L3 (`feature-starts-in-its-module`).
  - The case where a page can be asked for is `Available`, the library's word, not `Idle`.
  - A refused request is a case of its own, `Invalid`, which offers no repeat (`try-again-fits-what-failed`),
    named as `AskDelivery.Invalid` of the web's form is.
  - The code lands as two commits, after the rule's.

`[Q:ai]` **Q1. May `api-call-derived-from-its-endpoint` take this case?** Recommended: yes, as both passes
say. In its list, the first item's `two answers joined` becomes `the answers of two endpoints joined`, and
between the first and the second stands a new one:

> a query that joins what it last held to what the endpoint now answers, in one call or several (the newest
> lines of an order, joined to those read before): its `success` is the endpoint's and it calls the client;

Not last, as the last item alone is exempt from `UiHttpApi.schemas` and the wrap. Without the change the rule
reads two ways here, and each later review raises it again.

**Where it meets `chat-list`**
- `ask-message.command.ts` changes in its body alone and `findNextRead` not at all, so both of its changes fit.
- Both labs add lines to the shared fixtures, and in L3 to `index.ts`. The second to merge keeps both.

**Visible check**
- `bun --bun vitest run --project unit application/ui/modules/core/chat`: 71 passed in the trial.
- In Chrome, on the stage of L1's check with the chat of `seed-chat.sql` open: ask once and wait for the
  reply. `document.querySelectorAll('main ol[role=list] > li').length` prints 30, then 31, then 32. On L1 it
  falls back to 30.

**Commits**
1. On the owner's yes to Q1, the rule's two edits (`:memo: docs`).
2. **Keep the messages a chat held**: `ListMessages`, `extend`, their test. Read `extend`, then the class,
   then the test.
3. **Read a chat's older messages by pages**: `ListOlderMessages`, both presentations, the text, the fixture,
   the tests.

**For `Later`**
- The open line on an active Run hidden behind a later one still holds, now for `extend` in
  `list-messages.query.ts`.

### Notes

- `[N:ai]` The draft was read by the Rules and Design passes before the owner; each finding is in it. The
  Design pass showed by runs that a join on the newest page's last message can close over a gap; the join on
  the api's cursor, above the newest held message, replaced it.
- `[N:ai]` The code came before the owner's answer on `Decisions:` 1 and 2; the answer took both, and Q1's
  edit of the rule is L2.5.
- `[N:ai]` Reviewed to L2.3: Intent, Rules and Hunt. Hunt showed by a run that the form can open with no read
  after an ask: the api answers with an ended Run where the queue refused it, nothing waits for it, and a
  second ask then lets a later read close over what came unread. L2.4 reads the chat at once there, its case
  red before; an ask whose Run is active sends no more calls than before.
- `[N:ai]` `Invalid` bends the Intent's "a page that failed … can be asked for again": a refused request would be
  refused again, so it says so with no button.
- `[N:ai]` The cost of a finite `staleTime` in L2.3's message holds only once that time has passed.
- `[N:ai]` The check in Chrome waits for the push, as it runs on the owner's Mac.

## Knowledge

- `[D]` 2026-12-31: the full size, L1 to L5, and the branches `feat/chat-history*` are pushed, their PRs
  drafts (the owner's pick on a card, 09:06 UTC). So the wait reads the Run from L4 on.
- `[D]` 2026-12-31, in another thread, as that thread tells it: a web's module and feature hold
  `elements/`, which only draw, and `components/`, which read, send and keep state. So `OlderMessages`
  stands in `features/chat/components/older-messages/`, and `MessageList` comes from `#chat`; a view takes
  the values it draws, never a component's Model. On `main` by PR 287, b4a9535e, merged forward here on the
  owner's "update related branches which in work right now, so they know about this patterns" (09:11 UTC).
- `[D]` 2026-12-31: the ui's module `chat` goes onto `UiHttpApi` of Effect 4.2.3, with no
  `ChatRepository` (the owner's "yes" to the coordinator's proposal in the project's chat, 09:22 UTC, and
  "send improvements for other chates working on list-messages and list-chats"). On `main` by PR 288 (8c9f2ac0) and PR 291 (67664513),
  merged forward here. As PR 291 builds it, `AskMessage` goes on writing the question the api took into
  `ListMessages`, so it shows at once. Fit's rows on `ChatRepository`, `ListMessages`, `ListOlderMessages`
  and `AskMessage` hold no longer as written: L2's Shape redraws them.
- `[D]` 2026-12-31: L2's plan is taken with both departures (the owner's pick on a card, 11:49 UTC):
  `ListMessages` is written by hand, and `api-call-derived-from-its-endpoint` gains that case (L2.5);
  `ListOlderMessages` is never read again, `staleTime: 'Infinity'`, against
  `stale-time-counts-every-writer`, so an old question shows a Run that ended since as active until a reload.
- `[N:ai]` 2026-12-31, agreed with the lab `chat-list`: `LoadMore` is made here. Both labs also change
  `AskMessage`'s `invalidates`, the shared chat fixtures, the ui's `chat.repository.ts` and `findNextRead`,
  whose waits move there to `domain/chat/chat-read-policy.ts`; the second to merge keeps both sides.

## Later

- The wait by the Run — L4 — in the Map
- One who scrolled up loses their place when 30 or more messages came while the tab slept — L5 — in
  the Map
- An active Run hidden behind a later one, its question held past the newest page, keeps the chat
  `Replying` and its form closed until a reload (the join was run, the closed form was read) — `extend`; until L2
  it left the newest page with 30 new messages. L4 is to wait by the newest question's Run alone — open
- An older page that finds the chat gone does not make the chat read again — `OlderMessages` — open
- A page of a chat with many newer messages of other chats above it may walk `messages_pkey` backward (a
  run on Postgres 16, 40,000 rows), as `chat-pages` left open for `chats` — `message.table.ts` — open
- `listChats` takes its cursor as optional, `listMessages` as required — `user-chat-controller.ts` — open
