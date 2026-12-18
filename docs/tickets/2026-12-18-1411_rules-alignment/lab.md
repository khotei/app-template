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
| L1 | The schema (15 places): the cascade, the pair key, a blank message's check, `LlmUsage`'s `FieldExcept` fields, the parent-delete cases, `init` regenerated; 8 of the 10 places of `invariant-held-by-the-database` ended in the rule · visible: `make test-e2e` | minimal | build | done |
| L2 | The catalogue's where (6) · visible: `llm-price.repository.e2e.ts` reads by a list and leaves out a stored model not in it | minimal | build | in progress |
| L3 | `one-source-per-fact` 4, `setting-read-by-who-knows-it` 1 with its layer's name, the total tables 3 · visible: the comparing tests, `make check`, `make app-start MODE=local` | minimal | build | todo |
| L4 | `behaviour-only-as-asked` 7, `absence-spelled-by-its-kind` 3, `parameters-readable-at-the-call` 6 · visible: a git output of one line refused, red before | minimal | build | todo |
| L5 | The strict test rows: `test-checks-a-requirement` 3, `assertion-sees-what-it-claims` 12 · visible: the cases | minimal | build | todo |
| L6 | The two lint scripts (2) and the anchored `paths:` of two rule files · visible: a probe, an anchored filter matches the root's file and not a nested one | minimal | build | done |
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

**Output** (rounds L1.1–L1.9): `chats.user_id` cascades, so a user's delete takes their chats;
`runs_assistant_message_id_chat_id_fk` over both columns, so a Run's reply is a message of its
chat; `messages_text_check` as `btrim(text) <> ''`; eight `LlmUsage` fields with
`Model.FieldExcept(['update', 'jsonUpdate'])`; an e2e case for each delete action, the new
`kernel/data/__e2e__/user/` among them; one `init` regenerated. The checks that copied the
model's schema (documents, whitespace, length, `model`) were built at L1.3, reviewed, and removed
at L1.6 on the owner's word; `invariant-held-by-the-database` now asks a `check` of a business
rule over a value alone. Visible: `make check`, 480 unit and 127 e2e tests passed at L1.7.

## L2 — The catalogue's where

### Shape

**Examples:**

- `repository-question-is-a-where` (strict: a record key required, so no where matches every row)
  - Given the price repository. When code hands `selectOne` `{}`, `{ model: { isNotNull: true } }`
    or `{ model: { in: ['claude-sonnet-5-5', 'claude-haiku-5-5'] } }`. Then tsc refuses it. Seam:
    `make typecheck` only. No case is written: a case made only of compile-time assertions would
    test the type checker, not the code (`test-checks-a-requirement`). A probe shows the refusal
    (Notes). This holds under both options of Decision 1.
  - Under Decision 1 A only:
    - Given stored prices of Sonnet and Haiku. When `LlmPriceRepository.selectMany` reads
      `{ model: { in: ['claude-sonnet-5-5'] } }`. Then it returns Sonnet's row alone. Seam:
      `application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts`.
    - Given a pricing page that lists Sonnet and Haiku. When `LlmPriceRefresher.refresh` runs.
      Then the repository's `selectMany` is handed
      `{ model: { in: ['claude-sonnet-5-5', 'claude-haiku-5-5'] } }`. Seam:
      `application/supporting/usage/__tests__/services/facade/llm-price-refresher.service.test.ts`.

**Already there:**

- `LlmPriceEntityWhere` (`application/supporting/usage/data/llm-price.entity.ts:9`) is
  `Keyed<TableFilter<…>, LlmPriceColumns, 'model'>`. `Keyed` (`packages/db/db-filter.ts:16-18`)
  makes `model` a plain value. `update` already takes it (`llm-price.repository.ts:22`), and the
  store hands it `Where.encode({ model })` (`llm-price-store.service.ts:66`).
- `Where.encode` turns a list into `{ in }` (`kernel/data/data-where.ts:19-20,45`).
  `DbFilter.encode` then renders it. The first probe showed:
  - `{"model":{"in":["claude-sonnet-5-5","claude-haiku-5-5"]}}` renders as
    `"llm_prices"."model" in ($1, $2)`;
  - `{"model":{"in":[]}}` renders as `1 = 0`;
  - `{"model":"claude-sonnet-5-5"}` renders as `"llm_prices"."model" = $1`.
