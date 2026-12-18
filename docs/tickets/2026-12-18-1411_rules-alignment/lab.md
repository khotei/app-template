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
  `signUrl`, `sum`; those of `one-concept-one-form` as Decision 2 ends.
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
| L2 | The catalogue's where (6) · visible: `llm-price.repository.e2e.ts` reads by a list and leaves out a stored model not in it | minimal | build | done |
| L3 | `one-source-per-fact` 4, `setting-read-by-who-knows-it` 1 with its layer's name, the total tables 3 · visible: the comparing tests, `make check`, `make app-start MODE=local` | minimal | build | todo |
| L4 | `behaviour-only-as-asked` 7, `absence-spelled-by-its-kind` 3, `parameters-readable-at-the-call` 6 · visible: a git output of one line refused, red before | minimal | build | todo |
| L5 | The strict test rows: `test-checks-a-requirement` 3, `assertion-sees-what-it-claims` 12 · visible: the cases | minimal | build | todo |
| L6 | The two lint scripts (2) and the anchored `paths:` of two rule files · visible: a probe, an anchored filter matches the root's file and not a nested one | minimal | build | done |
| L7 | The exported names: the verbs of `verb-marks-the-kind-of-work` (12), `Transaction` → `DbTransaction`, `RowCodec` → `SchemaRowCodec`, the layers' names · visible: `git grep -w` of each old name empty | right | build | done |
| L8 | Form, `packages/testing` and `packages/aws` (about 76 places), `recordLogs`' named fields first · visible: `make check`, no case's name changed | right | build | todo |
| L9 | Form, `packages/db` and `packages/schema` (about 16) · visible: as L8 | right | build | done |
| L10 | Form, `kernel` (about 45) · visible: as L8 | right | build | todo |
| L11 | Form, `application/core` (about 108) · visible: as L8 | right | build | in progress |
| L12 | Form, `application/supporting` and `application/generic` (about 35) · visible: as L8 | right | build | done |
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

**Output** (rounds L2.1–L2.9): `LlmPriceRepository.selectOne` takes `LlmPriceEntityWhere`, its
model a plain value, and the wider `LlmPriceEntitySelectWhere` is gone, so no where of a read of
one price matches every row. The catalogue's `selectMany()` keeps reading it whole, and
`repository-question-is-a-where` takes the exception on the owner's word: the one reader that
compares a catalogue whole against its source reads it with no where. `LlmUsageStore.create`
keeps its input type: the type `LlmUsageCreate` of L2.3 went at L2.6 on the owner's word.
Visible: `make typecheck`, and a tsc probe that saw `selectOne` refuse `{}` and
`{ model: { isNotNull: true } }`.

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

## L7 — The exported names

**Output** (rounds L7.1–L7.8): `Transaction` is `DbTransaction` and `RowCodec` is
`SchemaRowCodec`, with the service key, the six `importNamePattern` lines of Biome's config (the
lab's one Biome edit, on the owner's word), the `CLAUDE.md` lines, `docs/knowledge/` and the
README figures; the verbs `buildUsageTokensSize`, `buildTokensSize`, `buildWithContext`,
`buildEstimated`, `getRetryAfter`, `getQueueName`, `toHandledOf`, `toQueueHandlers`, `signUrl`
and `sum`, spans and `describe` titles with them, `it` titles kept; test layers end in `Test`,
two test keys follow their path, six static arrows name their class; four statics are the
constants `appEnvFileName`, `projectName`, `pricingPageUrl`, `deleteBatchSize`;
`UserLlmUsageOwner` derives from `LlmUsage`. 32 places of the list. Not built: the re-export of
`DbTransaction` from `chat.test-layer.ts` stays (a `Later` line). Reviewed to L7.4 by Intent,
Hunt and two Rules groups, three form findings fixed at L7.5. Visible: each old name's
`git grep -w` empty, `make check` at L7.7 exit 0, 480 unit and 127 e2e. Not verified: that the
longer names fit their boxes in the README figures.
## L12 — Form, application/supporting and application/generic

**Output** (rounds L12.1–L12.7): 23 form places of the list end in code: a restating sentence
and a restating clause cut from two docs, a recorder's doc opening with its role,
`Types.Simplify` around `LlmUsageEntityFilter`, `assert.deepStrictEqual` for `assertEquals` at 8
places, `hashWithWebCrypto` and `billedOf` inlined, a recorder's call as `{ method, row }`,
read-backs written in the checks, three `{ discard: true }`. 5 places stay as they were by the
details the owner added to the rules: `readPrice`, `sendBilledTo`, `LlmPriceEntityWhere`'s doc,
the two cases of `user.repository.e2e.ts` that read by two keys. No behaviour and no case's
title changed. Reviewed to L12.4 by Intent, Hunt and Rules: no bug, no rule broken in code;
three wrong facts of the messages corrected in L12.6's. Visible: `make check` at L12.5, the
merge of L7, exit 0, 480 unit and 127 e2e.
## L9 — Form, packages/db and packages/schema

**Output** (rounds L9.1–L9.8): of the list's 16 form places in the two folders, 5 end in code
and one more off the list beside them: `buildRenewedKeys` named by its verb and written as
`pipe(model.update.fields, Struct.keys, Arr.filter(…))` with `Rec.has` for the key test, and
three test-support docs that open with their role. 7 stay as they were by the details the owner
added to the rules: `DbClient.create` and `runAdmin` as plain functions, five docs whose second
sentence gives a why or a limit. 3 ended in L7 (the renames of `db-transaction.ts`) and 1 is
L8's (a named log line). No behaviour and no case's title changed. Reviewed to L9.3 by Intent
with Hunt and by Rules: no bug, one form finding fixed at L9.4. Visible: `make check` at L9.7,
the merge of L12 and L0.7, exit 0, 480 unit and 127 e2e.

## L11 — Form, application/core

### Shape

Drawn at `34e5ef6bb0` in the worktree `rules-alignment-L11-core`, and revised on the Rules and
Design reviews of the first draft. The list's line numbers hold for `application/core`:
`git diff --stat aed93b0faa HEAD -- application/core` prints nothing. The rules that bind these
files are those `make review-rules PATHS=…` printed for the step's files, with
`application/CLAUDE.md` above them.

**Goal:** every form place of `application/core` on the list, plus the three "mock" docs Context
adds, ends in code or goes to the owner. No behaviour changes. Visible: `make check` is green, and
no case's name changes unless D2 makes it change (`Not verified:` gives the commands).

**Places this step ends: 105.** 34 of them hang on an owner's answer below; the other 71 end in
code with no question.

