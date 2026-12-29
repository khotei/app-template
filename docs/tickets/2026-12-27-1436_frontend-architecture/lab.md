# Frontend architecture

Flow: lab · Branch: `feat/ui-architecture`, L2's, cut from `main` once L1 was merged there

## Intent

`[N:ai]` Proposed, for the owner to rewrite:

An interface becomes a render: the web, and later a terminal, a phone or a chat bot, plugs into one
shared part that holds what a user can do in a chat, as the backend plugs in its database. "The
services may differ by environment; the business logic is always the same." In a browser a user
creates a chat, asks, and sees the reply. The same logic is shown to work under a second render and,
without a screen, for a bot. Its elements are cut by module and by layer, as the backend's are.

No-gos: no terminal, mobile or bot app; no list, delete or retry; no
change of the api's behaviour, but the CORS a page on another origin needs (L1.11); no streaming; no
sign-in; no messages in the server's HTML.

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

Written for L1. Its folders and names of the interfaces' part are L2's now (Knowledge, 2026-12-28): where
the two differ, `apps/ui/application/CLAUDE.md` and `apps/ui/web/CLAUDE.md` hold.

`frontend/` holds what any interface does with the api, cut as `application/` is, over a kernel of
its own. An interface (the web, later a terminal or a bot) adds its render and its start-up.

```text
frontend/                            a workspace: application, packages (from L2), effect
  core|supporting|generic/<module>/
    domain/    the model, its state, its policies, its refusals   as a backend module's
    infra/     repositories: the model from the api's answer      as infra/data/
    services/  a flow with no screen                              as a backend module's
    texts/     what the user reads                                the frontend's own
    queries/   reads, over effect/ui                              as controllers/
    commands/  acts, over effect/ui                               as use-cases/
    logic/     a screen's state with no view                      the frontend's own
    index.ts, domain/index.ts, logic/index.ts, __tests__/
  kernel/api/  the api's client and the union of its errors       as kernel/llm/
application/public/rest-api/         the contract, moved from apps/rest-api
```

Order: `apps` → `frontend` → `application/public` → modules' `/domain` → `packages/schema`. Inside a
module: `domain` ← `infra` ← `services`, `texts` ← `queries` ← `commands` ← `logic`. Entries, none
naming the type: `/<module>` and `/<module>/domain`, free of effect/ui, for a bot too;
`/<module>/logic`, for a screen.

`Already there:` the contract's client methods, effect/ui's `Router`, a cookie jar over `HttpClient`
(`rest-api.test-layer.ts:26`); no `.logic(` nor `Command.Service`.

### Across the layers

- **The contract** (L1), `application/public/rest-api/`: the workspace dissolves into `application`,
  entries `./public/rest-api` and its `/testing`. `public/` holds no business rule and no model.
- **`ApiClient`** (L1), `frontend/kernel/api/`, from `api.client.ts:9`: `HttpClient` left open.
- **`ApiError`** (L1), beside it: the union of the errors every call of the client can end in, as the
  client raises them; nothing wraps or maps them, and a caller settles one by its tag where it needs
  to (L1.10, over an `ApiFailure` that mapped them).
- **Health** (L1), `frontend/generic/health/`, from `apps/web/features/health/health-panel.ts:13`,
  `:20`, `:33`: a query, a logic, texts. No model stands for its answer, so no repository.
- **`RecognisedApiClient`** (L2; not built: for the web `UserRecognition` of the `web-identity` ticket
  took its place, a component that holds the page back, so a guarded call outside its slot compiles
  and gets a 401), `frontend/generic/identity/services/recognised-api-client.ts`:
  `Layer<RecognisedApiClient, ApiError, ApiClient>`, the client once `POST /identity` answered; the
  repositories ask for it, so a chat over the plain client does not compile. It maps no error either
  (L1.10): the 401 becomes `IdentityUnknownError` of the module's `domain/` where a repository maps
  the endpoint's own errors; one shared step for it is L2's Shape to settle. **Security:** an
  interface with one user (the web, a terminal) holds one `Layer` constant, as two make two users,
  and no server builds it; a bot holds one client per chat user, each with its own cookie jar, as
  one shared client makes every person who writes to it one user of the api, who sees the others'
  chats. First of its kind, searched: `recognise` in `apps/web`.
