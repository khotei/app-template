# L32: Spy for the recorders, the Shape and its reviews

A `shaper` (`opus high`), a Rules reviewer (`opus medium`), a Design reviewer (`opus high`), the shaper again; 1,001,146 tokens.

# L32: Spy in the doubles, the Shape (revised)

**Verdict: Spy simplifies, modestly, and mostly in the cases.**

| Built and green, `.ts` only | Files | Lines | Where the gain is |
|---|---|---|---|
| **L32**: chat, its handlers in `apps/`, the helper, the rule | 15 | +219 −309 (−90) | 11 test files −91; the support files +1 |
| **L33**: the other modules | 18 | +202 −234 (−32) | 14 test files −29; 4 support files −3 |

- **Shared recorders barely shrink.** Chat's two lose 11 lines, and the 12-line helper takes them back. Answering logic (guard, written time, `before`) stays whole.
- **The first draft was wrong in two ways.** It showed −169, partly by making the assertions worse. It also missed a third way of keeping calls: arrays filled by `Effect.sync(() => void calls.push(…))` in the tests of `apps/api` and `apps/queues`.
- **What a writer must know drops from two forms to one.** Today it is a `Ref` with `Arr.append`, or an array with `push`. After, it is `Spy.effect`, read by `ranWith`. A `Ref` means only "state the double answers from". After L33 all 11 `Ref.make…` lines under `__tests__` are of that kind.
- **Expected values do not change.** `ranWith` hands back the kept values themselves, not tuples, and is read with `yield*`.

I recommend building L32, then L33.

### Already there
- `Spy` is in the pinned `effect` 4.2.2 (`repos/effect/packages/effect/src/testing/Spy.ts`), so no dependency is added.
- No use of it in the project's code, rules or docs. Searched: `Spy|effect/testing`.

### Decisions

**Rule and doc lines the step changes.** The Intent's No-gos ask your word for these.

1. **`effect-double-is-a-layer`** (`.claude/rules/tests/effect.md`, 119 → 118 lines). How a recorder keeps its calls moves out into its own rule. The `Layer.mock(OrderRepository, {})` clause stays.
   - Requirement: "or a recorder that keeps its calls in a `Ref`" → "or the layer a recorder hands back".
   - Purpose: "every recorder takes one form, read with `yield*` …" goes.
   - Tier: "`Layer.mock` or a recorder in a `Ref`" → "`Layer.mock` or a recorder's layer".

2. **New rule in `.claude/rules/tests/doubles.md`** (87 → 105 lines). Its cost is 18 lines loaded with every test, naming an API marked unstable.
   ```
   ### effect-recorder-keeps-in-a-spy
   - **Subject:** what a double in a test of Effect services holds: the calls it keeps for the case to
     assert, and the state it answers from.
   - **Requirement:** the calls are kept in a spy (`Spy.effect`), read by its runs (`Spy.runs`), never
     by its calls (`Spy.calls`, `Spy.args`). The spy is the double's method, or takes what the method
     keeps, where that is not its one argument as handed (a write its guard has passed, each row of a
     list, several arguments as named fields, one order over two methods). A `Ref` holds only what
     the double answers from, a history of calls included:
     `Ref.update(reads, Arr.append(where))` beside `Effect.succeed(order)` → a spy; beside
     `[first, second][reads.length]` → the same `Ref`, which the case then reads.
   - **Applicability:** Effect 4 from 4.2.2, which marks `Spy` unstable.
   - **Purpose:**
     - a spy keeps calls in their order with no code of the double's own, and one form for every
       recorder leaves its writer and its reader nothing to choose;
     - `Spy.calls` and `Spy.args` list an effect that was built and never run, so a lost write passes,
       and list once an effect that ran twice.
   - **Tier:** strict: a spy is read by its runs; form: a spy or a `Ref`.
   ```

3. **`application/CLAUDE.md`**, Tests (stays 110 lines). "`packages/testing` holds" gains "`ranWith` (what each run of a one-argument spy was handed),". The recorder shapes `{ …, layer }` and `{ …, mock }` stay true.

4. **Docs:**
   - `docs/knowledge/testing.md`, row (3): "a Ref in the file" → "a Spy in the file".
   - `docs/knowledge/glossary.md`, Fake: "over a `Ref`" → "over a `Spy`".
   - `docs/knowledge/roadmap.md`: "recorders hold their `Ref`" → "their spies", its anchor → `:26`; the item on reads kept in each file's own `Ref` goes.
   - L33 also drops "how a mock's calls are recorded" from the open item on one job done two ways, and moves the meter test's anchor to `:212-249`.

`scripts/CLAUDE.md`, `cases.md`, `verdicts.md`, `source.md` and `architecture.md` need no edit.

