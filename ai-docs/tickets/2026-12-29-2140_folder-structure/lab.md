# Folder structure

Flow: lab · Base: 7cc9a910, the head of `feat/chat-window-L1`, which has `apps/ui/headless` and which
the study read

## Intent

`[N:ai]` Proposed, for the owner to rewrite:

The first level of the repository shows the domain, the backend, the interfaces and the processes.
The domain stands alone at the top, by subdomain type, where the backend, the API contract and an
interface read it, and what each side may import is set by its own manifest. The interfaces take
from it the ids, the statuses and the checks they repeat today. Nothing a user or an operator sees
changes.

> Call, 2026-12-29 (as heard, shortened): "вынести домен на самый высокий уровень, … создать core,
> generic, supporting, потом создать папку core, перенести туда backend, … переносить туда также
> kernel, packages, те, которые относятся только к бэкэнду. Потом на высшем уровне тоже создать UI,
> … apps остаются на своем уровне, они импортят то, что им нужно … на главном уровне оставить
> kernel, packages, которые подходят всем."
>
> Chat, 2026-12-29: "domain / core/application,kernel,packages think where put rest-api
> (core/rest-api or api?? like maybe we would move to rpc) / ui/application,kernel,pcakges / kernel /
> packages / apps/* / something like this"; "think in clean achetecture, read about it and
> think&research"; "clean-architecture&DDD"; of the domain in the UI: "group it with new structure
> thread".

No-gos: no change of behaviour, of a route, a table or a message; the UI's `Message` stays its own;
no renamed model or service; no move to RPC. `[N:ai]` Proposed over his picture: no root `kernel/`
while nothing would stand in it.

## Context

- `[A:ai]` **Who reads what** (imports at 7cc9a910). A module's `domain/` imports only other modules'
  domain, `packages/schema`, `effect` and `type-fest`. No part of `kernel/` has a reader in the UI, so
  a root `kernel/` for everyone would hold nothing. Of `packages/`, `schema`, `config` and `testing`
  serve more than the backend; `aws` and `db` serve it alone. No module imports the contract: `apps/api`,
  the UI and `apps/e2e` do.
- `[A:ai]` **Borders today.** `application/` is one workspace, so `tsc` lets a domain file import
  `kernel/data`, and the UI a backend's controller; a lint zone alone refuses each. The UI already
  cannot reach the backend's `kernel/` (TS2307).
- `[A:ai]` **Clean Architecture** asks for the direction of dependencies, not for folders: "source code
  dependencies can only point inwards"
  ([Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)). On the top
  level Fowler says to "split your top level into domain oriented modules which are internally
  layered" once a layer grows
  ([source](https://www.martinfowler.com/bliki/PresentationDomainDataLayering.html)), as today's module
  folders are. Brown's chapter in Martin's book prefers the compiler to hold a border and warns that
  making every type public turns packages into folders.
- `[A:ai]` **DDD.** Evans asks to isolate the domain from infrastructure and the application; a domain
  package does so. The samples of Vernon, Grzybek and Graça keep a module's domain and application side
  by side, inside the module. Evans's Shared Kernel is a small, explicit subset. Quotes came through a
  page reader; reopen the page before one goes into a permanent doc.
- `[A:ai]` **The word core.** In DDD it is the Core Domain; in Graça's, Microsoft's and Ardalis's
  layouts it is the domain with the use cases, infrastructure outside. A backend folder `core/` without
  the domain and with the repositories is the reverse, and gives `core/application/core/chat`.
- `[A:ai]` **The contract** is a published language: two sides read it, no use case does. On a move to
  RPC its wire schemas (97 lines) stay and the endpoints (178) are rewritten. Effect 4.2.2 has no
  bridge from an `HttpApi` to an `RpcGroup`. The identity cookie works over RPC on HTTP (run, no real
  browser); over a WebSocket a handler cannot set it.
- `[A:ai]` **The domain in the UI.** The draft of the thread before this one passes `tsc`, lint and 783
  unit tests on today's layout and on the trial's, +0.19 kB in the page's script. The move does not
  make the reuse easier; it makes `tsc`, not a zone, keep the UI off the use cases. `Message` itself
  cannot be shared: the api never sends a Run's `usage` and `failure`.
- `[A:ai]` **What is lost.** A module's change spans two trees. By the own commits of every PR since
  2026-10-15, up to 60 files each: 269 of 382 pairs of a commit and a module whose `domain/` it
  touches (70%) also touch the module's other production folders, 31% of all module changes; a second
  count gave 271 of 384. By the squashed commits of `main` nearly every one does (21 of 22).
- `[A:ai]` **What is gained.** `tsc` refuses what lint alone refuses today; and a workspace of its own
  may set `"types": []`, by which a Node or Bun built-in in the domain or the contract is refused
  (TS2591, probed), where today it passes `tsc` and lint and would break the page.

Decisions of `docs/tickets/2026-12-27-1436_frontend-architecture/lab.md` this reopens: the UI imports
no model of the backend (2026-12-27); the interfaces and what they share are one folder, `apps/ui`,
their kernel and packages in it (2026-12-28); the contract's folder is `application/public`
(2026-12-27); a root folder for the frontend, struck once (2026-12-27). He also once turned down the
word `contracts`, for `common`, "so that other common things can go there", then took `public`.

## Fit

```text
domain/{core,supporting,generic}/<module>/      models, policies, pure rules
contracts/rest-api/                             the HTTP contract; an rpc/ would stand beside it
backend/{application,kernel,packages}/          use cases, services, infra; aws and db
ui/{application,headless,kernel,packages}/      what the interfaces share
packages/{schema,config,testing}/               what every side takes
apps/{api,workers,queues,e2e,web}/              the processes
runtime/ scripts/                               as today
```

Order of imports: `runtime`, `scripts` → `apps/*` → `backend` | `ui` → `domain` → `packages`; the
contract stands over `domain`, read by `apps/*` and `ui`, never by `backend`. `backend/` and `ui/` do
not import each other.

| Unit | Change | Neighbour |
|---|---|---|
| Workspace `domain/`, a folder per module | moved from `application/<type>/<m>/domain/` with its tests and fixtures | `kernel/package.json` |
| `domain/<type>/<m>/index.ts` | moved, and exports the 44 names more the backend's services read (factories, transitions, policies) | `application/core/chat/domain/index.ts` |
| Cases of `message.model.test` and `run.model.test` that compare a model with its table | move to the application, which may import `kernel/data` | `application/core/chat/__e2e__/infra/data/` |
| `domain/CLAUDE.md`, `backend/packages/CLAUDE.md` | new; the domain's lines leave `application/CLAUDE.md` | `kernel/CLAUDE.md` |
| Workspace `contracts/`, part `rest-api` | moved from `application/public/rest-api` | `apps/ui/kernel/package.json` |
| `backend/packages/{aws,db}` | split from `packages/` | `apps/ui/packages/package.json` |
| `ui/`, `apps/web` | moved from `apps/ui/` | first of its kind, searched: a root folder of a side |
| `backend/{application,kernel}` | moved | `ui/` |
| Zones of `bunfig.toml` | 57 → 49: 8 go, the rest are pointed at the new paths | its own list |
| Service keys, which spell their file's path | follow the path | — |
| Filters of `.claude/rules/**`, the web's rebuild globs, `vitest.config.ts` triggers | rewritten; each passes in silence when forgotten | — |
| UI's ids, Run statuses, `RunPolicy.isActive`, the text's bound | taken from `domain/chat` | `/mnt/project-files/ui-domain-reuse/domain-in-ui.patch` |

Rules it departs from or changes, on the owner's word: `domain-lives-in-modules` and
`module-publishes-a-small-surface` (strict), as a module becomes two folders and a domain's rule groups
part of its model entry; `files-sit-with-what-changes-with-them` (form), at the cost under **What is lost**.

`[N:ai] Assumed:`

- The backend's folder: **`backend/`** · `core/`, the owner's word, which names two things.
- The domain's entry: **one per module** · a second one, `/rules`, for what the backend alone uses. The
  second broke at its first reuse: the UI's `RunPolicy.isActive` had to leave it. One entry passes
  `tsc`, lint and 783 tests, the page's script byte for byte the same. Its cost: the api or the UI can
  call a transition, though neither holds a repository to store its result.
- The contract's place: **`contracts/rest-api`, a workspace of its own** · `core/rest-api`, which makes
  the UI depend on the backend's folder · `api/`, beside `apps/api` and its package `@app-template/api`
  · in `domain/`, where a domain importing its own transport passes `tsc` and
  lint.
- `kernel/config`: **in `backend/kernel`** · root `kernel/`; the processes, `runtime` and `scripts`
  read it, the UI does not.
- Package names: **by side** (`@app-template/backend-kernel`, as `ui-kernel` is) · today's
  `@app-template/kernel` for the backend's.
- `apps/queues`: **stays in `apps/`**.

## Options

Measured on trials in copies; each passes `tsc`, lint, format and 783 unit tests. The trials named the
contract's folder `public/`; minimal with `backend/packages` was not built as such, its parts were.

| | Minimal | Medium | Full |
|---|---|---|---|
| Layout | `domain/`, `contracts/`, `backend/packages/{aws,db}` | and `ui/`, `apps/web` | and `backend/{application,kernel}` |
| Map rows | L1, L2 | L1 to L3 | L1 to L4 |
| Files moved, of 448 | about 130 | about 240 | 381 |
| Conflicted files with PR 268 / 266 / 265 | 0 / 0 / 0 (without `backend/packages`) | 14 / 6 / 13 | 14 / 6 / 13 |
| To `Later` | `ui/`, `backend/{application,kernel}` | `backend/{application,kernel}` | — |

- **Minimal** gives every border the move can give; without `backend/packages` a domain file still
  imports `packages/db` past `tsc`. Risk: a module in two folders; a changed domain that leaves the
  deployed page stale if the web's rebuild list is missed.
- **Medium** and **full** make the tree read by side, and add no border. Full is the owner's layout.
  Risk: the open UI PRs, and most of the paths that fail in silence.
- **Leave the folders** and give each `domain/` a manifest in its module: the same border and no module
  split, but no domain at the top, which the owner asks for (not built).

`[N:ai]` Recommended: the full layout as the target, in the steps of the Map, cut from the chat's
branch, as L2 needs its files; a stop after any step leaves a whole tree. The lab lands on `main` by one
squash, after PR 257.

## Map

Each step carries its docs, its rules' filters and `CLAUDE.md` lines, and one refused probe for each
zone it changes, as a zone on a dead path passes every gate.

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | `domain/`, `api/` and `core/packages/` are workspaces, `apps/api` is `apps/server`, `apps/queues` is `core/queues`, `apps/e2e` is `e2e/system` · visible: `make check`, and a domain file importing `kernel/data`, `db` or `node:crypto` is refused by `tsc` | minimal | build | in progress |
| L2 | `core/{application,kernel}` · visible: `make check`, `make app-start` | minimal | build | in progress |
| L3 | `ui/` at the root, `apps/web` · visible: `make web-dev` serves the page | minimal | build | in progress |
| L4 | The UI takes ids, statuses and checks from `domain/chat` · visible: `make check`, the page's ask form | minimal | build | in progress |
| L5 | `ui/kernel/web-bootstrap` is `ui/kernel/bootstrap/web` · visible: the page starts | minimal | build | in progress |
| L6 | `UiMessage` is made of the domain's `Message`, as `ApiMessage` is · visible: a chat as before | hard | build | in progress |
| L7 | `core/` and `ui/` stand in `application/`, their inner `application/` is `modules/`, and each is one workspace · visible: `make check`, the page starts | minimal | build | in progress |
| L8 | `docs/` is `ai-docs/` · visible: `make docs` | minimal | build | in progress |
| L9 | The knowledge and the README tell a developer how the repository works, with pictures · visible: read `README.md`, then `ai-docs/knowledge/architecture.md` | hard | build | in progress |
| L10 | Later: the items of the open list the owner picks | hard | build | todo |

Resume: L1 to L8 are PRs 273 to 280, each on the one before, and L9's stands on 280; `main` with PR
272 is in all. The owner's word of 2026-12-30 merges them, first to last, then takes them into the
chat window's PR 257. Reread `SKILL.md`, `step.md`, `branches.md`, `review.md`.

## L1 — The domain, the contract and the backend's own parts

Built in one pass by the main session, a commit per move, its Shape the rows of Fit under the names
of Knowledge: L1.1 `apps/server`, L1.2 `core/queues` and `e2e/system`, L1.3 `core/packages`,
L1.4 `domain/`, L1.5 `api/rest`, L1.6 the review's fixes.

### Notes

- `[N:ai]` Reviewed to L1.6: Intent, Hunt and Rules. No changed behaviour found. Fixed: a type of a
  root's tool passed in `domain/` and `api/`; two rule lines read two ways; docs the move made false.
- `[N:ai]` Seen: `tsc`, lint, format, markdown lint, 783 unit tests, the migrations' check, `vite build`
  (the page's script 527,408 bytes, 1,013 fewer, as service keys are shorter), the reviewer's builds
  of both Lambdas (within 130 bytes), and 53 imports against the borders, each refused or passed as
  meant. Not run here, as the container has no Docker: the e2e, `make app-start`, the link check.
- `[N:ai]` The dev server's process is `server-dev` in Alchemy (was `api-dev`) on the same port, so a
  running `make app-start` is stopped before the switch (read in Alchemy's `Apply.ts`, not run).
- `[N:ai]` An import of `bun` still passes `tsc` in `domain/` and `api/`, as `@types/bun` stands at the
  root; `paths` does not close it. Review holds it.
- `[D:ai]` The web's rebuild list also hashes the domain's tests, as it does the interfaces': a needless
  build at worst, never a stale one.

- `[N:ai]` L1.8, on the owner's ask of 2026-12-30: three audits, of the philosophy, of every rule and
  `CLAUDE.md`, and of the 1,493 imports inside the repository. No import breaks the order and no file
  or part of production code is in a cycle. The docs were what disagreed: "three rings" put the data
  at the centre and a module's `infra/` outside and inside at once.

## L2 — The backend's flows and kernel in core

One move, `application/` and `kernel/` into `core/`, the folder of the subdomain type kept, the
packages' names too, so no import line changes.

## L3 — What the interfaces share, at the root

`apps/ui/{application,headless,kernel,packages}` into `ui/`, `apps/ui/web` to `apps/web`, the
packages' names kept.

- `[N:ai]` The zones that named "a web" as `apps/ui/!(kernel)` name `apps/*`, so a second web is held
  too; the strict diagnostics leave out `ui/**` whole, as they left out its four folders.

## L4 — The interfaces stand on the domain too

`ChatId`, `MessageId`, the statuses of a Run, which of them are active and the bounds of a user's text
come from `domain/chat`; the UI's hand copies of them go.

- `[N:ai]` The UI's `Message` stays: the api sends no `usage` and `failure` of a Run, so the domain's
  class cannot be built from its answer.
- `[N:ai]` `ui/headless` and `apps/web` take `ChatId` and `RunStatus` from the domain's entry, not through the UI
  module's, as a name is exported by one entry (`module-publishes-a-small-surface`); so both declare
  the workspace.
- `[N:ai]` `MessagePolicy.hasActiveRun` reads `activeRunStatuses`: `RunPolicy.isActive` takes a whole
  Run, which the UI has not. `one-source-per-fact` over `choice-over-a-closed-set-is-total`: a new
  status is placed by the domain, in its active or its finished Runs, and no longer asks the UI.
- `[N:ai]` The test that held the UI's `ChatId` to the contract goes with the copy it compared; the
  20,000 of a text is the domain's `maxMessageLength`, which the contract and the UI read.
- `[R]` 2026-12-30 Three passes over 251a3bbc..491011c9 (Intent and Rules `opus medium`, Hunt `opus
  high`) found no change of behaviour: 196,623 texts are taken and refused as before, `vite build`
  reads nothing outside the web's `memo`. Fixed from them: the two zones over what ships to a browser
  held `apps/web` alone, where a second interface was held before; `RunStatus` and the bound are the
  domain's exports; docs that named the domain's readers without the interfaces.
- Probes, a wrong import each, refused: 48 by the Intent pass over the zones L2 and L3 re-pointed, 71
  of the 75 of the session's own list; the rest are the `bun` import that `tsc` lets pass, and imports
  meant to pass.
- Seen: `vite build` writes the page's script at 527,286 bytes (L3: 527,373); in Chromium over a
  scripted api a text of 20,001 characters is refused in the form, a question waits, its reply shows,
  and `/chats/not-an-id` is not found.
- `[D]` 2026-12-30 `main` with PR 272 is merged into every step: "After prompt pr will be merget merge
  main and fix conflicts". `chat-llm/` keeps the name of his review there. `ChatPromptBuilder` imports
  `effect/ai` and stands behind the domain's one entry; the page's script stays at 527,239 bytes and
  holds none of the prompts, as an unused module is dropped by `sideEffects: false`.

## L5 — A folder for what starts each kind of host

`ui/kernel/web-bootstrap` → `ui/kernel/bootstrap/web`, its entries `@app-template/ui-kernel/bootstrap/web/`
`{browser,server,vite}`.

- `[D]` 2026-12-30 "and rename web-bootstrap to bootstrap and for web move to folder web inside it".
- `[N:ai]` The files keep their names, as each is named for what it exports (`layerWebBrowser`).
- `[N:ai]` The lint's zones over the kernel now count a part by `bootstrap/<host>`: 23 probes, 18 refused
  and 5 let pass as meant, a `bootstrap/terminal` that imports the web's part among the refused.

## L6 — One message in the domain, the contract and the UI

`Message` is the base; `ApiMessage` is what of it is sent, `UiMessage` what of it is shown, both made
of its json variant. The UI's own classes and its `MessageFactory` go.

- `[D]` 2026-12-30 "for screens we could have UIMessage like we have ApiMessage, we have Message as
  base domain and extend it where needed. And make them similar", and of `runStatus`: "why run status
  if it could but just run?". Over his word of 2026-12-29 for a factory in the UI, and L4's own `Message`.
- `[N:ai]` The name is `UiMessage`, not `UIMessage`, as `ApiMessage` is spelled.
- `[N:ai]` The api's answer is a `UiMessage` as it comes, so the repository maps nothing. At run time it
  still holds the fields the type leaves out; a field a screen comes to need is added to the type alone.
- `[R]` 2026-12-30 One pass over 67d7fef6 (`opus medium`) found no change a user sees. Fixed from it: a
  repository test that no longer saw the order, the type `isActive` narrows to, two lines of docs.
- `[D]` 2026-12-30 "yes": `query-answers-the-interfaces-model` asks for a repository that answers the
  model, no longer one that assembles it from the api's answer.
- `[N:ai]` `RunPolicy.isActive` reads the status alone, so the UI asks the domain's rule of `run`.
- `[D]` 2026-12-30 "Why not use" `RunPolicy` "instead of" `MessagePolicy`: the UI's `MessagePolicy` goes,
  a wrapper of one line with one caller; `ChatScreenPolicy` asks the domain's rule itself.
- `[D]` 2026-12-30 "write this as a rule?? use domain or ui, and write own (ui) only if there are no well
  defined for ui": `interface-writes-only-what-none-defines`, in `.claude/rules/ui/models.md`.
- `[D]` 2026-12-30 "use ui model -> domain model (extend/omit on ui on ui needs) and try to reuse domain
  services too. ApiMessage treat as row which return data in backend. And Transformt it into ui model":
  `UiMessage` stays, and the repository decodes the api's answer by its schema, which drops the other
  fields, for any variant alike. Over the `[N:ai]` above that maps nothing; `ApiMessage` in the views,
  tried and green, is left out.
- `[R]` 2026-12-30 One pass over that change and the rule (`opus medium`): the code holds; two lines of
  the rule read two ways, both rewritten.
- `[D]` 2026-12-30 "Maybe create factory for? … Like we do inside core?": `ApiCodec` in
  `ui/kernel/api-client`, as `SchemaRowCodec` is for a row. It is no `Factory`, a word that names what
  makes a new record; `packages/schema` stays closed to `ui/`.
- `[D]` 2026-12-30 "how we could listen api calls and handle it in different ways … so it could be
  adoptive to different cases", then "ApiClientEvents.on ok" and "Maybe we could make it as
  stataic on api client?": `ApiClient.on` takes the kinds of event a listener hears and what it makes of
  each, and the client publishes them itself, so no root wires it and `transformClient`, unused, goes.
  PubSub stays inside: a state in the client (`SubscriptionRef`), tried, would also tell one who
  listens late, whom only the last event reaches, and none does today.
- `[D]` 2026-12-30 "I believe it could same package. Api Client & and subscriber to it", "if it will not
  break and could compile put it here in kernel": `ApiClientListener` moves to `ui/kernel/api-client`,
  over the line that kept `effect/ui` out of the kernel. A `.logic` alone may import it there, by an
  entry of its own, `/api-client/logic`, so that `/api-client` still serves an interface with no screen.
- `[R]` 2026-12-30 One pass over both commits (`opus medium`) found no change a user sees. Fixed from
  it: a zone that keeps the kernel's `.logic` out of `ui/application`, a handler that answers nothing,
  whose event was dropped, `Match` in two places, a stale line of the architecture.
- `[D]` 2026-12-30 "this is not listener … more like to track lost request … What could you propose? In
  order to fit our needs of showing toaster on error", then "yes": `ApiClientListener` goes. The notice
  hears `RequestLost` itself; nothing else read the list. So a notice no longer goes early once the lost
  request is answered, and a new loss starts its 5 s again. The kernel is without `effect/ui` again,
  its zones as before L6.9. Over the card of 2026-12-28 that held a loss per request.

## L7 — The app's logic in one folder

```text
application/core/{modules,kernel,packages,queues}   was core/{application,kernel,packages,queues}
application/ui/{modules,headless,kernel,packages}   was ui/{application,headless,kernel,packages}
```

- `[D]` 2026-12-30 "What do you think to join into single folder core and ui?", and to the answer that a
  common folder hints at a link they lack: "but same you could tell for apps? I want join it as this is
  main app logic". The name, over the proposed `product/`: "application I think is better".
- `[D]` 2026-12-30 The inner folders are `modules/`, "Ok, and anywheree instead of application": the
  package `@app-template/application` is `@app-template/modules` too, over the `[D:ai]` below that kept
  it. `@app-template/ui`, whose folder is `application/ui/modules`, holds no such word and stays.
- `[A:ai]` Every lint zone and every rule's `paths:` match as many files as before the move, counted by a
  script over both trees; a probe of the zone over `effect/ui` was refused.
- `[D]` 2026-12-30 "Audit rules and update them". Two passes (`opus medium`) read every rule and every
  `CLAUDE.md` whole, a third the move. Changed on it: "application" said of the flows, "interface" of a
  user's, the order of `api/`; `writes`, `deliveries` and `tests/backend` no longer load where nothing
  is stored, and `deploy` loads on a module's `infra/`; an import of a part the order sets apart is
  refused by the rule too.
- `[D]` 2026-12-30 Each side is one workspace, `@app-template/core` and `@app-template/ui`, and a
  specifier is its name and a short path: "app-tempalate is start! anything else should respect it"
  (over the scopes `@core/…` and `@ui/…`, proposed to keep eight manifests), "make export via index,
  without deep where it is possible", "and leave testing etc", "/core/chat /ui/chat". What a reader
  must not load stays behind an entry of its own (the rule `module-publishes-a-small-surface` says
  so now): test support, `/data/migrations`, `/llm/model`, `/chat/queues`,
  `bootstrap/{browser,server,vite}`, `styles.css`.
- `[D]` 2026-12-30 `kernel` and `packages` leave the specifier as `modules` did, "ok", after
  "Research how top-companies do when organise monorepos and modules" (two researchers, `opus
  high`): of 14 open monorepos none has such a segment (Kibana's `src/core/packages/http/server` is
  `@kbn/core-http-server`), and `@medusajs/framework` has `/config`, `/database`, `/jobs`, `/http`
  side by side. The cut by side and layer stays, though most cut by feature first: `domain/` is the
  common root, and the sides keep server code out of the page.
- `[D:ai]` The cost: one manifest links every library to every folder of a side, and `exports` no
  longer hides a file inside it. In their place stand the `references` of a `tsconfig.json` per
  folder and 15 lint zones. The review (`opus high`) probed 56 imports: an index inside `kernel/data/` and four
  libraries were still open, and are closed; a type written `import('…')` passes every zone.
- `[D]` 2026-12-30 The client tells facts alone, "onRequest onSuccseed onFail", and what a failure
  means is the interfaces' ("called (user) will decide by him self when it lost in headles create
  such component (this is more like business rule)"): `ApiFailurePolicy.isLost` (no answer, a 5xx)
  and `isUserUnknown` (a 401) in `headless/generic/api-failure`. Over L6.8's `ApiClient.on` with
  four kinds.
- `[D]` 2026-12-30 One subscription over both rules and one handler for both, "or api lost or user
  unknown -> message(event)": `ApiFailure.on((event) => …)`, the event a `LostApi` or a
  `LostIdentity` with the request's method, address and status. Over a subscription for each kind,
  and over a handler for each (L7.8).
- `[D:ai]` So one component, `ApiFailureNotifier`, says both, in the `page` slot of `IdentityGate`,
  as a 401 before the user is known is the recognition's to say. The cost: an api lost while the
  page opens is said by the screen in its place alone, no longer by a notice over it too.
- `[D:ai]` It is a rule and its subscription, no component: the toast is of `effect/ui/kit`, which
  `headless/` may not import, and a terminal has none. Told to the owner. `onRequest` is the moment
  a request is sent; nothing listens to it yet, and it stands on the owner's word.

## L8 — The docs are the agents'

- `[D]` 2026-12-30 `docs/` moves: "we don't use it by developers, I believe only ai agent use it. Maybe
  put it inside .claude?", "like ai-docs", and "ok" to `ai-docs/` at the root. Over
  `.claude/ai-docs/`: Claude Code asks before each write under `.claude/`, and no `allow` rule lifts
  that ([protected paths](https://code.claude.com/docs/en/permission-modes)), while 166 of the
  branch's 215 commits write there.
- `[D:ai]` The path alone moves. `ai-docs/knowledge/` "explains the system and binds nothing", for an
  agent and for a person who opens the README. A ticket's text keeps the paths it was written with, and
  the `Refs: docs/tickets/…` of older commits stand.

## L9 — The knowledge is a developer's

- `[D]` 2026-12-30 "audit knowledge. Look of miss much, reduce it, struct in a way of vaulable doc so
  developer could read and understand what is happaning in repository", "and audit readme". Each page
  now explains one part from the running app down, and drops what the code, a rule or a commit says.
- `[D]` 2026-12-30 "Use https://www.tldraw.com/ to build images which will help to explain": eight,
  one page each of `ai-docs/images/app-template.tldr`. They were drawn by tldraw's own SDK, as
  tldraw.com is not reached from the session's machine.
- `[D:ai]` `roadmap.md` and `regression.md` leave `knowledge/` for `ai-docs/`: they list work, and
  explain nothing. `.misc/readme/` stays until the owner's word, as a rule's filter names its script.
- `[D]` 2026-12-30 "after you could merge it, and update chat-window PR": L1 to L9 go into
  `refactor/folder-structure`, then into `feat/chat-window-L1`. `main` and PR 257 itself wait.

## Knowledge

- `[D]` 2026-12-29 The UI's reuse of the backend's domain is part of this lab, with no PR of its own:
  "group it with new structure thread".
- `[D]` 2026-12-29 The size is full, in the Map's steps, L1 at once and L3, L4 after the chat's PRs are
  merged: picked on a card, "Да, вся схема", which also gives the push to `refactor/folder-structure`.
- `[D]` 2026-12-29 The names: the contract is `api/rest`, so that an `api/rpc` may stand beside it; the
  process `apps/api` becomes `apps/server`, "чтобы не конфликтовать"; the backend's folder is `core/`,
  "наш бэкэнд это находится в apps", over his pick of `backend` on a card minutes before. `gateway`, his
  other word for the process, is left out, as AWS has a service of that name. Over `contracts/` and
  `backend/` in Fit, Options and the Map above. Effect's own example has the same three folders:
  `repos/effect/ai-docs/src/51_http-server/fixtures/{api,domain,server}`.
- `[D:ai]` 2026-12-29 The deployed names stay: the Lambda's logical id and the settings' variables, as
  another id replaces the resource. "The api" stays the word for the HTTP surface.
- `[D:ai]` 2026-12-29 At L4 `core/application/<module>` drops the folder of the subdomain type, which
  `domain/` shows, so that no path reads `core/application/core/chat`; shown to the owner, open until L4.
  `[N:ai]` 2026-12-30 The audit turns the advice: keep the folder. Two zones hold
  `depend-toward-stability` by it, and without it each names every module; `domain/`, `api/` aside,
  and `ui/application` would no longer have the module at one path.
- `[D]` 2026-12-30 The philosophy: "Domain our root, and anything extend it. core,ui,api,apps. Then
  kernel, packages, runtimes...". Written in `docs/knowledge/architecture.md`, The shape, with the one
  limit that `packages/` lies beneath the domain, and `kernel/` beside it knows no model.
- `[D]` 2026-12-30 The rest is built now, in this lab, before the chat's PRs merge: "Do full changes
  in current ticket. Or Merge conflics will be hard to resolve?". The Map's order changes: `core/`
  is L2, `ui/` L3, the domain in the UI L4. An open PR merges by its old paths, and this lab takes it
  by a merge forward with `git -c merge.directoryRenames=true merge`.
- `[D:ai]` 2026-12-30 The packages stay `@app-template/application` and `@app-template/kernel`,
  though they stand in `core/`: a new name would touch 128 import lines and every open PR of the
  backend, and tell a reader nothing the folder does not. Replaced at L7.
- `[D]` 2026-12-29 The end-to-end tests stand at the root, `e2e/system` now, a web's and a terminal's
  beside it later: "end-to-end вынести на самый верхний уровень"; and the queues, which run nothing,
  are the backend's, `core/queues`, his "что-то вроде core". Over the line of Assumed that kept
  `apps/queues` in `apps/`.

## Later

- The domain's errors carry `httpApiStatus`, a transport's fact in the innermost ring —
  `domain/*/*/` — open
- The backend's imports by `#` rewrite the same lines, so their PR goes after this lab's moves — the
  chat window's plan — open
- Not run: `make app-start`, a deploy, the dev server's reload time after the split — L1 — open
- "Moving code within a module is micro" of the lab skill now covers a move between workspaces, and
  its Rules pass may split a module's two folders between reviewers — the audit — open