| rule | places | of which | on an answer |
|---|---|---|---|
| `comment-says-why` | 32 | 15 test-support roles, 13 docs with a second sentence, 1 restating sentence cut (`run.entity.ts:8`), 3 "mock" docs (`chat-repository.test-fake.ts:12,38,57`) | 13 (D1); the role words by D9 |
| `effect-test-comparators` | 29 | `assertEquals` in 6 unit files | 0 |
| `effect-module-for-the-shape` | 13 | 11 `{ discard: true }` (3 end with D11's inline), 1 `filterOrFail` predicate, 1 `Num.min` | 0 |
| `case-reads-whole` | 13 | 10 split (D2), 2 blank lines, 1 by a rule detail (D3) | 11 |
| `test-support-lives-with-its-users` | 10 | 2 moves, 2 inlines (Fit (c)), 4 inlines, 2 by D4 | 2 |
| `effect-function-form` | 4 | 1 ends with the `insertOwnedChats` inline, 1 `interruptWhileHeld`, 2 by D6 | 2 |
| `callback-is-a-lambda` | 3 | `chat-context-tokenizer.ts:37`, `chat-assistant.llm.test.ts:50,51` | 3 (D7) |
| `static-calls-static-by-class-name` | 1 | `chat-assistant.llm.ts:174` | 1 (D8) |

Not this step's: 7 places (see `Skipped:`). The total checks out: 105 + 7 = 112 = the list's 109
places under `application/core` (counted by `awk '/application\/core/'` over `alignment.md`, minus
the two-rule summary rows) + the 3 "mock" docs. Beside the list, one more place goes to the owner:
`insertUserMessage` (D5).

**Already there:**
- Tables of rows: `it.effect.each` at the pin (`repos/effect/packages/vitest/src/index.ts:85`),
  used in `chat-policy.test.ts:15` and `chat-assistant.llm.test.ts:249`.
- The role prefix `A fixture:` on test-support docs: `chat.test-fixture.ts:16,21,23,25,28`.
- `MessageText.isBlank`: `domain/message/message.util.ts:16`, `pipe(text, Str.trim, Str.isEmpty)`.
- `Num.min` at the pin (`repos/effect/packages/effect/src/Number.ts:514`), used at
  `application/supporting/usage/domain/user-llm-usage/user-llm-usage-state.ts:32`.
- `Effect.forEach`'s `discard` option at the pin (`repos/effect/packages/effect/src/Effect.ts:847`,
  its result `void` when `Discard` is true, `:848-849`), used at `message.repository.e2e.ts:86`
  and `run.repository.e2e.ts:217`.
- Parent rows written straight into the kernel's tables in one statement:
  `run.repository.e2e.ts:203-207`.
- A generic `Effect.fnUntraced(function* <…>`: `domain/chat/chat-policy.ts:12`.
- A static arrow that names its class: `chat-context-tokenizer.ts:54`.
- Each e2e case gets a fresh database copied from the template (`PgClientTest`,
  `packages/db/__tests__/testing/e2e/postgres.test-layer.ts:33-50`), so rows can reuse ids.

**Decisions:**

Each option A below that edits a rule is made on the owner's word
(`difference-ends-in-rule-or-code`). The replays of the toolkit are not run after such an edit:
the owner's answer for this run is "NO". L12 and the other form steps drawn in parallel may ask
details of the same rule files, so every detail taken lands as one `:memo: docs` commit that the
main session makes on the lab branch before the form steps build (else the first commit of L11a).

The rules this step departs from or changes:

1. **`comment-says-why`: a doc whose first paragraph holds two or three sentences (13 docs).**
   The rule asks for "one sentence in the domain's words that stands alone, and an optional
   second paragraph that says why". In these docs nothing restates code, so the rule's Purpose (a
   comment that restates code goes stale) is not at stake; only the layout is.
   - 6 have a second sentence that says why: `assistant-reply.model.ts:6`,
     `chat-context-tokenizer.ts:7`, `message.util.ts:18`, `chat-store.service.ts:11`,
     `chat-replier.service.ts:46` (`answer`), `message.model.ts:45`.
   - 7 have a second sentence that states a second limit, open case or failure:
     `message.entity.ts:7`, `chat-context-tokenizer.ts:27,41,75`, `run.model.ts:77`,
     `chat-context-builder.service.ts:32`, `chat-replier.service.ts:27` (`reply`).
   - Not in the question: `run.entity.ts:8` "A write finds its Run by the key" restates
     `Keyed<…, 'id'>` and is cut.

   ```
   now (assistant-reply.model.ts:6)
    * What a reply's call returns. Decoding drops the U+0000 a message's `text` refuses, as a reply
    * is not refused for it.
   would become (B)
    * What a reply's call returns.
    *
    * Decoding drops the U+0000 a message's `text` refuses, as a reply is not refused for it.

   now (chat-replier.service.ts:27)
    * … included. A message with no active Run in that chat of that user fails `RunNotFoundError`,
    * unwritten.
   would become (B)
    * … included; a message with no active Run in that chat of that user fails `RunNotFoundError`,
    * unwritten.

   now (message.model.ts:45)
    * A user's message as an ask stores it: always with its queued Run. Its fields are `Message`'s
    * variant fields (`Model.fields`), so each variant but the Run's stays `Message`'s.
   would become (B)
    * A user's message as an ask stores it: always with its queued Run.
    *
    * Built from `Model.fields`, so each variant but the Run's stays `Message`'s.
   ```
   - **A. Is the change needed at all?** The 13 docs stay, and the rule gains one detail: "the
     first paragraph may add a sentence for each further limit, order, open case or failure it
     states, and a why may follow there". Cost: a rule edit; the like docs of L8–L14 (about 50 of
     the list's 136, an estimate) are decided by the same answer.
   - **B.** The 6 why sentences move into a second paragraph; the 7 second facts fold into one
     sentence with `;`. Cost: about 30 lines. The semicolon meets the rule's letter, not its
     purpose; `chat-context-tokenizer.ts:41` becomes one sentence of five clauses.
   - **C.** The second fact of the 7 is cut. Cost: a limit the reader needs is lost (for example
     "All remain, none dropped, when the whole fits").

   Recommended: **A**; the question is the same in every form step, so it is asked once.
   **Q1: Do the 13 docs stay, and does the rule take the detail?**

