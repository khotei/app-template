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
| L4 | `behaviour-only-as-asked` 7, `absence-spelled-by-its-kind` 3, `parameters-readable-at-the-call` 6, and the old L3's rest: `worktree-setup.ts:11` against `Makefile:20`, `worktree.model.ts:5`, the three total tables · visible: a git output of one line refused, red before | minimal | build | in progress |
| L5 | The strict test rows: `test-checks-a-requirement` 3, `assertion-sees-what-it-claims` 12 · visible: the cases | minimal | build | done |
| L6 | The two lint scripts (2) and the anchored `paths:` of two rule files · visible: a probe, an anchored filter matches the root's file and not a nested one | minimal | build | done |
| L7 | The exported names: the verbs of `verb-marks-the-kind-of-work` (12), `Transaction` → `DbTransaction`, `RowCodec` → `SchemaRowCodec`, the layers' names · visible: `git grep -w` of each old name empty | right | build | done |
| L8 | Form, `packages/testing` and `packages/aws` (about 76 places), `recordLogs`' named fields first · visible: `make check`, no case's name changed | right | build | todo |
| L9 | Form, `packages/db` and `packages/schema` (about 16) · visible: as L8 | right | build | done |
| L10 | Form, `kernel` (about 45) · visible: as L8 | right | build | todo |
| L11 | Form, `application/core` (about 108) · visible: as L8 | right | build | done |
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

### Shape

Drawn in `/Users/v/lab/app-template/.claude/worktrees/rules-alignment-L4-asked` at `10de920622`
(L3.12), which holds L3. The rules were read there with `make review-rules PATHS="<the files below>"`.
This revises the first draft after its Rules and Design passes. Each finding is decided under
**Findings decided** at the end.

**Already there:**

- L3 ended none of the 16 places, though it rewrote five of their files (`git diff --name-only
  origin/refactor/rules-alignment...refactor/rules-alignment-L3`). `git grep` found each place
  by its text in this tree. `worktree-policy.ts:31` and `:52` are where the list puts them. These
  moved: `worktree.service.ts:143` to `:146`, `:185` to `:197`, `:49` (`parsePortBase`) to
  `:52`, `:101` (`readGit`) to `:104`; `stage.service.ts:86` to `:87`; and
  `worktree-setup.ts:16` (`buildStage`) to `:13`. `config-stage.ts:58`,
  `chat-context-policy.ts:7`, `queue-poll.ts:111`, `llm.client.ts:93-94`, `app.stack.ts:134` and
  `aurora-database.template.ts:135-136` are where the list puts them.
- The first draft's shaper ran on floci the run that the owner's [D] waited on for
  `queue-poll.ts:111`. It used `ghcr.io/alchemy-run/floci:2.4.0-alchemy.6` (`Floci.ts:49`) in a
  probe container that the shaper started and removed. `GetQueueAttributes` with
  `AttributeNames: ['VisibilityTimeout']` gave `{"VisibilityTimeout":"30"}` for a queue made with
  no attributes, `{"VisibilityTimeout":"45"}` for one made with 45, and
  `{"VisibilityTimeout":"30"}` for a FIFO queue. This ends the `Later` line "Whether floci always
  returns `VisibilityTimeout`" for those three kinds of queue. AWS was not run.
- A case that compares a defect whole: `assert.deepStrictEqual(Exit.findDefect(exit),
  Result.succeed('…'))` (`application/supporting/usage/__tests__/services/facade/llm-price-refresher.service.test.ts:144`).
- A file in another language compared by a test: `describe('Makefile')`
  (`scripts/__tests__/worktree/worktree-setup.test.ts:51-65`, added by L3). It compares the
  `.env` keys and not `MAIN_PORT_BASE`.
- A source of the installed Alchemy read by path: `flociImageSource`
  (`scripts/worktree/worktree.service.ts:47`).
- A pipe step of the codebase's own, curried with its subject last:
  `LlmUsageMeter.withRequestUsageRecorder` (`kernel/llm/llm-usage-meter.ts:39-42`).

**Decisions:**

1. **`kernel/llm/llm-call.ts:12`, `finishReason === 'stop'`: is code needed at all?
   (`variation-by-a-closed-key-is-a-total-table`, a Map row of L4.)** The rule's Applicability
   names "a predicate `kind === 'x'`" as a choice on the key. But every reason other than `stop`,
   including one that Effect adds later, already takes the safe side. `LlmCall.toUnfinishedError`
   (`llm-call.ts:14-18`, called at `:81-82`) turns it into an `LlmError` that the Run's failure
   shows. Nothing runs wrongly unseen, and the rule's Purpose names exactly that harm. Letter-only.
   - **A (recommended): no code; the rule takes a detail.** Added to its Applicability: "A
     predicate that accepts one member and refuses every other, a new one included, with a
     failure its caller sees, is a check, not a choice on the key." Cost: one line of the rule,
     made on the owner's word in a `:memo: docs` commit of this step. If Effect adds a reason
     that means a normal end (`FinishReason` is `@stability unstable`,
     `repos/effect/packages/effect/src/ai/Response.ts:2409`), every reply that ends that way
     fails with `LlmError` until the predicate learns it. That failure is seen, not silent.
   - **B: a table.** `finishReason === 'stop'` → `LlmCall.finishes[finishReason]`, where
     `finishes = { stop: true, length: false, 'content-filter': false, 'tool-calls': false,
     error: false, pause: false, other: false, unknown: false } as const satisfies
     Record<Response.FinishReason, boolean>` (the 8 members are at `Response.ts:2413-2421`). The
     neighbour is `apps/api/request/request-middleware.layer.ts:14`. Cost: about 12 lines, and
     the upgrade that adds a reason fails tsc until it gets a row. `kernel/` is L10's folder:
     shared with L10, found by text.
   - Question 1: No table at `llm-call.ts:12`; the rule takes the detail of A?
