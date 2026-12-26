# Are the import zones similar to what Biome held?

**Answer.** Yes in purpose and form: a list in the lint config that says which folder may not import what, with a message. No in mechanism (Biome compared the import's text, a zone compares the file it resolves to), in size (817 lines of Biome config against 31 zone lines), and in coverage: each holds things the other does not. The owner moved these boundaries out of lint on 2026-12-15; saying yes to the zones reverses that.

How this was checked: "seen" means a run of mine. Biome 2.6.8 (the version pinned at `99aec3b998^`, `package.json` catalog) was run on its last config (`git show 99aec3b998^:<file>`) over small planted files in `gates-simpler/biome-work/run`; the binary was the one already installed in the tree `rules-alignment-L0-rules`, only executed. The zones were run with Bun 1.5.0 in `gates-simpler/biome-copy`: `c0aa794b74` with the `bunfig.toml` part of `zones-v2.diff`, `bun install --frozen-lockfile`; the clean tree gave "No problems in 386 files".

## 1. What Biome held, by version

From every reachable commit that touches a Biome or `.grit` file (`git log --all -- '*biome.json' '*biome.base.json' '*.grit'`, each config parsed). "Blocks" are `overrides` entries with `noRestrictedImports`. No version used `noPrivateImports`.

| Commit, date | Blocks | Config lines | What changed for imports |
|---|---|---|---|
| `bd09b81d26`, 2026-10-15 (on `main` as `1bbdd1a417`, 10-16) | 9 | `biome.json` 303 | The start: layers `apps -> application -> infrastructure -> domain`, `packages/*`, no app imports an app, the web only its client and ui. Its message: "Write overrides as deny-lists of the layers above, so a new packages/* workspace needs no Biome change" |
| `b8ddd94336`, 10-15 | 9 | 363 | No `./` or `../` import; repeated in every block, because "Biome overrides on one file replace rather than merge their options" |
| `b7d6edf98c`, 10-29 | 12 | 471 | The HTTP contract, the domain's tests, the web's server entry |
| `aaf033494f`, 11-03 | 9 | base 313, imports.grit 87 | Code reorganised into modules. The blocks go per module layer (contract, domain, services, infrastructure, entry), use cases, `kernel/data`; the GritQL plugin starts: a part's files, and the rings of workspaces |
| `8172aa869c`, 11-22 | 12 | 473 + 84 | One block for each chat service whose reach differs |
| `8f08e9be12`, 11-26 | 14 | 607 + 84 | A domain no longer imports the kernel; the API contract gets a block |
| `341ef8c23a`, 12-11 | 14 | 610 + 104 | The `deployment` ring, in the plugin since 11-03, becomes `runtime` and admits modules' entries |
| `7c08e51ef2`, 12-12 | 14 | 624 + 104 | `infrastructure/` split into `queues/` and `adapters/` |
| `e059c1c526`, 12-16 | 17 | 767 + 148 | **The fullest.** `drizzle-orm` only in `data/`, a block for `data/`, the api's folders, one module through another's entries |
| `99aec3b998`, 12-19 (on `main` as `4e31a77c48`, 12-22, PR #152) | 0 | 0 | Biome removed |

So its fullest and its last form are the same: 767 lines of `biome.base.json`, of which the 17 import blocks take 669, plus 148 lines of `biome-imports.grit` (counted). `docs/research/biome-to-bun.md:37-38` gives 777 and 166; I found no reachable commit with those numbers.

### The last version, entry by entry

`.misc/lint/biome.base.json` at `99aec3b998^`:

| Lines | Importer | Held |
|---|---|---|
| 75-94 | `apps/web/**` | of the workspace only `packages/ui` |
| 95-132 | `application/*/*/domain/index.ts` | only `packages/schema`; of its module only `.model`, `-state`, `.util` files |
| 133-168 | `application/*/*/index.ts` | no workspace, no `@effect/*`; only `services/facade/` and the `.llm` adapter |
| 191-225 | `application/*/*/data/**` | only `kernel/data`, `packages/{db,schema}`; no other layer |
| 226-258, 259-290 | `domain/**`; its tests | only another module's `/domain` and `packages/schema`; no layer above; tests also test support |
| 291-317 | `apps/rest-api/**` | only `effect`, a module's `/domain`, its own files |
| 318-371, 372-416 | `services/**`; its tests | only `packages/{schema,db}`, `kernel/data`, `kernel/llm/model`, modules' entries; of `db` only `DbTransaction`; no `Database`, relations, migrations; no `queues/` or `adapters/` |
| 417-711, six blocks | six blocks for one or two named files each (`llm-price-refresher`, the messager, the replier with the context builder, the title generator, two tests) | the same list repeated with one exception |
| 712-740 | `queues/**`, `adapters/**`, their tests | no `services/`, no `drizzle-orm` |
| 741-765 | `kernel/data/**`, tests aside | only `packages/*`, no other kernel part |

`.misc/lint/biome-imports.grit` at `99aec3b998^`, which reads the importer's part from its file path: another part only through its entry, never a file of it; `packages/` no other workspace; an app no other app but the contracts; `runtime` a short list; an api folder only its own files and its own module; a module another only by its entry, `/domain`, `/testing`; no relative path.

Each message names the rule it stood for: `dependencies-point-one-way`, `module-publishes-a-small-surface`, `one-owner-per-record`.

## 2. Why it was removed

- The owner's words, recorded under "Settled by the owner on 2026-12-15" in the lab `ddd-structure` (`git show 6b42529240:docs/tickets/2026-12-15-1439_ddd-structure/lab.md`, line 168 and lines 180-181): "Architecture rules live in `.claude/rules`, held by review; no new architecture guard in Biome (owner: "rules should leave in rules, not biome about achitecture")."
- `docs/knowledge/decisions.md`, "Guards are configuration" (at `24c93ca8e6^`): "a new kind of architecture constraint is a rule line in `.claude/rules` held by review, not a new Biome or GritQL guard (the owner, 2026-12-15)".
- Roadmap 38 `bun-lint` (at `593f8fadc0`): "which folder may import which is held by `.claude/rules/` and review, as the owner decided on 2026-12-15."
- The research's reasons (`docs/research/biome-to-bun.md:59-68`): porting needs a JS plugin of 140 lines for the part checks; "an override replaces a rule's options rather than merging them, so each of 15 blocks repeats the shared bans"; the config "changed in 47 commits since 2026-11-03, 28 of them on 2026-12-14 and 15, mostly paths rewritten after folders moved" (its count, not rerun). It weighed `no-restricted-imports`, not `import/no-restricted-paths`.
- One exception was kept: on 2026-12-19 the owner said "2. Граница apps/web. OK" to the web's zone (`docs/tickets/2026-12-19-1057_bun-lint/lab.md:515-517`).
- On 2026-12-25 part 479 ("ok" to four decisions in one message) lifted the decision of 2026-12-15 (`request.md:4799`, L23's notes in `lab.md`).

## 3. The two mechanisms

| | Biome | Zones |
|---|---|---|
| The importer | a glob on its path (`includes`); the plugin read the absolute path | a path or glob (`target`) |
| The imported | the text of the import: gitignore-style patterns (`patterns` in Biome 2.6.8's `configuration_schema.json`), or a regex in the plugin | the real file the import resolves to (`from`) (L23's notes; the seen results fit) |
| Several entries on one file | the last replaces the earlier, so bans were copied into each | each zone stands alone |
| Imported names | yes, `importNamePattern` | no |
| Config | 669 + 148 = 817 lines | 31 zones, one line each, and 4 comment lines, beside the web's one |
| A folder renamed | silent (seen: `services/` as `svc/`) | silent (seen: the same) |

## 4. What each refuses

The same import planted under both (seen, unless marked "config"). Biome's folders were those of its time (`data/`, `adapters/`); today's are `infra/data/`, `infra/adapters/`.

**Both:** `domain/` importing the kernel; `services/` importing `kernel/config`; `infra` (then `adapters/`) importing `services/`; a file behind another module's entry (`#usage/…` from chat); `kernel/config` importing a file of `kernel/llm`; the api's `chat/` importing `health/`; `packages/schema` importing a file of `db` (for the zones, this one and `kernel/config` by file are from L23's table; I planted them by entry). By config also: the web and packages, `data/` and what it takes, `drizzle-orm` only in the data layer, a module's entry importing no workspace, the contract taking only `/domain`.

**Only the zones:**

- `generic` importing `core`, `supporting` importing `core`.
- An app importing `kernel/data` outside its `<app>.layer.ts`.
- `packages/schema` or `packages/config` importing `packages/db` by its entry; `kernel/config` importing `kernel/llm` by its entry; `kernel/data` importing `packages/aws/queue`.
- A table importing a file that is no table.
- `domain/` importing a library such as `@effect-aws/client-sqs` (Biome banned listed packages, the zone allows `effect` and `type-fest` alone).
- Test support in production code through `#testing/…`. Biome refused only the `@app-template/packages/testing` form in `services/`.

**Only Biome** (as `zones-v2.diff` stands):

- An api folder but `chat/`: `health/` importing `#api/chat/chat.handler`. L23's question 2 would add these folders.
- A file behind the entry of `db` from `aws`, or of `kernel/config` from `kernel/llm`. Question 2 also covers these.
- `services/` importing `queues/` or `adapters/`, but for named services. L23 leaves it to review: a role service may, by what the class is.
- Which names are taken: `DbTransaction` alone of `packages/db`.
- `runtime/common/` importing `kernel/llm`. L23 leaves `runtime/` for later.
- `vi.mock('#usage/…')` and `import('#usage/…').X` inside a type: the plugin saw them. The `noRestrictedImports` blocks missed both forms, and the zones do too.

An app importing another app, and `packages/` importing another workspace, need no zone: TS2307 refuses an undeclared workspace (`architecture.md`, Dependency rules; not rerun).

## 5. The answer in five lines

1. Yes, it is similar: both are lint config that refuses an import from one folder to another, and the main module boundaries are the same ones.
2. A zone checks the real file, not the import's spelling, so it needs no copy per spelling: 31 lines instead of 817, with no block for a single service.
3. The zones add what Biome never held (module types, the data layer in apps, order of packages, test support) and leave out some of what it did (four api folders, `runtime/`, services to queues, imported names).
4. The old weakness stays: rename a folder and the ban goes silent, in both. With question 8's test dropped, only review sees that.
5. Saying yes reverses his decision of 2026-12-15, "rules should leave in rules, not biome about achitecture". Part 479 already lifted it, inside one "ok" to four decisions, so it is worth naming.

### If his "ok" can be read two ways

- He accepts the zones as described. Cost: 31 lines, and a line to edit when a folder named in one moves.
- He only says he understood what a zone is. Cost of asking once more: one question; nothing of L23 is built yet.

A smaller choice exists: only the zones for the lines a wrong import breaks most often. I have no count of past breaks, so I cannot say which those are.

## Unverified

- Biome on whole old trees: I ran its last config on planted files, not on the code of that time. Earlier versions were read, not run.
- The zones I did not plant are taken from L23's table, which says each was seen refusing. I replanted 27 imports.
- The research's "47 commits" and its 777 and 166 lines.
- Commits that exist on no reachable branch (the squashed work of `spend-limits`, for one) are not in the table.
- Why the linter resolves as it does: the rule is native to Bun and its source was not read.
