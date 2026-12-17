# Cover: docs-architecture (architecture.md, domain-map.md) against the basis

Lab `rules-cleanup`, L1. Researcher, 2026-12-16. Tree `/Users/v/lab/app-template` on
`docs/rules-cleanup` at `13cd16de37`, read-only; this file is the only write. A proposal: the owner
decides.

Inputs read whole: `lab.md`; the five bases (`basis-design-structure.md`,
`basis-design-roles-naming.md`, `basis-effect-core.md`, `basis-tests-drizzle-alchemy.md`,
`basis-workflow.md`); `docs/knowledge/architecture.md` (619 lines); `docs/knowledge/domain-map.md`
(157); `research/verify-kn-architecture.md`; `research/verified.md` §2-3; the seven `CLAUDE.md`
files; `.misc/lint/markdownlint-cli2.mjs` (the CLAUDE.md limit and the path ban).

**In short.**
- 162 units that tell an agent what to do get a fate (covered 54, widen 6, project fact 53, of
  which 18 already stand in a `CLAUDE.md`, human only 35, process 4,
  cut 10). Four basis rules need a clause each (section 2); no new rule is needed.
- The project facts an agent needs from the two files fit in 15 new bullets across 5 `CLAUDE.md`
  files (section 4), plus 6 in-place edits of existing lines.
- `application/CLAUDE.md` would reach 46 lines and `apps/CLAUDE.md` 44, over the 40-line limit
  the doc lint enforces. Section 6 asks how to fit them.
- The research's stale spots still stand as reported (re-checked in section 5), and one more is
  added: `architecture.md:340`.
- domain-map.md binds nothing once its aggregates and folder cells move. Every requirement in it
  is covered or widened, and the rest is the why.

Basis rule names below are the bases' own. Group tags: DS design-structure, DR
design-roles-naming, EC effect-core, TDA tests-drizzle-alchemy, WF workflow.

Two readings applied throughout:
- **A cell or sentence a guard refuses is `human only`.** The guard prints the fix: Biome's
  override messages name what is allowed (`.misc/lint/biome.base.json:348`), and TS2307 names
  the missing declaration. WF `line-earns-its-place` says: "Where a check already prints the fix,
  no line is written."
- **A list that `ls` or `grep` reproduces is the code's.** WF `one-home-per-fact` says the code is
  the home of "a list a search reproduces". So the exemplar table, the context map and the
  module → type list stay human records.

## 1. Fates, line by line