- **Lint zones** (`bunfig.toml`), eight, each in L1's rows; L2 adds three: of `packages` the
  frontend takes `schema` (and `testing` in tests); in `core/` and `supporting/` only `infra/` reads
  the contract; `domain/` takes no other folder.
- **The web build's memo** (L1), `runtime/apps/web.app.ts:28`: also what the page is now built from.
  **Out go** the generated client, the snapshot and their two `make` targets.

### Through `chat`

In `frontend/core/chat/` (L2), the models and refusals being data-model rows:

- **Ids**, `domain/{chat/chat,message/message,run/run}.util.ts`: `SchemaId.build('ChatId')`,
  `'MessageId'`, `'RunId'`. Neighbour: `application/core/chat/domain/chat/chat.util.ts:3`.
- **`Chat`**, `domain/chat/chat.model.ts`, a class: `id` alone; and `ChatStateName`: `idle`,
  `queued`, `failed`. **`Run`**, `domain/run/run.model.ts`, a class: `id`, `status`.
- **`Message`**, `domain/message/message.model.ts`: a union of the classes `UserMessage` and
  `AssistantMessage`, each `id`, `text`, `run`.
- **`AskText`**, `domain/ask/ask.model.ts`, branded: some text, no NUL, at most 20,000 code points.
- **Refusals**, own `Schema.TaggedError`s, each with its model: `ChatNotFoundError { id }`,
  `RunActiveError`, and the union `AskLimitError` of `RunLimitReachedError` and the two of the
  spend, with `renewsAt`.
- **`RunPolicy.hasEnded(run)`**, `domain/run/run-policy.ts`: the one policy of a Run's end.
- **`ChatState.build(messages)`**, `domain/chat/chat-state.ts`, by the last message's Run.
  Neighbour: `application/supporting/usage/domain/user-llm-usage/user-llm-usage-state.ts:9`.
- **`ChatRepository.create({ text })`**, the ask of a new chat, and **`MessageRepository.ask`**,
  **`.select`**, `infra/`: the models' constructors are the whole mapping, so a status, an author or
  a brand that differs fails `tsc` there.
- **`MessageRead.mayPass(error)`**, `infra/message-read.ts`, a total table: a gone chat, a refused
  call and an unknown user end a read; an `ApiError` is told by its tag (L1.10): asked again
  on `HttpClientError`, on `SchemaError` as L2's Shape settles.
- **`ReplyReader`**, `services/`: `read({ chatId, runId })`, the `AssistantMessage` or
  `RunFailedError`; it waits by both tables, its caller's `Effect.timeout` ends it. First of its
  kind.
- **`AskRefusalText`**, **`ChatStateText`**, `texts/`: every refusal; every state, `failed` too.
- **`ListMessages`**, `queries/`, over `select`, polls by both tables, as `GetHealth` asks.
- **`CreateChat`**, **`AskMessage`**, **`RefetchMessages`**, `commands/`: the ask invalidates its
  chat's `ListMessages`; the third does that alone, for "Try again".
- **`AskAdmission`**, `logic/ask-admission.logic.ts`, one function `update` and the view read:
  `Ready` with its `AskText`, `Empty`, `Invalid` with its error, `Replying`, `Sending`, `Unknown`; the
  field's rule is `AskText` itself, in a `Validation` (`form-errors-are-computed`).
- **`AskFormLogic`**, `logic/`, `chatId: Option<ChatId>`: with none it runs `CreateChat` and emits
  `CreatedChat`, with one `AskMessage`. Its Model holds a draft per chat, each with its delivery
  `Idle`, `Sending` or `Failed({ refusal })`: a draft outlives the leaving of its chat, and a late
  answer settles its own alone. A create answered after its user left emits nothing.
- **`ChatMessagesLogic`**, `logic/`: its `chatId`'s messages, and `RequestedRefetch`. Both logics
  read the messages with `dropPrevious: true`.
