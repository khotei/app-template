# Effect UI

Flow: lab · Worktree: `/Users/v/lab/app-template/.claude/worktrees/effect-ui`

## Intent

Proposed by `init`, for the owner to rewrite: after this lab I can write a feature of the chat UI
on `effect/ui` myself, without a guide: a list, a chat's messages, an ask. I know where each React
habit goes: state and logic in a component's Model and `update`, server data in a query, the view
in `h`, services in Layers. I can say what re-renders, and prove it by a test. The lessons follow
one slice of `web-app`; each asks one question, starts from a vendored example that runs, and ends
in my own code passing a test. The code stays in a practice tree; each lesson's answer and proof
come back to this lab.

The owner, 2026-12-25: "Create new worktree from main and teach me about
https://effect.website/docs/v4/api/effect Effect UI. Look in repos, build idea of what it is how
works, building block, compositions, phylosophy, patterns, guides, ... I'am react front end
developer. wrote alot oof code on it and use latest apis as suspense concurrency and compoenent
patttttttttttttteeerns like compositiosn compound provider... A little wooork with nextjs. Now, I
want to switch to Effect UI, and be prodactive and performant. I assyme thate are 2-3 big pars as
uasiall data/logic, render ui, state management... So plan how you could do it to get best from
effect ui and teach me"

No-gos: no chat feature lands in `apps/web`, as that is `web-app`'s; no bump of `effect` past
4.2.1; no decision on what the server renders, only facts for it; no comparison with the TanStack
Start fallback; no terminal or native host; no lesson on Effect's own backend modules.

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
- `[A:ai]` Nothing was seen in a real browser: hydration, focus, hot reload and the devtools are
  as the code states them; the runs were on `TestHost` and by `curl`. — `research/react-map.md`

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

**Open**, no fact settles it: who writes the practice code and who checks it; how far the first
pass goes; how much of Effect itself the lessons may assume; whether the lessons leave notes.

## Fit

Drafted by the `shaper` and revised by the audit's decided findings (a Rules and a Design pass,
37 findings: 20 stood, 17 were corrected by a second reader); its probes ran in temp copies on
4.2.1. `G/` is the `guide/` of Context, `E/` is `repos/effect/examples/ui/`. A proof runs in the
practice tree as `bun --bun vitest run --project unit apps/web/__tests__/<file>`. A lesson's React
habit and reading go to its step's Reference (`research/react-map.md` › The order the guides
suggest).

Already there: one server-rendered, hydrated page with one query
(`apps/web/features/health/health-panel.ts:13-58`); the generated client with every chat endpoint
(`apps/web/shared/api.generated.ts:312-341`); a faked `fetch`
(`apps/web/__tests__/testing/fetch.test-fake.ts`). No message, Command, form, `HtmlPlay` or
devtools, searched: `ui-devtools|HtmlPlay|HtmlScene|Validation\.make|Command\.Service|CommandService`
outside `repos` and `docs`, 0 lines.

Decisions:

1. The size, from Options.
2. Assumed 2 bends the lab skill's `run` and `close` (a worktree per learn step, dropped at its
   close). Cost: a draft is not dropped, so one lesson's mistake carries into the next.
3. `[Q:ai] 1` bends `run` (an `implementer` drafts) and the review table's "a learn step's draft:
   none". Cost: the owner's time on every lesson.
4. L13 bends `apps/CLAUDE.md:51-52`, in the practice tree only. Cost: a read there that `apps/web`
   may not copy.
5. First of its kind: P2. No data model, deployed contract or never-deferred case is touched.
6. Open: Assumed 3, 5, 9 and 10, `[Q:ai] 1` and `2`. Decided: five (Assumed 1, 4, 6, 7, 8).

```text
URL /chats/:chatId ─Route─▶ ChatPage ─queries─▶ ListMessages ─ApiClient─▶ GET …/messages
ask form ─message─▶ update ─Command─▶ Ask ─▶ POST …/messages ─invalidates─▶ ListMessages
ListMessages ─refetchInterval, until no Run is active─▶ view
```

Practice units, none of which reaches the ticket branch:

- **P1, the practice tree:** worktree `effect-ui-practice`, branch `wt/effect-ui-practice`, code in
  `apps/web/features/chat/`. Neighbour: `apps/web/features/health/health-panel.ts:33`; unlike it,
  a practice component exports its `…NoDeps`, as `G/02_composition/20_providing-layers.ts:34`
  does, since a `Scene` takes the bare component.
- **P2, the examples' copy:** a lasting folder outside the repository: `E/<name>`,
  `E/tsconfig.base.json` with `strict` and `exactOptionalPropertyTypes` set in it, `workspace:*`
  set to 4.2.1, `@effect/platform-node` added. First of its kind, searched: `examples/ui` outside
  `repos`. Seen: seven examples served their page, and the six that have tests passed them.
  Without it no example runs, as `repos/` is read-only.