2. **`case-reads-whole`: one case that checks one requirement through two keys or two readers
   (10 cases).** The rule says such a requirement "takes a row, or a case, for each":
   `chat.repository.e2e.ts:90,115,244,354`, `message.repository.e2e.ts:144,165`,
   `run.repository.e2e.ts:80,95,114`, `run-move.test.ts:92`.

   ```ts
   // now (chat.repository.e2e.ts:106-120): ada, bob and stored are declared in the case
   it.effect("selectOne finds the owner's chat; a stranger's read is none", () => … {
     const owned = yield* chats.selectOne({ id: stored.id, userId: ada })
     const foreign = yield* chats.selectOne({ id: stored.id, userId: bob })
     assertSchemaEquals(SelectedChat, owned, Option.some(stored))
     assert.deepStrictEqual(foreign, Option.none())
   // would become (B): ada, bob and the stored chat first become file constants,
   // as the table is built when the file loads
   const ada = '0192d4e0-7b3a-7c00-8000-000000000010'
   const bob = '0192d4e0-7b3a-7c00-8000-000000000011'
   const owned = chat('0192d4e0-7b3a-7c00-8000-00000000003d', ada)
   …
   it.effect.each([
     { reader: 'its owner', userId: ada, expected: Option.some(owned) },
     { reader: 'a stranger', userId: bob, expected: Option.none() },
   ])('selectOne of a chat by $reader', ({ userId, expected }) => … {
     assertSchemaEquals(SelectedChat, yield* chats.selectOne({ id: owned.id, userId }), expected)
   ```
   - **A. Is the change needed at all?** The 10 cases stay, and the rule gains one detail: "a
     requirement whose two sides (found, not found) are read from one stored state may hold both
     reads in one case". Cost: a rule edit. A failure names the case, not the read; the failing
     line still shows which read broke.
   - **B.** Each case becomes a table of rows, or two named cases, as the rule's text names.
     Cost: about 150–170 lines, the file constants included (`ada` is declared in 5 cases of
     `chat.repository.e2e.ts` today, `bob` in 2); 10 case names become about 21; each new e2e
     row copies one more database from the template, so `make test-e2e` runs longer by an amount
     not measured; "no case's name changed" is bent at these 10 places, where the rule asks it.
   - Either way, two places take only a blank line, the first call becoming what the case sets
     (`run.repository.e2e.ts:133`, `chat-assistant.llm.test.ts:164`).

   Recommended: **B**. The rule's text names this case, and its Purpose (a failure names the one
   call that broke) is at stake. **Q2: Are the 10 cases split into rows (B)?**

3. **`case-reads-whole`: a recorder that reads state at a point inside the act
   (`chat-replier.service.test.ts:393`).** The list reads "counts read before the act, with the
   act". The `count` effect is provided as `Transaction.layerTestAround(count)` and records the
   model's calls at the transaction's open and close; the case checks `counted` after the act.
   The rule already counts "the doubles and settings provided to it" as setup, and "a recorder's
   calls" read in the checks, so the list misread it. A misreading ends as the detail that
   prevents it (`difference-ends-in-rule-or-code`). No code changes either way.

   ```
   rule now (case-reads-whole, Applicability)
     - A read the check needs (a response's body, a recorder's calls, …) is part of what the case
       checks, written in that part, not beside the act.
   would gain (A)
     - A double provided to the case that records state at a point inside the act (a hook around
       a transaction) is part of what the case sets; what it recorded is read in the checks.
   ```
   - **A.** The rule takes the detail. Cost: one line of a rule.
   - **B.** No detail; the place goes to `Later` naming the rule and the line. Cost: the next
     review that reads the list raises it again.

   Recommended: **A**. **Q3: Does `case-reads-whole` take the detail?**

4. **`test-support-lives-with-its-users`: two functions that build a case's expected value.**
   `idsOf` (`chat-messager.service.test.ts:117`, 5 uses, in `new UserMessageCreated(idsOf(run))`)
   and `splitAt` (`chat-context-tokenizer.test.ts:45`, 8 uses) build the expected value from a
   fixture. The rule reads two ways here: "a function that builds one" (a fixture variant, which
   may stay), or a helper that "reads … into another shape" (which is inlined).

   ```ts
   // now
   assertEquals(yield* events.sent, [new UserMessageCreated(idsOf(run))])
   // would become (B)
   assert.deepStrictEqual(yield* events.sent, [
     new UserMessageCreated({ chatId: run.chatId, userId: run.userId, messageId: run.userMessageId }),
   ])
   ```
   - **A. Is the change needed at all?** Both stay, and the rule gains one detail: "a function
     that builds a case's expected value from the file's fixtures is a fixture variant". Cost: a
     rule edit; no code.
   - **B.** Both are inlined at their 13 call sites. Cost: about 40 lines that repeat one shape.

   Recommended: **A**. `runMoves`, `lastRunWrite` and `readBody` stay moved or inlined: each
   reads a recorder or a request into another shape, which the rule's text names as a helper.
   **Q4: Do `idsOf` and `splitAt` stay as fixture variants, with the detail?**

5. **`test-support-lives-with-its-users`: an `Effect` value that does a step of 6 cases
   (`run.repository.e2e.ts:61`, `insertUserMessage`, beside the list).** It writes the user, the
   chat and the user message before 6 cases' acts. The rule's Purpose is at stake ("a case whose
   steps sit in a helper of its file is read in two places"); only its word "function" keeps an
   effect value outside it. The step already edits this file (D2, a blank line), so asked now the
   file is edited once.

   ```ts
   // now (run.repository.e2e.ts:61, used at :77,92,111,130,158,202)
   const insertUserMessage = Effect.gen(function* () { … three inserts … })
   …
   yield* insertUserMessage
   // would become (B), in each of the 6 cases
   const db = yield* DatabaseClient
   yield* db.insert(users).values({ id: userId, createdAt: DateTime.toDateUtc(DateTime.makeUnsafe(0)) })
   yield* db.insert(chats).values({ id: chatId, userId, title: null, createdAt, updatedAt })
   yield* db.insert(messages).values(userMessage)
   ```
   - **A. Is the change needed at all?** It stays, and the rule gains the detail "an effect value
     a file declares is no helper". Cost: a rule edit against its own Purpose; each of the 6
     cases keeps reading its parent rows in two places.
   - **B.** It is inlined, as Fit (c) inlined `insertUser` and `insertOwnedChats`, and the rule's
     "a function" becomes "a function or an effect value". Cost: about 30 lines; a rule edit.

   Recommended: **B**. **Q5: Is `insertUserMessage` inlined, with the rule's detail?**

6. **`effect-function-form`: a helper whose body is one call (2 places).** The rule asks
   `Effect.fnUntraced` for a helper, its body "a generator, or a lambda over the one call it
   starts from". At Effect 4.2.1 `Effect.fnUntraced` takes no lambda body: every body of
   `fn.Untraced` is a `Generator` (`repos/effect/packages/effect/src/Effect.ts:10247-10260`), and
   a tsc probe saw a lambda body refused (TS2769). So the generator only wraps the one call; it
   opens no span, and the rule's other Purpose (the trace) is not at stake.

   ```ts
   // now (chat-context-builder.service.ts:50-58)
   // The messages a reply of `chat` sends: all of an uncompacted chat, those from its context's head.
   const getMessagesInContext = ({ id, context }: Chat) =>
     messages.getMany({ chatId: id, ...Option.match(context, { … }) })
   // would become (B)
   /** The messages a reply of `chat` sends: all of an uncompacted chat, those from its context's head. */
   const getMessagesInContext = Effect.fnUntraced(function* ({ id, context }: Chat) {
     return yield* messages.getMany({ chatId: id, ...Option.match(context, { … }) })
   })

   // now (user-chat-controller.service.test.ts:89)
   const record = (where: ChatEntitySelectWhere | MessageEntityWhere) =>
     Ref.update(wheres, (all) => Arr.append(all, where))
   // would become (B)
   const record = Effect.fnUntraced(function* (where: ChatEntitySelectWhere | MessageEntityWhere) {
     yield* Ref.update(wheres, (all) => Arr.append(all, where))
   })
   ```
   - **A. Is the change needed at all?** Both stay plain arrows, and the rule gains the detail "a
     helper whose body is one call stays a function returning it, as `Effect.fnUntraced` takes
     only a generator". Cost: a rule edit; the like places of the list's 33 in other folders are
     decided by the same answer (not counted). The `//` comment above `getMessagesInContext`
     becomes its `/** … */` doc either way.
   - **B.** Both become `Effect.fnUntraced` generators. Cost: about 6 lines; one form for every
     helper, the rule's remaining Purpose.

   Recommended: **A**: the generator adds lines only for the rule's letter.
   `interruptWhileHeld` (an arrow that only returns `Effect.gen`) is outside this question: the
   rule's text forbids that form, and the edit moves code without adding any.
   **Q6: Do the two helpers stay arrows, with the rule's detail?**

7. **`callback-is-a-lambda`: a function passed by its name, and partial calls (3 places).** The
   rule's stated harm cannot happen here: `onSome` passes one value to a function of one
   parameter (`usageTokensSize`, `chat-context-tokenizer.ts:21`), and the two `Arr.map` callbacks
   are lambdas that ignore the index.

   ```ts
   // now (chat-context-tokenizer.ts:37)
   onSome: ChatContextTokenizer.usageTokensSize,
   // would become (B)
   onSome: (usage) => ChatContextTokenizer.usageTokensSize(usage),

   // now (chat-assistant.llm.test.ts:50, and :51 for `at`)
   bodies: Ref.get(requests).pipe(Effect.map(Arr.map(({ body }) => body))),
   // would become (B)
   bodies: Ref.get(requests).pipe(Effect.map((all) => Arr.map(all, ({ body }) => body))),
   ```
   - **A. Is the change needed at all?** They stay, and the rule gains the detail "a function of
     one parameter where the combinator passes one value, and a partial call over a lambda
     written at the call, may be passed as they are". Cost: a rule edit that empties most of the
     form clause for the list's 27 places (how many it covers: not counted).
   - **B.** Each becomes a lambda. Cost: 3 lines; the rule's text names both forms (`Arr.take(2)`,
     "a function passed by the name it is declared under elsewhere"), and its Purpose "a lambda
     names at the call what it passes" holds as a reader's aid.

   Recommended: **B**. `chat-context-tokenizer.ts` is shared with L7, whose rename of
   `usageTokensSize` lands on the same line; the row is written under whichever name stands.
   **Q7: Are the three callbacks written as lambdas (B)?**

