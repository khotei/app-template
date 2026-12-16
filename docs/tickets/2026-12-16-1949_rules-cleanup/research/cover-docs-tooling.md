# Cover: docs-tooling (tooling.md, sdd.md, testing.md, observability.md) against the basis

Lab `rules-cleanup`, L1 follow-up. Researcher, 2026-12-16. Tree `/Users/v/lab/app-template` at
`13cd16de37` (`docs/rules-cleanup`), read-only. A proposal: the owner decides.

Inputs read whole: `lab.md`; the five bases (`basis-design-structure.md`,
`basis-design-roles-naming.md`, `basis-effect-core.md`, `basis-tests-drizzle-alchemy.md`,
`basis-workflow.md`); `research/verify-kn-tooling.md`; `research/verified.md` §2-3; the four docs;
every nested `CLAUDE.md`; `workflow/tooling.md`, `effect/tests.md`, `test-writing.md`; `SKILL.md:55-85`.

**Conventions.** A unit is a line or a run of lines that tells an agent what to do or not to do,
or a fact an agent acts on. Pure navigation links inside a doc are not units. For a doc,
`human only` means the line is true and stays as a person's reading; `cut` means it is false,
stale or superseded and should leave the doc too. `project fact` names the `CLAUDE.md` (or, once,
a code comment) and the line drafted in section 2. Basis rule names are the bases' section-1 names.