- A where that declares one key again over Drizzle's filter, in the form
  `Omit<TableFilter<…>, '<key>'> & { <key>… }`:
  `application/supporting/usage/data/llm-usage.entity.ts:11-13`.
- A store's `getMany(where)` over a `<Model>ManyWhere`, handed on by `Where.encode`:
  `application/core/chat/services/message/message-store.service.ts:16-20,28,52-55`.
- A repository e2e case that reads by a list and leaves one out:
  `kernel/data/__e2e__/file/file.repository.e2e.ts:68-77`.
- `application/CLAUDE.md` (Data) already allows a repository's where key to be "a plain value, or
  `{ in: […] }` where a read takes several of one key". No `CLAUDE.md` line changes.
- The refresher's create and update sets never depend on a stored row of a model the page does not
  list. `LlmPricePolicy.diff` matches a row only by a listed model
  (`application/supporting/usage/domain/llm-price/llm-price-policy.ts:21-29`, read). The case at
  `llm-price-refresher.service.test.ts:106-136` shows such a row left unwritten.
- The list's rows (`rules-cleanup/research/final/alignment.md:646-651`), checked against the
  checked-out branch:
  - `llm-price.repository.ts:23-24` is now `:26-27`, and its body `:50-53` is now `:53-56`;
  - `llm-price.entity.ts:11-14`, `llm-price-store.service.ts:72-75`,
    `llm-price-refresher.service.ts:38`, the refresher test's `:96,119,151` and the store test's
    `:147` are where the list puts them;
  - the e2e row at `:76-81` is the case at `:76-93`.

**Decisions:**

1. **Settled under both options: `selectOne` takes `LlmPriceEntityWhere`.** The strict clause of
   `repository-question-is-a-where` requires "a record key (a value or a list) … required, so no
   where matches every row", and the list names this place (`alignment.md:648`). Today
   `selectOne` takes `SetRequired<TableFilter<…>, 'model'>`, which accepts
   `{ model: { isNotNull: true } }` (shown by the first probe). Its `limit(1)` would then return
   whichever price Postgres reads first, and a usage would be priced at another model's row. No
   caller does this today. The fix is one line at `llm-price.repository.ts:24`, on a type that
   already exists. The cases at e2e `:54-74` and the store's `getOne` keep compiling, because they
   pass a plain value (shown by the second probe).
2. **[Q:ai] 1. The `selectMany` read: code, or a detail of the rule.** Only this read is left to
   choose. Today `selectMany()` takes no where and reads the whole table. That breaks the strict
   clause above, since a read with no where matches every row. The Applicability names this exact
   case: "a table whose rows belong to no user (a catalogue …) takes a where as any table does"
   (`.claude/rules/data/repositories.md:34-35`). That clause came in with the rule set of PR #126
   (`git log -S` → `bc545f88ad`). The rules-cleanup trace
   (`rules-cleanup/research/owner-word-data-deploy-always.md:59-83`) found no owner's word behind
   a catalogue read whole. It dropped the draft clause that allowed one
   (`data-and-deploy.md:120-122`, round 4), and its outcome was "restore the rule, change the
   code". That outcome is the trace's own, not the owner's.
   - **A (recommended): the code.** It adds a where on `selectMany`, `getMany` in place of
     `list`, the `LlmPriceManyWhere` type, the refresher's read of the listed models, and three
     test cases. That is about 25 changed lines of code and 45 of tests. No caller sees a change:
     the refresher's create and update sets stay the same (Already there). Its ground is the
     catalogue clause and the rule's Purpose, "no caller sees rows it must drop". After L1.6 the
     table can keep the row of a model the page no longer lists, and today the refresher reads
     that row and `diff` drops it. Cost: about 80 lines that change nothing a caller sees.
   - **B: a detail in the rule.** For example: "a catalogue's one reader that compares it whole
     against its source may read it with no where". It needs the owner's word
     (`difference-ends-in-rule-or-code`). It brings back a draft clause the rules-cleanup trace
     rejected (`owner-word-data-deploy-always.md:61-83`). It keeps `selectMany()` and `list()`.
     `LlmPriceEntitySelectWhere` and the `SetRequired` import go, since no method takes them any
     more. The Map's visible check becomes `make typecheck` refusing the wheres of Example 1, with
     no case. Cost: one rule edit, plus the question of replaying the toolkit
     (`toolkit-replays-on-the-owners-word`).