8. **`static-calls-static-by-class-name`: a static arrow that names `this`
   (`chat-assistant.llm.ts:174`), and who makes it.** The rule's Tier states that such an arrow
   "keeps `this` bound to the class": no harm can happen; its Purpose here is that a reader need
   not know which form a static has.

   ```ts
   // now
   static readonly layer = (models: ChatAssistantModels) => Layer.effect(this, this.make(models))
   // would become (B)
   static readonly layer = (models: ChatAssistantModels) =>
     Layer.effect(ChatAssistant, ChatAssistant.make(models))
   ```
   - **A. Is the change needed at all?** It stays, and the rule drops its form clause for a
     static arrow. Cost: a rule edit; the list's 6 places of this rule end with it.
   - **B.** The class is named. Cost: one line; nothing is added, a word is swapped. Options'
     Medium counts this rule's 6 places in L7's 33, while the Map's L7 names renames only. With
     B, L11 makes it, as it already edits this file at `:160`, and the main session tells L7 to
     drop the place.

   Recommended: **B**, made by L11. **Q8: Does L11 name the class here, and L7 drop the place?**

First of its kind:

9. **The role words in test-support docs.** The prefix `A fixture:` already stands at
   `chat.test-fixture.ts:21`. The others are first of their kind; the search
   `git grep -nE "^\s*(/\*\*|\*) ?(A|An) (stub|recorder|fixture|helper|test client|scripted sequence)\b"`
   found none in the tree. Each word is one of the rule's list ("a test client, a stub, a
   recorder, a scripted sequence, a fixture, a helper"):
   - `A recorder standing in for <Service>: …` for `recordChatAssistant` and the three
     `record…Writes`;
   - `A stub of …` for `layerRefusingQueueTest`;
   - `A helper: …` for `holdCall`, `interruptWhileHeld`, `runMoves` and `layerChatTest`;
   - `A fixture: …` for the fixtures and for `withNewest`, a fixture variant.

   ```
   now (chat-repository.test-fake.ts:12)
    * A `ChatRepository` mock whose reads are `reads`, keeping the row of each insert, …
   would become
    * A recorder standing in for `ChatRepository`: its reads are `reads`, and it keeps the row of
    * each insert, …
   ```
   L8, L9, L10, L12, L13 and L14 draw the same words in parallel. Recommended: these words.
   **Q9: Are these the role words for every form step?**

The `Assumed:` lines the review tagged open, and one redrawn after it:

10. **(a) "Fake" and "Mock" in the fixture docs at `chat.test-fixture.ts:16,25,100`**, beside the
    list, each doc already carrying `A fixture:`. Nothing asks for the change, and the rule's
    Purpose is not at stake.
    ```
    now      A fixture: the `LlmError` a case's assistant Fake fails with in place of the LLM's, …
    option 2 A fixture: the `LlmError` a case's assistant double fails with in place of the LLM's, …
    ```
    - **1. Stay.** Cost: none; the word differs from the rules' "double".
    - **2. Become "double".** Cost: 3 lines beside the list.

    Recommended: **1**. **Q10: Do the three words stay?**

11. **(d) The form of `insertUser`'s inline (`chat.repository.e2e.ts:66`, 13 cases).**
    ```ts
    // now
    yield* Effect.forEach([ada, bob], (user) => insertUser(user))
    // would become (1)
    yield* db.insert(users).values([{ id: ada, createdAt: userCreatedAt }, { id: bob, createdAt: userCreatedAt }])
    ```
    - **1.** One `db.insert(users).values([...])` per case after `const db = yield* DatabaseClient`,
      the users' `createdAt` kept at today's epoch 0 by a file constant
      `const userCreatedAt = DateTime.toDateUtc(DateTime.makeUnsafe(0))` (the value
      `insertUser` writes, `:70`). Cost: about 2 lines a case; three of the list's `discard`
      places (`:112,155,241`) end with it.
    - **2.** A statement per user inside `Effect.forEach`. Cost: a loop for two rows.

    Recommended: **1**, after `run.repository.e2e.ts:203`. **Q11: Is it inlined as (1)?**

12. **(e) The form of `insertOwnedChats`' inline (`message.repository.e2e.ts:67`, 5 cases).**
    - **1.** `db.insert(users)` and `db.insert(chats).values([...])` into the kernel's tables,
      with the epoch-0 times the helper writes today. Cost: about 6 lines a case.
    - **2.** The user by `db.insert`, then the chats through `ChatRepository.insert` in
      `Effect.forEach`, as today. Cost: the case runs the repository under test to set itself up.

    Recommended: **1**, after `run.repository.e2e.ts:203-207`. **Q12: Is it inlined as (1)?**