- **Tests**: statuses, authors and the text's three rules, each at its edge, against the contract;
  `Story`s of the form; a bot past a 503; two users of a bot, two `POST /identity`, neither reading
  the other's chat; the flow under a second renderer.

In `apps/web/` (L3):

- **`ChatScreen`**, `features/chat/chat-screen.component.ts`, holds the messages, keyed by their
  chat, and the form, and alone provides `RecognisedApiClient`, `{ server: false }` and `onFailure`: a failed
  first contact is said in its view, and "Try again" is a new `key` from the page.
- **Its views**, `features/chat/{ask-form,chat-messages}.*`: a failed poll keeps the messages and
  says so beside them; a reply's arrival is said in a `role="status"`; Enter leaves a composing key
  alone; a reply is parsed by `MarkdownParser.parseMarkdownLenient(text, { islands: {} })`.
- **The flow**, `pages/web.route.ts:4`: `/` and `/chats/:chatId` draw the one `ChatScreen`, not keyed
  by the path as `child-keyed-by-what-it-stands-for` asks of a page, so the drafts stay;
  `CreatedChat` navigates by `WebRoute.Chat.href`; a lost user starts over by a page load at `/`.

### Decisions and assumptions

- `Chat` loses `title` and `run`, which the owner approved with `id`: the form and the poll read the
  Run off the messages, and no screen of L2 or L3 shows a title. Both return with the chat list.
- `[N:ai] Assumed:` one `AskFormLogic`, or `NewChatLogic` beside it. Pick one: a create is an ask,
  so two would repeat the drafts, the delivery and the refusals.
- `[N:ai] Assumed:` the ask's rules are repeated in `AskText`, or read off the contract in `infra/`.
  Pick the copy: the form judges a text before it is sent, and a test compares both.
- `[N:ai] Assumed:` a bot takes the repositories and `ReplyReader`; or commands, which do not
  type-check outside a renderer. The test's second renderer is a plain one.

## Options

Minimal was picked; the rows as they now stand are the Map's. Below, as first shown.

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
| L1 | Move the contract to `application/public/rest-api`; open `frontend/` with health over it; the generated client and the snapshot go; the web's audit is fixed · `make check`, then `make app-start`: `/` shows "API status: ok" | minimal | build | done |
| L2 | The UI's architecture: `apps/ui/{application,web}`, the rules of the UI, the web as a host, Tailwind over the design's tokens, and the lint that holds them, shown on health · `make check`, then `make app-start`: `/` shows "API status: ok" in the design's frame | minimal | build | done |
| L3 | The chat: Home and one chat by the owner's design, with the shared part under them: ask, land in the new chat, see the reply, ask again · `make app-start`, in a browser | minimal | build | todo |
| L4 | Later: the items of the open list the owner picks | hard | build | todo |

Between L2 and L3 the web learns who its user is, in a ticket of its own: it registers and
authenticates the user on start, so that every later step calls the api as that user.

Resume: L3, whose plan was drafted before the `web-identity` ticket and is checked against it first:
the items its `Later` marks "to the chat's ticket" and the two tabs, to weigh once a page writes a
chat. Reread `SKILL.md`, `step.md` and `branches.md`.

## L1 — The contract moves, `frontend/` opens with health

### Output

- The contract is `application/public/rest-api`, and `frontend/` holds what any interface does with
  the api: `kernel/api`, the client made from the contract's own types, and `generic/health`, a
  query, a logic with no view and its texts. The generated client and the OpenAPI snapshot are gone.
- `apps/web` adds the view. The page provides the api's client once, over an `HttpClient` that says a
  lost api in one notice; the panel asks its own query. Rendered on the server, hydrated, and calling
  the api at its own address.
- To see it: `make app-start`, then `/` reads "API status: ok"; with the api stopped, "API status:
  unavailable" and the notice.
- Lost with the snapshot: an error added to an endpoint's list fails no test, and the compiler
  refuses it only where the frontend calls that endpoint.

## L2 — The UI's architecture

### Shape

