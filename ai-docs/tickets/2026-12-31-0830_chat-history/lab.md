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
| L3 | The web plugs it in · visible in Chrome: scroll up a long chat, a failed page and its button, a short first page | minimal | build | in progress |
| L4 | The wait by the Run · visible in Chrome's network tab: one small read every 2 s, then one page | right | build | in progress |
| L5 | A gap filled down to the held page · visible in Chrome: 40 messages from another tab, and one who scrolled up keeps their place | hard | build | in progress |

Resume: the review of L4 and L5. L1 to L3 are built and reviewed; their e2e on the new `main`, their check in Chrome,
their push and PRs wait for the owner's word. Reread `.claude/skills/lab/SKILL.md`, `step.md`, `branches.md`,
`review.md`.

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

## L3 — the web loads older messages on scroll

### Shape

Drawn from a trial of the whole step in a copy of the tree, played on the real page in Chromium over a
scripted api (70 messages, 30 a page; 1280 × 800 and 390 × 844). `make typecheck` and `make lint` were green
and `make test-unit` passed 886, 24 of them new. Of `make docs` the Markdown lint ran, not the links. `make
migration-check` and the e2e were not run.

`Already there:`
- `ListOlderMessages`, `OlderMessagesPresentation` and its policy, `ChatText.olderUnavailable`, `nextCursor`
  of `ChatPresentation` (L2), and `ChatMessage` with its Copy and its Markdown, which the older list draws as
  it is.
- `LoadMore` and `LoadStatus` of the lab `chat-list` (`origin/feat/chat-list-L3`, 49b9f247).
- `PageFrame` with `opensAt: 'end'`, which needs no change.

`Decisions:`

1. **The text moves where the older part ends in a refusal, against the Intent's "stays in place".** Only for
   a reader at the very top: 14 px up for `NotFound` and `Invalid`, 84 px for `UserUnknown`, and 70 px as the
   chat's own read then says it is gone. Taken, as nothing can come there any more: the other way is 84 px
   left empty for good. A page that comes or fails, and a retry, move it by 0 px.
2. **Two form rules bent.**
   - `parent-spaces-its-children`, and `LoadStatus`' "Its caller leaves no gap beside it": `Chat`'s `gap-6`
     counts the edge at `end` too, so a long chat read to its start has 24 px more above its first message.
     The one class that takes it away is a negative margin on a child, which the same rule refuses;
     `empty:absolute` takes a box between `absolute` and the flow, at which Chrome drops the anchoring
     (Context).
   - `change-unasked-is-announced`: a page that comes is not announced (`Later`).
3. **The side `bottom` of `LoadMore` has no reader on this branch** (`minimal-inside-each-unit` calls that
   dead code). It waits for `chat-list`'s call, which names no side (`Later`). Cost: one row of a table.
4. **No unit case can see `unanchored` or the room the edge keeps**: no driver lays out a page. The proof is
   the visible check and the new row S18 of `ai-docs/regression.md`, `not run yet`.
5. First of its kind on this branch: `OlderMessages`, `LoadMore`, `LoadStatus`. Their neighbours stand on
   `origin/feat/chat-list-L3`.
6. **`LoadMore` gains one option, `side: 'bottom' | 'top'`, `'bottom'` by default**: where its strip hangs,
   and at the top the room of all it can say while more may come. Without that room, one at the very top as a
   page failed saw 16 px of the button and none of the words (seen).
7. **`ReachedOlder` both sets `reached` and calls `$.loadMore`.** The plainer `reached ? loadMore : evolve`
   stops on a return to a chat whose older pages are cached: `idle` follows `idle`, the strip stays, and
   `OnScreen` repeats no value. Run: 60 messages on return and none asked for at the very top, where the draft
   reads on to 70. Cost: such a return reads one page more. `query-asks-by-its-args` holds: `args` start the
   first read and `loadMore` joins it, one request.
8. **`ListOlderMessages` is not asked again as the tab is shown or back online.** A first page that failed is
   stale whatever `staleTime` says (`Query.ts:5798`), so it was asked for again unseen, and the focus on Try
   again fell to `body` (seen; now neither). A later page never was. Cost: back online, the reader presses Try
   again.
9. No data-model row, no case of a kind never deferred.
10. `Assumed:` lines: two `open`, five `decided`, below. No question.

**What the runs showed**

| Case, at both widths | Shift of the first visible message |
|---|---|
| a page comes, its reader 224 to 320 px below the top | 0 px |
| the same, at the very top, the first page and a later one | 0 px |
| a page fails, Try again is pressed, the page comes, all at the very top | 0 px |
| an ask while scrolled up in the older part, its question, then its reply | 0 px |
| the older part ends in `NotFound` or `Invalid`, its reader at the very top | 14 px up |
| the same in `UserUnknown`: the room goes | 84 px up |
| an older page says 404, then the chat's own read does, its reader at the very top | 70 px up |
| control: `unanchored` inside `LoadMore`, not on the box around it (desktop, first page, then the second) | 6543 px, 2097 px |
| control: the browser may hold the scroll by the edge (desktop, first page) | 6543 px |
| control: the root of `OlderMessages` has a box (desktop, first page, then the second) | 6543 px, 2097 px |
| control: `focus` with no `preventScroll`, the oldest message longer than the window (phone) | 120 px |

