# Frontend architecture

Flow: lab · Branch: `feat/frontend-architecture` · Worktree:
`/Users/v/lab/app-template/.claude/worktrees/frontend-architecture`

## Intent

`[N:ai]` Proposed, for the owner to rewrite:

An interface becomes a render: the web, and later a terminal, a phone or a chat bot, plugs into one
shared part that holds what a user can do in a chat, as the backend plugs in its database. "The
services may differ by environment; the business logic is always the same." In a browser a user
creates a chat, asks, and sees the reply. The same logic is shown to work under a second render and,
without a screen, for a bot. Its elements are cut by module and by layer, as the backend's are.

No-gos: no terminal, mobile or bot app; no design of screens or styles; no list, delete or retry; no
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
- **`RecognisedApiClient`** (L2), `frontend/generic/identity/services/recognised-api-client.ts`:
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
- **The flow**, `app/web-route.ts:4`: `/` and `/chats/:chatId` draw the one `ChatScreen`, not keyed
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
| L1 | Move the contract to `application/public/rest-api`; open `frontend/` with health over it; the generated client and the snapshot go; the web's audit is fixed · `make check`, then `make app-start`: `/` shows "API status: ok" | minimal | build | in progress |
| L2 | The chat's shared part: a second renderer and a bot both ask in a new chat and read the reply · `bun --bun vitest run --project unit frontend/core/chat` | minimal | build | todo |
| L3 | The web's chat: ask, land in the new chat, see the reply, ask again · `make app-start`, in a browser | minimal | build | todo |
| L4 | Later: the items of the open list the owner picks | hard | build | todo |

Resume: L1 runs on `feat/frontend-architecture-L1`, its Shape settled by the owner ("yes start"),
built whole by one `implementer`; then its review, his go for the PR's merge, and `close L1`. Reread
`SKILL.md`, `step.md`, `review.md`, `branches.md`.

## L1 — The contract moves, `frontend/` opens with health

**Goal:** the contract sits in `application/public/rest-api`, `frontend/` opens with health over it,
the generated client and the snapshot go, and the audit's findings on the web are fixed.

### Shape

`Already there:` the panel, its texts and the browser's client, in `apps/web`. The api's handler
tests hold most of the wire.

`Decisions:`

- **Rules changed**, on the owner's order; no rule's text changes but for the last line here:
  - `callback-is-a-lambda` and `pipeable-function-takes-its-subject-last` move to a new
    `effect/callbacks.md`. `effect/functions.md` and `effect/modules.md` stand at 120 lines, their
    limit, and each gains a `paths:` line.
  - `form-errors-are-computed` moves whole from `ui/browser.md` to `ui/updates.md`, for `logic/`.
  - 43 rule files gain `frontend/…` in `paths:`, else only the always-loaded ones bind the new code.
    Two more follow the contract's move, and `ui/browser.md` and `ui/screens.md` lose `packages/ui`.
  - `[D]` `error-channel-holds-what-callers-settle` gains in its Applicability "a throw in a
    program's entry, before its runtime starts, which ends it as the defect would", for
    `apps/web/app/main.ts:10-12`.
- **Lines reversed by the owner's word:** the order in `.claude/CLAUDE.md:8`; "Nothing of
  `application/` reaches the browser" (`architecture.md:46`); "The web declares no workspace of the
  app but `packages`" (`apps/CLAUDE.md:41`). Cost: the page goes from 157.29 to 161.45 kB gzip and
  carries four modules' models.
- **What goes**, which commit 2's message names: with the snapshot, an error added to an endpoint's
  list, which no test catches now (seven other wire changes failed one); with `vite.config.test.ts`,
  the listen on `WEB_PORT`; and a save's reload, 157 to 268 ms before, 164 to 315 after. For
  `Later`: "An interface released apart from the api needs its wire held against the released one —
  `application/public/rest-api` — open".
