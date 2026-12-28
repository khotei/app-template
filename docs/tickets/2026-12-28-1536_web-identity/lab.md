# The web knows its user

Flow: lab · Branch: `feat/web-identity`

## Intent

`[N:ai]` Proposed, for the owner to rewrite:

When a page opens, the browser tells the api who its user is: a new browser gets a new user and a
cookie for a year, one that comes back gets the same user. From then on any call that needs a user
just works: "register and authenticate user on start, so after we could use guarded api". Whoever
writes such a call does nothing for it, as the api's client has the user known first, once. A form
on another site can no longer take a visitor's user away.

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
| L1 | The api takes the web's cookie, lets no cache store an answer and refuses a form · `make app-start`, then `curl -i -X POST localhost:3000/identity`: 400, and 201 with `-H 'x-requested-with: fetch'` | minimal | build | in progress |
| L2 | The user is known as the page opens · `make app-start`, the web with the network tab open: one `POST` and one `GET /identity`, a cookie; a reload gives the same `userId` | minimal | build | todo |
| L3 | Two tabs opened at once in a new browser are one user, by Web Locks around `recognise` · two tabs of a clean profile: one `userId` | right | build | todo |
| L4 | The page says that the browser blocks its cookies, from the 401 of `AuthenticateUser` · block the site's cookies, reload: one line on the page | right | build | todo |
| L5 | A guarded write answered 401 on an open page has the user registered again and is sent once more · delete the cookie, then write: it works, and the page says the earlier chats are gone | hard | build | todo |
| L6 | Later: the items of the open list the owner picks | hard | build | todo |

No page writes yet, so L5 is shown on a stand-in, unless the chat lands first.

Resume: L1, `step`: its Shape is shown to the owner, who settles it before the code. Reread
`SKILL.md`, `step.md`, `review.md` and `branches.md`.

## L1 — The api takes the web's cookie, stores no answer on its way and refuses a form

### Shape

Already there: `POST /identity`, its cookie and its handler
(`apps/api/identity/identity.handler.ts:30`), none of which change; the 400 for a call that breaks
the contract (`SchemaErrorsLayer`, provided at `apps/api/api.layer.ts:33`); CORS, as `*`, in the
same expression; the settings record the stack writes for each process
(`runtime/common/app-env.ts:139`).

**What.** The api takes the web's cookie, lets no cache store an answer and refuses a form.

Visible check, after `make app-start`:

    curl -i -X POST localhost:3000/identity                                # 400, no set-cookie
    curl -i -X POST localhost:3000/identity -H 'x-requested-with: fetch'   # 201, set-cookie

Both show `cache-control: no-store`; the web at `http://localhost:3001` still says "API status: ok".

Examples:

- **A form cannot replace a user.**
  - Given a browser on another site's page, When a form there posts to `/identity`, Then 400, no
    cookie is set and nobody is registered. Seam: `identity.handler.test.ts`: the body decoded as
    `RequestInvalidError`, its issues' paths `[['x-requested-with']]`; a `Spy.effect` as
    `recognise`, read by `ranWith`.
  - Given the header `x-requested-with: fetch`, When the call has no known cookie, Then 201 and a
    new user's cookie, as today. Seam: the same file, the cases of today.
- **No cache stores an answer.**
  - Given any call, When it ends in 200 (`/health`), 401 (`/identity`) or 404 (`/nowhere`), Then the
    answer says `no-store`. Seam: `api.layer.test.ts`, a row for each.
- **Where the page has an origin of its own, that origin alone reads an answer, cookie included.**
  - Given `WebOrigin` is `http://localhost:3001`, as in a process, When that origin or another
    calls, Then the answer names `http://localhost:3001` and allows credentials, so a browser
    refuses it to the other. Seam: `api.layer.test.ts`, a row for each caller.
  - Given a guarded call of the page, When the browser sends its preflight, Then 204 with that
    origin, credentials and the headers it asked for. Seam: the same.
