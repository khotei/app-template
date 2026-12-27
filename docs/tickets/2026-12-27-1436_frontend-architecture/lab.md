# Frontend architecture

Flow: lab · Branch: `claude/project-thread-3gyx22`

## Intent

`[N:ai]` Proposed, for the owner to rewrite:

An interface becomes a render: the web, and later a terminal, a phone or a chat bot, plugs into one
shared part that holds what a user can do in a chat, as the backend plugs in its database. "The
services may differ by environment; the business logic is always the same." In a browser a user
creates a chat, asks, and sees the reply. The same logic is shown to work under a second render and,
without a screen, for a bot. Its elements are cut by module and by layer, as the backend's are.

No-gos: no terminal, mobile or bot app; no design of screens or styles; no list, delete or retry; no
change of the api's behaviour; no streaming; no sign-in; no messages in the server's HTML.

## Context

The owner's words, from voice calls on 2026-12-27, translated from Russian; the second decides:

> Do not mix the backend's logic and the UI's, yet keep it convenient. Perhaps the UI could import
> domain or policies, they are pure. There may be different frontends. I do not want UI logic
> scattered everywhere; as on the backend, the elements are cohesive, with horizontal and vertical
> layers: separate renders, separate state, separate commands, separate business logic as
> independent as possible, schemas.

> You want to put everything inside the web. The problem is that we need to reuse it. If I have a
> terminal or a chat bot, I need this UI business logic in many places. The interfaces, web,
> mobile, terminal, are like renders: we plug them into the business rules as we now plug in the
> database, through services. The services may differ by environment; the business logic is always
> the same.

**The idea.** effect/ui already divides a component this way.

- `[A:ai]` `Component.define(…).logic(…)` holds Model, messages, `update`, queries and commands with
  no view; `Html.component(logic)` or `OpenTui.component(logic)` adds one
  (`repos/effect/ai-docs/src/90_ui/12_hosts/10_sharing-logic.ts`). `snake-tui` finishes the logic
  that `snake` exports. A logic cannot hold `shares` or `parts`, and a host cannot add props,
  events or queries.
- `[A:ai]` The guide's folders are a pure `domain/`, slices of `services`, `queries` and
  `components`, then pages (`02_composition/70_project-structure.ts`), inside one app. No example
  has a workspace of slices that several apps share; that part is ours.

**The requirements.** The roadmap's [`web-app`](../../knowledge/roadmap.md#7-web-app) plans a chat
list and a chat: read, create, delete, ask, retry, over `chats.*` and `identity.*` of the contract.

- `[A:ai]` No chat rule is usable in a browser today: `RunPolicy` and `ChatPolicy` are not exported,
  and they take the stored models, while a wire Run lacks `usage` and `failure` (TS2345).
- `[A:ai]` The entry says a reply's message is polled "until it is terminal". A message has no
  status; what is polled is its Run or the chat.
- `[A:ai]` Every chat endpoint answers 401 before `POST /identity`, which no page calls yet.
- `[A:ai]` A bot has no screen. Run outside a renderer, a query works, a command does not type-check
  and invalidates nothing. A bot shares the client, the domain and the texts, not the screens' logic.

**The risks.**

- `[A:ai]` The contract in the page works in the build, the server render, hydration and the dev
  server, for 162.2 kB gzip against 157.2. The page then holds the field lists of stored models; no
  key, prompt or price was found in it.
- `[A:ai]` The generated client imports `effect/Schema`, the domain `effect/schema`: together they
  crash Vite's dev server on an empty cache, so the generated client and the domain do not mix.
- `[A:ai]` Once an app that ships to a browser declares `application`, a module's service entry
  builds into the page too, with the system prompt, Drizzle and the AWS SDK, and no lint zone
  refuses it.
- `[A:ai]` A domain class used as a page's state would send a chat's `compacted` and a Run's
  `failure`; the wire models drop both.
- `[A:ai]` Every module of `effect/ui` is experimental: its API may change in a patch release.

**The constraints.**

