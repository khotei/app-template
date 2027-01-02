# Regression

What to try by hand on the assembled app, what must be seen, and what is already known to differ:
for whoever is about to merge a change or an upgrade. An agent runs it by the
[`/regression`](../.claude/skills/regression/SKILL.md) skill.

## Which rows a change calls for

The rows that show what a change touches; after an upgrade, every row:

| The change touches | Rows |
|---|---|
| a use case, a repository or a table of the chat | S1–S8, S16, R1, R2, R11, F1–F5, F10, E1, E2, E8 |
| the identity or the user | S1, S11–S14, R6, R7, R14 |
| the assistant, its prompts or `application/core/kernel/llm` | S3–S5, F1, F3, E6 |
| the usage, a price or a limit | S3, S9, S10, R3–R5, R12, F3, F4, F10, E6 |
| the api's contract or its handlers | S1–S8, S10–S13, S16, R1–R11, E1, E3–E5, E7, E8 |
| the web | S11, S13–S15, S17–S20, R14, R15, F8 |
| a line of the logs | F1, F3–F6, F10 |
| a queue, its handler or its poll | S3–S5, F1–F5, F10, M1–M3 |
| the stack, a template or the settings | S1, S3, S11, R12, M1–M3, M5 |
| a pinned library, Bun or the emulator's image | every row |

## What the gates already cover