- `first of its kind`: the workspace, an error's reason, `HealthPanelLogic`, `HealthText`. No
  data-model row; no case of a kind never deferred.

#### Commit 1: the contract moved, the snapshot still green

- **Files**: `git mv apps/rest-api application/public/rest-api`, its `package.json` and
  `tsconfig.json` deleted. `git mv` takes the ignored `node_modules` along: delete that one,
  `bun install` after.
- **`application/package.json`**. Neighbours: `#testing/chat/*`, `./chat/testing`. `imports`:
  `"#rest-api/*": "./public/rest-api/*.ts"`,
  `"#testing/rest-api/*": "./public/rest-api/__tests__/testing/*.ts"`; `exports`:
  `"./public/rest-api": "./public/rest-api/index.ts"`,
  `"./public/rest-api/testing": "./public/rest-api/__tests__/testing/index.ts"`.
- **Importers**: `@app-template/rest-api` → `@app-template/application/public/rest-api`, in
  `apps/api` seven sources and four tests, in `apps/e2e` two files; the dependency and the reference
  leave both apps, the reference also the root's `tsconfig.json:12`.
- **Service keys**, five, take the new path (`service-key-is-unique-by-its-path`):
  `identity.middleware.ts:11`, `:17`, `request.middleware.ts:6`, `rest-api.test-layer.ts:12`, `:49`.
- **Paths**: `tsconfig.base.json:127` drops `apps/rest-api/**`, which `application/**` covers, its
  comment (`:45-46`) with it; `Makefile:83`, `:86` and `bunfig.toml:164` follow, until commit 2.
- **Zones**, in place of `bunfig.toml:91`, over `public/` whole, so its next folder is held too:

  | target | from | message |
  |---|---|---|
  | `./application/{core,supporting,generic}/**` | `./application/public` | a module never imports application/public, which sits above it |
  | `./application/public` | `./kernel`, `./packages` | public/ is read by a browser too: of the workspaces it imports a module's /domain entry alone |
  | `./application/public/*/{*,!(__tests__\|__e2e__)/**}` | `./application/{core,supporting,generic}/*/{*,!(domain)/**,domain/{!(index).ts,*/**}}` | of a module public/ imports the /domain entry alone |
  | the same | `./node_modules/.bun/!(effect@*)/**` | of the libraries public/ imports effect alone |

  The test-support zone (`:92`) reads `application/{core,supporting,generic,public}/*`.
- **Rules' `paths:`**: `data/models.md:11`, `principles/deployed-names.md:6` →
  `application/public/rest-api/**`.
- **Instructions and docs**, here because the Markdown lint refuses a path the tree lacks:
  - `application/public/rest-api/CLAUDE.md` takes `apps/CLAUDE.md:25-37`;
  - `application/CLAUDE.md:3`, `:7`, `:36-38` gain `public/`: what several sides share, no module,
    no rule, imported by no module;
  - `.claude/CLAUDE.md:8-10` gains `public/`, on the same number of lines (it stands at 120);
    `apps/CLAUDE.md:4`, `:8`; `.claude/skills/review-brief/example.md:57`; `README.md:134`;
  - `architecture.md` 40-42, 57, 71, 94, 95, 101, 114, 267, 342-344, 534, 538, 655; `glossary.md`
    374-377; `tooling.md` 122, 700; `roadmap.md`, "7. `web-app`" (a long chat) and Later's "The
    docs:".

#### Commit 2: `frontend/` with health, the generated client gone

- **The workspace.** Neighbours: `kernel/{package,tsconfig}.json`; a part between the apps and
  `application/` is the first of its kind, searched: `git ls-files '*package.json'`. Its
  `tsconfig.json` references `../application`, no DOM lib; the root's two list it, and
  `tsconfig.base.json:127` excludes `frontend/**/*.ts`, whose tests need no date, id or fetch.
  `imports`: `"#health/*": "./generic/health/*.ts"`, `"#kernel/*": "./kernel/*.ts"`; `exports`:
  `"./health": "./generic/health/index.ts"`,
  `"./health/logic": "./generic/health/logic/index.ts"`, `"./kernel/api": "./kernel/api/index.ts"`;
  `dependencies`: `"@app-template/application": "workspace:*"`, `"effect": "catalog:effect"`.