- `[A:ai]` The order is `runtime/` → `apps/` → `application/` → `kernel/` → `packages/`, and the
  contract sits in `apps/`, so a part below `apps/` cannot import it. `packages/` knows no app.
- `[A:ai]` A new folder in `apps/` is already matched by the workspaces' glob and by the rules'
  `apps/**` patterns; a new root folder is matched by neither, and 38 rule files would be rescoped.
- `[A:ai]` The web's build memo (`runtime/apps/web.app.ts`) hashes `packages/ui` and
  `packages/config` alone: what else the page imports leaves the old web on a deploy.
- `[A:ai]` "Nothing of `application/` reaches the browser" (`docs/knowledge/architecture.md`), and
  the roadmap's "A shared protocol package for the web" waits for the owner's word.

## Fit

A new shared part, `apps/frontend`, holds what any interface does with the api, cut by module, each
module in two entries: one free of effect/ui, for a bot too, and `/ui`, for screens. A screen adds
a render and an `HttpClient`; a bot adds its flow and an `HttpClient` per chat user.

`Already there:` the contract's client methods, effect/ui's `Router`, a cookie jar over `HttpClient`
(`apps/rest-api/__tests__/testing/rest-api.test-layer.ts:26`). No `.logic(`, `CommandService` or
`Component.define`, searched in `apps packages application kernel`.

### Across the layers

Order in `apps/`: `rest-api` ← `frontend` ← `web`, later a terminal or a bot.

- **`apps/frontend/`**, no process, no `DOM` lib; declares `rest-api`, `application`, `effect`.
  Neighbour: `apps/queues/app.queues.ts:32`. Entries: `/api`, `/<module>`, `/<module>/ui`, and
  `/testing` (`__tests__/testing/index.ts`, `layerHttpClientTest(respond)`, an api in memory).
- **`ApiClient`**, `api/api.client.ts`, from `apps/web/shared/api.client.ts:9`: `layer({ baseUrl })`,
  `HttpClient` left open.
- **First contact**, `ApiClient.layerRecognised({ baseUrl })`, same file: the client once
  `POST /identity` answered; `FirstContactError` else. Composed, not in `layer`: a screen has one
  user, a bot one per chat user, each with its own cookie jar. **Security:** an interface holds it
  as one module constant, since two values make two users, and no server builds it, since visitors
  would share one user. First of its kind, searched: `recognise` in `apps/web`. Test:
  `__tests__/api/api.client.test.ts`, two components over one constant, one `POST /identity`.
- **Health**, moved from `apps/web/features/health/health-panel.ts`: `ui/queries/get-health.ts`
  (`:13`), `texts/health-text.ts` (`:20`, `:31`), `ui/logic/health-panel-logic.ts` (`:33`). It takes
  the plain `layer`: it needs no user.
- **The web's manifest**: `application` (for `ChatId` in a route), `frontend`, `packages`, `effect`.
- **Lint zones**, `bunfig.toml`, each seen refusing: `frontend` outside `ui/` and its tests takes no
  `effect/ui`; `frontend` takes no `effect/ui/html`; `:91` widened to `frontend` and `web`:
  `/domain` alone.
- **References**: `tsconfig.json` (`apps/frontend`); `apps/frontend/tsconfig.json` (`application`,
  `rest-api`); `apps/web/tsconfig.json` (`application`, `frontend`).
- **The web build's memo**, `runtime/apps/web.app.ts:28`: also the code folders of `frontend` and
  `rest-api`, each module's `domain/`, `packages/schema`.
- **Out goes the generated client**: `api.generated.ts`, `api-client-check` (Makefile, `ci.yml:30`,
  `.claude/CLAUDE.md:48`), the client half of `api-snapshot`, `bunfig.toml:8`, `:165`,
  `package.json:46`, the web's devDependency. `openapi.json` stays.
- **Instructions**: `apps/CLAUDE.md` (`:8`, "The frontend", "The web"), `application/CLAUDE.md:57-58`
  (`<Model>State` in chat too), `packages/CLAUDE.md:10` (what the page reaches, not only imports),
  `docs/knowledge/architecture.md:46`, `:130`, the glossary's Frontend.