`make check` and `make test-e2e` prove each rule at its lowest seam, and the journey through the api
over a scripted language model
([testing.md](knowledge/testing.md#seams-what-each-kind-of-test-proves)). None of them starts the
processes of `make app-start` or the Lambdas, or calls the real provider. So a row here shows the
running app's answer and its log, not the rule behind it once more.

## How to start

`make app-start` runs the api and the workers as processes, `MODE=stack` as Lambdas
([tooling.md › Run and debug](knowledge/tooling.md#run-and-debug)). As processes, the
api listens on the tree's `PORT_BASE`, which is 3000 in the main tree, and the web on the port past
it; as a Lambda, the api answers at the `apps.api.url` the start prints.

**Before the first start:**

- Docker runs, and `ANTHROPIC_API_KEY` is set in the tree's `.env`
  ([tooling.md › Troubleshooting](knowledge/tooling.md#troubleshooting)).
- `ALCHEMY_FLOCI_IMAGE` is unset, in the shell and in `.env`, and the running `alchemy-floci` is at
  the image Alchemy pins: a start with another image recreates that one container and empties the
  stage of every tree ([runtime/CLAUDE.md](../runtime/CLAUDE.md)).

**Cost.** Every create, ask and retry reaches a billed provider, and a create with no title sends a
second, small request. The table's *Asks* column counts them: 22 for every row that can be run.
A reply interrupted once its answer began is charged to its user by what came of it, before that at
about $0.16 (E6).

The first terminal, where Ctrl-C stops the app. The log holds the database's password, which the
start prints on purpose, so it stays in a folder only you can read, and no line of it is pasted
anywhere:

```sh
RUN=$(mktemp -d) && echo "$RUN"
make app-start 2>&1 | tee -i "$RUN/start-1.log"   # start-2.log for the next start
```

The second terminal:

```sh
RUN=        # the folder the first terminal printed
BASE=3000   # the tree's PORT_BASE
API=http://localhost:$BASE   # under MODE=stack the apps.api.url the start prints, its last / off

# enter <user>: recognises the browser <user>, whose cookie its jar keeps
enter() {
  curl -s -m 30 -b "$RUN/$1.jar" -c "$RUN/$1.jar" -w '\n[%{http_code}]\n' -X POST "$API/identity"
}

# req <user> <method> <path> [curl's options]: the body, then the status and the time
req() {
  curl -s -m 30 -b "$RUN/$1.jar" -X "$2" "$API$3" -H 'content-type: application/json' \
    -w '\n[%{http_code} %{content_type} %{time_total}s]\n' "${@:4}"
}

# create <user> <text>: a chat with no title, <text> its first message
create() { req "$1" POST /chats -d "{\"message\":{\"text\":\"$2\"}}"; }

# ask <user> <chat id> <text>
ask() { req "$1" POST "/chats/$2/messages" -d "{\"text\":\"$3\"}"; }

# follow <user> <chat id>: each change of the chat's title and Run, until Ctrl-C
follow() { while sleep 0.2; do req "$1" GET "/chats/$2" | sed -n 1p; done | uniq; }

# logged <text>: how many lines of each start's log hold it, never the lines
logged() { grep -cF -- "$1" "$RUN"/start-*.log; }
```

At the end, `rm -r "$RUN"`. The stage and its data stay.

## The table

`holds` was seen on the day it names; `known deviation` says what is seen instead, and
[Known deviations](#known-deviations) why it is left or where it is open; `not run` says why, and
`not run yet` that nothing stands in its way. `on processes started by hand` says that
`make server-dev`, `make workers-dev` and `make web-dev` ran on the stage, not `make app-start`. A
log's level is the code's: under `make app-start` the terminal shows every line as `INFO`
([observability.md](knowledge/observability.md#where-to-look)).

### Success

| Id | Scenario | How | Must be seen | Asks | Status |
|---|---|---|---|---|---|
| S1 | A browser is recognised | `enter a` twice, then `req a GET /identity` | 201 with the same `userId` both times, then 200; the jar's line of `user_secret` starts with `#HttpOnly_` | 0 | holds, 2026-12-27 |
| S2 | A new chat with its first message | `create a 'My parrot is called Kiwi. Greet it.'`, its `id` kept as `CHAT` | 201 with `title` null and `run` `queued` | 1 | holds, 2026-12-27 |
| S3 | The first reply | `follow a "$CHAT"`, then `req a GET "/chats/$CHAT/messages"` | the Run `queued`, `started`, `completed`; two messages under `items`, the reply first; the reply is the message the Run's `assistantMessageId` names; until S9 has stored prices on the stage, one `usage priced by defaults` (Warning) for each billed request | 0 | holds, 2026-12-27; the page of messages not run yet |
| S4 | The title | the same `follow`; then `req a POST /chats -d '{"title":" Trip ","message":{"text":"Hi"}}'`, S8's spare chat, and a `follow` of it | a title of at most 120 characters, proposed once, for the chat created with none; `Trip` from the 201 on for the other | 1 | holds, 2026-12-27 |
| S5 | The context | `ask a "$CHAT" 'What is my parrot called?'` | a reply that names Kiwi | 1 | holds, 2026-12-27 |
| S6 | Lists, and reads by id | `req a GET /chats`, `"/chats/$CHAT/messages"`, one message by `"/chats/$CHAT/messages/<id>"`, one Run by `"/chats/$CHAT/runs/<id>"` | 200 each; the chats under `items`, newest first, with a `nextCursor` of null, as they are fewer than a page's 50; the messages so too, 30 to a page; a Run with no `failure` and no `usage` | 0 | holds, 2026-12-27; the page of chats 2026-12-29, seen with 120 seeded chats; the page of messages not run yet |
| S7 | A rename | `req a PATCH "/chats/$CHAT" -d '{"title":"  My parrot  "}'` | 200 with the title trimmed | 0 | holds, 2026-12-27 |
| S8 | A delete | `req a DELETE "/chats/<id>"` of S4's spare chat, twice, a read between | 204; 404 `ChatNotFoundError` on the read and on the second delete; gone from the list | 0 | holds, 2026-12-27 |
| S9 | The prices | `make llm-prices` twice, with the app up | `created` or `updated` a line per model where the page differs from the stage, then `unchanged` | 0 | holds, 2026-12-26 |
| S10 | The usage | `req a GET /usage` before S2's `create` and once S3's `follow` shows its Run completed and its title; again before S5's `ask` and once its Run is completed | 200 with `limitUsd`, `period`, `spentUsd` and `totals`; `calls` grows by two over the create with no title, the reply's request and the title's, and by one over the ask, the reply's; the tokens grow with them | 0 | holds, 2026-12-27 |
| S11 | The web's page, and the api read from its origin | `curl -s -o /dev/null -w '%{http_code} %{content_type}\n' "http://localhost:$((BASE + 1))/"`, and the same with `/nothing`; `req a GET /health -D - -H "origin: http://localhost:$((BASE + 1))"` | 200 `text/html`; 404 for `/nothing`, no page of the web; 200 `{"status":"ok"}` with `access-control-allow-origin` that origin and `access-control-allow-credentials: true`; under `MODE=stack` neither | 0 | holds, 2026-12-28 |
| S12 | A cookie nobody knows, at the recognition | `curl -s -w '\n[%{http_code}]\n' -c "$RUN/d.jar" -X POST "$API/identity" -H 'cookie: user_secret=made-up'`, then `req d GET /identity` | 201 with a new `userId` and a fresh cookie, not 401; then 200 with that `userId` | 0 | holds, 2026-12-27 |
| S13 | The page knows its user | in a browser with no cookie of `localhost`, the network tab open: the web's address, then a reload | one `POST /identity` 201, then one `GET /identity` 200; a cookie `user_secret`, `HttpOnly`; after the reload both again, with the same `userId` | 0 | holds, 2026-12-28 |
| S14 | A browser that keeps no cookie | in a browser set to block the cookies of `localhost`: the web's address | "Your browser blocks cookies. Allow them for this site, then reload the page." in place of the page, beside the side panel, no "Try again" and no call after `GET /identity`; the page, once they are allowed and it is reloaded | 0 | holds, 2026-12-28 |
| S15 | A chat in the browser | the web's address, the network tab open: type "Plan a weekend in Lisbon" and press Enter; once the reply is there ask "And in Porto?"; reload the page | the address becomes `/chats/<id>`; the question at the right, "Thinking" under it, then the reply, with one `GET …/messages` as the chat opens and 2 s after an ask, more every 2 s while the Run is `queued`, then one `GET …/runs/<run>` about every 2 s, and one `GET …/messages` as the Run ends, none after; the panel opens beside the chat, by one `GET /chats`, the chat first in its list as "Untitled chat" with a dot, and one `GET /chats/<id>` about every 2 s until the dot is gone and its title there, and none after; one more `GET /chats` at the second question, and the dot again until its reply; the second question stands at once and the field is empty, the cursor still in it; after the reload the same four messages, and `POST /identity` before anything of the chat or the list | 2 | holds, 2026-12-29; the list's part and the reads of the Run not run yet |
| S16 | A Cancel | on processes started by hand with no worker: `create a 'Hi'`; `req a POST "/chats/<id>/runs/<run>/cancel"` twice; then an `ask`; at the end `req a DELETE "/chats/<id>"`, as its events wait in the queues and the next start with a worker would answer them, billed | 200 with the Run `cancelled`, then 409 `RunFinishedError`; the ask is 202 | 0 | holds, 2026-12-29 |
| S17 | The side panel | in a window 1440 px wide, S15's chat: press the button at the panel's top, hover the icon under it, press that icon, then Back; reload the page. In one 390 px wide, that chat: press the button at the top, then Escape; open it again and press beside it; again, and swipe it left; again, and press New chat | open beside the chat, "App Template", New chat, the list of chats with this chat's row the current one, and "Guest" in it; narrowed by its button to a rail of icons with no list, "New chat" in a tip; still a rail on `/` and back in the chat; open after the reload, the list there again. On the phone a drawer from the left over a darkened page, the list in it; each of the four closes it, the first three with the focus back on the button, New chat on `/` with the cursor in the field | 0 | holds, 2026-12-29; the list's part not run yet |
| S18 | The list of chats | on processes started by hand, their terminals beside the browser, as a tab shown again reads the list by itself: [the older chats](#the-older-chats). In a window 1440 px wide, the network tab open, a chat of the list: scroll the list to its end; press New chat and ask "Plan a day in Porto"; once the reply is there reload the page, Ctrl-C in the terminal of `make server-dev`, scroll the list to its end, `make server-dev` again, press "Try again"; Ctrl-C there again, ask, `make server-dev` again, press the "Try again" of the list. In one 390 px wide: open the drawer and press the row of another chat; open it again and press the row of the chat that is open | 50 rows, then the older ones, by one `GET /chats?cursor=<id>` as the end comes near, and no call at the end; the new chat first, "Untitled chat" with a dot, then the dot gone and its title there, with no reload; "Older chats could not be read." under the last row, then the older ones; "Your chats could not be read." over the rows, which stay, then the rows alone; on the phone the chat pressed is open and the drawer closed, by the row of the open one too | 1 | not run yet |
| S19 | A long chat scrolled up | a chat of 70 messages of the browser's user, put into the stage's database, open in a window 1440 px wide, the network tab beside it: scroll up slowly, then at once to the very top; reload, go to New chat and Back, scroll to the very top; reload, set the network to Offline, scroll to the very top, set it back, then press Try again by the keyboard; the same in a window 390 px wide; reload with the page zoomed out until its 30 messages do not fill the window | `GET …/messages` once as the chat opens and once with a `cursor` as each top comes near, 30, 30 and 10 messages, none after; the text in sight stays where it was as each page comes; after Back the older messages are read on to the first one; offline "Older messages could not be read." and Try again in sight over the messages, not asked for again by itself once back online; after the press the page, and PageUp scrolls on; zoomed out, older messages are read with no scroll until the window is full | 0 | not run yet |
| S20 | Many messages from another tab | S19's chat in two tabs, one of them scrolled up to the middle of its older messages; 40 messages put into the stage's database, then that tab shown again; the same with the second `GET …/messages` blocked in the network tab, then let through | `GET …/messages` once without a `cursor` and once with one; the text in sight stays where it was; every message stands once, down to the first ones read; blocked, "The messages could not be read. Checking again." with the messages as they were, and all of them within about 10 s of the block's end | 0 | not run yet |

### Refusals

A refusal stores nothing: for an ask, `req a GET "/chats/$CHAT/messages"` lists the same messages
after it, for a create, `req a GET /chats` the same chats. A limit is switched on in the shell of the
start, never in `.env` ([the starts](#the-starts)).

| Id | Scenario | How | Must be seen | Asks | Status |
|---|---|---|---|---|---|
| R1 | An ask while a Run is active | an `ask` right after S2's create | 409 `RunActiveError`, its `id` the active Run's | 0 | holds, 2026-12-27 |
| R2 | A retry of what did not fail | `req a POST "/chats/<id>/runs"` on a chat whose newest Run is active, and one whose newest is completed | 409 `RunNotRetryableError` | 0 | holds, 2026-12-27 |
| R3 | A user past their spend limit | [a start](#the-starts) with the limit, after F1 or F3; an ask by user `a`, who has spent (`req a GET /usage`), and a retry in a chat whose newest Run failed (F1's or F3's) | 429 `LlmUsageLimitReachedError` with `renewsAt` for both; `GET /usage` shows `spentUsd` equal to `limitUsd` | 0 | holds, 2026-12-27, on processes started by hand |
| R4 | The global budget spent | [a start](#the-starts) with the budget, once anyone has spent since 00:00 UTC; an ask by `a`, a retry in a chat whose newest Run failed, and a create by a new user (`enter c`, then `create c 'Hi'`) | 429 `LlmUsageGlobalBudgetReachedError` for all three, `renewsAt` the next 00:00 UTC; `req c GET /chats` lists none | 0 | holds, 2026-12-27, on processes started by hand |
| R5 | A user at their limit of active Runs | [F3's start](#the-starts), and during its reply an ask in another chat | 429 `RunLimitReachedError` with the `userId` | 0 | holds, 2026-12-27, on processes started by hand |
| R6 | Another user's chat | `enter b`, then `b` reads the chat of `a`, its messages, one message, one Run, asks, retries, cancels its Run, renames, deletes | 404 on all nine: `ChatNotFoundError`, for one message `MessageNotFoundError`, for one Run and its Cancel `RunNotFoundError`; the chat of `a` unchanged | 0 | holds, 2026-12-27; its Cancel 2026-12-29 |
| R7 | No cookie, or a made-up one | `curl -s -w '\n[%{http_code}]\n' "$API/chats"`; the same with `-H 'cookie: user_secret=made-up'` | 401 `IdentityUnknownError` for both | 0 | holds, 2026-12-27 |
| R8 | A wrong body of an ask or a create | [the bodies](#wrong-bodies) | 400 `RequestInvalidError` with at least one of `issues` | 0 | holds, 2026-12-27 |
| R9 | A wrong title | `req a PATCH "/chats/$CHAT" -d '{"title":" "}'`; the same with no title, and one of 300 characters | 400 `RequestInvalidError`, its issue's `path` `title` | 0 | holds, 2026-12-27 |
| R10 | An unknown id, and an id of no shape | a chat, a message and a Run read by a random UUID; an ask, a retry, a rename and a delete on a chat of a random UUID; `req a GET /chats/abc`, `req a GET '/chats?cursor=abc'`, `req a GET "/chats/$CHAT/messages?cursor=abc"` | 404 with the tag of what is missing, `ChatNotFoundError` for the four writes; 400 `RequestInvalidError`, its issue's `message` `Expected a UUID` and its `path` the parameter's name (`chatId`, `cursor`) | 0 | holds, 2026-12-27; the cursor's 400 2026-12-29, of the messages not run yet |
| R11 | An ask and a second retry while a retry's Run is active | right after F2's retry, in its chat: the same retry again, and an `ask` | 409 `RunNotRetryableError` for the retry, 409 `RunActiveError` for the ask | 0 | holds, 2026-12-27, on processes started by hand |
| R12 | A limit switched on wrongly | `USER_SPEND_LIMIT_ENABLED=true make app-start` with `USER_SPEND_LIMIT_USD` neither in the shell nor in `.env`; then `USER_SPEND_LIMIT_ENABLED=maybe make app-start`; each to a log of its own | the api fails at its start with a `ConfigError` | 0 | not run yet: only read in the code |
| R14 | The cookie deleted while a chat is open | S15's chat: delete `user_secret` of `localhost` in the browser's storage tab, then ask | a notice that stays, "The app no longer recognises you, and your chats are out of reach. Reload the page."; "Your message was not sent." under the field, the text still in it, Send off, the messages still shown; no call after the ask, one read of the messages and one of the list, each 401, and nothing said of it in the list; after a reload "Chat not found.", as the browser is a new user | 0 | holds, 2026-12-29; the list's part not run yet |
| R15 | An address of no chat | in the browser `/chats/<a random UUID>`, then the link it shows; `/chats/abc` | "Chat not found." with "Start a new chat" and no field, one read alone of its messages, beside the list's; the link opens `/` with the cursor in the field; for `abc` a 404 of the web's server | 0 | holds, 2026-12-29; the list's part not run yet |

### Failures and logs

| Id | Scenario | How | Must be seen | Asks | Status |
|---|---|---|---|---|---|
| F1 | A failed Run | [a start](#the-starts) with a made-up key, then `create a 'Hi'` | 201, then the Run `failed`, its `status` the only word of it on the wire, no text of the provider; one `reply failed` and one `title skipped`, both Warning | 1 | holds, 2026-12-27 |
| F2 | Its retry | the next plain start, `req a POST "/chats/<id>/runs"` | 202 with a new Run, which completes; the first stays `failed`; the chat stays untitled, as a retry asks for no title | 1 | holds, 2026-12-27, on processes started by hand |
| F3 | Ctrl-C during a reply | `ask a "$CHAT" 'Write a story of 3,000 words.'`; Ctrl-C in the first terminal while it is `started`; start again; retry | the Run `failed`, not stuck; within about 30 s of the start one `reply skipped` (Info); the retry completes; `reply interrupted` (Warning) at the stop | 2 | known deviation, 2026-12-26: [no `reply interrupted`](#known-deviations); 2026-12-27, on processes started by hand, the line was logged |
| F4 | A worker killed during a reply | the same ask, then [the kill](#the-kill); read the chat, ask, retry; start again; retry | before the restart 409 `RunActiveError` for the ask and 409 `RunNotRetryableError` for the retry; after it one `reply failed` (Warning) with `RunStartedError`, the Run `failed`; the retry completes; a usage for the killed request | 2 | known deviation, 2026-12-27, on processes started by hand: [until the restart nothing reports it, and its usage is lost](#known-deviations) |
| F5 | A delete during a reply | `create a` with the text of F3's ask, then `req a DELETE "/chats/<id>"` while it is `started` | 204, then 404 on every read; about 2 s later one `reply skipped` (Info) with `RunNotFoundError` and no `queue message failed`; `title skipped` (Info) where the title's work had not yet read the message | 1 | not run yet since a reply ends with its Run; [a delete right at its start](#known-deviations) still logs the Error |
| F6 | What the logs hold | [the counts](#the-logs), after the last row | 0 cookies, 0 texts of messages, 0 made-up keys; every 500 one this regression provoked | 0 | holds, 2026-12-27, the texts not counted in the last lines of the last log |
| F7 | A queue that refuses | the emulator would have to refuse a send, a receive, a hide or a delete | `message not queued` (Error) and the Run `failed`, or for the title's event also `chat initialization skipped` (Info), the chat untitled; `queue receive failed`, `message not hidden`, `message not deleted`, `queue batch not settled` (Warning) | 0 | not run: one emulator serves every tree of the machine, so it is never broken by hand; the send's half is a system test's |
| F8 | The api stopped while a chat is open, and back | on processes started by hand, S15's chat open: Ctrl-C in the terminal of `make server-dev`; ask; `make server-dev` again | "The server is not answering" in a notice that goes after 5 s and is back at each failed read, one about every 10 s; "The messages could not be read. Checking again." under the messages, and "Your message may have been sent." under the field, the text still in it, Send off; within about 10 s of the api's return the messages alone and Send on, with no reload; over the list what S18 says of it, until its "Try again" | 0 | holds, 2026-12-29; the list's part not run yet |
| F10 | A Cancel during a reply | the ask of F3, and the Cancel while it is `started`; an `ask` at once | 200, and the ask 202 and answered; about 2 s after the Cancel one `reply skipped` (Info) with `RunFinishedError` and no `queue message failed`, no reply of it in the messages; one more call in `GET /usage` for it, at far less than $0.16 | 2 | holds, 2026-12-29, on processes started by hand: `reply skipped` after 0.9 s, the cut request $0.006 |

### Edge cases

| Id | Scenario | How | Must be seen | Asks | Status |
|---|---|---|---|---|---|
| E1 | Two asks of one chat at the same instant | [the race](#the-race) | 202, and 409 `RunActiveError`; one message stored | 1 | known deviation, 2026-12-27: [a bare 500 for the second](#known-deviations) |
| E2 | Two retries at the same instant | on F1's failed Run, in place of F2's one retry: two `req a POST "/chats/<id>/runs"` as in [the race](#the-race) | 202 and 409, one new Run | 0 | not run yet: by the code the second is E1's 500 |
| E3 | A content type that is not JSON | `curl -s -b "$RUN/a.jar" -w '\n%{http_code}\n' "$API/chats/$CHAT/messages" -H 'content-type: text/plain' -d '{"text":"hi"}'`; the same type on a rename, `-X PATCH "$API/chats/$CHAT"` with a `title` | a status the contract lists, nothing stored | 0 | known deviation, 2026-12-27: [415 in plain text](#known-deviations) |
| E4 | Half an emoji pair in a text | `req a POST "/chats/<id>/messages" -d '{"text":"half \ud83d"}'`, then read the message | one text in both answers, or 400 | 1 | known deviation, 2026-12-27: [the read differs from the ask's answer](#known-deviations) |
| E5 | A wrong method, or no such route | `req a PUT /chats`; `req a GET /nothing` | 404 with an empty body, which is Effect's router's | 0 | holds, 2026-12-27 |
| E6 | The usage of an interrupted reply | `req a GET /usage` before F3's ask and after its restart | one call more, `spentUsd` up by far less than $0.16 once its answer began, by about $0.16 before that; before the retry: an [estimate by design](knowledge/ai.md#each-requests-usage), from the text that came or, with none, from the request's size | 0 | not run yet since requests are streamed |
| E7 | No content type, and an unknown field | `curl -s -b "$RUN/a.jar" -w '\n%{http_code}\n' -X PATCH "$API/chats/$CHAT" -H 'content-type:' -d '{"title":"My parrot"}'`; `req a PATCH "/chats/$CHAT" -d '{"title":"My parrot","color":"green"}'` | 200 for both: a body with no type is read as JSON, and the field is ignored | 0 | holds, 2026-12-27 |
| E8 | An ask its client aborts, then a second ask; a create its client aborts | [the abort](#the-abort), in a chat with no active Run | `[000` for the first, 409 `RunActiveError` for the second, its `id` the first's Run; then that Run `completed`, and a list that holds the first text and its reply and not the second text: the aborted ask goes on to its end; so does the aborted create, whose chat is the newest of the list, its Run `completed` | 2 | holds, 2026-12-27 |

### Modes

| Id | Scenario | How | Must be seen | Asks | Status |
|---|---|---|---|---|---|
| M1 | The start as Lambdas | `make app-start MODE=stack` | `Done:` with no failure; `req a GET /health` 200 | 0 | holds, 2026-12-26 |
| M2 | The same journey | S1–S8, R1, R2, R6, R8 with user `a` and a new one | the same answers, slower; the chats of the earlier starts still there | 3 | holds, 2026-12-26: reply in about 1.9 s |
| M3 | The way back | Ctrl-C, then `make app-start MODE=local` once | `Done:`; the Lambdas removed, the resources and their data kept | 0 | holds, 2026-12-26 |
| M4 | The Lambdas' logs | F1 under `MODE=stack`, read in floci's CloudWatch Logs | the lines of F1, with their levels | 1 | not run: no command to read them is written down |
| M5 | The first start of a tree | `make app-start` in a new worktree, whose stage holds no app; never by emptying a stage | `Done:` with no failure, the database and the queues created and the migration applied; `req a GET /health` 200 | 0 | holds, 2026-12-26 |

### Stress

None has been run: every ask is billed, and nothing in the app can put a stub in the provider's
place. The [load stand](roadmap.md#from-chat-domain-unions) is the roadmap's.

| Id | Scenario | What must be seen | Status | What it needs |
|---|---|---|---|---|
| L1 | Many users ask at once | every ask 202 or a refusal of the contract; every Run ends; no user reads another's | not run: billed | the stub, and a driver that makes users, asks and follows |
| L2 | A backlog of a queue | a process handles at most 100 messages of a queue at once, the rest wait in it and all end; a title does not wait behind replies | not run: billed | the stub answering slowly, and the queue's depth read |
| L3 | A provider that is slow or refuses for a while | a refusal worth repeating asked again twice, 1 s then 2 s apart, then the Run `failed`; a cut connection never asked again ([ai.md](knowledge/ai.md#failures-and-retries)) | not run: no way to provoke it | the stub, told to delay, refuse or cut |
| L4 | A restart under load | every Run found started is `failed`, every queued one ends, none stays active | not run: billed; F3 and F4 show it for one Run | the stub, the driver and a stop in the middle |
| L5 | One user's asks sent together, near a limit | past the limit by what was in flight, no further ([`active-runs-hardening`](roadmap.md#39-active-runs-hardening)) | not run: billed | the stub and the driver |

## The blocks the table points to

### The starts

One start a row, in the first terminal; Ctrl-C ends the one before it, only once its log says
`[workers-dev] updated`, some seconds after the health answers: stopped sooner, the next start may
exit with 3 ([aws.md](knowledge/aws.md#when-the-stand-fails)). The shell's variables win over
`.env`, which stays as it is.

```sh
# F1
ANTHROPIC_API_KEY=made-up-key make app-start 2>&1 | tee -i "$RUN/start-2.log"
# R3
USER_SPEND_LIMIT_ENABLED=true USER_SPEND_LIMIT_USD=0.0001 \
  make app-start 2>&1 | tee -i "$RUN/start-3.log"
# R4
GLOBAL_BUDGET_PER_DAY_ENABLED=true GLOBAL_BUDGET_PER_DAY_USD=0.0001 \
  make app-start 2>&1 | tee -i "$RUN/start-4.log"
# R5 and F3
USER_ACTIVE_RUNS_LIMIT_ENABLED=true USER_ACTIVE_RUNS_LIMIT=1 \
  make app-start 2>&1 | tee -i "$RUN/start-5.log"
# F3's restart, plain, for F2 and F4 too
make app-start 2>&1 | tee -i "$RUN/start-6.log"
# F4's restart, plain
make app-start 2>&1 | tee -i "$RUN/start-7.log"
```

### The older chats

More chats than a page's 50, unbilled: each has a title, and its Run is cancelled while no worker
runs. On processes started by hand, `make workers-dev` not yet run, in the console of the web's page:

```js
const api = `http://localhost:${location.port - 1}`
const post = async (path, body) => {
  const answer = await fetch(api + path, {
    method: 'POST',
    credentials: 'include',
    headers: { 'content-type': 'application/json' },
    body,
  })
  return answer.json()
}
for (let n = 1; n <= 51; n++) {
  const body = JSON.stringify({ title: `Chat ${n}`, message: { text: 'Hi' } })
  const { id, run } = await post('/chats', body)
  await post(`/chats/${id}/runs/${run.id}/cancel`)
}
```

Run `make workers-dev` only once the last `POST …/cancel` in the network tab is 200: it then logs one
`reply skipped` (Info) for each, with `RunFinishedError`, and asks the provider nothing.

### Wrong bodies

```sh
for body in '{"text":' 'text' '[]' '{}' '{"text":null}' '{"text":7}' '{"text":""}' \
  '{"text":"  "}' '{"text":"a\u0000b"}' "{\"text\":\"$(printf 'x%.0s' {1..20001})\"}"; do
  req a POST "/chats/$CHAT/messages" -d "$body"
done
req a POST "/chats/$CHAT/messages"   # no body
for body in '{}' '{"message":{}}' '{"message":{"text":"  "}}' \
  '{"title":null,"message":{"text":"Hi"}}' '{"title":"  ","message":{"text":"Hi"}}'; do
  req a POST /chats -d "$body"
done
req a POST /chats   # no body
```

### The kill

The worker is found by its inspector's port, `PORT_BASE` plus 3. Kill it only if `ps` shows
`workers.main.ts`.

```sh
WORKER=$(lsof -ti "tcp:$((BASE + 3))" -sTCP:LISTEN)
ps -o pid=,command= -p "$WORKER"
kill -9 "$WORKER"
```

### The race

```sh
ask a "$CHAT" 'One' & ask a "$CHAT" 'Two' & wait
```

### The abort

The first curl gives up after 20 ms, and the pause leaves the first ask time to store its Run:

```sh
req a POST "/chats/$CHAT/messages" -d '{"text":"One"}' -m 0.02; sleep 0.2; ask a "$CHAT" 'Two'
follow a "$CHAT"   # until the Run whose id the 409 named is completed
req a GET "/chats/$CHAT/messages"
req a POST /chats -d '{"message":{"text":"Three"}}' -m 0.02; sleep 5; req a GET /chats
```

`[000` printed first shows the abort. `[202` there means the ask ended before it: lower `-m`. `[000`,
then `[202` for the second, means the abort came before the ask had begun: raise `-m`. If no `-m`
gives `[000` and then the 409, and the first is never seen as `[202`, that is a difference to report,
not a timing to tune. So is a Run that the 409 named and that never completes.

The last line aborts a create, and is read by the list, as no second request follows it. `[000`, with
a new chat first in the list, shows the abort. `[201` means the create ended before it: lower `-m`.
`[000` with no new chat in the list means the abort came before the create had begun: raise `-m`. A
new chat whose Run never completes is a difference to report.

### The logs

Counts alone: a line may hold what must not be shown.

```sh
awk '$6 == "user_secret" { print $7 }' "$RUN"/*.jar > "$RUN/cookies"
grep -cFf "$RUN/cookies" "$RUN"/start-*.log
logged 'My parrot is called'
logged ''  # put in a phrase of F3's or F4's reply: they answer the same ask as F5's
logged 'made-up-key'
logged 'queue message failed'      # none, but for F5's known deviation
logged 'reply skipped'             # F3's, F5's and F10's
logged 'reply failed'              # F1's and F4's
logged '"http.status": 500'        # one per known E1 or E2
logged 'usage priced by defaults'  # S3's, until S9 has stored prices
logged 'runs_chat_id_active_index' # E1's: a 500 logs its cause in place of `Sent HTTP response`
```

## Known deviations

What a regression run sees and does not report as new:

- **E1, the lost race is a bare 500, not a 409.** Both asks read the chat before either writes, and
  the database's unique index refuses the second. Accepted: one message is stored, nothing is billed
  twice, and the window is narrow ([database.md › Guards](knowledge/database.md#guards)).
- **E3, a wrong content type is answered 415 in plain text**, which the contract does not list: it
  is Effect's own answer, given before the body is read. Left: the caller broke the contract, and
  nothing is stored.
- **E4, half an emoji pair is taken.** The ask's answer repeats it, and a later read shows `U+FFFD`
  in its place. Left: only a broken client sends it.
- **F3, `reply interrupted` never reaches the terminal** at Ctrl-C, though the Run is failed
  correctly, and the reply's handler logs it on an interrupt. Open:
  [roadmap.md](roadmap.md#from-chat-domain-unions).
- **F4, a dead worker goes unnoticed under `make app-start`.** Nothing restarts it and no line says
  so; its Run stays `started`, and the chat refuses every ask and retry with 409 until the app is
  started again, or the user cancels the Run, which frees the ask alone. Open: [roadmap.md](roadmap.md#from-chat-domain-unions).
- **F4, the killed reply leaves no usage**, as the process that would have written it is gone, so a
  limit misses that request, though [ai.md](knowledge/ai.md#each-requests-usage) promises a usage
  for every request the provider may bill. Whether the provider billed it was not seen. Open:
  [roadmap.md](roadmap.md#from-chat-domain-unions).
- **F5, a delete right at the reply's start**, between the Run's start and the reply's first read of
  the chat, still ends in one `queue message failed`, with `ChatNotFoundError`, that names no chat and
  no user, and one more delivery, skipped. Left, as no work is lost and the window is a moment:
  [roadmap.md](roadmap.md#from-chat-domain-unions).

## Not covered

No row reaches these:

- **The context's compaction**, near 800,000 tokens
  ([ai.md](knowledge/ai.md#the-context-and-its-compaction)): a chat that long costs too much to
  build by asking.
- **A provider's timeout or overload:** it cannot be provoked without a stub (L3).
- **An answer cut or empty:** one the language model refuses, ends at 16,000 tokens or leaves blank
  gives `reply failed` (Warning), the Run `failed` and a usage all the same; no ask provokes it for
  sure.
- **A queue message that does not decode** (`queue message does not decode`, Error): the app sends
  only what it can read.
- **The race under `MODE=stack`:** tried once, it gave 202 and 409, probably with no overlap; by the
  code E1's 500 can happen there too, and M2 leaves it out, as a pair costs an ask and may miss.
- **A deploy on AWS:** the rows run on floci alone
  ([`aws-deployment`](roadmap.md#9-aws-deployment)).