- **Where page and api share an origin, no other reads an answer.**
  - Given `WebOrigin` is none, as on a deploy, When another origin calls `/health`, Then no
    `access-control-allow-origin`. Seam: the same.

**How.** Each row is still to build.

| Unit and place | Change | Neighbour |
|---|---|---|
| `recognise`, `application/public/rest-api/identity/identity.http.ts:11` | requires a header | `params: chatPath`, `application/public/rest-api/chat/chat.http.ts:51`, a record of fields too; as a required header the first of its kind, searched: `headers:` in `*.http.ts` |
| `WebOrigin`, `apps/api/api.layer.ts`, new | the web's origin where it is not the api's, or none; every host must give it. Its static `layerFromConfig` reads `WEB_ORIGIN` | `UserRunLimit`, `application/core/chat/infra/settings/user-run-limit.ts:8`; its key's form, `SecureCookie`, `apps/api/identity/identity.handler.ts:14` |
| `WebOriginCorsLayer`, the same file, private, new | CORS for that origin, with credentials; `Layer.empty` on none | `HttpRouter.cors()`, `:33`, which it replaces; `Layer.unwrap`, `:81` |
| `ApiRoutesLayer`, `:33` | every answer `no-store`; holds `WebOriginCorsLayer`; the paragraph of its doc on any origin goes | its global middleware, `HttpRouter.cors()`, `:33`; the pre-response handler the first of its kind, searched: `withPreResponseHandler` |
| `ApiApp.layerProcess`, `:79` | gives `WebOrigin.layerFromConfig`; its doc's list of what a process adds names the web's origin, and `ApiApp.layer`'s doc, `:56`, that it is left open | `Layer.succeed(SecureCookie, false)`, `:88` |
| `ApiAppLambda`, `runtime/apps/api.app.ts:29` | gives none; the doc of `runAsRequestRoot`, below it, names `no-store` beside the cookie, as a Lambda sends neither without it | `SecureCookie`, `:34` |
| `AppEnv.schema`, `kernel/config/app-env.ts:42` | `WEB_ORIGIN`, last | `PORT`, `:36` |
| `AppEnvResource.declare`, `runtime/common/app-env.ts:104` and `:139` | writes and returns `webOrigin`; its doc's list names it | `apiUrl` and `VITE_API_URL`, `:139` |
| `AppsLocal`, `runtime/app.stack.ts:111` | the web's address from `webOrigin`, no second literal | itself |
| `recognition`, `application/public/rest-api/__tests__/testing/rest-api.test-fixture.ts`, new, exported by its `index.ts` | what a call of `recognise` sends | `assistantOverloaded`, `application/core/chat/__tests__/testing/chat.test-fixture.ts:25` |
| `layerApiServerTest`, `apps/api/__tests__/testing/api.test-layer.ts:46` | takes `webOrigin`, none unless given | its option `secureCookie`, `:48` |
| `ApiServerTest`, the same file, `:24` | gives none | `Layer.succeed(SecureCookie, false)`, `:28` |
| `ApiOfWebOriginTest`, a constant of `apps/api/__tests__/api.layer.test.ts` | the api whose page is on another origin | `ApiServerTest` |

    // identity.http.ts
    HttpApiEndpoint.post('recognise', '/identity', {
      headers: { 'x-requested-with': Schema.Literal('fetch') },
      success: ApiIdentity.pipe(HttpApiSchema.status(201)),
    })

    // api.layer.ts
    export class WebOrigin extends Context.Service<WebOrigin, Option.Option<string>>()(
      '@app-template/apps/api/WebOrigin',
    ) {
      static readonly layerFromConfig = Layer.effect(
        this,
        Config.map(AppEnv.config.WEB_ORIGIN, Option.some),
      )
    }

    const WebOriginCorsLayer = Layer.unwrap(
      Effect.map(
        WebOrigin,
        Option.match({
          onNone: () => Layer.empty,
          onSome: (origin) => HttpRouter.cors({ allowedOrigins: [origin], credentials: true }),
        }),
      ),
    )

    export const ApiRoutesLayer = Layer.mergeAll(
      HttpApiBuilder.layer(Api),
      HttpRouter.middleware(
        HttpEffect.withPreResponseHandler((_, response) =>
          Effect.succeed(HttpServerResponse.setHeader(response, 'cache-control', 'no-store')),
        ),
        { global: true },
      ),
      WebOriginCorsLayer,
    ).pipe(/* its two Layer.provide of today */)

    // ApiApp.layerProcess, beside Layer.succeed(SecureCookie, false)
    WebOrigin.layerFromConfig,

    // runtime/apps/api.app.ts, ApiAppLambda, and ApiServerTest
    Layer.succeed(WebOrigin, Option.none()),

    // kernel/config/app-env.ts
    /** The origin the web's page is served from, whose calls carry the identity's cookie. */
    WEB_ORIGIN: Schema.String,

    // runtime/common/app-env.ts
    const webOrigin = `http://localhost:${ports.web}`
    return { apiUrl, env, path, ports, webOrigin }

    // rest-api.test-fixture.ts
    export const recognition = { headers: { 'x-requested-with': 'fetch' } } as const

    // api.test-layer.ts, the second argument
    { secureCookie = false, webOrigin = Option.none() }: {
      readonly secureCookie?: boolean
      readonly webOrigin?: Option.Option<string>
    } = {}

