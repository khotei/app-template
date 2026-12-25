# The reports behind the review of the tests' levels

The three researchers' reports, the faults the refuter found in the plan's three texts, and each
of its verdicts, as the workflow of [levels-review.md](levels-review.md) returned them on
2026-12-24. The plan before the refutation is not kept: the revised one replaces it.

## The project's mechanics

## Answer

**L2 costs least to keep right: one `__tests__/` folder, with integration tests told apart by the suffix `.integration.ts`.** Both layouts move the same 18 files. L2 has one marker to get right, where L1 has two that must agree. L2 also removes 15 `paths:` lines from the rules, which L1 must rename and later extend.

L2 breaks nothing I could find, if the suffix is not `.integration.test.ts`. That one matches today's unit glob, and the unit run then picks up 18 backend files.

Of the three waiting texts, only the facts line of the root `CLAUDE.md` depends on the layout. R-B's proposed text and the backend rule's entry line name no folder and no suffix.

I probed scratch copies of the tree with `globalSetup` removed and `DOCKER_HOST` pointing nowhere. No integration or system case ran on a real backend.

## Evidence

### Vitest 5.1.0 (the pin)
- **A project selects files by glob over the whole path**, so a suffix works as well as a folder. See `globTestFiles` (`node_modules/vitest/dist/chunks/index.Di8au7q4.js:6620`), `globProjectFiles` (`:6333`) and `matchesTestGlob` (`:6677`).
- **Today's globs already require both** the folder and the suffix (`vitest.config.ts:15,22`).

| Layout probed | unit files | backend files |
|---|---|---|
| Today | 87 | 20 |
| L1 `__integration__/**/*.integration.ts` | 87 | 20 |
| L2 `__tests__/**/*.integration.ts` | 87 | 20 |
| L2 with `.integration.test.ts`, unit glob unchanged | **105** | 20 |
| The same, with an `exclude` added to `unit` | 87 | 20 |

The unit run gave the same result in all three main copies: 549 of 550 passed. The one failure was `vite.config.test.ts`, because my copy lacked the `vite` binary.

### What keeps `make test-unit` free of Docker
It is the project split, not the folder. `unit` has no `globalSetup` (`vitest.config.ts:15`), and `make test-unit` runs `--project unit`.

| Mistake | L1 | L2 | What catches it |
|---|---|---|---|
| Postgres test named `*.test.ts` in `__tests__/` | unit runs it | unit runs it | It fails at once: `PgConnection: Invalid connection URL` (12 of 12 cases), as `inject('databaseUrl')` is undefined |
| SQS test named the same way | unit runs it | unit runs it | It fails, but **by calling real AWS**: `403 InvalidClientTokenId` (2 of 2 cases), as the endpoint is undefined |
| `*.test.ts` inside `__integration__/` | **no project runs it** | cannot happen | Nothing: the run stays green |
| `*.integration.ts` inside `__tests__/` | **no project runs it** | correct | Nothing under L1 |
| Misspelt suffix | not run | not run | Nothing, either layout |

- `test-support-stays-in-tests` (strict) also bans the first two, by review only. No `*.test.ts` imports backend support today (grep).
- The AWS call is an existing gap, not a layout matter. The test clients could refuse an undefined endpoint (`packages/aws/__tests__/testing/e2e/aws.test-layer.ts`).

### Rule loading
- Five test rule files list `__e2e__` for `application`, `kernel` and `packages` only, not `apps`, `runtime` or `scripts`.
- `rule-filters.mjs --paths scripts/__e2e__/stage/x.e2e.ts` lists only `source.md` of the test rules. For `scripts/__tests__/stage/x.integration.ts` it lists all five plus `source.md`.
- Those lines cannot be added in advance under L1: `unmatched-filter` in `.misc/lint/markdownlint-cli2.mjs` refuses a glob that matches no file.

### One source file with both tests
- Two pairs exist today: `packages/aws/queue/queue-poll` and `packages/aws/s3/s3.client`. The use-case cases the audit proposes would add more.
- **No name collision:** all 20 files were renamed in each layout with none.
- "Mirrors its source" still holds. Under L2 the pair sits side by side: `queue-poll.test.ts`, `queue-poll.integration.ts`.
- Three files already break the mirror: `chat`, `message` and `run` in `kernel/data/__e2e__/chat/` say `.entity`, but the sources are `.table.ts`. This is already on L5's list.

### What changes

`__e2e__` stands on 34 lines in 13 files, outside `repos/`, the tickets and `docs/research`.

| Place | L1 | L2 |
|---|---|---|
| Files moved | 18, from 7 folders | the same 18 |
| `vitest.config.ts:22` | new folder and suffix | `__tests__` and new suffix |
| 5 test rules' `paths:` (15 lines) | renamed | **deleted**; `cases.md` drops from its 120-line limit to 117 |
| `tsconfig.base.json:66` override | second glob renamed | second glob deleted |
| Root `CLAUDE.md:86-88`, `Makefile:171,176`, `db.client.e2e.ts:18` | reworded | reworded |
| `tooling.md` (10 lines), `database.md:330`, `roadmap.md` (3) | reworded | reworded; `tooling.md:60` gives the folder as the reason for the split, so that reason is rewritten |

**The same under both**
- **`apps/e2e` to `apps/system`:**
  - 5 files, the root `tsconfig.json:12`, its own `outDir`, its package name and `bun.lock`.
  - 6 rule `paths:` lines (5 test rules and `deploy.md`).
- **Support folders** `__tests__/testing/e2e/`: 4 folders, 12 files, 3 exports, 3 aliases. They can stay where they are; only the name is in question.
- **Commands:** `ci.yml`, `make test-e2e`, and `scripts/stage/` with its tests (`stage.service.ts:112` passes `--project e2e`).

**Not affected**
- Workspace `tsconfig` includes are `**/*.ts` in the two I read (`application`, `apps/e2e`).
- The lint config names neither folder; its only import zone is the web's (`bunfig.toml`).
- drizzle-kit's schema glob ends in `.table.ts`, so it does not match `*.table.integration.ts`.

**Closed suffix list (root `CLAUDE.md:60`):** loses `.e2e`, gains `.integration` and `.system`, under both layouts.

## Options

