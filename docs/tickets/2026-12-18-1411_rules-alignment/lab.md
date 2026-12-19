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
| L1 | The schema (15 places): the cascade, the pair key, a blank message's check, `LlmUsage`'s `FieldExcept` fields, the parent-delete cases, `init` regenerated; 7 of the 10 places of `invariant-held-by-the-database` ended in the rule · visible: `make test-e2e` | minimal | build | done |
| L2 | The catalogue's where (6) · visible: `llm-price.repository.e2e.ts` reads by a list and leaves out a stored model not in it | minimal | build | done |
| L3 | Settings declared once (the owner's [D]): `one-source-per-fact` at `vite.config.ts:28,45`, `worktree-setup.ts:6` and the 13 `satisfies` places, `setting-read-by-who-knows-it` at `message-queue.ts:97`; reading and writing from one declaration · visible: `make check`, `make worktree NAME=x` writes the tree's `.env` at 0600, `make app-start MODE=local` | minimal | build | done |
| L4 | `behaviour-only-as-asked` 7, `absence-spelled-by-its-kind` 3, `parameters-readable-at-the-call` 6, and the old L3's rest: `worktree-setup.ts:11` against `Makefile:20`, `worktree.model.ts:5`, the three total tables · visible: a git output of one line refused, red before | minimal | build | done |
| L5 | The strict test rows: `test-checks-a-requirement` 3, `assertion-sees-what-it-claims` 12 · visible: the cases | minimal | build | done |
| L6 | The two lint scripts (2) and the anchored `paths:` of two rule files · visible: a probe, an anchored filter matches the root's file and not a nested one | minimal | build | done |
| L7 | The exported names: the verbs of `verb-marks-the-kind-of-work` (12), `Transaction` → `DbTransaction`, `RowCodec` → `SchemaRowCodec`, the layers' names · visible: `git grep -w` of each old name empty | right | build | done |
| L8 | Form, `packages/testing` and `packages/aws` (about 76 places), `recordLogs`' named fields first · visible: `make check`, no case's name changed | right | build | done |
| L9 | Form, `packages/db` and `packages/schema` (about 16) · visible: as L8 | right | build | done |
| L10 | Form, `kernel` (about 45) · visible: as L8 | right | build | done |
| L11 | Form, `application/core` (about 108) · visible: as L8 | right | build | done |
| L12 | Form, `application/supporting` and `application/generic` (about 35) · visible: as L8 | right | build | done |
| L13 | Form, `apps` (about 71) · visible: as L8 | right | build | in progress |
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

## L3 — Settings declared once: read and written from the declaration

**Output** (rounds L3.1–L3.18): a setting is declared once and read and written from that
declaration. A new part `packages/config` holds `ConfigFields` (`build`, `buildKeys`, `encode`,
`Port`) and, at its `/writer` entry, the service `ConfigWriter`, which writes a `.env` file whole,
atomically, at mode 0600, a safe value bare and another in double quotes, and refuses an empty
value and `$`, `"`, `\`, `\r` by a defect naming the key alone (`ensureWritable` gives the
refusal before a caller's first change). `AppEnv.schema` declares every setting a process reads,
the operator's `ANTHROPIC_API_KEY` among them, and the stack's record encodes `AppEnv.written`,
the schema without it; `AlchemyStage.schema` declares what the stack and the scripts read of
`.env`, `WebEnv.schema` of `packages/ui` the web's two keys. The key types, the 13 `satisfies`
and the per-key statics are gone. `MessageQueue.layerClientFromConfig(AppEnv.awsClient)` takes
the SQS client's address, region and credentials from the stack's record, the secret a
`Redacted`. `make worktree` writes the tree's `.env` through the writer, the key re-encoded and
an `export` line read; `buildDotEnv` is folded into `WorktreeService.create` and `WebProps.apiUrl`
narrowed, on the owner's word. Reviewed to L3.7 and to L3.11 by Intent, Hunt, three Rules groups
and Outside: two bugs shown by a run and fixed at L3.13 (a stack secret `'test'` that made
Alchemy redact every "test" in the processes' output; the writer's temporary file left on an
interrupt). No review read L3.14 and L3.16, the owner's two changes. Visible: `make check` at
L3.16, exit 0, 515 unit and 127 e2e; at L3.14, `make app-start MODE=dev` after `make reset`
applied the stack ("Done: 30 succeeded"), `.alchemy/app.env` held ten keys at mode `-rw-------`
and the web answered 200. Not verified: `make app-start` after L3.16; that the browser bundle
holds no `ConfigWriter`; how Alchemy's state stores a `Redacted` inside the record.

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

**Output** (rounds L11.1–L11.11): of the 105 places the Shape counted in `application/core` (the
list's form places and the three "mock" docs of Context), 76 end in code: test-support docs
that open with their role and a restating sentence cut, `assert.deepStrictEqual` for
`assertEquals` at 29 places of 6 unit files, `{ discard: true }`, `Num.min` and
`MessageText.isBlank` for their native forms, helpers of one case inlined (`insertUserMessage`
and `insertOwnedChats` among them), two helpers moved beside their users, three callbacks
written as lambdas, two blank lines. 28 stay as they were by the details the owner added to
the rules: 13 docs with a second sentence, 10 cases that read one state through several keys,
3 places of `case-reads-whole` and `test-support-lives-with-its-users`, two one-call helpers.
1 ended in L7 (`chat-assistant.llm.ts:174`). No behaviour and no case's title changed. Reviewed
to L11.5 by Intent, Hunt and two Rules groups: no bug, one form finding fixed at L11.6, four
wrong facts of the messages corrected in its body. That L11.3 and L11.4 are each green alone
rests on their messages. Visible: `make check` at L11.9, the merge of L12 and L0.7, exit 0, 480
unit and 127 e2e.

## L5 — The strict test rows: limits at both edges, failures compared whole

**Output** (rounds L5.1–L5.11): the 15 strict rows of `test-checks-a-requirement` and
`assertion-sees-what-it-claims` end in tests, and no case turned red, so the step showed no bug
in the source. A new unit test of `S3Client.deleteMany` sends 1000 keys as one request and 1001
as two, its recorder keeping each whole input; failures are compared whole or by their typed
fields (`issuePathsOf` of `packages/testing` for a schema's refusal, a unique violation by its
`constraint`), a body read off the wire to a literal, and the confirmation's question by the
path it names. Two rule details on the owner's word: `assertion-sees-what-it-claims` compares a
text the code writes around values by those values alone, and `effect-test-comparators` compares
a body read off the wire, an error's `_tag` in it included, to a literal. Reviewed to L5.6 by
Intent, Hunt and two Rules groups: five fixes at L5.7, each mutation seen red. Visible:
`make check` at L5.10, the merge of L3: exit 0, 518 unit and 127 e2e. Not verified: a mutation
of the e2e assertion; whether floci refuses a `DeleteObjects` of more than 1000 keys.

## L4 — `behaviour-only-as-asked` 7, `absence-spelled-by-its-kind` 3, `parameters-readable-at-the-call` 6, and the old L3's rest: `worktree-setup.ts:11` against `Makefile:20`, `worktree.model.ts:5`, the three total tables

**Output** (rounds L4.1–L4.20): the strict places of `behaviour-only-as-asked`,
`absence-spelled-by-its-kind` and `parameters-readable-at-the-call`, the total tables and the main
tree's port base. Six functions take a value's bound by name. A git output of one line is refused
where it gave `.`; a queue that reports no `VisibilityTimeout` is a defect; the api's Function URL
and the cluster's endpoint and port are decoded by a schema where the stack reads them, in place
of three casts (the group `StackOutput` of L4.7 went at L4.19 on the owner's word). Total tables:
a start's removal by its mode, `LlmCall`'s finish by `FinishReason`, Vite's server options by
`command`, its rows functions. The main tree's port base is read from its `.env`, with no constant
in code; a new worktree's base is free only when no taken base lies within a step of it, a main
`.env` without `PORT_BASE` is refused with the advice to run `make setup`, and `make setup` writes
over an empty one. Five places of `behaviour-only-as-asked` stay, stated as asked.
`one-source-per-fact` takes the detail that a copy of a pattern a library keeps unexported needs
no comparing test where every drift shows as a refusal at the first run. Reviewed to L4.11 by
Intent, Hunt, two Rules groups, Design and Outside (fixes at L4.12) and to L4.16 by Hunt (fixes
at L4.17, each seen red: two trees' port ranges could still overlap). No review read L4.19.
Visible: `make check` at L4.19, exit 0, 525 unit and 127 e2e. Not verified: a real
`make worktree` against a main `.env` without `PORT_BASE`; a missing address in a real deploy;
whether AWS always returns `VisibilityTimeout`.

## L8 — Form, `packages/testing` and `packages/aws` (about 76 places), `recordLogs`' named fields first

**Output** (rounds L8.1–L8.13): the form places of `packages/testing` and `packages/aws`, and the
readers of `recordLogs` in other folders. A recorded log line is `{ level, message, annotations,
error? }` and every reader names the fields it compares; a failure a unit passes on from a
double is compared by identity (`queue-poll.test.ts`, the two handlers of `apps/queues`); `run`
of the queue's consume is an `Effect.fnUntraced` generator and `send` one pipe; functions passed
by name are lambdas; test-support docs open with their role; the e2e's `deleteMany([])` is a unit
row that sees no request sent. `deleteBatch` stays one pipe, and `effect-function-form` takes "or
one pipe whose every step feeds only the next", on the owner's word, which ends its pull with
`effect-generator-form`. The 12 places L7 ended and the 2 L3 ended were found done. No behaviour
changed. Reviewed to L8.5 by Intent, Hunt and two Rules groups (fixes at L8.6) and L8.8 with
L8.9 by Hunt, no finding; no review read L8.10, the rule's detail. Visible: `make check` at
L8.12, the merge of L4, in that round's message.

## L10 — Form, `kernel` (about 45)

**Output** (rounds L10.1–L10.11): the form places of `kernel`. `data-where.ts` reads
`Predicate.and` and hands `Match.when` its guards as lambdas, the array guard's lambda needing
an arm of `EncodedWhereValue` for `unknown`; `assert.deepStrictEqual` for `assertEquals`;
helpers of one call inlined (`insertUser` among them); a read written above its assertion in
the e2e cases; a WORKAROUND note and a test layer's doc in their form.
`test-support-lives-with-its-users` takes the owner's detail: a setup or a read of several calls
that several cases of a file repeat stays a function of that file, so `insertMessages` and
`selectRuns` stay. No behaviour and no case's title changed. Reviewed to L10.4 by Intent, Hunt
and Rules (fixes at L10.5) and L10.8 by Hunt, no finding: an exact-equality probe found
`Where.encode`'s type the same for every where a caller passes. No review read L10.6. Visible:
`make check` at L10.10, the merge of L4 and L8, in that round's message.

## L13 — Form, `apps` (about 71)

### Shape

Drafted on `refactor/rules-alignment-L13` at `e633aed4be` (worktree
`.claude/worktrees/rules-alignment-L13-apps`). Then revised by the Rules and Design reviews of the
draft, each finding decided below under **Review of the draft**.

The step covers the form places of `apps/` in `research/final/alignment.md`. Each place was found
by its text, because the list's line numbers are from an older commit.

Six files of `apps/` are shared with L3. They were read on `refactor/rules-alignment-L3`
(`git show refactor/rules-alignment-L3:<path>`):

- `apps/api/api.layer.ts`
- `apps/api/api.main.ts`
- `apps/queues/queues.ts`
- `apps/web/vite.config.ts`
- `apps/workers/workers.layer.ts`
- `apps/workers/workers.main.ts`

Three of them are edited here: `workers.layer.ts`, `workers.main.ts` and `api.main.ts`. Their rows
say "shared with L3, found by text".

**Already there:**

- L7 ended four of the list's apps places. Each static now names its class:
  - `Layer.succeed(AppQueueUrls, urls)` (`apps/queues/queues.ts:44`);
  - `Layer.effect(ApiClient, …)` (`apps/rest-api/__tests__/testing/rest-api.test-layer.ts:12`);
  - `Layer.effect(StrangerApiClient, …)` (`:47-48`).

  The test layer is `layerApiClientTest` (`:23`).
- L3 rewrote two of the listed docs: `ApiApp.layerProcess`'s doc and the `apiProxyUrl` doc of
  `vite.config.ts` (`git diff HEAD refactor/rules-alignment-L3 -- apps/`). Each now holds two
  sentences, and the second gives an open case or a failure.
- The generic form `Effect.fnUntraced(function* <…>(…) {…})` already stands at two places:
  - `packages/aws/queue/queue-poll.ts:101`, a static poll;
  - `kernel/llm/__tests__/llm-call.test.ts:43`, a test's helper.
- A `/* … */` note in a body is the codebase's form. Ten stand, among them
  `application/core/chat/services/chat/chat-aggregator.service.ts:82` and
  `apps/e2e/api/chat.e2e.ts:105`. The search was
  `git ls-files -- '*.ts' ':!repos' | xargs grep -nE "^[[:space:]]+/\*" | grep -v "/\*\*"`.
  Only two `//` runs of three lines or more stand in a body. One is in `apps/`, at
  `workers.layer.ts:31`, and is row 6's place. The other is in `runtime/`, at
  `runtime/apps/web.app.ts:65`, which is L14's.
- No place rests on Biome. `git grep -n "biome-ignore" -- apps` finds none.

**Decisions:** three wait for you, each with a recommendation that a "yes" accepts. Five `Assumed:`
lines are tagged `open` and four `decided`. One draft line, (a), went against the Knowledge line
"the form places are cut by folder", and it is now Decision 3.

1. **`effect-module-for-the-shape` at `apps/workers/workers.main.ts:20` and
   `apps/workers/__tests__/testing/workers.test-layer.ts:17`: the rule's edit needs code that
   exists only for its wording.**
   - The rule's clause: "an effect per element of a list `Effect.forEach`, with
     `{ discard: true }` where its results are not read, never `Effect.all` over the list mapped
     to effects".
   - Why it needs code. `AppQueues` gives its pairs (a queue with its handler) only through
     `QueueHandlers.map` (`packages/aws/queue/queues.ts:253`), whose `this: Complete<…>` refuses a
     list that leaves a queue without a handler. The public `handled` field skips that check and
     types each pair as the list's (`:209`, `HandledQueue<Q[number], …>`).

   ```ts
   // now: workers.main.ts :20-23 (L3's text); workers.test-layer.ts :17-20 is the same
   Effect.all(
     AppQueues.map((handled) => WorkersApp.pollProcess(handled)),
     { concurrency: 'unbounded', discard: true },
   )
   // B: the list by an identity map, then Effect.forEach (probed, see Probes)
   Effect.forEach(
     AppQueues.map((handled) => handled),
     (handled) => WorkersApp.pollProcess(handled),
     { concurrency: 'unbounded', discard: true },
   )
   // C: a new method beside `map` in packages/aws/queue/queues.ts (a sketch, not compiled)
   forEach<A, E2, R2>(
     this: Complete<Q, H, E, R, S>,
     run: (handled: HandledOf<Q, E, R, S>) => Effect.Effect<A, E2, R2>,
     options: { readonly concurrency?: Concurrency | undefined; readonly discard: true },
   ) {
     return Effect.forEach(toQueueHandlers(this).handled, (each) => run(toHandledOf(each)), options)
   }
   // and at each caller
   AppQueues.forEach((handled) => WorkersApp.pollProcess(handled), { concurrency: 'unbounded', discard: true })
   ```

   - **A (recommended): is it needed at all? No. Both calls stay.**
     - `effect-module-for-the-shape` takes this detail: "a list whose elements are reached only
       through a `map` of its own, which checks what the bare elements cannot, is mapped by it; an
       `Effect.all` over that map, with the options `Effect.forEach` would take, stands".
     - Why the rule's Purpose is not at stake: `Effect.all`'s options already name the
       concurrency and say that no result comes back
       (`repos/effect/packages/effect/src/Effect.ts:542-549`), as `Effect.forEach`'s would
       (`:844-847`).
     - Cost: one rule line, on your word, as a `:memo:` commit of its own.
     - Ends: Fit's Assumed (h), the method, is struck. The `Later` line "`QueueHandlers.forEach`
       could narrow to an exposed list of the handled queues, `Effect.forEach` kept at the caller
       (speculative)" (`lab.md`, `## Later`, first item) ends too, as its subject is gone.
   - **B: an identity map, then `Effect.forEach` (the Design review's candidate, shown).**
     - No new method and no rule line. `map`'s `Complete` check still runs.
     - Cost: `AppQueues.map((handled) => handled)` exists only for the rule's wording, and it reads
       as a no-op to a reader. About 8 changed lines in the two files.
     - It needs no other step, but it makes a second hunk in `workers.main.ts`, a file shared
       with L3. L3's hunk is at `:27`, the doc's row 18 at `:11-16`, and B's at `:20-23`.
     - Ends: Fit's Assumed (h) is struck, and the `Later` line above ends as done, since B is that
       line's "exposed list, `Effect.forEach` kept at the caller".
   - **C: `QueueHandlers.forEach`, as Fit drew it.**
     - About 15 lines in `queues.ts`, a file in L8's folder, plus two call sites of about 4 lines
       each.
     - It adds a second public method that repeats `map`'s check.
     - L13 cannot build the callers until L8 lands the method, so L13 rewrites the two calls after
       L8 merges.
     - The `Later` line above stays open.

   **Q1. Shall both calls stay as they are, with the detail written into
   `effect-module-for-the-shape` (A)?**

2. **`case-reads-whole` at `apps/api/__tests__/chat/chat.handler.test.ts:358`: one case sends two
   refused writes through two routes.** This file is shared with L5.
   - The case: 'a title or a text holding U+0000 is 400 before a service is asked'.
   - The rule asks that "a requirement checked through several routes … takes a row, or a case, for
     each". Your detail (4) keeps reads of one stored state as one case. Here the case sends two
     writes, a `PATCH` and a `POST`, that the decode refuses, so the detail does not reach it.

   ```ts
   // now (:358-371)
   const renamed = yield* http.patch(`/chats/${chat.id}`, { body: HttpBody.jsonUnsafe({ title: 'a\u0000b' }) })
   const askedAgain = yield* http.post(`/chats/${chat.id}/messages`, { body: HttpBody.jsonUnsafe({ text: 'a\u0000b' }) })

   assert.deepStrictEqual([renamed.status, askedAgain.status], [400, 400])
   // B (probed: tsc exit 0, both rows pass)
   it.effect.each([
     { name: 'a title', method: 'patch', path: `/chats/${chat.id}`, body: { title: 'a\u0000b' } },
     { name: 'a text', method: 'post', path: `/chats/${chat.id}/messages`, body: { text: 'a\u0000b' } },
   ] as const)('$name holding U+0000 is 400 before a service is asked', ({ method, path, body }) =>
     Effect.gen(function* () {
       const http = yield* HttpClient.HttpClient

       const response = yield* http[method](path, { body: HttpBody.jsonUnsafe(body) })

       assert.strictEqual(response.status, 400)
     }).pipe(Effect.provide(asOwner())),
   )
   ```

   - **A (recommended): is it needed at all? Leave the case as it is.**
     - The rule takes this detail beside detail (4): "requests through several routes that one
       check of the input refuses before any service is asked may be one case, each outcome named
       in its check".
     - Cost: one rule line, on your word, as a `:memo:` commit of its own. When one route breaks,
       the case's name still names both. The failing assertion shows which route broke by its
       position: `[200, 400]` against `[400, 400]`.
     - Why A:
       - The step's visible check is "`make check`, no case's name changed" (Map, L8's row, which
         L13's row takes as "as L8"), and A keeps it.
       - The like questions of L11 (Q2) and L12 (Q5) each recommended the split. Your answer (4)
         to the nine questions on those Shapes reads "no case is split" (`lab.md`, `## Knowledge`),
         and L11 closed with "no case's title changed" (`lab.md`, L11's section). That answer (4)
         is the one that settled those two questions is read from its words, not recorded.
       - B adds a dispatch by key, `http[method]`, which the file uses nowhere else.
   - **B: a table of two rows, as above.**
     - Cost: +6 −8 lines, from the probe copy. One case name becomes two ('a title holding U+0000
       is 400 before a service is asked', 'a text holding U+0000 is 400 before a service is
       asked'), against the step's visible check. The Map row of L13 would then read "no case's
       name changed but `chat.handler.test.ts`'s U+0000 case, split into two rows", on your word.
     - A variant of B (the Design review's candidate, claimed, not probed): each row carries its
       request, `HttpClientRequest.patch(path).pipe(HttpClientRequest.bodyJsonUnsafe(body))`, and
       the act is `http.execute(request)`. This keeps the act a plain call. The names are at the
       pin: `repos/effect/packages/effect/src/http/HttpClientRequest.ts:220` (`patch`) and `:962`
       (`bodyJsonUnsafe`), and `http/HttpClient.ts:97` (`execute`).

   **Q2. Shall the case stay whole, with the detail written into `case-reads-whole` (A)?**

3. **The 12 places of `apps/queues/__tests__/chat/` go to L8, which bends the Knowledge line "the
   form places are cut by folder" (`lab.md`, `## Knowledge`, first item) at those two files.**
   - The places, in two files, `chat-initialized.handler.test.ts` and
     `reply-to-message.handler.test.ts`:
     - `assertion-sees-what-it-claims` (form), 7: the log tuples;
     - `callback-is-a-lambda`, 4: `Arr.take(n)` passed as a partial call;
     - `test-support-lives-with-its-users`, 1: `levels`.
   - Each of the 12 reads a log line by its position, as `levels` does:
     `(logs: ReadonlyArray<ReadonlyArray<unknown>>) => Arr.map(logs, (line) => Arr.take(line, 2))`
     (`reply-to-message.handler.test.ts:22-23`). L8 changes `recordLogs`' line to
     `{ level, message, annotations, error? }`, as you decided (Knowledge, Assumed (e) and (f)).
     That change breaks every one of these reads at compile, so L8 edits all 12 whichever step
     owns them.

   ```ts
   // now (chat-initialized.handler.test.ts:44)
   assert.deepStrictEqual(Arr.map(logs, Arr.take(2)), [['Info', 'title skipped']])
   // would become, in L8's `recordLogs` commit (draft-L8, Assumed (L8-f))
   assert.deepStrictEqual(Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])), [
     { level: 'Info', message: 'title skipped' },
   ])
   ```

   - **A (recommended): L8 draws all 12, in its `recordLogs` commit**, as its draft's Assumed
     (L8-f) already says. L13 edits neither file.
     - Cost: the folder cut is bent at two files, named in L8's commit. L8's commit grows by about
       71 lines (31 and 40, from L8's draft).
     - It keeps the Map's "each file edited once".
   - **B: L13 draws them after L8 merges, finding them by text.**
     - Cost: L8 must still rewrite each of the 12 reads to compile. L13 would find none of them
       left, or it would edit both files a second time, against "each file edited once".
     - L13 would also wait on L8.

   **Q3. Shall L8 draw the 12 places of `apps/queues/__tests__/chat/`, with the folder cut bent at
   those two files (A)?**

Other kinds of decision: none.

- The step departs from no rule beyond Decisions 1 and 2.
- No unit is the first of its kind, no row changes the data model, and no case is of a kind never
  deferred.
- `Assumed:` lines tagged `open` (strike one to change it): (c) the role words, (d) the poll's two
  constants, (e) the defect notes, (i) the recorded fields' names, and (j) the commits by app.
- Tagged `decided`: (b), (f), (g) and (h).
- Tagged `against intent`: (a), which is now Decision 3.

**Examples:** none. This is a form step: no behaviour changes, and no case gains or loses a check.

**Places this step ends.** The list holds 73 places under `apps/`: 70 form and 3 strict.

- The 3 strict places are not this step's. L3 owns `one-source-per-fact` at `vite.config.ts:28,45`
  and the total table at `vite.config.ts:84`. L5 owns `assertion-sees-what-it-claims` at
  `chat.handler.test.ts:283`.
- Of the 70 form places:
  - 4 were ended by L7 and 2 by L3;
  - 12 go to L8 under Decision 3 A;
  - **52 are this step's.** Of these, 34 end in code and 15 stay by the details you already added
    to the rules. Decision 1 decides 2 more, and Decision 2 decides 1.
- Under the recommendations: 34 end in code, 15 stay by existing details, and 3 end by a new
  detail (2 by Decision 1 A, 1 by Decision 2 A).
- The one-word swaps made for `effect-module-for-the-shape` alone (line (h)) are rows 11 and 17,
  2 of the 34. One answer of yours can drop both.

| rule | in `apps/` | in code here | stays by your detail | by Decision | not this step's |
|---|---|---|---|---|---|
| `comment-says-why` | 26 | 14 (11 role, 1 block, 2 first sentences) | 10 (detail 1) | — | L3 2 |
| `effect-module-for-the-shape` | 4 | 2 (the swaps, line (h)) | — | D1 2 | — |
| `effect-function-form` | 2 | 2 | — | — | — |
| `case-reads-whole` | 12 | 6 | 5 (detail 4) | D2 1 | — |
| `assertion-sees-what-it-claims` (form) | 10 | 3 | — | — | L8 7 (D3) |
| `test-support-lives-with-its-users` | 8 | 7 | — | — | L8 1 (D3) |
| `callback-is-a-lambda` | 4 | — | — | — | L8 4 (D3) |
| `static-calls-static-by-class-name` | 3 | — | — | — | L7 3 |
| `layers-are-statics-of-their-service` | 1 | — | — | — | L7 1 |
| **total, form** | **70** | **34** | **15** | **3** | **18** |

The 15 that stay as they are, each by your answer:

- **Detail (1), 10 docs.** Each sentence after the first gives a why, a limit, an open case or a
  failure, and no first sentence lists the code's steps. They are:
  - `api.layer.ts`: `ApiApp` and `ApiApp.layer`;
  - `api.test-layer.ts`: `layerApiServerTest`, whose role is still added in row 1;
  - `stand.test-layer.ts`: `Apps`;
  - `queues.ts`: `AppQueues`;
  - `usage-api.model.ts` (`apps/rest-api/usage/`): `ApiUserLlmUsage`;
  - `fetch.test-fake.ts`: `buildFetch`, whose role is added in row 3;
  - `workers.layer.ts`: `WorkersApp`, `WorkersApp.layer` and `pollProcess`.
- **Detail (4), 5 cases of `chat.handler.test.ts`.** Each reads one state through two routes or
  two clients:
  - 'GET /chats without a cookie is 401 …';
  - 'GET /chats/:chatId/messages lists …';
  - 'a chat not found for the user is 404 …';
  - 'a message or Run not found …';
  - 'a failed Run reaches the wire …'.

**Rows.** Paths are under `apps/`, and every line number is this tree's.

| # | rule | file and place | edit, old → new (one shown) | like places | neighbour |
|---|---|---|---|---|---|
| 1 | `comment-says-why` (role) | `api/__tests__/testing/api.test-layer.ts`: the docs of `ApiServerTest` (:19), `layerApiServerTest` (:39), `ownerCookie` (:59), `signedIn` (:64), `layerApiTest` (:69) | `/** The cookie of a browser that signed in before, as \`owner\`, whom \`signedIn\` finds. */` → `/** A fixture: the cookie of a browser that signed in before, as \`owner\`, whom \`signedIn\` finds. */`. `ApiServerTest` and `layerApiServerTest` open with `A helper:`. `signedIn` becomes `A stub of \`IdentityAuthenticator\`: it authenticates any secret as \`owner\`.` `layerApiTest` opens with `A test client:`. `layerApiServerTest`'s second sentence and its why paragraph stay. Lines are re-wrapped at 100. | 5 (4 listed for the role, 1 for its sentence count; Assumed (g)) | `A helper:` `application/core/chat/__tests__/testing/chat.test-layer.ts:57`; `A test client:` `packages/db/__tests__/testing/e2e/postgres.test-layer.ts:34`; `A stub of …:` `application/core/chat/__tests__/testing/chat-queue.test-fake.ts:22`; `A fixture:` `application/core/chat/__tests__/testing/chat.test-fixture.ts:21` |
| 2 | `comment-says-why` (role) | `rest-api/__tests__/testing/rest-api.test-layer.ts`: `ApiClient` (:7), `layerApiClientTest` (:18), `StrangerApiClient` (:39) | `/** Another user's browser on the same api: an \`ApiClient\` with a cookie jar of its own. */` → `/** A test client: another user's browser on the same api, an \`ApiClient\` with a cookie jar of its own. */`. The other two open with `A test client:`. | 3 | `postgres.test-layer.ts:34` |
| 3 | `comment-says-why` (role) | `web/__tests__/testing/fetch.test-fake.ts`, `buildFetch` (:1) | `A \`fetch\` that answers with \`respond\`, for …` → `A stub of \`fetch\`: it answers with \`respond\`, for …`. The `preconnect` sentence stays. | 1 | `chat-queue.test-fake.ts:22` |
| 4 | `comment-says-why` (role) | `e2e/testing/stand.test-layer.ts`: `scriptedAnswers` (:13), `StandTest` (:68) | `/** What the workers' assistant answers …` → `/** A fixture: what the workers' assistant answers …`. `StandTest` opens with `A helper:`. | 2 | `chat.test-fixture.ts:21`; `chat.test-layer.ts:57` |
| 5 | `comment-says-why` (role) | `workers/__tests__/testing/workers.test-layer.ts`, `layerWorkersTest` (:9) | `The app's queues, each at its URL …` → `A helper: the app's queues, each at its URL …` | 1 | `chat.test-layer.ts:57` |
| 6 | `comment-says-why` (form) | `workers/workers.layer.ts`, shared with L3 and found by text: the 11 `//` lines over `ChatAssistant.layer({…})` inside `WorkersApp.layer`'s `Layer.mergeAll(` | `// The assistant the workers' handlers ask, …` (11 lines) → one `/* … */` block. Each line takes the prefix ` * `, the empty `//` line becomes ` *`, and the `WORKAROUND(no issue):` paragraph opens its own paragraph. The text is unchanged. | 1 | `/* … */` in a body: `e2e/api/chat.e2e.ts:105-109`, `application/core/chat/services/chat/chat-aggregator.service.ts:82` |
| 7 | `effect-function-form` | same file, `static readonly pollProcess = <A, E, R>(handled: WorkersHandled<A, E, R>) => Effect.gen(function* () {…})` | → `static readonly pollProcess = Effect.fnUntraced(function* <A, E, R>(handled: WorkersHandled<A, E, R>) { const urls = yield* AppQueueUrls; return yield* handled.poll(urls[handled.queue.queueName]) })` ("a loop that runs for its process's life"). The probe showed `AppQueues.map((handled) => WorkersApp.pollProcess(handled))` has the same type before and after. | 1 | `packages/aws/queue/queue-poll.ts:101` |
| 8 | `effect-function-form` | `web/__tests__/web.layer.test.ts`, `const serveRoutes = <E>(routes) => routes.pipe(HttpRouter.toHttpEffect, Effect.map(…))` | → `Effect.fnUntraced(function* <E>(routes: Layer.Layer<never, E, HttpRouter.HttpRouter>) { const app = yield* HttpRouter.toHttpEffect(routes); return (request: Request) => app.pipe(Effect.provideService(HttpServerRequest.HttpServerRequest, HttpServerRequest.fromWeb(request)), Effect.map((response) => HttpServerResponse.toWeb(response))) })`. The doc stays. `serveRoutes` builds the unit, so it is that unit's one function (detail 5) and is not inlined. | 1 | `kernel/llm/__tests__/llm-call.test.ts:43` |
| 9 | `test-support-lives-with-its-users` | `api/__tests__/chat/chat.handler.test.ts` (shared with L5, found by text), `const getJson = Effect.fnUntraced(…)` | The helper goes. Its two cases read `const http = yield* HttpClient.HttpClient` at their top. `yield* getJson(url)` → `yield* http.get(url).pipe(Effect.flatMap((response) => response.json))`, and inside `Effect.forEach`, `(path) => getJson(path)` → `(path) => http.get(path).pipe(Effect.flatMap((response) => response.json))`. | 1 (2 uses) | L12's inline, `application/generic/identity/__tests__/services/facade/identity-authenticator.service.test.ts:80` |
| 10 | `assertion-sees-what-it-claims` (form) | same file, the three `calls` recorders and their expected values | `['getOne', where]` → `{ method: 'getOne', where }`, `['ask', read.id, text]` → `{ method: 'ask', chatId: read.id, text }`, `['retry', read.id]` → `{ method: 'retry', chatId: read.id }`, `[where, title]` → `{ where, title }`; each expected value the same. `calls` stays `Array<unknown>`. Assumed (i). | 3 | two methods recorded: `application/generic/user/__tests__/services/facade/user-store.service.test.ts:66-74`; one method recorded, no `method` field: `application/supporting/usage/__tests__/services/llm-usage/llm-usage-store.service.test.ts:112`, `chat.handler.test.ts:324` |
| 11 | `effect-module-for-the-shape` (swap, line (h)) | same file, the inner `yield* Effect.forEach(responses, (response) => Effect.gen(…))` | `, { discard: true }` added as the third argument | 1 | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:161-164` |
| 12 | `case-reads-whole` | same file, 'a title or a text holding U+0000 is 400 before a service is asked' | Decision 2: under A, the recommendation, no edit; B splits it into two rows | 1 | the file's table `:176-285` |
| 13 | `test-support-lives-with-its-users` | `api/__tests__/identity/identity.handler.test.ts`, `const readUserSecretCookie` | The helper goes. `readUserSecretCookie(response)` → `Cookies.get(response.cookies, 'user_secret')` at its 5 uses, and the import `type HttpClientResponse` goes with it. | 1 (5 uses) | as row 9 |
| 14 | `test-support-lives-with-its-users` | `e2e/api/chat.e2e.ts`, five helpers: `poll`, `pollSettledRun`, `pollTitledChat`, `isDefectAnswer`, `selectMessages` | Each is inlined. `yield* pollSettledRun(chat.id, queued.id)` → `yield* api.chats.getRun({ params: { chatId: chat.id, runId: queued.id } }).pipe(Effect.repeat({ until: (run) => !RunState.isActive(run), schedule: pollSchedule }), Effect.timeout(pollTimeout))`, at 6 uses. `pollTitledChat` the same over `api.chats.get`, with `(read) => Option.isSome(read.title)`, at 2 uses. `isDefectAnswer(error)` → `Option.fromUndefinedOr(error.response).pipe(Option.exists(({ status }) => status === 500))`, at 4 uses. `selectMessages(chat.id)` → `` client`select id, author from messages where chat_id = ${chat.id}` `` at 3 uses, and the race case reads `const client = yield* SqlClient.SqlClient` at its top. The imports `type ChatId`, `type RunId` and `HttpClientError` go, and `Duration` comes. Assumed (d) and (e). | 5 (15 uses) | as row 9; the constants follow the file's own constants section |
| 15 | `case-reads-whole` | same file, five cases: "a user's message is answered and titled …", 'of two concurrent asks …', 'a Run whose move to done …', 'a retry after a failed Run …', 'of two concurrent retries …' | The act stands alone between blank lines. The polls and reads that came after it open the check part, and the asserts follow with no blank line between (Assumed (f)). For example, `const asked = yield* api.chats.ask(…)` / `const queued = …` → `const asked = yield* api.chats.ask(…)` / *(blank)* / `const queued = …`. | 5 | the rule's Applicability, "a poll until the outcome shows is part of what the case checks"; L12's Assumed (d), the second form |
| 16 | `case-reads-whole` | `e2e/api/identity.e2e.ts`, 'get answers the identity recognise gave' | `recognise` moves into the setup: `const api = …` / `const recognised = yield* api.identity.recognise()` / *(blank)* / `const answered = yield* api.identity.get()` / *(blank)* / `assert…` | 1 | `chat.e2e.ts:69-83` (a setup ask before its act) |
| 17 | `effect-module-for-the-shape` (swap, line (h)) | `e2e/testing/stand.test-layer.ts`, `Effect.all(AppQueues.queues.map((queue) => …))` | → `Effect.forEach(AppQueues.queues.classes, (queue) => createQueue(queue.queueName).pipe(Effect.map((url) => [queue.queueName, url] as const)))` (`Effect.forEach`, `repos/effect/packages/effect/src/Effect.ts:844`). Its results are read, so no `discard`. | 1 | `chat.repository.e2e.ts:182` |
| 18 | `comment-says-why` (restating sentence, detail 1) | `api/api.main.ts` :10-12 and `workers/workers.main.ts` :11-16, each shared with L3 and found by text (L3's hunks: `api.main.ts:18`, `workers.main.ts:27`) | The first sentence lists the program's steps, which the next lines write (`AppEnv.logSource`, the server or the polls, the provided layers, `Effect.scoped`); it is cut to the one sentence that says what the code does not. `api.main.ts`: `The api as a process: where its settings come from, logged, then Bun's server on \`PORT\` over \`ApiApp.layerProcess\`. \`make app-start\` runs it …` → `The api as a process, which \`make app-start\` runs as a \`Command.Dev\`, \`bun run dev\` by hand: one file, no branch.` `workers.main.ts`: the first sentence → `The workers as a process, every queue of \`AppQueues\` polled at once, as the stack declares a Lambda for each (\`LambdaWorker\`).`; its "A program, not a layer: …" and `make app-start` sentences stay. | 2 | a doc cut to its why by detail 1: `WorkersApp.pollProcess`'s doc, `workers.layer.ts:56-61`, which already says the queues share one `layerProcess` |

What `behaviour-only-as-asked` asks a plan to state of each added thing:

- No behaviour is added. Each row rewrites a doc, a form or a test's text.
- The new pieces are two constants of `chat.e2e.ts` (`pollSchedule`, `pollTimeout`), which hold
  the values the removed `poll` held, and two `//` notes that keep `isDefectAnswer`'s why.
- Under Decision 1 B, an identity `map` is added at two calls, with the same effect type. Under
  Decision 2 B, two rows replace one case and send the same two requests.

**Skipped: 18 form places of the list, none resting on Biome.**

- **Ended by L7 (4):** `static-calls-static-by-class-name` at `queues.ts` (`layerTest`) and at
  `rest-api.test-layer.ts` (`ApiClient.layer` and `StrangerApiClient.layer`), plus
  `layers-are-statics-of-their-service` at `rest-api.test-layer.ts` (`layerApiClientTest`).
- **Ended by L3 (2):** `comment-says-why` at `api.layer.ts` (`layerProcess`'s doc) and at
  `vite.config.ts` (`apiProxyUrl`'s doc). Both were rewritten.
- **L8's under Decision 3 A (12):** the two files of `apps/queues/__tests__/chat/`:
  - `assertion-sees-what-it-claims` (form) 7: the log tuples;
  - `callback-is-a-lambda` 4: `Arr.take(n)`;
  - `test-support-lives-with-its-users` 1: `levels`.
- **Resting on Biome: 0.**
- **Not counted above:** the 3 strict places of `apps/`. L3 owns 2 and L5 owns 1.

**Assumed:**

- [N:ai] Assumed (against intent, now Decision 3): (a) L8 owns the 12 places of the two
  `apps/queues/__tests__/chat/` files, and L13 edits neither file. It bends the Knowledge line "the
  form places are cut by folder" at those two files. L8's draft takes the same 12 in its Assumed
  (L8-f).
- [N:ai] Assumed (decided, by your answers (1) and (4)): (b) 10 docs and 5 cases stay as they
  are, as listed above. No sentence of the 10 docs lists the code's steps, and each sentence
  after the first gives a why, a limit, an open case or a failure. Each of the 5 cases reads one
  state through two routes or two clients. The two `.main.ts` docs, first counted here, are
  row 18.
- [N:ai] Assumed (open): (c) the role word of each test-support export.
  - A layer that gives the api's client is `A test client:` (`ApiClient`, `layerApiClientTest`,
    `StrangerApiClient`, `layerApiTest`), as `PgClientTest` is.
  - An assembly of servers or apps is `A helper:` (`ApiServerTest`, `layerApiServerTest`,
    `layerWorkersTest`, `StandTest`), as `layerChatTest` is.
  - A value is `A fixture:` (`ownerCookie`, `scriptedAnswers`).
  - A double that answers one way is `A stub of …:` (`signedIn`, `buildFetch`).
  - The alternative is `A helper:` for every layer.
- [N:ai] Assumed (open): (d) when `poll` is inlined, its two values become constants of
  `chat.e2e.ts`. The steps are written in each case.
  - The constants: `/** The worker moves a Run and a chat apart from the api, so a case reads
    them again until they show, as the browser's polling does. */ const pollSchedule =
    Schedule.spaced('100 millis')`, then `const pollTimeout = Duration.seconds(15)`.
  - The alternative is the literals `'100 millis'` and `'15 seconds'` at each of 8 uses, as the
    rule's text allows ("however many of them repeat it"). The Design review raised it as a
    speculative candidate: it pays only if the polls come to differ.
  - Picked: the constants, so each value is defined once.
- [N:ai] Assumed (open): (e) `isDefectAnswer`'s doc gives a why ("The api responds to a defect,
  such as a write Postgres refuses, with a bare `500`.").
  - It becomes a one-line `//` note in the two cases that have no block comment saying it: the
    refused ask and the refused delete. The same note stands at `identity.e2e.ts:38`.
  - The alternative is to drop it, since the two race cases' block comments already say it.
- [N:ai] Assumed (decided, by the Applicability of `case-reads-whole`: "a read the check needs …
  is part of what the case checks, written in that part"): (f) in rows 15 and 16, the reads a
  check needs open the check part after a blank line, and the asserts follow with no blank line.
  Each read inside its assertion, as L12 did, cannot work here: `getMessage` reads
  `settled.assistantMessageId`, the result of the poll before it.
- [N:ai] Assumed (decided, by the Intent's "at each of the 465 places"): (g) only the list's
  places are edited. One exception: the role clause is also read from its text on
  `layerApiServerTest`'s doc, which the list names for its sentence count.
  - Like places go to `Later`, each with its rule and its place:
    - `comment-says-why` at `api/__tests__/testing/api.test-layer.ts:31`: `ApiServiceMocks`' doc
      names no role;
    - `case-reads-whole` at `api/__tests__/chat/chat.handler.test.ts:382`: the asserts of 'a chat
      not found …' run inside an `Effect.forEach`, which detail (4) keeps as one case.
  - Cost: when L15 takes them, `api.test-layer.ts` and `chat.handler.test.ts` are edited a second
    time, against the Map's "each file edited once".
  - The alternative is to fix both in this edit of their files, about +8 lines.
- [N:ai] Assumed (decided, by your brief: "draw them as rows, counted apart in one line, so one
  answer can drop them"): (h) the two one-word swaps made for `effect-module-for-the-shape` alone
  are rows 11 and 17. They are `{ discard: true }`, and `Effect.forEach(classes, …)` for
  `Effect.all(map(…))`. Your pending answer on such swaps, which binds every step, drops both,
  about 8 changed lines.
- [N:ai] Assumed (open): (i) a recorded call is an object with named fields, and each field is
  named for the value it holds.
  - `method` names the method where the recorder takes two or more, as L12's
    `user-store.service.test.ts:66` does. A recorder of one method has no `method` field, as
    `llm-usage-store.service.test.ts:112` and this file's `:324` record a bare `where`. So the
    rename's call is `{ where, title }`.
  - An argument recorded whole keeps the service's parameter name (`where`, `text`, `title`).
  - The `ask` and `retry` recorders keep `read.id`, the id of the `chat` argument
    (`chat-messager.service.ts:44-46`, `:58`), so that field is `chatId`, not `chat`. Recording
    the id keeps each expected value as it is.
- [N:ai] Assumed (open): (j) the commits are cut by app with disjoint files, four of them (below).
  The alternative is one commit of about 335 lines, which is under ~400.

**Review of the draft.** Each finding of the two reviews was checked against the code, then
decided as the lab skill's Review step 4 says.

- **Applied (rules):**
  - Decision 2 now recommends A. See its "Why A".
  - (a) is now Decision 3, naming the Knowledge line it bends. L8's draft (L8-f) shows that L8
    draws them, and `reply-to-message.handler.test.ts:22-23` shows why L8 must.
  - Decision 1 names the `Later` line each option ends or leaves open.
  - The doubt on `workers.main.ts:10` was upheld, and so was its like place, `api.main.ts:9`.
    Both first sentences list the steps the code below them writes (`api.main.ts:14-21`,
    `workers.main.ts:18-30`), which the rule's "never marks steps" forbids. They are row 18,
    and (b) now holds 10 docs.
  - (f) and (h) are tagged `decided` by the sources the review named, and (g) names its cost.
- **Applied (design):**
  - The identity map (candidate 1, Strong, shown) is Decision 1's option B. Its probe was rerun.
  - Row 10's `chatId` is kept, and (i) is reworded to match it. The service's parameter is
    `chat: Chat` (`chat-messager.service.ts:44-46`), but the recorder records `read.id`, so
    `chat: read.id` would name an id as a chat.
  - The `Later` item (finding 2) is named in Decision 1.
  - Candidate 2 is written into Decision 2 as B's variant, its names checked at the pin, since it
    exists only under B.
  - Candidate 3 is Assumed (d)'s alternative, which is tagged `open`, so it is before you there.
- **Declined: 2.**
  1. **Rules, `workers.layer.ts:29`, "ask the owner 'is it needed at all' first" for row 6.**
     - Its end: a change of the code (`difference-ends-in-rule-or-code`). Row 6 stays.
     - The rule's text names the form: "a `/* … */` block for a note of several lines in a body,
       `//` for a one-line note" (`comment-says-why`, Requirement).
     - This pass reads each clause from its text: "A pass whose task is to bring accepted code or
       text in line with the rules … reads every clause from its text"
       (`tier-sets-how-a-rule-is-read`, Applicability).
     - The form's cost is consistency ("Form: a break costs reading and consistency only", the
       same rule's Subject). Consistency is at stake here: ten `/* … */` notes stand in bodies
       (`chat-aggregator.service.ts:82`, `chat.e2e.ts:105` among them), and this is the one
       3-line `//` run left in `apps/`.
     - Your "is it needed at all" covers a change that adds "code, a type, a helper or a test"
       for the rule's wording alone. Row 6 adds none: it changes the prefix of 11 comment lines.
  2. **Design nit, row 10's `{ where, title }` has no `method` field.**
     - Its end: a change of the code as drawn. The rule asks for no `method` field, and the row's
       neighbour column now cites the one-method recorders.
     - The recorders of one method in this tree record no method:
       `sum: (where) => Effect.sync(() => void wheres.push(where))`
       (`llm-usage-store.service.test.ts:112`), and this file's own `:324` and `:440`
       (`void wheres.push(where)`).

**Probes.** Each probe was a copy in the scratchpad, with its imports pointed at the worktree's
files through a `node_modules` link. Nothing was written in the tree.

- **`@effect/tsgo` 0.77.1 `tsc --noEmit`** over the draft's copies in `scratchpad/probe-L13/`.
  Each was exit 0:
  - `workers.layer.ts` with row 7, plus `workers.main.ts` and `workers.test-layer.ts` as they are;
  - `web.layer.test.ts` with row 8;
  - `chat.handler.test.ts` and `identity.handler.test.ts` with rows 9-11 and 13;
  - `chat.e2e.ts`, `identity.e2e.ts` and `stand.test-layer.ts` with rows 4 and 14-17;
  - Decision 2 B.
- **Row 7's types.** An equality type between `AppQueues.map` over the old `pollProcess` and over
  the new one compiled. A planted `false` against it failed with TS2322, so the probe checks.
- **Decision 1 B**, the Design review's copies in `scratchpad/rv-L13-design/`, rerun in this
  revision. `tsc -p tsconfig.json --noEmit` gave `exit 0`. They hold both calls in B's form and an
  equality type between the old `Effect.all(…)` and B's `Effect.forEach(…)`. A copy in
  `scratchpad/probe-L13-final/` (removed after) with the equality set to `false` gave
  `workers.test-layer.ts(30,14): error TS2322: Type 'false' is not assignable to type 'true'.`,
  `exit 1`.
- **`bun --bun vitest run` over the unit copies.**
  - `web.layer.test.ts`: 1 passed. A planted status of 201 failed it.
  - `chat.handler.test.ts` and `identity.handler.test.ts`: 27 passed, with the same case names as
    before. A planted `'Hullo'` in the named `ask` call failed.
  - Decision 2 B: 22 passed in the chat file, the two new rows among them.
- **Line counts** (`git diff --no-index --numstat` of each copy against the tree):

  | file | lines |
  |---|---|
  | `chat.e2e.ts` | +71 −51 |
  | `chat.handler.test.ts` | +36 −30 |
  | `web.layer.test.ts` | +11 −15 |
  | `identity.handler.test.ts` | +7 −10 |
  | `stand.test-layer.ts` | +6 −8 |
  | `identity.e2e.ts` | +2 −2 |
  | Decision 2 B | +6 −8 |

  `workers.layer.ts` row 7 is +6 −5, counted without the probe's comparison lines. Row 18 is
  estimated at +4 −9.

**Visible check:** `make check` green. Then:

- `git grep -n "getJson\|readUserSecretCookie\|pollSettledRun\|pollTitledChat\|isDefectAnswer\|selectMessages" -- apps`
  is empty.
- `bun --bun vitest run --project unit apps --reporter=verbose` lists the same case names before
  and after. Under Decision 2 B, 'a title or a text holding U+0000 …' is replaced by its two rows.
- In `make test-e2e`, `chat.e2e.ts` and `identity.e2e.ts` show every case name unchanged.

**Commits: 4**, by app. Their files are disjoint, and each commit is green alone. About 335
changed lines in all under the recommendations. The counts come from the probe copies, and the
docs are estimated. The round ids below assume L13.1 is the first code round; the main session
renumbers them if the Shape takes a round.

1. `:recycle: refactor(rules-alignment): L13.1 Align the workers' forms`
   - Rows 5-7 and row 18's `workers.main.ts`.
   - Files: `workers/workers.layer.ts` and `workers/workers.main.ts`, both shared with L3, and
     `workers/__tests__/testing/workers.test-layer.ts`.
   - About 50 lines, plus about 8 under Decision 1 B.
2. `:white_check_mark: test(rules-alignment): L13.2 Align the api's tests and their support`
   - Rows 1, 2, 9-13 and row 18's `api.main.ts`.
   - Files: `api/api.main.ts` (shared with L3), `api/__tests__/testing/api.test-layer.ts`,
     `rest-api/__tests__/testing/rest-api.test-layer.ts`, `api/__tests__/chat/chat.handler.test.ts`
     (shared with L5) and `api/__tests__/identity/identity.handler.test.ts`.
   - About 110 lines, plus about 14 under Decision 2 B.
   - It is a `test` commit with one doc of `api.main.ts`. If the doc should not ride with the
     tests, it moves to commit 1, which then spans two apps.
3. `:white_check_mark: test(rules-alignment): L13.3 Align the web's tests`
   - Rows 3 and 8.
   - Files: `web/__tests__/testing/fetch.test-fake.ts` and `web/__tests__/web.layer.test.ts`.
   - About 30 lines.
4. `:white_check_mark: test(rules-alignment): L13.4 Align the e2e app's cases`
   - Rows 4 and 14-17.
   - Files: `e2e/testing/stand.test-layer.ts`, `e2e/api/chat.e2e.ts` and `e2e/api/identity.e2e.ts`.
   - About 140 lines.

Under Decision 1 A or 2 A, each rule line goes into a commit of its own:
`:memo: docs(rules-alignment): L13.5 …`, in `effect/modules.md` and in `tests/cases.md`.

**Order with the sibling steps:**

- **L3.** L13 edits three of L3's files:
  - `workers.layer.ts`: L3 changes one line, `AppEnv.config.DATABASE_URL` in `layerProcess`
    (`:50`). Rows 6 and 7 edit `:28-40` and `:62-66`.
  - `workers.main.ts`: L3 changes `:27`. Row 18 edits `:11-16`, and Decision 1 B `:20-23`.
  - `api.main.ts`: L3 changes `:18`. Row 18 edits `:10-12`.

  Each L13 hunk is at least three unchanged lines from L3's.
- **L5.** It edits `chat.handler.test.ts`: constants above `:45`, the fixtures at `:45-51`, the
  table's `error:` fields at `:176-275` and `:283`. Rows 9-12 edit `:56-62` and lines from `:105`
  down that L5 leaves alone. The nearest hunks, L5's `:45-51` and the removal of `getJson` at
  `:58-62`, are 6 unchanged lines apart.
- **L8.** Under Decision 3 A, it edits the two `apps/queues` test files. `stand.test-layer.ts`
  imports `createQueue` and `SqsClientTest` from `packages/aws/testing/e2e`, so a rename by L8
  would reach that file. Under Decision 1 C, L8 adds `QueueHandlers.forEach` first.
- **L4, L10, L14.** Their places lie outside `apps/` in the Map and in Fit.

**Later** (lines for `lab.md`, `## Later`):

- `comment-says-why`: `ApiServiceMocks`' doc names no role —
  `apps/api/__tests__/testing/api.test-layer.ts:31` — open
- `case-reads-whole`: the asserts of 'a chat not found …' run inside an `Effect.forEach` —
  `apps/api/__tests__/chat/chat.handler.test.ts:382` — open

**Not verified:**

- No e2e case ran. Rows 4 and 14-17 were only typechecked, as copies.
- Biome's format and lint of the drafted lines were not run. Line breaks may differ from the
  formatter's, and Biome gets no work in this step.
- The doc rewrites (rows 1-6 and 18) were checked by no tool, since none checks a comment.
- Rows 6, 7 and 18 were drawn on this tree's text where it matches L3's. Rows 6 and 7 were probed
  on this tree's `workers.layer.ts`, not on L3's, and the two texts differ by one line.
- Decision 1 C's method was sketched and not compiled. Decision 2 B's variant (a row carrying
  its `HttpClientRequest`) was not compiled or run; only its names were found at the pin.
- The typecheck probe used the scratch `tsconfig` of `probe-L12`, which was copied from
  `tsconfig.base.json`, re-pointed to this tree's `@types`, and run with `-p`, not `-b`. That is
  close to `make typecheck`, but not the same run.
- L8's Shape is a draft (`draft-L8.md`) and not settled. That it takes the 12 `apps/queues` places
  rests on its Assumed (L8-f) and on Decision 3. L5's rows were read on its branch.
- That the L5 and L3 merges resolve without conflict in the shared files was not run.
- The diff-line totals per commit are estimates for the docs and probe counts for the rest.
- Whether `'100 millis'` matches the browser's own polling interval was not checked. Assumed (d)'s
  doc says only that the cases poll as the browser does.

### Notes

[N:ai] L13.3 (OWNER): of 2026-12-18. Mine, a matter of cut: Decision 3 is A (L8 draws the 12 places of `apps/queues/__tests__/chat/`; this step edits neither file). Open, their code untouched until answered: Decisions 1 (`Effect.all` over `AppQueues.map`) and 2 (the U+0000 case through two routes), on which the owner asked for the diff and the trade-off.

[N:ai] Built at L13.4–L13.7. Reviewed to L13.7: Intent, Hunt and Rules. No bug and no behaviour
change. Fixed at L13.8: `serveRoutes` is one pipe in `Effect.fnUntraced`'s further argument
(`effect-generator-form`), and a doc rewrapped at 100. `make check` at L13.9, the merge of L3 and
L5, by me: exit 0, 518 unit and 127 e2e.

[N:ai] L13.10 and L13.11 (OWNER), 2026-12-19: "Do all like in rules." The workers poll the
queues by `Effect.forEach` over `AppQueues.map((handled) => handled)`, which keeps `map`'s
completeness check (L13.10); the U+0000 case is a table of two rows, each titled by its route,
the one place where a case's title changes, seen red under an expected 201 (L13.11). A Hunt
pass read both: no finding. `make check` at L13.11, the implementer's: exit 0, 519 unit and 127
e2e.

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
- [D] 2026-12-18, L3's Shape is settled as drawn. The owner answered "ok" to seven questions,
  each put so that yes took the recommendation: a draft PR for L1; a child's environment and the
  stack's Outputs are encodes, not writes ((S-d), A); the writer writes a safe value bare, another
  in double quotes, and refuses an empty one and `$`, `"`, `\` ((S-e)); `ConfigFields` and
  `ConfigWriter` sit in a new part `packages/config` with two entries; a key is its field's name
  in CONSTANT_CASE; a narrower write declares its own struct and `buildStart` returns an `Effect`
  ((S-f)); one step in three commits, the skeleton shown first.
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
- [D] 2026-12-18, `assertion-sees-what-it-claims` takes a detail: in a case about where the work
  stops, a field holding text the code writes is compared by the values the code computes into it
  (L5's Decision 2, B). The owner: "Вопрос 1 (L5) … B."
- [D] 2026-12-18, `effect-test-comparators` takes a detail: a body read off the wire is plain
  data, its `_tag` included, so a handler's case compares it to a literal (L5's Decision 3, A).
  The owner: "Вопрос 2 (L5) … A".
- [D] 2026-12-18, the S3 limit is checked by a unit test over `Layer.mock(S3Service)` that sees
  requests of 1000 keys and of 1 (L5's Q1, C). The owner: "3. L5: удаление из S3 пачками по 1000
  OK".
- [D] 2026-12-18, Biome leaves the project, so no step spends work on it: its filter, its config
  and its plugins stay as they are. The owner: "forget about biome we will remove it."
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
- [D] 2026-12-18, L3: `WebProps.apiUrl` is narrowed to `string | Output.Output<string>` rather
  than cast, and `buildDotEnv` is folded into `WorktreeService.create`. The owner, on "Оставляю?"
  and "Вливаю?": "1 ok 2 ok".
- [D] 2026-12-19, L3: every setting a process reads is one declaration, `AppEnv.schema`, the
  operator's key included; the stack writes the narrower `AppEnv.written`. The owner: "could not
  merge all envs which we need at once? […] As I understand issue only when write?" and "YES,
  and add comments with explanation". A rename of `AppEnv` to a stack's or a runtime's env, which
  the owner raised first, is not made.

- [D] 2026-12-19, the eight places where a rule asks code for its letter alone end as code. The
  owner: "Do all like in rules." `llm-call.ts` and `vite.config.ts` (L4), `run` and the e2e's
  `deleteMany([])` (L8), `data-where.ts`'s array guard (L10), the workers' `Effect.forEach` and
  the U+0000 case (L13), `rebuildTemplate` (L14).
- [D] 2026-12-19, `deleteBatch` stays one pipe, and `effect-function-form` takes "or one pipe
  whose every step feeds only the next" (L8.10). The owner, on "Делаю A?": "ok".
- [D] 2026-12-19, a setup or a read of several calls that several cases of a file repeat stays a
  function of that file (`test-support-lives-with-its-users`, L10.6); a helper of one call or of
  one case is inlined. The owner, on "Вопрос 5. Делаю A?": "OK, apply".
- [D] 2026-12-19, the main tree's port base is read from its `.env`, with no constant in code and
  no comparing test (L4.16). The owner, on "Вопрос 2. Делаю A?": "OK". No test compares
  `StageName` with Alchemy's unexported pattern, and `one-source-per-fact` takes that detail
  (L4.11). The owner: "OK" on "Первый тест добавляю, второй нет (деталь в правило)?".
- [D] 2026-12-19, L4: the stack's optional addresses are decoded by a schema at each read, and the
  group `StackOutput` goes. The owner, on PR 141: "Maybe join it with schema, type?", and "ok".

## Later

- `QueueHandlers.forEach` could narrow to an exposed list of the handled queues, `Effect.forEach`
  kept at the caller (speculative) — `packages/aws/queue/queues.ts:253` — open
- `one-source-per-fact` against a key's name checked by `satisfies` against a union, Decision 4:
  the unions become values, or the rule takes a detail —
  `kernel/config/config-stage.ts:28` and 12 more places — L3, by the owner's [D]
- Whether floci always returns `VisibilityTimeout`, by a run —
  `packages/aws/queue/queue-poll.ts:111` — open
- The lint plugin refuses any call as a combinator's subject, where `flow-reads-in-run-order`'s
  Applicability admits a pure function's value there: the rule's text or the plugin changes
  (`difference-ends-in-rule-or-code`) — `.misc/lint/biome-effect.grit:114-117` — open
- The writer provided once at the scripts' root, so a test stands in a recording writer
  (`layerTest`) where the cases now read a temporary folder; the Rules pass objects that the root
  provide writes the main tree's `.env` ((S-c)) —
  `scripts/worktree/worktree.service.ts:167`, `scripts/main.ts` — Worth exploring
- Whether the browser bundle drops `ConfigWriter`, and whether a record `Output` keeps a
  `Redacted` value encrypted in state; both claimed, not run —
  `packages/ui/ui-web-env.ts`, `runtime/common/app-env.ts` — open
- `.env.example` copies key names in another language and no test compares them; it also lists
  settings no declaration holds (`USER_SPEND_LIMIT_*`, `LOG_LEVEL`), so a comparison waits for
  every setting to be declared — `.env.example` — open
- [N:ai] Dropped with L1.6, their subject gone: the `model` column as a `check` against a
  `pgEnum`; the two more two-column check names; one builder over the documents' paths; L2's where
  typed by `llmPriceModels`; the UUID pattern copied from Effect.
- `MessageQueue.layerClientFromConfig`'s success path has no case: only its failing config is
  tested — `packages/aws/queue/__tests__/message-queue.test.ts` — open
- `APP_ENV_FILE` is read and not listed in `.env.example` — `.env.example:67-79` — open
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
- L6: the anchored `paths:` (`/Makefile`, `/package.json`, `/*.ts`) were probed in the main tree
  only; an agent in `.claude/worktrees/<name>/` may not load `check-change-seen-failing` and the
  comment rules on that tree's root files; the Outside pass's claim, not run —
  `.claude/rules/tests/checks.md:4`, `.claude/rules/principles/comments.md` — open
- L3: `ConfigWriter.ensureWritable` has no case of its own; its refusal is tested at `write` and
  its order at the command — `packages/config/writer/config-writer.ts` — open
- L5: `LlmError` compared by part of its message with no class check, in a table of three asks;
  whether the rule's "text a person reads" case covers it —
  `application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:300` — open
- L5: L3.4's local `formatIssue` and its two ternaries could read `issuePathsOf`
  (`test-support-lives-with-its-users`) —
  `packages/config/__tests__/config-fields.test.ts:29-30,87-95,147-155` — open
- L5: the `limitedError` helper could take milliseconds as a number (the Design pass,
  Speculative) — `kernel/llm/__tests__/llm-call.test.ts:21` — open
- L5: the S3 recorder could type its `Ref` as the SDK's `Delete` input instead of `unknown`; not
  checked whether `@effect-aws/client-s3` re-exports that type (the Design pass, Speculative) —
  `packages/aws/s3/__tests__/s3.client.test.ts` — open
- L4: `WorktreeState.isLinked` destructures two dirs from any array and would answer "linked" for
  one line if called before `ensureLinked`'s check (the Design pass, Speculative) —
  `scripts/worktree/worktree-state.ts:8` — open
- L4: `make setup`'s guards on an empty value: `PORT_BASE=''` still passes the guard, the
  `STAGE` guard was not checked, and `TREE_PORT_BASE`'s `sed` would print two lines for an empty
  line followed by the appended one (the implementer's reading, not run) — `Makefile:36-40,116`
  — open
- L8: `Sent`, the recorded sends, is still a tuple `[url, body]`, the form break of
  `assertion-sees-what-it-claims` the step ended for log lines, not on the list —
  `packages/aws/queue/__tests__/message-queue.test.ts` — open
- L8: a WORKAROUND doc line over 100 characters — `packages/aws/queue/queues.ts:186` — open
- L8, L14: `Queues.map` keeps only its own case as a caller after L13 and L14, and its doc ("as a
  stack declares a resource for each") is stale: remove it with its case, or rewrite the doc —
  `packages/aws/queue/queues.ts:305-309` — open
- L10: `insertUser` of the usage repository's e2e is one call, which the new text of
  `test-support-lives-with-its-users` asks inlined (L12's Later line names the same file) —
  `application/supporting/usage/__e2e__/data/llm-usage.repository.e2e.ts:90` — open
- L13: `ApiServiceMocks`' doc names no role (`comment-says-why`) —
  `apps/api/__tests__/testing/api.test-layer.ts:31` — open
- L13: the asserts of 'a chat not found …' run inside an `Effect.forEach` (`case-reads-whole`) —
  `apps/api/__tests__/chat/chat.handler.test.ts` — open
