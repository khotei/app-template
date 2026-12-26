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
query, Command ──ApiClient──▶ Fetch ──page──▶ ChatHandler ──▶ Chat ──▶ ChatPolicy
                                    ──test──▶ scripted answers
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
  | `chat.model.ts` | `Run`, `ChatView`, `RunActiveError` (409) | `application/core/chat/domain/run/run.model.ts` |
  | `chat-policy.ts` | `ChatPolicy.isActive(run, now)`, `.ensureNoActiveRun(newest, now)`, pure | `application/core/chat/domain/chat/chat-policy.ts` |
  | `chat.service.ts` | `Chat`: its Runs in a `Ref` made inside `layer`, one active Run seeded | `application/core/chat/services/` |
  | `chat.http.ts` | `ChatHttp` and `Api`: read a chat, ask | `apps/rest-api/chat/chat.http.ts` |
  | `chat.handler.ts` | `ChatHandler`, one call an endpoint | `apps/api/chat/chat.handler.ts:8` |
  | `api.client.ts` | `ApiClient.layer`, `HttpApiClient.make` over `FetchHttpClient` | `apps/web/shared/api.client.ts` |
  | `api.layer.ts` | `ApiFetchLayer`: `FetchHttpClient.Fetch` answered by the handlers | first of its kind, searched: `toWebHandler` in `apps`, `packages`, `runtime` |

  What L12 and L13 need, and where each is proven:

  | State | On the page | In a test |
  |---|---|---|
  | an active Run at the start | seeded by `Chat.layer` | a scripted answer |
  | it completes, polling stops | 3 s after it started, by the clock | the second answer is idle; 10 s later still two calls |
  | a failure, then a success | the page's `Fetch` fails the first read | a 503, then an answer |
  | an ask during the Run is a 409 | the handlers | the real handlers through `ApiFetchLayer` |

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
| L7 | Several parts, one unit · visible: the same test command on `l07-compound`, and `/l07-compound`: the second section closes the first | minimal | learn | opened, its Shape in draft |
| L8 | A part that adapts to its place · visible: the same on `l08-context`: one button, full alone and short in a toolbar | minimal | learn | opened, its Shape in draft |
| L9 | The kit, styled once · visible: the same on `l09-kit`: a delete confirmed; the styles on the workbench | minimal | learn | opened, its Shape in draft |
| L10 | A big component, split · visible: the same on `l10-big-component`: a draft that survives a tab switch | minimal | learn | opened, its Shape in draft |
| L11 | Elements it does not draw · visible: the same on `l11-mounts`: "Width …" follows a resize; the cleanup runs | minimal | learn | opened, its Shape in draft |
| L12 | Server data · visible: the same on `l12-query`: polling stops when the Run ends | minimal | learn | opened, its Shape in draft |
| L13 | A write the list learns of · visible: the same on `l13-write`: a 409 takes the text back | minimal | learn | opened, its Shape in draft |
| L14 | A form · visible: the same on `l14-form`: a refused submit, no error text in the Model | minimal | learn | opened, its Shape in draft |
| L15 | Work that lasts · visible: the same on `l15-subscription`: the autosave under `TestClock` | minimal | learn | opened, its Shape in draft |
| L16 | State outside the tree · visible: the same on `l16-atoms`: a reader changed from outside | minimal | learn | opened, its Shape in draft |

Resume: L1 to L6 are built, reviewed and merged here and in the owner's tree
`effect-ui-practice`; each waits for his word and no step is closed. On his word "lets go to next
10 lessons" L7 to L16 are opened and built ahead as L2 to L6 were. Move: `step` for each of the
ten, then `run`. Their Shapes are drafted, reviewed and revised by the workflow
`effect-ui-plans-L7-L16` (run `wf_775a6d9a-29c`), each with its lesson drafted and run, left for
its builder under the session's scratchpad in `effect-ui-drafts/<folder>/`. When it returns: each
section goes into this file, the four build trees take this branch forward, and one workflow
builds four chains at once, each lesson with its three passes and one fix commit:
`effect-ui-L7-L9-compound-kit` (L7, L8, L9), `effect-ui-L10-L11-split-mounts` (L10, L11),
`effect-ui-L12-L14-data` (L12, L13, L14, with the lessons' api) and `effect-ui-L15-L16-app` (L15,
L16), all under `/Users/v/lab/app-template/.claude/worktrees/`. A lesson is merged here and
fast-forwarded into the owner's tree when its own fix commit lands, not when its chain ends. The
session's shell stays in this tree, where the `implementer`'s hook runs `make check` at each
handback. Still his: the answers to L1 (the `[D:ai]` in its Notes, `[Q:ai] 1`, the budget, Fit's
`Decisions:` 4, the size), L3's `[D:ai]` and each lesson's budget.
Reread the lab skill
at `/Users/v/lab/app-template/.claude/skills/lab/`: `SKILL.md` first, then `step.md` and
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
  `ui/Component.ts:5296` — open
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