3. **[Q:ai] 2. Rail 4, lifted for this step, as L1's Decision 3 lifted it.** Under 1 A the only
   new unit is `LlmPriceManyWhere`, a one-line type whose whole form is shown below. `list`
   renamed to `getMany` is a rename. Under 1 B there is no new unit, and this question falls
   away.
   - **A (recommended): one build round, `L2.3`.** The cases are written first and run red on the
     old code.
   - **B: a skeleton round.** `getMany`'s body would be `Effect.die(['todo', where])`. The
     refresher's three existing cases would then die until the bodies land, so for one round they
     would also move to `it.effect.fails`. Cost: a round whose only new form is that one line.
4. **[N:ai] open: (L2-c) the e2e case reads a list of one model and leaves Haiku out.**
   - The other option: a list of two models, with a stored third model left out. That needs L1.6
     (`94fcfedb85`) on the branch L2 builds on, because `llm_prices_model_check`
     (`kernel/data/llm/llm-price.table.ts:32`) refuses a third model until L1.6 removes it. It is
     still there on `refactor/rules-alignment-L3`.
   - Recommendation: one model. Either form shows that a stored model outside the list is left
     out, and this one holds on either side of L1.6.
5. **[N:ai] open: (L2-e) the refresher's where comes from `listed`'s models.**
   - The other option: `llmModels` itself. The two are equal today:
     `LlmPricePage.decode` returns one price per `llmModels` entry or dies
     (`llm-price-page.client.ts:101-115`).
   - Recommendation: `listed`. It ties the read to the list `diff` compares.
     `one-source-per-fact` holds either way.
6. **First of its kind (under 1 A):** a required where key that takes a value or `{ in }`.
   Searched with
   `git grep -n "readonly in\b\|in: \|Omit<TableFilter" -- '*.entity.ts' 'packages/db/*.ts'`. The
   only hit is `llm-usage.entity.ts:11`, whose `userId` is a plain value. In `MessageManyWhere`
   the list sits on `id`, which is not the required key. The new type is local to
   `llm-price.entity.ts`, by the owner's [D] on Assumed (f). No data-model row: no table, column
   or model field changes.
7. **Never deferred: none.** No stored row, deployed name or secret is touched. The where is
   internal to the `usage` module.
8. **No rule departed from** under 1 A. Under 1 B, `repository-question-is-a-where` changes.
9. **The Later line "L2's where typed by the table's list" is dropped.** L1.6 removes
   `llmPriceModels`, so no list is left to type the where by.

**Rows:**

- **`application/supporting/usage/data/llm-price.repository.ts:23-25` (both options).** The
  signature becomes `readonly selectOne: (where: LlmPriceEntityWhere) => …`. The body at `:48-52`
  is unchanged. Neighbour: `update` at `:22`. Other neighbours that read one row by a value-only
  where: `message.repository.ts:29`, `user.repository.ts:19`, `file.repository.ts:49`.
- **`application/supporting/usage/data/llm-price.entity.ts:11-14`.**
  - Under 1 B, the type and the `SetRequired` import are removed.
  - Under 1 A, the type serves `selectMany` alone. Neighbour for the form:
    `llm-usage.entity.ts:11-13`. It is the first of its kind for the key (Decision 6), and
    `SetRequired` is dropped from the `type-fest` import:

    ```ts
    /** A select-many finds the row of a model, or the rows of any model of a list. */
    export type LlmPriceEntitySelectWhere = Types.Simplify<
      Omit<TableFilter<typeof llmPrices>, 'model'> & {
        readonly model: LlmPriceColumns['model'] | { readonly in: Array<LlmPriceColumns['model']> }
      }
    >
    ```

    The list is a mutable `Array` for two reasons: Drizzle's `in` is `(T | Placeholder)[]`
    (`repos/drizzle/drizzle-orm/src/relations.ts:1585`), and `Where.encode` hands on
    `{ in: Array<A> }` (`data-where.ts:20`).

Under 1 A only:

- **`llm-price.repository.ts`.**
  - At `:26-27`:
    `/** The rows of the models `where` names. */ readonly selectMany: (where: LlmPriceEntitySelectWhere) => Effect.Effect<ReadonlyArray<LlmPriceColumns>>`.
  - At `:53-56`, the body becomes
    `(where) => db.select().from(llmPrices).where(DbFilter.encode(llmPrices, where))`. Neighbour:
    `selectOne`, `:48-52`.
- **`application/supporting/usage/services/llm-price/llm-price-store.service.ts`.**
  - After `:15`, a new
    `export type LlmPriceManyWhere = { readonly model: ReadonlyArray<LlmPrice['model']> }`. This is
    the name `argument-shapes-derive-from-the-model` gives `getMany`'s filter. Neighbour:
    `message-store.service.ts:16-20`.
  - At `:30-31`:
    `/** The prices of the models `where` lists. */ readonly getMany: (where: LlmPriceManyWhere) => Effect.Effect<ReadonlyArray<LlmPrice>>`.
    It takes the place of `list`, because a read that takes a where is a `get…`, and `list`
    "takes no where" (`verb-marks-the-kind-of-work`).
  - At `:72-75`:
    `const getMany = Effect.fn('LlmPriceStore.getMany')((where: LlmPriceManyWhere) => prices.selectMany(Where.encode(where)), Effect.flatMap((rows) => RowCodec.decodeMany(LlmPrice)(rows)))`.
    Neighbour: `message-store.service.ts:52-55`.
  - At `:77`: `return { create, update, getOne, getMany }`.
- **`application/supporting/usage/services/facade/llm-price-refresher.service.ts`.**
  - At `:38`:
    `const current = yield* prices.getMany({ model: Arr.map(listed, ({ model }) => model) })`,
    with `Array as Arr` added to the `effect` import. Neighbour: `llm-price-store.service.ts:43`.
  - The comment at `:43` changes "between the list and its update" to "between the read and its
    update".
- **`docs/knowledge/ai.md:144-145`.** "the rows `LlmPriceStore.list` reads" becomes "the rows of
  the listed models that `LlmPriceStore.getMany` reads".

**Tests** (under 1 A; each case written first and run before its change):

- **`llm-price.repository.e2e.ts:76-93`.** The case becomes "selectMany returns the rows of the
  where's models, leaving out a stored model not in it".
  - It inserts `sonnet` and `haiku`, calls
    `prices.selectMany({ model: { in: ['claude-sonnet-5-5'] } })`, then
    `assertSchemaEquals(Schema.Array(LlmPriceColumns), selected, [sonnet])`. The sort and its
    comment go.
  - Neighbour: `kernel/data/__e2e__/file/file.repository.e2e.ts:68-77`.
  - Red before: the old `selectMany` ignores its argument and returns both rows.
- **`llm-price-store.service.test.ts:138-150`.** `describe('list')` becomes `describe('getMany')`,
  with the case "hands the repository the where's models as a list, and decodes its rows".
  - A recorder `selectMany: (where) => Ref.update(…).pipe(Effect.as([sonnetEntity]))` stands in
    for the repository. Neighbour for the recorder: `:95-97,130`.
  - It asserts
    `assert.deepStrictEqual(yield* Ref.get(wheres), [{ model: { in: ['claude-sonnet-5-5'] } }])`
    and `assertEquals(found, [sonnetRow])`.
  - `assertEquals` follows the three agreeing neighbours in the file at `:51,108,145`
    (`tier-sets-how-a-rule-is-read`). Step L12 changes all of them.
  - Red before: `service.getMany` does not exist, so the call throws a `TypeError`.
- **`llm-price-refresher.service.test.ts:106-136`.** The case "leaves the row of a model the page
  no longer lists, as stored" becomes "reads the stored prices of the models the page lists
  alone".
  - A recorder of `selectMany`'s where returns `[sonnetRow, rowOf(haikuId, haiku)]`.
  - It asserts only the recorded where,
    `{ model: { in: ['claude-sonnet-5-5', 'claude-haiku-5-5'] } }`. It does not assert the refresh
    result or count writes, because `:61-102` already checks that equal rows stay as stored. The
    stubbed Opus row and the write counter go.
  - Red before: the old refresher calls `selectMany()`, so the recorded where is `undefined`.
- The stubs at `:96` and `:151` stay as they are. `() => …` still type-checks against the
  one-parameter signature.
- Expected on the old code: 3 red, and every other case green.