The library, under `repos/effect/packages/effect/src/`: `HttpRouter.middleware`
(`http/HttpRouter.ts:1108`), `HttpRouter.cors` (`http/HttpRouter.ts:1346`), its one allowed origin
always named (`http/HttpMiddleware.ts:627`), `withPreResponseHandler` (`http/HttpEffect.ts:390`),
`setHeader` (`http/HttpServerResponse.ts:554`), an endpoint's `headers` as a record of fields
(`http-api/HttpApiEndpoint.ts:1099`, wrapped at `:1392`) and required of its client (`:661`).

What a caller of `POST /identity` sees:

| Call | Answer |
|---|---|
| with the header | 201 `{"userId"}` and the cookie, as today |
| without it | 400 `RequestInvalidError`, `issues: [{"message":"Missing key","path":["x-requested-with"]}]` |
| with another value | the same, `Expected "fetch"` |
| a typed client that leaves it out | does not compile (TS2554) |

Callers that change: the two typed calls and the raw one of `identity.handler.test.ts`, the six of
`apps/e2e/api/chat.e2e.ts`, the curl of `README.md:111`, `enter()` and S12 of
`docs/knowledge/regression.md`. The web has none.

Test cases edited, for the commit's message. In `api.layer.test.ts` two cases asserted `*`: the
first becomes the two rows of the web's origin and the "no other origin" case; the preflight now
names the exact origin. No other case is dropped.

Docs: `regression.md` also has S11 (the exact origin, credentials, `no-store`) and a new R13, the
form; `roadmap.md` loses the `recognise` line of `security-hardening` and its open question;
`aws.md`, `tooling.md`, `.env.example`, and in `architecture.md` the row of `api.layer.ts` and a row
for `WebOrigin` in the table of what a process and a Lambda give.

Left to L2: `requiredForClient` and `clientError`, the client half in `ApiClient`,
`credentials: 'include'`, `AuthenticateUser`, `PagesContainer`. No line refused the cut.

Left to the lab's next round, as a `lab.md` line is no implementer's: in the architecture's lab, the
`Later` line on the deploy's address loses ", and the api answers any origin though that page needs
none"; its line on the chat's cookie closes with L2, which holds its second half.

**Why.** Decisions:

- Rules departed from or changed: none.
- **First of its kind: a header the contract requires.** Never deferred, as it closes the loss of a
  user's chats. Without it a form on any site replaces the visitor's user. Cost: a contract change;
  a script that posts without it gets a 400. It is cheapest now, while the web has no caller.
