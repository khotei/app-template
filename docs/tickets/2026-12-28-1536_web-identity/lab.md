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
| L1 | The api takes the web's cookie, lets no cache store an answer and refuses a form · `make app-start`, then `curl -i -X POST localhost:3000/identity`: 400, and 201 with `-H 'x-requested-with: fetch'` | minimal | build | done |
| L2 | The user is known as the page opens · `make app-start`, the web with the network tab open: one `POST` and one `GET /identity`, a cookie; a reload gives the same `userId` | minimal | build | in progress |
| L3 | Two tabs opened at once in a new browser are one user, by Web Locks around `recognise` · two tabs of a clean profile: one `userId` | right | build | dropped |
| L4 | The page says that the browser blocks its cookies, from the 401 of `AuthenticateUser` · block the site's cookies, reload: one line on the page | right | build | in L2 |
| L5 | A guarded write answered 401 on an open page has the user registered again and is sent once more · delete the cookie, then write: it works, and the page says the earlier chats are gone | hard | build | todo |
| L6 | Later: the items of the open list the owner picks | hard | build | todo |

No page writes yet, so L5 is shown on a stand-in, unless the chat lands first.

Resume: L2, `run`: its Shape is settled, its code is built and reviewed next. Reread
`SKILL.md`, `step.md`, `review.md` and `branches.md`.

## L1 — The api takes the web's cookie, stores no answer on its way and refuses a form

### Output

- `POST /identity` requires `x-requested-with: fetch`, so a form on another site gets a 400 and the
  visitor keeps their user. Every answer says `cache-control: no-store`.
- `WebCorsLayer`, Effect's `HttpRouter.cors` over `WEB_ORIGIN`, lets the web's page alone read an
  answer, its cookie sent. The api's process merges it; a Lambda, whose page shares its origin, has
  none.
- To see it: `make app-start`, then `curl -i -X POST localhost:3000/identity`: 400, and 201 with
  `-H 'x-requested-with: fetch'`; the web still says "API status: ok".
- A process that forgets `WebCorsLayer` compiles, and S11 of the regression alone shows it. A page
  opened at `127.0.0.1` is refused.

## L2 — The user is known as the page opens

### Shape

Already there: `POST /identity`, which takes the header, and CORS with the cookie for the web's
origin (L1); the guard on every call that needs a user
(`application/public/rest-api/identity/identity.middleware.ts:14`); the web's one `ApiClient`, built
once for the page (`apps/ui/web/app/bootstrap/root.layer.ts`); the notice of a lost api
(`apps/ui/web/app/infra/api-http-client.layer.ts`).

**What.** The user is known as the page opens, and any guarded call written later just works.

Visible check, after `make app-start`, in a browser with no cookie of `localhost`: open
`http://localhost:3001` with the network tab open. One `POST /identity` 201, then one
`GET /identity` 200, and a cookie `user_secret`. A reload sends both again and shows the same
`userId`. The page looks as before.

Examples:

- **The page has its user known as it opens.**
  - Given a browser that opens the page, When the page is drawn there, Then the api gets
    `POST /identity`, then `GET /identity`, once each. Seam: `pages.component.test.ts`, a
    `Play` of `Root` over a recorded `fetch`.
  - Given an api that refuses the user, When the page authenticates them, Then the page goes on and
    one line `Warn`, "user not authenticated", is logged. Seam:
    `authenticate-user.command.test.ts`, the Command's body through its `Layer`.
- **A guarded call waits for its user, and one recognition serves them all.**
  - Given a client whose user is not known yet, When two guarded calls are made at once, Then one
    `POST /identity` goes before both. Seam: `api.client.test.ts`, the calls in a `Spy.effect`.
  - Given a user the api knows, When a guarded call is made, Then no second `POST` is sent. Seam:
    the same.
  - Given two guarded calls that wait for one recognition, When the first is cancelled, Then the
    second goes on over that same `POST`. Seam: the same.
  - Given no user, When `/health` is asked, Then it alone is sent. Seam: the same.