- **L1, two folders.**
  - Gain: the path shows the level at a glance, and a listing holds one kind.
  - Cost: folder and suffix can disagree and leave a test silently unrun, and each new workspace needs its own rule line.
  - Names: the audit proposes `__integration__` and records no alternative. I weighed `__backend__`, which matches the rule's word but not his level name, and keeping `__e2e__`, which goes against his answer.
  - Variant: select by folder alone and keep `.test.ts`. That removes the disagreement, but both files of a pair then have the same name.
- **L2, one folder, `.integration.ts`** (least upkeep).
  - Gain: one marker, all test rules load in every workspace, pairs sit together. It is the layout he assumed.
  - Cost: levels are mixed in one listing, and the suffix alone carries the meaning.
- **L2 with `.integration.test.ts`.** The vendored Effect, Drizzle and Alchemy repos use this name. Its safety rests on one `exclude` line in the `unit` project.
- **L3, `__tests__/unit/` and `__tests__/integration/`.** Rule globs stay valid, but about 105 files move and the mirror gains a level.

**Policy (P), only where it meets the layout.** Any policy fits either layout. The audit's evidence is against "remove the unit test if both exist" as a blanket rule:
- With the status guard removed, chat's 191 unit cases stayed green, and the Postgres case went red 3 of 3 (`plan.md`, "What I ran").
- Holding or breaking a call mid-flow still needs a double (`plan.md`, option B).
- So the test to remove is the case that proves the same thing twice, not the whole file.

## Unverified

- The backend project under either layout, on the emulator.
- `make typecheck`, `make lint` and `make doc-lint` after a move.
- Whether `make test-e2e` is a required check on GitHub; renaming that job could block merges.
- How many files L4 to L6 will add or move before the rename.

## Two side effects of my probes

- **I wrote into the tree by mistake.** A copy loop followed a symlink and created 9 nested package copies inside the git-ignored `node_modules/.bun`. I confirmed by birth time that all 9 were mine and removed exactly those. The five root packages I checked still report their versions, and no tracked file changed.
- **The SQS probe reached real AWS.** At least two requests went out with the fake `test` credentials and were refused with 403. The queue name was `e2e` plus random hex, with nothing about the project.

The scratch copies are deleted.

## The sources

## Answer

**Policy (P).** The sources do not support an "either unit or integration" choice for a whole use case.
- The domain gets unit tests. A repository or adapter gets integration tests over the real backend.
- For a use case the authors split. Khorikov tests it over the real database. Percival/Gregory and Clemson test it over doubles.
- Google says to pair the two when a unit test only checks calls to a database. Khorikov, Google and Vocke all draw the line by case, not by file.
- So the evidence fits keeping both, with no claim held twice. "Remove the unit test if both exist" is safe only for a unit case whose claim the integration case also proves.

**Layout (L).** No source I read requires one folder or two. A suffix alone is enough for Vitest. This is a free choice.

I started from `research/test-levels/sources.md` and do not repeat it. Quotes marked † were already there; I opened those pages again. Web pages carry no revision pin; I read them on 2026-12-24.

## Evidence