**What each addition saves** (`behaviour-only-as-asked`):

- `selectOne` on `LlmPriceEntityWhere` (both options): without it, a where like
  `{ model: { isNotNull: true } }` (accepted today, shown) matches every row, and `limit(1)`
  returns any model's price. It adds no type, and the interface only gets narrower.
- Under 1 A, the where on `selectMany` and on `getMany`: without them, the read covers the whole
  table, and the refresher drops the rows of unlisted models in code. The rule's form clause
  forbids that: "no filter after any other read".
- No new behaviour reaches a caller. The refresher's create and update sets stay the same
  (Already there).

**Commits:**

- The rounds: `L2.1` the Shape, `L2.2` the owner's answers, then the build round.
- Under 1 A and 2 A, one build round, `L2.3`, run in this order:
  1. Write the three cases.
  2. Run `make test-e2e` and
     `bun --bun vitest run --project unit application/supporting/usage/__tests__/services` on the
     old code. Expected: 3 red.
  3. Change the four source files and `ai.md`.
  4. Run `make check`. Expected: green.

  The commit body quotes both runs. Its reading order: the entity, the repository, the store, the
  refresher, the three test files, `ai.md`. Subject:
  `:bug: fix(rules-alignment): L2.3 Read the price catalogue by its models`.
- Under 1 B, two rounds:
  - `L2.3`, `:recycle: refactor(rules-alignment): L2.3 Read one price by its model alone`. It
    holds the repository line and the removed type. `make check` must be green.
  - `L2.4`, `:memo: docs(rules-alignment): L2.4 (OWNER) Let a catalogue be read whole`, which
    holds the rule detail.
- Estimate under 1 A: about 25 changed lines of code, 45 of tests and 2 of docs, about 72 in all.
  Under 1 B: about 6 lines of code and 2 of rule. Both are under rail 5's ~400, so no split is
  needed. I counted these from the rows; nothing measured them.

**Assumed:**

- [N:ai] Assumed: (L2-b) decided: `LlmPriceManyWhere`'s `model` is a list alone.
  - The other option: `WhereValue<LlmPrice['model']>` (a value, a list or a range), as
    `MessageManyWhere.id` takes it (`message-store.service.ts:18`).
  - Settled by `behaviour-only-as-asked`: the one caller passes a list.
- [N:ai] Assumed: (L2-d) decided: the refresher's case at `:106-136` is replaced by a recorder of
  the where.
  - The other option: keep that case and add a recorder case beside it.
  - Settled by `double-is-the-plainest-for-its-job`, item 3: a case that asserts what a boundary
    was handed takes a recorder.
- (L2-c) and (L2-e) are open, in Decisions 4 and 5. (L2-a) became Decision 1, settled by the
  strict clause.

### Notes

[N:ai] Reviewed to L2.4 (its fixes are L2.5). Rules: no finding in code or rule, the three
`Assumed:` lines `decided`, `decided` and `open`. Intent and Hunt: no finding. L2.6 (OWNER) then
dropped `LlmUsageCreate`; no review read L2.6, which restores five files to their content before
L2.3 (`git diff 459195ba58~1 HEAD --stat` over them: empty).
[N:ai] Lesson: a proposal that mends a mistake of mine by adding code goes to the owner first as
"is it needed at all", with the option of adding nothing.

[N:ai] L2.2 (OWNER): Decision 2 is B, so the rows and cases marked "Under 1 A" are not built and
Decision 3 falls away. The build is the two rounds the Commits list gives under 1 B: `L2.3` the
`selectOne` line and the removed type, `L2.4` the rule's detail. The decision of Knowledge to
narrow `LlmUsageStore.create`'s `model` to `LlmModel` joins `L2.3`.

[N:ai] Drafted on the checked-out branch `refactor/rules-alignment-L3`, which does not hold L1.6
(`git merge-base --is-ancestor 94fcfedb85` → false). Both probes were checked by the repository's
`node_modules/.bin/tsc`, against effect 4.2.1, drizzle-orm 1.0.0-rc.6 and type-fest 6.0.3.

