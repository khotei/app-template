# verify: architecture.md and domain-map.md (kn-architecture)

Tree `/Users/v/lab/app-template` at `7d7465eec5` (`docs/rules-cleanup`), read-only. Facts and
proposed verdicts; the owner decides. Scripts: `/private/tmp/claude-501/-Users-v-lab-app-template/fdc580cc-5787-4dd9-9de2-8a80f7443a2b/scratchpad/audit/tmp-kn-architecture/`.

## In short

- **architecture.md reaches agents; domain-map.md almost never does.** Of 313 subagent sessions
  that edited a `.ts` file, 160 read or printed part of architecture.md and 1 read domain-map.md
  (`count4.py`, `count3.py` over the 2,998 subagent transcripts, 2026-11-10 to 2026-12-16).
  Only 8 of those 160 read architecture.md whole; the rest read a range or a `sed -n` slice.
- **Every stale spot the research named is confirmed, and two more are new:**
  `architecture.md:443` (a store's path) and `:451-452` ("the layers' barrels"). The research
  listed `domain-map.md:136` as a side of a conflict; the code agrees with domain-map.md, so the
  rule `module-entries.md:38` is the stale side.
- **architecture.md can be the project map of the cascade.** It already holds the folder map,
  the import table, the exemplar files, the guards and the checklists, and the always-loaded
  `.claude/CLAUDE.md:8-9` points to it. To become the map, it must give up about 6 prose
  requirements and the use-case example (to rules, or as links). It must also take in
  domain-map.md's 3 units of this app's facts.

## 1. Reach: who links to each file

Command: `git grep -n 'architecture.md' -- .claude '*CLAUDE.md'` (17 hits) and the same for
`domain-map.md` (0 hits).

| Link | Where it loads | Anchor |
|---|---|---|
| `.claude/CLAUDE.md:9` | always loaded | whole file (the "Map": rings, imports, add a module / an entity / a client) |
| `application/CLAUDE.md:4`, `:5` | nested CLAUDE.md, when Claude reads under `application/` | `#the-three-rings`, `#dependency-rules` |
| `apps/CLAUDE.md:14`, `:27-28` | under `apps/` | `#where-things-live`, `#dependency-rules` |
| `kernel/CLAUDE.md:10`, `:26` | under `kernel/` | `#dependency-rules`, `#add-a-database-bucket-or-queue-client` |
| `runtime/CLAUDE.md:14` | under `runtime/` | `#dependency-rules` |
| `scripts/CLAUDE.md:13` | under `scripts/` | `#where-things-live` |
| `.claude/rules/design/module-imports.md:45` | rule, `paths: application/**, kernel/**` | `#dependency-rules` |
| `.claude/rules/effect/layers.md:26` | rule, `**/*.ts` | `#dependency-rules` |
| `.claude/rules/design/naming.md:21` | rule, `**/*.ts`, `**/package.json` | `#where-things-live` |
| `.claude/rules/design/layering.md:74` | rule, `application/**, apps/**` | `#add-a-module` |
| `.claude/rules/design/modules.md:26` | rule, `application/**, kernel/**` | `#add-a-module` |
| `.claude/rules/design/use-cases.md:31` | rule, `application/**, apps/**` | `#a-use-case` |
| `.claude/skills/lab/SKILL.md:121` | skill step 5, the shaper's sources for "where a unit lives and its name" | whole file |
| `.claude/skills/lab/SKILL.md:243` | skill, the Design review's inputs | whole file |
| `.misc/lint/biome-imports.grit:132` | a comment in a lint plugin | `A use case` |

Counts of links per anchor, from `.claude` and every `CLAUDE.md`:
- `#dependency-rules`: 6;
- `#where-things-live`: 3;
- `#add-a-module`: 2;
- `#the-three-rings`, `#a-use-case`, `#add-a-database-bucket-or-queue-client`: 1 each.
- These sections have no anchor link: The context map, Subdomain types, Imports, Where tests
  live, Add a new entity (named only in words by `.claude/CLAUDE.md:8-9`), Boundary guards and
  Known gaps. Links from `docs/` and `README.md` reach them; no agent file does.
- No file in `.claude/agents/` names either doc (`git grep -n 'architecture.md\|domain-map' -- .claude/agents`: 0).

**domain-map.md:** no link from `.claude/`, from a `CLAUDE.md`, from a skill or from an agent.
Only `docs/knowledge/decisions.md:58`, `architecture.md:8` and `roadmap.md:1138,1172` link it.

**What reach the transcripts show.** Counts are of transcripts whose tool calls `Read` the file
or print it by `cat|sed|head|tail|awk|nl`. The scripts are `count2.py` to `count4.py`, run with
`python3 -I` over `/Users/v/.claude/projects/-Users-v-lab-app-template` (37 main sessions, 2,998
subagent ones).

| Agents | n | read architecture.md | read domain-map.md |
|---|---|---|---|
| implementer | 361 | 169 | 9 |
| reviewer | 584 | 71 | 6 |
| researcher | 540 | 82 | 7 |
| workflow-subagent | 989 | 230 | 7 |
| any subagent that edited a `.ts` | 313 | 160 (8 whole by `Read`; 13 of 160 also edited it) | 1 |
| main sessions | 37 | 12 | 0 |

For comparison, the same count over all subagents: decisions.md 914, tooling.md 492,
glossary.md 431, architecture.md 601, domain-map.md 33.

## 2. architecture.md, unit by unit

Abbreviations:
- **Reach:** A is the always-loaded pointer to the whole file; L is an anchor link from a
  workspace `CLAUDE.md` or a rule; S is a skill step that reads the whole file; none is no agent
  link.
- **Kind** follows the owner's cascade: fact (this app's), req (binds), why, example, history.