### Through `chat`

- **`ChatState`**, `domain/chat/chat-state.ts`, exported from `/domain`: `build({ run })`, a total
  table over the Run's four statuses, and `isAskable(state)`, a total table over the states.
  `ChatStateName`, a `Schema.Literals`, in `chat.model.ts`. Neighbour: `user-llm-usage-state.ts:9`.
  Test: `chat-state.test.ts`, each status, `isAskable` held against `RunPolicy.isActive`.
- **`ApiAskText`**, `rest-api/chat/chat-api.model.ts`: the ask's text with its 20,000 bound, moved
  from `chat.http.ts` and exported, with `ApiMessage`.

In `apps/frontend/chat/`, `texts` ← `ask-admission`, `services` ← `ui/{queries ← commands ← logic}`:

- **`texts/ask-refusal-text.ts`**: `AskRefusalText.build(refusal)`, every refusal by its tag, no
  default. Neighbour: `health-panel.ts:20`. Test: a row per tag.
- **`ask-admission.ts`**: `AskAdmission.isAdmitted({ state, text })`, read by the form and a bot. The
  rule stays the domain's (`domain-lives-in-modules`); it only joins it to the contract's schema,
  which the domain cannot import. Test: state by text.
- **`services/reply-reader.ts`**: `ReplyReader.read({ chatId, runId })`, waits for the Run to end;
  the reply, or `ReplyFailedError`; past a transport failure it reads again. Beside it
  `reply-poll.ts`, the wait per chat state, which `ListMessages` reads too. First of its kind,
  searched: `Effect.repeat` in `apps`. Test: a bot's ask to the reply, past a 503, and a failed Run.
- **`ui/queries/list-messages.ts`**: polls while its newest message's Run makes the chat `queued`,
  read off the last messages that arrived, so a failed poll is followed by the next. Neighbour:
  `health-panel.ts:13`. Test: `list-messages.test.ts`, the reply shown past a 503, then no request.
- **`ui/commands/{create-chat,ask-message}.ts`**: an ask invalidates `ListMessages`. First of their
  kind, searched: `CommandService`.
- **`ui/logic/{new-chat,chat-messages,ask-form}-logic.ts`**: Model, messages, update, events. A host
  cannot add events, so `NewChatLogic` declares `CreatedChat`. `AskFormLogic` drops its draft when
  `chatId` changes and ignores the old chat's late answer. Tests: a `Story` each.
- **`ui/chat-requests.layer.ts`**: `ChatRequestsLayer`, the queries and commands, `ApiClient` open.
  Neighbour: `apps/api/api.layer.ts:38`.

In `apps/web/`:

- **`shared/api-client.layer.ts`**: `ApiClientLayer` and `RecognisedApiClientLayer`, on `/api` over
  the browser's fetch. `api.client.test.ts`'s claim, `/api` on the page's origin, lands in
  `__tests__/shared/api-client.layer.test.ts`.
- **Views**, `features/chat/{new-chat,chat-messages,ask-form,chat-page}.ts`; a failed poll keeps the
  messages on screen, a failed first contact says so. `health-panel.test.ts` keeps the ok and one
  failure; its other failures land in `health-text.test.ts`.
- **Routes**, `app/web-route.ts:4`: `/chats/:chatId` beside `/`; on `CreatedChat` the web navigates.
- Left to the roadmap's `web-app`: messages in the server's HTML. The server sends the first state.

### Assumed

- `[N:ai] Assumed:` the place: `apps/frontend`, or a root ring. Pick `apps/`: a ring also moves the
  contract (31 files name it) and rescopes the 38 rule files with an `apps/**` pattern.
- `[N:ai] Assumed:` the name: `client` or `frontend`. Pick `frontend`: a client is a library's object
  here (`one-concept-one-form`). One of its users is called an interface, never a frontend.
- `[N:ai] Assumed:` effect/ui binds screens alone. A bot, or a React web, reuses `/api`, `/<module>`
  and the domain, not `/ui`.
- `[N:ai] Assumed:` the second interface in a test: OpenTUI, a dev dependency with a native binary,
  or a plain vocabulary over `TestHost`. Pick the plain one; both were run.