- A first page of 2 messages, 70 in the chat: the page goes on by itself, `GET, 68, 66` on the desktop (6
  drawn) and `GET, 68` on the phone (4), until the window is full. With 3 in the chat it reads the last one
  and stops.
- 70 messages: 30, 60, 70 drawn, three reads, none after the last. A failed page is asked for once, never
  again by itself. Its `role="status"` is one node from before the text until after the retry.
- While a reply is awaited the newest page was read 3 times in 6.5 s and `OlderMessages` was drawn 0 times.
- The chat gone at a poll: 61 messages stay, no older page is asked for, "Chat not found." stands once.
- An older page says 404, then the chat's own read: "Chat not found." stands once, in the chat's own place.
- A return by Back with 60 messages read: 30 are drawn, then all 70 at the top, by one request for the last
  page. With pages of 2 short messages: 12 before, 14 on return with nothing scrolled, 20 at the top.
- The tab hidden and shown, or offline and online, over a failed page, the first or a later one: no older page
  is asked for and the focus stays on Try again.
- Copy of an older reply gives its Markdown as written, and its markup equals a newest reply's.
- The `fallback` never showed as the page opened. `ChatNewsLine` stays the first child, out of the flow:
  nothing moved by it in any run.
- To Chromium's accessibility tree: `group: Older messages`, `list: Older messages` of 30, `list: Newest
  messages` of 30.

**Rows** (`K/` is `application/ui/packages/web-kit/`, `C/` `application/ui/modules/core/chat/`, `W/`
`apps/web/features/chat/`; "theirs" is `origin/feat/chat-list-L3`)

| Unit | Change | Neighbour | Lost without it |
|---|---|---|---|
| `LoadStatus`, `K/elements/load-status/load-status.view.ts` | theirs, byte for byte | first of its kind on this branch, searched: `LoadStatus\|OnScreen` | no failure said |
| `LoadMore`, `K/elements/load-more/load-more.view.ts` | theirs, with `side` | the same | nothing asks for a page |
| `unanchored`, `K/styles.css` | new `@utility`: `overflow-anchor: none`, which the lint refuses in brackets | `lit-ground`, `styles.css` | 6543 px |
| `K/index.ts` | exports both, in the lines theirs has | itself | |
| `C/index.ts` | exports `ListOlderMessages`, `OlderMessagesPresentation`, its policy | itself, `:3,12` | |
| `ListOlderMessages` | `refetchOnConnectivity: false`, `refetchOnVisibility: false` | itself, `list-older-messages.query.ts:14` | the focus falls to `body`, a request nobody asked for |
| `ChatPresentationPolicy.isOpenToRead` | new static: false in `NotFound` and `UserUnknown` | `isOpenToAsk`, `chat-presentation.logic.ts:78` | a chat that is gone goes on being asked |
| `MessageList`, `apps/web/modules/core/chat/elements/message/message.view.ts` | takes its `label`, which it writes itself | itself, `:14` | a list with no name |
| `OlderMessages`, `OlderMessagesNoDeps`, `W/components/older-messages/older-messages.component.ts` | new | `ChatList` of theirs, `chat-list.component.ts` | the step |
| `Chat` | draws it above its list while there is a cursor | itself, `chat.component.ts:80` | the step |
| S18, `ai-docs/regression.md` | new row, and its id in the row "the web" | S17, `:123` | no proof kept of what no unit case sees |

```ts
// load-more.view.ts: what differs from theirs, with `side = 'bottom'` in its options
const sideLooks = {
  bottom: { room: '', strip: 'bottom-0' },
  top: { room: 'flex min-h-21 flex-col justify-center', strip: 'top-0' },
} as const
h.div.class('relative', state !== 'end' && look.room) // the strip takes `look.strip`

// message.view.ts
MessageList = <M>(h: Html.H<M>, { label }: { readonly label: string }) =>
  h.ol.attrs({ 'aria-label': label, role: 'list' }).class('flex flex-col empty:hidden')

// chat-presentation.logic.ts
/** Whether older messages can be asked for: not once the chat is gone or its user unknown. */
static readonly isOpenToRead: (presentation: ChatPresentation) => boolean

// older-messages.component.ts
const focusEdge = HtmlCommand.focus(edgeRef, () => Component.noop, { preventScroll: true })
const focusOldest = HtmlCommand.focus(oldestRef, () => Component.noop, { preventScroll: true })