- **A recognition that fails is the guarded call's failure, and is not kept.**
  - Given an api that answers the `POST` 503, When a guarded call is made, Then it fails with that
    503 of the `POST`, and is not sent. Seam: the same.
  - Given that failure, When the next guarded call is made, Then the `POST` is sent again. Seam: the
    same.
- **The cookie goes with each call.**
  - Given the api on another origin, When the web calls it, Then `fetch` is handed
    `credentials: 'include'`. Seam: `api-http-client.layer.test.ts`.

**How.** Each row is still to build.

| Unit and place | Change | Neighbour |
|---|---|---|
| `IdentityMiddleware`, `application/public/rest-api/identity/identity.middleware.ts:14` | `requiredForClient: true`, and a `clientError`: what `recognise` can end in | first of its kind, searched: `requiredForClient`, `clientError` |
| `layerIdentityMiddleware`, `apps/ui/kernel/api/identity-middleware.layer.ts`, new | the client half: before a guarded call it waits for one shared `recognise` | its name and file from the server's half, `IdentityMiddlewareLayer`, `apps/api/identity/identity-middleware.layer.ts`; its body first of its kind, searched: `layerClient(` of `HttpApiMiddleware`, `cachedWithTTL` |
| `ApiClient.layer`, `apps/ui/kernel/api/api.client.ts:11` | provides `layerIdentityMiddleware`; what it leaves open does not change | itself |
| the test client `ApiClient`, `application/public/rest-api/__tests__/testing/rest-api.test-layer.ts:11` | a client half that sends a guarded call as it is, so a case says itself whether its user is known | itself |
| `AuthenticateUser`, `apps/ui/application/generic/identity/commands/authenticate-user.command.ts`, new | the Command: a guarded `GET /identity`, its failure logged | first of its kind, searched: `Command.Service`; its body from `GetHealth`, `apps/ui/application/generic/health/queries/get-health.query.ts`; its log from `application/core/chat/use-cases/create-chat.use-case.ts:81` |
| the module's entry, `apps/ui/application/generic/identity/logic/index.ts`, new, with its two lines in `apps/ui/application/package.json` | `@app-template/ui/identity/logic` | `generic/health/logic/index.ts` |
| `UserRecognition`, `apps/ui/web/features/identity/user-recognition.component.ts`, new | the feature: runs the Command from `init`, draws an empty element; `UserRecognitionNoDeps` leaves its layer open | `HealthPanel`, `apps/ui/web/features/health/health-panel.component.ts:28`, whose `{ server: false }` it takes |
| the feature's entry, `apps/ui/web/features/identity/index.ts`, new, its two lines in `apps/ui/web/package.json` and its zone in `bunfig.toml` | `@app-template/web/identity` | the lines of `health` in the same three places |
| `Pages`, `apps/ui/web/pages/pages.component.ts:27` | draws `UserRecognition(h, {})` beside the page, over every route | itself, `ToasterRelay(h, {})` |
| `ApiHttpClientLayer`, `apps/ui/web/app/infra/api-http-client.layer.ts:46` | `credentials: 'include'` | itself |
| `apps/ui/kernel/package.json`, `bun.lock` | `@effect/vitest`, for the kernel's first test | `apps/ui/application/package.json` |

    // identity.middleware.ts
    export class IdentityMiddleware extends HttpApiMiddleware.Service<
      IdentityMiddleware,
      { clientError: RequestInvalidError | Schema.SchemaError; provides: Identity }
    >()('@app-template/application/public/rest-api/identity/IdentityMiddleware', {
      error: IdentityUnknownError,
      requiredForClient: true,
      security: { /* as today */ },
    }) {}

    // apps/ui/kernel/api/identity-middleware.layer.ts
    export const layerIdentityMiddleware = (options: { readonly baseUrl: string }) =>
      HttpApiMiddleware.layerClient(
        IdentityMiddleware,
        Effect.gen(function* () {
          const httpClient = yield* HttpClient.HttpClient
          const recognise = yield* HttpApiClient.endpoint(Api, {
            ...options,
            endpoint: 'recognise',
            group: 'identity',
            httpClient,
          })
          const recognised = yield* recognise({ headers: { 'x-requested-with': 'fetch' } }).pipe(
            Effect.cachedWithTTL((exit) =>
              Exit.match(exit, { onFailure: () => 0, onSuccess: () => Infinity }),
            ),
          )

          return ({ next, request }) => Effect.andThen(recognised, next(request))
        }),
      )

    // authenticate-user.command.ts
    export class AuthenticateUser extends Command.Service<AuthenticateUser>()(
      '@app-template/apps/ui/application/generic/identity/commands/AuthenticateUser',
    ) {
      static readonly layer = AuthenticateUser.toLayer(/* over ApiClient:
        api.identity.get().pipe(Effect.ignore({ log: 'Warn', message: 'user not authenticated' })) */)
    }

    // user-recognition.component.ts
    export const UserRecognitionNoDeps = Html.component({
      message: Schema.Never,
      model: Schema.Struct({}),
      name: 'UserRecognition',
    }).make({
      init: ($) => $.set({}).run(AuthenticateUser.make()),
      update: ($) => $.model,
      view: (h) => h.div,
    })
    export const UserRecognition = Component.provide(
      UserRecognitionNoDeps, AuthenticateUser.layer, { server: false })

    // api-http-client.layer.ts
    Layer.provide(Layer.succeed(FetchHttpClient.RequestInit, { credentials: 'include' })),

    // bunfig.toml, after the zone of features/health
    { target = "./apps/ui/web/features/identity/**", from = "./apps/ui/web/features/!(identity)/**",
      message = "a feature imports no other feature" },