- `[N:ai] Assumed:` routes stay the web's: a URL belongs to one interface.

### Questions

- `[Q:ai]` May the **contract** reach the browser, in place of the generated client? Cost: the page
  shows the stored models' field lists, about 5 kB gzip more. Recommendation: yes.
- `[Q:ai]` May a module's **`/domain`** be imported by the frontend and the web? It reverses "Nothing
  of `application/` reaches the browser"; the contract already loads it. Recommendation: yes, else
  `ChatState` and `ChatId` get a second home. Services stay refused by the zone.

### Evidence

Probes in a copy of the tree. One chat logic showed the reply past a 503 and then stopped polling
under `Html` on `TestHost`, under OpenTUI and under a plain vocabulary; a bot without effect/ui read
the same reply. In headless Chromium on `vite dev`, against a faked api, the page did too. The copy's
unit project: 527 passed.

`[N:ai]` Unverified: the memo's globs; `NewChatLogic`'s navigation; two tabs opened at once; the real
api; a phone; the reload on a save in `apps/frontend`. In the probe a failed poll still hid the
messages for a second, which the row on views asks to fix.

## Options

**Minimal (recommended): ask in one chat and see the reply.**

| Step | Goal, and how to see it | Pass | Kind |
|---|---|---|---|
| L1 | Open `apps/frontend` with health, over the contract; the generated client goes · `make check`, then `make app-start`: `/` shows "API status: ok" | minimal | build |
| L2 | The chat's shared part: a second host and a bot both read the reply · `bun --bun vitest run --project unit apps/frontend/__tests__/chat` | minimal | build |
| L3 | The web's chat: create, ask, see the reply · `make app-start`, in a browser | minimal | build |

Trade-off: no list, so a chat is reached by its URL alone. Risks: effect/ui is experimental; two tabs
opened at once in a new browser may make two users. To `Later`: list, delete, retry, titles, the
server's HTML, a first contact tried again, long chats.

**Medium: minimal, and the rest of the roadmap's chat.**

| Step | Goal, and how to see it | Pass | Kind |
|---|---|---|---|
| L4 | List and delete chats · `make app-start`, `/` | right | build |
| L5 | Retry a failed reply · `bun --bun vitest run --project unit apps/web/__tests__/features/chat` | right | build |

Trade-off: it takes over `web-app`, whose styles and server rendering are open. Risk: `ListChats` can
poll while a chat is `queued`, but a title may never be written, so it needs an end. To `Later`:
the server's HTML, long chats, styles.

**Full: medium, and a second interface that runs.** L6, a terminal app on OpenTUI, `apps/tui`.
Trade-off: the reuse shown for real, for a second app to keep. Risks: a native dependency, a
credential on disk. To `Later`: a bot, mobile.

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | Open `apps/frontend` with health, over the contract; the generated client goes · `make check`, then `make app-start`: `/` shows "API status: ok" | minimal | build | todo |
| L2 | The chat's shared part: a second host and a bot both read the reply · `bun --bun vitest run --project unit apps/frontend/__tests__/chat` | minimal | build | todo |
| L3 | The web's chat: create, ask, see the reply · `make app-start`, in a browser | minimal | build | todo |
| L4 | Later: the items of the open list the owner picks | hard | build | todo |

Resume: `init`, paused on the owner's word until the lab that lets a chat be created with its first
message is done, as it changes `chats.create` of the contract. The contract's place is
`application/public/rest-api`. Then the `shaper`'s unreviewed redraw of
Fit and L1's Shape, `/mnt/project-files/frontend-architecture/l1-draft.md`, is brought up to the new
contract, Knowledge and the Rules audit beside it, `audit.md`, reviewed by Rules and Design, written here and shown to the owner before any
code. Until then Fit and the Map's paths above show the place he turned down, `apps/frontend`. Reread
`SKILL.md`, `init.md`, `step.md`, `review.md`, `branches.md`.

## Knowledge