OlderMessagesNoDeps = Html.component({
  message: OlderMessagesMessage, // ClickedReadOlder, ReachedOlder
  model: Schema.Struct({ reached: Schema.Boolean }),
  props: Schema.Struct({ chatId: ChatId, from: MessageId, takesRead: Schema.Boolean }),
  queries: {
    older: {
      args: ({ model, props: { chatId, from } }) => (model.reached ? { chatId, from } : undefined),
      query: ListOlderMessages,
    },
  },
  restore: false,
}).make({
  update: {
    ClickedReadOlder: ($) => {
      const { messages } = OlderMessagesPresentationPolicy.build($.queries.older)

      return $.loadMore('older').run(Arr.isReadonlyArrayEmpty(messages) ? focusEdge : focusOldest)
    },
    ReachedOlder: ($) => $.evolve({ reached: true }).loadMore('older'),
  },
  …
})
// its edge
h.div
  .ref(edgeRef)
  .attrs({ 'aria-label': 'Older messages', role: 'group', tabindex: '-1' })
  .class('unanchored')
  .children(LoadMore(h, { …, side: 'top', state: takesRead ? state : 'end' }))

// chat.component.ts, between `ChatNewsLine` and `MessageList(h, { label: 'Newest messages' })`
Option.match(presentation.nextCursor, {
  onNone: () => false as const,
  onSome: (from) =>
    OlderMessages(h, {
      fallback: () => Notice.children(InlineAlert(h, `${ChatText.olderUnavailable} Reload the page.`)),
      key: from,
      props: {
        chatId: h.props.chatId,
        from,
        takesRead: ChatPresentationPolicy.isOpenToRead(presentation),
      },
    }),
}),
```

What `OlderMessages` draws over its list, its root `contents`:

| Case | Drawn |
|---|---|
| `Available`, `Loading`, `Failed`, `Ended` | `LoadMore` at `idle`, `loading`, `failed`, `end` |
| `Invalid` | `end`, and an alert "Older messages could not be read.", no button |
| `NotFound` | `end`, and an alert "Chat not found." |
| `UserUnknown` | `end` alone: the notice of `ApiFailureNotifier` says it |
| any, with `takesRead` false | `end`, and no alert, as the chat says it; the messages stay |

Library constructs, at `repos/effect/packages/effect/src/ui/`:
- `$.loadMore`: `Component.ts:896`, "after this `update`'s Model". On a list that holds nothing it reads the
  first page alone (`Query.ts:5240`), so one line serves the first page and the next.
- `HtmlMount.OnScreen`: `html/HtmlMount.ts:148`. `HtmlCommand.focus` and `preventScroll`:
  `html/HtmlCommand.ts:249`, `html/Html.ts:236`.
- `HostRefetchOptions`: `Query.ts:134`; `InfiniteOptions` extends it, `:1021`.

Notes for the `implementer`:
- `tabindex="-1"` stands on every older message, not on the oldest alone: the focus must stay on a message
  once another is the oldest, and an element that loses its `tabindex` loses the focus (run in Chromium).
- `min-h-21` is a failure on a phone: 8 + 16 + 8 + 44 + 8 px.
- `unanchored` stands on the box around `LoadMore`: inside it, that box itself is what the browser holds the
  scroll by.
- `oldestRef` is exported for the case that compares the focus Command by its value.

**Where it meets `chat-list`**
- `load-status.view.ts` is the same file. `load-more.view.ts` is theirs plus 15 lines, 3 changed: at an
  add/add conflict this copy is kept whole, and their call compiles as it stands, as `side` has a default. Not
  run merged.
- `web-kit/index.ts`: the same two lines. `styles.css`: one utility apart from theirs. `message.view.ts`:
  another part of the file than theirs. `C/index.ts`: both sides kept.

**Tests**
- `__tests__/features/chat/components/older-messages/older-messages.component.test.ts`, new, 12 cases.
- `__tests__/features/chat/components/chat/chat.component.test.ts`, 4 new: none over a chat with no cursor;
  its key and `takesRead`, once true and once false; the `fallback`.
- `C/__tests__/queries/list-older-messages.query.test.ts`, 2 rows: shown again, back online.
- `C/__tests__/presentation/chat-presentation.logic.test.ts`, 6 rows of `isOpenToRead`.
- Thirteen wrong forms each turned at least one red: the plainer `ReachedOlder`; the first page alone; the
  first page asked for with the chat; no `preventScroll`; the focus always on the edge, always on the oldest;
  the edge, and the alert, though the chat is gone; each refetch option left out; `takesRead` always true; the
  key of the chat; `isOpenToRead` true for a user unknown.
- No unit case sees a scroll, the room, the strip put up anew after a page, or the region as one node: the
  visible check does.

`Examples:`
- *Older messages load as one scrolls up.* Given a chat with a cursor, when its reader is not near the oldest
  message, then nothing is asked for; once they come near, then a page is read, and the next as they come near
  again, the oldest shown first · `OlderMessages`, Scene.
- *A failed page says so and can be asked for again.* Given one page read, when the next one fails, then
  "Older messages could not be read." stands over the messages with Try again; when it is pressed, then the
  page is read and the focus is on the message it came over · `OlderMessages`, Scene and Play.
- *A chat that is gone keeps what was read.* Given older messages on the screen, when the chat's next read
  says `NotFound`, then they stay and no more is offered · `Chat` and `OlderMessages`, Scenes.

**Assumed**
- `[N:ai] Assumed:` `open` where the focus goes as Try again leaves: (1) the oldest message shown, or the edge
  while no older page is held; (2) the edge always, one ref in place of two and no `tabindex` on the messages;
  (3) as 1, and for the first page the first message of `Chat`'s own list, by an event to it. Pick 1. After it
  PageUp scrolls on, and Shift+Tab goes to Copy of the message just above. With no target the focus fell to
  `body` and PageUp did nothing. Cost of 1: after a retried *first* page a Tab goes to the oldest message
  loaded, 6415 px up; 2 would have that after every page (read, not run).
- `[N:ai] Assumed:` `open` how two lists read: named "Older messages" and "Newest messages", or one list. Pick
  two: one `ol` would hold the edge, its status and its button among its items. Cost: a short chat's one list
  is called "Newest messages" too.
- `[N:ai]` Five `decided`:
  - `NotFound` of an older page says "Chat not found." where the page would come
    (`query-result-drawn-in-every-outcome`). The form stays open until the chat's own next read (`Later`).
  - The strip is theirs, 320 px, so a page is asked for 224 to 320 px before the top, not Fit's 650.
  - Model `reached` in place of Fit's `asked: 'never' | 'reached' | 'retried'`: the button leaves, so none is
    off.
  - The button says "Try again", as `chat-list`'s does.
  - Whether the chat can be read on is the module's rule, a prop to `OlderMessages`.

**What later steps change of it**
- L4: nothing in `OlderMessages` or `LoadMore`; only when `Chat` reads its newest page again.
- L5: nothing in its code; `from` then stays the same over a gap, so the older pages are no longer dropped by
  a new key after 30 or more missed messages.

**Visible check**
- `bun --bun vitest run --project unit apps/web/__tests__/features/chat application/ui/modules/core/chat`.
- In Chrome, on the stage of L1's check with the chat of `seed-chat.sql` open, the network tab beside it:
  scroll up, slowly and then to the very top. Two reads with a `cursor`; the text in sight does not move as
  they come; `document.querySelectorAll('main ol[aria-label] > li').length` prints 30, 60, 70. Reload, set the
  network to Offline, scroll up: the text and Try again are in sight; back online, press it.
- Screenshots of the trial: loading, a loaded middle, a failure, at both widths.

**Commits**
1. **Draw what stands at a list's edge**: `LoadStatus`, `LoadMore`, `unanchored`. Read `LoadStatus`, then
   `LoadMore`.
2. **Load older messages on scroll**: `isOpenToRead`, the options of `ListOlderMessages`, the module's
   `index.ts`, `MessageList`, `OlderMessages`, `Chat`, the tests, S18. Read `OlderMessages`, then `Chat`, then
   the tests.

**For `Later`**
- A page that comes is not announced to a screen reader, here nor in the list of chats
  (`change-unasked-is-announced`, form); shared with `chat-list`, as the region is their piece — `LoadStatus`
  — open
- The side `bottom` of `LoadMore` has no reader until `chat-list`'s call is on the same branch — `LoadMore` —
  open
- After a retried first page, Tab goes to the oldest message loaded, not to the one just above —
  `OlderMessages` — open

### Notes

- `[N:ai]` The draft was read by the Rules and Design passes before the owner; each finding is in it.
- `[N:ai]` The code starts before the owner's answer on this Shape, on a branch not pushed.
- `[N:ai]` Reviewed to L3.3: Intent, Rules and Hunt. Hunt played some twenty cases on the real page in Chromium
  over a scripted api (chats of 30, 31, 60 and 61, a switch with a page in flight, 45 missed, a phone's
  keyboard, late growth): none lost or doubled a message, or moved the text. L3.4 adds the cases the passes
  found missing, `LoadMore`'s own test, and a short first page to S18.

## L4 — The wait by the Run

### Shape

Drawn from a trial of the whole step in a copy of the tree, played on the
real page in Chromium over a scripted api (70 messages, 30 a page). `make typecheck`, `make lint` and `make
migration-check` were green, `make test-unit` passed 900, 7 of them new. Of `make docs` the Markdown lint
ran, not the links. The e2e was not run.

`Already there:`
- `getRun`, `GET /chats/:chatId/runs/:runId` (`api/rest/chat/chat.http.ts:92`): the Run, or
  `RunNotFoundError`. The api needs no change.
- The whole Run, its `id` too, in the value of `ListMessages`: only `UiMessage` drops it.
- `Chat`'s `ReadAgain` with its 2 s and 10 s, `ChatPresentation`, the notice of a lost api: none changes.

**What it buys**, measured first:

| One read | Statements | On Postgres 16, 14,200 messages, decoded | Body |
|---|---|---|---|
| the newest page of 30 | 2 | 1.0 ms | 38.9 kB (22.4 kB with the shorter replies of the Chromium api) |
| the Run | 1 | 0.13 ms | 0.3 kB |
| the chat (`GET /chats/:chatId`) | 1 | 0.14 ms | 0.5 kB |

Beside the read of the user's identity, the same for each. The api's app compresses nothing. By this a reply
of 30 s costs some 49 kB in place of 336 kB, by the shorter pages; one that comes within 4 s saves nothing and
costs one small read more. Nobody sees a difference on the screen. So it is worth its 40 lines, and would not
be worth a second query in `Chat`.

`Decisions:`

1. **`ListMessages` waits, not `Chat`: while the page it holds has a started Run, its read asks for that Run
   alone, and in the same read for the page once the Run has ended.** The web changes by no line, so the 2 s,
   the 10 s after a failure, the notice, a switch of chat and a leave stay what they are. The other way read,
   not built: a `GetRun` query beside it in `Chat`, whose failure, 404 and 401 `ChatPresentation` would have
   to join with the page's, and which must then tell `ListMessages` to read. Cost: a read of `ListMessages`
   may answer the page it held.
2. **A queued Run is still waited for by the page, so the network tab shows one page 2 s after an ask, then
   the small reads, then one page.** This departs from the Map's "one small read every 2 s, then one page" and
   from Knowledge's "So the wait reads the Run from L4 on". An ask puts its question, always queued, over
   messages that may have come unread; with the small read from the start that gap would stand unseen until
   the reply. The page that says `started` has closed it. It also keeps L2.4 true: a second ask that meets its
   read has the page read again. Cost: one page an ask, and a page every 2 s while no worker takes the Run, as
   today.
3. **It waits for the Run the page holds, not for the newest question's alone, against L3's `Later`.** The api
   refuses an ask with `RunActiveError` by the chat's newest Run alone (`chat-policy.ts`), but the database
   holds one active Run a chat (`run.table.ts:87`): with a hidden active Run an open form would take an ask
   that ends as a bare 500 (the second insert was refused, `runs_chat_id_active_index`; the 500 is read in
   `RunRepository.insert`, which dies). So the form stays closed for as long as any Run held is active.
4. **`extend`, as L2 built it, had two faults, both mended here.**
   - It could close over a gap for good (shown): 70 to 41 held, 71 to 78 missed, an ask whose Run ended at
     once, a second ask before its read ended, the reads lost, 29 more: `109..79 | 70..41`. A gap can lie
     under each question an ask added. So a page joins only under a held reply, as a reply comes only from a
     read.
   - It kept a question with an active Run past the newest page, which no read would ever correct: the `Later`
     line of a hidden active Run, closed by this. Such a page now stands alone.
   - Cost, until L5: in both cases one who scrolled up loses their place, and so does one in a chat whose held
     messages hold no reply (thirty failed or cancelled questions in a row).
   - A retry takes the chat's newest question alone, so no question under a held reply changes its Run.
5. **The chat's own read cannot serve both labs.** `GetChat` of `chat-list` is keyed by the time of the list's
   read, which `Chat` does not know, and `GET /chats/:chatId` names the newest Run, not a hidden one. Its
   `changeWait` and `failedReadWait` replace the two waits of `findNextRead` at the merge. Cost: with the
   panel open, two small reads every 2 s of an open chat (`Later`).
6. **`api-call-derived-from-its-endpoint` is bent further than L2's `Decisions:` 1**, which asked for one
   endpoint called several times: `getRun` is a second one. It pulls apart from
   `error-channel-holds-what-callers-settle`: the first asks for the errors of each endpoint called in
   `error`, the second for only those a caller can meet, and `RunNotFoundError` is settled inside. Taken: the
   second. Cost: a new error of `getRun` is not told by `error`, though it stops the layer compiling. The
   text of L2's Q1 grows by the words in bold:

   > a query that joins what it last held to what the endpoint now answers, in one call or several, **a call
   > of another endpoint that only decides whether to ask included, an error it settles itself left out of its
   > `error`** (the newest lines of an order, joined to those read before): its `success` is the endpoint's
   > and it calls the client;
7. First of its kind: none. No data-model row, no case of a kind never deferred.
8. `Assumed:` lines: two `open`, four `decided`. No new question; L2's Q1 is asked with the text above.

**What the runs showed**, in Chromium, an ask in a chat of 70, the seconds from the ask:

| Case | Calls |
|---|---|
| the Run ends 9 s after the ask: completed, failed, or cancelled elsewhere | page 2, Run 4, 6, 8, 10, page 10, none after |
| the chat deleted during the wait | page 2, Run 4, 6, page 6 (404), "Chat not found.", none after |
| the user unknown (401) | page 2, Run 4, 6, none after |
| the api lost at the Run's read, then back | Run 6 fails: the notice and "Checking again."; Run 16, page 16 |
| the page fails as the Run ends | page 6 fails; Run 16, page 16: the reply |
| no worker takes the Run | page 2, 4, 6 |
| New chat pressed at 5 s, Back at 11 s | none in between, Run 11 |
| 8 messages missed, an ask whose Run had failed, a second ask before its read ended | page, page: `41..80` whole |

| Unit | Where | Neighbour |
|---|---|---|
| `RunPolicy.isStarted`, told by the status alone, so an interface asks it too | `domain/core/chat/run/run-policy.ts` | `isActive`, `:8` |
| `extend`: joins under a held reply, keeps no active Run | `application/ui/modules/core/chat/queries/list-messages.query.ts` | itself, `:19` |
| `readIsAwaited`, `readAgain`: the wait, then the read | the same file, in the layer | itself, `:45`; the check of the Run: `commands/ask-message.command.ts:41` |
| `runPath`, `answerRun` | `application/ui/modules/core/chat/__tests__/testing/chat-api.test-fixture.ts` | `messagesPath`, there |
| S15's reads | `ai-docs/regression.md` | itself |

```ts
static readonly isStarted = <R extends Pick<Run, 'status'>>(
  run: R,
): run is Pick<StartedRun, 'status'> & R => run.status === 'started'

