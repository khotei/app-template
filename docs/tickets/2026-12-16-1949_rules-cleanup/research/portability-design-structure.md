# Portability audit: design-structure slice

Scope: the `###` blocks of `.claude/rules/design/{composition,minimal,layering,modules,module-entries,module-imports,module-reactions,rule-conflicts,domain-rules,comments}.md`
on branch `docs/rules-cleanup` (HEAD 0039426f58). 39 blocks.

Classes: P = portable, PAT = portable-after-trim, S = stack-pattern, PF = project-fact, M = mixed.
Tie kinds: R = link to another rule file (incl. numbered refs like "question 6"), D = link to docs/knowledge
(decision, glossary, architecture), U = external URL, RP = repository path or folder layout,
A = symbol/name of this app (checked with git grep), H = ticket/history/app-specific fact, V = repos/ path.

Symbol checks (`git grep` outside repos/ and .claude/):
- app symbols: `RowCodec` (packages/schema/schema-row-codec.ts:89), `Transaction` (packages/db/db-transaction.ts:4),
  `layerNoDeps` (93 hits), `layerFromConfig` (33), `@app-template/queues` (apps/api/api.layer.ts:15),
  role suffixes `Aggregator`/`Controller`/`Messager`/`Replier`/`Limiter`/`Meter` (e.g. ChatAggregator, LlmUsageMeter),
  `RunMove`/`RunStatusInvalidError` (application/core/chat/__tests__/domain/run/run-move.test.ts:10-12),
  `WORKAROUND(` (36 hits, e.g. apps/web/server/main.ts:32), `noImportCycles` (.misc/lint/biome.base.json:48, a Biome rule name).
- library API, not app: `SecureRandom`, `Digest` (`import { Digest, SecureRandom } from 'effect/crypto'`,
  application/generic/identity/services/facade/identity-authenticator.service.ts:2); `Context.Service`, `Context.Reference`, `Layer`.
- neutral examples (0 hits): `OrderStore`, `AuditLog`, `OrderPolicy`, `OrderShippedError`, `ChargeCaptureMessager`; `Billing` only in docs/knowledge/roadmap.md:958.
- No use-case file exists in the tree (`git ls-files | grep -i use-case` outside docs/.claude: none), though 6 blocks here govern use cases.

## composition.md (paths: `**/*.ts`)

| rule id | class | ties (kinds and counts) | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| unit-keeps-one-purpose | PAT | R1 (name-and-body.md "5", l.13), D1 (decision, l.18) | yes | general of the whole design group | cut the "(name-and-body.md, 5, measures it)" aside and the Decision link; nothing lost |

