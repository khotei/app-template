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

No size is picked: the rows past L1 are those of the size the owner takes in Options.

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | The loop: an ask box whose click becomes a new screen · visible: `bun --bun vitest run --project unit apps/ui-learning/l01-loop`, and `make ui-learning-dev` | minimal | learn | built, waits for the owner |

Resume: the lab waits for the owner's one answer: the size (Options), Fit's `Decisions:` 4 and
its questions, and for L1 the `[D:ai]` in its Notes, `[Q:ai] 1` and the budget. Then an `L0` round
writes his answer into Knowledge and draws the Map; L1's second fix pass builds what his answers
and Fit's "owes" table ask (the same `implementer`, in this tree), and L1 closes. A later lesson
is built in a worktree of its own; the tree `effect-ui-practice` is the owner's.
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
