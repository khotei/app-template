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
| L1 | Ask, see the reply, ask on, in plain text, with every error and state; the "API status" panel goes · `make app-start`: ask on `/`, get the reply, ask again, reload | minimal | build | in progress |
| L2 | The design's look: a reply in Markdown, a code block with Copy, the orb and the prompts of Home, the seconds beside "Thinking", the counter of a long text, a narrow screen · the same, beside the design | minimal | build | todo |

Resume: L1, its Shape being drafted. Reread `.claude/skills/lab/SKILL.md`, then `step.md`.

## L1 — Ask and see the reply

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
  out of reach — `apps/ui/application/generic/identity/commands/authenticate-user.command.ts` — open
- A question sent twice where the api took it and its answer was lost on the way — L1 — open