**In short.** 146 units (table rows). covered 48, widen 9 (3 widenings), new rule 0, project
fact 19, human only 48, process 15, cut 7. Of the 8 requirements `verify-kn-tooling.md` lists as held
only by these docs, 4 become widenings of a basis rule, 3 project facts, 1 needs no line (Claude
Code's own instructions hold it). It missed 7 more (marked **missed** in the table), and it called
`tooling.md:474-475` "agree" where the code contradicts it.

## 1. The table

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| tooling.md:3-4 | "its traps for agents also load from workflow/tooling.md" | cut | — | that rule holds 2 traits, neither a trap of this file (verify-kn-tooling T1); and docs bind no agent (lab.md:202-208) |
| tooling.md:5-6 | a version pinned once; a doc says "the pinned version" | covered | one-home-per-fact | |
| tooling.md:10-13 | which targets need Docker | project fact | .claude/CLAUDE.md:16-17 (already: `make test-e2e` (Docker running)) | rest is human only |
| tooling.md:15-17 | `make help`; `make check` before every commit and step report | covered | commit-is-one-whole-change; .claude/CLAUDE.md:15-17 holds the target | |
| tooling.md:19-20 | a lint rule is written only in `.misc/lint/` | human only | line-earns-its-place | `biome.json` is a 4-line stub that `extends` `.misc/lint/biome.base.json`: the code teaches it; memory architecture-rules-not-biome |
| tooling.md:20-28 | why configs are passed explicitly; Biome Markdown off | human only | — | |
| tooling.md:30-35 | one unit file: `bun --bun vitest run --project unit <path> -t <name>` | project fact | .claude/CLAUDE.md (PF1) | `make test-unit` takes no path (Makefile:176-177), so the root's "run everything through make" leaves the agent without it |
| tooling.md:37-40 | e2e only through `make test-e2e`, one run per tree at a time; bare `vitest --project e2e` hits another stage | project fact | .claude/CLAUDE.md (PF2) | **missed** from verify's only-here list |
| tooling.md:42-43 | `bun test` starts Bun's runner and skips the projects | project fact | .claude/CLAUDE.md (PF1) | |
| tooling.md:45-47 | scripts only where `make` calls them | human only | line-earns-its-place ("in doubt, not written") | the root's "run everything through make" holds the binding half |
| tooling.md:51-53 | vitest on Bun, why | human only | — | |
| tooling.md:56-63 | a folder per kind; support behind `/testing`; `apps/e2e` | covered | files-sit-with-what-changes-with-them + test-support-stays-in-tests | the names: neighbours show them (one-concept-one-form) |
| tooling.md:67-69 | a test mirrors its source path | covered | files-sit-with-what-changes-with-them | |
| tooling.md:68-70 | tests "at its top"; "a module folder holds no test" | cut | — | contradicted: `find application -type d -name __tests__` → `application/core/chat/__tests__`, `generic/user/__tests__`, `supporting/usage/__tests__`… each module holds its own |
| tooling.md:70-72 | a kernel part keeps its own tests | covered | files-sit-with-what-changes-with-them | |
| tooling.md:73-80 | `.test-<role>` support, its entries and aliases; e2e support behind its own entry | covered | test-support-stays-in-tests + one-concept-one-form | aliases: TS2307 refuses a wrong one |
| tooling.md:81 | a unit test mocks each repository with `Layer.mock`, in the test | covered | effect-double-is-a-layer + unit-test-doubles-only-its-boundaries | |
| tooling.md:81-84 | a module's fakes in the module; `packages/testing` only what several parts share | covered | test-support-lives-with-its-users | |
| tooling.md:85-87 | what a unit test and an e2e suite may import; never e2e support in a unit test | covered | test-support-stays-in-tests | |
| tooling.md:87-90 | `apps/e2e` aliases `#testing/*`, is the one importer of the processes' `./testing` | project fact | apps/CLAUDE.md (PF11), replacing the link at apps/CLAUDE.md:37-38 | |
| tooling.md:92-102 | the suite table | human only | — | its binding cells: :100 "no unit suite builds a service's `layer`" covered by effect-double-is-a-layer; :96 `Transaction.layerTest` covered by effect-layer-names (`layerTest`) |
| tooling.md:104-110 | data suites' file names, `flipSqlError` | human only | one-concept-one-form + test-support-lives-with-its-users (search first) | |
| tooling.md:110-111 | a limit, pattern or enum declared in its table, the model its own | covered | one-source-per-fact (forced copy, compared by a test) | facts already at kernel/CLAUDE.md:27-30, application/CLAUDE.md:15-17 |
| tooling.md:111-112 | a data e2e accepts a check's extreme value and refuses what is just past it | widen | test-checks-a-requirement (W1) | only-here; backend-behaviour-proven-on-the-backend says where it runs |
| tooling.md:113-118 | one vitest config; no root `globalSetup`; a workspace needs no test config | human only | — | |
| tooling.md:119-130 | a database, bucket, queue per test; e2e needs no `.env` | covered | case-owns-its-environment + disposable-resource-in-the-scope-that-closes-it | |
| tooling.md:131-135 | races share a stand; a rollback takes its own (it alters the schema) | covered | case-owns-its-environment + backend-behaviour-proven-on-the-backend (Context) | |
| tooling.md:135-136 | the journey proves the wiring; every rule keeps its lower seam | widen | test-checks-a-requirement (W1, journey clause); lower seam: rule-tested-once-at-its-lowest-unit | without W1, test-checks-a-requirement's "never … a wiring" lets a reviewer refuse the journey (defect D1) |
| tooling.md:137-139 | concurrent within a file; the journey opts out | covered | case-owns-its-environment ("runs its cases one after another and says so") | |
| tooling.md:140-143 | `TestClock` per `it.effect`; `layer(…)` shares one clock | covered | effect-test-is-an-effect + case-owns-its-environment ("never for a whole shared block") | |
| tooling.md:143-144 | `PgClientTest`'s pool runs on the live clock | human only | — | held in the support's code |
| tooling.md:145-147 | a flow run `Effect.uninterruptible` has a case that interrupts it at a chosen point | widen | test-checks-a-requirement (W1, interrupt clause); the span comes from effect-commit-to-send-uninterruptible / started-work-always-ends | only-here |
| tooling.md:148-152 | the `Deferred` / `startImmediately` steps; a util holds a call | covered | test-support-lives-with-its-users (shared support searched first) + comment-says-why | `holdCall` and `interruptWhileHeld` at `application/core/chat/__tests__/testing/chat.test-util.ts:7-32`, their TSDoc holds the why; `startImmediately` at `repos/effect/packages/effect/src/Effect.ts:9268` |
| tooling.md:152-153 | assert what the flow wrote and the events it sent | covered | double-is-the-plainest-for-its-job (a recorder) + test-checks-a-requirement | |
| tooling.md:154-156 | the reporter | human only | — | |
| tooling.md:157-159 | errors compared by encoded form; a `Data.TaggedError` by class and fields | covered | effect-test-comparators | `assertSchemaEquals` found by test-support-lives-with-its-users |
| tooling.md:163-185 | modes, stage refusals, `app-deploy`, `YES=1` | human only | — | MODE in .claude/CLAUDE.md:17; stage kinds enforced (scripts/CLAUDE.md:31-34) |
| tooling.md:186-193 | `MODE=local` by hand | human only | — | .claude/CLAUDE.md:17-18 names the targets |
| tooling.md:194-222 | look inside the stage (SQL, SQS) | human only | — | |
| tooling.md:223-226 | a deploy differs in four places | human only | — | |
| tooling.md:227-273 | the command trace | human only | — | option: cut, `scripts/stage/stage-command.ts:39-67` reproduces it (verify T4) |
| tooling.md:275-283 | why each step is there | human only | — | |
| tooling.md:283-285 | never run `alchemy` yourself | project fact | runtime/CLAUDE.md:25-26 (already); .claude/CLAUDE.md:15 "run everything through make" outside `runtime/` | |
| tooling.md:286-292 | `STAGE` and `YES` only from make's command line | human only | — | the Makefile enforces it |
| tooling.md:293-297 | `BUN_OPTIONS` | human only | — | |
| tooling.md:298-313 | the inspector, ports | human only | — | |
| tooling.md:317-341 | a tree's own stage, `PORT_BASE`, `.env`; run a target from inside its tree | project fact | .claude/CLAUDE.md (PF3) | **missed**; the user's global worktrees rule says "the project's docs say how", which the owner's decision moves into a `CLAUDE.md` |
| tooling.md:343-351 | `make worktree NAME=<name>`, `KEEP=1` for a lab | process | lab skill (SKILL.md:142-144) | the non-lab worktree takes PF3 |
| tooling.md:352-364 | `make worktree-remove DIR= YES=1` | process | lab skill | |
| tooling.md:368-370 | `.env` made by `make setup` / `make worktree` | human only | — | PF3 covers the worktree |
| tooling.md:371-375 | `.env.example` lists every name the code reads, commented, grouped by where it comes from; nothing checks it | project fact | .claude/CLAUDE.md (PF5) | **missed**; `.env.example` holds all 21 names, spend limits included; no target reads it but `setup`'s copy (Makefile:34) |
| tooling.md:376 | strings double-quoted, numbers bare | human only | — | the file shows it |
| tooling.md:377-382 | Alchemy binds a Lambda init's `Config` read at plan | covered | alchemy-stack-value-not-read-at-plan | |
| tooling.md:383-386 | a missing `.env` is ignored | human only | — | |
| tooling.md:387-392 | three sources of settings | covered | setting-read-by-who-knows-it + alchemy-stack-value-not-read-at-plan | the explanation stays |
| tooling.md:393-406 | a stack value reaches a process through `AppEnv`, a key of `AppEnvKey`, `satisfies` | project fact | apps/CLAUDE.md (PF9) | the basis's settings rule says "passed in by the root"; this says which root and how |
| tooling.md:407-424 | the file's sample; the pool's `sslmode` | human only | — | |
| tooling.md:425-435 | who reads which key | human only | — | |
| tooling.md:436-454 | three starts; which value wins | human only | — | |
| tooling.md:456-460, :473-474 | the web's Vite reads `API_PROXY_URL`, `WEB_PORT` by name | project fact | apps/CLAUDE.md (PF10) | |
| tooling.md:461-466 | a service reads its settings in its own layer; the host gives what only it knows | covered | setting-read-by-who-knows-it + unit-closes-over-its-own-dependencies | |
| tooling.md:467-472 | a `Config` two places read is declared once in kernel config; `AppEnv`, `AlchemyStage` statics | covered | one-source-per-fact; the place: kernel/CLAUDE.md (PF13) | |
| tooling.md:474-475 | "a client of ours takes a `Config` its caller names, never a key of its own" | cut | setting-read-by-who-knows-it states both cases | contradicted: `kernel/llm/llm.client.ts:50-56` reads `anthropicApiKey` itself; `DatabaseClient.layerClientFromUrl(url)` (`kernel/data/database.client.ts:46`) takes its caller's; no `<Client>.layerConfig(Config…)` of ours exists. verify T6 said "agree" |
| tooling.md:476-477 | tests give values by `ConfigProvider.fromUnknown` or a layer | covered | effect-test-is-an-effect + case-owns-its-environment | |
| tooling.md:483-484 | one exact version per named catalog; no unnamed `catalog:` | project fact | .claude/CLAUDE.md:18-19 (already) | |
| tooling.md:486-498 | which namespace a dependency takes | project fact | .claude/CLAUDE.md (PF6, optional) | `--catalog=<namespace>` asks the agent to choose; `package.json` shows the names, not the criterion |
| tooling.md:500 | `exact = true` | human only | — | |
| tooling.md:504-513 | `bun add` in the workspace; a second workspace by hand | project fact | .claude/CLAUDE.md:18-19 (already) | |
| tooling.md:515-518 | a workspace dependency also gets a `tsconfig.json` reference; no gate catches it | project fact | .claude/CLAUDE.md (PF4) | only-here; `grep -rn references Makefile scripts .misc/lint` finds no gate |
| tooling.md:520-530 | add a workspace, five steps | covered | one-concept-one-form (copy a neighbour, `kernel/tsconfig.json`) | the root `references` line folds into PF4 |
| tooling.md:532-537 | code the browser imports is a package; it joins the `apps/web/**` override | project fact | apps/CLAUDE.md (PF10) | **missed**; `biome.base.json:76-89` allows only `@app-template/packages/ui` |
| tooling.md:539-549 | add a package | project fact | packages/CLAUDE.md (PF12), replacing its link at :18 | |
| tooling.md:553-557 | upgrade steps; `make api-snapshot` after an `effect` bump | human only | line-earns-its-place ("where a check already prints the fix") | `api-client-check` prints "run make api-snapshot and commit it" (Makefile:91) |
| tooling.md:558-560 | after a bump, `make vendor-<lib>` on the clean tree, a second commit of the same PR | widen | commit-is-one-whole-change (W3); the target: PF4; the re-read: library-facts-from-the-pinned-version | **missed** |
| tooling.md:561-564 | the PR body carries one prefix's `git-subtree-*` pair | widen | github-squash-without-review-notes (W2) | only-here; `git log main --grep=git-subtree-split` → #117, #98, #96 carry it |
| tooling.md:566 | another vendored repo gets a target of the same shape | covered | one-concept-one-form | |
| tooling.md:568-569 | Bun bumped in `packageManager` and `@types/bun` together | project fact | .claude/CLAUDE.md (PF4) | **missed** |
| tooling.md:573-582 | project references; `tsc -b` the only gate | human only | — | |
| tooling.md:583-587 | unstable and experimental API are suggestions | human only | — | |
| tooling.md:588-591 | `preferEffectNumber` is an error | human only | line-earns-its-place | the message names the call to write |
| tooling.md:592-596 | `exactOptionalPropertyTypes`; a library option built without the key | covered | absence-spelled-by-its-kind | |
| tooling.md:597-604 | `bun check` no gate; emit only into the cache; the isolated linker | human only | — | checks print the fix (TS2307 row :684) |
| tooling.md:606-634 | the LSP: navigation only | human only | — | |
| tooling.md:636-652 | Postgres MCP; schema changes through `make migration` | human only | — | the migration line is the data source's (database.md, kernel/CLAUDE.md) |
| tooling.md:654-657 | a library's `CLAUDE.md` skipped | human only | — | `claudeMdExcludes` enforces it |
| tooling.md:661-667 | the hooks | human only | — | |
| tooling.md:669, :692 | never `--no-verify` | human only | (harness) | only-here in the repo, but Claude Code 2.1.332's own instructions say "NEVER skip hooks (--no-verify, --no-gpg-sign, etc) unless the user explicitly requests it" (`grep -a` of the installed binary); a project line would repeat it |
| tooling.md:671-678 | a new gate in `check` needs its line in CI's matrix | project fact | a comment above `check` in the Makefile (PF14), else .claude/CLAUDE.md | only-here; `ci.yml:15-16` names its source, the Makefile side names nothing; comment-says-why ("a coupling surprising from a distance") |
| tooling.md:680-698 | troubleshooting rows | human only | — | |
| sdd.md:3-6 | a change of substance runs through `/lab`; a typo, bump or doc fix needs none | process | .claude/CLAUDE.md:28-31 holds it | |
| sdd.md:8-20 | the flow diagram | human only | — | |
| sdd.md:24-26 | a failing test first; one green commit per step; fresh reviewers per range | process | lab skill; covered in part by bug-fix-lands-with-its-failing-test, commit-is-one-whole-change | |
| sdd.md:28-34, :36 | micro or macro; a micro that breaks a condition turns macro | process | SKILL.md › Micro or macro | |
| sdd.md:30 | micro's criteria | cut | — | incomplete copy: lacks "~400 lines", "no new dependency", "a signature the owner can write now" of SKILL.md:76-79 |
| sdd.md:36-42 | the main session orchestrates; when an agent is spawned | process | lab skill | |
| sdd.md:40 | "agents spend about 15× a chat's tokens" | cut | claim-only-what-was-seen | the cited page: ~4× for one agent, 15× for multi-agent systems (verify-kn-tooling 2a) |
| sdd.md:43-46 | `subagentPromptCacheTtl` | human only | — | |
| sdd.md:47-49 | pair or `run`; several steps unattended only on the owner's word | process | lab skill | :47-48 also cut as worded: merged.md A29 ("after a Rules pass") |
| sdd.md:51-69 | why each part | human only | claim-only-what-was-seen | 8 figures have no source (verify-kn-tooling 2a): mark them unverified |
| sdd.md:56-58, :60, :62-66, :69 | the binding cells: a Shape row names its neighbour; ≤3 questions; facts by a researcher; ~400 lines; the passes; one review round; stops | process | lab skill, agents | |
| sdd.md:59 | a failing test first, a check seen red | covered | check-change-seen-failing + bug-fix-lands-with-its-failing-test | |
| sdd.md:61 | "38–65% of each lab's rounds are yours" | cut | claim-only-what-was-seen | alchemy-move: 120 `(OWNER)` of 483 rounds, 25% (verify-kn-tooling 2a) |
| sdd.md:67 | a claimed bug rejected only by a run of its input as a test | covered | claim-only-what-was-seen | |
| sdd.md:76-84 | minimal, right, hard; `Later`; never deferred | process | SKILL.md:60-70 | "least behaviour, never fewest units": covered by minimal-inside-each-unit |
| sdd.md:86-100 | where it comes from; the risk | human only | — | |
| sdd.md:104-105 | a change ends as one squash commit, its body the PR description | covered | trunk-takes-one-commit-per-change | |
| sdd.md:106 | a finished ticket's folder is removed | process | lab skill | as written stale: 4 finished folders remain (verify S4; merged.md O7, A26) |
| sdd.md:107-108 | `git log --grep 'S4\.'` | human only | — | |
| sdd.md:121 | branches cut from `main`, deleted on merge, no merge commit | covered | trunk-takes-one-commit-per-change; .claude/CLAUDE.md:32-33 | "deleted on merge" against memory keep-monorepo-setup-branch (A30): word the exception or drop |
| sdd.md:125-128 | `/lab` calls three plugin skills | process | lab skill, implementer | |
| sdd.md:128-130 | glossary and decisions homes; never `GLOSSARY.md`, `docs/adr/` | project fact | .claude/CLAUDE.md:34-38 (already) | |
| sdd.md:130-131 | a research notes file never written into the repo | process | researcher agent | .claude/CLAUDE.md:31-32 covers plugin paths |
| sdd.md:135-138 | a toolkit change lands on `make check`; replays on the owner's word, cost named | covered | commit-is-one-whole-change + costly-run-on-the-owners-word | |
| sdd.md:141-142, :168-171 | the no-op experiment settles a disputed line | covered | claim-only-what-was-seen (the with/without run inlined) | its command (`claude -p --model haiku --setting-sources project`) is the main session's process |
| sdd.md:144-166 | the replays and their table | process | lab skill / lab-team-harness | R4 row (:163) cannot start: no `shared-files` commit (verify S6) |
| sdd.md:172-174 | the ablation | process | lab-team-harness | |
| sdd.md:178-185 | troubleshooting | human only | — | |
| testing.md:7 | "where this page and a rule differ, the rule wins" | cut | — | superseded: docs bind no agent (lab.md:202-208), so no rank is needed |
| testing.md:9-10 | the glossary's test words | human only | — | the basis defines its words inline (tests basis §6.7) |
| testing.md:14-34, :36-40 | seams: what each kind of test proves | covered | rule-tested-once-at-its-lowest-unit + backend-behaviour-proven-on-the-backend + double-is-the-plainest-for-its-job (item 1) | |
| testing.md:44-59 | which double for each answer | covered | double-is-the-plainest-for-its-job + effect-double-is-a-layer + backend-behaviour-proven-on-the-backend | its table is keyed to today's numbering, which goes |
| testing.md:61-70 | scripted reads; the read never looks at its `where` | covered | double-is-the-plainest-for-its-job (item 4, no double interprets a query) | |
| testing.md:72-78 | classical style; the GOOS departure | human only | — | |
| testing.md:83-87 | Remember: a Mock reads, a Fake records; `UnimplementedError`; a library doubled only in its caller's test | covered | double-is-the-plainest-for-its-job + effect-double-is-a-layer + unit-test-doubles-only-its-boundaries | |
| testing.md:91-96 | support beside the part that uses it | covered | test-support-lives-with-its-users | |
| testing.md:98-102 | `layerTest` static; the module's composed test layer over mocks and leaves | covered | effect-double-is-a-layer + effect-layer-names + one-concept-one-form | |
| testing.md:106-113 | one default per model; a variant spreads it | covered | fixture-is-a-default-and-its-variants | |
| testing.md:115-116 | a variant two files share moves to the fixture file | covered | test-support-lives-with-its-users | |
| testing.md:116-119 | given, when, then; no `beforeEach` | covered | case-reads-whole | "each name before its use": human only (tests basis fact #5) |
| testing.md:121-123 | a rule that must hold for every input takes a property test | widen | test-checks-a-requirement (W1, property clause); its form: effect-test-is-an-effect | **missed** as a separate line; old `property-test-is-it-effect-prop` gave the form only, never when |
| testing.md:124-125, :129-132 | time; Remember | covered | effect-test-is-an-effect + case-owns-its-environment; fixture-is-a-default-and-its-variants | |
| testing.md:136-139 | what not to test; support has no test of its own | covered | test-checks-a-requirement | |
| testing.md:146 | a rule's mistake → its test at the lowest seam | covered | rule-tested-once-at-its-lowest-unit + bug-fix-lands-with-its-failing-test | |
| testing.md:147 | an untried input → a property test | widen | test-checks-a-requirement (W1) | |
| testing.md:148 | an interrupt mid-flow → a held call interrupted | widen | test-checks-a-requirement (W1) | the interrupt row is in no rule today (verify 1a) |
| testing.md:149-150 | a race; a write half done → e2e on the backend | covered | backend-behaviour-proven-on-the-backend (its Context) | |
| testing.md:151 | a wiring mistake → the journey through the api | widen | test-checks-a-requirement (W1) | |
| testing.md:154-159 | a fix lands with its failing test; a race proven on Postgres | covered | bug-fix-lands-with-its-failing-test + backend-behaviour-proven-on-the-backend | |
| testing.md:160-162 | no retry of a failing test | covered | test-verdict-is-determined | |
| testing.md:164-169 | Remember; "a check that never failed proves nothing" | covered | bug-fix-lands-with-its-failing-test + check-change-seen-failing | |
| SKILL.md:66 → testing.md › How bugs are caught | the hard pass takes each item's test from this doc | process | lab skill (lab-team-harness): name the case, not the doc | after W1 the table's content loads with the test rules |
| testing.md:173-198 | sources | human only | — | |
| observability.md:1-17 | what a trace shows | human only | — | the span form is effect-function-form's |
| observability.md:19-25 | where to look; no exporter | human only | — | |
| observability.md:29-30 | no module, service or repository holds telemetry code; the Lambdas' entries own where it goes | covered | unit-closes-over-its-own-dependencies (an entry provides what the host picks) + effect-function-form (spans in units) | owner's call whether it binds (Q2) |
| observability.md:31-37 | the trace stops at SQS; on AWS | human only | — | |

## 2. Drafted clauses

### Widenings

**W1. test-checks-a-requirement, Applicability, add:**
> Each kind of boundary takes the case that can show it: a limit, the last value accepted and the
> first refused; a rule that must hold over a range of inputs, a property over generated inputs;
> an interrupt, where the code shields a span from one, an interrupt sent inside that span while
> the test holds a call there. One case through the public API, over the whole assembled
> application, checks that its parts are wired; that is no wiring restated.

From `tooling.md:111-112`, `:135-136`, `:145-147`; `testing.md:121-123`, `:147-148`, `:151`. Why
a widening and no rule: the Subject is "what a test checks" and the rule already lists "a limit
reached … an interrupt" as boundary cases; it lacks only which case shows each, and its own "never
… a wiring" must leave room for the journey. A race and a half-done write stay in
backend-behaviour-proven-on-the-backend, so no requirement is stated twice.

**W2. github-squash-without-review-notes, Requirement, add:**
> A change that pulls a vendored repository with `git subtree --squash` carries that pull's
> `git-subtree-dir:` and `git-subtree-split:` lines in its description, each at a line's start and
> outside the reviewer's block, one prefix per change: the squash drops the pull's own commit, and
> the next pull reads the newest trunk commit that names the prefix.

From `tooling.md:561-564`. Portable to any GitHub repository that vendors by subtree and merges by
squash; the practice is on `main` (#96, #98, #117). Alternative: a project fact in the root
`CLAUDE.md` beside the vendoring line (Q3).

**W3. commit-is-one-whole-change, Applicability, add:**
> A step that a tool takes only on a clean tree and commits itself (a subtree pull after a version
> bump) is the next commit of the same change.

From `tooling.md:558-560`. Without it, a reviewer reading "whole … never a part of it alone" can
flag the bump commit whose vendored copy is still the old version.

### New rules

None. Every requirement of these docs is a widening, a combination or a project fact.

### Project facts, as the lines would stand

- **PF1 → `.claude/CLAUDE.md`:** "One unit file: `bun --bun vitest run --project unit <path> -t
  <name>`; never `bun test`, which skips vitest's projects and setup."
- **PF2 → `.claude/CLAUDE.md`:** "E2e only through `make test-e2e`, one run per tree at a time: it
  repairs the tree's stage first, and a bare `vitest --project e2e` deploys to another stage."
- **PF3 → `.claude/CLAUDE.md`:** "A `make` target acts on the tree it runs in, its `.env`, stage and
  ports: run it from inside that tree. A new worktree runs `make worktree NAME=<name>` in it first,
  which writes its own `.env`, stage and `PORT_BASE`."
- **PF4 → `.claude/CLAUDE.md`, extending the dependency line (:18-19):** "A workspace that depends
  on another (`"workspace:*"`) also lists it in its `tsconfig.json` `references`, which no gate
  checks. Bun is bumped in `packageManager` and `@types/bun` together; after an `effect`,
  `drizzle` or `alchemy` catalog bump, `make vendor-<lib>` runs on the clean tree as the next
  commit."
- **PF5 → `.claude/CLAUDE.md`:** "A variable the code starts to read gets its line in
  `.env.example`, commented unless the owner sets it, in the group that says where its value comes
  from; nothing checks the list."
- **PF6 → `.claude/CLAUDE.md` (optional):** "A catalog: `tools` for a workflow tool that shapes no
  type or runtime, a family's own for a release train, `runtime` for the rest."
- **PF9 → `apps/CLAUDE.md`:** "A process's `<App>App.layerProcess` reads what the stack hands it
  through `AppEnv` of `@app-template/kernel/config`: a `Config` static named as its key, the key a
  member of `AppEnvKey`, which the stack's record satisfies. A Lambda reads its bindings instead."
- **PF10 → `apps/CLAUDE.md`, extending :21-24:** "The web's Vite reads `API_PROXY_URL` and
  `WEB_PORT` by name in `vite.config.ts`, as the web declares no kernel; a `packages` folder it
  starts to import also joins the `apps/web/**` override's allowed imports."
- **PF11 → `apps/CLAUDE.md`, replacing the link at :37-38:** "`apps/e2e` aliases its support
  `#testing/*` and is the one workspace that imports the processes' `./testing`."
- **PF12 → `packages/CLAUDE.md`, replacing the link at :18:** "A new package is a folder with its
  `index.ts`, an `exports` entry `./<name>` and an `imports` alias `"#<name>/*": "./<name>/*.ts"`
  in `packages/package.json`, its dependencies there; a sub-entry is a folder with its `index.ts`
  and an `exports` entry `./<name>/<sub>`."
- **PF13 → `kernel/CLAUDE.md`:** "A `Config` two places read is declared once in `config/`; a value
  the stack hands a process is a static of `AppEnv` over `AppEnvKey`, one the stack and the
  scripts read of `.env` a static of `AlchemyStage` over `AlchemyStageKey`."
- **PF14 → a comment above `check:` in the `Makefile`:** "`# A gate added here gets its line in
  .github/workflows/ci.yml's matrix.`" (else a root line).

Already in place, no new line: tooling.md:10-13, :283-285, :483-484, :504-513 and sdd.md:128-130.

### Process, listed for `lab-team-harness` (not designed here)

sdd.md:3-6, :24-26, :28-36, :36-42, :47-49, binding cells of :56-69, :76-84, :106, :125-128,
:130-131, :144-166, :172-174; tooling.md:343-364; SKILL.md:66's pointer to testing.md.

## 3. Defects of the basis this source shows

- **D1. tests basis, test-checks-a-requirement × the journey.** Today's
  `e2e-proves-a-backend-or-a-flow` (`effect/tests.md:66-67`) proves "a flow through the api"; the
  basis files it as absorbed by backend-behaviour-proven-on-the-backend, whose Subject is only what
  a backend decides. The "flow" half is lost, and test-checks-a-requirement's "never … a wiring"
  now reads against the journey that `tooling.md:135-136` and `testing.md:151` keep. W1 closes it.
- **D2. effect basis, project facts (basis-effect-core.md:710, :744-745).** It rehouses the
  settings how-to to "`docs/knowledge/tooling.md › service-reads-its-settings`", an anchor that
  does not exist (tooling.md holds a bullet, "Reading settings", at :461), and the tests'
  comparators to "`tooling.md › Tests`". Under the owner's word docs bind no agent: the homes are
  PF9, PF13 and the test rules.
- **D3. workflow basis, project facts (basis-workflow.md:435, :439-440).** "The map is
  `docs/knowledge/tooling.md › Environment`" and the no-op experiment's home `sdd.md:168`: same
  defect, a doc named as an agent's home.
- **D4. commit-is-one-whole-change** has no room for a commit a tool forces (W3).
- **D5. instruction-file-within-its-limit × the owner's decision.** `.claude/CLAUDE.md` is 40 of 40
  lines (`wc -l`), and the owner moves every fact an agent needs into a `CLAUDE.md`. This source
  alone asks 5-6 root lines (PF1-PF6). The limit holds only if the cut doc links free the room.
- **Not the basis, but found here:** `application/CLAUDE.md:13` repeats tooling.md:474-475's
  "a `Config` its caller names, never a key of its own", which `kernel/llm/llm.client.ts:50-56`
  contradicts for an operator's secret; setting-read-by-who-knows-it is right.

## 4. Questions for the owner

1. The root `CLAUDE.md` is at its 40-line limit; PF1-PF6 add about 8 lines. I recommend taking
   the room from its doc links, which go under the cascade (lines 11-12, 19, 30, 33), and dropping
   PF6 to `human only` if that is short. Do I plan it so?
2. `observability.md:29-30` ("no module holds telemetry code"): I recommend `covered` by
   unit-closes-over-its-own-dependencies and effect-function-form, with no project line, as no
   telemetry code exists to copy wrongly. Do I leave it so?
3. The subtree lines in a vendoring PR's body: I recommend widening the GitHub squash idiom (W2),
   portable to any repo that vendors by subtree; the alternative is one root line beside PF4. Do I
   take W2?
4. The CI matrix coupling: I recommend a comment above `check:` in the `Makefile` (the code is its
   home), not a root line. Do I take it?

## Unverified

- That `git subtree pull` reads the newest trunk commit naming the prefix: from the doc and the
  practice on `main`, not from git-subtree's source.
- The 8 unsourced figures of `sdd.md:51-69`: not traced further than verify-kn-tooling 2a.
- No run shows that an implementer and a reviewer given W1 reach the same test cases.
