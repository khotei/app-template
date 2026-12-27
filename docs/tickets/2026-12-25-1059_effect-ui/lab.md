# Effect UI

Flow: lab · Worktree: `/Users/v/lab/app-template/.claude/worktrees/effect-ui`

## Intent

Proposed by the `shaper` for the owner to rewrite: after this lab I can write a feature on
`effect/ui` myself, without a guide, and I know how it works underneath. I can write markup others
reuse: a piece, a part with holes, a part drawn by its caller, several parts that act as one unit,
and a part that adapts to where it stands. I know where each React habit goes, what re-renders and
how to prove it. The code is written for me: one folder a lesson, read top to bottom as numbered
steps, commented with emoji markers. I run it, run its tests, change it and see what breaks. The
lessons live in `apps/ui-learning` and reach `main` with this lab's PR.

The owner, 2026-12-25: "Create new worktree from main and teach me about
https://effect.website/docs/v4/api/effect Effect UI. Look in repos, build idea of what it is how
works, building block, compositions, phylosophy, patterns, guides, ... I'am react front end
developer. wrote alot oof code on it and use latest apis as suspense concurrency and compoenent
patttttttttttttteeerns like compositiosn compound provider... A little wooork with nextjs. Now, I
want to switch to Effect UI, and be prodactive and performant. I assyme thate are 2-3 big pars as
uasiall data/logic, render ui, state management... So plan how you could do it to get best from
effect ui and teach me"

And, the same day: "learn full power of effect ui, and how it works, and how to use it right to
develop as X10 developer"; and "markup" is "very complext part of UI, how write good render/ui
components, how to make them reusable and adaptible to context, how to struct bit components
splitted to sub components as single unit like compount components and render patterns of react. and
how to style it."

No-gos:

- No chat feature lands in `apps/web`: that is `web-app`'s, and the lessons have their own app.
- No bump of `effect` past 4.2.1: the guide and the cited sources match it.
- No decision on what the server renders, only facts for it: `web-app` decides.
- No comparison with the TanStack Start fallback: he asked for Effect UI.
- No terminal or native host: he builds for the web.
- No lesson on Effect's own backend modules. The lessons' small api is explained only as far as a
  read and a write need it.
- No deploy of `apps/ui-learning` and no stack behind it: it is for reading and running.

## Context

The owner's words, 2026-12-25, are quoted under the Intent. No roadmap entry holds the slug; the
nearest is 7, [`web-app`](../../knowledge/roadmap.md#7-web-app) (read at `49d79405da`), where the
owner applies what the lab teaches: "Decided by the owner (2026-12-02). The chat UI on
`effect/ui`, TanStack Start the fallback." Each answer was read by a `researcher` at the pin
(`effect` 4.2.1) and its claims checked by a second one (225 claims: 204 confirmed, 21
corrected); the reports, with every `path:line`, command and copied snippet, are the files of
`research/`. Below, `ui/` is `repos/effect/packages/effect/src/ui/` and `guide/` is
`repos/effect/ai-docs/src/90_ui/`.

**The idea.**

- `[A:ai]` `effect/ui` is "a frontend framework built on Effect" in the Elm architecture: a
  component is Schemas for its props, Model, messages and events plus pure `init`, `update` and
  `view`; the runtime runs its side effects, and Layers wire the app (`guide/index.md:3-7`). No
  hooks, no JSX (0 `.tsx` files), no Suspense, no concurrent rendering: a flush runs to its end
  (`ui/internal/kernel.ts:996-1037`). — `research/model.md`, `research/render.md`
- `[A:ai]` The owner's guess of "2-3 big parts" holds in size, not in the cut: state and logic
  are one part, the component (`ui/Component.ts:1024-1105`, `ui/Command.ts:14-29`); server data
  is its own, a built-in query cache (`ui/Query.ts:384-528`); rendering is a virtual DOM bounded
  by components (`ui/Renderer.ts:1-19`); a fourth, wiring by Layers, holds them
  (`ui/Component.ts:5228-5256`). — `research/react-map.md` › The parts
- `[A:ai]` Of 35 React and Next.js concepts 12 map directly, 20 differently and 3 have no
  counterpart: Suspense for data, `useTransition` and `useDeferredValue`, server components and
  actions. — `research/react-map.md` › The mapping

**The requirements**, read from "be productive and performant".

- `[A:ai]` Productive is eight shifts of habit, three carrying the rest: a handler names what
  happened and does no work; a side effect is a value `update` returns; a value lives in the
  Model, the props, a query result, a shared read or a service, never in a hook. —
  `research/react-map.md` › Mental shifts
- `[A:ai]` Performant is kept references in `update`, component boundaries around what changes
  often, no function in props, `h.lazy` rows, `VirtualList`, queries and shared values read low
  in the tree and the right Command mode; every component is already memoised by a structural
  compare (`ui/internal/equal.ts:15-31`). — `research/react-map.md` › Rules for a fast app
- `[A:ai]` The guides are twelve chapters, "Read the basics guide first, then the guide for the
  task at hand" (`guide/index.md:9-10`), beside 16 example apps in `repos/effect/examples/ui`. —
  `research/react-map.md` › The order the guides suggest

**The risks.**

- `[A:ai]` All 1897 `@stability` markers under `ui/` say `experimental`: "new features and
  breaking changes across patch versions" (`repos/effect/MIGRATION.md:46-49`). 4.2.0 to 4.2.1
  changed 175 of its files and renamed two exported names; 4.2.2 is published, not vendored, not
  read. The roadmap's "Every module is `@stability unstable`" (`docs/knowledge/roadmap.md:104`)
  is false at the pin. — `research/risks.md`
- `[A:ai]` The website has an API reference built from 4.2.0 and no guide; the vendored `guide/`
  is the only structured one. No i18n, styling or animation module. — `research/risks.md`
- `[A:ai]` Seen in headless Chrome at 4.2.1: the page, the devtools timeline and time travel, the
  workbench, an edit that keeps the Model in place and over a page reload, the kit's data attributes
  styled by plain CSS, a mount and its cleanup, a query that polls and stops, a refused write, a
  server-rendered page that answers a click. Not seen: focus moves, view transitions. — the
  `shaper`'s probes, 2026-12-25

**The constraints.**

- `[A:ai]` `apps/web` is one page with one feature (`apps/web/features/health/health-panel.ts`):
  rendered on the server, hydrated, one query, one test on `TestHost`; no message, no Model with
  a field, no Command, form or second route. — `research/project.md`
- `[A:ai]` Practice code has three places, each run in a temp copy: a copy of an example outside
  the repository, its `workspace:*` links set to 4.2.1 (seven examples served and six passed
  their tests); a new `apps/<name>`, which changes `bun.lock` and fails `bun lint` on copied
  code; a feature in `apps/web`, whose page serves without a stack once `API_PROXY_URL` is set
  by hand. — `research/project.md`
- `[A:ai]` `@effect/ui-devtools` is not installed; beside the web's server-rendering plugin, in a
  temp copy, the page still rendered and the overlay's module answered 200. —
  `research/testing.md`

**Open**, no fact settles it: who checks a lesson; how far the first
pass goes; how much of Effect itself the lessons may assume; whether the lessons leave notes.

## Fit

Redrawn for the owner's words of 2026-12-25 (Knowledge). `G/` is `repos/effect/ai-docs/src/90_ui/`,
`ui/` is `repos/effect/packages/effect/src/ui/`. What each lesson's code shows, its sources and the
React habit it replaces are in `research/lessons.md`.

Already there: the app, the devtools, the workbench and L1 (`apps/ui-learning`, `L1.2` to `L1.6`).
`apps/*` is a workspace glob, and `make check` and CI run over the whole tree.

Decisions:

1. The size, from Options.
2. Rules and instructions this bends, each with its cost:
   - `comment-says-why` (form): the lessons' comments say what the code does and mark steps. His
     instruction settles the code; `[Q:ai] 3` asks for the rule's edit. Cost: a comment that only
     repeats the code is no longer caught there.
   - `test-support-lives-with-its-users` and `one-concept-one-form` (form), by a copied piece
     (Assumed 13). Cost: a near copy in several folders, and a fix made in one is not in the others.
   - The skill's `run` and `close`, which drop a learn step's draft: by his word each lesson lands on
     `feat/effect-ui`. Cost: `main` carries the lessons, and each bump of `effect` must keep them
     green and recheck what their comments cite.
   - Not bent, but near `one-source-per-fact` (strict): P4's "one active Run a chat" looks like
     `ChatPolicy.ensureNoActiveRun`. It is a rule of the lessons' own api, changed for its own
     reason, and `chat/domain` exports no policy. Cost: it may drift from the product's.
3. First of its kind: the CSS files; P2; `chat.http.ts` holding the whole `HttpApi`, where its
   neighbour `apps/rest-api/chat/chat.http.ts` holds one group. No data model or deployed contract.
4. His word is needed on Assumed 12, 13, 22 and 23, and on `[Q:ai] 2` and `3`.
5. Open: Assumed 3, 5, 10, 15, 17, 19. Decided: 4, 6, 8, 16, 18 here, and 11, 14 in L1's Shape.

```text
/<folder> ──main.ts──▶ that lesson        /__workbench/ ──▶ every lesson's cases
query, Command ──ApiClient──▶ HttpClient ──page──▶ ChatHandler ──▶ ChatController
                                         ──test──▶ the same handlers, on the test's clock
```

**Units beside the lessons**

- **P1, the app:** `apps/ui-learning`; one alias for its code, `#ui-learning/*`, as `#web/*`.
- **P2, the examples' copy:** a folder outside the repository; commands in L1's Reference.
- **P3, devtools and workbench:** built. Their server's port is an option, `port`
  (`repos/effect/packages/ui/devtools/src/node/DevToolsServer.ts:104`), 4774 by default.
- **P4, the lessons' api, from L12:** `apps/ui-learning/api/`, never at module level a state, no
  double, no testing module:

  | File | Holds | Neighbour |
  |---|---|---|
  | `chat.model.ts` | `ChatId`, `Run`, `ChatView`, `FoundChat`; `RunActiveError` (409) from L13 | `application/core/chat/domain/run/run.model.ts` |
  | `run-state.ts` | `RunState.isActive(run, now)`, pure | `application/core/chat/domain/run/run-state.ts` |
  | `chat-policy.ts` | `ChatPolicy.ensureNoActiveRun(chatId, runs, now)`, pure, from L13 | `application/core/chat/domain/chat/chat-policy.ts` |
  | `chat-controller.service.ts` | `ChatController`: `getOne`, `list`, and `ask` from L13; its Runs in a `SynchronizedRef` made inside `layer`, one active Run seeded for 20 s, an asked Run lasting 3 s | `application/core/chat/services/` |
  | `chat.http.ts` | `ChatHttp` and `Api` over `chatsPath`: read a chat, search the titles; ask from L13 | `apps/rest-api/chat/chat.http.ts` |
  | `chat.handler.ts` | `ChatHandler`, one call an endpoint | `apps/api/chat/chat.handler.ts:9` |
  | `share.model.ts` | `ShareTitle`, `ShareAddress` with `minAddressLength` and `maxAddressLength`, `AddressTakenError` (409), from L14 | `application/core/chat/domain/` |
  | `share-policy.ts` | `SharePolicy.isAddressTaken`, pure, from L14 | `application/core/chat/domain/chat/chat-policy.ts` |
  | `share-controller.service.ts` | `ShareController`: the shares in a ref made inside `layer`; a check of an address, a share, from L14 | `application/core/chat/services/` |
  | `share.http.ts`, `share.handler.ts` | `ShareHttp` in `Api`, and its handlers, from L14 | `apps/rest-api/chat/chat.http.ts` |
  | `api.client.ts` | `ApiClient.layer`, `HttpApiClient.make` over an `HttpClient` | `apps/web/shared/api.client.ts` |
  | `api.layer.ts` | `PageHttpClientLayer`: an `HttpClient` answered by the handlers, a handler's defect a status | first of its kind, searched: `toWebHandler` in `apps`, `packages`, `runtime` |

  Redrawn at `L12.6` as L12 built it (its Assumed 123, 124 and 125); the rows before it named
  `Chat`, `ApiFetchLayer` at `Fetch`, and an ask built with L12. Redrawn again at `L13.5`: `L12.8` named the
  service's file by its class and moved a Run's state to `run-state.ts`, and L13 added the ask. The
  shares' rows are L14's, added at `L14.5`.

  What L12 and L13 need, and where each is proven:

  | State | On the page | In a test |
  |---|---|---|
  | an active Run at the start | seeded by `ChatController.layer` | the same Layer, built on the test's clock |
  | it completes, polling stops | 20 s after the load, by the clock | the clock moved past its end; later still no call more |
  | a failure, then a success | the lesson's own Layer fails the first read | the fixture's Layer fails it, 400 ms an answer |
  | an ask during the Run is a 409 | the handlers, from L13 | the real handlers through `PageHttpClientLayer` |

  The client's address is absolute, unlike the web's `/api`: under Bun a relative one needs a stubbed
  global `location`. Its calls do not show in the browser's Network tab.

**What the app owes, by L1's close**

| Where | What |
|---|---|
| `apps/CLAUDE.md` | the app in its list; that it imports no workspace (TS2307, seen) and is not deployed; the lesson folder's form; the comments' legend |
| `docs/knowledge/tooling.md:49-50` | `ui-learning` also holds `dev` |
| `README.md:131` | the lessons' app in what `apps/` holds |
| `docs/knowledge/architecture.md:85` | a row in the import table: ✗ throughout, refused by TS2307 |
| `docs/knowledge/roadmap.md` › 12 `template-handoff` | the app in what to delete |
| `Makefile`, the app's `dev` script and `vite.config.ts` | the tree's ports: base + 4 the page, base + 5 the devtools, passed as `INSPECT_PORT` is (`Makefile:122`); a tree's step is 10 (`scripts/worktree/worktree-setup.ts:6`) |
| `make check`, CI, `.env.example`, `runtime/` | nothing |

**Lessons:** question · proof. Each folder is `l<nn>-<name>`.

- *One component*
  - **L1 `loop`** How does a click become a new screen? · three `Story` tests and a click
  - **L2 `command`** Where does the `await` go? · a `Story` with one pending ask; of two suggestions,
    the newer shows
  - **L3 `children`** How do a list and its rows talk, and who owns a value? · a rename; a row that
    fails alone
- *Markup*
  - **L4 `view-functions`** When is a piece not a component, and how is it styled? · two callers of
    one piece, one adding a class
  - **L5 `slots`** How does a part own the frame and the caller the content? · a click in the slot
    changes the caller; closing removes it
  - **L6 `headless`** What does Radix become? · parts read from a Model; a pick; focus back on the
    trigger
  - **L7 `compound`** What do compound components become? · opening the second closes the first; an
    item with no root does not typecheck
  - **L8 `context`** How does a part change by where it stands? · one button alone and in a toolbar
  - **L9 `kit`** Where does the design system live? · a delete confirmed; the styles on the workbench
  - **L10 `big-component`** How is one large unit split? · a draft kept in a bound child, lost in a
    plain one
  - **L11 `mounts`** What do `useRef` and an effect on a node become? · a `Scene` fed a width; the
    cleanup on the page
- *Data*
  - **L12 `query`** Who fetches, polls and supplies the client? · polling stops; a failure, then the
    chat
  - **L13 `write`** How does the list learn of an ask? · a success, and a 409 that takes the text back
  - **L14 `form`** Where do a field's errors live? · a `Story` whose Model holds no error text
- *The app*
  - **L15 `subscription`** What becomes of an effect with a cleanup? · an autosave under `TestClock`
  - **L16 `atoms`** When is a component's state not enough? · a reader changed from outside the tree
  - **L17 `routes`** Who owns the URL? · another chat starts with an empty draft
  - **L18 `speed`** What re-renders, and how do I see it? · rows built: none by a keystroke, all after
    a copy
  - **L19 `server`** What is in the first HTML, and what does the browser adopt? · the server's HTML
    and its adopted state
  - **L20 `slice`** Can I write it without a guide? · his own tests, and the page

AWS is touched by no lesson.

On his word:

- `[N:ai] Assumed 12` (moved from L1): How is an older lesson opened? (a) `/` shows the newest, the
  rest only as workbench cases. Cost, against "easy execte and test and play around": L11's cleanup
  and L17's Back are proven on a page he could no longer open. (b) An `index.html` and a `main.ts` in
  each folder, two files a lesson. (c) One table in `main.ts`: `/<folder>` opens that lesson, `/` the
  newest. One line a lesson; a lesson that fails to load breaks every page. Pick: c.
- `[N:ai] Assumed 13` (moved from L1): Does a later lesson edit an earlier one's file? (a) Yes, one
  growing file. (b) No, the next copies what it needs, and a copied component takes its own name and
  its own CSS class. Without that two cases share one name in the workbench (`ui/testing/Case.ts:213`)
  and a later `.ask-box` restyles L1's. P4 is shared and only gains endpoints; a copied piece brings
  no copied test. Pick: b.
- `[N:ai] Assumed 22`: How does a lesson's Model spell a missing value? (a) `Schema.Option`, as
  `absence-spelled-by-its-kind` (form) asks and `repos/effect/examples/ui/auth/src/App.ts:41` does.
  Cost: the devtools show `asked ▸ Some { value }`, one click from the text; the vendored guide he
  reads beside it mostly writes `null`; `evolve` compares by `Object.is` (`ui/UiStruct.ts`), so a new
  `Some` of an equal value counts as a change. (b) `Schema.NullOr`, as L1 has it, with a detail in the
  rule for a component's Model. Cost: a second spelling in the project, which `apps/web` would copy.
  Pick: a, in every lesson: it is what he will write in `web-app`. It changes L1's three expected
  Models.
- `[N:ai] Assumed 23`: Does `.claude/rules/ui/screens.md` bind the lessons? It loads on `apps/web` and
  `packages/ui` alone, and asks each screen for one lead, its supports and a quiet rest, each control
  on the object it acts on. (a) Outside: a lesson's page shows a mechanism. Cost: the markup lessons
  teach styling without the project's one rule on it. (b) Add `apps/ui-learning/**` to its `paths:`.
  Cost: each lesson's screen is judged too. Pick: b, as he asked how to do it right.

Open:

- `[N:ai] Assumed 3`: What do the lessons speak of? (a) Separate toy examples. (b) Chats and messages
  throughout. Pick: b, nearest to what he builds next.
- `[N:ai] Assumed 5`: When is the server taught? (a) First. (b) After speed. Pick: b; he asked for
  markup and speed and knows Next.js a little.
- `[N:ai] Assumed 10`: How much does he write alone? (a) Only L20, beside the small change that ends
  each lesson (`[Q:ai] 1`). (b) Also the ask, after L13. (c) Nothing. Pick: a; b if he refuses
  `[Q:ai] 1`.
- `[N:ai] Assumed 15`: What do the lessons call? (a) P4. (b) A copy of `api.generated.ts`, 364 lines.
  (c) The contract `@app-template/rest-api`, with a handler for each endpoint called, changing
  whenever the chat's domain does. (d) The web's client, against `apps/CLAUDE.md`. Pick: a; he reads
  contract, rule, handler and client whole. Cost: no practice on the real endpoints.
- `[N:ai] Assumed 17`: Markup before data? (a) Yes. (b) Data first. Pick: a, his emphasis. Cost: the
  first server data is the twelfth lesson.
- `[N:ai] Assumed 19`: How does a comment point at the library's source? (a) `path:line`. (b) File and
  name, `ui/internal/kernel.ts › flushNow`. Pick: b, as a vendored pull moves lines more often than
  names. Cost: one search in the open file.

Decided, holding unless he lifts it:

- `[N:ai] Assumed 16`: Who reviews a lesson? By the skill's `review.md`, a built lesson is "Any other
  round built": Intent, Rules and Hunt before he reads it, Design and Outside where it departs from
  its plan. Cost: at least three agents a lesson.
- `[N:ai] Assumed 4`: tests are each lesson's proof, not a lesson. `6`: version 4.2.1. `8`: no notes
  beyond each Output. `18`: started by `make ui-learning-dev`.

Dropped, settled by his words: Assumed 1, 2, 7 and 9, and the old `[Q:ai] 1`.

Questions, with `[Q:ai] 1` in L1's Shape:

- `[Q:ai] 2` Do we skip a primer on Effect itself? Recommended: yes. `Schema` is explained in L1,
  `Effect` and, in two lines, `Layer` in L2: a Command that does I/O sits behind a `Service`, or no
  test can fake it (`ui/Command.ts:1245-1246`). If all three are new to you, a short lesson goes
  before L2.
- `[Q:ai] 3` May I add this to `comment-says-why` › Applicability? Recommended: yes. "Code written to
  teach a library, in the app the project's instructions name for it: a comment may say what a line
  does and why the library works so, mark the order to read in, and name the library's source; its
  other clauses hold. `// add one to the count` →
  `// add returns a new counter, so the old one still reads 0 (counter.ts › add)`." `apps/CLAUDE.md`
  would name `ui-learning` as that app. Cost: agents may copy the style elsewhere. If no, the
  difference between rule and lessons stays open work.

## Options

Every row is a `learn` step, minimal pass. Its tests run by
`bun --bun vitest run --project unit apps/ui-learning/<folder>`, its page is `/<folder>` under
`make ui-learning-dev`. A lesson left out keeps its number.

**Minimal: a first feature, out of reusable parts.**

| Step | Goal | Visible |
|---|---|---|
| L1 | the loop | the ask box on the page; 4 tests |
| L2 | an `await` as a Command | the `Story` with one pending ask |
| L3 | a list and its rows | a rename; one row failing alone |
| L4 | pieces without state, styled | two callers of one piece |
| L5 | a part with holes | a click in the slot changes the caller |
| L6 | behaviour without markup | a pick from the menu, focus back |
| L7 | several parts, one unit | the second section closes the first |
| L12 | server data | polling stops when the Run ends |
| L13 | a write the list learns of | a 409 takes the text back |
| L20 | the ask, alone | his own test, and the page |

- Trade-offs: covers composition, compound parts and data; leaves context, the kit, big components,
  forms, routes and speed to `Later`.
- Risks: "performant" is not taught, and "adaptible to context" and "how to style it" only in part.

**Medium: a productive and performant client developer.** Minimal's rows, L20 as the whole slice, and:

| Step | Goal | Visible |
|---|---|---|
| L8 | a part that adapts to its place | one button, full alone and short in a toolbar |
| L9 | the kit, styled once | a delete confirmed; styles on the workbench |
| L10 | a big component, split | a draft that survives a tab switch |
| L11 | elements it does not draw | "Width …" follows a resize; the cleanup runs |
| L14 | a form | a refused submit, no error text in the Model |
| L15 | work that lasts | the autosave under `TestClock` |
| L16 | state outside the tree | a reader changed from outside |
| L17 | routes | a link, Back, an empty draft in another chat |
| L18 | speed | the count of rows one keystroke builds |

- Trade-offs: all he asked for by name, `UiAtom` included, but the server side. Leaves L19 to `Later`.
- Risks: a bump of `effect` midway may rename what he learned; nothing answers what `web-app` leaves
  open on server rendering.

**Full: every part of the web side.** Recommended. Medium's rows, and:

| Step | Goal | Visible |
|---|---|---|
| L19 | server and hydration | the served HTML, then a click the page answers |

- Trade-offs: one lesson more than medium, the closest to his Next.js, with facts for `web-app`.
- Risks: the longest wait before `web-app`; 4.2.2 adds `renderToStream`, so L19 ages first and is the
  first to cut. L11, L14 and L18 are good places to stop.

## Map

No size is picked; L2 to L6 are in each of Options' three sizes, and are opened on the owner's
word to build five lessons ahead. L7 to L16 are opened on his word "lets go to next 10 lessons":
L7, L12 and L13 are in each size, the other seven in medium and full.

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | The loop: an ask box whose click becomes a new screen · visible: `bun --bun vitest run --project unit apps/ui-learning/l01-loop`, and `make ui-learning-dev`, then `/l01-loop` | minimal | learn | built, waits for the owner |
| L2 | Work that ends: an `await` as a Command · visible: the same test command on `l02-command`, and `/l02-command` | minimal | learn | built, waits for the owner |
| L3 | Children: a list and its rows · visible: the same test command on `l03-children`, and `/l03-children`: a rename; one row failing alone | minimal | learn | built, waits for the owner |
| L4 | Pieces without state, styled · visible: the same test command on `l04-view-functions`, and `/l04-view-functions`: two callers of one piece | minimal | learn | built, waits for the owner |
| L5 | Holes: a part with slots · visible: the same test command on `l05-slots`, and `/l05-slots`: a click in the slot changes the caller | minimal | learn | built, waits for the owner |
| L6 | Behaviour without markup · visible: the same test command on `l06-headless`, and `/l06-headless`: a pick from the menu, focus back | minimal | learn | built, waits for the owner |
| L7 | Several parts, one unit · visible: the same test command on `l07-compound`, and `/l07-compound`: the second section closes the first | minimal | learn | built, waits for the owner |
| L8 | A part that adapts to its place · visible: the same on `l08-context`: one button, full alone and short in a toolbar | minimal | learn | built, waits for the owner |
| L9 | The kit, styled once · visible: the same on `l09-kit`: a delete confirmed; the styles on the workbench | minimal | learn | built, waits for the owner |
| L10 | A big component, split · visible: the same on `l10-big-component`: a draft that survives a tab switch | minimal | learn | built, waits for the owner |
| L11 | Elements it does not draw · visible: the same on `l11-mounts`: "Width …" follows a resize; the cleanup runs | minimal | learn | built, waits for the owner |
| L12 | Server data · visible: the same on `l12-query`: polling stops when the Run ends | minimal | learn | built, waits for the owner |
| L13 | A write the list learns of · visible: the same on `l13-write`: a 409 takes the text back | minimal | learn | built, waits for the owner |
| L14 | A form · visible: the same on `l14-form`: a refused submit, no error text in the Model | minimal | learn | built, waits for the owner |
| L15 | Work that lasts · visible: the same on `l15-subscription`: the autosave under `TestClock` | minimal | learn | built, waits for the owner |
| L16 | State outside the tree · visible: the same on `l16-atoms`: a reader changed from outside | minimal | learn | built, waits for the owner |
| L17 | Routes · visible: the same on `l17-routes`: a link, Back, an empty draft in another chat | minimal | learn | built, waits for the owner |
| L18 | Speed · visible: the same on `l18-speed`: the count of rows one keystroke builds | minimal | learn | built, waits for the owner |
| L19 | Server and hydration · visible: the served HTML, then a click the page answers | minimal | learn | built, waits for the owner |
| L20 | A slice of his own · visible: his own tests green, and the page | minimal | learn | built, waits for the owner |
| L21 | The lessons' site · visible: `/` under `make ui-learning-dev`: a menu of all the lessons, a lesson live beside its code and its references | minimal | build | built, waits for the owner |
| L22 | The site's code coloured, the library's source beside it · visible: `/lessons/l01-loop` under `make ui-learning-dev`: the code in colour with its line numbers, and each sentence that cites the library over the lines it cites | minimal | build | built, waits for the owner |

Resume: L1 to L20, the site, L21, and its code step, L22, are built, reviewed and merged here and
in the owner's tree `effect-ui-practice`; each waits for his word and no step is closed. Nothing
is being built. All trees are under `/Users/v/lab/app-template/.claude/worktrees/`; the five
build trees (`effect-ui-L7-L9-compound-kit`, `effect-ui-L10-L11-split-mounts`,
`effect-ui-L12-L14-data`, `effect-ui-L15-L16-app`, `effect-ui-L21-site`) hold nothing this branch
lacks and go at the lab's close. Still his: the answers to L1 (the `[D:ai]` in its Notes,
`[Q:ai] 1`, the budget, Fit's `Decisions:` 4), each `[D:ai]` of the Notes of L3, L12, L13, L14,
L17, L18, L21 (4 to 9) and L22, a new development dependency (`happy-dom`, L19's `Decisions:`
3), two lines of rules (Later: `callback-is-a-lambda`, and L14's `[D:ai]` on
`name-carries-its-role`), each step's budget, and the picks of L7 to L22 (Assumed 70 to 228).
For the site his word of 2026-12-27 holds (Knowledge): what is cheap is added, what needs a lot
of code is not. The lab's PR, #180, stays a draft until his word, the lab's close and `review
all`. The session's shell stays in this tree. Reread the lab skill at
`/Users/v/lab/app-template/.claude/skills/lab/`: `SKILL.md` first, then `step.md` and
`review.md`; this tree's copy of the skill is older and is not the one to follow.

## L1 — The loop

Learn step. Question: how does a click become a new screen without hooks?

Reference: `repos/effect/examples/ui/counter`, run as is from a copy outside the repository (P2),
from this worktree's root:

```sh
mkdir -p ~/effect-ui-examples
cp -R repos/effect/examples/ui/counter repos/effect/examples/ui/tsconfig.base.json ~/effect-ui-examples/
cd ~/effect-ui-examples/counter
sed -i '' 's/"workspace:[^"]*"/"4.2.1"/' package.json
bun install && bun add -d @effect/platform-node@4.2.1
bunx --bun vitest run    # 1 passed
bun --bun vite           # the page; /__workbench/ lists Counter's three cases
```

Without `@effect/platform-node` this copy stops at `Cannot find module
'@effect/platform-node/NodeHttpServer'`. Read next:
`repos/effect/ai-docs/src/90_ui/01_basics/20_naming.ts`, then `30_updating-the-model.ts`. That
folder's twelve chapters are the guide; only the website has none.

Budget: reference (97 lines, unchanged) + 260 lines of ours, comments counted. The `shaper`'s
probe came to 243 in ten files, 63 of them the app's own six, which no later lesson writes again.

### Shape

Drafted by the `shaper`, every command run in a temp copy at 4.2.1 and the page driven in
headless Chrome; built as a pilot before the owner settles it (Knowledge).

Already there:

- `apps/*` is a workspace glob (`package.json:8`), and the `unit` project takes
  `**/__tests__/**/*.test.ts`, so the app and its tests are found with no config change.
- No message, Model field, `Case`, CSS file or devtools in the project.

Decisions:

1. The owner's word, 2026-12-25: lessons live in a new app, `apps/ui-learning`. Cost: `bun.lock`,
   the root `package.json` and the root `tsconfig.json` change in the practice tree, and
   `apps/CLAUDE.md`'s list of apps does not name it there.
2. The owner's word, 2026-12-25: comments explain, step by step, with emoji. It bends
   `comment-says-why` (form), which refuses a comment that says what the code does or marks
   steps. Cost: each `path:line` in a comment goes stale at the next bump of `effect`, and the
   file is no model for `apps/web`. The rule's side of it is Fit's `[Q:ai] 3`.
3. Client only: `BrowserHost.mount`, as the examples do, no server entry. Server rendering waits
   for its own lesson, which adds `HtmlServerVite` and an entry.
4. First of its kind: the CSS files. No data model or deployed contract is touched.

```text
type / Enter ─event─▶ handler ─message─▶ update ─new Model─▶ view ─diff─▶ DOM
                                           └─same Model─▶ nothing runs
```

**The app**, written once, in `apps/ui-learning/`:

| Unit | What it holds | Neighbour |
|---|---|---|
| `package.json` | `dev`: `bun --bun vite`; one alias for the lessons' code, `#ui-learning/*`, and one a lesson for its test support; four catalog packages | `apps/web/package.json:1`; a line per part, `application/package.json` › `imports` |
| `tsconfig.json`, and its line in the root `references` | as the web's, with no reference of its own | `apps/web/tsconfig.json:1` |
| `vite.config.ts` | `DevToolsVite.plugin({ workbench: { cases, setup } })` | `repos/effect/examples/ui/counter/vite.config.ts:5` |
| `index.html` | `#root`, the stylesheet link, `/main.ts` | `repos/effect/examples/ui/counter/index.html:1` |
| `main.ts` | mounts the newest lesson's component | `repos/effect/examples/ui/counter/src/main.ts:5`; the missing-root error, `apps/web/app/main.ts:8` |
| `styles.css` | one `@import` a lesson | first of its kind, searched: `*.css` outside `repos` |

Dependencies, run in `apps/ui-learning`:

```sh
bun add --catalog=effect effect@4.2.1
bun add -d --catalog=effect @effect/ui-devtools@4.2.1 @effect/vitest@4.2.1
bun add -d --catalog=tools vite@8.3.4
```

**A lesson's folder**, the form every later lesson repeats:

```text
apps/ui-learning/l01-loop/
  ask-box.ts                                  the component, read top to bottom, STEP 1 to 5
  ask-box.css                                 plain CSS; state is an attribute, [data-blank]
  __tests__/ask-box.test.ts                   the proof
  __tests__/testing/ask-box.test-fixture.ts   the cases the workbench shows
```

A new lesson also adds one alias line (`#testing/l02-…/*`), one `@import`, and
changes the component `main.ts` mounts.

| Unit | Neighbour |
|---|---|
| `l01-loop/ask-box.ts` | `apps/web/features/health/health-panel.ts:33` |
| `l01-loop/ask-box.css` | first of its kind, searched: `*.css` outside `repos` |
| `l01-loop/__tests__/ask-box.test.ts` | `apps/web/__tests__/health-panel.test.ts:1`; its `Story`, `repos/effect/examples/ui/counter/src/Counter.story.test.ts` |
| `l01-loop/__tests__/testing/ask-box.test-fixture.ts` | `repos/effect/examples/ui/counter/src/Counter.cases.ts` |

```ts
// ask-box.ts
export const AskBoxModel = Schema.Struct({
  asked: Schema.NullOr(Schema.String),
  text: Schema.String,
})
export const AskBoxMessage = UiSchema.TaggedEnum({
  SubmittedAsk: {},
  UpdatedText: { text: Schema.String },
})
export const AskBox = Html.component({
  message: AskBoxMessage,
  model: AskBoxModel,
  name: 'AskBox',
}).make({ init, update, view })

// ask-box.test-fixture.ts
export const AskBoxCases = Case.make(AskBox, { asked, empty, typed })
```

Library constructs, under `repos/effect/packages/effect/src/ui/`: `TaggedEnum` `UiSchema.ts:185`,
`evolve` `Component.ts:869`, `Case.make` `testing/Case.ts`, `Story.make` `testing/Story.ts`,
`HtmlPlay` `html/testing/HtmlPlay.ts`; `workbench`,
`repos/effect/packages/ui/devtools/src/node/DevToolsVite.ts:71`.

What each added thing is for:

- `asked` in the Model: without it a submit only empties the box, and no new screen shows.
- The blank guard: without it a blank ask shows "You asked: ". It is also the lesson's one case
  of a message that renders nothing.
- `[data-blank]`: without it nothing shows state reaching the CSS. The button stays enabled.
- The page beside the workbench: on the page an edit of the view keeps the typed draft; the
  workbench reloads and starts the case over.

States: empty, typed and asked. Loading, partial and error do not exist until work is
asynchronous (L2, L4).

The comments' legend, five markers and no others, with `STEP n` for the order:
⚛️ the React habit it replaces · 🔬 how it works inside, with the source line to open ·
⚠️ a trap · 🧪 a change to try, and the test that fails · ⚡ what keeps it fast.

Examples:

- Given an empty box, when the user types "Hi", then the Model holds "Hi" and no ask. · `Story`
- Given "Hi" in the box, when the user submits, then the ask is "Hi" and the box is empty. ·
  `Story`
- Given only spaces, when the user submits, then `update` returns the same Model object. · `Story`
- Given the case `typed`, when the user clicks Ask, then "You asked: What is a Model?" is on the
  screen. · `HtmlPlay`

Visible check, from the practice tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l01-loop    # 4 passed
cd apps/ui-learning && bun run dev                               # open the URL it prints
```

- `/`: type, press Enter, then open the round button in the corner. Each message is listed with
  the Model before and after. *Time travel* on an older entry repaints the page as it was.
- `/__workbench/`: `AskBox/asked`, `AskBox/empty`, `AskBox/typed`.
- Before the owner gets the lesson, the `implementer` runs each 🧪 and opens each 🔬 line, and
  reports both.

Assumed, 11 and 14 tagged `decided` by the Rules pass:

- `[N:ai] Assumed 11:` Where do a lesson's cases live? (a) `__tests__/testing/<name>.test-fixture.ts`.
  (b) `<name>.cases.ts` beside the component, as the examples do. Pick: a. It keeps the closed
  suffix list and the place for test support. Cost: two folders deeper than the file he reads.
- `[N:ai] Assumed 12` and `13`: moved to Fit, redrawn there; its review tagged 12 `against
  intent`, and found that a copied component must take its own name and class.
- `[N:ai] Assumed 14:` Is the click test in L1, beyond Fit's `Story`? (a) `Story` alone. (b) One
  `HtmlPlay` too. Pick: b. Removing the `submit` handler left the three `Story` tests green and
  failed only this one.

Question:

- `[Q:ai] 1` Does each lesson end in one small change you write, against a failing test we hand
  over? Recommended: yes. Reading and running shows how it works; this shows you can do it. For
  L1, paste this test and make it pass:

```ts
it.effect('clears the box on Escape', () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.fromCase(AskBoxCases.typed)

    yield* play.keydown(HtmlLocator.label('Message'), 'Escape')

    assert.deepStrictEqual(play.root.model(), { asked: null, text: '' })
  }).pipe(Effect.provide(TestHost.layer())),
)
```

### Notes

- `[N:ai]` What this step's answer changes in Fit, for its redraw: the old `[Q:ai] 1` is answered
  and `Decisions:` 3 goes; L6 goes if the owner takes this step's `[Q:ai] 1`, L14 stays as the
  one piece he writes alone; P1's folder, Assumed 1 and every `apps/web/features/…` path move to
  `apps/ui-learning`; the lessons that call the api (L4, L5, L11, L14) need the generated client
  of `apps/web/shared/`, which an app may not import from another app; L13 needs a server entry
  of its own; the sittings of Options assumed he writes the code and are stale.
- `[N:ai]` Context's "Nothing was seen in a real browser" no longer holds for hot reload and the
  devtools: the `shaper` drove the page in headless Chrome.

- `[N:ai]` The app now heads for `main` (Knowledge, the PR): what the Shape counted as a cost of
  the practice tree alone is owed before the lab's close. `apps/CLAUDE.md` names the app in its
  list; the comments' bend of `comment-says-why` ends as `difference-ends-in-rule-or-code` says,
  on the owner's word; the root `tsconfig.json` reference and the catalog lines land with it.

- `[N:ai]` Built by an `implementer` (`opus medium`, 258,426 tokens) as `L1.2`, the app, and
  `L1.3`, the lesson, merged into the lab's branch as `L1.4`. Its report: each Example's test run
  red before its code; each of five 🧪 made and undone, only the named test failing; each of
  sixteen cited source lines opened; the page, the devtools' timeline and time travel, and the
  workbench's three cases seen in headless Chrome. Not seen: another browser, a hot reload that
  reloads the page, several messages sharing one view run. No review has read the lesson.
- `[N:ai]` Seen by the session at `L1.4`: `make check` exit 0 (530 unit tests, 127 e2e);
  `bun --bun vitest run --project unit apps/ui-learning/l01-loop`, 4 passed; six of the cited
  lines hold what the comments say (`ui/internal/kernel.ts:851`, `ui/UiStruct.ts:68`,
  `ui/html/internal/dom.ts:811`, `ui/internal/executor.ts:23`, `ui/UiSchema.ts:220`,
  `ui/View.ts:562`); a dev server answered 200 on `/`, `/__workbench/` and `/main.ts`. The session
  opened no browser.
- `[N:ai]` Over budget: the app's ten files come to 325 lines against 260, `ask-box.ts` alone 139,
  most of it comments. For the owner: keep the comments at this length, or cut.
- `[N:ai] Assumed 20:` (the `implementer`'s) Is the blank check written twice or once? `update`
  and the button's `data-blank` both need it. (a) Twice, inline. (b) One unexported `isBlank` in
  `ask-box.ts`. Pick: b, by `one-source-per-fact`; its form is that of
  `application/core/chat/domain/message/message.util.ts:16`.
- `[N:ai] Assumed 21:` (the `implementer`'s) Does `L1.2`, the app, hold `main.ts` and its script
  tag? (a) Yes. (b) They land with the lesson in `L1.3`. Pick: b, by `one-change-per-commit`:
  there is nothing to mount before the lesson, and `L1.2` alone serves an empty page.
- `[N:ai]` The tree `/Users/v/lab/app-template/.claude/worktrees/effect-ui-practice` is the
  owner's from now on, to run and change the lessons in; it takes each landed lesson by a
  fast-forward. A later lesson is built in a worktree of its own.
- `[N:ai]` Proposed Output. A click becomes a new screen in one loop: the DOM event's handler
  yields a message, `update` returns the next Model from the Model and that message, and the view
  runs again only when the Model is a new object, the runtime writing only what differs. Nothing
  is remembered between runs but the Model. Proof:
  `bun --bun vitest run --project unit apps/ui-learning/l01-loop`, 4 passed, the third case
  showing that a blank ask hands back the same Model object.

- `[N:ai] Reviewed to L1.3`: Intent and Rules (`opus medium`) and Hunt (`opus high`), three
  `reviewer`s, 423,293 tokens. Fixed in `L1.6 (REVIEW)` by the same `implementer` (292,933 tokens
  with its build): the 🧪 on `init` said the page opens on the new ask, while a save keeps the
  Model and only a reload shows it (Intent and Hunt, both seen in headless Chrome); the citation
  for the Model's decode; the input's id written twice (`one-source-per-fact`); the word
  "messages" qualified once; the header's step id out and the two commands in. From the review
  of the Shape, in the same commit: one alias `#ui-learning/*`, `make ui-learning-dev`, and the
  probe `check-change-seen-failing` asked of the app's manifest, an import of
  `@app-template/packages/ui` failing `make typecheck` with TS2307. Declined: none. The body lines
  of `L1.2` and `L1.3` past 72 characters stay, as pushed. Seen by the session at `L1.6`: 4 tests
  passed, the tree clean, the two newly cited lines hold what the comments say
  (`ui/html/internal/hotOn.ts:393`, `ui/internal/stateRestore.ts:370`).
- `[D:ai]` The fourth test says it drives "the whole loop, handler and view included" and starts
  from the case `typed`, so only the submit handler runs (Hunt, shown: with `.on('input', …)`
  deleted, 4 passed and `tsc` clean; with `update` changing the Model in place under a cast,
  4 passed while the box refuses every letter in Chrome). It leads to a lesson whose trap, a Model
  changed in place, no test of its own shows. (a) The case starts from `empty`, types, asserts
  the screen, then clicks Ask; it changes the Shape's fourth Example and what the test asserts.
  (b) The comment is narrowed to "the submit handler and the view". Recommended: a. Strengthen
  the test?

- `[N:ai]` `L1.8 (REVIEW)`, the same `implementer` (335,698 tokens with its earlier passes), built
  in the worktree `effect-ui-L2-command` and taken by a fast-forward: Fit's `Assumed 12` (c), a
  lesson at `/<folder>` and the last one at `/` too, picked by `LessonTable.pick` from the first
  part of the path, on the owner's "What do you switch lessons"; and the tree's ports, the page
  on base + 4 and the devtools on base + 5. Its report: `make check` green, 534 unit and 127 e2e;
  in headless Chrome `/` and `/l01-loop` both answer, a save keeps a typed draft, the workbench
  lists the three cases. A lazy `import(…)` of a lesson loses the in-place swap (Vite reloads
  the page), so the table imports statically, and a lesson that throws while loading breaks
  every page. Seen by the session after the merge: 8 tests passed in `apps/ui-learning`;
  `make ui-learning-dev` printed the tree's port and answered 200 on `/`, `/l01-loop` and
  `/__workbench/`.
- `[N:ai] Assumed 24:` (the `implementer`'s) What does a path with no lesson show? (a) The newest
  lesson. (b) An empty page. (c) A thrown `No lesson at <path>`, the page blank and the reason in
  the console. Pick: c, by `behaviour-only-as-asked`: another lesson would be a fallback nobody
  asked for.
- `[N:ai] Assumed 25:` (the `implementer`'s) Where does the pick live? In a group `LessonTable`,
  file `lesson-table.util.ts`, by `operations-grouped-by-meaning` and the closed suffix list; and
  `vite.config.ts` reads the port through Effect's `Config`, as `apps/web/vite.config.ts` does.

### Output

## L2 — Work that ends

Learn step. Question: where does the `await` go?

Reference: `repos/effect/examples/ui/interrupting-commands`, run as is from a copy outside the
repository (P2), from this worktree's root:

```sh
mkdir -p ~/effect-ui-examples
cp -R repos/effect/examples/ui/interrupting-commands repos/effect/examples/ui/tsconfig.base.json ~/effect-ui-examples/
cd ~/effect-ui-examples/interrupting-commands
sed -i '' 's/"workspace:[^"]*"/"4.2.1"/' package.json
bun install && bun add -d @effect/platform-node@4.2.1
bunx --bun vitest run    # 11 passed
bun --bun vite           # start an upload, then cancel it
```

Read next: `repos/effect/ai-docs/src/90_ui/01_basics/20_naming.ts`, its part on Commands, then
`40_command-results.ts`.

Budget: reference (248 lines, `src/Uploads.ts`) + 480 lines of ours, comments counted. The
`shaper`'s draft came to 314 without the comments and the CSS: component 151, test 122, cases 41.

### Shape

Drafted by the `shaper` in a temp copy at 4.2.1 and revised on its Rules and Design passes:
type-checked, linted, tested, each 🧪 made and undone, the page driven in headless Chrome. Built
before the owner settles it, on his word to build ahead: each line that waits for him names the pick
the build takes meanwhile.

Already there:

- The app, `/<folder>` for each lesson, the tree's ports, the workbench (L1).
- L1's box with a text, a submit and a blank guard. L2 copies it under a new name.
- No Command and no `Story.resolve` in the project's own code.

Decisions:

1. L2 stands on four picks of Fit he has not answered: Assumed 12 c (`/l02-command`), 13 b (a copy
   takes its own name and class), 19 b (sources as `file › name`), 22 a (`Schema.Option`). Another
   answer to 13, 19 or 22 is a rewrite of names, comments or one field, not of the lesson.
2. `comment-says-why` is bent as in L1; its end is Fit's `[Q:ai] 3`.
3. **A proposed detail of a rule, for his word.** The tests fake a Command by its own
   `SendAsk.toLayer(…)`, as the library documents (`ui/Command.ts`, "fake with
   `DeleteTodo.toLayer(fn)`"). The form clause of `effect-double-is-a-layer` asks for "`Layer.mock` or
   a recorder in a `Ref`". (a) Add to its Applicability: "A service whose library gives it a fake of
   its own takes that fake." (b) Keep the rule, and the lesson takes `Layer.mock`. Cost of (a): one
   more form of double to know. Pick, and the build's: a.
4. **A save reloads the page here**, unlike L1. The devtools swap a component in place only when it
   has no Layer (`ui/html/internal/hotOn.ts › plain`), and `AskPanel` has one. The page comes back
   with his text and the last answer. The browser's own reload starts it empty.
5. A save ends a running Command but keeps the Model. Unanswered, a save while an ask waits leaves
   "Waiting…" for good, and the guard then refuses every new ask. `restore` answers it (Assumed 27).
   The library has it for Back and forward under a Router, which L17 teaches
   (`repos/effect/ai-docs/src/90_ui/05_state/70_history-restore.ts`).
6. No data model, deployed contract or case never deferred. First of its kind: the two Commands.
7. Open: Assumed 26 and 27. Decided: 28 and 29.

```text
submit ─message─▶ update ─┬─ new Model: Waiting ──▶ view
                          └─ SendAsk, a value ──▶ runtime runs it ─message─▶ update

type 'H'    ─▶ SuggestAsk 1.3 s ──✂ interrupted by the next one ('switch')
type 'What' ─▶ SuggestAsk 0.7 s ──────▶ CompletedSuggestAsk
```

**The lesson**, `apps/ui-learning/l02-command/`. It needs no second file: a `Command.Service` is the
service, and the guide keeps it in the file of the one component that uses it.

| Unit | What it holds | Neighbour |
|---|---|---|
| `ask-panel.ts` | the component, both Commands and their Layers, STEP 1 to 6 | `apps/ui-learning/l01-loop/ask-box.ts`; the Commands, `repos/effect/examples/ui/interrupting-commands/src/Uploads.ts`; `…NoDeps` and `Component.provide(…)`, `apps/web/features/health/health-panel.ts:33`, `:64` |
| `SendAsk`, `SuggestAsk` | what may be asked of the outside | first of its kind, searched: `Command\.Service` outside `repos` and `docs` |
| `AskStatus` | where the ask is | first of its name, searched: `askstatus\|ask-status`, any case, outside `repos` |
| `ask-panel.css` | `.ask-panel`; `[data-waiting]` on the button | `apps/ui-learning/l01-loop/ask-box.css` |
| `__tests__/ask-panel.test.ts` | nine tests | `apps/ui-learning/l01-loop/__tests__/ask-box.test.ts` |
| `__tests__/testing/ask-panel.test-fixture.ts` | four cases, each with its Layer | `apps/ui-learning/l01-loop/__tests__/testing/ask-box.test-fixture.ts` |

The app gains three lines: the alias `#testing/l02-command/*` in `package.json`, an `@import` in
`styles.css`, and `'l02-command': BrowserHost.mount(AskPanel, {}, root)` last in `main.ts`'s table.

```ts
// ask-panel.ts
export const AskStatus = UiSchema.TaggedEnum({
  Failed: { ask: Schema.String },
  Idle: {},
  Replied: { ask: Schema.String, reply: Schema.String },
  Waiting: { ask: Schema.String },
})
export type AskStatus = typeof AskStatus.Type
export const AskPanelModel = Schema.Struct({
  status: AskStatus,
  suggestion: Schema.Option(Schema.String),
  text: Schema.String,
})
export const AskPanelMessage = UiSchema.TaggedEnum({
  CompletedSuggestAsk: { suggestion: Schema.Option(Schema.String) },
  FailedSendAsk: { ask: Schema.String },
  SubmittedAsk: {},
  SucceededSendAsk: { ask: Schema.String, reply: Schema.String },
  UpdatedText: { text: Schema.String },
})

const isBlank: (text: string) => boolean
// read by the guard and by [data-waiting]
const isWaiting = (status: AskStatus) =>
  Match.valueTags(status, {
    Failed: () => false,
    Idle: () => false,
    Replied: () => false,
    Waiting: () => true,
  })

class AskFailedError extends Data.TaggedError('AskFailedError') {}
// 2 s, then a reply; an ask holding "fail" gets none
const askAssistant: (ask: string) => Effect.Effect<string, AskFailedError>

export class SendAsk extends Command.Service<SendAsk>()(
  '@app-template/apps/ui-learning/l02-command/SendAsk',
  { args: { ask: Schema.String }, success: AskPanelMessage },
) {
  static readonly layer = this.toLayer(({ ask }) =>
    askAssistant(ask).pipe(
      Effect.map((reply) => AskPanelMessage.SucceededSendAsk({ ask, reply })),
      Effect.catchTag('AskFailedError', () =>
        Effect.succeed(AskPanelMessage.FailedSendAsk({ ask })),
      ),
    ),
  )
}
export class SuggestAsk extends Command.Service<SuggestAsk>()(
  '@app-template/apps/ui-learning/l02-command/SuggestAsk',
  { args: { text: Schema.String }, mode: 'switch', success: AskPanelMessage },
) { static readonly layer } // the first of three made-up asks that starts so; a shorter text is slower

export const AskPanelNoDeps = Html.component({
  message: AskPanelMessage,
  model: AskPanelModel,
  name: 'AskPanel',
  restore, // Waiting is saved as Failed, the other three as they are, by Match.valueTags
}).make({ init, update, view })
export const AskPanelLayer = Layer.mergeAll(SendAsk.layer, SuggestAsk.layer)
export const AskPanel = Component.provide(AskPanelNoDeps, AskPanelLayer)

// update, whole
CompletedSuggestAsk: ($, { suggestion }) => $.evolve({ suggestion }),
FailedSendAsk: ($, { ask }) => $.evolve({ status: AskStatus.Failed({ ask }) }),
SubmittedAsk: ($) => {
  const ask = Str.trim($.model.text)
  return isBlank(ask) || isWaiting($.model.status)
    ? $.model
    : $.set({ status: AskStatus.Waiting({ ask }), suggestion: Option.none(), text: '' }).run(
        SendAsk.make({ ask }),
        Command.interrupt(SuggestAsk),
      )
},
SucceededSendAsk: ($, { ask, reply }) => $.evolve({ status: AskStatus.Replied({ ask, reply }) }),
UpdatedText: ($, { text }) =>
  $.evolve({ suggestion: Option.none(), text }).run(
    isBlank(text) ? Command.interrupt(SuggestAsk) : SuggestAsk.make({ text }),
  ),
```

The view, `isWaiting` and `restore` each choose by `Match.valueTags`, so a fifth status does not
compile until each has a row for it. It is the form `effect-module-for-the-shape` names and
`health-panel.ts` uses; the union's own `AskStatus.match`, which the guide writes, does the same.

What each added thing is for:

- `AskStatus`, one union: without it `isLoading`, `error` and `reply` are three fields that can
  contradict each other. It is exported for the tests, which build its values.
- `isWaiting`: the guard, and `[data-waiting]`, which shows the guard on the button. Without the guard
  a second ask leaves while the first waits, and the first reply ends the wait for the second.
- `ask` in both results: without it `update` needs a branch for a result while nothing waits.
- `FailedSendAsk`: without it an ask with no reply waits for good.
- `SuggestAsk`: the lesson's only place for `switch`. Without it the lesson has no race.
- `suggestion` cleared by each keystroke: without it "What is a Command?" stays under "zzz".
- `Command.interrupt(SuggestAsk)` on an ask and on an empty box: without it a suggestion for the old
  text appears after the ask, and an emptied box gets the first suggestion of the list.
- `restore`: `Decisions:` 5. `AskPanelLayer`: read by `AskPanel` and by the case `empty`.

What each step says, beside the code:

| Step | ⚛️ replaces | 🔬 `ui/` source | ⚠️ trap |
|---|---|---|---|
| 1 the Model | `isLoading`, `error`, `data` | `UiSchema.ts › TaggedEnum` | `h.isRunning(SendAsk)` knows too, but only the view can ask it (`View.ts › isRunning`), so the guard needs the Model |
| 2 its messages | the lines after `await` | none | a result is a fact, `SucceededSendAsk`, never an order |
| 3 `SendAsk` | an `async` handler | `Command.ts › Service` | the two below |
| 4 `SuggestAsk` | the `ignore` flag of an effect | `Command.ts › Mode`; `internal/commandRun.ts › issue` | with no `mode` a Command is `concurrent`: every run goes on and delivers; and the one below |
| 5 the component | `useState` beside `useEffect` | `Component.ts › run` | no mode ignores a new run, so the guard is ours |
| 6 its Layer | a client imported by the module | `Component.ts › provide` | a save now reloads the page |

- Step 2 qualifies the word once, as L1's does: these are `effect/ui`'s messages to `update`, not what
  a user says in a chat.
- ⚠️ Step 3: the guide settles a failure by `Effect.match`; `catchTag` names the one it settles, so an
  error added later does not compile, where `match` would turn it into `FailedSendAsk` unseen.
- ⚠️ Step 3: the compiler stops only a typed failure. A defect, a `throw` in the body, takes the whole
  panel off the page, where a React handler's rejection leaves it. L3's `fallback` is the answer.
- ⚠️ Step 4: these suggestions are made up in the page to show a race. From a server they are a query
  with `debounce` (L12), never a Command: what is fetched does not go in the Model
  (`repos/effect/ai-docs/src/90_ui/04_data/LLMS.md`).

Explained where he first meets it, two lines at most each:

- Step 1, `Schema.Option`: a value or its absence as one type, `Option.some('…')` or `Option.none()`.
  It is read by `Option.match`, so the empty side cannot be forgotten.
- Step 3, `Effect<string, AskFailedError>`: a description of work that has not started, unlike a
  Promise. Its second type says how it can fail.
- Step 3, `Command.Service<SendAsk>()(…)`: the first call gives the class its own type, which
  TypeScript cannot infer; the second takes its key and options. `this.toLayer` attaches the work.
- Step 3, `Layer`: `SendAsk` is a name for work, and a Layer is the recipe that does it. The page gets
  the real recipe, a test gives its own.

The 🧪 lines, each run, with the only test that failed:

| Change | Fails | On the page |
|---|---|---|
| delete `\|\| isWaiting($.model.status)` | refuses a second ask while one waits | ask "Hi", then "again" a second later: "A reply to "Hi"" ends the wait for "again" |
| delete `mode: 'switch'` | keeps the suggestion for the newest text, whichever ends last | type "H", then "What is a C" within a second: it ends on "How does a Layer work?" |
| delete `Command.interrupt(SuggestAsk)` in `SubmittedAsk` | drops the suggestion still on its way once the user asks | type "What" and ask at once: the suggestion shows while the ask waits |
| in `UpdatedText`, delete `suggestion: Option.none()` | takes the old suggestion away once the text changes | type "What", wait, type "zzz": the old suggestion stays a moment |
| in `UpdatedText`, always run `SuggestAsk.make({ text })` | suggests nothing for an empty box | type, then empty the box: "How does a Layer work?" shows |
| `FailedSendAsk` returns `$.model` | says that no reply came once the ask fails | "please fail" waits for good |
| delete `restore` | saves an ask that waits as one with no reply | save, ask, then save again within 2 s: it waits for good and refuses every ask. After the undo, reload in the browser |

In the devtools each Command is a row under its full key, `started` then `ended`. A suggestion cut by
the next one reads `interrupted (switch)`, one cut by the ask reads `interrupted`. The *Commands*
filter hides most messages.

States: idle, waiting, replied, failed; a suggestion or none. A partial reply does not exist: a
`SendAsk` run delivers one message.

Examples:

- Given "Hi" in the box, when the user submits, then the ask waits and one `SendAsk` for "Hi" is
  pending. · `Story`; the test then resolves it, as a story may not end with work pending
- Given "first" waiting and "second" typed, when the user submits, then `update` returns the same
  Model and nothing is pending. · `Story`
- Given the empty panel and "Hi" typed, when the user clicks Ask, then it waits, and 2 s later the
  reply is on the screen. · `HtmlPlay`, `TestClock`, the real Layers
- Given an assistant that fails, when the user has asked, then the screen says no reply came. ·
  `HtmlPlay` over the case `failed`, whose Layer is `SendAsk.toLayer(…)`
- Given the empty panel, when the user types "H" and then "What is a C", then after 2 s the suggestion
  is "What is a Command?". · `HtmlPlay`, `TestClock`
- Given a suggestion on its way, when the user asks, then it never shows. · `HtmlPlay`, `TestClock`
- Given a suggestion for "What", when the text becomes "zzz", then the suggestion is gone at once. ·
  `Story`
- Given "What" typed, when the box is emptied, then no suggestion comes. · `HtmlPlay`, `TestClock`
- Given an ask waiting, when the page is saved, then the saved status is `Failed` with that ask, the
  typed text kept. · `AskPanelNoDeps.definition.restore`, as the library tests its own
  (`repos/effect/packages/effect/test/ui/html/Logic.test.ts:152`)

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l02-command    # 9 passed
make ui-learning-dev                                               # open /l02-command
```

- `/l02-command`: ask "Hi"; ask again while it waits; ask "please fail"; type fast and watch the
  suggestion. Then read the *Commands* list in the devtools.
- `/__workbench/`: `AskPanel/empty`, `waiting`, `replied`, `failed`. `waiting` stays so, as its Layer
  never ends.

Your change, if `[Q:ai] 1` of L1 is a yes: a "Try again" button beside a failed ask. It takes a new
message, its row in `update`, which returns the Command, and the button. What you typed meanwhile
stays in the box. Paste this test and make it pass:

```ts
it.effect('sends a failed ask again once the user clicks Try again', () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.fromCase(AskPanelCases.empty)
    yield* play.type(box, 'please fail')
    yield* play.click(askButton)
    yield* TestClock.adjust('2 seconds')
    yield* play.type(box, 'second')

    yield* play.click(HtmlLocator.role('button', { name: 'Try again' }))

    yield* play.expect(Locator.text('Waiting for a reply to "please fail"')).toExist()
    assert.strictEqual(play.root.model()?.text, 'second')
    yield* TestClock.adjust('2 seconds')
    yield* play.expect(Locator.text('No reply to "please fail"')).toExist()
  }).pipe(Effect.provide(TestHost.layer())),
)
```

Assumed, open; strike one to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 26:` One lesson, or two? (a) One: `SendAsk` with its guard and `SuggestAsk` with its
  mode, in one component. (b) Two, the modes in a lesson of their own. (c) One, without suggestions,
  the modes only described. Pick: a, as Fit's line asks for both. Cost: about nine new ideas against
  L1's three, and a file about twice as long. If it is too much, step 4 is the cut that leaves the rest
  whole.
- `[N:ai] Assumed 27:` What becomes of an ask that a save cuts? (a) Nothing: it waits for good.
  (b) `restore` saves `Waiting` as `Failed`, a few lines and a test. (c) `restore: false`: the panel
  starts empty and his text is lost. Pick: b. He will save files while asks wait, and a page that stops
  answering would look like his mistake.

Assumed, decided:

- `[N:ai] Assumed 28:` What does an ask reach? (a) A pause and a made-up reply in the page, as the
  example's upload does. (b) P4, brought forward. Pick: a, by `behaviour-only-as-asked`: L2's question
  needs no api.
- `[N:ai] Assumed 29:` What do the tests and cases take? (a) `AskPanelNoDeps`, exported, each case with
  its own Layer. (b) `AskPanel` with its real Layers. Pick: a, by `effect-double-is-a-layer` (strict: a
  double reaches the unit through its open construction).

Questions: none of its own.

### Notes

- `[N:ai]` Seen by the Design pass and by the `shaper` after it: with both lessons in `main.ts`'s table
  a save of L1 still swaps in place, and a save of L2 reloads the page and keeps the typed text.
- `[N:ai]` Unverified by the `shaper`: the page through `make ui-learning-dev` (it ran the app's `dev`
  with the two ports set by hand); the CSS beyond two rules, the comments' text and the final line
  count, not written.
- `[N:ai]` The plan's review, Rules and Design, before the owner reads it: eight findings and
  five candidates of Design, ten findings of Rules, each applied by the `shaper` in this Shape,
  none declined. Strict:
  `restore` had no test (`behaviour-lands-with-its-failing-test`); a result did not carry its ask
  (`behaviour-only-as-asked`); "an ask waits" had two homes (`one-source-per-fact`); a choice on
  one tag of a closed union (`variation-by-a-closed-key-is-a-total-table`); a false "No
  `Component.provide`" (`claim-only-what-was-seen`). Shown by the Design pass in Chrome: the
  browser's own reload starts the panel empty; a stale suggestion under a retyped text; the first
  exercise lost what he typed. Left to the owner: `Decisions:` 3, Assumed 26 and 27.
- `[N:ai]` For the `implementer`'s brief, from the `shaper`: `restore` and its `Failed` value sit
  in STEP 1's comment; the suggestion's `Arr.findFirst` takes a lambda and its pause `Num.max`;
  the box's id is one constant; the first `Story` test asserts only the submit; the failed-ask
  test reads `Locator.text('No reply to "What is a Command?"')`, not the alert's whole text, or
  his "Try again" button breaks it; in the `restore` 🧪 the save that shows the trap is the
  second one, made while an ask waits. `AskPanelLayer` is the `shaper`'s addition: the component
  and the case `empty` read one merged Layer.

- `[N:ai]` Built whole as `L2.3` by the `implementer` (`opus medium`), in the worktree
  `effect-ui-L2-command`: 564 lines in four files and three lines of the app. Where it left the
  Shape: the `mode` 🧪 on the page (below); the *Commands* filter keeps each `effect/ui` message
  that issued a Command, where the Shape said it "hides most messages"; `Assumed:` the view shows
  "You asked: …" with the reply, or nothing reads `Replied.ask`; `Assumed:` the cases `failed`,
  `replied` and `waiting` take the real `SuggestAsk` Layer, so typing in the workbench behaves as on
  the page; `Assumed:` the `restore` 🧪 sits in STEP 5, on the line it deletes; `Assumed:` the
  `throw` trap names "a later lesson's `fallback`", no step id. The Rules pass tags the last two
  pairs `decided` and the first two `open`, for the owner's taste.
- `[N:ai] Reviewed to L2.3`, by Intent (`opus medium`), Rules (`opus medium`) and Hunt (`opus
  high`), 436 thousand tokens. No pass found a bug in the panel's behaviour. Each finding is fixed
  in `L2.4 (REVIEW)`, none declined: the exercise's test accepted an answer that never sends the
  ask (Hunt, shown: 10 passed), and now waits for the retried ask to end; STEP 3's own failure
  path had no test, so "says that no reply came" starts from `empty`; the trim, the suggestion
  cleared on a submit, "You asked: …" and `data-waiting` each have a test that sees them
  (`behaviour-lands-with-its-failing-test`); `restore`'s comment names Back and forward under a
  Router; STEP 3 explains `function*` with `yield*`, `yield*` on an error and `success`; the
  fixture's comment no longer says that only `empty` does real work. Hunt ran each of the seven 🧪
  as a mutation, each sentence about the page in headless Chrome, each 🔬 name at the pin, and
  the nine tests forty times: no other finding.
- `[N:ai]` The `mode` 🧪, twice reworded: the Shape's "H", then "What is a C" shows no race typed
  key by key; the build's "What is a M" needs about 110 words a minute (Intent and Hunt, by a
  probe). `L2.4` says: type "Hello", each key less than 200 ms after the last, and "How does a
  Layer work?" shows under it. The `implementer` saw it in Chrome at 120 to 190 ms a key and no
  race at 200 and 220; a slower typist does not see it.
- `[N:ai]` The blank guard has no test in L2: it is copied from L1, and Fit's Assumed 13 ("a
  copied piece brings no copied test") is the pick the build takes; the Rules pass holds it under
  `behaviour-lands-with-its-failing-test` unless the owner takes that pick.
- `[N:ai]` The budget: 575 lines after `L2.4` against 480, nothing cut. With Assumed 26: if the
  lesson is too long, STEP 4 (the suggestions and `switch`) is the cut that leaves the rest whole.
- `[N:ai]` Seen by the session: `make check` in the lab's tree at `L2.5`, exit 0, 543 unit tests
  in 86 files and 127 e2e; `bun --bun vitest run --project unit apps/ui-learning`, 17 passed in 3
  files. The page, the devtools and the workbench were seen by the `implementer` and by Hunt in
  headless Chrome, not by the session.
- `[N:ai]` Left: `apps/ui-learning/l02-command/ask-panel.ts:164` is 105 characters wide, to rewrap
  with the next edit of the file.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/l02-command/`: `ask-panel.ts`, the lesson read top to bottom as STEP 1 to 6,
  its CSS, nine tests and four workbench cases.
- The answer: the `await` goes into a Command, a value `update` returns beside the new Model; its
  result comes back as a message, and its mode says what a second run does to the first.
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l02-command` (9 passed), and
  `make ui-learning-dev`, then `/l02-command` and `/__workbench/`.

## L3 — Children

Learn step. Question: how do a list and its rows talk, and who owns a value?

Reference: `repos/effect/examples/ui/counters`, run as is from a copy outside the repository (P2),
from this worktree's root:

```sh
mkdir -p ~/effect-ui-examples
cp -R repos/effect/examples/ui/counters repos/effect/examples/ui/tsconfig.base.json ~/effect-ui-examples/
cd ~/effect-ui-examples/counters
sed -i '' 's/"workspace:[^"]*"/"4.2.1"/' package.json
bun install
bunx --bun vitest run    # 1 passed
bun --bun vite           # count, remove the middle row: the others keep their counts
```

This copy has no devtools, so it needs no `@effect/platform-node`. Read next:
`repos/effect/ai-docs/src/90_ui/02_composition/10_children.ts`, then
`05_state/10_who-owns-the-state.ts`, its table and `PinToggle`.

Budget: reference (127 lines, `src/Counter.ts` and `src/Counters.ts`) + 460 lines of ours, comments
counted. The `shaper`'s copy came to 391 with the comments of STEP 8 and three 🧪 lines still to
write: row 114, list 97, CSS 46, tests 116, cases 18.

### Shape

Drafted by one `shaper` and revised by another on its Rules and Design passes, in a temp copy at
4.2.1: type-checked, linted, formatted, tested, each 🧪 made and undone, the page driven in headless
Chrome. Built before the owner settles it, on his word to build ahead: each line that waits for him
names the pick the build takes meanwhile.

Already there:

- The app, `/<folder>` for each lesson, the tree's ports, the workbench (L1).
- `Schema.Option` in a Model (L2). Nothing else of L2 is needed: no Command, no Layer.
- One child in the project, `HealthPanel` with a `fallback` (`apps/web/app/web-page.ts:23`). No
  `events`, `onEmit` or keyed child, searched: `onEmit|events:|\.key\(` in `apps` and `packages`.

Decisions:

1. L3 stands on five picks of Fit he has not answered: Assumed 12 c, 13 b, 19 b, 22 a and 23 b. By
   23
   the page ranks its elements: the chats' titles lead, each row's Rename supports them, Delete and
   "Discard all drafts" stay quiet. Another answer to 23 changes only the CSS.
2. `comment-says-why` is bent as in L1; its end is Fit's `[Q:ai] 3`.
3. `ChatRow` throws on purpose, in `update`. `error-channel-holds-what-callers-settle` asks (form)
   for a defect raised, not thrown; `update` returns no Effect, so a throw is the only way. Cost:
   the lesson ships a bug, marked as one (Assumed 31).
4. **A save swaps in place while the rows keep their keys and the elements around them**, in both
   files: a draft open in another row stays. A save that adds an element beside the list or the
   button, turns `h.ul` into `h.ol`, or changes a row's key reloads the page
   (`ui/html/internal/hotOn.ts › reuses`). A draft survives that reload unless its row's key
   changed.
   A save made while a row is broken reloads too, and brings that row back.
5. No unit is first of its kind. No data model, deployed contract or case never deferred.
6. Open: Assumed 31 and 32. Decided: 30 and 33 to 38.

```text
ChatList  owns the titles ──props { title }─────────────▶ ChatRow  owns its draft
          ◀─RequestedRenameChat { id, title }─ onEmit ◀── RequestedRename { title }

rename "Layers" to "please fail" ─▶ update throws ─▶ that row's fallback, the others stay
"Discard all drafts" ─▶ generation + 1 ─▶ every key is new ─▶ every row starts again
```

**The lesson**, `apps/ui-learning/l03-children/`:

| Unit | What it holds | Neighbour |
|---|---|---|
| `chat-row.ts` | the row, STEP 1 to 4, and the lesson's header | `apps/ui-learning/l01-loop/ask-box.ts`; its events, `PinToggle` in `G/05_state/10_who-owns-the-state.ts` |
| `chat-list.ts` | the list, STEP 5 to 8 | `repos/effect/examples/ui/counters/src/Counters.ts`; the child call, `G/02_composition/10_children.ts` |
| `chat-row.css`, `chat-list.css` | `.chat-row`, `[data-quiet]` on Delete; `.chat-list`, `.chat-list__broken` | `apps/ui-learning/l01-loop/ask-box.css` |
| `__tests__/chat-row.test.ts` | three `Story` tests | `apps/ui-learning/l01-loop/__tests__/ask-box.test.ts`; `.emitted(…)`, `G/10_testing/10_story.ts` |
| `__tests__/chat-list.test.ts` | six `HtmlPlay` tests | the same; `repos/effect/examples/ui/counters/src/Counters.play.test.ts` |
| `__tests__/testing/chat-row.test-fixture.ts` | `renaming`, `resting` | `apps/ui-learning/l01-loop/__tests__/testing/ask-box.test-fixture.ts` |
| `__tests__/testing/chat-list.test-fixture.ts` | `loaded: {}`, the list as `init` opens it | the same, its `empty: {}` |

The app gains the alias `#testing/l03-children/*` in `package.json`, two `@import`s in `styles.css`,
and `'l03-children': BrowserHost.mount(ChatList, {}, root)` last in `main.ts`'s table.

```ts
// chat-row.ts
export const ChatRowModel = Schema.Struct({ draft: Schema.Option(Schema.String) })
export const ChatRowMessage = UiSchema.TaggedEnum({
  ClickedDelete: {},
  ClickedRename: {},
  SubmittedDraft: {},
  UpdatedDraft: { text: Schema.String },
})
export const ChatRowEvents = UiSchema.TaggedEnum({
  RequestedDelete: {},
  RequestedRename: { title: Schema.String },
})
export const ChatRow = Html.component({
  events: ChatRowEvents,
  message: ChatRowMessage,
  model: ChatRowModel,
  name: 'ChatRow',
  props: Schema.Struct({ title: Schema.String }),
}).make({ init, update, view })

// update, the row's half
ClickedDelete: ($) => $.emit(ChatRowEvents.RequestedDelete()),
ClickedRename: ($) => $.set({ draft: Option.some($.props.title) }),
SubmittedDraft: ($) =>
  Option.match($.model.draft, {
    onNone: () => $.model,
    onSome: (title) => {
      if (Str.includes(title, 'fail')) throw new Error('This row breaks on purpose')
      return $.set({ draft: Option.none() }).emit(ChatRowEvents.RequestedRename({ title }))
    },
  }),
UpdatedDraft: ($, { text }) => $.evolve({ draft: Option.some(text) }),

// chat-list.ts
export const ChatListModel = Schema.Struct({
  chats: Schema.Array(Schema.Struct({ id: Schema.String, title: Schema.String })),
  generation: Schema.Number,
})
export const ChatListMessage = UiSchema.TaggedEnum({
  ClickedDiscardAll: {},
  RequestedDeleteChat: { id: Schema.String },
  RequestedRenameChat: { id: Schema.String, title: Schema.String },
})

// update, the owner's half: a title another chat has is refused
ClickedDiscardAll: ($) => $.evolve({ generation: (generation) => generation + 1 }),
RequestedDeleteChat: ($, { id }) =>
  $.evolve({ chats: (chats) => Arr.filter(chats, (chat) => chat.id !== id) }),
RequestedRenameChat: ($, { id, title }) =>
  Arr.some($.model.chats, (chat) => chat.id !== id && chat.title === title)
    ? $.model
    : $.evolve({
        chats: (chats) =>
          Arr.map(chats, (chat) => (chat.id === id ? UiStruct.evolve(chat, { title }) : chat)),
      }),

// view, the heart of the lesson
Arr.map(model.chats, ({ id, title }) =>
  ChatRow(h, {
    fallback: () =>
      h.li
        .class('chat-list__broken')
        .attr('role', 'alert')
        .children(`"${title}" broke. Discard all drafts to bring it back.`),
    key: `${id}:${model.generation}`,
    onEmit: {
      RequestedDelete: () => ChatListMessage.RequestedDeleteChat({ id }),
      RequestedRename: (event) =>
        ChatListMessage.RequestedRenameChat({ id, title: event.title }),
    },
    props: { title },
  }),
)
```

What each added thing is for:

- `draft` as an `Option`: without it nothing says whether the row is being renamed.
- `SubmittedDraft` carries nothing, as L1's `SubmittedAsk`: `update` reads the draft from the Model.
  With the title in it, a submit sent before the view ran again took the title last drawn and lost
  the typed one (Assumed 38). Its `onNone` side is a second submit in that same moment.
- The refusal of a taken title: without it nothing shows why the list, and not the row, owns the
  title.
- Delete: without it no row ever changes place, and a wrong key shows nowhere. It sits in the row,
  where the reference keeps "Remove" in the parent: the row is then all there is to key, and a
  second
  event goes up.
- `generation`: without it no draft can be dropped from outside, and a broken row never comes back.
- `fallback`: without it a broken row leaves a blank, and its tests fail as unhandled.
- The throw on "fail": without it no row can be broken by hand.
- An `aria-label` with the chat's title on each of a row's buttons and its box: without it three
  buttons are all "Rename", for a screen reader and for a test.

What each step says, beside the code:

| Step | ⚛️ replaces | 🔬 `ui/` source | ⚠️ trap |
|---|---|---|---|
| 1 the row's Model | state kept in the row, not lifted | none | no copy of the title, as in `useState(props.title)`: once the list refuses a title, the row would show the refused one while the list still holds the old one |
| 2 the row's messages | none | none | only the row sends them; the list can't |
| 3 its events | the callback props `onRename`, `onDelete` | none | `Requested…`, as the list may refuse |
| 4 the row | a stale closure: `$.props` in `update` and `h.props` in the view both hold the props of now | `internal/kernel.ts › deliver`, `› applied` | none |
| 5 the list's Model | state lifted to the parent | none | none |
| 6 the list's messages | none | none | the row does not know its id; the list adds it in `onEmit` |
| 7 the owner decides | `setChats((chats) => …)`; `key={generation}` to reset a component | `UiStruct.ts › applyFields` | the list can't send a row an `effect/ui` message or read its draft, so it starts the rows again |
| 8 the rows | `<ChatRow key … />` inside an error boundary | `internal/kernel.ts › pairs`, `› fail`, `› applied`; `internal/equal.ts › propsEqual` | the three below |

- STEP 2 qualifies the word once, as L1's does: these are `effect/ui`'s messages to the row's
  `update`, not what a user says in a chat. STEP 6 writes "`effect/ui`'s messages to the list's
  `update`".
- STEP 7 explains its new form: a function in place of a field's value gets the old value and
  returns
  the new one. `UiStruct.evolve` does for one chat what `$.evolve` does for the Model.
- STEP 8, on the boundary: React's catches an error of a render, a `useReducer` reducer's included,
  and misses an event handler's. Here a throw in the row's `update`, in its handler or in its view
  ends that row alone.
- ⚠️ STEP 8: `onEmit` is the list's code. A throw there, or in the list's own `update`, ends the
  list,
  which here is the whole page.
- ⚠️ STEP 8: a `fallback` stays until the key changes.
- ⚠️ STEP 8: without `onEmit` the list still compiles and hears nothing.
- STEP 8, ⚡: `onEmit` is a new object on every run, and no `useCallback` is needed, as a row runs
  again only when its props differ by value. Views counted on the page: a keystroke, that row alone;
  a rename, the list and that row, once each; a refused rename, that row; a delete, the list alone.

The 🧪 lines, each run, with every test that failed:

| Change | Fails | On the page |
|---|---|---|
| STEP 4: `Option.some('')` in place of the title | opens the draft on the chat's title | the box opens empty |
| STEP 4: delete `.emit(…)` | closes the draft and asks for its title; shows the new title once a row is renamed | the old title comes back |
| STEP 7: return the `$.evolve(…)` alone | keeps the title when another chat has the new one | two chats named "Layers"; they stay so after the undo, until a reload in the browser |
| STEP 8: delete `fallback` | shows a broken row's fallback and keeps the others; brings a broken row back once the drafts are discarded | the row leaves a blank |
| STEP 8: the index in place of `id` in the key | keeps a draft with its chat once the row above goes | the save reloads the page and closes the drafts; then rename "Commands", type "Work", delete "Models": "Work" is now the draft of "Layers" |
| STEP 8: drop `:${model.generation}` | closes every draft once they are discarded; brings a broken row back once the drafts are discarded | the save reloads the page and closes the drafts; then open one and discard: it stays open |

In the devtools: each row is an instance of its own, `ChatRow[c1:0]` under `ChatList`. A rename
reads
`SubmittedDraft` on the row, then `RequestedRenameChat` on the list. A broken row reads
`Failed update`, then `Unmounted`.

States: resting, renaming, broken. A list with no chats is an empty list, with no text of its own. A
refused rename says nothing: the old title comes back. After a click on Rename the box does not take
the focus; L6 teaches that.

Examples:

- Given a resting row titled "Models", when the user clicks Rename, then the draft is "Models". ·
  `Story`
- Given the draft "Schemas", when the user submits, then the draft is closed and the row asks for
  the
  title "Schemas". · `Story`, `.emitted(…)`
- Given a row with no draft, when a submit comes, then `update` returns the same Model object and
  asks for nothing. · `Story`
- Given three chats, when the user renames "Models" to "Schemas", then the row reads "Schemas". ·
  `HtmlPlay`
- Given a chat titled "Layers", when the user renames "Models" to "Layers", then the row still reads
  "Models". · `HtmlPlay`
- Given a draft open on "Commands", when the user deletes "Models", the row above, then "Models" is
  gone and the draft is still on "Commands". · `HtmlPlay`
- Given a draft open on "Commands", when the user discards all drafts, then the row reads "Commands"
  again. · `HtmlPlay`
- Given three chats, when renaming "Models" breaks its row, then an alert says so in its place and
  "Commands" is still there. · `HtmlPlay`
- Given a broken row, when the user discards all drafts, then the row reads "Models" again. ·
  `HtmlPlay`

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l03-children    # 9 passed
make ui-learning-dev                                                 # open /l03-children
```

- `/l03-children`: rename a chat; give it another chat's title; open two drafts and delete the row
  above one; rename a chat to "please fail", then discard all drafts. Then find `SubmittedDraft` and
  `RequestedRenameChat` in the devtools.
- `/__workbench/`: `ChatList/loaded`, `ChatRow/renaming`, `ChatRow/resting`.

Your change, if `[Q:ai] 1` of L1 is a yes: a blank title is refused. Paste this test into
`chat-list.test.ts`, decide which of the two components should refuse, and make it pass with one
condition:

```ts
it.effect('keeps the title when the new one is blank', () =>
  Effect.gen(function* () {
    const play = yield* renameModels('   ')

    yield* play.expect(HtmlLocator.role('button', { name: 'Rename Models' })).toExist()
  }).pipe(Effect.provide(TestHost.layer())),
)
```

Either place passes. The list is the better one: it owns the title, so no other caller gets past it.

Assumed, open; strike one to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 31:` How does a row break? (a) A throw in `update` for a title holding "fail", as
  L2's refused ask. (b) A throw in a handler of the row, the one place where a React boundary would
  miss it. Cost: a handler that does work, which L1 teaches against. (c) A throw in the view, as in
  React. (d) A real bug, met by odd data. Cost: odd data in `init`, and nothing he does by hand.
  Pick:
  a. He breaks the row by typing, in the place where the row's logic is. Cost: code that no product
  would hold, and the difference from React is only told, not shown.
- `[N:ai] Assumed 32:` Does the list delete chats, beyond Fit's rename and failed row? (a) No; keys
  are only described. Cost: no test tells an id from an index, though the lesson is to show keyed
  rows
  (`research/lessons.md`). (b) Yes: one event, one message, one button, about 15 lines. (c) Rows
  reordered instead: the same proof, with an order to keep. Pick: b, the reference's own way to move
  a
  row. `behaviour-only-as-asked` wants your word for it, as Fit does not name it.

Assumed, decided:

- `[N:ai] Assumed 30:` One file or two? (a) One, both components read top to bottom. (b) Two,
  `chat-row.ts` then `chat-list.ts`, the steps numbered through. Pick: b, by
  `name-carries-its-role`:
  a file is named for the one name it exports. Cost: he changes file once, after STEP 4.
- `[N:ai] Assumed 33:` What does the list refuse? (a) A taken title, silently; a blank one is his
  change. (b) Both, with a text on the page. Pick: a, by `behaviour-only-as-asked`. Cost: until his
  change a chat can have a blank title.
- `[N:ai] Assumed 34:` What resets a row? (a) One button for all, by key. (b) A Cancel in each row.
  Pick: a, as `research/lessons.md` asks for a reset by key. Cost: one draft can't be dropped alone.
- `[N:ai] Assumed 35:` Where is the row's `emit` tested? (a) Through the list alone. (b) In a
  `Story`
  of the row, by `.emitted(…)`, and the list's test keeps what the list adds. Pick: b, by
  `rule-tested-once-at-its-lowest-unit`. Cost: deleting `.emit(…)` fails two tests, as the list's
  runs
  over the real row.
- `[N:ai] Assumed 36:` Does the list hear of a broken row, by `onFailure`? (a) No. (b) Yes. Pick: a,
  by `behaviour-only-as-asked`: nothing would use it.
- `[N:ai] Assumed 37:` Does the box take the focus? (a) No, L6 teaches it. (b) Yes, by
  `HtmlCommand.focus`. Pick: a, by `behaviour-only-as-asked`. Cost: one more click for each rename.
- `[N:ai] Assumed 38:` What does a submit carry? (a) The title the view last drew. (b) Nothing;
  `update` reads the draft. Pick: b, as `SubmittedAsk` in `apps/ui-learning/l01-loop/ask-box.ts` and
  `SubmittedDraft` in `G/05_state/20_resetting-a-draft.ts` do. Cost: an `onNone` side and its test.

Questions: none of its own.

### Notes

- `[N:ai]` The plan's review, Rules and Design, before the owner reads it: each finding applied by a
  `shaper` in this Shape, but one option of the Rules pass (the list's rename by `childEmit`) not
  taken. Strict: a false sentence on a copied title, and two on React's boundary
  (`claim-only-what-was-seen`); the three chats written twice (`one-source-per-fact`). Shown by the
  Design pass in Chrome: a throw in `onEmit` empties the page, more saves reload than the draft
  said,
  and a submit lost a title typed in the same moment. Left to the owner: Assumed 31 and 32.
- `[N:ai]` Seen by the `shaper` in a temp copy of the tree at `578ab8e69a`, before the last
  comments:
  `make typecheck`, `bun lint apps/ui-learning` and `bun fmt --check` clean; the lesson 9 passed,
  `make
  test-unit` 543 passed; each 🧪 made and undone; his test failed before the change and passed with
  it
  in the list and, separately, in the row. In headless Chrome, over the app's `dev` script on ports
  of
  its own: every sentence above about the page, the hot edits and the workbench's cases. In React
  19.3.1 a boundary caught a reducer's throw and not a click handler's.
- `[N:ai]` Seen by the first draft's run only, on the same names: what the devtools list, the
  reference's commands, and both files swapping in place beside a lesson that has a Layer.
- `[N:ai]` Unverified: L3 beside the built L2, whose tree was not read; `make ui-learning-dev`
  itself;
  `make check` whole and the e2e run; another browser, a screen reader, the devtools' time travel on
  this lesson; the final line count.
- `[N:ai]` For the `implementer`'s brief, from the `shaper`: `init` holds `c1` Models, `c2`
  Commands,
  `c3` Layers and `generation: 0`, and the case `loaded: {}` reads it. `chat-list.test.ts` has one
  function, `renameModels(title)`, which his pasted test needs; every locator is written in its
  case.
  The delete test also asserts that "Rename Models" is gone, or it passes when nothing is deleted.
  The
  broken row coming back is a test of its own (`case-reads-whole`). Removing the whole `onEmit`
  fails
  two tests, and removing `key` fails the list's six: ⚠️ facts, not 🧪 lines. If the built L2 does
  not
  explain `Option.match`, one line on it goes in STEP 4. The header names both files in reading
  order
  and does not copy L1's legend of the markers.
- `[N:ai]` Built whole as `L3.2` by an `implementer` (`opus medium`) in the worktree
  `effect-ui-L3-L6-lessons`, one commit: 499 lines in eight files and five lines of the app. Where
  it left the Shape, each seen on the page: a save while a row is broken reloads only when the
  saved file is `chat-row.ts`, and a save of `chat-list.ts` swaps in place and leaves the row
  broken; a missing `fallback` leaves no blank, the row goes and the rows below close up;
  `SubmittedDraft` carries nothing because a copy would be the one last drawn, and no typed title
  was seen lost (two submits sent by script in one moment reach the second-submit branch, two
  quick Enter presses do not). The Shape's sentences on these three are corrected by this line.
  `Assumed:` an open draft shows Save alone, with the labels "Save …" and "New title of …";
  `Assumed:` "Discard all drafts" is quiet by `.chat-list > button`, Delete by `data-quiet`; the
  Rules pass tags the first `decided` and the second `open`, for the owner's taste.
- `[N:ai] Reviewed to L3.2`, by Intent (`opus medium`), Rules (`opus medium`) and Hunt (`opus
  high`). 26 findings and notes, none declined, none dropped (a fourth reader, `opus medium`,
  matched each to its end and read each fix in the code at `L3.3`). Fixed in `L3.3 (REVIEW)`: no
  test saw the box's `.value(draft)`, the delete and the discard tests passed for a wrong `update`
  (three tests now see them, 11 in all); a double click on Save deleted the chat, as Delete moved
  under the pointer (the form now keeps the row's width; seen in headless Chrome at 756 and 420
  px); a long title widened the page; the sentence "All it can do to the drafts is start the rows
  again" was false and now names `onPropsChange`; `chat.id !== id &&` in `RequestedRenameChat`
  had no effect and is gone, so the Shape's snippet of it no longer matches the code; a missing
  `key` and the focus lost after Rename and Save each have a ⚠️ line; "Discard all drafts" is one
  constant. Removing `key` now fails the list's seven tests, not six.
- `[D:ai]` A double click on Delete deletes two chats, as the next row moves up under the pointer
  (Hunt, shown in headless Chrome; not rerun after `L3.3`). Options: (a) leave it, as a plain React
  list does, the second chat back on a browser reload; (b) one ⚠️ line in STEP 8, "the key keeps
  the drafts right, not the pointer"; (c) a confirm or an undo, which is a new message, a new
  state and tests, beyond the lesson's question. Recommendation: b. Add the line?
- `[N:ai]` The budget: 538 lines after `L3.3` against 460, nothing cut; the build did not stop to
  ask, as the five lessons were ordered ahead. The owner's word takes the overrun or names a cut.
- `[N:ai]` Seen by the session: `make check` in the lab's tree at `L3+L4+L5.4`, exit 0, 563 unit
  tests in 90 files and 127 e2e; `bun --bun vitest run --project unit apps/ui-learning`, 37 passed
  in 7 files. The page, the devtools and the workbench were seen by the `implementer` and by Hunt
  in headless Chrome, not by the session; no other browser and no screen reader was run.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/l03-children/`: `chat-row.ts`, then `chat-list.ts`, read as STEP 1 to 8, their
  CSS, eleven tests and the workbench cases.
- The answer: a child is a component with its own Model, mounted by `key`; the parent gives it
  props and hears it through `onEmit`; a row that throws falls back alone, and a changed key
  starts a row again.
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l03-children` (11 passed), and
  `make ui-learning-dev`, then `/l03-children` and `/__workbench/`.

## L4 — Pieces without state

Learn step. Question: when is a piece not a component, and how is it styled?

Reference: `repos/effect/ai-docs/src/90_ui/01_basics/60_view-functions.ts`. No example app is about
this, so the guide's file runs inside L1's copy of `counter` (P2). From this worktree's root:

```sh
cp repos/effect/ai-docs/src/90_ui/01_basics/60_view-functions.ts ~/effect-ui-examples/counter/src/ViewFunctions.ts
cd ~/effect-ui-examples/counter
sed 's/Counter/ProfileForm/; s#./Counter.ts#./ViewFunctions.ts#' src/main.ts > src/profile.ts
sed 's#/src/main.ts#/src/profile.ts#' index.html > profile.html
bun --bun vite           # open /profile.html
```

It has no styles for `.card`. Look at the elements: the class `wide` sits on the inner `.control`,
inside `.frame`.

Read next: `repos/effect/examples/ui/auth/src/pages/HomePage.ts`, whose `FeatureCard` is such a
piece.

Budget: reference (77 lines) + 330 lines of ours, comments counted. The code alone came to 197:
component 65, CSS 66, tests 57, cases 9. The comments are still to write.

### Shape

Drafted by the `shaper` and revised on its Rules and Design passes. Rebuilt in a temp copy at 4.2.1:
type-checked, linted, tested, each 🧪 made and undone, the page driven in headless Chrome.

Already there:

- The app, `/<folder>` for each lesson, the tree's ports, the workbench (L1).
- L1's text box with `UpdatedText` and its blank check. L4 copies them under a new name.
- No view function and no CSS variable in `apps` or `packages`, searched: `Html\.H<`,
  `View\.Children`, `:root`, `var(--`. Elsewhere outside `repos` and `docs`, `var(--` is only in the
  pictures of `.misc/readme/` and their script.

Decisions:

1. L4 stands on four picks of Fit he has not answered: Assumed 12 c (`/l04-view-functions`), 13 b (a
   copy takes its own name and class), 19 b (sources as `file › name`) and 23 b (the screen's
   ranking). Its Model has no missing value, so 22 does not touch it.
2. Rules it bends, each as Fit's `Decisions:` 2 says:
   - `comment-says-why` (form). Cost: a comment that only repeats the code is not caught here. Its
     end is Fit's `[Q:ai] 3`.
   - `one-concept-one-form` (form), by the copied text box and blank check. Cost: a fix made in L1's
     is not in L4's.
3. Not bent, but near `one-source-per-fact` (strict): `MessageAuthor` has the name and the two
   values of `application/core/chat/domain/message/message.model.ts:10`. The app imports no
   workspace, and this one is the lesson's own fact, as P4's rule is in Fit. Cost: it may drift from
   the product's.
4. A piece's name is a noun in CapitalCase, `Card`, where `verb-marks-the-kind-of-work` (form) asks
   for a verb. The guide prescribes it, and the rule lets a library's own naming stand.
5. `Field` destructures its options, where the guide writes `options.label`:
   `parameters-readable-at-the-call` (form) asks for it, and it reads like React props. A `children`
   left out is then also refused by `bun lint`.
6. First of its kind: the three pieces, and the tokens in `styles.css`. No data model, deployed
   contract or case never deferred.
7. **A save swaps the lesson in place**, as in L1. `DraftPreview` has no Layer, so the page keeps
   the typed text. An edit inside a piece does the same.
8. Open: Assumed 41 and 42. Decided: 40, 43 and 44.

```text
DraftPreview.view ─calls─▶ Card(h)                   ─▶ a builder: the caller goes on with the chain
                    ─calls─▶ Field(h, { children })    ─▶ the caller's children inside
                    ─calls─▶ MessageBubble(h, author)  ─▶ a builder: the chain lands inside the frame
                                all of it one tree of one component ─diff─▶ DOM
```

**The lesson**, `apps/ui-learning/l04-view-functions/`. Its code needs only L1; it is read after L2,
as STEP 2 speaks of a service a child needs.

| Unit | What it holds | Neighbour |
|---|---|---|
| `draft-preview.ts` | three pieces, then the component that calls them, STEP 1 to 5 | `apps/ui-learning/l01-loop/ask-box.ts:63` |
| `Card`, `Field`, `MessageBubble`, unexported | markup as functions of `h` | first of its kind, searched: `Html\.H<` in `apps` and `packages`; the library's, `60_view-functions.ts:21`, `:30`, `:42` |
| `draft-preview.css` | the pieces' rules, then the callers' classes | `apps/ui-learning/l01-loop/ask-box.css:1` |
| `:root` in `styles.css` | seven tokens: six colours and a radius | first of its kind, searched: `:root`, `var(--` in `apps` and `packages` |
| `__tests__/draft-preview.test.ts` | five tests | `apps/ui-learning/l01-loop/__tests__/ask-box.test.ts:9` |
| `__tests__/testing/draft-preview.test-fixture.ts` | three cases: `blank`, `empty`, `typed` | `apps/ui-learning/l01-loop/__tests__/testing/ask-box.test-fixture.ts:13` |

`Field` departs from the guide's: the label's text sits in a `span`, because a bare text cannot take
a class, and there is no `.control` around the children, because nothing here styles it.

The app also gains three lines: the alias `#testing/l04-view-functions/*` in `package.json`, an
`@import` in `styles.css`, and `'l04-view-functions': BrowserHost.mount(DraftPreview, {}, root)`
last in `main.ts`'s table.

```ts
// draft-preview.ts
const Card = <M>(h: Html.H<M>) => h.section.class('card')

const Field = <M, C extends View.Children<M>>(
  h: Html.H<M>,
  { children, label }: { readonly children: C; readonly label: string },
) => h.label.class('field').children(h.span.class('field__label').children(label), children)

type MessageAuthor = 'assistant' | 'user'
const authorNames = { assistant: 'Assistant', user: 'You' } as const satisfies Record<
  MessageAuthor,
  string
>

const MessageBubble = <M>(h: Html.H<M>, author: MessageAuthor) =>
  h.p
    .class('message-bubble__text')
    .forward((text) =>
      h.div
        .class('message-bubble')
        .attr('data-author', author)
        .children(h.span.class('message-bubble__author').children(authorNames[author]), text),
    )

export const DraftPreviewModel = Schema.Struct({ text: Schema.String })
export const DraftPreviewMessage = UiSchema.TaggedEnum({ UpdatedText: { text: Schema.String } })
export const DraftPreview = Html.component({
  message: DraftPreviewMessage,
  model: DraftPreviewModel,
  name: 'DraftPreview',
}).make({ init, update, view })

// view, the second caller of Card and both callers of MessageBubble
Card(h)
  .class('draft-preview__chat')
  .children(
    MessageBubble(h, 'assistant').children('Hi! What would you like to know?'),
    pipe(model.text, Str.trim, Str.isEmpty)
      ? null
      : MessageBubble(h, 'user').class('draft-preview__unsent').children(model.text),
  )
```

Library constructs, under `repos/effect/packages/effect/src/ui/`: `H` in `html/Html.ts`; `Children`,
`ElementBuilder.forward` and `ContainerBuilder.children` in `View.ts`; `and`, `className`, `inside`
and `text` in `testing/Locator.ts`.

What each added thing is for:

- `Card`: a hole at the root, and the piece with two callers, one of which adds a class.
- `Field`: a hole inside. Without it nothing shows how children are passed in and typed.
- `MessageBubble`: a variant, and a caller's class that must reach an inner element. Without it a
  variant and `forward` are only described.
- `.draft-preview__unsent`: the caller's own fact, that this message is not sent yet. Without it the
  bubble has no reason to take a class.
- The seven tokens: "how is it styled?" is half the question. Without them each piece repeats its
  colours, and a later lesson's piece has nothing to share with these.
- The blank check: without it an empty box shows an empty dashed bubble under "You" (seen).
- The assistant's greeting, fixed text: the variant's second value. Without it one author stands
  alone.
- No send button: a send is L2's.

The header answers the question first, in two rows:

```text
piece      a call: no Model, runs no Command, its code cannot be split off and loaded later,
           runs with its caller's view; no row in the devtools
component  an instance: can have all three, a row in the devtools, skipped when its props are equal
```

Then two lines name what he meets elsewhere:

- The guide's file ends on a third kind, `Def.fragment`: a piece of one component's view that sends
  that component's own messages. That is L10.
- The library ships a `Field` too, `ui/kit/Field.ts`. It also wires a description and an error to
  the box, and comes in L14.

What each step says, beside the code:

| Step | ⚛️ replaces | 🔬 `ui/` source | ⚠️ trap |
|---|---|---|---|
| header | "everything is a component"; `memo`, which a component here has without asking (L18) | `ui/internal/kernel.ts › applyProps`: equal props, no run | once a piece needs one of the three, it becomes a component |
| 1 `Card` | `className`, `children` and `...rest`. JSX needs no `h`; here `h` is the caller's element builder, typed by the `effect/ui` messages that caller accepts, so a piece's `.on(…)` can yield only those | `ui/html/Html.ts › H`; `ui/View.ts › copyBuilder`: each chained call copies the element | `M` is the type of the caller's `effect/ui` messages. With `Html.H<never>` the page and the tests stay as they were; `make typecheck` refuses the calls |
| 2 `Field` | the `children` prop; a `<label>` around the box, so no `useId` | `ui/View.ts › Children`, a readonly array | `children` is always an array here, even of one: a lone text or element does not compile. With `children: View.Children<M>` a service the child needs (L2) is lost as `any`: the page and the tests stay as they were, and `make typecheck` refuses it in `main.ts`, even for a plain `textarea` |
| 3 `MessageBubble` | `variant="user"`; `forwardRef` with `{...rest}` on an inner element | `ui/View.ts › forwardTo` | a caller's class lands on the paragraph, never on the frame; a `key` is the exception, it goes on the frame |
| 4 the component | nothing new, L1's | none | none |
| 5 the callers | a fragment: a piece with several elements returns an array, passed to `.children(…)` | `ui/html/Html.ts › VoidElement.class` adds to the classes already there; `ui/View.ts › pushChild` takes each element of the array | one level only, where React flattens any depth: an array inside an array does not compile. A view itself returns one element, not an array |

One ⚡, in STEP 5: a piece runs again with every run of its caller's view, but only what differs
reaches the DOM. Going from "What" to "What is a piece?" wrote one text node (seen). `h.lazy` skips
the call as well, `ui/View.ts › lazy`: that is L18.

In the CSS, one ⚛️ and one ⚠️:

- ⚛️ A theme object or a Tailwind config becomes variables on `:root`, in `styles.css`; a piece
  reads them with `var(…)`.
- ⚠️ Of two rules of one class each, the later in the file wins, whatever the order in `class`. So a
  piece's rules come first and stay one class deep, and its variant sets a variable,
  `--message-bubble-background`.

The 🧪 lines, each run, with the only test that failed. On the page each shows at the save, and the
typed text is there after the undo:

| Change | Fails | On the page |
|---|---|---|
| `Field`: leave out `children` after the `span` | shows the message as the user types it | the box is gone, the word "Message" stays |
| `MessageBubble`: delete `.attr('data-author', author)` | draws one bubble for two authors | your bubble turns grey and moves to the left |
| `MessageBubble`: in `forward`, return `text.class('message-bubble').attr('data-author', author).children(<the name>)`, with no `h.div` | puts the caller's class on the text, inside the frame | the name moves into the bubble, after the text |
| the callers: `.attr('class', 'draft-preview__chat')` in place of `.class(…)` | keeps the card's class beside the one its caller adds | the second card loses its border and padding |
| the callers: delete the blank check | shows no message of the user while the box holds only spaces | with the box empty, an empty dashed bubble under "You" |
| the CSS: move `.draft-preview__unsent` above `.message-bubble__text` | none, and the comment says so | the dashed border disappears |

In the devtools: *Instances 1*, `DraftPreview` alone. `Card`, `Field` and `MessageBubble` are
nowhere, as they are only calls. Each `input` event is a row `UpdatedText` with the text before and
after.

States: empty or blank (the greeting alone) and typed. Loading and error do not exist: nothing here
is asynchronous.

The screen (`screen-ranks-its-elements`, if Fit's Assumed 23 stays b), judged on a blurred page:

- `empty`: the text box leads, by a 2px border in the accent colour. With a thin grey border the
  greeting stood out more.
- `typed`: your unsent message leads, as the only coloured fill, and the box supports it.
- The greeting and the authors' names stay quiet in both.

Examples:

- Given the empty preview, when the user types "What is a piece?", then the chat shows it. ·
  `HtmlPlay` over the case `empty`
- Given a box of spaces, then the chat holds no message of the user. · `HtmlPlay` over `blank`
- Given a typed message, then the assistant's bubble names "Assistant" and the user's "You". ·
  `HtmlPlay` over `typed`
- Given two cards, one with its caller's class, then that card has both classes. · `HtmlPlay` over
  `empty`
- Given a typed message, then the caller's class is on an element that holds the message and not the
  name. · `HtmlPlay` over `typed`

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l04-view-functions    # 5 passed
make ui-learning-dev                                                      # open /l04-view-functions
```

- `/l04-view-functions`: two bordered cards, the greeting in grey on the left. Type a message: it
  appears on the right, blue with a dashed border. No test and no type sees the CSS, so an unstyled
  page means a missing `@import`. Clear the box, then open the devtools and look for `Card`.
- `/__workbench/`: `DraftPreview/blank`, `DraftPreview/empty`, `DraftPreview/typed`.

Your change, if `[Q:ai] 1` of L1 is a yes: write a fourth piece, `TextButton`, that takes a label
and the `effect/ui` message a click yields, and use it for "Clear". The piece is four lines. Paste
this test and make it pass. The test cannot see whether you wrote a piece: a plain `h.button` in the
view turns it green too.

```ts
it.effect('empties the box once the user clicks Clear', () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.fromCase(DraftPreviewCases.typed)

    yield* play.click(HtmlLocator.role('button', { name: 'Clear' }))

    yield* play.expect(userBubble).toBeAbsent()
  }).pipe(Effect.provide(TestHost.layer())),
)
```

Assumed, open:

- `[N:ai] Assumed 41:` What do the pieces draw? (a) A preview of a message before it is sent: one
  field, no send. (b) L1's ask box rebuilt from pieces. (c) The guide's profile form. Pick: a: it
  needs a card twice and a bubble twice for a reason, and speaks of messages, as Fit's Assumed 3
  does. Cost: `Field` has one caller.
- `[N:ai] Assumed 42:` Is `forward` taught here? (a) Yes, in `MessageBubble`. (b) In L6. Pick: a:
  the guide teaches it in this same file, and it answers "where does my class land?". Cost: STEP 3
  holds two ideas, the variant and `forward`.

Assumed, decided:

- `[N:ai] Assumed 40:` Where do the tokens live? (a) `:root` of `apps/ui-learning/styles.css`, read
  by L4 and later lessons. (b) In the lesson's own CSS. (c) As (a), and L1's CSS rewritten to read
  them. Pick: a, by `one-source-per-fact`; the workbench loads `styles.css` too (seen). Cost: L1
  keeps its own `#1d4ed8`, a separate fact while Assumed 13 b leaves an earlier lesson as it is. If
  13 b is struck, L1 reads the token, which is c.
- `[N:ai] Assumed 43:` How are a piece's classes named? (a) By the piece, `.card`, `.field`,
  `.message-bubble`. (b) With the lesson's prefix. Pick: a, by `one-concept-one-form`: L1's class is
  its unit's name in kebab case, and `draft-preview__…` marks the callers' own classes. Cost: every
  lesson's CSS loads on every page, so a lesson that copies a piece must rename its class, as
  Assumed 13 b already asks.
- `[N:ai] Assumed 44:` Do tests read class names? (a) Yes, where the class is the claim. (b) No,
  only what the page looks like. Pick: a, by `test-checks-a-requirement`: the test host applies no
  CSS, and "a caller adds a class" is this lesson's proof.

Questions: none of its own.

### Notes

- `[N:ai]` The plan's review, Rules and Design, before the owner reads it: 26 lines applied by a
  `shaper` in this Shape, none declined. Left to the owner: Assumed 41 and 42, and the budget of 330
  lines in place of 300.
- `[N:ai]` Unverified by the `shaper`: L4 beside the real L2 and L3: neither was in the copy; `make
  check` as a whole, and the e2e run; Not repeated here, on the first draft's report: the devtools'
  instance list and Model diff, L1 still swapping in place with L4 in the table, and the guide's
  file mounted in `counter`; Read in the vendored source, not run: `applyProps` skipping equal
  props, `h.lazy`, `copyBuilder`. From the guide alone: that a piece's code cannot be loaded lazily;
  That L10 and L14 will teach the fragment and the kit's `Field`: from Fit and
  `research/lessons.md`, neither is shaped yet; Another browser, and a narrow or dark screen; The
  final line count, once the comments are written.
- `[N:ai]` For the `implementer`'s brief, from the `shaper`:
  - The rebuild is deleted. The code in the Shape is its code; what it leaves out follows.
      - `view`: `h.div.class('draft-preview')` holds the two cards. The first is
        `Card(h).children(Field(h, { children: [h.textarea.value(model.text).on('input', ({ value })
        => DraftPreviewMessage.UpdatedText({ text: value }))], label: 'Message' }))`.
      - `init` is `{ text: '' }`; `update` is `UpdatedText: ($, { text }) => $.evolve({ text })`.
      - Fixture: `blank: { model: { text: '   ' } }`, `empty: {}`, `typed: { model: { text: 'What is
        a piece?' } }`.
      - Tokens: `--color-accent: #1d4ed8`, `--color-accent-quiet: #dbeafe`, `--color-line: #d1d5db`,
        `--color-muted: #4b5563`, `--color-page: white`, `--color-quiet: #f3f4f6`, `--radius:
        0.5rem`.
      - `.card`: page background, 1px `--color-line` border, the radius, 1rem padding. `.field` is a
        grid. `.field textarea` has `border: 2px solid var(--color-accent)`: with 1px of
        `--color-muted` the greeting outranks the box on a blurred page. Leave the browser's focus
        outline.
      - `.message-bubble` is a grid with `--message-bubble-background: var(--color-quiet)` and
        `justify-items: start`. `.message-bubble[data-author='user']` sets the variable to
        `--color-accent-quiet` and `justify-items: end`. `.message-bubble__author` is
        `--color-muted`, 0.875rem.
      - `.message-bubble__text` reads the variable and has `border: 1px solid transparent`, `margin:
        0` and `overflow-wrap: anywhere`. `.draft-preview__unsent` has `border: 1px dashed
        var(--color-accent)`.
      - `.draft-preview`, `.draft-preview__chat` (both grids) and `.draft-preview__unsent` come last
        in the file.
  - Test 1 must not type "Hi": `Locator.text` matches a part of a text, and the greeting starts with
    "Hi!". Type "What is a piece?".
  - Tests 2 and 3 find bubbles by `Locator.attr('data-author', …)`. Test 3 reads the name by
    `Locator.className('message-bubble__author').pipe(Locator.inside(bubble))` and `toHaveText`.
    Test 4 is `Locator.and(Locator.className('card'), Locator.className('draft-preview__chat'))`
    with `toExist`; `play.expect` has no attribute check. Test 5 finds the text by
    `Locator.className('draft-preview__unsent')` alone and asserts its whole text. Located
    otherwise, one 🧪 fails two tests.
  - `userBubble` stays a constant of the test file, as his exercise reads it. The text box's
    locator, `HtmlLocator.label('Message')`, has one use, so write it inline.
  - Both type traps leave every test green, and Vite does not type-check. Say so, and name `make
    typecheck`. `Html.H<never>` is refused at the calls in `draft-preview.ts` and again in
    `main.ts`; `View.Children<M>` in `main.ts`, naming `any`. Never write "does not compile" of
    these two without the command.
  - "Lazy" has two senses here. A piece's code cannot be split off and loaded later, while `h.lazy`
    skips a piece's call when its arguments are the same. Never write "a piece cannot be lazy".
  - "Message" is a chat's here. Say "`effect/ui`'s message" for `UpdatedText`, for `M` and for what
    a click yields.
  - Each 🔬 is `file › name`, with `ui/` as in L1's header, and a name that is found once:
    `ui/View.ts › pushChild` and `ui/html/Html.ts › VoidElement.class`, not `children` or `class`
    alone. The header can point to L1 for the markers.
  - The library's `Field`, `Def.fragment` and `h.lazy` get one line each, no code.
  - Before the merge, run `git grep -nE '^\.(card|field|message-bubble)' -- apps/ui-learning`: L2,
    L3 or a later lesson may have taken a name.
  - L4 needs only L1 for its code, so it does not wait for L2's or L3's.
  - L4 last in `main.ts`'s table also makes it the page at `/`. A key that differs from the folder's
    name compiles, and the page then throws "No lesson at …": open `/l04-view-functions` itself.
- `[N:ai]` Built whole as `L4.2` by an `implementer` (`opus medium`), one commit: 349 lines in
  four files and 15 lines of the app. Where it left the Shape: a sixth test, "shows the Model's
  text in the box", as the Shape's five stayed green with `.value(model.text)` deleted; the
  exercise's test also reads the box, as a button that sets a space hides the bubble too; `bun
  lint` refuses `View.Children<M>` as well as `make typecheck`, so the comment does not say "only".
- `[N:ai] Reviewed to L4.2`, by Intent (`opus medium`), Rules (`opus medium`) and Hunt (`opus
  high`). 20 findings and notes, none declined, none dropped (matched to their ends and read in
  the code at `L4.3` by a fourth reader, `opus medium`). Fixed in `L4.3 (REVIEW)`: the preview lost
  the user's line breaks (`white-space: pre-wrap`; seen in headless Chrome); `.field textarea`
  weighed more than one class, against the lesson's own trap on rule order, and is now
  `.field :where(textarea)`, so the Shape's "stay one class deep" and its brief's `.field textarea`
  no longer match the code; STEP 2 named the wrong panel of L2 (`AskPanelNoDeps` is the one a
  piece cannot hold, shown by `tsc -b`); "hole" and "builder" are explained before STEP 1; the
  greeting has a test.
- `[N:ai]` The budget: 360 lines after `L4.3`, and 15 in the app's files, against 330, nothing
  cut. The owner's word takes the overrun or names a cut; the sixth test and the comments are what
  a cut would cost.
- `[N:ai]` One line of `L4.2`'s commit body is 74 characters wide against 72. The commit stands,
  as none the owner can see is amended; the lab's PR description is the squash body.
- `[N:ai]` Seen by the session: the runs named in L3's Notes, at `L3+L4+L5.4`. The page effects of
  the 🧪, the devtools and the workbench were seen by the `implementer` and by Hunt in headless
  Chrome; no other browser, no dark screen and no screen reader was run.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/l04-view-functions/`: `draft-preview.ts`, read as STEP 1 to 5, its CSS, six
  tests and three workbench cases.
- The answer: a piece without state is a function that returns markup, typed by what its handlers
  may yield; its caller adds a class, children or an attribute by chaining, and one piece serves
  two callers.
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l04-view-functions` (6 passed),
  and `make ui-learning-dev`, then `/l04-view-functions` and `/__workbench/`.

## L5 — Holes

Learn step. Question: how does a component own the frame, and its caller the content?

Reference: no example app declares slots (searched: `slots` in `repos/effect/examples/ui`), so the
guide's own files run, copied outside the repository (P2). From this worktree's root:

```sh
mkdir -p ~/effect-ui-examples/guide
cp -R repos/effect/ai-docs/src/90_ui/fixtures repos/effect/ai-docs/src/90_ui/02_composition ~/effect-ui-examples/guide/
cp repos/effect/ai-docs/src/90_ui/10_testing/40_scene-parent.ts ~/effect-ui-examples/guide/slots.test.ts
cd ~/effect-ui-examples/guide
echo '{ "type": "module", "imports": { "#*": "./fixtures/*.ts" } }' > package.json
bun add effect@4.2.1 @effect/vitest@4.2.1 vitest@5.1.0
bunx --bun vitest run    # 2 passed; the second is the guide's component with slots
```

Read next: `fixtures/kit/Collapsible.ts`, the component with slots, then
`02_composition/40_slots.ts`, its caller. The second also puts a child component in a slot, which
this lesson does not.

Budget: reference (108 lines, those two files) + 320 lines of ours, comments counted. The `shaper`'s
draft came to 167 without the comments: component 82, CSS 37, test 39, cases 9.

### Shape

Drafted by the `shaper` in a temp copy at 4.2.1 and revised on its Rules and Design passes:
type-checked, linted, tested, each 🧪 made and undone, the page driven in headless Chrome. Built
before the owner settles it, on his word to build ahead: each line that waits for him names the pick
the build takes meanwhile.

Already there:

- The app, `/<folder>` for each lesson, the tree's ports, the workbench (L1).
- No component with slots in the project's own code.
- The library's own `Collapsible` (`ui/kit/Collapsible.ts`). It is headless: it brings the ids, the
  ARIA and the animation, and the caller draws every element. So it is no frame with slots (Assumed
  55).

Decisions:

1. L5 stands on Fit's unanswered picks 12 c, 13 b, 19 b and 23 b. By the last, the title leads,
   "Hide" sits on the frame it closes and each "Unpin" on its row. It has no missing value, so 22
   does not touch it.
2. `comment-says-why` is bent as in L1; its end is Fit's `[Q:ai] 3`.
3. **A save reloads the page here, for either component, and keeps both Models.** The devtools never
   swap a component that declares slots (`ui/html/internal/hotOn.ts › plain`), nor a caller that
   fills them (`› reuses`). The browser's own reload starts both from `init`. An edit of the CSS
   applies with no reload.
4. **The panel has no workbench case of its own.** A case mounts its component as the root, and a
   root that places a slot fails: `/CollapsiblePanel places the slot title, and is a root`. Its
   cases are its caller's, and its own test is a `Scene`, which takes the slots' content.
5. No row is first of its kind but the component with slots and the `Scene` test. No data model,
   deployed contract or case never deferred.
6. Open: Assumed 50 and 55. Decided: 51, 52, 53 and 54.

```text
ChatPins ──slots: { title, body }──▶ CollapsiblePanel ──h.slots.title, h.slots.body──▶ DOM

click Unpin, in the body  ─ClickedUnpin──▶ ChatPins          its view alone runs; the slots are patched
click Hide, on the frame  ─ClickedToggle─▶ CollapsiblePanel  its view alone runs; the body leaves the page
```

**The lesson**, `apps/ui-learning/l05-slots/`:

| Unit | What it holds | Neighbour |
|---|---|---|
| `chat-pins.ts` › `CollapsiblePanel` | the panel: frame, toggle, two slots; STEP 1 and 2 | component, `apps/ui-learning/l01-loop/ask-box.ts:67`; slots, first of its kind, searched: `slots:` outside `repos` and `docs` |
| `chat-pins.ts` › `ChatPins` | the caller: a chat's pinned messages; STEP 3 to 5 | `apps/ui-learning/l01-loop/ask-box.ts:67` |
| `chat-pins.css` | `.collapsible-panel` and its `__` elements; `.chat-pins`, the content | `apps/ui-learning/l01-loop/ask-box.css` |
| `__tests__/chat-pins.test.ts` | two tests, a `describe` for each component | `apps/ui-learning/l01-loop/__tests__/ask-box.test.ts`; `HtmlScene`, first of its kind, searched: `Scene` outside `repos` and `docs` |
| `__tests__/testing/chat-pins.test-fixture.ts` | two cases | `apps/ui-learning/l01-loop/__tests__/testing/ask-box.test-fixture.ts` |

The app gains three lines: the alias `#testing/l05-slots/*` in `package.json`, an `@import` in
`styles.css`, and `'l05-slots': BrowserHost.mount(ChatPins, {}, root)` last in `main.ts`'s table.

```ts
// chat-pins.ts
export const CollapsiblePanelModel = Schema.Struct({ isOpen: Schema.Boolean })
export const CollapsiblePanelMessage = UiSchema.TaggedEnum({ ClickedToggle: {} })
export const CollapsiblePanel = Html.component({
  message: CollapsiblePanelMessage,
  model: CollapsiblePanelModel,
  name: 'CollapsiblePanel',
  slots: ['title', 'body'],
}).make({ init, update, view }) // opens with `isOpen: true`

// its view
const toggle = h.button
  .class('collapsible-panel__toggle')
  .attr('aria-expanded', model.isOpen ? 'true' : 'false')
  .on('click', CollapsiblePanelMessage.ClickedToggle())
  .children(model.isOpen ? 'Hide' : 'Show')

return h.section.class('collapsible-panel').children(
  h.header
    .class('collapsible-panel__header')
    .children(h.h2.class('collapsible-panel__title').children(h.slots.title), toggle),
  model.isOpen ? h.div.class('collapsible-panel__body').children(h.slots.body) : null,
)

const PinnedMessage = Schema.Struct({ id: Schema.String, text: Schema.String })
export const ChatPinsModel = Schema.Struct({ pinned: Schema.Array(PinnedMessage) })
export const ChatPinsMessage = UiSchema.TaggedEnum({ ClickedUnpin: { id: Schema.String } })
export const ChatPins = Html.component({
  message: ChatPinsMessage,
  model: ChatPinsModel,
  name: 'ChatPins',
}).make({ init, update, view }) // `init` holds 'Slots are holes' and 'Props are data'

// its view, the heart of the lesson
const list = h.ul.class('chat-pins').children(
  Arr.map(model.pinned, (message) =>
    h.li.key(message.id).children(
      message.text,
      h.button
        .attr('aria-label', `Unpin: ${message.text}`)
        .on('click', ChatPinsMessage.ClickedUnpin({ id: message.id }))
        .children('Unpin'),
    ),
  ),
)

return CollapsiblePanel(h, {
  slots: {
    body: list,
    title: `Pinned messages (${model.pinned.length})`,
  },
})

// chat-pins.test-fixture.ts: `two` is what `init` holds, written once, there
export const ChatPinsCases = Case.make(ChatPins, { none: { model: { pinned: [] } }, two: {} })
```

Library constructs, under `ui/`: `slots` and `h.slots` `Component.ts › SlotHelpers`, the call's
`slots` `Component.ts › SlotOptions`, what `h.slots.body` is `View.ts › Outlet`, the names a
component declares `Component.ts › Slots`, `HtmlScene.make` with `slots`
`html/testing/HtmlScene.ts`.

What each added thing is for:

- `isOpen` in the panel's Model: it makes the panel a component. Without state it would be L4's
  function of `h`, and need no slots.
- Two slots: with `body` alone, the count could not stand in the panel's header.
- The count in the title: without it a click in one slot changes nothing seen in the other.
- `aria-expanded`: without it a screen reader hears "Hide" and not that something is open.
- `aria-label` on each Unpin: without it every row's button has one name, for a reader and for the
  test.
- `collapsible-panel__toggle` in the CSS, where L1 wrote `.ask-box button`: a rule
  `.collapsible-panel button` also recolours the caller's buttons (seen in Chrome).

One word through the steps: "slot", introduced once as "a slot: a hole the caller fills". The two
components are "the panel" and "the caller".

What each step says, beside the code:

| Step | ⚛️ replaces | 🔬 `ui/` source | ⚠️ trap |
|---|---|---|---|
| 1 the panel declares its slots | `children`, and a `title` prop that takes an element | `Component.ts › SlotOptions` | props are a Schema and markup is no data, so it does not go in props. A slot name the panel lacks does not compile; one left out compiles and shows nothing. `satisfies Record<Component.Slots<typeof CollapsiblePanel>, unknown>` after the call's `slots` makes the compiler ask for each |
| 2 the panel places them | `{open && children}` | `View.ts › Outlet`; `internal/paths.ts › place` | a slot is closed both ways: the panel cannot read what fills it, and the content cannot read `isOpen`. There is no `children={(isOpen) => …}` here; markup that needs the panel's state is L6. Placing one twice compiles, then fails in development: `places its slot body twice` |
| 3 the caller's Model | state lifted to the parent | none | the pins live here, so they survive a closed panel. What the body's own elements and child components remember does not: they start over when the panel opens, as with `{open && children}` in React |
| 4 the caller fills them | `<Panel title={…}>…</Panel>` | `internal/kernel.ts › createOutlet` | the content is written with the caller's `h`, so its clicks send a `ChatPinsMessage`, never a `CollapsiblePanelMessage` |
| 5 who runs again | `memo` on the panel, broken by new `children` each render | `internal/kernel.ts › patchChild`: with equal props it skips the panel's view and patches each slot by `refresh` | ⚡ in its place: a click in a slot runs the caller's view and not the panel's; the toggle runs the panel's alone |

STEP 5 is a comment, not a unit. All of it stands in the caller's view, under the filled slots, so
he meets it after STEP 4. The caller's `update` above it gets one line without a number: a click
inside the panel's body arrives here.

The header says when to use which: L4's function when the piece has no state, slots when it owns the
frame and a state, L6's headless component when the caller draws all the markup. It adds that the
library's own `Collapsible` (`ui/kit/Collapsible.ts`) is of the third kind. It also says once:
"After you save a 🧪, reload the browser: the panel opens and both messages are back."

The test file explains `Scene` in two lines, unless L3 or L4 already has: it runs one component's
`update` and view with no page, and `slots` stands in for a caller.

The 🧪 lines, each run, with the only test that failed. A save alone keeps both Models, so the page
is described after his reload:

| Step | Change | Fails | On the page |
|---|---|---|---|
| 1 | `ClickedToggle` returns `$.model` | takes the body off the page once the user clicks Hide, and keeps the title | "Hide" changes nothing |
| 2 | place the body always, without `model.isOpen ?` | the same test | after "Hide" the button says "Show" and the list stays |
| 4 | put an input beside the list, `body: [list, h.input]` | none | type "draft", then Unpin: the text stays. Hide, then Show: the text is gone, the pins are as you left them |
| 4 | delete the `title` line in `ChatPins` | unpins the message whose button the user clicks inside the panel | the header holds only "Hide"; no error in the console |
| 4 | delete `.on('click', ChatPinsMessage…)` | the same test | "Unpin" changes nothing |
| 5 | first in each view, a `console.log`: `'panel view'` and `'caller view'` | none | in the browser's console, a click on Unpin prints only `caller view`, one on Hide only `panel view` |

A 🧪 that fails no test says so in its line. Three changes are not 🧪 lines, as each fails both tests:
`isOpen: false` in `init`, deleting `h.slots.title`, and placing `h.slots.body` twice.

In the devtools: a click on Unpin is a row `ClickedUnpin` of `ChatPins`, though the button sits
inside the panel. A click on Hide is a row `ClickedToggle` of `CollapsiblePanel[]`, with `isOpen
true → false`.

States: open and closed, the panel's; some messages pinned or none, the caller's. With none the
title says "(0)" and the body is empty. Loading and error do not exist: nothing is fetched.

Examples:

- Given a panel whose caller passes "Files (3)" and "The files", when the user clicks Hide, then the
  body is off the page and the title stays. · `HtmlScene`, its `slots`
- Given two pinned messages, when the user clicks Unpin on the first inside the panel, then the
  caller's Model holds only the second and the title reads "Pinned messages (1)". · `HtmlPlay` over
  the case `two`

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l05-slots    # 2 passed
make ui-learning-dev                                             # open /l05-slots
```

- `/l05-slots`: unpin one message and watch the title. Hide the panel and show it: the message left
  is still there. Then read in the devtools which component each click went to.
- `/__workbench/`: `ChatPins/none`, `ChatPins/two`.

Your change, if `[Q:ai] 1` of L1 is a yes: an "Unpin all" button in the header, usable while the
panel is closed. Give the panel a third slot, `actions`, and fill it from `ChatPins`. Paste this
test into `describe('ChatPins')` and make it pass:

```ts
it.effect('unpins every message from the header, the panel closed', () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.fromCase(ChatPinsCases.two)
    yield* play.click(HtmlLocator.role('button', { name: 'Hide' }))

    yield* play.click(HtmlLocator.role('button', { name: 'Unpin all' }))

    assert.deepStrictEqual(play.root.model(), { pinned: [] })
    yield* play.expect(HtmlLocator.role('heading')).toHaveText('Pinned messages (0)')
  }).pipe(Effect.provide(TestHost.layer())),
)
```

It fails first with `nothing matches role "button", name "Unpin all"`. The solution is five short
edits: the caller's new message to `update`, its row there, the slot's name, its place in the panel,
its content in the caller. A button put inside the `title` slot is refused by the last line: `its
text is "Pinned messages (0)Unpin all"`.

Assumed, open; strike one to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 50:` One file or two? (a) `chat-pins.ts` holds the panel, then its caller. (b)
  `collapsible-panel.ts` and `chat-pins.ts`, each with its CSS. Pick: a, as the Intent the `shaper`
  proposed ("read top to bottom") and L1's folder have it; you did not ask for one file in so many
  words. Cost: in an app the panel would have its own file, and here nothing but the order shows
  that it knows nothing of chats. `name-carries-its-role` (form) leans to b. The page reloads on a
  save either way (both run).
- `[N:ai] Assumed 55:` Is the panel's toggle written by hand, or over the library's `Collapsible`?
  (a) By hand, as the guide does, and the header names the library's. (b) The panel keeps its slots
  and draws them through `effect/ui/kit`'s `Collapsible`. Pick: a, by `minimal-inside-each-unit`: b
  needs an `onEmit` and a headless view, which are L6 and L9. Cost: the panel has no `aria-controls`
  and no animation, and is no model for `web-app`, where b is the better panel.

Assumed, decided:

- `[N:ai] Assumed 51:` Is a child component put into the body, as the guide does? (a) No; the plain
  input of STEP 4's 🧪 shows that what the body remembers is lost. (b) Yes, a third component that
  loses its state on the page. Pick: a, by `behaviour-only-as-asked`: Fit's line for L5 names no
  child, and gives the lost draft to L10. Cost: he sees the loss on an input, and reads that a child
  component does the same.
- `[N:ai] Assumed 52:` How is the panel tested? (a) A `Scene` with content of its own. (b) Only
  through `ChatPins`. Pick: a, by `rule-tested-once-at-its-lowest-unit`: opening and closing is the
  panel's own rule. Cost: `Scene` comes before L11.
- `[N:ai] Assumed 53:` What does the page start from? (a) Two messages in `init`. (b) Props from
  `main.ts`. (c) Nothing pinned, and a way to pin. Pick: a. `minimal-inside-each-unit` rules out b,
  a props Schema and an argument only to seed data; `behaviour-only-as-asked` rules out c. Cost:
  made-up data in the component.
- `[N:ai] Assumed 54:` Does an empty list get a text of its own? (a) No, the title says "(0)". (b)
  "Nothing is pinned." Pick: a, by `behaviour-only-as-asked`. Cost: an empty body under the title.

Questions: none of its own.

### Notes

- `[N:ai]` The plan's review, Rules and Design, before the owner reads it: six findings of Rules,
  three findings and five candidates of Design, each applied by the `shaper` in this Shape. One
  claim beside them is declined: that no test sees a slot placed twice. Both tests fail on it (run).
  Strict: a reason put in the owner's mouth (`claim-only-what-was-seen`) and the two pinned messages
  at risk of being written twice (`one-source-per-fact`). Left to the owner: Assumed 50 and 55.
- `[N:ai]` The Design pass did not search `ui/kit`; the `shaper` did, and found the library's
  headless `Collapsible`. That is Assumed 55, which no review has tagged.
- `[N:ai]` Unverified by the `shaper`: the page through `make ui-learning-dev` (it ran the app's
  `dev` with the two ports set by hand); the fit with L2, L3 and L4 as built; the comments' text and
  the final line count, not written; a browser other than Chrome, and a screen reader.

- `[N:ai]` For the `implementer`'s brief, from the `shaper`:
  - Rebase the names on L4 as built. If it put tokens in `styles.css`, `chat-pins.css` reads them in
    place of `#cbd5e1` and `#1d4ed8`. If a `Panel` or a pinned message already exists in L3 or L4,
    take that word.
  - If L3 or L4 already explains `Scene`, drop the two lines on it here.
  - The word "message": bare, it is a chat's message, and in `ChatPins` always a pinned one. The
    library's is always "`effect/ui`'s message" or the identifier, `ChatPinsMessage` or
    `CollapsiblePanelMessage`.
  - The word "slot": introduce it once as "a slot: a hole the caller fills", then write only "slot",
    "the panel" and "the caller". Never "part", which is L6's word.
  - Read the title in both tests as `.expect(HtmlLocator.role('heading')).toHaveText('…')`. In a
    `Scene`, `role('heading', { name: 'Files (3)' })` finds nothing (seen by the first draft and by
    the Design pass).
  - The test file has two `describe`s, `CollapsiblePanel` and `ChatPins`.
  - The case `two` is `{}` and restates nothing: `init` is the one home of the two pinned messages.
    The test states by value the Model it expects.
  - No `type: 'button'` on any button: no form surrounds them, so nothing is lost without it. The
    guide sets it; do not copy it.
  - Lists go through `Arr`: `Arr.map` in the view, `$.set({ pinned: Arr.filter(…) })` in
    `ClickedUnpin`.
  - Both views have a body with one `const` (`toggle`, `list`), so each `console.log` of STEP 5's 🧪
    is one line pasted first in a view.
  - All of STEP 5 stands in the caller's view under the filled slots. The caller's `update` gets one
    line with no STEP number.
  - The header says "After you save a 🧪, reload the browser: the panel opens and both messages are
    back." A save alone reloads the page and keeps both Models. With the panel left closed, the
    first 🧪 then shows "Show" and no list.
  - The two 🧪 that fail no test (the input, the logs) say so in their line.
  - Give `.collapsible-panel__toggle` `padding: 0`, or "Hide" does not line up with the buttons
    below.
  - The panel's comments must not promise a workbench page of its own (`Decisions:` 4).
  - Write each 🔬 as file and name. `place` and `refresh` each exist in two files under
    `ui/internal/`: the ones meant are `paths.ts › place` and `kernel.ts › refresh`. STEP 5 cites
    `kernel.ts › patchChild`, which calls `refresh`; `refresh` alone does not show why the panel's
    view does not run.
  - `make lint` also checks the format: run `bun fmt` on the lesson's files.
- `[N:ai]` Built whole as `L5.2` by an `implementer` (`opus medium`), one commit: 348 lines in
  four files and five lines of the app. Where it left the Shape: a third test, "puts the body back
  once the user clicks Show", as a toggle that only closes left the Shape's two green, so "2
  passed" is 3; the tests also read `aria-expanded` and the text of the row that stays; "Hide" is
  muted and underlined, a look the Shape did not draw (`open`, the owner's taste).
- `[N:ai] Reviewed to L5.2`, by Intent (`opus medium`), Rules (`opus medium`) and Hunt (`opus
  high`). 20 findings and notes, none declined (matched to their ends and read in the code at
  `L5.3` by a fourth reader, `opus medium`). Fixed in `L5.3 (REVIEW)`: a long pinned message
  pushed every "Unpin" out of the panel and lost its line breaks (seen in headless Chrome); the
  exercise's honest answer stood in the middle of the header, and its pasted test accepted wrong
  answers (it now looks for the button inside the header, before and after "Hide"); the Unpin
  test clicked the first row and could not see which message goes, so it clicks the second, where
  the Shape's Example clicks the first; STEP 1's `satisfies` line did not compile as told, for a
  missing import; the rows' `key` has a ⚠️ line. `L5.3`'s body says "Two sentences say so" of that
  line, which is one sentence and a citation.
- `[N:ai]` The budget: 361 lines after `L5.3` against 320, nothing cut. The owner's word takes the
  overrun or names a cut.
- `[N:ai]` Seen by the session: the runs named in L3's Notes, at `L3+L4+L5.4`. The page was seen
  by the `implementer` and by Hunt in headless Chrome; the React behaviour the ⚛️ lines state was
  not run, nor another browser or a screen reader.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/l05-slots/`: `chat-pins.ts`, the panel and its caller read as STEP 1 to 5, its
  CSS, three tests and two workbench cases.
- The answer: a component declares named slots and places them; the caller fills each with its own
  markup, whose handlers yield the caller's messages, so a click inside the panel changes the
  caller and the panel's view does not run.
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l05-slots` (3 passed), and
  `make ui-learning-dev`, then `/l05-slots` and `/__workbench/`.

## L6 — Behaviour without markup

Learn step. Question: what does Radix become?

Reference: the guide's `Listbox` and a picker that draws it. No example app holds a headless
component, so the guide's two files run inside a copy of `counter`, outside the repository (P2),
from this worktree's root:

```sh
mkdir -p ~/effect-ui-examples
cp -R repos/effect/examples/ui/counter ~/effect-ui-examples/listbox
cp repos/effect/examples/ui/tsconfig.base.json ~/effect-ui-examples/
G=repos/effect/ai-docs/src/90_ui
cp $G/fixtures/kit/Listbox.ts ~/effect-ui-examples/listbox/src/
cp $G/03_headless/10_drawing-a-headless-component.ts ~/effect-ui-examples/listbox/src/TemplatePicker.ts
cd ~/effect-ui-examples/listbox
sed -i '' 's/"workspace:[^"]*"/"4.2.1"/' package.json
sed -i '' 's|#kit/Listbox|./Listbox.ts|' src/TemplatePicker.ts
sed -i '' 's/Counter/TemplatePicker/g' src/main.ts
bun install && bun add -d @effect/platform-node@4.2.1
bun --bun vite           # open the picker, type "jour", press Enter: "Template: Journal"
```

Read next: `repos/effect/ai-docs/src/90_ui/10_testing/70_headless.ts`, then the anatomy at the top
of `repos/effect/packages/effect/src/ui/kit/Menu.ts`, the menu an app takes.

Budget: reference (351 lines, two files) + 510 lines of ours, comments counted. The `shaper`'s draft
came to 320 without comments: component 132, test 153, CSS 26 (the popup's place and little of its
look), cases 9.

### Shape

Drafted by the `shaper` in a temp copy at 4.2.1 and revised on its Rules and Design passes:
type-checked, linted, tested, each 🧪 made and undone, the page driven in headless Chrome 159 and
WebKit 27.2. Built before the owner settles it, on his word to build ahead: each line that waits for
him names the pick the build takes meanwhile.

Already there:

- The app, `/<folder>` for each lesson, the workbench (L1); a Command that `update` returns (L2);
  events up and `key` (L3); styling by attributes (L4); the other way to share a frame, slots (L5).
- No headless component, ref, popover or `HtmlCommand` in the project's own code, searched:
  `Html\.ref`, `HtmlCommand`, `popover`, `ListNavigation` outside `repos` and `docs`.

Decisions:

1. L6 stands on four picks of Fit he has not answered: Assumed 12 c, 13 b, 19 b and 22 a.
2. `comment-says-why` is bent as in L1; its end is Fit's `[Q:ai] 3`.
3. **A menu written by hand bends a line of `.claude/CLAUDE.md`:** "The library for a capability is
   a module of `effect` or `@effect/*` where one serves". `effect/ui/kit`'s `Menu` serves. The
   lesson follows the Intent instead, "a part drawn by its caller" and "I know how it works
   underneath" (Assumed 61). Cost: a second menu beside the kit's, without finding an item by
   typing, a Tab that closes, submenus and placement. The bend stops at the menu: which item a key
   leads to is the library's `ListNavigation` (Assumed 69).
4. First of its kind: `Menu`, a component with `parts` in place of a `view`, and its two refs. No
   data model, deployed contract or case never deferred.
5. **The lesson leaves the guide in one place.** The guide's `Listbox` focuses its trigger on every
   close. Seen in Chrome on the Reference: click another text field while its popup is open, and the
   focus jumps from that field back to the trigger. Ours asks for the focus only after a pick
   (Assumed 64), and step 5 says so, as he reads `Listbox` first.
6. **A save reloads the page**, as in L2 and unlike L1. The devtools swap in place only a component
   with a `view` and no `parts` (`ui/html/internal/hotOn.ts › plain`). Both Models survive, so a
   menu left open is open again after the reload. A save of the CSS does not reload.
7. Open: Assumed 60, 63, 64, 65, 66, 68 and 69. Decided: 61, 62 and 67.

```text
opening: the browser acts first, the Model follows
click on the trigger ─▶ browser opens the popup ─toggle─▶ ToggledPopup ─▶ open: true, focus(first item)

a pick: the Model acts first, the browser follows
click on an item ─▶ Menu.update ─┬─ open: false ──▶ the popup closes
                                 ├─ Picked ──onEmit──▶ ReplyCard.update ─▶ "You asked: …"
                                 └─ focus(Trigger), a Command, once the render is on the page

ReplyCard ──items──▶ Menu ──parts──▶ ReplyCard's closure ──▶ its own h.button, h.div
```

| Radix | Here |
|---|---|
| `DropdownMenu.Root` | `Menu(h, { props, onEmit, view })` |
| `<Trigger asChild><button>` | `menu.trigger(h.button)` |
| `Portal` and `DismissableLayer` | the browser's popover, `.popover('auto', open)` |
| `RovingFocus` | `ListNavigation`, `PressedKey` and a ref for each item |
| `Popper` | the caller's CSS, `position-area` |

**The lesson**, `apps/ui-learning/l06-headless/`:

| Unit | What it holds | Neighbour |
|---|---|---|
| `reply-card.ts` › `Menu` | behaviour, ARIA and focus, no markup; STEP 1 to 5 | first of its kind, searched: `Html\.ref`, `HtmlCommand` outside `repos` and `docs`; its form, `repos/effect/ai-docs/src/90_ui/fixtures/kit/Listbox.ts` |
| `reply-card.ts` › `ReplyCard` | a reply, the menu drawn its own way, the ask picked; STEP 6 | `apps/ui-learning/l01-loop/ask-box.ts:63` |
| `reply-card.css` | `.reply-card`; the menu's place and look | `apps/ui-learning/l01-loop/ask-box.css:1` |
| `__tests__/reply-card.test.ts` | twelve tests, eleven of `Menu` and one of `ReplyCard` | `apps/ui-learning/l01-loop/__tests__/ask-box.test.ts:1` |
| `__tests__/testing/reply-card.test-fixture.ts` | two cases, `asked` and `empty` | `apps/ui-learning/l01-loop/__tests__/testing/ask-box.test-fixture.ts:13` |

The app gains three lines: the alias `#testing/l06-headless/*` in `package.json`, an `@import` in
`styles.css`, and `'l06-headless': BrowserHost.mount(ReplyCard, {}, root)` last in `main.ts`'s
table.

```ts
// reply-card.ts
const MenuMessage = UiSchema.TaggedEnum({
  ClickedItem: { item: Schema.String },
  PressedKey: { item: Schema.String, key: Schema.String },
  ToggledPopup: { open: Schema.Boolean },
})
const MenuEvents = UiSchema.TaggedEnum({ Picked: { item: Schema.String } })

const Trigger = Html.ref('Menu.trigger', 'button')
const Item = Html.ref('Menu.item', 'button')

// a focus has nothing to report, so it sends no message
const silent = () => Component.noop

export const Menu = Html.component({
  events: MenuEvents,
  message: MenuMessage,
  model: Schema.Struct({ open: Schema.Boolean }),
  name: 'Menu',
  props: Schema.Struct({ items: Schema.NonEmptyArray(Schema.String) }),
}).make({ init, parts, update })

parts: (p, model) => {
  const popupId = p.id('popup')
  const triggerId = p.id('trigger')
  return {
    item: p.part('button', (b, item: string) =>
      b
        .ref(Item.at(item))
        .attrs({ role: 'menuitem', type: 'button' })
        .on('click', MenuMessage.ClickedItem({ item }))
        .on(
          'keydown',
          (event) =>
            ListNavigation.isKey(event)
              ? MenuMessage.PressedKey({ item, key: event.key })
              : undefined,
          { preventDefault: true },
        ),
    ),
    open: model.open,
    popup: p.part('div', (b) =>
      b
        .id(popupId)
        .attrs({ 'aria-labelledby': triggerId, role: 'menu' })
        .popover('auto', model.open)
        .on('toggle', ({ open }) => MenuMessage.ToggledPopup({ open })),
    ),
    trigger: p.part('button', (b) =>
      b.id(triggerId).ref(Trigger).attrs({
        'aria-expanded': `${model.open}`,
        'aria-haspopup': 'menu',
        popovertarget: popupId,
        type: 'button',
      }),
    ),
  }
},

// update
ClickedItem: ($, { item }) =>
  $.set({ open: false })
    .emit(MenuEvents.Picked({ item }))
    .run(HtmlCommand.focus(Trigger, silent)),
PressedKey: ($, { item, key }) => {
  const { items } = $.props
  const at = ListNavigation.target(key, { at: items.indexOf(item), last: items.length - 1 })
  const next = at === undefined ? undefined : items[at]
  return next === undefined ? $.model : $.run(HtmlCommand.focus(Item.at(next), silent))
},
ToggledPopup: ($, { open }) =>
  open
    ? $.set({ open }).run(HtmlCommand.focus(Item.at($.props.items[0]), silent))
    : $.set({ open }),

const asks = [
  { hint: 'fewer terms', text: 'Explain it simpler' },
  { hint: 'from real code', text: 'Give an example' },
  { hint: 'two sentences', text: 'Make it shorter' },
] as const

const ReplyCardMessage = UiSchema.TaggedEnum({ PickedAsk: { ask: Schema.String } })
// ReplyCard's Model: { asked: Schema.Option(Schema.String) }, the text of the ask, as sent

// ReplyCard's view, the heart of the lesson
Menu(h, {
  onEmit: { Picked: ({ item }) => ReplyCardMessage.PickedAsk({ ask: item }) },
  props: { items: Arr.map(asks, ({ text }) => text) },
  view: (menu) =>
    h.div.class('reply-card__menu').children(
      menu
        .trigger(h.button)
        .children('Ask again ', h.span.attr('aria-hidden', 'true').children(menu.open ? '▴' : '▾')),
      menu.popup(h.div).children(
        Arr.map(asks, ({ hint, text }) =>
          menu.item(h.button.key(text), text).children(text, h.small(hint)),
        ),
      ),
    ),
})
```

`asked` holds the text that was asked, as L1's does, so no lookup and no "unknown ask" exist: a text
saved before he renames an ask still says truly what was asked. Lint's `sort-keys` puts `parts`
before `update`, and the steps follow that order.

Library constructs, under `repos/effect/packages/effect/src/ui/`: `Headless` and `PartsHelper`
`Component.ts:1705`, `:1895`; `noop` `Component.ts:241`; `makePart` `View.ts`; `ref`
`html/Html.ts:2230`; `popover` `html/Html.ts:1347`; `focus` `html/HtmlCommand.ts:249`; `isKey` and
`target` `kit/ListNavigation.ts`; `HtmlScene` `html/testing/HtmlScene.ts`.

What each added thing is for:

- `Menu` apart from `ReplyCard`: without it the keys, ARIA and focus are written again for each
  menu.
- `items` in the props: the order the arrows follow. An item is one string; what else is drawn in it
  stays with the caller, as `Menu` never reads it.
- `hint`: the one thing drawn that `Menu` never hears of. Without it each item is exactly the string
  `Menu` holds, and nothing shows that the caller draws what it likes.
- `NonEmptyArray`: a menu always has a first item to focus; `items: []` does not compile.
- The two `undefined` checks in `PressedKey`: the types ask for them, as `target` answers any key
  and `items[at]` may be missing. Neither happens for a key that `isKey` let through.
- `Trigger` and `Item`: how `update` names an element it did not draw.
- `open` among the parts: the one plain value; the caller draws its arrow from it.
- `p.id(…)`: the popup's target and label, so two menus on a page never share an id. Each id is one
  constant, as a mistyped copy compiles and breaks the link.
- `aria-labelledby`: without it the menu has no name. `aria-haspopup`: says that the button opens a
  menu, and the CSS finds the button by it; no test sees it.
- `popover('auto', …)`: without it Escape, a click outside, the top layer and the closing of another
  popup are all ours.
- `ToggledPopup`: the browser closes the popup by itself, and the Model has to follow.
- `preventDefault: true`: without it an arrow also scrolls a page higher than its window.

What each step says, beside the code:

| Step | ⚛️ replaces | 🔬 `ui/` source | ⚠️ trap |
|---|---|---|---|
| 1 messages and events | the `onSelect` prop | none | these are `effect/ui`'s messages to `Menu`; the caller hears only `Picked` |
| 2 two refs | `useRef` and `forwardRef` | `Renderer.ts › refAt`; `internal/refs.ts › find` | a ref is a name, not a node: `Item.at('Give an example')` is `Menu.item[Give an example]`, looked up in this `Menu` alone |
| 3 `Menu` | a hook such as `useMenu` | `Component.ts › Headless` | it has no `view`, so it cannot be mounted or be a workbench case; its caller is |
| 4 `parts` | `asChild`, prop getters | `View.ts › makePart`; `View.ts › idOf` | where the part and the caller set one attribute, the part wins and nothing says so: `menu.trigger(h.button.id('mine'))` keeps the part's id. A `class` adds up |
| 5 `update` and focus | `ref.current.focus()` in an effect | `html/HtmlCommand.ts › focus`; `internal/refs.ts › afterCommit` | the browser gives the focus back itself, but only to what had it before the popup opened: nothing, after a reload with the menu open or a mouse click in Safari. So the pick asks for it, and an Escape there still loses it |
| 6 the caller draws | a render prop | `View.ts › Child`, its `Options` | the two below |

- Step 4 also says that a part takes only its tag, `menu.trigger(h.a)` does not compile; that both
  handlers run where the part and the caller listen for one event; and why the arrows sit on the
  items: a key is heard where the focus is. `preventDefault: true` cancels the page's scroll only
  when the handler returned a message, so Tab and Cmd with an arrow stay the browser's.
  `ListNavigation` is the kit's own arithmetic: `isKey` knows the arrows, Home and End, and `target`
  answers the next index, round both ends.
- Step 5 explains `silent`: a Command that has nothing to report ends in `Component.noop`, which
  sends no message. It also says why a close asks for no focus, where `Listbox` in the Reference
  does: after a click on another field it would take the focus from that field. The test "follows
  the browser when it closes the popup" fails if he adds it.
- ⚠️ Step 6: an `onEmit` with a tag missing does not compile, but `onEmit` left out whole does, and
  the pick is lost. The guide's "a missing `onEmit` handler is already a compile error" is the first
  half alone.
- ⚠️ Step 6: `menu.item(h.button, 'typo')`, a string that `items` does not hold, compiles too, and
  the focus finds nothing, in silence. So `items` and the drawing read one list, `asks`. Two menus
  side by side need a `key` each.
- Step 6 closes with the choice against L5: slots when the part owns the frame, headless when the
  caller draws all of it. An app takes `effect/ui/kit`'s `Menu` (L9), which adds ArrowDown and
  ArrowUp that open the closed menu, typing to find an item, Tab that closes, submenus and
  placement.

The 🧪 lines, each run, with the only test that failed:

| Change | Fails | On the page |
|---|---|---|
| in `ListNavigation.target`, add `loop: 'none'` after `last` | moves the focus …, its two rows that go round an end | on the last item ArrowDown stays there, on the first ArrowUp does |
| delete `{ preventDefault: true }` | stops the page from scrolling under an arrow | nothing while the page fits the window; in a lower window an arrow also scrolls the page |
| in `ToggledPopup`, delete `.run(…)` | puts the focus on the first item once the menu opens | the menu opens, the focus stays on the button, the arrows do nothing |
| in `ToggledPopup`, return `$.model` for a close | follows the browser when it closes the popup | open, wait for the highlight, press Escape: the popup goes, the arrow still says ▴ |
| in `ClickedItem`, write `$` for `$.set({ open: false })` | closes on a pick | the ask appears and the menu stays open |
| in `ClickedItem`, delete `.run(…)` | gives the focus back to the trigger after a pick | in Chrome nothing at first, as the browser does it. Save the change with the menu open, then pick: the button has no focus. In WebKit every pick made with the mouse shows it |
| delete the `onEmit` line | shows the ask the user picks | the menu closes and the ask shown does not change; no error in the console |

After the undo of the fourth and the fifth the page reloads with the menu open, as the Model kept
`open: true`. The undo worked: press Escape.

In the devtools: two instances, `ReplyCard` and `Menu[]`. One pick reads, oldest first:
`ClickedItem` in `Menu[]`, `PickedAsk` in `ReplyCard`, `HtmlCommand.focus` started and ended, then
`ToggledPopup` with 0 changes, the browser reporting the close the Model already knew.

States: closed or open; an ask picked or none. Loading, partial and error do not exist, as nothing
here waits.

Examples, the first eleven tests under `describe('Menu')`:

- Given a menu drawn by another caller, open, when the browser closes its popup, then that caller
  draws it closed and `aria-expanded` is `false`. · `HtmlScene` over `Menu` with a stand-in `view`
- Given the same, when the user presses ArrowDown on an item, then the page's own answer to the key
  is cancelled. · the same scene, `scene.defaultPrevented`
- Given the same, when the user presses Tab on an item, then the key is left to the browser. · the
  same scene
- Given the closed menu, when the user clicks "Ask again", then `aria-expanded` is `true`. ·
  `HtmlPlay`
- Given the same click, then the open menu is named "Ask again". · `HtmlPlay`, a test of its own
- Given the same click, then "Explain it simpler" has the focus. · `HtmlPlay`, a test of its own
- Given the focus on an item, when the user presses an arrow, then the next item has it, round both
  ends. · `HtmlPlay`, a table of three rows
- Given the open menu, when the user picks "Give an example", then the menu is closed. · `HtmlPlay`
- Given the same pick, then the trigger has the focus. · `HtmlPlay`, a test of its own
- `describe('ReplyCard')`: given the open menu, when the user picks "Give an example", then "You
  asked: Give an example" shows. · `HtmlPlay`

`Menu`'s tests by `HtmlPlay` go through the case `ReplyCardCases.empty`: they need a focus and the
browser's toggle, which only a Play has, and a `Menu` cannot be mounted without a caller.

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l06-headless    # 12 passed
make ui-learning-dev                                                 # open /l06-headless
```

- `/l06-headless`: click "Ask again", move with the arrows, Home and End, press Enter; open it again
  and press Escape; open it and click elsewhere. Then read the *Messages* list in the devtools.
- `/__workbench/`: `ReplyCard/asked`, `ReplyCard/empty`.

Your change, if `[Q:ai] 1` of L1 is a yes: ArrowDown on the closed button opens the menu, as Radix
users expect. No line of `ReplyCard` changes, and every caller of `Menu` gets it. It takes a new
message, its row in `update`, and a `keydown` on the trigger. Write the message and its row
together: with the message alone the compiler reports a page of errors, and none names the missing
row. The row both opens the menu and focuses the first item. On the page opening is enough, as the
browser then reports its toggle; the test's host reports one only for a click on the button. Paste
this test into `describe('Menu')` and make it pass:

```ts
it.effect('opens by ArrowDown on the closed button', () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.fromCase(ReplyCardCases.empty)
    yield* play.focus(trigger)

    yield* play.press('ArrowDown')

    yield* play.expect(items.simpler).toBeFocused()
  }).pipe(Effect.provide(TestHost.layer())),
)
```

Assumed, open; strike one to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 60:` What is the menu for? (a) A follow-up ask on a reply. (b) Actions on a chat,
  such as pin or delete. (c) A copy of the guide's template picker, against Fit's Assumed 3. Pick:
  a; a pick has a result to show, with no data behind it. Cost: a chat's own actions, the commoner
  menu, he meets later.
- `[N:ai] Assumed 63:` Where does the active item live? (a) In the DOM's focus, the Model holding
  only `open`. (b) In the Model, with `aria-activedescendant`, as the guide's `Listbox` needs for
  its filter box. Pick: a, the smaller Model; each form keeps the item in one place. Cost: he meets
  the other form only in the Reference, and the devtools do not show which item is active.
- `[N:ai] Assumed 64:` Which closes give the focus back by a Command? (a) A pick alone. (b) Every
  close, as the guide's `Listbox` does; it takes the focus from a field the user just clicked. (c) A
  pick and Escape, one more message. Pick: a. Cost: in WebKit a menu opened by the mouse and closed
  by Escape leaves the focus on the page, and so does Chrome after a save made with the menu open.
- `[N:ai] Assumed 65:` One file or two? (a) One, `Menu` above its caller, read top to bottom. (b)
  `menu.ts` and `reply-card.ts`, as a design system would, and as `name-carries-its-role` (form)
  leans, the file exporting two components. Pick: a, the lessons' form. Cost: the file does not show
  that `Menu` knows nothing of `ReplyCard`; a comment says it.
- `[N:ai] Assumed 66:` How is "a part drawn by its caller" shown? (a) One drawing on the page,
  another in a test. (b) Two callers on the page. Pick: a. Cost: the second look is read, not seen.
  Cost of b: about 30 lines and a second component in a file that already holds two.
- `[N:ai] Assumed 68:` Which change does he write? (a) ArrowDown opens the closed menu: three
  places. (b) Escape giving the focus back: three places, seen with ease only in WebKit. Pick: a.
  Cost: the focus in its row is asked for by the test's host, not by the page.
- `[N:ai] Assumed 69:` Who counts the next item? (a) The library's `ListNavigation`, which also
  gives Home and End and leaves Cmd with an arrow to the browser. (b) By hand, a table of two
  arrows, `(index + 1) % length`. Pick: a, by the line of `.claude/CLAUDE.md` in `Decisions:` 3; the
  arithmetic is not what the lesson teaches. Cost of a: the wrap is read in the library's file, not
  in his. Cost of b: a second bend of that line, and Cmd with ArrowDown taken from the browser
  unless more is written.

Assumed, decided:

- `[N:ai] Assumed 61:` Do we write a menu, or take the kit's? (a) Write a small one. (b) Style
  `effect/ui/kit`'s `Menu`. Pick: a, by the Intent, "a part drawn by its caller" and "I know how it
  works underneath"; the kit's 3,741 lines hide the mechanism, and L9 is the kit's. What it bends is
  `Decisions:` 3.
- `[N:ai] Assumed 62:` Who shows and dismisses the popup? (a) The browser, `popover('auto', open)`,
  the Model following. (b) The caller draws it only while `open`, and Escape, a click outside and
  stacking are ours, where the library's `.popover` serves. (c) The caller owns `open` as a prop, as
  the kit's `Menu` does; no caller here asks for it (`behaviour-only-as-asked`). Pick: a, what the
  guide advises where the component owns `open`
  (`repos/effect/ai-docs/src/90_ui/05_state/30_popups-and-modals.ts`). Cost: the browser also
  returns the focus, so in Chrome one 🧪 shows only after a reload.
- `[N:ai] Assumed 67:` What does `Menu` take for an item? (a) One string, and the caller passes the
  ask's own text. (b) An id, the caller finding the text by it. (c) An id and a label. Pick: a, by
  `minimal-inside-each-unit`: a label `Menu` never reads is a dead field, and an id adds a lookup
  with a branch for an ask nobody has. Cost: two items cannot share a text, and finding an item by
  typing would need its label.

Questions: none of its own.

### Notes

- `[N:ai]` The plan's review, Rules and Design, before the owner reads it. Applied by the `shaper`
  in this Shape: `preventDefault` had no test (`behaviour-lands-with-its-failing-test`); each id was
  written twice (`one-source-per-fact`); the bend of `.claude/CLAUDE.md` by a hand-written menu was
  not named (`two-rules-pull-apart`); `Menu`'s rules were tested as `ReplyCard`'s
  (`rule-tested-once-at-its-lowest-unit`); the arrows' arithmetic is now the library's; the ask's
  text is the item, with no lookup; three 🧪 lines said what the page does wrongly for a kept Model.
  Declined: a closed set for `asked`, and items typed by a Schema.
- `[N:ai]` The first `shaper` once ran `pkill -f puppeteer_dev_chrome_profile`, which matches any
  headless Chrome started by puppeteer (`destroy-or-expose-only-on-the-owners-word`). If another
  agent's browser died in that time, this is the likely cause.
- `[N:ai]` For the lab's `Later`, once built: "A menu closed by Escape in Safari leaves the focus on
  the page — `apps/ui-learning/l06-headless/reply-card.ts` — open"; "Tab does not close the lesson's
  menu — the same file — open".
- `[N:ai]` Unverified by the `shaper`: Safari itself and Firefox; what a screen reader says; `make
  ui-learning-dev` for L6 (the app's `dev` ran with ports of its own); L6 beside the built L2 to L5;
  the comments' text and the final line count, not written.

- `[N:ai]` For the `implementer`'s brief, from the `shaper`:
  - **What L6 needs beyond L1 to L5, and where its line goes:** `silent` and `Component.noop` in
    STEP 5; `Html.ref` in STEP 2; the popover and `ListNavigation` in STEP 4; CSS anchors in one
    comment of `reply-card.css`; `HtmlScene` with a stand-in `view` in the test's comment. If L3
    does not teach `emit` and `onEmit`, STEP 1 needs two more lines.
  - **Imports:** `ListNavigation` from `effect/ui/kit`; `Component`, `UiSchema` from `effect/ui`;
    `Html`, `HtmlCommand` from `effect/ui/html`; `Array as Arr`, `Option`, `Schema` from `effect`.
  - **The scene of `Menu`:** three cases share it, so it is one effect value of the test file.
    `elements: Html` is required, else `h.nav` does not type-check.
    ```ts
    const drawMenu = HtmlScene.make(
      Menu,
      { items: ['a', 'b'] },
      {
        elements: Html,
        view: (menu, h) =>
          h.nav(
            menu.trigger(h.button).children(menu.open ? 'Close' : 'Open'),
            menu
              .popup(h.div)
              .children(menu.item(h.button, 'a').children('A'), menu.item(h.button, 'b').children('B')),
          ),
      },
    )
    // each case: const scene = yield* drawMenu; scene.given({ open: true })
    // follows the browser when it closes the popup
    scene.fire(HtmlLocator.role('menu'), 'toggle', { newState: 'closed', oldState: 'open', open: false })
    scene.expect(Locator.text('Open')).toHaveAttribute('aria-expanded', 'false')
    // stops the page from scrolling under an arrow
    scene.fire(Locator.text('A'), 'keydown', { key: 'ArrowDown' })
    assert.isTrue(scene.defaultPrevented)
    scene.resolve(HtmlCommand.Focus, { found: true }) // else the test ends with work pending
    // leaves Tab to the browser
    scene.fire(Locator.text('A'), 'keydown', { key: 'Tab' }).expectIgnored()
    assert.isFalse(scene.defaultPrevented)
    ```
  - **Locators are constants, no `item(label)` function:** `trigger = HtmlLocator.role('button', {
    name: 'Ask again' })`, and `items = { example, shorter, simpler }`, each
    `HtmlLocator.role('menuitem', { name: /^Give an example/ })` and so on, as the hint is part of
    the name. The open menu's name is matched by `/^Ask again/`: the test's locator counts the
    `aria-hidden` arrow in it.
  - **Two suites:** `describe('Menu')` holds eleven tests, those by `HtmlPlay` over
    `ReplyCardCases.empty` with a comment saying why; `describe('ReplyCard')` holds only "shows the
    ask the user picks". The owner's exercise reads `trigger` and `items.simpler`, so keep those
    names.
  - **The arrow table:** the rows are simpler to example by ArrowDown, shorter to simpler by
    ArrowDown, simpler to shorter by ArrowUp. Each clicks the trigger, calls
    `play.focus(items[from])`, then `play.press(key)`. The first draft found that `play.keydown(…)`
    with no `focus` left the wrap test green with the wrap gone.
  - **CSS that places the popup** (Chrome 159 and WebKit 27.2): `anchor-scope: --reply-card-menu` on
    `.reply-card__menu`; `anchor-name: --reply-card-menu` on its `[aria-haspopup]`; on its
    `[role='menu']`, `position-anchor: --reply-card-menu; position-area: bottom span-right; margin:
    0.25rem 0`. The focused item is styled by `:focus`.
  - **Wording of the 🧪:** the one on `ClickedItem`'s `.run(…)` says that Chrome alone shows nothing
    until the file is saved with the menu open. The ones on a close and on `$.set({ open: false })`
    say that after the undo the menu is open again and Escape closes it. The one on `onEmit` says
    that the ask shown does not change, never that none appears. In the browser wait for the
    highlight before the next key: the focus follows the browser's toggle.
  - **Never write** that a `click` handler in place of `popovertarget` reopens the menu; the first
    draft tried it in Chrome and it did not. Make no claim about which side wins under Radix's
    `asChild`: nobody checked it.
  - **The exercise's solution, not committed:** `PressedTrigger: {}`; `PressedTrigger: ($) =>
    $.set({ open: true }).run(HtmlCommand.focus(Item.at($.props.items[0]), silent))`; on the
    trigger, `.on('keydown', ({ key }) => (key === 'ArrowDown' ? MenuMessage.PressedTrigger() :
    undefined), { preventDefault: true })`. Run it once: red before, 13 passed after.
  - **Browsers and servers you start are stopped by the PID you started**, never by a `pkill`
    pattern (`destroy-or-expose-only-on-the-owners-word`).
- `[N:ai]` Built whole as `L6.2` by an `implementer` (`opus high`) in the worktree
  `effect-ui-L3-L6-lessons`, one commit: 574 lines in four files and five lines of the app, twelve
  tests. Run by it, against what the `shaper` left unverified: `make ui-learning-dev` with L6 beside
  L2 to L5, each 🧪 on the page in headless Chrome, and WebKit 27.2 for the focus after Escape.
  Where it left the Shape: `h.small.children(hint)` for `h.small(hint)`, as the five lessons
  before it write `.children(…)`; `ReplyCardModel` and `ReplyCardMessage` are exported, as the
  earlier lessons' are; the 🧪 on `ClickedItem`'s `.run(…)` says "press Enter, and nothing opens",
  which he can see, where the Shape said "the button has no focus"; the exercise's test also
  asserts that the menu is open.
- `[N:ai] Reviewed to L6.2`, by Intent (`opus medium`), Rules (`opus medium`) and Hunt (`opus
  high`); their first run was lost to a network failure and they ran again. 22 findings and notes,
  none dropped (matched to their ends and read in the code at `L6.3` by a fourth reader, `opus
  medium`). Fixed in `L6.3 (REVIEW)`, where the code now leaves the Shape:
  - Tests: 21, 18 of `Menu` and 3 of `ReplyCard`, where the Shape says twelve. Six behaviours no
    test saw have one each: `popover` `'auto'`, `aria-haspopup` (the Shape's "no test sees it" no
    longer holds), `type: 'button'` on the trigger and on an item, Cmd with an arrow, Home, End,
    the item's hint and the button's arrow; "closes on a pick" also asserts that the menu is gone.
  - The exercise is two tests of one act each, "opens by ArrowDown on the closed button" and
    "leaves ArrowUp on the closed button to the browser", as the one test passed for a guard
    copied from the same file; the honest answer passes 23 of 23.
  - `silent` is gone: the three focus calls take `() => Component.noop`, explained in STEP 5.
    `PressedKey` uses `UndefinedOr.map` and `UndefinedOr.match` for the Shape's two ternaries.
  - The 🧪 on `preventDefault` names a window about 130 px high and the first ArrowDown (seen: 35
    px scrolled without the option, 0 with it); a new 🧪 sets `'manual'` and fails "lets the
    browser close the popup"; STEP 6 cites `ui/Component.ts › Headless` for the Shape's
    `View.ts › Child`, and says why a key that leaves the Model alone draws the parts twice.
  - Not added: the Shape's STEP 5 remark that "follows the browser when it closes the popup" fails
    once a close also moves the focus; Intent lists it as minor, and the lesson runs without it.
- `[N:ai]` `Menu`'s message, events and Model are unexported, where every earlier lesson exports
  its Model and message (Rules, `one-concept-one-form`, form). The Shape writes them so and nothing
  outside the file reads them; `L6.3`'s body names the departure and its cost. The owner's word
  exports them or keeps it; the pick the build takes is to keep.
- `[N:ai]` The budget: 651 lines after `L6.3` against 510, nothing cut: the review added nine
  tests. The owner's word takes the overrun or names a cut.
- `[N:ai]` Seen by the session: `make check` in the lab's tree at `L6.4`, exit 0, 584 unit tests in
  91 files and 127 e2e; `bun --bun vitest run --project unit apps/ui-learning`, 58 passed in 8
  files. The page was seen by the `implementer` and by Hunt in headless Chrome, and the focus in
  WebKit's engine by the `implementer`; Safari itself, Firefox and a screen reader were not run,
  and that a menu inside a form would submit it without `type: 'button'` is a fact of HTML nobody
  ran.
- `[Q]` The owner, after L4 to L6: "Could you explain more about these types of composition,
  trade-offs, use cases, phylosophy and patterns: - view functions - slots - headless".
- `[A:ai]` Answered in chat from four `researcher` runs, each read by a second that tried to refute
  its claims: 136 claims, 41 of them corrected. Two questions pick the form. Does the piece need an
  instance: a Model, a Command, an id of its own, shared state, a boundary for a failure, code
  loaded later? Without one it is a function of `h`. With one, who draws: the component owns the
  frame and its caller fills holes (`slots`), or the caller draws all of it (`parts`). The guide's
  rule is `repos/effect/ai-docs/src/90_ui/02_composition/40_slots.ts:16-19`, the function's limit
  `01_basics/60_view-functions.ts:74`. The kit declares no slot: `parts:` stands in 42 of its
  files and `slots: [` in none. What the answer holds and no lesson does is a line of Later.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/l06-headless/`: `reply-card.ts`, a `Menu` without markup and the card that
  draws it, read as STEP 1 to 6, its CSS, 21 tests and two workbench cases.
- The answer: a headless component owns the state, the keys and the focus, and hands its caller
  `parts` to draw with; the caller's markup and class stay the caller's, and a pick comes back
  through `onEmit`.
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l06-headless` (21 passed), and
  `make ui-learning-dev`, then `/l06-headless` and `/__workbench/`.

## L7 — Several parts, one unit

Learn step. Question: what do compound components become?

Reference: the guide's `Tooltip`s, which share one provider's state. No example app holds only this, so the guide's file runs as it is inside a copy of `counter`, outside the repository (P2), from this worktree's root:

```sh
mkdir -p ~/effect-ui-examples
cp -R repos/effect/examples/ui/counter ~/effect-ui-examples/shared
cp repos/effect/examples/ui/tsconfig.base.json ~/effect-ui-examples/
cp repos/effect/ai-docs/src/90_ui/05_state/40_shared-state.ts \
  ~/effect-ui-examples/shared/src/FormatToolbar.ts
cd ~/effect-ui-examples/shared
sed -i '' 's/"workspace:[^"]*"/"4.2.1"/' package.json
sed -i '' 's/Counter/FormatToolbar/g' src/main.ts
bun install && bun add -d @effect/platform-node@4.2.1
bun --bun vite           # press Tab twice: "Bold (Ctrl+B)", then "Italic (Ctrl+I)" in its place
```

When another process holds port 4774, Vite prints that the devtools "could not start", and the page runs without them. Read next: the anatomy at the top of `repos/effect/packages/effect/src/ui/kit/Accordion.ts`, then its `AccordionItem`; for one headless component over another, `repos/effect/ai-docs/src/90_ui/03_headless/20_composing-headless-components.ts`.

Budget: reference (110 lines or so, one file) + 545 lines of ours, comments counted. The `shaper`'s draft ran at 495: component 281 (100 without comments and blank lines), test 147, CSS 55, cases 12.

### Shape

Drafted by the `shaper` in a temp copy at 4.2.1 and revised on its Rules and Design passes: type-checked, linted, tested, each 🧪 made and undone, each code line of the component deleted in turn, the page driven in headless Chrome. Built before the owner settles it, on his word to build ahead: each line that waits for him names the pick the build takes meanwhile.

Already there:

- The app, `/<folder>` for each lesson, the workbench (L1); a need carried in a component's type (L2); events up and `key` (L3); styling by attributes (L4); a headless component, `parts`, `p.id`, and the other form of a compound, a part that takes a value: `menu.item(h.button, text)` (L6).
- **A button and content that opens, `CollapsiblePanel`** (L5, `apps/ui-learning/l05-slots/chat-pins.ts:50`), used for pinned messages too. It is not reused: it keeps its own `isOpen`, so two of them never close each other, and it owns its frame. STEP 2 says so.
- No shared state in the project's own code, searched: `shares: {`, `reads: {`, `$.send(` in `apps`, `packages`, `kernel`, `application`, `runtime`.

Decisions:

1. L7 stands on Fit's picks he has not answered: Assumed 12 c, 13 b, 19 b, 22 a and 23 b. By the last the open section leads: its title alone is bold and in the accent colour, the closed titles are plain and the signs muted. With none open the two titles are equals. Judged on a blurred page with either section open.
2. `comment-says-why` (form) is bent as in L1; its end is Fit's `[Q:ai] 3`.
3. **An accordion written by hand bends a line of `.claude/CLAUDE.md`**, "The library for a capability is a module of `effect` or `@effect/*` where one serves": `effect/ui/kit`'s `Accordion` serves. As with L6's menu, the owner's words ask for it: "how to struct bit components splitted to sub components as single unit like compount components", and "how it works" (Assumed 71). Cost: a second accordion beside the kit's, without what 4 lists as left out.
4. **The precedents' mechanisms** (`new-abstraction-copies-its-precedent`, strict), each copied or left with its reason:

   | From | Copied | Left out, and why |
   |---|---|---|
   | the guide's `TooltipProvider` | the state is an ordinary Model; a small `value`; `receives` as facts; no parts of its own; a name of its own, as the name is the key in the type | `restore: false`: only a Router saves a Model for Back, and the lessons have none before L17. "Put normal components directly under a provider": `Section` is headless and stands there, yet it reads the group and is drawn again by each change anyway; STEP 4's ⚡ gives the advice for what is slow to draw |
   | the kit's `Accordion` and `AccordionItem` | a root that shares, an item that reads and sends; the item named by its caller; `region`, `aria-labelledby`, `aria-expanded`, `type="button"`; a closed panel hidden, as under `keepMounted` | the caller's `value` and `Toggled` (Assumed 73); `multiple`, `disabled`, `orientation`, `index`, `aria-controls`, `Settled` and an animated height: no caller here asks (`behaviour-only-as-asked`); `data-open` and `data-closed`: the CSS reads `aria-expanded`; `hiddenUntilFound`: by its doc, the browser's find-in-page can then open a closed panel, and ours stays unfound; the shared value's `schema`: it encodes the value for the Wire, which no lesson here has |

   When a group is missing, the library's own refusal serves: the type, then the console's sentence.
5. First of its kind: a component that shares its state, `SectionGroup`, and one that reads it, `Section`. No data model, deployed contract or case never deferred.
6. **The lesson shows less than its entry in `research/lessons.md`.** The part that takes a value is a table at the end that points at L6, not a second build (Assumed 70). `p.child` is one sentence and two sources to open (Assumed 72).
7. **A save reloads the page**, as in L2, L5 and L6: `ui/html/internal/hotOn.ts › plain` swaps no component that shares or reads. Every Model survives, so an open section is open again. A save of the CSS does not reload.
8. Open: Assumed 70, 72, 74, 77 and 78. Decided: 71, 73, 75 and 76.

```text
click on "Note" ─ClickedTrigger─▶ Section ─$.send─▶ SectionGroup ─▶ open: 'note'
                                                         │
every Section below it, wherever it is drawn ◀──shares───┘
  its id is open  ─▶ its panel shows
  any other id    ─▶ its panel hides, so opening one closes the one before

ChatDetails ──▶ SectionGroup ──view──┬─▶ Section 'pinned'
                                     └─▶ ChatNote ──▶ Section 'note'
```

| React | Here |
|---|---|
| `createContext` and its `Provider` | `SectionGroup`, `shares` |
| `useContext` in each part | `Section`, `reads` |
| the function the context hands down | `$.send(SectionGroup, …)`, `receives` |
| "must be used within `<Accordion>`", thrown when it runs | a type, `Shared<'SectionGroup'>`, which `make typecheck` refuses |

**The lesson**, `apps/ui-learning/l07-compound/`:

| Unit | What it holds | Neighbour |
|---|---|---|
| `chat-details.ts` › `SectionGroup` | which section is open, and the rule "one at most"; STEP 1 | first of its kind, searched: `shares: {` outside `repos` and `docs`; its form, `repos/effect/ai-docs/src/90_ui/05_state/40_shared-state.ts`, `TooltipProvider` |
| `chat-details.ts` › `Section` | a trigger and a panel, headless; reads the group, sends to it; STEP 2. Unlike `Menu` it hands its caller no `open`: the CSS draws the sign from `aria-expanded`, and no caller reads it | `apps/ui-learning/l06-headless/reply-card.ts:76`, `Menu`; by purpose, `apps/ui-learning/l05-slots/chat-pins.ts:50`, `CollapsiblePanel` |
| `chat-details.ts` › `ChatNote` | a note with a state of its own, in a section; STEP 3 | `apps/ui-learning/l04-view-functions/draft-preview.ts:110` |
| `chat-details.ts` › `ChatDetails` | the group, with a pinned message and the note in it; STEP 4 | `apps/ui-learning/l06-headless/reply-card.ts:228`, `ReplyCard` |
| `chat-details.css` | `.chat-details`, its triggers found by `h3 > [aria-expanded]`, its panels by their role | `apps/ui-learning/l06-headless/reply-card.css:1` |
| `__tests__/chat-details.test.ts` | ten tests: three of the group, four of a section, three of the page | `apps/ui-learning/l06-headless/__tests__/reply-card.test.ts:1` |
| `__tests__/testing/chat-details.test-fixture.ts` | one case, `closed` | `apps/ui-learning/l06-headless/__tests__/testing/reply-card.test-fixture.ts:1` |

Each component, its message and each Model with a field are exported, as in L1 to L5; the two empty Models are written inline, as in `apps/web/app/web-page.ts:16`.

The app gains four lines: the alias `#testing/l07-compound/*` in `package.json`, an `@import` in `styles.css`, and in `main.ts` the import of `ChatDetails` and `'l07-compound': BrowserHost.mount(ChatDetails, {}, root)`, last in the table.

```ts
export const SectionGroupModel = Schema.Struct({ open: Schema.Option(Schema.String) })

export const SectionGroupMessage = UiSchema.TaggedEnum({ ToggledSection: { id: Schema.String } })

export const SectionGroup = Html.component({
  message: SectionGroupMessage,
  model: SectionGroupModel,
  name: 'SectionGroup',
  shares: { receives: ['ToggledSection'], value: ({ model }) => ({ open: model.open }) },
}).make({
  init: () => ({ open: Option.none() }),
  update: {
    ToggledSection: ($, { id }) =>
      $.set({ open: Option.contains($.model.open, id) ? Option.none() : Option.some(id) }),
  },
})

export const SectionMessage = UiSchema.TaggedEnum({ ClickedTrigger: {} })

export const Section = Html.component({
  message: SectionMessage,
  model: Schema.Struct({}),
  name: 'Section',
  props: Schema.Struct({ id: Schema.String }),
  reads: { group: SectionGroup },
}).make({ init, parts, update })

parts: (p) => {
  const isOpen = Option.contains(p.reads.group.open, p.props.id)
  const triggerId = p.id('trigger')
  return {
    panel: p.part('div', (b) =>
      b.attrs({ 'aria-labelledby': triggerId, hidden: isOpen ? undefined : '', role: 'region' }),
    ),
    trigger: p.part('button', (b) =>
      b
        .id(triggerId)
        .attrs({ 'aria-expanded': `${isOpen}`, type: 'button' })
        .on('click', SectionMessage.ClickedTrigger()),
    ),
  }
}
update: {
  ClickedTrigger: ($) =>
    $.send(SectionGroup, SectionGroupMessage.ToggledSection({ id: $.props.id })),
}

export const ChatNoteModel = Schema.Struct({ text: Schema.String })
export const ChatNoteMessage = UiSchema.TaggedEnum({ UpdatedText: { text: Schema.String } })
export const ChatNote // UpdatedText: ($, { text }) => $.evolve({ text })
// its view is one Section(h, { props: { id: 'note' }, view })

export const ChatDetails // no message (Schema.Never), an empty Model; its view:
SectionGroup(h, {
  view: () => h.div.class('chat-details').children(Section(h, { … }), ChatNote(h, {})),
})
```

Library constructs, under `repos/effect/packages/effect/src/ui/`: `Shared` `Component.ts:353`; `send` `Component.ts:918`, `:1051`; `Headless` `Component.ts:1705`; "only a headless component can share state" `Component.ts:4731`; `nearest` and `refresh` `internal/sharedRun.ts:128`, `:273`; `plain` `html/internal/hotOn.ts:229`; a test's `shared` and `sent` `testing/Steps.ts:454`, `:600`. `Option.contains`: `repos/effect/packages/effect/src/Option.ts:2183`.

What each added thing is for:

- `SectionGroup`: without it each section knows only itself, and opening one closes no other.
- `Section` apart from the group: without it the ids, `aria-expanded` and `hidden` are written again for each section.
- `ChatNote` as a component: it shows a section drawn where `ChatDetails` cannot see it, with a state of its own. Without it a part that takes a value would do, and shared state would have no reason.
- `receives`: without it `$.send` does not compile.
- `id`: which section is open, by name; the devtools show it (Assumed 78).
- `hidden`: without it a closed panel shows. `role="region"` with `aria-labelledby`: gives the panel its trigger's name. `aria-expanded`: says the state, and the CSS finds the trigger by it. `type="button"`: without it a trigger in a form submits it.
- The note's first text: with an empty note, `.value(model.text)` could be deleted with all checks green.
- `h3 >` in the CSS: without it the button of L6's menu, drawn in the note's panel, becomes 446 px wide, `display: flex`, with a second sign (seen in Chrome). L5's CSS warns of the same.
- `content: '+' / ''` in the CSS: seen in Chrome's accessibility tree, the trigger is named "Note", with no sign.

What each step says, beside the code:

| Step | ⚛️ replaces | 🔬 `ui/` source | ⚠️ trap |
|---|---|---|---|
| 1 `SectionGroup` | `createContext`, and a `Provider` with a `useState` | `internal/sharedRun.ts › refresh` | only a headless component can share; its caller can neither start with a section open nor learn which one is |
| 2 `Section` | `useContext`, and the `throw` when it is `null` | `internal/sharedRun.ts › nearest`; `Component.ts › Shared` | nothing checks that two sections have two ids; a copy of the shared value in the Model would go stale; the type knows the group by its `name` alone |
| 3 `ChatNote` | an `<Accordion.Item>` in a component of yours | none | it compiles with no group in sight: its type carries the need to whoever draws it |
| 4 `ChatDetails` | `<Accordion>…</Accordion>` | `Component.ts › Headless` | a second `Section` beside the first needs a `key`, or the whole group fails to draw |

- Step 2 also sets the lesson apart from L5: `CollapsiblePanel` keeps an `isOpen` of its own, and it was the whole frame, where `panel` here is only the part that opens. The word is the kit's.
- ⚠️ Step 2, on the name: another component named `'SectionGroup'` compiles above a section, and the section stays blank. The console says "a different component with the same name is above it".
- ⚡ Step 1: share little, as whatever changes in `value` draws every reader again.
- ⚡ Step 4, counted on the page: a click on a trigger runs the group's `view` and both sections' `parts` and `view`, and neither `ChatDetails`' view nor `ChatNote`'s. A key typed in the note runs `ChatNote`'s view and its section, and not the group's. So what is slow to draw goes in a component with a `view`, as `ChatNote`: a click on a trigger skips it.
- The file closes with the choice. One view draws every item and gives their list: a part with a value, as L6's menu and the library's `Tabs`. An item is drawn by another component, or has a state of its own: shared state, as here and in the library's `Accordion`.
- ⚠️ in the CSS: `hidden` is only the browser's `display: none`, so `display: grid` on the panel shows a closed one (seen on the page). And the `h3 >` above, with its condition: a section drawn elsewhere looks the same as long as it draws an `h3` around its trigger.

The 🧪 lines, each run, with every test that failed:

| Change | Fails | On the page |
|---|---|---|
| in `ToggledSection`, write `$.set({ open: Option.some(id) })` | closes the section that is open | a section opens and closes the other, but a second click no longer closes it |
| give the note the id `'pinned'` | closes the first section once the user opens one that another component drew | each click opens or closes both |
| delete `hidden` | hides its panel while the group says another is open; closes the first section …; keeps what the user typed … | both panels always show, only the titles change |
| in `ClickedTrigger`, write `$.model` for `$.send(…)` | asks the group to toggle it once the user clicks its trigger; the three tests of `ChatDetails` | a click changes nothing |
| draw `ChatNote` beside the group | the three tests of `ChatDetails`, and `make typecheck` there and at `main.ts`: `Shared<"SectionGroup">` is missing | the note is gone; the console says that its section "reads the shared state of SectionGroup, and no SectionGroup is above it" |

In the devtools: five instances. One click is two rows, `ClickedTrigger` of `Section[]`, then `ToggledSection` of `SectionGroup[]`, which names the section it was sent from.

States: none open, or one of the two. Loading, partial and error do not exist, as nothing here waits.

Examples:

- `describe('SectionGroup')`: given no open section, the other one open, or this one open, when the group hears `ToggledSection`, then this one, this one and none is open. · `Story`, a table of three rows
- `describe('Section')`: given a section alone, when the group's value names it, then its panel shows under its trigger's name and `aria-expanded` is `true`; when the value names another, then the panel is absent and `aria-expanded` is `false`. · `HtmlScene` with `scene.shared`, two tests
- Given the same, when the user clicks its trigger, then the group is sent `ToggledSection` with its id. · the same scene, `scene.sent`
- Given the same, then its trigger is of type `button`. · the same scene
- `describe('ChatDetails')`: given the pinned message open, when the user opens the note, which another component drew, then the note shows and the pinned message is gone. · `HtmlPlay`
- Given both closed, when the user opens the note, then it shows its first text. · `HtmlPlay`
- Given a text typed in the note and its section closed, when the user opens it again, then the text is there. · `HtmlPlay`

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l07-compound    # 10 passed
make ui-learning-dev                                                 # open /l07-compound
```

- `/l07-compound`: open "Pinned message", then "Note": the first closes. Type in the note, close it, open it again. Then read *Messages* in the devtools.
- `/__workbench/`: `ChatDetails/closed`.

Your change, if `[Q:ai] 1` of L1 is a yes: a "Close" button that closes whichever section is open, disabled while none is. It is a new part of the unit, `CloseButton`, a component that reads the group and sends to it; no line of `SectionGroup` or `Section` changes. Paste this at the end of `describe('ChatDetails')`:

```ts
it.effect.each([
  { ...pinned, name: 'the pinned message' },
  { ...note, name: 'the note' },
])('closes $name once the user clicks Close', ({ panel, trigger }) =>
  Effect.gen(function* () {
    const close = HtmlLocator.role('button', { name: 'Close' })
    const play = yield* HtmlPlay.fromCase(ChatDetailsCases.closed)
    yield* play.expect(close).toBeDisabled()
    yield* play.click(trigger)
    yield* play.expect(panel).toExist()

    yield* play.click(close)

    yield* play.expect(panel).toBeAbsent()
    yield* play.expect(close).toBeDisabled()
  }).pipe(Effect.provide(TestHost.layer())),
)
```

Two rows red before, 12 passed with the honest answer. Red too: a button never disabled, one that closes only the note, one that toggles both ids, one that sends nothing, one inside a panel. A button beside a section's heading passes, and the file says so.

Assumed, open; strike one to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 70:` Are both forms of a compound built? (a) Shared state is built, and the part with a value is a table that points at L6's `menu.item(h.button, text)`. (b) Both, side by side, as `research/lessons.md` says. Pick: a; he has read and run the second form. Cost: no page shows one set of sections in both forms. Cost of b, not drafted: a second component with its own tests.
- `[N:ai] Assumed 72:` Where is `p.child`, one headless component built over another? (a) One sentence at the end, the guide's file and the library's `AccordionItem` to open. (b) `Section` split over a headless `Disclosure`, as the library does. Pick: a, the least that answers the question; Fit's own line for L7 does not name it. Cost: he reads it and does not run it. It becomes a line of `Later`.
- `[N:ai] Assumed 74:` What are the sections? (a) A chat's details, a pinned message and a note. (b) A FAQ, as in the library's doc, against Fit's Assumed 3. Pick: a. Cost: the pinned message is a fixed text.
- `[N:ai] Assumed 77:` Which change does he write? (a) A `CloseButton`, a new reader and sender. (b) Several sections open at once, which turns the lesson's own tests red. Pick: a; it uses `reads` and `$.send` and leaves the group alone. Cost: he writes no `shares` himself.
- `[N:ai] Assumed 78:` How does a section get its `id`? (a) A prop its caller types, as the kit's `AccordionItem` takes `value`. Cost: two sections with one id open together, which a ⚠️ and a 🧪 say. (b) Its own generated id, `p.id('trigger')`, as the guide's `Tooltip`. Gain: the prop, that ⚠️ and that 🧪 go, as two are never the same. Cost: the devtools show `_1b_ChatDetails_…-trigger` where they show `'note'`, two tests read the id off the trigger, and it leaves the kit's form. The Design pass ran b: it type-checks and the page behaves the same. Pick: a, for the name in the devtools and in a test. No rule settles it.

Assumed, decided:

- `[N:ai] Assumed 71:` Do we write an accordion, or take the kit's? (a) Write a small one. (b) Style `effect/ui/kit`'s. Pick: a, by the owner's words in `Decisions:` 3 (`two-rules-pull-apart`, step 1), and L9 is the kit's.
- `[N:ai] Assumed 73:` Who owns which section is open? (a) The group's Model. (b) The caller, by a prop and an event, as the library's `Accordion`. Pick: a, by `behaviour-only-as-asked`: no caller here starts with one open or asks to hear of a change, as L6's Assumed 62 settled for its menu. Cost: the caller can do neither, and no workbench case can show an open section.
- `[N:ai] Assumed 75:` One file or several? (a) One, four components read top to bottom. (b) `Section` and its group in their own file, as `name-carries-its-role` (form) leans. Pick: a: two neighbours agree on it, `l05-slots/chat-pins.ts` and `l06-headless/reply-card.ts` (`tier-sets-how-a-rule-is-read`); L5's and L6's own picks of it, Assumed 50 and 65, still wait for his word, and a no there changes this one. Cost: the file does not show that the group knows nothing of chats.
- `[N:ai] Assumed 76:` What becomes of a closed panel? (a) It stays drawn, with `hidden`. (b) The part answers `undefined` and the caller draws nothing, as the kit does by default; L5's `CollapsiblePanel` takes its closed body off the page too (`apps/ui-learning/l05-slots/chat-pins.ts:95`). Pick: a, by `minimal-inside-each-unit`: no caller has to check. Cost: it departs from L5's form, a closed panel's content is drawn, and a `display` in the CSS shows it.

Questions: none of its own.

### Notes

- `[N:ai]` The plan's review, Rules and Design, before the owner reads it. Applied by the `shaper` in this Shape and in the draft: the precedents' mechanisms are listed (`new-abstraction-copies-its-precedent`, strict); the note's text is written by `$.evolve`, and every message, component and Model with a field is exported (`one-concept-one-form`); the open section leads (`screen-ranks-its-elements`, by Fit's Assumed 23 b); L5's `CollapsiblePanel` is named; the type's blind spot, a second group of the same name, is a ⚠️; the CSS no longer restyles a menu drawn in a panel; the ⚡ of STEP 4 says what to do with it; Assumed 73 and 75 moved to decided, 78 to open. Not taken: a section that names itself, now Assumed 78 b, and one drawing for both sections, which the Design pass itself advises to leave.
- `[N:ai]` For the lab's `Later`: "One headless component over another, `p.child` — `repos/effect/ai-docs/src/90_ui/03_headless/20_composing-headless-components.ts` — open", for L9 to weigh.
- `[N:ai]` Built as `L7.2` (an `implementer`, `opus medium`) from the `shaper`'s draft, byte for
  byte, and corrected as `L7.3` on its Intent, Rules and Hunt passes: 8 findings fixed, none
  declined, none left to the owner beyond this Shape's own picks. One run of the workflow
  `effect-ui-build-lesson`: 5 agents, 726,949 tokens, 978 seconds. Where the lesson now differs
  from the Shape above:
  - The ⚡ of STEP 4 advised the wrong thing (`as ChatNote`). It now says a component of its own in
    the panel, `section.panel(h.div).children(SlowList(h, {}))`, and that what is written straight
    in the panel is drawn again by each click (seen by the fix pass in headless Chrome, by logs).
    `Decisions:` 4's `TooltipProvider` row still reads the old way.
  - Tests: 11, not ten. New: "shows the pinned message once the user opens its section", as the
    pinned text could be deleted with all checks green; the triggers are looked up inside their
    heading, as either `h3` could be deleted so.
  - The 🧪 on `hidden` fails two tests, not three; `$.model` and the note beside the group fail
    four tests of `ChatDetails`.
  - A new ⚠️ in STEP 4: no test sees `.class('chat-details')`, and what the page shows without it.
  - The exercise's pasted test lost its two checks before the act (`case-reads-whole`) and expects
    `type="button"`; the honest answer gives 13 passed.
- `[N:ai]` The budget: 509 lines against 545.
- `[N:ai]` Seen by the session: `make check` in the lab's tree at `L7.4`, exit 0, 595 unit tests
  in 92 files and 127 e2e; `bun --bun vitest run --project unit apps/ui-learning/l07-compound`, 11
  passed. The page (clicks, keyboard, reloads, the devtools' rows, the other lessons' URLs) was
  seen by the `implementer` and by Hunt in headless Chrome, not by the session; Safari, Firefox
  and a screen reader were not run.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/l07-compound/`: `chat-details.ts`, a group and its sections that share one
  state, read as STEP 1 to 4, its CSS, 11 tests and its workbench cases.
- The answer: the group `shares` which section is open, each section `reads` it and asks by
  `$.send`; a section another component draws still belongs to the group above it.
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l07-compound` (11 passed), and
  `make ui-learning-dev`, then `/l07-compound` and `/__workbench/`.

## L8 — A part that adapts to its place

Learn step. Question: how does a part change by where it stands?

Reference: the guide's nested groups. No example app nests a provider, so the guide's file runs inside a copy of `counter`, outside the repository (P2), from this worktree's root:

```sh
mkdir -p ~/effect-ui-examples
cp -R repos/effect/examples/ui/counter ~/effect-ui-examples/groups
cp repos/effect/examples/ui/tsconfig.base.json ~/effect-ui-examples/
G=repos/effect/ai-docs/src/90_ui/05_state
cp $G/50_nested-providers-and-reports.ts ~/effect-ui-examples/groups/src/SyncSettings.ts
cd ~/effect-ui-examples/groups
sed -i '' 's/"workspace:[^"]*"/"4.2.1"/' package.json
sed -i '' -e 's/Counter/SyncSettings/g' -e 's/SyncSettings, {}/SyncSettings, { readOnly: false }/' src/main.ts
bun install && bun add -d @effect/platform-node@4.2.1
bun --bun vite
# untick "Sync notes": the two boxes under it are greyed out and keep their ticks
# then write readOnly: true in src/main.ts: all three are greyed out
```

Read next: `repos/effect/ai-docs/src/90_ui/05_state/40_shared-state.ts` (115 lines), then the example at the top of `repos/effect/packages/effect/src/ui/kit/Fieldset.ts`, the library's own nested group.

Budget: reference (146 lines, one file) + 560 lines of ours, comments counted. The `shaper`'s draft came to 506: component 249, test 188, CSS 56, cases 13.

### Shape

Drafted by the `shaper` in a temp copy at 4.2.1 and revised on its Rules and Design passes: type-checked, linted, tested, each 🧪 made and undone, the page driven in headless Chrome. Built before the owner settles it, on his word to build ahead: each line that waits for him names the pick the build takes meanwhile.

Already there:

- The app, `/<folder>` for each lesson, the workbench (L1); events up and `key` (L3); a caller's class, CSS tokens and `data-` attributes (L4); slots (L5); a component with no `view` (L6); `shares` and a required read (L7, by Fit).
- No shared state in the project's own code, searched: `shares:`, `reads:` in `apps` and `packages` (two prose comments, no use).

Decisions:

1. L8 stands on four picks of Fit he has not answered: Assumed 12 c, 13 b, 19 b and 23 b. Assumed 22 does not arise, as this Model has no missing value.
2. `comment-says-why` is bent as in L1; its end is Fit's `[Q:ai] 3`.
3. **A group written by hand bends a line of `.claude/CLAUDE.md`:** "The library for a capability is a module of `effect` or `@effect/*` where one serves". For `isDisabled` the kit's `Fieldset` serves, `Toolbar` shares a `disabled` too, and the browser has `<fieldset disabled>`. The lesson follows the owner's words instead: "how to make them reusable and adaptible to context", and "how it works". No kit part shares a size: the shared values of the 11 files that `grep -rl 'shares:' repos/effect/packages/effect/src/ui/kit` lists were read, and none is one. Cost: a second way to turn controls off beside the kit's. STEP 2 says what the browser has, and the closing comment names the kit's (Assumed 82).
4. First of its kind: `ActionGroup`, a component that only shares a value, unless L7's root is built first; and `ActionButton`'s optional read. No data model, deployed contract or case never deferred.
5. **The lesson leaves the guide in one place.** The guide says "Write `shares` before `reads`"; lint's `sort-keys` asks for the reverse. With the `schema`, which a group that reads its own kind needs in either order, both orders type-check, and the comment on `schema` says so.
6. **A save reloads the page**, as in L5 and L6, and what is pinned and locked survives. A save of the CSS does not reload.
7. Open: Assumed 80, 81, 86 and 88. Decided: 82, 83, 84, 85, 87 and 89.

```text
ChatActions
├─ ActionButton ··················· no group above ─▶ "Lock chat"
└─ ActionGroup { isDisabled }
   ├─ ActionGroup { isCompact }
   │  └─ ActionButton ············· short by the inner group, off by the outer ─▶ "Pin"
   └─ ActionButton ················ off by the outer group ─▶ "Pin chat"

click "Lock chat" ─▶ isLocked: true ─props─▶ outer group ─shares─▶ "Pin chat" off
                                                  └─reads.outer─▶ inner group ─shares─▶ "Pin" off
```

| What the place changes | Tool |
|---|---|
| one part, whose caller knows the place | a prop |
| text or behaviour, at any depth | a shared value |
| only the look, at any depth | a CSS variable, set above and read below |

**The lesson**, `apps/ui-learning/l08-context/`:

| Unit | What it holds | Neighbour |
|---|---|---|
| `chat-actions.ts` › `ActionGroup` | the place's two facts, combined with the group around it; no markup; STEP 1 and 2 | L7's root once built; else first of its kind, searched: `shares:` in `apps`, `packages`; its form, `repos/effect/packages/effect/src/ui/kit/Fieldset.ts` |
| `chat-actions.ts` › `ActionButton` | a button that reads a group or none; STEP 3 | `apps/ui-learning/l03-children/chat-row.ts:63` |
| `chat-actions.ts` › `ChatActions` | the page: one button in three places; STEP 4 and 5 | `apps/ui-learning/l05-slots/chat-pins.ts:113` |
| `chat-actions.css` | `.action-button`, which reads the variable; `.chat-actions__header`, which sets it | `apps/ui-learning/l05-slots/chat-pins.css:8` |
| `__tests__/chat-actions.test.ts` | fifteen tests: four of the group, three of the button, eight of the page | `apps/ui-learning/l06-headless/__tests__/reply-card.test.ts:39` |
| `__tests__/testing/chat-actions.test-fixture.ts` | three cases, `locked`, `pinned` and `unlocked` | `apps/ui-learning/l05-slots/__tests__/testing/chat-pins.test-fixture.ts:12` |

The app gains four lines: the alias `#testing/l08-context/*` in `package.json`, an `@import` in `styles.css`, and in `main.ts` an import and `'l08-context': BrowserHost.mount(ChatActions, {}, root)`, last in the table.

```ts
// chat-actions.ts
export const ActionGroup = Html.component({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'ActionGroup',
  props: Schema.Struct({
    isCompact: Schema.optionalKey(Schema.Boolean),
    isDisabled: Schema.optionalKey(Schema.Boolean),
  }),
  reads: { outer: { optional: true, provider: 'self' } },
  shares: {
    schema: Schema.Struct({ isCompact: Schema.Boolean, isDisabled: Schema.Boolean }),
    value: ({ props, reads }) => ({
      isCompact: props.isCompact ?? false,
      isDisabled: (props.isDisabled ?? false) || (reads.outer?.isDisabled ?? false),
    }),
  },
}).make({ init: () => ({}), update: ($) => $.model })

const ActionButtonMessage // ClickedButton {}
const ActionButtonEvents  // Clicked {}
export const ActionButton // props { target: String, verb: String }
// reads: { group: { optional: true, provider: ActionGroup } }
// view: const isCompact = group?.isCompact ?? false
//   .attr('data-compact', isCompact ? '' : undefined)
//   .disabled(group?.isDisabled ?? false)
//   .children(isCompact ? verb : label)

export const ChatActionsModel   // { isChatPinned, isLocked, isMessagePinned }, each Schema.Boolean
export const ChatActionsMessage // ToggledLock {}, ToggledPinChat {}, ToggledPinMessage {}
```

Library constructs, under `repos/effect/packages/effect/src/`: `reads` and `shares` `ui/Component.ts:3805`, `:3843`; `optionalKey` `Schema.ts:2406`; `shared` of a `Scene` `ui/testing/Steps.ts:454`.

What each added thing is for:

- `ActionGroup`: without it the page passes `isLocked` and a size to every button, at every depth.
- `isDisabled` and `isCompact`: the two ways a value meets a nested group, one passed on, one not.
- `reads.outer`: without it a lock stops at the first inner group.
- `schema`: without it the read of its own kind does not type-check, whichever of `reads` and `shares` stands first.
- `optional: true` on the button: without it a button with no group ends, as "Lock chat" would.
- "Lock chat" outside each group: the same button with no group above, and the one that must stay on.
- "Pin chat": full and off at once, so a reader sees that the inner group's size does not leak out.
- `verb` and `target`: the short text is a part of the whole one, so no text is written twice.
- `aria-label`: a short button keeps its whole name.
- `data-compact`: the padding goes by the same value as the text, so "this place is compact" is said once.
- `chat-actions__header`: takes the frame off its button with no component told.

What each step says, beside the code:

| Step | ⚛️ replaces | 🔬 `ui/` source | ⚠️ trap |
|---|---|---|---|
| 1 the group | `createContext` and `<ActionGroupContext value={…}>` | `internal/sharedRun.ts › refresh`, as in L7, here from props and the group above | it adds no element, so there is nothing of it to style |
| 2 a group in a group | a provider that calls `useContext` on its own context | `internal/sharedRun.ts › nearest` | an inner group hides the outer one whole and passes on only what it says itself; to turn controls off and no more, `<fieldset disabled>` does it |
| 3 the button | `useContext`, and the default of `createContext` | `internal/sharedRun.ts › bindAll`; `› above` | an optional read is silent when the group is forgotten; what fills a slot reads a group around the panel, and never one that the panel's own view puts around the slot, as React's context would; a padding set by the caller's class would say "compact" twice |
| 4 the page | `value={{ … }}` with no `useMemo`, which runs each consumer | `internal/equal.ts › sharedEqual` | none; ⚡ a click on "Pin" runs this view and one button's |
| 5 the look | a theme in a React context (in the CSS file) | none | no test sees a look, as the test's host applies no CSS; in the CSS file: the variable goes by the element, so a slot's content and a nested group get it too |

The 🧪 lines, each run, with every test that failed:

| Change | Fails | On the page |
|---|---|---|
| delete `\|\| (reads.outer?.isDisabled ?? false)` | "turns a button off from two groups up"; "turns both pins off once the user locks the chat, and keeps its message" | after "Lock chat", "Pin chat" is off and "Pin" still works; the undo keeps the chat locked |
| write `group: ActionGroup` in the button's `reads` | the eight tests of `describe('ChatActions')`; `make typecheck` too, in `main.ts` | "Lock chat" is gone, and the console says why |
| delete `.attr('data-compact', …)` | "says less in a compact group, and keeps its whole name" | "Pin" is as high as "Pin chat": 36 px, from 24 |
| put `console.log('button', label)` before the button's `return` | none | a click on "Pin" prints one line, one on "Lock chat" three |
| delete `.class('chat-actions__header')` | "stands the lock's button in the header, which quiets it" | "Lock chat" has a frame like the others |
| move the header into the first group's `div`, its button with `key: 'lock'` | "unlocks a locked chat, and keeps what is pinned" | after "Lock chat" the button that unlocks is off too, and no click on the page brings it back; the undo does |
| delete the variable in the CSS | none | "Lock chat" has a frame, with no reload |

In the devtools: six instances. A click on "Pin" is `ClickedButton` of `ActionButton[]`, then `ToggledPinMessage` of `ChatActions`. The first, opened, names the place: `ChatActions / ActionGroup[] / ActionGroup[] / ActionButton[]`.

States: locked or unlocked; the chat and the message each pinned or not. Loading, partial and error do not exist, as nothing here waits.

The screen (`screen-ranks-its-elements`, if Fit's Assumed 23 stays b), judged on a blurred page: the message leads, as the largest text; the two pins support it, each on what it pins; "Lock chat" stays quiet, in the chat's own frame, in its header and with no frame of its own. An off button is grey, so the quiet one is not taken for it.

Examples:

- Given a button in a compact group, itself in a disabled one, then it is off. · `HtmlPlay` over a two-group caller in the test file
- Given a button in two groups, then the nearest one alone sets its text: compact says "Pin"; not compact inside a compact one says "Pin message"; two silent ones say "Pin message". · the same, a table of three rows
- Given a button with no group above, then it says "Pin message" and is on. · `HtmlScene` over `ActionButton`
- Given a compact group above, then it says "Pin", is marked compact for the CSS and is still named "Pin message". · the same scene, `shared`
- Given a disabled group above, then it is off. · the same scene, `shared`
- Given the page, then the message's button says "Pin" and the chat's "Pin chat". · `HtmlPlay`
- Given the unlocked chat, when the user clicks "Lock chat", then both pins are off and the message stays. · `HtmlPlay`
- Given a locked chat with its message pinned, when the user clicks "Unlock chat", then "Lock chat" is back, both pins are on and the message is still pinned. · `HtmlPlay`
- Given the unlocked chat, when the user pins or unpins the message or the chat, then that one alone changes, and its button offers the way back. · `HtmlPlay`, a table of four rows over the whole Model
- Given the page, then the lock's button stands in the header that quiets it. · `HtmlPlay`

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l08-context    # 15 passed
make ui-learning-dev                                                # open /l08-context
```

- `/l08-context`: compare the three buttons; click "Lock chat", then "Unlock chat", then "Pin"; read the last click in the devtools.
- `/__workbench/`: `ChatActions/locked`, `ChatActions/pinned`, `ChatActions/unlocked`.

Your change, if `[Q:ai] 1` of L1 is a yes: a group that does not say whether it is compact takes that from the group around it, and one that says so keeps its own word. It is one line of `ActionGroup`. The lesson also names the two sentences the change makes false, STEP 2's and the CSS file's, as his to correct. Paste this test at the end of `describe('ActionGroup')`; its first row fails:

```ts
it.effect.each([
  { inner: {}, name: 'a silent group is compact too', text: 'Pin' },
  { inner: { isCompact: false }, name: 'a group that says no is not', text: 'Pin message' },
])('in a compact group, $name', ({ inner, text }) =>
  Effect.gen(function* () {
    const play = yield* drawInGroups({ inner, outer: { isCompact: true } })

    yield* play.expect(buttons.pinMessage).toHaveText(text)
  }).pipe(Effect.provide(TestHost.layer())),
)
```

Assumed, open; strike one to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 80:` What do the buttons do? (a) Pin a message, pin a chat, lock the chat. (b) Ask again, off while a Run is active. (c) The guide's sync settings, against Fit's Assumed 3. Pick: a; one click shows the lock reach both depths, with no data behind it. Cost: "lock" is a word of this lesson, not of the product. Cost of b: a Run that ends needs a Command.
- `[N:ai] Assumed 81:` How do the two values meet a nested group? (a) `isDisabled` is passed on, `isCompact` is not. (b) Both are passed on. Pick: a; both behaviours stand side by side, and b is the change he writes. Cost: a silent group inside a compact one is full-sized until then.
- `[N:ai] Assumed 86:` How does a button know its short text? (a) Two halves, `verb` and `target`. (b) `label` and `shortLabel`, which writes "Pin" twice (`one-source-per-fact`). (c) An icon. Pick: a. Cost: the short text is always the first word of the whole one. Cost of c: an icon to draw, which no lesson has.
- `[N:ai] Assumed 88:` Which change does he write? (a) A silent group takes the size around it: one line, one file. (b) A second reader, a note "The chat is locked". Pick: a; it is the choice each nested provider meets. Cost: he writes no new component.

Assumed, decided:

- `[N:ai] Assumed 82:` Is `isDisabled` a shared value, or the browser's `<fieldset disabled>`? (a) A shared value. (b) The element, and the lesson shares only the size. Pick: a, by the owner's words quoted in `Decisions:` 3 (`two-rules-pull-apart`, step 1); the kit's `Fieldset` shares it the same way.
- `[N:ai] Assumed 83:` Who makes the short button small, and what is the CSS variable for? (a) The caller's class sets the padding by a variable: "compact" is then said twice, and text and padding can disagree. (b) The button writes `data-compact` from the shared value, and the variable carries a look that no group speaks of, the header's quiet button. Pick: b, by `one-source-per-fact` (strict); the first draft had a. Cost: one attribute more, and the variable shows a frame, not a size.
- `[N:ai] Assumed 84:` Does the group draw anything? (a) Nothing, like a React context's provider. (b) A `root` part with `role="group"` and a name. Pick: a, by `behaviour-only-as-asked`. Cost: a screen reader is not told that the buttons form a group; `role="toolbar"` would also owe arrow keys, which the kit's `Toolbar` has.
- `[N:ai] Assumed 85:` One file or three? (a) One, the group above the button above the page. (b) A file for each, as `name-carries-its-role` (form) leans. Pick: a, as `chat-pins.ts` and `reply-card.ts` each hold two components, and as L6's Assumed 65.
- `[N:ai] Assumed 87:` Does the lesson show what readers report to a group (`collects`) and a provider named by a key (`Component.sharedKey`)? The Reference's file uses the first and names the second. (a) No, a line of `Later`. (b) Yes, a count of pinned things. Pick: a, by `behaviour-only-as-asked`: it answers another question. Cost: he meets `collects` only in the Reference.
- `[N:ai] Assumed 89:` Do the two layout classes, `chat-actions` and `chat-actions__chat`, get a test? (a) No; deleting either leaves every check green, and the page shows it. (b) A test that names each class, which restates the code. Pick: a, by `test-checks-a-requirement` (form), as L5 and L6 leave theirs. `chat-actions__header` is another case and has its test: it carries STEP 5's mechanism, as the classes L4 tests do.

Questions: none of its own.

### Notes

- `[N:ai]` The plan's review, Rules and Design, before the owner reads it. Applied by the `shaper` in this Shape and its draft: "compact" was said twice, by a prop and by a class (`one-source-per-fact`); the bend of `.claude/CLAUDE.md` quoted no words of the owner and no search; a pin's test missed two wrong versions, and now compares the whole Model both ways; the button's "off" had no test of its own; `drawInGroups` took two parameters of one type; `Pressed…` became `Clicked` and `Toggled…`; the page ranked nothing; STEP 3 said a part reads its group "by where it was written", false for a button made in a `const` first; a 🧪 said that only the browser's reload helps, and the undo does; the order of `reads` and `shares` was unexplained against the guide; the Model of a component with no memory now has L7's form. Declined: a test for the slot trap, and a pin and an unpin in one case.
- `[N:ai]` Built as `L8.2` (an `implementer`, `opus medium`) from the `shaper`'s draft, byte for
  byte, and corrected as `L8.3` on its Intent, Rules and Hunt passes: 5 findings fixed, none
  declined. One run of the workflow `effect-ui-build-lesson`: 5 agents, 693,893 tokens, 950
  seconds. Where the lesson now differs from the Shape above:
  - Tests: 16, not fifteen, five of the group. "turns a button off from two groups up" is a table
    of two inner groups, `{ isCompact: true }` and `{ isDisabled: false }`: an inner group that
    says `isDisabled: false` stays off too, and a sentence at `value` says why it is `||`.
  - "says all and works where no group stands above it" also checks that `data-compact` is absent.
  - STEP 2: `<fieldset disabled>` reaches every control inside it but those in its first
    `<legend>` (seen by the fix pass in Chrome; the installed `ui/kit/Fieldset.ts` says the same).
  - STEP 4's devtools paragraph opens `ClickedButton`, the second row, not "the first".
  - The closing comment says that the exercise's two edits of the page fail "shortens the
    message's button, and not the chat's", and asks to undo them.
- `[D:ai]` The folder is `l08-context`, and the project keeps "context" for what a reply sends the
  language model (Rules, `.claude/CLAUDE.md`); here it means React's context. (a) Rename to
  `l08-place`: the folder, the alias, the lines in `main.ts` and `styles.css`, the imports and
  this file's rows; the word a React developer searches for is then only in the comments. (b)
  Keep it: a search for "context" finds two concepts. The build takes b: the name is Fit's, and
  the comments say "React's context".
- `[D]` 2026-12-26, the folder keeps its name. The session asked: "Урок 8, имя папки
  l08-context. … Рекомендую оставить: React-разработчик ищет именно это слово, а комментарии
  говорят «React's context». Оставляю?" The owner pasted the question and answered "ok".
- `[N:ai]` The budget: 516 lines against 560.
- `[N:ai]` Seen by the session: `make check` in the lab's tree at `L8.4`, exit 0, 633 unit tests
  in 96 files and 127 e2e; `bun --bun vitest run --project unit apps/ui-learning/l08-context`, 16
  passed. The page was seen by the agents in headless Chrome, not by the session; Safari, Firefox
  and a screen reader were not run.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/l08-context/`: `chat-actions.ts`, a button that is full alone and short in a
  compact group, and off under a group that is off, read as STEP 1 to 4, its CSS, 16 tests and
  its workbench cases.
- The answer: a group `shares` what its place means, a part `reads` it with `optional: true` and
  works without a group; a nested group reads the one above it and decides what it passes on.
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l08-context` (16 passed), and
  `make ui-learning-dev`, then `/l08-context` and `/__workbench/`.

## L9 — The kit, styled once

Learn step. Question: where does the design system live?

Reference: the guide's `20_styled-wrappers.ts`, three wrappers over the kit and a settings form that uses them. It runs inside a copy of `counter`, outside the repository (P2), from this worktree's root:

```sh
mkdir -p ~/effect-ui-examples
cp -R repos/effect/examples/ui/counter ~/effect-ui-examples/styled
cp repos/effect/examples/ui/tsconfig.base.json ~/effect-ui-examples/
cp repos/effect/ai-docs/src/90_ui/11_kit/20_styled-wrappers.ts \
  ~/effect-ui-examples/styled/src/NoteSettings.ts
cd ~/effect-ui-examples/styled
sed -i '' 's/"workspace:[^"]*"/"4.2.1"/' package.json
sed -i '' 's/Counter/NoteSettings/g' src/main.ts
cat >> src/styles.css <<'CSS'
.setting { display: flex; gap: 0.5rem; margin: 1rem }
.switch { background: silver; border-radius: 1rem; padding: 2px; width: 2.5rem }
.switch[data-checked] { background: green }
.switch-thumb { background: white; border-radius: 1rem; display: block; height: 1rem; width: 1rem }
.switch-thumb[data-checked] { translate: 1.25rem }
.dialog-backdrop { background: rgb(0 0 0 / 0.4); inset: 0; position: fixed }
.dialog-viewport { display: grid; inset: 0; place-items: center; position: fixed }
.dialog-popup { background: white; padding: 1rem; transition: opacity 300ms }
.dialog-popup[data-starting-style], .dialog-popup[data-ending-style] { opacity: 0 }
CSS
bun install && bun add -d @effect/platform-node@4.2.1
bun --bun vite    # turn "Pinned" on; press "Help", then Escape: the dialog fades out
```

Read next: `repos/effect/ai-docs/src/90_ui/05_state/30_popups-and-modals.ts`, then the comments at the top of `repos/effect/packages/effect/src/ui/kit/Switch.ts` and `kit/AlertDialog.ts`.

Budget: reference + 645 lines of ours, comments counted. The draft that ran is 586: `app-kit.ts` 175, `app-kit.css` 105, `chat-settings.ts` 137, `chat-settings.css` 8, tests 146, cases 15.

### Shape

Drafted by the `shaper` in a temp copy at 4.2.1, of the tree at `af791e92b6`, and revised on its Rules and Design passes in a second copy, of `813a9d5ada`: type-checked, linted, tested, each 🧪 made and undone, the page driven in headless Chrome. Built before the owner settles it, on his word to build ahead. The draft as it ran is `/private/tmp/claude-501/s/395084001246/scratchpad/effect-ui-drafts/l09-kit/`, with `WIRING.md` beside it.

Already there:

- A piece as a function of `h`, a variant as a data attribute, tokens in `:root` (L4); parts and a `view` closure (L6); `$.evolve` (L1); events by `onEmit` (L3).
- A class of statics that groups functions: `apps/ui-learning/lesson-table.util.ts:4`.
- No use of the kit's components in the project's own code. L6 takes only `ListNavigation`; `Switch`, `AlertDialog` and `Dialog` have no caller.

Decisions:

1. L9 stands on four picks of Fit he has not answered: Assumed 12 c, 13 b, 19 b and 22 a (no value is missing here).
2. `comment-says-why` is bent as in L1; its end is Fit's `[Q:ai] 3`.
3. First of its kind:
   - `AppKit`, a group of view functions that a second file calls;
   - a styled wrapper over a kit component, searched: `kit'` in `apps` and `packages`, which finds L6's `ListNavigation` alone.

   No data model, deployed contract or case never deferred.
4. **Two source files, where L4 to L6 have one.** The answer to the question is a file apart (Assumed 91).
5. **One trap stays in the page, named in a ⚠️.** In a window so narrow and low that the two red buttons lie one over the other, a double click on the first also deletes. One on the second deletes too, and its second click lands on the trigger, so the dialog asks again, about 0 messages. Seen at 330 by 334 px, with the clicks 0, 150 and 250 ms apart; at 1000 px wide it never happened, down to a height of 110 px. The keyboard is safe: the focus goes to Cancel. It is L3's and L5's hazard again, and a line for `Later`.
6. **A save of either `.ts` file reloads the page** and keeps the Model, so a dialog left open is open again: the devtools swap no component that draws a child's `view` (`ui/html/internal/hotOn.ts › reuses`). A save of the CSS shows at once, with no reload.
7. **L6's file is not touched.** Its last comment says an app takes the library's own `Menu` "in a later lesson" (`apps/ui-learning/l06-headless/reply-card.ts:298`), and no lesson of Fit does. L9 names that menu in its own last comment. The three words in L6 wait in `Later`: Assumed 13 b keeps a lesson out of an earlier one's file, and that is the file his own L6 change goes into.
8. Open: Assumed 90, 91, 92, 93, 96 and 98. Decided: 94, 95 and 97.

```text
effect/ui/kit   behaviour, ARIA, focus and data attributes, no look
  │ parts
  ▼
AppKit          the app's markup and class names; app-kit.css, their look
  │ SettingSwitch(h, …), ConfirmDialog(h, …)
  ▼
ChatSettings    a feature: what is on and what is asked

click "Delete messages" ─▶ Dialog[] ─RequestedOpen─▶ onToggle(true) ─▶ ChatSettings: isDeleteOpen
click Cancel, or Escape ─▶ Dialog[] ─RequestedClose─▶ onToggle(false) ─▶ fades out, then leaves
click the red answer    ─────────────────────────────▶ ConfirmedDelete ─▶ 0 messages, closed
```

| React | Here |
|---|---|
| Radix, `@radix-ui/react-switch` | `effect/ui/kit` |
| shadcn/ui, `components/ui/switch.tsx` | `AppKit.SettingSwitch` |
| `data-[state=checked]:bg-primary` | `[data-checked]` in `app-kit.css` |
| `AnimatePresence` | `[data-starting-style]`, `[data-ending-style]` and a CSS transition |

**The lesson**, `apps/ui-learning/l09-kit/`:

| Unit | What it holds | Neighbour |
|---|---|---|
| `app-kit.ts` › `AppKit.SettingSwitch` | the app's switch over the kit's; STEP 1 | `apps/ui-learning/l04-view-functions/draft-preview.ts:95`; its form, `repos/effect/ai-docs/src/90_ui/11_kit/20_styled-wrappers.ts:17` |
| `app-kit.ts` › `AppKit.ConfirmDialog` | the app's question over the kit's `AlertDialog`; STEP 2 | first of its kind, searched: `kit'` in `apps`, `packages`; its form, `TextField` and `AppDialog` in the same guide file (`:38` on). It takes no `key` (Assumed 97) |
| `app-kit.css` | the look of both, the only place that has it; STEP 3 | `apps/ui-learning/l04-view-functions/draft-preview.css:1` |
| `chat-settings.ts` › `ChatSettings` | two settings and a delete, with no markup of a switch or a dialog; STEP 4 and 5 | `apps/ui-learning/l05-slots/chat-pins.ts:113` |
| `chat-settings.css` | the card's own layout, one rule | `apps/ui-learning/l06-headless/reply-card.css` |
| `__tests__/app-kit.test.ts` | ten tests of `AppKit` | `apps/ui-learning/l06-headless/__tests__/reply-card.test.ts:1` |
| `__tests__/chat-settings.test.ts` | four tests of `ChatSettings` | the same |
| `__tests__/testing/chat-settings.test-fixture.ts` | two cases, `confirming` and `resting` | `apps/ui-learning/l06-headless/__tests__/testing/reply-card.test-fixture.ts:12` |

The app gains the alias `#testing/l09-kit/*`, two `@import` lines, the token `--color-danger: #b91c1c` in `:root`, and the lesson's import and line in `main.ts`.

```ts
// app-kit.ts
export class AppKit {
  static readonly SettingSwitch = <M>(
    h: Html.H<M>,
    { isOn, label, onToggle }: {
      readonly isOn: boolean
      readonly label: string
      readonly onToggle: (isOn: boolean) => M
    },
  ) => Switch(h, { onToggle: ({ checked }) => onToggle(checked), props: { checked: isOn }, view })

  static readonly ConfirmDialog = <M>(
    h: Html.H<M>,
    { action, isOpen, onConfirm, onToggle, question, warning }: {
      readonly action: string
      readonly isOpen: boolean
      readonly onConfirm: M
      readonly onToggle: (isOpen: boolean) => M
      readonly question: string
      readonly warning: string
    },
  ) =>
    AlertDialog(h, {
      onEmit: {
        RequestedClose: () => onToggle(false),
        RequestedOpen: () => onToggle(true),
        Settled: () => undefined,
      },
      props: { open: isOpen },
      // trigger; portal?.(backdrop, viewport(popup(title, description, Cancel, the red answer)))
      view,
    })
}

// chat-settings.ts
export const ChatSettingsModel = Schema.Struct({
  isArchived: Schema.Boolean,
  isDeleteOpen: Schema.Boolean,
  isNotifying: Schema.Boolean,
  messageCount: Schema.Int,
})

export const ChatSettingsMessage = UiSchema.TaggedEnum({
  ConfirmedDelete: {},
  RequestedDeleteDialog: { isOpen: Schema.Boolean },
  ToggledArchived: { isOn: Schema.Boolean },
  ToggledNotify: { isOn: Schema.Boolean },
})
```

Library constructs, under `repos/effect/packages/effect/src/ui/`: `Switch` in `kit/Switch.ts`, `AlertDialog` in `kit/AlertDialog.ts`, the parts, `viewport` among them, and `dismiss` in `kit/Dialog.ts`, `transitionAttrs` and `settling` in `kit/internal/transition.ts`, `reuses` in `html/internal/hotOn.ts`, `H` and a dialog's `.modal(b)` in `html/Html.ts`.

What each added thing is for:

- `AppKit`, a class of statics: `operations-grouped-by-meaning` asks it of a function another file calls. A feature finds each piece under one name.
- The `label` around the switch: the switch has no other name, and nothing warns when it has none.
- `onToggle` with a boolean, in both pieces: without it each feature maps the kit's own events again.
- `portal(…)?.`: the part answers `undefined` while the dialog is closed.
- `initialFocus` on Cancel: without it, whoever puts the red button first makes Enter pressed twice delete.
- `description`: without it a screen reader is told the question and not its cost.
- The backdrop: without it the page behind looks usable while it is not.
- The `viewport`, the kit's part for the popup's place: without it the popup lies along the top edge of the window. With `overflow: auto` it scrolls in a window lower than the popup. Seen at 330 by 110 px: the title and the red button are both reached, where the first draft, centred by its margin, kept the button's lower edge out of reach.
- `type="button"` on the red answer: the kit writes it on its own buttons, and without it a `ConfirmDialog` inside a form would submit the form.
- `overflow-wrap: anywhere`, twice: without it a word of 300 letters pushed the row to 2,611 px in a 1,000 px window.

What each step says, beside the code:

| Step | ⚛️ replaces | 🔬 `ui/` source | ⚠️ trap |
|---|---|---|---|
| 1 `SettingSwitch` | the `Switch` shadcn/ui copies into a project | `kit/Switch.ts › Switch`, a function of `h`: no instance, no `key` | a `role` of yours is lost, before the part or after it; a `click` of yours fails the view; a switch without a name gets no warning |
| 2 `ConfirmDialog` | `<AlertDialog open onOpenChange>` | `kit/AlertDialog.ts › AlertDialog`, the kit's headless `Dialog` with three props and the role fixed | two in one view need a `key` each, or the view fails, and the cure is an option in `AppKit`, not at the call; the double clicks of `Decisions:` 5 |
| 3 the CSS | a class string by state; `AnimatePresence` | `kit/internal/transition.ts › transitionAttrs`, `› settling` | the kit waits for the popup alone, so a slower backdrop is cut off |
| 4 the Model | `useState` for `open` and `onOpenChange` | `kit/Dialog.ts › dismiss` emits a request and closes nothing | the red button is the app's own, so each feature closes the dialog in `ConfirmedDelete`; the other form is `dialog.close(…)` around it, at two `effect/ui` messages a click (Assumed 98) |
| 5 the view | a page made of `components/ui` | none | behind `isDeleteOpen ? … : null` the red button goes too, and the fade on the way out |

- Step 2 holds the table of which popup to take, by who closes it:
  - the browser, and nobody can refuse it: `.popover('auto', open)`;
  - the caller, asked by any way out: `Dialog` or `Popover`;
  - the caller, asked by all but a press outside: `AlertDialog`.

  Two lines after it name the browser's own modal, `h.dialog.modal(open)`, and why the guide takes the kit's: the kit's leaves a toast usable.
- ⚡ Step 2: the steps of the fade run the dialog's `view` and not the caller's. Seen by a log line in each: one opening and one closing drew `ChatSettings` twice and the dialog five times.
- `chat-settings.ts` closes with the answer: the design system is a file of functions and its CSS, which imports no feature.
  - In a larger app it is a folder: `components/` in the guide. For `apps/web` it would be `packages/ui`, the one workspace the web imports, and the comment says that is not decided.
  - The library's menu that L6 names, tabs or a select join it the way `ConfirmDialog` did. A wrapper whose caller still draws the content is the guide's `AppDialog`.

The 🧪 lines, each run and each seen on the page, with the only tests that failed:

| Change | Fails | On the page |
|---|---|---|
| in `SettingSwitch`, delete the `onToggle` line | both rows of "turns … over and leaves the other switch" | a click changes nothing |
| write the thumb's `h.span` without `parts.thumb(…)` | "marks setting-switch__thumb for the CSS while the switch is on" | the button changes its colour, the thumb stays on the left |
| write `Dialog as AlertDialog` in the import | "says what the answer costs" and "asks before it deletes", by the role alone | a press outside closes the dialog, which no test sees |
| write `() => undefined` for `RequestedClose` | "closes on Cancel, and confirms nothing" | neither Cancel nor Escape closes the dialog |
| put `initialFocus` around the red button instead | "asks for the focus on Cancel" | Enter twice on "Delete messages": 0 messages |
| in `ConfirmedDelete`, delete `isDeleteOpen: false` | "deletes the messages once the user confirms" | 0 messages, and the dialog stays |
| delete the two `[data-ending-style]` selectors | none | the dialog still fades in, and is gone at once when it closes |
| change `--color-accent` in `:root` | none | every switch that is on changes, and so do the lessons that read the token, from the fourth on |

In the devtools: two instances, `ChatSettings` and `Dialog[]`; the switches and `AppKit` are nowhere. A click on "Delete messages" is `ClickedTrigger` of `Dialog[]`, then `RequestedDeleteDialog` of `ChatSettings`.

States: each switch on or off; the dialog closed, open, or fading out while the page is usable again; 12 messages or 0. Loading, partial and error do not exist, as nothing here waits.

The screen (`screen-ranks-its-elements`, if Fit's Assumed 23 stays b), judged on a blurred page:

- At rest the chat's name and its count lead, as the largest and darkest words. The two switches support them, each on the row it acts on. "Delete messages" stays quieter, a thin red border and no fill.
- With the dialog open the white popup is all that stands out over the dimmed page. Its question leads, the red answer is its one colour, and Cancel is quiet.
- The track of a switch that is off is dark grey and weighs as much as one that is on. The lighter grey of the tokens would be hard to see on white, so it stays.

Examples:

- `AppKit.SettingSwitch`: given a switch that is on, then its button and its thumb each carry their class and `data-checked`. · `HtmlPlay`, a table of two rows
- `AppKit.ConfirmDialog`: given the open dialog, then its trigger carries `data-popup-open`, and its backdrop, viewport and popup `data-open`. · `HtmlPlay`, a table of four rows
- Given the same, then the dialog is described by its warning, and not by its question. · `HtmlPlay`, by the `id` the kit gives the described text alone
- Given the same, then Cancel asks for the focus. · `HtmlPlay`, by the `autofocus` attribute, as the test host moves no focus
- Given the same, when the user cancels, then the dialog is gone and the chat has 12 messages. · `HtmlPlay`
- Given the same, then the red answer is a button that submits no form. · `HtmlPlay`, by its `type`
- `ChatSettings`: given the settings at rest, when the user turns one switch, then it is turned and the other is as it was. · `HtmlPlay`, a table of two rows
- Given the same, when the user clicks "Delete messages", then the question shows and the chat still has 12 messages. · `HtmlPlay`
- Given the question, when the user confirms, then it is gone and the chat has 0 messages. · `HtmlPlay`

`AppKit`'s tests go through `ChatSettings`, as a case takes a component and the pieces are functions.

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l09-kit    # 14 passed
make ui-learning-dev                                            # open /l09-kit
```

- `/l09-kit`: turn each switch by its words, then by Tab and Space. Press "Delete messages", then Escape; press it again and press the page outside, which does nothing; confirm. Then change `max-width` of `.confirm-dialog__popup` with the dialog open.
- `/__workbench/`: `ChatSettings/confirming`, `ChatSettings/resting`, both styled.

Your change, if `[Q:ai] 1` of L1 is a yes. An archived chat sends no notices. So while "Archived" is on, "Notify me of replies" can't be turned, and it keeps its value for later. The kit's `Switch` has the prop `disabled`. You decide what goes in `AppKit` and what stays in the feature, and give the look one rule in `app-kit.css`. Paste these into `describe('ChatSettings')`; the first fails, the second passes already and stays green only for a right answer:

```ts
it.effect('locks the notices of an archived chat, and keeps their value', () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.fromCase(ChatSettingsCases.resting)

    yield* play.click(HtmlLocator.role('switch', { name: 'Archived' }))

    const notify = HtmlLocator.role('switch', { checked: true, name: 'Notify me of replies' })
    yield* play.expect(notify).toBeDisabled()
    // The button and its thumb: the kit's prop marks both, and the other switch has no mark.
    yield* play.expect(Locator.attr('data-disabled')).toHaveCount(2)
  }).pipe(Effect.provide(TestHost.layer())),
)

it.effect('gives the notices back once the chat is no longer archived', () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.fromCase(ChatSettingsCases.resting)
    yield* play.click(HtmlLocator.role('switch', { name: 'Archived' }))
    yield* play.click(HtmlLocator.role('switch', { name: 'Archived' }))

    yield* play.click(HtmlLocator.role('switch', { name: 'Notify me of replies' }))

    yield* play
      .expect(HtmlLocator.role('switch', { checked: false, name: 'Notify me of replies' }))
      .toExist()
  }).pipe(Effect.provide(TestHost.layer())),
)
```

The tests can't see two things, and the file says so: the CSS rule, and where the reason went. An `AppKit` with an option `isArchived`, or a feature that draws the kit's `Switch` itself, would pass. In a right answer `app-kit.ts` still names no archive, and `chat-settings.ts` still imports nothing of `effect/ui/kit`.

Assumed, open; strike one to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 90:` Which kit components does the lesson wrap?
  - (a) `Switch` and `AlertDialog`: one without a state and one with.
  - (b) `Tabs` too, as the lesson's entry in `research/lessons.md` has it.
  - (c) The kit's `Menu`, which L6's last comment promises "in a later lesson".

  Pick: a, the least that shows both kinds. Cost: `Tabs` with `[data-active]` is not shown, and `Menu` is only named in the last comment, so L6's three words are wrong until `Later` cuts them. Cost of b or c: my guess is over 100 lines each, and no new idea.
- `[N:ai] Assumed 91:` One file or two? (a) `app-kit.ts` and `chat-settings.ts`, each with its CSS. (b) One file, as L6. Pick: a; the file apart is the answer, and the feature's CSS shows it holds no look of a switch. Cost: four files to open, read in an order the header gives.
- `[N:ai] Assumed 92:` What does a feature call? (a) A function that takes words, values and `effect/ui` messages, and draws everything. (b) The guide's `AppDialog`, a headless wrapper that adds classes and leaves the content to its caller. Pick: a, the plainest form for one fixed question. Cost: a dialog with a form in it needs b, which the lesson only points at.
- `[N:ai] Assumed 93:` What is deleted? (a) The chat's messages, and the chat stays. (b) The chat itself. Pick: a; the button that opened the dialog is still there to take the focus back. Cost: asked again at 0 messages, the dialog asks about nothing. Cost of b: a second state of the page, and a place for the focus.
- `[N:ai] Assumed 96:` Which change does he write? (a) A locked switch: an option in the kit, a rule in its CSS, the reason in the feature. (b) A second dialog, which makes the wrapper take a `key`. Pick: a; it asks where each half belongs. Cost: no test sees where he put the reason, only a sentence does, and the `key` stays a ⚠️ he only reads.
- `[N:ai] Assumed 98:` Who closes the dialog after the red answer?
  - (a) The feature, in `ConfirmedDelete`. The kit's own doc has it so: an answer other than closing is the consumer's button. Cost: a feature that forgets keeps the dialog open, and only its test tells.
  - (b) The kit, by `dialog.close(…)` around that button in `AppKit`. No feature can forget. Cost: one click sends two `effect/ui` messages, `RequestedDeleteDialog` first (seen), and the lesson loses a 🧪 and the contrast it shows.

  Pick: a, with b named in the ⚠️ of STEP 4.

Assumed, decided:

- `[N:ai] Assumed 94:` Are the pieces exported alone, as the guide's, or as statics of a group? (a) `AppKit.SettingSwitch`. (b) `SettingSwitch`. Pick: a, by `operations-grouped-by-meaning`, as L4's entry in `research/lessons.md` reads it: "a piece a second file uses is a static of a group". Cost: a call is a word longer than the library's own.
- `[N:ai] Assumed 95:` How are the classes tested? (a) Four rows for the dialog and two for the switch look up each element by its class and the kit's mark. (b) Not at all, as the host applies no CSS. Pick: a, as L4's and L6's tests do where a class or an attribute is the claim: the CSS finds each element by its class, and the mark says the kit's part was put around it. Without the rows a deleted class passes unseen. Cost: a renamed class changes two files and a test.
- `[N:ai] Assumed 97:` Does `ConfirmDialog` take a `key` now? (a) No, the ⚠️ says when it will. (b) An optional `key`, as the guide's `TextField`. Pick: a, by `behaviour-only-as-asked`: no caller has two. Cost: the second dialog in one view first meets the error, which names the cure.

Questions: none of its own.

### Notes
- `[N:ai]` Built as `L9.2` (an `implementer`, `opus medium`) from the `shaper`'s draft, byte for
  byte, and corrected as `L9.3` on its Intent, Rules and Hunt passes: 7 findings fixed, none
  declined, none left to the owner. One run of the workflow `effect-ui-build-lesson`: 5 agents,
  833,950 tokens; the machine slept for about an hour of its 6,039 seconds. Where the lesson now
  differs from the Shape above:
  - `Decisions:` 5's "The keyboard is safe" is false: Enter twice on either answer asks again,
    in any window (seen by the fix pass in headless Chrome, the presses 0, 150 and 300 ms apart:
    Cancel leaves 12 messages, the red answer 0, the dialog open again both times). A new ⚠️ says
    so. Enter twice on the trigger deletes nothing.
  - The window in which a double click also deletes is under about 540 px wide and 290 to 430 px
    high, not 330 by 334 px alone: the two red buttons overlap at every width tried from 310 to
    535 px.
  - "says what the answer costs" reads the text the dialog's `aria-describedby` points at; the
    Example's "by the `id` the kit gives the described text alone" is false, as the title gets an
    id too. The test stayed green before with the question and the warning swapped.
  - "the red button" named two buttons: STEP 4 says "The red answer is this app's own button", and
    STEP 5 that the button that opens the dialog goes too.
  - "The kit's leaves the kit's own toast usable", where the Shape says a toast.
- `[N:ai]` The budget: 589 lines against 645.
- `[N:ai]` Seen by the session: `make check` in the lab's tree at `L9.4`, exit 0, 706 unit tests
  in 106 files and 127 e2e; `bun --bun vitest run --project unit apps/ui-learning/l09-kit`, 14
  passed in 2 files. The page was seen by the agents in headless Chrome, not by the session;
  Safari, Firefox, a touch screen and a screen reader were not run.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/l09-kit/`: `app-kit.ts`, the kit's `Switch` and `AlertDialog` drawn and styled
  once for the app, and `chat-settings.ts`, a feature that calls them, read as STEP 1 to 5, two
  CSS files, 14 tests and the workbench cases.
- The answer: the kit is headless; an app wraps each component once, in a group of statics that
  holds the markup and the classes, and a feature calls the wrapper and never repeats the markup;
  the styles read the kit's `data-` attributes.
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l09-kit` (14 passed), and
  `make ui-learning-dev`, then `/l09-kit` and `/__workbench/`.

## L10 — A big component, split

Learn step. Question: how is one large unit split?

Reference: the guide's note tabs, whose editors are bound children, with its large `NoteEditor`
written in pieces. No example app binds a child, so the guide's file runs with its fixtures inside a
copy of `counter`, outside the repository (P2), from this worktree's root:

```sh
mkdir -p ~/effect-ui-examples
cp -R repos/effect/examples/ui/counter ~/effect-ui-examples/note-tabs
cp repos/effect/examples/ui/tsconfig.base.json ~/effect-ui-examples/
G=repos/effect/ai-docs/src/90_ui
cp -R $G/fixtures/components $G/fixtures/domain $G/fixtures/notes ~/effect-ui-examples/note-tabs/src/
cp $G/02_composition/50_bound-children.ts ~/effect-ui-examples/note-tabs/src/NoteTabs.ts
cd ~/effect-ui-examples/note-tabs
sed -i '' -e 's/"workspace:[^"]*"/"4.2.1"/' \
  -e 's|"private": true,|"private": true, "imports": { "#*": "./src/*.ts" },|' package.json
cat > src/main.ts <<'TS'
import { Effect, Layer } from "effect"
import { FetchHttpClient } from "effect/http"
import { BrowserHost } from "effect/ui/html"
import { ActivityLog } from "#components/ActivityLog"
import { NoteActivity } from "#components/NoteActivity"
import { NoteTabs } from "./NoteTabs.ts"

const notes = ["First", "Second"].map((title) => ({ id: title, title, body: "" }))

BrowserHost.mount(NoteTabs, { notes }, document.getElementById("root")!).pipe(
  Layer.provide([NoteActivity.toLayer(ActivityLog), FetchHttpClient.layer]),
  Layer.launch,
  Effect.runFork
)
TS
bun install && bun add -d @effect/platform-node@4.2.1
bun --bun vite     # type "abc" into First, open Second, then First: "abc" is there
```

There is no server behind it, so two seconds after a key the autosave fails with a 404 on the page,
and the draft stays.

Read next: `repos/effect/ai-docs/src/90_ui/fixtures/notes/components/NoteEditor.ts`, one component as
a definition, slices, a fragment and a view; then
`repos/effect/ai-docs/src/90_ui/02_composition/70_project-structure.ts`, the files of an app.

Budget: reference (447 lines, two files) + 761 lines of ours, comments counted. The draft, as
revised, came to 692: component 308, editor 49, tests 179, cases 24, CSS 132.

### Shape

Drafted by the `shaper` whole, comments included, in a temp copy at 4.2.1, and revised on its Rules
and Design passes: type-checked, linted, tested, each 🧪 made and undone, the page driven in headless
Chrome. Built before the owner settles it, on his word to build ahead: each line that waits for him
names the pick the build takes meanwhile.

Already there:

- The app, `/<folder>` for each lesson, the workbench (L1); events, `onEmit` and `key` (L3); a piece
  as a function of `h` (L4); the loss this lesson answers, a child that starts over when its parent
  leaves it out (L5, STEP 3); the focus as a Command (L6).
- No bound child, fragment or slice in the project's own code, searched: `Component\.child`,
  `childMany`, `\.fragment\(`, `\$\.combine` outside `repos` and `docs`.

Decisions:

1. L10 stands on five picks of Fit he has not answered: Assumed 12 c, 13 b, 19 b, 22 a and 23 b.
2. `comment-says-why` is bent as in L1; its end is Fit's `[Q:ai] 3`.
3. First of its kind: a component whose definition stands apart from its `make`, and bound children.
   No data model, deployed contract or case never deferred.
4. **A save swaps this lesson in place**, unlike L5 and L6, and a hidden draft stays. The page reloads
   when the save changes which children are bound or what stands around the editor.
5. **Use in a hurry broke the first drafts, and the design changed three times:**
   - The search emptied on a pick, so the list grew under the pointer and the second click of a double
     click opened another chat. It now empties once a chat message is sent (Assumed 103); a ⚠️ in
     STEP 3 says why, and a test holds it.
   - On a narrow page the emptied search moved "Send" from under the pointer. The list now has a fixed
     height.
   - The scroll of one chat was carried into the next. The open chat's section now has the chat's id
     as its `key`, and a test holds it.
6. A fragment is named in PascalCase, `ChatNav`, by `one-concept-one-form`: so are L4's three pieces
   called with `h` (`apps/ui-learning/l04-view-functions/draft-preview.ts:52`, `:68`, `:95`) and the
   library's own example (`repos/effect/examples/ui/domains/src/App.ts:249`). Cost: the guide's
   `NoteEditor`, which he reads beside it, writes `discardDialog`.
7. Open: Assumed 100, 101, 102, 103, 105 and 106. Decided: 104 and 107 to 109.

```text
a key in the editor   ─▶ MessageEditor[c1] alone
"Send"                ─▶ MessageEditor[c1] ──RequestedSend { text }──▶ onEmit(event, 'c1')
                         ──RequestedSendMessage { id, text }──▶ addMessage = clearSearch + its own
open another chat     ─▶ ClickedChat ─▶ view places MessageEditor[c3], c1 leaves the page and runs on

ChatSwitcher ─┬─ ChatNav, ChatSection    fragments: calls, one Model for both
              └─ MessageEditor[c1..c3]   bound: they start with the switcher, before any is shown
```

| What you cut out | What it becomes | Where |
|---|---|---|
| markup that reads the Model | a fragment, `Def.fragment(…)` | STEP 4 |
| a long row of `update` | a slice, `Def.update('Tag', …)` | STEP 3 |
| what two rows both do | an update function, `Def.update(…)`, joined by `$.combine` | STEP 3 |
| a state nobody else reads | a child, in a file of its own | STEP 6 |
| … that outlives its markup | a bound child, `Component.childMany` | STEP 2 |

**The lesson**, `apps/ui-learning/l10-big-component/`:

| Unit | What it holds | Neighbour |
|---|---|---|
| `chat-switcher.ts` › `ChatSwitcherDef` and its pieces | the definition with its bound children, `clearSearch`, `addMessage`, `findChats`, `findOpenChat`, `ChatNav`, `ChatSection`, `chatSwitcherView`; STEP 1 to 4 | first of its kind, searched: `\.fragment\(`, `Component\.child` outside `repos` and `docs`; its form, `repos/effect/ai-docs/src/90_ui/fixtures/notes/components/NoteEditor.ts:71` |
| `chat-switcher.ts` › `ChatSwitcher` | `make`, which reads as a table of contents; STEP 5 | `apps/ui-learning/l03-children/chat-list.ts:37` |
| `message-editor.ts` › `MessageEditor` | the child: a draft, and an event with its text; STEP 6 | `apps/ui-learning/l03-children/chat-row.ts:63` |
| `chat-switcher.css`, `message-editor.css` | the page, and the editor | `apps/ui-learning/l03-children/chat-list.css:1`, `chat-row.css:1` |
| `__tests__/chat-switcher.test.ts` | eleven tests of the whole component | `apps/ui-learning/l03-children/__tests__/chat-list.test.ts:1` |
| `__tests__/message-editor.test.ts` | two tests of the editor's own rules | `apps/ui-learning/l03-children/__tests__/chat-row.test.ts:1` |
| `__tests__/testing/chat-switcher.test-fixture.ts` | two cases, `open` and `start` | `apps/ui-learning/l06-headless/__tests__/testing/reply-card.test-fixture.ts:1` |

The app gains five lines: the alias `#testing/l10-big-component/*` in `package.json`, two `@import` in
`styles.css`, and in `main.ts` an import and
`'l10-big-component': BrowserHost.mount(ChatSwitcher, {}, root)` in the table.

```ts
// message-editor.ts
export const MessageEditorModel = Schema.Struct({ draft: Schema.String })
export const MessageEditorMessage = UiSchema.TaggedEnum({
  SubmittedDraft: {},
  UpdatedDraft: { text: Schema.String },
})
export const MessageEditorEvents = UiSchema.TaggedEnum({ RequestedSend: { text: Schema.String } })
export const MessageEditor = Html.component({ events, message, model, name }).make({ init, update, view })

// chat-switcher.ts
const Chat = Schema.Struct({
  id: Schema.String,
  messages: Schema.Array(Schema.String),
  title: Schema.String,
})
export const ChatSwitcherModel = Schema.Struct({
  chats: Schema.Array(Chat),
  open: Schema.Option(Schema.String),
  search: Schema.String,
})
export const ChatSwitcherMessage = UiSchema.TaggedEnum({
  ClickedChat: { id: Schema.String },
  ClickedClear: {},
  RequestedSendMessage: { id: Schema.String, text: Schema.String },
  UpdatedSearch: { text: Schema.String },
})

const ChatSwitcherDef = Html.component({
  children: ({ model }) => ({
    editors: Component.childMany(MessageEditor, {
      keys: Arr.map(model.chats, ({ id }) => id),
      onEmit: {
        RequestedSend: ({ text }, id) => ChatSwitcherMessage.RequestedSendMessage({ id, text }),
      },
    }),
  }),
  message: ChatSwitcherMessage,
  model: ChatSwitcherModel,
  name: 'ChatSwitcher',
})

const clearSearch = ChatSwitcherDef.update(($) => $.evolve({ search: '' }))

const addMessage = ChatSwitcherDef.update('RequestedSendMessage', ($, { id, text }) =>
  $.combine(clearSearch, ($) =>
    $.evolve({
      chats: (chats) =>
        Arr.map(chats, (chat) =>
          chat.id === id
            ? UiStruct.evolve(chat, { messages: (messages) => Arr.append(messages, text) })
            : chat,
        ),
    }),
  ),
)

const findChats = ({ chats, search }: ChatSwitcherModel) => /* title holds search, any case, trimmed */
const findOpenChat = ({ chats, open }: ChatSwitcherModel) =>
  Option.flatMap(open, (wanted) => Arr.findFirst(chats, ({ id }) => id === wanted))

const ChatNav = ChatSwitcherDef.fragment((h, model: ChatSwitcherModel) => h.nav /* … */)
const ChatSection = ChatSwitcherDef.fragment((h, { id, messages, title }: Chat) =>
  h.section.key(id) /* title, messages, then */ .children(h.children.editors(id)),
)
const chatSwitcherView = ChatSwitcherDef.view((h, model) =>
  h.div.class('chat-switcher').children(
    ChatNav(h, model),
    Option.match(findOpenChat(model), {
      onNone: () => h.p.class('chat-switcher__empty').children('Pick a chat.'),
      onSome: (chat) => ChatSection(h, chat),
    }),
  ),
)

export const ChatSwitcher = ChatSwitcherDef.make({
  init, // three chats, none open, an empty search
  update: {
    ClickedChat: ($, { id }) => $.evolve({ open: Option.some(id) }),
    ClickedClear: clearSearch,
    RequestedSendMessage: addMessage,
    UpdatedSearch: ($, { text }) => $.evolve({ search: text }),
  },
  view: chatSwitcherView,
})
```

Library constructs, under `repos/effect/packages/effect/src/ui/`: `Definition` with `update`,
`fragment`, `view` and `make` `Component.ts:2855`; `$.combine` `Component.ts:1095`; `childMany`
`Component.ts:6219`; the runtime of a bound child `internal/boundRun.ts`; an element's `key`
`internal/kernel.ts:1770`.

What each added thing is for:

- `search` and its box: a second part of the screen with a state of its own on the same Model. Without
  it nothing here is big, and no two rows share a step.
- `clearSearch`: what "Clear" does and what a sent chat message does, written once.
- `addMessage` as a slice: the one long row. The two short rows stay in the table, which shows when a
  row is worth cutting out.
- `open` as an `Option`: the page starts with no chat open, and the owner's own change returns to that
  state.
- `findOpenChat`'s answer for an id that no chat has: "Pick a chat." shows, as for no chat open. The
  types ask for an answer, as `Arr.findFirst` may find nothing. No row of the lesson leads there; a
  half-done exercise does, and its test then fails. The comment names the case.
- `.key(id)` on the open chat's section: without it another chat is drawn into the same elements, and
  opens as far scrolled as the one before (seen).
- `MessageEditor` in a file of its own: the child, and the one state no other part reads.
- `isBlank`: without it an empty chat message is sent. It is copied, by Fit's Assumed 13.
- `trim` and `toLowerCase` in `findChats`: without them a space alone empties the list, and "lay" does
  not find Layers.
- `aria-current`: tells a screen reader and the CSS which chat is open.
- The fixed height of the messages in the CSS: without it a new chat message moves "Send" from under
  the pointer, and a second click lands beside it (seen).
- `flex-direction: column-reverse` on the messages: without it the newest chat message is out of sight
  once they are taller than their 12rem.
- The fixed height of the list of chats: without it, on a page up to 560 px wide, the emptied search
  makes the list grow, "Send" moves, a second quick click misses it and the focus falls to the page's
  body (seen by the Design pass; with it, the button stands still at 380, 560, 700 and 1100 px). Cost:
  from the fifth chat on the list scrolls.
- `flex-wrap` in the CSS: without it a page 380 px wide scrolls sideways (seen).

What each step says, beside the code:

| Step | ⚛️ replaces | 🔬 `ui/` source | ⚠️ trap |
|---|---|---|---|
| 1 the Model | state lifted to the parent | none | drafts kept here would run this whole view on every key |
| 2 the definition | none | `Component.ts › Definition` | the pieces can't be typed from the finished component: its type is read off the view that calls them |
| 2 the bound children | `<Activity mode="hidden">`, the other way round: the DOM goes, the Model and a running Command stay | `internal/boundRun.ts › diff` | what only the DOM knew is lost (the caret, the focus, a scroll); every one runs, shown or not, so not for a long list |
| 3 `update` in pieces | a `useSearch` hook and Redux Toolkit's `createSlice`, each with a state of its own; a slice here has none, and its tag is the name of one `effect/ui` message | `Component.ts › UpdateProto` | the second function of `combine` needs its own `$`; no clearing on a pick |
| 4 fragments | `const renderNav = () => …`, or a component `<ChatNav>` with three values and three callbacks | `Component.ts › Definition.fragment` | it fits this component alone; L4's `Html.H<M>` has no `h.children` |
| 4 the open chat | `key={chat.id}` | `internal/kernel.ts › pairs` | `h.children.editors(title)` compiles and places nothing, in silence |
| 5 `make` | none | none | none |
| 6 the child | none, all of it from L1 and L3 | none | the parent can't read the draft |

- The header of `chat-switcher.ts` holds the table of what goes where, the drawing of the instances,
  and what a save does (`html/internal/hotOn.ts › keepsChildren`).
- ⚡ STEP 4: fragments are cut for the reader, not for speed. With a chat open, a key in the search box
  runs the view and both fragments. A key in the editor runs the editor's view alone.
- STEP 4 also says that a bound child may fill a slot, and then outlives L5's closed panel. That
  settles this half of a line of `Later`, the one on the owner's question of the three forms.
- One line above `chatSwitcherView` says that `Def.view` types the view as `Def.fragment` does the
  others.
- STEP 5 says what the devtools' *Everything* list shows: four rows `Mounted` before any chat is open,
  then `ClickedChat`, `Placed` and `Unplaced` for a switch.
- The closing comment answers "its files": a piece stays in its component's file, a child has its own.
  A file too long to read becomes a folder with imports one way, definition ◀── fragments ◀──
  component. ⚠️ The pieces of `update` stay in the component's file: exported they run, and
  `make typecheck` refuses them with TS4023, as the library does not export the type of their `$`.

The 🧪 lines, each run, with the only test that failed:

| Change | Fails | On the page |
|---|---|---|
| in `children`, `keys: Option.toArray(model.open)` | keeps the draft of a chat while another one is open | type "Half a" into Models, open Layers, then Models: the box is empty |
| in `addMessage`, delete `clearSearch,` | empties the search once the user sends a message | search for "lay", open Layers, send "Hi": the list still shows Layers alone |
| in `ChatSection`, delete `.key(id)` | draws another chat with elements of its own | send eight chat messages in Models and eight in Layers, scroll up and open Models: it is scrolled up too |
| in `ChatSection`, an ordinary `MessageEditor(h, { key: …, onEmit: … })` with the key `plain ${id}` in place of `h.children.editors(id)` | keeps the draft of a chat while another one is open | the same loss as in the first |

The ordinary child's key can't be `id`: the bound editor has it already, and with it six tests failed.

States: no chat open or one open; the list whole, narrowed by a search, or empty when no title fits.
Loading and error do not exist, as nothing here waits.

Examples, the tests of `describe('ChatSwitcher')` by `HtmlPlay`, then of `describe('MessageEditor')`
by `Story`:

- Given the page as it starts, then three chats and "Pick a chat." show. · case `start`
- Given it, when the user clicks Layers, then Layers alone is marked and its title shows. · case
  `start`
- Given "Half a" typed into Commands, when Layers and then Commands is opened, then the box holds
  "Half a". · case `open`
- Given the same draft, when Layers is opened, then its box is empty. · case `open`
- Given Commands open, when Layers is opened, then its section is another element, as this host does
  not scroll. · case `open`, `play.root.get`
- Given Commands open with one chat message, when the user sends another, then it stands last in
  Commands and nowhere else. · case `open`, the whole Model
- Given the page as it starts, when the user searches for "lay" or " LAY ", then Layers shows and
  Models does not. · a table of two rows
- Given a search for "lay", when the user opens Layers, then the box still holds "lay". · case `start`
- Given a search and a draft, when the user sends it, then the search is empty and every chat is back.
  · case `open`
- Given a search, when the user clicks Clear, then the box is empty. · case `start`
- Given a draft, when it is submitted, then the box is empty and `RequestedSend` carries the text. ·
  `Story`
- Given a blank draft, when it is submitted, then the same Model comes back and nothing is sent. ·
  `Story`

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l10-big-component    # 13 passed
make ui-learning-dev                                                      # open /l10-big-component
```

- `/l10-big-component`: open Models, type half a message, open Layers, then Models: the draft is
  there. Then open *Everything* in the devtools.
- `/__workbench/`: `ChatSwitcher/open`, `ChatSwitcher/start`.

Your change, if `[Q:ai] 1` of L1 is a yes: a "Delete" button under the title of the open chat. The chat
goes with its draft, no chat is open, and the search empties. It takes a new `effect/ui` message, a
slice built with `$.combine`, its row, and the button in `ChatSection`. No line ends the editor: its
key is gone, so the runtime does, and the devtools show `Unmounted` of `MessageEditor[c2]`. The closing
comment also says that the test can't see whether he used `$.combine`, and, as a ⚠️, that after a
Delete the focus falls to the page's body, where L6's `HtmlCommand.focus` would give it a place. Paste
this test at the end of `describe` in `chat-switcher.test.ts`:

```ts
it.effect('deletes the open chat and empties the search', () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.fromCase(ChatSwitcherCases.open)
    yield* play.type(search, 'com')

    yield* play.click(
      HtmlLocator.role('button', { name: 'Delete' }).pipe(
        Locator.inside(Locator.className('chat-switcher__chat')),
      ),
    )

    assert.deepStrictEqual(play.root.model(), {
      chats: [
        { id: 'c1', messages: [], title: 'Models' },
        { id: 'c3', messages: [], title: 'Layers' },
      ],
      open: Option.none(),
      search: '',
    })
    yield* play.expect(Locator.text('Pick a chat.')).toExist()
  }).pipe(Effect.provide(TestHost.layer())),
)
```

Assumed, open; strike one to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 100:` What is the big component? (a) A list of chats with a search, beside the open
  chat and its editor. (b) The guide's note tabs, against Fit's Assumed 3. (c) One editor with a menu,
  a dialog and an autosave, as the guide's `NoteEditor`. Pick: a, the screen he builds next. Cost: at
  112 lines of code it is big in kind, not in size. Cost of c: Commands, a dialog and a subscription
  in one lesson, the last not taught before L15.
- `[N:ai] Assumed 101:` Tabs, or a list of chats? (a) A list, the open chat marked by `aria-current`.
  (b) Tabs, which ask for the kit's `Tabs` by the line of `.claude/CLAUDE.md` on libraries. Pick: a,
  nothing to learn twice. Cost: "a draft that survives a tab switch", in the Map's row and in Options',
  becomes "a draft that survives another chat".
- `[N:ai] Assumed 102:` How is the loss in an ordinary child shown? (a) By a 🧪 he makes. (b) Both
  editors on the page, side by side. Pick: a. Cost: he types nine lines to see it, or one by the first
  🧪. Cost of b: a page whose half is broken on purpose.
- `[N:ai] Assumed 103:` What do two rows share, to show `$.combine`? (a) Emptying the search, by
  "Clear" and by a sent chat message. (b) The same by a pick in the list; a double click then opens
  another chat (seen). (c) Leave `combine` out. Pick: a. Cost: a search stays after a pick, until a
  chat message is sent or "Clear".
- `[N:ai] Assumed 105:` Does the page start with a chat open? (a) No, "Pick a chat." (b) Yes, Models.
  Pick: a, as the empty state is one the user meets, and the exercise returns to it. Cost: one click
  before the lesson's point shows.
- `[N:ai] Assumed 106:` Which change does he write? (a) Delete, over all the pieces: an `effect/ui`
  message, a slice, a fragment, a key that goes. (b) A mark beside each chat that has a draft, which
  needs an event of the editor and a field of the parent. Pick: a, four places. Cost: how a hidden
  child reports to its parent stays unpractised.

Assumed, decided:

- `[N:ai] Assumed 104:` Where do the pieces live? (a) In the component's file, as the guide's
  `NoteEditor`; only the child has its own. (b) A file for the definition, one for the slices, one for
  the fragments. Pick: a, by `step-used-once-stays-in-its-flow`, each piece being used in this file
  alone, and the child's own file by `name-carries-its-role`. Cost: the split into files is told in a
  comment and not shown. Cost of b: more files, pieces exported only to be imported once, and slices
  that `make typecheck` refuses once they are exported (TS4023).
- `[N:ai] Assumed 107:` `childMany`, or a `child` for each chat? (a) `childMany`, one key a chat. (b)
  `child`, which binds one. Pick: a, by `one-source-per-fact`: the chats' ids are in the Model, and a
  `child` written for each would list them a second time. Cost: `child` is not in the lesson.
- `[N:ai] Assumed 108:` Do slices and fragments get tests of their own? (a) No, the component's tests
  see what they do. (b) Yes. Pick: a, by `rule-tested-once-at-its-lowest-unit`, the component being the
  lowest unit a test can reach, as the pieces are unexported.
- `[N:ai] Assumed 109:` Does an empty search result say so? (a) No, the list is empty under the box
  that holds the search. (b) A line "No chat found". Pick: a, by `behaviour-only-as-asked`. Cost: a
  user may look for the reason a moment.

Questions: none of its own.

### Notes

- `[N:ai]` The plan's review, Rules and Design, before the owner reads it. Applied by the `shaper` in
  this Shape and in the draft: the open chat's section has a `key`, as one chat's scroll was carried
  into the next; a test holds that a pick keeps the search; the list's height is fixed, where the
  finding asked for a ⚠️ on the focus lost by a second quick click on "Send"; the view is a piece too,
  with its lookup named, so `make` reads as a table of contents; the closing comment names the file
  split that compiles; fragments are PascalCase; five sentences corrected (the button's place, the
  slice against `createSlice`, a string that is no bound key, the ⚡ of STEP 4, what the exercise's
  test can't see); 104 moved to decided with its true cost, 107 given its rule. Declined: none.
- `[N:ai]` Built as `L10.2` (an `implementer`, `opus medium`) from the `shaper`'s draft, byte for
  byte, and corrected as `L10.3` on its Intent, Rules and Hunt passes: 8 findings fixed, none
  declined. One run of the workflow `effect-ui-build-lesson`: 5 agents, 825,340 tokens, 1,223
  seconds. Where the lesson now differs from the Shape above:
  - The reason the Shape gives for TS4023 (the closing comment's bullet and Assumed 104's option b)
    is false. The inferred type of a slice names the unexported `UpdateBase`; with its type written
    out by `Component.Update` and `Component.Step` a slice goes to another file (seen by the fix
    pass: `effect-tsgo -b` exit 0 and 13 tests passed). The true cost of b is a type written by
    hand for each exported slice; the pick holds.
  - The exercise's pasted test opens Layers, searches "lay", deletes it and expects Models and
    Commands, with its message, to stay; seven wrong answers stay red. The Shape's deletes
    Commands, and its line on `[c2]` holds only for that chat.
  - "puts a message at the end of the chat it was written in" sends twice from Layers and compares
    the whole Model: `onEmit` with a fixed `'c2'`, and `Arr.prepend`, each fail it alone.
  - The open chat is marked by `[aria-current='true']` in the CSS.
  - A ⚠️ in `chat-switcher.css`: after the user has scrolled the messages up, Send empties the box
    and the new message stands below what is in sight.
- `[D:ai]` A message sent while the list is scrolled up stays out of sight. (a) Leave it named by
  the ⚠️: the user scrolls down himself. (b) Bring it into sight by `HtmlCommand.scrollIntoView`
  (in the installed 4.2.1; this use was not tried): a ref, a Command and a test more in a lesson
  about splitting. The build takes a.
- `[D]` 2026-12-26, the ⚠️ stays and no scroll is added. The session asked: "Урок 10, прокрутка.
  … Рекомендую оставить предупреждение в комментарии и не добавлять прокрутку отдельным Command.
  Оставляю?" The owner pasted the question and answered "ok".
- `[N:ai]` For the lab's PR: three lines of `L10.2`'s body are 73 characters wide and the second
  half of its second `Decision:` is false (`L10.3`'s body corrects it); the PR's description
  carries neither. `L10.2` adds 698 lines, comments counted, past the size the lab skill gives a
  step, which the step's close names. On a yes to Assumed 101 the Map's and Options' rows still
  say "a tab switch".
- `[N:ai]` The budget: 702 lines against 761.
- `[N:ai]` Seen by the session: `make check` in the lab's tree at `L10.4`, exit 0, 608 unit tests
  in 94 files and 127 e2e; `bun --bun vitest run --project unit
  apps/ui-learning/l10-big-component`, 13 passed in 2 files. The page was seen by the agents in
  headless Chrome, not by the session; Safari, Firefox and a screen reader were not run.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/l10-big-component/`: `chat-switcher.ts`, a list of chats with a search beside
  the open chat, split into view functions, slices of its `update` and a bound child,
  `message-editor.ts`, read as STEP 1 to 5, two CSS files, 13 tests and the workbench cases.
- The answer: a big component is cut along three lines, what draws (functions of `h`), what
  decides (slices joined by `$.combine`) and what keeps state of its own (a child bound by a key,
  whose draft survives another chat being opened).
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l10-big-component` (13 passed),
  and `make ui-learning-dev`, then `/l10-big-component` and `/__workbench/`.

## L11 — Elements it does not draw

Learn step. Question: what do `useRef` and an effect on a node become?

Reference: the guide's editor, a widget tied in by a mount. The guide only declares the editor's library, so the commands add a small one on the browser's own `contentEditable`, inside a copy of `counter`, outside the repository (P2), from this worktree's root:

```sh
mkdir -p ~/effect-ui-examples
cp -R repos/effect/examples/ui/counter ~/effect-ui-examples/editor
cp repos/effect/examples/ui/tsconfig.base.json ~/effect-ui-examples/
G=repos/effect/ai-docs/src/90_ui
cp $G/07_browser/10_mounts.ts ~/effect-ui-examples/editor/src/NoteBody.ts
cp $G/fixtures/domain/Note.ts ~/effect-ui-examples/editor/src/
cd ~/effect-ui-examples/editor
sed -i '' 's/"workspace:[^"]*"/"4.2.1"/' package.json
sed -i '' 's|#domain/Note|./Note.ts|' src/NoteBody.ts
sed -i '' 's/Counter/NoteBody/g; s/, {}, /, { note: { id: "n1", title: "Groceries", body: "milk" } }, /' src/main.ts
cat > editor.js <<'JS'
globalThis.createEditor = (node, text) => {
  node.contentEditable = 'plaintext-only'
  node.textContent = text
  return {
    destroy: () => node.replaceChildren(),
    onChange: (report) => (node.oninput = () => report(node.textContent)),
    setText: (next) => (node.textContent = next),
    text: () => node.textContent,
  }
}
JS
sed -i '' 's|<script type="module"|<script src="/editor.js"></script><script type="module"|' index.html
bun install && bun add -d @effect/platform-node@4.2.1
bun -e 'import { Effect } from "effect"; import { editedAndReverted } from "./src/NoteBody.ts"
await Effect.runPromise(Effect.scoped(editedAndReverted)); console.log("passed, with no editor")'
bun --bun vite           # type after "milk", then click Revert: "milk" is back
```

Read next: the head of `repos/effect/packages/effect/src/ui/html/HtmlMount.ts`, a mount the library has ready, then `repos/effect/packages/effect/src/ui/internal/mountRun.ts`, which runs them all.

Budget: reference (one guide file) + 600 lines of ours, comments counted: the draft that ran is 539 lines in five files and five lines of the app, plus a tenth. Without comments the draft is 288: component 88, stand-in library 15, test 133, CSS 46, cases 6.

### Shape

Drafted by the `shaper` in a temp copy, effect 4.2.1, and revised on its Rules and Design passes at `813a9d5ada`, comments included: type-checked, linted, tested, each 🧪 made and undone, the page driven in headless Chrome. Built before the owner settles it, on his word "lets go to next 10 lessons". The draft is kept in `/private/tmp/claude-501/s/395084001246/scratchpad/effect-ui-drafts/l11-mounts/`.

Already there:

- The app, `/<folder>` for each lesson, the workbench (L1); a Command as a value (L2); one act on a named element, a ref and `HtmlCommand.focus` (L6).
- No mount and no size observer in the project's own code, searched: `onMount|Mount\.make|ResizeObserver|IntersectionObserver` in `apps packages application kernel runtime scripts`.
- No chart in `effect/ui`, searched: `chart` in its installed source; only `Mount.ts` and `html/Canvas.ts` hold the word.

Decisions:

1. L11 stands on Fit's picks he has not answered: Assumed 12 c, 13 b, 19 b, 22 a and 23 b. By the last, the bars lead, the title and the caption support them, and "Hide" stays quiet on the card it acts on (seen on the page blurred). Another answer to 23 changes only the CSS.
2. `comment-says-why` is bent as in L1; its end is Fit's `[Q:ai] 3`.
3. First of its kind: `AttachChart`, a mount; `BarChart`, a stand-in for a library from npm; a mount's body run in a test. No data model, deployed contract or case never deferred.
4. **It leaves its line in Fit in two places.** The width is fed to an `HtmlPlay` and not to a `Scene` (Assumed 114). `OnScreen`, which `research/lessons.md` lists among what the lesson shows, is in his own change and not in the lesson's code (Assumed 111).
5. **A save swaps the component in place, and a running body keeps its old code** (seen). After a 🧪 inside a body he clicks Hide, then Show. A new field of the Model, as in his own change, reloads the page instead and starts it from `init` (seen). The file's header says both.
6. Open: Assumed 110, 111, 112, 113, 114, 117 and 118. Decided: 115 and 116.

```text
view ─ h.div.onMount(AttachChart({ tokens })) ─▶ an empty div on the page ─▶ the body starts

browser ─ new size ─▶ the body ─ width ─▶ ResizedBars ─▶ update ─▶ Model
chart   ◀─── draw ─── the body ◀─ changes ─ { tokens } ◀─ view ◀─────┘

Hide ─▶ the div goes ─▶ the body's Scope closes: the observer stops, the chart is destroyed
```

| React | Here |
|---|---|
| `useRef`, and `ref.current` in effects | the body's first argument, `node` |
| `useEffect(() => { … }, [])` | `Mount.makeStream(name, { args }, body)` |
| the function an effect returns | `Effect.acquireRelease`, one for each thing made |
| the list of dependencies | `args`, a Schema, and `changes` |
| a callback prop kept in a ref | `Mount.map`, in the view |

**The lesson**, `apps/ui-learning/l11-mounts/`:

| Unit | What it holds | Neighbour |
|---|---|---|
| `bar-chart.ts` › `BarChart`, `barWidth` | stands in for a chart library: `draw(values)`, `destroy()`; the width of one bar, a constant of the file as the view reads it too | first of its kind, searched: `chart` in `apps packages application kernel` |
| `token-chart.ts` › `AttachChart` | the mount: makes the chart, passes on new args, watches the width, undoes both; STEP 1 and 2 | first of its kind, searched: `onMount\|Mount\.make`; its form, `repos/effect/ai-docs/src/90_ui/07_browser/10_mounts.ts` › `AttachEditor` |
| `token-chart.ts` › `TokenChart` | the tokens of a chat's replies, as many bars as fit; Hide and Show; STEP 3 to 5 | `apps/ui-learning/l01-loop/ask-box.ts:63` |
| `token-chart.css` | the card with a corner to drag, the bars, the caption | `apps/ui-learning/l05-slots/chat-pins.css:1` |
| `__tests__/token-chart.test.ts` | eleven tests: four of `AttachChart`, seven of `TokenChart` | `apps/ui-learning/l06-headless/__tests__/reply-card.test.ts:1`; the stubbed global, `apps/web/__tests__/health-panel.test.ts:37` |
| `__tests__/testing/token-chart.test-fixture.ts` | two cases, `hidden` and `shown` | `apps/ui-learning/l05-slots/__tests__/testing/chat-pins.test-fixture.ts:14` |

The app gains the alias `#testing/l11-mounts/*` in `package.json`, an `@import` in `styles.css`, and in `main.ts` an import and `'l11-mounts': BrowserHost.mount(TokenChart, {}, root)` in the table.

```ts
// bar-chart.ts
export const barWidth = 24

export class BarChart {
  constructor(node: HTMLElement)
  draw(values: ReadonlyArray<number>): void
  destroy(): void
}

// token-chart.ts, the heart of the lesson
export const AttachChart = Mount.makeStream(
  'AttachChart',
  { args: { tokens: Schema.Array(Schema.Number) } },
  (node: HTMLElement, _args, changes) =>
    Stream.callback<number>(
      Effect.fnUntraced(function* (widths) {
        const chart = yield* Effect.acquireRelease(
          Effect.sync(() => new BarChart(node)),
          (made) => Effect.sync(() => made.destroy()),
        )
        yield* Stream.runForEach(changes, ({ tokens }) =>
          Effect.sync(() => chart.draw(tokens)),
        ).pipe(Effect.forkScoped)
        yield* Effect.acquireRelease(
          Effect.sync(() => {
            const observer = new ResizeObserver((entries) => {
              for (const { contentRect } of entries) {
                Queue.offerUnsafe(widths, Math.floor(contentRect.width))
              }
            })
            observer.observe(node)
            return observer
          }),
          (observer) => Effect.sync(() => observer.disconnect()),
        )
      }),
    ),
)

export const TokenChartModel = Schema.Struct({
  isShown: Schema.Boolean,
  width: Schema.Option(Schema.Number),
})
export const TokenChartMessage = UiSchema.TaggedEnum({
  ClickedToggle: {},
  ResizedBars: { width: Schema.Number },
})

// the view
const tokens = Option.match(model.width, {
  onNone: () => [],
  onSome: (width) => Arr.takeRight(replyTokens, Math.floor(width / barWidth)),
})
h.button
  .attr('aria-expanded', `${model.isShown}`)
  .on('click', TokenChartMessage.ClickedToggle())
  .children(model.isShown ? 'Hide' : 'Show')
h.div
  .class('token-chart__bars')
  .attrs({ 'aria-label': `Tokens: ${tokens.join(', ')}`, role: 'img' })
  .onMount(
    AttachChart({ tokens }).pipe(Mount.map((width) => TokenChartMessage.ResizedBars({ width }))),
  )
```

Library constructs, under `repos/effect/packages/effect/src/`: `makeStream` `ui/Mount.ts:512`, `map` `:583`, `run` `:666`; `onMount` `ui/View.ts:1693`; `OnScreen` `ui/html/HtmlMount.ts:147`; `Stream.callback` `Stream.ts:774`; `acquireRelease` `Effect.ts:7148`, `forkScoped` `:9440`; `Queue.offerUnsafe` `Queue.ts:747`; `mounted` and `expectMount` `ui/testing/Play.ts:160`, `:178`; `TestClock.adjust` `testing/TestClock.ts:665`.

What each added thing is for:

- `BarChart`: something that owns the inside of a node. Without it nothing is "not drawn by us", and `changes` has nothing to tell.
- `args` and `changes`: without them the chart shows for good what it was given first, an empty list.
- `Effect.forkScoped`: the line that reads `changes` never ends. Without the fork no line below it runs, and no width is ever reported. The type checker says nothing.
- The width: what only the browser knows. It decides how many replies fit, so the report has a use.
- `Math.floor`: a page may give 480.6; the caption would show the fraction.
- `Option` for the width: before the first report there is none, and the view draws that too.
- Hide and Show: the element leaves the page, which is when the cleanup runs.
- `aria-expanded` on the button: without it a screen reader hears "Hide", and not that something is open.
- `role` and `aria-label`: the library's bars say nothing to a screen reader.
- `figcaption`: says how much of the chat is shown, and is what his own change watches.
- `resize: horizontal` in the CSS: a corner to drag, so the width changes without the window.
- `margin-inline-start: auto` on the button: it keeps "Hide" at the far end, and what his own change puts beside the title stays beside it.

What each step says, beside the code:

| Step | ⚛️ replaces | 🔬 `ui/` source | ⚠️ trap |
|---|---|---|---|
| header | the table above | `internal/mountRun.ts › attach` | after a save, a body that runs keeps its old code: Hide, then Show; a new field of the Model reloads the page |
| 1 the mount | `useRef` with `useEffect`; no `null` to check | `Mount.ts › makeStream`, `› make` | the node's type is held by the compiler: with `HTMLCanvasElement`, `h.div.onMount(…)` does not compile |
| 2 the body | the returned cleanup; the dependency list | `internal/mountRun.ts › stop`, `› update` | `_args` is what the body started with, and stays so |
| 3 the Model | `useState` set by the effect | none | before the first report there is no width |
| 4 `onMount` | `<div ref={ref} />`, `onResize` kept in a ref | `Mount.ts › map`; `internal/mountRun.ts › send` | the two below |
| 5 when is it a mount | none | `html/HtmlMount.ts › OnScreen` | time travel runs no body, so the chart is empty there, unless the mount has a `paint` |

- ⚠️ Step 4: the element's inside is the library's. With a child such as "Loading", drawn until there is a width, the chart wipes the child and the view then removes it. After a browser reload the whole component is gone, with `NotFoundError` in the console; the save alone shows nothing, as a width is known already. All tests stay green, as a test runs no body.
- ⚠️ Step 4: an element takes one mount, and a second `onMount` throws. Two jobs on one element are two lines of one body, which holds because the line on `changes` is forked.
- ⚡ Step 2: args are compared by their Schema. From 400 pixels to 350 the view runs at each width, and the chart draws twice.
- Step 2 explains, in three lines each at most, what no earlier lesson does: `Stream` with `Stream.callback`, `Effect.acquireRelease`, `Effect.forkScoped`, and `Queue.offerUnsafe`, whose `Unsafe` says only that it acts outside any Effect.
- Step 5 sets four needs apart: work as long as an element, a mount; one act on an element, a Command with a ref; a look that follows a width, CSS `@container`; whether an element is on the screen, `OnScreen`.

The 🧪 lines, each run:

| Change | Fails | On the page |
|---|---|---|
| `Effect.void` for the chart's `destroy`, or for the observer's `disconnect` | leaves nothing behind once its element goes | nothing: a leak has no look |
| `Stream.take(changes, 1)` for `changes` | draws again once the view hands it other replies | after Hide and Show, drag: the caption counts on, the bars stay. After a browser reload, no bar |
| delete `.pipe(Effect.forkScoped)` | reports the width of its element in whole pixels | after a browser reload: a title, "Hide" and an empty frame, no error |
| delete `.onMount(…)` | five: hands the chart … (47 and 48), says how wide …, reads the tokens …, puts the chart back … | after a browser reload: a title, "Hide" and an empty frame, no error |
| `` .key(`${tokens.length}`) `` after `h.div` | none, and the line says so | the devtools' "Everything": `MountEnded` and `MountStarted` at each new number of bars |

In the devtools: one instance, `TokenChart`. Under "Everything", Hide is `ClickedToggle`, then `MountEnded AttachChart`; Show is `ClickedToggle`, `MountStarted AttachChart`, `ResizedBars`. Time travel paints no bars, and as it hides the page the chart reports a width of 0; Resume brings both back.

States: shown or hidden; not measured yet or a width. Nothing here loads or fails.

Examples:

- `describe('AttachChart')`, the body on a stub node, by `Mount.run`:
  - Given two replies, when the body starts, then a bar is drawn for each.
  - Given a drawn chart, when the view hands other replies, then the chart draws them.
  - Given a watched node, when it becomes 480.6 wide, then 480 is reported, once.
  - Given a drawn chart, when its element goes, then the node is empty and nothing is watched.
- `describe('TokenChart')`, by `HtmlPlay`, where the test reports the width in place of the body:
  - Given the chart shown, when 47 is reported, then it is handed the last reply; when 48, the last two.
  - Given the same, when 48 is reported, then the caption reads "Width 48 px: the last 2 of 20 replies".
  - Given the same, before any report, then there is no caption.
  - Given the same, when 48 is reported, then the chart is named "Tokens: 130, 350".
  - Given the chart shown and the button "Hide" expanded, when the user clicks it, then the chart is gone and the title stays.
  - Given the chart hidden and the button "Show" not expanded, when the user clicks it, then the chart is back.

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l11-mounts    # 11 passed
make ui-learning-dev                                               # open /l11-mounts
```

- `/l11-mounts`: drag the card's lower right corner, "Width …" and the bars follow. Click Hide with the devtools open on "Everything": `MountEnded AttachChart` is the cleanup.
- `/__workbench/`: `TokenChart/hidden`, `TokenChart/shown`.

Your change, if `[Q:ai] 1` of L1 is a yes: "New" beside the title until the caption under the chart has been on the screen, as a chat marks a reply not read yet. It also stands there while the chart is hidden. Once read, it is read for good, whatever Hide, Show or a new width does. It takes `HtmlMount.OnScreen` on the caption, an `effect/ui` message with its row in `update`, and a field of the Model. Paste these lines at the end of `describe('TokenChart')`, import `HtmlMount`, and make them pass:

```ts
const caption = Locator.tag('figcaption')

it.effect('says "New" until the caption has been on the screen', () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.fromCase(TokenChartCases.shown)
    yield* play.mounted(AttachChart, 480)
    yield* play.mounted(caption, HtmlMount.OnScreen, false)

    yield* play.click(HtmlLocator.role('button', { name: 'Hide' }))

    yield* play.expect(Locator.text('New')).toExist()
  }).pipe(Effect.provide(TestHost.layer())),
)

it.effect('drops "New" for good once the caption has been on the screen', () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.fromCase(TokenChartCases.shown)
    yield* play.mounted(AttachChart, 480)
    yield* play.mounted(caption, HtmlMount.OnScreen, true)
    yield* play.expect(Locator.text('New')).toBeAbsent()

    yield* play.click(HtmlLocator.role('button', { name: 'Hide' }))
    yield* play.click(HtmlLocator.role('button', { name: 'Show' }))
    yield* play.mounted(AttachChart, 240)
    yield* play.mounted(caption, HtmlMount.OnScreen, false)

    yield* play.expect(Locator.text('New')).toBeAbsent()
  }).pipe(Effect.provide(TestHost.layer())),
)
```

To see it: a window about 200 px high, reload, and "New" stays until he scrolls to the caption.

Assumed, open; strike one to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 110:` What is the widget? (a) A class of 15 lines in the lesson's folder that stands in for a chart library. (b) A real library from npm: a dependency in a catalog, for one lesson. (c) The guide's editor: its text goes both ways, which is a form's subject (L14). Pick: a. Cost: he ties in no library he knows by name.
- `[N:ai] Assumed 111:` Where does he meet `OnScreen`? (a) In his own change, and named in STEP 5. (b) In the lesson's code, a second mount with a message and a field. (c) In the Reference alone. Pick: a, the smaller lesson, and he writes the attaching himself. Cost: if he skips the change, he never sees it run.
- `[N:ai] Assumed 112:` One mount or two? (a) One, that draws and reports, named one level up, `AttachChart`, as `name-and-body-say-one-thing` asks of a unit with two jobs and as the guide names its `AttachEditor`. (b) Two, on two elements: one measures, one draws. Pick: a; the chart's own width is what is needed, and an element takes one mount. Cost: the smallest mount, one that only reports, is not seen alone.
- `[N:ai] Assumed 113:` What is the width for? (a) It decides how many replies are drawn. (b) It is only shown in the caption: a smaller view, and the chart's args then never change, so `changes` has nothing to tell and the lesson cannot show it. Pick: a. Cost: a few lines that count what fits.
- `[N:ai] Assumed 114:` What drives the component's tests? (a) `HtmlPlay`. (b) A `Scene`, as Fit's line says: there each new mount must be named before the next step, so his `OnScreen` would break tests he did not touch. Pick: a. Cost: it departs from Fit's "a `Scene` fed a width".
- `[N:ai] Assumed 117:` Which change does he write? (a) "New" until read, by `OnScreen`. (b) A click on a bar reported by the chart: the mount's result becomes a union, and the tests that feed a number change with it. Pick: a. Cost: to see it he must lower the window.
- `[N:ai] Assumed 118:` How does he change the width? (a) The card's corner, by CSS `resize`, or the window. (b) The window alone: one CSS line and one sentence less, the smaller addition. Pick: a, as the devtools and the card then stay in view while he drags. Cost: the corner cannot be moved by the keyboard.

Assumed, decided:

- `[N:ai] Assumed 115:` How is the body tested, as no test host runs one? (a) By `Mount.run`, on a stub node and a stubbed `ResizeObserver`, as the library tests `OnScreen`. (b) Not at all: a lost cleanup or a dead `changes` would pass, which `behaviour-lands-with-its-failing-test` rules out. (c) In `happy-dom`, a new dependency, where `.claude/CLAUDE.md` takes a module of `effect` "where one serves". Pick: a. The stub follows `case-owns-its-environment`: put in place inside the case, restored after it, the suite in turn. Cost: about 40 lines of stub, the hardest part of the test file to read.
- `[N:ai] Assumed 116:` Does the mount get a `paint`, so time travel shows the chart? (a) No, one ⚠️ names it. (b) Yes, one line that no test sees. Pick: a, by `behaviour-only-as-asked`: nothing asked for it. Cost: the chart is empty in time travel.

Questions: none of its own.

### Notes

- `[N:ai]` The plan's review, Rules and Design, before the owner reads it. Applied by the `shaper` in this Shape: the mount is `AttachChart`, where the draft said `DrawBars` for a body that draws and reports; `barWidth` is a constant of its file; the line on `changes` is forked and stands before the observer, so a line after it runs and a test sees the fork go; the tests settle by `TestClock.adjust(0)`; the pasted tests refuse four wrong answers they let through, and "New" inside the title passes; "New" stands beside the title; the sentence on a save names the new field; Assumed 113 and 118 are open, 115 decided. Declined: `Stream.changes` over the widths, marked Speculative.
- `[N:ai]` Built as `L11.2` (an `implementer`, `opus high`) from the `shaper`'s draft, one comment
  of two lines added, and corrected as `L11.3` on its Intent, Rules and Hunt passes: 8 findings
  fixed, none declined. One run of the workflow `effect-ui-build-lesson`: 5 agents, 774,304
  tokens; the machine slept for about an hour of its 5,338 seconds. Where the lesson now differs
  from the Shape above:
  - Tests: 12, not eleven, eight of `TokenChart`. New: "hands the chart other replies once its
    width changes" (48, then 24, expects the last reply alone), the only test to fail when the
    component keeps the first width. The 🧪 on `.onMount(…)` fails six tests, not five.
  - `Math.floor` around `width / barWidth` is gone: `takeRight` rounds its count down.
  - The workbench's cases import the component alone, and `hidden` sends the `effect/ui` message
    written out; a ⚠️ says why. Before it a save of either file reloaded the workbench and the
    width went back (seen by the fix pass in headless Chrome).
  - "says how wide the chart is and how many replies it shows" reads the `figcaption`'s text.
  - `bar-chart.ts` joins by `Arr.join(Arr.map(…), '')` (`effect-module-for-the-shape`).
  - The exercise's first pasted test also expects "New" beside the chart before the click on
    Hide; five wrong answers stay red, and the honest one gives 14 passed.
  - The Example of `AttachChart` said "the same chart draws them", and no test tells one chart
    from a new one: "the same" is cut with this round.
- `[D:ai]` The ⚛️ side stops at `useRef` with `useEffect` and a callback kept in a ref, and the
  owner uses React's latest APIs (Intent). (a) One row more, React 19's ref callback that returns
  its cleanup beside `.onMount(…)`, and `useEffectEvent` in the `Mount.map` row: two or three
  lines; the React facts are from memory, as no `react` is installed here. (b) Leave it: he may
  ask why the newer API is not compared. The build takes b until his word, as a adds to what the
  lesson teaches.
- `[D]` 2026-12-26, the two newer React APIs are added. The session asked: "Урок 11, React 19. …
  Рекомендую добавить строку про ref callback с cleanup и useEffectEvent, это 2–3 строки. Факты
  о React там будут по памяти: пакета react в проекте нет. Добавляю?" The owner pasted the
  question and answered "ok". It is written as `L11.6`, the React facts read on react.dev first.
- `[N:ai]` `L11.6` (an `implementer`, `opus low`, after a `web-fetch` read of react.dev, then one
  `reviewer` pass, `opus medium`; 3 agents, 248,153 tokens, 188 seconds) adds three comment
  lines: the header's row "React 19's ref callback with cleanup" beside `.onMount(…)`, with what
  an inline ref callback lacks, and `useEffectEvent` under STEP 4's ⚛️ line on the prop kept in a
  ref. The review's one finding is the subject of `L11.6`, which reads as if React 19 brought
  effect events too; `L11.7`'s body corrects it. `make check` at `L11.7`: exit 0.
- `[N:ai]` The budget: 567 lines against 600.
- `[N:ai]` Seen by the session: `make check` in the lab's tree at `L11.4`, exit 0, 670 unit tests
  in 101 files and 127 e2e; `bun --bun vitest run --project unit apps/ui-learning/l11-mounts`, 12
  passed. The page was seen by the agents in headless Chrome, not by the session; Safari, Firefox,
  a screen reader and a touch screen were not run. Three lines no test sees, named by Hunt and
  not raised: `.class('token-chart')`, Hide clearing the width, and reading only the first
  `ResizeObserver` entry.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/l11-mounts/`: `token-chart.ts`, a chart drawn by code that is not `effect/ui`'s
  (`bar-chart.ts`, a stand-in for a chart library) on an element the component draws, read as STEP
  1 to 4, its CSS, 12 tests and two workbench cases.
- The answer: `.onMount(…)` ties work to an element's life: it gets the element, a Stream of the
  args the view hands it, and a scope whose finalizers are the cleanup; what it reports comes
  back as an `effect/ui` message.
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l11-mounts` (12 passed), and
  `make ui-learning-dev`, then `/l11-mounts` and `/__workbench/`.

## L12 — Server data

Learn step. Question: who fetches, polls and supplies the client?

Reference: the `domains` example, a search as you type over a query. It runs as is, outside the repository (P2), from this worktree's root:

```sh
mkdir -p ~/effect-ui-examples
cp -R repos/effect/examples/ui/domains repos/effect/examples/ui/tsconfig.base.json ~/effect-ui-examples/
cd ~/effect-ui-examples/domains
sed -i '' 's/"workspace:[^"]*"/"4.2.1"/' package.json
bun install && bun add -d @effect/platform-node@4.2.1
bunx --bun vitest run    # 12 passed
bun --bun vite           # type "chat": the names show at once, the prices a moment later
```

Read `src/domains/queries/SearchDomains.ts` (18 lines). In `src/App.ts` read only the `queries` record and `RetrySearch`.

Read next: `repos/effect/ai-docs/src/90_ui/04_data/10_component-queries.ts`.

Budget, comments counted: 1,005 lines of ours.

| Part | Draft | Plus a tenth |
|---|---|---|
| The lesson: component 313, CSS 65, test 207, cases 59 | 644 | 710 |
| P4, the lessons' api: code 225, tests 41 | 266 | 295 |

### Shape

Drafted by the `shaper` in a temp copy at 4.2.1 and revised on its Rules and Design passes:

- It is type-checked, linted, formatted and tested.
- Each 🧪 was made and undone, on the tests and on the page.
- Each code line of the lesson and of P4 was deleted in turn, and the tests or the compiler noticed every one.
- The page was driven in headless Chrome.

It is built before the owner settles it. Each line that waits for him names the pick the build takes meanwhile.

Already there:

- The app, `/<folder>` per lesson and the workbench (L1).
- `Layer`, `toLayer`, `Command.Service` and `Component.provide` (L2).
- `Component.noop` (L6).
- One query component in the product, `apps/web/features/health/health-panel.ts:13`. It has no polling, debounce or retry.
- The product's own names for a chat's rule, client and handlers. The lessons cannot import them (Fit's Assumed 15).

Decisions:

1. L12 stands on Fit's unanswered picks: Assumed 12 c, 13 b, 15 a, 19 b, 22 a, 23 b, and `[Q:ai] 3`.
2. It departs from Fit's P4 table. Fit's lines change with it:
   - **The page is cut from the network at `HttpClient`, not at `Fetch`** (Assumed 123), so `ApiFetchLayer` becomes `PageHttpClientLayer`.
   - **The ask, its 409 and `ensureNoActiveRun` come with L13** (Assumed 125).
   - `Chat` is named `ChatController`, by `name-carries-its-role`.
   - The seeded Run lasts 20 s, not 3 (Assumed 122), and `Run` holds `endsAt`, not `startedAt`.
   - A `search` endpoint is added (Assumed 124).
   - The tests run over the real handlers, not scripted answers (Assumed 127).
   - The failing first read is the lesson's own Layer, not P4's.
3. First of its kind:
   - `RetryChat`;
   - `PageHttpClientLayer`;
   - in the project's code, `refetchInterval`, `debounce` and `dropPrevious`.
4. Data-model rows: the fields of `Run`, `ChatView` and `FoundChat`, in the page's memory only. No table, no deployed contract.
5. Near `one-source-per-fact`, as Fit says: P4's `ChatPolicy` resembles the product's.
6. **A save of the lesson's file reloads the page**, as `ui/html/internal/hotOn.ts › plain` swaps only a component with no Layer and no queries.
   - The title and the picked chat come back, and the first read fails again.
   - If the tab was hidden meanwhile, the chat is read again as he returns.
   - The browser's own reload starts empty.
7. Open: Assumed 120 to 125, 128 and 129. Decided: 126 and 127.

```text
type a title ─▶ Model ─▶ args ─300 ms─▶ SearchChats ─┬─▶ cache ─▶ h.queries ─▶ view
pick a chat ──▶ Model ─▶ args ────────▶ GetChat ─────┘
                                         ↺ each second, until the reply is there

GetChat ─▶ ApiClient ─▶ HttpClient: FirstReadFailsLayer ─▶ PageHttpClientLayer ─▶ ChatHandler ─▶ ChatController
```

| React | Here |
|---|---|
| `queryKey` and `queryFn` | a class: its name, its args and an endpoint |
| `useQuery(…)` | a line in the component's `queries` |
| `enabled: false` | `args` returns `undefined` |
| `placeholderData: keepPreviousData` | the default; `dropPrevious` turns it off |
| `<Suspense fallback>` and an error boundary | branches of `AsyncResult.match` |
| `useDeferredValue`, a debounced copy | `debounce` |
| `QueryClientProvider` | nothing: each mounted page has a cache |

**The lesson**, `apps/ui-learning/l12-query/`:

| Unit | What it holds | Neighbour |
|---|---|---|
| `chat-finder.ts` › `SearchChats`, `GetChat` | the two questions; STEP 1, 2 | `apps/web/features/health/health-panel.ts:13` |
| `chat-finder.ts` › `RetryChat` | "Try again"; STEP 3 | first of its kind, searched: `Command\.make` in `apps/ui-learning`; its form, `repos/effect/examples/ui/domains/src/App.ts › RetrySearch` |
| `chat-finder.ts` › `ChatFinder` | Model, queries, view; STEP 4 to 6 | `apps/web/features/health/health-panel.ts:33` |
| `chat-finder.ts` › `FirstReadFailsLayer`, `ChatFinderLayer` | who supplies the client; STEP 7 | `apps/ui-learning/l02-command/ask-panel.ts` › its Layer |
| `chat-finder.css` | the chat leads, the list is quieter | `apps/ui-learning/l01-loop/ask-box.css:1` |
| `__tests__/chat-finder.test.ts` | fourteen tests | `apps/ui-learning/l02-command/__tests__/ask-panel.test.ts` |
| `__tests__/testing/chat-finder.test-fixture.ts` | four cases: `cut`, `nothing`, `start`, `unavailable` | `apps/ui-learning/l02-command/__tests__/testing/ask-panel.test-fixture.ts` |

Where `ChatFinder` leaves its neighbour `HealthPanel`:

- It reads by `AsyncResult.match`, where the neighbour uses `builder`. `match` asks for all three branches; `builder` compiles with one left out. STEP 6 says so.
- `onFailure` drops the cause, as the page says one thing for each failure.
- Both queries are exported, as the fixtures give them other answers.

**P4, the lessons' api**, `apps/ui-learning/api/`, begun here:

| File | Holds | Neighbour |
|---|---|---|
| `chat.model.ts` | `ChatId`, `Run`, `ChatView`, `FoundChat` | `application/core/chat/domain/run/run.model.ts` |
| `chat-policy.ts` | `ChatPolicy.isActive` | `application/core/chat/domain/chat/chat-policy.ts:7` |
| `chat.service.ts` | `ChatController`: three chats made inside `layer`, "Layers" with an active Run | `application/core/chat/services/` |
| `chat.http.ts` | `chatsPath`, `ChatHttp`, `Api` | `apps/rest-api/chat/chat.http.ts` |
| `chat.handler.ts` | `ChatHandler`, one call an endpoint | `apps/api/chat/chat.handler.ts:9` |
| `api.client.ts` | `ApiClient.layer`, its `HttpClient` left open | `apps/web/shared/api.client.ts:9`, which closes it over `fetch` |
| `api.layer.ts` | `PageHttpClientLayer`: an `HttpClient` the handlers answer, 400 ms an answer | first of its kind in the project, searched: `toWebHandler`, `HttpClient\.make`; its precedent is `HttpApiTest.groups`, below |
| `__tests__/chat-policy.test.ts`, `__tests__/api.layer.test.ts` | two tests; three | `apps/ui-learning/__tests__/` |

`PageHttpClientLayer` against its precedent, `http-api/HttpApiTest.ts › groups`:

- **Copied:** `HttpRouter.toHttpEffect` over the api, `HttpServerRequest.fromClientRequest`, `HttpServerResponse.toClientResponse`, a scope for each request, `orDie`. A missing handler does not compile.
- **Left out:** the scope kept open for a stream, the hook before a response, the placeholder for a group not chosen. No endpoint here streams, sets a cookie or lacks its handler.
- **Added:** the 400 ms.
- **Why not `groups` itself:** it hands back a finished client, so nothing could stand between that client and the handlers, and `ApiClient` would have no use.
- **Why not `HttpRouter.toWebHandler`:** it makes a runtime of its own, which the test's clock would not reach (read, not run).

| Endpoint | Used by |
|---|---|
| `search`, GET `/chats?title=` | L12 |
| `get`, GET `/chats/:chatId` | L12, L13 |

The app gains four lines: the alias `#testing/l12-query/*`, an `@import`, and in `main.ts` an import and `'l12-query': BrowserHost.mount(ChatFinder, {}, root)`.

```ts
// chat-finder.ts
export class GetChat extends UiHttpApi.QueryService<GetChat>()(
  '@app-template/apps/ui-learning/l12-query/GetChat',
  {
    api: Api,
    client: ApiClient,
    endpoint: 'get',
    group: 'chats',
    refetchInterval: (result) =>
      AsyncResult.isSuccess(result) &&
      Arr.some(result.value.runs, (run) => Option.isNone(run.reply))
        ? '1 second'
        : undefined,
    staleTime: '1 minute',
  },
) {}

const RetryChat = Command.make('…/RetryChat', { args: {} }, () =>
  Effect.as(GetChat.invalidate(), Component.noop),
)

// Model: { chatId: Schema.Option(ChatId), title: Schema.String }
// messages: ClickedChat { chatId }, ClickedRetry {}, UpdatedTitle { title }
queries: {
  chat: {
    args: ({ model }) =>
      Option.getOrUndefined(Option.map(model.chatId, (chatId) => ({ params: { chatId } }))),
    dropPrevious: true,
    query: GetChat,
  },
  found: {
    args: ({ model }) => ({ query: { title: model.title } }),
    debounce: '300 millis',
    query: SearchChats,
  },
},

const FirstReadFailsLayer = Layer.effect(
  HttpClient.HttpClient,
  Effect.gen(function* () {
    let isFailing = true
    return HttpClient.transform(yield* HttpClient.HttpClient, (answer, request) => {
      if (!isFailing || !pipe(request.url, Str.includes(`${chatsPath}/`))) return answer
      isFailing = false
      return Effect.succeed(
        HttpClientResponse.fromWeb(request, new Response(null, { status: 503 })),
      )
    })
  }),
)

export const ChatFinderLayer = Layer.mergeAll(GetChat.layer, SearchChats.layer).pipe(
  Layer.provide(ApiClient.layer),
  Layer.provide(FirstReadFailsLayer),
  Layer.provide(PageHttpClientLayer),
)

// api/chat.model.ts
Run       = { ask: string; endsAt: number; reply: string }
ChatView  = { runs: ReadonlyArray<{ ask: string; reply: Option<string> }>; title: string }
FoundChat = { id: ChatId; title: string }

// api/chat.service.ts, ChatController
getOne: (id: ChatId) => Effect<ChatView>
list:   (where: { title: string }) => Effect<ReadonlyArray<FoundChat>>

// api/api.layer.ts
export const PageHttpClientLayer = Layer.effect(
  HttpClient.HttpClient,
  Effect.gen(function* () {
    const app = yield* HttpRouter.toHttpEffect(ApiRoutesLayer)
    return HttpClient.make((request) =>
      app.pipe(
        Effect.map((response) => HttpServerResponse.toClientResponse(response, { request })),
        Effect.provideService(
          HttpServerRequest.HttpServerRequest,
          HttpServerRequest.fromClientRequest(request),
        ),
        Effect.scoped,
        Effect.orDie,
        Effect.delay('400 millis'),
      ),
    )
  }),
)
```

Library constructs, under `repos/effect/packages/effect/src/`:

- `ui/UiHttpApi.ts › QueryService`
- `ui/Query.ts › isStale`, `intervalMs`, `paused`, `edgePass`, `invalidateEntry`
- `ui/internal/queryRun.ts › wouldFetch`
- `ui/internal/queries.ts › open`
- `ui/Command.ts › make`
- `reactivity/AsyncResult.ts › match`, `value`, `builder`
- `http/HttpClient.ts › HttpClient`, `make`, `transform`
- `http/HttpClientResponse.ts › fromWeb`
- `http/HttpRouter.ts › toHttpEffect`
- `http/HttpServerRequest.ts › fromClientRequest`
- `http/HttpServerResponse.ts › toClientResponse`

What each added thing is for:

- `SearchChats`: without it nothing shows `debounce` or the old answer kept while a new one comes.
- The search ignores case: without it "lay" does not find "Layers".
- `staleTime`: the library requires it. A chat read again within a minute costs no request.
- `RetryChat`: no timer retries a failure, so without it a failed chat waits until he leaves the tab and returns.
- `dropPrevious`: without it the chat of the last pick stands under the new one's mark.
- "No chat has this title.": without it an empty list is a blank page.
- `aria-busy`, `aria-current`: said to a screen reader, and read by the CSS.
- "Trying again…": without it a click on "Try again" shows nothing for 400 ms.
- `FirstReadFailsLayer`: without it the page never fails. It is the lesson's own and not P4's, by `wrap-or-compose-by-who-needs-it`: only L12 needs the failure.
- The 400 ms: without them no loading state is ever seen.
- `chatsPath`: the routes and the failing read take the path from one place.

What each step says, beside the code:

| Step | ⚛️ replaces | 🔬 source | ⚠️ trap |
|---|---|---|---|
| 1 a query | `queryKey` and `queryFn`, which nothing keeps in step | `ui/UiHttpApi.ts › QueryService`; `ui/Query.ts › isStale` | an older answer still shows at once, a new one is fetched behind it |
| 2 polling | the function form of `refetchInterval` | `ui/Query.ts › intervalMs`, `› paused` | a failure is an answer too and ends the poll. No timer asks again; a return to the tab or of the network does, `› edgePass` |
| 3 "Try again" | `refetch()` | `ui/Query.ts › invalidateEntry` | none |
| 4 the Model | an effect that copies `data` into state | none | a copy is a second truth: the poll changes the answer, the copy stays |
| 5 `queries` | `useQuery` in the body | `ui/internal/queryRun.ts › wouldFetch` | none |
| 6 the view | `<Suspense>`, an error boundary | `ui/internal/queries.ts › open`: other args keep the last good answer; after a failure they start from `Initial` | `waiting` is true during a poll too, so greying on it would blink each second. After a retry succeeds, nothing has the focus |
| 7 the client | an `axios` instance and a module mock | `http/HttpClient.ts › HttpClient`; an app with a server gives `FetchHttpClient.layer` | none: the compiler asks for a missing client |

The 🧪 lines, each run, with every test that failed:

| Change | Fails | On the page |
|---|---|---|
| `refetchInterval` always `'1 second'` | "shows the reply once it comes, and then stops asking"; "stops asking once a poll fails" | a chat that could not be read comes by itself a second later; in *Everything* `FetchStarted` never ends |
| delete `refetchInterval` | the same two | "The assistant is replying…" stays (seen 22 s on) |
| delete `dropPrevious` | "takes the old chat away once another one is picked" | read "Models", pick "Commands": "Models" stays for 400 ms beside a marked "Commands" |
| delete `debounce` | "searches once the typing stops" | "layers" typed at 175 ms a key: six `FetchStarted`, one with the line. With the line and 330 ms a key it is six as well, so the comment gives the limit |
| delete `Layer.provide(PageHttpClientLayer)` | the compiler, in `main.ts` and the tests: "requires a service that is missing … `HttpClient`" | nothing shows, and the console says "Service not found: effect/HttpClient" |

In the devtools, *Everything* shows a retry as `ClickedRetry`, `RetryChat started`, `FetchStarted …/GetChat`, `QueryChanged chat`, `RetryChat ended`, and `QueryChanged chat` once the answer is there. The Network tab shows no request.

States:

- **List:** loading, loaded, old list busy, empty, failed.
- **Chat:** none picked, loading, failed, trying again, replying, replied.

Examples, under `describe('ChatFinder')`, all through `HtmlPlay` with the test's clock. All but two run over the real handlers:

- Given a page just opened, then it says "Loading the chats…", and 400 ms later lists all three.
- Given two letters typed 299 ms apart, then one request goes, 300 ms after the last.
- Given a letter typed, then the old list stays, `aria-busy`, until the new one is there.
- Given "zzz" in the box, then "No chat has this title." shows.
- Given an api that fails (`unavailable`, `toLayer`), then an alert says so.
- Given no chat picked, then no chat is asked for.
- Given a pick, then that button alone has `aria-current`.
- Given the first read fails, then an alert says that the chat could not be read.
- Given that failure, when the user tries again, then the button says "Trying again…", and the chat replaces the alert.
- Given that failure, when the user leaves the tab and returns, then the chat is read again and shows.
- Given a chat read, when another is picked, then the old one is gone and "Loading the chat…" shows.
- Given a chat read less than a minute ago, when it is picked again, then it shows with no request.
- Given a Run at work, then the reply appears once it is ready, and 10 s later no request more.
- Given a poll that fails (`cut`, `toLayer`), then "Try again" shows and polling has stopped.

P4's own tests:

- `ChatPolicy.isActive` a moment before a Run's end and at it.
- Search by an empty title, by a part of one, and in another case.

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l12-query apps/ui-learning/api   # 19 passed
make ui-learning-dev                                                                  # open /l12-query
```

- `/l12-query`: pick "Layers", click "Try again", and wait. The reply comes by itself 20 seconds after the load. Then type "lay".
- `/__workbench/`: `ChatFinder/cut`, `/nothing`, `/start`, `/unavailable`.

Your change, if `[Q:ai] 1` of L1 is a yes: when a poll fails, the chat you were reading leaves the page. Keep it there, beside the failure and its button. `AsyncResult.value(…)` hands back the last good answer, from a failure too. Paste these at the end of `describe`:

```ts
it.effect('keeps the chat on the page when a poll fails', () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.fromCase(ChatFinderCases.cut)

    yield* TestClock.adjust('1400 millis')

    yield* play.expect(alert).toHaveText('This chat could not be read.Try again')
    yield* play.expect(chat).toHaveText(/How does a Layer work\?/)
  }).pipe(Effect.provide(TestHost.layer())),
)

it.effect('keeps the chat on the page while the user tries again', () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.fromCase(ChatFinderCases.cut)
    yield* TestClock.adjust('1400 millis')

    yield* play.click(tryAgain)

    yield* play.expect(alert).toHaveText('This chat could not be read.Trying again…')
    yield* play.expect(chat).toHaveText(/How does a Layer work\?/)
  }).pipe(Effect.provide(TestHost.layer())),
)
```

Both are red on the draft and green on the honest answer. At least one is red on each of six wrong answers:

- the chat gone while "Trying again…" shows (the second test alone sees it);
- the chat in place of the failure;
- the chat inside the alert;
- polling through the failure;
- `dropPrevious` deleted;
- the button gone while the chat is kept.

See it at `/__workbench/ChatFinder/cut`, two seconds after it opens.

Assumed, open; strike one to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 120:` One component or two?
  - (a) One, with two queries. (b) A list and a chat, parent and child.
  - Pick: a, the least that answers the question. Cost: he does not see two components share one cached answer.
- `[N:ai] Assumed 121:` Is a child swapped by a Layer (`Feature.Service`) shown, as `research/lessons.md` planned?
  - (a) No, a `Later` line. (b) Yes, a STEP 8.
  - Pick: a, as the question is answered without it. Cost: he meets it only in `repos/effect/ai-docs/src/90_ui/02_composition/30_feature-services.ts`.
- `[N:ai] Assumed 122:` How long does the seeded Run last?
  - (a) 20 s. (b) 3 s, as in Fit.
  - Pick: a; within 3 s nobody can pick the chat, meet the failure and retry, so no poll would be seen. Cost: a wait, and a reload to see it again.
- `[N:ai] Assumed 123:` Where is the page cut from the network?
  - (a) At `HttpClient`, which `ApiClient` leaves open. (b) At `Fetch`, as in Fit and in `apps/web/shared/api.client.ts`.
  - Pick: a. A missing client does not compile, which answers "who supplies the client?". With b it compiles, and the page calls `http://api.test` for real. It also needs no `fetch` written by hand.
  - Cost: `ApiClient` differs from the product's, which closes itself over `fetch`; L13 and L14 change one name each.
- `[N:ai] Assumed 124:` What is searched?
  - (a) The chats' titles, by an endpoint `search`. (b) Nothing; `debounce` is left out.
  - Pick: a, as search as you type is in the research entry. Cost: one endpoint more than Fit, which L12 alone uses.
- `[N:ai] Assumed 125:` Is `ask` built now, though L12's page never calls it?
  - (a) Yes, with its tests, as Fit gives P4 to L12. (b) With L13.
  - Pick: b. Until L13 nobody calls it, which `minimal-inside-each-unit` names dead code, and he is sent to read `../api` in this lesson. Cost: L13 changes six files of P4, 134 lines added and 19 removed with the tests; the patch is written and run.
- `[N:ai] Assumed 128:` What shows while another chat loads?
  - (a) "Loading the chat…", by `dropPrevious`. (b) The old chat, greyed.
  - Pick: a; an old chat under a new mark is false, while an old list during a search is only late. Cost: a flash of text at each first pick.
- `[N:ai] Assumed 129:` Which change does he write?
  - (a) The chat kept beside a failed poll. (b) The search's own "Try again".
  - Pick: a, about five lines, and a real defect of the draft. Cost: until he writes it, a failed poll takes the chat away.

Assumed, decided:

- `[N:ai] Assumed 126:` What is a chat's id?
  - (a) One of three literals. (b) Any string, with a 404.
  - Pick: a, by `behaviour-only-as-asked` and `invariant-lives-in-the-schema`: no lesson makes or deletes a chat.
- `[N:ai] Assumed 127:` What do the tests stand on?
  - (a) The real handlers on the test's clock, `toLayer` only for what they cannot do. (b) Scripted answers, as in Fit.
  - Pick: a, by `double-is-the-plainest-for-its-job`. Cost: a break in P4 fails L12's tests too.

Questions: none of its own.

### Notes
- `[N:ai]` Built as `L12.2`, the lessons' api, and `L12.3`, the lesson (an `implementer`, `opus
  high`), from the `shaper`'s draft, and corrected as `L12.4` and `L12.5` on its Intent, Rules and
  Hunt passes: 19 findings fixed, none declined. `L12.5` shortens one comment line of 101
  characters that `L12.4` left, as no commit is amended. The Shape names no split and the build
  made two commits, each reported green alone. One run of the workflow `effect-ui-build-lesson`: 5
  agents, 870,442 tokens, 2,157 seconds. Where the lesson now differs from the Shape above:
  - `api.layer.ts`: the Shape's `Effect.orDie` took the lesson off the page when a handler had a
    bug. `HttpServerError.causeResponse` now makes a status of it, with a `logError` of the cause
    that no test sees; "answers a request the api fails with a status, as a server does".
  - The rows of the list have `.key(id)`, and the comment that said they need none is gone: "keeps
    the focus on a chat that the new list has too".
  - STEP 6: the empty branch says "Searching…" while `waiting`; `Initial` with no args has
    `waiting` false, and `waiting` also covers the time held by `debounce`.
  - The warning about an older answer moved from `SearchChats` to `GetChat`, with its limit of 5
    minutes: "shows a chat read over a minute ago at once, and reads it again", and "answers a
    title typed again within a minute with no new request".
  - A new ⚠️: a pick from the old list during the 700 ms before the new one asks for a chat the
    new list does not hold, and no button is marked.
  - STEP 3: a request on its way is dropped and asked again by a click on "Trying again…".
  - The api's `Run` is an interface, the search's filter is `ChatWhere`, and the search's three
    tests stand in `api/__tests__/chat.service.test.ts`.
  - False in the Shape: that a test or the compiler notices every deleted line. Without
    `.class('chat-finder')` or `.class('chat-finder__ask')` all 25 tests stay green.
  - `l13-ask.patch` no longer applies whole: `git apply --check` refuses `chat.service.ts` and
    `api.layer.test.ts`, which L13's builder changes by hand.
- `[D:ai]` Two names of the api differ from the product's (Rules, `one-concept-one-form`, form):
  the file `chat.service.ts` holds `ChatController`, where the product names a service's file by
  its class (`user-chat-controller.service.ts`), and `ChatPolicy.isActive` says a Run's state,
  which the product has as `RunState.isActive` in `domain/run/run-state.ts`. (a) Rename the file to
  `chat-controller.service.ts` and move `isActive` to `run-state.ts` with its test, `ChatPolicy`
  arriving with L13's `ensureNoActiveRun`: one file more, and L13's and L14's additions follow.
  (b) Leave both: he learns two places the product does not use. The build takes a, as L13's first
  commit, before two more lessons stand on the names.
- `[N:ai]` The budget: the lesson 711 lines against 710, the api 310 against 295, nothing cut.
- `[N:ai]` Seen by the session: `make check` in the lab's tree at `L12.6`, exit 0, 658 unit tests
  in 100 files and 127 e2e; `bun --bun vitest run --project unit apps/ui-learning/l12-query
  apps/ui-learning/api`, 25 passed in 4 files. The page was seen by the agents in headless Chrome,
  not by the session; Safari, Firefox, a screen reader and a real loss of network were not run,
  and STEP 6's sentence on React Query's `isPending` is from memory.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/api/`: the lessons' own api, a chat's Runs behind three endpoints, answered by
  its handlers in the page and in a test, with no server.
- `apps/ui-learning/l12-query/`: `chat-finder.ts`, a search of the chats and the picked chat
  polled until its Run ends, read as STEP 1 to 7, its CSS, its tests and its workbench cases.
- The answer: server data is a query the component lists, not state it copies; `h.queries` gives
  an `AsyncResult` to match, `staleTime`, `debounce` and polling are the query's options, and the
  client is a Layer the page and a test provide.
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l12-query apps/ui-learning/api`
  (25 passed), and `make ui-learning-dev`, then `/l12-query` and `/__workbench/`.

## L13 — A write the list learns of

Learn step. Question: how does the list learn of an ask?

Reference: the guide's `40_command-results.ts`, a shared Command that says which query it outdates. No example app has one, so the guide's file and its services run inside a copy of `counter`, outside the repository (P2), from this worktree's root:

```sh
mkdir -p ~/effect-ui-examples
cp -R repos/effect/examples/ui/counter ~/effect-ui-examples/duplicate-note
cp repos/effect/examples/ui/tsconfig.base.json ~/effect-ui-examples/
G=repos/effect/ai-docs/src/90_ui
cp -R $G/fixtures/domain $G/fixtures/notes ~/effect-ui-examples/duplicate-note/src/
cp $G/01_basics/40_command-results.ts ~/effect-ui-examples/duplicate-note/src/NoteList.ts
cd ~/effect-ui-examples/duplicate-note
sed -i '' 's/"workspace:[^"]*"/"4.2.1"/; s|"type": "module",|"type": "module", "imports": { "#*": "./src/*.ts" },|' package.json
cat > src/main.ts <<'E'
import { ListNotes } from "#notes/queries/ListNotes"
import { Notes } from "#notes/services/Notes"
import { Effect, Layer } from "effect"
import { Component } from "effect/ui"
import { BrowserHost } from "effect/ui/html"
import { DuplicateNote, NoteListNoDeps } from "./NoteList.ts"

const NotesMemory = Notes.layerMemory([{ id: "1", title: "Groceries", body: "Milk" }])
const NoteList = Component.provide(
  NoteListNoDeps,
  Layer.mergeAll(ListNotes.layer, DuplicateNote.layer).pipe(Layer.provide(NotesMemory))
)
BrowserHost.mount(NoteList, {}, document.getElementById("root")!).pipe(Layer.launch, Effect.runFork)
E
bun install && bun add -d @effect/platform-node@4.2.1
bun --bun vite           # click "Duplicate": "Groceries (copy)" joins the list, and "Duplicated" shows
```

Read next: `repos/effect/ai-docs/src/90_ui/04_data/30_stream-writes.ts`, the one guide with a patch (`optimistic`), there over a stream. Then `repos/effect/packages/effect/src/ui/Query.ts › Patch`.

Budget: reference (103 lines, one file and its fixtures) + 595 lines of ours, comments counted. The draft that ran is 541: component 270 (109 of them code), tests 165, cases 55, CSS 51.

### Shape

Drafted by one `shaper`, revised by another on its Rules and Design passes, over L12's draft of `apps/ui-learning/api/`, which it takes as it is. In a temp copy of the tree at `813a9d5ada`: type-checked, linted, tested, each code line of the component deleted in turn, each 🧪 made and undone, the page driven in headless Chrome. Built before the owner settles it, on his word to build ahead: each line that waits for him names the pick the build takes meanwhile.

Already there:

- A Command that `update` returns, `mode: 'switch'`, `$.set(…).run(…)` and `Component.provide` (L2). `Component.noop` (L6).
- From L12, built before this step: P4 with its `get` and `ask`, `GetChat` as a query, `AsyncResult.match`, `staleTime`, `RetryChat`.
- No write that touches a query in the project's own code. Searched: `CommandService|optimistic` in tracked files outside `repos` and `docs`, no file.

Decisions:

1. L13 stands on five picks of Fit he has not answered: Assumed 12 c, 13 b, 15 a, 19 b and 22 a.
2. `comment-says-why` is bent as in L1; its end is Fit's `[Q:ai] 3`.
3. First of its kind: `SendAsk`, a Command made from an endpoint with a patch. No data model, deployed contract or case never deferred.
4. **The page opens on the idle chat `c1`.** The first ask is taken, and a second within 3 seconds is refused by the api's own rule, however long he reads the code first (Assumed 130).
5. **The form waits for the list.** The library drops a patch over a query with no answer yet, or a failed one, in silence (`ui/Query.ts › beginRun`), so a form always on the page would lose sight of an ask. The trap is a ⚠️ with a 🧪 (Assumed 132).
6. **A failed read has a way back**, "Try again" (Assumed 134). Without it a read lost after an ask takes the list, the box and its text off the page until the user leaves the tab and returns.
7. **`optimistic` alone, with no `invalidates`.** A patch already has its query read again, so a second line would say it twice (Assumed 131).
8. The Model holds the page's own words for a failure, `Refused` and `Unclear`, never the client's class name (`port-speaks-the-domain`, strict).
9. `styles.css` gains `--color-danger`, the line L9's draft also adds, same value and place (`one-source-per-fact`). The older literals in L2's and L3's CSS stay, by Fit's Assumed 13.
10. Known and named, not fixed: the new row moves the form down, so the second press of a double click lands off the button and the button loses the focus. One ask is sent (Assumed 138).
11. Open: Assumed 130, 132, 134, 135, 137, 138. Decided: 131, 133, 136, 139.

```text
submit ─▶ update ─SendAsk─┬─ a patch over GetChat's answer ─▶ the list shows the ask, at once
                          └─▶ api ─┬─ taken ─▶ GetChat is read again, then the patch goes
                                   └─ 409 ───▶ the patch goes, and GetChat is read again
                                               └─ FailedSendAsk ─▶ update ─▶ "… did not take"
```

| React | Here |
|---|---|
| `useMutation(ask)` | `UiHttpApi.CommandService` over the endpoint |
| `onMutate`: cancel reads, snapshot, `setQueryData` | `optimistic`, one function from the old value to the new |
| `onError`: put the snapshot back | nothing: the cache kept the api's answer under the patch |
| `onSettled`: `invalidateQueries` | implied by the patch |
| `isPending` | `h.patched.chat` |
| `mutate(ask, { onError })` | `Command.match` |

**The lesson**, `apps/ui-learning/l13-write/`:

| Unit | What it holds | Neighbour |
|---|---|---|
| `chat-asks.ts` › `GetChat` | the list as a query, no polling; STEP 1 | L12's own `GetChat`, `apps/ui-learning/l12-query/chat-finder.ts:74` in its draft |
| `chat-asks.ts` › `chatArgs` | the one chat of the page, read by the query, the patch and the write | first of its kind, searched: `chatId` in `apps/ui-learning` at `813a9d5ada` |
| `chat-asks.ts` › `SendAsk` | the write and its patch; STEP 2 | first of its kind, searched: `CommandService\|optimistic` outside `repos` and `docs`; its form, the example at `repos/effect/packages/effect/src/ui/UiHttpApi.ts:49` |
| `chat-asks.ts` › `RetryChat` | the failed read, asked for again | L12's own `RetryChat`, `chat-finder.ts:100` in its draft |
| `chat-asks.ts` › `ChatAsksNoDeps` | Model, update, view; STEP 3 to 5 | `apps/ui-learning/l02-command/ask-panel.ts:192` |
| `chat-asks.ts` › `ChatAsksLayer`, `ChatAsks` | the wiring; STEP 6 | `apps/ui-learning/l02-command/ask-panel.ts:302` |
| `chat-asks.css` | `.chat-asks` | `apps/ui-learning/l02-command/ask-panel.css:1` |
| `__tests__/chat-asks.test.ts` | ten tests | `apps/ui-learning/l02-command/__tests__/ask-panel.test.ts:21` |
| `__tests__/testing/chat-asks.test-fixture.ts` | five cases: `live`, `refused`, `sending`, `unclear`, `unloaded` | `apps/ui-learning/l02-command/__tests__/testing/ask-panel.test-fixture.ts:28` |

The app gains the alias `#testing/l13-write/*`, an `@import` and `--color-danger` in `styles.css`, and an import and `'l13-write': BrowserHost.mount(ChatAsks, {}, root)`, last in `main.ts`'s table.

```ts
export class GetChat extends UiHttpApi.QueryService<GetChat>()(
  '@app-template/apps/ui-learning/l13-write/GetChat',
  { api: Api, client: ApiClient, endpoint: 'get', group: 'chats', staleTime: 'Infinity' },
) {}

const chatArgs = { params: { chatId: 'c1' } } as const

export class SendAsk extends UiHttpApi.CommandService<SendAsk>()(
  '@app-template/apps/ui-learning/l13-write/SendAsk',
  {
    api: Api,
    client: ApiClient,
    endpoint: 'ask',
    group: 'chats',
    optimistic: ({ payload }) => [
      GetChat.patch(chatArgs, (chat) => ({
        ...chat,
        runs: Arr.append(chat.runs, { ask: payload.text, reply: Option.none() }),
      })),
    ],
  },
) {}

const FailedReason = Schema.Literals(['Refused', 'Unclear'])
const failedTexts = {
  Refused: 'The assistant is still answering, and did not take',
  Unclear: 'Something went wrong while sending',
} as const satisfies Record<typeof FailedReason.Type, string>

const RetryChat = Command.make(
  '@app-template/apps/ui-learning/l13-write/RetryChat',
  { args: {} },
  () => Effect.as(GetChat.invalidate(), Component.noop),
)

export const ChatAsksModel = Schema.Struct({
  failed: Schema.Option(Schema.Struct({ ask: Schema.String, reason: FailedReason })),
  text: Schema.String,
})
export const ChatAsksMessage = UiSchema.TaggedEnum({
  ClickedRetry: {},
  FailedSendAsk: { ask: Schema.String, reason: FailedReason },
  SubmittedAsk: {},
  UpdatedText: { text: Schema.String },
})

// SubmittedAsk, the heart of `update`
const ask = Str.trim($.model.text)
if (Str.isEmpty(ask)) return $.model
const send = Command.match(SendAsk.make({ ...chatArgs, payload: { text: ask } }), {
  onFailure: ({ _tag }) =>
    ChatAsksMessage.FailedSendAsk({
      ask,
      reason: ({ HttpApiClientError: 'Unclear', RunActiveError: 'Refused' } as const)[_tag],
    }),
  onSuccess: () => Component.noop,
})
return $.set({ failed: Option.none(), text: '' }).run(send)

// view: the form sits inside onSuccess, "Sending…" and the refusal outside the match
AsyncResult.match(h.queries.chat, { onFailure, onInitial, onSuccess: ({ value }) => [list, form] }),
h.patched.chat ? h.p.attr('role', 'status').children('Sending…') : null,
```

Library constructs, under `repos/effect/packages/effect/src/ui/`: `optimistic` `UiHttpApi.ts:519`; `Patch` `Query.ts:1606`; `patchedViewOf` `Query.ts:5572`; `beginRun` `Query.ts:6805`; `make` `Command.ts:1267`; `match` `Command.ts:1724`; `QueryHelpers` (`h.patched`) `Component.ts:2157`.

What each added thing is for:

- `staleTime: 'Infinity'`: without it a return to the tab reads the chat again, and the list may move with no write. A test fails without it.
- `chatArgs`: the api asks for the chat in three places, and a patch for another chat compiles and shows nothing.
- `optimistic`: without it the list never learns of the ask.
- `reply: Option.none()`: a patch builds the api's whole value, and this is true of a Run just asked.
- `FailedReason` and `failedTexts`: a refusal and an unclear end read differently, as after the second the api may have the ask. An error added to the endpoint does not compile in STEP 4 until it has its word.
- `failed` holds the ask's text: the box is empty by then, and the red line would not say which ask it means.
- `failed: Option.none()` at a submit: without it the old refusal stays beside the new ask.
- Trim and the blank check: without them spaces are sent as an ask.
- `h.patched.chat`: the one sign that a row is not the api's yet.
- `ClickedRetry` and `RetryChat`: the way back of `Decisions:` 6.
- The case `unloaded`: its first read fails and the next is answered, the one place that shows the failure and the retry.

What each step says, beside the code:

| Step | ⚛️ replaces | 🔬 source | ⚠️ trap |
|---|---|---|---|
| 1 the list | none, L12's | none | none |
| 2 the write and its patch | `useMutation` with `onMutate`, `onError`, `onSettled` | `ui/Query.ts › patchedViewOf`, `› Patch` | a patch also has its query read again; a patch names one answer by the query and its args, and with other args changes nothing you see |
| 3 the Model | `useOptimistic`, a copy of the list in `useState` | none | none |
| 4 `update` | `mutate(ask, { onError })` | `ui/Command.ts › match` | none |
| 5 the view | `isPending`, passed to wherever the list is drawn | `ui/Component.ts › QueryHelpers` | `patched` is one for the whole list; the form waits for the list (`ui/Query.ts › beginRun`); the double click of `Decisions:` 10 |
| 6 the Layer | none | none | a save reloads the page: his text and the refusal come back, and the old list for a moment. Then his asks are gone, as the api lives in the page. An ask on its way is cut, and the console says "interrupted in-flight Commands" |

The 🧪 lines, each run, with every test that failed:

| Change | Fails | On the page |
|---|---|---|
| `{ params: { chatId: 'c3' } }` for `chatArgs` in the patch | "shows the ask at once", "shows both of two asks sent in a hurry", "keeps the ask the api takes", "takes back the ask the api refuses, and says why" | the box empties, and the ask the api took never shows |
| `invalidates: () => [GetChat]` in place of `optimistic` | the same but for "keeps the ask the api takes" | a taken ask shows 0.8 seconds late, with no "Sending…" |
| add `mode: 'switch'` | "shows both of two asks sent in a hurry", "takes back the ask the api refuses, and says why", "takes the refusal away once the user asks again" | on `/__workbench/ChatAsks/sending`, at any pace: the second ask takes the first off the list |
| `$.evolve({ text: '' })` in place of `$.set(…)` | "takes the refusal away once the user asks again" | the red line stays while the next ask is on its way |
| move the form out, below the `match` | "offers the box once the chat is loaded" | on `/__workbench/ChatAsks/unloaded` ask "Hi": the box empties, and the ask is nowhere |

In the devtools, oldest first, a refused ask is seven rows: `SubmittedAsk`, `QueryChanged chat`, `SendAsk` started, `QueryChanged chat`, `FailedSendAsk`, `SendAsk` ended, `QueryChanged chat`. A taken ask is six, with no `FailedSendAsk`.

States: the chat loading, failed or loaded; no ask on its way, or one or more; the last ask refused, unclear or neither.

Examples, all under `describe('ChatAsks')`, by `HtmlPlay` over the case named:

- Given the page just opened, when the chat's answer comes, then the list shows "What is a Model?" and the box is there. · `live`, `TestClock`
- Given a loaded chat, when the user leaves the tab for an hour and comes back, then the chat was read once. · `sending`, `TestHost.setVisible`
- Given a chat that could not be read, when the user clicks "Try again", then the list shows and the failure goes. · `unloaded`
- Given " Hi " typed, when the user clicks "Ask", then the list ends with "Hi", "Sending…" shows and the box is empty. · `sending`
- Given one ask on its way, when the user sends another, then the list shows both. · `sending`
- Given only spaces typed, when the user clicks "Ask", then nothing is sent. · `sending`
- Given the idle chat, when the user asks "Hi", then 0.8 seconds later "Hi" stands and "Sending…" is gone. · `live`, the real handlers
- Given "Hi" just asked, when the user asks "again", then both show at once, and 0.4 seconds later "again" is gone and the refusal quotes it. · `live`, the real handlers and their 409
- Given a lost call, then the page says that something went wrong with that ask. · `unclear`
- Given a refusal on the page, when the user asks again, then it goes. · `live`

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l13-write    # 10 passed
make ui-learning-dev                                              # open /l13-write
```

- `/l13-write`: ask "Hi", see "Sending…" and see it stay. Ask "again" within 3 seconds of it: it comes and goes, and the refusal quotes it. Wait 3 seconds and ask once more: taken, and the red line is gone.
- `/__workbench/`: `ChatAsks/live`, `refused`, `sending`, `unclear`, `unloaded`. In the middle three click "Ask", in the last "Try again".

Your change, if `[Q:ai] 1` of L1 is a yes: an ask that failed, whatever the reason, gives its text back to the box, unless the box already holds something. It is one row of `update`. The file ends with the tests to paste. The first two fail before the change, and the third guards what already works:

```ts
it.effect.each(['refused', 'unclear'] as const)('gives the text of the case %s back', (name) =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.fromCase(ChatAsksCases[name])

    yield* play.click(askButton)

    yield* play.expect(box).toHaveValue('What is a Command?')
  }).pipe(Effect.provide(TestHost.layer())),
)

it.effect('keeps what the user typed meanwhile', () =>
  Effect.gen(function* () {
    const play = yield* opened
    yield* play.type(box, 'first')
    yield* play.click(askButton)
    yield* play.type(box, 'second')
    yield* play.click(askButton)
    yield* play.type(box, 'third')

    yield* TestClock.adjust('400 millis')

    yield* play.expect(alert).toHaveText(/did not take "second"$/)
    yield* play.expect(box).toHaveValue('third')
  }).pipe(Effect.provide(TestHost.layer())),
)
```

Assumed, open; strike one to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 130:` Which chat does the page open, so that a refusal can be seen? (a) `c3`, whose Run L12 seeds for 20 seconds from the load: the first ask is refused, unless he read for longer. (b) `c1`, idle: the first ask is taken, a second within 3 seconds is refused. (c) A button that makes the next ask fail. Pick: b; it does not depend on when he opened the page, and the 409 is still the real handlers'. The Rules pass tagged the earlier form of this line decided, for a chat with an active Run; L12's times changed the options, so it is open again. Cost: each test of a refusal sends one ask first.
- `[N:ai] Assumed 132:` What about an ask sent while there is no list? (a) No form until the list is there. (b) The form always there, the button disabled meanwhile. (c) The form always there, the silent drop only named. Pick: a, the fewest concepts; b adds a check nobody asked for (`behaviour-only-as-asked`), and c leaves a real defect. Cost: the form appears 0.4 seconds late.
- `[N:ai] Assumed 134:` What follows a read of the chat that failed? (a) "Try again", with L12's `RetryChat`. (b) Only the sentence; a return to the tab reads the chat again. (c) The old list and the form kept by `AsyncResult.value`. Pick: a; b hides the way back, and in c the next ask's patch is dropped in silence. Cost: a message, a Command and a button that repeat L12.
- `[N:ai] Assumed 135:` One text for a failed ask, or two? (a) Two, `Refused` and `Unclear`. (b) One, "Could not send". Pick: a, as after a refusal the api surely has not taken the ask, and after a lost call it may have. Cost: a closed set and a table of two words.
- `[N:ai] Assumed 137:` Which change does he write? (a) A failed ask gives its text back, unless the box holds something. (b) A mark on each waiting row. (c) "Try again" on the refusal. Pick: a: one row of `update`, a mistake users feel, and easy wrong answers the tests catch. Cost: until he writes it, a refused text must be typed again; with two asks refused, only the first comes back.
- `[N:ai] Assumed 138:` What of the double click that loses the button's focus? (a) A ⚠️. (b) The form above the list, so it never moves. (c) A focus asked for after each ask. Pick: a; b is no chat's layout, and c is behaviour nobody asked for (`behaviour-only-as-asked`). Cost: after a double click a keyboard user starts from the page's top.

Assumed, decided:

- `[N:ai] Assumed 131:` How does the list learn? (a) `optimistic` alone. (b) `invalidates` alone. (c) Both. Pick: a; Fit's proof, "a 409 that takes the text back", needs a patch, and the patch already implies the second read (`minimal-inside-each-unit`). Cost: `invalidates`, the commoner of the two, he meets in a ⚠️, a 🧪 and the Reference.
- `[N:ai] Assumed 133:` May the list move with no write? (a) No: no poll, and `staleTime: 'Infinity'`. (b) It polls, as L12's does. (c) No poll, L12's `staleTime` of a minute. Pick: a, by `behaviour-only-as-asked`; under b or c a list that never heard of the write would heal itself, and the lesson would prove nothing. Cost: the replies are not on this page.
- `[N:ai] Assumed 136:` What of two asks at once? (a) The library's default, both run, with one "Sending…" for the list. (b) `mode: 'switch'`. (c) a, with a mark on each waiting row. Pick: a, by `behaviour-only-as-asked`; b cuts the first ask for good, and c is a mark nobody asked for. Cost: he cannot tell which row is waiting.
- `[N:ai] Assumed 139:` Which tests meet the real api? (a) The success and the 409, through `ApiFetchLayer` under `TestClock`; the rest script `SendAsk`. (b) All of them. (c) None. Pick: a, as Fit's table asks. Cost: those tests know the api's 400 ms.

Questions: none of its own.

### Notes

- `[N:ai]` The plan's review, Rules and Design, before the owner reads it. Applied by the `shaper`: the lesson redrawn on L12's api as drafted; the page on the idle chat; a way back from a failed read; one constant for the chat's args, with a 🧪 on a patch that names another chat; the page's own words for a failure; two 🧪 moved to the workbench, where they show at any pace; the exercise's sentence made true for two failed asks. Declined: a slower api in the lesson's own Layer, as the workbench shows both 🧪 without it.
- `[N:ai]` Unverified: the lesson beside the built L7 to L12; `make ui-learning-dev` itself, as the app's Vite ran on free ports; WebKit, Firefox and a screen reader; what the ⚛️ lines say of React and TanStack Query.
- `[N:ai]` Built by one `implementer` (`opus high`) as `L12.8`, the api's two units renamed (L12's
  `[D:ai]`, pick a), `L13.2`, the ask in the lessons' api, and `L13.3`, the lesson, from the
  `shaper`'s draft; corrected as `L13.4` on its Intent, Rules and Hunt passes: 10 findings fixed,
  none declined. One run of the workflow `effect-ui-build-lesson`: 5 agents, 947,164 tokens; the
  machine slept for about an hour of its 5,290 seconds. Where the lesson now differs from the
  Shape above:
  - The api's ask was brought by hand over the renamed files, as `l13-ask.patch` no longer
    applied; a new `describe('ask')` in the controller's test reads the chat at 2,999 ms and at
    3,000 ms, and `chat-policy.test.ts` compares the refusal whole, encoded through
    `RunActiveError`.
  - A ⚠️ at STEP 3: of asks refused in a hurry ("a", "b", "c" within 3 seconds) the red line names
    the last alone (seen by the fix pass in headless Chrome).
  - STEP 2 names the api's half of a write (`chat-policy.ts`, `chat.model.ts`, `chat.http.ts`, and
    `SynchronizedRef.updateEffect` in the controller); STEP 4 names `HttpApiClientError`, what a
    handler that dies gives the page.
  - The comment on `RetryChat` says that the network's return reads the chat again too (seen on
    the workbench's `unloaded` case).
  - `min-width: 0` on the input: no sideways scroll at 360 px. No test sees it.
  - The doubles are `GetChatLostOnceTest` and `SendAskTest`.
- `[D:ai]` The api takes a blank ask: `chat.http.ts` takes any string, so a caller that is not
  this page can store "  " (Rules, `invariant-lives-in-the-schema`, strict; shown by a probe). No
  user of the page meets it. (a) A check on the payload's text, one line and one test: one more
  refusal in the api. (b) Leave it, against a strict rule and the product, which declares the
  check on its message. The build takes a, as the first commit of L14's build, before a third
  lesson stands on the api.
- `[N:ai]` The budget: 552 lines against 595; the api, which no lesson's budget counts, is 462.
- `[N:ai]` Seen by the session: `make check` in the lab's tree at `L13.5`, exit 0, 692 unit tests
  in 104 files and 127 e2e; `bun --bun vitest run --project unit apps/ui-learning/l13-write
  apps/ui-learning/api`, 23 passed in 5 files. The page was seen by the agents in headless Chrome,
  not by the session; Safari, Firefox and a screen reader were not run, and what the ⚛️ lines say
  of TanStack Query is general knowledge.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/l13-write/`: `chat-asks.ts`, an ask sent to the lessons' api that the list
  shows at once and takes back on a 409, read as STEP 1 to 5, its CSS, its tests and its
  workbench cases; the api gains the ask, `ChatPolicy.ensureNoActiveRun` and `RunActiveError`.
- The answer: a write is a Command whose outcomes `Command.match` turns into `effect/ui`
  messages; the list learns of it by a patch of the query's value (`h.patched`) and by
  `invalidate`, and a refusal is a typed error the view names.
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l13-write apps/ui-learning/api`
  (23 passed), and `make ui-learning-dev`, then `/l13-write` and `/__workbench/`.

## L14 — A form

Learn step. Question: where do a field's errors live?

Reference: the sign-in form of the library's `auth` example, run as is outside the repository (P2), from this worktree's root:

```sh
mkdir -p ~/effect-ui-examples
cp -R repos/effect/examples/ui/auth ~/effect-ui-examples/auth
cp repos/effect/examples/ui/tsconfig.base.json ~/effect-ui-examples/
cd ~/effect-ui-examples/auth
sed -i '' 's/"workspace:[^"]*"/"4.2.1"/' package.json
bun install
bun --bun vite           # open /login: type "ab" as the email, then any email with a wrong password
```

"ab" shows "Please enter a valid email" while he types. A wrong password shows "Invalid credentials" under its field. "Sign In" stays disabled until the form is right.

Read next: `repos/effect/ai-docs/src/90_ui/06_forms/10_validation.ts`, then `20_async-check.ts` beside it, whose submit the lesson changes.

Budget: reference (`src/pages/login/LoginPage.ts`, 240 lines) + 855 lines of ours, comments counted: the draft's 777 and a tenth. Without comments the draft is 474: component 204, test 196, CSS 38, cases 36. Beside it the api gains 192 lines in new files, 114 of code and 78 of tests, and five in two of L12's files.

### Shape

Drafted by the `shaper` in a temp copy at 4.2.1 and revised on its Rules and Design passes, over L12's draft of the api with L13's write in it: type-checked, linted, tested, each 🧪 made and undone, the page driven in headless Chrome. Each line that waits for the owner names the pick the build takes meanwhile.

Already there:

- The app, `/<folder>` for each lesson, the workbench (L1); a Command, its Layer, `restore` and a table with a row per status (L2); a function in `evolve` (L3); refs, `HtmlCommand.focus` and headless parts (L6); the app's own kit (L9).
- From L12: `ApiClient`, `PageHttpClientLayer`, `QueryService`, `debounce`. From L13: `CommandService`, `Command.match`, a 409.
- No form with rules in the project's own code.

Decisions:

1. L14 stands on picks of Fit he has not answered: Assumed 12 c, 13 b, 15 a, 19 b and 22 a.
2. `comment-says-why` is bent as in L1; its end is Fit's `[Q:ai] 3`.
3. **The lesson leaves the guide in one place.** The guide's submit waits for the check on the server. Seen with that gate in our form: Enter pressed while the address is "Checking…" shares nothing, and nothing tells the user to press again. Ours asks the form's own rules alone, and the api decides (Assumed 142). The comment in STEP 4 names the guide's file.
4. First of its kind: `Validation`, and the kit's `Form`, `Field` and `Input`. No deployed contract: `Share` lives in the page's memory.
5. **P4 gains a unit of its own, the shares**, beside the chats (`unit-keeps-one-purpose`, form): no method of L12's reads a share, and none of the new ones reads a chat. Cost: five small files, and as many rows more in Fit's P4 table. Of L12's files only `Api` and the routes' Layer change.
6. A save of the file reloads the page. The typed values and the error survive it; the focus does not.
7. Open: Assumed 140 to 143 and 146 to 149. Decided: 144 and 145.

```text
a key ─ChangedField─▶ values ─┬─ validate ─────────────────────▶ the text under the field
                              └─ IsAddressTaken, 0.3 s later ──▶ the same place
submit ─▶ validate ─┬─ something wrong ─▶ shown, nothing is sent
                    └─ all right ─▶ ShareChat ─┬─ shared ────▶ Shared, focus on its text
                                               ├─ 409 ───────▶ reject, focus on the address
                                               └─ no answer ─▶ Failed, "No answer came. Try again."
```

| What is wrong | Where it lives |
|---|---|
| the value breaks the form's rule | nowhere: `validate` works it out |
| the address is taken, says the check | the query's cache |
| the address is taken, says the share | the Model, `form.rejected`, until the user edits it |
| the api gave no answer | the Model, as a status: it is no field's error |

**The lesson**, `apps/ui-learning/l14-form/`:

| Unit | What it holds | Neighbour |
|---|---|---|
| `share-form.ts` › `ShareValidation` | the rules, STEP 1 | first of its kind, searched: `Validation.make`; its form, `repos/effect/examples/ui/auth/src/pages/login/LoginPage.ts:17` |
| `share-form.ts` › `IsAddressTaken`, `ShareChat` | the check and the write, STEP 3 | `apps/web/features/health/health-panel.ts:13`; L13's `SendAsk` |
| `share-form.ts` › `ShareForm` | the component and its Layers, STEP 2, 4, 5, 6 | `apps/ui-learning/l02-command/ask-panel.ts:192`, `:304` |
| `share-form.css` | `.share-form`, `.share-form__field` | `apps/ui-learning/l06-headless/reply-card.css` |
| `__tests__/share-form.test.ts` | 19 tests | `apps/ui-learning/l02-command/__tests__/ask-panel.test.ts:7` |
| `__tests__/testing/share-form.test-fixture.ts` | `share`; cases `empty`, `failed`, `refused`, `sharing`, `taken` | `apps/ui-learning/l02-command/__tests__/testing/ask-panel.test-fixture.ts:28` |

**What P4 gains**, `apps/ui-learning/api/`:

| File | Holds | Neighbour |
|---|---|---|
| `share.model.ts` | `ShareAddress`, `ShareTitle`, `Share`, `AddressTakenError` | L12's `chat.model.ts`; `application/core/chat/domain/chat/chat.model.ts:31` |
| `share-policy.ts` | `SharePolicy.isAddressTaken(shares, address)`, pure | L12's `chat-policy.ts` |
| `share.service.ts` | `ShareController`: a `Ref` of shares made inside `layer`, one seeded at `team-notes` | L12's `ChatController` |
| `share.http.ts` | `ShareHttp`, the group `'shares'`: `isAddressTaken`, `share` | `apps/rest-api/chat/chat.http.ts:26` |
| `share.handler.ts` | `ShareHandler`, one row an endpoint | `apps/api/chat/chat.handler.ts:9` |
| `chat.http.ts`, `api.layer.ts` | `.add(ShareHttp)`; two `Layer.provide` rows | their own lines beside |
| `__tests__/share.model.test.ts`, `share-policy.test.ts`, `share.handler.test.ts` | six addresses and three titles; two rows; a second share of one address is a 409 | L12's `api/__tests__/` |

The app gains the alias `#testing/l14-form/*` in `package.json`, an `@import` in `styles.css`, `--color-danger` there unless L9 or L13 has put it, and an import and `'l14-form': BrowserHost.mount(ShareForm, {}, root)` in `main.ts`.

```ts
// api/share.model.ts
export const ShareAddress = Schema.String.check(
  Schema.isMinLength(3), Schema.isMaxLength(30), Schema.isPattern(/^[a-z0-9-]+$/),
)
export const ShareTitle = Schema.String.check(Schema.isPattern(/\S/))
export const Share = Schema.Struct({ address: ShareAddress, title: ShareTitle })
export class AddressTakenError extends Schema.TaggedError<AddressTakenError>()(
  'AddressTakenError', { address: ShareAddress }, { httpApiStatus: 409 },
) { /* message: `another chat has the address ${this.address}` */ }

// api/share.http.ts
HttpApiEndpoint.get('isAddressTaken', `${sharesPath}/:address/taken`, {
  params: { address: ShareAddress }, success: Schema.Boolean,
}),
HttpApiEndpoint.post('share', sharesPath, {
  error: AddressTakenError, payload: Share, success: Share,
}),

// api/share.service.ts, ShareController; `share` decides and writes in one Ref.modify
readonly isAddressTaken: (address: string) => Effect.Effect<boolean>
readonly share: (share: Share) => Effect.Effect<Share, AddressTakenError>

// share-form.ts
const isTitle = Schema.is(ShareTitle)

export const ShareValidation = Validation.make(
  {
    address: {
      required: 'Pick an address',
      rules: [Validation.Rule.fromSchema(ShareAddress, 'Use 3 to 30 of a-z, 0-9 and -')],
    },
    title: { isEmpty: (text) => !isTitle(text), required: 'Give the chat a title' },
  },
  { mode: 'onChange' },
)

export const ShareStatus = UiSchema.TaggedEnum({
  Editing: {}, Failed: {}, Shared: { share: Share }, Sharing: {},
})
export const ShareFormModel = Schema.Struct({ form: ShareValidation.State, status: ShareStatus })
export const ShareFormMessage = UiSchema.TaggedEnum({
  ChangedField: { name: FieldName, value: Schema.String },
  FailedShareChat: {},
  RejectedAddress: {},
  SubmittedForm: {},
  SucceededShareChat: { share: Share },
})

const validateShare = (
  form: typeof ShareValidation.State.Type,
  isTaken: AsyncResult.AsyncResult<boolean, unknown>,
) =>
  ShareValidation.validate(form, {
    address: AsyncResult.match(isTaken, {
      onFailure: () => undefined,
      onInitial: () => AsyncResult.initial(),
      onSuccess: ({ value, waiting }) => AsyncResult.success(value ? [takenText] : [], { waiting }),
    }),
  })

// update, the heart of the lesson
RejectedAddress: ($) =>
  $.evolve({
    form: (form) => ShareValidation.reject(form, { address: [takenText] }),
    status: ShareStatus.Editing(),
  }).run(FormFocusInvalid.make({ ref: FormRoot })),
SubmittedForm: ($) => {
  const submit = () =>
    Option.match(ShareValidation.validate($.model.form).value, {
      onNone: () =>
        $.evolve({ form: (form) => ShareValidation.submit(form), status: ShareStatus.Editing() }),
      onSome: (share) =>
        $.evolve({ status: ShareStatus.Sharing() }).run(
          Command.match(ShareChat.make({ payload: share }), {
            onFailure: (error) =>
              Match.valueTags(error, {
                AddressTakenError: () => ShareFormMessage.RejectedAddress(),
                HttpApiClientError: () => ShareFormMessage.FailedShareChat(),
              }),
            onSuccess: (shared) => ShareFormMessage.SucceededShareChat({ share: shared }),
          }),
        ),
    })
  return Match.valueTags($.model.status, {
    Editing: () => submit(),
    Failed: () => submit(),
    Shared: () => $.model,
    Sharing: () => $.model,
  })
},

// view: a row per status, and a row per state of a field
return Match.valueTags(model.status, {
  Editing: () => drawForm({ isFailed: false, isSharing: false }),
  Failed: () => drawForm({ isFailed: true, isSharing: false }),
  Shared: ({ share }) => /* the shared text, with the ref SharedText */,
  Sharing: () => drawForm({ isFailed: false, isSharing: true }),
})
```

Library constructs, under `repos/effect/packages/effect/src/ui/`: `Validation.ts:773` `make`, `:222` `fromSchema`, `:299` `isEmpty`, `:262` `mode`, `:452` `Checks`, `:549` `reject`, `:564` `passes`, `:572` `validate`; `UiHttpApi.ts:420` `QueryService`, `:493` `CommandService`; `Command.ts:1724` `match`; `UiSchema.ts:185` `TaggedEnum`; `Component.ts:3773` `debounce`, `:5508` `provide`; `html/HtmlCommand.ts:249` `focus`; `kit/Form.ts:188` `focusInvalid`, `:229` `FormFocusInvalid`; `kit/Field.ts:372` `Field`, `:271` `fieldValidationProps`; `kit/Input.ts:144` `Input`.

What each added thing is for:

- `ShareAddress` and `ShareTitle` in the api's model: the form and the api refuse by one Schema each, so they can't disagree.
- `isEmpty`: `required` counts characters, so without it the form lets a title of one space through.
- `IsAddressTaken`: tells the user before the submit. `ShareChat`'s 409 still decides, as someone may take the address in between.
- `{ waiting }`: without it the last address's answer shows under the next one.
- `onFailure: () => undefined`: a check with no answer is no verdict, else "Checking…" stays for good.
- `debounce` and `staleTime`: one request once the typing stops, none for an address asked about in the last 30 s.
- The row `Sharing` of a submit: a second Enter would share twice, and the second is refused by the first. The row `Shared` holds the same for a shared chat; no form is drawn then, and a `Story` sees it.
- `status: Editing` in `onNone`: without it "No answer came. Try again." stays beside a refusal of a share that was never sent.
- `readonly` while sharing: without it a refusal lands on an address the api never saw.
- `FormFocusInvalid` after a refusal, and the focus on the shared text: in both cases the user's place would be lost.
- `Failed` and `restore`: a share with no answer, or cut by a save, would show "Sharing…" for good.

What each step says, beside the code:

| Step | ⚛️ replaces | 🔬 `ui/` source | ⚠️ trap |
|---|---|---|---|
| 1 rules | `register(name, rules)`, a Zod resolver | `Validation.ts › make` | three spaces pass `required`; `onBlur` shows nothing until a row of his calls `blur` |
| 2 Model | `formState.errors`, a `useState` an error | `Validation.ts › State` | none; ⚡ no copy of what `validate` works out, so an edit has none to clear |
| 3 the check | an `async` rule with its own debounce and late-answer flag | `Validation.ts › Checks` | a check may not fail: say what an error means |
| 4 `update` | `handleSubmit`, `setError` in a `catch` | `Validation.ts › validate`; `kit/Form.ts › FormFocusInvalid` | a 409's text does go in the Model; without `.ref(FormRoot)` the focus finds nothing, in silence, and no test sees it; the guide's gate loses an early Enter; no answer is no refusal |
| 5 view | `<Controller>`, `FormProvider`, `shouldFocusError` | `kit/Field.ts › Field`; `kit/Form.ts › focusInvalid` | `Field` decides nothing; the button is never `disabled`; in an app `drawField` stands in the app's own kit, as in L9 |
| 6 Layers | none, as in L12 | none | none |

The 🧪 lines, each run; keys 150 ms apart on the page:

| Change | Tests that fail | On the page |
|---|---|---|
| delete `isEmpty: …` | takes a title of spaces for none | a title of one space passes, the client refuses to send it, and "No answer came" shows though nothing was asked |
| `mode: 'onSubmit'` | shows what is wrong with the field the user types in, and with no other; three more | "ab" is not refused until a submit |
| delete `, { waiting }` | never shows the answer to one address under another | after "team-notes" add "2": the old text stays about 0.7 s |
| `AsyncResult.initial()` for `undefined` | takes a check that got no answer for no verdict | workbench only, `ShareForm/failed`: one more letter, and "Checking…" stays |
| delete `debounce` | says that an address is taken once the user stops typing | "Checking…" is shorter |
| in `RejectedAddress`, delete `form: …` | puts the refusal of the api under the address; drops the refusal of the api once the user edits the address | hardly seen, and the line says so: the check brings the same text, 0.3 s later at most |
| in `RejectedAddress`, delete `.run(…)` | leads the user back to what the api refused | "team-notes", then Tab and Space within 0.7 s: the focus stays on the button. Later the check has marked the address, and `Form` finds it |
| the guide's gate, `validateShare($.model.form, $.queries.isTaken).value` | shares before the check has answered; two more | Enter during "Checking…": it goes, nothing is shared |
| `submit()` in the row `Sharing` | refuses a second share while one runs | Enter twice, fast: shared, then the form is back with "Another chat has this address" |
| delete `.attr('readonly', …)` | keeps what the user typed as it is while the share runs | share "team-notes" and type on: the refusal lands on "team-notesab" |

In the devtools: instances `ShareForm`, `Form[]`, `Field[title]` and `Field[address]`. A key is a `ChangedField`, with no text of an error. `RejectedAddress` is the one row that brings a text: one change in `form` and one in `status`. `Form.focusInvalid` follows it, started and ended; the same name stands once before, from `Form[]`, which runs it after every submit.

States: empty, being typed in, checking, wrong, sharing, refused by the api, no answer, shared. There is no partial state.

Examples, by the seam each uses:

- Given an address of 2, 3, 30 or 31 characters, `my-chat-2` or `My chat`, then only 3, 30 and `my-chat-2` fit. Given a title, then an empty one and one of spaces do not fit. · `Schema.is`, two tables in `api/__tests__/share.model.test.ts`
- Given a shared address, then it is taken, and the start of it is not. · `SharePolicy.isAddressTaken`
- Given a share the api took, when the same address is shared again, then the answer is a 409 that names it. · `ApiClient` over `PageHttpClientLayer`
- Given a title of spaces, when validated after a submit, then it says "Give the chat a title". · `ShareValidation.validate`
- Given an empty form, when it is submitted, then nothing is sent and the Model holds no error text. · `Story`
- Given a share that runs, or a chat already shared, when the form is submitted, then the Model is the same and nothing is sent. · `Story`, two rows
- Given an empty form, when the user clicks Share, then both fields say what is missing. · `HtmlPlay`
- Given an empty form, when the user types "ab" as the address, then only that field says what is wrong. · `HtmlPlay`
- Given "team-notes" typed in two goes, when a second passes, then it is said to be taken, after one request. · `HtmlPlay`, `TestClock`, `play.root.fetches()`
- Given that answer, when the user types on, then it is gone and "Checking…" shows. · the same
- Given that answer, when the user leaves the address and comes back, then no second request is made. · the same
- Given a check with no answer yet, when the user clicks Share, then the chat is shared and its text has the focus. · the same
- Given a taken address shared at once, when the api refuses it, then the text is under the address and the button says "Share". · the same
- Given that refusal, when the user edits the address, then it is gone. · case `taken`
- Given a share that runs, when the api refuses its address, then the form is asked to focus what is wrong. · `Story`, `FormFocusInvalid`
- Given an api that gives no answer, when the user shares, then "No answer came. Try again." shows and the values stay. · case `failed`
- Given no answer, when the form is submitted again, then `ShareChat` is sent. · `Story`
- Given no answer, when the user types "ab" as the address and shares, then the one alert is the address's. · case `failed`
- Given the same api, when the user edits the address, then "Checking…" ends. · case `failed`, `TestClock`
- Given a share that runs, then the address is `readonly`. · case `sharing`
- Given a share that runs, when a save restores the Model, then the status is `Failed`. · `restore`, called directly

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l14-form    # 19 passed
make ui-learning-dev                                             # open /l14-form
```

- `/l14-form`: click Share on the empty form. Type "ab", then "team-notes" as the address and wait. Give a title, make the address free and press Enter. The browser's reload starts again.
- `/__workbench/`: `ShareForm/empty`, `ShareForm/failed`, `ShareForm/refused`, `ShareForm/sharing`, `ShareForm/taken`.

Your change, if `[Q:ai] 1` of L1 is a yes: a "Clear" button that puts the form back as it was at the start, and does nothing while a share runs. It takes one `effect/ui` message, its row and a button. The tests stand at the end of `share-form.ts`, to paste into `describe('ShareForm')`: "starts over from "…" once the user clicks Clear", a row each for `failed`, `refused` and `taken`, and "leaves a share that runs alone". All four fail without the change and pass on an honest answer. Seen red for seven wrong ones: no guard, a status left behind, the api's refusal and the try to submit left behind, the try alone left behind, values cleared by `change`, one field forgotten, a button that submits. The task says to refuse in `update` and not by `disabled`, as the test clicks the button.

Assumed, open; strike one to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 140:` What is the form for? (a) Sharing a chat at an address. (b) A new chat's title: one field, nothing for a server to check. (c) The guide's user handle, against Fit's Assumed 3. Pick: a. Cost: sharing is no feature of the product, and the api gains a group of two endpoints for it.
- `[N:ai] Assumed 141:` Where does the server check the address? (a) As he types and again at the share. (b) At the share alone, one endpoint less. Checking as he types alone is out by `method-applies-its-own-rules`: it loses to a second user. Pick: a. Cost: "taken" can come from two places, and both are explained.
- `[N:ai] Assumed 142:` Does a submit wait for the check? (a) No, the form's own rules decide and the api answers. (b) Yes, as the guide does; an early Enter is lost. (c) Yes, and it sends by itself once the check answers: one more status. Pick: a. Cost: an address already known as taken is still sent, one needless request.
- `[N:ai] Assumed 143:` When does a field say what is wrong? (a) From its first edit, `onChange`. (b) Once he leaves it, `onBlur`, one more message. (c) After a submit, the library's default. Pick: a, as `auth` does. Cost: "Use 3 to 30…" shows at the first letter.
- `[N:ai] Assumed 146:` What are the fields while a share runs? (a) `readonly`. (b) `disabled`, as `auth` does; seen in Chrome, the focus then falls to the page. (c) Editable; a refusal then lands on another address. Pick: a. Cost: a `readonly` field looks like any other.
- `[N:ai] Assumed 147:` Where does "no answer" show? (a) A status of its own, under the button. (b) Under the address, which did nothing wrong. Showing nothing is out by `error-channel-holds-what-callers-settle`. Pick: a. Cost: the api may have shared the chat, and a second try then says the address is taken; a comment says so.
- `[N:ai] Assumed 148:` Who moves the focus after the api's refusal? (a) The kit's `FormFocusInvalid` over the form, as `auth` does: it finds whatever field is wrong and selects its text. (b) `HtmlCommand.focus` on a ref of the address, as L6 does: the field is named twice, and a refusal of the title would need another line. Pick: a, by the line of `.claude/CLAUDE.md` on a library's module. Cost: the test's host has no page, so a test sees that the focus is asked for and not where it lands; with `.ref(FormRoot)` deleted every test stays green, which a ⚠️ in STEP 4 says. Under b a test sees both.
- `[N:ai] Assumed 149:` Which change does he write? (a) "Clear". (b) `onBlur` for `onChange`, which rewrites tests that stand. Pick: a. Cost: it practises state and buttons, not a new rule.

Assumed, decided:

- `[N:ai] Assumed 144:` Where is the address's rule written? In one Schema shared with the api, by `invariant-lives-in-the-schema` and `one-source-per-fact`; the title's too. Only the wording is open: one text for all it refuses, the pick, or a text for each limit. Cost: "My chat" is not told which part of the rule it broke.
- `[N:ai] Assumed 145:` Plain inputs or the kit's? `Form`, `Field` and `Input` of `effect/ui/kit`, by the line of `.claude/CLAUDE.md` on a library's module; L6 already showed what is underneath. Cost: three new names in STEP 5, and a feature that imports the kit straight, which L9 tells an app not to do; one line of STEP 5 says so.

Questions: none of its own.

### Notes

- `[N:ai]` The plan's review, Rules and Design, before the owner reads it. Applied by the `shaper` in this Shape: branches on one status are tables with a row each (`variation-by-a-closed-key-is-a-total-table`); a blank title was refused by the form and taken by the api (`invariant-lives-in-the-schema`); "taken" was written twice, inside the service (`business-rule-is-pure`, `one-source-per-fact`); a share never kept, and no second try, left every test green (`behaviour-lands-with-its-failing-test`); "No answer came" stayed beside a refusal that sent nothing; the test of his own change passed for two wrong answers; one 🧪 promised on the page what only a test shows. The shares are a unit of their own. Declined: a table that makes the compiler ask for each field in the view, as the form has two.
- `[N:ai]` Assumed 148 asked for the api's delay until this revision. That is settled with P4, whose 400 ms every lesson shares (Fit's Assumed 13), so the number now holds the focus.
- `[N:ai]` Built by one `implementer` (`opus high`) as `L13.7`, a blank ask refused by the api's
  schema (L13's `[D:ai]`, pick a), `L14.2`, the shares in the lessons' api, and `L14.3`, the
  lesson, from the `shaper`'s draft; corrected as `L14.4` on its Intent, Rules and Hunt passes: 19
  findings fixed, none declined. The Shape names no split and the build made two commits for the
  step, the api and then the lesson, as L12's and L13's did. One run of the workflow
  `effect-ui-build-lesson`: 5 agents, 1,028,603 tokens, 2,404 seconds. Where the lesson now
  differs from the Shape above:
  - A bug the Hunt pass found by a run: after a 409 the check's old "free" answer stayed for
    `staleTime`, so the refused address typed back said nothing. `ShareChat` now declares
    `invalidates: () => [IsAddressTaken]`; "asks again about an address the api refused, once the
    user comes back to it" was red before it. With it the `onSubmit` 🧪 fails four more tests, not
    three, and without `form: …` the check brings the text 0.4 s later, not 0.3 s.
  - New tests: "says nothing of an address that is free"; three raw requests the api itself
    refuses with a 400; `restore` as a table over the four statuses; the title `readonly` while a
    share runs; no "No answer came" beside "Sharing…".
  - "3 to 30" was written twice: `share.model.ts` exports `minAddressLength` and
    `maxAddressLength`, and the lesson's text is built from them.
  - `ChatView`'s `ask` is `AskText`, with `api/__tests__/chat.model.test.ts`: a turn against
    `L13.7`'s `Decision:`, which `L14.4`'s body names.
  - The api's test support moved to `api/__tests__/testing/` under a new alias `#testing/api/*`.
  - The header says that a save loses the focus and that after either reload the api starts over;
    a 500 also reads "No answer came"; the CSS's "nothing ever jumps" holds from 320 px up.
- `[D:ai]` `ShareController.isAddressTaken` is an effectful read with the name of the pure rule
  `SharePolicy.isAddressTaken` (Rules, `name-carries-its-role`, form). (a) Rename the service's
  method, `getIsAddressTaken`: two files, a test and this Shape's row. (b) Keep it, and a detail
  in the rule for a yes/no read: one line of a rule, on the owner's word alone. (c) Leave the
  difference in Later. The build keeps the name; the fix pass recommends b.
- `[N:ai]` For the lab's PR: one line of `L14.3`'s body is 102 characters wide and its count of
  new lines is false (`L14.4`'s body corrects the count); the PR's description carries neither.
- `[N:ai]` The budget: 865 lines against 855, nothing cut.
- `[N:ai]` Seen by the session: `make check` in the lab's tree at `L14.5`, exit 0, 750 unit tests
  in 112 files and 127 e2e; `bun --bun vitest run --project unit apps/ui-learning/l14-form
  apps/ui-learning/api`, 57 passed in 10 files. The page was seen by the agents in headless
  Chrome, not by the session; Safari, Firefox and a screen reader were not run, and what the ⚛️
  lines say of React Hook Form and Zod is general knowledge. The tests miss 12 of the 184 code
  lines of `share-form.ts` deleted in turn: type and config lines, the last export, and the three
  `.class(…)` lines, which are seen on the page alone.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/l14-form/`: `share-form.ts`, a form that shares a chat at an address, checked
  as he types and again at the share, read as STEP 1 to 5, its CSS, its tests and its workbench
  cases; the api gains the shares.
- The answer: a field's rule is a Schema the form reads, so no error text lives in the Model; the
  server's check is a query beside the field, the submit a Command whose refusal lands on the
  field it names, and the kit's `Form` moves the focus to what is wrong.
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l14-form apps/ui-learning/api`
  (57 passed), and `make ui-learning-dev`, then `/l14-form` and `/__workbench/`.

## L15 — Work that lasts

Learn step. Question: what becomes of an effect with a cleanup?

Reference: `snake`, whose clock ticks only while the game is on. A copy outside the repository (P2),
from this worktree's root:

```sh
mkdir -p ~/effect-ui-examples
cp -R repos/effect/examples/ui/snake repos/effect/examples/ui/tsconfig.base.json ~/effect-ui-examples/
cd ~/effect-ui-examples/snake
sed -i '' 's/"workspace:[^"]*"/"4.2.1"/' package.json
bun install && bun add -d @effect/platform-node@4.2.1
bunx --bun vitest run    # 22 passed
bun --bun vite           # Space starts the game, Space pauses it
```

In the devtools click "Show them" under the list: `gameClock` starts and stops with Space. The code
is `subscriptions` at the end of `src/SnakeGameLogic.ts`.

Read next: `repos/effect/ai-docs/src/90_ui/fixtures/notes/components/NoteEditor.ts`, its
`subscriptions`, then its two tests, `10_testing/10_story.ts` and `10_testing/60_play.ts`.

Budget: reference (247 lines, `src/SnakeGame.ts` and `src/SnakeGameLogic.ts`) + 445 lines of ours,
comments counted. The `shaper`'s draft, as it ran, is 404: component 223 (61 without comments),
test 149, CSS 18, cases 14.

### Shape

Drafted by the `shaper` in a temp copy at 4.2.1 and revised on its Rules and Design passes:
type-checked, linted, tested, each 🧪 made and undone, the page driven in headless Chrome. Built
before the owner settles it, on his word to build ahead: each open line names the pick the build
takes meanwhile.

Already there:

- The app, `/<folder>` for each lesson, the workbench and `Story` (L1).
- A Command, its `toLayer`, `NoDeps`, `Component.provide` and `TestClock` (L2).
- `h.isRunning`, named but not used (L2).
- No Subscription in the project's own code, searched: `Subscription\.`, `subscriptions` in `apps`,
  `packages`, `application`.

Decisions:

1. L15 stands on four picks of Fit he has not answered: Assumed 12 c, 13 b, 19 b, and 22 a, though
   its Model has no missing value.
2. `comment-says-why` is bent as in L1; its end is Fit's `[Q:ai] 3`.
3. First of its kind: the Subscription. No data model, deployed contract or case never deferred: the
   server is made up and keeps nothing.
4. **The lesson leaves the guide in two places.** `NoteEditor` counts `edits` in its Model and keys
   the timer by the count; ours keys it by the draft itself, as React's `[draft]` does, so the Model
   has two fields and nothing to keep in step (Assumed 152). `NoteEditor` saves through a service,
   `Notes`; ours saves in the Command alone, as L2 does (Assumed 151).
5. **A save of the file reloads the page**, as in L2, because the component has a Layer. The Model
   comes back, the running save is cut, and the timer is listed again from the Model, so the draft
   is saved. It needs no `restore`, where L2 did. The browser's own reload starts empty.
6. Open: Assumed 150, 151, 153, 155 and 159. Decided: 152, 154, 156, 157 and 158.

```text
type 'H'  ─▶ draft 'H'   ─▶ autosave:"H"  ──✂ cut by the next key
type 'i'  ─▶ draft 'Hi'  ─▶ autosave:"Hi" ── 2 s ──▶ RequestedSave ─▶ SaveDraft, a Command
saved     ─▶ saved 'Hi'  ─▶ no timer, as the two are equal
```

| What you would say | What it is here |
|---|---|
| when it happens, do this once | a Command (L2) |
| while it is so, keep doing this | a Subscription (L15) |
| while this element is there | a mount (L11) |
| show what the server has | a query (L12) |

**The lesson**, `apps/ui-learning/l15-subscription/`:

| Unit | What it holds | Neighbour |
|---|---|---|
| `autosaved-draft.ts` › `AutosavedDraftModel` | the text in the box, the text last confirmed; STEP 1 | `apps/ui-learning/l02-command/ask-panel.ts:57` |
| › `SaveDraft` | the Command, a made-up save of 3 seconds, one at a time; STEP 2 | `apps/ui-learning/l02-command/ask-panel.ts:133` |
| › `AutosavedDraftNoDeps`, `AutosavedDraft` | the component; STEP 3 to 5 | `apps/ui-learning/l02-command/ask-panel.ts:192` |
| › its `subscriptions` | the timer, while the draft is unsaved; STEP 3 | first of its kind, searched: `Subscription\.`, `subscriptions` in `apps`, `packages`, `application`; its form, `NoteEditor.ts` above |
| `autosaved-draft.css` | the box and the quiet status line | `apps/ui-learning/l05-slots/chat-pins.css:8` |
| `__tests__/autosaved-draft.test.ts` | nine tests, and the save that writes down what it is told | `apps/ui-learning/l02-command/__tests__/ask-panel.test.ts:1`; the save's double, `apps/ui-learning/l02-command/__tests__/testing/ask-panel.test-fixture.ts:34` |
| `__tests__/testing/autosaved-draft.test-fixture.ts` | two cases, `empty` and `unsaved` | `apps/ui-learning/l05-slots/__tests__/testing/chat-pins.test-fixture.ts:1` |

The app gains the alias `#testing/l15-subscription/*` in `package.json`, an `@import` in
`styles.css`, and an import and `'l15-subscription': BrowserHost.mount(AutosavedDraft, {}, root)`
last in `main.ts`'s table.

```ts
export const AutosavedDraftModel = Schema.Struct({ draft: Schema.String, saved: Schema.String })

const isUnsaved = ({ draft, saved }: typeof AutosavedDraftModel.Type) => draft !== saved

export const AutosavedDraftMessage = UiSchema.TaggedEnum({
  RequestedSave: {},
  SucceededSaveDraft: { text: Schema.String },
  UpdatedDraft: { text: Schema.String },
})

export class SaveDraft extends Command.Service<SaveDraft>()(
  '@app-template/apps/ui-learning/l15-subscription/SaveDraft',
  { args: { text: Schema.String }, mode: 'queue', success: AutosavedDraftMessage },
) {
  static readonly layer = this.toLayer(({ text }) =>
    Effect.sleep('3 seconds').pipe(Effect.as(AutosavedDraftMessage.SucceededSaveDraft({ text }))),
  )
}

const textId = 'autosaved-draft-text'

// the heart of the lesson
subscriptions: ({ model }) => [
  isUnsaved(model) &&
    Subscription.make('autosave', model.draft, () =>
      Stream.fromEffect(
        Effect.sleep('2 seconds').pipe(Effect.as(AutosavedDraftMessage.RequestedSave())),
      ),
    ),
],

update: {
  RequestedSave: ($) => $.run(SaveDraft.make({ text: $.model.draft })),
  SucceededSaveDraft: ($, { text }) => $.evolve({ saved: text }),
  UpdatedDraft: ($, { text }) => $.evolve({ draft: text }),
},

// view, the status line
h.p.attr('role', 'status').children(
  Match.value(model).pipe(
    Match.when(
      () => h.isRunning(SaveDraft),
      () => 'Saving…',
    ),
    Match.when(
      (current) => isUnsaved(current),
      () => 'Not saved yet',
    ),
    Match.orElse(() => 'Saved'),
  ),
)

export const AutosavedDraft = Component.provide(AutosavedDraftNoDeps, SaveDraft.layer)
```

Library constructs, under `repos/effect/packages/effect/src/ui/`:

- `Subscription.ts` › `make`
- `internal/subscriptionRun.ts` › `reconcile`
- `internal/subscriptions.ts` › `keyOf`
- `Command.ts` › `Mode`
- `View.ts` › `isRunning`
- `html/HtmlSubscription.ts` › `shortcuts`
- `testing/Story.ts`, its `subscriptions`

What each added thing is for:

- `saved` beside `draft`: "unsaved" is read off the two, so no flag can lie. It holds the text that
  was sent, not the draft of the moment the answer came.
- `mode: 'queue'`: without it a save that takes longer than the pause overlaps the next one, and the
  older text may land last.
- 3 seconds a save: longer than the pause, so he can type while one runs and see the queue.
- `RequestedSave` without a cause or a text: `update` reads the newest draft, and his own change
  sends the same message.
- `textId`: the label and the box name one id, as a mistyped copy compiles and unlinks them.
- `role="status"`: a screen reader hears "Saved" without a move of the focus, and a test finds the
  line.
- The case `unsaved`: the Model as a save of the file brings it back.

What each step says, beside the code:

| Step | ⚛️ replaces | 🔬 `ui/` source | ⚠️ trap |
|---|---|---|---|
| 1 the Model | an `isDirty` state set in one handler and cleared in another | none | none |
| 2 the save | a chain of promises, a `savingRef` | `Command.ts › Mode`: without the queue two saves overlap, and the older text may reach the server last | `switch` would cut the running save, and nobody knows what the server kept |
| 3 `subscriptions` | `useEffect` with `setTimeout`, `clearTimeout` and `[draft, saved]`, written out beside it | `internal/subscriptionRun.ts › reconcile`; `internal/subscriptions.ts › keyOf` | the four below |
| 4 `update` | `clearTimeout` in each handler that changes the text | none | one text may go out twice, below |
| 5 the view | `isPending` of a mutation | `View.ts › isRunning` | none; ⚡ nothing to repair after a reload |

- ⚠️ STEP 3: no lint tells of a dep left out, as `exhaustive-deps` does, and a Stream whose key
  stays keeps the values it started with. So the function inside `make` takes them from its
  argument, never from `model`: `Subscription.make('chat', model.chatId, (chatId) => …)`.
- ⚠️ STEP 3: `saved` is no dep, though React's lint asks for it: the `&&` reads it, the Stream
  doesn't.
- ⚠️ STEP 3: the save isn't in the Stream, or the next key would cut it half way.
- ⚠️ STEP 3: no cleanup saves the last edit when the page closes: what isn't saved by then is lost.
- ⚠️ STEP 4: `update` can't see that a text is being saved already, as only the view can ask
  `h.isRunning`. Type "Hi", then "!" as soon as it says "Saving…", and delete it at once: "Hi" goes
  out twice and "Saving…" stays for 6 seconds. Harmless, as a save writes the whole text
  (Assumed 159).
- ⚡ STEP 3: the list is made after every `effect/ui` message, so it stays cheap. The function inside
  `make` runs only for a new key.
- STEP 3 explains `Stream`, and STEP 5 `Match` over conditions, two lines each at most.

The 🧪 lines, each run, with every test that failed:

| Change | Fails | On the page |
|---|---|---|
| delete `mode: 'queue'` | starts a save only once the one before it has ended | type "Hi", and "!" as soon as it says "Saving…"; after "Saved", in the *Lifecycle* of the devtools' top row the second `SaveDraft` starts before the first has ended |
| add `.pipe(Stream.ensuring(Effect.log('cleanup')))` after `Stream.fromEffect(…)` | none | the console prints "cleanup" at each key, for the timer of the key before, and once more as the last timer ends |
| delete `model.draft, () =>` | saves once, two seconds after the last key; lists a timer …; starts a save …; saves what was typed … | a long sentence is saved 2 seconds after its first key, and what follows never is: the key stays `autosave`, and its Stream has ended |
| give `make` `[model.draft, model.saved]` as deps | saves what was typed while a save ran; lists a timer for the draft while it is unsaved | type "Hi", and "!" about 2 seconds after "Saving…": "Not saved yet" then stays for 2 seconds, not 1, as the save that ends starts the pause again |
| delete `isUnsaved(model) &&` | runs no timer once the text is as it was saved | type nothing: 2 seconds after it opens, it says "Saving…" |
| in `SucceededSaveDraft` write `saved: $.model.draft` | saves what was typed while a save ran | type "Hi", and "!" about 2 seconds after "Saving…": it soon says "Saved", and "Hi!" never went out |

In the devtools, after "Hi" and "Saved", the *Lifecycle* of the top row holds each timer:

- `autosave ["H"]`, stopped after 173 ms by the second key
- `autosave ["Hi"]`, stopped after 5.0 s, once the save ended

States: saved (the empty draft too), not saved yet, saving. No error state, as this save cannot fail
(Assumed 154).

Examples, the nine tests under `describe('AutosavedDraft')`:

- Given "H" and, a second later, "Hi", when 2 seconds pass without a key, then "Hi" alone is saved,
  and not 1 ms sooner. · `HtmlPlay` over `SaveDraft` doubled, `TestClock`
- Given an empty draft, when he types "Hi", then a timer for "Hi" is listed. · `Story`,
  `story.subscriptions`
- Given "Hi!" over a saved "Hi", when the text goes back to "Hi", then no timer is listed. · the
  same
- Given a save of "Hi" that runs, when "Hi!" is due too, then its save starts as the first ends, and
  not 1 ms sooner. · the same double
- Given "Hi!" typed 2 seconds into the save of "Hi", when 2 more pass, then "Hi!" is saved too. ·
  the same double
- Given an empty draft, then the line says "Saved". · `HtmlPlay` over the case `empty`
- Given an empty draft, when he types, then the line says "Not saved yet", "Saving…" after 2
  seconds, and "Saved" 3 seconds later, not 1 ms sooner. · the same case, the real Layer
- Given an unsaved "Hi" in the Model, then the box shows it. · `HtmlPlay` over the case `unsaved`
- Given a page that starts with an unsaved "Hi", when 5 seconds pass, then it is saved. · the same
  case

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l15-subscription    # 9 passed
make ui-learning-dev                                                     # open /l15-subscription
```

- `/l15-subscription`: type "Hi", and watch the line under the box. Type on while it says "Saving…".
  Type without a pause: it stays "Not saved yet".
- `/__workbench/`: `AutosavedDraft/empty`, and `AutosavedDraft/unsaved`, which goes through all
  three states.

Your change, if `[Q:ai] 1` of L1 is a yes: a draft typed without a pause of 2 seconds is never
saved. Save it too, 10 seconds after it became unsaved, and again while the typing goes on. It is
one more Subscription in the list, with a name of its own, and no new `effect/ui` message. After a
pause both timers may ask for the same text, and "Saving…" then lasts 6 seconds. Paste both tests at
the end of `describe`. The first fails; the second passes already and has to stay so:

```ts
it.effect('saves about every ten seconds while the typing goes on', () =>
  Effect.gen(function* () {
    const { play, saves } = yield* playRecorded
    // A new text each second, the number of that second, the first one now.
    const typeOn = ({ from, to }: { from: number; to: number }) =>
      Effect.forEach(Arr.range(from, to), (second) =>
        play.type(box, `${second}`).pipe(Effect.andThen(TestClock.adjust('1 second'))),
      )

    yield* typeOn({ from: 1, to: 9 })
    const afterNine = yield* Ref.get(saves)
    yield* typeOn({ from: 10, to: 10 })
    const afterTen = yield* Ref.get(saves)
    yield* typeOn({ from: 11, to: 24 })

    assert.deepStrictEqual(afterNine, [])
    assert.deepStrictEqual(afterTen, ['10'])
    assert.lengthOf(yield* Ref.get(saves), 2)
  }).pipe(Effect.provide(TestHost.layer())),
)

it.effect('leaves a saved draft alone', () =>
  Effect.gen(function* () {
    const { play, saves } = yield* playRecorded
    yield* play.type(box, 'Hi')

    yield* TestClock.adjust('1 minute')

    assert.deepStrictEqual(yield* Ref.get(saves), ['Hi'])
  }).pipe(Effect.provide(TestHost.layer())),
)
```

Assumed, open; strike one to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 150:` What does the lesson save to? (a) A server made up in the lesson's file,
  which only waits 3 seconds. (b) An endpoint of P4, which Fit's Assumed 15 picks for what the
  lessons call. Pick: a, leaving that line, whose table lists only what L12 and L13 need; P4 is
  built by L12 in another tree. Cost of a: nothing is really kept, and he writes no save over HTTP
  here; L13 has one. Cost of b: L15 waits for L12, and P4 gains a draft that no other lesson reads.
- `[N:ai] Assumed 151:` Is the save a Command alone, or a Command over a service? (a) Alone, as
  L2's: a test gives the same `SaveDraft` another body, and its `mode` still holds. (b) Over a
  service of the lesson's own, `DraftStore`, as the guide does for I/O; the first draft had it.
  Pick: a, which folds that service into the Command: about 17 lines and five constructs less before
  STEP 3, where the question is (`minimal-inside-each-unit`). Cost of a: he does not meet the
  guide's form for I/O here; P4's services show it in L12 and L13.
- `[N:ai] Assumed 153:` Which change does he write? (a) A save every 10 seconds under steady typing:
  one entry in the list, and he has to pick its deps. (b) A warning as the page closes with an
  unsaved draft. (c) Ctrl+S, which teaches `HtmlSubscription` more than the key. Pick: a. Cost: the
  page's own events he meets only by name.
- `[N:ai] Assumed 155:` How long do the pause and the save take? (a) The pause 2 seconds, as the
  guide's, and the save 3. (b) The pause 2 seconds and the save under 1, as a real server. Pick: a:
  only a save longer than the pause overlaps the next one, so the queue can be seen by hand. Cost:
  "Saving…" stays long for such a small page.
- `[N:ai] Assumed 159:` May one text go out twice? (a) Yes, named in a ⚠️ of STEP 4. (b) No: the
  Model also holds the text last sent, and the timer is listed only for another one. Pick: a, as a
  save writes the whole text and a second one changes nothing. Cost of a: a needless save, most
  often in his own change, where both timers fire after a pause. Cost of b: a third field, which a
  reload that cuts the save leaves wrong, so it needs a `restore`.

Assumed, decided:

- `[N:ai] Assumed 152:` What restarts the timer? (a) The draft as the dep, as React's `[draft]`. (b)
  `edits`, a count in the Model, as the guide's `NoteEditor`. Pick: a, by
  `minimal-inside-each-unit`: one field less and nothing to keep in step. Cost: the key is the whole
  text, so for a long draft each timer's row in the devtools repeats it (seen with 300 characters).
- `[N:ai] Assumed 154:` Can this save fail? (a) No. (b) Yes, with a "Not saved" line and a new try.
  Pick: a, by `behaviour-only-as-asked`; L2 has the failed Command and L13 a refused write. Cost: he
  does not see that after a failure the key stays, its Stream has ended, and nothing tries again
  until the next key.
- `[N:ai] Assumed 156:` Is the save in the Stream or in a Command? (a) A Command. (b) In the Stream,
  one unit less. Pick: a, by `unit-keeps-one-purpose`; with b the next key cut the running save
  (run).
- `[N:ai] Assumed 157:` Does the Model say "saving"? (a) No, the view asks `h.isRunning`. (b) Yes,
  as L2's `Waiting`. Pick: a, by `one-source-per-fact`; nothing in `update` reads it, and b needs a
  `restore`.
- `[N:ai] Assumed 158:` One Subscription, or a second one on the page's keys or size? Pick: one, by
  `behaviour-only-as-asked`; the others are named in the header. The second is his change.

Questions: none of its own.

### Notes

- `[N:ai]` The plan's review, Rules and Design, before the owner reads it. Applied by the `shaper`
  in this Shape: the service `Drafts` is gone, and with it its name, its method's form and the
  save's time written twice; the box's id is written once; the status line is a `Match`; three cases
  that checked before their act are divided; the save's 3 seconds have a test at both edges; a ⚠️
  names the text that goes out twice, another where a Stream takes its values from; a 🧪 shows why
  `saved` is no dep; the exercise's test types a text whose length says nothing of the time.
- `[N:ai]` Built as `L15.2` (an `implementer`, `opus high`) from the `shaper`'s draft and
  corrected as `L15.3` on its Intent, Rules and Hunt passes: 6 findings fixed, none declined. One
  run of the workflow `effect-ui-build-lesson`: 5 agents, 717,904 tokens, 1,526 seconds. Where the
  lesson now differs from the Shape above:
  - STEP 5's ⚡ said nothing is left to repair after a reload. It holds only for a draft that still
    differs; a new ⚠️ names the draft typed back to the saved text while a save runs: a save of the
    file then reloads the page, which says "Saved" and saves nothing more (seen by the fix pass in
    headless Chrome at 170 ms a key).
  - STEP 1: "a text typed back to what was saved is saved" gained "if no save runs".
  - STEP 3's ⚠️ also says that the timer stops when its component leaves the page and a running
    save is cut with it (seen on a probe page); `Stream.ensuring` is explained as a `finally`.
  - "calls an empty draft saved" also expects an empty box, as nothing saw what `init` puts there.
  - The devtools show the newest row on top: this Shape's two "last row" are redrawn as "top row"
    with this round, as the lesson says it.
- `[N:ai]` The budget: 412 lines against 445.
- `[N:ai]` Seen by the session: `make check` in the lab's tree at `L15.4`, exit 0, 617 unit tests
  in 95 files and 127 e2e; `bun --bun vitest run --project unit
  apps/ui-learning/l15-subscription`, 9 passed. The page was seen by the agents in headless
  Chrome, not by the session. Not seen by anyone: a browser tab closed on an unsaved draft, a
  screen reader on the status line, Safari and Firefox. The header's "eleventh lesson" and
  "twelfth lesson" are true once L11 and L12 are merged.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/l15-subscription/`: `autosaved-draft.ts`, a draft saved two seconds after the
  last key, read as STEP 1 to 5, its CSS, 9 tests under `TestClock` and its workbench cases.
- The answer: work that lasts is listed by `subscriptions` from the Model, not started in an
  effect; the library starts a Stream when its key appears, stops it when the key is gone, and
  the cleanup is the Stream's own.
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l15-subscription` (9 passed), and
  `make ui-learning-dev`, then `/l15-subscription` and `/__workbench/`.

## L16 — State outside the tree

Learn step. Question: when is a component's state not enough?

Reference: the guide's file on Atoms, in a copy of `counter` outside the repository (P2). No example app uses `UiAtom`. From this worktree's root:

```sh
mkdir -p ~/effect-ui-examples
cp -R repos/effect/examples/ui/counter ~/effect-ui-examples/atoms
cp repos/effect/examples/ui/tsconfig.base.json ~/effect-ui-examples/
G=repos/effect/ai-docs/src/90_ui/05_state
cp $G/60_sharing-atoms.ts ~/effect-ui-examples/atoms/src/main.ts
cp $G/45_app-wide-providers.ts ~/effect-ui-examples/atoms/src/app-wide.test.ts
cd ~/effect-ui-examples/atoms
sed -i '' 's/"workspace:[^"]*"/"4.2.1"/' package.json
sed -i '' 's/getElementById("app")/getElementById("root")/' src/main.ts
sed -i '' 's/event.key === "d"/event.code === "KeyD"/' src/main.ts   # Option+D types "∂" on a Mac
bun install && bun add -d @effect/platform-node@4.2.1 vitest@5.1.0
bun --bun vitest run src/app-wide.test.ts   # 2 passed, after warnings about a missing tsconfig
bun --bun vite           # click the star; press Alt+D: its class goes from star-light to star-dark
```

Read next: the header of `repos/effect/packages/effect/src/ui/UiAtom.ts`, then the documentation of `share` and `family` in it.

Budget: reference (260 lines, two files) + 400 lines of ours, comments counted. The draft that ran came to 361 (component 246, test 81, CSS 24, case 10) and 4 lines of the app. A tenth is added.

### Shape

Drafted by the `shaper` in a temp copy at 4.2.1 and revised on its Rules and Design passes: type-checked, linted, formatted, tested, each 🧪 made and undone, the page driven in headless Chrome. Built before the owner settles it, on his word to build ahead. Each line that waits for him names the pick the build takes meanwhile.

Already there:

- The app, `/<folder>` for each lesson, the workbench (L1); a Command that `update` returns, a `Layer`, `Component.provide` with a Layer, `TestClock` (L2).
- By their lines in Fit, not built yet: `shares`, `reads` and `$.send` (L7, L8), a query (L12), a Subscription (L15).
- No Atom, registry or hosted provider in the project's own code, searched: `UiAtom`, `AtomRegistry`, `Component\.provide\(.*\[` outside `repos` and `docs`.

Decisions:

1. L16 stands on five picks of Fit he has not answered: Assumed 12 c, 13 b, 19 b, 22 a and 23 b.
2. `comment-says-why` is bent as in L1; its end is Fit's `[Q:ai] 3`.
3. First of its kind: an Atom shared with components, a provider hosted on the root, and a Layer that writes from outside the tree. No data model, deployed contract or case never deferred.
4. **The lesson leaves the guide in one place.** The guide makes its registry at module level, as plain code writes it there. Ours comes from a Layer that the feed and the page share (Assumed 162).
5. **The lesson says that its own page could do without both.** The Model of `Inbox` could hold the mute, and a Subscription in a hosted provider could be the feed. STEP 1 says the first, the closing comment the second, with when an Atom is right (Assumed 161 and 163).
6. **A save reloads the page.** The devtools swap in place no component that reads, shares or hosts (`ui/html/internal/hotOn.ts › plain`). `Mute` comes back as it was and the count starts from 0. A save of the CSS does not reload.
7. Open: Assumed 160, 161, 163, 167 and 168. Decided: 162, 164, 165 and 166.

```text
MessageFeedLayer ──+1 every 3 s──▶ unreadAtom ──▶ UnreadCount    outside writes, the tree reads
                                       ▲               │
                                       └──Unread.set───┘         the tree writes, outside reads

MuteButton ──$.send──▶ Mute ──shares──▶ MuteButton, InboxStatus  the tree alone

main.ts: BrowserHost.mount(Inbox) ◀──AtomRegistry── MessageFeedLayer
```

The lesson's answer. Take the first that fits:

| Where a value lives | Take it when | Here |
|---|---|---|
| a component's Model | that component needs it, and its children get it by props | none |
| a provider | components far apart need it: in a view for one unit, as L7's group, or hosted on the root for the whole app | `Mute`, hosted |
| an Atom | code outside the tree reads and writes it too, or already keeps it in Atoms | the unread count |

**The lesson**, `apps/ui-learning/l16-atoms/`:

| Unit | What it holds | Neighbour |
|---|---|---|
| `inbox.ts` › `MuteModel`, `MuteMessage`, `Mute` | a provider that no view draws; STEP 1. `Html.component`, as every earlier lesson, where the guide has `Component.define` | `repos/effect/ai-docs/src/90_ui/05_state/45_app-wide-providers.ts:27`, and L7's group once built; the names, `apps/ui-learning/l05-slots/chat-pins.ts:36` |
| `inbox.ts` › `MuteButton` | reads `Mute` and sends to it | the same guide file, `:39` |
| `inbox.ts` › `unreadAtom`, `Unread` | the Atom and its shared key; STEP 2 | first of its kind, searched: `UiAtom` outside `repos` and `docs` |
| `inbox.ts` › `MessageFeedLayer` | the code outside, with its registry; STEP 3 | `apps/ui-learning/l02-command/ask-panel.ts:302` for a Layer constant, given at the mount and not in `provide` (Assumed 168); the feed is first of its kind, searched: `effectDiscard` in `apps/ui-learning` |
| `inbox.ts` › `UnreadCountMessage`, `UnreadCount`, `InboxStatus` | the Atom's reader, and what takes it off the page; STEP 4 and 5 | `apps/ui-learning/l03-children/chat-row.ts:37`, `:63` |
| `inbox.ts` › `InboxNoDeps`, `Inbox` | the root, and the root which hosts `Mute`; STEP 6 | `AskPanelNoDeps` and `AskPanel`, `apps/ui-learning/l02-command/ask-panel.ts:192`, `:304` |
| `inbox.css` | `.inbox`: the count leads, the buttons stay quiet | `apps/ui-learning/l05-slots/chat-pins.css:1` |
| `__tests__/inbox.test.ts` | six tests, two of `Mute` and four of `Inbox` | `apps/ui-learning/l05-slots/__tests__/chat-pins.test.ts:45`; the `Story`, `apps/ui-learning/l01-loop/__tests__/ask-box.test.ts:21` |
| `__tests__/testing/inbox.test-fixture.ts` | one case, `live` | `apps/ui-learning/l02-command/__tests__/testing/ask-panel.test-fixture.ts:33` |

Components, messages and `MuteModel` are exported, as in L1 to L5. `unreadAtom` and `Unread` are not: nothing outside the file reads them.

The app gains four lines: the alias `#testing/l16-atoms/*`, an `@import`, an import in `main.ts`, and the last row of its table.

```ts
// inbox.ts
export const MuteModel = Schema.Struct({ isMuted: Schema.Boolean })

export const Mute = Html.component({
  message: MuteMessage, // { ToggledMute: {} }
  model: MuteModel,
  name: 'Mute',
  shares: { receives: ['ToggledMute'], value: ({ model }) => model.isMuted },
}).make({ init, update })

// MuteButton: reads { isMuted: Mute }, update ($, message) => $.send(Mute, message)

const unreadAtom = Atom.make(0).pipe(Atom.keepAlive)
const Unread = UiAtom.share(unreadAtom, { name: 'Unread' })

export const MessageFeedLayer = pipe(
  Atom.update(unreadAtom, (count) => Num.increment(count)),
  Effect.delay('3 seconds'),
  Effect.forever,
  Effect.forkScoped,
  Layer.effectDiscard,
  Layer.provideMerge(AtomRegistry.layer),
)

// UnreadCount: reads { unread: Unread }, update { ClickedMarkRead: ($) => $.run(Unread.set(0)) }
// InboxStatus: reads { isMuted: Mute }
view: (h) => (h.reads.isMuted ? h.h2.children('Muted') : UnreadCount(h, {})),
// InboxNoDeps: draws InboxStatus and MuteButton, and names neither the count nor the mute

export const Inbox = Component.provide(InboxNoDeps, [Mute])

// main.ts
'l16-atoms': BrowserHost.mount(Inbox, {}, root).pipe(Layer.provide(MessageFeedLayer)),

// inbox.test-fixture.ts
export const InboxCases = Case.make(Inbox, { live: { layer: MessageFeedLayer } })
```

Library constructs, under `repos/effect/packages/effect/src/`: `share` `ui/UiAtom.ts:130`; `make`, `keepAlive` and `update` `reactivity/Atom.ts:438`, `:1569`, `:2582`; `layer` and `layerOptions` `reactivity/AtomRegistry.ts:214`, `:188`; a list in `provide` `ui/Component.ts › hostProviders`; `mount` `ui/html/BrowserHost.ts:519`.

What each added thing is for:

- `Mute`: the state that an app's far parts share and no outside code touches. Without it nothing shows when an Atom is *not* the answer.
- `InboxStatus`: it takes the count's only reader off the page. Without it `keepAlive` could be deleted unseen, and nothing would show that the count outlives every component.
- `MessageFeedLayer`: the outside. Its clock makes the page change with no click, and a test move it.
- "Mark all read": the write from the tree, which the feed then goes on from.
- `keepAlive`: without it the count is 0 after a mute.
- `provideMerge`: one registry for the feed and the page. With `provide` the page asks for one and does not compile.
- The case's `layer`: a registry for each start, so no count passes from test to test.

What each step says, beside the code:

| Step | ⚛️ replaces | 🔬 source | ⚠️ trap |
|---|---|---|---|
| 1 `Mute` | a Context provider in the root layout, a small Zustand store | none | none; ⚡ `value` hands out one boolean, so a reader runs only when that changes |
| 2 the Atom | Jotai's `atom(0)`; `useAtom` becomes a line in `reads` and the Command `set` | `reactivity/AtomRegistry.ts › canBeRemoved` | a registry forgets an Atom that nothing reads |
| 3 the feed | `store.setState(…)` from a file that imports no React | none | two registries are two counts, and nothing says so; code with no Layer needs a registry it can import, as the guide makes |
| 4 `UnreadCount` | `const [unread, setUnread] = useAtom(unreadAtom)` | `ui/UiAtom.ts › providerIn` | what the feed writes is no row in the devtools |
| 5 `InboxStatus` | none | none | with the count and the feed inside `UnreadCount`, muting would stop the feed and lose the count |
| 6 the root | `<MuteProvider><Inbox /></MuteProvider>` | `ui/internal/hostedRun.ts › start` | `Inbox` asks for a registry and never for the feed: with no Layer `make typecheck` stops at the last line of `main.ts`; with `AtomRegistry.layer` in the feed's place it passes, and the count stays 0 |

- Step 1 says that on a page this small the Model of `Inbox`, two props and an event would do, and that `Mute` stands for a value that an app's header and its settings both need.
- Step 3 says that `Atom.update` writes nothing yet, as it is an `Effect` that asks for a registry, and explains in a line each `forever`, `forkScoped`, `effectDiscard` and `provideMerge`.
- Step 4: ⚡ a message that comes runs the view of `UnreadCount` and no other. A mute runs `InboxStatus` and `MuteButton`, never `Inbox`.
- Step 6 says that the feed could stand in the list of `provide` too, and is given in `main.ts` as it is no part of the inbox.

The 🧪 lines, each run, with the only tests that failed:

| Change | Fails | On the page |
|---|---|---|
| delete `.pipe(Atom.keepAlive)` | goes on counting while no component shows the count | wait for a message, mute, unmute: the count is 0 |
| in STEP 6 write `[Mute, AtomRegistry.layerOptions()]` | the three in which a message comes: shows a message …, goes on counting …, writes the count … | the count stays 0, with no error in the console |
| in `ClickedMarkRead` write `$.model` for `$.run(…)` | writes the count that the feed goes on from | the button does nothing |

The second line also says why `[Mute, AtomRegistry.layer]` changes nothing: Effect builds one Layer value once for a mount, and that is the feed's own.

In the devtools: `Inbox`, and below it `Mute[%provider]`, `InboxStatus[]` with `UnreadCount[]`, and `MuteButton[]`. "Mark all read" is three rows of `UnreadCount[]`: `ClickedMarkRead`, then `Unread.set` started and ended.

States: a count from 0 up, or muted. Loading, partial and error do not exist: the feed is made up and cannot fail.

Examples. In `describe('Mute')`, by a `Story`, a table of two rows:

- Given an inbox that is not muted, when the mute is toggled, then it is muted; given a muted one, then it is not.

In `describe('Inbox')`, by `HtmlPlay` over `InboxCases.live` on the test's clock:

- Given the inbox at "Unread messages: 0", when 3 seconds pass and nobody clicks, then it says "Unread messages: 1".
- Given the inbox, when the user mutes, then it says "Muted" in place of the count.
- Given one unread message, when the user mutes, two more come and the user unmutes, then it says "Unread messages: 3".
- Given two unread messages, when the user clicks "Mark all read", then it says 0, and 3 seconds later 1.

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l16-atoms    # 6 passed
make ui-learning-dev                                              # open /l16-atoms
```

- `/l16-atoms`: touch nothing for 4 seconds, and the count is 1. Click "Mute", wait 6 seconds, click "Unmute": it went on. Click "Mark all read": it goes on from 0.
- `/__workbench/Inbox/live`: the same, alone.

Your change, if `[Q:ai] 1` of L1 is a yes: a "Go offline" button. While the user is offline no message comes, and "Go online" lets them come again. A component writes this value and the feed reads it, so he must decide where it lives. It takes about ten lines: an Atom, its shared key, a line in `reads`, a message, its row, a button after "Mark all read", and a condition in the feed. The file says where the condition goes: above `Effect.delay`. Below, it skips the wait too, and offline `forever` keeps the processor busy (seen on the page: 1.83 s of work in 2 s, against 0.0003 s). Paste these tests at the end of `describe('Inbox')`:

```ts
it.effect('counts no message while the user is offline', () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.fromCase(InboxCases.live)
    yield* TestClock.adjust('3 seconds')
    yield* play.click(HtmlLocator.role('button', { name: 'Go offline' }))
    yield* play.click(muteButton)

    yield* TestClock.adjust('6 seconds')

    yield* play.click(unmuteButton)
    yield* play.expect(heading).toHaveText('Unread messages: 1')
  }).pipe(Effect.provide(TestHost.layer())),
)

it.effect('counts again once the user is back online', () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.fromCase(InboxCases.live)
    yield* play.click(HtmlLocator.role('button', { name: 'Go offline' }))
    yield* TestClock.adjust('6 seconds')

    yield* play.click(HtmlLocator.role('button', { name: 'Go online' }))

    yield* TestClock.adjust('3 seconds')
    yield* play.expect(heading).toHaveText('Unread messages: 1')
  }).pipe(Effect.provide(TestHost.layer())),
)
```

Both are red before the change and green on the honest answer. Each wrong answer fails at least one:

| Wrong answer | "no message while offline" | "again once back online" |
|---|---|---|
| a feed that never asks | red | red |
| the condition below the delay, or on both sides of it | red | red |
| the count frozen in a Model | red | red |
| the Atom without `keepAlive` | red | green |
| a feed that ends when the user goes offline | red | green |
| a button that never says "Go online", or never sets it back | green | red |

A button beside "Mute", with no `keepAlive`, is green on both, and right: its reader never leaves the page.

Assumed, open; strike one to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 160:` What lives outside the tree? (a) A count of unread messages, written by a made-up socket. (b) The guide's theme, written by a shortcut. (c) A draft written by another tab. Pick: a. The page changes with no click, and a test moves it by the clock. Cost: the socket is a timer. b and c need a browser's `document` in a unit test.
- `[N:ai] Assumed 161:` Does the lesson admit that its feed could be a Subscription in a provider? (a) Yes, in its closing comment, with when an Atom is right: the code outside is not his to move into the tree, or already keeps its state in Atoms. (b) No. Pick: a; without it he would take an Atom for each socket. Cost: the example is weaker than its rule. The Design pass built that version: it passed the three tests the draft had then, and kept the count over a save.
- `[N:ai] Assumed 163:` Is the hosted provider here at all, or the Atom alone? (a) Both, as `research/lessons.md` says. (b) The Atom alone, about 50 lines less. (c) Both, on a page with a header and settings that need the mute, so that props would not do; two components more. Pick: a; the question is which to take, and one of them alone cannot show it. Cost: five components in one file, and a mute that the Model of `Inbox` could hold on this page, which STEP 1 says.
- `[N:ai] Assumed 167:` Which change does he write? (a) "Go offline", which the feed reads. (b) A second reader of the count. Pick: a; it makes him choose the place, and no component's state will do. Cost: about ten lines, two tests to paste, a trap in the feed that the file has to name, and a rule of CSS for the gap between two buttons.
- `[N:ai] Assumed 168:` Where is the feed given? (a) At the mount in `main.ts`, and in the case. (b) In the list of `Component.provide`, beside `Mute`, as L2 gives its Layer: `main.ts` and the case are then as plain as the other lessons', and all six tests pass. Pick: a; it shows code outside the tree, and that `Inbox` still asks for a registry. Cost: one row of `main.ts` unlike the others, and nothing refuses a mount that gives a registry and no feed.

Assumed, decided:

- `[N:ai] Assumed 162:` Who makes the registry? (a) A Layer that the feed and the page share. (b) `AtomRegistry.make()` at module level, as the guide has it. Pick: a, by `case-owns-its-environment` (one registry of the module would pass the count from case to case) and `service-only-for-what-the-context-gives`. Cost: plain code with no Layer cannot reach it, which a ⚠️ says with the guide's file.
- `[N:ai] Assumed 164:` Are the parts tested one by one? (a) `Mute`'s toggle alone, by a `Story`, and the rest through the page. (b) All through the page. (c) A `Scene` for each reader too, with `.shared(…)`. Pick: a, by `rule-tested-once-at-its-lowest-unit`: the toggle is stated whole in `Mute`, while the feed with the count, the count kept while nothing reads it, and the write the feed goes on from are each what two parts do together.
- `[N:ai] Assumed 165:` Is `UiAtom.family`, one Atom a chat, shown? (a) No, only read in the Reference. (b) A count for each chat. Pick: a, by `behaviour-only-as-asked`: neither Fit nor `research/lessons.md` names it. Cost: the form an inbox of many chats needs is read, not run.
- `[N:ai] Assumed 166:` Does `share` get a `schema`? (a) No. (b) `Schema.Number`, as the guide has it. Pick: a, by `behaviour-only-as-asked`. It only encodes the value for the log, and no test or page changes without it.

Unused: 169.

Questions: none of its own.

### Notes

- `[N:ai]` The plan's review, Rules and Design, before the owner reads it. Applied by the `shaper` in this Shape and in the drafted lesson: the Reference pins `vitest@5.1.0` (`library-facts-from-the-pinned-version`); `increment` is called by a lambda (`callback-is-a-lambda`); "Muted" has a test of its own and the exercise is two tests (`case-reads-whole`); `Mute`'s toggle is tested alone (`rule-tested-once-at-its-lowest-unit`); components and messages are exported and each has a neighbour (`one-concept-one-form`); 162 and 165 are decided by rules; the table of where a value lives is true for this page; the exercise says where its condition goes; STEP 3 explains `Atom.update` and why `AtomRegistry.layer` is no second registry; STEP 5 and STEP 6 say exactly what breaks. Declined: none.
- `[N:ai]` Built as `L16.2` (an `implementer`, `opus medium`) from the `shaper`'s draft, byte for
  byte, and corrected as `L16.3` on its Intent, Rules and Hunt passes: 12 findings fixed, none
  declined, none left to the owner. One run of the workflow `effect-ui-build-lesson`: 5 agents,
  723,623 tokens; the machine slept for about an hour of its 5,083 seconds. Where the lesson now
  differs from the Shape above:
  - The exercise's first pasted test ends by expecting the button "Go online": the answer that
    keeps the online state twice, in the Model for the label and in an Atom for the feed, passed
    the old test and now fails "counts no message while the user is offline".
  - The mute's ⚡ stands in STEP 1 beside `Mute`, not in STEP 4: a mute runs the views of
    `InboxStatus` and `MuteButton`, never that of `Inbox` (seen by the fix pass, by a log a view).
  - STEP 3 says that `Effect.delay` waits first, and that `forkScoped` stops the feed when the
    Layer closes, which no test sees: with `forkChild` or `forkDetach` all 6 pass.
  - A ⚠️ on `.class('inbox')`, which no test sees; STEP 4's ⚠️ adds that the devtools' time travel
    does not take the count back.
  - STEP 2 cites `reactivity/AtomRegistry.ts › canBeRemoved`.
  - "goes on counting …" sets the mute in what the case holds; the check before the act is gone.
- `[N:ai]` The budget: 370 lines against 400.
- `[N:ai]` Seen by the session: `make check` in the lab's tree at `L16.4`, exit 0, 676 unit tests
  in 102 files and 127 e2e; `bun --bun vitest run --project unit apps/ui-learning/l16-atoms`, 6
  passed. The page was seen by the agents in headless Chrome, not by the session; Safari, Firefox
  and a screen reader were not run. Three lines no test sees: `forkScoped`, `.class('inbox')` and
  the text of `name: 'Unread'`, which only the devtools show.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/l16-atoms/`: `inbox.ts`, a count of unread messages that a feed outside the
  tree writes and a mute the tree shares, read as STEP 1 to 5, its CSS, 6 tests and its workbench
  cases.
- The answer: state the tree owns is a provider's (`shares`), state that code outside the tree
  writes is an Atom a component reads by `UiAtom.share`; the registry is a Layer given at the
  mount, and an Atom nobody reads is forgotten unless it is kept alive.
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l16-atoms` (6 passed), and
  `make ui-learning-dev`, then `/l16-atoms` and `/__workbench/`.

## L17 — Routes

Learn step. Question: who owns the URL?

Reference: the example app `routing`, in a copy outside the repository. From this worktree's root:

```sh
mkdir -p ~/effect-ui-examples
cp -R repos/effect/examples/ui/routing repos/effect/examples/ui/tsconfig.base.json ~/effect-ui-examples/
cd ~/effect-ui-examples/routing
sed -i '' 's/"workspace:[^"]*"/"4.2.1"/' package.json
bun install && bun add -d @effect/platform-node@4.2.1 vitest@5.1.0
bun --bun vitest run     # 3 passed, after warnings about a missing tsconfig
bun --bun vite           # People, type "ma", Enter: the address ends in ?searchText=ma, one result
```

Read `src/routes.ts`, `src/App.ts` and `src/main.ts` in it. Read next, under `repos/effect/ai-docs/src/90_ui/`: `08_routing/10_routing.ts`, `02_composition/60_code-splitting.ts`, `05_state/70_history-restore.ts`.

Budget: reference (203 lines, three files) + 750 lines of ours, comments counted. The draft that ran is 640 lines (components and routes 380, tests 167, CSS 73, cases 20) and 44 lines of the app. A tenth is added.

### Shape

Drafted by the `shaper` in a temp copy at 4.2.1 and revised on its Rules and Design passes: type-checked, linted, formatted, tested, each 🧪 made and undone, the page driven in headless Chrome. Built before the owner settles it, on his word to build ahead. Each line that waits for him names the pick the build takes meanwhile.

Already there:

- The app, `/<folder>` for each lesson, the workbench (L1); a Layer given at the mount (L16); a Subscription (L15); an `AsyncResult` (L12); a fragment, `h.form` and `key` (L10); `Match.valueTags` (L2).
- `ChatId`, the closed set of the lessons' chats: `apps/ui-learning/api/chat.model.ts:4`. The routes read it, and define none of their own.
- `LessonTable.pick` already reads the first part of the path alone, with its test "the same lesson below its folder". So `/l17-routes/chats/c1` opens this lesson with no change there.
- `apps/web` has a one-route union, a mount by `Router.props` and a `BrowserRouter`: `apps/web/app/web-route.ts:4`, `apps/web/app/main.ts:15`. No route there has a param or a search, and nothing follows a change of route.

Decisions:

1. **The search departs from `behaviour-only-as-asked` (strict).** Fit's line and `research/lessons.md` name a list, a chat page, a lazy page, a title and what Back restores, and no search. The build keeps it (Assumed 171). Cost: about 80 lines, tests counted, and the exercise stands on it.
2. `comment-says-why` is bent as in L1; its end is Fit's `[Q:ai] 3`.
3. First of its kind: a route with params and a search, `Router.subscription`, `Component.lazy`, `head`. No data model, deployed contract or case never deferred.
4. The Router owns the address. The root keeps the route in its Model and gets each new one as an `effect/ui` message. Whoever wants another address sends the Router a Command.
5. **The app changes in one place.** At `/` the newest lesson would be this one, and its Router cannot read `/`: the page is blank. `main.ts` now turns `/` into the newest lesson's address, and `pick` no longer knows the root (Assumed 174). Both go when L21 puts the site at `/`.
6. **After a reload no draft comes back into the first chat shown.** The Router drops what it saved before the lazy page's code arrives. Reload on a chat, then Back to another one: its draft is there. Reload on the list, or on a chat you came back to, and the draft is gone. With an ordinary import it comes back. STEP 2 says so (Assumed 172).
7. **A save of any of the three `.ts` files reloads the page.** The address and the search stay, the draft on the screen is lost, and for the others the line above holds. A save of the CSS does not reload.
8. The folder is written twice, as the key of `main.ts`'s table and as `chatAppFolder`, which the Router's `base` reads. The table's `satisfies` refuses a difference. One constant as a computed key was tried, and `sort-keys` refuses it in the last place.
9. The lesson needs nothing that an earlier one does not teach. `Command.asNoop`, `withDecodingDefaultKey`, `Router.memory`, `head` and `frames()` are each explained where they first stand.
10. Open: Assumed 170, 173, 174, 176 and 179. Decided against the pick: 171. Decided: 172, 175, 177 and 178.

```text
click on a link ──▶ the Router ──▶ address
                        └──ChangedRoute { route }──▶ Model ──▶ match ──▶ a page
key in the search ──UpdatedTitle──▶ Router.replace ──▶ the Router, and on as above
```

**The app**, `apps/ui-learning/`:

| Unit | What changes | Neighbour |
|---|---|---|
| `lesson-table.util.ts` › `LessonTable.pick` | the root's branch goes: a path with no folder is no lesson | itself |
| `lesson-table.util.ts` › `LessonTable.toLessonPath` | new: the path a URL's path stands for, the root's being the newest lesson's | `pick`, in the same class |
| `__tests__/lesson-table.test.ts` | the row "the newest lesson at the root" moves from `pick` to `describe('LessonTable.toLessonPath')`, with a row for any other path | the table of `pick` |
| `main.ts` | the row `l17-routes`, `satisfies`, and `/` rewritten before the lesson is picked | the row `l16-atoms` |
| `package.json` | the alias `#testing/l17-routes/*` | the alias of `l16-atoms` |
| `styles.css` | two `@import` lines | the line of `l16-atoms` |

**The lesson**, `apps/ui-learning/l17-routes/`:

| Unit | What it holds | Neighbour |
|---|---|---|
| `chat-route.ts` › `chatTitles`, `ChatRoute` | the chats' titles and every address; STEP 1 | `apps/web/app/web-route.ts:4`; params and search, `repos/effect/examples/ui/routing/src/routes.ts:4`; the total table, `apps/ui-learning/l04-view-functions/draft-preview.ts:75` |
| `chat-app.ts` › `ChatPage` | the page whose code is loaded later; STEP 2 | first of its kind, searched: `Component\.lazy` in `apps` and `packages`; the form, `repos/effect/examples/ui/routing/src/App.ts:15` |
| `chat-app.ts` › `ChatAppModel`, `ChatAppMessage`, `ChatAppDef` | the root's parts, the route in its Model; STEP 3 | `apps/ui-learning/l10-big-component/chat-switcher.ts:78` |
| `chat-app.ts` › `findChats`, `ListPage` | the list and its search, a fragment; STEP 4 | `apps/ui-learning/l10-big-component/chat-switcher.ts:143`, `:165` |
| `chat-app.ts` › `ChatApp` | title, first route, later routes, layout; STEP 5 | `apps/ui-learning/l10-big-component/chat-switcher.ts:239`; the Subscription, `apps/ui-learning/l15-subscription/autosaved-draft.ts:119` |
| `chat-app.ts` › `chatAppFolder`, `ChatRouterLayer` | the Router of the page and where its addresses begin; STEP 6 | `apps/web/app/main.ts:18`; a Layer constant given at the mount, `apps/ui-learning/l16-atoms/inbox.ts:114` |
| `chat-page.ts` › `ChatPageModel`, `ChatPageMessage`, `ChatPage` | a chat with its draft; STEP 7 | `apps/ui-learning/l10-big-component/message-editor.ts:22` |
| `chat-app.css`, `chat-page.css` | the page leads, the way back is grey; each file colours its own links | `apps/ui-learning/l12-query/chat-finder.css:7` |
| `__tests__/chat-app.test.ts` | fourteen cases through a Router without a browser | `repos/effect/examples/ui/routing/src/App.play.test.ts:11`, `apps/ui-learning/l12-query/__tests__/chat-finder.test.ts:36` |
| `__tests__/chat-app-loading.test.ts` | one case, the wait for the code | the same |
| `__tests__/testing/chat-app.test-fixture.ts` | the cases `chat` and `list` | `apps/ui-learning/l16-atoms/__tests__/testing/inbox.test-fixture.ts:10` |

```ts
// chat-route.ts
export const chatTitles = {
  c1: 'Models', c2: 'Commands', c3: 'Layers',
} as const satisfies Record<ChatId, string>   // ChatId from #ui-learning/api/chat.model
export const ChatRoute = Route.union({
  Chat: Route.make('/chats/:chatId', { params: { chatId: ChatId } }),
  List: Route.make('/', {
    search: { title: Schema.String.pipe(Schema.withDecodingDefaultKey(Effect.succeed(''))) },
  }),
  NotFound: Route.make('/*'),
})

// chat-app.ts
const ChatPage = Component.lazy('ChatPage', () =>
  import('#ui-learning/l17-routes/chat-page').then((module) => module.ChatPage),
)
export const ChatAppModel = Schema.Struct({ route: ChatRoute })
export const ChatAppMessage = UiSchema.TaggedEnum({
  ChangedRoute: { route: ChatRoute },
  UpdatedTitle: { title: Schema.String },
})
const findChats: (search: string) => Array<{ id; title }>
const ListPage = ChatAppDef.fragment((h, title: string) => …)
export const ChatApp = ChatAppDef.make({ head, init, subscriptions, update, view })
// UpdatedTitle: $.run(Router.replace(ChatRoute, ChatRoute.List({ search: { title } })).pipe(Command.asNoop))
// Chat in the view: ChatPage(h, { fallback, key: params.chatId, props: params })
// fallback: (result) => h.p.children(Match.valueTags(result, { Failure: () => …, Initial: () => … }))
export const chatAppFolder = 'l17-routes'
export const ChatRouterLayer = BrowserRouter.layer({ base: `/${chatAppFolder}`, routes: ChatRoute })

// chat-page.ts: props { chatId: ChatId }
export const ChatPageModel = Schema.Struct({ draft: Schema.String })
export const ChatPageMessage = UiSchema.TaggedEnum({ UpdatedDraft: { text: Schema.String } })

// main.ts
  'l17-routes': BrowserHost.mount(ChatApp, Router.props(ChatRoute), root).pipe(
    Layer.provide(ChatRouterLayer),
  ),
} satisfies Readonly<Record<string, unknown>> & Readonly<Record<typeof chatAppFolder, unknown>>
const path = LessonTable.toLessonPath(lessons, location.pathname)
if (path !== location.pathname) history.replaceState(null, '', path)
const lesson = LessonTable.pick(lessons, path)

// lesson-table.util.ts
static readonly toLessonPath: (lessons: Readonly<Record<string, unknown>>, pathname: string) => string
```

Library constructs, under `repos/effect/packages/effect/src/`: `make` and `union` `ui/Route.ts:462`, `:1024`; `push`, `replace`, `props`, `subscription`, `memory` `ui/Router.ts:396`, `:419`, `:1025`, `:1124`, `:2921`; `layer` `ui/html/BrowserRouter.ts:211`; `lazy` `ui/Component.ts:5986`; `title` `ui/Head.ts:109`; `asNoop` `ui/Command.ts:1667`; `mount` `ui/html/BrowserHost.ts:519`; `valueTags` `Match.ts:481`; `withDecodingDefaultKey` `Schema.ts:6079`; `collect` `Record.ts:363`.

What each added thing is for:

- `chat-route.ts` as a file: both pages print links with `ChatRoute`, and the root imports the pages.
- `NotFound`: without it an address that no route reads leaves the page empty.
- The search: the one value of the lesson that lives in the address. The draft is the one that does not.
- The trim and the lower case in `findChats`: without them "lay", or a space typed first, finds no "Layers". It is L10's search, copied.
- `ChatPage` as a lazy component: Fit asks for a lazy page. It has a draft, so it has something for Back to restore.
- The words for a failed load: without them a chat whose code did not come says "Loading…" for ever.
- `key`: without it the draft goes with the user into the next chat.
- `head`: the title of the tab, the history entry, and what a screen reader hears after a change of page.
- The row of all chats in a chat: another chat one click away, which "an empty draft in another chat" needs.
- `toLessonPath`: `/` still opens the newest lesson.
- `chatAppFolder` and `satisfies`: a folder renamed in one place alone does not compile. Without them the page says "No page has this address." with every check green.

What each step says, beside the code:

| Step | ⚛️ replaces | 🔬 source | ⚠️ trap |
|---|---|---|---|
| 1 `ChatRoute` | `app/chats/[chatId]/page.tsx`, `useParams()`, links written by hand | `ui/Route.ts › union` | ids from a server make any text a `Chat`; the last route `/*` stays; a search field with no default |
| 2 `ChatPage`, lazy | `lazy(…)`, `<Suspense>`, an error boundary | `ui/internal/lazy.ts › make`; some browsers keep a failed load until a reload | one ordinary import puts the code back in the first file; no draft comes back into the first chat after a reload, `ui/Router.ts › forgetRestoring` |
| 3 the Model | `usePathname()`, `useSearchParams()` in any component | none | nobody but `ChangedRoute` writes `route` |
| 4 the list | `useSearchParams()` beside a `useState` and an effect | none | none |
| 5 `make` | `metadata`; a `popstate` listener and a provider; `router.replace(…)`; `layout.tsx` and `<Link>` | `ui/Head.ts › merge`; `ui/Router.ts › subscription`; `ui/html/BrowserRouter.ts › onClick` | `ChatRoute.List({ search })` is the whole search; no test sees the CSS or the words for a failed load |
| 6 the Router | `<BrowserRouter basename>` | none | one for a document; the workbench hears no link |
| 7 `ChatPage` | `useState`, or `sessionStorage` by hand | `ui/Router.ts › leave` | saved under the step of the history, not under the address |

- STEP 5 also says that the focus goes to the top after a change of page (`ui/html/BrowserRouter.ts › resetFocus`).
- STEP 5's ⚡: the address bar gets the latest text once in 200 ms (`ui/html/BrowserRouter.ts › replaceInterval`), while the list follows each letter.
- STEP 7 names the kit's `NavigationLinks`, which marks the link of the open page and gives the row arrow keys. The lesson keeps plain links, as its CSS reads `aria-current`.

The 🧪 lines, each run, with the only tests that failed:

| Change | Fails | On the page |
|---|---|---|
| delete `key: params.chatId` | starts another chat …, brings the draft … | type into Models, open Commands: the draft came along |
| `subscriptions` returns `[]` | starts another chat …, brings the draft …, writes the search … | click "Commands": the address changes, the list stays |
| `Router.push` for `Router.replace` | adds nothing to the history … | type "lay", press Back: it says "la" |
| `restore: false` in `chat-page.ts` | brings the draft … | Back shows an empty box |
| delete `base` | none | "No page has this address." |

In the devtools: a letter is `UpdatedTitle`, the Router's `Replace` started, `ChangedRoute`, `Replace` ended. A followed link or Back is `ChangedRoute`, then `Mounted` for the page that came and `Unmounted` for the one that left.

States: the list, whole or searched, with no chat found an empty list; a chat, loading, there, or "The page could not be loaded."; no such page.

Examples. In `describe('ChatApp')`, by `HtmlPlay` over a `Router.memory` at an address:

- Given the address `/`, `/chats/c1` or `/nope`, when the page opens, then the title is "Chats", "Models" or "No such page".
- Given `/`, when the page opens, then it lists every chat, each a link to its own address.
- Given `/chats/c2`, when the page opens, then it shows Commands and marks its link.
- Given `/chats/c2`, when the page opens, then it links to every chat and to the list.
- Given `/nope` or `/chats/c9`, when the page opens, then it says that no page has this address.
- Given a draft in Models, when the user goes to Commands, then the box there is empty.
- Given a draft in Models and another in Commands, when the user presses Back, then Models has its own again.
- Given `/?title=lay`, or the same in capitals between spaces, when the page opens, then the box has that text and the list has only Layers.
- Given `/`, when the user types "lay", then the address is `/?title=lay` and the list has only Layers.
- Given `/`, when the user types "lay", then the history has no new step.

In a file of its own, also `describe('ChatApp')`, over `ChatAppCases.chat`:

- Given `/chats/c1`, when the page opens, then it says "Loading…" and then shows the chat.

In `describe('LessonTable.toLessonPath')`:

- Given `/`, then the newest lesson's path; given any other path, then that path.

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l17-routes    # 15 passed
make ui-learning-dev                                               # open /l17-routes
```

- `/l17-routes`: type "lay", the address ends in `?title=lay` and one chat is left. Open it, type a draft, click "Commands": the box is empty. Press Back: the draft is there. Press Back again: the search is there.
- `/l17-routes/chats/c9`: "No page has this address."
- `/`: the address becomes `/l17-routes`.
- `/__workbench/ChatApp/chat` and `/list`: the two pages alone. A link there leaves the workbench.

Your change, if `[Q:ai] 1` of L1 is a yes: Enter in the search box opens the first chat found, and Back returns to the search. With no chat found, Enter does nothing. It takes about fifteen lines: an `h.form` around the box, an `effect/ui` message with the title, and its row with `Arr.head(…)` and `Router.push`. Paste these tests at the end of `describe('ChatApp')` in `chat-app.test.ts`:

```ts
it.effect('opens the first chat found by Enter', () =>
  Effect.gen(function* () {
    const router = yield* Router.Router
    const play = yield* playApp

    yield* play.submit(search)

    assert.strictEqual(router.location().url, '/chats/c2')
  }).pipe(Effect.provide(layerChatAppTest('/?title=a'))),
)

it.effect('leads back from a chat opened by Enter to its search', () =>
  Effect.gen(function* () {
    const router = yield* Router.Router
    const play = yield* playApp
    yield* play.submit(search)

    yield* router.back

    yield* play.expect(search).toHaveValue('lay')
  }).pipe(Effect.provide(layerChatAppTest('/?title=lay'))),
)

it.effect('stays on the list when Enter finds no chat', () =>
  Effect.gen(function* () {
    const router = yield* Router.Router
    const play = yield* playApp

    yield* play.submit(search)

    assert.strictEqual(router.location().url, '/?title=zzz')
  }).pipe(Effect.provide(layerChatAppTest('/?title=zzz'))),
)
```

"a" finds Commands and Layers, so the first found is neither the first nor the last of all. All three are red before the change and green on the honest answer. Each wrong answer fails at least one:

| Wrong answer | "opens the first" | "leads back" | "stays on the list" |
|---|---|---|---|
| the form with no handler | red | red | red |
| the first of all the chats, not of those found | red | green | red |
| the last chat found | red | green | green |
| a chat opens only when exactly one is found | red | green | green |
| the first chat whose title starts with the text | red | green | green |
| `$.evolve({ route })` in place of the Router | red | red | green |
| `Router.replace` for `Router.push` | green | red | green |
| Models when none is found | green | green | red |

Assumed, open; strike one to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 170:` Where do the chats' titles come from? (a) Three titles in `chat-route.ts`. (b) The lessons' api, by a query as in L12. Pick: a; the question is the address, and a query would add its own loading and errors to each page. Under both the ids are the api's `ChatId`. Cost: the titles are a copy, as L10's are, though a chat with no title does not compile. `ChatId` is a closed set, so an unknown chat is `NotFound`; with ids from a server the page itself has to say it, which a ⚠️ names.
- `[N:ai] Assumed 173:` Who sets the title? (a) The root, from the route. (b) Each page, under the root's `titleTemplate`. Pick: a: the root knows every title here, and a lazy page would name its tab only once its code is there. Cost: that a page's own `head` wins is said, and not shown.
- `[N:ai] Assumed 174:` What does `/` show while this lesson is the newest? (a) `main.ts` turns `/` into the newest lesson's address, which keeps Fit's Assumed 12. (b) A blank page until L18 lands. (c) This lesson with no `base`, at `/chats/c1`, which `pick` cannot open. Pick: a. Cost: two statements of `main.ts` and one small function, which L21 removes.
- `[N:ai] Assumed 176:` Which change does he write? (a) Enter opens the first chat found. (b) A question before leaving an unsaved draft, by `Router.blocked`. (c) A button on the "no such page" page. Pick: a; he has to choose the Router over the Model, `push` over `replace`, and handle none found. Cost: with the box empty Enter opens Models, which the file says. If he strikes the search (171), it becomes b or c.
- `[N:ai] Assumed 179:` Which links does a chat show? (a) All chats, the open one marked. (b) The other chats. Pick: a. Cost of a: a link to the page he is on. With b the links move up under the pointer, and the second click of a double click opened one more chat (seen on the page).

Assumed, decided by a rule against the pick; his word keeps it or strikes it:

- `[N:ai] Assumed 171:` What does the address hold besides the page? (a) The search, written by `Router.replace` at each letter. (b) The same, written on Enter, as the reference does. (c) Nothing. `behaviour-only-as-asked` (strict) settles c, as nobody asked for a search. Pick of the build: a, against that rule; the example app that `research/lessons.md` cites holds a search in its address, and without one the lesson never shows that a value in the address needs no copy in the Model, nor `replace` against `push`. Cost: about 80 lines, tests counted; one field alone, so `Router.patchSearch` is named and not used. With c the exercise changes too.

Assumed, decided:

- `[N:ai] Assumed 172:` What of the draft that a reload loses? (a) A ⚠️ with the reason. (b) An ordinary import, and no lazy page. (c) The draft saved in the browser's storage. Pick: a: Fit and `research/lessons.md` ask for the lazy page, and `behaviour-only-as-asked` leaves out a save nobody asked for, which L15 teaches. Loading the code at the start, by `ChatPage.preload()`, mended the reload on the list and not the one on a chat. Cost: he sees a draft lost on this page.
- `[N:ai] Assumed 175:` What is the list? (a) A fragment of the root. (b) A component of its own. Pick: a, by `minimal-inside-each-unit`: it has no state, as L10 divides them. Cost: a letter runs the root's view, twelve lines of markup here.
- `[N:ai] Assumed 177:` What do the tests stand on? (a) A `Router.memory` in the test's Layer, with the wait for the code in a file of its own. (b) The workbench's cases alone. Pick: a. `effect-test-is-an-effect` settles the Router: a test reads it from its context, and a case hides its own, so no test could go Back in it. `case-owns-its-environment` settles the file: loaded code is shared by a file's cases. Cost: a test asks the Router to move, as the test host does not follow a link; that a click does is seen on the page alone.
- `[N:ai] Assumed 178:` Are `Router.prefetch`, `Router.blocked`, a layout inside a layout and a `titleTemplate` shown? (a) No. (b) `prefetch`, for a page's code on hover. Pick: a, by `behaviour-only-as-asked`: neither Fit nor `research/lessons.md` names them.

Questions: none of its own.

### Notes

- `[N:ai]` The plan's review, Rules and Design, before the owner reads it. Applied by the `shaper` in this Shape and in the drafted lesson:
  - `ChatId` is the api's, and the lesson's folder is held to the table's key by the type check (`one-source-per-fact`).
  - The words of `fallback` are a total match (`variation-by-a-closed-key-is-a-total-table`).
  - The root's address is a tested function, and the root's row of the test stays (`behaviour-lands-with-its-failing-test`).
  - `ChatArchive` is now `ChatApp`, as "archived" is a chat's setting in L9 (`one-concept-one-form`); the test's Layer is `layerChatAppTest`; the case of the wait stands under `ChatApp`.
  - The ⚠️ on a draft lost after a reload covers the list and the chat you came back to; the 🔬 on a failed load names its limit.
  - The exercise's first test starts from "a", as the last chat found and "exactly one found" passed the old one.
  - The way back is grey, each CSS file colours its own links, `findChats` names the wanted text, and STEP 7 points at `NavigationLinks`.
  - The tags of the `Assumed:` lines are the Rules pass's.
- `[N:ai]` Declined: one constant as a computed key in `main.ts`, the Rules pass's fix for `base`. `bun lint` refuses it in the last place (`sort-keys`), and the last place is what makes a lesson the newest. `satisfies` does the same work.
- `[N:ai]` Built by one `implementer` (`opus high`) as `L17.2`, `/` rewritten to the newest
  lesson's address, and `L17.3`, the lesson, byte for byte the `shaper`'s draft; corrected as
  `L17.4` and `L17.5` on its Intent, Rules and Hunt passes: 11 findings fixed, none declined. One
  run of the workflow `effect-ui-build-lesson`: 5 agents, 812,354 tokens, 1,573 seconds. Where the
  lesson now differs from the Shape above:
  - The exercise's test "leads back from a chat opened by Enter to its search" checks that the
    heading is "Layers" before Back: one line after `yield* play.submit(search)`. With it the
    wrong answer "the first of all the chats, not of those found" is red under that test too,
    where the Shape's table says green. Eight wrong answers were each seen red.
  - New checks, each seen red under the change it guards against: the `href` of Models and of
    Layers, three `listitem`, the title "Commands" at `/chats/c2`, and a row "no lesson at the
    root" for `LessonTable.pick`. The lesson's tests are 16 where the visible check says 15, and
    `chat-app.test.ts` holds 15 cases where the unit table says fourteen.
  - A ⚠️ on `fallback`: a page file that throws as it loads says "The page could not be loaded."
    with a silent console; `Failure: ({ cause }) => Cause.pretty(cause)` shows the reason.
  - STEP 6 says "a second one's page stays empty" of a second Router in one document.
- `[D:ai]` The reason of a failed page load is thrown away in `fallback`. (a) Keep the ⚠️, which
  names the case and a one-line way to read the reason. (b) Log the error where the `import(…)`
  of `Component.lazy` fails: a few more lines and a step the lesson does not teach, not tried. The
  build takes a.
- `[N:ai]` For L21: when the site takes `/`, `toLessonPath`, its `describe`, the two lines of
  `main.ts` that rewrite `/` and their comment go, and the row "no lesson at the root" is looked
  at again.
- `[N:ai]` The budget: 702 lines against 750.
- `[N:ai]` Seen by the session: `make check` in the lab's tree at `L17.6`, exit 0, 768 unit tests
  in 114 files and 127 e2e; `bun --bun vitest run --project unit apps/ui-learning/l17-routes
  apps/ui-learning/__tests__`, 22 passed in 3 files. The page was seen by the agents in headless
  Chrome, not by the session; Safari and Firefox were not run.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/l17-routes/`: `chat-route.ts`, the routes, `chat-app.ts`, the root that
  shows a page by its route, and `chat-page.ts`, a page loaded when it is first opened, read as
  STEP 1 to 6, two CSS files, 16 tests and the workbench cases. `/` now turns into the newest
  lesson's address.
- The answer: the Router owns the address. The root keeps the route in its Model and gets each
  new one as an `effect/ui` message; whoever wants another address sends the Router a Command;
  a search lives in the address, and Back restores a page's Model.
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l17-routes` (16 passed), and
  `make ui-learning-dev`, then `/l17-routes` and `/__workbench/`.

## L18 — Speed

Learn step. Question: what re-renders, and how do I see it?

Reference: the library's example of long lists, copied outside the repository (P2), from this worktree's root:

```sh
mkdir -p ~/effect-ui-examples
cp -R repos/effect/examples/ui/virtual-list ~/effect-ui-examples/virtual-list
cp repos/effect/examples/ui/tsconfig.base.json ~/effect-ui-examples/
cd ~/effect-ui-examples/virtual-list
sed -i '' 's/"workspace:[^"]*"/"4.2.1"/' package.json
bun install
bun --bun vite           # open /?demo=big at the URL it prints, "Jump to the end": "Row 99999"
```

With the browser's inspector open, count the `li`: 14, of 100,000 rows.

Read next: `repos/effect/ai-docs/src/90_ui/04_data/20_stream-queries.ts` with `fixtures/NoteSync.ts` beside it (rows kept for `h.lazy`). Then the first paragraph of `repos/effect/packages/effect/src/ui/Renderer.ts`, and `src/ChatDemo.ts` of the example.

Budget: reference (3 files) + 705 lines of ours, comments counted. The `shaper`'s draft is 641: component 337, log 32, CSS 88, test 157, cases 27; a tenth is added.

### Shape

Drafted by the `shaper` in a temp copy at 4.2.1 and revised on its Rules and Design passes: type-checked, linted, tested, each 🧪 made and undone, the page driven in headless Chrome. Built before the owner settles it, on his word to build ahead. Each `Assumed:` line names the pick the build takes meanwhile.

Already there:

- A child whose equal props stop its view (L3, L4's ⚡); pieces (L4); a headless component drawn by its caller (L6); `UiStruct.evolve` and a child that keeps the draft (L10); a mount (L11); a Layer given to a lesson's mount in `main.ts` (L16).
- L4 promised `h.lazy` "in a later lesson": this is it.

Decisions:

1. One page draws the same 5,000 messages four ways, by the same row, and each row shows when it was built. He types, pins and refreshes under each way and sees what was built again. Fit's proof, "none by a keystroke, all after a copy", is the `lazy` row of two test tables.
2. Two ways to see: the number, for this page alone, and what an app has, `Renderer.slowPhases` in the console and `expectLazyReused()` in a test.
3. Rules this bends or comes near, each with its cost:
   - `comment-says-why` (form), as in every lesson.
   - `callback-is-a-lambda` (form): `h.lazy(HistoryRow, message)` passes a function by its declared name. The library compares that function by `===`, so a lambda defeats `h.lazy` (the first 🧪: three tests fail). By `two-rules-pull-apart` the code stays. Cost: until the rule has an Applicability line for it, code and rule differ; the line is an item for `Later` (Notes).
   - A view that is not pure: `MessageRow` counts in a module's `let built`. Cost: the page's own rule broken on purpose. STEP 2 says it is a probe. The cases share that count, so the suite runs in turn, `{ concurrent: false }`, as `case-owns-its-environment` asks.
   - `.claude/CLAUDE.md` puts Effect's modules first: `VirtualList` is one, so nothing is bent.
4. First of its kind: `h.lazy`, `VirtualList`, a Layer of `slowPhases`. No data model, deployed contract or case never deferred.
5. **A save swaps the code in place** under `plain`, `lazy` and `component`, and reloads the page with the Model kept under `virtual` (each seen). Two things hold this up:
   - `RenderLogLayer` has a file of its own: exported from the lesson's file, it made every save reload (seen in the first draft).
   - `MessageItem` is exported though nothing imports it: without the `export` a save reloads (seen).
6. Open: Assumed 180 and 182 to 189. Decided: 181.

```text
a key ─▶ update ─▶ a new Model ─▶ the view of MessageHistory runs, all of it
                                   └─ and for each of 5,000 rows: build it again, or keep it?

rows built by   a key        a pin        a refresh: one message changed, all of them copies
plain           all          all          all
lazy            none         that one     all: `===` tells a copy from its original
component       none         that one     that one: props are compared by value
virtual         those drawn  those drawn  those drawn, about 15
```

**The lesson**, `apps/ui-learning/l18-speed/`:

| Unit | What it holds | Neighbour |
|---|---|---|
| `message-history.ts` › `MessageRow`, `HistoryRow`, `PlainRows` | one row with its number, a piece for any caller; the same row with this page's pin; the plain list; STEP 2, 3 | `apps/ui-learning/l04-view-functions/draft-preview.ts:52` |
| `message-history.ts` › `LazyRows` | STEP 4 | first of its kind, searched: `h\.lazy` in `apps`, `packages`; its form, `G/04_data/20_stream-queries.ts:97` |
| `message-history.ts` › `MessageItem`, `ComponentRows` | a child a row, with a message and an event of its own; STEP 5 | `apps/ui-learning/l03-children/chat-row.ts:63` |
| `message-history.ts` › `VirtualRows` | the library's list, drawn; STEP 6 | `apps/ui-learning/l06-headless/reply-card.ts:261`, a headless component drawn by its caller |
| `message-history.ts` › `MessageHistory` | the Model, `update`, the page; STEP 1, 7 | `apps/ui-learning/l10-big-component/chat-switcher.ts:239` |
| `render-log.layer.ts` › `RenderLogLayer` | how long views and flushes took, in the console; STEP 8 | `apps/ui-learning/l16-atoms/inbox.ts:114`, a Layer given in `main.ts`; its file, `apps/ui-learning/api/api.layer.ts:27`; the construct is first of its kind, searched: `slowPhases` |
| `message-history.css` | the page, and the box that scrolls | `apps/ui-learning/l10-big-component/chat-switcher.css:1` |
| `__tests__/message-history.test.ts` | 18 tests, in turn | `apps/ui-learning/l10-big-component/__tests__/chat-switcher.test.ts:1`; in turn, `apps/ui-learning/l11-mounts/__tests__/token-chart.test.ts:62` |
| `__tests__/testing/message-history.test-fixture.ts` | `threeMessages`; five cases: `start`, and those three drawn each way | `apps/ui-learning/l10-big-component/__tests__/testing/chat-switcher.test-fixture.ts:1` |

The app gains the alias `#testing/l18-speed/*` in `package.json`, an `@import` in `styles.css`, two imports in `main.ts`, and last in its table `'l18-speed': BrowserHost.mount(MessageHistory, {}, root).pipe(Layer.provide(RenderLogLayer))`.

```ts
// message-history.ts
const Message = Schema.Struct({ id: Schema.String, isPinned: Schema.Boolean, text: Schema.String })
const Drawing = Schema.Literals(['plain', 'lazy', 'component', 'virtual'])

export const MessageHistoryModel = Schema.Struct({
  draft: Schema.String,
  drawing: Drawing,
  messages: Schema.Array(Message),
})
export const MessageHistoryMessage = UiSchema.TaggedEnum({
  ClickedDrawing: { drawing: Drawing },
  ClickedPin: { id: Schema.String },
  ReceivedMessages: { messages: Schema.Array(Message) },
  UpdatedDraft: { text: Schema.String },
})
type H = Html.H<typeof MessageHistoryMessage.Type>

let built = 0
const MessageRow = <M>(h: Html.H<M>, { id, isPinned, text }: Message, onPin: M) => {
  built += 1
  return h.li.key(id)…
}
const HistoryRow = (h: H, message: Message) =>
  MessageRow(h, message, MessageHistoryMessage.ClickedPin({ id: message.id }))

const PlainRows = (h: H, messages: Messages) =>
  h.ul.children(Arr.map(messages, (message) => HistoryRow(h, message)))
const LazyRows = (h: H, messages: Messages) =>
  h.ul.children(Arr.map(messages, (message) => h.lazy(HistoryRow, message)))

export const MessageItemMessage = UiSchema.TaggedEnum({ ClickedPin: {} })
export const MessageItemEvents = UiSchema.TaggedEnum({ RequestedPin: {} })
// MessageItem's view: MessageRow(h, h.props.message, MessageItemMessage.ClickedPin())
// ComponentRows, each row:
MessageItem(h, {
  key: message.id,
  onEmit: { RequestedPin: () => MessageHistoryMessage.ClickedPin({ id: message.id }) },
  props: { message },
})

const VirtualRows = (h: H, messages: Messages) =>
  VirtualList(h, {
    props: { count: messages.length, itemSize: 40, scrollContainer: 'nearest' },
    view: (virtualList) =>
      virtualList.list(h.ul).children(
        Arr.map(virtualList.items, (index) =>
          UndefinedOr.map(messages[index], (message) =>
            virtualList.item({ element: HistoryRow(h, message), index }),
          ),
        ),
      ),
  })

const lists = { component, lazy, plain, virtual } // each word's function, as const satisfies
// Record<Drawing, (h: H, messages: Messages) => View.Content<typeof MessageHistoryMessage.Type>>
// in the view: lists[model.drawing](h, model.messages)

// render-log.layer.ts
export const RenderLogLayer = Renderer.slowPhases({
  flush: 0,
  onSlow: (slow) => console.log(slow),
  view: 0,
})
```

Library constructs, under `repos/effect/packages/effect/src/ui/`, in files the installed package holds byte for byte: `Content` `View.ts:495`, `lazy` `View.ts:2170`, `Lazies` `View.ts:2183`, `sameArgs` `View.ts:2238`; `propsEqual` `internal/equal.ts:15`; `TrackVirtualList` `kit/VirtualList.ts:432`; `slowPhases` `Renderer.ts:677`. `expectLazyReused` is `testing/Scene.ts:414`, in a file that differs elsewhere and holds the same text here.

What each added thing is for:

- `built` and the number: without them a kept row and a rebuilt one look the same on the page and in a test.
- The sentence over the list: a visitor who reads no code learns what the number is.
- `drawing` and its four buttons: the four costs side by side, with no code to change.
- `draft` in this Model: a key has to run the long view, or nothing is shown.
- `ClickedPin`: a change `update` makes, one object new and the others kept.
- `ReceivedMessages` and `buildAnswer`: a change from outside, all copies. The handler makes the answer and `update` takes it, so a test can send an answer of its own.
- `HistoryRow` apart from `MessageRow`: `MessageItem` pins by its own message, so the row takes what a click sends. For `h.lazy` that object is made inside: written in the call it is new each time, and all rows are built (seen: three tests fail).
- `MessageItem`'s own message and event: the form of the four children built before it (Assumed 187).
- `.key(id)`: a row keeps its element when a new message pushes it down.
- `UndefinedOr.map`: the type asks, as `messages[index]` may be missing.
- `scrollContainer: 'nearest'`: the four lists share one box that scrolls.
- `RenderLogLayer`: how he sees it in an app, which has no numbers.

What each step says, beside the code:

| Step | ⚛️ replaces | 🔬 `ui/` source | ⚠️ trap |
|---|---|---|---|
| 1 the Model | none | none | none |
| 2 one row, its number | a counter in a ref, "Highlight updates" | none | a probe: a view reads its arguments and nothing else |
| 3 plain | none | none | none |
| 4 lazy | `useMemo` around an element, in a loop | `View.ts › Lazies`, `› sameArgs` | pass `message.id === openId`, never `openId`; no object written in the call; three values keep the row for a copy too, but many fields want the kept object; two lists that pass the same first argument take the place from each other |
| 5 component | `memo(Row, isDeepEqual)`, no `useCallback` | `internal/equal.ts › propsEqual` | the price, under ⚡: an instance a row |
| 6 virtual | TanStack Virtual | `kit/VirtualList.ts › TrackVirtualList` | the browser's search finds only drawn rows; without `scrollContainer` the box runs empty, and no test sees it |
| 7 `update` | a reducer that keeps what did not change | none | a query's answer is new objects on each refetch, even where nothing changed |
| 8 the log | `<Profiler onRender>` | `Renderer.ts › slowPhases` | a view under 0.1 ms is not logged, so a pin under "component" mostly names no `MessageItem`: `console.count` in the view shows it; the devtools' open panel slows every flush, and its list names no view that ran |

- STEP 7's ⚡ says that a draft in a child of its own costs none of this, and names the page that shows it, `/l10-big-component` (seen: two keys in its editor, the list's fragment did not run).
- STEP 8 gives the milliseconds, medians in headless Chrome on this machine under the dev server:

  | List | Flush of one key | Flush of the click that draws it |
  |---|---|---|
  | plain | 10, some of it to write the numbers (7 without them) | 20 |
  | lazy | 2 | 20 |
  | component | 1 | 40 |
  | virtual | under 1 | 9, in which 5,000 old rows go |

- The closing comment orders the choice, all four buttons in it: plain, a child around what changes often, `lazy`, `component` for a row that needs a state or a `fallback`, `virtual`.

The 🧪 lines, each run, with the tests that failed:

| Change | Fails | On the page |
|---|---|---|
| in `LazyRows`, write the function in the call | "a key builds [] in a lazy list", "a pin builds [ 'Two' ] in a lazy list", "reuses each lazy row while nothing has changed" | "lazy" builds all 5,000 rows on a key |
| in `ClickedPin`, `{ ...message }` for the last `message` | "a pin builds [ 'Two' ] in a lazy list" | the pin is right, and under "lazy" every number changes |

In the devtools: one instance under `plain` and `lazy`, 5,001 under `component`, whose `Mounted` rows push the older entries out of the list. A key is one row, `UpdatedDraft`.

States: one of four ways to draw; a draft or none; a message pinned or not. Loading, empty and error do not exist here.

Examples, under `describe('MessageHistory')`:

- Given three messages drawn one way, when the user types a key, then the rows built are all, none, none, all for plain, lazy, component, virtual. · `HtmlPlay`, four rows
- Given the same, when the user pins "Two", then the rows built are all, "Two", "Two", all. · `HtmlPlay`, four rows
- Given the same, when the user clicks "Refresh", which changes "Three" and copies the rest, then the rows built are all, all, "Three, and more", all. · `HtmlPlay`, four rows
- Given a pinned message, when the user clicks the same button, then the pin is gone and the button still says "Pin". · `HtmlPlay`
- Given a lazy list, when nothing has changed, then a second run of the view builds no row. · `HtmlScene`, `expectLazyReused`
- Given a plain list, when an answer brings a new message on top, then "Two" keeps its element. · `HtmlPlay`, `root.send`
- Given a Model with a draft, then the box shows it. · `HtmlPlay`
- Given the page as it starts, then the box is empty, 5,000 rows are drawn, "plain" is marked and the number is explained. · `HtmlPlay`
- Given the same, when the user clicks "virtual", then fewer than 50 rows are drawn, the first is "Message 5000" and 1 of 5,000, and a padding holds the place of the rest. · `HtmlPlay`; how many are drawn is the library's

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l18-speed    # 18 passed
make ui-learning-dev                                              # open /l18-speed
```

- `/l18-speed`: under each of the four buttons type, pin, "Refresh", and watch the numbers. Then open the browser's console, type a key under "plain" and under "virtual", and scroll "virtual".
- `/__workbench/`: `MessageHistory/start`, `/plain`, `/lazy`, `/component`, `/virtual`.

Your change: a refresh builds only the rows whose message says something new, in a lazy list too. It is the row `ReceivedMessages` of `update`: hand on the old object where the two are equal, by `Schema.toEquivalence(Message)`. Paste this test at the end of `describe`, see it fail, make it pass:

```ts
it.effect('keeps a lazy row whose message comes back unchanged', () =>
  Effect.gen(function* () {
    const { builtSince, play } = yield* openThree('lazy')

    play.root.send({
      _tag: 'ReceivedMessages',
      messages: [
        { id: 'm3', isPinned: false, text: 'Three' },
        { id: 'm2', isPinned: false, text: 'Two, edited' },
        { id: 'm1', isPinned: true, text: 'One' },
        { id: 'm0', isPinned: false, text: 'Zero' },
      ],
    })

    yield* play.expect(Locator.text('Zero')).toExist()
    assert.deepStrictEqual(builtSince(), ['Two, edited', 'One', 'Zero'])
  }).pipe(Effect.provide(TestHost.layer())),
)
```

The honest answer then fails "a refresh builds … in a lazy list", which states the slow way. The lesson tells him to correct that row to `['Three, and more']`. Six wrong answers stay red: comparing the text alone by place, or by id; matching by id alone; comparing the whole list at once; `Arr.zipWith` (it drops the new message); an edit of `buildAnswer`. One other way passes, three values for `h.lazy` in place of the object. The lesson says that no test sees where the change was made, and asks for it in `update`.

Assumed, open; strike one to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 180:` How is a build made visible? (a) A number on the row, counted in the module. (b) The console and the library's check alone. (c) A log line a row. Pick: a; it shows on the page and in a test which rows were built. Cost: a view that is not pure, a test suite that runs in turn, and a part of the plain list's flush that is the number's own writing.
- `[N:ai] Assumed 182:` How many messages? (a) 5,000: the plain key takes most of a frame. (b) 1,000: cheaper, and little to feel or measure. Pick: a. Cost: the page builds 5,000 rows before he does anything, about 24 ms here.
- `[N:ai] Assumed 183:` Does the lesson's refresh keep the equal objects? (a) No: the button shows the cost, a ⚠️ names it, and the fix is his change. (b) Yes, with a 🧪 that breaks it. Pick: a. Cost: the code he reads holds one slow path until he mends it.
- `[N:ai] Assumed 184:` Which change does he write? (a) Keep equal objects on a refresh: one row of `update`. (b) A chosen message, passed to `h.lazy` as a boolean: the Model, a message, the row, four lists. Pick: a. Cost: the boolean trap is only a ⚠️.
- `[N:ai] Assumed 185:` Where does the draft live? (a) In the long component, so a key runs its view. (b) In a child, as L10 has it and as an app should. Pick: a, with a ⚡ that says b is the better home and sends him to L10's page. Cost: the first cure he should reach for is not shown on this page.
- `[N:ai] Assumed 186:` What does `RenderLogLayer` print? (a) Every view and flush the clock can see, budget 0. (b) Only over 16 ms, as an app would: silent for a key under each of the four here. Pick: a. Cost: a noisy console on this page, and no test sees the file.
- `[N:ai] Assumed 187:` What does the row component say to its parent? (a) The parent's own messages, handed up as they are, as `repos/effect/packages/effect/benchmark/ui/rows/entry.ts` does with its events: ten lines fewer, and a type that allows messages it never sends. (b) A message and an event of its own, with a second drawing of the row: against `one-source-per-fact`. (c) A message and an event of its own, the one row taking what a click sends. Pick: c, by `one-concept-one-form`: the children of L3, L6, L8 and L10 each declare their own events. Cost: `HistoryRow` beside `MessageRow`.
- `[N:ai] Assumed 188:` What does the page open with? (a) `plain`, the problem first. (b) `lazy`, the lesson's answer. Pick: a. Cost: a visitor who clicks nothing sees the slow way.
- `[N:ai] Assumed 189:` What scrolls the virtual list? (a) The box all four share, `scrollContainer: 'nearest'`. (b) The part `viewport`, the library's usual form, a box of its own. Pick: a: the four lists differ only in what the lesson is about. Cost: he meets `viewport` only in the Reference.

Assumed, decided:

- `[N:ai] Assumed 181:` One way to draw, or four? (a) Four behind buttons, one row function. (b) `h.lazy` alone, the rest in words. Pick: a, by Fit and its `research/lessons.md`, which gives L18 "rows under `h.lazy`, component boundaries, a kept reference against a copied one, a `VirtualList`". That all four stand on one page is the `shaper`'s, by his "interact in live". Cost: about 60 lines, and a page no app would have.

Questions: none of its own.

### Notes

- `[N:ai]` The plan's review, Rules and Design, before the owner reads it. Applied by the `shaper` in this Shape and in the drafted lesson:
  - Tests: the virtual list's test let an empty list pass; the pin's undo, the word "Pin" and the empty box had none; the suite runs in turn (`case-owns-its-environment`); the exercise's test refuses an answer that compares the text alone.
  - Code: the number of messages is one constant; the row component has its own message and event; `lists` types its rows; the four small cases come from one function.
  - Names: `buildAnswer`, `RenderLogLayer`, `render-log.layer.ts`.
  - Text: "component" stands in the closing order; the log no longer claims to name every view that ran; the values' way round a copy is named; the count after a save starts at 5001, not at 1.

  Declined: none.
- `[N:ai]` For the lab's `Later`: "`callback-is-a-lambda` against `h.lazy(HistoryRow, message)`: the library compares the function by `===`, so a lambda at the call builds every row; the rule needs one Applicability line, 'a function the library compares by identity is passed by its name' — `apps/ui-learning/l18-speed/message-history.ts`, `.claude/rules/effect/functions.md` — open, on the owner's word".
- `[N:ai]` Built by one `implementer` (`opus high`) as `L18.2`, the lesson's code byte for byte
  the `shaper`'s draft, three of its comments corrected by runs, and corrected again as `L18.3` on
  its Intent, Rules and Hunt passes: 8 findings fixed, none declined. One run of the workflow
  `effect-ui-build-lesson`: 5 agents, 947,337 tokens, 2,464 seconds. Where the lesson now differs
  from the Shape above:
  - `Decisions:` 5: without the `export` on `MessageItem` a save reloads only while "component"
    is on (two saves under each of three lists), not at each save.
  - The STEP 8 row: the devtools' open panel was not seen to slow a flush (medians of 15 keys,
    closed then open: plain 10.2 and 10.5 ms, lazy 2.3 and 2.1). The line now says only that the
    devtools' list has no line for a view that ran, and three lines name
    `scene.expectLazyReused()`, as `Decisions:` 2 asks.
  - The STEP 4 row: of two lazy lists with a row function each, the first keeps its rows and only
    the second builds all of its own on every key; they do not "take the place from each other".
  - STEP 6: `itemSize` is the guess until the first rows are measured, then their average is. A
    new ⚠️ names a jump the lesson does not mend: after a tall row, a switch to "virtual" from
    the middle of "plain" went from "Message 2501" to "Message 2846" at three window widths.
  - STEP 7: the exercise's cure is for messages that come to `update`; a query's rows go from the
    cache to the view past `update`, where the three values of STEP 4 or a component keep a row.
  - The 20 ms for "plain" and "lazy" are a click from "virtual"; clicked from each other the two
    take 9 to 16 ms.
- `[D:ai]` STEP 4 does not warn that a lazy row can show old data: a row function that reads
  `h.props` or `h.isRunning` from the `h` it is handed keeps the old value on screen, with no type
  error (the library's own doc of `lazy` says so, and the Intent pass saw it in a probe). No row
  of this lesson does it. (a) A ⚠️ of two lines in STEP 4. (b) Leave it out. The build takes b, as
  the Shape draws no such trap; the fix pass recommends a, as this trap alone shows wrong data.
- `[N:ai]` The budget: 653 lines against 705.
- `[N:ai]` Seen by the session: `make check` in the lab's tree at `L18.4`, exit 0, 786 unit tests
  passed and 16 expected to fail in 116 files, 127 e2e; `bun --bun vitest run --project unit
  apps/ui-learning/l18-speed`, 18 passed. The page and each number of milliseconds were seen by
  the agents in headless Chrome on this machine, not by the session.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/l18-speed/`: `message-history.ts`, one page that draws the same 5,000
  messages four ways (plain, `h.lazy`, a component a row, the kit's `VirtualList`), each row
  showing when it was built, read as STEP 1 to 8; `render-log.layer.ts`, the library's log of
  slow phases; the CSS, 18 tests and the workbench cases.
- The answer: a view runs again on every change of its Model, and what is cheap is what it is
  handed unchanged: `h.lazy` skips a row whose function and arguments are the same objects, a
  component a row keeps the others out of an update, and a virtual list builds only what shows.
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l18-speed` (18 passed), and
  `make ui-learning-dev`, then `/l18-speed` and `/__workbench/`.

## L19 — Server and hydration

Learn step. Question: what is in the first HTML, and what does the browser adopt?

Reference: the example app `domains`, a page rendered by its own server and adopted by the browser. It runs in a copy outside the repository (P2), from this worktree's root:

```sh
mkdir -p ~/effect-ui-examples
cp -R repos/effect/examples/ui/domains ~/effect-ui-examples/domains
cp repos/effect/examples/ui/tsconfig.base.json ~/effect-ui-examples/
cd ~/effect-ui-examples/domains
sed -i '' 's/"workspace:[^"]*"/"4.2.1"/' package.json
bun install && bun add -d @effect/platform-node@4.2.1
bun --bun vite           # open the URL it prints with ?q=effect, then "View Page Source"
```

In the source, find `<script type="application/json" id="state">`: it holds the Model of `/App`, with `"query":"effect"`. An unknown path answers 404. If another `effect/ui` devtools is running, Vite says that port 4774 is in use and the page works without them.

Read next: `repos/effect/ai-docs/src/90_ui/09_server/10_server-rendering.ts`, then `20_hydration.ts` beside it, and `10_testing/90_app.ts` for `ssr`.

Budget: 610 lines of ours, comments counted. The draft that ran has 553: `served-chat.ts` 187, the four server and browser files 107, HTML and CSS 47, tests 179, cases 33.

### Shape

Drafted by one `shaper`, revised by another on its Rules and Design passes, in a temp copy at 4.2.1 over `246bc22eae`: type-checked, linted, tested, each code line deleted in turn, each 🧪 made and undone, the page driven in headless Chrome. The draft is whole and waits for its builder (see the brief). Built before the owner settles it: each open line names the pick the build takes meanwhile.

Already there:

- The lessons' api, client and in-process `HttpClient` (`apps/ui-learning/api/`), queries (L12), a toggle (L1), `Component.provide` (L2, L12).
- The same server parts in the web app: `apps/web/web.layer.ts:8`, `apps/web/server/main.ts:16`, `apps/web/app/main.ts:13`, and a part left to the browser, `apps/web/features/health/health-panel.ts:64`.
- No hydration test, and no DOM in any test. Searched: `happy-dom`, `jsdom`, `ssr(` outside `repos` and `docs`: only `bun.lock` names one.

Decisions:

1. L19 stands on Fit's Assumed 12 c, 13 b, 19 b, 22 a and 23 b, which he has not answered.
2. `comment-says-why` is bent as in L1; its end is Fit's `[Q:ai] 3`.
3. **A new development dependency, `happy-dom` 21.0.4**, in the catalog `tools`: `ssr` needs a DOM. L11's Assumed 115 refused it because a module of `effect` served there; none does here (Assumed 192).
4. **The page is at `/l19-server`, as every lesson is at its folder, but on a server of its own**, with its own target and ports (Assumed 193, 194). So the lesson is not in `main.ts`'s table: under `make ui-learning-dev` the same path is a blank page, and only the console says "No lesson at /l19-server". L21 owes him an entry there that names `make ui-learning-server-dev`.
5. **The `Later` line on `{ server: false }` is settled.** The server runs the child's own view with its query `Initial`. The parent's `fallback` shows only when that view fails. So the "checking…" `fallback` at `apps/web/app/web-page.ts:23` is not what the server normally shows. The guide's `20_hydration.ts` says otherwise; the code holds. What to do with that `fallback` belongs to `web-app`.
6. P4 gains two words and two true docs: `ApiRoutesLayer` is exported, so that the server can answer the browser; `ApiClient.layerSameOrigin` is the browser's client; and "They live in the memory of the page" and "answer inside the page" now name the process, as here both live in the server.
7. **The server holds the api twice**, one copy for its own reads and one for the browser, each with chats of its own. An ask sent to `/chats/c1/messages` is not in the page drawn next. Nothing here writes, so nobody meets it, and a ⚠️ says it. One store for both means opening P4's Layers, which the lesson does not need.
8. Departures from `apps/web`, each for one thing less to read: no `reloadOnServerSave` in `vite.config.ts` (its lack is a ⚠️), no `prerender` export (there is no build), and no log line per response (a failed view still reaches the terminal).
9. First of its kind: the hydration test by `ssr`. No data model, no deployed contract, no case deferred.
10. Not taught, only named: a page per user (`renderToHtml`), streaming (4.2.2's `renderToStream`), a production build.
11. Open: Assumed 190, 193 and 196. Decided: 191, 192, 194, 195, 197, 198 and 199.

```text
server    ServedChat ─▶ GetChat ─400 ms─▶ view ─▶ HTML + state, in one answer
browser   state ─▶ the same Model and chat ─▶ view, over the nodes that are there
          OtherChats ─▶ SearchChats ─▶ the list, which the server never asked for
```

| Next.js | Here |
|---|---|
| an async server component | a line in `queries`; the server waits for its answer |
| `'use client'` | nothing: every component runs on both sides |
| `dynamic(…, { ssr: false })` | `Component.provide(…, { server: false })` |
| the payload in the page's script | the state, one JSON in the page |
| `hydrateRoot(…)` | `HtmlHydrate.hydrate(…)` |

**The lesson**, `apps/ui-learning/l19-server/`:

| Unit | What it holds | Neighbour |
|---|---|---|
| `served-chat.ts` › `ServedChatRoute` | the one route, `/l19-server`; STEP 1 | `apps/web/app/web-route.ts:4` |
| `served-chat.ts` › `GetChat`, `SearchChats` | the two queries; STEP 1 | `apps/ui-learning/l12-query/chat-finder.ts:75`, `:53` |
| `served-chat.ts` › `OtherChats` | the list, left to the browser; STEP 2 | `apps/web/features/health/health-panel.ts:64` |
| `served-chat.ts` › `ServedChat` | the chat and a button that shows its reply; STEP 3, then YOUR CHANGE | `apps/ui-learning/l12-query/chat-finder.ts:137`, `:286` |
| `served-chat.layer.ts` › `ServedChatApp.layer` | the page and the api on one server; STEP 4 | `apps/web/web.layer.ts:8` |
| `server/main.ts` | the entry Vite's plugin loads | `apps/web/server/main.ts:16` |
| `browser/main.ts` | `hydrate`, over the browser's own client; STEP 5 | `apps/web/app/main.ts:13` |
| `index.html`, `vite.config.ts` | the template; the lesson's own Vite | `apps/web/index.html:9`, `apps/web/vite.config.ts:90` |
| `served-chat.css`, `styles.css` | the look; the sheet the page links | `apps/ui-learning/l01-loop/ask-box.css:1`, `apps/ui-learning/styles.css` |
| `__tests__/served-chat.layer.test.ts` | four tests of what the server answers | `apps/web/__tests__/web.layer.test.ts:25` |
| `__tests__/served-chat.test.ts` | seven tests, three of them by `ssr` | first of its kind, searched: `ssr(`, `happy-dom` outside `repos` and `docs`; its form, `repos/effect/ai-docs/src/90_ui/10_testing/90_app.ts:58` |
| `__tests__/testing/served-chat.test-fixture.ts` | `ApiClientTest`; the cases `start` and `unavailable` | `apps/ui-learning/l12-query/__tests__/testing/chat-finder.test-fixture.ts:48` |

**Outside the folder:**

| Unit | Change | Neighbour |
|---|---|---|
| `Makefile` › `ui-learning-server-dev` | runs the lesson on the tree's port base + 6, its devtools on base + 7 | `Makefile:132` |
| `apps/ui-learning/api/api.client.ts` › `ApiClient.layerSameOrigin` | a second static: no address, `HttpClient` open | `layer`, `:10` of the same file |
| `apps/ui-learning/api/api.layer.ts` › `ApiRoutesLayer` | `export` and a doc; the doc of `PageHttpClientLayer` | `PageHttpClientLayer`, `:27` of the same file |
| `apps/ui-learning/api/chat-controller.service.ts` | the doc of `ChatController` | itself, `:64` |
| `apps/ui-learning/vite.config.ts` › `devToolsPort` | `export` | itself |
| `package.json` and `styles.css` of the app | the alias `#testing/l19-server/*`; an `@import`, for the workbench | the line of `l16-atoms` in each |
| `apps/ui-learning/main.ts` | no row; its comment names the other target | itself |
| root `package.json`, `bun.lock` | `happy-dom` | the catalog `tools` |

```ts
// served-chat.ts
export const ServedChatRoute = Route.union({ Chat: Route.make('/l19-server') })
export class GetChat extends UiHttpApi.QueryService<GetChat>()(…) {}
export class SearchChats extends UiHttpApi.QueryService<SearchChats>()(…) {}
export const OtherChats = Component.provide(OtherChatsNoDeps, SearchChats.layer, { server: false })
export const ServedChatMessage = UiSchema.TaggedEnum({ ClickedReply: {} })
export const ServedChatNoDeps = Html.component({
  message: ServedChatMessage,
  model: Schema.Struct({ isReplyOpen: Schema.Boolean }),
  name: 'ServedChat',
  props: Schema.Struct({ route: ServedChatRoute }),
  queries: { chat: { args: () => ({ params: { chatId: 'c1' as const } }), query: GetChat } },
}).make({ init, update, view })
// `ApiClient` stays open: each side gives its own
export const ServedChat = Component.provide(ServedChatNoDeps, GetChat.layer)

// served-chat.layer.ts
export class ServedChatApp {
  static readonly layer = ({ document }: {
    readonly document: (rendered: HtmlServer.Rendered<unknown>) => string
  }) =>
    Layer.merge(
      layerHttp(ServedChat, { document, routes: ServedChatRoute }).pipe(
        Layer.provide(ApiClient.layer),
        Layer.provide(PageHttpClientLayer),
      ),
      ApiRoutesLayer,
    )
}

// api/api.client.ts, beside `layer`
static readonly layerSameOrigin = Layer.effect(this, HttpApiClient.make(Api))

// browser/main.ts
HtmlHydrate.hydrate(
  ServedChat,
  Router.props(ServedChatRoute),
  root,
  JSON.parse(state.textContent) as Renderer.State,
).pipe(
  Layer.provide([
    BrowserRouter.layer({ routes: ServedChatRoute }),
    ApiClient.layerSameOrigin.pipe(Layer.provide(FetchHttpClient.layer)),
  ]),
  Layer.launch,
  Effect.runFork,
)
```

Library constructs, under `node_modules/.bun/effect@4.2.1/node_modules/effect/src/ui/`: `layerHttp` `html/HtmlServerHttp.ts:119`; `plugin` `html/HtmlServerVite.ts:310`; `document` `html/HtmlServer.ts:343`; `hydrate` `html/HtmlHydrate.ts:1024`; `props` and `memory` `Router.ts:1025`, `:2921`; `provide` `Component.ts:5620`; `ssr` `html/testing/Ssr.ts:349`; `title` `Head.ts:109`.

What each added thing is for:

- `ServedChatRoute`: `layerHttp` draws a page only for a path a route names. Any other path is a 404, `/` too.
- `props: { route }`, which no view reads: `layerHttp` takes only a page that has it. Without it the tests are green and the compiler refuses `served-chat.layer.ts`.
- `OtherChats`: without a part left to the browser, a clean load asks for nothing, and the difference between the sides is not seen.
- `isReplyOpen`: the one click that proves the adopted button works. The closed reply shows that the state holds more than the page does.
- `ApiClient` left open: the server reads in its own process, the browser over the network.
- `ApiRoutesLayer` in the server: without it the browser's list fails.
- `ServedChatApp` apart from `server/main.ts`: the entry imports a module only Vite makes, so a test cannot load it.
- `document`, passed in: Vite fills the template on the page, `HtmlServer.document` in the test.
- `unavailable`: the two texts of a failure, tested and shown in the workbench.

What each step says, beside the code:

| Step | ⚛️ replaces | 🔬 `ui/` source | ⚠️ trap |
|---|---|---|---|
| 1 route and queries | `app/page.tsx`, and an `await fetch(…)` in a server component | none | none; a query does not say where it runs. ⚡ an adopted answer is not read again, whatever its `staleTime` |
| 2 `OtherChats` | `dynamic(…, { ssr: false })` | `internal/layerRun.ts › boot` | the server still runs its `init` and `view`, so `window` there fails; the server then draws the parent's `fallback`, or nothing; only the terminal names the error |
| 3 `ServedChat` | `useState(() => Math.random())`, two values | `html/HtmlHydrate.ts › adopt`; `html/internal/markers.ts › open` | the state is readable by anyone; a failure is adopted too; a click before the code runs is lost; `view` has to say the same on both sides |
| 4 the server | `next dev`, with `app/page.tsx` and `app/chats/route.ts` | `internal/runtime.ts › prerender`; `html/HtmlServer.ts › renderToHtml` | nothing is streamed; a save of this file does not reload the page; these Layers serve every request; the browser's api is a second copy |
| 5 the browser | `hydrateRoot(…)` | `internal/hydrateRun.ts › Hydration` | `BrowserHost.mount` compiles too, adopts nothing and draws a second page below |

The 🧪 lines, each run, with every test that failed:

| Change | Fails | On the page |
|---|---|---|
| STEP 2: delete `, { server: false }` | "leaves the list of chats to the browser", "adopts the page that the server drew", "asks in the browser for the list alone" | the list is in the page's source, and the Network tab has no `chats?title=` |
| STEP 3: under the `h1` add `` h.p.children(`${Math.random()}`), `` | "adopts the page that the server drew", "asks in the browser for the list alone", "answers a click on the button that the server drew" | the number is not the one in the source; the console says nothing |
| STEP 4: `{ budget: '300 millis', document, routes: ServedChatRoute }` | "sends the chat in the first HTML", "sends the reply in the state, before anyone asks to see it" | the source says "Loading the chat…", and the Network tab has `chats/c1` |

In the devtools, under *Everything*, a clean load has one `FetchStarted`, for `SearchChats`.

A save of `served-chat.ts` reloads the page and an open reply stays open. That page is built anew: it asks for `/chats/c1` too. The browser's own reload shows the server's answer again. A save of the CSS is applied in place. After a start Vite may reload the page once by itself.

States: the chat loading (only past the server's budget, or in the workbench), read, failed; the list loading, read, failed; the reply open or closed. An empty list does not exist, as the api's three chats are fixed.

Examples:

- Given the server, when a browser asks for `/l19-server`, then the HTML holds the chat's title and ask. · `ServedChatApp.layer` through `HttpRouter.toHttpEffect`
- Given the same, then the reply is in the state and not in the drawn page. · the same seam
- Given the same, then the page says "Loading the chats…" and names no `SearchChats`. · the same seam
- Given the same server, when the browser asks for `/chats?title=`, then it gets the three chats. · the same seam
- Given a page the server drew, when the browser takes it over, then `/ServedChat` is adopted. · `ssr` under happy-dom
- Given the same, then the browser asks for the list alone, and shows it. · `ssr`
- Given the same, when the user clicks the button the server drew, then the reply shows. · `ssr`
- Given the chat, when the user clicks "Show the reply", then the button says "Hide the reply" and is expanded. · `HtmlPlay` over `ServedChatCases.start`
- Given an open reply, when the user clicks again, then it is hidden. · `HtmlPlay` over the same case
- Given no answer yet, then both parts say that they load. · `HtmlPlay` over the same case
- Given an api that is down, then both parts say so as an `alert`. · `HtmlPlay` over `ServedChatCases.unavailable`

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l19-server    # 11 passed
make ui-learning-server-dev                                        # open /l19-server at the URL it prints
```

- "View Page Source": the chat, "Loading the chats…", and the state with the reply nobody opened.
- The Network tab after a reload by hand: `/l19-server` and `chats?title=`, never `chats/c1`.
- Click "Show the reply", or press Tab, Enter and Space.
- `make ui-learning-dev`, then `/__workbench/ServedChat/start` and `/__workbench/ServedChat/unavailable`.

Your change: the browser's tab says "Learning effect/ui", whatever the page shows. Name it after the chat, in the first HTML; while there is no chat to name, it says "Chat". `head` stands beside `view`, is given `{ queries }` among others, and returns `[Head.title('…')]`. Paste the first test into `served-chat.layer.test.ts` and the second into `served-chat.test.ts`:

```ts
it.effect('names the page after its chat, once', () =>
  Effect.gen(function* () {
    const html = yield* get('/l19-server')

    const titles = html.match(/<title.*?<\/title>/g)
    assert.deepStrictEqual(titles, ['<title data-eui>Models</title>'])
  }),
)

it.effect.each(['start', 'unavailable'] as const)('names the page Chat: %s', (name) =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.fromCase(ServedChatCases[name])

    assert.strictEqual(play.root.head().title, 'Chat')
  }).pipe(Effect.provide(TestHost.layer())),
)
```

With `head` alone the first test finds two titles: the page's `index.html` has one of its own. The library marks what `head` wrote with `data-eui`.

Assumed, open; strike one to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 190:` Which client does each side use? (a) The in-process one on both. (b) In-process on the server, `FetchHttpClient` in the browser. Pick: b; with a, no request shows in the Network tab, and that is half of the question. Cost: `ApiRoutesLayer` is exported, `ApiClient` gains a static, and the server holds the api twice (`Decisions:` 7).
- `[N:ai] Assumed 193:` How is it started? (a) `make ui-learning-server-dev`, on the tree's port base + 6 and + 7. (b) `make ui-learning-dev LESSON=l19-server`, on the ports of the other lessons. Pick: a; both run at once. Cost: one more target, two of the tree's ten ports, and a menu of L21 that can only name the target, unless `ui-learning-dev` is also told the other port.
- `[N:ai] Assumed 196:` Which change does he write? (a) The tab's title by `head`. (b) A second route. (c) Moving the list to the server. Pick: a: it shows in the first HTML, and it meets the template. b is L17's subject, c is a 🧪 already. Cost: `head` is taught by the exercise alone.

Assumed, decided:

- `[N:ai] Assumed 191:` How is a part left to the browser? (a) A child with `Component.provide(…, { server: false })`. (b) A `Query.Service` written by hand with `server: false`, which `UiHttpApi.QueryService` does not take: the endpoint's args and errors are then written again. Pick: a, the form `apps/web` has, by `one-concept-one-form`; it also settles the `Later` line. Cost: a second component.
- `[N:ai] Assumed 192:` How is adoption tested? (a) By the library's `ssr`, with `happy-dom`. (b) Only the first HTML, adoption checked by eye. Pick: a, by `behaviour-lands-with-its-failing-test`; the project's instructions allow another package where no module of `effect` serves. Cost: a development dependency, 8 packages installed, against the pick of L11's Assumed 115 (`Decisions:` 3).
- `[N:ai] Assumed 194:` At which path is the page? (a) `/`. (b) `/l19-server`. Pick: b, by Knowledge, "a lesson stays a page of its own at `/<folder>`". Cost: the URL that `make` prints answers "Not found" until he adds the path, as he does for the other lessons.
- `[N:ai] Assumed 195:` One file or several? (a) `served-chat.ts`, `served-chat.layer.ts`, `server/main.ts`, `browser/main.ts`. (b) Fewer, the server's Layer inside its entry. Pick: a, by `layers-are-statics-of-their-service` and `apps/CLAUDE.md`, where a process's assembly is one class in `<app>.layer.ts`; the entry needs a module only Vite makes, so b leaves the server untested. Cost: the steps cross three files.
- `[N:ai] Assumed 197:` Where does the devtools' port come from? (a) `devToolsPort`, exported by the app's `vite.config.ts`. (b) Read again. Pick: a, by `one-source-per-fact`. Cost: the lesson's Vite evaluates the app's whole config for one number.
- `[N:ai] Assumed 198:` Does this Vite get a cache folder of its own? (a) No. (b) A `cacheDir`. Pick: a, by `behaviour-only-as-asked`: both servers ran at once and both pages worked. Cost: each may optimise its dependencies again at a start.
- `[N:ai] Assumed 199:` How much of a server is shown? (a) The dev server and one page. (b) Also a build, a page per user and streaming. Pick: a, by `behaviour-only-as-asked` and the No-go "No decision on what the server renders". Cost: `renderToHtml` is only named, and `renderToStream` waits for 4.2.2.

Questions: none of its own.

### Notes

- `[N:ai]` The plan's review, Rules and Design, before the owner reads it. Applied by the `shaper`: the page at `/l19-server`; the browser's client a static of `ApiClient`; the files named as the project names a process's; a test of the exercise that sees the loading case; the api's second copy named, and two docs of the api made true. Declined: a module of its own for the devtools' port, which its own finding calls speculative.
- `[N:ai]` Held by eye alone, as each is the library's or Vite's behaviour: `mount` in place of `hydrate` (11 tests and the compiler green, two pages on the page), an adopted failure, `window` in a view the server runs, a click before the code, a save of the server's file. No test loads `server/main.ts`, `browser/main.ts`, the CSS or most lines of `index.html`.
- `[N:ai]` Unverified: Safari, Firefox and a screen reader; the Reference clicked through in a browser; `make check` with the new dependency; the target with a `PORT_BASE` read from a tree's `.env`; the lesson beside L14, L17 and L18; what the ⚛️ and ⚡ lines say of Next.js and React Query.
- `[N:ai]` Built by one `implementer` (`opus high`) as `L19.2`, the lessons' api that a server can
  hold, made by hand on the files as L14 left them, and `L19.3`, the lesson, byte for byte the
  `shaper`'s draft; corrected as `L19.4` on its Intent, Rules and Hunt passes: 9 findings fixed,
  none declined. The Shape names no split, and the build made two commits, as L13's and L14's
  did. One run of the workflow `effect-ui-build-lesson`: 5 agents, 978,429 tokens, 2,492 seconds.
  Where the lesson now differs from the Shape above:
  - Assumed 198 goes the other way: the lesson's Vite has a cache folder of its own,
    `cacheDir: '../node_modules/.vite-l19-server'`. With the shared folder and the lesson's
    server started second, the workbench said `Case "ServedChat/start" not found` in 2 of 6 runs,
    with its own folder in 0 of 12 (the Hunt pass and the fix pass, over CDP). Vite's own reload
    then comes "the first time it starts" alone.
  - Assumed 192 and `Decisions:` 3: `happy-dom` adds 5 packages to `bun.lock` (happy-dom,
    buffer-image-size, entities 7, whatwg-mimetype and its types), read from the lockfile's diff,
    not 8 installed.
  - STEP 3's trap also says that the server answers 200 and logs nothing for a query's typed
    failure, that `status` of `layerHttp` can say another, and that `rendered.failures` lists
    what threw (shown by a 503 `HttpClient` in the server's Layer).
  - STEP 5's 🔬 cites `internal/hydrateRun.ts › serves`, where the step table says `› Hydration`.
  - STEP 1's ⚛️ says that, unlike a server component, this file goes to the browser too.
  - "asks in the browser for the list alone" compares the text of each `ul li`.
  - The docs of `ChatController` and `ShareController` say that in a server a restart starts the
    chats again, and under Vite a save of a file the server runs.
- `[N:ai]` The dependency waits for the owner's word (`Decisions:` 3); the build and the merge
  carry it meanwhile, and `L19.3`'s body says so.
- `[N:ai]` No test loads `server/main.ts`, `browser/main.ts`, `ApiClient.layerSameOrigin` or the
  CSS; no test sees the `section` tag or the value of `staleTime`. Each was seen on the page
  alone, by the agents.
- `[N:ai]` The budget: 566 lines against 610.
- `[N:ai]` Seen by the session: `make check` in the lab's tree at `L19.5`, after `bun install`,
  exit 0, 797 unit tests passed and 16 expected to fail in 118 files, 127 e2e; `bun --bun vitest
  run --project unit apps/ui-learning/l19-server apps/ui-learning/api`, 44 passed in 11 files.
  `make ui-learning-server-dev` and its page were seen by the agents, on free ports in a temp
  copy, not by the session and not with a tree's own `.env`; Safari and Firefox were not run.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/l19-server/`: `served-chat.ts`, a page a server renders and the browser
  adopts, read as STEP 1 to 5 across `served-chat.layer.ts`, `server/main.ts` and
  `browser/main.ts`, with a Vite config of its own, 11 tests and the workbench cases. The api
  gains `ApiRoutesLayer` as an export and `ApiClient.layerSameOrigin`.
- The answer: the first HTML holds the page as the server's queries left it, with the Model in a
  `<script type="application/json">`; the browser adopts that markup and state and fetches only
  what a child marked `{ server: false }` left for it.
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l19-server` (11 passed), and
  `make ui-learning-server-dev`, then `/l19-server` at the address it prints, and "View Page
  Source".

## L20 — A slice of his own

Learn step. Question: can he write a slice without a guide?

Reference: the library's own small app, with a list, a page a note and an editor that saves. Its whole-app test swaps only `HttpClient`, as this lesson's tests do. **He reads it once his own is green, not before.** The app and the test are the guide's files, with a `package.json` made from `counter`'s. Run it outside the repository (P2), from this worktree's root:

```sh
EX=~/effect-ui-examples
mkdir -p $EX/notes-app/src/app
G=repos/effect/ai-docs/src/90_ui
cp repos/effect/examples/ui/counter/package.json $EX/notes-app/
cp -R $G/fixtures $EX/notes-app/src/
cp -R $G/10_testing/fixtures $EX/notes-app/src/app/
cp $G/10_testing/90_app.ts $EX/notes-app/src/app/App.test.ts
cd $EX/notes-app
sed -i '' 's/"workspace:[^"]*"/"4.2.1"/; s|"type": "module",|"type": "module", "imports": { "#*": "./src/fixtures/*.ts" },|' package.json
bun install && bun add -d @effect/platform-node@4.2.1 vitest@5.1.0 happy-dom@21.0.4
bunx --bun vitest run    # 2 passed
```

Read next: `src/fixtures/App.ts`, `src/fixtures/pages/notes/NotePage.ts`, `src/app/App.test.ts`. Then `repos/effect/ai-docs/src/90_ui/02_composition/70_project-structure.ts`, on where the files of a larger slice go.

Budget: 510 lines given, comments counted. The draft that ran is 465: brief and empty component 148, tests 264, cases 46, CSS 7. His own lines have no budget. The four working answers are 196 to 202 lines each, without comments or CSS.

### Shape

Drafted by one `shaper`, revised by another on its Rules and Design passes, in a temp copy of the tree at `246bc22eae` (L1 to L13, L15 and L16 merged): type-checked, linted, formatted and tested. The tests were proven against four working answers and 24 wrong ones, and the page was driven in headless Chrome. Built before the owner settles it, on his word to build ahead: each line that waits for him names the pick the build takes meanwhile.

Already there:

- The api with `search`, `get` and `ask`, answered in the page (`apps/ui-learning/api/`, L12 and L13). L20 adds nothing to it.
- Every part of the slice, each in its own lesson: queries, polling and retry (L12), a write with its patch (L13), a reset by key (L3), a bound child (L10), a Layer given at the mount (L16).
- No component that lists chats, opens one and asks in it over the api. L12 reads only, L13 has one fixed chat, and L10's `ChatSwitcher` keeps its chats in its own Model. Searched: `ChatDesk`, `SendAsk`, `GetChat` in `apps/ui-learning`.
- The form of a test expected to fail: `one-change-per-commit` and `.claude/agents/implementer.md:44` name `it.effect.fails`. No test in the tree uses it yet. Searched: `\.fails\(` in `apps`, `packages`, `application`, `kernel`.

Decisions:

1. L20 stands on Fit's unanswered picks: Assumed 10 a, 12 c, 13 b, 15 a, 19 b, 22 a and 23 b.
2. `comment-says-why` is bent as in L1; its end is Fit's `[Q:ai] 3`.
3. **The 16 tests land as `it.effect.fails`** (Assumed 201). A test that must be red cannot stand on a branch whose every commit is green (`one-change-per-commit`, strict). `.fails` keeps the gates green, and turns red the moment he makes the thing work. Cost: until he starts, 16 tests prove only that nothing is written.
4. **The tests know the page and one name, `ChatDesk`** (Assumed 202). They cut at `HttpClient`, so his Model, queries, `effect/ui` messages and number of components are his.
5. **The answer is not committed and not shown** (Assumed 207). It lies in the draft folder, for whoever reviews his code.
6. First of its kind: a lesson that is a brief over an empty component. No data model, deployed contract or case never deferred.
7. The lesson departs from the form in one place: its closing change has no test to paste, he writes those tests too (Assumed 206). The 16 given tests take the pasted test's place.
8. **The empty desk is at `/` too**, as `main.ts` opens the last lesson of the table there. The table is in the order `sort-keys` asks (`bunfig.toml:54`), and L21 draws `/`. Cost: a plain sentence at `/` until then.
9. Against the Intent: Assumed 205. Open: 206, 207, 208, 209. Decided: 200 to 204.

```text
ChatDesk ─── reads ───▶ search ─┐
         ─── polls ───▶ get    ─┼─▶ ApiClient ─▶ HttpClient, given from outside
         ─── asks ────▶ ask    ─┘                 /l20-slice  the page's own api
                                                  a test      the same, or one that fails

one test: delete .fails ─▶ red ─▶ write the least ─▶ green ─▶ look at the page ─▶ the next
```

| What React would use | Where it was taught |
|---|---|
| `useQuery`, `refetch`, `refetchInterval` | `l12-query` |
| `useMutation` with `onMutate` | `l13-write` |
| `key={chatId}` on the open chat | `l03-children`; it is not enough here |
| state that outlives its markup | `l10-big-component` |

**The lesson**, `apps/ui-learning/l20-slice/`:

| Unit | What it holds | Whose | Neighbour |
|---|---|---|---|
| `chat-desk.ts` | the brief, STEP 1 to 6, and an empty `ChatDesk` | given, then his | the empty component: `apps/ui-learning/l16-atoms/inbox.ts:167`; a brief in place of a lesson: first of its kind, searched: `Nothing here yet`, `\.fails\(` |
| `chat-desk.css` | `.chat-desk`, one rule and what the page should rank | given, then his | `apps/ui-learning/l12-query/chat-finder.css:1` |
| `__tests__/chat-desk.test.ts` | 16 tests in six groups, `// STEP 1` to `// STEP 6` | given; he deletes each `.fails` and adds the tests of his change | `apps/ui-learning/l12-query/__tests__/chat-finder.test.ts:1` |
| `__tests__/testing/chat-desk.test-fixture.ts` › `layerLossyHttpClientTest` | the page's api, but for the first call of a kind, answered 503 | given | `apps/ui-learning/l12-query/chat-finder.ts:266`; its name, `application/core/chat/__tests__/testing/chat-queue.test-fake.ts:24` |
| the same › `ChatDeskCases` | `askLost`, `chatLost`, `listLost`, `live` | given | `apps/ui-learning/l12-query/__tests__/testing/chat-finder.test-fixture.ts:48` |

The app gains:

- the alias `#testing/l20-slice/*` and an `@import`;
- two imports in `main.ts`, and one row, last in the table:
  `'l20-slice': BrowserHost.mount(ChatDesk, {}, root).pipe(Layer.provide(PageHttpClientLayer))`.

```ts
// chat-desk.ts, as given
export const ChatDesk = Html.component({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'ChatDesk',
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.section
      .class('chat-desk')
      .children(h.p.children('Nothing here yet. Open l20-slice/chat-desk.ts.')),
})

// the fixture
const layerLossyHttpClientTest: (
  isLost: (request: HttpClientRequest.HttpClientRequest) => boolean,
) => Layer.Layer<HttpClient.HttpClient>

export const ChatDeskCases: Record<
  'askLost' | 'chatLost' | 'listLost' | 'live',
  Case.Case<typeof ChatDesk>
>

// the test file's one shared setup: a chat picked, and its first read answered or lost
const openedOn: (desk: Case.Case<typeof ChatDesk>, picked: Locator.Locator) => Effect<HtmlPlay…>
```

The contract, all the tests look for, written in the header:

| On the page | How it is found |
|---|---|
| the chats | a list named "Chats", in it a button a chat |
| the open chat | `aria-current="true"` on its button and on nothing else; an `article`, once read, with the title in its one heading |
| an ask, a reply | each the whole text of an element in the article; an ask is sent without the spaces around it |
| a reply to come | "The assistant is replying…", from the click on "Ask" |
| the first load | "Loading the chats…" |
| the box | labelled "Message", with a button "Ask", never disabled: a click on it with a blank text sends nothing, and is no failure |
| a failure | `role="alert"`, only while something has failed; "Try again" after a failed read; an ask not taken is quoted, and "still answering" is said only when the api refused it |

Library constructs:

- `fails`: `@effect/vitest`'s `src/index.ts › Tester`.
- Under `repos/effect/packages/effect/src/ui/`: `testing/Case.ts › Case`, `Input`; `testing/Locator.ts › text`, `attr`, `inside`; `html/testing/HtmlPlay.ts › fromCase`; `internal/commandRun.ts › Runs`.
- `http/HttpClient.ts › transform`.

What each added thing is for (the failures the slice handles are Assumed 209):

- `layerLossyHttpClientTest`: the page's api loses no call, so without it no read ever fails, on the page or in a test.
- The written-out type of `ChatDeskCases`: without it `make typecheck` stops in this given file with TS4023 ("cannot be named") as soon as his query classes are not exported.
- `HttpClient` given in `main.ts` and not in his Layer: closed inside, everything compiles and the four tests of a lost call stay red. STEP 1 warns of it.
- "Nothing here yet…": without it `/l20-slice` is a blank page.

What each step says. A step names the folder that shows its part, no code and no test's name: the test file groups the tests by step.

| Step | Its tests | ⚛️ | ⚡ | ⚠️ |
|---|---|---|---|---|
| 1 the chats | 2 | `useQuery` in the body, `refetch` in the handler | none | leave `HttpClient` open |
| 2 the open chat | 3 | none | none | none |
| 3 the reply | 1 | none | none | none |
| 4 the ask | 3 | `useMutation` with the open chat's key in its callbacks | none | L13 had one constant chat; here the patch must find the ask's own chat |
| 5 the ask that failed | 3 | none | none | none |
| 6 two chats at once | 4 | none, it asks | where the text lives decides what a key draws | none |

STEP 6 is the one thing no lesson shows whole. It asks him, before he writes, whose each value is and how long it lives: the text, the ask on its way, the refusal. The answer comes after it, under THEN BREAK IT, which he reads once every test is green:

- ⚛️ The habit is `key={chatId}` on a component that holds the open chat, its text and its asks. A desk built so passes two of the four and fails "keeps a refusal for when the user comes back to its chat" and "keeps an ask while the user asks in another chat".
- 🔬 `ui/internal/commandRun.ts › Runs`, its `close`: a component that leaves stops its Commands. The ask is lost in silence; only the devtools' *Everything* has the row "… `SendAsk interrupted (unmount)`".

The 🧪 lines, each made on all four working answers but the third, made on one:

| Change | Fails | On the page |
|---|---|---|
| the chat polls no more | "shows the reply once it comes, and then stops asking"; "shows the reply to an ask"; "keeps an ask while the user asks in another chat" | "The assistant is replying…" stays (seen 6 s after an ask) |
| the ask with no patch, only `invalidates` | "shows the ask at once, in the open chat"; "takes back the ask the api refuses, and says which"; "shows no refusal in another chat" | an ask shows almost a second late (854 ms), and so does a chat picked right after it (808 ms) |
| a failed ask shown whatever chat is open | "shows no refusal in another chat" | asked in "Layers", then "Models" picked at once: the refusal stands under "Models" |

Then comes a list of acts no test looks at:

- a double click on "Ask";
- the open chat picked again with a text typed, and a visit to another chat with one;
- an ask that failed in one chat, an ask in another, and back: does the first still say so?
- 300 letters with no space;
- Tab and Enter alone;
- a window 390 px wide.

States:

- **List:** loading, failed, loaded.
- **Chat:** none picked, loading, failed, read, replying, replied.
- **Ask:** none, on its way, taken, refused, lost.

Examples, under `describe('ChatDesk')`, all by `HtmlPlay` over the case named, on the test's clock:

- Given a page just opened, then it says "Loading the chats…", and 400 ms later lists three. · `live`
- Given a list that could not be read, when the user tries again, then it shows. · `listLost`
- Given the list, when "Models" is picked, then it alone is marked and its article shows. · `live`
- Given "Models" open, when "Commands" is picked, then the old article is gone at once. · `live`
- Given a chat that could not be read, when the user tries again, then it shows. · `chatLost`
- Given "Layers" still replying, then the reply comes, and 10 s later no request more. · `live`
- Given "Commands" open, when the user asks, then the ask stands in it at once and the box is empty. · `live`
- Given that ask with spaces around it, then 6 s later the reply to it, trimmed, shows. · `live`
- Given only spaces typed, when the user clicks "Ask", then nothing is replying and nothing failed. · `live`
- Given "Layers" still replying, when the user asks, then 400 ms later the ask is gone and quoted as refused. · `live`, the real 409
- Given a lost ask, then it is quoted, and not as refused. · `askLost`
- Given a failure on the page, when the user asks again, then it goes. · `askLost`
- Given a text typed in "Models", when "Commands" is opened, then its box is empty. · `live`
- Given an ask in "Layers" and "Models" picked at once, then no refusal stands in "Models". · `live`
- Given the same, when the user comes back to "Layers", then the refusal is there. · `live`
- Given an ask in "Commands" and at once another in "Models", then each chat has the reply to its own. · `live`

Visible check, from the tree's root:

```sh
bun --bun vitest run --project unit apps/ui-learning/l20-slice    # 16 expected fail, as given
make typecheck
make ui-learning-dev                                              # open /l20-slice
```

- As given, `/l20-slice` says "Nothing here yet. Open l20-slice/chat-desk.ts."
- One test alone: the same command with `-t 'lists every chat'`.
- Done: 16 passed and no `.fails` left. On the page, ask in "Commands", pick "Models" at once and come back: the ask is there.
- `/__workbench/`: `ChatDesk/askLost`, `chatLost`, `listLost`, `live`.

A save before the desk has a query swaps it in place. After that a save reloads the page. The Model comes back, unless the save changed its fields; then it starts from `init` and the console says so. The api starts over, so his asks are gone.

Your change, the last thing in the file: L13's own change, now with more than one chat. An ask that failed, refused or lost, gives its text back to the box of its own chat, even if the user has left that chat, and never over a text typed there meanwhile. He writes the tests first and sees them fail. None of the four working answers does it already. The `shaper`'s five tests of it are red on all four, green for the honest change on two of them, and red for each of four wrong ones: always over the text, only while its chat is open, a refused ask alone, the box of whatever chat is open. The 16 stay green with the change made.

Assumed, against the Intent; strike it to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 205:` How much help stands in the file?
  - (a) Each step names the folder that shows its part; STEP 6 only asks, and its answer stands after the tests. (b) Only the tests and the contract. (c) A sketch of the Model.
  - Pick: a, by his decision on the form, code "commented step by step with emoji markers". It bends the Intent's "without a guide", which is also this lesson's question. Cost: he has a list of where to look, so what he proves is that he can put known parts together. b suits him if he wants the harder form: delete the six step comments.

Assumed, open; strike one to change it, the build takes the pick meanwhile:

- `[N:ai] Assumed 206:` What closes the lesson?
  - (a) A change whose tests he writes himself. (b) A change with a test to paste, as in the other lessons.
  - Pick: a; Fit's proof of L20 is "his own tests". Cost: nothing checks that his tests are good ones but a review.
- `[N:ai] Assumed 207:` Where is the answer?
  - (a) In no branch; a review reads his code, and the draft folder holds four answers. (b) An `answer/` folder beside the lesson.
  - Pick: a. Cost: the draft folder is under `/private/tmp`, which a reboot or a cleanup can clear, and a review would then prove the tests anew. If he never writes the slice, the lab's PR carries an empty component and 16 expected failures into `main`; the lab's close asks him: write, keep or cut.
- `[N:ai] Assumed 208:` Which change does he write, and so what becomes of the text of a failed ask until then?
  - (a) The failed ask gives its text back to its own chat; until then it is only quoted in the failure. (b) The text typed for a chat is there again when the user comes back to it.
  - Pick: a. The first draft had b, and two of the four working answers, the bound child and the text a chat, did it before he began. Cost: a repeats L13's change with one thing more, the chat; until he makes it, a refused text is typed again; and b is only a question in the list of acts.
- `[N:ai] Assumed 209:` Which failures must the slice handle, when the plan's line names only "the list, a chat and an ask"?
  - (a) Four: a lost list and a lost chat each have "Try again"; a refused ask reads differently from a lost one; a refusal stays in its own chat. (b) The same without the list's "Try again", which L12 does not have either, so `listLost` and one test go. (c) No failure but the refused ask.
  - Pick: a. Without the first, the user cannot ask again for a list or a chat that did not come. Without the second, he is told that the assistant is busy when the call was lost and the api may have the ask. Without the third, "Models" shows a refusal it never had. Cost: seven of the 16 tests, and most of what is hard in the lesson; `behaviour-only-as-asked` wants his word for it.

Assumed, decided:

- `[N:ai] Assumed 200:` How much does he write?
  - (a) The whole slice: list, chat, reply, ask. (b) The ask alone, over a given list and chat.
  - Pick: a, by the size he chose: the size is full (Knowledge, 2026-12-26), and Options gives L20 "as the whole slice" from medium up. Cost: about 200 lines of his, much of it a repeat of L12 and L13.
- `[N:ai] Assumed 201:` Are tests given, and how do tests he must turn green stand on a green branch?
  - (a) Given, as `it.effect.fails`, deleted one by one. (b) Given, as `it.effect.skip`. (c) Given, as a block of 264 lines to paste. (d) None given: he writes them all.
  - Pick: a, the form `one-change-per-commit` names ("each test expected to fail, then its bodies"). The runner tells him when he has done a test he did not aim at; b says nothing. d is closer to Fit's "his own tests", but would teach testing before the slice and give him no check of the hard part. Cost: `.fails` is green for any failure, a crash too, so only a test without it proves something; and the tests that are his own are those of the closing change.
- `[N:ai] Assumed 202:` What may the tests know of his code?
  - (a) The page, and the name `ChatDesk`. (b) The names of his queries and his Model, as L12's and L13's cases do.
  - Pick: a, by `unit-test-doubles-only-its-boundaries` (strict): a query of his is an inner unit. With b the lesson would also dictate the design it asks him for. Cost: he meets the contract's words before he may choose his own.
- `[N:ai] Assumed 203:` Does the open chat live in the URL?
  - (a) No, he keeps it as he likes. (b) Yes, a route a chat, as L17 teaches.
  - Pick: a, by `behaviour-only-as-asked`: the research entry names the list, a chat and an ask. Cost: a browser reload closes the chat, and he does not practise routes here.
- `[N:ai] Assumed 204:` Do L14's shares, L15's autosave or L16's Atoms join the slice?
  - (a) No. (b) One of them.
  - Pick: a, by the same rule and the same entry.

Questions: none of its own.

### Notes

- `[N:ai]` The plan's review, Rules and Design, before the owner reads it. Applied by the `shaper` in this Shape and in the drafted lesson: the last test sends an ask in each of two chats, as an ask that cut the one before passed all 15; "shows a refusal in its own chat alone" is two tests; the contract says that "Ask" is never disabled and that the reply is awaited from the click on; STEP 6 asks and its answer stands after the tests; the steps no longer repeat the tests' names; the closing change is one that no working answer has already made; the failures the slice handles are Assumed 209; the fixture's Layer and the test's helper are named by their rules, and the service is read first; 200, 201 and 203 are decided, and 205 names the line it bends. Declined: none.
- `[N:ai]` Built by one `implementer` (`opus high`) as `L20.2`, the four files byte for byte the
  `shaper`'s draft, and corrected as `L20.3` on its Intent, Rules and Hunt passes: 10 findings
  fixed, one declined with its run, none left to the owner. One run of the workflow
  `effect-ui-build-lesson`: 5 agents, 905,957 tokens, 1,742 seconds. Where the lesson now differs
  from the Shape above:
  - Three tests were too weak, each shown by a wrong desk that passed 16 of 16 before: an ask on
    its way drawn under another chat ("keeps an ask while the user asks in another chat" now
    expects it absent there); a desk that reads the chat for ever ("… and then stops asking" now
    counts every call at `HttpClient`, through `layerCountedHttpClientTest` in the test file);
    "The assistant is replying…" drawn outside the article.
  - The brief's table of what the tests look for no longer claims to be all of it, and has more
    rows; it does not give away what STEP 6 asks.
  - THEN BREAK IT and YOUR CHANGE stand after the component, so the answer to STEP 6 is not right
    above the code he writes.
  - "a save that added a field to the Model" restarts the desk from `init` (seen in headless
    Chrome), where the Shape says "changed its fields"; the second 🧪 says a chat picked right
    after an ask takes twice its usual time (819 ms against 419 ms).
- `[N:ai]` The answers ran against the api as it stands since L14, in a temp copy: each of the
  four honest answers passes 16, `wrong-child-asks` 14, all 23 wrong versions are red, and with
  the review's tests of the closing change `done-e` passes 21. The answers are in the
  scratchpad's `effect-ui-drafts/l20-slice/answers/`, in no branch (Assumed 207).
- `[N:ai]` For the lab's PR: the four `Decision:` lines of `L20.2` stand as one paragraph; the
  PR's description separates them.
- `[N:ai]` The budget: 494 lines against 510.
- `[N:ai]` Seen by the session: `make check` in the lab's tree at `L20.4`, exit 0, 768 unit tests
  passed and 16 expected to fail in 115 files, 127 e2e; `bun --bun vitest run --project unit
  apps/ui-learning/l20-slice`, 16 expected fail. The page and the answers were seen by the
  agents, not by the session. `/` opens this lesson, the table's last, until the site takes `/`.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/l20-slice/`: `chat-desk.ts`, a brief in six steps over an empty component
  `ChatDesk`, its CSS, and 16 tests over the lessons' api that are expected to fail until he
  writes the slice; each one he makes pass loses its `.fails`.
- The answer is his: a desk that lists the chats, opens one, asks in it and shows what the api
  refuses or loses, with his own Model, queries and `effect/ui` messages. The tests know only the
  page and the name `ChatDesk`.
- Run it: `bun --bun vitest run --project unit apps/ui-learning/l20-slice` (16 expected fail
  before he starts), and `make ui-learning-dev`, then `/l20-slice`.

## L21 — The lessons' site

Build step. Visible: `/` under `make ui-learning-dev`: a menu of all the lessons, and a lesson live beside its code and its references.

Budget: 2,470 lines, comments counted: the draft's 2,248 and a tenth. TypeScript 911 (253 of them the course's table), CSS 509, tests and cases 791, 37 in files that stand. The rows of L17 to L20 add 52 and fit in it.

### Shape

Drafted by the `shaper` in a temp copy at 4.2.1, on `25f3d2a943` (L1 to L16 built), and revised on its Rules and Design passes. It was type-checked, linted, tested, and driven in headless Chrome 159 at 390 and 1280 px, by mouse and by keyboard. It also ran with the drafts of L17 to L20 in the tree.

- Draft, wiring diff and the four rows of L17 to L20: the scratchpad's `effect-ui-drafts/site/`
- Pictures: `shots/` in it, taken again

Already there:

- `main.ts` mounts each lesson at `/<folder>`. `LessonTable.pick` already reads only the first part of a path, which is what L17 needs.
- The workbench glob in `vite.config.ts` matches `site/__tests__/testing/` with no change.
- A route union and its mount, with one route: `apps/web/app/web-route.ts:4`, `apps/web/app/main.ts:15`.
- No stream query, kit `Menu` or kit `Tabs` in the project's own code. No screen lists the lessons.

Decisions:

1. **One form clause is departed from.** `absence-spelled-by-its-kind` asks an `Option` for a model's missing value. `Lesson.ownServer` is an absent key, as `PageFolder` reads its presence from the table's literal type. Cost: one more optional key in the app, beside `l08-context/chat-actions.ts:52`. The other findings of the Rules pass are fixed.
2. **Two of Fit's picks move:**
   - **Assumed 12 c** gave `/` to the newest lesson. `/` is now the site, so that branch of `LessonTable.pick` and its test row go.
   - **Assumed 23 b** would bind `ui/screens.md` here. The pages were drawn to it: the question leads, the lesson and code support, the rest is quiet.
3. **How a lesson is shown live, by runs.** In each run the lesson was put in a state, its file saved, and the page read again.

   | Way | A save swapped in place (L1) | A save that reloads (L2) | A save that reloads every page (L16) | What the devtools would list |
   |---|---|---|---|---|
   | Frame, same origin, one entry with the lessons | kept | **lost** | **lost** | the lesson alone |
   | Frame, same origin, own entry | kept | kept | **lost** | the lesson alone |
   | **Frame at `lesson.localhost`, own entry** | kept | kept | kept | the lesson alone |
   | A second mount in the site's page | kept | kept | kept | lesson and site mixed |
   | The lesson as the site's child | kept | kept | not run | paths change, counts in comments become false |

   The state is lost because the devtools keep every Model over a reload in `sessionStorage`, under one key (`repos/effect/packages/effect/src/ui/html/internal/hotOn.ts:22`), and a same-origin frame shares that storage. The last two ways also share the site's URL, focus and CSS with the lesson.
4. **The devtools stand only on a lesson opened alone.** In the frame their open panel covered the whole lesson. The plugin's `overlay` is off, and `main.ts` provides `DevTools.layer()` outside a frame. Cost: the workbench loses its devtools button (Assumed 215).
5. **The code comes from the dev server, not from `?raw`.** With `?raw` in the site, a save of L1 reloaded the page where it had swapped in place (run).
6. **One dependency, already in the catalog:** `@effect/platform-bun`, for the `FileSystem` that reads a lesson's files. `.claude/CLAUDE.md` puts a module of `effect` before Bun's API.
7. **One behaviour nobody named:** a file listed and gone before it is read is left out. An editor that saves by a rename makes that gap. Without it, the page stayed on "The files cannot be read" in 2 of 3 runs of 100 such saves; with it, in none of 6.
8. **Two lessons' CSS change by one line each.** The inputs of L1 and L2 get `min-width: 0`, or both scroll sideways in the frame at 390 px. This closes that line of `Later`.
9. First of their kind here: the stream query, the dev-server middleware, the course's table.
   - Data-model row: `Lesson`, a schema of static text. Nothing is stored.
   - Case never deferred: the middleware answers only for a name of the form `l<nn>-<name>`, so a request can't name another folder or file. A test asks for four others.
10. Open: `[N:ai] Assumed` 210, 212, 214, 215, 217, 218 and 219. Decided: 3 (211, 213, 216). No question.

```
/<folder>  ─▶ index.html ─▶ main.ts ─▶ the lesson alone, with the devtools
any other  ─▶ index.html ─▶ site/main.ts ─▶ Site ─┬─ CourseMenu
                                                  ├─ StartPage
                                                  └─ LessonPage ─┬─ iframe ─▶ lesson.localhost/<folder>
                                                                 └─ GetLessonFiles ─▶ /__lesson-files/<folder>
nvim saves ─▶ Vite's watcher ─'ui-learning:saved'─▶ GetLessonFiles reads again ─▶ the code on the page
```

Rows, all still to build, in `apps/ui-learning/`:

| Unit | What it is for | Neighbour |
|---|---|---|
| `site/course.ts` | the groups and lessons, once: title, question, answer, main file, guide, examples | first of its kind, searched: `questions?:`, `class Course`, `const lessons` |
| `site/lesson-address.ts` | a folder's form, the files' address, the save's name; imports nothing, as Vite's config reads it | first of its kind, searched: `lesson-files`, `__workbench` |
| `site/site-route.ts` | `/`, `/lessons/:folder`, the rest | `apps/web/app/web-route.ts:4` |
| `site/site.ts` | header, page by route, title, previous and next | `l10-big-component/chat-switcher.ts` |
| `site/course-menu.ts` | the menu and its label | `l09-kit/app-kit.ts` (a kit part drawn) |
| `site/start-page.ts`, `site/references.ts` | markup without state | `l04-view-functions/draft-preview.ts` |
| `site/lesson-page.ts` | question, answer, commands, live lesson, code | `l12-query/chat-finder.ts` |
| `site/lesson-files.ts` | `GetLessonFiles`: a lesson's files, read again after a save | `l12-query/chat-finder.ts:75`; the stream form is first of its kind, searched: `StreamService` |
| `site/lesson-files-plugin.ts` | serves the files, tells of a save | `apps/web/vite.config.ts:14` |
| `site/code-text.ts` | quiet colour for comments and strings; the library files a lesson cites | `api/run-state.ts` (a group of statics) |
| `site/main.ts` | the mount | `apps/web/app/main.ts:15` |
| `site/site.css` | the look | `l09-kit/app-kit.css` |
| `index.html` | picks the entry by the path, by `lessonFolder` | itself |
| `main.ts` | `satisfies Record<PageFolder, unknown>`: a lesson that stands only in the table, or only in the mounts, does not compile (both run); the devtools outside a frame | itself |
| `lesson-table.util.ts` | loses the root branch | itself |
| `vite.config.ts`, `package.json`, `styles.css`, `Makefile` | one plugin, `overlay: false`; one alias, one dependency; one import and four tokens; one help line | themselves |
| `l01-loop/ask-box.css`, `l02-command/ask-panel.css` | `min-width: 0` on the input | `l13-write/chat-asks.css:28` |

Signatures:

```ts
// lesson-address.ts
export const lessonFolder = /^l\d\d-[a-z-]+$/
// course.ts: only the lessons that are built
export const Lesson: Schema.Struct<{ answer; examples; folder; guide; main; ownServer?; question; title }>
export const course = [...] as const satisfies ReadonlyArray<Group>
export type PageFolder            // folders of rows with no `ownServer`
class Course { static first; static find(folder); static getNumber(lesson); static getNeighbours(lesson) }
// site-route.ts
export const SiteRoute = Route.union({ Lesson, NotFound, Start })       // ui/Route.ts:1024
// lesson-files.ts
class LessonFilesError { cause; folder }                                // the client's failure is kept
export const Saves = Context.Reference<Stream.Stream<void>>(...)        // a test's seam
class GetLessonFiles extends Query.StreamService<GetLessonFiles>()(...) // ui/Query.ts:1429
// lesson-files-plugin.ts
const readFiles: ({ folder, root }) => Effect<ReadonlyArray<LessonFile>, PlatformError, FileSystem>
// site.ts
Router.subscription(SiteRoute, model, (route) => SiteMessage.ChangedRoute({ route }))  // ui/Router.ts:1124
// course-menu.ts: Menu(h, ...), its parts linkItem, group, groupLabel, and menu.highlighted  // ui/kit/Menu.ts:3704, 3719, 3726
// lesson-page.ts: Tabs(h, { props: { activateOnFocus: true, ... } })   // ui/kit/Tabs.ts:245
export const LessonPage = Component.provide(LessonPageNoDeps, GetLessonFiles.layer)  // ui/Component.ts:5508
// site/main.ts
BrowserHost.mount(Site, props, root)    // ui/html/BrowserHost.ts:519; props from Router.props, ui/Router.ts:1025
BrowserRouter.layer({ routes: SiteRoute })                              // ui/html/BrowserRouter.ts:211
// main.ts
const DevToolsLayer = window.top === window ? DevTools.layer() : Layer.empty
// repos/effect/packages/ui/devtools/src/DevTools.ts:152; `overlay`, src/node/DevToolsVite.ts:69 there
```

Paths in the comments start at `repos/effect/packages/effect/src/`, but the last.

Layout at 1280 px:

```
effect/ui  [6. Behaviour without markup ▾]        ← Holes   Several parts, one unit →
What does Radix become?
▸ Show the answer
Edit nvim …  Test bun …  ┌ reply-card.ts | .css | .test.ts | .test-fixture.ts ┐
Open alone, workbench    │ the file as on disk, scrolls by itself             │
┌ the lesson, live ┐     │                                                    │
│                  │     │                                                    │
└──────────────────┘     └────────────────────────────────────────────────────┘
Read on:  The guide | Example apps | The library, where cited | API pages
```

Layout at 390 px, the same order in one column:

```
effect/ui [6. Behaviour with… ▾]  ← →
What does Radix become?
▸ Show the answer
Edit · Test · Open alone, workbench
[the lesson, live]
[files, the code scrolls sideways]
Read on, one group under another
```

- **Lesson page:** at 1280x800 the commands, the links and the live lesson are all on the first screen, and no line of the 16 main files is cut. At 390x844 the live lesson starts at 351 px.
- **Start page:** a headline, one sentence, "Begin with the loop", then the four groups. Each question is a link with the lesson's title under it. The group's name stands left of its questions at 1280 px and above them at 390 px.
- **Menu:** two columns at 1280 px, one at 390 px. A label says the question of the lesson pointed at:
  - from 1152 px (72rem), beside the menu, level with that lesson;
  - narrower, at the menu's foot;
  - on a touch screen, none.
- **Lesson files:** a tab has the file's path without its tests' folder, so L19's `browser/main.ts` and `server/main.ts` differ.

Tokens added: `--font-code`, `--text-lead`, `--text-question`, `--text-small`.

States, the first and third seen on the page, the second in a test:

- **A lesson with a server of its own (L19):** a third command, "Run make ui-learning-server-dev", and "This lesson has a server of its own, so it is not live here. Run the command above, then open /l19-server at the address it prints."
- **Files loading, or unreadable:** "Reading the files…"; "The files cannot be read. Run make ui-learning-dev, then reload the page."
- **Unknown address:** "No lesson has this address. Pick one from Lessons above."

A lesson not built yet has no row, so the site doesn't list it.

Where L17 to L20 meet this:

- Each adds its row to `site/course.ts` beside its mount. The four rows are in `WIRING.md`, and ran with the lessons' drafts. A test holds each title and question to the first line of the main file's comment.
- L17's own paths, `/l17-routes/…`, go to `main.ts` by `lessonFolder` in `index.html`. In the frame its links and Back work. Its address shows only when it is opened alone.
- L17's draft gives `/` to the newest lesson by `LessonTable.toLessonPath`. With the site, that function goes.

Examples:

- Given the closed menu, when it is opened and the arrows reach lesson 2, then its label says "Where does the await go?". · `HtmlPlay`; its place beside the menu, in Chrome
- Given the open menu, when Escape is pressed, then it closes. · `HtmlPlay`; the focus back on its button, in Chrome
- Given the open menu, when a lesson is picked, then it closes. · `HtmlPlay`
- Given `/lessons/l02-command`, then the title, the marked lesson and both neighbours are its own. · `HtmlPlay` over `Router.memory`
- Given another lesson opened from it, when the user goes back, then lesson 2 shows. · the same
- Given a lesson's page, then the main file is first, its neighbours next, the tests last. · `HtmlPlay`
- Given a picked file that is renamed, then the main file shows. · `HtmlPlay`, `TestClock`
- Given a save, then the page shows the new text. · `HtmlPlay` with `Saves` replaced; the plugin over a real Vite server and a folder of the test's own
- Given text typed in the live lesson, when its file is saved, then the text stays and the code changes. · Chrome, on L1, L2 and L12; the state of L10 and L16 the same
- Given a lesson with a server of its own, then no frame and no link to it. · `HtmlPlay`, on a lesson the test makes
- Given the course's table, then each row passes `Lesson`'s schema, each title, question, guide path and example path exists, and the linked release is the pinned one. · unit test over the files

The visible check:

```sh
bun --bun vitest run --project unit apps/ui-learning
make ui-learning-dev        # open / at the localhost URL it prints
# open Lessons, press the down arrow, read the label, press Enter
# type in the live lesson, then save its main file in nvim: your text stays, the code changes
```

Assumed, open:

- `[N:ai] Assumed 210:` How is a lesson shown live? (a) A frame on an origin of its own. Cost: it needs `localhost`, the only address `make ui-learning-dev` listens on. (b) A same-origin frame. Cost: L16 loses its state on a save. (c) A second mount or a child. Cost: the lessons' own comments become false. Pick: a.
- `[N:ai] Assumed 212:` A router, or a page load for each lesson? (a) The library's router. Cost: 10 lines of routes; L17 teaches it. (b) Page loads. Cost: the site starts again at each lesson. Pick: a.
- `[N:ai] Assumed 214:` Where is the label? (a) Beside the menu, level with the lesson, where the window has the room, else at its foot. Cost: 30 lines of CSS and the browser's anchor positioning, as L6 uses. (b) Always at the foot. Cost: up to 440 px from the lesson. (c) A tooltip over the menu. Cost: it covers other lessons. On a touch screen nothing hovers, and the start page shows every question. Pick: a.
- `[N:ai] Assumed 215:` Where are the devtools? (a) On a lesson opened alone, one link away. Cost: none on the workbench or in the frame. (b) In the frame too. Cost: their open panel covers the lesson, and the site has a second button that lists its own parts. Pick: a.
- `[N:ai] Assumed 217:` Colours in the code? (a) Comments and strings only, 34 lines of ours. Cost: keywords stay black. (b) A highlighter. Cost: a new dependency. Pick: a.
- `[N:ai] Assumed 218:` Is the answer shown? (a) Behind "Show the answer". Cost: one press. (b) Open. Cost: he reads it before he tries. Pick: a.
- `[N:ai] Assumed 219:` Does the site list a lesson that isn't built? (a) No: a row comes with its lesson. Cost: until the last one lands he doesn't see what is still to come. (b) Yes, greyed, "not built yet". Cost: a state, its texts and tests that go once L20 lands. Pick: a.

Assumed, decided:

- `[N:ai] Assumed 211:` Where do a lesson's facts live? In one table, its titles and questions held to the files by a test (`one-source-per-fact`), not in a parser of each file's comment.
- `[N:ai] Assumed 213:` Whose menu? The kit's `Menu`, as `.claude/CLAUDE.md` prefers a module of `effect`. Cost: it opens on lesson 1, not on the current one. Left aside: L6's own, with no typing to find an item; the kit's `NavigationMenu`, a site header's panel of links, which has no arrows inside it and no `highlighted` for the label (read, not run).
- `[N:ai] Assumed 216:` How are the references made? Library files and API pages from what the lesson's code cites; guide and examples listed (`one-source-per-fact`). Links go to GitHub at the pinned tag, the paths to `repos/effect` for nvim.

For `Later`: an outline of a file's STEPs, a copy button on the commands, line numbers, dark colours, search and saved progress, the menu opening on the current lesson.

### Notes
- `[N:ai]` Built by one `implementer` (`opus high`) as `L21.2` to `L21.6` from the `shaper`'s
  draft, on a tree that held lessons 1 to 16; read by four passes (Intent, Rules, Hunt and a
  Design pass over the built screens) and corrected as `L21.7`: 33 findings fixed, 2 declined
  with their evidence. That run of the workflow `effect-ui-build-lesson`: 6 agents, 1,363,576
  tokens, 4,108 seconds. Then joined with lessons 17 to 20 in the site's tree (the workflow
  `effect-ui-site-join`: an `implementer`, `opus high`, a Hunt and a Rules pass, a fix; 4 agents,
  837,358 tokens, 3,304 seconds): `L21.8` merged the lab's branch forward, `L21.9` corrected two
  lessons' comments the site made false, `L21.10` ended the join's 6 findings.
- `[N:ai]` What the review found by runs and the fix mended, each with a test seen red first or
  seen in headless Chrome: Space on a lesson in the menu closed it and opened nothing; a double
  click on "next" went two lessons on (the links now take no pointer for 0.5 s after a step); one
  failed read of the files ended the stream until a reload; a save during the first read was
  lost; an address of a lesson's form with no lesson was an empty page; a string in double
  quotes was cut at its apostrophe; the label left its lesson when the menu scrolled.
- `[N:ai]` Where the site now differs from the Shape above:
  - States: the unreadable files say "The files cannot be read. Check that make ui-learning-dev
    runs: the next save shows them again.", and the page recovers by itself; an unknown address
    has an h1 "No lesson has this address", "Pick one from Lessons above." and a link "Every
    question of the course".
  - `Decisions:` 9: the middleware's test asks for three other paths, each of which fails when
    the folder check is removed, and for an `index.html`, which L19 has.
  - `site/lesson-address.ts` has `getLessonFolder`, the one place that takes the folder from a
    path; `CourseMenu` has a message `ReleasedSpace` and requires the Router's `Push`; strings in
    the code have a colour of their own, `--color-string`; a neighbour's `.ts` stands before
    every `.css` in the tabs.
  - The join: `LessonTable.toLessonPath`, its `describe`, the row "no lesson at the root" and
    L17's rewrite of `/` are gone. L17's folder is the table's key itself, `[chatAppFolder]`,
    first in the table as `sort-keys` asks, under `satisfies Record<PageFolder, unknown>`: so
    L17's `Decisions:` 8 and the declined computed key of its Notes are out of date. The rows of
    L18 and L20 in `site/course.ts` differ from the draft's: L18's guide gains
    `04_data/fixtures/NoteSync.ts` and its answer says a virtual list builds only the rows on
    screen; L20's answer says the tests are expected to fail until he writes the component.
  - `/l19-server` under `make ui-learning-dev` lands on the lesson's page of the site, which
    names its command; a case holds that command to the `Makefile`'s target.
- `[D:ai]` Left to the owner by the site's review, each with the fix pass's recommendation; none
  is made:
  1. "Edit" stands over the live lesson and always names the main file, also with a CSS tab
     picked (`screen-ranks-its-elements`, form). (a) Move the command between the tabs and the
     code, following the picked file: one more parameter of `Code`, a changed layout and test.
     (b) Leave it. Recommended: a.
  2. L12, L13 and L14 send the reader to `apps/ui-learning/api/`, and the site shows none of it.
     (a) A reference group "The lessons' api" with `nvim` paths: a field on `Lesson`. (b) Serve
     those files as tabs: the middleware's folder check, a case never deferred, gets wider. (c)
     Leave it. Recommended: a.
  3. Nothing on the site says which lesson each of its parts shows, and `Query.StreamService`,
     the `Context.Reference` of `Saves` and `Router.subscription` are explained nowhere in it.
     (a) A line at the head of each file and two at each construct, about 20 lines over a budget
     already passed. (b) Leave it, as the Shape has the site's comments say why. Recommended: a.
  4. `site.css`, 532 lines, holds the look of five components. (a) Split it by component. (b)
     Leave one file. Recommended: a, as a move alone.
  5. Whether a lesson has a server of its own is asked in three functions of `lesson-page.ts`
     and once in the CSS. (a) Decide it once in the page. (b) Leave it. No wrong result shown.
  6. Seven lessons have no example app, and the page shows no group for them without saying so.
     (a) A line "No example app shows this". (b) Leave it. Recommended: b.
  7. After "next" by Enter the focus is on the page's body, as the library's Router does after
     a followed link. (a) `autofocus` on the question. (b) Leave it. Recommended: b until a
     screen reader has been tried.
  8. After L17 is used in the frame, Back walks the frame's steps first. (a) Leave it, named in
     Later. (b) L17's Router in the frame writes no history, and Back inside the lesson, which
     it teaches, no longer works there. Recommended: a.
  9. A save of L17's code restarts the frame at `/l17-routes`. (a) Keep that: L17's exercise is
     done with the lesson opened alone, as its comment now says. (b) The site keeps the frame's
     address over a reload: a new behaviour. Recommended: a.
- `[N:ai]` For the lab's PR: `L21.5` lands the lesson page without its CSS and points at a
  `site/main.ts` that `L21.6` brings; one line of `L21.6`'s body is 122 characters wide;
  `L21.7`'s body claims one history entry for Enter and a typed title, where only Space was
  counted; `L21.8`'s body says three rows differ from the draft, where two do.
- `[N:ai]` The conflicts `L21.8` resolved are read by `git show --remerge-diff 63c04db896`:
  `main.ts`, `lesson-table.util.ts`, `vite.config.ts`, `package.json`, `styles.css`.
- `[N:ai]` The budget: 2,476 lines against 2,470 before the join, nothing cut.
- `[N:ai]` Seen by the session: `make check` in the lab's tree on the merged tree of `L21.11`,
  after `bun install`, exit 0, 923 unit tests passed and 16 expected to fail in 125 files, 127
  e2e; `bun --bun vitest run --project unit apps/ui-learning/site`, 129 passed in 7 files; five
  pictures of the built site at 1280 and 390 px (a lesson's page, the unknown address, the menu
  with twenty lessons at both widths, L19's page). Under `make ui-learning-dev` in the lab's
  tree, by `curl`: `/`, `/lessons/l06-headless` and `/l19-server` answer the site's page,
  `/__lesson-files/l20-slice` the lesson's four files, `lesson.localhost` answers 200, and
  `/__lesson-files/api`, a path with an encoded `..` and one with raw dots above the app's root
  answer the site's page, never a file's text. The pages in a browser were seen by the agents
  in headless Chrome; Safari, Firefox, a touch device and a screen reader were not run.

### Output

Proposed, for the owner's word:

- `apps/ui-learning/site/`: the site at `/` under `make ui-learning-dev`, written in `effect/ui`
  with what the lessons teach: a header with a menu of the twenty lessons in four groups, each
  lesson's question beside it on hover and by the arrows; a start page of the questions; a page
  a lesson with the lesson live in a frame, its files as on disk in tabs, the commands to edit
  and test it, and its references in groups (the guide, example apps, the library's files it
  cites, API pages). A save in nvim changes the code on the page and keeps what was typed in the
  live lesson.
- A lesson alone, with the devtools, stays at `/<folder>`. L19 has a server of its own: its page
  names `make ui-learning-server-dev`.
- Run it: `make ui-learning-dev`, then `/` at the `localhost` address it prints (the frame needs
  `localhost`, not `127.0.0.1`); `bun --bun vitest run --project unit apps/ui-learning/site`
  (129 passed).

## L22 — The site's code coloured, the library's source beside it

Build step. Visible: `/lessons/l01-loop` under `make ui-learning-dev`: the code in colour with its line numbers, and below it each sentence that cites the library over the lines it cites.

The owner, in his words:

- "maybe add some highlighter or LSP which will work inside website?", and to the proposal of Shiki: "1. Подсветка. YES."
- On "Read on": "This is very good thing", then "maybe inline or reference to direct code examples/source codes too with some comments on". To the proposal (a card for each cited place: the lesson's own sentence, the library's lines, a link to GitHub, no new text): "ok".
- "ok, let's do without over-engenering. Put everything we can wihtout deep trash code, if something is cheap apply, if it needed a lot of code don't need."

Budget: 950 added lines with comments: the draft's 860 and a tenth. TypeScript 415 (100 go), CSS 126, tests and cases 319. `bun.lock` apart.

### Shape

Drafted by the `shaper` in a temp copy of `0ab1bafa24`. It was type-checked, linted, tested (`bun --bun vitest run --project unit apps/ui-learning`: 419 passed, 16 expected to fail) and driven in headless Chrome at 1280x800 and 390x844.

- Draft: `/private/tmp/claude-501/s/395084001246/scratchpad/effect-ui-drafts/site-L22/`
- Pictures: `/private/tmp/claude-501/s/395084001246/scratchpad/l22/shots/`, `draft-l01-1280.png`, `draft-l01-390.png`, `draft-l07-1280.png`, with every addition in them

Already there:

- The plugin that reads a lesson's folder, `site/lesson-files-plugin.ts:9`, and the query that reads it again after a save, `site/lesson-files.ts:48`.
- The search for the cited files of the library, `site/code-text.ts:24`, and the groups of links, `site/references.ts:26`.
- Shiki on a Vite server in the library's own example: `repos/effect/examples/ui/launch/vite.config.ts`, `src/components/Code.ts` there.
- `CodeText.split` (comments and strings in two colours) goes: Shiki replaces it.

Decisions:

1. **The citations, all read by a run:** 152 in the 20 lessons.

   | Form | Count | What it becomes |
   |---|---|---|
   | `file.ts:<line>` | 17, all in `l01-loop/ask-box.ts` | a card each |
   | `file.ts › name` | 128 | 120 a card, 8 a link as today |
   | `file.ts` | 7 | a link as today |

   No line is wrong, so no lesson's comment changes. The 51 files the cards show equal GitHub's at the tag `effect@4.2.1`.
2. **Lines alone would give cards to one lesson of twenty.** So a name is looked up too, by `findDeclaration`, 10 lines of the plugin. This goes past "those without a line stay links": the `[Q:ai]` below.
3. **One new package, `shiki@4.8.2`,** a dev dependency in the catalog `tools`, imported by the plugin alone. `vite build` of the draft holds no `textmate`, `oniguruma`, `codeToTokens` or theme name; the open page loaded 50 files, none of them Shiki's.
4. **No new address on the dev server.** The browser still asks for a lesson's folder and nothing else. The library's path comes only from the lesson's text, by a pattern that admits no dot, no `%` and no start but `http/`, `reactivity/` or `ui/`. Case never deferred: a test tries raw dots, an encoded slash, an absolute path and another folder of `repos/`. Two loosened patterns were run, and between them each of the four failed.
5. **No cache.** The largest lesson, `l14-form`, takes 37 to 40 ms with its cards, the others 12 to 43 ms. The first request after a start took 290 ms.
6. **All eight additions fit.** New lines of code, net of the lines they replace:

   | Addition | Cap | Measured |
   |---|---|---|
   | 1 line numbers | 15 | 0, a CSS counter |
   | 2 outline of the STEPs | 50 | 33 |
   | 3 the workbench's cases | 80 | 42 |
   | 4 Edit names the picked file | 20 | 5 |
   | 5 copy a command | 30 | 28 (48 added, 20 replaced) |
   | 6 link back from a lesson alone | 20 | 9 |
   | 7 the lessons' api files | 30 | 11 |
   | 8 which lesson teaches what | comments | 9 comment lines |

   The copy button is the closest to its cap, so it is the first to drop.
7. First of their kind here: the excerpt, the `select`, the clipboard Command. Data-model row: `LessonCode`, which the dev server sends and nothing stores.
8. Open: `[Q:ai]` one; `[N:ai] Assumed` 220 to 228.

```
lesson's files ─┬─ colour (Shiki) ───────────────────────────────▶ files
                ├─ buildCitations ─▶ readExcerpt ─┬─ found ──────▶ excerpts ─▶ cards
                │                   repos/effect ─┘  not found ──▶ sources  ─▶ links, as today
                ├─ buildCases, from the fixtures ────────────────▶ cases    ─▶ the select
                └─ buildApiFiles, from the imports ──────────────▶ api      ─▶ paths
all of it ─▶ /__lesson-files/<folder> ─▶ GetLessonFiles ─▶ the page
```

#### What

- Every file of a lesson is coloured by its language: `.ts`, `.css`, `.html`.
- "Read on" ends with "The library's source, where the lesson speaks of it": a sentence, then up to 8 lines for each place it cites, the cited line marked, `ui/View.ts:562` over them as a link to GitHub.
- The eight additions of Decision 6.

Examples:

- Given `const a = 'b' // c` in a lesson, when its files are asked for, then its pieces come in five colours, and a CSS file's in three. · the plugin over a real Vite server and a folder of the test's own
- Given a comment that cites `ui/View.ts:6`, then the excerpt starts at line 4, and at line 4 for `:4`, as the end of a doc is no lead. · the same
- Given `ui/View.ts › make` where a function above holds another `make`, then the file's own one is shown. · the same
- Given a cited file, or a name in it, that is not there, then the citation is a link and the rest of the page stands. · the same
- Given a comment that cites `ui/../../../secret.ts:1`, `ui/..%2F..%2Fsecret.ts:1`, `/tmp/ui/secret.ts:1` or `repos/alchemy/ui/secret.ts:1`, then it is no citation. · unit test of `CodeText`
- Given a sentence over two lines of a comment, or after an empty one, or in a table's cell, then the caption is that sentence alone. · unit test of `CodeText`
- Given two citations in one sentence, then one sentence stands over two excerpts. · `HtmlPlay`
- Given a save, then the new line shows, in colour, and the page is not reloaded. · Chrome, seen on L1; the query's test as today
- Given `STEP 1. The row: one line.` on line 2, then a link "1. The row" leads to `#line-2`. · `HtmlPlay`; the scroll, in Chrome
- Given the case `ChatRow/renaming` picked, then the frame shows it, and "The lesson" brings the lesson back. · `HtmlPlay`; in Chrome all 57 cases opened, and three picks added no step to the history
- Given another file picked, then Edit names it. · `HtmlPlay`
- Given "Copy" pressed, then the button says "Copied"; refused by the browser, it still says "Copy". · Chrome, both seen
- Given a lesson opened alone, then a link leads to its page of the site, and in the frame there is none. · Chrome, both seen
- Given a lesson that imports `#ui-learning/api/chat.http`, then "Read on" names `api/chat.http.ts`. · `HtmlPlay` for the group; no unit test of the search

#### How

Rows, all still to build, in `apps/ui-learning/`:

| Unit | What changes | Neighbour |
|---|---|---|
| `package.json`, root catalog `tools` | `shiki` | `vite`, in the same catalog |
| `site/lesson-files-plugin.ts` | `colour`, `findDeclaration`, `readExcerpt`, `readLesson` | itself, `:9`; `repos/effect/examples/ui/launch/vite.config.ts` |
| `site/code-text.ts` | `buildCitations`, `buildCases`, `buildApiFiles`; `buildSources` takes citations; `split` goes | itself, `:24` |
| `site/lesson-files.ts` | `LessonCode` in place of the list of files | itself, `:8` |
| `site/code-lines.ts`, new | the lines of a `pre`; the steps of a file | `repos/effect/examples/ui/launch/src/components/Code.ts`; in the app first of its kind, searched: `Lines`, `codeToTokens` |
| `site/references.ts` | `Card`, `Caption`, the api's files | itself, `Group`, `:26` |
| `site/lesson-page.ts` | `Outline`, `Cases`, the copied command, the picked file in Edit | itself, `Commands`, `:31`; `h.select` and `clipboard` first of their kind, searched: `h\.select`, `clipboard` |
| `main.ts` | the link back, outside a frame | itself, `DevToolsLayer`, `:74` |
| `site/site.css`, `styles.css` | numbers, cards, outline; `--color-string` goes, nothing reads it | themselves |

What goes from the plugin to the page:

```ts
// lesson-files.ts
const CodeLines = Schema.Array(Schema.Array(Schema.Struct({ color: Schema.String, text: Schema.String })))
export const LessonFile = Schema.Struct({ lines: CodeLines, path: Schema.String })
export const Excerpt = Schema.Struct({ caption: Schema.String, cited: Schema.Number, first: Schema.Number, lines: CodeLines, path: Schema.String })
export const Source = Schema.Struct({ names: Schema.Array(Schema.String), path: Schema.String })
export const LessonCode = Schema.Struct({
  api: Schema.Array(Schema.String),
  cases: Schema.Array(Schema.String),      // '<Component>/<key>'
  excerpts: Schema.Array(Excerpt),
  files: Schema.NonEmptyArray(LessonFile),
  sources: Schema.Array(Source),
})
```

Signatures:

```ts
// lesson-files-plugin.ts
const colour: (text: string, lang: 'css' | 'html' | 'ts') => Effect<CodeLines>
  // codeToTokensBase, node_modules/shiki/dist/bundle-full.d.mts:18
const findDeclaration: (lines: ReadonlyArray<string>, name: string) => Option<number>
const readExcerpt: (library: string, citation: Citation) => Effect<Excerpt, PlatformError | NoSuchElementError, FileSystem>
const readLesson: ({ folder, root }) => Effect<LessonCode, PlatformError, FileSystem>
  // Effect.partition splits what is shown from what stays a link, Effect.ts:584
// code-text.ts
interface Citation { caption: string; line: Option<number>; name: Option<string>; path: string }
static buildCitations(text: string): ReadonlyArray<Citation>
static buildCases(text: string): ReadonlyArray<string>
static buildApiFiles(text: string): ReadonlyArray<string>
static buildSources(citations: ReadonlyArray<Citation>)
// code-lines.ts
export const Lines: <M>(h: Html.H<M>, lines: CodeLines, options?: { anchor?: string; cited?: number })
export const findSteps: (lines: CodeLines) => ReadonlyArray<{ line: number; title: string }>
// references.ts
export const References: <M>(h, lesson, cited: Pick<LessonCode, 'api' | 'excerpts' | 'sources'>)
// lesson-page.ts
LessonPageModel = { caseName: Option<string>, copied: Option<string>, picked: Option<string> }
LessonPageMessage = ClickedCopy | CopiedCommand | PickedCase | PickedFile
const CopyText = Command.make(key, { args: { text } }, ...)   // ui/Command.ts:1267; Component.noop, ui/Component.ts:241
```

`Effect.ts` and `ui/` are under `repos/effect/packages/effect/src/`.

Layout at 1280 px, as in the pictures:

```
Edit nvim … Copy           ┌ ask-box.ts | .css | .test.ts | .test-fixture.ts ┐
Test bun …  Copy           │ 1. The Model  2. The messages  3. The component │
Open alone, workbench      │  1 import { pipe, Schema } from 'effect'        │
Shown [The lesson      ▾]  │  2 import { UiSchema } from 'effect/ui'         │
┌ the lesson, live ┐       │  …                                              │
└──────────────────┘       └─────────────────────────────────────────────────┘
Read on:  The guide | Example apps | The library, links | The lessons' api | API pages
The library's source, where the lesson speaks of it
  sentence                                   sentence
  [ui/UiSchema.ts:220, 6 lines]              [ui/internal/kernel.ts:1097, 8 lines]
```

- **Cards** stand last, open, in two columns, and in one at 390 px. The most is L1 with 17: its page is 3,789 px high at 1280 and 6,659 px at 390. Everything else on the page stands above them.
- **Colours:** Shiki's `github-light-default` as it is, on the site's white. The lowest of its eight contrasts is 5.36:1, and 4.87:1 on the marked line.
- **Outline:** wraps at 1280 px and scrolls sideways at 390. A pick stops the step's line under the header, so the next step can be picked.

States:

- **A file being read:** "Reading the files…", as today. "Read on" shows the guide and the examples meanwhile, and "Shown" holds the lesson alone.
- **Files that cannot be read:** today's sentence; no card, no case.
- **A card whose source is missing** (a file or a name gone after a bump): no card, the link of today.
- **A citation with no line:** its declaration's line if the file has one, else the link.
- **A lesson with a server of its own (L19):** no "Shown", as it has no frame. **A file with no STEP:** no outline.

#### Why

What is lost without each: the colours, the owner's "YES". The cards, the library's code a reader now leaves the page for. Line numbers, the place a comment or an error names. The outline, the way through files of up to 451 lines. The cases, the states (a failed ask, an empty list) that the live lesson reaches only by hand. Edit, the right file for the editor. Copy, one press for a line that breaks in two on the page. The link back, the only way from a lesson alone to its page but the address bar. The api's files, code that lessons 12 to 20 call and their pages do not show. The lines at the head of the site's files, the lesson to read before that file.

- `[Q:ai]` Do places cited by name get cards too? (a) Yes: 137 cards over all 20 lessons, for 10 lines of code. Cost: some show little, as `ui/Component.ts › Headless` shows only type parameters. (b) Only the 17 with a line: L1 alone has cards, the other nineteen stay as today. Recommended: a.
- `[N:ai] Assumed:` 220. Where the cards stand. (a) Last in "Read on", open. (b) Folded under a "Show". Cost: a press for each visit. (c) Under the code, before the guide. Cost: L1's guide starts some 2,500 px lower. Recommended: a.
- `[N:ai] Assumed:` 221. What a card shows. (a) Up to 8 lines, two of them before a cited line, ending at an empty line. (b) The whole declaration. Cost: hundreds of lines for some, and an end to find by parsing. Recommended: a.
- `[N:ai] Assumed:` 222. The theme. (a) `github-light-default` as it is. (b) `github-light`, as the library's example has. Cost: one colour at 3.49:1 to replace. (c) Shiki's CSS variables in the site's own colours. Cost: eight tokens to choose, types and functions in one colour. Recommended: a.
- `[N:ai] Assumed:` 223. The outline's links. (a) `#line-<n>`, by the browser's own scroll. Cost: each pick is a step for Back. (b) A Command that scrolls. Cost: some 15 lines more. Recommended: a.
- `[N:ai] Assumed:` 224. How the cases are found. (a) By their form in the fixture's text, `Case.make(X, { key: … })`. Cost: one written another way is missed; today all 57 are found. (b) From the workbench's modules. Cost: the site imports the lessons, and a save of one reloads it. Recommended: a.
- `[N:ai] Assumed:` 225. How a case is picked. (a) The browser's `select`. (b) The kit's `Select`. Cost: some 30 lines of parts and CSS. Recommended: a.
- `[N:ai] Assumed:` 226. When the browser refuses the clipboard. (a) The button goes on saying "Copy"; a click on the command still selects it. (b) "Couldn't copy". Cost: a message and a state, over the cap. Recommended: a.
- `[N:ai] Assumed:` 227. The link back. (a) Built by hand in `main.ts`, outside the lesson. (b) A component around each lesson. Cost: the devtools and the counts in the comments change. Recommended: a.
- `[N:ai] Assumed:` 228. Which files name a lesson. (a) The nine that use `effect/ui`. (b) All thirteen. Cost: four lines that say "none". Recommended: a.

`Later`, once built:

- The line "The site: an outline of a file's STEPs, a copy button…" keeps: dark colours, search, saved progress, the menu opening on the current lesson.
- The line of the second pass drops the link back from `/<folder>`.
- New: an editor in the page; type hints on the code; tests run from the page; a difference view; the devtools' log beside the lesson; a link that opens a file at a line in the editor (nvim in a terminal needs a bridge); notes for the guide's and the examples' links.

Visible check: `make ui-learning-dev`, then `/lessons/l01-loop` and `/lessons/l12-query`; `bun --bun vitest run --project unit apps/ui-learning/site`.

### Notes
- `[N:ai]` Opened and built in one run on the owner's words above, its Shape not settled by him:
  drafted by a `shaper` (`opus high`) in a temp copy, built by one `implementer` (`opus high`)
  as `L22.2` to `L22.12`, an addition a commit, read by three passes (Intent `opus medium`,
  Rules `opus medium`, Hunt `opus high`) and corrected as `L22.13`: 26 findings fixed, 4
  declined with their reason, 5 put to the owner. That run of the workflow
  `effect-ui-site-code-step`: 6 agents, 1,198,310 tokens, 3,939 seconds. `L22.14`, by an
  `implementer` (`opus low`, 77,820 tokens, 82 seconds), made the four renames the Rules pass
  asked for and the fix pass had put to the owner; the session took them as the rules' own
  answer, no choice of his. `L22.15` merged the build tree's branch here with no conflict.
- `[N:ai]` What the review found by runs and the fix mended, each with a test seen red first:
  - A case never deferred: a symbolic link inside a lesson's folder, or inside the library,
    was followed out of it, in the reader of L21 too. A file is now read only where its real
    path lies in its own folder (`readInside`, `site/lesson-files-plugin.ts`).
  - A cited line past the file's end, line 0 or an empty line drew a false card; it stays a
    link.
  - A type of the same name was shown before its value: the cards of `TaggedEnum`, `Service`
    and `HttpClient` moved to the value (lines 185, 1403 and 170).
  - A cited member (`Definition.fragment`, `VoidElement.class`) showed its owner's type
    parameters; it stays a link.
  - Three captions that were a citation alone (L5 `patchList`, L14 `make`, L19 `adopt`) carry
    the lesson's sentence beside it.
  - A refused second copy left "Copied" on the button; the focus ring of a card's code was cut
    by its frame.
- `[N:ai]` Where the site now differs from the Shape above:
  - 135 cards and 17 links over the 20 lessons, where `Decisions:` 1 counts 137 and 15.
  - The group of links that no card shows is headed "More of the library it cites".
  - Names: `CodeText.buildSteps`, the option `marked` of `Lines`, the query `GetLessonCode`,
    the file `site/lines.ts`.
  - The link back is `LessonBack.add` in `lesson-back.util.ts`, with a test in happy-dom, where
    Assumed 227 builds it by hand in `main.ts`.
  - A piece of code without a colour is a defect, not an empty string; a refused copy keeps
    its cause and is logged; the line counter starts on `.lesson pre`; a step's title in the
    outline ends at a comma too; two lines stand before a cited line, one for a citation of
    line 2.
- `[N:ai]` The eight additions against their caps, in new lines of TypeScript at `L22.12`,
  tests and CSS apart:

  | Addition | Written | Replaced | Cap |
  |---|---|---|---|
  | 1 line numbers, `L22.5` | 1 | 1 | 15 |
  | 2 outline of the STEPs, `L22.6` | 40 | 3 | 50 |
  | 3 the workbench's cases, `L22.7` | 55 | 8 | 80 |
  | 4 Edit names the picked file, `L22.8` | 7 | 4 | 20 |
  | 5 copy a command, `L22.9` | 42 | 16 | 30 |
  | 6 link back from a lesson alone, `L22.10` | 17 | 5 | 20 |
  | 7 the lessons' api files, `L22.11` | 16 | 2 | 30 |
  | 8 which lesson teaches what, `L22.12` | 9 comment lines | 0 | comments |

  All eight are built. The copy button passes its cap as lines written and fits it only net
  of the lines it replaces; the brief's "left out whole" was not applied to it.
- `[N:ai]` The budget: 1,217 lines added and 239 removed in `apps/ui-learning/` and the root
  `package.json` (`git diff --shortstat 0ab1bafa24..6ca93bd86b`, `bun.lock`'s 90 apart),
  against the Shape's 950: 985 at `L22.12`, the rest the fix pass's tests and guards.
- `[N:ai]` L21's `[D:ai]` 1, 2 and 3 are made here on the owner's "if something is cheap
  apply": Edit follows the picked file (`L22.8`), "The lessons' api" names the files a lesson
  imports (`L22.11`), and nine site files name the lesson to read first (`L22.12`). The two
  lines at each construct that `[D:ai]` 3 also names are not written.
- `[D:ai]` Left to the owner, each as built, with the recommendation; none blocks the step:
  1. The copy button is over its cap as lines written (42 against 30). (a) Keep it. (b) Drop
     it, by a hand merge: no addition reverts without a conflict after `L22.13`. Recommended:
     a, as it works and is tested.
  2. Places cited by name have cards, the Shape's `[Q:ai]`, some 10 lines of code. (a) Keep
     them, 118 cards beside the 17 with a line. (b) Only the 17 with a line, all in L1.
     Recommended: a.
  3. Five cards show type parameters alone: `Headless` twice on L6 and once on L7,
     `Definition` on L10, `renderToHtml` on L19. (a) Leave them, as each links to its line.
     (b) Make such a citation a link. (c) Cite the useful line in the lesson, which changes a
     lesson's text. Recommended: a.
  4. Assumed 220 to 226 and 228 stand as built.
- `[N:ai]` For the lab's PR: the body of `L22.2` says three cases of colour were seen red
  where two of three fail, and one of its lines is 75 characters wide; the body of `L22.9`
  says the commit can be dropped alone, where its revert conflicts; the body of `L22.13`
  lists the followed link under `L22.2`, where L21's reader already had it; the body of
  `L22.7` says the list's keys were not seen, and a typed letter was seen to pick a case
  later; `L22.14` carries its agent's own trailer.
- `[N:ai]` Not run by anyone: the list of cases opened by the arrow keys (headless Chrome draws
  no native list); Safari, Firefox, a touch device, a screen reader; a save driven in a browser
  after the fix pass. A card shows the vendored text, which differs from the installed
  `effect` in some files of `src/ui` (a line of Later).
- `[N:ai]` Seen by the session: `make check` in the lab's tree on the merged tree of `L22.15`,
  after `bun install`, exit 0, 979 unit tests passed and 16 expected to fail in 126 files, 127
  e2e in 20 files; `git grep -n shiki` finds one import, in `site/lesson-files-plugin.ts`;
  six of the build's and the fix's pictures (L1's code and its cards, L2's moved cards at 1280
  and 390 px, L12's api group and cards, a lesson alone with its link back). Under `make
  ui-learning-dev` in the owner's tree at `L22.15`, by a script and `curl --path-as-is`: the
  twenty lessons answer 135 excerpts, 17 citations left as links and 57 cases, every piece of
  every file with a colour; L12 names four api files; eleven paths above a lesson's folder
  (raw and encoded dots, `//etc/passwd`, `repos/effect` and `repos/alchemy`, `api`, `site`)
  answer the site's 696-byte page, never a file's text, and a lesson's folder that is not there
  answers 500. The bundle without Shiki, the timings, the contrasts and every act in a browser
  are the agents' reports.

### Output

Proposed, for the owner's word:

- A lesson's page of the site shows its files coloured as an editor does (Shiki, in the dev
  server's plugin; the page loads no highlighter), with line numbers and, over the code, an
  outline of the file's STEPs.
- "Read on" ends with "The library's source, where the lesson speaks of it": each sentence of
  the lesson that cites the library, over up to 8 vendored lines of the place it cites, linked
  to the same line on GitHub at `effect@4.2.1`. 135 cards over the twenty lessons.
- Beside the live lesson: "Shown" puts one of the lesson's workbench cases in the frame; Edit
  names the picked file; each command has a Copy button. "Read on" names the `api/` files a
  lesson imports. A lesson opened alone at `/<folder>` has a link to its page of the site.
- Run it: `make ui-learning-dev`, then `/lessons/l01-loop` and `/lessons/l12-query`;
  `bun --bun vitest run --project unit apps/ui-learning/site`.

## Knowledge

- `[D]` 2026-12-25, the form of a lesson: its code is written for the owner, commented step by
  step with emoji markers, and he runs it, runs its tests and changes it. The owner: "Maybe you
  could write code examples for each with comments which I could easy execte and test and play
  around with reach comments of explaining?" and "I'd better to learn by execution code and
  reading code with emoji to step by step understand and learn full power of effect ui, and how it
  works, and how to use it right to develop as X10 developer." Read by the session, not said by
  him: this answers Fit's `[Q:ai] 1` the other way, an `implementer` writes, as `run` gives a
  learn step; Fit's `Decisions:` 3 goes with it.
- `[D]` 2026-12-25, markup gets lessons of its own, out of `Later`: slots, `UiAtom`, mounts and
  styling the kit. The owner: "This also very important because "markup" is very complext part of
  UI, how write good render/ui components, how to make them reusable and adaptible to context, how
  to struct bit components splitted to sub components as single unit like compount components and
  render patterns of react. and how to style it." Fit's lessons are redrawn for it by the
  `shaper`, the redraw reviewed before he reads it.
- `[D]` 2026-12-25, the lessons style markup with plain CSS and data attributes. The owner, asked
  "Беру обычный CSS?": "ok".
- `[D]` 2026-12-25, the lessons live in a new app. The owner: "where you will put lessons and how
  struct?? maybe inside apps? ui-learning/** something like this?" Read by the session: the app is
  `apps/ui-learning`, option (c) of Fit's Assumed 1, in the practice tree; whether it ever reaches
  `main` is asked and not answered.
- `[D]` 2026-12-25, L1 is built as a pilot before the owner settles its Shape, which he reads with
  the built lesson. The owner said "ok" to the order of work that named it. It bends `run`'s
  "a Shape the owner settled" for this one step; its cost is one draft, off the ticket branch.

- `[D]` 2026-12-25, the lessons are pushed on a new branch with a PR. The owner, asked whether the
  app stays on a practice branch or reaches `main`: "just create and push new branch with PR".
  Read by the session, not said by him: the lab's branch is named `feat/effect-ui` before its
  first push and carries a draft PR into `main`; a lesson built in the practice tree lands on it
  by a fast-forward instead of being dropped at its step's close, as `close` would drop a learn
  step's draft; the PR stays a draft until the lab's close and its `review all`.
- `[D]` 2026-12-25, lessons are built ahead of him. The owner, after the first lesson: "ok, let
  go next", and then: "build a few lessons so if I finish fast I don't wait to build, build 5
  lessons ahead". Read by the session, not said by him: L2 to L6 are opened and built without his
  settling each Shape first, each on Fit's picks, each with its plan's and its build's reviews;
  what a review leaves to his word is gathered in the step's Notes and waits there.
- `[D]` 2026-12-26, ten more lessons are built ahead. The owner: "lets go to next 10 lessons".
  Read by the session, not said by him: L7 to L16 are opened as L2 to L6 were, each Shape built
  before he settles it; they are built in four trees at once, a chain of two or three lessons a
  tree, so that the first lands sooner; a builder runs in its tree the gates that need no Docker
  (`make typecheck`, `lint`, `test-unit`, `doc-lint`, `link-check`, `sh-lint`, `api-client-check`,
  `migration-check`) and the session runs `make check` whole at each merge, as four trees running
  the e2e at once on one emulator fail each other. Its cost: a build commit's e2e is seen only at
  the merge that brings it here.
- `[D]` 2026-12-26, every lesson is built, and a site around them. The owner: "Build all lessons.
  maybe create header with all lessons as drop down with lables hover ... Think how to design and
  mark up it. It should be small app on effect ui (like learning app) which includes what we teach.
  Web stie about effect ui with code examples to learn and intercat in live. Group put refences
  links. I belive learning will be on code base with using nvim (editor) but you should care about
  web site to make it more flexible and elegant to learn." Read by the session, not said by him:
  the size is full, so L17 to L20 are opened and built ahead as the ten before them; the site is a
  step of its own, L21, in `apps/ui-learning`, written in `effect/ui` with what the lessons teach:
  a header with a menu of all the lessons in groups, a label on hover and on focus, a page a
  lesson with the lesson live, its code as it stands on disk and its references in groups, and a
  start page; a lesson stays a page of its own at `/<folder>`, as its comments about a save, the
  devtools and the focus were seen there. Its Shape is drafted with pictures of each page, which
  the session looks at before the build; he has not settled it, and each pick is his to strike.
- `[D]` 2026-12-27, the site takes what is cheap and leaves what needs a lot of code. The owner:
  "ok, let's do without over-engenering. Put everything we can wihtout deep trash code, if
  something is cheap apply, if it needed a lot of code don't need." Before it, on a highlighter:
  "1. Подсветка. YES."; on "Read on": "This is very good thing", then "maybe inline or reference
  to direct code examples/source codes too with some comments on", and "ok" to a card for each
  place a lesson cites. Read by the session, not said by him: an addition to the site is built
  without a question of its own when it fits a cap of new lines of code that the session sets
  for it and brings no package, and is a line of `Later` otherwise; L22 is built so, its Shape
  not settled by him first.

## Later

- Events that do not bubble — `ui/html/Html.ts:19-21` — open
- View transitions — `G/08_routing/20_view-transitions.ts` — open
- Toasts — `G/11_kit/30_toasts.ts` — open
- A form in a dialog — `G/11_kit/10_dialog-form.ts` — open
- A detail page previewed from its list — `G/04_data/40_preview-from-list.ts` — open
- Tracing a workflow — `G/01_basics/50_tracing-a-workflow.ts` — open
- A test's timeline — `G/10_testing/95_timeline.ts` — open
- Tests that explore an `update` by themselves — `G/10_testing/20_story-explore.ts` — open
- Canvas and SVG — `G/07_browser/30_canvas.ts`, `40_svg.ts` — open
- Web components, used and published — `G/07_browser/50_custom-elements.ts`,
  `60_publishing-web-components.ts` — open
- Files and secret fields in a form — `G/06_forms/30_secret-fields.ts`, `40_choosing-files.ts`,
  `50_downloading-files.ts` — open
- Queries and writes over a stream — `G/04_data/20_stream-queries.ts`, `30_stream-writes.ts` — open
- Markdown, for `web-app`'s replies — `G/09_server/30_markdown.ts` — open
- Where the web calls `POST /identity`, for `web-app` — `apps/web/shared/api.generated.ts:357` — open
- What the server renders, for `web-app` — `docs/knowledge/roadmap.md:73` — open
- The roadmap calls every module `@stability unstable`; at the pin it is `experimental` —
  `docs/knowledge/roadmap.md:104` — open
- Whether `ClassName` still has a purpose beside `.class(…)` — `packages/ui/ui-class-name.ts:1` — open
- What the server shows for a `{ server: false }` child: `research/project.md` (project-5) and the
  guide say the parent's `fallback`, the `shaper`'s probe showed the child's own view with its query
  `Initial`; L19 settles it by a test, and then whether the page's "checking…" `fallback` misleads
  when the panel fails — `apps/web/app/web-page.ts:23`, `G/09_server/20_hydration.ts:37-39`,
  `ui/Component.ts:5296` — closed by L19: its test "asks in the browser for the list alone" and
  its page show that the server runs the child's own view with its query `Initial`, and the
  parent's `fallback` only when that view fails
- The "checking…" `fallback` of the product's page is not what the server normally shows, though
  the guide's `20_hydration.ts` says it is; what to do with it belongs to `web-app` —
  `apps/web/app/web-page.ts:23` — open
- `make help` pads a target's name to 16 characters, and `ui-learning-server-dev` has 22, so its
  text stands out of line — `Makefile`, `help` — open
- The bump to 4.2.2 and its `renderToStream` — root `package.json`, catalog `effect` — open
- A menu closed by Escape in Safari leaves the focus on the page; seen in WebKit's engine after a
  mouse click (`L6.2`) — `apps/ui-learning/l06-headless/reply-card.ts` — open
- Tab does not close the lesson's menu: it moves through the items and out, the menu still open
  (`L6.2`) — the same file — open
- A menu's items typed by a Schema, L6's Design candidate 4, marked Speculative, for L9 —
  `apps/ui-learning/l06-headless/reply-card.ts` — open
- A second quick click on "Unpin" unpins the next message too, as it moves under the pointer (Hunt
  on `L5.2`; L3's `[D:ai]` is the same hazard on Delete) — `apps/ui-learning/l05-slots/chat-pins.ts`
  — open
- After an Unpin by keyboard the focus falls to the page's body; L3 names it for its rows, L5 does
  not — `apps/ui-learning/l05-slots/chat-pins.ts` — open
- No test sees the visible word "Unpin", as the `aria-label` takes the button's name —
  `apps/ui-learning/l05-slots/__tests__/chat-pins.test.ts` — open
- L6's Reference copy asks for the devtools' default port 4774; when another project holds it, Vite
  prints "could not start" and the page runs without devtools — this file, L6's Reference — open
- The installed `effect` 4.2.1 and the vendored `repos/effect`, both 4.2.1 by their
  `package.json`, differ in 19 files of `src/ui` (`diff -rq`; `Component.ts` in 1,829 lines, the
  installed one holding overloads the vendored lacks), so a lesson's 🔬 line may name text the page
  does not run — `repos/effect/packages/effect/src/ui` — open
- What the answer to the owner's question on the three forms holds and no lesson does, to place
  when the next lessons are shaped: an event reaches only the innermost element with a handler for
  it, even one that returns `undefined` (`ui/View.ts:138-140`); `h.lazy` and what defeats it; a
  headless component drawn once in a function of the app's own
  (`repos/effect/ai-docs/src/90_ui/11_kit/20_styled-wrappers.ts`); a bound child as a slot's
  content, which keeps its Model while the slot is not placed — this file, L6's Notes — open
- After the emulator's container restarts, a tree that stored its stage's state hangs in
  `make test-e2e`: the deploy makes a new VPC and the other resources ask for the old one
  (`InvalidVpcID.NotFound`). Seen in this tree (a push waited 46 minutes in the hook) and in
  `effect-ui-L3-L6-lessons`; a tree with no state passed in 22 seconds, and `make reset` in this
  tree ended it. Not reset: the owner's tree `effect-ui-practice` and the two build trees of L2
  and of L3 to L6 — `Makefile`, `reset` — open
- One headless component over another, `p.child` —
  `G/03_headless/20_composing-headless-components.ts` — open, L7's Assumed 72
- What readers report to a provider, `collects`, and `Component.sharedKey` —
  `G/05_state/50_nested-providers-and-reports.ts` — open, L8 names neither
- A child swapped by a Layer, `Feature.Service` — `G/02_composition/30_feature-services.ts` — open,
  L12's Assumed 121
- `Validation`'s `checklist`, rules across two fields — `G/06_forms/` — open, L14 teaches neither
- L6's last comment says an app takes the library's `Menu` "in a later lesson", and no lesson
  does: the words are cut once the owner is done with his change there —
  `apps/ui-learning/l06-headless/reply-card.ts:298` — open
- In a window narrower than 367 px the first two lessons scroll sideways: their input lacks the
  `min-width: 0` that L13's got (seen by L13's Hunt pass at 360 px) —
  `apps/ui-learning/l01-loop/ask-box.css:11`, `apps/ui-learning/l02-command/ask-panel.css:11` —
  closed by `L21.2`: both inputs have it
- In a window under about 540 px wide and 290 to 430 px high a double click on "Delete messages"
  also confirms, and Enter twice on either answer of the dialog asks again in any window; the
  lesson names both in a ⚠️ — `apps/ui-learning/l09-kit/app-kit.ts` — open
- `callback-is-a-lambda` against `h.lazy(HistoryRow, message)`: the library compares the function
  by `===`, so a lambda at the call builds every row; the rule needs one Applicability line, "a
  function the library compares by identity is passed by its name" —
  `apps/ui-learning/l18-speed/message-history.ts`, `.claude/rules/effect/functions.md` — open, on
  the owner's word
- The site: dark colours, search, saved progress, the menu opening on the current lesson —
  `apps/ui-learning/site/` — open; the outline of a file's STEPs, the copy button and the line
  numbers are built by `L22.6`, `L22.9` and `L22.5`
- `/l19-server/`, with a slash at the end, is an empty page under `make ui-learning-dev`: Vite
  serves the lesson's own `index.html` there, whose script that server does not have (the
  builder's reading, not traced); nothing on the site links there —
  `apps/ui-learning/l19-server/index.html:11` — open
- In a 390 px window with a permanent scrollbar the open menu's right edge lies 10 px under the
  scrollbar; with a touch screen's scrollbars it fits — `apps/ui-learning/site/site.css:142` — open
- After L17 is used in the site's frame, Back first walks the frame's own steps: three presses
  show L17's list before the fourth leaves the lesson — `apps/ui-learning/site/lesson-page.ts:60`
  — open
- A save of the main file of L16 or of L17 reloads the site too, not the frame alone: the open
  answer closes, the code goes back to its top, and L17 starts again at its list. L16's file
  exports a Layer, which is no component, so Vite reloads every page —
  `apps/ui-learning/l16-atoms/inbox.ts`, `apps/ui-learning/site/main.ts:18` — open
- A second pass of the site, not started: the lessons by group always on screen, a lesson's page
  read as a lesson (the head comment as text, each STEP a section with its code beside it, the
  live lesson in view), and a link from a lesson opened alone at `/<folder>` back to its page of
  the site, as the owner first took that address for the site. The owner on 2026-12-27, after
  opening `/lessons/<folder>`: "so current thing is good", "don't need to chaange for now" —
  `apps/ui-learning/site/lesson-page.ts`, `apps/ui-learning/main.ts` — open; the link back is
  built by `L22.10`
- Left out of the site on the owner's word of 2026-12-27, "if it needed a lot of code don't
  need": an editor in the page; type hints on the code; tests run from the page; a difference
  view; the devtools' log beside the lesson; a link that opens a file at a line in the editor
  (nvim in a terminal needs a bridge); notes for the guide's and the examples' links —
  `apps/ui-learning/site/` — open
- After a pick in the outline, Back moves the page and not the code: each pick is a step of the
  history (L22's Assumed 223) — `apps/ui-learning/site/lesson-page.ts`, `Outline` — open
- Five cards show type parameters alone (`Headless` on L6 and L7, `Definition` on L10,
  `renderToHtml` on L19), and a few captions say little beyond their citation, as
  `ui/UiStruct.ts › applyFields` "calls it" on L3 — `apps/ui-learning/site/lesson-files-plugin.ts`,
  `findDeclaration`; `apps/ui-learning/site/code-text.ts` — open, L22's `[D:ai]` 3
- The walk of a lesson's folder goes into a linked folder and lists its names, though it reads
  none of its files; a link to a very large folder would make the answer slow —
  `apps/ui-learning/site/lesson-files-plugin.ts`, `readFiles` — open
- The run over the 19 lessons opened alone logged two plain `log: Object` lines in the console,
  not traced (L22's build) — `apps/ui-learning/main.ts` — open
