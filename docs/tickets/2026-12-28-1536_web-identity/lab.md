# The web knows its user

Flow: lab · Branch: `feat/web-identity`

## Intent

`[N:ai]` Proposed, for the owner to rewrite:

When a page opens, the browser tells the api who its user is: a new browser gets a new user and a
cookie for a year, one that comes back gets the same user. From then on any call that needs a user
just works: "register and authenticate user on start, so after we could use guarded api". Whoever
writes such a call does nothing for it, as the page is drawn only once the api knows the user.

No-gos: no sign-in, account or session; no chat on the page; in the minimal size, nothing new to see
on the page; no user in the server's render; no change of how the secret is stored; no `MODE=stack`
page.

## Context

The owner's words, 2026-12-28:

> start implement user identity which will register and authenticate user on start, so after we
> could use guarded api

> after merge we will start new ticket about integrating identity into web

> start lab on it

**The idea.** The api has it; no page calls it.

- `[A:ai]` `POST /identity` always answers 201 with the user's id and the cookie `user_secret`: the
  same user for a cookie it knows, its year renewed, and a new user for a missing, unknown or
  malformed one (`apps/api/identity/identity.handler.ts:30`,
  `application/generic/identity/services/identity-authenticator.ts`). A failing database registers
  nobody.
- `[A:ai]` All ten calls of `chats`, `GET /usage` and `GET /identity` answer 401
  `IdentityUnknownError` without it, so the chat window waits for this ticket.
- `[A:ai]` The architecture's lab sketched the web's part: `RecognisedApiClient`, "the client once
  `POST /identity` answered; the repositories ask for it"
  (`docs/tickets/2026-12-27-1436_frontend-architecture/lab.md:123`).

**The requirements.**

- `[A:ai]` The page calls it from the browser and never while the server renders: each fetch of the
  HTML would register a user (`server-render-holds-no-user`, `apps/ui/web/CLAUDE.md` on `root/`).
- `[A:ai]` A guarded call waits for the answer; what needs no user does not.
- `[A:ai]` On a tree's stage page and api are two origins, and a browser refuses `*` for a call with
  a cookie. The api names the web's origin and allows credentials, and the page sends them. Run over
  the api's routes in Chromium: 200, 201, 401, 404 and 500 all come back right.
- `[A:ai]` A user is an anonymous browser, never an account: no sign-in, no session
  (`docs/knowledge/glossary.md:17`).

**The risks.** Runs were in Chromium, over the api's routes with users in memory.

- `[A:ai]` **A page of another site replaces the user**, whose chats are then out of reach for good:
  a form it posts to `/identity` carries no cookie, so the api answers a new one. Seen. It is there
  today and is the roadmap's line of `security-hardening` (`docs/knowledge/roadmap.md:227`); this
  ticket gives every visitor a cookie to lose.
- `[A:ai]` **Unverified: a deploy may answer one user with another's data.** The Router's cache key
  leaves cookies out (`repos/alchemy/packages/aws/src/Website/Router.ts:253`), the api sends no
  `Cache-Control`, and [CloudFront's
  guide](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/RequestAndResponseBehaviorCustomOrigin.html)
  says that requests of one key at one moment may share one answer. Read, never run on AWS. It is
  live with the first guarded `GET`.
- `[A:ai]` **Two tabs opened at once in a new browser make two users**, and the later cookie wins.
  Seen. A chat written in the first tab before the second's answer would be lost; today a page
  writes none.
- `[A:ai]` Two trees on one machine share the cookie, as a browser tells no port apart: opening tree
  B drops tree A's user. Seen between two ports.
- `[A:ai]` A browser that blocks cookies gets a new user at each load, and each guarded call answers
  401. Seen.
- `[A:ai]` A crawler that runs scripts registers a user at each render: two rows, no model's cost.
  The roadmap's `identity-cost` holds it.

**The constraints.** `MODE=stack` stays without an api for the page, as floci answers the preflight
itself (`docs/knowledge/aws.md:74`). Safari and Firefox were not run.