- **First probe, `/private/tmp/claude-501/s/430711386101/scratchpad/shape-L2/`.** It holds copies
  of `data-where.ts` and `db-filter.ts` and a two-column `llm_prices` table.
  - `tsc -p tsconfig.json`: exit 0.
  - The new select-many type accepts: `Where.encode({ model: ReadonlyArray<string> })`, a plain
    value, `{ model: { in: [...] } }` and `{ model: '…', id: { isNotNull: true } }`.
  - It refuses (each marked `@ts-expect-error`): `{}`, `{ model: { isNotNull: true } }`,
    `{ model: { gte: 'a' } }` and `{ model: {} }`.
  - The old `SetRequired<TableFilter<…>, 'model'>` accepted `{ model: { isNotNull: true } }`
    (exit 0).
  - `bun run.ts` printed the three renderings quoted in Already there.
- **Second probe, `/private/tmp/claude-501/s/430711386101/scratchpad/shape-L2-r2/`.** Its copies
  are byte-identical to `packages/db/db-filter.ts` and `kernel/data/data-where.ts` (`diff`: no
  output).
  - `tsc -p tsconfig.json`: exit 0.
  - `selectOne(where: LlmPriceEntityWhere)` accepts `Where.encode({ model: 'claude-sonnet-5-5' })`
    and `{ model: '…', id: { isNotNull: true } }`.
  - It refuses (each marked `@ts-expect-error`): `{}`, `{ model: { isNotNull: true } }`,
    `{ model: { in: [a, b] } }` and `Where.encode({ model: ReadonlyArray<string> })`.

For Later:

- A sibling of `Keyed` in `packages/db/db-filter.ts` for a key as a value or `{ in }`, once a
  second entity needs one. Today the type is local, by the owner's [D] on Assumed (f) —
  `application/supporting/usage/data/llm-price.entity.ts:12`, `packages/db/db-filter.ts:16` —
  Speculative
- `LlmPricePolicy.diff`'s tests have no case of a stored model the wanted prices leave out. Under
  1 A the refresher never hands it one —
  `application/supporting/usage/__tests__/domain/llm-price/llm-price-policy.test.ts:15` —
  Speculative
- The lab's Later line "L2's where typed by the table's list"
  (`docs/tickets/2026-12-18-1411_rules-alignment/lab.md:1225-1229`): dropped as moot
  (Decision 9) — dropped

Unverified:

- That each of the three cases is red on the old code. This rests on vitest running the files
  without a type check, and I did not run them.
- That the rows type-check under the project's own `tsconfig.base.json` and the Effect language
  service. Both probes used copies and a minimal table.
- `make check` and `make test-e2e`: not run.
- The line estimates, counted from the rows.

## L6 — Rule filters anchored at the root, and the callback sentence's detail

**Output** (rounds L6.1–L6.6): the root-only filters of `tests/checks.md` and
`principles/comments.md` open with `/`, so neither rule loads on the 919 vendored `package.json`
and `tsconfig` files under `repos/`; `comments.md` gains `/*.ts` and `/tsconfig.base.json`;
`biome.json` stays bare on the owner's word. `filtersOf` returns each filter's `glob`, the
leading `/` dropped, which `make review-rules` and `unmatched-filter` match by.
`effect-module-for-the-shape` binds its sentence on a predicate handed to a combinator to the
argument written at the call. No unit test, on the owner's word: probes before and after, quoted
in L6.3. The loader's reading was seen on Claude Code 2.1.345: `/package.json` did not load on
`apps/api/package.json`, `/biome.json` loaded on `biome.json`, `/*.ts` loaded on
`vitest.config.ts` and not under `scripts/`. Visible: `make doc-lint`, and
`make review-rules PATHS=package.json` against `PATHS=repos/effect/package.json`.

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
- [D] 2026-12-18, Fit's Decision 4 (`one-source-per-fact` against a name checked by
  `satisfies`) ends as a step of this lab: settings declared once, reading and writing both
  derived from the declaration, the writing behind a service whose layer says where it goes. The
  owner: "Do all in current as single step. […] Plan how we could do in a way how effect config
  abstract getting envs, we should do same for writing." This lifts the entry's "new behaviour"
  no-go for that step alone.
- [D] 2026-12-18, the session may reset this tree's stage and clean Docker. The owner: "I up
  docker. You could clean all in docker if you need."
  [N:ai] Used as `make reset` of this tree's stage alone: the `alchemy-floci` container, which
  every tree shares (`Makefile:41`), and other projects' containers stay.
