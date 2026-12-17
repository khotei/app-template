# Cover: the CLAUDE.md files and the toolkit, measured against the basis

Lab `rules-cleanup`, L1. Researcher, 2026-12-16. Tree `/Users/v/lab/app-template`, branch
`docs/rules-cleanup` at `13cd16de37`, read-only; this file is the only write. A proposal: the owner
decides.

**Source.** The seven `CLAUDE.md` (`find . -name CLAUDE.md` outside `node_modules`, `repos`,
`.claude/worktrees`: root 40, runtime 33, scripts 40, packages 18, application 28, apps 38,
kernel 32 lines), `.claude/skills/lab/SKILL.md` (279), `stops.md` (92),
`.claude/skills/review-brief/` (`SKILL.md` 52, `example.md` 81), `.claude/agents/*.md` (211).

**Measured against.** Section 1 of the five bases (`basis-design-structure.md` 26 rules,
`basis-design-roles-naming.md` 23, `basis-effect-core.md` 33, `basis-tests-drizzle-alchemy.md` 30,
`basis-workflow.md` 18), read whole; `research/toolkit.md`, `matrix-toolkit.md`, `verified.md`,
`merged.md` (A18-A33, B1-B3, root causes), `verify-kn-architecture.md`; `lab.md` whole, its `[D]`
lines of 2026-12-16 (the cascade, one tie-break, docs bind no agent).

**How a fate was chosen.**
- A CLAUDE.md line whose pattern a basis rule states, and of which a fact of this app remains,
  is `project fact` (the line stays, reworded); the covering rule is named in the note. Where
  nothing of the app remains, it is `covered` and leaves the CLAUDE.md.
- A library idiom that binds the files of one workspace only, where that workspace's CLAUDE.md
  loads at exactly the moment a rule file would, is kept as `project fact` (Alchemy's resource
  names in `runtime/`, `@effect/cli` prompts in `scripts/`, HttpApi wire forms in
  `apps/rest-api`). The owner wants few rules; question Q1 asks to confirm.
- In SKILL.md, `stops.md` and the agents, only lines that bind what code (or a commit) holds get
  a fate against the basis; the lab's moves are `process` and are grouped (for
  `lab-team-harness`, not designed here).
- A pointer into `docs/knowledge/` is `human only`; its note says what an agent loses if it never
  follows it, and where the binding part goes.

**In short.** 174 units. The basis covers the patterns of the CLAUDE.md files almost whole: 43
units `covered`, 58 `project fact` (most stay, shorter), 14 `human only`, 45 `process`, 8 `cut`,
3 `widen`, 3 `new rule` (one rule, `behaviour-only-as-asked`, carrying three lines). The binding
parts the pointers carried (the rings and import order, the module folder map, the data and test
facts, five requirements only `docs/knowledge/` states) need new CLAUDE.md lines, drafted in §4;
the root stays at 40 lines only if the copies and narration go. Eight defects of the basis
(§5), four owner questions (§6).

## 1. The table

Fates: `covered` (the basis yields it), `widen` (§3), `new rule` (§3), `project fact` (stays in the
named CLAUDE.md, reworded in §4), `human only`, `process`, `cut`.

