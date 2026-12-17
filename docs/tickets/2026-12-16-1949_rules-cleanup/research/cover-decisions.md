# Cover: docs/knowledge/decisions.md against the basis

Lab `rules-cleanup`, L1. Researcher, 2026-12-16. Tree `/Users/v/lab/app-template` on
`docs/rules-cleanup` (`13cd16de37`), read-only; this file is the only write. A proposal; the
owner decides.

**Read whole:** `lab.md`; the five bases (`basis-design-structure.md`,
`basis-design-roles-naming.md`, `basis-effect-core.md`, `basis-tests-drizzle-alchemy.md`,
`basis-workflow.md`); `decisions.md` :1-2380; `research/decisions.md`,
`research/matrix-decisions.md`, `research/verified.md`; `research/merged.md` §1 (A1-A5), §2-§5;
`history.md` §3C; the seven `CLAUDE.md` files; memory `architecture-rules-not-biome`,
`decisions-are-situational`, `no-guards-for-unseen-harm`, `minimal-means-simple-not-short`.

**In short.** 52 units (preamble + 51 sections). Every binding line is a fate below; the fates
are counted from the table's third column (`awk`, see Checks).
- The basis already yields most of what the decisions bind. 9 widenings close what it misses,
  and 1 new rule is proposed (reluctantly).
- The rejected alternatives are where the loss sits. The table groups them into 89 "Rejected"
  rows: 46 carried by a basis rule as it stands, 19 by a project-fact line (most already in a
  `CLAUDE.md`), 11 human only, 2 process, 2 cut as stale. **17 alternatives would be lost today**:
  9 close by a widening, 1 by the new rule, 7 only by a new project-fact line (section 2).
- What stays for the human: about 520 lines of Why, Rejected and Cost (section 5), against 2,380
  today.
- **Lint citations are wider than the research says:** 102 citations of **15** headings in 60
  lint messages, plus one code comment, not 86 of 8 (section 6).

How to read the fate column: `covered by <rule>`; `widen <rule>` (clause in section 3);
`new rule` (section 4); `project fact -> <file>` (the line in section 2); `human only`;
`process`; `cut` (with its evidence). "Rejected" rows say whether the rejection is carried.

---

## 1. The table

### Preamble :1-21

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| :4-6 | read a decision before changing a boundary; state consequences first | process | `.claude/CLAUDE.md:37-40` holds the same, which L5 rewrites | owner's word (lab.md:202-208): `docs/knowledge/` binds no agent. A rule states its own exception (two-rules-pull-apart: "the rule it bends is named with its cost") |
| :6-7 | a change to a decision rewrites it in the same commit | covered by commit-is-one-whole-change | "every doc or instruction it makes untrue" | |
| :7-9 | a decision binds the flow it names; one the code left is cut; no history | cut | matrix-decisions:29 (41 dates in 25 sections) and memory `decisions-are-situational` | replace by one human line: "a person's record of why; it binds no agent" |
| :13-15 | a finished ticket's folder is removed | cut | matrix-decisions:29: 4 finished folders remain | the lab skill's matter, not this file's |
| :18-21 | the three departures from the guide | human only | — | 3 lines |

### Modules

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| :27-28 | one module per business capability | widen unit-keeps-one-purpose | W1 | no basis rule cuts modules; all speak of units or files inside a module |
| :28-30 | `user` holds the user's model and id; `identity` imports `user`, never the reverse | project fact -> application/CLAUDE.md | PF-A2 | the order of two modules is the map's |
| :41-44 Rejected | a module per table; the user's model in `identity`; a `user` service that only forwards | widen unit-keeps-one-purpose | W1 (per table); PF-A2 (model place); unit-keeps-one-purpose "a unit that would only forward … is not made" (forwarder) | per-table: **lost today**, a DDD agent proposes it |
| :32-52 Why … Revisit | why a capability, its cost | human only | — | ~8 lines |
| :60-67 table | which module has which subdomain type | project fact -> application/CLAUDE.md | PF-A1 | the classification depend-toward-stability needs |
| :57-58 | the type decides how much modelling a module gets | new rule | N1 `modelling-follows-the-subdomain-type` | verified.md §3 lists it among doc-only requirements (`domain-map.md:11-27`) |
| :78-79 Rejected | one level of modelling for every module | new rule | N1 | **lost today**; owner Q1 |
| :69-85 Why … Revisit | lenses, owner's words, cost | human only | — | ~7 lines; drop the dated quotes |
| :89 | a module sits in its subdomain type's folder | project fact -> application/CLAUDE.md | PF-A1 | |
| :89-90 | direction toward stability is a "review alert" | covered by depend-toward-stability | "stays only with a recorded decision" | "review alert" is cut (DC-C3, merged.md §3 item 7); owner Q2 on "recorded decision" |
| :116-118 Rejected | a hard ban on a supporting/generic module importing a core one | covered by depend-toward-stability | its Applicability: an edge kept with a recorded decision | |
| :118-119 Rejected | a lint ban on the direction | project fact -> .claude/CLAUDE.md | PF-R1 | |
| :119-121 Rejected | the type in the specifier; `apps/` split by type | project fact -> application/CLAUDE.md | PF-A1 ("its specifier names no type"); apps half human | |
| :94-115 Why, Sources | guide quotes | human only | — | 4 lines of why; 18 lines of quotes become 2 links |
| :137-138 | use cases in `application/use-cases/<module>/`, made by the first | project fact -> application/CLAUDE.md | PF-A12 | `application/CLAUDE.md:3` holds half |
| :138-143 | synchronous order over public services; each module commits its own; compensation | covered by ordered-flow-has-one-coordinator | also stated by cross-module-flow-has-one-orchestrator: a duplicate, defect D1 | |
| :140-142 | a module sends an event; any module's handler listens | covered by sync-call-or-event | + fact-sent-after-its-commit, message-names-the-fact | |
| :144-146 | a check another module answers first is no use case | covered by sync-call-or-event | + ordered-flow-has-one-coordinator's Applicability | |
| :147-150 | a one-module order with its sends sits in its `Messager` | covered by module-flow-in-its-own-service | | A3 settled |
| :147-148 | a use case "composes … model rules" | cut | basis-design-structure §4 "Stale sides": the model entry publishes no rule group (`biome.base.json:124`) | |
| :169-171 Rejected | a module's own use cases in `services/`, the spanning ones above | cut | stale since A3 (L1.71, `cffb6c59e8`): a one-module flow *is* the module's service (module-flow-in-its-own-service) | its Why "one home for every flow" reads against the basis |
| :171-176 Rejected | reaction as a command naming listeners; ordered flow as events; one transaction over modules; a use case reading a repository | covered by sync-call-or-event | + message-names-the-fact; ordered-flow-has-one-coordinator ("never a chain of events", "no transaction spans two modules"); one-owner-per-record | all four carried |
| :156-193 Why … Revisit | why, cost, outbox revisit | human only | — | ~10 lines |
| :197 | a use case is a service | covered by service-only-for-what-the-context-gives | + boundary-function-states-its-type | combination: "reads other services when built", "a test stands in" |
| :198-200 | one exported service's method is no use case | covered by transport-stays-in-the-handler | + unit-keeps-one-purpose | |
| :210-220 Rejected | `Effect.fn` with inferred type; `Shape` inferred; services provided per handler group; a use case per endpoint over one read | covered by boundary-function-states-its-type | + service-only-for-what-the-context-gives; unit-closes-over-its-own-dependencies; transport-stays-in-the-handler Applicability (one read then one call) + unit-keeps-one-purpose | all carried |
| :213, :217 | line cites into `HttpRouter.ts:1343-1373`, `HttpApiBuilder.ts:222-232` | cut | matrix-decisions:34 (`serve` now at :1422) | |
| :202-233 Why … Revisit | why a service, its cost | human only | — | ~6 lines |
| :237-238 | each settled failure its own tagged error; exact union | covered by error-type-is-exactly-what-it-raises | + error-channel-holds-what-callers-settle | A21's wrap is in its Applicability |
| :250-256 Rejected | one error over a `reason` union; `ChatErrorOf<R>`; an error per aggregate | covered by error-type-is-exactly-what-it-raises | "flat class, never wrapped"; Applicability: `reason` union only where a caller handles the kinds as one | all carried |
| :241-267 Why … Revisit | tsc as the check; cost | human only | — | ~8 lines |
| :271-273 | the entries: `<module>/index.ts`, `domain/index.ts`, `/queues`, `/testing` | project fact -> application/CLAUDE.md | PF-A3 | pattern: module-publishes-a-small-surface + entry-per-kind-of-reader |
| :273-274 | `domain/`, the API contract, the web take another module only by its model entry | covered by entry-per-kind-of-reader | + dependencies-point-one-way | |
| :274-275 | an export of an entry changes by addition | cut | basis-design-structure "Dropped": tsc refuses a broken reader in one repo; a deployed wire is deployed-contract-renamed-by-migration | |
| :315-316, :332-333 | the entry lists only names a reader takes; grow the entry, never import past it | covered by module-publishes-a-small-surface | | |
| :300-305 Rejected | barrels; the module entry alone; `export *` | covered by module-publishes-a-small-surface | + entry-per-kind-of-reader | carried |
| :305-307 Rejected | a list of allowed module edges in `biome-imports.grit` | project fact -> .claude/CLAUDE.md | PF-R1 | |
| :307-309 Rejected | the model entry as a file (`model.ts`) | human only | — | taste, code shows the folder form |
| :277-333 Why … Revisit | coupling why; Guarded-by repeats architecture.md | human only | — | ~10 lines; drop Guarded-by rows |
| :337-340 | the module's folders (`domain/`, `services/`, `data/`, `queues/`, `adapters/`) | project fact -> application/CLAUDE.md | PF-A4 | `application/CLAUDE.md:25-28` holds part |
| :340 | files reach each other by `#<module>/…` | project fact -> application/CLAUDE.md | PF-A3 | the "never its own entry" half is covered by module-publishes-a-small-surface's Applicability |
| :340-346 | `queues/` holds events (`Schema.TaggedClass` of ids) and their `MessageQueue.Class`; `adapters/` holds services over a client | project fact -> application/CLAUDE.md | PF-A4, PF-A9 | |
| :347-348 | a repository is no port; a service calls `data/` directly | widen no-interface-before-a-second-implementation | W2 | its Subject today is "a service over a client" only |
| :350-355 | the domain imports no kernel; declares its values itself | covered by dependencies-point-one-way | + one-source-per-fact (reader keeps a copy, a test compares) | |
| :358-361 | a handler and a use case call services, never a repository | covered by one-owner-per-record | | |
| :365-366 Rejected | ports in `domain/` with adapters over the data layer | widen no-interface-before-a-second-implementation | W2 | **lost today**: the hexagonal default an agent reaches for |
| :367-373 Rejected | the domain taking the data layer's schemas or values | covered by dependencies-point-one-way | "the domain imports no … data access" | |
| :371-372 Rejected | a leaf package of shared values | widen one-source-per-fact | W3 | **lost today**: one-source-per-fact would *ask* for it (a leaf both may import is one definition) |
| :366-367, :373-376 Rejected | one `#domain/*` alias everywhere; queues in `services/`; `infrastructure/` | project fact -> application/CLAUDE.md | PF-A4 (folder names) | the alias clash is human |
| :350-402 Why … Revisit | why, Guarded-by (12 lines repeating architecture.md) | human only | — | ~8 lines |
| :406-407 | layer folders cut by entry and model | covered by files-sit-with-what-changes-with-them | folder names: PF-A4 | |
| :414-421 Rejected | a setting in `domain/`; services at the root; Facade as a role; a folder per role; files placed by entry; shortest model name | covered by files-sit-with-what-changes-with-them | + dependencies-point-one-way (setting); service-named-by-its-role ("never … `Facade`"); shortest name: human | carried but the last |
| :409-436 Why … Revisit | | human only | — | ~4 lines |