13. **(c) `export { Transaction }` at `chat.test-layer.ts:31`, redrawn after the review.** The
    re-export goes: "a name is exported by one entry" (`module-publishes-a-small-surface`), and
    `__tests__/testing/index.ts` re-exports `chat.test-layer` whole, so `Transaction` is published
    there and by `@app-template/packages/db`. L7's rename `Transaction` → `DbTransaction` edits the
    same lines (`chat.test-layer.ts:9,28-31`, `chat-aggregator.service.test.ts:24`,
    `chat-replier.service.test.ts:45`); two branches editing them conflict.
    ```ts
    // now (chat-aggregator.service.test.ts:24)
    import { layerChatTest, Transaction } from '#testing/chat/chat.test-layer'
    // would become, in L7
    import { DbTransaction } from '@app-template/packages/db'
    import { layerChatTest } from '#testing/chat/chat.test-layer'
    ```
    - **1. L7 makes it**, in the one edit of these lines its rename makes; L11 leaves every
      `Transaction` line as it is. Cost: L7's Shape gains one row; the place is counted in
      `Skipped:`.
    - **2. L11 makes it**, and the step that lands second resolves the conflict by text. Cost: a
      conflict on three lines.

    Recommended: **1**. **Q13: Does the main session hand the re-export to L7?**

The step's cut:

14. **Split into L11a and L11b.** About 370–450 changed lines if D1–D8 all go the cheaper way,
    about 600 if all go B; estimates, none measured. The source with the unit tests, and the
    repositories' e2e cases, touch disjoint files.
    - **L11a**: commits 1–2, the source and the unit tests, about 230–300 lines.
    - **L11b**: commit 3, the e2e cases, about 140 lines with D2 = A, about 300 with D2 = B.

    Either way each PR stays under ~400 lines and the two build side by side.
    Recommended: split. **Q14: Does L11 split into L11a and L11b?**

Decided by the review: 4 `Assumed:` lines, (b), (f), (g), (h).

**Examples:** none. This is a form step: no rule asks a behaviour of it, and no test is added
except D2's rows.

**What each addition saves** (`behaviour-only-as-asked`): no behaviour is added. Every edit is a
doc, a test's text or a function's form:
- `(summary) => !MessageText.isBlank(summary)` computes what `pipe(summary, Str.trim,
  Str.isNonEmpty)` computes (`message.util.ts:16` is its negation).
- `Num.min` is `order.min(Order)` (`repos/effect/packages/effect/src/Number.ts:514-517`); it
  differs from `Math.min` only on NaN, and both arguments are integer indices.
- D2's rows, if added, save a failure that names its read.
- The moves of `runMoves` and `withNewest` save one of two copies of each.

**Rows:** grouped by commit. Each row gives the rule, the place by its text, one edit as
old → new, the count of like edits, and the neighbour.

*Commit 1: the module's source (11 files, about 35–55 lines).*

| file | rule: place | edit (one representative) | count | neighbour |
|---|---|---|---|---|
| `adapters/chat-assistant.llm.ts` | `effect-module-for-the-shape`: `summarise`'s `filterOrFail` | `(summary) => pipe(summary, Str.trim, Str.isNonEmpty)` → `(summary) => !MessageText.isBlank(summary)`; `MessageText` imported from `#chat/domain/message/message.util`; `pipe` and `String as Str` leave the `effect` import, `:160` being their only use | 1 | `message.util.ts:16` |
| same | `static-calls-static-by-class-name`: `static readonly layer` | as D8 | 1 | `chat-context-tokenizer.ts:54` |
| `domain/chat/chat-context-tokenizer.ts` (shared with L7, found by text) | `effect-module-for-the-shape`: `Math.min(index, last)` | → `Num.min(index, last)` (`Num` is already imported) | 1 | `user-llm-usage-state.ts:32` |
| same | `callback-is-a-lambda`: `onSome: ChatContextTokenizer.usageTokensSize` | as D7, under L7's name if L7 lands first | 1 | `:54` |
| same | `comment-says-why`: the docs at `:7`, `:27`, `:41`, `:75` | as D1 | 4 | — |
| `services/chat/chat-context-builder/chat-context-builder.service.ts` (shared with L7) | `effect-function-form`: `getMessagesInContext` | as D6; its `//` comment becomes its `/** … */` doc either way | 1 | `chat-replier.service.ts:52` |
| same | `comment-says-why`: `summarise`'s doc (`:32`) | as D1 | 1 | — |
| `services/facade/chat-replier.service.ts` (shared with L4 and L7) | `comment-says-why`: `reply`'s doc (`:27`) and `answer`'s doc (`:46`) | as D1 | 2 | — |
| `services/chat/chat-store.service.ts` (shared with L7) | `comment-says-why`: `ChatWhere`'s doc | as D1 | 1 | — |
| `data/run.entity.ts` | `comment-says-why`: "A write finds its Run by the key" | cut: it restates `Keyed<…, 'id'>` | 1 | — |
| `data/message.entity.ts`, `domain/assistant-reply/assistant-reply.model.ts`, `domain/message/message.model.ts`, `domain/message/message.util.ts`, `domain/run/run.model.ts` | `comment-says-why`: the first paragraph's sentences | as D1 | 5 | — |

*Commit 2: the unit tests and their support (16 files, about 190–250 lines).* Run
`bun --bun vitest run --project unit application/core` on it before the commit: the 29
comparator swaps are its one risk.

