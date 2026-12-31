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
| L2 | The module of `application/ui`, no screen · visible: its unit tests; in Chrome a chat of 30 grows past 30 as one asks | minimal | build | todo |
| L3 | The web plugs it in · visible in Chrome: scroll up a long chat, a failed page and its button, a short first page | minimal | build | todo |
| L4 | The wait by the Run · visible in Chrome's network tab: one small read every 2 s, then one page | right | build | todo |
| L5 | A gap filled down to the held page · visible in Chrome: 40 messages from another tab, and one who scrolled up keeps their place | hard | build | todo |

Resume: L1, built and reviewed; its e2e and visible check run on the owner's Mac, in the worktree
`.claude/worktrees/chat-history-L1`. L2 waits for the PR that moves the ui's module `chat` onto `UiHttpApi`. Reread `.claude/skills/lab/SKILL.md`, `step.md`, `branches.md`.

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

## Knowledge

- `[D]` 2026-12-31: the full size, L1 to L5, and the branches `feat/chat-history*` are pushed, their PRs
  drafts (the owner's pick on a card, 09:06 UTC). So the wait reads the Run from L4 on.
- `[D]` 2026-12-31, in another thread, as that thread tells it: a web's module and feature hold
  `elements/`, which only draw, and `components/`, which read, send and keep state. So `OlderMessages`
  stands in `features/chat/components/older-messages/`, and `MessageList` comes from `#chat`; a view takes
  the values it draws, never a component's Model. On `main` by PR 287, b4a9535e, merged forward here on the
  owner's "update related branches which in work right now, so they know about this patterns" (09:11 UTC).
- `[D]` 2026-12-31: the ui's module `chat` goes onto `UiHttpApi` of Effect 4.2.3, with no
  `ChatRepository` (the owner's "yes" to the coordinator's proposal in the project's chat, 09:22 UTC, and "send improvements for other
  chates working on list-messages and list-chats"). On `main` by PR 288 (8c9f2ac0) and PR 291 (67664513),
  merged forward here. As PR 291 builds it, `AskMessage` goes on writing the question the api took into
  `ListMessages`, so it shows at once. Fit's rows on `ChatRepository`, `ListMessages`, `ListOlderMessages`
  and `AskMessage` hold no longer as written: L2's Shape redraws them.
- `[N:ai]` 2026-12-31, agreed with the lab `chat-list`: `LoadMore` is made here. Both labs also change
  `AskMessage`'s `invalidates`, the shared chat fixtures, the ui's `chat.repository.ts` and `findNextRead`,
  whose waits move there to `domain/chat/chat-read-policy.ts`; the second to merge keeps both sides.

## Later

- The wait by the Run — L4 — in the Map
- One who scrolled up loses their place when 30 or more messages came while the tab slept — L5 — in
  the Map
- An active Run hidden behind a later one, its question held past the newest page, keeps the chat
  `Replying` and its form closed until a reload (reasoned, not run) — `extend` — open
- An older page that finds the chat gone does not make the chat read again — `OlderMessages` — open
- A page of a chat with many newer messages of other chats above it may walk `messages_pkey` backward (a
  run on Postgres 16, 40,000 rows), as `chat-pages` left open for `chats` — `message.table.ts` — open
- `listChats` takes its cursor as optional, `listMessages` as required — `user-chat-controller.ts` — open