Stale in the docs, found on the way: the roadmap's `web-app` polls a message "until it is terminal"
(`docs/knowledge/roadmap.md:57`), where a message has no status; and the architecture's lab still
calls its L2 in progress, though it is merged (#244).

## Fit

Already there: `POST /identity` and its cookie (`apps/api/identity/identity.handler.ts:30`); the
guard on every call that needs a user; the web's one `ApiClient`; the notice of a lost api.

Across the layers. Built once on a copy of 6411888c, 383 lines added (about 120 code, 238 tests, 25
docs) and 81 removed; there `tsc -b`, `bun lint`, 560 unit tests and `vite build` passed.

- **`IdentityMiddleware`**, `application/public/rest-api/identity/identity.middleware.ts:14`, takes
  `requiredForClient: true`, so a client that does not say what it does before a guarded call fails
  `tsc` (TS2375, seen). Its `clientError` names what `recognise` can end in.
- **Its client half**, private to `apps/ui/kernel/api/api.client.ts`, inside `ApiClient.layer`:
  `HttpApiMiddleware.layerClient`
  (`repos/effect/packages/effect/src/http-api/HttpApiMiddleware.ts:626`). Before a guarded call it
  waits for one shared `POST /identity`, kept by `Effect.cachedWithTTL`: a success for the client's
  life, a failure for nobody. First of its kind, searched: `layerClient`.
- **`recognise`**, `application/public/rest-api/identity/identity.http.ts:11`, requires the header
  `x-requested-with: fetch`, which no form can send. The eight typed calls in tests pass one
  constant, `recognition` (`identity.handler.test.ts`, `apps/e2e/api/chat.e2e.ts`); the raw call
  there, the README's curl and the two of `regression.md` add it.
- **`ApiRoutesLayer`**, `apps/api/api.layer.ts:33`: every answer is `Cache-Control: no-store`, a 401
  and a 404 too, by `HttpRouter.middleware(…, { global: true })`; its `HttpRouter.cors()` goes.
- **`WebOriginLayer`**, the same file, in the api's process alone: CORS for `WEB_ORIGIN`, with
  credentials. From the `HttpRouter.cors()` line it replaces.
- **`WEB_ORIGIN`**, `kernel/config/app-env.ts:42`, from `runtime/common/app-env.ts:139`, which hands
  the same value to `runtime/app.stack.ts:113`.
- **`ApiHttpClientLayer`**, `apps/ui/web/app/infra/api-http-client.layer.ts:46`, sends the cookie:
  `credentials: 'include'`.

Through the module `apps/ui/application/generic/identity/`:

- **`AuthenticateUser`**, `commands/authenticate-user.command.ts`: a Command that makes the guarded
  `GET /identity` and answers nothing. Entry `@app-template/ui/identity/logic`, as the folder's
  `CLAUDE.md` has it. First of its kind, searched: `Command.Service`.
- **`PagesContainer`**, `apps/ui/web/pages/pages-container.component.ts:20`, runs it from `init` and
  provides its layer; `PagesContainerNoDeps` leaves it open. From
  `apps/ui/web/features/health/health-panel.component.ts:28`.

Decisions in it:

- The review replaced the first sketch, a part of the page that recognised its user and drew every
  guarded feature inside it: two of them on a page made two users, and `ApiClient` still let a
  guarded call through outside it. Both seen.
- The `GET` is the smallest call that needs a user, so the client itself sends the `POST` first, and
  it shows whether the browser kept the cookie. Cost: one more request a page load.
- `[N:ai] Assumed:` a required header, or `Sec-Fetch-Site`. The header: the contract shows it, and a
  call without it gets a 400 that names it; it touches `identity.http.ts` and the callers above. The
  other touches `identity.handler.ts` alone, but no contract shows it and a shell sends none.
- `[N:ai] Assumed:` on a tree's stage the web's one origin, or the `*` of the owner's "Cors for now
  we could set to '*'" (L1.11 of the architecture's lab). The origin: a browser refuses `*` for a
  call with a cookie. It touches `WebOriginLayer`, `WEB_ORIGIN` and the stack; a page opened at
  `127.0.0.1` is refused. Keeping `*` touches nothing, and no guarded call of the page works there.
- `[N:ai] Assumed:` on a deploy no CORS header, or today's `*`. None: page and api share one origin
  there. Cost: a page of another site can no longer read `/health`. Keeping `*` adds a CORS layer to
  `ApiFunction` in `runtime/apps/api.app.ts`, for no caller there is.
- `[N:ai] Assumed:` the Command runs in `PagesContainer`, or in a component of its own beside the
  page. The container: no new component, and it outlives a change of route. Cost: a bug in the call,
  not a lost api, stops the whole page (seen); a component with a `fallback` would fail alone.

## Options

**Minimal**, recommended. Guarded calls work from the start of the page, which looks the same.

| Step | Goal, and how to see it | Pass | Kind |
|---|---|---|---|
| L1 | The api takes the web's cookie, lets no cache store an answer and refuses a form · `make app-start`, then `curl -i -X POST localhost:3000/identity`: 400, and 201 with `-H 'x-requested-with: fetch'` | minimal | build |
| L2 | The user is known as the page opens · `make app-start`, the web with the network tab open: one `POST` and one `GET /identity`, a cookie; a reload gives the same `userId` | minimal | build |

Trade-off: a user whose browser blocks cookies is told nothing. Risk: L1 changes the contract, so a
script that posts to `/identity` without the header gets a 400. Leaves L3, L4 and L5 to `Later`.

**Medium**, the minimal and:

| Step | Goal, and how to see it | Pass | Kind |
|---|---|---|---|
| L3 | Two tabs opened at once in a new browser are one user, by Web Locks around `recognise` · two tabs of a clean profile: one `userId` | right | build |
| L4 | The page says that the browser blocks its cookies, from the 401 of `AuthenticateUser` · block the site's cookies, reload: one line on the page | right | build |

Trade-off: L3 adds a port that only a browser closes; L4 gives the Command an answer and the
container a Model. Risk: a tab whose `POST` hangs holds the others. Leaves L5 to `Later`.

**Full**, the medium and:

| Step | Goal, and how to see it | Pass | Kind |
|---|---|---|---|
| L5 | A guarded write answered 401 on an open page has the user registered again and is sent once more · delete the cookie, then write: it works, and the page says the earlier chats are gone | hard | build |

Trade-off: no page writes yet, so it can be shown only on a stand-in and is drawn again with the
chat. Risk: a new user made in silence hides that the old one's chats are lost.

Why the minimal: two tabs lose stored data only once a page writes a chat, and none does. L3 then
stands in `Later`, due before the chat's first ask.

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | The api takes the web's cookie · `make app-start`, then `curl -i -H 'origin: http://localhost:3001' localhost:3000/health`: that origin allowed, with credentials | minimal | build | done |
| L2 | The user is known as the page opens · `make app-start`, the web with the network tab open: one `POST` and one `GET /identity`, a cookie; a reload gives the same `userId` | minimal | build | done |
| L3 | Two tabs opened at once in a new browser are one user, by Web Locks around `recognise` · two tabs of a clean profile: one `userId` | right | build | dropped |
| L4 | The page says that the browser blocks its cookies, from the 401 of `AuthenticateUser` · block the site's cookies, reload: one line on the page | right | build | in L2 |
| L5 | A guarded write answered 401 on an open page has the user registered again and is sent once more · delete the cookie, then write: it works, and the page says the earlier chats are gone | hard | build | to the chat |
| L6 | Later: the items of the open list the owner picks | hard | build | todo |

No page writes yet, so L5 is built with the chat, its item in `Later`.

Resume: the close of the lab, then its PR into `main` on the owner's word.
Reread `SKILL.md`, `step.md`, `review.md` and `branches.md`.

## L1 — The api takes the web's cookie

### Output

- `WebCorsLayer`, Effect's `HttpRouter.cors` over `WEB_ORIGIN`, lets the web's page alone read an
  answer, its cookie sent. The api's process merges it; a Lambda, whose page shares its origin, has
  none.
- To see it: `make app-start`, then `curl -i -H 'origin: http://localhost:3001'
  localhost:3000/health`: `access-control-allow-origin` that origin and
  `access-control-allow-credentials: true`; the web still says "API status: ok".
- A process that forgets `WebCorsLayer` compiles, and S11 of the regression alone shows it. A page
  opened at `127.0.0.1` is refused.

## L2 — The user is known as the page opens

### Output

- `IdentityRecognition`, a component inside `Pages`, runs `RecogniseIdentity` as it starts: `POST
  /identity`, then `GET /identity`, the user's cookie sent to the api's origin by `RootLayer`. The
  page is drawn, and its calls go, once both are answered; the server renders the spinner.
- `Pages` gives a slot for each state: the spinner, the page, blocked cookies (what to do about it,
  no button), any other failure (`Try again`, which starts the component over by a new `key`).
- The api's client sends nothing of its own and the ui kernel knows no user.
- To see it: `make app-start`, the web with the network tab open: one `POST`, one `GET /identity`,
  then `GET /health`; a reload gives the same `userId`. With the cookies of the site blocked, one
  line on the page (S13 and S14 of the regression).
- The compiler refuses a state left without its slot. It does not refuse a guarded call made outside
  the `succeeded` slot, which gets a 401: the page's tests cover it.

## Knowledge

- `[D]` 2026-12-28 The size is full: L1 to L5 of Options, picked by the owner on a decision card, over
  the minimal one that was recommended.
- `[D]` 2026-12-28 The api's CORS is Effect's `HttpRouter.cors` as it is, with no service or layer of
  our own to reuse: "are there effect package? Maybe we don't need to write own?", then "ok" to the
  diff.
- `[D]` 2026-12-28 The page recognises its user, not the api's client: the client "should not send
  anything itself", and the kernel "must be free of any concrete business logic".
- `[D]` 2026-12-28 What a component shows in each state comes from above, by slots. A 4xx of the
  identity is said, never ignored, and a button stands only where another try can help: "what
  changes after try again?".
- `[D]` 2026-12-28 L3 is dropped to `Later`, its plan reviewed and tried and no code of it landed: a
  lock over the tabs is more code to keep than two anonymous users of one browser cost today. The
  owner, on a call: not worth the trouble, a superstructure to maintain, no problem for now.
- `[D]` 2026-12-28 L5 goes to the chat's ticket. A guest whose cookie is gone is not brought back:
  "we cannot return the identification". A real sign-in, later, brings a user back, and the app will
  say that who wants to keep their chats should register.
- `[D]` 2026-12-29 `POST /identity` requires no header: the owner had it removed in the review of the
  lab's PR, and what a form of another site can do is `security-hardening`'s again.
- `[D]` 2026-12-29 No `no-store` on the api's answers: the app runs on local stages alone, and what a
  deploy's cache may do is `aws-deployment`'s, with the two domains the owner wants there.
- `[D]` 2026-12-29 The state of `IdentityRecognition` is `Loading`, `Succeeded` or `Failed` with the
  error as it is, not a literal for each screen, which hid the error; the view picks the slot by the
  error.
- `[D]` 2026-12-29 In the ui the act and its screen are named for the identity, `RecogniseIdentity` and
  `IdentityRecognition`, not for the user, the `user` module's record: "User is like different thing".

## Later

- The cookie deleted while a page is open: the next guarded call gets a 401 and the page has to say
  that the earlier chats are gone, with no try to bring the guest back; a reload registers a new
  user today — `apps/ui/web/pages/pages.component.ts` — to the chat's ticket
- Two tabs opened at once in a new browser register two users, and the later cookie wins, so what the
  first tab wrote before it would be out of reach; no page writes yet. A Web Lock
  (`navigator.locks`) around `recognise`, with a limit of the api's deadline and 5 s, gave one user in
  36 of 36 runs in Chromium, tried while the client sent it —
  `apps/ui/application/generic/identity/commands/recognise-identity.command.ts` — open, to weigh again
  once a page writes a chat
- `WebCorsLayer` moves beside `SchemaErrorsLayer`, as the api's other middlewares sit apart from what
  composes them; the origin is then passed in, as the composition root alone reads the setting —
  `apps/api/api.layer.ts` — open
- `WEB_ORIGIN` typed as an origin, not any string: a wrong one, or one with a last `/`, would start
  the api, and the browser would refuse the page — `kernel/config/app-env.ts` — open
- A query that failed while the api was lost keeps its failure once the api is back, until it is
  asked again; the next guarded call works — to the chat's ticket
- Two trees on one machine share the cookie, so opening tree B drops tree A's user —
  `apps/api/identity/identity.handler.ts:35` — open
- Two cookies of the name `user_secret` in one browser, the wrong one sent first, keep the `GET` at
  401 over a reload. The api writes no path, so the browser takes the folder of the called address,
  one on each host today; a second address of the api on one host would make such a pair —
  `apps/api/identity/identity.handler.ts` — open
- The cause of a user not recognised is written nowhere: the page says it in words, the browser's
  own network panel holds the rest — `apps/ui/application/generic/identity/commands/` — open
- A request lost again while its notice is open does not start the notice's 5 s anew: `Try again`
  pressed at the fourth second, and lost, leaves the notice for one more; the page's own text stays —
  `apps/ui/application/generic/api-client/logic/api-client-listener.logic.ts` — open
- `Pages` holds the recognition's screens and its attempts beside the route and the notices; a
  component of `pages/` between the two would take them out, tried with every case green. To weigh as
  the chat adds its own case there — `apps/ui/web/pages/pages.component.ts` — to the chat's ticket
- `Try again` goes while its work runs, so the focus it held is lost once it is back —
  `apps/ui/web/pages/pages.component.ts` — open
- A `POST /identity` that never ends keeps the spinner until a reload: it needs a time limit, no
  shorter than the api's own of 60 s —
  `apps/ui/application/generic/identity/commands/recognise-identity.command.ts` — open
- Four test files build `ApiClient.layer` over a double of `HttpClient`, and two declare the same
  `identity`: one stub in a `/testing` entry of `ui-kernel` gives both — open
- The case "takes the notice away once the api answers" counts the page's calls, so the next feature
  that asks at the start breaks it — `apps/ui/web/__tests__/pages/pages.component.test.ts` — open
- `RecogniseIdentity` ends in the contract's own `IdentityUnknownError`, against `port-speaks-the-domain`,
  by which an error an endpoint declares becomes the interface's own at its edge. To end by an
  Applicability of that rule for a Command that keeps no value of the answer, on the owner's word, or
  by a repository that maps the one error —
  `apps/ui/application/generic/identity/commands/recognise-identity.command.ts` — open
- Seen once and not explained: a Chrome that blocks cookies drew no text and sent nothing to the api in
  four loads, on L2.11 under `make app-start`; four repeats, two of them under the same load, drew the
  page's text. If it shows again: the page's console, and whether the spinner stands — open
- `prerender` in `apps/ui/kernel/web-bootstrap/web-server.layer.ts` is empty and only
  silences three warnings of the build; it goes if the owner says so — open