- **`ApiClient`**, `frontend/kernel/api/api.client.ts`. Neighbour, which it replaces:
  `apps/web/shared/api.client.ts:9`. `make`: `HttpApiClient.ts` of `effect/http-api`.

  ```ts
  class ApiClient extends Context.Service<ApiClient, HttpApiClient.ForApi<typeof Api>>()(
    '@app-template/frontend/kernel/api/ApiClient',
  ) {
    static readonly layer: (options: {
      readonly baseUrl: string
    }) => Layer.Layer<ApiClient, never, HttpClient.HttpClient>
  }
  ```

- **`ApiError`**, `frontend/kernel/api/api.model.ts` (L1.10): a schema and its type, the errors as the
  client gives them. A 503, a status the contract does not declare, comes as an `HttpClientError`
  too, by its `DecodeError` (`HttpApiClient.ts:1643`).

  ```ts
  const ApiError = Schema.Union([
    Schema.instanceOf(HttpClientError.HttpClientError),
    Schema.instanceOf(Schema.SchemaError),
    RequestInvalidError,
  ])
  type ApiError = typeof ApiError.Type
  ```

- **`GetHealth`**, `frontend/generic/health/queries/get-health.ts`. Neighbour: `health-panel.ts:13`.
  `Query.Service`: `Query.ts:529`. Its `layer` is an `Effect.gen` that yields the client.

  ```ts
  class GetHealth extends Query.Service<GetHealth>()(
    '@app-template/frontend/generic/health/queries/GetHealth',
    { error: ApiError, staleTime: 'Infinity',
      success: Schema.Struct({ status: Schema.Literal('ok') }) },
  ) {
    static readonly layer: Layer.Layer<GetHealth, never, ApiClient>
  }
  ```

- **`HealthPanelLogic`**, `frontend/generic/health/logic/health-panel-logic.ts`. First of its kind,
  searched: `\.logic\(|Component\.define`. `Component.define({ message: Schema.Never, model:
  Schema.Struct({}), name: 'HealthPanel', queries: { health: { args: () => ({}), query: GetHealth }
  } }).logic({ init: () => ({}), update: ($) => $.model })`.
- **`HealthText`**, `frontend/generic/health/texts/health-text.ts`, from `health-panel.ts:18-31`:
  `buildStatus({ status })`, `buildFailure({ _tag })`, a total table over the errors' tags; beside the
  class the constants `healthCheckingText` and, new, `healthBrokenText`, "API status unknown: the
  check itself failed." First of its kind, searched: `class \w+Text`.
- **`ApiClientLayer`**, `apps/web/shared/api-client.layer.ts`:
  `ApiClient.layer({ baseUrl: apiRoute.prefix })` over `FetchHttpClient.layer`, its comment kept.
- **`HealthPanelNoDeps`, `HealthPanel`**, `apps/web/features/health/health-panel.ts:33-68`: the view
  alone, one `h.p` with `role="status"`, its text by `AsyncResult.matchWithError`
  (`repos/effect/packages/effect/src/reactivity/AsyncResult.ts:642`); then the same
  `Component.provide` with `{ server: false }`. States: ideal, "API status: ok"; loading, "API
  status: checking…", which the server draws too; error, the three texts; a broken check,
  `healthBrokenText`; empty and partial none.
- **`WebPage`**, `apps/web/app/web-page.ts:23`: its `fallback` draws `healthBrokenText` in a
  `role="alert"`. The server never draws it, so the checking text is written once, in the panel.
- **The web's manifest** gains `@app-template/frontend` and its reference, not `application`: a
  service entry, the contract and a file behind an entry stay TS2307 for the web.