### architecture.md

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| :3-5 | scope of the doc | human only | — | |
| :5-7 | read the decision before changing a boundary | process | `.claude/CLAUDE.md:37-39` holds it | that root line rests a requirement on `decisions.md`, against the owner's word at `lab.md:202-208`; for L5 |
| :8-10 | pointers: domain-map, `git log`, CLAUDE.md and rules | human only | — | |
| :14 | every dependency points inward | covered | DS dependencies-point-one-way; the ring order → project fact R1 (`.claude/CLAUDE.md`) | |
| :16-19 | `kernel/data` holds the tables, relations, migrations and the bucket's repository; a table's repository sits in the module that writes it | project fact -> kernel/CLAUDE.md | K2; existing `kernel/CLAUDE.md:3-4` | "takes its clients from the context" is EC unit-closes-over-its-own-dependencies |
| :20-23 | a module sits in its subdomain type's folder; use cases sit in `application/use-cases/<module>/`, which the first creates | project fact -> application/CLAUDE.md | A1, A7 | |
| :23-33 | what each layer holds (domain/, services/, queues/, adapters/), and the entry and model entry | project fact -> application/CLAUDE.md | A1 | the roles are DR service-named-by-its-role; the entries are DS entry-per-kind-of-reader |
| :34-41 | the boundary ring: thin apps; `rest-api` groups in module folders, served from a folder of the same name; `openapi.json` → the web's client; `apps/queues` with its handlers | project fact -> apps/CLAUDE.md | already `apps/CLAUDE.md:3-6,21-25`; the ring order is R1 | |
| :42-43 | nothing of `application/` reaches the browser | human only | guard (`apps/web/**` override, manifest); `apps/CLAUDE.md:21` | |
| :45-48 | `packages/*`, `runtime/`, `scripts/` | project fact (already there) | the opening lines of `packages/`, `runtime/` and `scripts/CLAUDE.md` | |
| :49-53 | decision links | human only | — | |
| :55-70 | rings diagram | human only | — | restates :14-43 |
| :72-75 | `application/` is one workspace and one tsconfig project | project fact -> application/CLAUDE.md | A2 (a new module adds lines only to the manifest) | |
| :75-77 | `apps/e2e` is a test app, imported by nothing | project fact (already there) | `apps/CLAUDE.md:36-38` | |
| :81-104 | every cell whose "Refused by" names a Biome glob, the plugin or TS2307 | human only | WF line-earns-its-place (the check prints the fix) | the table stays the person's record |
| :88 | `queues/` and `adapters/` never import their own entry or a use case (review past a cycle) | covered | DS module-publishes-a-small-surface (Applicability: "never its own module's entry") + DS dependencies-point-one-way (a coordinator sits above what it assembles) | |
| :91 | a use case takes `/testing` and `kernel/data` in its tests only (review) | covered | DS test-support-stays-in-tests + DS one-owner-per-record | no use case exists yet |
| :93 | a kernel part never imports one above or beside it (review) | project fact -> kernel/CLAUDE.md | K1 | |
| :94, :147 | a package imports only packages below it (review) | project fact -> packages/CLAUDE.md | G1 | the order is written nowhere: question 2 |
| :95, :99 | `kernel/data` only in an app's `<app>.layer.ts` (review) | project fact -> apps/CLAUDE.md | P1 | |
| :98 | `apps/queues` takes only module entries and `/queues`, model entries, `/config` and `aws/queue` (review) | project fact -> apps/CLAUDE.md | P1 | |
| :101 | the stack's static graph imports a module's entry by `import type` only, `aws/queue`, `apps/queues` (review) | project fact -> runtime/CLAUDE.md | edit E3 of `runtime/CLAUDE.md:10-13` | no count change |
| :102 | a Lambda's entry takes `DatabaseClient` alone of `kernel/data` (review) | project fact -> runtime/CLAUDE.md | edit E3 | |
| :104 | scripts: `usage`'s entry and `DatabaseClient` lazily in one command, `/config` only | project fact (already there) | `scripts/CLAUDE.md:14-20` | |
| :106-111 | the layers inside a module point inward, and the named exceptions | human only | guard (the services override and its excluded paths) | how to add an exception: A6 |
| :111-115 | a service reaches outside only through a domain port, its queue's send or the assistant | covered | DS port-speaks-the-domain + DS dependencies-point-one-way; guard | |
| :115 | a module reaches its own files through `#<module>/…`, never its entry | covered | DS module-publishes-a-small-surface, Applicability ("Inside a module, a file imports the file that defines a name, never its own module's entry"); the `#<module>/…` form → A2 | `verify-kn-architecture.md:90` found it in no rule; the merged basis now holds it |
| :115-118 | `domain/` takes another module only through its model entry; other layers take entry names | human only | guard (Biome, plugin); DS module-publishes-a-small-surface | |
| :119-121 | apps never import each other or `runtime`, except the contracts | project fact (already there) | `apps/CLAUDE.md:18-20`; guard | |
| :121-126 | `runtime` imports app entries in the Lambda files alone, builds on `<App>App.layer` never `layerProcess`, loads by `import()`; process entries named by path | project fact (already there) | `runtime/CLAUDE.md:8-10,29`; edit E4 drops `:29`'s link | path-named entries: guard (an app's subpath) |
| :128-131 | Alchemy below `runtime` only by a file's subpath, in a client's static | project fact (already there) | `kernel/CLAUDE.md:14-16`, `packages/CLAUDE.md:9-13`, `apps/CLAUDE.md:12-13` | |
| :132-135 | contract groups take the domain's schemas through model entries; only the api reads the contract; the web none | project fact (already there) | `apps/CLAUDE.md:18-30`; guard | |
| :135-138 | a module's `domain/` imports only `effect`, `packages/schema`, model entries (and `type-fest`), never the kernel | project fact (already there) | `application/CLAUDE.md:14-17`; edit E1 adds npm packages and `type-fest` | closes the gap at :606-609 |
| :139-141 | a contract imports only `effect`, `schema` and its domain files; no `@effect/*` in domain, contract or services | human only | guard (overrides) | |
| :142-144 | an import of a model entry counts as one of the module, so a cycle across entries is refused (review) | widen DS dependencies-point-one-way | clause W2 | no tool sees it |
| :145-147 | a ✓ is permission; the manifest must declare it | human only | TS2307 prints it | |
| :148-153 | the kernel's parts are ordered; a part beside passes Biome, review refuses | project fact -> kernel/CLAUDE.md | K1 | |
| :154 | tests link | human only | — | |
| :158-162 | a module takes another through entry, `/domain`, `/testing` in tests, never in a cycle | covered | DS module-publishes-a-small-surface + DS test-support-stays-in-tests + DS dependencies-point-one-way | |
| :162-163 | the map gains a row in the commit that adds an edge | cut | WF one-home-per-fact: the edges are a list a search reproduces | `.claude/CLAUDE.md:24` keeps docs in step anyway |
| :165-177 | the context map table; usage's anti-corruption layer | human only | DS port-speaks-the-domain covers the ACL | |
| :179-181 | use cases may take any module; `apps/queues` any `/queues` | human only | guard | |
| :185-190 | a module sits in the folder of its subdomain type | project fact -> application/CLAUDE.md | A1 | |
| :192-194 | a module depends only toward stability (review) | covered | DS depend-toward-stability | |
| :195-198 | only through its entry, never in a cycle | covered | as :158-162 | |
| :198-202 | a specifier names no type; the manifest maps it; a type change moves folder and manifest lines only | project fact -> application/CLAUDE.md | A2 | |
| :206-216 | import example | human only | — | |
| :218-231 | `@app-template/<folder>` through `exports`, an `index.ts` per entry | human only | TS2307, plugin | |
| :231-233 | an entry re-exports only what others import, never code they do not run (a process entry, the migration runner, a test harness); e2e support sits behind its own entry | widen DS entry-per-kind-of-reader | clause W3 | |
| :234-238 | `#<part>/<path>` within a part; another part only through its entry | human only | plugin; the module form → A2 | |
| :238-239 | relative paths banned | human only | plugin | |
| :239-240 | a bare `#/` prefix fails under the pinned Bun | human only | — | a gotcha only for a new alias; rare |
| :241 | import groups' order | human only | `make fmt` sorts | |
| :245-291 | exemplar table (file, name per kind) | human only | WF one-home-per-fact (the code is the home of names); the suffix list is the naming group's fact (DR §4) | |
| :253 | `UserChatController`, "its ask over `ChatMessager`" | cut | stale: the controller has no `ask`/`retry`; `apps/api/chat/chat.handler.ts:14,59,64` calls `messager.ask`/`retry` | |
| :256-257 | handlers in `apps/queues/<module>/`; `AppQueues` `.handle` and `.provide` each service by its `layer`; tsc checks each queue once | project fact (already there) | `apps/CLAUDE.md:5-6`; edit E2 adds "by their `layer`" | |
| :260-261 | a table in `kernel/data/<topic>/`; entity and repository in the module that writes it | project fact -> kernel/CLAUDE.md | K2 | |
| :270 | a middleware's layer is a constant in the api folder named as the contract's, since the contract's guard refuses the module entry | project fact -> apps/CLAUDE.md | P3 | EC §3 calls it a fact that decides where code goes |
| :273-277 | the stack, templates `<Tech><Kind>`, resources by role, the Lambdas | project fact (already there) | `runtime/CLAUDE.md:3-6,15-20` | |
| :281-283 | scripts' CLI, model, services | project fact (already there) | `scripts/CLAUDE.md:3-12` | |
| :284 | an app's class, `layer`, `layerProcess` | project fact (already there) | `apps/CLAUDE.md:8-13` | |
| :285 | a web feature `{ server: false }` | project fact (already there) | `apps/CLAUDE.md:16-17` | |
| :287-291 | the kinds of test support | human only | the tests and naming groups' facts (TDA §3, DR §4) | not this source's to rehouse |
| :293-311 | one class, two hosts, and the leaf table | project fact (already there) | `apps/CLAUDE.md:8-13`; the table is a record | |
| :313-319 | `runtime/templates/`, `resources/`, `common/` | project fact (already there) | `runtime/CLAUDE.md:5-6` | |
| :321-322 | pointer to `modules.md` | human only | — | |
| :324-326 | each `kernel/data` topic folder has an `index.ts`; a module's layers have none; its `index.ts` is its entry | project fact -> application/CLAUDE.md, kernel/CLAUDE.md | A1 ("only an entry is an `index.ts`"), K2 | |
| :326-328, :332-334 | pointers to naming, verbs, tests | human only | — | |
| :338 | a use case is `application/use-cases/<module>/<verb>-<object>.use-case.ts` | project fact -> application/CLAUDE.md | A7 | |
| :338-340 | an order of two modules' writes, each committing in its own transaction | covered | DS ordered-flow-has-one-coordinator | DR cross-module-flow-has-one-orchestrator states the same (defect 2) |
| :340 | "it composes the modules' services and model rules" | cut | stale: no model entry publishes a rule group (`biome.base.json:124`, via DS §4 "Stale sides"); DS module-flow-in-its-own-service | the same phrase DS §4 lists in `decisions.md` |
| :340-345 | a use case holds nothing else; one module's order is that module's service | covered | DS module-flow-in-its-own-service + DS ordered-flow-has-one-coordinator | |
| :345-350 | the first use case creates its folder, manifest lines, override, bans and plugin entry | project fact -> application/CLAUDE.md | A7 | |
| :350-354 | links | human only | — | |
| :355-391 | the use-case example | cut | stale: `transaction.run` over two modules (:373, :380-385), against DS ordered-flow-has-one-coordinator ("no transaction spans two modules") | DS's own example replaces it |
| :393-398 | a use case is a service whose method type is its Shape's; a handler yields it; its layers are statics | covered | EC service-only-for-what-the-context-gives + EC boundary-function-states-its-type + EC layers-are-statics-of-their-service + DR transport-stays-in-the-handler | |
| :395-396 | "a queue's `listen`" | cut | stale: no `listen` API (`git grep -w listen -- '*.ts' ':!repos'`: Vite and ports only); `packages/aws/queue/queues.ts` has `handle` | |
| :399-404 | another module's rule is called, never copied | covered | by combination: DS one-source-per-fact + DS module-publishes-a-small-surface | |
| :405-411 | a module reacts to another only by an event; an ordered flow runs synchronously; a check is a call | covered | DS sync-call-or-event + DS ordered-flow-has-one-coordinator + DS module-flow-in-its-own-service | the reply and title examples are human only |
| :415-420 | an entity's intro and naming placeholders | human only | — | |
| :416 | write each test before its code; `make check` after each step | process | the implementer agent (`implementer.md:33`); `.claude/CLAUDE.md:14` | |
| :421-423 | a table at `kernel/data/<topic>/<entity>.table.ts` and an `index.ts`, re-exported | project fact -> kernel/CLAUDE.md | K2 | |
| :423-425 | entity and repository in the module's `data/` | project fact -> application/CLAUDE.md | A1 | |
| :425-426 | the table in `relations` when a relational query reads or nests it | project fact -> kernel/CLAUDE.md | K2 | |
| :426-427 | the repository's layer is provided by the `layer` of the service that reads it | covered | EC unit-closes-over-its-own-dependencies | |
| :428 | the one `init` migration regenerated | project fact -> kernel/CLAUDE.md | K2 | `database.md:371-384` is the fuller source (another audit) |
| :429-431 | ownership is a field of the where the reads take; never a check after the read | covered | by combination: TDA service-where-is-model-values ("so is the owner on a type that only a user's calls take") + TDA repository-question-is-a-where ("no filter runs in code after the read") | `verified.md:216` listed it as in no rule; the basis now yields it |
| :431-432 | the repository tested on a real database, every guard included; unit tests above mock it | covered | TDA backend-behaviour-proven-on-the-backend + TDA unit-test-doubles-only-its-boundaries | `DatabaseClientTest` is TDA §3's fact 10 |
| :433-442 | the model: `Model.Class`; rule groups beside it, no clock; limits declared on its side; the model is its row's codec; errors in its file; a wire error's status; each with a unit test | covered | TDA effect-model-variants, model-rules-beside-the-model, stored-record-declared-once; EC error-type-is-exactly-what-it-raises, wire-error-is-a-schema-tagged-error; TDA rule-tested-once-at-its-lowest-unit | plus `application/CLAUDE.md:7-17`, `apps/CLAUDE.md:29-30` |
| :443 | the store at `services/<model>-store.service.ts` | cut | stale: 6 stores, none at the `services/` root (`git ls-files application \| grep store.service.ts`) | A1 gives the real folder |
| :444-450 | a store codes rows through the shared codec; it is the one owner; tested over mocks; provided by its `layer` in the groups' services | covered | TDA storage-crossed-in-one-place + DS one-owner-per-record + TDA unit-test-doubles-only-its-boundaries + EC unit-closes-over-its-own-dependencies | `RowCodec`, `ApiServicesLayer`: TDA §3 fact 17, EC §3 |
| :450-451 | "the layers' barrels re-export the new files" | cut | stale: no layer `index.ts` exists (`git ls-files application \| grep /index.ts$`), and `:324-325` says so | |
| :451-453 | a purpose the service was not made for comes later as a service over it | covered | DS unit-keeps-one-purpose + DS wrap-or-compose-by-who-needs-it | |
| :454-457 | one module's order is its role service; two modules' writes a use case; a delivery is ended by its handler | covered | DS module-flow-in-its-own-service + DR service-named-by-its-role + DS ordered-flow-has-one-coordinator + DR transport-stays-in-the-handler | |
| :457-461 | an event in `queues/<module>.events.ts`, its queue in `.queues.ts`, named in `queues/index.ts`, and listed in `AppQueues` | project fact -> application/CLAUDE.md | A1 names `queues/`; the file pair → edit E2 | |
| :461-463 | the handler in `apps/queues/<module>/<message>.handler.ts`, its services by their `layer`; tsc asks for it; the queue, Lambda and URL are derived | project fact (already there) | `apps/CLAUDE.md:5-6` + edit E2 | derivation: human only |
| :464-467 | endpoints in the module's group; a wire shape only where it differs; each error's status on its class | covered | DR transport-stays-in-the-handler (Applicability: "mapped only where it differs") + EC wire-error-is-a-schema-tagged-error | the file layout is `apps/CLAUDE.md:25-35` |
| :467-470 | a new group goes in `Api`'s first `.add(…)` when every endpoint needs a user, else the second with `.middleware(…)` per endpoint, as a middleware reaches only groups added before it | project fact -> apps/CLAUDE.md | P2 | a gotcha no rule or guard yields |
| :470-473 | handlers in `apps/api/<module>/`, a mapper only where the wire adds a field, added to `ApiRoutesLayer`; then `make api-snapshot` | project fact (already there) | `apps/CLAUDE.md:22-25`; mapper: DR transport-stays-in-the-handler | |
| :473-476 | test only what HTTP adds; a new module's journey in a file of its own on `StandTest` | covered | TDA rule-tested-once-at-its-lowest-unit | `StandTest` is a tests-group fact |
| :476-477 | a browser feature in `apps/web/features/<entity>/` through `ApiClient` as `<group><Endpoint>` | project fact -> apps/CLAUDE.md | edit E5 of `apps/CLAUDE.md:16-17` | |
| :479-480 | an undeclared dependency fails with TS2307 | human only | the check prints it | |
| :484-487 | the data layer names its client; an app's layer builds it, or the host does | covered | EC unit-closes-over-its-own-dependencies + EC setting-read-by-who-knows-it | `kernel/CLAUDE.md:3-6` |
| :489-497 | client wiring example | human only | — | |
| :499-501 | a client is a generic package or a library; it takes its settings as options or a `Config` its caller names, never a key of its own | covered | EC setting-read-by-who-knows-it ("every unit, a reusable client included") | `kernel/CLAUDE.md:12`, `packages/CLAUDE.md:3-5` |
| :502-503 | the data layer takes its client from the context and imports nothing else of the kernel | covered | EC unit-closes-over-its-own-dependencies; guard | |
| :504-505 | settings read where the client is built; a value two places read is one `Config` of the kernel | covered | EC setting-read-by-who-knows-it + DS one-source-per-fact | `kernel/CLAUDE.md:3` names the home |
| :506-513 | a Lambda's entry provides the client over a binding, as a static on the client's class; the resource is declared in `runtime/`; the connection opens on first call | covered | TDA disposable-resource-in-the-scope-that-closes-it + WF alchemy-stack-value-not-read-at-plan + EC layers-are-statics-of-their-service | `runtime/CLAUDE.md:15-17`, `kernel/CLAUDE.md:12-16` |
| :514-517 | an e2e harness provides a client of the test's own | covered | TDA case-owns-its-environment + TDA disposable-resource-in-the-scope-that-closes-it | names are TDA §3 |
| :521-524 | a module's folder and specifiers | project fact -> application/CLAUDE.md | A1, A2 | |
| :526-538 | step 1: the guide's lenses in order pick the subdomain type | widen DS depend-toward-stability | clause W1 | question 1 |
| :538-539 | "the answer is a row of Subdomains" | process | recording a decision (`.claude/CLAUDE.md:37-39`) | for L5 |
| :540-544 | the entry and model entry re-export by name only what outside readers take; no barrel | covered | DS module-publishes-a-small-surface + DS entry-per-kind-of-reader; `services/facade/` → A1 | |
| :544-550 | the manifest's `exports` and `imports` for a new module; the one tsconfig; `bun install` | project fact -> application/CLAUDE.md | A2 | |
| :548-549 | a module that sends adds `./<module>/queues` and its queues to `apps/queues` | project fact -> application/CLAUDE.md | A2 (`/queues`) + `apps/CLAUDE.md:5` | |
| :551-556 | no new Biome override, except for a service that sends or asks its `.llm` | project fact -> application/CLAUDE.md | A6 | |
| :557-560 | the guards already cover both entries; "a new edge is a row of the context map" | cut | guard (human only); the row requirement as :162-163 | |
| :561-563 | importing workspaces declare the dependency; the browser is refused | human only | TS2307, the web override | |
| :564-565 | the glossary gains the module's words; `decisions.md` a decision | process | `.claude/CLAUDE.md:24,35-39` | for L5 |
| :569-591 | the guards table and the web bundle note | human only | — | |
| :598-602 | a type import inside an expression in web client code passes every guard | project fact -> apps/CLAUDE.md | edit E6 of `apps/CLAUDE.md:21`; DS dependencies-point-one-way ("type-only imports included") | |
| :603-605 | a namespace import of an entry passes the name bans | project fact -> application/CLAUDE.md | A5 for `kernel/data`; module entries are covered by DS module-publishes-a-small-surface ("never … a namespace import of an entry") | |
| :606-609 | a runtime module or npm package in `domain/` passes the guard | project fact -> application/CLAUDE.md | edit E1 | |
| :610-612 | test needs in a layer's source pass the overrides | covered | DS test-support-stays-in-tests | |
| :612-615 | the data layer's tests and e2e may take only `/config` of the kernel (review) | project fact -> kernel/CLAUDE.md | K3 | DS §4 kernel-taken-narrowly |
| :616-619 | a specifier built at run time, or handed to another loader, passes the plugin | widen DS dependencies-point-one-way | clause W2 | |