### The API contract in rest-api :438-607

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| :440-452 | `apps/rest-api` layout; the api's folder of one name | project fact -> apps/CLAUDE.md | already `apps/CLAUDE.md:25-28` | |
| :452-455 | the contract takes a module's model entry only; loads no service, table, client | covered by entry-per-kind-of-reader | + dependencies-point-one-way; the path: `apps/CLAUDE.md:25-35` | |
| :455-457 | declared over the domain's schemas | covered by one-source-per-fact | "reusing another definition's schema … is reading the one definition" | |
| :457-458 | an error's status on its class; a listing names the bare class | covered by wire-error-is-a-schema-tagged-error | `httpApiStatus` already `apps/CLAUDE.md:29-30` | |
| :458-460 | a wire shape is `<Model>.json`, `.mapFields`, an `identifier` | covered by stored-record-declared-once | + effect-model-variants; `Api<Model>` already `apps/CLAUDE.md:31-33` | |
| :460-463 | a wire field set by the mapper's static, piped in a lambda as an `Effect.fn` argument | covered by transport-stays-in-the-handler | + operations-grouped-by-meaning, callback-is-a-lambda, effect-function-form | A14 |
| :463-465, :545-547, :564-566 | a field no client sees is `Model.Sensitive`, once; a new shape over the Run carries the cause | covered by stored-record-declared-once | + effect-model-variants, failed-record-keeps-its-text ("every shape served to a client omits it") | |
| :465-468 | snapshot; the web reads it by path; client checked in; web takes only `packages` | project fact -> apps/CLAUDE.md | already `apps/CLAUDE.md:21-24` | |
| :551-553 | a missing or misspelt `httpApiStatus` serves `500`; only a handler test stops it | project fact -> apps/CLAUDE.md | PF-P1 | a gotcha tsc passes |
| :553-556 | a group needing a user goes before `.middleware(IdentityMiddleware)` | project fact -> apps/CLAUDE.md | PF-P2 | |
| :504-513, :520-523 Rejected | twins in an effect-only contract; status per listing; status only for HTTP errors; a constant per error; a `pick` or omit-by-name of wire fields; `buildApi<Model>`; a getter on the model | covered by one-source-per-fact | + wire-error-is-a-schema-tagged-error; one-concept-one-form; stored-record-declared-once; transport-stays-in-the-handler ("mapped only where it differs"); model-rules-beside-the-model | all carried |
| :524-526 Rejected | the cause in the worker's log alone | covered by failed-record-keeps-its-text | | |
| :499-503, :526-531 Rejected | contract in the api; a group in `adapters/`; in `application/`; one folder; middleware layers in the definitions' files; the web importing `Api` | project fact -> apps/CLAUDE.md | already `apps/CLAUDE.md:18-35`; the middleware layer file is effect-core §3's fact | |
| :531-534 Rejected | module entries with a ban by name | covered by module-publishes-a-small-surface | + entry-per-kind-of-reader | |
| :513-519 Rejected | a client generated at build; a vitest snapshot; api tests on the generated client; snapshot below apps; `OpenApi.Identifier` per endpoint | human only | — | taste or tooling; code holds them |
| :470-607 Why … Revisit | why, cost gotchas, revisit | human only | — | 171 → ~35 lines |
| :611-613 | a failed Run keeps only the full text of its cause | covered by failed-record-keeps-its-text | | |
| :618-619 Rejected | a `reason` tag beside the text | widen failed-record-keeps-its-text | W8 | **lost today**: design-roles dropped SQ6 onto `contract-states-exactly-what-crosses-it`, which no basis holds (defect D2) |
| :615-626 Why … Revisit | | human only | — | ~4 lines |
| :630-631 | one writer per table, through the owner's entry | covered by one-owner-per-record | | |
| :631-632 | any module reads any record | covered by one-owner-per-record | its Applicability: "reads are open" | |
| :632-634 | a rule another module owns is called, never copied | covered by one-source-per-fact | + module-publishes-a-small-surface (derived) | |
| :643 Rejected | repositories open to every module for writes | covered by one-owner-per-record | | |
| :636-654 Why … Revisit | | human only | — | ~5 lines |