// in extend, after the index
Option.filter((index) =>
  Arr.some(Arr.take(held.items, index), ({ author }) => author === 'assistant'),
),
Option.map((index) => Arr.drop(held.items, index)),
Option.filter((kept) => !Arr.some(kept, ({ run }) => RunPolicy.isActive(run))),

/**
 * Whether the Run the page holds as started is still active, asked of the api. False for a
 * queued one: an ask may have just added it, over messages that came unread.
 */
const readIsAwaited = (chatId: ChatId, held: MessagePage) => // Effect<boolean, …>, false where it is gone

const readAgain = Effect.fnUntraced(function* (chatId: ChatId, held: MessagePage) {
  const isAwaited = yield* readIsAwaited(chatId, held)
  if (isAwaited) return held

  const newest = yield* readNewest(chatId)
  return extend(held, newest)
})
```

`peek` is read at the start of the fetch: a write that lands during it runs the fetch again
(`repos/effect/packages/effect/src/ui/Query.ts:7031`).

**Tests**
- `list-messages.query.test.ts`, new: a queued Run reads the page; a started one alone while active; the page
  once it has ended, and where it is gone; the page stands alone over a gap under an older question, and where
  it would keep an active Run. Two rows of L2 change what they hold: "reads again the messages it held" holds
  a queued question, as a started one would now have its Run asked for; "starts anew where the page ends at
  the newest message it held" holds a completed one, the active one having its own row.
- `root.component.test.ts`: "is read every 2 s while its reply is to come…" becomes "has its Run read every 2
  s, then its messages once, and no more" (none at 1999 ms, none in 10 minutes). New: "has its Run read again
  10 s after a read of it failed", with the notice. "opens at its own address as a question makes it…", "is
  not read again while a read is under way" and "takes a draft, and no ask, while its reply is to come" take
  the Run's call into their scripts.
- `RunPolicy.isStarted` keeps its five cases of `run-policy.test.ts`.
- Six mutants (`isStarted` widened to active, an active Run kept, a gone Run taken as active, the held page
  never answered, `index > 0` as L2 had it, `index >= 0`) each turned a case red.
- A random model of the chat, its asks, its lost reads and its Runs, no part of the change: with two or three
  asks whose reads are lost, L2's guard left a gap in 55 of 1000 runs at 3 a page and in 55 of 1000 at 30, the
  new one in none.

`Examples:`
- Given an ask whose Run a worker took, when 2 s, 4 s and 6 s pass, then the api sees the page, the Run, the
  Run, and "Thinking" stands (Chromium; root's Play from the started Run on).
- Given the Run cancelled in another tab, when the next read falls due, then the api sees the Run and the page
  in one read, "Thinking" goes and the form opens (Chromium).
- Given the api lost while the Run is awaited, then the messages stay, the notice comes, and 10 s later the
  Run is asked for again (root's Play).

- `[N:ai] Assumed:` `ListMessages` waits, not a second query in `Chat` — open
- `[N:ai] Assumed:` a page 2 s after each ask, for the gap an ask may stand over — open
- `[N:ai] Assumed:` any held Run that is active keeps the form closed, a hidden one too — decided
- `[N:ai] Assumed:` a page joins only under a held reply, and keeps no active Run — decided
- `[N:ai] Assumed:` a Run that is gone has the page read, whose own 404 then says the chat is — decided
- `[N:ai] Assumed:` the waits stay in `findNextRead` until the merge with `chat-list` moves them — decided

**Visible check:** `make app-start`, a chat open with the network tab, filter `chats/`: ask for a long answer.
One `GET …/messages` 2 s later, one `GET …/runs/<id>` of 0.3 kB every 2 s, one `GET …/messages` with the
reply, none after.

**Commits**
1. `:bug: fix(chat-history): L4.2 Join a page only under a held reply`: `extend`'s two guards, their rows.
2. `:sparkles: feat(chat-history): L4.3 Wait for a reply by its Run`: `isStarted`, the fetch, its
   cases, root's, S15.

### Notes

- `[N:ai]` The plan's Rules and Design passes ran; their findings stand in the Shape. The two worth keeping:
  `extend` could close over a gap for good after two asks over lost reads, and the domain already named the
  started Run.
- `[N:ai]` The code comes before the owner's answer on this Shape, on a branch not pushed. The words in bold
  of `Decisions:` 6 wait for that answer, on a card.
- `[N:ai]` L4.4 (REVIEW): the Hunt found no loss in 2400 random runs with retries and writes landing
  mid-read. `isStarted` narrows as `isActive` does, the two calls stand once in the shared fixtures, and
  `architecture.md` tells the new wait.

## L5 — A gap filled down to the held page

### Shape

Drawn from a trial over L4's, played on the real page in Chromium over a
scripted api (30 a page; 1280 × 800 and 390 × 844). `make typecheck`, `make lint` and `make migration-check`
were green, `make test-unit` passed 904, 4 more than with L4. Of `make docs` the Markdown lint ran, not the
links. The e2e was not run.
The phone's width was played before the last revision of the loop, the desktop's after it.

`Already there:`
- `listMessages` takes a `cursor`, that message included: a page starts where the last one ended, so pages
  put together hold no gap.
- L4's `readAgain`, of which the wait does not change; `extend`, which becomes `join`. The web changes by no
  line.

`Decisions:`

1. **A read goes on, page by page, until it joins the messages held, and at most 5 pages in all.** 5 pages
   take in up to 149 messages missed at once, some 200 kB, one after another. Past them what was read stands
   alone: 150 messages with no gap, and the older part reads on from there. So nothing is lost and no gap is
   hidden; one who scrolled up loses their place, as today past 29.
2. **A page that fails midway fails the whole read:** what was held stays, "Checking again." says so, and 10 s
   later it starts again from the newest. The other way, to show what had come, takes the messages in sight
   from the screen. Cost: the newest messages, a reply among them, wait those 10 s with the form
   closed, and for as long as that page fails, without an end if it always does (seen by the Hunt), until a
   reload.
3. **It also stops once it has read down to the oldest message held.** Without this a read of just 30 new
   messages asks for a third page it does not need (seen), and a chat of which only an ask is held for pages
   nobody scrolled to.
4. **Both guards of L4's join stay**, a held reply above the cursor and no active Run in what is kept; where
   the page stood alone the read now goes on. Cost: a chat that holds no reply at all (thirty failed or
   cancelled questions in a row) never joins, and is read down to its oldest held message each time, some way
   past it: 60 held at the next read, 150 held and 5 reads each from the fourth new message on, one who
   scrolled up losing their place (run). `Later`.
5. The gap under a question just asked still stands unseen until the page 2 s later, as today, and now while
   the pages under it are read. The question itself shows at once.
6. No rule is bent beyond L4's `Decisions:` 6. No data-model row, no case of a kind never deferred. First of
   its kind: `readDown`, a loop that pages, searched: `while (`, `Stream.paginate`, `Effect.whileLoop` in
   `application apps packages domain`.
7. `Assumed:` lines: one `open`, two `decided`. No question.

**What the runs showed**, one scrolled up to the middle of `11..70`, the tab hidden and shown again:

| Case | L4 alone | With L5 |
|---|---|---|
| 29 came | 1 read, `11..99`, shift 0 px | the same |
| 40 came, both widths | `51..110`, the text in sight gone | newest and 80: `11..110`, shift 0 px |
| 200 came, both widths | `211..270`, gone | newest, 240, 210, 180, 150: `121..270`, gone |
| 200 came, then up to the top | `91..270` after four scrolls | `1..270`, one list with no gap, after four |
| 40 came, the second page fails | `81..110`, gone | `11..70` stays, 10 s later `11..110`, shift 0 px |
| 40 came unread, then an ask | `52..111`, gone | the question at once, then newest and 81: `11..111`, 0 px |

- An ask whose Run had failed over 40 missed, and a second one before its read ended: `41..112`, whole.
- A chat never read makes one read (L2's and root's cases, their scripts unchanged).

| Unit | Where | Neighbour |
|---|---|---|
| `ListMessages.maxPages` | `application/ui/modules/core/chat/queries/list-messages.query.ts` | `openingLength`, `domain/core/chat/message/message.util.ts:17` |
| `isCovered` | the same file | `extend`, there |
| `join`, was `extend`: none where the page does not join | the same file | itself |
| `readPage`, was `readNewest`; `readDown` | the same file, in the layer | `readAgain`, there |
| S19 | `ai-docs/regression.md` | S18 |

```ts
/** `read` with the held messages from its cursor on; none under L4's two guards. */
const join = (held: MessagePage, read: MessagePage): Option.Option<MessagePage>
/** Whether `read` reaches down to the oldest message held. */
const isCovered = (held: MessagePage, read: MessagePage): boolean

/** How many pages one read asks for at most, down to the messages held. */
static readonly maxPages = 5

const readPage = (chatId: ChatId, query: { readonly cursor?: MessageId }) => // chats.listMessages

/** The newest messages, read page by page down to the held ones, at most `maxPages`. */
const readDown = Effect.fnUntraced(function* (chatId: ChatId, held: MessagePage) {
  let read = yield* readPage(chatId, {})
  for (const _ of Arr.range(2, ListMessages.maxPages)) {
    const joined = join(held, read)
    if (Option.isSome(joined)) return joined.value
    if (Option.isNone(read.nextCursor) || isCovered(held, read)) return read

    const { items, nextCursor } = yield* readPage(chatId, { cursor: read.nextCursor.value })
    read = { items: Arr.appendAll(read.items, items), nextCursor }
  }
  return Option.getOrElse(join(held, read), () => read)
})
// readAgain ends in: return isAwaited ? held : yield* readDown(chatId, held)
```

**Tests**, all in `list-messages.query.test.ts`, each row its pages as the api would answer them, the cursors
asked for kept by a spy and asserted:
- `70..41` held, the odd ones questions, the even ones replies: 99, 100, 110, 219 and 220 messages take 1, 2,
  2, 5 and 5 reads, whole to 41 up to 219, `220..71` at 220.
- Two asks over `70..41`, 71 to 78 missed: `109..41` whole.
- L2's and L4's four "starts anew" rows go: three into the rows above, that of the active Run reads on.
- A page that fails under the newest one: the read fails and the held page stands.
- Eight mutants (`maxPages` 4 and 6, `isCovered` off, the reply's guard as `index > 0` and off, the active Run
  kept, the pages not added up, the cursor dropped) each turned a case red.
- The random model of L4, no part of the change: no gap, no message twice, no cursor wrong in 1500 runs at 3
  a page and 1500 at 30, each with asks that end at once and without, nor in 1000 each with the asks whose
  reads are lost; with `index > 0` those left a gap in 186 and 59 of 1000.

`Examples:`
- Given `41..70` read and 40 more from another tab, when the tab is shown, then the api sees the newest page
  and the one from 80, and `41..110` stands (Chromium; the row of 110).
- Given the same and the second page lost, then `41..70` stays with "Checking again.", and 10 s later
  `41..110` stands (Chromium).
- Given `41..70` read and 150 more, then five pages are read and `71..220` stands, older ones above on scroll
  (the row of 220; 200 in Chromium).

- `[N:ai] Assumed:` 5 pages a read — open
- `[N:ai] Assumed:` a page that fails midway fails the read, by `failures-handled-once-in-a-tail` and
  `query-result-drawn-in-every-outcome` — decided
- `[N:ai] Assumed:` the pages are asked for one after another, as each names the next — decided

**Visible check:** S19 of `ai-docs/regression.md`: S18's chat in two tabs, one scrolled up to its middle, 40
messages put into the database, that tab shown again: two `GET …/messages`, the text in sight stays, every
message once.

**Commit:** `:sparkles: feat(chat-history): L5.2 Fill a gap down to the held page`: the query, its cases, S19.

### Notes

- `[N:ai]` The plan's Rules and Design passes ran with L4's. The code comes before the owner's answer, on a
  branch not pushed.
- `[N:ai]` L5.4 (REVIEW): no gap, double or lost write was found. The query's invariant has a property now,
  `readPage` takes the endpoint's own query in place of an `Option`, and the failed read's case reads once
  more. L5.3 met a conflict in the cases of `ListMessages`, the calls' new names alone.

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

- One who scrolled up loses their place when 150 or more messages came at once — `maxPages` — open
- Where 30 or more messages were missed and a page under the newest one always fails, the chat never shows
  its newest messages until a reload; to show them alone after a second failure costs the reader their
  place — `readDown` — open
- The cache drops the refetch of a tab shown while a read is under way, so a question another tab asked
  meanwhile stands unseen until the next read; older than L5, whose reads take longer — `ListMessages` — open
- A chat whose held messages hold no reply is read down past them at each read, up to 5 pages, and its older
  part starts anew each time; a cut at the oldest held message would end both — `readDown` — open
- With `chat-list` merged, an open chat that waits is read twice every 2 s, by the panel's `GetChat` and here
  by its Run — `ListMessages`, `GetChat` — open
- The wider case of `api-call-derived-from-its-endpoint`, a second endpoint that only decides whether to ask,
  waits for the owner's answer — L4's `Decisions:` 6 — open
- An older page that finds the chat gone does not make the chat read again — `OlderMessages` — open
- A page of a chat with many newer messages of other chats above it may walk `messages_pkey` backward (a
  run on Postgres 16, 40,000 rows), as `chat-pages` left open for `chats` — `message.table.ts` — open
- The focus falls to `body` where it is on Try again as the chat's own read says it is gone (seen) —
  `OlderMessages` — open
- `listChats` takes its cursor as optional, `listMessages` as required — `user-chat-controller.ts` — open