2. **`apps/web/vite.config.ts:83`, `command === 'serve' ? {…} : {}`: is code needed at all?
   (`variation-by-a-closed-key-is-a-total-table`, a Map row of L4.)** Vite 8.3.4 types `command`
   as `"build" | "serve"` (`node_modules/.bun/vite@8.3.4…/vite/dist/node/index.d.ts:3330`). Its
   `{}` side gives Vite's own defaults, which is what `vite build` needs. Letter-only.
   - **A (recommended): no code; the rule takes a detail.** Added to its Applicability: "A
     branch whose other side is the library's own default (no option set), on a key the library
     declares, is no choice on the key: a new member runs as the library would with no option."
     Cost: one line of the rule, made on the owner's word. A command Vite adds later (say, a
     preview that needed the proxy) would run without the dev server's port and proxy. That would
     show as the api being unreachable in that run, not in a type check.
   - **B: a table of functions.** `serverByCommand[command]()`, where `serverByCommand = { serve:
     () => ({ ...listen, proxy: buildApiProxy(Effect.runSync(apiProxyUrl)) }), build: () => ({})
     } as const satisfies Record<ConfigEnv['command'], () => ServerOptions>` (Vite 8.3.4 exports
     both types). The rows are functions so that `vite build` still runs no
     `Effect.runSync(apiProxyUrl)`. The neighbour is `runtime/app.stack.ts:18-21`. Cost: about 8
     lines. Shared with L3 and L13, found by text.
   - Question 2: No table at `vite.config.ts:83`; the rule takes the detail of A?
3. **The three casts of `absence-spelled-by-its-kind`: `api.functionUrl.as<string>()`
   (`runtime/app.stack.ts:134`), `aurora.cluster.endpoint.as<string>()` and
   `aurora.cluster.port.as<number>()` (`runtime/templates/aurora-database.template.ts:135-136`).**
   Alchemy types these `string | undefined` and `number | undefined`
   (`repos/alchemy/packages/aws/src/Lambda/Function.ts:772`,
   `repos/alchemy/packages/aws/src/RDS/DBCluster.ts:248,256`), and `as<T>()` is a bare cast
   (`repos/alchemy/packages/alchemy/src/Output.ts:131-133`). The rule names this case: "a value a
   library types as optional … never by `!` or a cast". The Intent asks for this behaviour too:
   "a deploy without the api's URL fail naming it". So the code is not for the rule's letter
   alone. A new unit, first of its kind (searched `git grep -n "Output\.\(map\|mapEffect\)" --
   runtime`: 6 sites, none a shared helper over absence).
   - **A (recommended): `StackOutput.ensureDefined(what)`, a pipe step over an `Output`.**
     ```diff
     - const apiUrl = api.functionUrl.as<string>()
     + const apiUrl = api.functionUrl.pipe(StackOutput.ensureDefined('the api URL'))
     ```
     ```diff
       const url = Output.all(
     -   aurora.cluster.endpoint.as<string>(),
     -   aurora.cluster.port.as<number>(),
     +   aurora.cluster.endpoint.pipe(StackOutput.ensureDefined('the cluster endpoint')),
     +   aurora.cluster.port.pipe(StackOutput.ensureDefined('the cluster port')),
         password.text,
     ```
     The `Output.map` body of the template stays as it is. The `WORKAROUND(no issue)` stays on
     the api's call, reworded for the check, since the call goes once Alchemy types
     `functionUrl` by its props. In the roadmap's row, "When it lands" changes from "the cast
     goes" to "the `ensureDefined` call on `apiUrl` goes". The template's "Set: …" sentence goes
     with the casts it explained. Cost: one new file of about 14 lines, its test of about 30
     lines, 3 call lines and the roadmap row. It is a new unit, so it gets a rail-4 skeleton round
     unless the owner lets it run whole. Gain: a missing address fails the deploy naming it,
     where today the text `undefined` goes into the site's origin or the database URL. This was
     shown only through `Output.evaluate` (see Examples); a real plan was not run.
   - **B: no code; the rule takes a detail.** "A library's own cast on a value its type leaves
     optional whatever the inputs, where the library sets the value once the resource exists, is
     outside the ban until the library types it so." Cost: this bends the Intent line above and
     the entry's No-go "a rule's new text, unless a place shows the rule wrong". It also adds an
     exception to a strict clause. A deploy that Alchemy leaves without an address carries
     `undefined` on and fails later, where the value is used (claimed, not run).
   - Question 3: Build `StackOutput.ensureDefined` as a pipe step (A)?
4. **`packages/aws/queue/queue-poll.ts:111`, `Number(Attributes?.VisibilityTimeout ?? 0)`
   (`behaviour-only-as-asked`). This is a removal of behaviour nobody asked for.** The owner's
   [D] left it "after a run on floci". The run shows floci always returns the attribute. So
   `?? 0` serves a case held impossible, and the rule counts that as behaviour. The system loses
   nothing without it: it exists only to satisfy the type `string | undefined`. If the case came,
   the default would do harm. Failed messages would be handed back at visibility 0
   (`hide(retried, queueVisibility)`, `:143`), so their receives toward the dead-letter queue
   would be spent at once instead of one visibility apart (read, not run).
   - **A: keep `?? 0` and state it as asked.** The step's commit message names the run. Cost: the
     message can name no loss without the default, only the type it satisfies, so it states the
     rule's requirement with nothing to state. If AWS ever omits the attribute, the default above
     acts silently (AWS not run).
   - **B (recommended): a missing visibility is a defect, like the refused read beside it.**
     ```diff
     - const queueVisibility = Number(Attributes?.VisibilityTimeout ?? 0)
     + if (Attributes?.VisibilityTimeout === undefined) {
     +   return yield* Effect.die(`${queueUrl} reported no VisibilityTimeout`)
     + }
     + const queueVisibility = Number(Attributes.VisibilityTimeout)
     ```
     The doc at `:98` ("A refused read of the queue's visibility is a defect") and the comment at
     `:107` take "or one with no visibility". What a run loses: a queue that reports no visibility
     ends the workers' process at its poll's start instead of polling. Cost: about 20 lines. The
     doubles that answer `Attributes: {}` must answer a visibility:
     `packages/aws/queue/__tests__/queues.test.ts:113` (shared with L5, found by text) and
     `packages/aws/queue/__tests__/testing/queue.test-fake.ts:27` (L8's folder, shared with L8,
     found by text). It also needs a red case in `queue-poll.test.ts`. tsc accepted the narrowing
     on the SDK's declared `Attributes?: Partial<Record<QueueAttributeName, string>> | undefined`
     (`@aws-sdk/client-sqs@3.1154.0`, `models_0.d.ts:869`) in a probe of a copied type, not the
     real `SQSService`.
   - Question 4: Replace `?? 0` with a defect (B)?
