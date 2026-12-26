# Tests by level: the plan, its options and questions

The audit of the tests by level (`request.md`, part 262), run 2026-12-23 on
`refactor/chat-domain-unions-L4` at `f0ec6f42c6` as a workflow of eleven agents on `opus high`
(2,390,445 tokens, 236 tool calls): two `researcher`s for the sources and for the project's
rules and costs, a `researcher` an area for the inventory, each followed by a second reader
told to refute its findings, and a `shaper` for the plan. It changed nothing in the tree. Kept
as the agents returned it; the decisions on it are in `lab.md`, not here.

---

Test files: 110. Kept after the second reading: duplicates 43, gaps 57, misplaced 21; refuted 11.

# Tests on four levels: Fit and Options

**Answer.** The tests mostly follow the owner's picture already.

- **Shares of failure cases (summed from the inventory):** unit 550 cases, 43%; integration 123, 47%; system 11, 73%.
- **What is wrong:**
  - The names are wrong.
  - One rule bars integration tests of services and use cases.
  - Five of the 11 system cases prove one module's transaction, race or delete.
  - No test goes from a billed reply to a refused ask.
- **Recommendation:** settle the rule lines before L4 is built. Do the rest as a lab of its own after this one reaches `main`, at the medium size.

**What I ran.** I used a temp copy of `f0ec6f42c6` over my own Postgres container; both are removed. I ran no emulator and no system case.

| Probe | Result |
|---|---|
| 6 integration cases entering at `AskMessageUseCase`, `RetryMessageUseCase`, `ReplyToMessageUseCase` and `UserStore` by their real `layer`, plus a warm-up | 7 passed in 0.8–0.9 s; no new source unit needed |
| `transaction.run` removed from the ask, the completion and `UserStore.create` | those three cases go red |
| Active-Run index dropped | the race of two retries goes red |
| Status guard removed | two deliveries at once ask the model twice, red 3 of 3; chat's 191 unit cases stay green |
| 106 ask and reply cases on Postgres, in a file of 111 | 3.3–3.4 s, against 0.54 s for the 76 cases on doubles |

So run time does not decide where use cases are tested. The rewriting does.

## 1. The levels

| Level | Here | A case proves | Never repeats | Its failures | Doubles | Cost |
|---|---|---|---|---|---|---|
| **Unit** | `__tests__/`: domain, services, use cases, handlers, clients | one rule, or one unit's order and reaction | what a library or Postgres guarantees | a refusal, a limit's two edges, a dependency's error, an interrupt | none in the domain; elsewhere the plainest double at the boundary | ~10 ms a case; run 5.9 s |
| **Integration** | `__e2e__/` today: tables, repositories, `packages/` clients; new: a use case or service whose outcome Postgres decides | what the backend decides for one flow | branches, input variants, error texts | a refused write, a rollback, a race, a missed guard, redelivery | Postgres real; the model at its `HttpClient`; a queue only where the case is not about it | ~160 ms a case; ~24 s setup shared with system |
| **System** | `apps/e2e` today | the api, database, queue and worker joined | a single module's transaction or constraint | the model fails, a queue refuses, a limit is reached, an event comes twice, a rival, a stranger | the model's `HttpClient` only | ~275 ms a case, same setup |
| **End to end** | none, not now | the same through a browser | – | – | – | – |

The per-case and setup costs are the project researcher's CI figures.

"Stress tests" in the owner's words are fault injection; a stress test usually means load. The sources support a growing *share* of failures, not a growing number.

**Where services and use cases fall.** Today 112 cases in 18 files run on doubles: chat 76, `usage` 29, `identity` 4, `user` 3.

`[N:ai] Assumed:` option C, put to him as question 1.

| Option | Moves or rewrites | Cost |
|---|---|---|
| A. Doubles only, as today | none | A lost transaction in `UserStore.create` shows only at system level |
| B. All on Postgres | 112 cases, 18 files | A few seconds more. Holding or breaking a call mid-flow would still need a double |
| **C. Both** | about 8 new integration cases; the 112 stay | Needs the rule change below |

In C, branches, errors and interrupts stay on doubles. Integration takes only what Postgres decides. A success path gets no integration case of its own, because the system journey passes through it.

## 2. The names

Outside `repos/`, the ticket history and `docs/research`, "e2e" stands in 75 files and 298 lines.