### domain-map.md

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| :1-9 | intro and pointers | human only | — | |
| :13-18 | the subdomain type is picked by the guide's lenses, competitive advantage first | widen DS depend-toward-stability | W1 (one clause with architecture.md:526-538) | |
| :20-24 | how much modelling each type gets | human only | — | an investment guideline with no yes/no from a diff |
| :26-27 | revisit a type when the product starts to compete on it | human only | — | the owner's call |
| :31-38 | a module is a bounded context reached through its entry; `usage` hosts two subdomains; the language model has no module | covered | DS module-publishes-a-small-surface | the hosting is the decision Subdomains: human only |
| :42-44 | an aggregate is what must never disagree; keep it to its invariant; refer to another by id | covered | DS aggregate-has-one-writer; by id: DS one-owner-per-record + DS dependencies-point-one-way (DS §3) | |
| :46-50 | the aggregates and the one way in for their writes | project fact -> application/CLAUDE.md | A4 | the invariants column is human only; the tables and the aggregator hold them |
| :52-54 | an aggregator when due; until then the root's store | covered | DS aggregate-has-one-writer (Applicability: "A model of one kind of record needs no such unit") | |
| :56-58 | a controller holds one actor's reads and acts | covered | DR one-entry-unit-per-actor-and-aggregate | |
| :60-63 | a rule across aggregates: a check over a read before the flow; a brief overshoot accepted | covered | DR flow-commits-whole-or-writes-nothing (Applicability) + DR concurrent-rule-is-a-guard-in-the-write (Applicability) | |
| :67-81 | DDD block → our unit → box | human only | vocabulary; its folder cells → A1 | |
| :73 | "not exported" for `Calculator`/`Builder` | cut | stale in part: `UserLlmUsageCalculator` is exported (`application/supporting/usage/index.ts`) | |
| :76 | the `Messager` sits in `services/<model>/` | cut | stale: `ChatMessager` is in `services/facade/chat-messager/` and exported (`application/core/chat/index.ts:2`) | |
| :78 | a domain event is `<Object><PastVerb>`, ids only, sent after the commit | covered | DR message-names-the-fact + DR fact-sent-after-its-commit | |
| :81 | a setting is a service in the folder of the unit whose intent it shares | covered | DS files-sit-with-what-changes-with-them ("A service and its setting sit together") | `layerFromConfig` is EC §3's fact |
| :85 | "ask in order; the first yes decides" | human only | the rules' Applicabilities replace the order | |
| :87-88 | 1. a word with rules and no identity → a value schema in `domain/` | covered | EC invariant-lives-in-the-schema + DS domain-lives-in-modules | |
| :89-91 | 2. a thing with an id → a stored model; name its aggregate; written only through its way in | covered | TDA effect-model-variants + DS aggregate-has-one-writer + DS one-owner-per-record | |
| :92-93 | 3. a condition, move or calculation over values → a static of a rule group | covered | DS business-rule-is-pure + TDA model-rules-beside-the-model + DS status-move-is-a-checked-transition | |
| :94 | 4. a decision that needs a read → an inner service | covered | DS business-rule-is-pure + EC service-only-for-what-the-context-gives + DS module-publishes-a-small-surface | |
| :95-97 | 5. one module's steps for a command → a role service | covered | DS module-flow-in-its-own-service + DR service-named-by-its-role | |
| :98-99 | 6. what an app, script or module calls → an exported service | covered | DS entry-per-kind-of-reader + DS module-publishes-a-small-surface | |
| :100-102 | 7. another module's check first → a call in the exported service | covered | DS module-flow-in-its-own-service (Applicability) + DS sync-call-or-event | |
| :103-106 | 8. two modules' writes in order → a use case; a reaction → an event | covered | DS ordered-flow-has-one-coordinator + DS sync-call-or-event | |
| :107 | 9. a per-stage value → a setting | covered | EC setting-read-by-who-knows-it | |
| :108-109 | 10. someone else's model → an anti-corruption layer, its outputs this module's | covered | DS port-speaks-the-domain | |
| :110 | 11. a total read for an answer → a read model | covered | TDA repository-question-is-a-where + TDA stored-record-declared-once (Applicabilities) | |
| :111 | 12. wire shape, status, errors ending a handling → mapper or handler | covered | DR transport-stays-in-the-handler | |
| :112 | 13. no domain word → a `.util` file, or `packages/*` when it knows no app | project fact -> application/CLAUDE.md | A8; DS domain-lives-in-modules | |
| :116-118 | a transaction stays inside one module | covered | DS ordered-flow-has-one-coordinator | |
| :120-122 | writes that must never disagree are one aggregate in one module; two modules needing that means a misplaced boundary: move a model, never share a transaction | widen DS ordered-flow-has-one-coordinator | clause W4 | `verified.md:222` |
| :123-126 | writes that may lag go to a use case with explicit compensation through the exported service | covered | DR cross-module-flow-has-one-orchestrator ("explicit compensation") + DS module-publishes-a-small-surface | |
| :127-129 | an event that must follow for sure needs an outbox; today the loss is accepted | covered | DR fact-sent-after-its-commit (Applicability: "Until a project adopts an outbox, the gap is its accepted cost") | |
| :133-136 | an exported service orders and does not decide; a failed check moves the rule to `domain/` | covered | DS business-rule-is-pure + DS unit-keeps-one-purpose | |
| :136-138 | a supporting or generic module's entry may export its store | covered | DS entry-per-kind-of-reader + DS module-publishes-a-small-surface (A9 dissolved: an owner is published when others call it) | `module-entries.md:38` is the stale side, not this line |
| :140-157 | where we depart from the guide; its contradicting diagrams | human only | the why (decisions.md) | |