- [D] 2026-12-18, a `check` holds a business rule, not the model's form: L1's document checks,
  the whitespace and length checks and the two `model` checks are removed, and
  `invariant-held-by-the-database` says so. The owner, on the PR and in chat: "I don't care, we
  save it via service/repo which check shape." "this is dumb check […] not flexible. What if we
  change type to union, will store different types of json?" "ok. delete them." "we should write
  check as lot as we can on meaningful things […] we care about business logic in check".
- [D] 2026-12-18, `messages_text_check` is `btrim(text) <> ''`, and `chats_title_check` keeps its
  `btrim`, the rule taking "no space at either end" as an example. The owner: "ok".
- ~~[D] 2026-12-18, the input of `LlmUsageStore.create` narrows its `model` to `LlmModel`, in L2:
  the Stores' schemas take any string for `model`, and the set is checked above them. The owner:
  "ok".~~ → 2026-12-18 below
- [D] 2026-12-18, L3's skeleton takes `Required<Pick<SQSService.Config, …>>` on
  `layerClientFromConfig` and a static `make` on `ConfigWriter`. The owner: "OK".
- [D] 2026-12-18, `repository-question-is-a-where` at the price catalogue's `selectMany` ends in
  the rule: a catalogue's one reader that compares it whole against its source reads it with no
  where (L2's Decision 2, B); `selectOne` takes `LlmPriceEntityWhere`. The owner, on "Делаю B
  (строка в правило и однострочная правка типа `selectOne`)?": "2. L2: чтение каталога цен OK".
- [D] 2026-12-18, `LlmUsageStore.create` keeps `typeof LlmUsage.jsonCreate.Type`: the set of
  models is checked once, at the billed request's decode in the one caller of `create`, as the
  comment at `LlmUsage`'s `model` says; the type `LlmUsageCreate` of L2.3 went at L2.6. The owner:
  "Why we can't use what was before? I don't see need in this type.", and "yes" to removing it.
- [D] 2026-12-18, the detail of `effect-module-for-the-shape` stays as "5. ok" picked it (L6's
  Decision 3, A): the sentence binds the argument written at the call, a named predicate's body
  stays under the clause. The owner, asked again after L1.6: "4. ok".
- [D] 2026-12-18, `filtersOf` gets no unit test; the `review-rules` half is shown by probes (L6's
  Decision 4, A). The owner, on "тест на `filtersOf` … Рекомендую да": "5. no".

## Later

- `QueueHandlers.forEach` could narrow to an exposed list of the handled queues, `Effect.forEach`
  kept at the caller (speculative) — `packages/aws/queue/queues.ts:253` — open
- `one-source-per-fact` against a key's name checked by `satisfies` against a union, Decision 4:
  the unions become values, or the rule takes a detail —
  `kernel/config/config-stage.ts:28` and 12 more places — the settings step, by the owner's [D]
- Whether floci always returns `VisibilityTimeout`, by a run —
  `packages/aws/queue/queue-poll.ts:111` — open
- The lint plugin refuses any call as a combinator's subject, where `flow-reads-in-run-order`'s
  Applicability admits a pure function's value there: the rule's text or the plugin changes
  (`difference-ends-in-rule-or-code`) — `.misc/lint/biome-effect.grit:114-117` — open
- [N:ai] Dropped with L1.6, their subject gone: the `model` column as a `check` against a
  `pgEnum`; the two more two-column check names; one builder over the documents' paths; L2's where
  typed by `llmPriceModels`; the UUID pattern copied from Effect.
- This tree's stage and each other tree's holds an older `init` and takes one `make reset` before
  its next `make app-start` — `kernel/data/migrations/` — open
- L6: a `paths:` filter that is `/` alone gets an empty glob and passes `unmatched-filter`,
  matching every file; the globs, not the filters, would be filtered for emptiness —
  `.misc/lint/rule-filters.mjs:29-30` — the Hunt pass, shown on a scratch repo
- L6: the loader's reading of a leading `/` as the root is seen on Claude Code 2.1.345 and written
  in no document of it that a web search found; a later version that reads it otherwise stops
  `tests/checks.md` and `principles/comments.md` loading on the root's files, and no gate sees it
  — `.claude/rules/tests/checks.md`, `.claude/rules/principles/comments.md`