**Part 506 (L20's choice 4) is half reopened.** You closed it as "`recordSpawner` stays an effect and the recorder's construction stays unwritten".
- The first half stands. `recordSpawner` counts its history to pick the next answer, so the new rule keeps it on a `Ref`, untouched.
- The second half is reversed on your later word (part 512): how a recorder keeps its calls is now written.

**First of its kind:** `ranWith` in `packages/testing`, searched `Spy|effect/testing`.
```ts
export const ranWith = <Args extends readonly [unknown], A, E, R>(
  spy: (...args: Args) => Effect.Effect<A, E, R>,
): Effect.Effect<ReadonlyArray<Args[0]>> =>
  Effect.sync(() => Arr.map(Spy.runs(spy), ({ args: [handed] }) => handed))
```

**Choices made for you**

- `[N:ai] Assumed:` **where the line between a spy and a `Ref` runs.**
  - Options: (a) a spy keeps calls, a `Ref` holds what the double answers from; (b) a spy only where it is the whole method.
  - Units: every recorder. Under (b) the write recorders and the order logs stay on `Ref`.
  - Pick: (a), one question a writer can answer. It departs from no other rule.
- `[N:ai] Assumed:` **how two arguments are read.**
  - Options: tuples `[run, where]`; named fields `{ run, where }` handed to the spy.
  - Units: the update recorders and the `select` spies.
  - Pick: named fields, as `assertion-sees-what-it-claims` asks. `ranWith` refuses a spy of two arguments at typecheck, an optional second included.
- `[N:ai] Assumed:` **`Ref`s and arrays inside one case are in scope.**
  - Units in chat and its handlers: 17 `Ref`s, 11 arrays and one `let` counter go. Five `Ref`s in the unit tests stay, listed under How.
  - Pick: yes, because that is where the gain is.
- `[N:ai] Assumed:` **`scripts/` follows the same rule, in L33.**
  - Options: exempt tools in the rule; convert `recordRemovals`.
  - Pick: convert. It is +7 −7 in one file with no test edited, against one more line in a rule. Part 491 asks the simpler option, and here the two cost the same.

`[Q:ai]` **After L32, may L33 cross modules in one step?** Rail 5 allows one module a step. L33 touches usage, identity, user, `packages/aws`, `kernel/llm` and `scripts`, for −32 lines of one form. I recommend yes. Divided by module it would be six steps. Without L33, the code outside chat contradicts the new rule.

**Map rows**
- **L32**, below.
- **L33**, "The other modules' doubles keep calls in spies". Visible: every `Ref.make` under `__tests__` is state a double answers from. It is already built and green in the copy as two commits: application with `apps/api`, then packages, kernel and scripts.

### What

Goal: a double keeps the calls a case asserts in a spy, read by its runs. Every case checks what it checked before.

**Examples**
- Given a spied `getOne`, When the controller reads a Run, Then `yield* ranWith(getOne)` is `[{ chatId, id, userId }]`. Seam: `UserChatController.getRun`.
- Given a guard that dies, When the reply completes its Run, Then `runs.updates` lists the started write alone. Seam: `ReplyToMessageUseCase.reply`.
- Given a title whose update is built and never run, When the case reads `chats.updates`, Then it is `[]` and the case fails. Seam: `TitleChatUseCase.title`.

**Simplest recorder**
```diff
 export function recordChatReads(found: Chat) {
-  const reads = Ref.makeUnsafe<ReadonlyArray<ChatWhere>>([])
-  return {
-    mock: {
-      getOne: (where: ChatWhere) =>
-        Ref.update(reads, (all) => Arr.append(all, where)).pipe(Effect.as(found)),
-    },
-    reads: Ref.get(reads),
-  }
+  const getOne = Spy.effect((_where: ChatWhere) => Effect.succeed(found))
+  return { mock: { getOne }, reads: ranWith(getOne) }
 }
```

**One that answers** (`recordRunWrites`): the guard still runs first, so a refused write is not kept.
```diff
-  const updates = Ref.makeUnsafe<
-    ReadonlyArray<{ readonly run: Run; readonly where?: RunUpdateWhere }>
-  >([])
+  const updates = Spy.effect(
+    (_update: { readonly run: Run; readonly where?: RunUpdateWhere }) => Effect.void,
+  )
     guard(where).pipe(
-      Effect.andThen(Ref.update(updates, (all) => Arr.append(all, { run, ...keepWhere(where) }))),
+      Effect.andThen(updates({ run, ...keepWhere(where) })),
```

**A case that reads calls**
```diff
-      const wheres = Ref.makeUnsafe<ReadonlyArray<RunWhere>>([])
+      const getOne = Spy.effect((_where: RunWhere) => Effect.succeed(queuedRun))
-        assert.deepStrictEqual(yield* Ref.get(wheres), [
+        assert.deepStrictEqual(yield* ranWith(getOne), [
           { chatId: chat.id, id: queuedRun.id, userId: owner },
         ])
-      }).pipe(
-        Effect.provide(
-          layerChatTest({
-            runs: {
-              getOne: (where) =>
-                Ref.update(wheres, (all) => Arr.append(all, where)).pipe(Effect.as(queuedRun)),
-            },
-          }),
-        ),
-      )
+      }).pipe(Effect.provide(layerChatTest({ runs: { getOne } })))
```

### How

**L32** (lines at `ac39eec37f`; `T/` is `application/core/chat/__tests__/`). Fit (a) means Spy replaces the recorder whole. Fit (b) means it replaces the keeping and the answering stays.

| Unit | Fit | Change | Neighbour |
|---|---|---|---|
| `packages/testing/spy.test-util.ts` `ranWith`, and its `index.ts` line | new | as above | file form `packages/testing/schema.test-util.ts:30`; use of Spy first of its kind |
| `T/testing/chat-assistant.test-fake.ts` | b | three spies; an unanswered method is still left out, so `UnimplementedError` still names it | itself `:15` |
| `T/testing/chat-repository.test-fake.ts` `recordInserts` | b | a spy takes each record; `before` still runs first | itself `:36` |
| same, `recordChatWrites` | b | spies `updates`, `deletes` | itself `:53` |
| same, `recordChatReads` | a | `getOne` is the spy | itself `:98` |
| same, `recordRunWrites` | b | spy `updates`, after the guard | itself `:149` |
| `T/controllers/user-chat-controller.test.ts` | – | seven `Ref`s → spies or `recordChatReads` | `chat-repository.test-fake.ts:98` |
| `T/services/`: `chat-context-reader`, `run-limiter` | – | own `Ref`s → spies | same |
| `T/use-cases/`: `ask-message`, `reply-to-message`, `retry-message`, `title-chat` | – | own `Ref`s and one `let` counter → spies | same |
| `T/infra/adapters/chat-assistant.llm.test.ts` | – | the usage recorder → a spy | same |
| `apps/api/__tests__/chat/chat.handler.test.ts` | – | nine arrays → spies | same |
| `apps/queues/__tests__/chat/`: `chat-initialized.handler`, `reply-to-message.handler` | – | one array each → a spy | same |

**Stay on `Ref` (c):**
- In chat, five in the unit tests: `requests` (`chat-assistant.llm.test.ts:25`); `finished`, `chatReads`, `chatsRead` with `messageWheres`, and `found` (`reply-to-message.use-case.test.ts:146`, `:448`, `:620`, `:621`, `:760`). `chatsRead` and `messageWheres` are one case's pair, so the count of lines is six.
- Elsewhere: `sentAt` (`llm-call.test.ts:46`), `left` (`queue-poll.test.ts:80`), `builds` (`queues.test.ts:64`), `recordSpawner`, and the cookie jar of `apps/rest-api`.

**L33 recorders:** `recordLlmUsageSums`, `recordRemovals` and `recordMessages` are (a). `recordBilledOwners` is (b).

### Why, and the risks

- **`Spy.args` would pass a lost write.** I built the title's update without running it.
  - The `Spy.args` version passed 3 of 3; the runs version failed.
  - `make typecheck` catches the bare dropped `yield*` (`floatingEffect`), but reported no error once the effect was assigned.
  - Read by `Spy.args`, 11 of the 504 cases also fail on correct code.
- **No case got weaker or stricter.** Over 22 mutations of chat's use cases, the base and the Spy version failed exactly the same cases each time.
- **The API is unstable.** The project leans on `Spy.effect` everywhere, and on `Spy.runs` in the helper and one case. I expect a renamed export to fail typecheck and changed behaviour to fail the cases; neither was run.
- **History lives outside Effect.** Vitest runs a file's cases at once, so a shared spy would mix them. A search found no spy at module level. The 25 changed test files ran 20 times with no failure (198 of 198 each). The hazard is the same as with `Ref.makeUnsafe`.
- **`Layer.mock`** takes the spy as the method, and `{ …, mock }` stays.
- **Laziness and order.** Nothing is kept until the effect runs. `before`, the guard and the written time keep their places.
- **Behaviour added:** none, in production or in support.

### Build, in order

1. `:white_check_mark: test(chat-domain-unions): L32.2 Keep the calls chat's doubles take in spies`: read `ranWith`, then the rule, chat's support, its tests, then the docs.
2. `:white_check_mark: test(chat-domain-unions): L32.3 Spy on the calls chat's handlers make`: `apps/api` and `apps/queues`.

Each state, and both of L33's, gave typecheck, lint and Markdown lint exit 0 and 504 cases passed. The numbers assume this Shape is `L32.1`.

**Visible check:** `make test-unit` passes 504 cases, as before. `git grep -n "Ref.make" -- 'application/core/chat/**/__tests__/**'` lists six lines, each state a double answers from, and `git grep -n "\.push(" -- 'apps/api/__tests__/**' 'apps/queues/__tests__/**'` lists none.

### Files
- **Final diff, L32:** `/private/tmp/claude-501/s/964436684703/scratchpad/l32-shape/shaper/l32-final.diff`
- L33: `/private/tmp/claude-501/s/964436684703/scratchpad/l32-shape/shaper/l33-final.diff`
- Both together: `/private/tmp/claude-501/s/964436684703/scratchpad/l32-shape/shaper/l32-l33-final.diff`
- The copy, with one commit per build state: `/private/tmp/claude-501/s/964436684703/scratchpad/l32-shape/shaper/series`

### Unverified
- `make check`, the e2e run and the docs' link check were not run.
- Whether the new rule changes what an agent writes was not tried.
- Of the rules `make review-rules` lists for these files, I read the four rules-for-rules files' text that bears on rule edits, most of the tests rules, and parts of names, functions and simplicity. The rest I did not read.

### Findings decided

**Rules reader**
- **R1, taken.** Tuples are gone; two arguments reach the spy as named fields, and the helper refuses a two-argument spy.
- **R2, taken.** The `{}` clause stays.
- **R3, taken.** The spy has its own block in `doubles.md`, with its Applicability and a Purpose that says why a spy.
- **R4, taken.** The rule says a history the double answers from stays a `Ref`, with an example. The sites are listed.
- **R5, taken in part.** `Spy.calls` is banned beside `Spy.args`. The exit filter is declined: the spy sits after the guard, so a refused write never enters it.
- **R6, taken.** Part 506 is stated in both halves.
- **R7, taken.** Divided into L32 and L33; L33's own width is the question put to the owner.
- **R8, taken.** The default die is dropped; `Layer.mock` gets only the answered methods.
- **R9, taken.** Rule, docs and chat's code are one commit, and the listed split is the one checked. The `application/CLAUDE.md` shape no longer changes.
- **R10, taken.** `recordRemovals` is converted in L33, so no exemption is needed.
- **R11, taken in part.** (a) and (c) are edited. (b) is declined: the recorders' shapes no longer change, so `architecture.md:364` is as true as before.
- **R12, taken.** Neighbours have lines, the files are listed and each Example names its seam. The two omitted sites are now spies.
- **R13, taken.** The two lines it tagged `open` are settled differently: in-case `Ref`s stay an Assumed line, and the dropped `mock` wrapper is withdrawn.

**Design reader**
- **D1, taken by another route.** The spy takes the write after the guard, so `writtenRuns` and the overload reorder go, with no extra `written` member.
- **D2, taken.** An unexpected `assistant.reply([])` again fails with `Unimplemented method "reply"` (run).
- **D3, taken.** The generic is gone and the old signature stays.
- **R1, taken.** Same as the rules reader's R2.
- **R2, taken.** By conversion, not exemption: no line changes in total.
- **R3, taken.** Same as the rules reader's R6.
- **D4, taken by removing the cause.** Inserts are still kept row by row; both of its mutations fail 0 cases on the base and on the Spy version.
- **D5, taken.** The evidence now comes from `application/`, and `floatingEffect` is named.
- **N1, taken.** Both anchors are updated in the commits that move them.
- **N2, taken.** That line no longer describes a changed shape.

## The reviews' verdicts

- rules: Yes, "half right" is supported: the diff shows one-method doubles written in a case shrink clearly, while recorders that answer keep their logic. The Spy.args trap is real (my probe: args 1, runs 0 for an effect never run).
I would not build it as drawn. The code is green in my copy (504 unit tests, typecheck, lint), but the two-argument reads break assertion-sees-what-it-claims unnamed (R1), and the new rule text drops a live clause, reads two ways and leaves the refused-write trap open (R2 to R5).
Fix the rule text, settle R1 with the owner, say that half of part 506 is reopened (R6), divide the step or name the departure from rail 5 (R7), and fold the docs commit into the code; then the middle size is buildable.

- design: 1. The verdict "half right" holds. In my own copy the diff gives 504 passed, clean typecheck and lint, and the counts I checked match (.ts +443 -612, Refs in unit test files 63 to 40). The 17 rewritten test files ran 20 times with no failure. Of 21 mutations of chat's use cases, base and Spy failed the same tests on 20; the 21st made only the Spy tests stricter.
2. The gain is in cases that write their own double (user-chat-controller.test.ts -43 lines). The largest reader, reply-to-message.use-case.test.ts, grows by 17 and still holds 7 Refs. A test writer now needs Ref, Spy.effect, ranWith, writtenRuns and "never Spy.args". That is fewer lines but not fewer ideas.
3. I would build the recommended size, but not exactly as drawn. First split the guard from the recorded Run write (D1), keep the unanswered method's name in the failure (D2), drop the needless generic (D3), and settle the rule text (R1, R2, R3). "Do not adopt" is not the honest answer: a hand-written recorder helper would only rebuild a module of the pinned library.

## Unverified

- rules: Rules read whole and judged: tests/effect.md, doubles.md, cases.md, source.md, verdicts.md, levels.md and backend.md; rules-for-rules.md, layers-and-form.md and set-and-loading.md; simplicity.md. Findings came from effect.md (R2, R3, R5), verdicts.md (R1), doubles.md and simplicity.md (R8), layers-and-form.md (R3, R4), set-and-loading.md (R2) and rules-for-rules.md (R10). For cases.md, source.md, levels.md and backend.md: none.

- rules: Read only in part: effect/layers.md, typescript/typescript.md, principles/comments.md. The other Effect and principles rules were not read against the drawn code, so they are inconclusive. I did not run make review-rules for the instruction files.

- rules: I did not re-run the shaper's mutation of StageService.reset, the sizes of the rejected variants (f1, f2, full), or the three-commit split.

- rules: make check, make doc-lint, the e2e run and the docs' link check were not run.

- rules: I did not open every one of the 40 remaining Refs in packages/aws and kernel/llm to confirm that none keeps one method's arguments exactly as handed.

- rules: Whether the new rule text changes what an agent writes was not tried.

- rules: Commit subjects are 31, 37 and 39 characters past the prefix and round id, within 50. That L32.1 is the Shape's own round is the Shape's assumption.

- design: The smaller size, only the cases' own doubles with the shared recorders left alone (about -112 lines), was not built alone by me or by the shaper. That it leaves one case reading doubles in two ways is reasoning.

- design: make check, the e2e run and the docs' link check were not run, as the brief's limits say.

- design: The two-commit split (L32.3, L32.4) was not rebuilt. I ran only the whole recommended diff.

- design: The mutation comparison covers chat's use cases only: 21 mutations, run over the use-case and service tests. Usage, identity, user and apps/api were checked by the 20 green runs and by reading the diff.

- design: The Shape's claims about StageService (the reset mutation, and the failure on the unmutated tree under Spy.args) were not rerun. I read only that `removeAppEnv` is built when the layer is built.

- design: Checked by a probe and matching the Shape: Layer.mock hands through the same function; Spy.runs is live, while Spy.args and ranWith return new lists; a class instance and a literal of its fields compare equal under deepStrictEqual; an object mutated after the call changes in the history; a spy shared by two concurrent cases mixes histories exactly as a shared Ref does; a spy inside Layer.sync did not mix between two cases that each provided the layer.

- design: A pending effect is recorded as a run with no exit, and as a Failure once interrupted. No converted case uses awaitCalls, awaitRuns, awaitCall or awaitExit, so their missing time limit does not matter here. I found no case that asserts a call which never returns.

- design: Failure messages on a wrong argument are about as clear as before: the same diff body, but positions in a tuple replace the names `chat` and `where`. I compared this on one case, title-chat's update without its where.

- design: The Shape's `Assumed:` lines were not tagged against the rules one by one. This pass was Design only.

- design: All my copies are under /private/tmp/claude-501/s/964436684703/scratchpad/l32-shape/design/ (base, copy, alt). I edited nothing in the repository.

## The findings

- rules/R1 [rule] Shape, What, "Some reads get worse" and the ranWith row; .claude/rules/tests/verdicts.md:54-58, 94 at ac39eec37f: The drawn reads break a line the Shape never names. assertion-sees-what-it-claims (this clause is form tier) says the expected value is "never a tuple whose positions nothing in the assertion names (a recorded call as `['charge', orderId]` ...), which takes named fields instead". The step turns named fields into exactly such tuples. The Shape reports this only as a worse read, not as a rule it departs from. It also uses the same argument ("turn named fields into positions") to keep recordBilledOwners on Ref, so it contradicts itself. The clause is form, but the neighbours today use named fields ({ run, where }, { chat, where }, { options, where }), so nothing outvotes the text. One-argument methods ([[x]]) are a milder case. Methods with two arguments are the clear break. || shown: l32-recommended.diff: ask-message and retry-message `[{ run: failed, where: { status: ['queued'] } }]` -> `ranWith(runs.update), [[failed, { status: ['queued'] }]]`. title-chat `{ chat: ..., where: { title } }` -> `[new Chat(...), { title: Option.none() }]`. user-chat-controller listChats `{ options: ..., where: ... }` -> `[{ userId: owner }, { orderBy: EntityOrder.latest }]`. The same change is in chat-context-reader and reply-to-message. || fix: Put this under Decisions as a rule the step departs from, with its cost. Then either (a) reads of two-argument methods name the fields, for example `Arr.map(ranWith(runs.update), ([run, where]) => ({ run, where }))` or a naming function passed to the helper, with the line count redone; or (b) the owner accepts a detail in that rule's Applicability that a spy's argument list is compared in the method's parameter order. Doing neither leaves two rules asking for different things in one case.

- rules/R2 [rule] Shape, Decisions 1, Requirement text of effect-double-is-a-layer: The new text silently drops the clause "(`Layer.mock(OrderRepository, {})` when the case calls none of its methods)". The Shape says only that it departs from the Ref form and drops one Purpose item. The dropped clause is live guidance: it tells a writer what to provide for a service the case must not call. It was cut in an edit that lands the file exactly on 120 lines, and instruction-file-within-its-limit says "No line that earns its place is cut to bring a file within its limit". || shown: The effect.md hunk in l32-recommended.diff removes the parenthesis. `git grep -n "Layer.mock([A-Za-z]*, {})" ac39eec37f -- '*.ts' ':!repos'` finds application/core/chat/__tests__/testing/chat.test-layer.ts:71, 76 and 77. With the diff applied in my copy, `wc -l` gives 120 for effect.md. || fix: Keep the `{}` clause. Make room by moving the spy requirement out (see R3), not by cutting. If the cut is meant, name it and its reason under Decisions.

- rules/R3 [rule] Shape, Decisions 1, the whole new block: The block now holds two properties: a double is a Layer given through the open construction, and a recorded method is a spy read by its runs, with its own strict clause. rule-is-one-trait asks for one requirement per block. The Purpose says why Spy.args is banned but never why a spy is used rather than a Ref, so the form clause carries no reason. The text also names an API that exists only since 4.2.2 and is unstable, under an Applicability that says "Effect 4". || shown: Proposed Tier: "strict: a double reaches the units under test through their open construction, a spied effect is read by its runs; form: a spy or a `Ref`". Spy.ts header: "@stability unstable", "@since 4.2.2". At ac39eec37f, .claude/rules/tests/doubles.md has 87 lines and the same `paths:` as effect.md. || fix: Leave effect-double-is-a-layer with a one-phrase change (`Layer.mock(...)`, or a recorder's layer). Write the spy requirement as its own block (for example `effect-recorder-is-a-spy`) in doubles.md, or in a file split from effect.md with the same scope. Give it an Applicability of "Effect 4, from 4.2.2, where `Spy` is marked unstable" and a Purpose that says what a spy gives over a Ref.

- rules/R4 [rule] Shape, Decisions 1, "A method whose arguments the case asserts as handed is a `Spy.effect` ... what a double answers from ... is a `Ref`": A writer can apply this line two ways when a method both answers from its history and has its arguments asserted. The Shape's own diff leaves two such methods on Ref. Read by the first clause they must be spies; read by the second they must be Refs. line-read-two-ways-has-an-example (strict) then asks for an example, and there is none. || shown: Shaper's copy, reply-to-message.use-case.test.ts:461-469: getOne keeps each `where` in `chatReads` and answers by `all.length - 1`; line 486 asserts `yield* Ref.get(chatReads)` equal to the two wheres. Lines 637-649 and 659 do the same with `messageWheres`. || fix: State which side wins, for example "a method that answers from its own history keeps it in one `Ref`", or make it a spy that answers by a counter. Add one short wrong -> right example. List these two sites among the Refs that stay, since "state a double answers from (found, finished, left)" does not name them.

- rules/R5 [rule] Shape, Decisions 1, "read by `Spy.runs`, never `Spy.args`": The strict clause closes one trap and leaves two open. (1) `Spy.calls` lists a built-but-never-run effect just as `Spy.args` does, and it is not banned. (2) `Spy.runs` also lists a run that failed or was refused, which the Ref recorder of Run updates did not keep. The Shape had to add writtenRuns for this. The rule says nothing about it, so the next writer who follows the rule will count a refused write as written. || shown: Probe in my copy, now removed, with a guard that dies and an effect built but never run: `builtArgs: 1, builtCalls: 1, builtRuns: 0, refusedRanWith: 1, writtenRuns: 0`. || fix: Write "read by its runs (`Spy.runs`), never by its calls (`Spy.calls`, `Spy.args`); a case about what was written keeps the runs whose exit is a success". Have the Purpose name both failures.

- rules/R6 [intent] Shape, Decisions, Assumed "`scripts/` stays on `Ref`" ("as part 506 closed it"): The brief asks the Shape to say plainly where the step touches L20's closed choice 4. It says only that recordSpawner stays an effect. The other half of that decision was that "the recorder's construction stays unwritten". The new rule line writes it: a recorder's method "is a `Spy.effect` made for that case". That reopens the closed half, and the Shape does not say so. || shown: lab.md Knowledge at ac39eec37f, part 506: "`recordSpawner` stays an effect and the recorder's construction stays unwritten". The Shape mentions part 506 once, for recordSpawner alone. || fix: Add to Decisions: "This reopens half of part 506. The construction of a recorder that keeps arguments is now written (a spy made in the case), on the later word of part 512. recordSpawner's half stands." On his yes, the new [D] strikes that clause in Knowledge.

- rules/R7 [rule] Shape, How and Build; .claude/skills/lab/SKILL.md, rail 5: The step is larger than one Shape may settle, and the Shape does not say so. Rail 5: "A step is the largest change one Shape settles: at most one module, with its callers in the apps and any module that cannot change apart from it". This step edits chat, usage, identity, user and the aws queue fake. The Shape's own commit split shows usage, identity and user can change apart from chat. The shaper's definition then asks for the division as Map rows and the Shape of the first alone. || shown: `grep '^diff' l32-recommended.diff` lists files under application/core/chat, application/generic/identity, application/generic/user, application/supporting/usage, apps/api, packages/aws/queue and packages/testing. L32.3 and L32.4 are said to be green separately. || fix: Divide it: one step for chat with the queue fake, ranWith and the rule, and one for usage, identity and user with apps/api. Or put the size to the owner as a named departure from rail 5.

- rules/R8 [rule] Shape, row `chat-assistant.test-fake.ts`, "an answer left out is a die"; Behaviour added: The default `= unanswered` hand-builds what Layer.mock already gives (a method left out dies with UnimplementedError, the first Purpose of effect-double-is-a-layer). It adds a default the request does not name. behaviour-only-as-asked (strict): "no default, fallback ... that neither the request names nor a rule requires". It also makes the fake hold all three methods in every case, against "each holds only the flow's operations" (double-is-the-plainest-for-its-job, strict). A stray call still fails, so that rule's purpose survives, but the text is bent and the Shape names neither rule. The Shape itself says these lines need no Spy. || shown: Diff: `const unanswered = Effect.die(new Error('the case answers no such call'))` and `Layer.mock(ChatAssistant, assistant)` with all three methods always given. Shape: "About 6 of `recordChatAssistant`'s 15 saved lines need no Spy". || fix: Drop the default from this step and give Layer.mock only the spies whose answer the case passes, as today. Otherwise propose it to the owner as its own item. Do not count those 6 lines as Spy's gain.

- rules/R9 [rule] Shape, Build, in order: L32.2 then L32.3 and L32.4: The commits separate a rule and its docs from the code they describe. After L32.2 the rule, testing.md and glossary.md describe spies while every double is still a Ref. After L32.3 application/CLAUDE.md says a repository's recorder returns the methods themselves, while recordLlmUsageSums still returns { mock, sums } until L32.4. one-change-per-commit (strict: whole) asks for one unit of change "its tests and docs with it". The split as listed was also not the one checked. || shown: Shape: "I checked this split in a fresh copy with the docs folded into commit 2". At ac39eec37f llm-usage-repository.test-fake.ts returns `{ mock: { sum }, sums }`, and the Shape puts it in L32.4. || fix: Fold L32.2 into the first code commit, which is the state that was run. Either convert recordLlmUsageSums there too, or move the application/CLAUDE.md line to the last commit.

- rules/R10 [missing] Shape, Assumed "`scripts/` stays on `Ref`", recordRemovals: The Shape admits recordRemovals fits the new rule and leaves it as a Ref, citing one neighbour. The new rule loads on scripts/**/__tests__/**, so the next reviewer or writer there meets the difference again. difference-ends-in-rule-or-code (strict) asks for one of three ends, or an item of open work "naming each rule and each place". The Shape gives neither. || shown: effect.md `paths:` includes "scripts/**/__tests__/**". scripts/__tests__/testing/cli.test-layer.ts, recordRemovals: `remove: (path) => Ref.update(removed, (paths) => Arr.append(paths, path))`. || fix: Either exempt it in the rule in project-neutral words (for example, a developer's tool's double may keep its calls in a Ref), or add a Later line naming the rule and the file.

- rules/R11 [missing] Shape, Decisions 5 (roadmap) and the list of doc lines: Other lines about recorders are touched and not named. (a) roadmap.md:1114-1116, open item: the code does one job two ways, "how a mock's calls are recorded" among them. This step settles part of it and leaves two forms by design. (b) architecture.md:364 describes a test fake as "one service's stateful fake, returning its handle with its layer"; repository recorders already returned a mock with no layer, and now return bare methods. (c) The roadmap line the Shape edits keeps the anchor `chat-assistant.test-fake.ts:23`, which after the change points into the parameter type. || shown: git grep at ac39eec37f over docs/knowledge for recorder, Ref and test-fake; the roadmap.md hunk of l32-recommended.diff keeps `chat-assistant.test-fake.ts:23`. My searches of .claude/rules, .claude/skills, .claude/agents and every CLAUDE.md found no other line made false: doubles.md:47 and 76, cases.md:79, comments.md:44, the root CLAUDE.md:71 and scripts/CLAUDE.md stay true. || fix: Add (a) and (b) to the list of doc lines, and point (c) at the recorder's function.

- rules/R12 [nit] Shape, How table, Examples, "The 40 Refs that stay": The form asks for more than the rows give. Only two rows cite a neighbour with a line (uuid.test-util.ts:7 and runMoves:43); the others say "same file" or give a name. Seventeen test files share one unlisted row with no neighbour. The Examples do not name the seam that tests them, which step.md asks. The four kinds of staying Refs omit two one-order-over-two-methods cases: register-user.use-case.test.ts:18 and user-chat-controller.test.ts:166 (listMessages). || shown: SKILL.md, Every move step 5: "each row a unit and its neighbour, the `path:line` of an existing unit of the same kind". step.md: "each naming the seam that tests it". A grep of Ref.make in the shaper's copy gives 40 lines, those two among them; the Shape names only ask-message, retry-message and refresh-llm-price for that kind. || fix: Give each row a path:line, list the 17 files, name the seam of each Example, and add the two sites to the first kind.

- rules/R13 [nit] Shape, the five Assumed lines (tags the Rules pass owes): Tags. OPEN: "Refs in a single test's body are in scope" (scope and taste; no line settles it). OPEN: "a repository's recorder returns the methods, no mock wrapper" (taste; application/CLAUDE.md:106 says `{ …, mock }` and is the line being changed). DECIDED, with a break: "one helper ranWith", settled by test-support-lives-with-its-users (a helper where two or more files repeat its steps), but what it returns meets R1. DECIDED: "scripts/ stays on Ref", by the owner's part 491, subject to R6 and R10. DECIDED: "recordBilledOwners stays on Ref", by assertion-sees-what-it-claims (named fields). None is a `pull` or `against intent`. || shown: .claude/rules/tests/doubles.md:65-66 "A helper is written only where the cases of two or more test files would each repeat its steps"; .claude/rules/tests/verdicts.md:54-58; the brief's quote of part 491. || fix: Write each line under its tag in lab.md, the two open ones first.

- design/D1 [design] How table, rows `recordRunWrites` and `writtenRuns`; application/core/chat/__tests__/testing/chat-repository.test-fake.ts:101-140 and chat.test-util.ts:43-52 after the diff: Strong. Spying on the whole `update` puts the guard inside the spied effect, so refused writes enter the history. That causes three extras: a second reader `writtenRuns` that filters on `exit._tag`, a reversed overload order with a comment, and two readers that disagree on one spy (`ranWith(runs.update)` lists refused writes, `runMoves(runs.update)` does not). It also bends the Shape's own rule text: what a double 'keeps otherwise' is not a spy of the arguments as handed. || shown: I built the alternative in my own copy, `design/alt`: `const written = Spy.effect((run, _where?) => Run.makeEffect(...)...)`, `updateOne = (run, where) => Effect.andThen(guard(where), written(run, where))`, returning `{ insert, update, written }`. `writtenRuns` and the overload comment go, and the overloads return to their old order. Result: typecheck and lint clean, 504 passed, 4 lines shorter than the recommended diff. Its failing tests equal base's on the same 20 mutations of chat's use cases. Cost: the recorder returns one member, `written`, that is not a repository method. || fix: `recordRunWrites` returns `{ insert, update, written }`. `written` is the spy each Run write reaches once `guard` has passed it, and cases read `ranWith(runs.written)` and `runMoves(runs.written)`. Delete the `writtenRuns` row and the overload note for Run. The overload note stays for `recordChatWrites`.

- design/D2 [design] How table, row `chat-assistant.test-fake.ts`: 'an answer left out is a die'; chat-assistant.test-fake.ts:10 after the diff: Strong. The shared default die makes the failure less clear than before. An unexpected call used to name the service, the method and the calling line. Now it names none of them. The Shape mentions the replacement under 'Behaviour added' but not this loss. || shown: I added an unexpected `assistant.reply([])` to title-chat.use-case.ts and ran its test file in both copies. Base: `UnimplementedError: @app-template/application/core/chat/infra/adapters/ChatAssistant: Unimplemented method "reply"`, with a frame at `title-chat.use-case.ts:60:14`. After the diff: `Error: the case answers no such call`, with its only frame at `chat-assistant.test-fake.ts:10:35`. || fix: Hand `Layer.mock` only the methods the case answers, so its own `UnimplementedError` stays. At the least, name the method in the die (`unanswered('reply')`). State the loss in the Shape if it is accepted. I did not build either fix.

- design/D3 [design] chat-repository.test-fake.ts, `recordChatWrites<R extends Layer.PartialEffectful<...>>(reads?: R)` after the diff; not listed in the Shape: Strong. The new type parameter is not needed. No case reads a read method off the recorder's result: each reads it off the spy it passed in. || shown: In a copy I restored the old signature `(reads: Layer.PartialEffectful<Pick<...>> = {})`. `make typecheck` and `make lint` were clean, and `bun --bun vitest run --project unit application` gave 271 passed. The net line count is the same (-179 for both by `diff`, which leaves out the new 10-line file). || fix: Keep the parameter `reads: Layer.PartialEffectful<Pick<ChatRepository['Service'], 'getOne' | 'select'>> = {}`, as `recordMessageWrites` does.

- design/R1 [missing] Decisions 1, the new Requirement of `effect-double-is-a-layer`; .claude/rules/tests/effect.md:49-55: The new text drops a clause the Shape does not report: `Layer.mock(OrderRepository, {})` when the case calls none of its methods. The Shape names only the Ref clause and the last Purpose item as departures. || shown: `Layer.mock(OrderRepository, {})` occurs once in base's effect.md and 0 times after the diff. Test code in application/ and apps/ uses the form `Layer.mock(X, {})` on 3 lines. || fix: Keep the clause, or list it as deleted with where it now lives. The file is at 120 of 120 lines after the edit, so shorten another sentence. The parenthesis '(an order over methods, rows out of a list, an answer)' is the longest candidate.

- design/R2 [rule] Decisions, 'Choices made for the owner': `scripts/` stays on `Ref`; .claude/rules/tests/effect.md frontmatter `scripts/**/__tests__/**`: The rule loads on scripts' tests, and its new sentence asks for a `Spy.effect` wherever a case asserts a method's arguments. `recordRemovals` is exactly that case. The Shape keeps it on Ref for a reason (part 491) that appears nowhere in the rule. The next agent writing a tool's double, or a pass that aligns accepted code, would read the text the other way. `difference-ends-in-rule-or-code` asks that such a difference end in the rule, in the code, or as an open item. || shown: scripts/__tests__/testing/cli.test-layer.ts:35-43 keeps only `remove`'s path, and reset.command.test.ts:43 asserts `['.alchemy/app.env']`. The Shape says itself that `recordRemovals` alone would fit the new rule's test. In the full diff that file shrinks by 2 lines (+7 -9). || fix: Pick one and say so. Either the rule's Applicability says a developer's tool may keep a Ref, or `recordRemovals` is converted and only `recordSpawner`, which keeps a line it builds, stays. The first follows part 491 more closely.

- design/R3 [intent] Decisions, `scripts/` choice: '`recordSpawner` stays an effect, as part 506 closed it': Part 506 closed two things: `recordSpawner` stays an effect, and the recorder's construction stays unwritten. The Shape covers only the first. Its new rule text does write a construction ('a `Spy.effect` made for that case'), so it reopens the second without saying so. || shown: The brief quotes part 506: 'recordSpawner stays an effect and the recorder's construction stays unwritten'. The Shape's new Requirement says 'is a `Spy.effect` made for that case, read by `Spy.runs`, never `Spy.args`'. || fix: Add a line under Decision 1: this step writes how a recorder is made, which part 506 left unwritten. It follows from the owner's later request for Spy, and it covers spies only, since a Ref's construction stays unwritten.

- design/D4 [missing] Why, and the risks: 'Assertions stay as exact': Some assertions become stricter in a way the Shape does not state. The old `recordInserts` flattened its input with `Arr.ensure` and `keepWhere` dropped an undefined `where`. The spy keeps the call exactly as made, so a refactor that stores the same rows can turn a case red. The Shape gives this same flattening as its reason to keep `refresh-llm-price` on Ref, so its criterion is applied two ways. || shown: I changed `messages.insert(message)` to `messages.insert([message])` in ask-message.use-case.ts. Base failed 0 tests, and the diff failed 1 ('reads the chat, inserts the user's message...'). Passing an extra `undefined` argument to that insert gave the same 0 and 1. || fix: Add the risk: a chat insert is now compared as called, so one row and a list of one row differ, where the old recorder treated them alike. Say why that is acceptable for chat's inserts but not for the price refresh, which may insert an empty list.

- design/D5 [wrong-fact] Risks, '`Spy.args` hides a lost write', shown only on `StageService` in scripts/: The conclusion is right, but its proof sits in `scripts/`, which the recommended size leaves out. The hazard also exists in the code being converted, and the plainest form of it is already refused by typecheck. The Shape should say both, because this risk is what justifies the helper `ranWith`. || shown: With `ranWith` switched to `Spy.args`, all 504 tests still passed. Then, with `yield*` removed before the write: the title write failed 0 tests (1 with runs), the chat context cut failed 0 (2 with runs), and the reply insert failed 1 (3 with runs). `make typecheck` on the title mutation reports `title-chat.use-case.ts(63,7): error TS377001: This Effect value is neither yielded nor used in an assignment. effect(floatingEffect)`. My probe also showed that `Spy.args` counts an effect retried twice as 1 call, while `Spy.runs` counts 3 runs. || fix: Replace the scripts evidence with evidence from application/, and note that `floatingEffect` catches a bare dropped `yield*` but not an effect that is assigned or composed and never run. Keep `ranWith`.

- design/N1 [nit] Decisions 5, `docs/knowledge/roadmap.md`: Two roadmap citations go stale. `chat-assistant.test-fake.ts:23` pointed beside the first Ref, and after the diff line 23 is a line of the options type. Line 1097 cites `user-llm-usage-meter.test.ts:209-254`, and that file loses 14 lines, some of them above and inside the range. || shown: In my copy, line 23 of chat-assistant.test-fake.ts is `readonly summary?: ...` and the spies start at line 26. The line that sits at 209 of the usage meter's test in base is at 203 after the diff. || fix: Add both citations to the roadmap edit in the commits that move those lines.

- design/N2 [nit] Build, in order: the `application/CLAUDE.md` line lands in L32.3, the usage recorder in L32.4: Between the two commits, the CLAUDE.md line says a repository's recorder returns the methods themselves, while `recordLlmUsageSums` still returns `{ mock, sums }`. || shown: The Shape's step 3 lists the `application/CLAUDE.md` line and step 4 converts the usage doubles. In base, llm-usage-repository.test-fake.ts returns `mock` and `sums`. || fix: Move the CLAUDE.md line to L32.4, or convert `recordLlmUsageSums` and its three readers in L32.3.