- **P3, devtools, from L1:** `bun add -d --catalog=effect @effect/ui-devtools@4.2.1` in
  `apps/web`, and `DevToolsVite.plugin()`. Neighbour: `E/domains/vite.config.ts:9-10`. Without it:
  no live timeline in the browser, time travel, in-place hot reload or workbench. Tests need none
  of it: `TestHost.formatTimeline(play.root.log())` prints the timeline.
- **P4, a faked api, from L4:** a `Bun.serve` file `API_PROXY_URL` names. Neighbour:
  `apps/web/__tests__/testing/fetch.test-fake.ts`. Without it the dev page shows only failures.

Lessons, as the full size orders them: question · proof · what it leaves.

- **L1 The loop.** How does a click become a new screen without hooks? · a `Story` of an ask box,
  seen on the dev page (`API_PROXY_URL=http://127.0.0.1:9 bun --bun vite`); classes by
  `.class('a', cond && 'b')`, not the panel's `ClassName.join` · a submit that does no work.
- **L2 Work that ends.** Where does the `await` go? · submit "a", type "b", submit again: the one
  pending `Ask` holds "a"; and of two loads, `concurrent` ends on the older answer, `switch` on
  the newer · an `Ask` with a faked body.
- **L3 Children.** How do a list and its rows talk? · a row with an inline rename: its `Scene`
  ends in the emitted event, an `HtmlPlay` of the list clicks through, a failed row shows its
  `fallback`; the owner says why a row with only a delete button is a view function · a list fed
  by props.
- **L4 Server data and its Layer.** Who fetches, polls and supplies the client? · an `HtmlPlay`:
  `Initial`, then `Failure`, then a refetch that keeps the old list; polling stops once no Run is
  active · a page that only reads.
- **L5 A write that meets the reads.** How does the list learn of an ask? · `Ask` becomes a
  `UiHttpApi.CommandService`: its text shows before the answer, a 409 takes it back, and the chat
  list, which it does not patch, is refetched · the ask, whole.
- **L6 The ask from memory.** Can I write it with the guides closed? · its tests, from an empty
  `apps/web/features/ask-from-memory/` · the list of guides reopened.
- **L7 Work that lasts.** What becomes of an effect with a cleanup? · a draft autosaved by a
  `Subscription` under `TestClock`; focus back in the box by `Html.ref` and `HtmlCommand.focus` ·
  a box that keeps its draft.
- **L8 Headless parts.** What does Radix become? · a delete confirmed in the kit's `AlertDialog`,
  by `HtmlPlay` · parts for the form.
- **L9 The form.** Where do a field's errors live? · a `Story`: after a refused submit the Model
  holds the form's `State` and no error, and typing clears the message · a checked ask.
- **L10 Shared state.** What do Context and compound components become? · a compound
  `MessageMenu` sharing the id of the open menu: opening the second closes the first · one chat
  on one URL.
- **L11 Routes.** Who owns the URL? · with `Router.memory`, a link opens a chat, and another chat
  starts with an empty draft · the client slice. Prepares `apps/web/app/web-route.ts:4`.
- **L12 Speed.** What re-renders, and how do I see it? · rows are view functions under `h.lazy`;
  an `HtmlPlay` counts 0 rows built by a keystroke, one per row once `update` copies them;
  `Scene.expectLazyReused()` catches an inline row function · a measured page.
- **L13 Server and hydration.** What is in the first HTML, and what does the browser adopt? ·
  `ssr` and its `adopted` paths: the chat page keeps `{ server: false }`, a second child reads on
  the server. Adds `happy-dom` to P1, one dev dependency; without it `ssr` has no DOM · facts and
  a recommendation for the roadmap's "What the server renders". Prepares
  `apps/web/web.layer.ts:14`.
- **L14 The slice from memory.** Can I write it without a guide? · list, chat and ask in
  `apps/web/features/chat-from-memory/`, seen under `make app-start MODE=local` on the owner's
  word; it calls `POST /identity` first, as each chat endpoint answers 401 without the user
  cookie and the web makes no such call today · Output: its command and the guides reopened.

AWS is touched by no lesson.

On the owner's word:

- `[N:ai] Assumed 2:` One practice tree, or one per lesson? (a) One per lesson. (b) One to the
  lab's end, with a commit on `wt/effect-ui-practice` at each lesson's close, removed after the
  lab's closing checks. Pick: b, as each lesson grows the last one's code. Departs from `run` and
  `close`.

Open (Assumed 9 and 10 came with the redraw, after the Rules pass, and carry no tag of its):

