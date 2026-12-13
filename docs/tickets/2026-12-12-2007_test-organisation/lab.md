# Test organisation

Flow: lab · Worktree: /Users/v/lab/app-template/.claude/worktrees/test-organisation

## Intent

The owner, 2026-12-12: "we write a lot of rules and patterns … and change a lot of our code in
application, but we don't talk about tests and tests quality and organisation. … find better
patterns to organise flexible mocks-like things, … more composable and Effect ones; care about AI
agents to really understand and manage it; care about humans to read and understand it; test
meaningful things and don't blow up with obvious & dumb tests; group tests & data & providers &
mocks for flexible changing and clean usage; reduce the amount of code by aggregating, grouping,
ordering tests, data, before/after/each; … make the app robust from bugs; provide a clear &
powerful framework & knowledge for current & future changes."

After the research report (workflow wf_d58644ac-5ca, page claude.ai/artifact/X9XMmjp3kU7ou1RymdvL5f):
"yes, spawn agents to fix it" — every recommendation of its section 1 accepted, the open
question included (one ownership case per service for the where pass-through checks).

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | Rules say which double, how a fixture varies, how a file reads · visible: `make check`, `git diff main -- .claude/rules` | right | build | done |
| L2 | One recorder per repository and one `rowOf` · visible: `make test-unit`, no hand-rolled push recorder of a repository write left | right | build | done |
| L3 | reply-chat's Run store replaced by scripted reads (pilot first) · visible: `make test-unit` | right | build | done |
| L4 | Shared `runAt`, `stranger`, `interruptWhileHeld`; named assertions · visible: `make test-unit` | right | build | done |
| L5 | Each rule tested once at its lowest seam; duplicates deleted · visible: `make test-unit` | right | build | done |
| L6 | First property tests · visible: `make test-unit` | hard | build | done |
| L7 | apps/web tests without `Effect.scoped`; `fetch` seam only if proven · visible: `make test-unit` | right | build | done |
| L8 | LLM retry policy tested in kernel; e2e race of two retries · visible: `make test-unit`, `make test-e2e` | hard | build | done |
| L9 | TSDoc role on every test-support export; refusals recorded in roadmap Later · visible: `make check` | right | build | done |
| L10 | Test rules load and are pointed to wherever tests are written or reviewed; a human guide · visible: `make check`, `docs/knowledge/testing.md` | right | build | done |

## L1 — Rules for doubles, fixtures and a test file's order

### Shape

Report T1, T4 (rule), T5 (rule), T9 (rule line), T12 (rule line), T13 (rules), T2 (the
`naming-symbols.md` line). In `.claude/rules/effect/tests.md`, `test-writing.md`,
`test-support.md`, `.claude/rules/design/naming-symbols.md`; a rule past 80 lines splits by
`size-limits`.

- `double-chosen-by-first-yes`: the first yes decides — (1) a library's service: the seam the
  library gives, in its adapter's test only; (2) canned reads only: a Mock, `Layer.mock`;
  (3) the case asserts what a leaf was handed: the area's shared `record<Thing>()` Fake, calls in
  a `Ref`; (4) a repository whose reads change across steps: scripted reads in a `Ref`, never a
  double that interprets a `where`; (5) what the database accepts, refuses, races or rolls back:
  e2e. Glossary words only (Mock, Fake). The line "until a case passes a fake" links to it.
- `fixture-variant-is-a-spread`: a test spreads the area's default and overrides only its
  case's fields; a variant two files give one meaning moves to the area's fixture file, once.
- `test-file-reads-top-down`: imports → this file's constants and variants → one `<flow>`
  effect → a `describe` per method; a body is given, when (one call), then, blank lines between;
  assertions compare named values; no `beforeEach`/`afterEach`. Nothing about `it.layer`.
- A global stub (`vi.stubGlobal`, `vi.stubEnv`) only for a browser value no Effect seam reads.
- A bug's fix lands with a failing test at the lowest seam that owns the rule; an e2e case only
  for atomicity, a race or an adapter.
- `test-support.md`: "several tests" means the module's, not the file's; before writing a double
  or a fixture, read the area's testing folder. `failure-compared-whole`: a failure a double
  returned as is may be compared by reference.
- `naming-symbols.md#test-layer-is-a-layer-test-static`: a repository recorder returns
  `{ <handle>, mock }`, as `layer<Area>Test` takes repository mocks.

## L2 — One recorder per repository

### Shape