- `frontend/` and `apps/web` are `apps/ui/application` (`@app-template/ui`) and `apps/ui/web`
  (`@app-template/web`), beside which a terminal would sit.
- `ui/application` has the forms of the backend's `application/`: `domain/` (models, policies, errors,
  texts), `infra/`, `queries/`, `commands/`, `logic/`. Health is there as its one module.
- Under both, `apps/ui/kernel` (`@app-template/ui-kernel`), the api's client and its errors, and
  `apps/ui/packages` (`@app-template/ui-packages`), the interfaces' settings.
- `ui/web` is its host in a browser: `app/`, the shell with `browser/`, `server/`, `root/` and
  `infra/`; `pages/`, the routes, a page for each and their container; `features/`, each composing
  modules of `ui/application`; `kit/`, which knows no feature.
- The page is drawn by Tailwind over the tokens of the owner's design, in `app/browser/styles.css`.
- Seventeen rules are new in `.claude/rules/ui/`, two moved to `freshness.md`, and six changed.
- The lint holds the order of the folders of a module, keeps the web's `kit/` free of features, and
  refuses a class Tailwind does not know and a colour written by hand. Each ban was seen to refuse a
  planted file; the forms that pass are in `Later`.
- Not in it: identity, the chat, a terminal.

### Notes

- Review of L2.2 to L2.5 by three agents, 28 findings, fixed in L2.6: health was asked once for the
  page's life, against `stale-time-counts-every-writer`; the class lint passed `bg-[red]`; the order of
  the folders was held in part; the rest are words of rules and docs.
- L2.7, on the owner's review of the PR: the web's settings move from `packages/ui/config` to
  `apps/ui/web/config`, and `packages/ui` is gone. The kernel no longer declares them; the stack joins
  them to the processes' as it writes `.alchemy/app.env`.
- L2.8, on the owner's ask for a clear structure of the web: five layouts were built on a copy with the
  planned chat, and current guides were read. The owner took the smallest, `app/`, `features/`, `kit/`,
  with the modules in `ui/application` alone, over the same modules again in the web.
- L2.9, on the owner's word: the settings are the interfaces' (`UiEnv`), not the web's alone.
- L2.10, on the owner's word: the interfaces' kernel and settings are folders of `apps/ui` beside
  `application/` and `web/`, `kernel/` and `packages/`, each a workspace.
- L2.11, on the owner's word: `pages/` stands beside `app/`, and the page over every route is its
  `pages-container.component`. It leaves the platform open, which `WebRoot` closes in `app/platform/`,
  beside the layer it provides. The browser's entry and the styles are `app/client/`, beside
  `app/server/`; `index.html` stays at the web's root, where effect/ui's plugin reads it.
- L2.14, on the owner's word: `app/` is `browser/`, `server/`, `root/` and `infra/`. `app/root/` is the
  one composition both entries draw, with the settings Vite bakes in, which each provided before.
- L2.15, on the owner's word: the server's entry calls `layerHttp` itself, and `WebApp`, a class around
  that one call, is gone.

## Knowledge

- `[D]` 2026-12-27 The size is minimal: L1 to L3 of Options, picked by the owner on a decision card.
- ~~`[D]` 2026-12-27 The frontend uses the contract `apps/rest-api` directly, and may import a
  module's `/domain`, on the condition that they carry no backend infrastructure. "I am not against
  importing the domains"; "I am not against using the REST API directly". Shown by a bundle of the
  contract in a copy of the tree: 41 files, `apps/rest-api`, four `/domain` entries and
  `packages/schema`, of the libraries `effect` alone.~~ → 2026-12-27 below, "The frontend writes its
  core models"; the contract used directly stays
- `[D]` 2026-12-27 The OpenAPI snapshot goes with the generated client: "Yes, we delete it, if we can
  use the native client built from the REST API". Over Fit's "`openapi.json` stays".