## 2. The clauses to add

**W1. DS depend-toward-stability, Applicability.**
> A module's type is the first yes of three questions:
> - do customers choose the product for it, where it competes? → core;
> - does the industry solve it in a reusable way, bought or adopted? → generic;
> - otherwise → supporting.
>
> Complexity and volatility are signals, not tests.

- From `architecture.md:526-538` and `domain-map.md:13-18`.
- No basis rule says how a type is picked, yet the rule's order rests on the type.
- An Applicability that defines its term is the practice DS §6 item 6 already accepts.

**W2. DS dependencies-point-one-way, Applicability.**
> An import of any entry of a module, its models' entry included, is an import of that module.
> A dynamic `import()`, an `import()` inside a type and a loader's call are imports too, and their
> specifier is a literal.

- From `architecture.md:142-144` and `:616-619`.
- Today the rule covers "every static import" and names modules as parts. A cycle through model
  entries and a computed specifier both pass every guard, so review alone refuses them, and only
  if the rule says so.

**W3. DS entry-per-kind-of-reader, Applicability.**
> A shared part that is no module (a platform part, a package) follows it too: code its readers
> do not run (a process's entry, a migration runner, an end-to-end harness) sits behind an entry
> of its own.

- From `architecture.md:231-233`.
- The rule's Subject is "a module's entries". The kernel's `/data/migrations` and each part's
  e2e support follow the same principle and have no rule.

**W4. DS ordered-flow-has-one-coordinator, Applicability.**
> Writes that must never disagree, even for a moment, are no such flow: they are one aggregate
> and belong in one module. A need for one transaction over two modules is a misplaced boundary,
> settled by moving a model, never by a shared transaction.

- From `domain-map.md:120-122`.
- The rule bans the shared transaction but does not say what to do instead. Without this clause
  an agent asked for atomicity across modules has no answer but compensation, which loses the
  invariant.

No new rule: every other requirement of the two files is held by a rule or by two in
combination.

## 3. Defects of the basis

1. **The bases still give `docs/knowledge/` as the home of project facts.**
   - DS §4 sends its facts to "the project's map (architecture.md, naming, a
     `<layer>/CLAUDE.md`)", and cites "the kernel's order (architecture.md › Dependency rules)".
   - DR §4 cites "architecture.md › A use case", `database.md#guards` and `aws.md`.
   - The owner's later word (`lab.md:202-211`) puts every fact an agent needs in a `CLAUDE.md`.
     Each such fact must name its `CLAUDE.md` instead (section 4 does this for these two files).