| file | rule: place | edit | count | neighbour |
|---|---|---|---|---|
| `__tests__/testing/chat-repository.test-fake.ts` | `comment-says-why`: "A `ChatRepository` mock …", and the same for `MessageRepository` and `RunRepository` | as D9: "A recorder standing in for `…Repository`: …" | 3 | D9 |
| `__tests__/testing/chat-assistant.test-fake.ts` | `comment-says-why`: `recordChatAssistant`'s doc | "A `ChatAssistant` returning …" → "A recorder standing in for `ChatAssistant`: it returns …" | 1 | D9 |
| `__tests__/testing/chat-queue.test-fake.ts` | `comment-says-why`: `chatQueues`, `ChatQueueServices`, `layerRefusingQueueTest` | "The queues the chat's services send to …" → "A fixture: the queues …"; `ChatQueueServices`' doc dropped (Assumed b); "The chat's queues, which SQS refuses …" → "A stub of the chat's queues, which SQS refuses …" | 3 | `chat.test-fixture.ts:21` |
| `__tests__/testing/chat.test-fixture.ts` | `comment-says-why`: the docs of `chat`, `firstMessage`, `userMessageAt`, `assistantMessageAt`, `queuedRun`, `buildRunAt`, `runUsage`, `answeredBy` | "An untitled chat of `owner`, …" → "A fixture: an untitled chat of `owner`, …"; `:16,25,100` as D10 | 8 | `:21` |
| same | `test-support-lives-with-its-users`: `withNewest`, declared at `chat-aggregator.service.test.ts:31` and `chat-messager.service.test.ts:51` | moved here once, exported, its doc "A fixture: …"; both test files import it | 2 | `buildRunAt`, `:82` |
| `__tests__/testing/chat.test-util.ts` | `comment-says-why`: `holdCall`, `interruptWhileHeld` | "A pause for a call a test scripts: …" → "A helper: a pause for a call …"; the why paragraph of `interruptWhileHeld` stays | 2 | D9 |
| same | `effect-function-form`: `interruptWhileHeld` | `<R>(held, flow) => Effect.gen(function* () {…})` → `Effect.fnUntraced(function* <R>(held: …, flow: Effect.Effect<unknown, unknown, R>) {…})` | 1 | `chat-policy.ts:12` |
| same | `test-support-lives-with-its-users`: `runMoves`, declared at `chat-aggregator.service.test.ts:44` and `chat-replier.service.test.ts:124` | moved here once, its doc "A helper: …"; the file's `effect` import gains `Array as Arr`, and it imports `type recordRunWrites` from `#testing/chat/chat-repository.test-fake` (no cycle: the fake imports nothing from the util, `chat-repository.test-fake.ts:1-9`); both test files import it | 2 | `holdCall`, `:7` |
| `__tests__/testing/chat.test-layer.ts` (shared with L7) | `comment-says-why`: `layerChatTest` | "Chat's services, each by its `layerNoDeps`, …" → "A helper: chat's services, each by its `layerNoDeps`, …"; the `Transaction` lines are L7's (D13) | 1 | D9 |
| `__tests__/adapters/chat-assistant.llm.test.ts` (shared with L5 at `:224`, found by text) | `effect-test-comparators` | `assertEquals(yield* usages, [answered({ model })])` → `assert.deepStrictEqual(yield* usages, [answered({ model })])`; the `@effect/vitest/utils` import goes | 4 | `chat-store.service.test.ts:87` |
| same | `callback-is-a-lambda`: `Effect.map(Arr.map(({ body }) => body))` and the same for `at` | as D7 | 2 | `chat-assistant.test-fake.ts:30` |
| same | `test-support-lives-with-its-users`: `readBody` | inlined into its one user, `recordAnthropic`'s `HttpClient.make` | 1 | — |
| same | `case-reads-whole`: "sends a chat's next request, at a later time, …" | a blank line after `yield* TestClock.adjust('1 minute')`: the first reply and the clock are what the case sets | 1 | `run-move.test.ts:82` |
| `__tests__/domain/run/run-move.test.ts` | `case-reads-whole`: "a move takes a spread Run and returns a Run" | as D2: a table of `start` and `complete` rows | 1 | `chat-policy.test.ts:15` |
| `__tests__/domain/chat/chat-context-tokenizer.test.ts` (shared with L7) | `test-support-lives-with-its-users`: `splitAt` | as D4 | 1 | — |
| `__tests__/services/chat/chat-aggregator.service.test.ts` (shared with L7) | the moves above | local `withNewest` and `runMoves` removed, then imported from `#testing/chat/…`; its `Transaction` import left to L7 | — | — |
| `__tests__/services/chat/chat-context-builder/chat-context-builder.service.test.ts` | `effect-test-comparators` | `assertEquals` → `assert.deepStrictEqual` | 5 | as above |
| `__tests__/services/chat/chat-store.service.test.ts` | `effect-test-comparators` | as above | 4 | `:87` |
| `__tests__/services/facade/chat-messager/chat-messager.service.test.ts` (shared with L8 at `:306`) | `effect-test-comparators`; `withNewest` imported; `idsOf` as D4 | as above | 5 + 1 + 1 | — |
| `__tests__/services/facade/chat-replier.service.test.ts` (shared with L7 at `:45,415`, L8 at `:152,597`) | `effect-test-comparators`; `runMoves` imported; `lastRunWrite` inlined at its 6 uses; `:393` as D3 (no code) | `lastRunWrite(updates).cause` → `Option.getOrThrow(Arr.last(updates)).set.failure?.cause`; `.move` → `Option.getOrThrow(Arr.last(runMoves(updates)))` | 7 + 1 + 1 | — |
| `__tests__/services/facade/chat-title-generator.service.test.ts` (shared with L8 at `:27`) | `effect-test-comparators` | as above | 4 | — |
| `__tests__/services/facade/user-chat-controller.service.test.ts` | `effect-function-form`: `record` | as D6 | 1 | `chat-assistant.llm.test.ts:88` |

*Commit 3: the repositories' e2e cases (3 files, about 140 lines with D2 = A, about 300 with
D2 = B).*

| file | rule: place | edit | count | neighbour |
|---|---|---|---|---|
| `__e2e__/data/chat.repository.e2e.ts` | `test-support-lives-with-its-users`: `insertUser` (Fit (c), decided) | the helper goes, as D11 (1) | 1 helper, 13 cases | `run.repository.e2e.ts:203` |
| same | `effect-module-for-the-shape`: `Effect.forEach` with results unread | `yield* Effect.forEach([lesser, greater], (chat) => chats.insert(chat))` → `…, { discard: true })`; the three `forEach` over `insertUser` (`:112,155,241`) go with the inline | 5 + 3 | `run.repository.e2e.ts:217` |
| same | `case-reads-whole`: `:90`, `:115`, `:244`, `:354` | as D2, with `ada`, `bob` and each row's stored chat as file constants | 4 | `chat-policy.test.ts:15` |
| `__e2e__/data/message.repository.e2e.ts` | `test-support-lives-with-its-users` and `effect-function-form`: `insertOwnedChats` (Fit (c), decided) | the helper goes, as D12 (1) | 1 helper, 5 cases | `run.repository.e2e.ts:203-207` |
| same | `effect-module-for-the-shape`: `:99`, `:123`, `:199` | `…, { discard: true })` | 3 | `:86` |
| same | `case-reads-whole`: `:144` (three reads by three keys), `:165` | as D2 | 2 | — |
| `__e2e__/data/run.repository.e2e.ts` | `case-reads-whole`: `:80`, `:95`, `:114` as D2; `:133`, where a blank line makes the first `update` setup | as D2 / a blank line | 4 | — |
| same | `test-support-lives-with-its-users`: `insertUserMessage` (beside the list) | as D5 | 1 helper, 6 cases | `:203-207` |

**Skipped:**
- **Places that rest on Biome: 0.** `git grep -n "biome-ignore" -- application/core` finds none.
  No row relies on Biome: the imports a row leaves unused are removed in that row.
- **Places another step owns: 7.**
  - L4: `parameters-readable-at-the-call` at `chat-context-policy.ts:7`.
  - L7: `verb-marks-the-kind-of-work` at `chat-context-tokenizer.ts:21,31,80`; and, on D13's
    yes, `comment-says-why` at `chat.test-layer.ts:31` (`export { Transaction }`).
  - L5: `assertion-sees-what-it-claims` at `chat-assistant.llm.test.ts:224`, a strict row.
  - L8: `assertion-sees-what-it-claims` at `chat-messager.service.test.ts:306`, a log tuple that
    changes with `recordLogs`' named fields.