Report T2. `application/chat/__tests__/testing/chat-repository.test-fake.ts`: `rowOf(model)(value)`
(a read's row: `SchemaCodec.encode(model)(value).pipe(Effect.asSome)` as a thunk) and one
`record<Entity>Writes(reads?)` per repository (chats, messages, runs) returning
`{ <writes handle>, mock }`, writes kept in a `Ref`; never one merged recorder. `recordLogs`
stays on its array (its logger is synchronous). Every test that hand-rolls a repository write
recorder or `SchemaCodec.encode(<Model>)(…).pipe(Effect.asSome)` moves to them, one commit per
file or small group. Compile `rowOf` first.

### Notes

- [D:ai] One `recordCalls<Repository>(verbs, reads)` in `packages/testing` for every module,
  recording reads too, in place of the three chat recorders —
  `application/chat/__tests__/testing/chat-repository.test-fake.ts:28,54,73` (Design review,
  shown). Without it a second module copies the frame. Cost: the Shape's "never one merged
  recorder", tuples `[set, where]` in place of named `{ set, where }`, ~12 files again.
  Recommendation: keep three, decide when a second module has repositories. Awaits the owner.
  - [A] The owner, after seeing the code of both: "Код - ok".

## L3 — reply-chat without its own Run store

### Shape

Report T3. `reply-chat.service.test.ts:99-172` (`RunFilter`, `holdsWhere`, `storeRuns`,
`settle`) goes: reads come from a `Ref`, another writer is a `Ref.set`, a refused guard is the
case's own `update: () => Effect.die(…)`; `where.status` stays asserted through the runs
recorder's writes. Pilot on 2–3 cases, one with `settle`, as its own round. If the pilot reads
no simpler (more concepts or every case re-states the guard), stop with `BLOCKED:` and the pilot
diff; else convert the rest and delete the store.

## L4 — Shared fixtures and the interrupt helper

### Shape

Report T4, T5 (code), T6. `chat.test-fixture.ts` gains `runAt(status)` (one argument) and
`stranger`; other fields by spread at the call. `chatAt` in `chat.model.test.ts` wraps
`Option.some(runAt(status))`. `run.model.test.ts` uses `queuedRun`. Over-limit history stays
local to reply-chat. `interruptWhileHeld(held, flow)` beside `holdCall` in `chat.test-util.ts`
replaces the six copies. `reply-chat.service.test.ts:469-472` compares named records. e2e
`stranger` ids stay.

## L5 — Each rule once, at its lowest seam

### Shape

Report T7 and section 6. Worker `reply-to-message.handler.test.ts` keeps how handling ends, the
log level and the error tag, and drops Run writes and cause text. `Equal.equals` on
`Schema.Class` goes from the model tests; `sameMembers` stays. The "row diverged from schema →
decode fails" cases in `chat.service.test.ts` and `run.service.test.ts` go (covered by
`schema-row-codec.test.ts`); their `@ts-expect-error` model checks move to `chat.model.test.ts`
and `run.model.test.ts`. The where pass-through checks of `message.service.test.ts` and
`run.service.test.ts:158-180` become one ownership case (`userId` in the filter) per service;
NotFound stays. Keep `kernel/config/__tests__/config.test.ts:6-11` and the error-text tests.

## L6 — First property tests

### Shape

Report T8. `it.prop` over `ChatContextTokenizer.splitToCompact` (messages 1..8, limit
1..100000): the split keeps every message once, in order, and leaves at least one. `it.effect.prop`
round trip of each chat model through `RowCodec` from `Arbitrary` of the model; first check that
its DateTime and Override fields give arbitraries — a field that does not: `BLOCKED:` for that
model only. No lifecycle property for Run.

## L7 — apps/web tests

### Shape

Report T9. Drop `Effect.scoped` around test bodies (`vite.config.test.ts:57,85`,
`web.layer.test.ts:43`). Then one probe case: does `FetchHttpClient.Fetch` provided to the
test's effect reach a request of a component mounted by `TestHost.mount`? Yes: replace
`vi.stubGlobal('fetch')` with it. No: give the double where the component builds its client (a
test variant of `ApiClient.layer` over `HttpClient.make`), or, if that needs a production change,
`BLOCKED:`. `location` stays global, with its `afterEach`.

## L8 — LLM retry policy and the retry race

### Shape

Report T11, T12. `kernel/llm/__tests__/llm-call.test.ts`: `it.effect.each` over the policy of
`kernel/llm/llm-call.ts:26-58` (retryable failure asked again; `retryAfter` past 30 s not; a
third failure ends in `LlmError`; an unfinished answer is `LlmError`), under `TestClock`. The
adapter test `chat-assistant.llm.test.ts:217-301` keeps one case: the adapter calls the policy.
`apps/e2e/api/chat.e2e.ts`: two concurrent `retryRun` of one failed chat end `['queued',
'refused']`, a `HttpClientError` counted as refused only when `isDefectAnswer`, and the chat has
one active Run after.