- **First of its kind: a pre-response handler over every route.** Never deferred, as it guards one
  user's data from another. Without `no-store` a deploy's cache, whose key leaves cookies out, may
  share an answer. A map over the handler, the plainer form, missed the unmatched 404 (seen). Cost:
  `/health` is never cached either; and a Lambda sends the header only through `runAsRequestRoot`,
  the workaround that already carries the cookie (seen).
- **`WebOrigin` has no default**, where its neighbour `SecureCookie` has one: a host that forgets it
  does not compile (seen for the process, the Lambda and the e2e's api). As a layer each host had to
  merge, a forgotten one left `tsc` and every unit test green (the review's run). Cost: the Lambda
  says none in a line.
- **`WEB_ORIGIN` is a field the stack writes**, not derived in the api from `PORT`: the stack alone
  knows the web's port, and a stack that leaves it out fails `tsc` (TS2741, seen). Without it the
  page cannot send its cookie. Cost: in a tree whose `.alchemy/app.env` is older, `make api-dev`
  stops at its start with a `ConfigError` that names `WEB_ORIGIN`, until `make app-start` writes the
  file.
- `[N:ai] Assumed:` how a form is refused: a required header, or `Sec-Fetch-Site`. Pick: the header,
  shown by the contract, its 400 naming what is missing. It touches `identity.http.ts`,
  `recognition` and the callers above. The other touches `identity.http.ts` or `identity.handler.ts`
  and no caller. Its cost: a page's script cannot set that header, so a typed client and a shell
  must be allowed to leave it out, and a call without it still passes.
- `[N:ai] Assumed:` who reads the api on a tree's stage: the web's one origin, or `*`, the owner's
  "Cors for now we could set to '*'" (L1.11 of the architecture's lab). Pick: the one origin, as a
  browser refuses `*` to a call with a cookie. It touches `WebOrigin` and its layer, `layerProcess`,
  `WEB_ORIGIN` and the two files of `runtime/` that write it. Cost: a page opened at `127.0.0.1`
  says "API status: unavailable" (seen). Keeping `*` drops those rows, and L2 then works on no tree.
- `[N:ai] Assumed:` CORS on a deploy: none, or today's `*`. Pick: none, as page and api share one
  origin. It touches `ApiAppLambda`, one line. Cost: another site's page can no longer read
  `/health`. Keeping `*` needs a third case of `WebOrigin`, for no caller there is.

### Notes

- `[N:ai]` Built as L1.2 by the main session from the diff the Shape was tried with, as no
  `implementer` can end its run here: its gate needs Docker.
- `[N:ai]` The review found no bug in the form's refusal, the origin or the cookie. Under
  `MODE=stack` the api names no origin where it answered `*`; no page reached it there before either.
- `[N:ai]` Reviewed to L1.2.

## Knowledge

- `[D]` 2026-12-28 The size is full: L1 to L5 of Options, picked by the owner on a decision card, over
  the minimal one that was recommended.

## Later

- `WebOrigin` with its CORS, and `no-store` as a named layer, move beside `SchemaErrorsLayer`, as the
  api's other middlewares sit apart from what composes them — `apps/api/api.layer.ts` — open
- On a deploy CloudFront keeps a 500, 502, 503 or 504 for 10 s whatever its `cache-control`, by its
  guide, so one user's failed `GET` answers all; `ErrorCachingMinTTL: 0` stops it, for which the
  Router has no prop. Whether its key tells the api's `/usage` from the web's is to be checked on the
  same first deploy — `runtime/apps/web.app.ts` — open
- `WEB_ORIGIN` typed as an origin, not any string: a wrong one, or one with a last `/`, would start
  the api, and the browser would refuse the page — `kernel/config/app-env.ts` — open
- A query that failed while the api was lost keeps its failure once the api is back, until it is
  asked again; the next guarded call works — open, for the chat's step
- Two trees on one machine share the cookie, so opening tree B drops tree A's user —
  `apps/api/identity/identity.handler.ts:35` — open
- `prerender` in `apps/ui/web/app/server/main.ts` is empty and only silences three warnings of the
  build; it goes if the owner says so — open