### 1. The domain: unit tests, real objects
- **Khorikov, author's article:** "Employ unit testing to verify all possible cases in your domain model." ([2015](https://enterprisecraftsmanship.com/posts/integration-testing-or-how-to-sleep-well-at-nights/))
- **Khorikov on doubles there:** unit tests cover logic "properly isolated from external dependencies of any kind, so there's no need in using test doubles here anyway". ([2016](https://enterprisecraftsmanship.com/posts/when-to-include-external-systems-into-testing-scope/))
- **Disagreement, Percival/Gregory, book ch. 5:** keep only "a small core of tests written against your domain model" and "Write the bulk of your tests against the service layer". ([ch. 5](https://www.cosmicpython.com/book/chapter_05_high_gear_low_gear))

### 2. A use case or application service: the sources split

**Over the real database**
- **Khorikov, 2016:** "The coordination logic which resides in application services is left uncovered by such tests… a proper solution for it would be using integration tests, not unit tests with mocks." ([article](https://enterprisecraftsmanship.com/posts/pragmatic-integration-testing/))
  - His reason is a condition: application services are "thin", so doubled tests "don't have a significant chance of catching a regression".
- **Khorikov, 2020:** "Use real instances of managed dependencies in integration tests; replace unmanaged dependencies with mocks." ([article](https://enterprisecraftsmanship.com/posts/when-to-mock/))
  - Managed means "only accessible through your application"; the application database is his example.
  - An SMTP server and a message bus are his unmanaged examples.
  - This closes a gap in `sources.md`, which had these terms only from slides.
- **Google, book ch. 13:** "A real implementation is preferred if it is fast, deterministic, and has simple dependencies." ([ch. 13](https://abseil.io/resources/swe-book/html/ch13.html))

**Over doubles**
- **Percival/Gregory, ch. 5:** service-layer tests "use fakes for I/O. This is the place to exhaustively cover all the edge cases".
  - Their fake stores rows and reads them back. `double-is-the-plainest-for-its-job` forbids that here.
- **Clemson, slides on Fowler's site:** for coordination logic, doubles let "the details of the messages passed to be verified". ([slides](https://martinfowler.com/articles/microservice-testing/fallback.html))

**Neutral**
- **Fowler, UnitTest:** "I don't treat using doubles for external resources as an absolute rule. If talking to the resource is stable and fast enough for you then there's no reason not to do it in your unit tests." ([UnitTest](https://martinfowler.com/bliki/UnitTest.html))

**What a double may stand for**
- **Khorikov:** only an unmanaged dependency may be a mock.
- **Freeman, Pryce and others, 2004 paper:** "Programmers should not write mocks for fixed types, such as those defined by the runtime or external libraries. Instead they should write thin wrappers". ([paper, §4.1](https://jmock.org/oopsla2004.pdf); I restored the word spacing after text extraction.)
- **Same paper, §5.2, against Khorikov:** it rejects the view that mocks belong only at the system's boundaries.

### 3. Both tests for one use case
- **Google, ch. 13, the most direct statement:** "if you have a unit test that validates usage of a database through interaction testing, consider adding an integration test that can perform state testing against a real database." It adds, not replaces.
  - Its reason: a call check assumes that "If database.save(item) is called, we assume the item will be saved to the database."
- **Khorikov on what integration holds:** "check only a single happy path per application service method. Also, if there are any edge cases which cannot be covered with unit tests, check them as well."†
- **Vocke on the split:** "Make sure that the higher-level test focuses on the part that the lower-level tests couldn't cover." ([article](https://martinfowler.com/articles/practical-test-pyramid.html))

**Which one goes when both prove the same**
- **Vocke deletes the higher one:** "I delete high-level tests that are already covered on a lower level (given they don't provide extra value)."†
- **Percival/Gregory may delete the lower one:** on domain tests, "Don't be afraid to delete these tests if the functionality is later covered by tests at the service layer."
- The owner's "remove unit if both" follows the second direction. No source removes a unit test merely because an integration test of the same unit exists.

**What this repository shows**
- The audit removed the status guard: two deliveries then asked the model twice on Postgres, while all 191 chat unit cases stayed green (`plan.md`, probes table). A double cannot hold that claim.
- `reply-to-message.use-case.test.ts:798` claims, over a double, that a write takes "its message back". That is a rollback, which only Postgres shows. The audit already plans to retitle it (chat-move-3).
- Khorikov's "thin" condition does not clearly hold here. Titles in `ask-message` and `reply-to-message` name interrupts, step order and failing the Run after an error. This is my reading of the titles.

### 4. A repository or adapter: integration, over the real thing
- **Percival/Gregory, ch. 2:** a repository test is "an integration test, since we're checking that our code (the repository) is correctly integrated with the database". ([ch. 2](https://www.cosmicpython.com/book/chapter_02_repository))
- **Clemson:** "Persistence integration tests provide assurances that the schema assumed by the code matches that available in the data store."
- **Vocke:** write them wherever you "serialize or deserialize data", queues included.
- **Google Testing Blog:** "prefer to test the wrapper class with calls to the real implementation". ([2020](https://testing.googleblog.com/2020/07/testing-on-toilet-dont-mock-types-you.html))
- **Fowler differs for remote services:** a narrow integration test "uses test doubles of those services". ([IntegrationTest](https://martinfowler.com/bliki/IntegrationTest.html))
- **Clemson on mapping logic:** unit tests over doubles for "any logic used to produce requests or map responses". That matches today's `queue-poll` and `s3.client`, the only two units with a file at both levels (my path comparison).

### 5. Failures only a double can produce

| Failure | Sources | Level they give |
|---|---|---|
| A dependency refuses or errors | Google ch. 13: stubbing "can simulate a wide variety of return values or errors that might not be possible to trigger from a real implementation or a fake". Clemson: doubles "can force error conditions" | Unit |
| Number or order of calls | Google ch. 13: interaction testing is warranted where "Differences in the number or order of calls to a function would cause undesired behavior" | Unit |
| A write dies, then rollback | Percival/Gregory [ch. 6](https://www.cosmicpython.com/book/chapter_06_uow), `test_rolls_back_on_error`† | Integration |
| A race | Percival/Gregory [ch. 7](https://www.cosmicpython.com/book/chapter_07_aggregate), "An integration test for concurrency behavior". For a fixed order they suggest "semaphores or similar synchronization primitives" over `sleep` | Integration |
| An interrupt | Nothing found in the pages I read | Unsettled |

One failure can carry two claims. How the code reacts to a refused write belongs to the unit test. That nothing stayed stored belongs to integration. This split is my inference from the rows above.

### 6. Where test files live
- **Folder per level:** Percival/Gregory use `tests/unit`, `tests/integration` and `tests/e2e`: "Subfolders distinguish different test types and allow you to run them separately." ([appendix B](https://www.cosmicpython.com/book/appendix_project_structure))
- **Folder per level, by tool:** [Rust](https://doc.rust-lang.org/book/ch11-03-test-organization.html) puts unit tests in the source file and integration tests in `tests/`. [Gradle](https://docs.gradle.org/current/userguide/java_testing.html) shows a separate source set, because integration tests "often" need "special execution setup and dependencies".
- **Suffix:** [Vitest](https://vitest.dev/guide/projects) shows projects `unit` with `**/*.unit.test.ts` and `integration` with `**/*.integration.test.ts`. [Maven Failsafe](https://maven.apache.org/surefire/maven-failsafe-plugin/examples/inclusion-exclusion.html) picks `**/*IT.java`.

**Facts here**
- **No rule loses its aim in one folder.** All five rule files that list `__e2e__` paths also list `__tests__`. Each would drop three lines.
- **Other places to edit:** `vitest.config.ts:22`, `tsconfig.base.json:66`, root `CLAUDE.md:86`, `Makefile:176`, and `docs/knowledge/tooling.md` (from line 60). A two-folder rename edits the same places.
- **Backend support already sits under `__tests__/`,** in `testing/e2e/`.
- **Suffix trap:** `*.integration.test.ts` also matches the unit glob `**/__tests__/**/*.test.ts`, so it would run without Docker. `*.integration.ts` does not. I probed this with the installed tinyglobby 0.2.17.
- **`apps/e2e` cannot move into a part's `__tests__/`.** It assembles both apps, and apps never import each other (`tooling.md`, Tests).

## Options

**P: a use case or service that reaches infrastructure**

| Option | Backed by | Cost |
|---|---|---|
| P1. Integration only | Khorikov, where services are thin | Rewrites the audit's 112 cases in 18 files. Interrupts, call order and forced errors still need a double |
| P2. Unit over doubles only (today) | Percival/Gregory, Clemson | Rollbacks, races and guards show only at system level |
| P3. Both, split by claim | Google ch. 13; Khorikov's and Vocke's no-repeat lines | Needs a rule line that says which claim goes where |

Where P3 puts each claim:
- **Unit:** branches, step order, what is handed to a boundary, reaction to an error, interrupts.
- **Integration:** what the database decides across several statements: rollback, race, guard.
- **Same claim in both:** the unit case goes if it only imitates the backend. The integration case goes if the backend decides nothing in it.

One point stays open inside P3: Khorikov wants one success path per service method at integration. The audit's plan leaves it to the system journey.

**Effect on the three waiting texts**
- **R-B:** its "lowest level where its break turns one red" already states P3. It lacks the tie-break above.
- **Entry line of `backend-behaviour-proven-on-the-backend`:** P1 and P3 both need it to permit entry at a use case. The lab's text (a) at `lab.md:1063` does.
- **Facts line in root `CLAUDE.md`:** depends only on L.

**L: layout**

| Option | Gain | Cost |
|---|---|---|
| L1. One `__tests__/`, suffixes `.test.ts` and `.integration.ts` | Both files of a unit sit side by side; fewer globs | Only the suffix shows that a file needs Docker |
| L2. `__tests__/` and `__integration__/` | The path shows the level, the reason `tooling.md` gives today | Two mirrored trees per part |
| L3. `__tests__/unit/` and `__tests__/integration/` | Closest to Percival/Gregory | Moves all 87 unit files too |

## What the sources do not settle
- Whether a queue used only by this app is managed. Khorikov lists a message bus as unmanaged because other applications see it. By his definition a private queue could count as managed; that is my inference.
- The level for an interrupt.
- Whether integration repeats a success path that a system journey already passes through.
- One folder or two. The owner's architecture guide has no line on testing the application layer or on file layout in the domain and testing pages I searched. It says only that integration tests "often focus on entire 'vertical slices' across layers". ([page](https://software-architecture-guild.com/guide/architecture/validation/architecture-implementation-and-testing/))

## Unverified
- **Khorikov's book:** only the public previews of chapters 7 to 9 were read. Chapter 9's preview confirms "mocks should only be applied to unmanaged dependencies". O'Reilly returned 403.
- **Freeman and Pryce's book:** chapter 8 returned 403. I cite their 2004 paper instead and have no quote from them on integration tests for adapters.
- **Vitest docs:** the site shows v5.1.2 and the project has 5.1.0. I did not compare the two.
- I ran no project test and no `.integration.ts` file through Vitest itself; only the globs were probed.
- The audit's probes and counts are cited, not rerun.

## The cases as they stand

**Answer.** If these units were tested only over live connections, 93 of the 112 unit cases of the use cases, services and controller would move to the backend. 66 of those prove what the backend shows anyway. The other 27 keep one double outside the database (model, queue, price page or limiter). 16 would be lost unless something in the database's path is still doubled, and 3 belong to the domain. About 30 of the 66 would then nearly repeat an existing `__e2e__` case. Run time does not decide it. The 16 lost cases, the rewriting and the loss of a Docker-free check do.

## 1. What was counted

- **Units:** 160 cases in 24 files, counted by a vitest JSON run. That is 112 on use cases, services and the controller, and 48 on handlers. The 112 match `plan.md`.
- **Repositories:** they have no unit cases today. All 52 of their cases are already in `__e2e__` (`inventory.md`).
- **Left out:** `llm-usage-global-budget.test.ts` and `user-llm-usage-limit.test.ts` (5 cases each). They read config and touch no backend.
- **One class per case, by its main claim.** This is my judgement. I split C in two:
  - **C-out:** the double stands outside the database (queue, model, price page, limiter). The repositories can be real.
  - **C-db:** the double must sit in the database's path (a repository or `DbTransaction`).
- **B includes** cases where the model, page or queue only answers plainly: 14 of the 66.

## 2. Counts per file

Numbers in brackets are the lines where the cases start. A dash means none.

| File | Cases | A | B | C-out | C-db | D |
|---|---|---|---|---|---|---|
| `user-chat-controller` | 13 | – | 13 | – | – | – |
| `chat-context-reader` | 3 | – | 3 | – | – | – |
| `chat-context-summariser` | 2 | – | – | 2 (32, 61) | – | – |
| `run-limiter` | 5 | – | 4 | – | 1 (130) | – |
| `ask-message.use-case` | 15 | – | 4 (76, 134, 421, 445) | 7 (167, 197, 233, 278, 305, 360, 499) | 4 (254, 333, 384, 469) | – |
| `reply-to-message.use-case` | 24 | – | 6 (184, 358, 416, 495, 939, 971) | 12 (249, 269, 346, 534, 574, 622, 649, 714, 776, 798, 856, 913) | 6 (226, 292, 315, 384, 460, 828) | – |
| `retry-message.use-case` | 10 | – | 4 (81, 109, 254, 274) | 3 (133, 161, 322) | 3 (196, 219, 298) | – |
| `title-chat.use-case` | 4 | 1 (80) | 3 | – | – | – |
| `identity-authenticator` | 4 | – | 4 | – | – | – |
| `user-store` | 3 | – | 3 | – | – | – |
| `llm-price-refresher` | 3 | 1 (105) | 1 (60) | 1 (137) | – | – |
| `llm-usage-global-budget-limiter` | 2 | – | 1 | – | 1 (32) | – |
| `user-llm-usage-calculator` | 2 | – | 2 | – | – | – |
| `user-llm-usage-limiter` | 3 | – | 2 | – | 1 (49) | – |
| `user-llm-usage-meter` | 8 | – | 6 | 2 (timeout row of 170; 304) | – | – |
| `llm-price-store` | 4 | – | 4 | – | – | – |
| `llm-usage-period-calculator` | 2 | 1 (row at 33) | 1 | – | – | – |
| `llm-usage-store` | 5 | – | 5 | – | – | – |
| **Subtotal** | **112** | **3** | **66** | **27** | **16** | **0** |
| `chat.handler` | 27 | – | – | – | – | 27 |
| `health`, `identity`, `usage` handlers | 1, 6, 3 | – | – | – | – | 10 |
| `chat-initialized.handler` | 4 | – | – | 1 (66) | – | 3 |
| `reply-to-message.handler` | 7 | – | – | 3 (48, 116, 126) | – | 4 |
| **Total** | **160** | **3** | **66** | **31** | **16** | **44** |

If 278 (send order) counted as B, and 384 and 219 (call order) too, the totals would be B 69, C-out 30, C-db 14.

## 3. Examples

**A, a domain decision**
- `title-chat.use-case.test.ts:80`: 3,000 characters cut to 2,000. `message.util.test.ts:6` proves it. It is still the only case showing the use case calls the cut (chat-dup-10), so `:23` must first take a long text.
- `llm-price-refresher.service.test.ts:105`: a model the page no longer lists is left alone. `LlmPricePolicy.diff` could prove it, but has no such case yet (usage-mis-3).
- `llm-usage-period-calculator.service.test.ts:33`: a new period when none is open. `llm-usage-period-state.test.ts` has the same row (usage-dup-6, a pure duplicate).

**B, the backend proves it as well or better**
- `reply-to-message.use-case.test.ts:495`: the cut, the reply and the Run's end in one transaction. The double only counts writes at open and close. Postgres can refuse one write and show the others gone.
- `run-limiter.test.ts:73`: a spent user is refused. Today a doubled limiter refuses by script. Seeded usage rows would prove the real chain, which no case does now (usage-gap-1 covers the budget half).
- `user-store.service.test.ts:52`: user, then credential. `DbTransaction.layerTest` opens no transaction (`packages/db/db-transaction.ts:22`), so the unit case cannot show atomicity.

**C-out, only a double makes it certain, repositories can be real**
- `ask-message.use-case.test.ts:167`: SQS refuses the send, so the Run is stored failed.
- `reply-to-message.use-case.test.ts:269`: an interrupt while the assistant answers.
- `reply-to-message.use-case.test.ts:534`: a rival settles the Run while the assistant answers.

**C-db, a double in the database's path**
- `ask-message.use-case.test.ts:254`: an interrupt held inside `runs.insert`.
- `reply-to-message.use-case.test.ts:384`: a Run whose chat is not found. The cascade removes a chat's Runs with it, so real Postgres cannot hold this state.
- `run-limiter.test.ts:130`: with no limit, no count is read.

**D, the edge**
- `chat.handler.test.ts:160`: nine rows of 404, 409 and 429 with their JSON.
- `identity.handler.test.ts:33`: the cookie's attributes.
- `reply-to-message.handler.test.ts:62`: a message with no active Run ends the handling with an Info log.

## 4. Class C over the real backend

**The 27 C-out cases can all keep real repositories, by reading.**
- **Seven get stronger:** ask 197, retry 161, reply 534, 714, 798, 856, 913. Today a repository double is scripted to die (`rivalWriter`, `reply-to-message.use-case.test.ts:132`). Over Postgres, the doubled model or queue could settle the Run or delete the chat by SQL. The real guard and rollback would then answer.
- **A fixed clock needs no double:** repository e2e cases already run on `TestClock` (`run.repository.e2e.ts:264`).

**Cost per case**
- **Run time:** about 31 ms, against about 7 ms on doubles. This is from `plan.md`'s probe: 106 cases in 3.3–3.4 s on plain Postgres, 76 on doubles in 0.54 s.
- **Database:** each case copies its own from the template (`postgres.test-layer.ts`).
- **Rewriting:** seed rows for the user, chat, message and Run (`run.repository.e2e.ts:73-86` is 14 lines). Recorder assertions become reads of rows.
- **Billing cases cost more:** a mocked `ChatAssistant` sends no request, so the real meter writes no row (chat-gap-2). They need the real assistant over a scripted `HttpClient`. This touches title 23 and 145, reply 714 and 776, and summariser 32.

**The 16 C-db cases**

| Why | Cases |
|---|---|
| Interrupt held inside a database call | ask 254, 333, 469; retry 196, 298; reply 292, 315 |
| Exact order of calls | ask 384; retry 219; reply 460 |
| "Reads nothing" | run-limiter 130; budget limiter 32; user limiter 49 |
| State Postgres cannot hold | reply 384 |
| Difference the stored row never shows (`updatedAt` is overwritten) | reply 226 |
| Rival between the read and the first write | reply 828 |

- **The seven interrupts matter most.** `test-checks-a-requirement` (strict) asks for an interrupt sent inside the shielded span.
- **Two ways to keep some of them:** wrap the real repository with a hold, or block the write with a Postgres lock from a second connection. I tried neither.
- **The order and "reads nothing" cases keep part of their claim.** Ask 134 and 445 and retry 109 and 274 still show the order by its outcome. The "no limit" cases can still show that the user passes.

## 5. What "integration only" would do

| | Use cases, services, controller (112) | With handlers (160) |
|---|---|---|
| Move to the backend (B, and C with one double) | 93 (66 + 27) | 97 |
| Lost unless the database's path is doubled | 16 | 16 |
| Go to the domain | 3 | 3 |
| Edge, a system matter | 0 | 44 |

**Unit cases that would nearly repeat an `__e2e__` case once moved: about 30.** `findings.md` finds no pure duplicate across levels in chat today. These become repeats because the recorder's "what was handed over" turns into the repository's own outcome. What each adds is that the unit passes the right `where`, order or owner.

| Unit case | Existing `__e2e__` case |
|---|---|
| controller 72, 86, 142, 171 | `chat.repository.e2e.ts` 44, 141, 261, 185 |
| controller 118 (3 rows), 233 (3 rows) | `chat.repository.e2e.ts` 79, 242; also `chat.e2e.ts:142` for the delete (chat-dup-2) |
| controller 188, 257, 281 | `message.repository.e2e.ts` 97, 201; `run.repository.e2e.ts:216` |
| `chat-context-reader` (3) | `message.repository.e2e.ts` 97, 143; `chat.repository.e2e.ts:79` |
| `run-limiter` 148 | `run.repository.e2e.ts:345` |
| `user-store` 21, 40, 52 | `user.repository.e2e.ts` 25, 40; `identity.e2e.ts:24` holds the atomicity of 52 |
| `llm-price-store` 42, 91, 138 | `llm-price.repository.e2e.ts` 43, 94, 75 |
| `llm-usage-store` 54, 81, 120 (two of three rows) | `llm-usage.repository.e2e.ts` 96, 115, 196 |
| budget limiter 40; calculator 48 (2 rows) | `llm-usage.repository.e2e.ts` 145, 115 |

- **Partial overlaps with system cases:** ask 76 with `chat.e2e.ts:163`, reply 495 with `:201`, retry 81 with `:237`, reply 184 with `:28`. The second reader kept the first two as not duplicates, because only the system case shows the rollback.
- **The store counts may shrink soon:** `findings.md` says the L4 draft deletes both Store test files (9 cases).

## 6. Time

- **Measured:** `make test-unit` once: 87 files, 550 cases passed, vitest Duration **5.78 s**, 5.98 s in total. The hook's log gave 4.25 s.
- **Estimate for the 93 cases:** 3 to 5 s more, so the e2e vitest part goes from 7.15 s to about 10–12 s. The low end uses the probe's 31 ms a case, the high end today's average of 53 ms (7.15 s / 134).
- **Estimate for the unit run:** under 1 s saved, as 79% of its time is imports.
- **Not in these numbers:** the stage's repair and deploy. That cost is mostly fixed (`project.md`: about 24 s on CI).

## 7. What `make test-unit` would stop showing

Read literally, "the domain alone" is 117 of 550 cases (`project.md`). That would also drop `scripts`, `packages`, `kernel` and `web`, most of which need no backend. Dropping only the units in question leaves 390.

Without Docker, a developer would no longer see these fail:
- **Refusals:** a chat's state is checked before the limits, and nothing is stored or sent after a refusal.
- **Failures of a dependency:** SQS or the model fails, and the Run ends failed with its text.
- **Interrupts:** a queued Run left with no event, or a started one never ended.
- **Money:** which user, purpose, period and price a request is billed to. `user-llm-usage-limiter.service.test.ts` is the only case that goes red when the limiter's check is removed (`inventory.md`).
- **Identity:** only the secret's hash is stored, and an unknown secret is never kept.
- **The wire, if handlers go too:** statuses, cookie attributes, and that a Run's failure never leaks.

Two limits on that loss:
- `make check` runs both suites (`Makefile:130`, `:169`), so Docker is already needed for the full gate.
- The loss is in the quick loop. The e2e suite allows one run per tree at a time (`Makefile:174-175`).

## 8. Options for the policy (P)

| Option | Gain | Cost |
|---|---|---|
| Integration only | One place per unit; real guards and rollbacks | 93 cases rewritten, about 30 near repeats, 16 lost or wrapped, no Docker-free check of these units |
| Both, split by claim: unit for C and call order, integration for what Postgres decides | Nothing lost; no claim held twice if B cases go when their backend case exists | Each B case needs a decision; this is `plan.md`'s option C |
| Doubles only (today) | Fast, no Docker | Rollbacks and races of a use case show only at system level |

The counts do not decide the layout question (L). In the second option one unit has both kinds of file, whichever folder holds them.

## 9. Not read or verified

- **Read whole:** all 24 unit files, `chat.e2e.ts`, `identity.e2e.ts`, and the Run, usage, price and user repository e2e files. `chat.repository.e2e.ts` and `message.repository.e2e.ts` I read by case names plus one body each.
- **Not classified:** `chat-assistant.llm.test.ts` (20 cases) and `llm-price-page.client.test.ts` (7). They are adapters over outside HTTP, not among the units you named.
- **Not run:** any e2e case. That each C-out case works over real repositories is read, not tried.
- **Not opened:** the L4 and L6 drafts that change some of these units.
- **Tree:** I edited no file in it. `HEAD` moved during my work by two docs commits; no file under `application`, `apps`, `kernel` or `packages` differs.

## Faults of the three texts

- **R-B, Requirement: 'A case is removed or moved only where another, named in the change's message, turns red' (the strict ** (rule-is-one-trait): The block's Subject is the level a case runs at. This sentence binds a different thing: a change that removes a case, and its message. It also carries the only strict tier, so the rule's strict half is not about its own Subject. That makes two requirements in one block. Fix: Split it into a second block in the same file, for example `removed-case-leaves-its-behaviour-proven`: Subject 'a change that removes a test case, or replaces it by one at another level', Tier strict. Leave the level rule form.
- **R-B: 'removed or moved'** (line-read-two-ways-has-an-example): 'Moved' can mean a file moved or a claim moved to another level. By the first reading, the rename itself, which moves 20 files, breaks a strict clause unless it names another red case for each one. No example settles it. Fix: Write 'removed, or replaced by one at another level', and add to Applicability: 'A file moved or renamed with its cases unchanged is no such change.'
- **R-B, unit bullet: 'a rule, its edges and an input's variants; the order of a unit's steps, what it hands its boundaries'** (one-home-per-requirement): It paraphrases rule-tested-once-at-its-lowest-unit ('a service or a use case: the order of its steps, what it hands its boundaries, what it sends'), and in part test-checks-a-requirement (edges, interrupts). All load on the same files. Fix: Cut the bullet to what the level adds: 'unit: whatever a double can show, which is all the code decides itself, its answer to a boundary's error or an interrupt included'.
- **R-B, system bullet and 'a higher case claims only what no lower one can', beside backend-behaviour-proven-on-the-backend** (rules-agree-where-they-meet): The backend rule lets any backend outcome be proven 'at the public API'. R-B says a higher case may not claim what a lower one can. For the atomicity of a use case the two then ask for different things, and neither names the case it leaves. chat.e2e.ts:163, :201, :284, :341 and identity.e2e.ts:24 would depart from R-B the day it lands. L4 rejected the audit's R-A for this same reason. The harm is softened because the clause is form tier. Fix: Say in R-B's Applicability that the backend rule sets which entries are allowed and this rule picks the lowest of them. Say too that a case standing at a higher level stays until its lower case exists. Or land R-B together with the lower cases.
- **R-B, system bullet: 'a message delivered again, the answer a rival request or another user gets', beside the integration** (line-read-two-ways-has-an-example): 'Two deliveries at once ask the model once' fits both bullets. The audit puts it at integration, while a reader of the system bullet puts it at system. The one example in the rule is about atomicity. Fix: Drop 'a message delivered again' and 'a rival request' from the system list, or add: `two deliveries at once, through the api` → `two deliveries at once, at the use case over the real database`.
- **R-B, Subject: 'an integration test runs the real units of one part over one'** (line-read-two-ways-has-an-example): The planned chat integration case where the usage row stays runs chat's use case with usage's real meter. Those are two parts, as the project uses the word. By this Subject the case is neither integration nor system. It also pulls against the entry clause, which 'runs every other unit real'. Fix: Write 'an integration test runs real units over one, entering below the assembled application'.
- **R-B tie-break: 'one goes: the double's case where the backend decides the outcome, else the higher one', with its exampl** (line-read-two-ways-has-an-example): The words say a case goes, but the example shows a case kept and narrowed. The unit cases where a repository double is scripted to die on a rival (reply 828, 856, 913; ask 197; retry 161) read both ways: the guard is the backend's outcome, the reaction is the unit's. Fix: Say both ends: 'the double's case goes, or keeps only what the unit itself does'. Use the guard as the example: `a rival's write wins, over a scripted repository` → goes when it asserts who won, stays when it asserts how the unit ends.
- **Entry clause: 'for an outcome several statements make together (writes that commit as one, a read and the write it guard** (line-read-two-ways-has-an-example): The planned case 'Two retries at once' enters at RetryMessageUseCase, whose outcome one insert and the active-Run index decide. By one reading the outcome is one statement's, so the entry is refused. By the other, the read before it counts. The one example settles what is doubled, not where the case enters. Fix: Add a second example on the entry: `two retries at once, at the repository's insert` → `at the use case, whose read the losing insert follows`. Or widen the clause to 'for the outcome of a flow that reads or writes more than once'.
- **Entry clause: 'never over a double of it'** (line-read-two-ways-has-an-example): 'It' follows 'the emulator the project runs for it', so it can mean the emulator or the backend. Minor. Fix: Write 'never over a double of the backend'.
- **Entry clause's Applicability item: 'doubles what decides none of its outcome'** (rules-agree-where-they-meet): It lets a double into a backend test, but no rule then says what kind. unit-test-doubles-only-its-boundaries, double-is-the-plainest-for-its-job and effect-double-is-a-layer all have unit tests as their scope. The strict bans (no double that stores and reads back, only the flow's operations) do not bind such a double. Fix: In the same change, widen the Applicability of double-is-the-plainest-for-its-job and the Subject of effect-double-is-a-layer from 'a unit test' to 'a test'.
- **Facts line, first version: '__e2e__/ its integration tests; apps/e2e holds the system tests', beside R-B's 'an end-to-en** (rules-agree-where-they-meet): A word should keep one sense across the set. Here 'e2e' names a folder of integration tests, a folder of system tests, the run and the suffix, while R-B gives 'end-to-end' a third meaning that no test has yet. The plan states this cost only for apps/e2e, in question 3. Fix: Add a clause to the facts: '`e2e` names the run and its files, not the end-to-end level, which has no test yet'. Or take question 3's second option and reword R-B.

## Every verdict

- **holds.** The unit project holds 550 cases in 87 files, and the backend project holds 20 files (18 in __e2e__, 2 in apps/e2e/api). Truth: As stated. Shown by: make test-unit at 7b0ca74d61: 87 files, 550 cases passed, Duration 3.30 s. vitest list --filesOnly in a scratch copy: 87 unit and 20 e2e files.
- **holds.** Use cases, services and the controller have 112 unit cases in 18 files; handlers have 48; the domain has 117. Truth: As stated: chat 76, usage 29, identity 4, user 3. Handlers 27+1+6+3+4+7 = 48. Domain 90 in chat and 27 in usage. Shown by: vitest JSON report over the scratch copy, summed per file.
- **holds in part.** All 52 repository cases already run on the real backend. Truth: 52 is the count for application/ only (12+6+13+7+6+8). FileRepository in kernel/data has 6 more, so the repositories have 58. All of them sit in the backend project. Shown by: inventory.md rows, which I summed. A run of application, kernel/data and packages/db reported 6 cases in file.repository.
- **refuted.** 16 of the 112 cases need a double in the database's own path, so integration only would lose them or still double them. Truth: The 7 interrupts in that group are not lost. I ran the claim of ask-message.use-case.test.ts:333 (interrupted while its Run is stored, still sends both events) on real Postgres in two ways. (A) The real RunRepository wrapped with a hold. (B) All real layers, with the insert held by LOCK TABLE runs from a second connection. Reply 828 (a rival between the read and the first write) is a race that Postgres makes itself, and the audit already plans it as an integration case. That leaves about 8 cases that truly need a double or lose part of their claim: ask 384, retry 219, reply 460, run-limiter 130, budget limiter 32, user limiter 49, reply 384, reply 226. I ran only the one interrupt; the other six are inferred from the same shape. Shown by: A probe integration file over my own postgres:18-alpine container: 2 of 2 passed, 5 runs of 5, under 0.7 s a run. With Effect.uninterruptible removed from AskMessageUseCase.ask, both went red, 3 runs of 3.
- **refuted.** Nobody tried to hold a real repository mid-call, and P2 would be right if that were possible. Truth: It is possible and cheap: Layer.effect(RunRepository, Effect.map(RunRepository.make, ...)) with a hold, or a table lock. By the plan's own condition, its main argument against integration only is weaker. What is left against P2 is the rewriting of 93 cases, the loss of a check without Docker, and about 8 cases about call order, unread values or impossible states. Shown by: The same probe, and its red mutant.
- **refuted.** P3's reason is that it keeps the 43 cases only a double makes certain (27 + 16). Truth: The 27 need a double only outside the database (model, queue, price page, limiter). An integration test may double those too, and the plan's own entry clause allows it. The cases report says 7 of the 27 get stronger over real repositories. So the 27 are no reason to prefer P3 over P2, and the 16 shrink as shown above. Shown by: Cases report sections 4 and 5; the plan's own P2 column, which rewrites the 27 rather than losing them; reading ask 167, 197, 278, 305 and reply 249, 269, 534, 798.
- **holds.** Reply 384 (a Run whose chat is not found) is a state Postgres cannot hold. Truth: runs_chat_id_user_id_fk is one key over chat_id and user_id with a cascade delete, so a Run never outlives its chat or names another owner. Shown by: kernel/data/chat/run.table.ts, the foreignKey runs_chat_id_user_id_fk.
- **holds.** With transaction.run removed, 1 unit case goes red for the ask, 3 for the reply and 0 for UserStore.create, out of 271. Truth: As stated. The red cases are ask :76 and reply :460, :495, :534. Shown by: The three mutations repeated one at a time in the scratch copy: 1 failed of 271, 3 failed of 271, 271 passed.
- **holds in part.** Question 1: with doubles only, a lost transaction in UserStore.create turns no unit case red. Truth: True of unit cases, but a system case already claims it: a recognise whose credential Postgres refuses stores no user. The question reads as if the loss were unseen today. I did not run that case against the mutant. Shown by: apps/e2e/api/identity.e2e.ts:24, read; the unit mutation above.
- **not checked.** Removing the status guard makes two deliveries ask the model twice on Postgres while chat's 191 unit cases stay green. Truth: Not rerun. By reading, chat's unit cases use doubles of RunRepository, so they cannot see a change in its where. Shown by: plan.md probes table, read; run.repository.ts update, read.
- **refuted.** P3 touches 4 unit cases: 2 go (reply 495, 534) and 2 are narrowed (reply 798, ask 76). Truth: The plan's own tie-break reaches more cases. Reply 828 (losing its started write to a rival dies and asks no assistant) makes the same claim as the planned integration case 'Two deliveries at once ask the model once'. Ask 197, retry 161, reply 714, 856 and 913 each script a repository double to die as a guard miss, which is an outcome the backend decides. For each, a reader must judge whether the claim is the guard or the reaction, and the text does not say which. So 4 is a lower bound, and 'about 110 of 112' and 'about 548 of 550' follow from it. Shown by: Reading reply-to-message.use-case.test.ts:132-146, 714, 828-854, 856, 913; ask-message.use-case.test.ts:197-231; retry-message.use-case.test.ts:161; plan.md T2 table.
- **refuted.** P3 has no source against it. Truth: Khorikov, listed in the plan against P1, applies equally to P3, which keeps about 110 of 112 cases on doubled repositories. He asks for real instances of managed dependencies and mocks only for unmanaged ones, and his managed example is the application's own database. He also asks for one happy path per application service method at integration, which P3 leaves out. Shown by: Pages opened: when-to-mock ('Use real instances of managed dependencies in integration tests; replace unmanaged dependencies with mocks'); integration-testing-or-how-to-sleep-well-at-nights ('check only a single happy path per application service method'); pragmatic-integration-testing ('not unit tests with mocks').
- **holds in part.** The quotes in the sources report are on the pages cited. Truth: Found word for word: every quote I searched from Khorikov (4 articles), Google ch. 13, Vocke, Fowler (UnitTest, IntegrationTest), Clemson's slides, Percival/Gregory (ch. 5 and appendix B) and the Google Testing Blog. For ch. 2, 6, 7, Maven, Gradle and Vitest I confirmed only the key phrase. Not opened: the 2004 jMock paper, the Rust book, Khorikov's book previews and the owner's architecture guide. Shown by: 18 pages fetched on 2026-12-24, stripped to text and searched for each phrase; no miss.
- **holds.** Vocke deletes the higher test when both prove the same, while Percival/Gregory allow deleting domain tests that service tests cover. Truth: As stated. The Percival/Gregory service tests use fakes for I/O, so that direction is not a unit test removed because an integration test exists. Shown by: practical-test-pyramid.html and chapter_05, both opened.
- **not checked.** No source removes a unit test merely because an integration test exists. Truth: I found no counter-example on the pages I opened, but I searched them for given phrases and did not read them whole. Shown by: Phrase search only.
- **holds.** The one-folder layout moves 18 files plus 2, with no name collision, and vitest still lists 87 unit and 20 backend files. Truth: As stated, and stronger: the moved Postgres integration files also pass from __tests__. This fills part of the plan's 'no integration case was run under any layout'. The S3, SQS and system cases were not run on the emulator. Shown by: Scratch copy with the move applied: no collision; 550 unit cases passed; over my own Postgres container 102 cases in 15 files passed. Typecheck printed no diagnostics, lint 'No problems in 365 files', format clean.
- **refuted.** In the one-folder probe, doc lint adds one error (docs/research/alchemy-native-apps.md:470). Truth: It adds three. git mv leaves an empty apps/e2e/api/ on disk, which hides the other two from existsSync. Without that folder, as in any fresh checkout and in CI, docs/knowledge/tooling.md:91 and :105 also fail on `apps/e2e/api/`. A local green run would go red in CI. That the plan's probe was hidden the same way is my inference. Shown by: make doc-lint's command in the scratch copy: 1 error with the empty folder present, 3 after rmdir. The check is .misc/lint/markdownlint-cli2.mjs:75.
- **holds.** The suffix .integration.test.ts makes the unit run take 105 files instead of 87. Truth: The unit glob is **/__tests__/**/*.test.ts, which matches that suffix: 87 + 18 = 105. Shown by: vitest.config.ts:15 and the file counts; I did not run this variant.
- **holds.** The unit project has no globalSetup and picks only **/__tests__/**/*.test.ts; review alone keeps backend support out of a unit test. Truth: As stated. The cost is wider than the plan says: a backend test run with no endpoint calls real AWS instead of failing locally. Shown by: vitest.config.ts:15 and :21. In my copy, file.repository.integration.ts with no awsEndpoint got 403 InvalidAccessKeyId from AWS.
- **holds.** __e2e__ stands on 34 lines in 13 files, and 15 paths: lines in 5 rule files go under one folder; backend support can stay in testing/e2e/. Truth: As stated. After the deletion the five files have 49, 117, 84, 114 and 91 lines, and every test rule still loads on an .integration.ts file. Shown by: git grep -c __e2e__; rule-filters.mjs --paths on application/core/chat/__tests__/use-cases/x.integration.ts in the copy lists all six test rule files.
- **holds.** Part 275 keeps the name apps/e2e and saves renaming the workspace and 6 paths: lines; the glob apps/e2e/**/*.e2e.ts already covers core/. Truth: As stated. The main session read part 275 the same way in lab.md:2720. Shown by: request.md:2915-2919; the 6 lines are in 5 test rules and deploy.md:7; vitest.config.ts:22.
- **refuted.** Whether make test-e2e is a required check on GitHub is unverified. Truth: It can be read, and it is not required. main has no branch protection, and its one ruleset asks only for a pull request merged by squash. Renaming the job would block no merge. Shown by: gh api .../branches/main/protection/required_status_checks: 404 'Branch not protected'. gh api .../rules/branches/main: one rule of type pull_request, no required_status_checks.
- **holds in part.** The run time difference is about 0.3 to 1.3 s for 8 cases, and does not decide the choice. Truth: The arithmetic holds (8 x 31-160 ms). My two Postgres use-case probes took under 0.7 s for the whole run, imports included. I could not find the 7.15 s base of the P2 estimate in the ticket folder, so 10-12 s is not checked. Shown by: Probe durations 663-680 ms; a search for 7.15 in the ticket folder found nothing.
- **holds.** The entry clause is L4's option (a) word for word. Truth: The diff and the Applicability item are the same text. Shown by: lab.md, Questions 1, option (a), compared with the plan's section 5.
- **holds in part.** The root CLAUDE.md stays at 120 lines with the rename version of the facts, and levels.md is 45 lines. Truth: CLAUDE.md is 120 lines and its longest new line is exactly 100 characters. levels.md is 45 lines only without the three __e2e__ filters; landed before the rename, as the plan proposes, it is 48. Both are within the limit. I did not measure the 'now' version of the facts. Shown by: Both texts written into the scratch copy, wc -l, and doc lint, which reported nothing on either file.
- **holds.** The glossary's E2E test entry at :621-623 tells readers to avoid 'integration test' and 'system test', so it must change with the first version. Truth: As stated. Shown by: docs/knowledge/glossary.md:621-623.