- ~~`[D]` 2026-12-27 The shared logic is not in `apps/`: "apps are for applications, and the frontend
  is a shared logic for them". Over Fit's place, `apps/frontend`.~~ → 2026-12-28 below, "The
  interfaces' part and the interfaces are one folder"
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
- ~~`[D]` 2026-12-27 The layout: a root `frontend/` with its own `core/`, `supporting/`, `generic/` and
  `kernel/`, as a backend's modules and kernel are; the contract in `application/common/rest-api`.
  "The layout suits me"; `common`, not `contracts`, so that "other common things" can go there. Order:
  `apps` → `frontend` → `application/common` → modules' `/domain`.~~ → 2026-12-28 below, "The
  interfaces' part and the interfaces are one folder"; the contract's folder, 2026-12-27 below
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
- `[D]` 2026-12-27 The contract to build on is `main`'s: `POST /chats` takes the first message and
  answers the chat with its Run; the empty create is gone (PR 240). The owner's "after 240 start
  effect ui".
- `[D]` 2026-12-27 A branch and its PR are named by the project's rule, and no push skips the
  pre-push hook.
- `[D]` 2026-12-28 The api's client maps no error, and neither does its caller: "Return errors as they
  is, we will catch them in place and map if needed", then, of the one step that wrapped them, "Or
  remove this pipe?" and "Remove it" on a card, over the "ApiError with cause" he named between. A
  query's `error` may hold the client's own errors, so `query-answers-the-interfaces-model` changes
  with L1.10; an endpoint's own errors the repository still maps. Over `ApiFailure` and the reasons
  `refused`, `unavailable` and `unexpected` in Fit and L1, `RecognisedApiClient.failures`, and
  `MessageRead.mayPass` over those three. Asked on PR 242.
- `[D]` 2026-12-28 A commit that answers the owner's review of PR 242 is pushed to its branch after
  its review and a green `make check`; a merge waits for the owner. Picked on a card.

- `[D]` 2026-12-28 The page calls the api at its own address, from a setting; `apiRoute`, the shared
  value of `/api`, and Vite's proxy go: "Remove it too, we currently on local developement and then
  on deploy will think about it", "like api and web have different domain "localhost:port" pass it
  like this to web". CORS answers any origin for now: "Why not just pass config? Cors for now we
  could set to '*'?" (L1.11).
- `[D]` 2026-12-28 A lost connection and a 5xx are said once, by one notification of the app; a
  component says a short "unavailable" where its data is missing, and settles the business errors
  itself: "on component side we should handle "business" errors, but server network errors on top
  level with common flow", then "Notification plus a short text in place", picked on a card (L1.12).
- `[D]` 2026-12-28 The web stays server-rendered, and its two entries take the library's own form:
  "Keep SSR, trim to the library's form", picked on a card that named the loss of the clear error for
  a missing root and of the dev server's log line per response (L1.13).
- `[D]` 2026-12-28 Files of `frontend/` and `apps/web` take the suffixes `.query`, `.command`,
  `.logic`, `.component` and `.view`: "maybe add prefixed for frontend and web *.logic *.query what
  else could be?"; not `.text`: "*.text don't need this our internal stuff, so could stay as it is"
  (L1.14). L2's and L3's Shapes name their files so.
- `[D]` 2026-12-28 The page provides the api's client once and a component its own queries and Commands
  alone: "it should be on top level, so we don't need provide it for each component" (L1.15). L3's
  components name no `ApiClientLayer`.
- `[D]` 2026-12-28 `port-speaks-the-domain` leaves out one kind of error a user interface gets from
  the project's own api, a failure any call of it can end in: "we catch it on top level", then "Ok"
  and "finish it" to a plan that opened with this change (L1.18). An endpoint's own errors stay under
  the rule.
- `[D]` 2026-12-28 The interfaces' part and the interfaces are one folder: "apps/ui/{application
  (current frontend), web (views which derived from application), terminal (same as web, ...)}", "and
  they modules (packages) by its own", `@app-template/ui` and `@app-template/web`. Over the root
  `frontend/` of "The layout" (L2.2).
- `[D]` 2026-12-28 `ui/application` uses the backend's own patterns: "like same patterns which we use
  in application on backed should be applied to application in ui"; a Command is the use case, which
  calls services, policies and repositories (L2.4).