5. **`worktree-policy.ts:31`, the form of the change the owner decided ("changed").** Fit drew a
   type `GitDirs = Schema.Tuple([Schema.String, Schema.String])`, decoded in `getMain`, that
   `isLinked` and `ensureLinked` would take.
   - **A (recommended): no new type.** `ensureLinked` reads the second line and dies where git
     printed none, before the linked check:
     ```diff
       static readonly ensureLinked = Effect.fnUntraced(function* (tree: string, dirs: ReadonlyArray<string>) {
     +   const [, commonDir] = dirs
     +   if (commonDir === undefined) return yield* Effect.die(`git printed no common dir of ${tree}`)
         if (!WorktreeState.isLinked(dirs)) return yield* new WorktreeMainError({ dir: tree })
     -   const [, commonDir = ''] = dirs
         return commonDir
       })
     ```
     Cost: 3 lines and one case. It is a defect because no caller settles a git that prints one
     line (`error-channel-holds-what-callers-settle`). What a run loses: `make worktree` and
     `make worktree-remove` stop on such a git instead of going on with `.` as the main tree.
     The [D] asked for this.
   - **B: Fit's `GitDirs`.** Cost: about 25 lines: a schema in `worktree.model.ts`, a decode and
     its `SchemaError` in `getMain` (settled by `orDie`, so the same defect with a schema's
     text), new parameter types on `isLinked` and `ensureLinked`, and `worktree-state.test.ts:7-12`
     retyped. The type would exist only to carry the length the fix needs. That is the kind of
     type the owner removed in `LlmUsageCreate`.
   - Question 5: Take A, with no `GitDirs`?
6. **`scripts/stage/stage.service.ts:91`, `if (mode === 'stack') yield* removeAppEnv`
   (`variation-by-a-closed-key-is-a-total-table`, a Map row of L4): is code needed at all?** A
   new `AppMode` (3 members today, `kernel/config/config-stage.ts:14`) would skip the removal
   unseen. Its other side runs nothing, so a mode that starts the Lambdas would keep a stale
   `app.env`. That is the harm the rule's Purpose names.
   - **A: no code; the rule takes a detail.** Cost: a strict clause loses the case it names first,
     a branch on one member.
   - **B (recommended): `yield* { dev: Effect.void, local: Effect.void, stack: removeAppEnv
     }[mode]`.** The table is read once and its rows are values, so it is an object literal indexed
     at once, which the rule's Applicability admits. The neighbour is
     `application/core/chat/data/message.entity.ts:33`. Indexing only picks the effect value,
     which runs only where it is yielded. Cost: 3 lines. Shared with L3 and L14, found by text.
   - Question 6: Make it a table (B)?
7. **`WorktreeSetup.mainPortBase = 3000` (`scripts/worktree/worktree-setup.ts:8`) against
   `MAIN_PORT_BASE = 3000` (`Makefile:20`) (`one-source-per-fact`, a Map row of L4): is code
   needed at all?** The Makefile is a file in another language, so it keeps its copy, and the
   rule asks for a test that compares the two.
   - **A: no test; the rule takes a detail.** Cost: a drift goes unseen. Change the Makefile's
     base to one that is not a multiple of 10 past the worktrees' (3005, say), and the main tree's
     ports overlap the first worktree's (3010), because `buildPortBase` compares bases by
     equality (`worktree-setup.ts:19-23`). The start then fails with a port in use (read, not run).
   - **B (recommended): its own case in `describe('Makefile')`, not a row of the existing
     `it.effect.each`.** That table's title says "by the key AlchemyStage declares", which is
     false for `MAIN_PORT_BASE`:
     ```ts
     it.effect("sets the main tree's port base WorktreeSetup builds past", () =>
       Effect.gen(function* () {
         const fs = yield* FileSystem.FileSystem

         assert.include(yield* fs.readFileString(makefile), `MAIN_PORT_BASE = ${WorktreeSetup.mainPortBase}`)
       }).pipe(Effect.provide(BunFileSystem.layer)),
     )
     ```
     Cost: about 7 lines.
   - Question 7: Add the case (B)?