- `[N:ai] Assumed 3:` Lessons by the library's parts, or by a slice? The owner pictures parts.
  (a) By parts, Layers a lesson of their own. (b) By the slice, Layers inside L4. Pick: b. His
  parts: data and logic in L1, L2, L4, L5, L7 and L9; rendering in L3, L8, L12 and L13; state in
  L1 and L10. A fourth, wiring by Layers, is in L4 and L11.
- `[N:ai] Assumed 5:` When is the server taught? (a) First, as `apps/web` already renders there.
  (b) After speed, in the full size only. Pick: b, as he asked for speed and knows Next.js a
  little.
- `[N:ai] Assumed 9:` What answers the dev page from L4 to L13? (a) Nothing, tests alone. (b) The
  stack, `make app-start MODE=local`, on his word, with Docker started by hand. (c) P4, one more
  file to keep in step with the contract. Pick: c, with the test still the proof; the stack waits
  for L14.
- `[N:ai] Assumed 10:` How often does he write from memory? (a) Once, at the end. (b) Also after
  L5, the ask alone. Pick: b, so that every size ends in it. A teaching judgement; no run settles
  it.

Decided by a line the Rules pass cites, the pick agreeing:

- `[N:ai] Assumed 1:` Where does his code live? (a) A sandbox outside the repository.
  (b) `apps/web` in a practice worktree. (c) A new `apps/<name>`. Pick: b; P2 only runs examples.
- `[N:ai] Assumed 4:` Is testing its own lesson? (a) Yes. (b) It is each lesson's proof. Pick: b.
- `[N:ai] Assumed 6:` Which version? (a) 4.2.1, which the guides match. (b) 4.2.2 first. Pick: a.
- `[N:ai] Assumed 7:` Which chat contract? (a) `main`'s. (b) `refactor/chat-domain-unions`', not
  merged. Pick: a, with a Run's status read in one function.
- `[N:ai] Assumed 8:` Notes beyond each Output? (a) None. (b) An Obsidian note per lesson.
  Pick: a, as nobody asked for them.

Questions:

- `[Q:ai] 1` Do you write each snippet yourself, against a failing test the session hands over,
  its check being that test and the session's comment in talk, with a `reviewer` agent only where
  you ask? Recommended: yes. One yes covers every lesson. It sets aside, for these snippets, your
  word of 2026-12-22 that every review goes to an agent.
- `[Q:ai] 2` Do we skip a primer on Effect itself? Recommended: yes, if you have used `Effect`,
  `Layer` and `Schema`: `Schema` then comes in L1, `Effect` in L2, `Layer` in L4. If all three
  are new, a short primer goes before L1.

## Options

Every row is a `learn` step. A sitting is about an hour of the owner's time; the counts are the
Design pass's estimates, not measured. Recommended: medium.

**Minimal: one client feature, the ask.** 7 to 8 sittings.

- L1 · the loop, in the browser with devtools · visible: the `Story`, and the ask box on the page
- L2 · work that ends, its guard and its mode · visible: the `Story` whose pending `Ask` holds "a"
- L3 · children, a row with an inline rename · visible: the row's `Scene`, the list's `HtmlPlay`
- L4 · server data and its Layer · visible: the `HtmlPlay` under `TestClock`, polling stopped
- L5 · a write that meets the reads · visible: the `HtmlPlay` with a 202 and a 409
- L6 · the ask from memory · visible: its tests, and the page over the faked api

Trade-offs: covers the three parts he pictured and the wiring; teaches no headless part, route or
speed, so "performant" rests on the notes in Context. Risks: compound components and providers,
which he asked for by name, are not reached; nothing of Next.js is. Leaves to `Later`: Fit's L7
to L14.

**Medium: a productive and performant client developer.** 15 to 17 sittings. Minimal's rows, then:

- L7 · work that lasts · visible: the autosave under `TestClock`
- L8 · headless parts · visible: the delete confirmed in `AlertDialog`, by `HtmlPlay`
- L9 · the form · visible: the `Story` whose Model holds no error
- L10 · shared state · visible: the `HtmlPlay` with one menu open at a time
- L11 · routes · visible: the `HtmlPlay` with `Router.memory`
- L12 · speed · visible: the count of rows one keystroke builds
- L13 · the client slice from memory (Fit's L14) · visible: the page under
  `make app-start MODE=local`, on the owner's word

Trade-offs: answers everything he asked but the server side of Next.js, for twice the minimal's
time before `web-app` starts. Risks: a bump of `effect` during the course may rename what he
learned; `refactor/chat-domain-unions` may merge midway and change `ListMessages`. Leaves to
`Later`: Fit's L13, server and hydration.

**Full: the slice, server included.** 18 to 20 sittings. Medium's L1 to L12, then:

- L13 · server and hydration · visible: `ssr` with its `adopted` paths
- L14 · the whole slice from memory · visible: a chat URL's HTML, and the page under
  `make app-start MODE=local`, on the owner's word

Trade-offs: the only size that maps his Next.js knowledge whole and hands `web-app` the facts for
its open question. Risks: L13's server-side read must stay in the practice tree; 4.2.2 adds
`renderToStream`, so this lesson ages first; it is the longest wait before a real feature. Leaves
to `Later`: only the list below.

## Map

No size is picked: the rows past L1 are drawn from the size the owner takes, after Fit's redraw
for the markup lessons and the new app.

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | The loop: an ask box whose click becomes a new screen · visible: `bun --bun vitest run --project unit apps/ui-learning/l01-loop`, and `make ui-learning-dev` | minimal | learn | built, waits for the owner |

Resume: L1, `run`: the pilot is built, reviewed and fixed (`L1.6`), and waits for the owner: his
read, the `[D:ai]` in its Notes, `Assumed 11` to `14`, `[Q:ai] 1`, the budget. The `shaper` is
revising its redraw of Fit, Options and the Intent on the review's decided findings (the draft:
the session's scratch file `effect-ui-redraw.md`); its answer replaces those sections, with a
`research/lessons.md`, and then the owner picks a size.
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
   file is no model for `apps/web`. It holds in the practice tree only.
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
| `package.json` | `dev`: `bun --bun vite`; two aliases a lesson; four catalog packages | `apps/web/package.json:1`; a line per part, `application/package.json` › `imports` |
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

A new lesson also adds two alias lines (`#l02-…/*`, `#testing/l02-…/*`), one `@import`, and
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

Assumed:

- `[N:ai] Assumed 11:` Where do a lesson's cases live? (a) `__tests__/testing/<name>.test-fixture.ts`.
  (b) `<name>.cases.ts` beside the component, as the examples do. Pick: a. It keeps the closed
  suffix list and the place for test support. Cost: two folders deeper than the file he reads.
- `[N:ai] Assumed 12:` What does `/` show? (a) The newest lesson, older ones staying in the
  workbench. (b) A page per lesson, an `index.html` and a `main.ts` more in each folder. (c) A
  list of lessons. Pick: a, the fewest files; (c) can come with the routes lesson.
- `[N:ai] Assumed 13:` Does a later lesson edit an earlier one's file? (a) Yes, one growing file.
  (b) No, each folder stays as it was taught and the next copies what it needs. Pick: b, so that
  he can reopen any lesson. Cost: repeated code. It replaces Assumed 2's reason, "each lesson
  grows the last one's code"; one tree to the lab's end stands.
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

- `make ui-learning-dev` starts Vite on its own default port, not on the tree's: `web-dev` takes
  its port from a file only `make app-start` writes — `Makefile:130` — open
- The devtools' own server uses port 4774 in every tree, so two lesson servers cannot both have
  it — `apps/ui-learning/vite.config.ts:11` — open
- Code splitting by `Component.lazy` — `G/02_composition/60_code-splitting.ts` — open
- A page's title by `Head.title` — `G/fixtures/pages/notes/NotePage.ts:41` — open
- What Back and forward restore, a half-sent ask included — `G/05_state/70_history-restore.ts` —
  open
- Events that do not bubble — `repos/effect/packages/effect/src/ui/html/Html.ts:19-21` — open
- Bound children, a tab that keeps its state — `G/02_composition/50_bound-children.ts` — open
- Slots — `G/02_composition/40_slots.ts` — open
- `UiAtom`, state used outside the tree — `G/05_state/60_sharing-atoms.ts` — open
- Mounts, a third-party widget in a component — `G/07_browser/10_mounts.ts` — open
- Styling the kit once for the app — `G/11_kit/20_styled-wrappers.ts` — open
- Where the web calls `POST /identity`, for `web-app` — `apps/web/shared/api.generated.ts:357` —
  open
- What the server renders, for `web-app` — `docs/knowledge/roadmap.md:73` — open
- The roadmap calls every module `@stability unstable`; at the pin it is `experimental` —
  `docs/knowledge/roadmap.md:104` — open
- Whether `ClassName` still has a purpose beside `.class(…)` — `packages/ui/ui-class-name.ts:1` —
  open
- What the server shows for a `{ server: false }` child: `research/project.md` (project-5) and
  the guide say the parent's `fallback`, the `shaper`'s probe showed the child's own view with
  its query `Initial`; L13 settles it by a test, and then whether the page's "checking…"
  `fallback` misleads when the panel fails — `apps/web/app/web-page.ts:23`,
  `G/09_server/20_hydration.ts:37-39`, `repos/effect/packages/effect/src/ui/Component.ts:5296` —
  open
- The bump to 4.2.2 and its `renderToStream` — root `package.json`, catalog `effect` — open
- The practice code once `refactor/chat-domain-unions` merges — Assumed 7 — open