- `[D]` 2026-12-28 No folder for texts: "create text folder only for this cases is to much". A text is
  a group of statics in `domain/` (L2.4).
- `[D]` 2026-12-28 The web is a host: "ui/web is like workers or api plug in application", "like
  environment which make application live in browser get environment data (from browser) and pass down
  to ui application" (L2.5).
- `[D]` 2026-12-28 A component has levels: "views -> components with parts -> components with specific
  compositiosn of parts -> components"; the state is cut and derived with the same care (L2.3).
- `[D]` 2026-12-28 The styles are Tailwind's, the design's tokens its theme, and the lint refuses an
  unknown class, both picked on a card (L2.5).
- `[D]` 2026-12-28 The design comes with L2's plan: "desing should come in L2", "Take as example main
  chat window for now".
- `[D]` 2026-12-28 This step is the architecture alone, in one PR into `main` the owner reviews: "I ment
  complete new ui architecture with new folders, rules, and other things", "after merge we will start
  new ticket about integrating identity into web".
- ~~`[D]` 2026-12-28 The web's settings live in the web: "Move to apps/ui ?", of `packages/ui/config`
  (L2.7).~~ → 2026-12-28 below, "The interfaces' kernel and packages"
- `[D]` 2026-12-28 The interfaces' kernel and packages are folders of `apps/ui`, with their settings in
  the second: "no move them. ui/kernel ui/packages" (L2.10). Over the pick on a card minutes before,
  "Keep both where they are".
- `[D:ai]` 2026-12-28 Four rules change after an audit of the plan the owner asked for: a query's
  `staleTime` counts every writer; the notice of a lost api may close by itself; a repository over an
  api names a method by its endpoint's act; a form of one field needs no `Validation` where one schema
  judges it (L2.3). The audit's report asked the owner; he was told that the session takes them, and
  his review of the PR settles them.

## Later

- The roadmap's `web-app` says a reply's message is polled "until it is terminal"; a message has no
  status, its Run has — `docs/knowledge/roadmap.md:57` — open
- A lint zone that names only existing folders passes a new one in silence — `bunfig.toml` — open
- `HealthPanel` has no arm for a defect, so `render()` throws it inside the view; shown by a run —
  `apps/web/features/health/health-panel.ts:42` — done in L1
- The rest of the audit of `apps/web` against the rules is in L1's rows — done in L1
- The ask's 20,000 bound sits in the contract; whether it is the chat's rule, whose home is
  `domain/`, is unsettled — `ApiUserMessageFields` in the contract's `chat-api.model.ts` — open
- An interface released apart from the api needs its wire held against the released one —
  `application/public/rest-api` — open
- A request the contract's schema refuses before it is sent, a text past 20,000 code points, ends as
  a `SchemaError`, the same as an answer of another shape; shown by a run
  over `chats.create` — `apps/ui/kernel/api/api.model.ts` — open, for L3's Shape
- Nothing logs an `ApiError`, so a page older than the api's contract fails with no trace outside
  itself; the client's error now comes whole — `apps/ui/kernel/api/api.model.ts` — open,
  for L3
- Each caller joined `ApiFailure.tags` and `toApiError` by hand —
  `frontend/generic/health/queries/get-health.ts` — done in L1.10
- An `HttpClientError` and a `SchemaError`, two of `ApiError`'s three, have no JSON form. By a run of
  L1.10, effect/ui's message log sends a placeholder with a warning, and a server render drops the
  failed entry (`EncodeFailed`) and the browser asks again. Before a query over it is rendered on
  the server, or a log is turned on, it needs one: `HttpApiClientError.wrap` is the library's, at
  the cost of the client's text — `apps/ui/kernel/api/api.model.ts` — open
- A tab polls for good on an answer of another shape: `MessageRead.mayPass` asks again on
  a `SchemaError`, and `ListMessages` has no bound — Fit, "Through `chat`" — open, for L3's Shape
- A chat created after its user left `/` is named nowhere, as no screen lists chats and
  `AskFormLogic` then emits nothing — Fit, "Through `chat`" — open, for L3's Shape
