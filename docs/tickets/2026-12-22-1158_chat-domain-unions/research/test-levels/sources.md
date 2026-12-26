# Tests by level: what the sources say

The audit of the tests by level (`request.md`, part 262), run 2026-12-23 on
`refactor/chat-domain-unions-L4` at `f0ec6f42c6` as a workflow of eleven agents on `opus high`
(2,390,445 tokens, 236 tool calls): two `researcher`s for the sources and for the project's
rules and costs, a `researcher` an area for the inventory, each followed by a second reader
told to refute its findings, and a `shaper` for the plan. It changed nothing in the tree. Kept
as the agents returned it; the decisions on it are in `lab.md`, not here.

---

## Answer

The sources agree on the owner's main point: many small tests, fewer as the level rises, and a higher test checks only what lower ones cannot see. They support a different *kind* of failure at each level, but not failure cases *growing in number* towards the top. Most put the bulk of failure cases low and keep a few at the top.

One project rule conflicts with his level 2. `backend-behaviour-proven-on-the-backend` bars proving a backend's outcome by entering at "a unit between" the repository and the API, so not at a service or use case.

## 1. The levels, as each source cuts them

| Source | Levels | What each proves | Cost and speed | What it must not repeat |
|---|---|---|---|---|
| [Vocke, Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) (retells Cohn: unit, service, UI) | unit, narrow integration, contract, UI, end-to-end | Unit: "all your non-trivial code paths... (including happy path and edge cases)". Integration: "one integration point at a time". End-to-end: core user journeys | End-to-end: "reduce... to a bare minimum" | "You don't test all the conditional logic and edge cases that your lower-level tests already cover" |
| [Fowler, TestPyramid](https://martinfowler.com/bliki/TestPyramid.html) | unit, broad-stack | High tests are "a second line of test defense" | UI tests: "brittle, expensive to write, and time consuming to run" | Footnote: if high tests are "fast, reliable, and cheap to modify", lower ones "aren't needed" |
| [Google, SWE book ch. 11](https://abseil.io/resources/swe-book/html/ch11.html) | Size: small (one process), medium (one machine), large. Scope is a separate axis | About 80% narrow unit tests for "the majority of our business logic", 15% integration, 5% end-to-end | Small tests may not sleep or do I/O. Large ones [time out at 15 minutes or 1 hour](https://abseil.io/resources/swe-book/html/ch14.html) | "always write the smallest possible test" |
| [Dodds, testing trophy](https://kentcdodds.com/blog/static-vs-unit-vs-integration-vs-e2e-tests) | static, unit, integration (the largest), end-to-end | Confidence rises with level | Cost rises and speed falls with level | An edge case of a calculator: "cover that edge case better in a unit test" |
| [Khorikov](https://enterprisecraftsmanship.com/posts/integration-testing-or-how-to-sleep-well-at-nights/) | unit (domain), integration (application services on a real database) | Integration: layers, mappings and SQL work together | Integration is "much slower" | "check only a single happy path per application service method", plus edge cases unit tests cannot cover |
| [Clemson, microservices](https://martinfowler.com/articles/microservice-testing/fallback.html) | unit, integration, component, contract, end-to-end | Component: one whole service, its external services doubled | End-to-end: a time budget of "minutes, not hours" | Testing business requirements fully end-to-end "is wasteful" |
| [ISTQB syllabus 4.0.1, §2.2.1](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) | component, component integration, system, system integration, acceptance | System: "overall behavior and capabilities of an entire system" | Top layer: "usually just a few" (§5.1.6) | Levels have distinct objectives "to avoid overlapping of test activities" |
| [Spotify honeycomb](https://engineering.atspotify.com/2018/01/testing-of-microservices) | implementation detail, integration (the largest), integrated | "spin up a database... start the service, and query the actual API" | Integrated: "ideally none" | One integration test per outcome; small tests cover the variants |

**By layer, for hexagonal or DDD code**
- **Domain:** unit tests with real domain objects. Clemson: "little value in trying to isolate the units".
- **Adapters:** integration tests. [AWS hexagonal guide](https://docs.aws.amazon.com/prescriptive-guidance/latest/hexagonal-architectures/best-practices.html): "external integration tests... for each adapter".
- **API entry point:** AWS calls for "shallow tests that validate that the components... are integrated".
- **Use cases:** the sources split; see Options.

## 2. Rules of thumb on duplication

1. **Push each test down as far as it goes.** Vocke: "Push your tests as far down the test pyramid as you can".
2. **A higher test adds only what lower ones cannot see.** Vocke: check that the endpoint answers HTTP, "but nothing more".
3. **Delete a higher test that adds no confidence.** Vocke: "I delete high-level tests that are already covered on a lower level". Google [did the same](https://testing.googleblog.com/2020/11/fixing-test-hourglass.html) with duplicated end-to-end tests.
4. **When only a high test catches a bug, add a low one.** Fowler: "before fixing a bug exposed by a high level test, you should replicate the bug with a unit test".
5. **One success path per feature or use case above the unit level.** Khorikov, as quoted above. [Cosmic Python ch. 5](https://www.cosmicpython.com/book/chapter_05_high_gear_low_gear): "Aim for one end-to-end test per feature".
6. **Use the same database type and version as production.** [Khorikov](https://enterprisecraftsmanship.com/posts/when-to-include-external-systems-into-testing-scope/).
7. **Double the services you do not control, and check the double with contract tests.** [Fowler, ContractTest](https://martinfowler.com/bliki/ContractTest.html).

**On "a broken test: suspect the implementation first"**
- [Google ch. 12](https://abseil.io/resources/swe-book/html/ch12.html) supports it: a test "never needs to change unless the requirements of the system under test change".
- The owner's DDD site gives a two-way form: "either the architecture decision has been violated, or the decision itself has changed".
- A third cause exists at the top. Vocke says of end-to-end tests: "Quite often their failure is a false positive".

## 3. Failure cases by level

| Level | Breaks that belong there | Source |
|---|---|---|
| Unit | A rule's refusal, limits, edge cases | Vocke; Khorikov |
| Unit, over doubles | A dependency's error and how the code reacts | Google ch. 11: "simulating exceptions or errors in unit tests". Clemson: doubles "force error conditions" |
| Integration | Uniqueness | Khorikov's duplicate-email test |
| Integration | Rollback | [Cosmic ch. 6](https://www.cosmicpython.com/book/chapter_06_uow), `test_rolls_back_on_error` |
| Integration | Concurrent write | [Cosmic ch. 7](https://www.cosmicpython.com/book/chapter_07_aggregate), run on Postgres |
| Integration (adapter) | Timeout, slow or malformed answer, lost connection | Clemson: a stub "configured to fail in predetermined ways" |
| System | A dependency offline or slow, seen from the API | Clemson, component tests: "emulate unhappy paths". Google: inject "errors or latency in integration and end-to-end tests" |
| System | One case for the shared error path | Cosmic ch. 5: "reserve one end-to-end test for all unhappy paths (and many unhappy path unit tests, of course)" |
| System (level is my inference) | Redelivered, duplicate or late message | [SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html): "Design your applications to be idempotent". The DDD site asks for tests of "out-of-order, duplicate, or delayed events". Neither names a level |
| System (my inference) | Aborted request | I found no source |
| Production-like or production | Chaos experiments, instance loss | [Principles of Chaos](https://principlesofchaos.org/); [AWS REL12-BP04](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_testing_resiliency_failure_injection_resiliency.html) |

**Evidence for testing failures low:** a [study of failures in distributed data systems](https://www.usenix.org/system/files/conference/osdi14/osdi14-paper-yuan.pdf) (OSDI 2014) found:
- 92% of catastrophic failures came from wrong handling of non-fatal errors.
- 58% of catastrophic failures were easy to detect by "simple testing of error handling code".
- 77% of all the failures studied can be reproduced by a unit test.

## 4. The owner's levels and words against the sources

**Agree**
- Unit tests are cheap and many, and each higher level is dearer and smaller.
- ISTQB's [system testing](https://api.glossary.istqb.org/v1/terms/system-testing) ("a system as a whole meets specified requirements") fits his level 3.

**Differ**
- **"Integration":** Fowler names [two senses](https://martinfowler.com/bliki/IntegrationTest.html). Narrow covers only the code that talks to another service, using doubles; broad needs live versions of everything. The owner's sense sits between them: several of our own pieces on a real database.
- **"System" and "end-to-end":** Google ch. 14 treats them as one ("sometimes called end-to-end or system tests"). Cosmic Python calls HTTP API tests `e2e`, as this project does today. ISTQB calls end-to-end a [test type](https://api.glossary.istqb.org/v1/terms/end-to-end-testing), not a level.
- **His system level** is closest to Clemson's *component test*, because the language model is doubled there.
- **"Stress test":** in ISTQB this means [load at or beyond the limits](https://api.glossary.istqb.org/v1/terms/stress-testing). What he describes is [negative testing](https://api.glossary.istqb.org/v1/terms/negative-testing) and [fault injection](https://api.glossary.istqb.org/v1/terms/fault-injection).
- **More breaking tests higher up:** no source I read says this. A wording they do support (mine): the *share* of failure cases may grow, because success needs only one path, while the total still shrinks.

**The project today** (commit `9467f2c1dd`)
- **The main session's reading is right.** `vitest.config.ts` has two projects, `unit` and `e2e`. There are 87 unit files, 18 files in `__e2e__/` and 2 in `apps/e2e`. I found no Playwright or Cypress in the root or web `package.json`.
- **`apps/e2e` is less "real" than he describes.** The api and worker run in one runtime inside the test, with the assistant a `Layer.mock` (`apps/e2e/testing/stand.test-layer.ts`). HTTP, Postgres and the SQS emulator are real. So it does not prove that the separate processes start with their real configuration.
- **It already leans towards failures.** By name, 8 of its 11 cases are about a refusal, a race or a recovery. None is named for a redelivered message or an aborted request. Redelivery is covered lower, in `packages/aws/queue/__e2e__/queue-poll.e2e.ts`.
- **A possible duplicate to check:** "of two concurrent asks of one chat" (`apps/e2e/api/chat.e2e.ts:101`) and "dies on a second active Run of one chat" (`run.repository.e2e.ts:178`). I compared names only.
- **Two rules already cover much of this policy:** `rule-tested-once-at-its-lowest-unit` and `backend-behaviour-proven-on-the-backend`, both in `.claude/rules/tests/`.

## 5. What the DDD site says

It has one page on testing, outside its DDD section: [Architecture, Implementation, and Testing](https://software-architecture-guild.com/guide/architecture/validation/architecture-implementation-and-testing/).
- **Unit:** "enforcing internal invariants... the integrity of your domain model".
- **Integration:** "interactions between components or subsystems, such as how a web API talks to a database".
- **System or end-to-end (one level):** the whole "under realistic scenarios and loads", for "cross-cutting qualities such as performance and resilience". This is the closest support for the owner's view of the top level.
- **Fault injection:** it wants "fault injection or chaos experiments" run regularly in CI.

Related pages:
- [Testability](https://software-architecture-guild.com/guide/architecture/characteristics/testability/): "inject faults to exercise recovery".
- [Modular monolith](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/): "a small set of end-to-end tests to prove the wiring across modules".
- [Domain building blocks](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/): value objects "are easy to test".

On the pages I read, it says nothing about duplication between levels, numbers per level, or how to test use cases, repositories or adapters.

## Options: where use cases are tested

| Option | Backed by | Gain | Cost |
|---|---|---|---|
| A. On doubles (today) | Cosmic Python, Clemson | Fast; easy to force errors and interrupts | Real wiring to Postgres shows only at system level |
| B. On a real database | Khorikov, Spotify | Proves SQL, mappings and transactions together | Slower; hard-to-force errors lose their place; the backend rule must change |
| C. Both: branches and errors on doubles, plus one success path and any database-only edge case on Postgres | My combination of the two | Closest to the owner's words | Needs a strict line against repeats; the backend rule probably needs a new clause |

Cosmic Python's version of A uses fakes that store data. The project's `double-is-the-plainest-for-its-job` forbids those.

## Unverified

- **Khorikov's book:** chapter 8 is paywalled and I read only its introduction. His rules here come from his blog, which says dependencies "you control" and "don't control". "Managed/unmanaged" I saw only in [university slides citing him](https://student.cs.uwaterloo.ca/~cs398/1-syllabus/2-weekly-schedule/lectures/11-01-integration-testing-slides.pdf).
- **A message bus:** his blog lists it as *not* controlled. Whether that fits a queue only this app uses is a judgement.
- **Cohn's book:** not read; cited through Fowler and Vocke.
- **The DDD site:** of its 163 sitemap pages I read three whole (testing, testability, testing requirements). I searched some of the others, including the domain pages, for test terms and read only the matching lines.
- **Project tests:** I ran none; the case counts come from names in the files.