### 1.1 `.claude/CLAUDE.md` (root, always loaded)

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `.claude/CLAUDE.md:1-4` | what the app is | project fact | root | as is |
| `:6-9` Map → `architecture.md` | the folders, the rings, the import table, the recipes for a module, an entity, a client | human only | root keeps a pointer for the person | **Agent loses:** the rings and their order, the module folder map, each workspace's row of the import table, which `dependencies-point-one-way` and `files-sit-with-what-changes-with-them` need ("the order is the project's map", "the folder names are the project's"). These move as facts: root (rings, order), `application/CLAUDE.md` (module layers), each workspace (its row) — §4. Also lost: `architecture.md:106-118` (`#<module>/…`, never the own entry), covered by `module-publishes-a-small-surface` Applicability; `:413-480` "never a check after the read", covered by `service-where-is-model-values` + `repository-question-is-a-where`; `:519-565` step 1, the three lenses that pick a module's subdomain type, which no basis rule holds (the human recipe keeps them; a new module is the owner's call anyway) |
| `:13` run everything through `make` | how tasks run | project fact | root | reworded per A27 (`merged.md:394-399`): "every task a target exists for, through it; one test file through vitest"; takes `runtime/CLAUDE.md:24-26` "never call `alchemy` directly" |
| `:14` `make check` before work is reported | the full check | project fact | root; covered by `commit-is-one-whole-change` ("passing the project's full check") | the fact left: the full check is `make check` |
| `:14-15` test and run targets | which target runs what | project fact | root | `make help` confirms each (`test-unit`, `test-e2e`, `app-start`) |
| `:15-16` "its processes … run under Bun's inspector" | nothing | cut | `line-earns-its-place` (a check or tool prints it) | `make help`: "`api-dev` … its inspector on the tree's port base + 2"; matrix-toolkit row "make bullet": cut the inspector narration |
| `:17-19` `bun add --catalog`, never a version in a workspace | how a dependency is added | project fact | root | 73/73 workspace dependencies follow it (matrix-toolkit); the link to `tooling.md` is human; nothing lost, the command is inline. Add the tsconfig reference (`tooling.md:515-518`, a requirement only that doc states) |
| `:20-21` read `effect/core.md` before naming an Effect or Drizzle API | library APIs checked at source, in a plan too | project fact | root; covered by `library-api-checked-at-its-source` (also `library-facts-from-the-pinned-version`: defect 3) | the rule says "in a plan as in code" but loads only on `**/*.ts`; the line that stays names the vendored sources (effect-core basis §3) and keeps the trigger for plans (Q4) |
| `:22-23` bold "a unit keeps its one purpose; new behaviour wraps or composes it" | where new behaviour goes | covered | `unit-keeps-one-purpose` + `wrap-or-compose-by-who-needs-it` | the trigger "read composition.md in a plan" joins `:20-21`'s trigger line (Q4) |
| `:24` update `docs/knowledge/` and `.claude/` in the same commit | a commit holds every doc it makes untrue | covered | `commit-is-one-whole-change` ("with its tests and every doc or instruction it makes untrue") | matrix-toolkit: merge into commit-scope; owner override #8 deferred docs once, which the rule's record carries |
| `:25-28` a change of substance runs through the lab; what is no change of substance | how work is started | process | lab skill | the only trigger for a request without `/lab` (matrix-toolkit); stays in root |
| `:29-30` ignore the artifact paths plugins suggest | where files are written | project fact | root | an override of plugin skills, like `:35-36` |
| `:30` "Why it is cut so: sdd.md" | nothing | human only | — | agent loses nothing: `sdd.md:22-49, 74-100` copy `SKILL.md` (`verified.md` §3) |
| `:31-33` `main` only through a squash-merged PR; a change is one `<type>/<slug>` branch cut from `main` | how changes land | project fact | root; covered by `trunk-takes-one-commit-per-change` | the fact left: `main` is such a trunk; the branch's form. The `sdd.md` link is human (`sdd.md:106,121` are stale, A26, A30) |
| `:34` read `pull-requests.md` before a PR | which rules bind a PR | process | root (trigger) | `pull-requests.md` loads on `.github/**`, which no PR touches: 0 implementer loads, 31 fetches (`verified.md:173`); action-bound rules need a trigger (defect 6, Q4) |
| `:35-36` glossary is `glossary.md`; never `GLOSSARY.md`, `CONTEXT.md`, `docs/adr/` | where vocabulary and decisions are written | project fact | root | the override stays; whether the glossary binds is Q2 (defect 1) |
| `:37-39` decisions are `decisions.md`; read the decision before changing a boundary, state what breaks and costs; the change rewrites it | consulting the why before a reversal | process | lab skill (the Shape names a reversal and its cost to the owner) | the requirement rests on a doc, which the owner's word of 2026-12-16 (`lab.md:202-208`) forbids. "The change rewrites it" is `commit-is-one-whole-change`. The binding part of each decision moves into a rule (L4); its why stays in the doc. Agent loses: the why, which a rule's Purpose now carries |
| `:40` English | language of code, docs, rules | project fact | root | as is |

### 1.2 `runtime/CLAUDE.md`

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `runtime/CLAUDE.md:1-4` stacks, composition roots; `naming.md` link | what the folder is | project fact | runtime | the rule link goes: the rule loads by path |
| `:4-5` which apps a stage runs: `tooling.md › Run and debug` | which shape runs the apps as Lambdas | human only | runtime gets one fact line (§4) | **Agent loses** the shapes that `:8` relies on ("the Lambda shapes"): `MODE=stack` and a deploy run Lambdas, `dev` and `local` processes (`tooling.md:167-171`) |
| `:5-6` a template `<Tech><Kind>` knows no app; a resource named for its role | template and resource boundaries | project fact | runtime | names of this app's folders |
| `:8-10` the stack loads an app's code in the Lambda shapes alone, by dynamic `import()`, so `alchemy dev` does not re-plan every save | the stack's imports | project fact | runtime | code `runtime/app.stack.ts:128-129` (toolkit) |
| `:10-14` the static graph's import list; `architecture.md` link | nothing a search does not give | cut | `one-home-per-fact` ("a list a search reproduces" is the code's) | matrix-toolkit: cut the list; toolkit: `link-the-owner` broken here |
| `:15-17` resources declared here; a client's layers on its class; a Lambda's file passes a resource to the binding's layer, never builds one | where resources and client layers live | project fact | runtime; covered in part by `layers-are-statics-of-their-service` + `unit-closes-over-its-own-dependencies` | fact left: resources in `runtime/`, `<Client>.layer<Variant>(<Resource>)`. Decision link human |
| `:17-19` `@alchemy.run/aws/<Service>`, never the barrel; never another Lambda's class | a Lambda's bundle | project fact | runtime | why stays (the barrel bundles every service; another class's init joins the bundle) |
| `:19-20` another Lambda's URL as a prop, `env: { <NAME>: <other>.url }`, one way only | how a stack value reaches a function | covered | `alchemy-stack-value-not-read-at-plan` (a deployed function takes it from the stack's binding) + `dependencies-point-one-way` (one way) | the `env` form can stay as an example inside the `:17-19` fact; `aws.md` link human |
| `:21` know what a command reaches before you run it | how an agent runs commands | process | agent files (safety lines), root for the main session | binds commands, not code |
| `:21-24` one `alchemy-floci` for every tree; a recreate empties all; never set `ALCHEMY_FLOCI_IMAGE` | the shared emulator | project fact | runtime | B3 (`merged.md:676-691`) is open on one floci per machine; the fact holds today |
| `:24-26` `make` passes the tree's stage; never call `alchemy` directly | how stacks are run | project fact | root (joins `:13`'s line) | binds whoever runs a stack, from any folder |
| `:26-27` `make reset` destroys the tree's stage, the owner's data and its e2e stack | what a target destroys | project fact | runtime | 6 of 69 implementers load this file (`verified.md:123`); the main session runs `make reset` |
| `:27-28` stop and ask the owner before a command destroys, recreates or wipes what you did not create | a safety limit | process | agent files; root for the main session | `one-home-per-fact` Applicability allows it repeated in a brief; matrix-toolkit: "belongs in root" |
| `:29` a Lambda's init builds on `<App>App.layer` (link to `layer-variant-is-a-static`) | what a Lambda's init may build | project fact | runtime; covered by `disposable-resource-in-the-scope-that-closes-it` + `alchemy-stack-value-not-read-at-plan` (two rules) | the Lambda clause was "not covered" in effect-core (`basis-effect-core.md:645-650`); the two other bases now hold its halves (opens nothing; reads no stack value at plan). Fact left: `<App>App.layer` is that layer |
| `:30-33` never a physical name; the logical id is the declaration's, a queue's its class's; a changed logical id replaces the resource with its data | resource naming | project fact | runtime; the rename half covered by `deployed-contract-renamed-by-migration` | an Alchemy idiom binding only `runtime/` files, where this file loads: kept here (Q1). Worth A (matrix-toolkit); 0 physical names in the code |