- **Files shared with other steps, whose rows are found by text:**
  - L7 (the files L11 edits that hold a name L7 renames, by
    `git grep -lw -e RowCodec -e Transaction -e usageTokensSize -e tokensSize -e withContext -- application/core`):
    `chat-context-tokenizer.ts`, `chat-context-builder.service.ts`, `chat-replier.service.ts`,
    `chat-store.service.ts`, `chat-context-tokenizer.test.ts`, `chat.test-layer.ts`,
    `chat-aggregator.service.test.ts`, `chat-replier.service.test.ts`.
  - L4: `chat-replier.service.ts`.
  - L5: `chat-assistant.llm.test.ts`.
  - L8: `chat-messager.service.test.ts`, `chat-replier.service.test.ts`,
    `chat-title-generator.service.test.ts`. Each reads `recordLogs`' lines.
  - L3: none. `git diff --stat origin/refactor/rules-alignment...origin/refactor/rules-alignment-L3`
    lists no `application/core` file (the Design pass's run).

**Assumed:**
- open: [N:ai] Assumed: (a) "Fake" and "Mock" in the fixture docs at
  `chat.test-fixture.ts:16,25,100`. Options: 1. stay; 2. become "double". Pick: 1. Departs from
  no rule. Put to the owner as D10.
- decided: [N:ai] Assumed: (b) `ChatQueueServices`' doc ("The services of `chatQueues`, their
  sends.") is dropped, not given a role. By `comment-says-why`: "carries a doc only where it has
  something to say that its name, its types and the rules do not".
- open: [N:ai] Assumed: (c) `export { Transaction }` at `chat.test-layer.ts:31` goes, by
  `module-publishes-a-small-surface` ("a name is exported by one entry"), made by L7 at the
  lines its rename edits. Options: 1. L7 makes it; 2. L11 makes it. Pick: 1. Redrawn after the
  review; put as D13.
- open: [N:ai] Assumed: (d) `insertUser`'s inline: 1. one `db.insert(users).values([...])` per
  case, the users' `createdAt` kept at epoch 0 by a file constant; 2. a statement per user inside
  `Effect.forEach`. Pick: 1, after `run.repository.e2e.ts:203`. Put as D11.
- open: [N:ai] Assumed: (e) `insertOwnedChats`' inline: 1. `db.insert(users)` and
  `db.insert(chats).values([...])` into the kernel's tables; 2. the chats through
  `ChatRepository.insert`, as today. Pick: 1, after `run.repository.e2e.ts:203-207`. Put as D12.
- decided: [N:ai] Assumed: (f) an `assertEquals` → `assert.deepStrictEqual` swap that fails a
  case goes to the owner as a place where the rule may ask the wrong comparator, not reshaped
  until it passes. By `difference-ends-in-rule-or-code`: "each end that edits a rule is made on
  the owner's word".
- decided: [N:ai] Assumed: (g) `interruptWhileHeld` (and, on D6 = B, `getMessagesInContext` and
  `record`) take a generator body: at Effect 4.2.1 `Effect.fnUntraced` takes no lambda body
  (`repos/effect/packages/effect/src/Effect.ts:10247-10260`; a tsc probe saw TS2769).
- decided: [N:ai] Assumed: (h) `runMoves` moves to `chat.test-util.ts` and `withNewest` to
  `chat.test-fixture.ts`. By `test-support-lives-with-its-users`: "moves, once, to the shared
  support nearest both files".

**Review findings, decided** (Review step 4; each checked against the code):
- Rules: callback and static places asked "is it needed at all" → D7, D8. The 6 why-sentence docs
  joined D1 (`message.model.ts:45` moved there from "cut": "so each variant but the Run's stays
  `Message`'s" says what `Model.fields` gives). The two one-call helpers → D6.
  `insertUserMessage` → D5. `{ discard: true }` now cites the pin (`Effect.ts:847`). The chai
  claim corrected in `Not verified:`. `withNewest`'s doc opens "A fixture:". Assumed (a) offers
  "stay" first; (c) cites its rule line.
- Design: the L7 overlap → D13 and the L7 list of shared files. `:393` → D3, the detail that
  ends the misreading. (d) keeps the users' epoch-0 `createdAt`. D2's B names the file
  constants it needs. `runMoves`' imports and `chat-assistant.llm.ts`'s loose imports are in
  their rows. `getMessagesInContext`'s neighbour is `chat-replier.service.ts:52`. The unit run
  before commit 2 is in Commits. D1's replays cost dropped: the owner's answer is "NO".
- Declined: none.
- To `Later` (a `Worth exploring` and a `Speculative` candidate, as step 4 says):
  - `runMoves` could sit beside `recordRunWrites` in `chat-repository.test-fake.ts`, the recorder
    it reads, instead of `chat.test-util.ts` (worth exploring, claimed) —
    `__tests__/testing/chat-repository.test-fake.ts:60` — open
  - one `runMoves` over an optional Run id would serve the third near copy at
    `chat-replier.service.test.ts:681-684` (speculative) — open

**Commits:** three, each green alone, with disjoint files; with D14 = split, L11a holds 1–2 and
L11b holds 3. A rule detail the owner takes lands before them (see Decisions' head).

| # | subject | files | lines (estimate) |
|---|---|---|---|
| 1 | `:recycle: refactor(rules-alignment): L11a.1 Align the chat source's docs and forms` | 11 source files | 35–55 |
| 2 | `:white_check_mark: test(rules-alignment): L11a.2 Align the chat unit tests and support` | 6 testing + 10 unit test files | 190–250 |
| 3 | `:white_check_mark: test(rules-alignment): L11b.1 Align the chat repositories' e2e cases` | 3 e2e files | 140–300 |

- Commit 2 moves `runMoves` and `withNewest` together with the tests that drop their local
  copies, so no commit holds a half move.
- Without the split, the round ids are L11.1, L11.2 and L11.3.

**Not verified:**
- Every line count is an estimate from the files read; none was measured.
- That the 29 `assert.deepStrictEqual` swaps pass: not run. chai 6.3.0 walks enumerable keys,
  own and inherited (`getEnumerableKeys` is a `for…in`,
  `node_modules/.bun/chai@6.3.0/node_modules/chai/index.js:1265-1271`); DateTime's caches are not
  enumerable (`cacheSlot` sets `enumerable: false`,
  `repos/effect/packages/effect/src/internal/dateTime.ts:122`, and `cacheAccessor` sets none, so
  the prototype accessors defined by `Object.defineProperty` default to non-enumerable). Read,
  not run. A `Schema.Class` built in a test against a decoded one may still differ in an absent
  and an `undefined` key.
- `make check`: not run, as the brief asks.
- The visible check's commands, not run:
  - `bun --bun vitest run --project unit application/core` on commit 2.
  - `bun --bun vitest list --project unit application/core`, before and after, diffed for the
    unit cases' names (`list [...filters]` exists in vitest 5.1.0,
    `node_modules/.bun/vitest@5.1.0+…/dist/chunks/cac.BYbt0aJp.js:2307`).
  - `git diff <base> -- application/core | grep -nE "^[-+].*(it(\.effect|\.live)?(\.each)?\(|^[-+]\s+['\"])"`
    for the e2e names.
- Whether `vitest list --project e2e` would start the e2e `globalSetup`: unknown, so it is left
  out.
- How much longer `make test-e2e` runs with D2's new rows: not measured.
- Whether L7 lands before L11, and whether L7 takes D13's row: unknown.
- How many of the list's places in other folders each rule detail (D1, D2, D4, D6, D7, D8) would
  decide: not counted.
- The probes that did run (the first draft's): one tsc 7.0.2 `--noEmit` probe in
  `/private/tmp/claude-501/s/430711386101/scratchpad/probe-L11`, against `effect@4.2.1`. It saw
  `Effect.fnUntraced` refuse a lambda body (TS2769), a generic
  `Effect.fnUntraced(function* <R>(…))` keep `R` in its result type, and `Num.min(3, 5)` type as
  `number`. No probe ran for this revision; its facts were read in the files cited.

### Notes

[N:ai] L11.2 (OWNER): the owner's "ok" of 2026-12-18 settled the Decisions: 1 A (the 13 docs
stay), 2 A (no case is split), 3 A and 4 A (details of the rules, no code), 5 B
(`insertUserMessage` inlined), 6 A (the two one-call helpers stay arrows), 7 B (three lambdas),
9 (the role words), 10, 11 and 12 as recommended; 8 and 13 are L7's. Decision 14 is dropped: the
answers took about 200 lines out of the Shape, so L11 stays one step of three commits, 465
changed lines measured (`git diff --shortstat` of the three), past rail 5's ~400 by 65.

[N:ai] The three commits L11.3–L11.5 were made by the build agent's first attempt, which
stalled; its second attempt checked them against the Shape and re-ran `make check` at the head
alone. That L11.3 and L11.4 are each green alone rests on their messages.

[N:ai] Reviewed to L11.5: Intent, Hunt and two Rules groups. No bug: the swap of `assertEquals`
for `assert.deepStrictEqual` gives the same answer on nine pairs of a probe, the inlined inserts
write the helpers' rows, `Num.min` and `MessageText.isBlank` compute what they replace. One form
finding fixed at L11.6: a blank line that split a case's act. Four facts of the messages (184
cases, not 187; three cited lines) corrected in L11.6's body. `make check` at L11.7, the merge of
L7: exit 0, 480 unit, 127 e2e. The reviews name as changed for the rule's letter alone, kept:
`Num.min`, `MessageText.isBlank`, eleven `{ discard: true }`. Tagged open, a matter of taste:
the kernel's `messages` table imported as `messageTable` in `run.repository.e2e.ts`.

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
- [D] 2026-12-18, no replays of the toolkit after this lab's rule edits. The owner, on "Запускать
  replays набора инструментов?": "NO."
- [D] 2026-12-18, the steps run in parallel, a worktree and a stage each. The owner: "Run steps
  in parallel". [N:ai] So a step's branch is cut from the lab's branch, not stacked on the step
  before it, and a later step merges the lab's branch forward and finds its places by text.
- [D] 2026-12-18, the owner's "ok" to nine questions on the Shapes of L7, L9, L11 and L12, each
  put so that yes took the recommendation; each binds every form step:
  1. `comment-says-why`: a doc whose paragraph holds a second sentence (a why, a further limit, a
     failure) stays, and the rule takes that detail; a sentence that restates code is cut.
  2. `comment-says-why`: a test-support doc opens with its role (`A recorder standing in for
     <Service>:`, `A stub of …`, `A helper:`, `A fixture:`, `A test client:`), in code.
  3. `effect-function-form`: a helper whose body is one call stays a function returning it, and
     the rule takes that detail; `DbClient.create` and `runAdmin` among them.
  4. `case-reads-whole`: a case that reads one stored state through two keys or two readers
     stays, and the rule takes that detail; no case is split.
  5. Three places the list misread end as details, the code as it is: a function that builds a
     case's expected value from the file's fixtures is a fixture variant, and a function that
     runs an operation of the unit under test is that operation's function
     (`test-support-lives-with-its-users`); a double that records state inside the act is what
     the case sets (`case-reads-whole`).
  6. `test-support-lives-with-its-users`: "a function" becomes "a function or an effect value",
     and `insertUserMessage` is inlined.
  7. `callback-is-a-lambda`: a function passed by its name and a partial call become lambdas.
  8. The six `importNamePattern` lines of `.misc/lint/biome.base.json` and their messages follow
     `Transaction` → `DbTransaction` in the rename's commit, the one Biome edit of the lab.
  9. `docs/knowledge/` and the README figures follow L7's renames in the rename's commit.
  [N:ai] Said beside them and not objected to: the constants `appEnvFileName`, `projectName`,
  `pricingPageUrl`, `deleteBatchSize`; `Types.Simplify` around `LlmUsageEntityFilter`; a static
  arrow names its class at the six places, all L7's; L11 splits into L11a (the source and the
  unit tests) and L11b (the e2e cases); L7 merges first after L3; `renewedKeys` is L9's,
  `db-transaction.ts:28` and the re-export of `Transaction` from `chat.test-layer.ts` L7's.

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
- L7: `chat.test-layer.ts` re-exports `DbTransaction`, a name `@app-template/packages/db` already
  exports (`module-publishes-a-small-surface`); it goes once Biome's override for a module's
  services' tests is gone — `application/core/chat/__tests__/testing/chat.test-layer.ts:31` — open
