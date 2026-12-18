# Rules alignment

Flow: lab

## Intent

[N:ai] Proposed, for the owner to rewrite: the code says what the rules installed by
`rules-cleanup` ask at each of the 465 places of the list, or the place goes to the owner where
the rule asks the wrong thing. An operator sees Postgres refuse what the code refuses (an unknown
model, a blank message, a malformed JSON document), a user's delete take their chats, a deploy
without the api's URL fail naming it, and the local SQS client take its settings from the stack.
A reader meets one name per fact and one form per kind. Known of the shape: one `init`
regenerated, one `make reset` per local stage on the owner's word, no new dependency.

The owner's words: "One branch, refactor/rules-alignment, each step a PR into it. A step is one
rule or a group of close rules. […] Strict places first […] each with a test that fails before
its change where the break is a behaviour. Form places after, with no behaviour change."

No-gos: "A place that shows the rule asks for the wrong thing is not fixed in code: put it to me
with both options and their cost" (the owner); "a rule's new text, unless a place shows the rule
wrong; new behaviour" (the entry).

## Context

The entry: [roadmap #40](../../knowledge/roadmap.md#40-rules-alignment) as read at `303302199d`.
It asks that "each place where the code and a rule differ ends as a change of the code, or, where
the place shows the rule asks for the wrong thing, as a detail or a change of the rule on the
owner's word", with the check "the list below is empty and `make check` passes", and leaves out
"a rule's new text, unless a place shows the rule wrong; new behaviour".

**The idea: is the list still the work?**

- [A:ai] The list was judged against the text of `aed93b0faa` (L1.9, `research/final/`), not of
  `fc554c4f7a` as the entry says: `git cat-file -e fc554c4f7a:…/research/final/alignment.md`
  fails, and the list's `Tier:` lines match `final/*.md` at `aed93b0faa` word for word. No source
  file changed since: `git diff --name-only aed93b0faa main -- application kernel packages apps
  runtime scripts ':!*.md'` is empty, so each `path:line` holds. The entry's line "since the list
  was made (2026-12-17, at `fc554c4f7a`)" is off by one commit.
- [A:ai] Of the 28 rules, 6 changed meaning between that text and `main` (`git diff --no-index
  --word-diff` of each block): `comment-says-why`, `verb-marks-the-kind-of-work`,
  `one-concept-one-form`, `effect-module-for-the-shape`, `test-support-lives-with-its-users`,
  `repository-question-is-a-where`. No listed place drops out. Six places are new, all form:
  four test-support docs that name their role "mock" or "Fake", roles the installed
  `comment-says-why` no longer lists (`chat-repository.test-fake.ts:12,38,57`,
  `user-llm-usage-meter.test-fake.ts:9`), and two `aggregate` methods the installed
  `verb-marks-the-kind-of-work` names `sum` (`llm-usage.repository.ts:36`,
  `llm-usage-store.service.ts:28`, with six callers). **The scope is 465 places: 62 strict, 403
  form.** PR #127 touched no rule of the 28.
- [A:ai] Two listed places read two ways under the installed text, by the researcher's reading
  alone: `packages/db/db-transaction.ts:4` (`one-concept-one-form`: `packages/db` holds no other
  service to be its neighbour) and `kernel/data/data-where.ts:33-35`
  (`effect-module-for-the-shape` against the new "a predicate handed to a combinator is a
  callback").
- [A:ai] Nothing shows a second agent confirmed the 62 strict places: `final/cross-check.md` §5
  checked the merge of the five lists, not the places; `check-code-*-r1..3.md` predate the list.

**The requirements**

- [A:ai] No command shows "the list is empty". The five per-pass lists and their scan scripts
  were never committed; they lay in another session's scratchpad and are copied to
  [research/found-by/](research/found-by/). Every scan re-run on `main` gives the list's count,
  but each is a heuristic whose hits include accepted lines, so none reaches zero; four groups
  were found by reading. The ways to show the end: a probe per row for its old text (about 40
  rows have none), the scans against a list of kept exceptions, or a closing review against the
  list.
- [A:ai] Of the 62 strict places: 26 add or tighten a test only, 14 change a signature only, 11
  change behaviour (5 of them only under one of the row's two options), 8 are schema, 2 tooling,
  1 a comment. Fifteen rows offer two options the owner or a Shape picks: the 7 of
  `behaviour-only-as-asked` ("stated as asked", or the code changes), the 6 of
  `parameters-readable-at-the-call` (a branded type, or an options object), 2 of
  `test-support-lives-with-its-users`.

**The risks**

- [A:ai] No deployed database exists (`roadmap.md:145`, "Built, never run on AWS"), so no
  migration can fail on stored rows and no deployed contract moves. The schema rows regenerate
  the one `init` migration (`database.md:383-390`), which costs **every local stage one
  `make reset`**, the owner's local data with it; all schema rows in one step make it one reset.
- [A:ai] No path of today's code writes a row a listed `check` or key would refuse (each column's
  write read). The `model` checks make each new model a migration once a database is deployed,
  which the rule asks for; `llm_prices` keeps retired models too, as the refresher deletes none.
- [A:ai] Four rows break visible behaviour under one of their options: a `null` token count as a
  failure fails a billed reply (`llm.client.ts:93-94`; the provider's type declares it nullable,
  `@effect/ai-anthropic` 4.2.1 `Generated.ts:14939-14980`); an absent `.env`, Alchemy file or
  `app.env` as a failure breaks `make worktree`, `worktree-remove` and `make reset`
  (`worktree.service.ts:143,185`, `stage.service.ts:86`).
- [A:ai] One target looks wrong: `apps/web/vite.config.ts:84` as an object literal indexed by
  `command` evaluates the `serve` row under `vite build`, which reads no api address (`:20-26`)
  and would fail. One rule reads two ways: `one-source-per-fact` at `vite.config.ts:28,45`.
- [A:ai] `packages/aws/queue/message-queue.ts:97` is an order of work, not a pull of two rules:
  neither forbids the other's code. The other 17 places under two rules agree.
- [A:ai] "Named log line" (26 rows) changes the shared `recordLogs`
  (`packages/testing/log.test-fake.ts:16-21`): 23 call sites in 11 test files.
- [A:ai] No guard on `main` refuses a listed target form, and each Effect name the targets use
  exists at the pin (`repos/effect` 4.2.1). No new dependency.

**The constraints**

- [A:ai] Estimates from samples, in diff lines: `comment-says-why` 470–1040, `case-reads-whole`
  440–1300, `test-support-lives-with-its-users` 270–675; each passes a step's ~400 lines and
  splits. Every other rule fits one step, several small ones together.
- [A:ai] 67 of the 152 files sit under two or more rules; in the order "strict first, then the
  list's order" 186 rows sit in a file an earlier group edits, so a later step finds its rows by
  their text, not their line. Steps stack, so only steps of disjoint files build side by side.
- [A:ai] `make check` was recorded at 26–31 s and `make test-e2e` at 8–25 s
  (`docs/research/alchemy-native-apps.md:282-283,398`), dates unknown.
- [A:ai] The roadmap's `Later` names the same places at `:857` (the `retryAfter` case), `:1054`
  (`LlmUsage`'s `FieldExcept`), `:489` (the `.as<string>()` workaround), `:1112` (`aggregate`
  against `sum`).

**Open**: whether any local stage holds data the owner wants kept; whether floci always returns
`VisibilityTimeout` (`queue-poll.ts:111`).

## Fit

**Already there:** the pair key's target `messages_id_chat_id_unique`
(`kernel/data/chat/message.table.ts:32`); three `Model.FieldExcept` fields of `LlmUsage`
(`llm-usage.model.ts:23,24,47`); `Where.encode` turning a list into `{ in }`
(`kernel/data/data-where.ts:19-20,45`), an empty one rendered `1 = 0`
(`repos/drizzle/drizzle-orm/src/sql/expressions/conditions.ts:298-302`); a fact below the web
(`packages/ui/ui-api-route.ts:10`); a total table whose rows are functions
(`runtime/app.stack.ts:21`). No e2e deletes a parent
(`git grep -n "\.delete(\(users\|messages\|chats\|runs\))" -- '*__e2e__*'` finds none), and no
Lambda takes `MessageQueue.layerClient` (`git grep` finds `api.layer.ts:89` and
`workers.main.ts:27` alone).

**Decisions:**

1. The size, of Options: minimal, medium or full; for medium and full, the form places cut by
   rule or by folder.
2. `one-concept-one-form` at `packages/db/db-transaction.ts:4` and
   `packages/schema/schema-row-codec.ts:89`: its Subject is "a new name or signature", and both
   names exist. A (recommended): both rows dropped as a misreading, ended by a detail in the
   rule's Applicability, "a name the codebase already has is no new name: it is judged only
   where a change renames it". B: `Transaction` → `DbTransaction` and `RowCodec` →
   `SchemaRowCodec`, 12 and 13 files (`git grep -lw`) and four `CLAUDE.md` lines.
3. `effect-module-for-the-shape` at `kernel/data/data-where.ts:33-35` reads two ways: "a
   predicate handed to a combinator is a callback … outside this clause" covers `isWhereRange`'s
   body, or the argument at `:46` alone. Recommended: the row stands, with a detail that the
   sentence binds the argument at the call; or no detail.
4. `one-source-per-fact` against a key's name checked by `satisfies` against a union of names,
   outside the list: `kernel/config/config-stage.ts:28` and 12 more places in `app-env.ts`,
   `config-stage.ts`, `web.app.ts:97`, `stage-command.ts:37`, `stage.service.ts:111`,
   `worktree-setup.ts:39`. Another member still compiles there, so it is a copy. A
   (recommended): the code changes there too, `AppEnvKey` and `AlchemyStageKey` values each
   reader reads, about 60 lines in L3. B: a detail, "a literal checked by `satisfies` against
   its source's union is compared by the type check".
5. The rule edits, each on the owner's word: the `paths:` the two `.misc/lint` scripts read
   anchored (`tests/checks.md`: `/biome.json`, `/Makefile`, `/package.json`, `/tsconfig.json`,
   `/tsconfig.base.json`; `principles/comments.md`: `/Makefile`, `/tsconfig.base.json`,
   `/*.ts`) and each detail taken of 2 to 4. Once they land,
   `toolkit-replays-on-the-owners-word` asks once about the replays.
6. Two `CLAUDE.md` lines the web's key names in `packages/ui` make false: `apps/CLAUDE.md:45-46`
   ("Its Vite reads `API_PROXY_URL` and `WEB_PORT` by name … as the web declares no kernel") and
   `packages/CLAUDE.md:3` ("A package knows no app"), which gains the names the web and the
   kernel both read.
7. First of their kind: `StackOutput`, `webEnvKey`, `serverByCommand`, `QueueHandlers.forEach`,
   `kernel/data/__e2e__/user/`, `scripts/__tests__/worktree/worktree.model.test.ts`, the
   `GitDirs` decode (searched `Schema.decode` in `scripts`), the JSON `check`s (searched `jsonb_`
   in `kernel/data`), a where key admitting `{ in }`. Data-model rows: the constraints below,
   `LlmUsage`'s fields, the price where.
8. Never deferred, a loss of stored data: regenerating `init` costs every local stage one
   `make reset` and its data. Each reset runs on the owner's explicit word alone; the lab runs
   none. No deployed database exists (`roadmap.md:145`).
9. Open: Assumed (a), (e), (f). Decided: 6.

**Cut 1, across the layers** (a unit added, or one whose exported form changes):

- `runtime/`: `StackOutput.ensureDefined(what)` in `runtime/common/stack-output.ts`, by
  `Output.mapEffect` (`repos/alchemy/packages/alchemy/src/Output.ts:272`) to the value or a
  defect naming `what`, for reads at deploy time, in place of the casts at `app.stack.ts:134`
  and `aurora-database.template.ts:135-136` and the `WORKAROUND` at `:132`; first of its kind,
  searched `git grep -n "Output\.\(map\|mapEffect\)" -- runtime`; its group's neighbour
  `runtime/common/resource-name.ts:2`. `ResourceName.project` an exported top-level constant
  (neighbour `kernel/config/config.ts:7`).
- `apps/`: `serverByCommand = { serve: () => …, build: () => ({}) } as const satisfies
  Record<ConfigEnv['command'], () => ServerOptions>` (neighbour `runtime/app.stack.ts:21`): the
  list's target at `vite.config.ts:84`, an object literal, would run
  `Effect.runSync(apiProxyUrl)` under `vite build`, which reads no address (`:24`). The web
  reads `webEnvKey.apiProxyUrl` and `webEnvKey.webPort`. `api.layer.ts:89` and
  `workers.main.ts:27` provide `MessageQueue.layerClientFromConfig(AppEnv.awsClient)`.
- `scripts/`: `isSecret` reads `anthropicApiKeyName`; a case in `worktree-setup.test.ts`
  comparing `mainPortBase` with `Makefile:20`; a new `worktree.model.test.ts`, `StageName`
  against the installed Alchemy's `STAGE_NAME_PATTERN` on one table of names;
  `GitDirs = Schema.Tuple([Schema.String, Schema.String])` in `worktree.model.ts` (neighbour
  `StageName`, `:5`), which `worktree.service.ts:111` decodes `Str.split`'s list into, so
  `WorktreeState.isLinked` and `WorktreePolicy.ensureLinked` take `GitDirs`, `ensureLinked`
  hands back the checked `dirs` and its caller reads `commonDir` with no default;
  `ensureClean(tree, { status })`, `buildStage(app, { name })`, `parsePortBase(dotEnv,
  { path })`, `readGit(args: ReadonlyArray<string>, { tree })`.
- `application/`: `ChatContextPolicy.isOverLimit(size, { tokensLimit })`; `runMoves` moves to
  `chat/__tests__/testing/chat.test-util.ts` and `withNewest` to `chat.test-fixture.ts`. Usage:
  cut 2.
- `kernel/`: `anthropicApiKeyName` in `config/config.ts`, read by `anthropicApiKey` (`:11`);
  `AppEnvKey` takes `webEnvKey`'s values; four `AppEnv` keys (endpoint, region, credentials) in
  the form Decision 4 gives, read together by `AppEnv.awsClient` (neighbour `app-env.ts:37`);
  `AppEnv.fileName` an exported top-level constant; `buildHostName(stage, { domain })`.
- The constraints, one `init` regenerated: `chats.user_id` takes `onDelete: 'cascade'`;
  `chats_title_check` adds `char_length(title) <= 120`; `messages_text_check`,
  `btrim(text) <> ''`; `runs_assistant_message_id_chat_id_fk` in place of `:55` (neighbour
  `run.table.ts:76-80`); the two `model` checks (cut 2); the JSON `check`s, each
  `<column> is null or jsonb_path_exists(<column>, '$.<key> ? (…)')` per field
  (`chats.context`: `compacted` a string, `headMessageId` a string of a UUID's form;
  `runs.failure`: `cause` a string; `runs.usage`: `model` a string, the four counts numbers
  that equal their floor within `Number.isSafeInteger`'s bounds, as `Schema.Int` is at
  `repos/effect/packages/effect/src/Schema.ts:7995`). **Claimed:** Postgres's semantics read,
  not run, so the schema step opens with a probe. An e2e case per constraint, one with a
  missing key per JSON column, and the parent-delete cases in `chat.entity.e2e.ts`,
  `run.entity.e2e.ts`, `llm-usage.table.e2e.ts` and a new `__e2e__/user/user.table.e2e.ts`
  (neighbour `__e2e__/llm/llm-usage.table.e2e.ts:39`).
- `packages/`: `webEnvKey = { apiProxyUrl: 'API_PROXY_URL', webPort: 'WEB_PORT' } as const` in
  `packages/ui/ui-env-key.ts` (neighbour `ui-api-route.ts:10`); `MessageQueue.layerClient`
  becomes `layerClientFromConfig(config: Config.Config<Pick<SQSService.Config, 'endpoint' |
  'region' | 'credentials'>>)`, a `Layer.unwrap` over the read as `kernel/llm/llm.client.ts:50-55`,
  since `SQSService.layer` takes a plain object (`@effect-aws/client-sqs` 2.0.0
  `SQSService.d.ts:126`); `QueueHandlers.forEach(run, options)` (neighbour `queues.ts:253`);
  `recordLogs`' lines take named fields, 23 call sites in 11 test files and
  `application/CLAUDE.md:98`; the S3 limit case, 1000 keys and 1001, every key gone, in
  `packages/aws/s3/__e2e__/s3.client.e2e.ts`; exported test layers end in `Test`.
- `.misc/lint/`: inside `markdownlint-cli2.mjs:101-105` and `rule-filters.mjs:40-42` alone, each
  shown by a probe.
- Renames other files use: `buildUsageTokensSize`, `buildTokensSize`, `buildWithContext`,
  `buildEstimated`, `getRetryAfter`, `getQueueName`, `toHandledOf`, `toQueueHandlers`,
  `buildRenewedKeys`, `signUrl`, `sum`; those of `one-concept-one-form` as Decision 2 ends.
- No unit added, each group one kind of edit: `comment-says-why`, a doc rewritten;
  `case-reads-whole`, a case's body; `effect-test-comparators` and the form places of
  `assertion-sees-what-it-claims`, an assertion; `effect-function-form`,
  `effect-generator-form`, `callback-is-a-lambda`, `effect-module-for-the-shape`,
  `absence-spelled-by-its-kind` (its form place), `static-calls-static-by-class-name`,
  `service-key-is-unique-by-its-path` and the tables at `stage.service.ts:90` and
  `llm-call.ts:12`, a body's inner form; `test-support-lives-with-its-users`, a helper inlined;
  `test-checks-a-requirement`, an edge case in an existing file.

**Cut 2, through `application/supporting/usage` and `kernel/data/llm`:**

- Tables: `llmPriceModels` declared in `llm-price.table.ts` (neighbour `llm-usage.table.ts:21`);
  `check('llm_prices_model_check', inArray(table.model, llmPriceModels))` and
  `llm_usages_model_check`, the values written into the SQL
  (`repos/drizzle/drizzle-kit/src/dialects/postgres/drizzle.ts:614`). A `check`, not a `pgEnum`
  as the four closed-set neighbours: an enum column maps to `Schema.Literals`
  (`repos/drizzle/drizzle-orm/src/effect-schema/column.ts:359-366`) against the domain's
  `Schema.String` (`llm-price.model.ts:25`); read, not compiled.
- `data/llm-price.entity.ts`: `LlmPriceEntitySelectWhere` requires `model` as a value or
  `{ in: […] }`, as Assumed (f) ends; first of its kind, searched `Keyed<`.
- `data/llm-price.repository.ts`: `selectMany: (where: LlmPriceEntitySelectWhere) => …`, its
  body `.where(DbFilter.encode(llmPrices, where))` (neighbour `selectOne`, `:46`).
- `aggregate` → `sum`: `data/llm-usage.repository.ts:36` and
  `services/llm-usage/llm-usage-store.service.ts:28`, the spans with them; callers
  `llm-usage-global-budget-limiter.service.ts:32`, `user-llm-usage-calculator.service.ts:29`,
  three unit tests, one e2e.
- `services/llm-price/llm-price-store.service.ts`: `list()` → `getMany(where:
  LlmPriceManyWhere)`, `{ readonly model: ReadonlyArray<LlmPrice['model']> }` (neighbour
  `message-store.service.ts:16,28`); `services/facade/llm-price-refresher.service.ts:38` reads
  `prices.getMany({ model: … })` of the listed models, `LlmPricePolicy.diff` returning the same
  sets.
- `domain/`: `LlmUsage`'s `outcome`, `model`, the four counts, `costNanousd` and `costEstimated`
  take `Model.FieldExcept(['update','jsonUpdate'])`; `LlmUsageCost.estimate` → `buildEstimated`;
  the comment at `llm-price.model.ts:20-23` says a new model is a migration of the two checks.

**Assumed:**

- open: [N:ai] Assumed: (a) the 7 places of `behaviour-only-as-asked`, the owner saying which
  were asked. `worktree.service.ts:143,185`, `stage.service.ts:86` and `llm.client.ts:93-94`:
  stated as asked, since a failure there breaks `make worktree`, `worktree-remove`,
  `make reset` or a billed reply. `worktree-policy.ts:31`: the `GitDirs` decode removes the
  default. `queue-poll.ts:111`: waits for a run on floci.
- open: [N:ai] Assumed: (e) a `recordLogs` line is `{ level, message, annotations, error? }`,
  the annotations nested, not spread beside `level`, and required as always recorded.
- open: [N:ai] Assumed: (f) the where of a list of keys: a type local to `llm-price.entity.ts`
  (picked), or a sibling of `Keyed` in `packages/db/db-filter.ts`, `Keyed` itself not widened.
- decided: [N:ai] Assumed: (b) an options object for all six, by `minimal-inside-each-unit`.
- decided: [N:ai] Assumed: (c) `insertUser` and `insertOwnedChats` inlined, by
  `test-support-lives-with-its-users`.
- decided: [N:ai] Assumed: (d) the models a `check` accepts are a list in the table's file, by
  `one-source-per-fact` (a storage constraint that backs a model's rule is no copy).
- decided: [N:ai] Assumed: (g) the composition root passes the endpoint, the region and the
  credentials, by `setting-read-by-who-knows-it`; against the shaper's first pick.
- decided: [N:ai] Assumed: (h) `QueueHandlers.forEach`, by `effect-module-for-the-shape`.
- decided: [N:ai] Assumed: (i) the Alchemy pattern read from the installed file, by
  `library-facts-from-the-pinned-version`.

## Options

465 places: 62 strict, 403 form. Every size in diff lines is an estimate from Context's
samples; none was measured.

**Minimal: the 62 strict places, about 1,300–1,800 lines, 6 steps.**

| Step | Places | Goal | Visible, and red before | Lines | Stacks on |
|---|---|---|---|---|---|
| L1 | 15 | The schema: `invariant-held-by-the-database` 10, `stored-record-declared-once` 1, the parent deletes 4; `init` regenerated | `make test-e2e`; red before: a blank text, an unknown model, a JSON document with a missing or mistyped key, a 121-character title, another chat's reply, a user's delete refused while a chat names it | 450–650 | the branch |
| L2 | 6 | The catalogue's where | `llm-price.repository.e2e.ts` reads by a list and leaves out a stored model not in it | 120–180 | the branch |
| L3 | 8+1 | `one-source-per-fact` 4, `setting-read-by-who-knows-it` 1 with its layer's name, the total tables 3 | no break is a behaviour: the comparing tests, `make check`, a run of `make app-start MODE=local` | 250–350 | the branch |
| L4 | 16 | `behaviour-only-as-asked` 7, `absence-spelled-by-its-kind` 3, `parameters-readable-at-the-call` 6 | red before: a git output of one line is refused, where it gives `.` today | 250–350 | L3 |
| L5 | 15 | The strict test rows: `test-checks-a-requirement` 3, `assertion-sees-what-it-claims` 12 | the cases; a red one shows a bug, put to the owner | 180–250 | the branch |
| L6 | 2 | The two lint scripts | a probe: an anchored filter matches the root's file, not a nested one | 40–80 | the branch |

Trade-offs: every harm the rules name is fixed at about a third of the work. Risks: the one
`make reset` a stage; L1's claimed Postgres semantics. To `Later`: the 403 form places as a
roadmap entry, on the owner's word; the entry's check ("the list is empty") is not met. Its end:
a closing review against the 62 rows and the failing-first tests.

**Medium: and the 90 form places that change an exported name or a shared helper, about
2,300–3,300 lines, 10 steps.** L7 (33) the names: `verb-marks-the-kind-of-work` 13,
`one-concept-one-form` 2, `operations-grouped-by-meaning` 4,
`service-key-is-unique-by-its-path` 2, `layers-are-statics-of-their-service` 5,
`static-calls-static-by-class-name` 6, `argument-shapes-derive-from-the-model` 1. L8 (31)
`recordLogs`' named fields with its log assertions, their partial calls and the recorded-call
tuples. L9 and L10 (26) `test-support-lives-with-its-users`, the two shared moves, then the
inlines. Trade-offs: no name stays that a later change would copy wrong. To `Later`: 312 form
places (comments, case bodies, comparators, Effect forms). Its end: a `git grep` of each old
name empty, and the closing review.

**Full: all 465, about 3,800–6,000 lines, 19 steps.** L11–L13 `comment-says-why` 140; L14–L16
`case-reads-whole` 44; L17 `effect-test-comparators` 46; L18–L19 the Effect forms 82
(`effect-function-form` 33, `effect-module-for-the-shape` 27, `callback-is-a-lambda` 19,
`effect-generator-form` 2, `absence-spelled-by-its-kind` 1). Risks: the rework of stacked steps.
Its end: a closing review against the whole list and the scans with kept exceptions, as about 40
rows have no old text to probe.

**The cut of the form places, in medium and full.** By rule, the owner's proposal: a step reads
as one rule, but 67 of the 152 files sit under two or more rules and 186 rows sit in a file an
earlier group edits, so the steps stack, find their rows by text and build one after another. By
folder, the Design pass's: the strict steps stay by rule and the form places go a folder a step
(`packages/testing` and `aws`, `packages/db` and `schema`, `kernel`, `application/core`,
`application/supporting` and `generic`, `apps`, `runtime` and `scripts`), each file edited once
and disjoint folders built side by side, a reviewer reading several rules in one diff.

## Map

Full, the form places cut by folder. L1–L6 are the strict places by rule; L7 the exported names,
whose callers cross folders; L8–L14 every other form place of a folder, each file edited once.
A form step's places are counted from the list by its paths and drawn at its Shape; one past
~400 changed lines splits there.

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | The schema (15 places): the constraints of `invariant-held-by-the-database`, `LlmUsage`'s `FieldExcept` fields, the parent-delete cases, `init` regenerated · visible: `make test-e2e`, each new case red before | minimal | build | in progress |
| L2 | The catalogue's where (6) · visible: `llm-price.repository.e2e.ts` reads by a list and leaves out a stored model not in it | minimal | build | todo |
| L3 | `one-source-per-fact` 4, `setting-read-by-who-knows-it` 1 with its layer's name, the total tables 3 · visible: the comparing tests, `make check`, `make app-start MODE=local` | minimal | build | todo |
| L4 | `behaviour-only-as-asked` 7, `absence-spelled-by-its-kind` 3, `parameters-readable-at-the-call` 6 · visible: a git output of one line refused, red before | minimal | build | todo |
| L5 | The strict test rows: `test-checks-a-requirement` 3, `assertion-sees-what-it-claims` 12 · visible: the cases | minimal | build | todo |
| L6 | The two lint scripts (2) and the anchored `paths:` of two rule files · visible: a probe, an anchored filter matches the root's file and not a nested one | minimal | build | todo |
| L7 | The exported names: the verbs of `verb-marks-the-kind-of-work` (13), `Transaction` → `DbTransaction`, `RowCodec` → `SchemaRowCodec`, the layers' names · visible: `git grep -w` of each old name empty | right | build | todo |
| L8 | Form, `packages/testing` and `packages/aws` (about 76 places), `recordLogs`' named fields first · visible: `make check`, no case's name changed | right | build | todo |
| L9 | Form, `packages/db` and `packages/schema` (about 16) · visible: as L8 | right | build | todo |
| L10 | Form, `kernel` (about 45) · visible: as L8 | right | build | todo |
| L11 | Form, `application/core` (about 108) · visible: as L8 | right | build | todo |
| L12 | Form, `application/supporting` and `application/generic` (about 35) · visible: as L8 | right | build | todo |
| L13 | Form, `apps` (about 71) · visible: as L8 | right | build | todo |
| L14 | Form, `runtime` and `scripts` (about 61) · visible: as L8 | right | build | todo |
| L15 | Later: the items of the open list the owner picks | hard | build | todo |

## L1 — The schema

### Shape

**Examples:**

- `invariant-held-by-the-database`
  - Given a user with a chat. When a statement deletes the user. Then the chat is gone. Seam:
    `kernel/data/__e2e__/chat/chat.entity.e2e.ts`.
  - Given a chat. When a script stores a message whose text is a tab and a line break. Then Postgres
    refuses it through `messages_text_check`. Seam:
    `kernel/data/__e2e__/chat/message.entity.e2e.ts`.
  - Given a done Run and its reply. When its usage is stored without `outputTokens`. Then Postgres
    refuses it through `runs_usage_check`. Seam: `kernel/data/__e2e__/chat/run.entity.e2e.ts`.
- `stored-record-declared-once`
  - Given the usage model. When code reads `LlmUsage.update`. Then it holds none of `outcome`,
    `model`, the four counts, `costNanousd` or `costEstimated`. Seam: `make typecheck` only. There
    is no case, because no code builds a usage's update (`git grep -n
    "LlmUsage\.update\|LlmUsage\.jsonUpdate\|makeUpdate(LlmUsage" -- ':!repos'` finds nothing).
- `backend-behaviour-proven-on-the-backend`
  - Given a user with a usage. When a statement deletes the user. Then Postgres refuses it through
    `llm_usages_user_id_users_id_fkey`. Seam: `kernel/data/__e2e__/llm/llm-usage.table.e2e.ts`.
  - Given a done Run. When its assistant's message is deleted. Then the Run is gone. Seam:
    `run.entity.e2e.ts`.

**Already there:**

- The target of the pair key, `messages_id_chat_id_unique` (`kernel/data/chat/message.table.ts:32`).
- Three `Model.FieldExcept` fields of `LlmUsage` (`llm-usage.model.ts:23,24,47`).
- The delete actions that four of the cases only prove:
  - `credentials` cascades (`user.table.ts:29`);
  - `llm_usages.user_id` has no action (`llm-usage.table.ts:39-41`);
  - the two cascades of `runs` (`run.table.ts:55,80`).
- The checks `chats_title_check`, `runs_failure_check` and `runs_usage_check` exist
  (`chat.table.ts:34-37`, `run.table.ts:61,66`). This step extends them.
- A repository case already accepts a valid `context`
  (`application/core/chat/__e2e__/data/chat.repository.e2e.ts:278-297`).
- How a refused write is asserted today, which every new refusal case copies:
  - `flipSqlError` (`packages/db/__tests__/testing/e2e/sql-error.test-util.ts:7`, imported from
    `@app-template/packages/db/testing/e2e`);
  - then `assert.strictEqual(error.reason._tag, 'ConstraintError')` and
    `assert.include(String(error.reason.cause), '<constraint>')` (`chat.entity.e2e.ts:40-43`,
    `llm-usage.table.e2e.ts:64-67`);
  - SQLSTATE `23503` on a delete maps to `ConstraintError` as on an insert
    (`repos/effect/packages/sql/pg/src/internal/sqlError.ts:58`).
- `make test-e2e` already rebuilds `e2e_template` from `kernel/data/migrations/` on every run
  (`runtime/__tests__/testing/e2e/e2e.test-setup.ts:38-57`), and the e2e stack applies no migrations
  (`runtime/app.e2e.stack.ts:9-12`).

**Decisions:**

1. **No rule departed from or changed.** Two questions follow, 2 and 3.
2. [Q:ai] **Does the step also state the title's trim in `chats_title_check`?** The step rewrites
   this check, and the same strict clause of `invariant-held-by-the-database` binds it: "a `check`
   for each of them that SQL can state, which never refuses a value the code accepts". `ChatTitle`
   checks `Schema.isTrimmed()` (`chat.model.ts:14`), which is `s.trim() === s` at the pin
   (`repos/effect/packages/effect/src/Schema.ts:6912`), the same whitespace set as the message's.
   Today the check is `title = btrim(title)`, which trims spaces only, so a script can store
   `"Trip\t"`, which the model's decode refuses on each read of the user's chats.
   - **Yes (recommended).** The set is declared once, as the body of a bracket expression, in
     `chat.table.ts`: `export const whitespaceClass = String.raw` with the text `\t\n\v\f\r
     \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff`, its doc naming ECMAScript's
     WhiteSpace and LineTerminator. `message.table.ts` reads it, as it already imports
     `chat.table.ts` for `chats`; `kernel/CLAUDE.md` lets a table import only tables, besides
     packages. The title's check becomes `` sql`${table.title} !~
     ${`^[${whitespaceClass}]|[${whitespaceClass}]$`} and ${table.title} <> '' and
     char_length(${table.title}) <= 120` ``, and the message's `` sql`${table.text} ~
     ${`[^${whitespaceClass}]`}` `` in place of Decision 4's RegExp. New `chat.entity.e2e.ts` rows:
     refuse `'\u0009Trip'` and `'Trip\u00a0'`, accept `'Trip\u0085'`. `database.md:49-51` then says
     the check states the brand's trim. About 25 more lines.
   - **No.** The title's trim stays the `Later` line, as the list's row asks the length alone. The
     message keeps Decision 4's RegExp.
3. [Q:ai] **Does the owner lift rail 4 for this step?** Rail 4 (`.claude/skills/lab/SKILL.md:41-45`)
   asks a skeleton round first, as `buildSafeIntegerPath` is a signature new to an existing file.
   **Commits** below draws both ways.
   - **Lift it (recommended).** One round, `L1.1`, the step whole. The cases are written first and
     run red on the old schema, and the commit body quotes that run. Cost: the owner reads no form
     apart before the bodies; the only new forms, `buildSafeIntegerPath` and `llmPriceModels`, are
     drawn whole in this Shape. One review.
   - **Keep it.** Two rounds, `L1.1` the skeleton and `L1.2` the bodies, two reviews. The skeleton
     is barely workable, as **Commits** says: it holds two declarations nothing reads and one case
     marked to fail.
4. **Data model:**
   - **`messages_text_check`, decided C** by `invariant-held-by-the-database`: `btrim` is not the
     check SQL can state, and `[:space:]` refuses U+0085, which the code accepts. Its text: ``
     sql`${table.text} ~ ${nonWhitespacePattern.source}` ``, with `const nonWhitespacePattern =
     /[^\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]/` beside the
     table, in the form of `secretHashPattern` (`user.table.ts:11,31`). The RegExp keeps its `\u`
     escapes: literal characters in it made Bun refuse the file with a syntax error. The review's
     run on Postgres 18.7, with these escapes and the range: refused U+2000, U+2005, U+200A, U+2028,
     U+3000, U+FEFF, `\v`, `\f`, U+1680 and `''`; accepted U+0085, U+200B and `' a '`. Its cost:
     ECMAScript's whitespace list kept in step by hand. Under Decision 2's yes, the shared class
     replaces this RegExp.
   - Each other constraint below, with its exact Drizzle text. `chats_user_id_users_id_fkey` takes
     `onDelete: 'cascade'`. `runs_assistant_message_id_messages_id_fkey` is replaced by
     `runs_assistant_message_id_chat_id_fk`.
   - Shown by the review's run on Postgres 18.7: drizzle-orm's
     `PgDialect.sqlToQuery(check.value.inlineParams(), 'indexes')` inlines the jsonpath as a quoted
     literal Postgres accepts, and `chats_context_check` refuses a missing head, `"m1"`, a head with
     a trailing `\n`, JSON `null`, `[]` and `{}`; `inArray` renders `"model" in
     ('claude-sonnet-5-5', 'claude-haiku-5-5')`; a user's delete with a chat, its messages and a
     done Run leaves nothing; a user's delete with a chat and a usage is refused by
     `llm_usages_user_id_users_id_fkey`, and the chat stays; floci's RDS container runs
     `postgres:18-alpine`.
   - `LlmUsage` gets eight fields with `Model.FieldExcept(['update', 'jsonUpdate'])`.
     `LlmUsage.fields` stays the default variant's plain schemas
     (`repos/effect/packages/effect/src/schema/VariantSchema.ts:538-541`), so
     `Schema.decodeUnknownEffect(LlmUsage.fields.outcome)` at `user-llm-usage-meter.service.ts:45`
     still takes a schema. I read this; I did not compile it.
5. **First of its kind:**
   - The JSON checks: a strict path tested with `@?`, passing on SQL `NULL`. Searched `git grep -n
     "jsonb_\|@?" -- kernel/data ':!kernel/data/migrations'`: none.
   - A JSON document written as SQL in an e2e case (`` sql`${document}::jsonb` `` for one column of
     `.values`, allowed by `repos/drizzle/drizzle-orm/src/pg-core/query-builders/insert.ts:48-53`).
     This writes a missing key without a cast. Searched ``git grep -n 'sql`' --
     kernel/data/__e2e__``: none.
   - A parent's delete by the case's own statement (`db.delete(<parent>).where(eq(…))`). Fit's
     search found no e2e that deletes a parent.
   - The folder `kernel/data/__e2e__/user/`. Searched `git ls-files kernel/data/__e2e__`: only
     `chat`, `file` and `llm` exist.
6. **Never deferred: losing stored data.** Regenerating `init` means one `make reset` per local
   stage.
   - **This step runs no reset.** Its check, `make test-e2e`, migrates a fresh template from the
     folder on every run.
   - The reset of this tree's stage comes after L1's last commit and before the next `make
     app-start` here (L3's visible check). The main session runs it, on the owner's word ("You could
     clean all in docker if you need"). It destroys the stage's app and e2e stacks
     (`Makefile:42-44`), so the local users, chats, messages, Runs, usages and prices are lost;
     `make llm-prices` restores the prices. The next `make test-e2e` redeploys the e2e stack.
   - Without the reset, a deploy refuses the changed `init` (`docs/knowledge/database.md:385-386`,
     read, not run).
   - Another tree: after it merges this change, it runs `make reset` before its next `make
     app-start`. Its `make test-e2e` needs no reset. Today `git worktree list` shows this tree
     alone.
   - The constraints become a contract only with the first deployed database. None exists
     (`roadmap.md:145`). From then on, each new model is a migration of the two `model` checks,
     which the rule asks for.
7. **`Assumed:` lines open:** (L1-a), the check names; (L1-e), where the comment on a new model
   goes.
8. **Count decided:** 2, (L1-b) and (L1-d).

**Rows:**

- **`kernel/data/chat/chat.table.ts`.**
  - `userId` becomes `uuid().notNull().references(() => users.id, { onDelete: 'cascade' })`.
    Neighbour: `user.table.ts:27-29`. Drizzle's default name `chats_user_id_users_id_fkey` stays.
  - `chats_title_check` becomes `` sql`${table.title} = btrim(${table.title}) and ${table.title} <>
    '' and char_length(${table.title}) <= 120` ``, or Decision 2's text under its yes. Neighbour:
    the inline `>= 0` limits at `llm-usage.table.ts:61`.
  - Under Decision 2's yes, the exported `whitespaceClass`.
  - A new `chatContextJsonPath`, declared before the table as `secretHashPattern` is
    (`user.table.ts:11`). Its doc gives the why: `@?` over one strict path refuses a missing key, a
    JSON `null` and an array, which `jsonb_typeof` and a lax path let through. Its value: `'strict $
    ? (@.type() == "object" && @.compacted.type() == "string" && @.headMessageId like_regex
    "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$")'`.
    The pattern is `Schema.isUUID`'s, at `repos/effect/packages/effect/src/Schema.ts:7020-7026`.
  - A new `check('chats_context_check', sql`${table.context} is null or ${table.context} @?
    ${chatContextJsonPath}`)`. This is the first of its kind.
- **`kernel/data/chat/message.table.ts`.**
  - `check('messages_text_check', …)` with Decision 4's text, or Decision 2's under its yes.
    Neighbour: `user.table.ts:7-11,31`.
  - The comment at `:31` becomes "The target of `runs_user_message_id_chat_id_fk` and
    `runs_assistant_message_id_chat_id_fk`."
- **`kernel/data/chat/run.table.ts`.** `RunUsage` here is the table's own schema (`:29-38`); the
  table imports no domain model.
  - `assistantMessageId: uuid()` loses its `.references`, and its doc at `:54` stays.
  - A new `foreignKey({ name: 'runs_assistant_message_id_chat_id_fk', columns:
    [table.assistantMessageId, table.chatId], foreignColumns: [messages.id, messages.chatId]
    }).onDelete('cascade')`, under the comment "One key over both columns, so the reply can only be
    a message of the Run's chat". Neighbour: `:75-80`. In the probe, a `NULL` id passed and a
    cascade deleted the Run. `set null` would break `runs_assistant_message_id_check`.
  - A new `runFailureJsonPath = 'strict $ ? (@.type() == "object" && @.cause.type() == "string")'`.
  - A new, unexported `buildSafeIntegerPath = (key: ConditionalKeys<RunUsage, number>) =>` ``
    `@.${key}.type() == "number" && @.${key} == @.${key}.floor() && @.${key} >=
    ${Number.MIN_SAFE_INTEGER} && @.${key} <= ${Number.MAX_SAFE_INTEGER}` ``. Its doc reads "a count
    as `Schema.Int` reads it" (`Schema.ts:7995`). `ConditionalKeys` is type-fest 6.0.3's
    (`kernel/package.json:29`; exported at `kernel/node_modules/type-fest/index.d.ts:89`), so
    `'model'` fails to compile. First of its kind, searched `git grep -n "ConditionalKeys" --
    kernel`: none.
  - A new total table, by `variation-by-a-closed-key-is-a-total-table`: `const runUsageFieldPaths =
    { model: '@.model.type() == "string"', promptTokens: buildSafeIntegerPath('promptTokens'),
    outputTokens: …, cacheReadTokens: …, cacheWriteTokens: … } as const satisfies Record<keyof
    RunUsage, string>`. A fifth field of `RunUsage` then fails the type check until its row exists.
    Neighbour: `runtime/app.stack.ts:21`.
  - A new `runUsageJsonPath = `` `strict $ ? (@.type() == "object" &&
    ${Arr.join(Record.values(runUsageFieldPaths), ' && ')})` ``, by `Record.values`
    (`repos/effect/packages/effect/src/Record.ts:1038`) and `Arr.join` (`Array.ts:4791`).
  - `runs_failure_check` becomes `` sql`(${table.status} = 'failed') = (${table.failure} is not
    null) and (${table.failure} is null or ${table.failure} @? ${runFailureJsonPath})` ``.
  - `runs_usage_check` gets the same form over `usage` and `runUsageJsonPath`.
- **`kernel/data/llm/llm-price.table.ts`.**
  - A new `export const llmPriceModels = ['claude-sonnet-5-5', 'claude-haiku-5-5'] as const`, with
    the doc "The models a price or a usage may name: each one the app has called, kept after the app
    stops calling it, as stored rows still name it." This is the form of `llmUsageOutcomes` at
    `llm-usage.table.ts:21`, without a `pgEnum`, as Assumed (d) decided.
  - A new `check('llm_prices_model_check', inArray(table.model, llmPriceModels))`. `inArray` in a
    statement drizzle-kit writes has a neighbour at `run.table.ts:83`, rendered at
    `migration.sql:94`.
- **`kernel/data/llm/llm-usage.table.ts`.** Import `llmPriceModels` from
  `#kernel/data/llm/llm-price.table`, and add `check('llm_usages_model_check', inArray(table.model,
  llmPriceModels))`. Neighbour: the row above.
- **`application/supporting/usage/domain/llm-usage/llm-usage.model.ts`.** `outcome`, `model`,
  `inputTokens`, `outputTokens`, `cacheReadTokens`, `cacheWriteTokens`, `costNanousd` and
  `costEstimated` each take `.pipe(Model.FieldExcept(['update', 'jsonUpdate']))`. Neighbours:
  `:23,24,47`, `run.model.ts:85`. Without them, an update of a usage could rewrite its billed counts
  and cost, which only the insert sets.
- **`application/supporting/usage/domain/llm-price/llm-price.model.ts:20-23`.** The comment becomes:
  "Text, as stored and as a usage's model is: a row of a model the app no longer calls never refuses
  a read. The closed `LlmModel` is the price's, at the write, and the tables' checks hold the same
  set, so a new model is also a migration." Plus one clause on `llmModels` at `llm-usage.util.ts:8`,
  as (L1-e) says.
- **`kernel/data/migrations/`, regenerated.** The command lines come from `database.md:383-386` and
  `Makefile:67-79`:
  ```sh
  rm -r kernel/data/migrations/20261216142514_init
  make migration NAME=init
  make migration-check
  ```
  - `make migration-check` should print nothing and exit 0.
  - Nothing names the folder (`git grep -n 20261216142514 -- ':!repos' ':!docs/tickets'`: none), and
    `migrationsFolder` reads the parent folder (`kernel/data/data-migrations.ts:4`).
- **`kernel/data/__e2e__/chat/chat.entity.e2e.ts`** (neighbours `:32-45`, `:47-56`):
  - the accept case becomes rows: `Trip`, and `'a'.repeat(120)`;
  - a refuse row: `'a'.repeat(121)` through `chats_title_check`;
  - under Decision 2's yes, its three rows;
  - `it.effect.each` refusing a context through `chats_context_check`: `{"compacted":"s"}` (the
    missing key), and a head of `"m1"`;
  - "a user's delete drops their chats": delete `users` by id, then
    `assertSchemaEquals(Schema.Array(ChatColumns), rows, [])` (neighbour
    `run.entity.e2e.ts:100-102`).
- **`kernel/data/__e2e__/chat/message.entity.e2e.ts`** (neighbour `:39-57`):
  - refuse rows through `messages_text_check`: `'  '`, `'\t\n'`, `'\u00a0'`;
  - "accepts a text of U+0085, which JavaScript's trim keeps": the edge of the set.
- **`kernel/data/__e2e__/chat/run.entity.e2e.ts`** (neighbours `:119-153`, `:169-179`):
  - a failed Run with failure `{}` through `runs_failure_check`;
  - `it.effect.each` through `runs_usage_check`: usage without `outputTokens`; usage with
    `promptTokens` 1.5; `promptTokens` 9007199254740992; `promptTokens` -9007199254740992;
  - `it.effect.each` accepting a usage with `promptTokens` 9007199254740991, and with
    -9007199254740991: the limit at both edges, as `test-checks-a-requirement` asks; the other
    counts share the builder;
  - "refuses a done Run naming a reply of another chat through the key over both": the case adds a
    message in `otherChatId`;
  - the case at `:209-225` asserts `runs_assistant_message_id_chat_id_fk`;
  - "an assistant message's delete drops its Run";
  - "a user message's delete drops its Runs".
- **`kernel/data/__e2e__/llm/llm-price.table.e2e.ts`** (neighbour `:27-47`): a refuse row with
  `model: 'claude-opus-1'` through `llm_prices_model_check`.
- **`kernel/data/__e2e__/llm/llm-usage.table.e2e.ts`** (neighbour `:40-69`):
  - the same model row through `llm_usages_model_check`;
  - "refuses a user's delete while a usage names them through its key" (neighbour `:71-78`).
- **`kernel/data/__e2e__/user/user.table.e2e.ts`**, a new file and the first of its folder.
  Neighbour: `__e2e__/llm/llm-usage.table.e2e.ts:1-39` (its layout, `DatabaseClientTest`).
  - `describe('credentials')`;
  - "a user's delete drops their credentials", with a hash of 64 lower-case hex characters.
- **`docs/knowledge/database.md`**, the lines this change makes false:
  - `:41`: the title is "of at most 120 characters";
  - `:49-51`: `chats_title_check` "trims spaces only and counts code points, where `ChatTitle` trims
    every whitespace and counts UTF-16 units" (under Decision 2's yes, "counts code points, where
    `ChatTitle` counts UTF-16 units");
  - `:60-65`: `chats` joins the cascades, and the reply's pair key
    `runs_assistant_message_id_chat_id_fk` joins the user message's;
  - `:419-421`: "Each guard the database adds, each constraint and each delete action of its foreign
    keys has its e2e case: a unit test mocks the repository, so it sees none." Where a case sits
    stays with `backend-behaviour-proven-on-the-backend`.

**What each addition saves** (`behaviour-only-as-asked`):

- Each check: without it, a writer that skips the code (a script, a new path) stores a row whose
  decode fails on every read of it.
- The cascade on `chats`: without it, a user's delete is refused. The rule asks for the action
  whether or not a delete exists.
- The pair key: without it, a Run can name another chat's message as its reply.
- `FieldExcept`: as in its row.
- Each case: without it, a constraint can be dropped unseen.

**Commits:**

- **With rail 4 lifted (Decision 3, recommended):** one round, `L1.1`, the step whole.
  1. Write every case and the renamed assertion.
  2. Run `make test-e2e` on the old schema. Expected red, 16: the 121-character title, the two
     contexts, the chats cascade, the three blank texts, the failure, the four usages (missing key,
     1.5, the two counts past the limit), the other chat's reply, the renamed name, the two models.
     Expected green, 8: the 120-character title, U+0085, the two counts at the limit, the four
     parent deletes the schema already holds. 24 in all; under Decision 2's yes, 18 red and 9 green,
     27.
  3. Change the tables, the models and the docs.
  4. Regenerate `init`.
  5. Run `make check`, green.
- **With rail 4 kept:** two rounds.
  - `L1.1`, the skeleton: `buildSafeIntegerPath` with a placeholder body and nothing calling it, as
    `runUsageFieldPaths` calls it at import, so a body that dies would break every import of
    `run.table.ts`; `llmPriceModels`, read by no check yet; `user.table.e2e.ts`; each Example's case
    as `it.effect.fails` (`repos/effect/packages/vitest/src/index.ts:92`, vitest's `it.fails` at
    `internal/internal.ts:299`, as `.claude/agents/implementer.md:44` asks). Green under `make
    check`, if Biome accepts the two unread declarations.
  - `L1.2`, the bodies: the constraints, `init` regenerated, the marks removed.
  - **Not workable as the rail means it.** The constraints themselves turn the cases red to green,
    and no placeholder can stand for a constraint. `it.effect.each` has no `fails`
    (`index.ts:85-92`), so the Examples that are rows (the blank text, the usage without
    `outputTokens`) cannot be marked. The two Examples on delete actions the schema already holds
    pass from the start, so a `fails` mark would turn them red. One Example, the chats cascade, can
    be marked. So `L1.2` holds nearly the whole step.
- The commit body quotes both runs. It gives the reading order: the five tables, `migration.sql`,
  the two models, the six e2e files, `database.md`.
- Proposed subject: `:bug: fix(rules-alignment): L1.1 Hold the schema's rules in Postgres`.
- Estimate, generated migration and snapshot apart: about 90 lines of code, 270 of tests and 15 of
  docs, about 375 in all; with Decision 2's yes about 400. No split is proposed. If the round passes
  ~400, the split is `FieldExcept` and the two comments as a step of their own (about 25 lines). I
  counted this from the rows; nothing measured it.

**Assumed:**

- open: [N:ai] Assumed: (L1-a) Where the new conditions on a column with a check already go. The two
  review passes disagree.
  - **Joined (recommended):** the length into `chats_title_check`, the JSON paths into
    `runs_failure_check` and `runs_usage_check`. `kernel/CLAUDE.md`'s `<table>_<columns>_<kind>`
    gives one name per column set, and three existing relation checks carry their non-status
    column's name: `runs_failure_check`, `runs_assistant_message_id_check` (`run.table.ts:61-65`)
    and `llm_usages_cost_estimated_check` (`llm-usage.table.ts:66-69`). Cost: a refusal's name does
    not say which condition refused; each case refuses one condition alone. Touches `chat.table.ts`
    and `run.table.ts`.
  - **Separate:** the status relations span two columns, so they become `runs_status_failure_check`
    and `runs_status_usage_check`, leaving `runs_failure_check` and `runs_usage_check` to the
    documents. A refusal then says which failed. Cost: two existing checks renamed, and the rows
    that assert them (`run.entity.e2e.ts:123-143`). Touches `run.table.ts` and `run.entity.e2e.ts`.
- decided: [N:ai] Assumed: (L1-b) How the JSON checks are written: a path constant beside its table,
  passed as a value (neighbour `user.table.ts:11,31`), the four count clauses built by
  `buildSafeIntegerPath`, by `minimal-inside-each-unit` (copies that differ only in a value merge).
  The other option was the literal SQL, four clauses copied.
- decided: [N:ai] Assumed: (L1-d) A malformed document is written in e2e as ``
  sql`${document}::jsonb` `` from each row's JSON text, by `absence-spelled-by-its-kind`: a cast to
  the column's type would make a missing key look present. Touches `chat.entity.e2e.ts` and
  `run.entity.e2e.ts`.
- open: [N:ai] Assumed: (L1-e) Where the comment that a new model is a migration goes.
  - **Picked:** `llm-price.model.ts:20-23`, as the list says, plus one clause on `llmModels`
    (`llm-usage.util.ts:8`), where a model is added. Assumed (d) decided against a comparing test,
    so this comment is the only warning there.
  - **Other option:** the list's place alone.
  - Departs from no rule. It is a comment.

### Notes

[N:ai] Reviewed by Rules and Design, their findings fixed in the draft; not yet settled by the
owner. Not verified:

- That `make migration NAME=init` writes these checks and `make migration-check` then passes. The
  review ran the dialect's inlining; nobody ran drizzle-kit.
- The predicted red and green of each case, and the line estimate. Both come from reading, not a
  run.
- That `LlmUsage.fields.outcome` still type-checks with `FieldExcept` (read in `VariantSchema.ts`,
  not compiled). The `pgEnum` → `Schema.Literals` mapping I read at
  `repos/drizzle/drizzle-orm/src/effect-schema/column.ts:359-366`. That it would fail against the
  domain's `Schema.String` was not compiled.
- That a deploy refuses a changed applied `init` without a reset (`database.md:385-386`, read).
- A `` sql`${text}::jsonb` `` value inside an insert's `.values` on the Effect driver. I read the
  type; I did not run it.
- Under Decision 2's yes: the `String.raw` class and the title's `!~` pattern, neither run in Bun
  nor in Postgres.
- Under rail 4 kept: whether Biome's recommended preset refuses the skeleton's two unread
  declarations.

## Knowledge

- [D] 2026-12-18, the form places are cut by folder, the strict steps by rule. The owner, on
  "Рекомендую по папке для полного размера. Режу form-места по папке?": "OK". [N:ai] Read as the
  full size too, which the question named; the owner has not said "full" apart.
- [D] 2026-12-18, `one-concept-one-form` at `packages/db/db-transaction.ts:4` and
  `packages/schema/schema-row-codec.ts:89` ends as code: both renamed (Fit's Decision 2, B). The
  owner: "3. B". The rule takes no detail.
- [D] 2026-12-18, `effect-module-for-the-shape` at `kernel/data/data-where.ts:33-35`: the row
  stands, and the rule takes the detail that the sentence on a predicate handed to a combinator
  binds the argument at the call (Fit's Decision 3). The owner: "5. ok".
- [D] 2026-12-18, the `paths:` of `tests/checks.md` and `principles/comments.md` are anchored
  (Fit's Decision 5). The owner: "6. ok".
- [D] 2026-12-18, the 7 places of `behaviour-only-as-asked` end as Assumed (a) says: five stated
  as asked, `worktree-policy.ts:31` changed, `queue-poll.ts:111` after a run on floci. The
  owner: "7. yes, apply."
- [D] 2026-12-18, Assumed (e) and (f) stand: `recordLogs`' line `{ level, message, annotations,
  error? }`, and the where of a list of keys a type local to `llm-price.entity.ts`. The owner:
  "8. ok".
- Open: Fit's Decision 4 (`one-source-per-fact` against a name checked by `satisfies`); the
  owner: "wait what", so it is put again.

## Later

- The `model` column is a `check` while its four closed-set neighbours are a `pgEnum`; an enum
  with the domain's field read as text is the way out —
  `kernel/data/llm/llm-price.table.ts:12`, `llm-usage.table.ts:45` — open
- `QueueHandlers.forEach` could narrow to an exposed list of the handled queues, `Effect.forEach`
  kept at the caller (speculative) — `packages/aws/queue/queues.ts:253` — open
- `one-source-per-fact` against a key's name checked by `satisfies` against a union, Decision 4:
  the unions become values, or the rule takes a detail —
  `kernel/config/config-stage.ts:28` and 12 more places — open
- Whether floci always returns `VisibilityTimeout`, by a run —
  `packages/aws/queue/queue-poll.ts:111` — open
- `chats_title_check` checks the trim with `btrim`, which removes spaces only, while `ChatTitle`'s
  `isTrimmed` removes every whitespace character JavaScript knows (`Schema.ts:6912`). Gone if
  Decision 2 is yes. — `kernel/data/chat/chat.table.ts:36` — open
- One builder over the three documents' field paths (`buildDocumentPath({ cause: … } satisfies
  Record<keyof RunFailure, string>)`), so `compacted`, `headMessageId` and `cause` are typed keys
  too — `kernel/data/chat/chat.table.ts`, `kernel/data/chat/run.table.ts` — Worth exploring