8. **`StageName` (`scripts/worktree/worktree.model.ts:7`) against Alchemy's unexported stage
   pattern (`one-source-per-fact`, a Map row of L4): is code needed at all?** A correction to the
   first draft: it compared `STAGE_NAME_PATTERN` (`flags.ts:40`), which Alchemy applies only to
   `$ALCHEMY_STAGE` (`:80`). The scripts pass `--stage=<stage>` (`scripts/stage/alchemy.client.ts:30`),
   which meets the flag's own pattern, `Schema.isPattern(/^[a-z0-9]+([-_a-z0-9]+)*$/gi)`
   (`repos/alchemy/packages/alchemy/src/Cli/commands/flags.ts:44`, the same in the installed
   beta.88). The two patterns are the same text today. Effect's `isPattern` resets `lastIndex`
   on each test (`repos/effect/packages/effect/src/SchemaAST.ts:4334`), so the `g` flag changes
   nothing.
   - **A: no test; the rule takes a detail.** Cost: Alchemy is a beta (2.0.0-beta.88) and is
     upgraded often. If an upgrade narrows the pattern, `make worktree` makes a tree whose stage
     Alchemy refuses at its first `make app-start`, and the tree has to be removed and made
     again. If an upgrade widens it, names Alchemy takes are refused at once, which is seen.
   - **B (recommended): `scripts/__tests__/worktree/worktree.model.test.ts`, new.** It reads
     `runtime/node_modules/alchemy/src/Cli/commands/flags.ts` as `makefile` is read
     (`worktree-setup.test.ts:14`) and takes the flag's pattern by
     `/Schema\.isPattern\(\/(.+)\/([a-z]*)\)/` into `new RegExp(source, flags)`. Then, over the
     names `app_x`, `app-template_feature-1`, `App1`, `app_my.feature`, `_x`, `-x`, `app x` and
     `''`, it checks that `Schema.is(StageName)(name)` equals `pattern.test(name)` once
     `lastIndex` is reset. The neighbour is `worktree-setup.test.ts:51-65`. How the pattern is read
     follows Fit's Assumed (i), decided. Cost: about 35 lines.
   - Question 8: Add the comparison (B), against the flag's pattern?
9. **The five places stated as asked, by the owner's [D] (decided, no code):**
   - `worktree.service.ts:146`: another tree's missing `.env` is read as no port base. Without it,
     `make worktree` fails while any tree lacks a `.env`.
   - `worktree.service.ts:197`: a tree with no installed Alchemy is read as no floci pin. Without
     it, `make worktree-remove` fails on a tree that was never installed.
   - `stage.service.ts:87`: removing an absent `app.env` succeeds. Without it, `make reset` and a
     `stack` start fail on a tree that never wrote one.
   - `llm.client.ts:93-94`: the provider's `null` cache counts are read as 0. Without it, a
     billed reply records no usage.

   Each is a `Decision:` paragraph of commit 2. A comment in code does not count.
10. **First of its kind:** `runtime/common/stack-output.ts` (Decision 3 A; searched as there),
    and the import `alchemy/State` in its test (searched `git grep -n "from 'alchemy[/']" --
    runtime`: none imports `alchemy/State`; the package exports it, `package.json` `"./State"`).
    **Data-model rows: none.** **Never deferred: none.** No stored data, secret or deployed
    contract changes, and `buildHostName` keeps its value. **One-word swaps of
    `effect-module-for-the-shape`: none in this step.**
11. **Decided: 5.** These are the options objects of Fit's Assumed (b), (L4-a); the defect of
    (L4-b); the `Decision:` paragraphs of (L4-c); the five Map places drawn here, (L4-d); and the
    floci run done.

**Examples:**

- `behaviour-only-as-asked` (the visible check, Decision 5 A)
  - Given that `git rev-parse --path-format=absolute --git-dir --git-common-dir` printed one line,
    `['/repo/.git']`, when `WorktreePolicy.ensureLinked('/trees/a', dirs)` runs, then it dies with
    `git printed no common dir of /trees/a`. Today it hands back `''`, which `getMain` turns into
    `.` (`path.dirname('')` is `"."`, shown by `bun -e`). Red before. Seam:
    `scripts/__tests__/worktree/worktree-policy.test.ts`.
  - Given two lines, `['/repo/.git/worktrees/a', '/repo/.git']` or `['/repo/.git', '/repo/.git']`,
    it gives `/repo/.git`, or `WorktreeMainError` for `/repo`, as today: the cases at `:36-56`
    stay green. The first draft's probe ran a copy of the new body: one line and `['']` die with
    the text, two lines succeed, and the main tree fails with `WorktreeMainError`.
- `behaviour-only-as-asked` (Decision 4 B)
  - Given `getQueueAttributes` answers `{ Attributes: {} }`, when `QueuePoll.poll(queueUrl,
    consume)` runs, then it dies with `http://sqs.test/000000000000/pinged-a1b2 reported no
    VisibilityTimeout` before any receive. Today it polls. Red before. Seam:
    `packages/aws/queue/__tests__/queue-poll.test.ts`, compared by `Exit.findDefect` as the
    neighbour does.
- `absence-spelled-by-its-kind` (Decision 3 A)
  - Given an `Output` whose value is `undefined`, when it is evaluated through
    `StackOutput.ensureDefined('the api URL')`, then it dies with `the api URL is missing`. Given
    `https://x`, it gives `https://x`. Red before (no unit). Seam:
    `runtime/__tests__/common/stack-output.test.ts`. Shown in this revision's probe by
    `Output.evaluate(Output.literal(value).pipe(ensureDefined('the api URL')), {})` with
    `Effect.provide(State.inMemoryState())`, no cast: the defect `the api URL is missing`; and
    `https://x`, or 5432 for the port, evaluates to itself.