### 1.3 `scripts/CLAUDE.md`

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `scripts/CLAUDE.md:3-5` one Effect CLI, `main.ts` lists subcommands, `<command>.command.ts` in the folder of what it acts on | where a command lives | project fact | scripts | matrix-toolkit: trim the folder narration `ls` gives |
| `:5` tests mirrored under `__tests__/` | test placement | covered | `files-sit-with-what-changes-with-them` ("a test mirrors the folder of the file it tests") | |
| `:5-6` Make is the one entry; a target maps its variables to flags, leaves an empty one out | Makefile ↔ CLI | project fact | scripts | |
| `:6-7` Decision link | nothing | human only | — | loses the why of one CLI |
| `:9-10` a command reads its flags, calls a service and reports, as a handler | a command's body | covered | `transport-stays-in-the-handler` (its Subject names "a CLI command") | |
| `:10-11` values and refusals in `<topic>.model.ts`, rules in a class of statics per kind beside them | where a command's values and rules sit | project fact | scripts; covered by `model-rules-beside-the-model` + `operations-grouped-by-meaning` | fact left: the `<topic>.model.ts` name, "where a command has values of its own" (`scripts/llm-price/` has none, `ls`) |
| `:11` each piece tested alone | test placement | covered | `rule-tested-once-at-its-lowest-unit` | |
| `:11-13` every effect behind a service whose layer `main.ts` provides | effects behind services | covered | `service-only-for-what-the-context-gives` + `unit-closes-over-its-own-dependencies` | "`main.ts` provides" joins the `:3-5` fact; `architecture.md` link human |
| `:14-20` imports `kernel/config`, `packages/*`, a module's service by lazy `import()` in its one command, the data layer there only, the URL from `.alchemy/app.env`; never `runtime`; TS2307; review keeps the rest | scripts' row of the import order | project fact | scripts; covered in principle by `dependencies-point-one-way` + `setting-read-by-who-knows-it` | review-only parts must stay written: no Biome override holds them |
| `:21-22` a setting from a `Config` of the kernel's config, read from the tree's `.env` through `fromDotEnvContents` by the service that needs it; a flag wins | settings in scripts | project fact | scripts; covered by `setting-read-by-who-knows-it` (the owner per stage: read by the unit's own construction) | fact left: `.env`, `fromDotEnvContents`, the flag wins |
| `:23-25` a child that holds the terminal: foreground, `killSignal: 'SIGINT'`, its exit code the script's | spawning | project fact | scripts | one spawn site (`scripts-program.service.ts:79-80`, matrix-toolkit); reduce to "every child runs through that service" |
| `:26-27` a refusal is a `Data.TaggedError` with `CliError.userMessage`, printed alone | CLI errors | project fact | scripts; covered by `wire-error-is-a-schema-tagged-error` + `error-carries-what-its-readers-read` | fact left: `CliError.userMessage` |
| `:28-30` a prompt only as a flag's fallback or a confirm behind `--yes`; never bare `Prompt.run`, never `--wizard` | prompts | project fact | scripts | an `@effect/cli` idiom binding `scripts/` alone (Q1); the code cannot show the forbidden forms |
| `:31-34` a stage runs under its kind's commands alone (`StagePolicy.ensureKind`) | stage safety | project fact | scripts | held by the stage-policy tests in `make check` (matrix-toolkit); keep the one sentence of which kind takes which stage |
| `:35-37` `deploy-app --yes` approves what a deploy asks; CI passes it, a laptop leaves it out | running a deploy | project fact | scripts | `docs/knowledge/tooling.md:182-185` copy is human now |
| `:38-40` a test runs the command through `Command.runWith`, doubling only the spawner, terminal, file system; a command that runs a module's service has none | CLI tests | project fact | scripts; covered by `unit-test-doubles-only-its-boundaries` + `rule-tested-once-at-its-lowest-unit` | the code is mixed (sweep #87 real), so the fact decides; keep `Command.runWith`, `recordSpawner` |

### 1.4 `packages/CLAUDE.md`

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `packages/CLAUDE.md:3-5` generic, knows no app; the app's values reach it as parameters | the ring | project fact | packages; covered by `setting-read-by-who-knows-it` + `dependencies-point-one-way` | |
| `:7-8` a package the web imports: no Bun APIs, `Bun.env`, Node built-ins | browser-bound packages | project fact | packages | no Biome ban found for `packages/ui` (matrix-toolkit) |
| `:9-13` Alchemy only by a file's subpath, inside a static of a client's or queue list's class | where Alchemy may be imported | project fact | root (one line for `kernel/` and `packages/`) | duplicate D10 of `kernel/CLAUDE.md:14-16`; `one-home-per-fact` puts it where both load: root. Decision links human |
| `:14-15` a file holds one role with the types it takes; a non-exported group one service reads sits in its file | file contents | covered | `name-carries-its-role` + `operations-grouped-by-meaning` (Applicability: a helper one flow uses, unexported beside it) + `argument-shapes-derive-from-the-model` (a type in the file of the service that takes it) | three rules; leaves the CLAUDE.md |
| `:16-17` a group in `<package>-<what>.ts`, a type beside its class; `naming-groups.md` link | a group's file name | covered | `name-carries-its-role` (Applicability: a file no suffix fits is `<owner>-<what>`) | |
| `:18` add a package: `tooling.md` | the recipe | human only | — | **Agent loses** the tsconfig reference (`tooling.md:515-518`, no gate catches it), moved to root (§4) |

### 1.5 `application/CLAUDE.md`

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `application/CLAUDE.md:3` the behaviour ring: modules, and use cases once a flow orders modules' writes | the ring | project fact | application | |
| `:4-5` what each layer holds, what it may import: `architecture.md` | the module folder map and import order | human only | application gets the facts (§4) | **Agent loses** `domain/`, `services/<model>/`, `services/facade/`, `queues/`, `adapters/`, `__tests__/`, the entries `index.ts`, `domain/index.ts`, `/queues`, `/testing`, and the in-module order (`architecture.md:16-33, 106-118`) |
| `:7-9` no I/O and no ambient state outside `adapters/`; `make typecheck` refuses clock, `randomUUID`, `fetch`, `process.env` | where I/O lives | project fact | application | the typecheck list goes (`line-earns-its-place`: tsc prints it, `tsconfig.base.json:53-66`); the boundary stays |
| `:9-11` a pure operation reads no clock; a time or id is an argument; new ids and times are the insert and update variants' defaults | time and ids | covered | `business-rule-is-pure` ("the time and ids included") + `effect-model-variants` ("Ids and times come only from these variants") | the `drizzle/models.md` path goes |
| `:11-13` an adapter does I/O over the clients the process provides and the values its layer takes | an adapter's inputs | covered | `unit-closes-over-its-own-dependencies` + `setting-read-by-who-knows-it` | |
| `:13` "never a key of its own nor `Bun.env`" | a client's secret | cut | contradicted by A18 (`merged.md:282-305`) and `setting-read-by-who-knows-it` (a secret is read by the construction that uses it) | code: `kernel/llm/llm.client.ts:50-57` reads its key; "nor `Bun.env`" is held by tsc |
| `:14-16` `domain/` imports `effect`, model entries, `packages/schema`; no other workspace, Bun API, Node built-in | domain imports | project fact | application; covered by `dependencies-point-one-way` ("the domain imports no service, setting, data access or client") | the allowed list is the fact; Biome holds part |
| `:16-17` never the kernel: a value its table declares too, the model declares again | a forced copy | covered | `one-source-per-fact` (Applicability: the reader keeps its own copy, and a test compares it with the source) | the basis adds the test; `run-store.service.test.ts:72-79` is the one site |
| `:17-18` ports only in `.port.ts`, domain services only in `services/` | where a port and a service sit | project fact | application; covered by `name-carries-its-role` + `files-sit-with-what-changes-with-them` | the suffix and folder are the fact |
| `:19` Decision link | nothing | human only | — | loses the why of a module's layers |
| `:20-23` a leaf a test stands in for has one double for every workspace; a service over a leaf runs real over its double | doubles | covered | `unit-test-doubles-only-its-boundaries` + `test-support-lives-with-its-users` + `effect-layer-names` (`layerTest`) | the `naming-symbols.md` link goes |
| `:24` `tooling.md › Tests` | the test map | human only | application gets the test facts (§4) | **Agent loses** where shared doubles live (`__tests__/testing/`, `/testing`), `layer<Model>Test(…)`, `record<Thing>()` → `{ …, layer }`, `record<Entity>Writes(…)`, `Transaction.layerTest`, and `packages/testing`'s `assertSchemaEquals`, `epoch`, `isUuidV7` (tests basis §3, items 3-8) |
| `:25-27` `queues/` and `adapters/` connect a module; an adapter keeps its client and prompts inside | adapters | covered | `port-speaks-the-domain` (inside the adapter the client's types are free) | the folder roles join the §4 folder map |
| `:28` `apps/queues` lists every queue once | queue registration | cut | `line-earns-its-place` (tsc refuses a queue unhandled or handled twice, design-roles basis §4 H3); `apps/CLAUDE.md:5-6` holds the chain | |

### 1.6 `apps/CLAUDE.md`

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `apps/CLAUDE.md:3-6` the processes and the two contracts | the folder | project fact | apps | |
| `:8-11` an app's layers are one class `<App>App` in `<app>.layer.ts`; `layer` leaves open what only the host knows | an app's layer | project fact | apps; covered by `unit-closes-over-its-own-dependencies` + `layers-are-statics-of-their-service` | fact left: the names |
| `:11-12` `<app>.main.ts` adds only what a process's root owns | an entry's provides | covered | `unit-closes-over-its-own-dependencies` ("an entry point provides only what no unit builds") | |
| `:12-13` an app imports no Alchemy (manifest, TS2307) | Alchemy in apps | project fact | root (the Alchemy line) | |
| `:14-15` `architecture.md › Where things live`, `tooling.md › Tests` | exemplars, test build | human only | — | **Agent loses** the exemplar table (the neighbour is found in the code, `one-concept-one-form`) and the test facts (application, §4) |
| `:16-17` a web feature that asks the api: `{ server: false }` | web features | project fact | apps | code cannot show why (the server never builds `ApiClient`) |
| `:18-20` apps never import each other, but the contracts; shared code moves down | apps' imports | project fact | apps; covered by `dependencies-point-one-way` | the order is the fact |
| `:21-24` the web takes only `packages`; client generated from the checked-in snapshot; `make api-snapshot`, never by hand; `memo` of the web's build | the web's build | project fact | apps | worth A (a deploy keeps the old web) |
| `:25-26` the contract in `rest-api`, a group per module folder, the handlers in a folder of the same name | contract layout | project fact | apps | |
| `:26-28` files by `naming.md`, imports by the guards | nothing new | cut | rules load by path: `name-carries-its-role`, `dependencies-point-one-way` | |
| `:28-30` an error's status on its class (`httpApiStatus`, third argument of `Schema.TaggedError`); an endpoint lists the bare class | errors on the wire | project fact | apps; covered by `wire-error-is-a-schema-tagged-error` + `transport-stays-in-the-handler` (a transport answer declared once passes through) | the HttpApi form binds `rest-api` alone (Q1) |
| `:30-33` a model on the wire only as `<Model>.json` (unstored: `Schema.Struct(<Model>.fields)`), never the class, `.mapFields` named `Api<Model>` | wire shapes | project fact | apps; covered in part by `stored-record-declared-once` (no shape written by hand) | form and naming are this app's (Q1) |
| `:33-34` `make typecheck` refuses clock … in `rest-api` | nothing | cut | `line-earns-its-place` (tsc prints it) | matrix-toolkit: cut the restated sentence |
| `:35` Decision link | nothing | human only | — | |
| `:36-38` `apps/e2e` is a test app, starts nothing, runs the apps' layers in the test's runtime | e2e layout | project fact | apps | `tooling.md` link human |

### 1.7 `kernel/CLAUDE.md`

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `kernel/CLAUDE.md:3-6` the kernel configures tools and holds the data; the pool from `layerProcess` or a Lambda's init | what the kernel is | project fact | kernel | trim the instances (matrix-toolkit); the pool clause is `disposable-resource-in-the-scope-that-closes-it` |
| `:6-7` a package takes the app's values as parameters (a bucket's name reaches `S3Bucket`) | parameters | covered | `setting-read-by-who-knows-it` | duplicate of `packages/CLAUDE.md:3-5` |
| `:7-8` a queue's name is its queue class's, not the kernel's | queue names | project fact | kernel | |
| `:9-10` `architecture.md › Dependency rules` | the kernel's parts order | human only | kernel gets the fact (§4) | **Agent loses** "`/config` and `/data` at the bottom, `/data` imports no part, `/llm` above them" (`architecture.md:148-153`), which review alone holds for parts beside each other |
| `:12-13` a client any app could use goes to `packages/*`; a host's layer of a kernel client is a static on its class | ring placement | project fact | kernel; covered in part by `layers-are-statics-of-their-service` | |
| `:14-16` Alchemy only by a file's subpath | Alchemy imports | project fact | root | duplicate D10, near word for word |
| `:17-19` a kernel part groups as a package does; `entities.md` link | groups, entities | project fact | kernel | becomes the entity facts the tests-data basis rehouses (§3 item 12): `<Name>Statement` (`setColumns`), `<Name>Object`, `EntityOrder`; drizzle-kit reads only `kernel/data/*/*.table.ts` |
| `:20-22` a function fixing this app's numbers or errors over a library's API stays in the kernel part | ring placement | project fact | kernel | |
| `:23-24` the migrations live here, not in `packages/db` | migrations | project fact | kernel | add the single `init` migration until a deployed database holds data (`database.md:377-384`, a requirement only that doc states, `verified.md:204`) |
| `:25-26` how the data layer gets a client: `architecture.md` | the recipe | human only | — | agent loses the checklist; the existing clients are the neighbours `one-concept-one-form` sends it to |
| `:27-30` a table imports only tables, an entity only tables and entities, never a model; values declared there | data-layer imports | project fact | kernel; covered by `dependencies-point-one-way` + `one-source-per-fact` (the forced copy) | add the constraint names `<table>_<column>_check`, `<table>_<columns>_index`, `<table>_<columns>_<predicate>_index` (`database.md:48-53`, only that doc states them) |
| `:30` why link | nothing | human only | — | |
| `:31-32` the data layer imports no `queue` | data-layer imports | project fact | kernel | |

### 1.8 `.claude/skills/lab/SKILL.md`: lines that bind what code or a commit holds

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `SKILL.md:25-27` a proposal says what the system loses without it; no timeout, cap, retry or guard the intent does not name; an edge case in this branch's code: delete its cause first | added behaviour | new rule | `behaviour-only-as-asked` (§3) | no basis rule's Subject is added behaviour (grep of the five §1s: only `concurrent-rule-is-a-guard-in-the-write`'s "written only when explicitly asked for", scoped to a lost race) |
| `:28-30` behaviour, never units: a wrap or a composed unit adds none; a fold for fewer lines is no deletion | units against behaviour | covered | `unit-keeps-one-purpose` + `wrap-or-compose-by-who-needs-it` + `minimal-inside-each-unit` | the new rule's Applicability names the boundary, so rail 2 and Intent's "what nothing asks for" stop pulling (P6) |
| `:36-37` a behaviour is first a failing test through the interface the Shape names | each behaviour has its test | widen | `bug-fix-lands-with-its-failing-test` (§3, W1) | the order of writing is no fact a diff shows (one commit per step), so "first" stays process; "lands with a test that fails without it" is checkable |
| `:37-38` in an existing `__tests__/` or `__e2e__/` folder | test folders | project fact | root | covered by `files-sit-with-what-changes-with-them` for the mirror |
| `:38` `it.effect.fails` over `Effect.die('todo')` while the body is missing | the red phase | process | lab skill | leaves no trace in the commit |
| `:39-40` a check is first seen failing on the break it catches | guards | covered | `check-change-seen-failing` | |
| `:41-49` a step lands as one commit, whole, with tests and docs, reading order, one author, never amended | commits | covered | `commit-is-one-whole-change` + `commit-has-one-author` + `change-names-its-reading-order` | "~400 lines, tests apart" and "`lab.md` lines" are process (A22, A23) |
| `:50-53` a claim carries `path:line` or a run; what a library decides is shown at its source | facts | covered | `claim-only-what-was-seen` + `library-api-checked-at-its-source` | "a `researcher` checks a claim a delete rests on" is process |
| `:56-57` a case seen only on a stub is not fixed | proof of a fix | covered | `backend-behaviour-proven-on-the-backend` | the rest of rail 7 is process |
| `:65-66` hard pass: each item with the test its kind of bug has in `testing.md › How bugs are caught` | bug kind → test kind | widen | `bug-fix-lands-with-its-failing-test` (§3, W2) | the doc stops binding; `testing.md:146-153` has 6 rows, of which placement and the backend rows are `rule-tested-once-at-its-lowest-unit` and `backend-behaviour-proven-on-the-backend`; the property, interrupt and journey rows are in no rule |
| `:68-69` never deferred: a security hole, a loss of stored data, an irreversible contract | what is always fixed | new rule | `behaviour-only-as-asked` (Applicability) | it is the edge of "only as asked"; the `Later` routing is process |
| `:85-87` micro: the area as scope, the source alone, `Fixes "<subject>"` | commit messages | covered | `commit-message-shape` (scope "else the area", A33; the process's tag is part of the prefix) | the tags themselves are the lab's (Rounds) |
| `:114-117` the Shape heads with `Decisions:` of `decisions.md` on the flow it changes | consulting decisions | process | lab skill | a doc as a source of requirements: §2 |
| `:119-122` a library construct follows `repos/`, then the rule, then the neighbour; a unit's place and name: `architecture.md`, `composition.md`, `naming.md`, then the neighbour | which source wins | covered | `library-api-checked-at-its-source` + `one-concept-one-form` (Applicability: a neighbour that breaks its kind's rule is no precedent) | `architecture.md` as a source: §2 |
| `:155` `Examples:` in the glossary's words | vocabulary of examples | process | lab skill | a doc as a source: §2, Q2 |
| `:156-158` a `first of its kind` row goes to the owner, never assumed | first units | process | lab skill | `one-concept-one-form` lets a first of its kind follow its kind's rules; the ask is the owner's gate, not a code requirement |
| `:174` link `decisions.md#one-flow-sized-at-intake` | nothing | human only | — | the why of sizing |
| `:203-204` close: the accepted pairs go to `stops.md` | where a lesson goes | process | lab skill | under the cascade a pair that binds code is a rule's line (`lesson-replaces-a-line`), and `stops.md`'s head already says a rule deletes its pair |
| `:208-210` close: Knowledge to `docs/knowledge/`, a binding rule to a decision of `decisions.md` | where a binding line goes | process | lab skill (`lab-team-harness`) | **contradicted** by the owner's word of 2026-12-16 (`lab.md:202-208`): a binding line goes to a rule or a CLAUDE.md, the doc gets the why |
| `:236-239` "Only the design reviewer alone named … at 1.9×"; `sdd.md` link | nothing | cut | `line-earns-its-place` (no history or measurement in an instruction) | matrix-toolkit: move to `sdd.md` |
| `:240-245` Design reads `architecture.md`, the decisions that bind the files | review sources | process | lab skill | §2 |
| `:250-256` a candidate that breaks a rule quotes it; on the owner's yes, code and the rule's edit land in one commit | rule edits | covered | `commit-is-one-whole-change` + `lesson-replaces-a-line` | |
| `:253` a cost the code or docs already record is no reason to drop a candidate | weighing candidates | process | lab skill | §2: "docs" → "a rule or a project fact" |
| `:260-261` a fix that adds a test helper, fake or wrapper is replaced by a plainer test | test fixes | process | lab skill | the code side is `case-reads-whole` + `test-support-lives-with-its-users` + `double-is-the-plainest-for-its-job`; "a fix adds no helper" is no fact of a diff |
| `:277-279` lessons: a product one → `stops.md`; a toolkit one proposes a check | where lessons go | process | lab skill | the rule half is `lesson-replaces-a-line`; "proposes a check" is against the owner's no-guards word (T-C10, `merged.md:526`) |
| `:8-18`, rails 1, 3, 8 (`:22-24, 31-35, 58`) | orchestration | process | lab skill | |
| `:62-70` passes, `Later` (the rest) | passes | process | lab skill | |
| `:72-89` micro or macro (the rest) | sizing | process | lab skill | |
| `:91-127` every move 1-4, 6, and step 5's procedure | moves | process | lab skill | |
| `:129-136` the file | `lab.md` | process | lab skill | |
| `:140-212` moves `init`, `step`, your move, `research`, `implement`, `run`, `review`, `close` (the rest) | moves | process | lab skill | |
| `:214-263` Review 1-5 (the rest) | review | process | lab skill | |
| `:265-273` Rounds | round ids | process | lab skill | the id is the "tag the project's process puts at the head of the subject" of `commit-message-shape` |

### 1.9 `.claude/skills/lab/stops.md`

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `stops.md:3-5` intro: a pair a code rule states is deleted here | the stops' life | process | lab skill | by its own head, every pair below goes once the basis lands |
| `:9` Q1 what breaks if this is removed | removal | covered | `minimal-inside-each-unit` (a unit holds a purpose when, removed in thought, it reappears) | |
| `:10-14` Q2 already in Effect, Alchemy or the code; the precedent's mechanisms | precedent | covered | `one-concept-one-form` + `library-api-checked-at-its-source` + `new-abstraction-copies-its-precedent` | |
| `:15-18` Q3 a rule in its module; the values it reads and the formula are the rule's, never the kernel's | values of a rule | widen | `domain-lives-in-modules` (§3, W3) | the design-roles basis lists this half as not covered (`basis-design-roles-naming.md:769`) |
| `:19-21` Q4 named for what it returns, no pass-through, a new purpose wraps or composes | names, purposes | covered | `name-and-body-say-one-thing` + `unit-keeps-one-purpose` + `wrap-or-compose-by-who-needs-it` + `minimal-inside-each-unit` | |
| `:22` Q5 a test helper beside its one test | helpers | covered | `test-support-lives-with-its-users` (A38) | |
| `:23` Q6 who reads this type, field, error or method; none: not written | unread names | covered | `minimal-inside-each-unit` (dead code) + `module-publishes-a-small-surface` + `error-carries-what-its-readers-read` | a field written but never read is covered for errors only: defect 4 |
| `:24-25` Q7 a unit knows only its own | callers | covered | `transport-stays-in-the-handler` ("no unit knows what called it") | |
| `:26` Q8 top to bottom, failures in one tail, no function taking its step | flow form | covered | `flow-reads-in-run-order` + `failures-handled-once-in-a-tail` + `plumbing-sits-on-the-step-it-serves` | |
| `:27` Q9 the neighbours' shape | form | covered | `one-concept-one-form` | |
| `:31-47` one noun; the path says what a delete means | routes | covered | `nested-route-is-the-link` + `one-concept-one-form` | |
| `:49-62` a use case writes only its own actor's | records | covered | `record-written-by-its-producer` | |
| `:64-77` reuse by a record naming its source | reuse | covered | `record-written-by-its-producer` + `one-concept-one-form` | |
| `:79-91` a diff and a read take Effect's and the neighbour's | diff, reads | covered | `verb-marks-the-kind-of-work` + `effect-module-for-the-shape` + `one-concept-one-form` | |

### 1.10 `.claude/skills/review-brief/`

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `review-brief/SKILL.md:9-52` steps 1-5 | the owner's brief | process | the skill | judges no code; reads no `docs/knowledge/`; step 1 copies SKILL's range (D8); step 4 names the owner's global `communication-style.md` |
| `review-brief/example.md:1-81` | the brief's shape | process | the skill | neutral `Order` throughout |

### 1.11 `.claude/agents/`

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `implementer.md:1-21` frontmatter, intro | the agent | process | agent file | "Spawned by /lab run" is stale: `implement` and micro spawn it (matrix-toolkit) |
| `implementer.md:23-26` the step, whole; `BLOCKED:` | scope | process | agent file | |
| `implementer.md:27-29` name what each part adds and what is lost without it; no timeout, cap, retry or guard the goal does not name; delete first | added behaviour | new rule | `behaviour-only-as-asked` | then the agent file keeps only the trigger, or nothing: the rule loads by path |
| `implementer.md:29-32` lines count inside a unit; a new purpose wraps or composes; a unit edited only to fix or extend its own purpose | units | covered | `unit-keeps-one-purpose` + `wrap-or-compose-by-who-needs-it` + `minimal-inside-each-unit` | |
| `implementer.md:33-35` test first through `tdd`, the test rules win over `tdd`; a check proved red | test order | process | agent file | "proves it red" is `check-change-seen-failing` |
| `implementer.md:35-36` ~400 lines | step size | process | agent file | A22: "tests apart" |
| `implementer.md:37-43` one green commit, its subject's id, a fix pass's body | commits | covered | `commit-is-one-whole-change` + `commit-has-one-author` + `commit-message-shape` | the `make check && git add && git commit` gate is process |
| `implementer.md:44-47` search and fix each removed, renamed or moved name in code, docs, `.claude/`, CLAUDE.md | stale mentions | covered | `commit-is-one-whole-change` ("every doc or instruction it makes untrue") | the search method is process |
| `implementer.md:48-53` yours is the code; secrets | tool and safety limits | process | agent file | `one-home-per-fact`: limits live on the agent; as prose (no `disallowedTools`) |
| `implementer.md:54-56` the gate | nothing new | cut | `line-earns-its-place` | `make-check.sh:22-26` prints the same instruction when red (matrix-toolkit) |
| `implementer.md:57-60` rules arrive by path; read neighbours; `service-roles.md` before naming a service | loading | process | agent file | the code side is `one-concept-one-form` and `service-named-by-its-role` |
| `implementer.md:62-69` report | report | process | agent file | |
| `researcher.md:1-28` | facts | process | agent file | "a version or flag checked, never remembered" is `library-facts-from-the-pinned-version` |
| `reviewer.md:1-16` frontmatter, intro | the agent | process | agent file | no safety line (A28) |
| `reviewer.md:20-25` Intent, incl. "what the diff does that nothing asks for" | review lens | process | agent file | its yardstick becomes `behaviour-only-as-asked`, the line the implementer holds too |
| `reviewer.md:26-30` Hunt | review lens | process | agent file | |
| `reviewer.md:31-39` Rules; a pull between two lines named with its trade-off | review lens | process | agent file | the tie-break is `two-rules-pull-apart` (the owner's `[D]`, `lab.md:187-189`) |
| `reviewer.md:40-46` Design first checks: a wiring mistake tsc could refuse, a library construct built by hand, the neighbour, an existing purpose, a service's name | design checks | covered | `variation-by-a-closed-key-is-a-total-table` (a case left out of a lookup) + `new-abstraction-copies-its-precedent` + `effect-module-for-the-shape` + `one-concept-one-form` + `unit-keeps-one-purpose` + `service-named-by-its-role` | the `git grep` evidence and ratings are process |
| `reviewer.md:47-53` candidate kinds; a fold names each purpose | design candidates | covered | `wrap-or-compose-by-who-needs-it` + `variation-is-a-value` + `minimal-inside-each-unit` + `pure-code-returns-plain-values` + `module-publishes-a-small-surface` | |
| `reviewer.md:54-55` a recorded decision is re-opened only on real friction | weighing decisions | process | agent file | a doc as a source: §2 |
| `reviewer.md:59-71` each finding; hard and judgement | finding form | process | agent file | |
| `reviewer.md:73-77` prefer removal in tests; in code, removal of pass-throughs and dead code, never a unit that holds a purpose | removals | covered | `minimal-inside-each-unit` + `test-support-lives-with-its-users` | the reviewer proposes; the rule makes a pass-through's removal a proposal too |
| `shaper.md:1-14` frontmatter, intro | the agent | process | agent file | |
| `shaper.md:16-21` what a Shape holds, incl. "what the system loses without each added thing" | Shape content | process | agent file | its last item is `behaviour-only-as-asked`; neighbours are `one-concept-one-form` |
| `shaper.md:22-23` read `stops.md` whole, the `review-rules` list | sources | process | agent file | once `stops.md` empties into rules, only the list stays (§2) |
| `shaper.md:24-28` facts by a run; never write, commit, reset, deploy, read `.env` | facts, safety | covered | `claim-only-what-was-seen` | the safety list is process |
| `shaper.md:29-30` where two rules or stops pull apart: a `[Q:ai]` | tie-break | process | agent file | **contradicted** by the owner's `[D]` one tie-break (`lab.md:187-189`): decide where one loss is concrete, leave the code where neither is, ask only where both are |
| `shaper.md:32-36` report | report | process | agent file | |

## 2. Steps that send an agent to `docs/knowledge/` for requirements, and what each reads instead

Under the owner's word of 2026-12-16 (`lab.md:202-208`) none of these sources binds. Each step
reads, instead, what loads by itself or what it names on the same footing for both the writer and
the checker.

| Step | Reads today | Reads instead |
|---|---|---|
| Root `.claude/CLAUDE.md:8-9` (always loaded) | `architecture.md`, whole, as the Map | The rings and their order, as root facts; each workspace's row and the module folder map in that workspace's CLAUDE.md (§4). The doc stays the person's account |
| `SKILL.md:66`, the hard pass | `testing.md › How bugs are caught` | `bug-fix-lands-with-its-failing-test` widened by W2, with `rule-tested-once-at-its-lowest-unit` and `backend-behaviour-proven-on-the-backend`, which the shaper and implementer load on any test path |
| `SKILL.md:114-117`, the Shape's `Decisions:` head | the decisions of `decisions.md` on the flow it changes | The rules `make review-rules PATHS=<rows' files>` lists, and the CLAUDE.md of each workspace the rows name (root always). The head becomes "the rule lines and project facts this Shape departs from, each with its cost" (`two-rules-pull-apart` Applicability: an owner's instruction stands, the rule it bends named with its cost) |
| `SKILL.md:120-122`, a unit's place and name | `architecture.md`, `composition.md`, `naming.md` | The workspace CLAUDE.md (folder map, suffix list, import row) and the design rules that place and name a unit: `files-sit-with-what-changes-with-them`, `name-carries-its-role`, `service-named-by-its-role`, `domain-lives-in-modules`, `dependencies-point-one-way`, `unit-keeps-one-purpose`, `wrap-or-compose-by-who-needs-it`. `make review-rules` lists the rules, never a CLAUDE.md (`rule-filters.mjs:32-46`), so the step names the CLAUDE.md files |
| `SKILL.md:155`, `Examples:` | the glossary's words | The domain's words as the models and services name them (Q2) |
| `SKILL.md:208-210`, close | sends binding lines to `decisions.md`, terms to the glossary | A binding line to a rule (`lesson-replaces-a-line`) or to a CLAUDE.md as a fact; the doc gets the why. For `lab-team-harness` |
| `SKILL.md:240-245`, the Design pass | `architecture.md`, the decisions that bind the files | The root and touched workspaces' CLAUDE.md; the whole design group as `make review-rules BASE=` lists it (not only `composition.md` and `minimal.md`), with `drizzle/`; `stops.md` only while it holds a pair no rule states |
| `SKILL.md:253`, Review 4 | "a cost the code or docs already record" | "a cost the code or a rule already records" |
| `SKILL.md:233-236`, the Rules pass | `review-rules`, plus the touched workspaces' CLAUDE.md | Add the root CLAUDE.md: it now carries the rings, the import order and the repo-wide facts, and the toolkit audit found it named to no reviewer (`toolkit.md:447`) |
| `reviewer.md:54-55` | "a recorded decision" (`decisions.md`) | "a rule or project fact the candidate departs from, and whether its case matches this diff" |
| Workspace CLAUDE.md links | 8 into `architecture.md`, 13 into `decisions.md`, 5 into `tooling.md`, 3 into `aws.md` (`git grep -o` over the six workspace CLAUDE.md) | The facts drafted in §4; the links may stay for the person, carrying no requirement |

No step of `stops.md`, `review-brief/`, `implementer.md`, `researcher.md` or `shaper.md` names a
`docs/knowledge/` file. The shaper reaches `decisions.md` and `architecture.md` only through
SKILL step 5.

## 3. Drafted clauses and the one new rule

### Widenings

**W1. `bug-fix-lands-with-its-failing-test`, Applicability, add:** "A new behaviour lands the same
way: in one change with a test that fails without it." From `SKILL.md:36-37`,
`implementer.md:33`. The order of writing stays the lab's process; the test that fails without
the change is visible in the diff.

**W2. `bug-fix-lands-with-its-failing-test`, Requirement, add:** "The test takes the form that can
show the bug: for an input space no example covers, a property over generated inputs; for an
interrupt mid-flow, the call held and interrupted at a chosen point; for a wiring mistake, one
journey through the public interface." From `SKILL.md:65-66` → `testing.md:146-153` and
`tooling.md:145-153` (`verified.md:207`). Placement and the backend rows are left to
`rule-tested-once-at-its-lowest-unit` and `backend-behaviour-proven-on-the-backend`, so no
requirement is stated twice.

**W3. `domain-lives-in-modules`, Requirement, add:** "The values a rule reads (a price, a limit, a
rate) and the formula over them are the rule's, and live with it in its module, even when a shared
unit computes with them." From `stops.md:15-18`.

### New rule

**`behaviour-only-as-asked`**, layer: principle.
- **Subject:** behaviour a change adds: a timeout, a cap, a retry, a fallback, a default for an
  absent value, a guard, an option, a handled edge case.
- **Requirement:** a change adds only the behaviour its request names or a rule requires, and
  states for each addition what the system loses without it. An edge case found in code the same
  change wrote is first met by deleting the code that made it possible.
- **Applicability:** behaviour, not units: a unit that takes a purpose out of another, or wraps or
  composes one instead of editing it, adds no behaviour, and a fold for fewer lines removes none. A
  fix of a security hole, of a loss of stored data or of a contract that cannot change once
  deployed is always asked. A useful addition nobody asked for is proposed, never written.
- **Purpose:** the agent that writes and the agent that reviews weigh each addition against the
  same request, and behaviour nobody asked for is code nobody specified, tested or will keep.

Why no combination yields it: no basis rule has added behaviour as its Subject.
`unit-keeps-one-purpose` and `wrap-or-compose-by-who-needs-it` say where behaviour goes, not
whether it comes; `minimal-inside-each-unit` governs removals and how plain a body is;
`test-checks-a-requirement` governs tests. A `grep -Ei "asked|timeout|retry"` over the five
§1s finds only `concurrent-rule-is-a-guard-in-the-write` ("a typed answer for a lost race … only
when explicitly asked for"), scoped to one case, and `plumbing-sits-on-the-step-it-serves`, which
places a retry and does not admit it. Today the requirement sits in three files no rule reviewer
loads (`SKILL.md:25-30`, `implementer.md:27-29`, `shaper.md:21`) and is checked by a fourth
(`reviewer.md:21`); the toolkit audit names the pull it makes (P2, P6). It answers the owner's
"сам что-то реализовал, потом запустил аудиты, потом опять с этим спорит" only if both sides load
it, which a rule on `**/*.ts` does.

## 4. Project-fact lines, as they would stand

Lines are counted against the 40-line limit of `instruction-file-within-its-limit`.

**Root `.claude/CLAUDE.md`** (about 40 lines with its headings, counted by hand on a draft; the cuts above make the room):
- "Rings, inward: `apps/` (processes, the two contracts) and `runtime/` (Alchemy stacks,
  composition roots) → `application/` (modules in `core|supporting|generic/`, use cases above them)
  → `kernel/` (this app's settings, LLM client, `data/`) → `packages/` (generic, no app). A part
  imports only parts inward of it; each folder's CLAUDE.md names its row; Biome, the manifests and
  TS2307 hold most of it, review the rest."
- "Alchemy only in `runtime/`, and in `kernel/` and `packages/` by a file's subpath
  (`@alchemy.run/<pkg>/<Service>/<File>`) inside a static of a client's or a queue list's class;
  never in `application/` or an app."
- "Libraries at their pinned source: Effect `repos/effect` (start at `LLMS.md`), Drizzle
  `repos/drizzle`, Alchemy `repos/alchemy`; any other package in `<workspace>/node_modules/<pkg>`."
- "Every task a `make` target exists for runs through it (`make help`), never `alchemy` directly;
  one test file: `bun --bun vitest run --project unit <path> -t <name>`. The full check is
  `make check`. Tests sit in `__tests__/` (unit) or `__e2e__/` (e2e), mirroring the code."
- "`bun add [-d] --catalog=<namespace> <pkg>@<exact>`, never a version in a workspace nor the
  unnamed `catalog:`; a workspace that imports another lists it in its `tsconfig.json`
  `references`. A new gate of `make check` gets its line in the CI matrix; never `--no-verify`."
  (`tooling.md:515-518, 669, 676-677`, requirements only that doc states.)
- "Stop and ask the owner before a command destroys, recreates or wipes what you did not create."
- Kept as is, shortened: the lab trigger, the PR trigger, the squash-merge and branch line, the
  plugin overrides, English. Gone: the inspector narration, `:24`, the bold composition rule, the
  `sdd.md` and `tooling.md` links.

**`application/CLAUDE.md`** (gains about 8 lines, ends near 32):
- "A module, `application/<type>/<module>/`: `domain/` (models, rules in `<model>-<kind>.ts`,
  ports in `.port.ts`; entry `domain/index.ts` = `/domain`), `services/<model>/` and
  `services/facade/` (what `index.ts`, the entry, exports), `queues/` (entry `/queues`) and
  `adapters/` (all I/O), `__tests__/` mirroring them (`/testing`). Inside a module: `domain/` ←
  `services/` ← `queues/`, `adapters/`; a file reaches its own module through `#<module>/…`."
- "Test support: a double is a static `layerTest` on its class, a model's real services over doubles
  `layer<Model>Test(…)`, a recorder `record<Thing>()` → `{ …, layer }`, a repository's
  `record<Entity>Writes(…)`; `Transaction.layerTest`; `packages/testing` holds `assertSchemaEquals`,
  `epoch`, `isUuidV7`." (tests basis §3 items 3-8.)

**`kernel/CLAUDE.md`** (gains 4, loses the instances and two links, ends near 32):
- "Parts in order: `/config` and `/data` at the bottom, `/data` importing no part; `/llm` above
  them through `/config`'s entry."
- "Until a deployed database holds data, the migrations stay one `init`, regenerated by
  `make migration NAME=init`, never a second migration." (`database.md:377-384`.)
- "Constraint names: `<table>_<column>_check`, `<table>_<columns>_index`,
  `<table>_<columns>_<predicate>_index`." (`database.md:48-53`.)
- "An entity file holds `<Name>Statement` (`setColumns`) and, over a bucket, `<Name>Object`;
  orders share `EntityOrder`; drizzle-kit reads only `kernel/data/*/*.table.ts`."

**`runtime/CLAUDE.md`** (loses the import list, gains 2):
- "The apps run as Lambdas under `MODE=stack` and on a deploy, as processes under `dev` and `local`."
- "A bucket aborts incomplete multipart uploads." (`aws.md:209-210`, only that doc states it.)

**`scripts/CLAUDE.md`, `packages/CLAUDE.md`, `apps/CLAUDE.md`:** shorter only (the rows above).

## 5. Defects of the basis this source shows

1. **The glossary binds through two rules while its file binds nobody.** `name-and-body-say-one-thing`
   (Applicability: "unless the project's glossary defines the word") and `one-concept-one-form`
   ("A word the project's glossary defines means only what its entry says") make
   `docs/knowledge/glossary.md` binding, against the owner's word that `docs/knowledge/` binds no
   agent (`lab.md:202-208`). It reaches 38 of 69 implementers and 13 of 64 Rules reviewers
   (`verified.md:179`). Root `.claude/CLAUDE.md:35` names it. Q2.
2. **"A recorded decision" has no home an agent loads.** `dependencies-point-one-way` and
   `depend-toward-stability` keep an edge against the order "only with a recorded decision that
   names why". Today that record is `decisions.md`, which root `:37-39` sends agents to and which
   now binds nobody; a reviewer cannot tell a kept edge from a break. Q3.
3. **Two rules state one requirement across groups:** `library-api-checked-at-its-source`
   (effect-core) and `library-facts-from-the-pinned-version` (tests-drizzle-alchemy) both ask a
   library's names to be checked at the pinned source, not from memory; root `:20-21` is served by
   either. The second's own §6 item 4 lists it; one must go.
4. **design-roles cites effect-core rules the merged effect-core basis does not have:**
   `contract-states-exactly-what-crosses-it` (for SQ6, `basis-design-roles-naming.md:494,560`),
   `library-read-at-its-source` and `library-module-before-hand-rolled` (SQ2, SP4),
   `context-holds-only-what-only-it-gives` (U2). `grep` of `basis-effect-core.md`: none. The
   merged names are `library-api-checked-at-its-source`, `new-abstraction-copies-its-precedent`,
   `effect-module-for-the-shape`, `service-only-for-what-the-context-gives`. SQ6 ("no field nobody
   reads", `stops.md:23`) is held only for errors (`error-carries-what-its-readers-read`); a model
   or type field written but never read is not dead code by `minimal-inside-each-unit`'s
   definition ("no production path reaches").
5. **`lesson-replaces-a-line` forbids the home the cascade now uses.** Its Requirement says a
   lesson goes to a scoped rule or a skill, "never a memo file loaded by folder". Under the
   owner's cascade a fact of the project lives in a CLAUDE.md (`lab.md:202-211`); a lesson that is
   such a fact (the floci recreate of `runtime/CLAUDE.md:21-24`) has no allowed home. Proposed
   Applicability: "A lesson that is a fact of this project, not a pattern, goes to the memo loaded
   where it binds."
6. **Rules that bind a plan or an action load on no path.** `library-api-checked-at-its-source`
   and `unit-keeps-one-purpose` bind "in a plan as in code", the PR rules bind when a PR opens,
   `effort-follows-the-risk` at a spawn; their files load only when a matching file is touched.
   Root `:20-23` and `:34` are today's triggers. The workflow basis names this (its "cascade does
   not fit" item 1); the model still has no slot for it. Q4.
7. **B1 is written as open, but the owner settled it.** `basis-design-structure.md` (`two-rules-pull-apart`
   row: "**B1 is open**"; §6 item 1) and `basis-design-roles-naming.md:24-25` say B1 waits for the
   owner; `lab.md:187-189` records the owner's `[D]` "One tie-break" of 2026-12-16. So
   `shaper.md:29-30` and `SKILL.md:117-119` are now contradicted lines, not one side of an open
   question.
8. **The 40-line memo limit meets the rehousing.** `instruction-file-within-its-limit` caps a
   CLAUDE.md at 40 and splits "into files of the same scope". The root is at 40 today and, by §4,
   stays at 40 only by cutting copies and narration; for the always-loaded root a split saves no
   load. The limit's line is also parsed verbatim by `.misc/lint/markdownlint-cli2.mjs:21-28`
   (workflow basis). Not a contradiction yet; it decides whether the root can take the facts §4
   puts there.

## 6. Questions

**Q1. Workspace-only library idioms stay project facts?** Alchemy's resource names
(`runtime/CLAUDE.md:30-33`), `@effect/cli` prompts (`scripts/CLAUDE.md:28-30`), HttpApi error
status and wire shapes (`apps/CLAUDE.md:28-33`) and `{ server: false }` each bind the files of one
workspace, whose CLAUDE.md loads at the same moment a rule file scoped there would. As rules they
would be portable by copy; as facts they cost no rule. Recommendation: keep them as facts in their
workspace's CLAUDE.md. **Do I keep them there?**

**Q2. Does the domain glossary bind?** Defect 1. Option A: no; `name-and-body-say-one-thing` and
`one-concept-one-form` drop their glossary clauses, the code's existing names are the one
vocabulary both agents read, `glossary.md` stays for people, and root `:35-36` keeps only the
"never create `GLOSSARY.md`, `CONTEXT.md`, `docs/adr/`" override. Cost: a domain word's meaning is
checked against the code, not an entry. Option B: yes; its 27 domain entries move to an
agent-loaded file, which overflows any CLAUDE.md. Recommendation: A. **Do I drop the glossary
clauses?**

**Q3. Where is an edge kept against the order recorded?** Defect 2. Recommendation: one line per
kept edge in the CLAUDE.md of the importing workspace ("kept against the order: `<from>` →
`<to>`, because …"), `decisions.md` keeping the why; the two rules then read "stays only when the
project's memo for that folder lists it". Cost: a CLAUDE.md line per exception. **Do I write it so?**

**Q4. Triggers for rules that bind a plan or an action.** Defect 6. Option A: one root line names
the rule files a plan or a PR must read (as `:20-23` and `:34` do today), about two lines. Option B:
those files lose `paths:` and load in every session, as `commits.md` does: today's `core.md`,
`composition.md`, `pull-requests.md` and `toolkit.md` are 264 lines (`verified.md:153,126,173,172`)
in every agent. Recommendation: A; for the goal it matters most that the shaper and the Design reviewer
read the same list, which SKILL can name. **Do I keep one trigger line in the root?**