The library, under `repos/effect/packages/effect/src/`: `HttpApiMiddleware.layerClient`
(`http-api/HttpApiMiddleware.ts:626`) and `requiredForClient` (`:158`), `HttpApiClient.endpoint`
(`http-api/HttpApiClient.ts:848`), `Effect.cachedWithTTL` (`Effect.ts:7813`), `Effect.ignore`
(`Effect.ts:4610`), `FetchHttpClient.RequestInit` (`http/FetchHttpClient.ts:84`), `Command.Service`
(`ui/Command.ts:1408`), `Component.provide` (`ui/Component.ts:5548`), `Renderer.Refs`
(`ui/Renderer.ts:615`), which the runtime gives a Command and its test mocks. The server drops the
Commands of `init` in silence (`ui/Command.ts:2038`).

Test cases edited, for the commit's message, all in `pages.component.test.ts`. The page
now calls the api twice at its start, the health check and the recognition; each case claims what it
did, and none is dropped:

- "says in an alert that the health check itself broke": its broken answer goes to `/health` alone,
  as the test host fails a case whose component breaks, and it broke the recognition too;
- "does not bring back at the next failure a notice the user closed": every call is answered 503, in
  place of a list of two;
- "takes the notice away once the api answers": its list has a second 503, for the recognition.

The network stays their double, not the Command: a page's component closes its own Command, so no
test can give it another, and no new support is needed. `buildFetchWithoutUser` is gone.

Checks seen failing (`check-change-seen-failing`), each on one probe, reverted:

- the Command's file behind its entry, imported from the web: TS2307, by both of its paths;
- `@effect/vitest` in a production file of `apps/ui/kernel/api/`:
  `import/no-extraneous-dependencies`;
- `features/identity` importing `features/health`, and the other way: `import/no-restricted-paths`,
  "a feature imports no other feature";
- the feature's file behind its entry, from `pages/`: TS2307 by the package's name, and
  `import/no-restricted-paths` by the alias.

Docs: `architecture.md`, the rows of the web's features, of the client, of a module of
`apps/ui/application/` and of the web's host; `regression.md`, a new S13, the visible check.

What gives way to the later steps:

- **L3**, the lock around `recognise`: `layerIdentityMiddleware` takes it before the cache, as a
  port that `ApiClient.layer` leaves open and `RootLayer` closes. The four test files that build
  `ApiClient.layer` give it too (`get-health.query`, `authenticate-user.command`, `api.client`,
  `health-panel.component`). Its `Layer` over `navigator.locks` stands in the web, as review alone
  keeps the DOM out of the kernel's `api` since #245. It reads `navigator.locks` at the call, never
  as it is built, as the server builds the same layer.