2. **Two rules state one requirement.** DS ordered-flow-has-one-coordinator and DR
   cross-module-flow-has-one-orchestrator both require one coordinator above the modules, each
   module committing in its own transaction. Both bases flag it; neither settles it. W4 goes into
   whichever survives.
3. **"A recorded decision" has no home an agent reads.** DS depend-toward-stability and
   dependencies-point-one-way keep an edge against the order "only with a recorded decision".
   Today the record is `docs/knowledge/decisions.md`, which `.claude/CLAUDE.md:37-39` points to
   and which, by the owner's word, binds nobody. The basis does not say where an agent finds such
   a record.
4. **The basis leaves dynamic and computed imports out.** DS dependencies-point-one-way covers
   "every static import", so the known gap of `architecture.md:616-619` has no rule (W2).
5. **One of DS §4's facts is stated too widely.** "Only an entry is an `index.ts`" holds inside a
   module. Each topic folder of `kernel/data` has an `index.ts` barrel (`architecture.md:324`;
   `git ls-files kernel/data`).
6. **A stale phrase sits in a second place.** DS §4 marks "a use case composes the modules'
   services and model rules" in `decisions.md` as stale. The same phrase is at
   `architecture.md:340`.
7. **The basis has no clause for picking a subdomain type** (W1).