| # | Lines | Unit | Reach | Kind | Same requirement in a rule; agree? | Code | Verdict |
|---|---|---|---|---|---|---|---|
| U1 | 1-10 | intro, pointers | A, S | fact (where things are) | — | ok | keep as project map |
| U2 | 12-53 | The three rings | A, L (`application/CLAUDE.md:4`), S | fact | `modules.md#layer-folders-by-entry-and-model` holds the folder rule; agree | paths ok (checked by script); `application/use-cases` absent, as `:22` says | keep as project map |
| U3 | 55-70 | rings diagram | A, S | fact | — | ok | keep |
| U4 | 72-77 | one workspace; e2e app | A, S | fact | — | ok | keep |
| U5 | 79-104 | Dependency rules table | A, L ×6, S | fact: it mirrors `.misc/lint/biome.base.json` overrides and manifests (configuration holds it) | `module-imports.md`, `module-entries.md`, `layering.md` hold the review-only parts and link here; agree | services row exceptions match the override excludes of `biome.base.json` (5 files, each named 2× there) | keep as project map |
| U6a | 106-118 | inside a module | A, L, S | req + fact | partly covered: `layering.md#role-service-is-the-last-grouping` (queue send, `.llm`), `#port-speaks-the-domain`. **"a module reaches its own files through `#<module>/…`, never its entry" is in no rule** (`git grep` for "never its entry"/"its own entry" in `.claude`: 0) and Biome holds it only on a cycle (`:88`) | ok | move the review-only requirement to a rule; keep the exception list (which files) as map |
| U6b | 119-127 | the apps and `runtime` | A, L, S | fact + req | `apps/CLAUDE.md` "Apps never import each other"; `handlers.md`; agree | ok | keep as map (the binding line already lives in `apps/CLAUDE.md`) |
| U6c | 128-131 | Alchemy below `runtime` | A, L, S | req | `kernel/CLAUDE.md` Alchemy bullet; agree | ok | merge (link) |
| U6d | 132-141 | contract and domain imports | A, L, S | req held by Biome | `apps/CLAUDE.md` group bullet; agree | ok | keep as map (guard-held) |
| U6e | 142-144 | model entry counts as module | A, L, S | req | `module-imports.md#no-cycle-between-modules`; agree | ok | merge (link) |
| U6f | 145-147 | ✓ is permission | A, L, S | fact (tool gotcha) | — | ok | keep |
| U6g | 148-153 | the kernel's parts are ordered | A, L (`module-imports.md:45` links here for the order), S | fact the rule uses | `module-imports.md#no-import-of-a-part-above`; agree | ok | keep as project map |
| U7 | 156-181 | The context map, its table, usage's ACL | A, S; no agent link | fact; plus a req at `:163` ("the map gains a row in the commit that adds an edge") | the row requirement restates `.claude/CLAUDE.md` "Update `docs/knowledge/` … in the commit that changes what they describe" (always loaded); agree | edges verified: chat imports `usage`, `usage/domain`, `user/domain` (only `UserId`); identity imports `user` and `user/domain`; usage imports `user/domain` (`UserId`); `UserLlmUsageMeter` extends kernel `LlmUsageMeter.Class` and imports `LlmRequestUsage` | keep as project map; drop `:163`'s requirement as a link |
| U8 | 183-202 | Subdomain types | A, S; no agent link | fact + req restated | `modules.md#module-sits-in-its-subdomain-type`, `module-imports.md#depend-toward-stability`; agree (doc links both) | `ls application` → core, generic, supporting | keep the facts; the restated requirement → merge (link) |
| U9 | 204-241 | Imports `#` vs `@app-template/` | A, S; no agent link | fact (guard-held: relative paths by `biome-imports.grit`, order by `make fmt`) + gotcha (bare `#/`) | no rule states the relative-path ban (held by the plugin) | ok | keep as project map |
| U10 | 243-291 | Where things live, exemplar table (45 rows) | A, L ×3 (`naming.md:21` says the suffix rule's "app's files of each" live here), S | fact (exemplars) | `naming.md#files` suffix rows restate rows `:273-283` (design.md:155); agree | **`:253` stale, confirmed:** `user-chat-controller.service.ts` has no `ask`, `retry` or `Messager` (grep: 0); `apps/api/chat/chat.handler.ts:13-14` yields both, `:59`, `:64` call `messager.ask`/`retry`. `:255` numbers verified (`chat.queues.ts:12,33`: 15 min, 2 min, 3) | keep as map; fix `:253` |
| U11 | 293-311 | one class, two hosts; leaf table | A, S | fact | `effect/layers.md` links the import side; agree | ok | keep |
| U12 | 313-319 | runtime templates and resources | A, S | fact | `naming.md` suffix rows; agree | ok | keep |
| U13 | 321-328 | pointers to rules | A, S | fact (pointer) | — | ok | keep |
| U14 | 330-334 | Where tests live | A, S | pointer to `tooling.md#tests` | — | — | keep |
| U15 | 336-354 | A use case, text | A, L (`use-cases.md:31`), S | req restated + fact (folder absent, its first-creation steps) | `use-cases.md#first-use-case-creates-its-folder` (rule defers the steps here), `#use-case-holds-only-its-flow`, `writes-and-sends.md#writes-in-one-transaction`, `module-reactions.md#ordered-flow-is-a-use-case`; agree (`:338-340` agrees with the rule side the research settled, A3) | `application/use-cases`: absent | keep the folder steps as map; the rest → merge (link) |
| U16 | 355-391 | use-case code example | A, L, S | example | **disagrees:** `transaction.run` over two modules' writes (`:373`, `:380-385`) vs `use-cases.md:36-37` ("opens no transaction over modules") and `writes-and-sends.md:19` ("a transaction is local to one module"), and vs its own `:339-340` | no use case exists | **fix (stale) confirmed**, or delete it and point to a rule's example |
| U17 | 393-411 | use-case bullets | A, L, S | req restated + why links | `use-cases.md#use-case-is-a-service`, `modules.md#rule-called-never-copied`, `module-reactions.md`; agree | **`:395` stale, confirmed:** `git grep -n -w listen -- '*.ts' ':!repos'` finds no queue API (hits only Vite/ports); the handler type is `handle: (message) => Effect<unknown, never, …>` (`packages/aws/queue/queues.ts:106,116`) | fix `:395` (`listen` → `.handle`); then merge the bullets into links |
| U18 | 413-480 | Add a new entity, 5 steps | A (named in words), S; no anchor link | procedure: fact (files to touch) + req ("write each test before its code"; "Ownership is a field of the `<Name>EntityWhere` …, never a check after the read"; "A purpose the service was not made for comes later as a service composed over it") | test-first: `implementer.md:33`; composition: `composition.md#unit-keeps-one-purpose`; ownership: `drizzle/where.md:24-25` requires the owner field, but "never a check after the read" is in no rule | **two new stale spots:** `:443` says `services/<model>-store.service.ts`; every store sits in `services/<model>/` or `services/facade/` (`git ls-files application \| grep store.service.ts`: 6 files, none at `services/` root), as `modules.md#layer-folders-by-entry-and-model` requires. `:451-452` "The layers' barrels re-export the new files": no layer barrel exists (`git ls-files application \| grep /index.ts$`: entries, model entries, `queues/` and `__tests__/testing/` only), and `:324-325` of the same file says a module's layers have none | keep the checklist as map; fix `:443`, `:451-452`; move the two requirements to rules or link them |
| U19 | 482-517 | Add a database, bucket or queue client | A, L (`kernel/CLAUDE.md:26`), S | procedure: fact + req (a client takes no key of its own) | `kernel/CLAUDE.md` bullets, `effect/layers.md` Applicability; agree | `layerClientFromUrl`, `layerClientFromAurora`, `layerS3BucketTest` exist | keep as map |
| U20 | 519-565 | Add a module, 6 steps | A, L (`layering.md:74`, `modules.md:26`), S | step 1 is a portable req (the guide's three lenses); steps 2-6 are facts | `modules.md#module-sits-in-its-subdomain-type` sends the reader here for how to pick; no rule holds the lenses (`git grep -i 'competitive\|lenses' -- .claude`: 0) | entries match `module-entries.md`; overrides match `biome.base.json` | move step 1 (the lenses) to `modules.md` as an ordered Applicability; keep 2-6 as map |
| U21 | 567-591 | Boundary guards table | A, S; no agent link | fact (tool configuration) | — | files exist | keep as project map |
| U22 | 593-619 | Known gaps | A, S; no agent link | fact: where review alone must look | `module-entries.md#other-layers-take-the-entries-names` (namespace import), `module-imports.md#test-support-stays-in-tests`; agree | not re-run | keep as project map |

Other checks of the whole file:
- Every literal path resolves. Relative ones were resolved against `application/core/chat/`
  (a shell loop over the backticked paths).
- Every `PascalCase` symbol exists in `*.ts`, except the neutral `CustomerInactiveError` of the
  example and the role words.
- Every internal `#anchor` resolves (`anchors.py`). The two external guide URLs were not fetched.

## 3. domain-map.md, unit by unit

No agent file links any of these units: reach is none, apart from a whole-file read. Only 1 of
313 code-editing subagents read the file.

| # | Lines | Unit | Kind | Same requirement in a rule; agree? | Code | Verdict |
|---|---|---|---|---|---|---|
| D1 | 1-9 | intro | fact (pointers) | — | — | delete with the file, or keep |
| D2 | 11-27 | subdomain types: how much modelling each gets | portable req (a guideline) + why | `modules.md:28` names "how much modelling" in a Purpose only; no rule holds the table | — | move the table into the rule that picks the type (`modules.md`) or into decisions.md as why |
| D3 | 29-38 | modules vs subdomains | fact (usage hosts two subdomains; no LLM module) | — | ok | merge into architecture.md (context map) |
| D4 | 40-50 | Aggregates table | fact (this app's aggregates, invariants, way in) | `layering.md#aggregator-writes-its-models`; agree | `chat-aggregator.service.ts` exists; `UserStore.create` (`user-store.service.ts:42`) | merge into architecture.md (map) |
| D5 | 52-63 | aggregator, controller, rule across aggregates | req restated (links `layering.md`, `service-roles.md`, `database.md#guards`) | agree with links; the rule-across-aggregates line is a side of group A1 | — | merge (links) |
| D6 | 65-81 | Building blocks → our unit → box | fact (this app's vocabulary mapping) + req-like boxes | `modules.md#layer-folders-by-entry-and-model` | **`:76` stale, confirmed:** `ChatMessager` sits in `services/facade/chat-messager/` and `application/core/chat/index.ts:2` exports it. **`:73` confirmed with a nuance:** `UserLlmUsageCalculator` sits in `services/facade/` and usage's entry exports it, while `ChatContextBuilder` (`services/chat/`) and `LlmUsagePeriodCalculator` (`services/llm-usage-period/`) are inner. So "not exported" is true of two, false of one | fix `:73`, `:76`; merge into architecture.md as map |
| D7 | 83-112 | Where a new piece goes, 13 questions | portable req (ordered list) | items 5-8 restate `composition.md` "Where a change goes" item 4, `use-cases.md`, `module-reactions.md#sync-call-or-event`; items 1-4 and 9-13 are in no rule | — | move to a rule (`composition.md` or `layering.md`), free of app names; the restated items become links |
| D8 | 114-129 | When writes must commit together | portable req + why | `writes-and-sends.md#writes-in-one-transaction`, `module-reactions.md#ordered-flow-is-a-use-case`; agree. Item 1 (two modules needing one transaction means a misplaced boundary) is in no rule | — | move item 1 to a rule; the rest → merge |
| D9 | 131-138 | Exported or inner service | req | `module-entries.md:38` says "a supporting module's `<Model>Store`"; domain-map says "supporting or generic" | **domain-map is right, the rule is stale:** `application/generic/user/index.ts` exports `UserStore`. The research filed this as A9 with the rule's edit; it is no doc stale spot | fix the rule (A9), then merge D9 into links |
| D10 | 140-157 | Where we depart from the guide | why (each a decision) | decisions.md entries; agree | — | keep as why (decisions.md or here) |

## 4. The research's stale spots: verdicts

| Spot | Research | Verified | Evidence |
|---|---|---|---|
| `architecture.md:253` | stale | **confirmed** | `user-chat-controller.service.ts`: no `ask`, `retry`, `Messager` (grep 0); `chat.handler.ts:13-14,59,64` |
| `architecture.md:367-386` | stale example (A4) | **confirmed** | `:373`, `:385` `transaction.run` over two modules; `use-cases.md:36-37`, `writes-and-sends.md:19` |
| `architecture.md:395` | `listen` absent | **confirmed** | `git grep -w listen -- '*.ts' ':!repos'`: no queue API; `packages/aws/queue/queues.ts:106,116` `handle` |
| `domain-map.md:73` | stale | **confirmed in part** | 1 of 3 calculators/builders is exported (`application/supporting/usage/index.ts`) |
| `domain-map.md:76` | stale | **confirmed** | `application/core/chat/index.ts:2` |
| `domain-map.md:136` | side of A9 | **refuted as a doc stale spot**: the doc agrees with the code; the rule is stale | `application/generic/user/index.ts`; `module-entries.md:38` |
| `architecture.md:443` | — (new) | stale | 6 store files, none at `services/` root |
| `architecture.md:451-452` | — (new) | stale | no layer `index.ts`; contradicts `:324-325` |

## 5. Could architecture.md be THE project map?

**Yes, by reach and by content.**
- Reach: it is the one doc the always-loaded `.claude/CLAUDE.md:8-9` calls the Map, and 6
  rules plus 5 workspace `CLAUDE.md` files link its anchors.
- About half of the code-editing agents read part of it (160 of 313).
- Its units are mostly this application's facts: folders, the import table, exemplar files,
  guards, known gaps and checklists. That is what the cascade puts in the project's map.

**Leave it** (requirements, to a rule written free of the application, or as a link):
1. U6a: "a module reaches its own files through `#<module>/…`, never its entry". It is
   review-only and in no rule.
2. U16: the use-case example. It is stale; a rule's example (neutral domain) or a link replaces
   it.
3. U15 and U17: the restated use-case requirements. Each becomes a link to `use-cases.md`,
   `modules.md` or `module-reactions.md`; the first-use-case folder steps stay as the map.
4. U18: "write each test before its code", "never a check after the read" and "comes later as a
   service composed over it". The first and third exist in `implementer.md:33` and
   `composition.md`; the second is in no rule.
5. U20 step 1: the three lenses. They are portable and fit `modules.md`.
6. U7 `:163` and U20 step 4: "the map gains a row". `.claude/CLAUDE.md` already requires it in
   general.

**Enter it** (this app's facts, now in domain-map.md, which no agent reaches):
1. D4: the aggregates table (module, root, invariants, way in).
2. D3: which module hosts which subdomain, and that the language model has no module.
3. D6: the building-block → unit → box table, fixed at `:73` and `:76`, as this app's
   vocabulary map.
- What goes elsewhere: the portable parts of domain-map (D2, D7, D8 item 1) go to rules. Its
  why (D10) goes to decisions.md or stays as a doc. domain-map.md could then be deleted or kept
  as a why page.

**Also to enter, unverified count:** app facts now inside rules, which the cascade would move
to the map. Examples:
- `naming.md`'s rows `.stack/.template/.app/.resource/.layer/.command` restate
  architecture.md `:273-283` (design.md:155);
- `module-imports.md#depend-toward-stability` names `generic/`, `supporting/`, `core/`;
- `module-entries.md` and `modules.md` name `@app-template/application/<module>` and
  `application/core/`.

I did not count these across all rules.

**Options for domain-map.md:**
- (a) Merge its facts into architecture.md, its requirements into rules, delete it. One map, and
  no unreached file. Its DDD vocabulary table then lives in a long file.
- (b) Keep it as a why/teaching page and link it from a rule that picks a box. It then reaches
  agents only through that link, and it stays a second place for the same facts (D4, D6
  restate the rules).
- (c) Leave it as is. 1 of 313 code editors read it, so its stale lines mislead almost nobody,
  and its unique requirements (D7, D8 item 1) bind almost nobody.
