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
| L9 | Form, `packages/db` and `packages/schema` (about 16) · visible: as L8 | right | build | todo |
| L10 | Form, `kernel` (about 45) · visible: as L8 | right | build | todo |
| L11 | Form, `application/core` (about 108) · visible: as L8 | right | build | todo |
| L12 | Form, `application/supporting` and `application/generic` (about 35) · visible: as L8 | right | build | in progress |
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

### Shape

Drafted on `refactor/rules-alignment-L12` at `34e5ef6bb0` (worktree
`.claude/worktrees/rules-alignment-L12-supporting`), revised after the Rules and Design reviews.
Every place below was found by its text; the list's line numbers are of an older commit.

**Already there:** the list's data rows in these folders are ended by L1 and L2, and this step
draws none of them. `LlmUsage`'s fields take `Model.FieldExcept(['update', 'jsonUpdate'])`
(`stored-record-declared-once`, `application/supporting/usage/domain/llm-usage/llm-usage.model.ts:23-47`).
The comment at `llm-price.model.ts:20-23` ("a new model needs no migration") holds again, since
L1.6 removed the `model` checks (`kernel/data/llm/llm-price.table.ts:22-25` checks only the four
prices). The six `repository-question-is-a-where` rows were ended by L2 (`selectOne` by
`LlmPriceEntityWhere`; `selectMany` whole, on the owner's word). No Biome-resting place: `git grep -n
"biome-ignore" -- application/supporting application/generic` finds none.

**Decisions:** five wait for you, each with a recommendation a "yes" accepts. Then three `Assumed:`
lines tagged `open`, and two tagged `decided`.

1. **`effect-function-form` at `application/supporting/usage/adapters/llm-price-page.client.ts:77`
   (`readPrice`): the rule reads two ways, and the edit the list asks for adds code only for the
   rule's wording.** The Requirement puts "a helper (a function that computes, reads or selects a
   value for the function that calls it)" under `Effect.fnUntraced`. The Applicability says "An
   operation whose body only builds its answer, a success or a failure of a value it computes from
   its arguments (`Effect.succeed`, `Effect.fail`, `Effect.fromOption`, mapped as it needs) … and
   runs nothing else … is a plain function with no span". `readPrice` is a helper whose body is
   exactly that: `Effect.fromOption` per cell, `Effect.all`, then `Effect.map`; no read, no write,
   no service call. Neither form opens a span (`fnUntraced` is the untraced one), so the rule's
   Purpose is not at stake.
   ```ts
   // now (:77)
   const readPrice = (model: LlmModel, cells: ReadonlyArray<string>) =>
     Effect.all(Record.map(priceColumns, (column) => { … return Effect.fromOption(nanousd, () => `…`) }))
       .pipe(Effect.map((prices) => ({ model, ...prices })))
   // B
   const readPrice = Effect.fnUntraced(function* (model: LlmModel, cells: ReadonlyArray<string>) {
     const prices = yield* Effect.all(Record.map(priceColumns, (column) => { … }))
     return { model, ...prices }
   })
   ```
   (`fn.Untraced` takes a generator body only: `repos/effect/packages/effect/src/Effect.ts:10247-10297`.)
   - A (recommended): is it needed at all? No. Leave the code. The rule takes a detail in the
     Applicability's sentence: "a helper whose body only builds its answer this way is a plain
     function too". Cost: one rule line, on your word. With it, L12 no longer edits
     `llm-price-page.client.ts` at all, and the file is L7's alone (`LlmPricePage.url`).
   - B: convert it as shown. Cost: about 8 changed lines, a body that reads the same in either
     form, and the Applicability's sentence still reads two ways for the next helper.
   Shall `readPrice` stay a plain function, with the detail written into `effect-function-form`?

2. **`test-support-lives-with-its-users` at
   `application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts:159`
   (`sendBilledTo`): the list misread the rule.** The rule's second clause admits it: "A test file
   declares for its own cases alone … for each operation of the unit under test, one function that
   builds or runs the unit over a case's doubles". `sendBilledTo` runs `billTo`, the meter's one
   operation, over a request sent through the client double. `.claude/CLAUDE.md:90` names the same
   part of a test file: "a `<flow>` function per operation of the unit under test".
   `difference-ends-in-rule-or-code` ends a finding that misread a rule "as the detail that
   prevents the misreading", which edits a rule and so needs your word.
   ```ts
   // now (:220)
   yield* sendBilledTo({ userId: user, purpose: LlmUsagePurpose.make('reply') }).pipe(Effect.exit)
   // B, at each of its 6 uses
   const client = yield* AnthropicClient.AnthropicClient
   const meter = yield* UserLlmUsageMeter
   yield* client.createMessage({ payload }).pipe(meter.billTo({ userId: user, purpose: LlmUsagePurpose.make('reply') }), Effect.exit)
   ```
   - A (recommended): leave the code. The rule takes the detail that prevents the misreading: "a
     function that runs an operation of the unit under test, its input sent through the client
     the operation wraps, is that operation's one function, not a helper". Cost: one rule line,
     on your word.
   - B: inline it into the 6 cases. Cost: about +18 and −9 lines; each case repeats two service
     reads, and the file loses the part its `CLAUDE.md` line names.
   Shall the row end as A (code stays, the detail goes into the rule)?

3. **`comment-says-why` at three docs: the list asks for "one sentence, then at most one why
   paragraph"; two of the three also restate code.** The rule: a doc is "one sentence in the
   domain's words that stands alone, and an optional second paragraph that says why", and "never
   restates the code, a name or a type". The rule's Purpose ("a comment that restates code goes
   stale") is at stake in two of them: `LlmUsage`'s third sentence restates the field name
   `periodStartedAt`, and `UserLlmUsageMeter`'s "which `LlmUsageStore` writes" restates the
   layer's dependency. In `LlmPriceEntityWhere` only the sentence count departs.
   ```ts
   // now: llm-price.entity.ts:8
   /** A price nests nothing, so every read returns its `LlmPriceColumns`. A read of one row and a write find it by its model. */
   // B
   /**
    * A read of one price and a write find it by its model.
    *
    * A price nests nothing, so every read returns its `LlmPriceColumns`.
    */

   // now: llm-usage.model.ts:15-20, three sentences
   …its tokens and its price. A call with no answer is priced from what it sent, `costEstimated`.
   `periodStartedAt` names the user's period it is counted in.
   // B: the first sentence stays; the second becomes the member's doc; the third goes
   …its tokens and its price.
   */
     /** Set where no answer came: the cost is priced from what the call sent. */
     costEstimated: Schema.Boolean.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
     periodStartedAt: …   // no doc: its name and type say it

   // now: user-llm-usage-meter.service.ts:20-26, three sentences
   Bills each request … in the user's current period, which `LlmUsageStore` writes; it never
   refuses one past the limit. A call nested inside, billed to another owner, goes to its own. A
   request whose model or stop reason the usage cannot hold dies naming its model, as a request
   billed with no row would undercount every limit.
   // B
   /**
    * Bills each request the language model's calls under `billTo` send to a user, for a purpose,
    * but a call nested inside another owner's `billTo`, as a usage priced at its model's price in
    * the user's current period, never refusing one past the limit.
    *
    * A request whose model or stop reason the usage cannot hold dies naming its model, as a
    * request billed with no row would undercount every limit.
    */
   ```
   - A: is it needed at all? Leave the three docs. That is no detail: the rule's text is plain
     ("one sentence"), so A changes the rule's form for every doc of the codebase, to "a paragraph
     in the domain's words". Cost: one rule line, on your word; the form loses the limit that keeps
     a doc short, and the two restatements stay to go stale.
   - B (recommended): reshape the three as shown. Cost: about 14 changed lines, no code, no type.
     Two of the three cut a restatement, where the Purpose is at stake; the third is 2 lines, and
     nothing shows the one-sentence form asks for the wrong thing. Neighbour of the form, one
     sentence then a why paragraph: `packages/db/db-column.ts:4-10`.
   Shall I reshape the three docs as B?

4. **`effect-module-for-the-shape` at `application/supporting/usage/data/llm-usage.entity.ts:11`
   (`type LlmUsageEntityFilter`): the list asks for a `Types.Simplify`; the alias it is read in,
   `:16`, has a form the same rule rejects.** `:11`'s own expression is an intersection,
   `Omit<…> & { … }`, which the rule's text wraps. Its one reader is the exported alias at `:16`,
   `Types.Simplify<SetRequired<LlmUsageEntityFilter, 'userId'> | (LlmUsageEntityFilter & { … })>`,
   whose own expression is a union. The Applicability says "an alias whose own expression is … a
   union (its members are wrapped each) … take[s] none".
   ```ts
   // now (:11)
   type LlmUsageEntityFilter = Omit<TableFilter<typeof llmUsages>, 'userId'> & {
     readonly userId?: LlmUsageColumns['userId']
   }
   // B
   type LlmUsageEntityFilter = Types.Simplify<
     Omit<TableFilter<typeof llmUsages>, 'userId'> & { readonly userId?: LlmUsageColumns['userId'] }
   >
   ```
   - A: is it needed at all? Leave `:11`. The clause would take the detail "an alias read only
     inside another alias that this clause wraps takes none". Cost: one rule line, on your word,
     and the detail rests on `:16`'s outer wrapper, which the same Applicability says a union
     takes none of: it would excuse one departure by another.
   - B (recommended): wrap `:11` as shown. Cost: 3 lines, no behaviour. `Types.Simplify` is a
     homomorphic mapped type (`repos/effect/packages/effect/src/Types.ts:270-272`), and a probe
     showed the exported `LlmUsageEntitySelectWhere` assignable both ways before and after
     (effect-tsgo, see Probes). `:16`'s union form is not on the list; it goes to `Later` (Assumed
     (e)).
   Shall I wrap `:11` as B?

5. **`case-reads-whole` at `application/generic/user/__e2e__/data/user.repository.e2e.ts:25` and
   `:40` (against intent): the rule asks to split each case; the split changes case names, which
   this step's visible check forbids.** Each case makes two reads by two keys. The rule: "a
   requirement checked through several routes, keys, inputs or clients takes a row, or a case, for
   each", and its Purpose is at stake ("a failure names the one call that broke"). But the Map's
   row for this step, `lab.md:349`, reads "visible: as L8", and L8's (`lab.md:345`) is "`make
   check`, no case's name changed". Your standing word for the form steps reads "no case's name
   changed unless the rule asks it", which admits the split; the Map row does not say so.
   ```ts
   // now (:25)
   it.effect('selects an inserted user back by its id and by its credential', () => …
     const byId = yield* users.selectOne({ id: ada.id })
     const byCredential = yield* users.selectOne({ credentials: credential('a') }) …
   // B (knownId among the file's constants; each row runs on a database of its own,
   // packages/db/__tests__/testing/e2e/postgres.test-layer.ts:32-45)
   const knownId = '0192d4e0-7b3a-7c00-8000-000000000010'
   it.effect.each<{ name: string; where: UserEntityWhere }>([
     { name: 'its id', where: { id: knownId } },
     { name: 'its credential', where: { credentials: credential('a') } },
   ])('selects an inserted user back by $name', ({ where }) =>
     Effect.gen(function* () {
       const users = yield* UserRepository
       const ada = user(knownId)
       yield* users.insert(ada)
       yield* users.insertCredential({ ...credential('a'), userId: ada.id })

       const selected = yield* users.selectOne(where)

       assertSchemaEquals(SelectedUser, selected, Option.some(ada))
     }).pipe(Effect.provide(UserRepositoryDatabaseTest)),
   )
   ```
   and `:40` likewise, rows 'an unknown credential' and 'an unknown id' under 'selects none for
   $name'.
   - A: is it needed at all? Leave both cases. That is no detail: the rule's text names keys, so A
     changes the rule. Cost: one rule line, on your word; a failure of one read keeps naming both.
   - B (recommended): two tables of two rows each, and the Map row L12 reads "visible: `make
     check`, no case's name changed but `user.repository.e2e.ts`'s two cases, each split into two
     rows". Cost: about 33 changed lines; two case names become four; the Map line `lab.md:349`
     changes on your word.
   Shall I split them as B, with the Map row's visible check amended as written?

Rules the step departs from: none past Decisions 1 to 5. First of its kind: none. Data-model rows:
none. Kinds never deferred: none.

`Assumed:` lines tagged `open` (strike one to change it): (b) `LlmPriceEntityWhere`'s doc may
differ from L11's `run.entity.ts:8`; (c) a recorded call's name field is `method`; (d) a read-back
the check needs is written inside the assertion. Tagged `decided`: 2, (a) and (e). New in this
revision, untagged: (g).

**Examples:** none. This is a form step: no behaviour changes, and no case gains or loses a
check.

**Places this step ends: 28 of the list.** 27 are listed rows, and 1 is a later place from
Context. Under the recommendations, 26 end as code and 2 as a rule detail (Decisions 1 and 2). By
rule:

| rule | ended here | how |
|---|---|---|
| `comment-says-why` | 4 | 3 listed docs (Decision 3), and the "Fake" test-support doc (Context's later place) |
| `effect-module-for-the-shape` | 4 | 3 `{ discard: true }`, 1 by Decision 4 |
| `effect-function-form` | 2 | `readPrice` by Decision 1 (a detail under A); `hashWithWebCrypto` goes with its inline |
| `case-reads-whole` | 6 | 2 splits (Decision 5), 4 blank lines or reads moved into the check |
| `assertion-sees-what-it-claims` (form) | 1 | `user-store.service.test.ts:63` named calls |
| `test-support-lives-with-its-users` | 3 | 2 inlined, 1 by Decision 2 (a detail under A) |
| `effect-test-comparators` | 8 | `assertEquals` → `assert.deepStrictEqual` |

**Rows** (paths under `application/`; "found by text" means the list's line has moved):

| # | rule | file and place (by text) | edit: old → new (one representative) | like places | neighbour |
|---|---|---|---|---|---|
| 1 | `comment-says-why` | `supporting/usage/data/llm-price.entity.ts`, the doc of `LlmPriceEntityWhere` ("A price nests nothing, …") | Decision 3, B: one sentence `A read of one price and a write find it by its model.`, then the why paragraph `A price nests nothing, so every read returns its LlmPriceColumns.` | 1 | `packages/db/db-column.ts:4-10` (one sentence, then a why paragraph); where doc `core/chat/data/chat.entity.ts:16` |
| 2 | `comment-says-why` | `supporting/usage/domain/llm-usage/llm-usage.model.ts`, the doc of `LlmUsage` ("One billed call …") | Decision 3, B: the 2nd sentence → `/** Set where no answer came: the cost is priced from what the call sent. */` on `costEstimated`; the 3rd sentence (`periodStartedAt` …) goes, no member doc replaces it; the first sentence stays | 1 | member docs `llm-usage.model.ts:35-38,40` |
| 3 | `comment-says-why` | `supporting/usage/services/facade/user-llm-usage-meter.service.ts`, the doc of `UserLlmUsageMeter` ("Bills each request …"); shared with L7 (`UserLlmUsageOwner` just above it) | Decision 3, B: one sentence (the nested call folded in, "which `LlmUsageStore` writes" cut), then the why paragraph `A request whose model or stop reason the usage cannot hold dies naming its model, as a request billed with no row would undercount every limit.` | 1 | `packages/db/db-column.ts:4-10` |
| 4 | `comment-says-why` | `supporting/usage/__tests__/testing/user-llm-usage-meter.test-fake.ts`, the doc of `recordBilledOwners` | `A Fake UserLlmUsageMeter that keeps …` → `A recorder: a UserLlmUsageMeter that keeps …` | 1 | `supporting/usage/__tests__/testing/llm-usage.test-fixture.ts:6` (`A fixture: …`); `packages/testing/log.test-fake.ts` (`recordLogs`, a recorder in a `.test-fake` file) |
| 5 | `effect-module-for-the-shape` | `supporting/usage/data/llm-usage.entity.ts`, `type LlmUsageEntityFilter` | Decision 4, B: wrapped in `Types.Simplify<…>` | 1 | `supporting/usage/data/llm-price.entity.ts:24` |
| 6 | `effect-function-form` | `supporting/usage/adapters/llm-price-page.client.ts`, `const readPrice = (model: LlmModel, cells …) =>` | Decision 1: A no edit (recommended), or B `Effect.fnUntraced(function* …)` | 1 | `LlmPricePage.decode`, same file `:100` (for B) |
| 7 | `effect-module-for-the-shape` | `supporting/usage/__e2e__/data/llm-usage.repository.e2e.ts`, `Effect.forEach([…], (usage) => usages.insert(usage))`; shared with L7 (`aggregate` → `sum`, its case names) | `…, (usage) => usages.insert(usage))` → `…, (usage) => usages.insert(usage), { discard: true })` (`Effect.forEach`'s `discard` option, `repos/effect/packages/effect/src/Effect.ts:844-854`) | 3 (`:125`, `:149`, `:202`) | `core/chat/__e2e__/data/message.repository.e2e.ts:86` |
| 8 | `case-reads-whole` | `generic/user/__e2e__/data/user.repository.e2e.ts`, the cases 'selects an inserted user back by its id and by its credential' and 'selects none for an unknown credential or id'; shared with L5 (`reason._tag` at the UniqueViolation case) | Decision 5, B; the known id a constant of the file (`knownId`), as the file's other values are | 2 | typed rows `supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts:174`; the case's parts `supporting/usage/__e2e__/data/llm-price.repository.e2e.ts:54-62` |
| 9 | `case-reads-whole` | same file, "selects none for an id with another user's credential" and "rejects a credentials.hash that is not lower-case hex" | a blank line between the last insert and the act (`const selected = …`, `const defect = …`) | 2 | same file `:78-82` |
| 10 | `case-reads-whole` | `supporting/usage/__e2e__/data/llm-price.repository.e2e.ts`, 'inserts the prices, …' and "update writes the set's prices …" | `const selected = yield* selectPrices` beside the act → read inside the check: `assertSchemaEquals(Schema.Array(LlmPriceColumns), yield* selectPrices, [haiku, sonnet])` | 2 (`:48`, `:105`) | same file `:124` |
| 11 | `assertion-sees-what-it-claims` (form) | `generic/user/__tests__/services/facade/user-store.service.test.ts`, `const writes: Array<readonly [string, unknown]>` | `['insert', { id, createdAt }]` → `{ method: 'insert', row: { id, createdAt } }`; `writes: Array<{ readonly method: 'insert' \| 'insertCredential'; readonly row: unknown }>`; both `push`es likewise | 1 (4 lines) | `packages/aws/queue/__tests__/queue-poll.test.ts:28-30` (`Asked`, a call named by a field) |
| 12 | `test-support-lives-with-its-users`, `effect-function-form` | `generic/identity/__tests__/services/facade/identity-authenticator.service.test.ts`, `const hashWithWebCrypto` | the helper goes, and with it the import `type UserSecret` (`:12`, read only at `:25`). The first case checks `hash: unknownSecretHash`, a constant `'efa0eb6e0b647dbaa156534db6ca85a066e35f98e1c4c3081de24717a18b35bb'` among the file's (Assumed (g)); the case at `:85`, whose secret is generated, computes it in its check part: `const digest = yield* Effect.promise(() => crypto.subtle.digest('SHA-256', new TextEncoder().encode(Redacted.value(secret))))`, `hash: Hex.encode(new Uint8Array(digest))`, under a one-line `//` note that keeps the doc's why ("by Web Crypto, apart from the service's Digest") | 2 cases | a case's `//` why note `supporting/usage/__tests__/services/llm-price/llm-price-store.service.test.ts:42` |
| 13 | `test-support-lives-with-its-users` | `supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts`, `const billedOf`; shared with L8 (the `recordLogs` assertion at `Arr.map(logs, Arr.take(3))`) | `billedOf(yield* Ref.get(rows))` → `Arr.map(yield* Ref.get(rows), (row) => Struct.omit(row, ['id', 'createdAt', 'costNanousd']))`; the row type `ReturnType<typeof billedOf>` → `ReadonlyArray<Omit<LlmUsageColumns, 'id' \| 'createdAt' \| 'costNanousd'>>`; the doc's why becomes a `//` note | 1 | same file `:243-245` (a recorder read inline in the check) |
| 14 | `test-support-lives-with-its-users` | same file, `const sendBilledTo` | Decision 2: A no edit (recommended), or B inline | 1 | `.claude/CLAUDE.md:90` names the part (for A) |
| 15 | `effect-test-comparators` | `generic/user/__tests__/services/facade/user-store.service.test.ts` (`assertEquals(user, new User(…))`); `supporting/usage/__tests__/services/facade/llm-price-refresher.service.test.ts` (2); `…/services/llm-price/llm-price-store.service.test.ts` (3); `…/services/llm-usage/llm-usage-store.service.test.ts` (2; shared with L7, the `aggregate` caller) | `assertEquals(a, b)` → `assert.deepStrictEqual(a, b)`; the `@effect/vitest/utils` import goes from all 4 files | 8 (`git grep -n "assertEquals(" -- application/supporting application/generic` gives 8) | `generic/identity/__tests__/services/facade/identity-authenticator.service.test.ts:41` |