| Option | Touches | Cost |
|---|---|---|
| **a. Rename both** (recommended) | The 75 files. 20 test files; 7 `__e2e__/` folders; 4 `testing/e2e/` folders; the `apps/e2e` workspace; the closed suffix list; the vitest project; `make test-e2e`; the CI job; 3 exports; 3 aliases; 6 rule files' `paths:`; docs | One step of moves alone; collides with L4, L5 and L6 if done now |
| b. Rename `apps/e2e` alone | 17 files, 30 lines name it | "e2e" would then mean only the integration tests, which he never calls that |
| c. Keep the names, define them | glossary, `testing.md`, root `CLAUDE.md` | "e2e" keeps a sense he reserves for the browser |

Assumed for (a), each his to strike:

- `[N:ai] Assumed:` `__e2e__/*.e2e.ts` becomes `__integration__/*.integration.ts`, and `apps/e2e/**/*.e2e.ts` becomes `apps/system/**/*.system.ts`.
- `[N:ai] Assumed:` the shared `testing/e2e/` becomes `testing/backend/`, as both levels read it.
- `[N:ai] Assumed:` one vitest project, `backend`, and one command, `make test-backend`. One level alone runs by a filename filter.
  - Two projects that name one `globalSetup` run it twice (probe).
  - A setup at the root also runs for `unit`, which would then need Docker (probe).
- `[N:ai] Assumed:` the stored stack name `app-template-e2e` stays, with a `Later` line. A renamed stack would leave each tree's old cluster behind.

## 3. The rule lines (proposals; nothing is edited)

**R-A. The entry of a backend test**, in `.claude/rules/tests/backend.md`, `backend-behaviour-proven-on-the-backend`:

```diff
-  emulator the project runs for it, entering at code that talks to the backend (the test's own
-  statements included) or at the public API, never at a unit between them and never over a
-  double:
+  emulator the project runs for it, never over a double of it, entering at the lowest unit that
+  holds the whole outcome: code that talks to the backend (the test's own statements included);
+  the service or use case that commits several writes, or acts on rows other units wrote, every
+  unit beneath it real; the public API, where only the assembled application shows it:
```

New Applicability item:

> What the flow reaches that does not decide the outcome (a language model's API, a queue in a case about a rollback) is doubled as in a unit test.

- It replaces the narrower detail in question 1 of L4's revised Shape ("a flow no public API reaches…"). One answer settles both.

**R-B. The level policy**, a new file `.claude/rules/tests/levels.md` with the `paths:` of `cases.md`, which is full at 120 lines:

> ### behaviour-proven-at-its-lowest-level
> - **Subject:** the level a test case runs at. A unit test reaches no real backend (a database, an object store, a queue); an integration test runs a module's real units over one; a system test enters the assembled application at its public API; an end-to-end test drives it through a client a person uses.
> - **Requirement:** a behaviour has its cases at the lowest level where its break turns one red, and a higher case claims only what no lower one can show:
>   - integration: what the backend decides for a statement or a flow (a refused write that takes the others back, a race, a constraint);
>   - system: what only the parts together show: one journey that succeeds per user flow, then the faults that cross a process or the edge (a dependency that fails or refuses, a message delivered again, a rival request, another user);
>   - a rule's edges and an input's variants take no second case above the level that holds them.
> - **Applicability:** every automated test. A higher case may pass through what a lower one proves to reach its own claim. A change that removes or moves a case names the case that still proves its behaviour. Which unit inside a level holds a rule, and which double it takes, are not covered here.
> - **Purpose:** each level costs more to run, to write and to diagnose than the one below; a repeat pays that cost and proves nothing new, while a fault between two parts shows only where both run.
> - **Tier:** strict: a removed or moved case names what still proves its behaviour; form: the rest.

- It takes the case `rule-tested-once-at-its-lowest-unit` leaves open ("not whether a test runs over doubles or a real backend"), so that rule stays.

**R-C. His alert**, in `.claude/rules/tests/source.md` (34 lines). That file loads on every `.ts` file, so it is present while the source is edited:

> ### red-test-questions-the-code-first
> - **Subject:** a test that passed before a change and fails after it, and what is edited to turn it green.
> - **Requirement:** the cause is found before either side is edited, the code suspected first: where the code broke the requirement the case checks, the code is fixed. The test (an assertion, an expected value, its setup, its deletion) is edited only where the change's request alters that requirement, or where the test is shown to be wrong; the change's message names the case and which of the two it was.
> - **Applicability:** a test the source once satisfied. A test written to fail first is outside it, and so is a mechanical edit (a rename, a moved path) that leaves each assertion as it was.
> - **Purpose:** a test edited until it passes stays green over the bug it had just caught.
> - **Tier:** strict.

- Today only signals stand near it: "a test weakened" (lab skill, rail 3) and the reviewer's list of widened assertions. Both stay as steps; rail 3 names this rule's id.
- L6's review shows the need. Its draft weakened an assertion, and a use case that returns the wrong secret then passed all 147 unit cases (its R3).

**Facts**, in the root `CLAUDE.md`, which is full at 120 lines. The first three lines of the bullet at 86 are replaced one for one:

```text
- Test levels: unit in a part's `__tests__/`, integration in its `__e2e__/`, system in `apps/e2e`,
  end to end, through a client, none yet; each mirrors its source. Shared support sits in the part's
  `__tests__/testing/`, a backend's in its `e2e/`. Vitest runs a file's cases concurrently, and
```

The same change also edits:
- **Glossary:** the "E2E test" entry, which today tells readers to avoid "integration test" and "system test".
- **`testing.md`:** the seam table, and its reference to a question (5) that the rule no longer has.
- **`tooling.md`:** its Tests section.

## 4. Options

| | Minimal | **Medium** | Full |
|---|---|---|---|
| Builds | rule lines; chat's cases moved down; system trimmed | minimal, both renames, the money and security gaps | medium, plus the queue on the emulator, the Lambda path and files |
| Map rows | N, T2, T3 without new cases | N, T1–T5 | N, T1–T8 |
| System cases | 11 → 4 | 11 → 7, six of them breaks | 8 or more |
| New integration cases | 6 in chat | 7 | about 15 |
| New unit cases | 1 | about 15 | about 20 |
| Risk | "e2e" keeps its wrong sense; the money path stays unproven | the rename touches most test files | cases of over 30 s; the deployed path is unproven even on the emulator |
| Leaves | names, all other gaps | full's rows | undecided behaviours |

**Rows**

- **N: the lines** (docs only; six or seven files). R-A, R-B, R-C, the facts, the glossary, `testing.md`.

- **T1: the rename** (75 files, moves alone). No assertion changes. Visible check: the same case count before and after.

- **T2: chat's integration.** Two or three new files under `use-cases/`, two repository files, three unit files.

  | New case | Fills or takes over |
  |---|---|
  | An ask whose Run is refused keeps no message | chat-move-1, apps-mis-1 |
  | A refused completion keeps no reply and no context change; the Run ends failed; the usage row stays | chat-gap-1, chat-gap-2 |
  | A rival settles the Run while the assistant answers | chat-gap-4, part of apps-gap-4 |
  | Two deliveries at once ask the model once | chat-gap-5 |
  | Two retries at once | the case at `chat.e2e.ts:284` |
  | A refused delete, at `ChatRepository.delete` | chat-move-2, apps-mis-3 |

  - It retitles `reply-to-message.use-case.test.ts:798` (chat-move-3).
  - It folds `title-chat.use-case.test.ts:80` into `:23`, which takes a text over 2,000 characters (chat-dup-10).
  - It drops `run.repository.e2e.ts:237`. The arrow rows at `:257` still prove that read (chat-dup-17).

- **T3: the system suite.** Two test files, the stand, one handler test file. The stand takes the real `ChatAssistant` over a scripted `HttpClient`, with limits as options.

  | Case today | Fate | Still proven by |
  |---|---|---|
  | `chat.e2e.ts:28` journey | kept | – |
  | `:69` reload; `identity.e2e.ts:10` | folded into the journey with their assertions | the journey |
  | `:100` two asks; `:142` stranger's delete | kept | – |
  | `:237` retry answered | kept, but the model fails instead of Postgres (half of apps-gap-6) | – |
  | `:163`, `:201`, `:284`, `:341` | removed | T2's cases |
  | `identity.e2e.ts:24` | removed | `user`'s atomicity case (L6) |

  - New: a user whose reply spent the limit gets 429, nothing is stored, and another user passes (chat-gap-3, usage-gap-2, usage-gap-3, apps-gap-1).
  - New: a refused send answers 202 with a failed Run, and a retry works (the other half of apps-gap-6).
  - New: an event for a Run left `started` fails it, and a retry is answered (chat-gap-6).
  - One handler case takes over the bare 500: no test in `apps/api/__tests__` names that status today.
  - `[N:ai] Assumed:` the spend limit is proven at system only, as the bill is written in the worker and read in the api. My probe shows it also works at integration, but holding both would be a repeat.

- **T4: `kernel/` and `packages/`.**
  - One row for `runs_failure_check` (kernel-packages-gap-6).
  - Unit cases: the idle limit, the 10-batch bound, no delete on an interrupt, a refused re-hide, the `QUEUE_URLS` parse (gaps 7, 8, 9, 3 and 12, unit halves).
  - `db.client`'s two cases move to unit. `db-migrate`'s case becomes a broken migration. Two titles narrow (misplaced-1 to 4).

- **T5: `apps/`, `runtime/`, `scripts/`.**
  - Both edges of the 20,000-character text; `GET`, `POST` and `DELETE` of chats at the handler (apps-gap-9, 14).
  - The cookie's `Secure` default, the deploy's outputs, the Lambda request root (apps-gap-13, 2, 3). These need three names exported.
  - A failed reset that must not remove the tree (apps-gap-7).
  - One repeated refusal row goes (part of apps-dup-10): `message.model.test.ts` holds the rule, and the kept `POST` row holds the 400.

- **T6–T8 (full).**
  - T6: the 30 s visibility, dead-letter policy and redelivery on the emulator (kernel-packages-gap-3, 5, 9, 12; apps-gap-8).
  - T7: the Lambda path under `MODE=stack` (gap-4).
  - T8: S3 failures and signed URLs, a refresh race, a chat deleted during a reply, the price command (kernel-packages-gap-13 to 15, usage-gap-15, chat-gap-10, apps-gap-15).

**Not tests yet.** These need a decision on behaviour first and stay on the open list: chat-gap-9, 12, 13, 14; usage-gap-8, 9, 10, 13; kernel-packages-gap-1, 2; apps-gap-10, 12.

**No case proposed.** chat-gap-8 and 11 and apps-gap-5: the ask and the retry are shielded, and unit interrupts hold that. kernel-packages-gap-10: the rollback is Effect's own.

## 5. The stage

| Part | When | Why |
|---|---|---|
| N | **Now, before L4's `run`**, as a docs round on his word | L4 and L6 rewrite tests, and L4's question 1 asks about the same rule line |
| L4 | with its build | Its revised Shape already has the refresh's atomicity, the budget's refusal and the new-price case. **Add:** assert the cost in the timeout row (usage-gap-5; the revised diff still omits it), a usage insert that dies (usage-gap-7), and drop the row "a new period at now when none is open" (usage-dup-6; `llm-usage-period-state.test.ts` proves it) |
| L6 | in the revision its review now needs | **Add:** `register-user`'s atomicity on Postgres (usage-mis-1), and a read that dies registers nobody (usage-gap-4). `apps/e2e` stays untouched until T3 |
| L5 | no change | Its units move files; new cases there would mix two purposes |
| T1–T5 | **a lab of its own, after this one reaches `main`** | see below |

**Why not inside this lab after L5.** That saves one cycle of opening and closing a lab. But the rename would swell a squash that already holds a remodel, and `review all` would read both at once. The rename also collides with every test file L4, L5 and L6 move.

## 6. Questions

1. **May a backend test enter at a service or use case?** (R-A, option C)
   - Yes: about 8 integration cases, and the 112 on doubles stay. It also answers question 1 of L4's Shape.
   - No: those cases stay at system level, at its price.
   - I recommend yes. Do we take it?
2. **Do the lines R-B and R-C and the facts land now, before L4's build?**
   - Cost: an exception to the Intent's no-go on editing rules before the code is accepted, and the question of replays asked again.
   - Waiting means L4 and L6 are written without them.
   - I recommend now. Do we do it?
3. **Do L4 and L6 take the five small test changes of section 5?**
   - Cost: a few lines in two Shapes not yet settled. Otherwise they wait for the new lab.
   - I recommend yes. Do we add them?
4. **Rename both, `__e2e__` to integration and `apps/e2e` to system?**
   - Cost: 75 files in one step of moves. The top alone is 17 files but leaves "e2e" naming the wrong level.
   - I recommend both. Do we rename both?
5. **Medium, as its own lab after this one reaches `main`?**
   - Minimal leaves the money path unproven; full adds slow cases for paths not deployed yet.
   - I recommend medium there. Do we plan it so?

## 7. Unverified

- **Not run on the emulator:** my probes used plain Postgres and queue recorders. CI cost of the new cases is not measured.
- **Not probed:** the refused completion together with a context cut; T3's new stand; a rival settling a Run on Postgres.
- **Sizes:** new-case counts are estimates, and the 75-file count will move with L4, L5 and L6.
- **CI job name:** I did not check whether `make test-e2e` is a required check on GitHub; renaming it would then block merges.
- **Checked by me:** the system cases, the rule texts, the timeout row, the period row, the `runs_failure_check` rows, L4's revised Shape (searched, its questions read) and L6's review (searched). The other gaps and duplicates rest on the two readers' reports.
- **Rule texts:** none was run through the rules check or a replay.