Outside any `###` block: the section "Where a change goes" (l.20-44) and the code sample (l.46-60) carry the
file's real decision procedure, with R4 (effect/layers.md, service-roles.md, layering.md, l.31/37/39), D1 (l.44),
A: `layer<Variant>`, `layerNoDeps` (project's layer-naming convention), `<Root>Aggregator`. It has no Subject/Requirement/Purpose,
so it is not a unit of the cascade, yet `minimal.md#variation-is-a-value` cites its items "2 and 3" by number.
Its item 4 restates `ordered-flow-is-a-use-case` and `aggregator-writes-its-models`.

## minimal.md (paths: `**/*.ts`)

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| less-code-never-fewer-units | P | none | yes | narrows unit-keeps-one-purpose to "what minimal counts" | |
| deletion-test | P | none | yes | narrows less-code-never-fewer-units to "does a unit earn its place" | says "delete it" (agent acts); see override with fold-is-the-owners-call |
| variation-is-a-value | PAT | R1 (composition.md#where-a-change-goes, "2 and 3", l.29-30) | yes | narrows unit-keeps-one-purpose to a unit's interface | cut the numbered link; say "a wrap or a composed unit" |
| tests-are-no-caller | P | none | yes | narrows what-still-goes (dead code) to test-only code | |
| what-still-goes | P | none (internal anchor only from one-definition-per-fact) | yes | narrows deletion-test; Applicability narrows one-definition-per-fact | "a copy per variant becomes one unit" is a merge; see override |
| fold-is-the-owners-call | P | "the owner" (workflow role, generic enough) | yes | narrows less-code-never-fewer-units to folds/merges | |
| one-definition-per-fact | PAT | R1 (effect/layers.md#layer-variant-is-a-static, l.62), A2 (`layerFrom<Source>` naming, `Decision:` commit paragraph, l.60-61) | yes | general for copies; narrowed by rule-called-never-copied (modules.md) | the layer sentences (l.58-59) are an Effect stack-pattern; cut link and `Decision:` -> "record the trade-off and ask" |

## layering.md (paths: `application/**`, `apps/**`)

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| model-imports-only-utils | M | A2 (`.util` file suffix, "imports only `effect`", l.19-21) | yes | narrows other-layers-take-the-entries-names to model-to-model imports inside a module | cut: pattern = "a model takes another model's id from a leaf file, never its class"; fact = the leaf is the `.util` suffix |
| port-speaks-the-domain | S | R1 (effect/failures.md, l.27) | yes | general for ports | Effect Schema decode; cut the link |
| store-owns-its-records | M | R5 (service-roles x2, drizzle/row-codec.md, effect/services.md, composition.md, l.32-41), A6 (`RowCodec`, `Transaction`, role suffixes Controller/Aggregator/Messager/Limiter/Meter, `*NotFoundError`), RP2 (`queues/`, `adapters/`) | yes | general of the services group | cut: pattern = "one store per model owns its records, holds no rule; rule services compose over it"; facts = RowCodec, the list of what it sees, the role list (Limiter/Meter mirror the usage module), folder names |
| composed-service-reaches-records-through-the-store | P | `<Model>Store` naming (defined in sibling) | yes (terse: "each row has one owner") | narrows store-owns-its-records to the services composed over it | near-duplicate of store-owns' last clause |
| aggregator-writes-its-models | PAT | D1 (glossary, l.57), R1 (domain-rules.md, l.61), A2 (`Transaction`, `<Root>Aggregator`) | yes | narrows store-owns-its-records and composed-service-... to aggregates of 2+ models | cut links; keep `<Root>Aggregator` as the pattern's name |
| role-service-is-the-last-grouping | M | R1 (service-roles.md), D2 (architecture.md#add-a-module, decisions#the-chats-work-in-its-services), A5 (role suffixes, `<Message>Queue`, `.llm` file, "api"/"workers" processes, Biome "override of its own file") | yes | narrows store-owns to the module's top service | cut: pattern = "a module's last grouping is a role-named service over stores and aggregator, calling no use case"; facts = api provides queues, workers provide `.llm`, Biome overrides admit them |

## modules.md (paths: `application/**`, `kernel/**`)

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| decision-read-before-an-exception | PAT | RP1 (`docs/knowledge/decisions.md`, l.16) | yes | meta-general for modules*, module-entries, module-imports, module-reactions | "a block of this rule" does not say whether sibling files are covered; repeats CLAUDE.md's decisions line |
| module-sits-in-its-subdomain-type | M | RP3 (`application/core|supporting|generic/`), D3 (decisions#subdomains, architecture#add-a-module, decisions#modules-by-subdomain-type), A1 (`@app-template/application/<module>`) | yes | general for module placement; depend-toward-stability builds on it | cut: pattern = "group modules by DDD subdomain type; import specifiers hide the type"; facts = the folders, the subdomain table |
| layer-folders-by-entry-and-model | PF | D1 (decisions#layers-by-model-folder), RP6 (`services/`, `services/facade/`, `services/<model>/`, `domain/`, `domain/index.ts`, `__tests__/`), A1 (`layerFromConfig`; `Context.Service`/`Context.Reference` are Effect API) | partly: yes for "one reason, one folder"; no for why `facade/` | general for file placement in a module | a folder map; the portable kernel is "files of one model in one folder; published services in one folder" |
| rules-and-models-stay-in-modules | M | D2 (decisions#one-kernel, #the-data-at-the-centre), H1 ("its usage meter", l.65) | partly: presupposes "kernel" | general for where domain logic lives | cut: pattern = "shared infrastructure keeps only DB constraints and tools; rules and models live in modules"; fact = the kernel's usage meter |
| rule-called-never-copied | PAT | D1 (decisions#records-open-rules-called) | yes | narrows one-definition-per-fact (minimal.md) to another module's rule, and adds an opposite case | see undeclared override |

## module-entries.md (paths: `application/**`, `kernel/**`)

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| model-entry-exports-by-name | M | RP1 (`<module>/domain/index.ts`), A4 (`@app-template/...` specifier, "which Biome holds", `.model`/`-state`/`.util` suffixes, policy/move groups), U3 | yes (coupling words, without the URLs) | narrows other-layers-take-the-entries-names to the model entry | diff uses `#billing` subpath convention, neutral name |
| entry-exports-the-services-others-call | M | R3 (naming.md#files, modules.md#layer-folders, minimal.md#deletion-test), RP2 (`<module>/index.ts`, `services/facade/`), A2 (specifier; "its assistant"), H1 ("a supporting module's `<Model>Store`") | yes | narrows other-layers-take-the-entries-names to the module entry | cut: pattern = "export by name only what other modules call"; facts = paths, assistant, supporting-module exception |
| entry-changes-by-addition | P | U1 | yes | narrows the entry rules to a change of exports | |
| queues-entry-reads-them-alone | PF | RP2 (`<module>/queues/index.ts`, `apps/queues`), A2 (`@app-template/application/<module>/queues`, `@app-template/queues`), H1 ("the stack's static graph") | no: needs the Alchemy stack's graph | narrows other-layers-take-the-entries-names to the queues' entry (and restricts importers) | fact about this app's wiring |
| other-layers-take-the-entries-names | PAT | D1 (decisions#module-contracts), RP1 (`<module>/__tests__/testing/index.ts`) | yes | general of the module-entries group (placed last) | cut the path and link; keep "entries only, no deep or namespace import" |

## module-imports.md (paths: `application/**`, `kernel/**`)

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| no-cycle-between-modules | PAT | R1 (drizzle/models.md#record-of-another-table), A1 (`noImportCycles`, Biome rule) | no: Purpose explains why review is needed (tool gap), not why cycles harm | narrows no-import-of-a-part-above to cycles | tie to Biome is a tool tie; cut the link |
| depend-toward-stability | PAT | RP4 (`generic/`, `supporting/`, `core/`, `docs/knowledge/decisions.md`), A1 (`make check`), U1, D1 | yes | narrows no-import-of-a-part-above to module-to-module edges | DDD subdomain types are generic terms; cut folder names, make target |
| no-import-of-a-part-above | M | D1 (architecture.md#dependency-rules, holds the actual order), RP2 (`queues/`, `adapters/`), H1 ("the data's e2e" exception, "kernel", "package") | yes | general of the imports group | unusable without the linked map: the order itself lives in the doc |
| test-support-stays-in-tests | PAT | RP3 (`<folder>/testing`, `#testing/<part>/...`, `<folder>/testing/e2e`) | yes | narrows no-import-of-a-part-above to test support | |
| kernel-taken-narrowly | PF | A3 (`runtime`, "the data", `@app-template/queues`), H1 (api, workers) | yes (generic sentence) | narrows no-import-of-a-part-above to `runtime` and the data's tests | subject `runtime/` lives at the repo root, outside this file's paths |

## module-reactions.md (paths: `application/**`, `kernel/**`)

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| reaction-is-an-event | PAT | D1 (decisions#events-as-queue-messages) | yes | narrows sync-call-or-event to a reaction to a fact | |
| ordered-flow-is-a-use-case | PAT | D1 (decisions#use-cases-above-the-modules), same-file anchor 1 | yes | narrows sync-call-or-event to two modules' ordered writes | declared link to sync-call-or-event; restated in composition.md item 4 |
| sync-call-or-event | P | U1 | yes | general of the reactions group (placed last) | |

## rule-conflicts.md (paths: `**/*.ts`)

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| two-rules-pull-apart | PAT | R1 (name-and-body.md "question 4", l.15-16), A1 (`Decision:` commit paragraph), "the owner" | yes | meta-general over every rule (the cascade's resolver) | its last sentence is a specific override of name-and-body Q4 housed in the meta rule; paths `**/*.ts` narrower than its subject (any choice between rule lines, incl. workflow rules) |

## domain-rules.md (paths: `application/**`, `apps/**`)

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| status-move-is-a-pure-transition | S | D1 (decisions#a-runs-guarded-moves, the app's Run), A3 naming (`<Model>Move`, `<Model>StatusInvalidError`, `<Model>Store.update`; mirrors RunMove/RunStatusInvalidError) | yes | narrows rule-is-a-pure-function to status moves | Effect (`dies`, `yield*`); example `OrderShippedError` neutral; cut the link |
| rule-is-a-pure-function | PAT | R1 (layering.md#store-owns-its-records), D1 (decisions#rules-as-pure-functions), "its model's group of its kind" (naming-groups convention) | yes | narrows method-applies-its-own-rules to how a rule is written | see override with role-service-is-the-last-grouping |
| method-applies-its-own-rules | P | `where` (generic) | yes | general of the domain-rules group | |

## comments.md (paths: `**/*.ts`, `Makefile`, `**/package.json`)

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| comment-says-why | PAT | R1 ("The sentence of 6", l.14, pointing to name-and-body.md question 6 via intro l.10) | partly: Purpose says why stale comments harm, not why "why, not what" | general of the comments group | cut: state the sentence instead of "6" |
| what-a-comment-never-holds | PAT | A1 (`Refs:` commit paragraph) | yes | narrows comment-says-why to what is excluded | "layering" in the list is unclear out of context |
| workaround-is-labelled | P | defines its own `WORKAROUND(` convention | yes | narrows comment-says-why and what-a-comment-never-holds to workarounds | declares its override ("an upstream reference there is no ticket id"); subject names "a script" but paths cover no `.sh`/`.mjs` (`.misc/claude/postgres-mcp.sh`, `.misc/lint/*.mjs`, `.claude/hooks/make-check.sh`); `package.json` holds no comments |

## Totals

39 blocks: portable 10, portable-after-trim 16, stack-pattern 2, project-fact 3, mixed 8.
Links across the 10 files (blocks and intro lines): 37 to other rule files (2 same-file anchors), 23 to docs/knowledge plus 2 bare
`docs/knowledge/decisions.md` paths, 6 external URLs (software-architecture-guild.com), 0 paths into `repos/`.
Repo paths about 22, app symbols about 19, history/app facts 4 (counts by reading; approximate).

## Project facts to rehouse

Facts these blocks carry that the pattern does not need (where each lives already, else where it would go):
- Subdomain folders `application/core|supporting|generic/` and which module sits where — already in docs/knowledge/decisions.md#subdomains and architecture.md#add-a-module.
- A module's folder map (`services/facade/`, `services/<model>/`, `domain/<model>/`, `domain/index.ts`, `__tests__/` mirror) — architecture.md (map); now only in modules.md#layer-folders-by-entry-and-model and decisions#layers-by-model-folder.
- Import specifiers `@app-template/application/<module>[/domain|/queues|/testing]`, `#<module>/...` — architecture.md.
- Queues' entry wiring: `@app-template/queues`, `apps/queues`, Alchemy static graph — architecture.md / alchemy rules.
- `runtime/` and the data's tests take only listed kernel parts — architecture.md#dependency-rules (the order itself already lives there).
- The folder order and its exceptions (the data's e2e) — architecture.md#dependency-rules (already there).
- `RowCodec` (packages/schema) codes rows; `Transaction` (packages/db) — drizzle/effect rules or architecture.md.
- Role vocabulary list (Controller, Aggregator, Messager, Replier, Limiter, Meter) — service-roles.md (already its home).
- api provides `<Message>Queue` classes, workers provide `.llm`, each admitted by a Biome override — architecture.md#add-a-module.
- Kernel part's `.model` holds its usage meter — decisions#one-kernel / architecture.md.
- A supporting module may export its `<Model>Store` when that is all others call; the chat's "assistant" export — architecture.md or the module's own docs.
- `.util` file is a leaf importing only `effect`; `.model`/`-state`/`.util` suffixes — naming.md#files.
- Commit-message paragraphs `Decision:` and `Refs:` used as instructions — workflow/commits.md (already defined there).

## Groups and undeclared overrides

1. Unit purpose and minimal — general: unit-keeps-one-purpose; narrows: less-code-never-fewer-units (counting), deletion-test (earning place), variation-is-a-value (interface), tests-are-no-caller (test-only), what-still-goes (deletions), fold-is-the-owners-call (folds/merges), one-definition-per-fact (copies).
   Undeclared: deletion-test ("delete it, its callers taking the unit below") and what-still-goes ("a copy per variant becomes one unit") act without the owner, while fold-is-the-owners-call makes "a fold of a unit into another, or a merge of two" the owner's call. A pass-through deletion or a merge of copies is a fold or a merge; neither side says which wins.
2. Single source vs module ownership — general: one-definition-per-fact ("one definition that every other place reads", "search the tree for it"); narrow: rule-called-never-copied ("two rules that only look alike, each kept by its module"). The narrower rule allows two definitions across modules; neither names the other.
3. Services over records — general: store-owns-its-records; narrows: composed-service-reaches-records-through-the-store (composed services), aggregator-writes-its-models (aggregates of 2+ models), role-service-is-the-last-grouping (module top).
   Undeclared: composed-service-reaches-records-through-the-store lets a composed service write a model's records through `<Model>Store`; aggregator-writes-its-models says only `<Root>Aggregator` writes the models under a root. The composed-service rule does not mention the aggregate exception.
4. Domain rules — general: method-applies-its-own-rules; narrows: rule-is-a-pure-function, status-move-is-a-pure-transition.
   Undeclared (cross-file): rule-is-a-pure-function says "a service composed over a `<Model>Store`, or a use case, only reads, calls it and writes"; role-service-is-the-last-grouping says "no flow above it holds the module's rules" and a use case adds only cross-module order and events.
5. Module entries — general: other-layers-take-the-entries-names (placed last in its file); narrows: model-entry-exports-by-name, entry-exports-the-services-others-call, queues-entry-reads-them-alone (also restricts who may import it), entry-changes-by-addition.
   Undeclared: entry-exports-the-services-others-call lets a supporting module export its `<Model>Store`, which store-owns-its-records treats as an inner service; neither rule names the other.
6. Cross-module flows — general: sync-call-or-event (placed last); narrows: reaction-is-an-event, ordered-flow-is-a-use-case (declared by anchor). composition.md "Where a change goes" item 4 restates both outside a block.
7. Imports — general: no-import-of-a-part-above; narrows: no-cycle-between-modules, depend-toward-stability, test-support-stays-in-tests, kernel-taken-narrowly. No undeclared override found. Meta: decision-read-before-an-exception (modules.md), its reach over sibling files unstated.
8. Comments — general: comment-says-why; narrows: what-a-comment-never-holds, workaround-is-labelled (override declared). None undeclared.
9. Conflict resolution — meta: two-rules-pull-apart. It carries one specific override (flow read whole before name-and-body question 4) that is declared but housed in the meta rule, not beside question 4.

Scope vs `paths:` mismatches:
- kernel-taken-narrowly governs `runtime/` (root), outside `application/**`, `kernel/**`; no-import-of-a-part-above governs "a package" (`packages/**`), also outside.
- rule-conflicts.md applies to any choice between rule lines but loads only on `**/*.ts`.
- comments.md lists `**/package.json` (no comments possible) and misses scripts (`.sh`, `.mjs`) that workaround-is-labelled names.
- layering.md and domain-rules.md add `apps/**`, module-*.md add `kernel/**`: the same "module" vocabulary loads on different trees; use-case rules load where no use-case file exists yet.
- composition.md's main content ("Where a change goes") is not a `###` block, so it has no Subject scope at all.