What `behaviour-only-as-asked` asks a plan to state of each added thing: nothing is added but one
constant (row 12, an expected value) and, under Decision 3 B, one member doc. Each row rewrites a
doc, a form or a test's text. The four e2e rows of Decision 5 B replace two cases and check the
same reads.

**Skipped: 19 places of the list in these folders, none resting on Biome.**
- Owned by L7 (5): `argument-shapes-derive-from-the-model` at
  `user-llm-usage-meter.service.ts` (`UserLlmUsageOwner`); `verb-marks-the-kind-of-work` at
  `llm-usage-cost.ts` (`estimate`); `operations-grouped-by-meaning` at `llm-price-page.client.ts`
  (`LlmPricePage.url`); `aggregate` → `sum` at `llm-usage.repository.ts` and
  `llm-usage-store.service.ts` (Context's later places).
- Owned by L8 (2): `user-llm-usage-meter.service.test.ts`, `Arr.map(logs, Arr.take(3))` with its
  log tuple (`assertion-sees-what-it-claims` form, `callback-is-a-lambda`). The list's two-rule note
  says that `recordLogs`' named line replaces both.
- Owned by L5 (4): `test-checks-a-requirement` at `llm-usage-totals-policy.test.ts`
  (`ensureBelow` at 990,000,000); `assertion-sees-what-it-claims` strict at
  `user.repository.e2e.ts` (`reason._tag`, 'UniqueViolation'), `llm-usage-global-budget.test.ts`
  and `user-llm-usage-limit.test.ts` (`instanceOf(Config.ConfigError)`).
- Ended by L1 or L2 (8): see Already there.
- Resting on Biome: 0.

**Assumed:**

- [N:ai] Assumed (decided, by the Rules review): (a) a doc's sentence that restates a name or the
  code is cut, not moved: `periodStartedAt` takes no member doc, as `comment-says-why`'s
  Applicability gives a member a doc "only where it has something to say that its name, its
  types and the rules do not". A sentence that says more is moved (`costEstimated`'s member doc).
- [N:ai] Assumed (open): (b) `LlmPriceEntityWhere`'s doc takes the same form as `run.entity.ts:8`,
  whose doc has the same two sentences and which L11 owns. The two Shapes are drawn apart, so they
  may differ; the reviewer of the later merge sees both.
- [N:ai] Assumed (open): (c) a recorded call's name field is `method`, as Fit's "`{ method, … }`"
  says. Alternative: `action`, as `Asked` names an SQS call
  (`packages/aws/queue/__tests__/queue-poll.test.ts:30`, another module, so no neighbour).
  Picked: `method`, since the recorded calls are a repository's methods.
- [N:ai] Assumed (open): (d) a read-back the check needs is written inside the assertion, as
  `llm-price.repository.e2e.ts:124` does. Alternative: a blank line before `const selected = …`,
  −1 changed line; both meet `case-reads-whole`'s Applicability. Picked: the file's own line.
- [N:ai] Assumed (decided, by the Intent and `difference-ends-in-rule-or-code`): (e) only the
  list's places are edited. Like places in the same files go to `Later`, each line naming its rule
  and place: `test-support-lives-with-its-users` at `llm-usage.repository.e2e.ts` `insertUser` and
  `selectUsages`, and at `llm-price.repository.e2e.ts` `selectPrices`; `case-reads-whole` at
  `llm-usage.repository.e2e.ts`, the insert with its read-back in 'inserts $name, each column as
  written'; `effect-module-for-the-shape` at `llm-usage.entity.ts:16`, a union alias wrapped whole
  where the Applicability wraps its members each. Alternative: fix them in this edit of the file,
  about +30 lines. Picked: the Intent bounds the work to the list.
- [N:ai] Assumed (new, untagged): (g) the first `authenticate` case's expected hash is a literal
  constant, as its secret is a fixed constant; only the `recognise` case, whose secret the service
  generates, computes the digest. The value: `printf '%s' '<unknownSecret>' | shasum -a 256` and
  Bun's `crypto.subtle.digest('SHA-256', …)` over the same string both print `efa0eb6e…35bb`.
  Alternative: compute it inline in both cases, as the draft did, +3 lines. Picked: the case
  states its expected value.

**Declined:**
- Design review, candidate 3 ("Decision 1 A may need no new rule line"): declined in part. The
  ground is restated as it asks (Decision 2 cites the rule's second clause and `.claude/CLAUDE.md:90`),
  but the detail stays, because `difference-ends-in-rule-or-code` says "one that misread the rule
  ends as the detail that prevents the misreading". End: a detail of the rule, on your word.

**Probes** (copies in the scratchpad, imports pointed at the worktree's files by absolute path;
nothing written in the tree), from the draft:
- `bun --bun vitest run` over copies of the 6 unit test files with rows 11-13 and 15 applied, and
  of `llm-price-page.client.test.ts` against a copy of the client with row 6 B: 7 files, 34 tests
  passed. A planted wrong `createdAt` in the `User` comparison failed it (`expected User{ …(2) } to
  deeply equal User{ …(2) }`), so `assert.deepStrictEqual` compares the `DateTime` fields.
- The `tsc` of `@effect/tsgo` 0.77.1, `--noEmit`, over those copies, the e2e copies of rows 7-9
  and a type probe of row 5: exit 0. A planted `false` against the before/after equality type
  was reported (TS2322), so the probe checks.
- In this revision: the Web Crypto digest of `unknownSecret`, by `bun -e`, equals `shasum -a 256`'s
  (`efa0eb6e0b647dbaa156534db6ca85a066e35f98e1c4c3081de24717a18b35bb`).

**Visible check:** `make check` green. Then:
- `git grep -n "assertEquals\|hashWithWebCrypto\|billedOf\|A Fake" -- application/supporting application/generic`
  is empty;
- `bun --bun vitest run --project unit application/supporting application/generic --reporter=verbose`
  lists the same case names before and after;
- in the e2e run, every case name is unchanged, but, under Decision 5 B, `user.repository.e2e.ts`
  shows its four row names in place of its two cases, as the amended Map row says.

**Commits: 2**, disjoint files, each green alone, about 140 changed lines in all under the
recommendations. Counts are from the probe copies where noted, otherwise estimates.
1. `:recycle: refactor(rules-alignment): L12.1 Align the usage sources' forms`: rows 1-5, 5
   files: `llm-price.entity.ts`, `llm-usage.entity.ts`, `llm-usage.model.ts`,
   `user-llm-usage-meter.service.ts`, `user-llm-usage-meter.test-fake.ts`. About 20 lines. Under
   Decision 1 B, `llm-price-page.client.ts` joins it (8 lines, probe).
2. `:white_check_mark: test(rules-alignment): L12.2 Align the usage and user tests`: rows 7-15,
   9 files. From the probe copies: `llm-usage.repository.e2e.ts` 3, `user.repository.e2e.ts` 33,
   `identity-authenticator.service.test.ts` about 14, `user-store.service.test.ts` 13,
   `user-llm-usage-meter.service.test.ts` 12 (Decision 2 A), `llm-price-store.service.test.ts` 7,
   `llm-price-refresher.service.test.ts` 5, `llm-usage-store.service.test.ts` 5;
   `llm-price.repository.e2e.ts` about 6. About 100 lines. Under Decision 2 B, add about 27; under
   Decision 5 A, take 33 away.

Under Decisions 1 to 5 A, the rule lines go in a third commit of their own,
`:memo: docs(rules-alignment): L12.3 …`, one line in each of `effect/functions.md`,
`tests/doubles.md` (and, by what A picks, `principles/comments.md`, `effect/modules.md`,
`tests/cases.md`); under the recommendations, two lines.

Order with the sibling steps: the local branches of L3 and L5 change no file under
`application/supporting` or `application/generic` (`git diff --name-only $(git merge-base HEAD <b>) <b>`,
filtered, printed nothing, per the Design review; their `origin/` refs are stale). L7, L9 and L11
had no commits at `34e5ef6bb0`. L7 edits four of these files, L8 one and L5 one, each named in its
row; the step that merges later finds its places by text. Two merges with L7 conflict on the
same lines, each resolved by keeping both edits: row 3's doc sits right under L7's
`UserLlmUsageOwner`; and in `llm-usage-store.service.test.ts` row 15 edits the line
`assertEquals(aggregated, …)` (`:100`), where L7 renames `aggregated` and `aggregate` (`:95`,
`:100`). Under Decision 1 A, `llm-price-page.client.ts` is L7's alone.

**Not verified:**
- No e2e case ran (`make test-e2e` is outside this step's drawing). Rows 7-9 were only
  typechecked as copies, row 10 (two one-line moves) was not even typechecked, and the new
  `knownId` form of Decision 5 B was not typechecked.
- The row 12 form with the literal `unknownSecretHash` was not run as a test; only the value was
  computed (Probes).
- Biome's format and lint of the drafted code were not run; the implementer's `make check` will
  show them. Biome gets no work in this step.
- The comment rewrites (rows 1-4) were not run past any check, since none checks a comment.
- The typecheck probe used a scratch `tsconfig` built from `tsconfig.base.json` (`noEmit`, the
  Effect overrides re-pointed to the scratch paths). That is close to `make typecheck` but not the
  same run.
- What the L5, L7, L8 and L11 Shapes claim: read from Fit and the Map and the Design review's
  branch check, not from their drafts.
- No fresh scan of the two folders for places the list missed; the like places of Assumed (e)
  were seen only by reading the files the rows edit. The Rules review found no missed place
  against `research/found-by/alignment-*.md`.
- That `Types.Simplify` over a union equals the union of each member simplified is TypeScript's
  homomorphic mapped type rule, not probed for `:16` itself.

### Notes

[N:ai] L12.2 (OWNER): the owner's "ok" of 2026-12-18 settled the Decisions: 1 A (`readPrice`
stays), 2 A (`sendBilledTo` stays), 3 by the answer on docs (a second sentence stays, a
restating one is cut: `LlmUsage`'s on `periodStartedAt`, `UserLlmUsageMeter`'s clause on
`LlmUsageStore`), 4 B (`Types.Simplify`), 5 A (the two-key cases stay). 23 places of the list
end in code, 5 by the rules' details.

[N:ai] Reviewed to L12.4: Intent, Hunt and Rules. No bug and no rule broken in code: the swap
of `assertEquals` for `assert.deepStrictEqual` compares no less (a probe: a model against a
plain object of its fields fails either way, a `DateTime`'s caches are not enumerable), the
inlined hash equals the helper's (`shasum -a 256`). The findings are facts of the two messages,
corrected in the message of this round. `make check` at L12.5, the merge of L7: exit 0, 480
unit, 127 e2e. The reviews name as changed for the rule's letter alone, kept: `Types.Simplify`
on an alias no reader sees unwrapped (the owner's Decision 4), three `{ discard: true }`.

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
