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
| L1 | `GET /chats` by pages · 120 seeded chats read page by page from the web's page in Chrome: `50 50 20`, 120 distinct | minimal | build | in progress |

Resume: L1, being built from its settled Shape, on this branch, whose one PR goes into
`feat/chat-window`. Reread `.claude/skills/lab/SKILL.md`, then `step.md`.

## L1 — `GET /chats` by pages

Examples:

- Given 51 chats, when the user lists, then 50 come, newest first, and `nextCursor` is the 51st;
  given 50, it is null. Seam: `UserChatController`, unit.
- Given a cursor whose chat was deleted, or is another user's, when the user lists from it, then
  their own chats from that place on come. Seam: `ChatRepository`, integration.
- Given `?cursor=abc`, then 400 `RequestInvalidError` with the path `["cursor"]`. Seam: the api's
  handler.

### Shape

**Already there:** `limit` in `ChatsSelectOptions`; `WhereRange`, inclusive, on `MessagesWhere.id`;
the 400 `RequestInvalidError`; CORS with the cookie. No page: none, searched:
`cursor|nextCursor|query:` in `application/public`, `apps/api`.

**Decisions:**

1. Rules departed from: `drizzle-descending-index-states-its-null-order` (form). The key over
   `(userId, id)` ascends and is read backward, as the two indexes of `runs` already are. Proposed
   for its Applicability: an index over columns that hold no null needs nothing, as it is read
   backward. The key itself takes no `desc`: Postgres allows none in a unique constraint.
2. First of its kind: a `query` on an endpoint and a page on the wire, searched: `query:`, `Page`.
3. Data model: the key and the index of `chats`; no column.
4. Contract: array to object.

```diff
 // kernel/data/chat/chat.table.ts
-    index('chats_user_id_created_at_index').on(table.userId, table.createdAt.desc().nullsFirst()),
-    // The target of `messages_chat_id_user_id_fk` and `runs_chat_id_user_id_fk`.
-    unique('chats_id_user_id_unique').on(table.id, table.userId),
+    // The target of `messages_chat_id_user_id_fk` and `runs_chat_id_user_id_fk`, and, the user
+    // first, the index a page of their chats walks.
+    unique('chats_user_id_id_unique').on(table.userId, table.id),

 // kernel/data/data-entity-order.ts
+  /** The newest first by the id alone, so a bound on the id cuts a page of it. */
+  static readonly latestById = { id: 'desc' } as const

 // application/core/chat/infra/data/chat.repository.ts
-export type ChatsWhere = Types.Simplify<Partial<Pick<Chat, 'id' | 'title'>> & Pick<Chat, 'userId'>>
+export type ChatsWhere = Types.Simplify<
+  Partial<Pick<Chat, 'title'>> & Pick<Chat, 'userId'> & { readonly id?: WhereValue<Chat['id']> }
+>
```

```ts
// application/core/chat/controllers/user-chat-controller.ts
/** The most chats a page holds: more than a tall screen shows, so a full page can be scrolled. */
const chatsPageSize = 50

/**
 * A page of the user's chats, the newest first, from `cursor` on, that chat included, else from the
 * newest; `nextCursor` starts the next page, none after the last.
 */
readonly listChats: (
  where: UserChatsWhere,
  cursor?: Chat['id'],
) => Effect.Effect<{
  readonly items: ReadonlyArray<Chat>
  readonly nextCursor: Option.Option<Chat['id']>
}>

const listChats = Effect.fn('UserChatController.listChats')(function* (
  { userId }: UserChatsWhere,
  cursor?: Chat['id'],
) {
  // One chat past the page: the next page starts at it, and with none there is no next page.
  const found = yield* chats.select(
    { userId, ...UndefinedOr.map(cursor, (to) => ({ id: { to } })) },
    { limit: chatsPageSize + 1, orderBy: EntityOrder.latestById },
  )
  const [items, rest] = Arr.splitAt(found, chatsPageSize)
  return { items, nextCursor: Option.map(Arr.head(rest), ({ id }) => id) }
})

// application/public/rest-api/chat/chat-api.model.ts
/** A page of a user's chats, and the `cursor` that asks for the next one, null after the last. */
export const ApiChatPage = Schema.Struct({
  items: Schema.Array(ApiChat),
  nextCursor: Schema.OptionFromNullOr(ChatId),
}).annotate({ identifier: 'ApiChatPage' })

// application/public/rest-api/chat/chat.http.ts
HttpApiEndpoint.get('list', '/chats', {
  query: { cursor: Schema.optionalKey(ChatId) },
  success: ApiChatPage,
}),
```