## 4. The project facts an agent needs, by CLAUDE.md

Each bullet is written as it would stand, wrapped at 100 characters, with no source path that the
doc lint's `source-path` check refuses (`.misc/lint/markdownlint-cli2.mjs:47-48,86-96`).

### `.claude/CLAUDE.md` (always loaded)

Lines 8-9 (the Map pointer) become:
```
- **The rings, every dependency inward:** the boundary (`apps/*`, the kernel's `/config` and
  `/llm`, a module's `queues/` and `adapters/`) → `application/` → `kernel/data`.
```
- R1, from `architecture.md:14-43`.
- The workspaces `packages/`, `runtime/` and `scripts/` are described by their own `CLAUDE.md`
  opening lines, so they get no root line.

### `application/CLAUDE.md`

Lines 4-5 (pointers into architecture.md) go. The new bullets:
```
- **A module is `application/<type>/<module>/`, `<type>` its subdomain type** (`core`,
  `supporting`, `generic`): `domain/<model>/` its model with its errors (`.model`), id (`.util`)
  and rule groups (`-<kind>`), and `domain/index.ts` its model entry; `services/facade/` what
  `index.ts`, its entry, exports, `services/<model>/` the rest; `data/` the entities and
  repositories of the tables it writes; `queues/`, `adapters/`; `__tests__/` mirrors it. Only an
  entry is an `index.ts`.
- **A specifier names no type:** `@app-template/application/<module>` and its `/domain`,
  `/queues`, `/testing`, and `#<module>/…` inside the module, mapped to the folder by the
  workspace manifest's `exports` and `imports`, where a new module adds its lines.
- **Aggregates and their one writer:** chat's `Chat` with `Message` and `Run`, by `ChatAggregator`
  (the chat's own fields by `ChatStore`); user's `User` with its credential, by `UserStore.create`;
  usage appends each row alone.
- **`services/` take of `@app-template/kernel/data` its tables and the bucket by name,** never
  `DatabaseClient`, the relations, or a namespace import, which no guard sees.
- **A service that sends on its module's queues or asks its `.llm` file** gets a Biome override of
  its own, its path excluded from the services' one; no other new file or module needs one.
- **The first use case creates `application/use-cases/<module>/<verb>-<object>.use-case.ts`:** its
  export and alias in the manifest, its Biome override, its ban in each module layer's override
  and its folder in the plugin's module-entry rule.
- Code with no domain word is a model's `.util`, or a package when it knows no app.
```
- A1 (`architecture.md:20-33,185-190,324-326`), A2 (`:198-202,521-524,544-550`), A4
  (`domain-map.md:46-50`), A5 (`architecture.md:603-605`), A6 (`:551-556`), A7
  (`:338,345-350`), A8 (`domain-map.md:112`).
- **E1**, an edit in place of `:14-16`: "imports `effect`, another module's model entry and
  `@app-template/packages/schema`, `type-fest` for types, and no other workspace, npm package,
  Bun API or Node built-in" (`architecture.md:135-138,606-609`).

### `kernel/CLAUDE.md`

Lines 9-10 and 25-26 (pointers into architecture.md) go. The new bullets:
```
- **The parts are ordered:** `/config` and `/data` at the bottom, `/data` importing no other part;
  `/llm` above them, taking `/config` through its entry. A part importing one beside or above it
  passes Biome unless they form a cycle, so review refuses it.
- **A table is `data/<topic>/<entity>.table.ts`,** its topic's `index.ts` re-exported by the
  data's entry, in `relations` when a relational query reads or nests it; its entity and
  repository sit in the module that writes it, and the one `init` migration is regenerated.
- `data/`'s tests and e2e take of the kernel only `/config`: no guard sees it.
```
K1 (`architecture.md:93,148-153`), K2 (`:16-19,260-261,421-428`), K3 (`:612-615`).

### `apps/CLAUDE.md`

Line 14 (a pointer) goes, and lines 26-28 lose their two links. The new bullets:
```
- **Only an app's `<app>.layer.ts` imports `@app-template/kernel/data`, and `apps/queues` only
  modules' entries and `/queues`, model entries, `/config` and `@app-template/packages/aws/queue`:**
  review alone holds both.
- **A group joins `Api`'s first `.add(…)` when its every endpoint needs a user,** else the second,
  with `.middleware(IdentityMiddleware)` on each endpoint that does: a middleware reaches only the
  groups added before it.
- **A middleware's layer is a constant `<Name>Layer` in `<folder>-middleware.layer.ts` of the
  api's folder,** as the contract's guard refuses the module entry it reads.
```
P1 (`architecture.md:95,98,99`), P2 (`:467-470`), P3 (`:270`). Edits in place:
- **E2**, `:5-6`: "… their handlers in `queues/<module>/<message>.handler.ts`, and the services
  those read, each by its `layer`".
- **E5**, `:16-17`: "… a feature sits in `web/features/<entity>/` and calls `ApiClient` as
  `<group><Endpoint>`".
- **E6**, `:21`: "The web imports only `packages/ui`, an `import()` in a type too".

### `runtime/CLAUDE.md`

Line 14 (a pointer) goes. No new bullet. Edits in place:
- **E3**, `:10-13`: the static graph also takes a module's entry by `import type` alone and
  `@app-template/packages/aws/queue`; a Lambda's file takes `DatabaseClient` alone of
  `kernel/data` (`architecture.md:101-102`).
- **E4**, `:29`: "A Lambda's init builds on `<App>App.layer`, never `layerProcess`", without the
  link (`:121-124`).

### `packages/CLAUDE.md`

One new bullet, waiting on question 2:
```
- A package imports only those below it: `schema` lowest, then `db`, `aws`, `ui`; `testing`, test
  support, over `schema` (order proposed, see the question).
```
G1 (`architecture.md:94,147`).

### `scripts/CLAUDE.md`

Line 13 (a pointer) goes. No new bullet: `scripts/CLAUDE.md:14-20` already holds `:104`.

### Line counts

| CLAUDE.md | now | removed (pointers into these docs) | added | would hold | limit 40 |
|---|---|---|---|---|---|
| `.claude/CLAUDE.md` | 40 | 2 | 2 | **40** | at it |
| `application/CLAUDE.md` | 28 | 2 | 20 | **46** | over by 6 |
| `kernel/CLAUDE.md` | 32 | 4 | 7 | **35** | ok |
| `apps/CLAUDE.md` | 38 | 2 | 8 | **44** | over by 4 |
| `runtime/CLAUDE.md` | 33 | 1 | 0 | **32** | ok |
| `packages/CLAUDE.md` | 18 | 0 | 2 | **20** | ok |
| `scripts/CLAUDE.md` | 40 | 1 | 0 | **39** | ok |

- The counts are physical lines, as the doc lint counts them (`over-limit`, `:114-129`).
- In facts, the new bullets are: root 1, application 7, kernel 3, apps 3, packages 1: 15 in all.
- Only lines that point into `architecture.md` or `domain-map.md` are removed here. Other audits
  will cut more, such as links into rules and `tooling.md`.

## 5. The research's stale spots, re-checked at `13cd16de37`

| spot | still so? | evidence |
|---|---|---|
| `architecture.md:253` | yes | `user-chat-controller.service.ts` has no `ask`/`retry`; `apps/api/chat/chat.handler.ts:14,59,64` |
| `architecture.md:355-391` | yes | `:373`, `:385` `transaction.run` over two modules |
| `architecture.md:395` | yes | `git grep -w listen` hits Vite and port code only |
| `architecture.md:443` | yes | the 6 store files sit in `services/<model>/` or `services/facade/` |
| `architecture.md:451-452` | yes | the only `index.ts` files are entries, model entries, `queues/` and `__tests__/testing/` |
| `architecture.md:340` (new) | stale | see defect 6 |
| `domain-map.md:73` | yes, in part | `UserLlmUsageCalculator` is exported by usage's entry |
| `domain-map.md:76` | yes | `application/core/chat/index.ts:2` exports `ChatMessager` from `services/facade/chat-messager/` |
| `domain-map.md:136` | right; the rule is stale | `application/generic/user/index.ts` exports `UserStore`; `module-entries.md:38` says "a supporting module's" |

## 6. Questions for the owner

1. **The subdomain lenses (`architecture.md:526-538`): widen DS depend-toward-stability (W1), or
   keep them human only?**
   - Widening puts the pick where an agent proposing a module meets it. It costs about 5 lines in
     a rule that today has none on the subject.
   - Human only costs nothing, but then the type of a new module rests on whatever the agent
     already knows.
   - A module is added rarely, and always with your decision.
   - Recommendation: widen. Widen it?
2. **The order of `packages/*` is written nowhere.** `architecture.md:94,147` say "a package
   imports only the packages below it", and only review refuses a breach. From `git grep` over
   `packages/`: `aws` imports `schema` (and `testing` in its tests), `db` and `schema` import
   `testing` in their tests, `testing` imports `schema`, and `ui` imports none.
   - Recommendation: write it as G1 says (`schema` lowest; `db`, `aws`, `ui` above it; `testing`
     as test support over `schema`). Take that order?
3. **`application/CLAUDE.md` (46) and `apps/CLAUDE.md` (44) pass the 40-line limit.**
   - Options for apps:
     - (a) a new `apps/api/CLAUDE.md` takes P2 and P3: it is a workspace, and it loads where both
       bind. apps then falls to 39, and the new file holds 7.
     - (b) cut existing apps lines that the basis now covers.
   - Options for application:
     - (c) cut its lines 20-24 (one double per leaf). TDA unit-test-doubles-only-its-boundaries,
       double-is-the-plainest-for-its-job and effect-double-is-a-layer hold them. With their
       links gone, it falls to about 40.
     - (d) drop A7 (the first use case's chores) until a use case is planned. The first planner
       then rediscovers it from the Biome config.
   - Recommendation: (a) and (c). Do (a) and (c)?

## Unverified

- No run shows that an implementer and a reviewer given these lines and the widened rules reach
  the same answer.
- The wrapped widths were measured with `awk length`, which counts bytes. Lines that hold `→` or
  `…` may be 1-2 characters narrower than measured. None was over 100.
- The Biome exclusions behind `architecture.md:87` were matched by path only. Their bans were not
  probed.
- The packages order in question 2 is inferred from today's imports. No doc or config states it.