### Composition, roles, rules, models

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| :658-662 | one purpose; edit to fix or extend it; else wrap or compose | covered by unit-keeps-one-purpose | + wrap-or-compose-by-who-needs-it | |
| :662 | a use case holds only its flow | covered by ordered-flow-has-one-coordinator | | |
| :663 | "Minimal means less code inside each unit" | cut | A10: memory `minimal-means-simple-not-short` (2026-11-23); basis minimal-inside-each-unit "plainest body" | |
| :663 | no dead code, never fewer units | covered by minimal-inside-each-unit | | |
| :691-692 | whether a change extends a purpose is judgement; the owner settles | covered by minimal-inside-each-unit | "proposes it to the code's owner" | |
| :694-697 | a wrap of a composed-over service goes under the holder's open layer | covered by wrap-or-compose-by-who-needs-it | + unit-closes-over-its-own-dependencies ("a unit every host must take wrapped has the wrap as its only closed construction") | combination of two |
| :697-698 | a rule one flow applies is piped there; every reader: a service named for it | covered by wrap-or-compose-by-who-needs-it | | |
| :682-684 Rejected | a fold for its line count or one caller; one service per model | covered by minimal-inside-each-unit | + unit-keeps-one-purpose | |
| :684-685 Rejected | "a flag or an option added for one caller" | cut | history §3C row 1 (`33b1222d0f`, owner's `{ orderBy }`); basis variation-is-a-value takes an option | a flag that switches purposes stays refused by variation-is-a-value |
| :686-689 Rejected | every dependency left open; roots repeat the graph | covered by unit-closes-over-its-own-dependencies | | |
| :666-712 Why … Revisit | SRP/OCP why; Gamma's price | human only | — | ~8 lines |
| :716-718 | `[<Actor>]<Model>[<Aspect>]<Role>`, closed list, first yes | covered by service-named-by-its-role | + name-carries-its-role | |
| :722-723 | a new role is a row and its verbs, in the commit of its unit | covered by service-named-by-its-role | "adds a row with its verbs before it is used" | |
| :723-726 | a creating check sits in its Aggregator, read inside the transaction | covered by flow-commits-whole-or-writes-nothing | A1: an aggregate's check inside; an owner-wide count before, overshoot accepted | text to align to A1 |
| :727-729 | one `<Actor><Root>Controller`; children are its methods | covered by one-entry-unit-per-actor-and-aggregate | | |
| :753-755 | the controller runs another module's check and an ask | cut | A2 (`d256b1ee58` L5.1); `chat.handler.ts:57-61` | |
| :721-722 | Store against Database and Bucket | human only | — | glossary words |
| :744-751 Rejected | `<Model>Service`, `<Verb><Model>Service`; a child's controller; a Limiter for own records; `Dispatcher`/`Asker` | covered by service-named-by-its-role | + one-entry-unit-per-actor-and-aggregate ("never a service per child"); the Limiter row "another module, or several services"; the `Messager` row | carried; the Limiter's stated reason is stale (A1) |
| :745 Rejected | a lint of the role suffix | project fact -> .claude/CLAUDE.md | PF-R1 | |
| :746 Rejected | `Guard` as a role | human only | — | glossary; the closed list already lacks it |
| :731-763 Why … Revisit | owner's names, GRASP, cost | human only | — | ~6 lines |
| :767-770 | a rule is a pure static of its model's group by kind, typed over its fields | covered by model-rules-beside-the-model | + business-rule-is-pure, operations-grouped-by-meaning | |
| :768-770 | a service reads, calls, writes; the Store holds none | covered by business-rule-is-pure | | |
| :771-773 | every exported non-service function, in any folder, is a static | covered by operations-grouped-by-meaning | the absolute "any folder" is cut: A6 (8 `record*` fakes, 4 templates) | |
| :787-796 Rejected | inline in the service; body on the class; members/getters; plain functions in the model's file; typed over the class; a `.policy` suffix | covered by model-rules-beside-the-model | + business-rule-is-pure, step-used-once-stays-in-its-flow (a model's rule leaves the flow), operations-grouped-by-meaning, name-carries-its-role ("no suffix is made for one file") | all carried |
| :797-800 | `noStaticOnlyClass` override; statics ordered | human only | — | lint and TS2729 print it (line-earns-its-place) |
| :775-812 Why … Revisit | | human only | — | ~6 lines |
| :816-819 | `<model>.util.ts` holds the id and domain-free steps; imports no model | project fact -> application/CLAUDE.md | PF-A5 | code mixed (matrix: `isBlank` redone inline) |
| :829-834 Rejected | `*.lib.ts`; utils in `packages/` from the start; `utils.ts`; a util per value; `<model>.id.ts`; a rename of a built-in | covered by name-carries-its-role | + domain-lives-in-modules (shared only when several share); one-concept-one-form, effect-module-for-the-shape (rename) | carried |
| :821-846 Why … Revisit | | human only | — | ~5 lines |
| :850-851 | a `Model.Class` over one field list | covered by stored-record-declared-once | + effect-model-variants | |
| :851-852 | rows coded through `RowCodec`'s statics | covered by storage-crossed-in-one-place | name: PF-A6 | |
| :853-860 | `makeUpdate` renews `updatedAt` by marker; a write sends what it changes | covered by update-writes-only-what-it-changes | renewal: PF-A6 | |
| :892-896 | no test fixes an id; two times may differ | covered by test-verdict-is-determined | + effect-model-variants ("no rule compares a new record's two times") | |
| :896-898 | `Model` is unstable | covered by library-facts-from-the-pinned-version | + effect-model-variants Applicability | |
| :902-903 | a record as read writes every column, safe under a rival's where | covered by update-writes-only-what-it-changes | its Applicability | |
| :872-882 Rejected | own `VariantSchema` variants; plain `Schema.Class`; ids from a generator in each service; a codec per call; codec statics on each model | covered by effect-model-variants | + storage-crossed-in-one-place | carried |
| :887-891 Rejected | `makeUpdateWith` by name; a static per step; the omit in the Run alone | human only | — | inside `RowCodec`; its test pins it |
| :862-923 Why … Revisit | | human only | — | ~8 lines |