- **The memo**, `runtime/apps/web.app.ts:28`: beside `**/*`,
  `frontend/{core,supporting,generic,kernel}/**`, `application/public/**`,
  `application/*/*/domain/**`, `packages/{config,schema,ui}/**`. `:20` `buildWebProps` →
  `buildSiteProps`.
- **Zones**, new, and `frontend/*/*` in the test-support zone:

  | target | from | message |
  |---|---|---|
  | `./frontend/**` | `./application/{core,supporting,generic}/**` | of application/ the frontend imports public/ alone: its models are its own |
  | `./frontend/kernel/**` | `./frontend/{core,supporting,generic}/**` | the frontend's kernel imports no module |
  | `./frontend/*/*/{*,!(queries\|commands\|logic\|__tests__)/**}` | `./frontend/*/*/{queries,commands,logic}/**`, `./node_modules/.bun/effect@*/node_modules/effect/**/ui/**` | only queries/, commands/ and logic/ import effect/ui: the rest serves an interface with no screen too |
  | `./frontend/*/*/{queries,commands,logic}/**` | `./node_modules/.bun/effect@*/node_modules/effect/**/ui/html/**` | a logic imports no renderer: the interface adds the view |

  Held by review: the order `queries` ← `commands` ← `logic`, a file behind another module's entry.
- **Deleted**: `openapi.json`, `openapi.test.ts`, `api.generated.ts`, `api.client.ts`,
  `packages/ui/ui-class-name.ts`, `apps/web/__tests__/vite.config.test.ts`; the `WORKAROUND` note of
  `packages/ui/index.ts`; `Makefile:8`, `:81-90`, `:126`; `ci.yml:30`; `bunfig.toml:8`, `:164-165`;
  `package.json:46`, `:48` and the web's two devDependencies (`@effect/openapi-generator`,
  `@effect/platform-node`).