- `parameters-readable-at-the-call`: no behaviour. Given `buildHostName(stage, { domain })`, when
  a caller writes `buildHostName('pr-12', 'example.com')`, then tsc refuses it with TS2345 (first
  draft's probe).

**Rows:**

- **`scripts/worktree/worktree-policy.ts`** (shared with L14, found by text).
  - `behaviour-only-as-asked`, `:31` `const [, commonDir = ''] = dirs`: as Decision 5 A. 1 place.
  - `parameters-readable-at-the-call`, `:52` `ensureClean(tree: string, status: string)` →
    `ensureClean(tree: string, { status }: { readonly status: string })`. Neighbour:
    `ensureFlociImage(tree, { pinned, running })` (`worktree-policy.ts:63-66`). 1 place.
  - Test `scripts/__tests__/worktree/worktree-policy.test.ts`: a case "refuses git dirs of one
    line". It runs `ensureLinked('/trees/a', ['/repo/.git'])` under `Effect.exit`, then
    `assert.deepStrictEqual(Exit.findDefect(exit), Result.succeed('git printed no common dir of
    /trees/a'))` (neighbour `llm-price-refresher.service.test.ts:144`). The calls at `:58,62`
    become `ensureClean('/trees/a', { status: '' })` and `{ status: ' M Makefile' }`.
- **`scripts/worktree/worktree.service.ts`** (shared with L3 and L14, found by text). Neighbour
  for the options object: `StageCommand.buildDeploy(stage, { yes })`
  (`scripts/stage/stage-command.ts:53-57`).
  - `:52` `parsePortBase(dotEnv: string, path: string)` → `parsePortBase(dotEnv: string, { path }:
    { readonly path: string })`. Caller `:150` becomes `parsePortBase(dotEnv, { path:
    path.join(dir, '.env') })`.
  - `:104` `readGit(tree: string, ...args: ReadonlyArray<string>)` → `readGit(args:
    ReadonlyArray<string>, { tree }: { readonly tree: string })`. Callers `:109`, `:192` and
    `:208` become, for example, `readGit(['status', '--porcelain'], { tree })`. Its
    `Effect.fnUntraced` form (`effect-function-form`) is L14's and is not made here.
  - The calls at `:193`, `ensureClean(tree, { status })`, and `:130`, `buildStage(app, { name })`.
  - `:146` and `:197`: no code (Decision 9). 2 places.
  - 2 places of `parameters-readable-at-the-call`.
- **`scripts/worktree/worktree-setup.ts`** (shared with L3 and L14): `:13` `buildStage(app:
  string, name: string)` → `buildStage(app: string, { name }: { readonly name: string })`. Test:
  `worktree-setup.test.ts:18` becomes `buildStage('app', { name: 'x' })`. 1 place.
- **`scripts/stage/stage.service.ts`** (shared with L3 and L14): `:87` has no code (Decision 9),
  1 place. `:91` takes the table of Decision 6.
- **`kernel/config/config-stage.ts`** (shared with L3 and L10): `:58` `buildHostName(stage:
  string, domain: string)` → `buildHostName(stage: string, { domain }: { readonly domain: string
  })`. Callers: `runtime/apps/web.app.ts:63` (`(name) => AlchemyStage.buildHostName(stage, {
  domain: name })`) and `kernel/config/__tests__/config-stage.test.ts:25`. It is the first options
  object in `kernel` (searched `git grep -nE "^\s+\{ [a-zA-Z, ]+ \}: \{" -- kernel`: none). Its
  neighbour of the kind is `RunLimitPolicy.ensureBelow(active, { userId, limit })`
  (`application/core/chat/domain/run-limit/run-limit-policy.ts:10-12`). 1 place.
- **`application/core/chat/domain/chat/chat-context-policy.ts`**: `:7` `isOverLimit(tokensSize:
  number, tokensLimit: number)` → `isOverLimit(tokensSize: number, { tokensLimit }: { readonly
  tokensLimit: number })`. Caller `chat-replier.service.ts:63` passes `{ tokensLimit:
  chatContextTokensLimit }`; test `chat-context-policy.test.ts:13`. `docs/knowledge/ai.md:61`
  names it only, so it is unaffected. Neighbour: `RunLimitPolicy.ensureBelow` (above), a value
  with its bound in the options. 1 place.
- **`kernel/llm/llm.client.ts:93-94`**: no code (Decision 9). 2 places.
- **`packages/aws/queue/queue-poll.ts:111`**: as Decision 4 picks. Under B, the narrowing and die
  shown there, the doc at `:98` and the comment at `:107`. A red case in
  `__tests__/queue-poll.test.ts` uses its own `Layer.mock(SQSService, { getQueueAttributes: () =>
  Effect.succeed({ Attributes: {}, $metadata: {} }) })`. `__tests__/queues.test.ts:113` (shared
  with L5) and `__tests__/testing/queue.test-fake.ts:27` (shared with L8) answer
  `{ VisibilityTimeout: '30' }`. 1 place.
- **`runtime/common/stack-output.ts`** (Decision 3 A, new; shared with L14's folder). Its
  neighbours: for the group, `ResourceName` (`runtime/common/resource-name.ts:4-7`, a class of
  statics in that folder); for the curried pipe step, `LlmUsageMeter.withRequestUsageRecorder`
  (`kernel/llm/llm-usage-meter.ts:39-42`).
  ```ts
  /** What a deploy reads of a resource's Outputs. */
  export class StackOutput {
    /**
     * `what`, which its library types optional but sets once its resource exists; missing, the
     * deploy dies naming it.
     */
    static readonly ensureDefined =
      (what: string) =>
      <A, Req>(output: Output.Output<A | undefined, Req>) =>
        output.pipe(
          Output.mapEffect((value: A | undefined) =>
            value === undefined ? Effect.die(`${what} is missing`) : Effect.succeed(value),
          ),
        )
  }
  ```
  `Output.mapEffect` takes `(value: A) => Effect<B, never, Req2>`
  (`repos/alchemy/packages/alchemy/src/Output.ts:272-275`). tsc accepted it on
  `Output<string | undefined>` giving `Output<string>`, and on `number | undefined` inside
  `Output.all`, whose `Output.map` reads `host: string`, `port: number` (this revision's probe).
  Per `callback-is-a-lambda`, the partial call is a whole step of the pipe, which that rule's
  Applicability admits. Per `parameters-readable-at-the-call`, a pipe step orders its parameters
  for the pipe. Per `effect-function-form`, a function that returns a function is outside it.
  - `runtime/app.stack.ts:132-134` (shared with L3 and L14): the call, with the marker reworded
    to `// WORKAROUND(no issue): checked, as the api's props ask for a Function URL, which
    Alchemy types \`string | undefined\` whatever the props; the check goes when the type
    follows them.`
  - `runtime/templates/aurora-database.template.ts:130-136` (shared with L14): the two addresses
    piped as Decision 3 shows. The comment's "Set: …" sentence goes.
  - `docs/knowledge/roadmap.md:489` (shared with L5, found by text; L5 deletes `:858`, another
    hunk): the row reads "A check that a `Function`'s `functionUrl` is set, which Alchemy types
    `string \| undefined` whatever the props", its When it lands "the `ensureDefined` call on
    `apiUrl` goes".
  - Test `runtime/__tests__/common/stack-output.test.ts`, `describe('StackOutput.ensureDefined')`,
    on plain `@effect/vitest`. `runtime/__tests__/common/app-env.test.ts` uses Alchemy's Vitest
    harness for a provider, which this unit does not need. A helper `evaluate(value)` is
    `Output.evaluate(Output.literal(value).pipe(StackOutput.ensureDefined('the api URL')),
    {}).pipe(Effect.provide(State.inMemoryState()))` (`repos/alchemy/packages/alchemy/src/State/InMemoryState.ts:12`).
    It has two cases: `undefined` dies naming `what` (compared by `Exit.findDefect`), and a value
    passes.
  - 3 places.
- **Under Decisions 1, 2, 6 (each where answered B):** `kernel/llm/llm-call.ts:8-12`, a private
  static `finishes` (shared with L10); `apps/web/vite.config.ts:81-84` (shared with L3 and L13);
  `scripts/stage/stage.service.ts:91`. Where answered A: the detail's line in
  `.claude/rules/principles/functions.md` under `variation-by-a-closed-key-is-a-total-table`.
- **Under Decisions 7 and 8 (B):** the case in `scripts/__tests__/worktree/worktree-setup.test.ts`
  (`describe('Makefile')`), and `scripts/__tests__/worktree/worktree.model.test.ts`, new.

**Tests** (✗ means red before its commit):

- `worktree-policy.test.ts`: ✗ one line refused; `ensureClean`'s two calls retyped.
- `queue-poll.test.ts` (Decision 4 B): ✗ no visibility dies naming the queue.
- `stack-output.test.ts` (Decision 3 A): ✗ `undefined` dies naming `what`; a value passes.
- `worktree-setup.test.ts`, `config-stage.test.ts` and `chat-context-policy.test.ts`: calls
  retyped, green. Under Decisions 7 and 8 B, the Makefile case and `worktree.model.test.ts` are
  green, since no behaviour changes.
- Every command test's double already answers `rev-parse` with two lines
  (`create-worktree.command.test.ts:45,218`, `remove-worktree.command.test.ts:49,90,140`; L5 edits
  both files, L4 does not), so commit 2 leaves them green (read, not run).
- No e2e.

**What a run shows differently** (`behaviour-only-as-asked`):

- `make worktree` and `make worktree-remove` fail with a defect naming the tree where git prints
  one line of git dirs. Today they go on with `.` as the main tree. The [D] asked for this.
- Under Decision 4 B, a queue that reports no `VisibilityTimeout` ends the workers' poll at its
  start with a defect naming the queue. Today it polls and hands failed messages back at once.
- Under Decision 3 A, a deploy whose api URL or cluster address Alchemy leaves unset dies naming
  it. Today the text `undefined` goes into the site's origin or the database URL.
- Nothing else: the six signatures, the tables and the comparisons change no output.

**Skipped:**

- Biome: none of the 16 rests on Biome; no row touches Biome. 0.
- Owned by another step, 3: `readGit`'s `Effect.fnUntraced` (L14, `effect-function-form`); the
  form place of `absence-spelled-by-its-kind` at `aurora-database.template.ts:99-104`
  (`Option.fromUndefinedOr(migrations)`, L14); a named log line in `queue-poll.test.ts` (L8).
- Not on the list, seen beside a place and not drawn: `retryAfter ?? Duration.zero`
  (`kernel/llm/llm-call.ts:23`).

**Assumed:**

- decided: [N:ai] Assumed: (L4-a) `readGit` takes `(args, { tree })`, Fit's Assumed (b). Other
  option: `readGit(tree, args)`, a string and an array, which no swap compiles and which reads like
  `programs.read('git', args)`; no options object. Touches `worktree.service.ts`.
- decided: [N:ai] Assumed: (L4-b) git's one line is a defect, not a typed error, as no caller
  settles it. Other option: `WorktreeGitDirsError` with a `CliError.userMessage`, like its
  neighbours in `worktree.model.ts`; about 12 lines and the error in the unions of `create` and
  `getRemovable`. Touches `worktree-policy.ts`, `worktree.model.ts` and `worktree.service.ts`.
  Caveat: the CLI renders each `CliError`'s `userMessage` (`worktree.model.ts:18`), and how it
  shows a defect was not run.
- decided: [N:ai] Assumed: (L4-c) the five places of Decision 9 are stated in commit 2's
  `Decision:` paragraphs, with the owner's [D] quoted as the request. Other option: a line each
  in `lab.md` Knowledge alone. Touches no source.
- decided: [N:ai] Assumed: (L4-d) the five places of Decisions 1, 2, 6, 7 and 8 are drawn here.
  The Map row of L4 names them ("and the old L3's rest: `worktree-setup.ts:11` against
  `Makefile:20`, `worktree.model.ts:5`, the three total tables"), as does L3's Shape, which the
  owner settled ("The old L3's rest joins L4"). Each is still put to the owner as "is it needed
  at all". Other option: they go to L14, L13 and L10, which would read them as strict all the
  same.
- decided: [N:ai] Assumed: (L4-e) under Decision 1 B, `llm-call.ts` gets a named `finishes`, not
  an object literal indexed at once. The rule admits the literal for a table read once whose
  rows are values, but eight rows read better apart from the predicate. Touches `llm-call.ts`.

**Commits** (each green under `make check`; the main session numbers the rounds):

| Commit | What it holds | Files | Lines (estimate) |
|---|---|---|---|
| 1 `:recycle: refactor` | The six options objects, their callers and tests | `worktree-policy.ts`, `worktree.service.ts`, `worktree-setup.ts`, `config-stage.ts`, `web.app.ts`, `chat-context-policy.ts`, `chat-replier.service.ts`, 4 tests | ~45 |
| 2 `:bug: fix` | Git's one line refused, its red case; the `Decision:` paragraphs of the five stated as asked | `worktree-policy.ts`, `worktree-policy.test.ts` | ~15 |
| 3 `:bug: fix` (Decision 4 B) | A missing visibility a defect, its red case, two doubles | `queue-poll.ts`, `queue-poll.test.ts`, `queues.test.ts`, `queue.test-fake.ts` | ~20 |
| 4 `:bug: fix` (Decision 3 A) | `StackOutput.ensureDefined`, its test, the three casts gone, the marker and roadmap row; a skeleton round first unless run whole | `stack-output.ts`, its test, `app.stack.ts`, `aurora-database.template.ts`, `roadmap.md` | ~55 |
| 5 `:recycle: refactor` (Decisions 1, 2, 6 B) | The tables answered B | `stage.service.ts`; `llm-call.ts`, `vite.config.ts` if B | ~5 to ~25 |
| 6 `:white_check_mark: test` (Decisions 7, 8 B) | The two comparisons | `worktree-setup.test.ts`, `worktree.model.test.ts` | ~42 |
| 7 `:memo: docs` (Decisions 1, 2 A) | The rule's details, on the owner's word | `.claude/rules/principles/functions.md` | ~4 |

With the recommendations taken, that is 7 commits and about 185 lines. Commits 1 and 2 share
`worktree-policy.ts` and its test, and the rest are disjoint.

**Count, of the list (16):**

- `behaviour-only-as-asked` 7: 1 in code (`worktree-policy.ts:31`), 1 by Decision 4, and 5 stated
  as asked.
- `absence-spelled-by-its-kind` 3, strict, by Decision 3.
- `parameters-readable-at-the-call` 6, in code.

The Map row adds 5 more: `one-source-per-fact` 2 (Decisions 7 and 8) and
`variation-by-a-closed-key-is-a-total-table` 3 (Decisions 1, 2 and 6). That makes 21 in all.
One-word swaps of `effect-module-for-the-shape`: 0.

**Probes:**

- The first draft's probes: `/private/tmp/claude-501/s/430711386101/scratchpad/l4-probe/`
  (`l4.ts`, `params.ts`, `probe.ts`).
- This revision's: `/private/tmp/claude-501/s/430711386101/scratchpad/l4-final-probe/` (`p.ts`,
  `q.ts`, `r.ts`). It used the tree's `tsc` (`strict`, `exactOptionalPropertyTypes`,
  `noUncheckedIndexedAccess`), which exited 0 on all three. `bun run r.ts` (Bun 1.4.5, effect
  4.2.1, alchemy 2.0.0-beta.88) printed
  `missing {"_id":"Result","_tag":"Success","success":"the api URL is missing"}` and
  `set {"_id":"Exit","_tag":"Success","value":"https://x"}`. `bun run p.ts` printed the port's
  `5432` through the pipe step.

**Findings decided:**

- Rules, `callback-is-a-lambda` at `app.stack.ts:134` (a partial call passed to
  `Output.mapEffect`): fixed in the draft another way than the finding proposed.
  `ensureDefined` becomes a whole step of the pipe, `api.functionUrl.pipe(StackOutput.ensureDefined('the
  api URL'))`, which the rule's Applicability admits ("and so is a partial call that is a whole
  step (`pipe(price, roundTo(cents))`)"). It reads shorter at three sites than a lambda over
  `(value, { what })` and stays clear of `parameters-readable-at-the-call` ("A function written
  as one step of a pipe orders its parameters for the pipe"). Compiled and run (probe).
- Rules, Decision 4 (`queue-poll.ts:111`) named no loss under A: fixed. The Decision now says the
  system loses nothing without `?? 0` but the type it satisfies, recommends B, and uses the plainer
  `if … Effect.die` form, which tsc accepted.
- Rules, Decision 3's "rule takes a detail" option goes against the Intent: fixed. It is now
  option B, marked as bending the Intent's "a deploy without the api's URL fail naming it" and the
  No-go "a rule's new text, unless a place shows the rule wrong", and it is not recommended.
- Rules, the five Map places bundled under one "yes": fixed. There is now one question per place
  (Decisions 1, 2, 6, 7 and 8). `llm-call.ts:12` and `vite.config.ts:83` are marked letter-only,
  with A, the rule's detail, recommended.
- Design, `worktree-setup.test.ts:58`, a `MAIN_PORT_BASE` row under a title that states a false
  fact: fixed. It is now its own `it.effect` in `describe('Makefile')` (Decision 7 B).
- Design, the `WORKAROUND` marker and the roadmap row deleted under the cast's removal: fixed. The
  marker stays on the api's call, reworded, and the row's When it lands becomes "the
  `ensureDefined` call on `apiUrl` goes". `roadmap.md` is now named as shared with L5.
- Design candidate (Worth exploring), each address piped through the helper inside `Output.all`
  at `aurora-database.template.ts:134-140`: taken into the row, not left as a `Later` line. The
  first draft's row named no form ("one `Output.mapEffect` over the tuple"). With the pipe step
  above, the candidate's form is the plain one at all three sites. tsc accepted it with
  `number | undefined` (probe).
- Found in this revision, in neither review: the first draft compared `StageName` with
  `STAGE_NAME_PATTERN`, which Alchemy applies only to `$ALCHEMY_STAGE`. The scripts' `--stage=`
  meets the flag's pattern (`flags.ts:44`). Decision 8 now reads that one.

**Declined:**

- The Rules pass's tag `open` on (L4-d) ("no rule or Knowledge line does; it needs the owner's word
  on scope") is declined, and the tag is `decided`. The Map row of L4 reads "and the old L3's
  rest: `worktree-setup.ts:11` against `Makefile:20`, `worktree.model.ts:5`, the three total
  tables". L3's Shape, settled by the [D] "L3's Shape is settled as drawn", reads "The old L3's
  rest joins L4". The tag concerns the plan's scope, not a place where code and a rule differ, so
  `difference-ends-in-rule-or-code` takes no end here. The owner still decides each place by its
  own question.

**Not verified:**

- That a defect inside `Output.mapEffect` fails a real `alchemy` plan or apply with its text
  (Decision 3 A). It was seen only through `Output.evaluate` with an in-memory `State`. From
  reading alone (`Output.ts:880-893`), the plan skips an Output whose sources are unresolved, so a
  fresh stage should not hit it.
- That AWS's SQS always returns `VisibilityTimeout`: only floci was run.
- That Decision 4 B's narrowing compiles against the real `SQSService` and not only against a
  copy of the SDK's type; that the two doubles are the only ones that answer `Attributes: {}`
  (found by `git grep`, but `make check` was not run).
- How `make worktree` shows the new defect: the CLI's rendering of a defect was not run.
- Each "without it" of Decision 9, the drift scenarios of Decisions 7 and 8, Vite's handling of a
  future command (Decision 2), and the spending of receives at visibility 0 (Decision 4): read
  from the code, not run.
- The line counts and each case's red or green beyond the probes' results; `make check` and the
  tests were not run.

### Notes

[N:ai] L4.3 (OWNER): the owner's answers of 2026-12-18. "2. L4: четыре изменения поведения OK": Decision 3 is A (`StackOutput.ensureDefined`), 4 is B (a missing visibility is a defect), 5 is A (no `GitDirs`), 6 is B (the table over `mode`). "Вопрос 3 … OK": Decision 7 is B (the `MAIN_PORT_BASE` case) and Decision 8 is A (no test of `StageName` against Alchemy's pattern; `one-source-per-fact` takes a detail). Open, their code untouched until answered: Decisions 1 and 2 (`llm-call.ts`'s `finishReason === 'stop'`, `vite.config.ts`'s `command === 'serve'`), on which the owner asked for the diff and the trade-off.

[N:ai] Built at L4.4–L4.11. Reviewed to L4.11: Intent, Hunt, two Rules groups, Design and
Outside. No bug. Fixed at L4.12: the Makefile's port base matched by its whole line (a
substring let `30000` through), the detail of `one-source-per-fact` covering both directions of
a drift, a comment's form in `queue-poll.ts`, and L4.5's count of the places left as asked,
five. Declined: the Outside pass read the owner's "OK" as Decision 8 B; the question was
"Первый тест добавляю, второй нет (деталь в правило)?", so A stands. `make check` at L4.13, the
merge of L3 and L5, by me: exit 0, 523 unit and 127 e2e.

[N:ai] L4.14–L4.16 (OWNER), 2026-12-19. On the eight letter-only places: "Do all like in
rules.": `LlmCall` reads a total table over `FinishReason` (L4.14) and Vite's server options a
table of functions over `command` (L4.15). On "Вопрос 2. Делаю A?" (the main tree's port base
read from its `.env`, no constant in code): "OK": `buildPortBase(taken, { mainPortBase })`,
`WorktreeSetup.mainPortBase` and L4.10's comparing case gone, a main `.env` without `PORT_BASE`
refused with the advice to run `make setup` (L4.16).

[N:ai] Reviewed to L4.16: a Hunt pass on L4.14–L4.16. Fixed at L4.17, each seen red: a base is
free only when no taken base lies within a step of it, so two trees' ranges cannot overlap
(L4.16 had kept the equality for the other trees); `make setup` writes `PORT_BASE` over an empty
one, which the scripts read as missing; a case for a main `PORT_BASE` that is no port.
`make check` at L4.17, the implementer's: exit 0, 527 unit and 127 e2e. Not verified: a real
`make worktree` against a main `.env` without `PORT_BASE`; a defect of
`StackOutput.ensureDefined` in a real plan or deploy, seen through `Output.evaluate` alone;
whether AWS always returns `VisibilityTimeout`.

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
- L4: `StackOutput` reads a resource's Outputs, while `app.stack.ts` calls the stack's own
  result "the stack's outputs"; `ResourceOutput` would name it (the Design pass, Worth exploring)
  — `runtime/common/stack-output.ts:5` — open
- L4: `WorktreeState.isLinked` destructures two dirs from any array and would answer "linked" for
  one line if called before `ensureLinked`'s check (the Design pass, Speculative) —
  `scripts/worktree/worktree-state.ts:8` — open
- L4: `make setup`'s guards on an empty value: `PORT_BASE=''` still passes the guard, the
  `STAGE` guard was not checked, and `TREE_PORT_BASE`'s `sed` would print two lines for an empty
  line followed by the appended one (the implementer's reading, not run) — `Makefile:36-40,116`
  — open