- `[D]` 2026-12-27 The size is minimal: L1 to L3 of Options, picked by the owner on a decision card.
- `[D]` 2026-12-27 The frontend uses the contract `apps/rest-api` directly, and may import a
  module's `/domain`, on the condition that they carry no backend infrastructure. "I am not against
  importing the domains"; "I am not against using the REST API directly". Shown by a bundle of the
  contract in a copy of the tree: 41 files, `apps/rest-api`, four `/domain` entries and
  `packages/schema`, of the libraries `effect` alone.
- `[D]` 2026-12-27 The OpenAPI snapshot goes with the generated client: "Yes, we delete it, if we can
  use the native client built from the REST API". Over Fit's "`openapi.json` stays".
- `[D]` 2026-12-27 The shared logic is not in `apps/`: "apps are for applications, and the frontend
  is a shared logic for them". Over Fit's place, `apps/frontend`.
- ~~`[D]` 2026-12-27 The contract moves from `apps/rest-api` to `application/rest-api`, and the shared
  UI logic sits beside it in `application/ui/<module>`, over the ready client the contract gives. The
  owner takes it as a trade-off: the contract "is not application", but so the order of imports
  holds, and "we write it once and forget it, but when the api changes". Struck on the way: a root
  `frontend/` (he does not want it in the root), a hand-written `ChatApi` interface (it repeats what
  the client gives), `apps/common/`.~~ → 2026-12-27 below, "The layout"
- `[D]` 2026-12-27 A frontend module has its own services and policies: "there will be own services
  there too, some own policies".
- `[D]` 2026-12-27 The frontend's structure is familiar to whoever works on the backend, with its own
  kernel and packages; what starts an interface and its settings may differ between the web and a
  terminal. "A person who starts with the frontend gets the same experience."
- `[D]` 2026-12-27 The layout: a root `frontend/` with its own `core/`, `supporting/`, `generic/` and
  `kernel/`, as a backend's modules and kernel are; the contract in `application/common/rest-api`.
  "The layout suits me"; `common`, not `contracts`, so that "other common things" can go there. Order:
  `apps` → `frontend` → `application/common` → modules' `/domain`.
- `[D]` 2026-12-27 A frontend module's core model is the source, in its `domain/`; a view, a screen's
  state and a request's body are computed from it. The api is a source like a database: a repository
  assembles the model from its answer, and the model does not depend on the contract.
- `[D]` 2026-12-27 The frontend writes its core models, the ids with them, and imports none from
  `application/core`: "the backend can change its models as it wants, and they will not always suit
  the UI". The repository, over the api's client, maps the answer to the model, so that the model
  "conflicts with what the REST API returns" when the two part. The models of a state, a cache or a
  view are others, computed from the core ones. Over the `/domain` line above: the frontend itself
  imports no model of a module.
- `[A:ai]` In a copy of the tree, an own `ChatId` branded with the same name passes to the client
  without a cast; branded otherwise it is refused (TS2322). A model whose `title` is another type, or
  that asks a field the api lacks, is refused in the repository (TS2345, TS2741).
- `[D]` 2026-12-27 The contract's folder is `application/public/rest-api`, picked on a card, over
  `common` in "The layout": `common` "suggests that other modules import from it", and here it is the
  other way round. `public/` holds what `application` gives outward, and no module imports it.
- `[D]` 2026-12-27 Another lab goes first: "finish the round, commit the lab, and we do another lab
  before this one".

## Later

- The roadmap's `web-app` says a reply's message is polled "until it is terminal"; a message has no
  status, its Run has — `docs/knowledge/roadmap.md:57` — open
- A lint zone that names only existing folders passes a new one in silence — `bunfig.toml` — open
- `HealthPanel` has no arm for a defect, so `render()` throws it inside the view; shown by a run —
  `apps/web/features/health/health-panel.ts:42` — open, for L1
- The rest of the audit of `apps/web` against the rules, 14 findings, for L1 — `audit.md`, named in
  `Resume:` — open
- The ask's 20,000 bound sits in the contract; whether it is the chat's rule, whose home is
  `domain/`, is unsettled — `apps/rest-api/chat/chat.http.ts:62` — open