- **Tests**:
  - `GetHealth` over the real client and an `HttpClient` double (L1.10): not reached, a 503, a
    refusal, another shape, no JSON, each by its tag;
  - `health-panel.test.ts`, by role `status`: a Scene, checking then ok (the table of failures'
    texts is `HealthText`'s own from L1.10); an `HtmlPlay` over `GetHealth.layer` and an api that answers 503;
  - `web-page.test.ts`: over a `fetch` that answers no `Response`, on which the client dies, the
    role `alert` reads `healthBrokenText`; the second user of `fetch.test-fake.ts`;
  - `packages/ui/__tests__/ui-api-route.test.ts`: three paths sent on and how, three left;
  - `web.layer.test.ts`: `BunFileSystem`, and `serveRoutes` an `Effect.map`;
  - `api-client.layer.test.ts`, renamed from `api.client.test.ts`, its claim unchanged.
- **Rules' `paths:`**, in this commit, as the lint refuses a filter that matches no file:
  - `frontend/**/*.ts`: the 27 files with both `application/**/*.ts` and `apps/**/*.ts`, less
    `deliveries.md` and `writes.md`; and the new `callbacks.md`;
  - `frontend/**/__tests__/**`: `tests/{cases,doubles,effect,levels,verdicts}.md`, `ui/tests.md`;
  - `frontend/**/*.ts` in place of `packages/ui/**/*.ts`:
    `ui/{state,updates,data,commands,composition,server}.md`;
  - `frontend/**/CLAUDE.md`: `layers-and-form.md`, `set-and-loading.md`, `toolkit.md`;
    `frontend/package.json` and `frontend/tsconfig.json`: `tests/checks.md`.
- **Instructions**: `frontend/CLAUDE.md` (the folders and their order, the entries, each module's
  subdomain type, the model as the source, what each part imports, `ApiClient` left open, no suffix
  for a file of `queries/`, `commands/`, `logic/`, `texts/` or `services/`; L2 adds the Repository
  over the api, its verbs, and the noun `Reader`); `.claude/CLAUDE.md:8-10`, `:14-16` (`/logic`),
  `:48`, no line added; `apps/CLAUDE.md:11-13` (the web's `document` is closed by `server/main.ts`),
  `:41-48`; `packages/CLAUDE.md:4-6`, `:10`.
- **Docs**: `architecture.md` 42-46, 98 and a row for `frontend`, 130, 344, 361, 542-545, 629,
  659-663; `glossary.md` 374-377, 530 (the frontend has a kernel of its own) and an entry Frontend;
  `README.md`'s folders; `tooling.md` 586; `roadmap.md`, "7. `web-app`" (Scope, Fallback), "33.
  `security-hardening`" (`make api-snapshot`), and "A shared protocol package for the web" removed.

`Examples:`

- The move changes no wire. Given the contract in `application/public/rest-api`, when its document
  is written, then it equals the snapshot. Seam: `openapi.test.ts`, in commit 1.
- The page shows the api's health. Given an answer `{ status: 'ok' }`, when it arrives, then the
  status reads "API status: ok". Seam: `HealthPanelNoDeps` in a Scene.
- A failure is told by its tag. Given an api that answers 503, when health is asked, then the
  error is the client's `HttpClientError`. Seam: `GetHealth` over the real client.
- The server asks no api. Given no api, when it renders `/`, then the panel reads "API status:
  checking…" and the state holds no query. Seam: `web.layer.test.ts`.
- A broken check is said. Given a `fetch` the client dies on, when `/` is drawn, then an alert reads
  "API status unknown: the check itself failed." Seam: `WebPage` in a Play.

`Visible check:` `make check`, then `make app-start`: `/` shows "API status: ok".

`Assumed:`

- `[N:ai] Assumed:` a defect of the check is said by the parent's `fallback`, where it arrives; or
  by the panel, whose `onDefect` it never reaches, though `matchWithError` asks for the arm.
- `[N:ai] Assumed:` every `HttpClientError` is `unavailable`, as today, an undeclared 404 among
  them; or by its status. Pick the whole kind, as L2's poll outlives a passing one.
- `[N:ai] Assumed:` `ui/*.md` drop `packages/ui`, which holds `apiRoute` alone; or keep it for a
  later kit. Pick the drop (`rule-loads-where-it-can-be-broken`); a kit brings the line back.
- `[N:ai] Assumed:` the entry is `./public/rest-api`, or `./rest-api`. Pick the first: it is no
  module, and the word tells a reader so.
- `[N:ai] Assumed:` health's answer is a struct in the query's file, or a model in `domain/`. Pick
  the struct: nothing else reads it.
- `[N:ai] Assumed:` two `ApiClient`s stay, the frontend's and the contract's test one
  (`rest-api.test-layer.ts:11`), which cannot import the first; or the api's tests build their own.

**What each addition saves** (`behaviour-only-as-asked`):

- without `role="status"`, whoever does not see the page never hears the answer
  (`change-unasked-is-announced`);
- without the `fallback`'s text, a broken check reads "checking…" for good;
- without `public/`'s zones, the contract can load Drizzle or a service into every reader; without
  the frontend's, a backend's model or a renderer enters the shared part;
- without the memo's lines, a deploy keeps the old web after a change there.

### Notes

- `[N:ai] Reviewed to L1.2`: Intent, Rules in three parts, Hunt, Design and Outside; the fixes are
  L1.3. Outside read this file alone and raised nothing on the code.
- `[N:ai]` Where the build departs from the rows above, each kept by the review: `GetHealth` leaves
  through `/health/logic`, as the zone refuses it in `/health`; the zone over `queries/`, `commands/`
  and `logic/` refuses every subfolder of effect/ui; that zone's neighbour and the two of `public/`
  hold a file at the folder's top too; the memo also reads the manifests of `frontend`, `application`
  and `packages`; the web declares `@effect/platform-bun` and the frontend `@effect/vitest`, for
  tests; the panel's classes are gone, the base `health` among them; `web-page.test.ts` also reads
  "API status: ok" through the composed panel.
- `[N:ai]` The table of the panel's texts stays in `health-panel.test.ts`, where the Shape's row puts
  it, against `rule-tested-once-at-its-lowest-unit` (form), which asks for it beside `HealthText`.
  Cost: a text that breaks turns the web's suite red, not the frontend's.
- `[N:ai]` Until L1.10, the text of a refusal, applied in L1.5 as `error-carries-what-its-readers-read` (strict)
  asks: `message` lists each refused field's path and issue. "Empty for a refusal" was the draft's.
  In a run 18 requests were refused with 400 and no issue held the value sent.
- `[N:ai]` A bot's users, security: the last redraw of Fit dropped "a bot one per chat user, each with
  its own cookie jar" by mistake; the row on `RecognisedApiClient` and L2's tests hold it again.
- `[N:ai]` What went with the snapshot was more than "What goes" says: the path and the method of
  `POST /identity`, the method of `GET /health` and `run` on a user's message, each changed alone,
  failed no unit test. L1.7 holds them, as `removed-case-leaves-its-claim-proven` (strict) asks, by
  raw requests in the handlers' tests; every other path and method of the 14 endpoints was probed and
  already failed a case. Lost for good: an error added to an endpoint's list, which the compiler
  alone refuses, and only where the frontend calls that endpoint.
- `[N:ai] Reviewed to L1.7`: Rules alone, as test-only; its one finding on the code is fixed in L1.8.
- `[N:ai]` L1.10 drops the refusal's sentence of L1.5, as no reader read it; the refused fields stay on
  the error, `issues`.
- `[N:ai] Reviewed to L1.10`: Rules and Hunt over L1.10. Hunt found nothing; the three findings of Rules
  were on the text of the changed rule and the message, and are in it.
- `[N:ai]` L1.11 leaves the line above on `ui/*.md` behind: `packages/ui` holds the web's settings
  alone, its index and `apiRoute` gone.
- `[N:ai] Reviewed to L1.11`: Rules and Hunt over L1.11. Hunt found one bug, fixed in it: the browser
  kept the previous api address after a switch of `MODE`. The three of Rules, on a test's layer, the
  message and this file, are in it.
- `[N:ai] Reviewed to L1.12`: Rules and Hunt over L1.12, before its commit was pushed. No defect on a
  path the page takes today; the gaps in its tests, the two rules' texts and the message are fixed in
  it. Kept as a cost: a connection that breaks inside a 200's body raises no notice.
- `[N:ai] Reviewed to L1.14`: Rules and Hunt over L1.12 to L1.14. Hunt found nothing; the four of Rules,
  on the instructions' text, a comment and the messages, are in L1.16.
- `[N:ai] Reviewed to L1.16`: Rules and Hunt over L1.15 and L1.16. No defect in what runs; a line of
  `apps/CLAUDE.md` and a layer's name are fixed in L1.17.
- `[N:ai] Reviewed to L1.17`: Intent over L1 whole. The code does what the goal and the owner's later
  words ask; seven findings, on this file and `docs/`, are fixed in L1.19 or go with the Shape at the
  close.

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
  over `chats.create` — `frontend/kernel/api/api.model.ts` — open, for L2's Shape
- Nothing logs an `ApiError`, so a page older than the api's contract fails with no trace outside
  itself; the client's error now comes whole — `frontend/kernel/api/api.model.ts` — open,
  for L2
- Each caller joined `ApiFailure.tags` and `toApiError` by hand —
  `frontend/generic/health/queries/get-health.ts` — done in L1.10
- An `HttpClientError` and a `SchemaError`, two of `ApiError`'s three, have no JSON form. By a run of
  L1.10, effect/ui's message log sends a placeholder with a warning, and a server render drops the
  failed entry (`EncodeFailed`) and the browser asks again. Before a query over it is rendered on
  the server, or a log is turned on, it needs one: `HttpApiClientError.wrap` is the library's, at
  the cost of the client's text — `frontend/kernel/api/api.model.ts` — open
- A tab polls for good on an answer of another shape: `MessageRead.mayPass` asks again on
  a `SchemaError`, and `ListMessages` has no bound — Fit, "Through `chat`" — open, for L2's Shape
- A chat created after its user left `/` is named nowhere, as no screen lists chats and
  `AskFormLogic` then emits nothing — Fit, "Through `chat`" — open, for L2's Shape
- "Try again" is a new `key` on `ChatScreen`, which holds the form, so it empties what the user typed
  — Fit, "In `apps/web/`" — open, for L3's Shape
- A child placed with no `fallback` compiles, and a defect in it draws nothing: `ChatScreen` needs a
  test of its own, as `web-page.component.test.ts` is health's — Fit, "In `apps/web/`" — open, for L3
- No test holds that Vite listens on `WEB_PORT` — `apps/web/vite.config.ts` — open
- The api's address on a deploy is thought through again, on the owner's word: the page calls `/api`
  on its own origin there, by a Router's route and its rewrite no test holds, and the api answers
  any origin though that page needs none — `runtime/apps/web.app.ts`, `apps/api/api.layer.ts` — open
- The chat's cookie does not cross two origins under CORS `*`: it needs the web's exact origin and
  `credentials: true` on the api, and `credentials: 'include'` in the web's client —
  `apps/api/api.layer.ts`, `apps/web/shared/api-client.layer.ts` — open, for L3's Shape
- Under `MODE=stack` the page cannot reach the api: floci answers the preflight at a Function URL
  itself, with no CORS header. Whether it honours the `cors` prop of Alchemy's Function URL was not
  tried — `runtime/apps/api.app.ts` — open
- The zones let pass: test support from a file directly in `application/public/`, `frontend/kernel/`
  or `frontend/<type>/`; `effect/ui` and `effect/sql` in `application/public/`; `use-cases/`, a folder
  not there yet, importing `public/`. Only its manifest keeps the kernel, the apps and other packages
  out of `frontend/` — `bunfig.toml` — open, the last for L2, which adds `packages`
- Two e2e runs of one tree at once fail with `template database "e2e_template" does not exist`, as
  each drops it at its start; seen once, a session's `make check` beside the implementer's stop hook,
  which runs it too — `runtime/__tests__/testing/e2e/e2e.test-setup.ts` — open
- No test holds that a refusal's issues leave out the value sent, which `reportInput` in the api's
  parse options would put there and `ApiError` pass on —
  `apps/api/request/request-middleware.layer.ts` — open, for L2
- A text with a lone surrogate passes the contract; what the database does with it was not tried —
  `ApiUserMessageFields` in the contract's `chat-api.model.ts` — open
- An endpoint added later needs a raw request in a case of its own, as a call by the client built
  from the contract moves with it; nothing checks that — `apps/api/__tests__/` — open
- The notice flips while one endpoint fails and another answers, as each settled call moves the one
  state; with L2's poll that is every few seconds — `apps/web/shared/api-http-client.layer.ts` — open,
  for L3's Shape
- The browser asks for `/favicon.ico` and logs a 404 on each load, as the web has none —
  `apps/web/index.html` — open
- A page whose layer fails on the server is sent as a 200 with no content; `layerHttp` takes a
  `status`, not tried — `apps/web/web.layer.ts` — open
- No test holds that `main.ts` looks up the ids the server writes, nor that the server's entry
  provides `PageConfigLayer`: only a run of the built web shows them — `apps/web/app/main.ts`,
  `apps/web/server/main.ts` — open
- After an outage the panel keeps "unavailable" until its query is asked again, and nothing asks it —
  `frontend/generic/health/` — open