## L9 — Knowledge for agents

### Shape

Report T13, T15. TSDoc stating role (Mock, Fake, fixture, util) and what it replaces on every
export of the testing folders and `packages/testing` that lacks one; `export *` barrels stay.
`docs/knowledge/roadmap.md` Later: Stryker, `flakyTest`, `layerMemory` per repository and PGlite
refused, each with its reason from report section 7.

## L10 — Test rules where tests are written and reviewed

### Shape

The owner, after L1–L9 were launched: "spawn agents to write/adjust rules where it will have
place to follow and take such level of test qualities and guides." Every test rule's `paths:`
covers every place tests and their support live; the `implementer`, the `reviewer` passes and the
lab's rail 4 link the test rules instead of restating them; `docs/knowledge/testing.md` is the
human guide (rings, choosing a double, where support lives, what not to test, how bugs are
caught, sources) and links the rules as their owner; `decisions.md` records "a double is chosen
by the first yes" and "a rule is tested once, at its lowest seam", each with its rejected
alternative. Size limits and `pattern-not-instance` hold.

## Knowledge

- No replays for this lab, on the owner's word ("don't replays").

- Review all (Intent, Hunt, Design, three Rules) ran on the whole branch; its fixes landed as
  `(REVIEW)` rounds. `rowOf` became `encodeRow` in `packages/testing`, `runAt` became `buildRunAt`
  (naming-symbols has no exemption for fixtures).
- L5.3 compares against `Chat.insert.Encoded`, not `ChatColumns`.
- L8's retry race drops `refuse_reply` before the race, so the winner ends `done`; it asserts two
  Runs, the first `failed`, at most one active.

## Later

- reply-chat's "reply after a cut" keeps its own chat and message store interpreting `id.gte` — `application/chat/__tests__/services/reply-chat.service.test.ts:543` — roadmap Later
- identity has no `record<Entity>Writes`; users' writes pushed by hand — `application/identity/__tests__/services/identity.service.test.ts:94`, `apps/api/__tests__/identity/identity.handler.test.ts:134` — roadmap Later
- `selectMany` rows encoded by hand; `encodeRow` covers one row — `context-chat.service.test.ts:38`, `chat.handler.test.ts:209` — roadmap Later
- a read's `where` pushed into an array by hand, no shared read recorder — `ask-chat.service.test.ts:357`, `chat.service.test.ts:141` — roadmap Later
- `generating` declared in two files; could be `runAt('generating')` — `reply-chat.service.test.ts:73`, `reply-to-message.handler.test.ts:41`, `ask-chat.use-case.test.ts:46` — done in L4.6
- two worker cases check one behaviour (a defect passes unlogged) — `reply-to-message.handler.test.ts:72,140` — roadmap Later
- `it.prop` types a `Model.Class` input as `unknown`; properties pass `Arbitrary.schema(<Model>)` — `application/chat/__tests__/domain/chat.model.test.ts:16` — roadmap Later (upstream draft candidate)
- the retry race pins today's 500 as a refusal; narrow once the 500-on-race fix lands — `apps/e2e/api/chat.e2e.ts:262` — roadmap Later
- the partial-unique-index paragraph names only asks; retries hit the same window — `docs/knowledge/database.md:229` — roadmap Later
- retryAfter limit checked at 31 s only — `kernel/llm/__tests__/llm-call.test.ts:65` — roadmap Later
- `summarise` has no case showing it goes through `LlmCall.ask` — `chat-assistant.llm.test.ts:214` — roadmap Later
- `test-writing.md` is at 80/80 lines; the next rule splits it — `.claude/rules/effect/test-writing.md` — roadmap Later
- `glossary.md` still names `layerChatTest` — `docs/knowledge/glossary.md:209` — roadmap Later
- `failure-compared-whole` says compare fields with `Struct.pick`, which returned `{}` for an `LlmError`'s `message` — `.claude/rules/effect/test-writing.md:48` — roadmap Later
- two handle names for one role: `.layer` on leaf fakes, `.mock` on repository recorders — `chat-repository.test-fake.ts:40` — roadmap Later
- recorders hold their `Ref` outside a layer, so a shared `layer(…)` block would share calls (Effect's `ai-docs/src/09_testing/20_layer-tests.ts:16`) — `chat-assistant.test-fake.ts:23` — roadmap Later
- reads of a repository recorded in each file's own `Ref`; a shared read recorder waits on the [D:ai] in L2 — `chat.service.test.ts:129` — roadmap Later
- commit `c4a1a6d900`'s subject is 53 characters and `225962db54`'s body names no command; left, as seen commits are not amended — roadmap Later