- L7: the roadmap's `Later` lines on `retryAfterOf`, `LlmUsageCost.estimate` and the `aggregate`
  verb name units this step renamed; they end at the lab's close —
  `docs/knowledge/roadmap.md:1051,1057,1114` — open
- L12: helpers of two e2e files that read a table back for their cases (`insertUser`,
  `selectUsages`, `selectPrices`), and the read-back in 'inserts $name', left as the Shape's
  Assumed (e) decided — `application/supporting/usage/__e2e__/data/llm-usage.repository.e2e.ts`,
  `application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts:37` — open
- L12: a union alias wrapped whole in `Types.Simplify`, where `effect-module-for-the-shape`
  wraps each member — `application/supporting/usage/data/llm-usage.entity.ts:16` — open
- L12: a case with no blank line before its act, not on the list —
  `application/generic/user/__e2e__/data/user.repository.e2e.ts:92-102` — open
- L9: `PgDrizzle.DefaultServices` looks like a layer that never acts, the `EffectLogger` layer
  beside it replacing it; the Shape's claim, not run — `packages/db/db.client.ts:14` — open
- L11: `runMoves` could sit beside `recordRunWrites`, and a third near copy of it stands in a
  test — `application/core/chat/__tests__/testing/chat-repository.test-fake.ts:60`,
  `application/core/chat/__tests__/services/facade/chat-replier.service.test.ts:679` — open