- **L4**, the line on blocked cookies: `AuthenticateUser` declares its answer in place of
  `Effect.ignore`, and `UserRecognition` gets a Model and turns its empty element into the
  `role="status"` line, which a screen reader needs on the page before its text. Its state goes to
  `identity/logic/`. Neither `Pages` nor a file outside the feature and its module changes. A 401 of
  this `GET`, right after its 201, means that the browser did not keep the cookie.
- **L5**, a write after a 401: it grows in `layerIdentityMiddleware`, and no caller moves.
  - Not by `Effect.cachedInvalidateWithTTL`: two calls answered 401 at two moments then make two
    users (the Design pass's run). A `Ref` holds the current recognition, and a call replaces only
    the one it waited for itself.
  - For a write alone, or a browser that blocks cookies gets two users a page load.
  - It needs a port of its own to say that the chats are gone, as `ui/kernel` imports no
    `effect/ui`.

**Why.** Decisions:

- Rules departed from: none; two lines changed, the last of these.
- **First of its kind: `requiredForClient`.** A client that does not say what it does before a
  guarded call does not compile (TS2375, seen). Cost: the test client says it too.
- **First of its kind: the client half.** Never deferred, as two recognitions at once make two users
  and the later cookie drops the first. A success is kept for the client's life, a failure for
  nobody. Cost: a cookie deleted while the page is open leaves guarded calls at 401 until a reload,
  which L5 meets.
- **First of its kind: a Command.** It makes the guarded `GET`, not the `POST`, so the client keeps
  the one recognition, and the answer shows whether the cookie came back. Cost: one more request a
  page load.
- **Decided: the Command runs in a feature of its own, a component that draws one empty element.**
  It is what `apps/ui/web/CLAUDE.md:16-17` asks: nothing in the root acts for a user at its start,
  "a component drawn in the browser does". Its other form is a headless component with `shares`,
  which `Pages` would host by `Component.provide(PagesNoDeps, [UserRecognition,
  AuthenticateUser.layer])`. Both were built and run in Chromium
  before #245, and both send one `POST` and one `GET`; the drawn one was run again after it.

  | | Drawn, picked | Headless |
  |---|---|---|
  | An element | one empty `<div>` | none |
  | A bug in the Command | the page stays whole: "API status: ok" | the whole page is blank |
  | The feature line | `Pages` names the feature alone | `Pages` lists the Command's `Layer` too: a provider already given its `Layer` is refused by `tsc`, and fails at load |
  | L4 | fills the element | needs a second component, which reads the share |

- **Two lines of a `CLAUDE.md` change, on the owner's word.** `apps/ui/application/CLAUDE.md` had the
  api read by `infra/` alone, and a Command call a service or a repository. `AuthenticateUser` calls
  the client as it is, since it keeps nothing of the answer and a repository would hold no model; the
  line now says so. In `apps/ui/web/CLAUDE.md` a feature's component stands over a Command too.

### Notes

- The owner, 2026-12-28, shown this plan with the two lines of `CLAUDE.md` and "Reply 'build and
  push'": "merge it into base, and continue".
- `[N:ai]` Built as L2.2 by the main session from the diff the Shape was tried with, as no
  `implementer` can end its run here: its gate needs Docker.
- `[N:ai]` The review (Intent, Rules, Hunt, Design, Outside) found no second user, no kept failure
  and no call of the server's render. What it left open stands in `Later`.
- `[N:ai]` Reviewed to L2.2.
- **The recognition moved from the client to the page (L2.6), on the owner's word**, so what the Shape
  above says of `requiredForClient`, of the client half and of the drawn empty element is replaced:
  - The owner, 2026-12-28, on a call: the client "should not send anything itself"; the page shows a
    spinner until the user is known, a component of it sends the request on its start, and then the
    whole app is drawn; the kernel "must be free of any concrete business logic". And of
    `Effect.ignore`: a 4xx "we must handle".
  - `UserRecognition` runs `AuthenticateUser` as it starts, which sends `POST /identity`, then
    `GET /identity`, and holds the page in its slot back until both are answered. The browser shows
    no script an `HttpOnly` cookie, so the answers say whether it was kept, never a look at it.
  - A 401 of the `GET`, right after the `POST`, is said as blocked cookies, with what the user does
    about it and no button, as a try changes nothing and registers one more user (the owner:
    "what changes after try again?"). Any other failure is said as an app that could not load, with
    another try. So L4 has nothing left to build.
  - `Pages` hands `UserRecognition` what each state shows, a slot for a state; the component keeps
    when each stands, where, and `Try again`, whose message is its own and which no slot can send. A
    slot left out is no error of the types: the state would show nothing.
  - Cost: the compiler no longer refuses a guarded call made outside the slot, which gets a 401; the
    server renders the spinner, not the page; nothing is drawn of a page while the api is lost.

## Knowledge

- `[D]` 2026-12-28 The size is full: L1 to L5 of Options, picked by the owner on a decision card, over
  the minimal one that was recommended.
- `[D]` 2026-12-28 The api's CORS is Effect's `HttpRouter.cors` as it is, with no service or layer of
  our own to reuse: "are there effect package? Maybe we don't need to write own?", then "ok" to the
  diff.
- `[D]` 2026-12-28 L3 is dropped to `Later`, its plan reviewed and tried and no code of it landed: a
  lock over the tabs is more code to keep than two anonymous users of one browser cost today. The
  owner, on a call: not worth the trouble, a superstructure to maintain, no problem for now.

## Later

- Two tabs opened at once in a new browser register two users, and the later cookie wins, so what the
  first tab wrote before it would be out of reach; no page writes yet. A Web Lock
  (`navigator.locks`) around `recognise`, with a limit of the api's deadline and 5 s, gave one user in
  36 of 36 runs in Chromium, tried while the client sent it —
  `apps/ui/application/generic/identity/commands/authenticate-user.command.ts` — open, to weigh again
  once a page writes a chat
- `WebCorsLayer`, and `no-store` as a named layer, move beside `SchemaErrorsLayer`, as the
  api's other middlewares sit apart from what composes them; the origin is then passed in, as the
  composition root alone reads the setting — `apps/api/api.layer.ts` — open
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
- Two cookies of the name `user_secret` in one browser, the wrong one sent first, keep the `GET` at
  401 over a reload; the api makes no such pair, as it always writes the path `/` —
  `apps/api/identity/identity.handler.ts` — open
- The cause of a user not recognised is written nowhere: the page says it in words, the browser's
  own network panel holds the rest — `apps/ui/application/generic/identity/commands/` — open
- `Try again` goes while its work runs, so the focus it held is lost once it is back —
  `apps/ui/web/features/identity/user-recognition.component.ts` — open
- The page makes two calls as it opens, and the notice of a lost api follows the last answer: with
  `/health` 200 and `POST /identity` 500 (seen in Chromium) it stands beside "API status: ok", or is
  gone at once — `apps/ui/web/app/infra/api-http-client.layer.ts` — open; the listener of #247,
  which follows each request on its own, ends it
- A `POST /identity` that never ends keeps the spinner until a reload: it needs a time limit, no
  shorter than the api's own of 60 s —
  `apps/ui/application/generic/identity/commands/authenticate-user.command.ts` — open
- Four test files build `ApiClient.layer` over a double of `HttpClient`, and three declare the same
  `identity`: one stub in a `/testing` entry of `ui-kernel` gives both — open
- The case "takes the notice away once the api answers" counts the page's calls, so the next feature
  that asks at the start breaks it — `apps/ui/web/__tests__/pages/pages.component.test.ts` — open
- `prerender` in `apps/ui/kernel/web-bootstrap/web-server.layer.ts` is empty and only
  silences three warnings of the build; it goes if the owner says so — open