### A Run's guarded moves :925-1020 (and :1847-1899)

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| :927-930 | moves are pure transitions named for the move | covered by status-move-is-a-checked-transition | + verb-marks-the-kind-of-work (a domain act's own verb) | |
| :931-934 | written through `update(from, to)` under `from`'s id and status | covered by method-applies-its-own-rules | + concurrent-rule-is-a-guard-in-the-write; the call form: PF-A8 | |
| :934, :947-949 | a missed guard dies; a refused move dies (a bug) | covered by write-names-its-rows | + status-move-is-a-checked-transition | |
| :935 | `RunMove.fail` keeps the full text | covered by failed-record-keeps-its-text | | |
| :936-940 | a start refuses a started Run and fails it | covered by started-work-always-ends | "work that a dead handling left started is ended by the next handling" + business-rule-is-pure | |
| :940-943 | the api fails the Run it stored, by that Run, under `queued`; a settled one dies | widen started-work-always-ends | W6 | the defect half is covered by concurrent-rule-is-a-guard-in-the-write ("never caught") |
| :944-947, :1849-1852 | the start is one uninterruptible step; the tail fails exactly the Run it wrote, interrupt included | widen started-work-always-ends | W6 + W7 (effect-commit-to-send-uninterruptible) | worth A |
| :974-979, :982-984 Rejected | each caller writing the guard; the tail failing the message's active Run; the start plain or inside the region; the api failing by the message | widen started-work-always-ends | W6, W7; the caller's guard: covered by method-applies-its-own-rules | **lost today**: a recorded bug (a retry's Run failed) |
| :980-981 Rejected | `RunStartedError` failing no Run | covered by started-work-always-ends | | |
| :981-982 Rejected | moves as `RunStore` methods | covered by business-rule-is-pure | "the unit that owns the records holds no rule" | |
| :984-990 Rejected | a refused send returning the Run as created; the check in the handler; the check folded into `start`; the refusal typed; a `reason` per read | covered by concurrent-rule-is-a-guard-in-the-write | + transport-stays-in-the-handler; business-rule-is-pure (one condition each); status-move-is-a-checked-transition + error-channel-holds-what-callers-settle; not-found-is-a-value-below-its-reader | carried |
| :996-1000 | two Runs a caller could mismatch; `update`'s form departs from `update(to, where)` | project fact -> application/CLAUDE.md | PF-A8 | |
| :1853-1855 | `ChatMessager.ask` and `retry` run whole, uninterruptible | covered by effect-commit-to-send-uninterruptible | | |
| :1855-1857 | the loser of two deliveries dies on its guarded write | covered by concurrent-rule-is-a-guard-in-the-write | + delivery-is-safe-to-repeat | |
| :1876-1878 Rejected | the event carrying the Run's id | covered by name-and-body-say-one-thing | the method's name and its parameter disagree | weak; the delivery half is covered by delivery-is-safe-to-repeat |
| :952-1020, :1866-1899 | why, cost, guarded-by of both sections | human only | — | merge :1847 into :925 (matrix); ~15 lines together |

### The kernel and the data

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| :1026-1029 | one kernel workspace, an entry per part, no service rule; `packages` knows no app | covered by domain-lives-in-modules | layout already `kernel/CLAUDE.md:3-12`, `packages/CLAUDE.md:3-5` | |
| :1037-1043 Rejected | a package per part; resources and `ResourceName` in the kernel; an app entry re-exporting modules for `runtime` | covered by module-publishes-a-small-surface | (re-export); resources: already `runtime/CLAUDE.md:15`; package per part: human | |
| :1031-1055 Why … Revisit | | human only | — | ~4 lines |
| :1059-1064 | `LlmClient` layers: the key read by its construction, a variant taking it | covered by setting-read-by-who-knows-it | names: PF-K6 | |
| :1063-1068 | `LlmUsageMeter` generic base each module extends | covered by no-interface-before-a-second-implementation | its Applicability (a generic base under its own key); PF-K6 | |
| :1068-1074 | `LlmCall` parts and the preset `ask` | covered by policy-is-parts-and-a-preset | place: already `kernel/CLAUDE.md:20-22` | |
| :1075-1081 | one `ChatAssistant`, a method per output | project fact -> application/CLAUDE.md | PF-A11 | a reviewer applying unit-keeps-one-purpose would split it |
| :1081-1083 | prompts on `ChatAssistantPrompt` (TS2506) | human only | — | tsc prints it |
| :1083-1088 | the domain keeps what the assistant takes and returns; no port | covered by no-interface-before-a-second-implementation | + port-speaks-the-domain | |
| :1106-1107 Rejected | an assistant per output | project fact -> application/CLAUDE.md | PF-A11 | **lost today** without the line |
| :1107-1110 Rejected | one `Assistant` port; a base class for retries; the assistant closing the client | covered by no-interface-before-a-second-implementation | + policy-is-parts-and-a-preset; unit-closes-over-its-own-dependencies (a client stays open) | |
| :1116-1118 Rejected | `mapError` per method; a `packages/` workspace for the policy | covered by policy-is-parts-and-a-preset | place: `kernel/CLAUDE.md:20-22` | |
| :1110-1116 Rejected | a kernel builder taking a purpose; the module's own errors given to `ask` | human only | — | |
| :1090-1145 Why … Revisit | | human only | — | ~8 lines |
| :1149-1151 | `kernel/data` holds every table, one client, the bucket's objects | project fact -> kernel/CLAUDE.md | PF-K1 | part already `kernel/CLAUDE.md:3-6,27-30` |
| :1151 | tables in `public` with foreign keys across modules | project fact -> kernel/CLAUDE.md | PF-K1 | no basis rule; a departure from the guide |
| :1161-1162 Rejected | a schema and a typed Drizzle per module | project fact -> kernel/CLAUDE.md | PF-K1 | **lost today**: the guide's own advice, which an agent will cite |
| :1162-1163 Rejected | tables, repositories and models together in the kernel | covered by domain-lives-in-modules | | |
| :1154-1172 Why … Revisit | | human only | — | ~5 lines |
| :1176-1178 | `<Name>Entity`, `<Name>Repository`, `.table.ts`, `.entity.ts` | project fact -> kernel/CLAUDE.md | PF-K2 | code mixed (matrix: sweep #24, #38, #40) |
| :1178-1179 | an entity is the one shape every read returns, nesting its Run | covered by repository-question-is-a-where | | |
| :1179-1185 | a model is the codec of its row; no mapper per model | covered by storage-crossed-in-one-place | + stored-record-declared-once | |
| :1192-1197 Rejected | a flat entity beside; two repositories composed; `<Model>FromEntity`; a codec-pair mapper | covered by repository-question-is-a-where | + storage-crossed-in-one-place | |
| :1187-1208 Why … Revisit | | human only | — | ~4 lines |
| :1212-1214 | the table keeps its checks; the model its own; the service holds them in step | covered by invariant-held-by-the-database | + dependencies-point-one-way + one-source-per-fact; widen W4 for its Subject | |
| :1229-1231 | the model may add to a check, never accept less | covered by invariant-held-by-the-database | "a check no stricter than the model's" | |
| :1236-1237 | the active statuses compared by a test | covered by one-source-per-fact | its Applicability (copy compared with source) | |
| :1225-1226 Rejected | the checks dropped, the rule only in modules | widen invariant-held-by-the-database | W4 | **lost today**: its Subject covers only concurrent writers |
| :1226-1227 Rejected | the model importing the table's value | covered by dependencies-point-one-way | | |
| :1227-1228 Rejected | a leaf package of values | widen one-source-per-fact | W3 | **lost today** |
| :1216-1242 Why … Revisit | | human only | — | ~5 lines |
| :1246-1248 | a guard in the write; a missed row dies; no lock | covered by concurrent-rule-is-a-guard-in-the-write | + write-names-its-rows | |
| :1254-1255 Rejected | a `FOR UPDATE` read before the check | widen concurrent-rule-is-a-guard-in-the-write | W5 | **lost today**: "never a lock held in the process" does not name a row lock |
| :1256-1257 | a loser gets `500`, not a typed refusal | covered by concurrent-rule-is-a-guard-in-the-write | Applicability: a typed answer only when asked | |
| :1250-1262 Why … Revisit | | human only | — | ~3 lines |
| :1266-1268, :1272-1275 | only `Transaction.run`; a run in a run is a savepoint | project fact -> application/CLAUDE.md | PF-A7 | write-opens-no-transaction says "the one way the codebase opens" |
| :1268-1270 | a repository method is one statement; the service commits the rows | covered by write-opens-no-transaction | | |
| :1282-1284 Rejected | a repository opening its own transaction | covered by write-opens-no-transaction | | |
| :1272-1299 Why … Revisit | | human only | — | ~4 lines |
| :1303-1306 | Drizzle's filter, key required; a service's where of model values; one encoder | covered by drizzle-where-is-its-filter | + service-where-is-model-values, storage-crossed-in-one-place; helpers PF-K3 | `Keyed` 7 : `SetRequired` 2 (matrix) |
| :1312-1313 Rejected | an encoder of our own building SQL | covered by drizzle-where-is-its-filter | "no other code builds SQL from a where" | |
| :1315-1316 | a record handed whole makes every field a condition | covered by service-where-is-model-values | | |
| :1308-1321 Why … Revisit | | human only | — | ~3 lines |
| :1325-1328 | the chat's state derived from its nested newest Run; other implied values are columns | covered by implied-value-is-stored | + its Applicability | |
| :1339-1340 Rejected | a `chats.status` column | covered by implied-value-is-stored | its Applicability | |
| :1330-1347 Why … Revisit | | human only | — | ~3 lines |
| :1351-1358 | clients from the context; `<App>App.layer` leaves open what the host knows; process and Lambda close it | covered by unit-closes-over-its-own-dependencies | + setting-read-by-who-knows-it, alchemy-stack-value-not-read-at-plan; already `apps/CLAUDE.md:8-13` | |
| :1368-1370 Rejected | the stack binding each Lambda's env; an init under `runtimeOnly` | covered by alchemy-stack-value-not-read-at-plan | | |
| :1363-1379 Why … Revisit | | human only | — | ~4 lines |
| :1383-1389 | a client's class holds each host's layer; resources are arguments | covered by layers-are-statics-of-their-service | + effect-layer-names; already `runtime/CLAUDE.md:15-17` | |
| :1391-1401 | Alchemy below `runtime/` only by a file's subpath, in a client's static | project fact -> kernel/CLAUDE.md | already `kernel/CLAUDE.md:14-16`, `packages/CLAUDE.md:9-13`, `apps/CLAUDE.md:12-13` | |
| :1409-1411 Rejected | mirrored classes; `layerLambda` on the app's class | covered by layers-are-statics-of-their-service | the app half already `apps/CLAUDE.md:12-13` | |
| :1412-1413 Rejected | Bun's server inside `layerProcess`: statics bundle whole | project fact -> apps/CLAUDE.md | PF-P3 | a gotcha no check prints |
| :1413-1416 Rejected | layers on the resource classes; both hosts' layers in `runtime/` | human only | — | |
| :1403-1429 Why … Revisit | | human only | — | ~4 lines |
| :1433-1437 | one stack; apps by the stage's shape; the modes | project fact -> runtime/CLAUDE.md | PF-T1 | the modes are in `.claude/CLAUDE.md:15` |
| :1448-1451 Rejected | Lambdas as the one dev shape; a stack file per mode; two stacks | project fact -> runtime/CLAUDE.md | PF-T1 | |
| :1439-1461 Why … Revisit | reload figures | human only | — | ~4 lines |
| :1465-1468 | `.alchemy/app.env`, `bun --env-file`, `AppEnvKey` | project fact -> kernel/CLAUDE.md | PF-K5 | the principle: alchemy-stack-value-not-read-at-plan ("what the stack hands it (an env file)") |
| :1477-1482 Rejected | Alchemy's state file; `state read --reveal`; SSM | human only | — | |
| :1470-1496 Why … Revisit | | human only | — | ~5 lines |
| :1500-1504 | the master password from `Alchemy.Random`, read via `RDS.Connect` | project fact -> runtime/CLAUDE.md | PF-T2 | |
| :1509-1511 Rejected | RDS's managed secret; the URL in each Lambda's env | project fact -> runtime/CLAUDE.md | PF-T2 | **lost today**: RDS-managed secret is the common practice an agent proposes |
| :1506-1518 Why … Revisit | | human only | — | ~3 lines |
| :1522-1525 | one file entity with its signed URL; only `download` reads bytes | covered by repository-question-is-a-where | its Applicability | |
| :1525-1526 | the bucket's name is the caller's argument | covered by setting-read-by-who-knows-it | | |
| :1526-1529 | the file core kept unwired on purpose | project fact -> kernel/CLAUDE.md | PF-K4 | minimal-inside-each-unit spares "published on purpose" only if the purpose is stated |
| :1535-1540 Rejected | a bucket port in `chat`; the name in the data layer; a verb per URL; removing the core; a bucket for an undesigned feature | covered by domain-lives-in-modules | + no-interface-before-a-second-implementation; setting-read-by-who-knows-it; repository-question-is-a-where; removal: PF-K4; the bucket: human | |
| :1541-1543 | the bucket joins no transaction: bytes before the row, deleted after | covered by flow-commits-whole-or-writes-nothing | its Applicability | |
| :1532-1550 Why … Revisit | | human only | — | ~3 lines |

### Events and queues

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| :1554-1557 | a message is an event; no table holds it; the work keeps its record | covered by fact-sent-after-its-commit | + record-written-by-its-producer; "no outbox": PF-A9 | |
| :1557-1558, :1565-1567 | named as its fact `<Object><PastVerb>`; tag, queue, handler take it; a listener named for its work | covered by message-names-the-fact | + name-carries-its-role (A8) | |
| :1558-1563 | one message, one queue; a `TaggedClass` of ids; the queue's class | project fact -> application/CLAUDE.md | PF-A4, PF-A9 | |
| :1563-1565 | the `Messager` sends after its commit | covered by fact-sent-after-its-commit | | |
| :1567-1569 | a refused send fails the record where the work must not be lost, else logged | covered by started-work-always-ends | + its Applicability (a message no one waits on) | |
| :1570-1577 | handlers in `apps/queues/<module>/`; one `AppQueues` chain | project fact -> apps/CLAUDE.md | already `apps/CLAUDE.md:4-6` | |
| :1577-1581 | a handler fails with `never`; a dead record in `batchItemFailures` | covered by effect-delivery-tail-ends-by-tag | + error-type-is-exactly-what-it-raises (a unit no caller answers declares none) | |
| :1610-1612 Rejected | commands beside events | project fact -> application/CLAUDE.md | PF-A9 | message-names-the-fact's Applicability admits commands, so the project's choice is a fact |
| :1612-1614 Rejected | a table of messages (an outbox) | covered by fact-sent-after-its-commit | "until a project adopts an outbox"; PF-A9 says it has not | |
| :1614-1618 Rejected | the send inside the transaction; a retry by age; a sweep | covered by fact-sent-after-its-commit | its Requirement names all three | |
| :1619-1622 Rejected | the user's text in the event | project fact -> application/CLAUDE.md | PF-A9 ("ids only") | **lost today**: no basis rule says thin events |
| :1622-1623 Rejected | a dead handler's record acknowledged | covered by effect-delivery-tail-ends-by-tag | "a defect returns the message to the queue" | |
| :1623-1625 Rejected | one queue per module, `_tag` union | project fact -> application/CLAUDE.md | PF-A9 ("one queue each") | |
| :1618-1619, :1625-1628 Rejected | retries with a delay; `QUEUE_URLS` as JSON; handlers keyed by a tag string | human only | — | code and types hold them |
| :1636-1639 | a renamed queue or event strands its messages | covered by deployed-contract-renamed-by-migration | | |
| :1645-1646 | a handler is safe to run twice | covered by delivery-is-safe-to-repeat | | |
| :1583-1665 Why … Revisit | | human only | — | 115 → ~20 lines |
| :1669-1677 | the queue class form; `AppQueues` lists every queue | project fact -> apps/CLAUDE.md | already `apps/CLAUDE.md:4-6` | |
| :1700-1708 | the precedents' mechanisms copied | covered by new-abstraction-copies-its-precedent | | |
| :1709-1711 | URLs decoded once at the entry; no queue read by a string | covered by invariant-lives-in-the-schema | "enters through that decode once, at the entry" | |
| :1711-1714 | an SQS queue and its DLQ declared by one template | project fact -> runtime/CLAUDE.md | PF-T3 | Alchemy keeps a logical id's first props silently |
| :1723-1731 Rejected | groups dispatching by name; a sender keyed by name; listeners merged by hand; listener layers keyed by name | human only | — | the types of `Queues` refuse them; no basis rule states "no lookup by key" |
| :1725-1726 Rejected | the queue's resource on its class | project fact -> runtime/CLAUDE.md | already `runtime/CLAUDE.md:15` | |
| :1731-1734 Rejected | `Effect.provide` of the Lambda's leaves around `consume` | covered by disposable-resource-in-the-scope-that-closes-it | | |
| :1736-1740 | casts each a `WORKAROUND(no issue)` | covered by workaround-is-labelled | | |
| :1716-1750 Why … Revisit | 44-line statement narrates the API | human only | — | ~8 lines |
| :1754-1756 | split at the queue: the api's `Messager` stores and sends; the worker's own services work | project fact -> application/CLAUDE.md | PF-A10 | the pattern: module-flow-in-its-own-service |
| :1757-1759 | the last grouping, named for its role | covered by service-named-by-its-role | | |
| :1759-1764 | a handler named for its event or its shared work | covered by name-carries-its-role | + name-and-body-say-one-thing (A8) | |
| :1774-1778 | the reply: start, model calls with no transaction, one short transaction | covered by flow-commits-whole-or-writes-nothing | its Applicability (no outside call inside) + started-work-always-ends | |
| :1778-1781 | the service reports typed and logs nothing; the handler's one tail logs each end | covered by failures-handled-once-in-a-tail | + log-recover-annotate-apart, transport-stays-in-the-handler, effect-delivery-tail-ends-by-tag | |
| :1781-1782 | a service takes what its process provides in its `make` | covered by unit-closes-over-its-own-dependencies | | |
| :1806-1820 Rejected | the reply in the handler; a use case per event; one worker service for both; methods requiring the assistant; one transaction across model calls | covered by transport-stays-in-the-handler | + unit-keeps-one-purpose; unit-closes-over-its-own-dependencies; flow-commits-whole-or-writes-nothing | carried |
| :1809-1811 Rejected | one service sending and doing the work | project fact -> application/CLAUDE.md | PF-A10 | |
| :1827-1830 | a nested service's sends go out before the caller's commit | widen fact-sent-after-its-commit | W9 | roadmap Later holds the code's case |
| :1784-1845 Why … Revisit | | human only | — | ~10 lines |

### Guards, tests and the workflow

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| :1905-1907 | a new architecture constraint is a rule line, never a new Biome/GritQL guard | project fact -> .claude/CLAUDE.md | PF-R1 | also memory `architecture-rules-not-biome`, `no-guards-for-unseen-harm`: one home |
| :1907-1910 | an existing guard extends to a new folder and keeps working when files move | project fact -> .claude/CLAUDE.md | PF-R1 | |
| :1910-1918 | which guard holds what | human only | — | architecture.md › Boundary guards; a change to one: check-change-seen-failing |
| :1929 Rejected | a module-graph test | project fact -> .claude/CLAUDE.md | PF-R1 | |
| :1929-1933 Rejected | dependency-cruiser; a list per part; a `tsconfig` per part | human only | — | |
| :1922-1951 Why … Revisit | Grit path misreads | human only | — | ~6 lines |
| :1955-1957 | own part by `#…`, never relative | human only | — | `biome-imports.grit:146` prints the fix (line-earns-its-place) |
| :1956-1957 | another part only through its entry, even in one workspace | covered by module-publishes-a-small-surface | | |
| :1957-1962 | the specifier forms | human only | — | code 219/0 and lint teach it |
| :1974-1987 Rejected | relative paths in a layer; `paths` aliases; a subpath per topic; a package per client; a `tsconfig` per module | covered by module-publishes-a-small-surface | (subpath per topic); the rest human | |
| :1965-2003 Why … Revisit | | human only | — | ~4 lines |
| :2007-2013 | apps never import each other; the contracts' exception | project fact -> apps/CLAUDE.md | already `apps/CLAUDE.md:18-20`; dependencies-point-one-way | |
| :2021-2025 Rejected | a shared helper in one app; the app's queues in `application/` | project fact -> apps/CLAUDE.md | already "Shared code moves down" | |
| :2015-2038 Why … Revisit | | human only | — | ~3 lines |
| :2042-2047 | scripts as one CLI; imports; lazy `import()` | project fact -> scripts/CLAUDE.md | already `scripts/CLAUDE.md:1-20` | |
| :2058-2062 Rejected | kernel; `.misc/`; `runtime`; `runMain` per file; a Biome override; a static module import | project fact -> scripts/CLAUDE.md | already `scripts/CLAUDE.md:3-20` | |
| :2050-2074 Why … Revisit | | human only | — | ~4 lines |
| :2078-2080 | `__tests__/`, `__e2e__/`, a module's `__e2e__/data/`, `apps/e2e` | project fact -> .claude/CLAUDE.md | PF-R2 | |
| :2080-2083 | support with its part; a service's double is its `layerTest` | covered by test-support-lives-with-its-users | + effect-layer-names | |
| :2094-2100 Rejected | folders at the top; all support in `packages/testing`; use cases' e2e on Postgres; e2e per app; suites on Postgres; memory repositories | covered by backend-behaviour-proven-on-the-backend | + test-support-lives-with-its-users; unit-test-doubles-only-its-boundaries; double-is-the-plainest-for-its-job; e2e per app: apps never import each other | carried |
| :2086-2113 Why … Revisit | | human only | — | ~4 lines |
| :2117-2119 | no contract suite for leaf doubles | covered by test-checks-a-requirement | "never … what the test support guarantees" | |
| :2126-2127 Rejected | one suite per leaf on double and real layer | covered by test-checks-a-requirement | | |
| :2121-2135 Why … Revisit | the `recordMessages` drift | human only | — | ~3 lines; the drift is a Later line |
| :2139-2141 | a double by the first yes | covered by double-is-the-plainest-for-its-job | | |
| :2158-2162 Rejected | a double per test; a memory database; `vi.fn` | covered by double-is-the-plainest-for-its-job | + effect-double-is-a-layer | |
| :2143-2171 Why … Revisit | 11 lines of book sources | human only | — | ~4 lines |
| :2175-2176 | a rule tested once at its lowest seam | covered by rule-tested-once-at-its-lowest-unit | | |
| :2186-2189 Rejected | a test at each layer; every rule through the api | covered by rule-tested-once-at-its-lowest-unit | | |
| :2193-2194 | the Intent pass names each assertion a branch widens or deletes | process | lab skill / reviewer (lab-team-harness) | |
| :2178-2198 Why … Revisit | | human only | — | ~3 lines |
| :2202-2203 | an instruction names a pattern, never a source file | covered by rule-is-one-trait | + one-home-per-fact | for a rule; a `CLAUDE.md` names project facts by pattern too |
| :2211-2212 Rejected | a check with prefixes; an allowlist | human only | — | |
| :2205-2221 Why … Revisit | doc-lint `source-path` | human only | — | ~3 lines |
| :2225-2229 | six questions head the naming rules; another line is a defect | cut | owner's [D] One tie-break (lab.md:187-189, B1); basis two-rules-pull-apart; roles basis drops NB0 | |
| :2239-2241 Rejected | the questions as a peer; the sources in the rule | covered by two-rules-pull-apart | + line-earns-its-place | |
| :2251-2253 | line limits; a rule over its limit splits | covered by instruction-file-within-its-limit | | |
| :2251-2252 | the numbers live only in the line `make doc-lint` parses | process | L2 (rules for rules): `markdownlint-cli2.mjs:21-28` throws if reworded | |
| :2263-2266 Rejected | numbers in the lint's config; soft limits; cut a rule to its limit | covered by instruction-file-within-its-limit | | |
| :2255-2277 Why … Revisit | | human only | — | ~3 lines |
| :2281-2282 | a step lands as one commit; later commits one author each | covered by commit-is-one-whole-change | + commit-has-one-author | |
| :2289-2291 | the round id and source in the subject | process | lab skill › Rounds | |
| :2296-2301 Rejected | `FIX` in brackets; the fixed hash in a body; a review of an uncommitted step | process | lab skill (lab-team-harness) | |
| :2298-2301 Rejected | a commit per ~100 lines; edits folded into another author's commit | covered by commit-is-one-whole-change | + commit-has-one-author | |
| :2302-2303 | a step past ~400 lines splits | process | implementer / lab skill (A22) | |
| :2284-2312 Why … Revisit | owner quotes | human only | — | ~4 lines |
| :2316-2322 | every change of substance through `/lab`; the build loop; the Shape with neighbours | process | lab skill; `.claude/CLAUDE.md:30-34` | lab-team-harness |
| :2324-2348 | five-phase history; "four reviewers"; `/ticket-*` | cut | matrix-decisions:79 (stale, history) | |
| :2331-2337 Rejected | two cycles; plans in stages; a verification phase; Design on request | process | lab-team-harness | listed, not designed |
| :2349-2354 | the Shape trial's four counts | process | lab skill; sdd.md:56 links it | |
| :2358-2362 | a toolkit change lands on `make check`; replays on the owner's word | covered by commit-is-one-whole-change | + costly-run-on-the-owners-word | |
| :2356-2379 whole section | | cut | matrix-decisions:80 (delete, worth D); basis-workflow derives it | |

---

## 2. The rejected alternatives an agent would propose again

A rejected alternative is the code an agent writes when it does not know the decision. Under the
owner's word nobody reads `decisions.md` to stop it, so a rejection survives only where a basis
rule's Requirement or Applicability refuses the same code, or a `CLAUDE.md` line names it.

**Carried by the basis (no change):** every "Rejected" row above marked `covered`. The bulk are
carried by four rules: one-source-per-fact, stored-record-declared-once, unit-keeps-one-purpose
and fact-sent-after-its-commit, whose Requirement names the very alternatives (a send inside the
transaction, a retry, a sweep by age).

**Lost today, 17, and what carries each after this proposal:**

| # | Rejected alternative (decisions.md) | Why an agent proposes it | Carried by |
|---|---|---|---|
| 1 | a module per table (:41) | the anemic-module default | W1 |
| 2 | one level of modelling for every module (:78) | no rule ties structure to a type | N1 (or a fact line, Q1) |
| 3 | ports in `domain/` with adapters over the repositories (:365) | hexagonal habit | W2 |
| 4 | a leaf package of values the table and the model share (:371, :1227) | one-source-per-fact asks for it | W3 |
| 5 | the table's checks dropped, the rule in the modules only (:1225) | "one definition" again | W4 |
| 6 | a `SELECT … FOR UPDATE` read before the check (:1254) | the textbook lock | W5 |
| 7 | the tail or the api failing the request's active record, read again (:974-984) | a recorded bug | W6 |
| 8 | the start outside one uninterruptible step with its tail (:978-979, :1871) | the plain Effect form | W7 |
| 9 | a `reason` tag beside a failure's text (:618) | "structured errors" | W8 |
| 10 | a send right after a nested service's own commit (:1827) | the commit looks done | W9 |
| 11 | a Postgres schema and a typed Drizzle per module (:1161) | the guide's own advice | PF-K1 |
| 12 | command messages beside events (:1610); a queue per module (:1623); the user's text in the event (:1619) | the common messaging forms | PF-A9 |
| 13 | an assistant per output (:1106) | unit-keeps-one-purpose read alone | PF-A11 |
| 14 | the file core removed as dead code (:1539) | minimal-inside-each-unit read alone | PF-K4 |
| 15 | RDS's managed secret; the URL in a Lambda's env (:1509) | the AWS default | PF-T2 |
| 16 | a lint of role suffixes, a module-edge list, a module-graph test (:745, :305, :1929) | a guard feels safer | PF-R1 |
| 17 | a host-only import (Bun's server) in an app class's static (:1412) | bundling is invisible | PF-P3 |

**Rejections that are now wrong and must not be carried** (fate `cut`): a module's own use cases in
`services/` (:169, stale since A3); "a flag or an option added for one caller" (:684, reversed by
the owner's `{ orderBy }`, history §3C row 1); the Limiter rejection's reason (:748, stale since A1,
kept only as corrected human text).

### The project-fact lines, as they would stand

Root `.claude/CLAUDE.md` (40 of 40 lines today; PF-R1 replaces the line "Asked to change a module
boundary … read that decision first", which the owner's word retires):
- **PF-R1:** "A new architecture constraint is a rule line held by review, never a new Biome or
  GritQL guard nor a test of the module graph; an existing guard extends to a new folder of its
  kind and keeps working when files move."
- **PF-R2:** "Unit tests sit in a workspace's `__tests__/`, mirroring the source; e2e in
  `__e2e__/` (a module's at `__e2e__/data/`); flows through the api in the test app `apps/e2e`."

`application/CLAUDE.md` (28 lines today):
- **PF-A1:** "Subdomain types: core `chat`; supporting `usage`; generic `user`, `identity` (and the
  kernel's `llm`, `data/file`). A module sits in `application/<type>/<module>/`; its specifier
  `@app-template/application/<module>` names no type."
- **PF-A2:** "`user` holds the user's model and id; `identity` imports `user`, never the reverse."
- **PF-A3:** "A module's entries: `<module>/index.ts` (the services of `services/facade/`),
  `/domain` (`domain/index.ts`: models, ids, errors, what a `domain/`, the API contract and the web
  take), `/queues` and `/testing`. Inside the module a file imports through `#<module>/…`, never its
  own entry."
- **PF-A4:** "A module holds `domain/`, `services/`, `data/` once it writes a table, `queues/` (its
  events in `<module>.events.ts`, their `MessageQueue.Class` in `<module>.queues.ts`) and
  `adapters/` (services over a client); inside each, a folder per model, and `services/facade/` for
  what the entry exports."
- **PF-A5:** "A model's id and its domain-free helpers sit in `<model>.util.ts`, which imports
  `effect`, `packages/schema` and other utils, never a model."
- **PF-A6:** "A service codes rows only through `RowCodec` (`packages/schema`); `makeUpdate` renews
  `updatedAt` whatever its input holds."
- **PF-A7:** "A transaction opens only through `Transaction.run` (`packages/db`), piped on the writes
  or as the `Effect.fn`'s last argument; a `run` inside a `run` is a savepoint of the outer one."
- **PF-A8:** "A status move is written `<Model>Store.update(<record>, yield* <Model>Move.<move>(<record>, …))`:
  the store takes the guard from the record the caller read."
- **PF-A9:** "Every queue message is an event with a queue of its own, carrying ids only; no command
  message and no outbox until the owner says so, so a send lost to a crash after the commit is the
  accepted gap."
- **PF-A10:** "Split at the queue: the api's `<Model>Messager` stores a command and sends its events;
  the worker does each event's work in a service of its own, so each process builds only its side."
- **PF-A11:** "`ChatAssistant` (`adapters/`) holds every call the chat makes to the language model,
  a method per output, so its prompts and settings sit in one file; no port in front of it."
- **PF-A12:** "The first use case creates `application/use-cases/<module>/` and its Biome override;
  none exists yet." (extends `application/CLAUDE.md:3`)

`kernel/CLAUDE.md` (32 lines):
- **PF-K1:** "One data layer for every module: every table, with foreign keys across modules, in
  `kernel/data` and the `public` schema; never a schema or a typed Drizzle per module. A module owns
  its tables' writes, not a schema."
- **PF-K2:** "Data-layer names: `<name>.table.ts`, `<name>.entity.ts`, `<Name>Entity` with its
  `Where` and `Set`, `<Name>Repository`."
- **PF-K3:** "A repository's where is Drizzle's filter with its key required by `Keyed`;
  `Where.encode` builds it from a service's where, `DbFilter.encode` renders it for a core-builder
  statement."
- **PF-K4:** "`FileRepository` and `FileEntity` are kept unwired on purpose until the attachments
  design declares a bucket: no dead code."
- **PF-K5:** "A process reads the stack's values from `.alchemy/app.env` (mode 0600, `bun
  --env-file`), each key an `AppEnvKey`, checked on both sides."
- **PF-K6:** "`LlmUsageMeter.Class` is the generic meter a module extends under its own key;
  `LlmClient.layerClientFromConfig` reads `ANTHROPIC_API_KEY`, `layerClientFromKey` takes it for
  tests."

`apps/CLAUDE.md` (38 lines):
- **PF-P1:** "Each error class an endpoint lists has a handler test of its status: a class without
  `httpApiStatus`, or with it misspelt, serves `500` and passes tsc."
- **PF-P2:** "A group whose every endpoint needs a user is added before
  `.middleware(IdentityMiddleware)` in `api.http.ts`; one that needs it on some endpoints puts the
  middleware on those."
- **PF-P3:** "An app class's statics are bundled whole into every Lambda: a host-only import (Bun's
  server) stays off the class."

`runtime/CLAUDE.md` (33 lines):
- **PF-T1:** "One stack, `app.stack.ts`, declares the resources once and the apps by the stage's
  shape (`APP_MODE` `dev`, `local`, `stack`; a deploy's Lambdas); never a stack file per mode."
- **PF-T2:** "The database's master password is an `Alchemy.Random` in a `SecretsManager.Secret` the
  cluster takes whole, read by a Lambda through `RDS.Connect`; never RDS's managed secret (floci's
  differs) nor a URL in a Lambda's environment."
- **PF-T3:** "An SQS queue and its dead-letter queue are declared only through the `SQSQueue(queue)`
  template: Alchemy keeps a logical id's first props and ignores a later declaration's silently."

Already present, no new line: `apps/CLAUDE.md:4-6, 8-13, 18-35`; `kernel/CLAUDE.md:3-16, 20-22`;
`packages/CLAUDE.md:3-13`; `runtime/CLAUDE.md:15-17`; `scripts/CLAUDE.md:1-20`.

---

## 3. Widenings, as they would read in the basis rule

- **W1 unit-keeps-one-purpose** (design-structure). Subject: add "…, or a module." Applicability,
  add: "A module's purpose is one business capability, what changes together; a table or an entity
  is no capability, so a module is never cut per table." — from `decisions.md:27-28, :41`.
- **W2 no-interface-before-a-second-implementation** (effect-core). Subject: "a service over a
  client or over a store's data access (a language model, a bucket, a payment gateway, a
  repository)." Applicability, add: "A repository already is the contract a service needs: the
  service calls it directly, never through a port in the domain with an adapter over it." — from
  `:347-348, :365-366`.
- **W3 one-source-per-fact** (design-structure). Applicability, add: "A value that a store's own
  schema checks (an enum's values, a limit) and the domain's schema of it are two declarations,
  each kept by its layer and compared where they meet (the type check of the row, or a test);
  neither moves to a leaf both import." — from `:1212-1214, :1227-1228, :371-372`.
- **W4 invariant-held-by-the-database** (data). Subject: "a rule over stored rows that a writer
  past the code's own checks, or two concurrent writers, could break, and a child whose life is
  bound to its parent's." — from `:1216-1217, :1225-1226`. Today the Subject names only concurrent
  writers while the Requirement lists a plain checked value (defect D3).
- **W5 concurrent-rule-is-a-guard-in-the-write** (design-roles). Requirement: "the writing statement
  holds the rule, never a lock: neither one held in the process nor a row lock a read takes
  (`SELECT … FOR UPDATE`)." — from `:1247, :1254-1255`.
- **W6 started-work-always-ends** (design-roles). Requirement, add: "The unit ends the record it
  started or stored, as it holds it from that write and under the status it wrote; never one found
  again by a wider key (the newest record of a request), which may be a later attempt's." — from
  `:940-947, :974-977, :982-984, :1861-1864`.
- **W7 effect-commit-to-send-uninterruptible** (design-roles, Effect). Subject: "an Effect flow that
  writes a state that a step after it must follow up: a commit and its send, a start and the tail
  that ends its work." Applicability, add: "A start's read and write are one uninterruptible step,
  and the tail that ends the work (`Effect.onError`) wraps all that follows it, so no interrupt
  lands between the start and its tail." — from `:944-947, :978-979, :1849-1852, :1871-1873`.
- **W8 failed-record-keeps-its-text** (effect-core). Requirement, add: "…and carries no code or tag
  beside it until some reader branches on one." — from `:611-613, :618-619`.
- **W9 fact-sent-after-its-commit** (design-roles). Applicability, add: "The commit is the outermost
  one: a flow whose transaction nests in a caller's (a savepoint) has not committed at its own end,
  so its send waits for the outer commit, or the flow is never run inside another's transaction." —
  from `:1272-1275, :1827-1830`. The code's one case is a roadmap Later line, not a reason to keep
  the rule silent.

## 4. New rule (one, reluctantly)

### modelling-follows-the-subdomain-type
- **Layer:** principle.
- **Subject:** how much structure a module's code takes, in a codebase that classifies its modules
  by subdomain type (core, supporting, generic).
- **Requirement:** a core module takes the full tactical set (an aggregate with its writer, rule
  groups of pure functions, checked transitions); a supporting or generic module takes the plainest
  form that does the job (a transaction script over its records, a wrap of a bought tool), and gains
  structure only when its type changes.
- **Applicability:** codebases that classify their modules by type; one that does not has no such
  scale. A rule that protects data (a guard in the write, a constraint) holds in every type.
- **Purpose:** effort goes where the product competes; a script in the core loses its rules in
  services, and an aggregate in a generic module costs effort the core needed.

Why no combination yields it: depend-toward-stability uses the same classification only to order
imports; minimal-inside-each-unit judges a body inside one unit and never compares modules;
aggregate-has-one-writer and business-rule-is-pure say how to build structure once chosen, not
whether a module gets it. Source: `decisions.md:57-58, :69-72, :78-79`; verified.md §3 lists the
same requirement as doc-only in `domain-map.md:11-27`. Owner Q1 offers the cheaper alternative.

## 5. What stays for the human

Per section, the Why, the Rejected that a reader could "fix" back, and the Cost gotchas, with the
statement cut to one line (no pointer into a rule, by the portability word) and Guarded-by rows that
restate `architecture.md` dropped. Estimated from the table's notes: **about 520 lines** (preamble
~5, 47 sections at ~4-10, the API contract ~35, Events ~20, the merged Run story ~15), against
2,380. Five sections go whole (`cut`): Names judged by one rule, Toolkit changes gated, and the
history of One flow (its live part is process); A Run's work on interrupt merges into A Run's
guarded moves. Dates and owner quotes stay only where they are the Why (Subdomains, Records open).

## 6. Lint messages that cite a decision by heading

`grep -ohE "\(decisions\.md › [^)]*\)" .misc/lint/biome.base.json .misc/lint/biome-imports.grit`,
split on `;`: **59 parenthesised citations plus 1 inline (`biome-imports.grit:142`), in 60
messages; 102 citations of 15 headings.** One more is a code comment,
`markdownlint-cli2.mjs:47` ("Instructions name"). The research's "86 citations of 8 decisions"
(merged.md:888, matrix-decisions.md:21-23) counted the first heading of each message only.

| Heading | Citations | Files | Fate of the section |
|---|---|---|---|
| A module's layers | 35 | biome.base.json | stays, human |
| The data at the centre | 20 | biome.base.json | stays, human |
| Module contracts | 13 | biome.base.json 12, biome-imports.grit:142 | stays, human |
| Guards are configuration | 10 | biome.base.json | stays, human |
| Events as queue messages | 5 | biome.base.json | stays, human |
| Use cases above the modules | 4 | biome.base.json | stays, human |
| The chat's work in its services | 4 | biome.base.json | stays, human |
| The API contract in rest-api | 3 | biome.base.json 2, biome-imports.grit 1 | stays, human |
| One kernel | 2 | biome-imports.grit | stays, human |
| Imports through subpaths | 2 | biome-imports.grit | stays, human |
| Records open, rules called | 1 | biome.base.json | stays, human |
| Independent apps | 1 | biome-imports.grit | stays, human |
| Clients from the context | 1 | biome.base.json | stays, human |
| The language model in the kernel | 1 | biome.base.json | stays, human |
| Checks kept in the tables | 1 | biome.base.json | stays, human |
| Instructions name patterns | 1 (comment) | markdownlint-cli2.mjs:47 | human; heading stays or the comment changes |

None of the 15 is cut, so every heading can stay verbatim (Q4). The same messages also cite rule
ids (`module-entries.md › other-layers-take-the-entries-names`, grit:142), which L3 renames: those
change in L3's commit whatever happens here.

## 7. Defects of the basis this source shows

- **D1. One requirement in two or three rules across bases** (every pair touches a decision here):
  ordered-flow-has-one-coordinator (structure) and cross-module-flow-has-one-orchestrator (roles):
  one coordinator, each module's own transaction; library-api-checked-at-its-source (effect) and
  library-facts-from-the-pinned-version (data); the transaction's scope in
  flow-commits-whole-or-writes-nothing, write-opens-no-transaction and ordered-flow; "a missed row
  dies as a defect" in concurrent-rule-is-a-guard-in-the-write and write-names-its-rows; "a count
  across an owner's records: overshoot accepted" in concurrent-rule, invariant-held-by-the-database
  and flow-commits-whole-or-writes-nothing.
- **D2. Dangling names in the design-roles basis.** It drops SQ6 ("who reads it? none: not
  written") and SQ2, SQ8 onto `contract-states-exactly-what-crosses-it`, `library-read-at-its-source`,
  `library-module-before-hand-rolled` and `each-failure-has-one-settler`. `grep -c` over
  `basis-effect-core.md` finds 0 for each. "No field nobody reads" has no home, which is why the
  failed Run's `reason` rejection is lost (W8).
- **D3. invariant-held-by-the-database:** its Subject names only rules two concurrent writers break,
  while its Requirement lists "a checked value", which no concurrency needs (W4).
- **D4. The bases keep `docs/knowledge/` binding, against the owner's word (lab.md:202-208):**
  design-structure §4 keeps "decisions live in `decisions.md`, already in `.claude/CLAUDE.md`" and
  "align `decisions.md:89-90`"; design-roles §4 H3 proposes "the decision events-as-queue-messages"
  as the home of a binding fact; design-roles rules 17 and 18 bind "the project's glossary", which
  its §4 names as `docs/knowledge/glossary.md`.
- **D5. "Only with a recorded decision"** (dependencies-point-one-way, depend-toward-stability)
  rests an exception on a record the owner says binds nobody, and memory `decisions-are-situational`
  says a decision "never decides alone". The rule does not say what the record is (Q2).
- **D6. No room for the third layer.** instruction-file-within-its-limit caps a `CLAUDE.md` at 40
  lines; the root and `scripts/` are at 40, `apps/` at 38 (`wc -l`). This source alone adds about
  25 fact lines (section 2), 12 to `application/` (28 today); the four other bases list about 80
  more (Q3).

## 8. Questions for the owner

1. **Q1.** "A module's modelling follows its subdomain type" is in no rule and its rejection
   ("one level of modelling everywhere") would be lost. Do I add `modelling-follows-the-subdomain-type`
   as a principle (section 4)? Recommended: yes; the cheaper alternative is one sentence beside the
   subdomain table in `application/CLAUDE.md` (PF-A1), which binds this project only.
2. **Q2.** Two rules keep an edge against the dependency order "only with a recorded decision".
   Do I write the record as "a `Decision:` paragraph of the change that adds the edge, naming why",
   so no rule points at `decisions.md`? Recommended: yes.
3. **Q3.** The project facts need more than 40 lines in some `CLAUDE.md`. Do I put them in nested
   `CLAUDE.md` files where they bind (`kernel/data/`, `application/core/`, `apps/api/`), each within
   40, rather than raise the limit? Recommended: yes; a nested file loads only when a file there is
   touched, which also narrows what an agent holds.
4. **Q4.** 15 headings are cited 102 times by lint messages. Do I keep those 15 headings verbatim
   in the human `decisions.md`, so no lint message changes? Recommended: yes.

## Checks

- `cat -n` of `decisions.md` :1-2380, read whole.
- Fate counts: `awk -F'|' '/^\| :/{print $4}'` over this file, counted by the fate's first words:
  295 rows; covered 141, widen 13, new rule 2, project fact 53, human only 65, process 9, cut 12.
  Of them 89 are "Rejected" rows.
- Lint: the `grep` of section 6; `grep -rnF "<heading>" .misc/lint` per heading; `grep -nF
  decisions .misc/lint/markdownlint-cli2.mjs` (line 47).
- Dangling names: `grep -c <name>` over the five basis files (D2).
- `wc -l` of the seven `CLAUDE.md` files (D6).
- Memory read: `architecture-rules-not-biome`, `decisions-are-situational`,
  `no-guards-for-unseen-harm`, `minimal-means-simple-not-short`.

## Unverified

- No run shows that an implementer and a reviewer, given the basis with these widenings, reach the
  same answer on any section's case.
- Which "Rejected" alternative an agent would actually propose is my reading; the 17 "lost" are
  those with a recorded bug, an owner override, or a common practice that points the other way.
- The ~520 human lines are an estimate from the notes, not a draft.
- Code counts (Keyed 7 : 2, `isBlank`, entity naming mixed) are the matrix's, not rerun.
