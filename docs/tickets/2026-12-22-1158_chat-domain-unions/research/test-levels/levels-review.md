# The owner's question on the tests' levels: which level tests a use case, one folder or two

What a workflow of seven agents returned on 2026-12-24 (1,402,305 tokens, 216 tool calls, 22
minutes; `researcher`s on `opus high`, the rule text's `reviewer` on `opus medium`) to the
question the owner asked in `request.md`, part 274, answer 9. Three researchers read the
project's mechanics, the sources and the cases as they stand; a fourth wrote a plan from them;
a fifth tried to refute it; the fourth revised it by the verdicts. This file is the revised
plan, its questions, what stays unverified and what the refuter corrected or found missing.
The three reports and every verdict are in [levels-review-reports.md](levels-review-reports.md);
the check of one rule's text is [red-test-rule-check.md](red-test-rule-check.md). It builds on
[plan.md](plan.md), the audit. Kept as returned; nothing of it is decided or built.

---

# Tests by level: policy and layout (revised)

**Base.**
- The commit is `7b0ca74d61`. The tree has since moved to `1210373c21`, which changes only the ticket's `lab.md` and `request.md` (`git diff --stat`).
- "Refuter" is the second agent's run. "Rehearsal" is my run in a scratch clone, since deleted. "Cases report" is an earlier report that I did not reopen.
- Part 275 (`request.md`) keeps `apps/e2e` and gives it a folder per client: `core/` now, `web/` later.

## 1. Short answers

- **Unit tests for the domain, integration for what connects to infrastructure?** Right for the domain and the repositories. All 58 repository cases already run on a real backend (52 in `application/`, 6 in `kernel/data`; refuter). As the *only* test of use cases and services it is possible, but it costs a rewrite of 93 cases.
- **A unit and an integration test side by side for one use case?** Yes, when each claims something different.
- **Remove the unit test where both stand?** Right for a case, wrong for a file. The unit case goes, or is narrowed, where it claims what the database decides. Cases on step order, errors and interrupts stay.
- **Does every unit that touches infrastructure get both?** No. Five do: ask, reply, retry, user registration (`UserStore.create` today) and the price refresh. The other 13 of the 18 test files stay on doubles.
- **Should the top level be unit, integration or both?** Neither. The top is the system tests in `apps/e2e/core/`: one successful journey per flow, then the faults that cross processes.
- **Can `__e2e__/` go, with everything in `__tests__/`?** Yes. The suffix tells the kinds apart: `.test.ts` and `.integration.ts`. `apps/e2e` stays apart, because it assembles both apps and apps never import each other.
- **Outside HTTP** (the language model, the price page): these adapters stay unit tests over the library's HTTP client. That is 20 cases in `chat-assistant.llm.test.ts` and 7 in `llm-price-page.client.test.ts` (refuter). No test proves what the real service answers, and `docs/knowledge/testing.md` already says so.

## 2. Policy options

The base is 112 unit cases in 18 files for use cases, services and the controller (refuter's count).

**What changed after the refutation**
- I had said that 16 cases need a double in the database's path. That was wrong; about 8 do.
- Seven of the 16 are interrupts held inside a database call. The refuter held a real repository mid-call in two ways, with a wrapped repository and with a table lock. Both passed 5 runs of 5, and both went red 3 of 3 with the shield removed. It ran one interrupt; the other six are inferred.
- The 27 cases that double the model, a queue, the price page or a limiter do not favour either policy. An integration test may double those too.

| | P1: doubles, plus the audit's cases | P2: integration only | P3: both, split by claim |
|---|---|---|---|
| Existing cases | 112 stay | 93 rewritten, 3 move to the domain, about 8 still need a double or lose part of their claim | about 110 stay; 2 go, 2 are narrowed |
| New cases | about 8 | none beyond the rewrite | the same 8 or so |
| Repeats | some claims stand twice | about 30 nearly repeat repository cases (cases report, not rechecked) | removed by rule |
| Unit cases left without Docker | 550 | 438 | about 548 |
| Main gain | nothing to edit | real queries under every use case; a repository's interface can change without editing doubles | database outcomes proven on the database, the rest stays cheap |
| Main cost | no rule says which repeat goes | the rewrite, and Docker for every use-case test | a judgement by claim in review; doubles still follow the repository's interface |

**Sources**
- **For P3:** Google's chapter 13 suggests adding an integration test where a unit test only checks database calls. Vocke says not to repeat a test at a higher level.
- **Against P3 and P1:** Khorikov asks for real instances of the application's own database and mocks only for outside systems. He also asks for one happy path per service method at integration. P3 follows neither. My earlier "no source against" was wrong.
- **For P2:** the same Khorikov articles.

**Run time does not decide it.** Eight cases at 31–160 ms add about 0.3–1.3 s. The refuter's two Postgres probes took under 0.7 s for the whole run.

**Why the audit's wording needs a tie-break.** I removed `transaction.run` from three units and ran the 271 unit cases of `application/`. The refuter repeated it with the same result:

| Unit | Unit cases that go red |
|---|---|
| ask | 1 |
| reply | 3 |
| `UserStore.create` | 0 |

- By "the lowest level where its break turns one red", ask and reply would need no database case. Yet a double cannot show a rollback.
- `UserStore.create` is not unproven today. The system case `apps/e2e/api/identity.e2e.ts:24` claims it. Nobody ran that case against the mutant.

**Which units get integration cases, and why the others do not** (read in the source)

| Unit | What it does with the database | Integration case |
|---|---|---|
| ask, reply, user registration, price refresh | several writes in one transaction | yes |
| retry | a read, then an insert the active-Run index may refuse | yes |
| `TitleChatUseCase` | reads, then one guarded update | no; `chat.repository.e2e.ts:290` proves the guard |
| `UserChatController` | reads, then at most one write a method | no; the repository cases prove them |
| the price and usage stores | hand calls to a repository | no |
| the context reader, the three limiters, the usage calculators | reads and sums | no |
| the usage meter | reads, then one insert | no |
| the summariser, `IdentityAuthenticator` | reach the database only through another service | no |

L4 and L6 rename or remove some of these units.

**A gap to know about.** The system tests run with all three limits off (`apps/e2e/testing/stand.test-layer.ts:55-57`). So no test joins the limiters to a real database today; only their queries are tested. The audit's plan closes the spend limit with a system case: a user past the limit gets 429. The Run limit and the global budget would still have no such case.

**Unit cases P3 touches** (my reading, by the text in part 5)
- **Go:** `reply-to-message.use-case.test.ts:495` (writes in one transaction) and `:534` (a rival settles the Run).
- **Narrowed:** the same file's `:798` (drop "taking its message back") and `ask-message.use-case.test.ts:76` (drop "in one transaction").
- **Stay:** reply `:460`, `:828`, `:856`, `:913`; ask `:197`; retry `:161`. They script a refused write, but assert what the unit then does: it asks no model, or fails the right Run.
- Without the example in the rule, a reader could call the last five repeats. The example settles them.
- **Without Docker:** a transaction removed from reply still turns `:460` red. One removed from ask would show only in the integration run.

## 3. Layout options

| | One `__tests__/`, `.integration.ts` | Two folders, `__integration__/` | `__tests__/unit/` and `__tests__/integration/` |
|---|---|---|---|
| Test files moved | 18, plus 2 from `apps/e2e/api/` to `core/` | the same 20 | about 105, plus 2 |
| Rules' `paths:` | 15 lines deleted in 5 files, plus 3 in the new `levels.md` | the same lines renamed | unchanged |
| Config | 1 line each in `vitest.config.ts` and `tsconfig.base.json` | the same | the globs change |
| Markers that must agree | the suffix | folder and suffix; a wrong pair is never run and stays green | the folder |
| Weak side | only the suffix shows that a file needs Docker | two mirrored trees per part | every mirrored path gains a level |

**What was run on the one-folder layout**
- **Rehearsal:** 20 renames, no name collision, 18 `.integration.ts` files.
- **Refuter:** 550 unit cases pass. 102 integration cases in 15 files pass from `__tests__/` on its own Postgres. Type check, lint and format are clean.
- **Not run:** the S3, SQS and system cases, and the other two layouts.

**What the rename must edit, or a gate goes red**
- **Doc lint adds three errors, not one:** `docs/knowledge/tooling.md:91` and `:105`, and `docs/research/alchemy-native-apps.md:470`. An empty `apps/e2e/api/` left on disk hides the first two, so a local run can pass where CI fails.
- **Link check:** `docs/knowledge/database.md:330` links to the moved `db-transaction.e2e.ts`. Read, not run.

**Other lines to reword**
- `Makefile:176`, `db.client.e2e.ts:18`, and the Tests section of `tooling.md`.
- `testing.md`, `.claude/skills/review-brief/example.md:10,50,51`.
- `roadmap.md:549,627,650,1141,1142,1146`. Doc lint skips missing paths in the roadmap by design.

**What keeps the unit run off the backend**
- The `unit` project picks `**/__tests__/**/*.test.ts` and has no global setup (`vitest.config.ts:15`).
- The suffix must not be `.integration.test.ts`. The unit glob would match it and take 105 files instead of 87 (computed, not run).
- Only review stops a unit test from importing backend support.
- An AWS integration file run without the emulator's endpoint calls real AWS. The refuter got a 403 from it. The test clients in `packages/aws/__tests__/testing/e2e/aws.test-layer.ts` should refuse a missing endpoint; that is a line for the later lab.

**One note on the name.** `core` also names a group of application modules (`application/core/`). `apps/e2e/core/` will hold `identity.e2e.ts` too, which tests a generic module.

## 4. Recommendation

**Policy: P3, for the five units above.**
- **Reason:** the database's decisions are proven on the database. The other cases stay as they are, run without Docker, and need no rewrite. P2 would rewrite 93 cases, and about 30 of them would nearly repeat repository cases.
- **Cost:** about 8 new cases, 4 edited or removed, a judgement by claim in review, and doubles that must follow each repository's interface.
- **P2 would be right if** changes to repository interfaces keep breaking use-case tests that found no bug, or if doubled tests are seen to miss regressions. That is Khorikov's argument. Nobody measured it here.

**Success at integration: leave it to the system journey,** except for limits, which the journey does not reach. This is a real choice, so it is option B of question 1.

**Layout: one `__tests__/`, suffix `.integration.ts`.**
- **Reason:** one marker to get right, both files of a unit side by side, and it is what he assumed.
- **Cost:** only the suffix shows that a file needs Docker.

**Order.** The rule texts and the first facts version can land now. The rename waits for the later lab.

## 5. The three texts

**How they were checked**
- Written into the rehearsal clone, all of them pass doc lint, before and after the rename text.
- `levels.md` is 58 lines, 55 after the rename. `backend.md` is 58, `effect.md` 118, and the root `CLAUDE.md` 120 in both versions.
- I checked them against the rules for rules by reading. No replay was run.

### Text 1: `.claude/rules/tests/levels.md`, new

It takes the `paths:` of `cases.md`, the three `__e2e__` lines included until the rename.

```markdown
# Tests by level: which level shows a behaviour, and what a removed case leaves proven

### behaviour-proven-at-its-lowest-level
- **Subject:** the level an automated test case runs at. A unit test reaches no real backend (a
  database, an object store, a queue); an integration test runs real units over one, entering below
  the assembled application; a system test enters the assembled application at its public API; an
  end-to-end test drives it through a client a person uses.
- **Requirement:** a behaviour has its cases at the lowest level that can show it, and a higher
  case claims only what no lower one can:
  - unit: what the code decides itself, its answer to a boundary's error or to an interrupt
    included;
  - integration: what the backend decides for one statement or for several together (a constraint,
    a race, a guarded write, a rollback): `two deliveries at once, through the api` →
    `two deliveries at once, at the use case over the real database`;
  - system: what only the assembled parts show: one journey that succeeds per user flow, then the
    faults that cross a process or the edge (a dependency that fails or refuses, a limit one
    process records and another enforces, the answer another user gets);
  - end to end: what only the client shows.

  Where cases at two levels make one claim, one goes: the double's where the backend decides the
  outcome, else the higher one. A double's case that also claims what the unit itself does keeps
  that part: over a repository scripted to refuse a rival's write, `the rival's write wins` goes,
  `the unit then stops and calls no payment client` stays.
- **Applicability:** every automated test. A test over a real backend takes, of the entries open to
  it, the lowest that shows its outcome; a case that stands higher stays until a lower one holds its
  claim. A higher case may pass through what a lower one proves to reach its own claim. Which unit
  inside a level holds a rule, and which double it takes, are not covered here.
- **Purpose:** each level costs more to run, to write and to diagnose than the one below, and a
  repeat pays that cost and proves nothing new; a double answers what the test told it, so a claim
  about the backend made over one stays green when the backend would refuse; a fault between two
  parts shows only where both run.
- **Tier:** form.

### removed-case-leaves-its-claim-proven
- **Subject:** a change that removes a test case, or replaces it by one at another level.
- **Requirement:** each behaviour the case claimed has another case that turns red when that
  behaviour breaks, and the change's message names it.
- **Applicability:** every automated test. A case whose behaviour the change itself drops, or that
  checked nothing of the code's own, goes with no other named. A file moved or renamed with its
  cases unchanged removes none.
- **Purpose:** a case taken for a repeat may hold the only proof of a behaviour, and the suite stays
  green once that behaviour is lost.
- **Tier:** strict.
```

What changed from the first draft:
- The strict part is its own rule, so each block holds one requirement. A renamed file no longer counts as a removed case.
- The unit bullet no longer repeats `rule-tested-once-at-its-lowest-unit`.
- A race and a repeated delivery are now integration only, with an example.
- An integration test may cross two modules, as chat's reply with the real usage meter does.
- Today's system cases for rollbacks do not break the rule on the day it lands.

**Effect on the audit's plan.** Its system case "an event for a Run left `started` fails it, and a retry is answered" (row T3) should be judged again. Under this text a repeated delivery belongs below the system level.

### Text 2: the entry of a backend test, `.claude/rules/tests/backend.md`

This is L4's option (a) with three corrections, so it is no longer L4's text word for word. `research/l4/usage-instructions-v3.diff` must take it before L4 is built. L6's diff edits another line of the same file.

```diff
 - **Requirement:** a test proves that outcome over a real instance of the backend, or over the
-  emulator the project runs for it, entering at code that talks to the backend (the test's own
-  statements included) or at the public API, never at a unit between them and never over a
-  double:
+  emulator the project runs for it, never over a double of the backend, entering at code that
+  talks to the backend (the test's own statements included), at the public API, or, for the
+  outcome of a flow that reads or writes more than once (writes that commit as one, a read and the
+  write that follows it), at the service or use case that runs the flow:
```

Added at the end of its Applicability:

```markdown
  - A case that enters at a service or a use case doubles what decides none of its outcome (a
    language model's API, a queue in a case about a rollback) and runs every other unit real:
    `OrderService.place over a double of its repository` →
    `over its real repository, the payment client doubled`.
  - Which of the open entries a case takes is not covered here.
```

- "A flow that reads or writes more than once" lets the case of two retries enter at the use case. The first draft could be read to refuse it.
- "A double of the backend" replaces "a double of it", which could mean the emulator.

**Two small edits land with it.** Without them no rule says what kind of double such a test takes.

```diff
 # .claude/rules/tests/doubles.md, double-is-the-plainest-for-its-job
-- **Applicability:** doubles in unit tests. Which boundaries are doubled, and a double's form in
-  one library, are not covered here.
+- **Applicability:** every double, in a unit test or in a test over a real backend. Which
+  boundaries are doubled, and a double's form in one library, are not covered here.

 # .claude/rules/tests/effect.md, effect-double-is-a-layer
-- **Subject:** a double in a unit test of Effect services.
+- **Subject:** a double in a test of Effect services.
@@ Applicability
-  test builds. A logger a case installs to capture the lines it asserts is no double: the runtime,
+  test builds; a test over a real backend may build it where it leaves the doubled service open. A
+  logger a case installs to capture the lines it asserts is no double: the runtime,
```

The last edit goes beyond the refuter's fix. The rule is strict that a double enters through the open `Layer`. `ReplyToMessageUseCase.layer` supplies the real repositories and leaves only the assistant open, so its integration test could otherwise not use it. The only service double in today's backend tests is the assistant in `stand.test-layer.ts:28`, and it already has this form.

### Text 3: facts of the root `CLAUDE.md`, lines 86-89

Two versions are needed, because a fact must be true when it lands.

Now, with text 1:

```markdown
- Test levels: unit, a part's `__tests__/`; integration, its `__e2e__/`, each mirroring its source;
  system, `apps/e2e`, through the api. `e2e` names a run over the backend; no end-to-end level yet.
  Support sits in the part's `__tests__/testing/`, a backend's in its `e2e/`. Vitest runs a file's
  cases at once, and `describe(name, { concurrent: false }, …)` runs a suite's in turn.
```

With the rename:

```markdown
- Test levels, a part's `__tests__/` mirroring its source: unit, `<source>.test.ts`; integration,
  `<source>.integration.ts`. System: `apps/e2e/core/`, through the api; `e2e` names a run over the
  backend, no end-to-end level yet. Support sits in `__tests__/testing/`, a backend's in its `e2e/`.
  Vitest runs a file's cases at once, and `describe(name, { concurrent: false }, …)` in turn.
```

- The rename also adds `.integration` to the closed list of suffixes; `.e2e` stays for `apps/e2e`. The file still holds 120 lines.
- **Must change with the first version:**
  - `docs/knowledge/glossary.md:621-623`, which tells readers to avoid "integration test" and "system test";
  - `docs/knowledge/testing.md`: the table at `:21-27` and lines `:14`, `:31`, `:37`, `:55`, `:146-147`, which make a use case unit only and call backend tests e2e;
  - `docs/knowledge/tooling.md:105`, which says each rollback case is a request to the api.

## 6. Questions for the owner

**1. Which tests does a use case or a service get?**

Today 112 cases in 18 files run on doubles only. The database decides more than single queries in five units: ask, reply, retry, user registration and the price refresh.

- **A. Both, split by claim, for those five units.** About 8 integration cases are added. By my reading 2 unit cases go and 2 are narrowed. The other 13 files stay on doubles, because repository cases already prove their queries. Cost: reviewers judge each case by what it claims, and doubles must follow each repository's interface. One success per flow is proven only by the system journey, which today runs with all limits off.
- **B. A, plus one success case over the real database for each use case and service.** This is Khorikov's advice. It would join the limiters to a real database. Cost: roughly 13 or more extra cases (my estimate), most passing through queries already tested, and text 2 must be widened again.
- **C. Integration only, no doubles of the database.** Your first wording. Cost: 93 cases rewritten, about 8 that still need a double or lose part of their claim, and 438 unit cases left without Docker instead of 550.

Recommendation: A. It proves the database's decisions on the database and rewrites almost nothing. It also answers L4's question 1 with yes: a backend test may enter at a use case.

Do we take A?

**2. One folder `__tests__/` for unit and integration tests, with `__e2e__/` gone?**

- **One folder:** `ask-message.use-case.test.ts` and `ask-message.use-case.integration.ts` sit side by side. 18 files move and the `__e2e__` lines of the rules are deleted. Cost: only the suffix shows that a file needs Docker.
- **Two folders, `__tests__/` and `__integration__/`:** the path shows the level. Cost: folder and suffix must agree, and a file with a wrong pair is never run while everything stays green.

Either way the move is done in the later lab, after this one reaches `main`.

Recommendation: one folder. There is one marker to get right, and it is the layout you assumed.

Do we take one folder?

**3. Do we call the level of `apps/e2e/core/` "system", while its files stay `*.e2e.ts`?**

- **"System":** your four levels stand, and "end to end" waits for `apps/e2e/web/`. Cost: a folder and a suffix named e2e hold system tests. The root `CLAUDE.md` and the glossary then say that `e2e` names the run, not the level.
- **"End to end" for both `core/` and `web/`:** one word fits the folder, the suffix and the command. Cost: your third and fourth levels become one, and texts 1 and 3 are reworded.

Recommendation: "system". It keeps a test through the api distinct from a later test through the browser.

Do we call it "system"?

## 7. Unverified

- Not run: any S3, SQS or system case on the emulator, under any layout.
- Not run: the two-folder and three-folder layouts, and the variant with the suffix `.integration.test.ts` (its 105 files are computed from the glob).
- Not run: a replay of any rule text. Their effect on an agent is unknown.
- Not run: lychee (`make link-check`). The broken link at `docs/knowledge/database.md:330` is read, not seen failing.
- Only one of the seven interrupt cases was run on real Postgres. The other six are inferred from the same shape.
- The figure of about 8 cases that still need a double is the refuter's reading, not a run: ask 384, retry 219, reply 460, 384 and 226, run-limiter 130, budget limiter 32, user limiter 49.
- The class of each of the 112 cases is one researcher's judgement. The refuter read all of ask and reply, most of retry, and part of two others.
- The number of unit cases P3 touches (2 go, 2 are narrowed) is my reading of the new text. A reader who calls the five scripted-rival cases repeats would touch up to 9.
- About 8 new integration cases, and 13 or more for option B, are estimates until the later lab's Shape.
- About 30 of P2's rewritten cases nearly repeating repository cases comes from the cases report and was not rechecked.
- P2's run time of 10-12 s is not checked. The refuter could not find its 7.15 s base in the ticket folder, so it is left out of the plan.
- The audit reports that, with the status guard removed, two deliveries ask the model twice while chat's 191 unit cases stay green. Nobody reran it; reading supports it.
- Whether `identity.e2e.ts:24` turns red when `UserStore.create` loses its transaction was not run.
- I found no source that removes a unit test merely because an integration test exists. The pages were searched by phrase, not read whole. The 2004 jMock paper, the Rust book, Khorikov's book previews and the owner's architecture guide were not opened by the refuter.
- The cost of doubles that follow repository interfaces was not measured in this repository's history.
- The reports disagree on which case goes. The cases report lets a unit case go once its backend case exists; the sources report only if it imitates the backend. I followed the sources report.
- The literature also disagrees on direction. Vocke deletes the higher repeat. Percival and Gregory allow deleting domain tests that service tests cover, but their service tests run on fakes.
- Of the two counts of unit cases left without Docker under P2, 438 is right for the 112 cases. 390 also drops the 48 handler cases.
- Settled, no longer open: `make test-e2e` is not a required check. `main` has no branch protection, and its one ruleset asks only for a pull request merged by squash (refuter, `gh api`).
- Left to the later lab: the names of the command, of the vitest project and of `testing/e2e/`. Nothing here needs them changed.
- Side effect of my first probe: one command wrote and then deleted `/tmp/x`, outside my scratchpad, without checking whether that file already existed.
- This revision wrote only a clone in the scratchpad, since deleted. The project tree is clean (`git status --short`).
- not checked by the refuter: Removing the status guard makes two deliveries ask the model twice on Postgres while chat's 191 unit cases stay green.
- not checked by the refuter: No source removes a unit test merely because an integration test exists.

## What the refuter corrected

- holds in part: All 52 repository cases already run on the real backend. -> 52 is the count for application/ only (12+6+13+7+6+8). FileRepository in kernel/data has 6 more, so the repositories have 58. All of them sit in the backend project. [inventory.md rows, which I summed. A run of application, kernel/data and packages/db reported 6 cases in file.repository.]
- refuted: 16 of the 112 cases need a double in the database's own path, so integration only would lose them or still double them. -> The 7 interrupts in that group are not lost. I ran the claim of ask-message.use-case.test.ts:333 (interrupted while its Run is stored, still sends both events) on real Postgres in two ways. (A) The real RunRepository wrapped with a hold. (B) All real layers, with the insert held by LOCK TABLE runs from a second connection. Reply 828 (a rival between the read and the first write) is a race that Postgres makes itself, and the audit already plans it as an integration case. That leaves about 8 cases that truly need a double or lose part of their claim: ask 384, retry 219, reply 460, run-limiter 130, budget limiter 32, user limiter 49, reply 384, reply 226. I ran only the one interrupt; the other six are inferred from the same shape. [A probe integration file over my own postgres:18-alpine container: 2 of 2 passed, 5 runs of 5, under 0.7 s a run. With Effect.uninterruptible removed from AskMessageUseCase.ask, both went red, 3 runs of 3.]
- refuted: Nobody tried to hold a real repository mid-call, and P2 would be right if that were possible. -> It is possible and cheap: Layer.effect(RunRepository, Effect.map(RunRepository.make, ...)) with a hold, or a table lock. By the plan's own condition, its main argument against integration only is weaker. What is left against P2 is the rewriting of 93 cases, the loss of a check without Docker, and about 8 cases about call order, unread values or impossible states. [The same probe, and its red mutant.]
- refuted: P3's reason is that it keeps the 43 cases only a double makes certain (27 + 16). -> The 27 need a double only outside the database (model, queue, price page, limiter). An integration test may double those too, and the plan's own entry clause allows it. The cases report says 7 of the 27 get stronger over real repositories. So the 27 are no reason to prefer P3 over P2, and the 16 shrink as shown above. [Cases report sections 4 and 5; the plan's own P2 column, which rewrites the 27 rather than losing them; reading ask 167, 197, 278, 305 and reply 249, 269, 534, 798.]
- holds in part: Question 1: with doubles only, a lost transaction in UserStore.create turns no unit case red. -> True of unit cases, but a system case already claims it: a recognise whose credential Postgres refuses stores no user. The question reads as if the loss were unseen today. I did not run that case against the mutant. [apps/e2e/api/identity.e2e.ts:24, read; the unit mutation above.]
- refuted: P3 touches 4 unit cases: 2 go (reply 495, 534) and 2 are narrowed (reply 798, ask 76). -> The plan's own tie-break reaches more cases. Reply 828 (losing its started write to a rival dies and asks no assistant) makes the same claim as the planned integration case 'Two deliveries at once ask the model once'. Ask 197, retry 161, reply 714, 856 and 913 each script a repository double to die as a guard miss, which is an outcome the backend decides. For each, a reader must judge whether the claim is the guard or the reaction, and the text does not say which. So 4 is a lower bound, and 'about 110 of 112' and 'about 548 of 550' follow from it. [Reading reply-to-message.use-case.test.ts:132-146, 714, 828-854, 856, 913; ask-message.use-case.test.ts:197-231; retry-message.use-case.test.ts:161; plan.md T2 table.]
- refuted: P3 has no source against it. -> Khorikov, listed in the plan against P1, applies equally to P3, which keeps about 110 of 112 cases on doubled repositories. He asks for real instances of managed dependencies and mocks only for unmanaged ones, and his managed example is the application's own database. He also asks for one happy path per application service method at integration, which P3 leaves out. [Pages opened: when-to-mock ('Use real instances of managed dependencies in integration tests; replace unmanaged dependencies with mocks'); integration-testing-or-how-to-sleep-well-at-nights ('check only a single happy path per application service method'); pragmatic-integration-testing ('not unit tests with mocks').]
- holds in part: The quotes in the sources report are on the pages cited. -> Found word for word: every quote I searched from Khorikov (4 articles), Google ch. 13, Vocke, Fowler (UnitTest, IntegrationTest), Clemson's slides, Percival/Gregory (ch. 5 and appendix B) and the Google Testing Blog. For ch. 2, 6, 7, Maven, Gradle and Vitest I confirmed only the key phrase. Not opened: the 2004 jMock paper, the Rust book, Khorikov's book previews and the owner's architecture guide. [18 pages fetched on 2026-12-24, stripped to text and searched for each phrase; no miss.]
- refuted: In the one-folder probe, doc lint adds one error (docs/research/alchemy-native-apps.md:470). -> It adds three. git mv leaves an empty apps/e2e/api/ on disk, which hides the other two from existsSync. Without that folder, as in any fresh checkout and in CI, docs/knowledge/tooling.md:91 and :105 also fail on `apps/e2e/api/`. A local green run would go red in CI. That the plan's probe was hidden the same way is my inference. [make doc-lint's command in the scratch copy: 1 error with the empty folder present, 3 after rmdir. The check is .misc/lint/markdownlint-cli2.mjs:75.]
- refuted: Whether make test-e2e is a required check on GitHub is unverified. -> It can be read, and it is not required. main has no branch protection, and its one ruleset asks only for a pull request merged by squash. Renaming the job would block no merge. [gh api .../branches/main/protection/required_status_checks: 404 'Branch not protected'. gh api .../rules/branches/main: one rule of type pull_request, no required_status_checks.]
- holds in part: The run time difference is about 0.3 to 1.3 s for 8 cases, and does not decide the choice. -> The arithmetic holds (8 x 31-160 ms). My two Postgres use-case probes took under 0.7 s for the whole run, imports included. I could not find the 7.15 s base of the P2 estimate in the ticket folder, so 10-12 s is not checked. [Probe durations 663-680 ms; a search for 7.15 in the ticket folder found nothing.]
- holds in part: The root CLAUDE.md stays at 120 lines with the rename version of the facts, and levels.md is 45 lines. -> CLAUDE.md is 120 lines and its longest new line is exactly 100 characters. levels.md is 45 lines only without the three __e2e__ filters; landed before the rename, as the plan proposes, it is 48. Both are within the limit. I did not measure the 'now' version of the facts. [Both texts written into the scratch copy, wc -l, and doc lint, which reported nothing on either file.]

## What the refuter said the plan missed

- Question 1 hides what a yes leaves undone. The owner asked for integration tests for 'anything which connects to infra'. P3's integration cases enter at about 4 or 5 units (ask, reply, retry, user-store, and the price refresh from L4). The other 13 or so of the 18 files, among them the controller, the title use case, the three limiters, the meter, the stores and the calculators, stay on doubles only. The wording 'does a use case or service get both kinds of test' suggests every one does.
- The sources report says one point stays open inside P3: Khorikov wants one success path per service method at integration, while the audit leaves success to the system journey. The plan drops this point. It is a real choice for the owner, because it decides whether most services ever run over a real database below the system level.
- Unit cases over outside HTTP are not placed by the policy: chat-assistant.llm.test.ts (20 cases) and llm-price-page.client.test.ts (7). They connect to infrastructure in the owner's words. R-B's Subject lists only a database, an object store and a queue, so they count as unit tests, but the answer to him does not say so.
- The move breaks link-check as well as doc-lint. docs/knowledge/database.md:330 links to packages/db/__e2e__/db-transaction.e2e.ts. The plan lists the line as reworded, but not that a gate goes red without it. I read this and did not run lychee.
- docs/knowledge/testing.md is not in the plan's list of files to reword, though the audit named it. Its table at :21-27 and lines :14, :31, :37, :55, :146-147 say a use case is unit only and call the backend tests e2e. It contradicts R-B from the first version on.
- Two more places keep the old words after the rename: .claude/skills/review-brief/example.md:10, :50 and :51 ('80 e2e', shipment.entity.e2e.ts), and docs/knowledge/roadmap.md:549, :627 and :650, which name apps/e2e/api/chat.e2e.ts. Doc lint did not report the roadmap lines.
- The folder name apps/e2e/core reuses 'core', which the root CLAUDE.md already uses for a group of application modules (core/, supporting/, generic/). A reader may take it for tests of the core modules, while identity.e2e.ts, a generic module's test, sits there too. The name is the owner's own word, so this is one line to tell him, not a change to make.
- A developer without Docker: under P3 the new integration cases are the only proof below the system level that a transaction rolls back, and make test-unit cannot show it. The plan's row 'seen without Docker: about 548 of 550' counts the cases kept, not the claims that move behind Docker.
- Existing gap worth its own line in the later lab: a backend test that runs with no endpoint calls real AWS. The one-folder layout makes the slip easier, as only the suffix separates the two kinds. The test clients could refuse an undefined endpoint (packages/aws/__tests__/testing/e2e/aws.test-layer.ts).
- Not checked by me: the class of each of the 112 cases (I read all of ask and reply, most of retry, and part of run-limiter and user-store); the S3, SQS and system cases on the emulator; the two-folder and three-folder layouts; a replay of any rule text.
- Side effects of this check. (1) My run of file.repository.integration.ts had no endpoint and sent S3 requests to real AWS with the fake credentials 'test'; they were refused with 403. (2) A vitest flag wrote /tmp/none outside my scratchpad; its birth time and content showed it was mine, and I deleted it. (3) I started one Postgres container, q9-refuter-pg, and stopped it; it is gone. The scratch copy is deleted. git status in the project tree is empty at 7b0ca74d61.