- "Try again" is a new `key` on `ChatScreen`, which holds the form, so it empties what the user typed
  — Fit, "In `apps/ui/web/`" — open, for L3's Shape
- A child placed with no `fallback` compiles, and a defect in it draws nothing: `ChatScreen` needs a
  test of its own, as `pages-container.component.test.ts` is health's — Fit, "In `apps/ui/web/`" — open, for L3
- No test holds that Vite listens on `WEB_PORT` — `apps/ui/web/vite.config.ts` — open
- The api's address on a deploy is thought through again, on the owner's word: the page calls `/api`
  on its own origin there, by a Router's route and its rewrite no test holds —
  `runtime/apps/web.app.ts` — open
- The chat's cookie does not cross two origins under CORS `*`: it needs the web's exact origin and
  `credentials: true` on the api, and `credentials: 'include'` in the web's client —
  `apps/api/api.layer.ts`, `apps/ui/web/app/infra/api-http-client.layer.ts` — done in
  `web-identity`, L1 and L2
- Under `MODE=stack` the page cannot reach the api: floci answers the preflight at a Function URL
  itself, with no CORS header. Whether it honours the `cors` prop of Alchemy's Function URL was not
  tried — `runtime/apps/api.app.ts` — open
- The zones let pass: test support from a file directly in `application/public/`, `apps/ui/kernel/`,
  `apps/ui/packages/` or `apps/ui/application/<type>/`; `effect/ui` and `effect/sql` in
  `application/public/`; `use-cases/`, a folder not there yet, importing `public/`; in
  `apps/ui/application/`, `domain/` importing `effect/http` or a type written `import('…')`; a feature
  of the web whose own line is not added yet, importing another. Only its manifest keeps the kernel
  and the apps out of `apps/ui/application/` — `bunfig.toml` — open
- `ui-kernel` exports `./api` alone, while a module's `domain/` may take only a model of it: an entry
  `/api/model` comes with its first reader there — `apps/ui/kernel/package.json` — open
- Two e2e runs of one tree at once fail with `template database "e2e_template" does not exist`, as
  each drops it at its start; seen once, a session's `make check` beside the implementer's stop hook,
  which runs it too — `runtime/__tests__/testing/e2e/e2e.test-setup.ts` — open
- No test holds that a refusal's issues leave out the value sent, which `reportInput` in the api's
  parse options would put there and `ApiError` pass on —
  `apps/api/request/request-middleware.layer.ts` — open, for L3
- A text with a lone surrogate passes the contract; what the database does with it was not tried —
  `ApiUserMessageFields` in the contract's `chat-api.model.ts` — open
- An endpoint added later needs a raw request in a case of its own, as a call by the client built
  from the contract moves with it; nothing checks that — `apps/api/__tests__/` — open
- The notice flips while one endpoint fails and another answers, as each settled call moves the one
  state; with L2's poll that is every few seconds — `apps/ui/web/app/infra/api-http-client.layer.ts` — open,
  for L3's Shape
- The browser asks for `/favicon.ico` and logs a 404 on each load, as the web has none —
  `apps/ui/web/index.html` — open
- A page whose layer fails on the server is sent as a 200 with no content; `layerHttp` takes a
  `status`, not tried — `apps/ui/web/app/server/main.ts` — open
- No test runs either entry's file: that the browser's looks up the ids the server writes, and that
  the server's serves `WebRoot`, only a run of the web shows — `apps/ui/web/app/browser/main.ts`,
  `apps/ui/web/app/server/main.ts` — open
- After an outage the panel keeps "unavailable" until its tab is shown again —
  `apps/ui/application/generic/health/` — open
- A time a user reads needs their zone, which the web gives by `DateTime.layerCurrentZoneLocal` in
  `app/root/web-root.layer.ts`; it joins with the first text that shows one — open, for L3
- "Lost" is told in one place of the web, by a status of 500 and above; the chat needs the same answer
  for a poll and a refusal: one pure predicate in `apps/ui/kernel/api/`, the errors staying
  raw (L1.10) — open, for L3
- Safari, Firefox and a screen reader were not tried with the new page — `apps/ui/web/` — open