- **Tests:** unit, the controller without a cursor and with one, a row each, and 0, 50 and 51
  found; the handler, no cursor, a cursor, the 400; integration, the newest first and from an id,
  that chat included, also another user's id. An older id is stored there with a later `createdAt`,
  so a read by `EntityOrder.latest` fails. They replace the cases at
  `chat.repository.e2e.ts:158`, `:198` and `:213`: the order by `createdAt` goes, the limit and the
  one instant stay proven by the new ones.
- **Docs, in the same commit:** the paragraph on a descending index, `database.md:66-68`, and the
  pair over `chats (id, user_id)` under it; `regression.md` S6 and R10; `roadmap.md:77`.
- **Migration:** `init` regenerated. `stuck-runs` may regenerate it too: the second to merge does it
  again (`database.md:404`). A stage that applied the old one needs `make reset`, on the owner's word.

### Notes

- `[N:ai] Assumed:` **the key.** `id` alone, or `(createdAt, id)`. Pick: `id`, which touches the
  table, one order and one type; the pair needs a composite bound in `Where.encode`, an encoded
  cursor and a wider index. Cost: ids of one millisecond from two processes sort at random, always
  the same way; a clock corrected backward leaves a chat too high until it catches up; an order by
  last activity needs the pair for chats then. And a chat's id stays the server's own v7: a create's
  idempotency key, if one comes (`2026-12-27-1553_create-chat-with-message/lab.md:313`), is a column
  of its own.
- `[N:ai] Assumed:` **where the cut lives.** Repository, shared util, controller. Pick: controller,
  two lines, as a limit "never changes its return type" (`repository-question-is-a-where`). Its "no
  filter after a read with a limit" is not met: the cut tests no field, and the row past the page
  becomes the cursor.
- `[N:ai] Assumed:` **a shared `ApiPage(...)`** waits for messages.
- `[N:ai] Assumed:` **the cursor's type.** `ChatId`, or an opaque string. Pick: `ChatId`, whose 400
  is already there. Cost: after a new order, a tab left open across its deploy fails to read the
  list at all until a reload, as its bundle expects a UUID; the roadmap's draft says "opaque".
- `[N:ai] Assumed:` **an unknown but well-formed cursor** answers 200 from its place, with no lookup;
  `userId` stays in the where.
- `[N:ai] Assumed:` **the page's size** is fixed at 50, no `limit` parameter. At a guessed 36 px a row
  that is 1,800 px.
- `[N:ai] Assumed:` **no system e2e:** 51 chats through the api are 51 asks.
- `[Q:ai]` Newest created first, as today, or by last activity? `[A]` By creation (a card, 2026-12-29).
- `[N:ai]` The line for `drizzle-descending-index-states-its-null-order` goes into this ticket's PR as
  a commit of its own, a proposal the owner accepts or strikes in its review.
- `[N:ai]` Built as L1.1 and L1.2, reviewed (Intent, Rules, Hunt), fixed as L1.3. No bug in the pages;
  the tests let a page serve `context` and a Run's `failure`, and no test read from a deleted chat's id.
- `[N:ai]` Found by the Hunt: with 200,000 newer chats of others, the first page of a user who holds 9%
  of all chats may walk `chats_pkey` backward, 24 ms in place of 0.4 ms. Left as it is, in `Later`.
- `[A:ai]` The draft ran on a scratch copy: `tsc -b` clean, 306 unit and 121 integration tests pass on
  Postgres 18.7, both foreign keys accept the turned key, a page takes about 0.1 ms at depth 90,000
  (the chat rows alone). In headless Chrome from another origin, 120 chats, the cursor's own deleted
  after the first page: 50, 50, 19, all distinct. `bun lint` and `make app-start` did not run.

## Knowledge

- `[D]` 2026-12-29: chats are listed by creation, the newest first, and the code starts by this plan
  (minimal). An order by last activity is a ticket of its own, after `stuck-runs`.

## Later

- Messages by pages, the same shape — the ticket `chat-history` — open. It turns
  `messages_id_chat_id_unique` to `(chatId, id)`, moves `chat-context-reader.ts:43` to the order by id
  in the same step, and settles `message.repository.e2e.ts:173`, "creation order, not id order".
- The sidebar that scrolls — the ticket `chat-list` — open
- Chats by last activity — L1's question — open
- A `limit` parameter — L1 — open
- The planner's walk of the primary key for a user who holds a large share of the table; the same is to
  be looked at for `messages` by `(chat_id, id)` — L1's Notes — open
- An unknown parameter is ignored, so `?before=` answers the first page again; the typed client cannot
  send one — `chat.http.ts`, the endpoint `list` — open
