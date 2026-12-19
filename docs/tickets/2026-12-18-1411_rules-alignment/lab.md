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
| L3 | Settings declared once (the owner's [D]): `one-source-per-fact` at `vite.config.ts:28,45`, `worktree-setup.ts:6` and the 13 `satisfies` places, `setting-read-by-who-knows-it` at `message-queue.ts:97`; reading and writing from one declaration · visible: `make check`, `make worktree NAME=x` writes the tree's `.env` at 0600, `make app-start MODE=local` | minimal | build | in progress |
| L4 | `behaviour-only-as-asked` 7, `absence-spelled-by-its-kind` 3, `parameters-readable-at-the-call` 6, and the old L3's rest: `worktree-setup.ts:11` against `Makefile:20`, `worktree.model.ts:5`, the three total tables · visible: a git output of one line refused, red before | minimal | build | in progress |
| L5 | The strict test rows: `test-checks-a-requirement` 3, `assertion-sees-what-it-claims` 12 · visible: the cases | minimal | build | in progress |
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

### Shape

**Examples:**

- `one-source-per-fact`
  - Given `AlchemyStage.schema` declares `APP_MODE`. When a writer encodes `{ APP_MOD: 'local' }`,
    or a reader takes `AlchemyStage.config.PORT_BAS`. Then tsc refuses it (TS2561, TS2551). Seam:
    `make typecheck`.
  - Given `AppEnv.schema`. When the stack's value leaves out keys, or a tree's `.env` value adds
    `DOMAIN`. Then tsc refuses it (TS2740, TS2353). Seam: `make typecheck`.
  - Given a main tree whose `.env` holds `ANTHROPIC_API_KEY="sk-test"`. When
    `make worktree NAME=x` runs. Then the tree's `.env` reads
    `ANTHROPIC_API_KEY=sk-test\nPORT_BASE=3010\nSTAGE=app_x\n`, at mode 0600. Seam:
    `scripts/__tests__/worktree/create-worktree.command.test.ts`.
- `setting-read-by-who-knows-it`
  - Given a `Config` of the client's settings that fails. When
    `MessageQueue.layerClientFromConfig` builds. Then the layer fails with that `ConfigError`.
    Seam: `packages/aws/queue/__tests__/message-queue.test.ts`.
- `behaviour-only-as-asked` (the visible change)
  - Given the path `/t/a b/app.env` and the port 3010. When `ConfigWriter.layer` writes them.
    Then the lines are `APP_ENV_FILE="/t/a b/app.env"` and `PORT=3010`, and Bun and Effect read
    both back unchanged. Given `a$b`. Then the write dies naming the key alone and writes no
    file. Seam: `packages/config/__tests__/writer/config-writer.test.ts`.

**Already there:**

- The read side for a `.env` text: `ConfigProvider.fromDotEnvContents`
  (`scripts/worktree/worktree.service.ts:51`, `scripts/stage/stage.service.ts:65`) and
  `ConfigProvider.fromDotEnv` (`scripts/llm-price/refresh-llm-price.command.ts:24`, which reads
  `DATABASE_URL` of `.alchemy/app.env`).
- The client-from-config form: `LlmClient.layerClientFromConfig` (`kernel/llm/llm.client.ts:50-55`).
- Several Outputs mapped into one value: `runtime/templates/aurora-database.template.ts:134-149`.
- A fact placed below the web: `packages/ui/ui-api-route.ts:10`.
- The atomic 0600 write of `app.env`: `runtime/common/app-env.ts:59-76`, over Alchemy's
  `writeFileAtomic` (`repos/alchemy/packages/alchemy/src/Util/AtomicFile.ts`).
- A Bun read-back case: `runtime/__tests__/common/app-env.test.ts:10-47`.
- A writer: none. Searched `git grep -nE "toDotEnv|ConfigWriter|writeEnv|ConfigFields" -- ':!repos'
  ':!docs'`: empty (the first draft's search). Effect 4.2.1 has a reader alone
  (`ConfigProvider.fromDotEnv`).

**Decisions:**

1. **No rule departed from or changed.** `ConfigWriter` is a service by
   `service-only-for-what-the-context-gives`'s own text, "a unit that reads other services when it
   is built": its `layer` yields `FileSystem.FileSystem`. It is the owner's "the writing behind a
   service whose layer says where it goes" (Knowledge, 2026-12-18, the settings step): "Plan how
   we could do in a way how effect config abstract getting envs, we should do same for writing."
2. **Lines of the project's instructions, and of docs, this step makes false**, each with its new
   text (read at the lines cited):
   - `.claude/CLAUDE.md:14-15`: "… and its `/domain`, `/queues`, `/writer`, `/testing`,
     `/testing/e2e` entries".
   - `scripts/CLAUDE.md:10-11`: "… every effect (Alchemy, git, docker, make, the files) behind a
     service whose layer `main.ts` provides, but the writer of a file of settings, whose layer the
     service that computes the file's path provides".
   - `scripts/CLAUDE.md:12`: "`scripts` imports `@app-template/kernel/config`,
     `@app-template/packages/config` and its `/writer`, and, for types, a module's model entry."
   - `scripts/CLAUDE.md:17-18`: "Its manifest and TS2307 refuse a workspace other than
     `application`, `kernel` and `packages`; review alone holds the rest, …".
   - `kernel/CLAUDE.md:15-17`: "… a value the stack hands a process is a field of
     `AppEnv.schema`, read from `.alchemy/app.env`; one the stack and the scripts read of `.env` a
     field of `AlchemyStage.schema`; each read by the declaration's `config`."
   - `packages/CLAUDE.md:3-5` (Fit's Decision 6, already decided).
   - `packages/CLAUDE.md:7`: "`schema` lowest, then `config`, then `db`, `aws`, `ui`".
   - `apps/CLAUDE.md:45-46`: "Its Vite reads `API_PROXY_URL` and `WEB_PORT` by `WebEnv.config` of
     `@app-template/packages/ui`, as the web declares no kernel."
   - `runtime/CLAUDE.md:10-13`: the static graph adds `packages/config`.
   - `docs/knowledge/tooling.md:395-401`, `docs/knowledge/architecture.md:335`,
     `docs/knowledge/aws.md:131`: `MessageQueue.layerClient` becomes
     `layerClientFromConfig(AppEnv.awsClient)`; "`satisfies AppEnvKey`" becomes the declaration.
3. **First of its kind:**
   - The part `packages/config`, two entries. Searched `packages/package.json` `exports`.
   - `ConfigFields`. Searched `git grep -n "Config.schema("`: 4 single reads, no declaration that
     yields per-field reads.
   - `ConfigWriter`. Searched `git grep -nE "class \w*Writer\b"`: none.
   - One `Output` that holds a whole env record, by `Output.mapEffect`. Its neighbour
     `aurora-database.template.ts:134` maps a tuple by `Output.map`. Searched `git grep -n
     "Output.mapEffect" -- runtime`: none.
   - No data-model row.
4. **Never deferred: none found.** No secret reaches a place it did not reach before:
   - `DATABASE_URL` and, since L3.8, `AWS_SECRET_ACCESS_KEY` are the `Redacted` values of the
     stack's record (shown below).
   - A refused value's defect names its key, never its value (shown below).
   - The tree's `.env`, which holds the key, tightens to 0600.
   - No key name a deployed party reads changes.
5. **(S-d), settled as A by the owner:** a child's environment and the stack's Outputs are encoded,
   not written through a writer's layer.
6. **`[Q:ai]` 1 and 2: A, by the owner.**
7. **The size.** About 46 files and 900 changed lines (counted from the rows, not measured), past
   rail 5's ~400. The owner's "Do all in current as single step" lifts rail 5 for this step.
   - **A (recommended): one step, three commits** (below). The read side and the write side are
     already apart, each green, so each reads alone. Cost: one review over ~900 lines.
   - **B: two steps, L3 the read side (~430 lines) and a new L4 the write side (~470), each
     green.** The Design pass found this cut. Cost: a second Shape round and close; against the
     owner's "single step".
8. **(S-e) and (S-f): accepted by the owner**; written at the redraw, read by no review.
9. **Decided:** 8 (below).

**Precedent** (`new-abstraction-copies-its-precedent`): what `ConfigFields` and `ConfigWriter` copy
from Effect's `Config.schema` and `ConfigProvider` (read in `repos/effect/packages/effect/src/`).

| Mechanism | Effect, read side | Write side |
|---|---|---|
| Primitive | `ConfigProvider.load` (`ConfigProvider.ts:278`) | `ConfigWriter.write(entries)`: replaces the target whole, as no writer today merges |
| Typed layer | `Config.schema` (`Config.ts:870`) | `ConfigFields.encode(schema)(value)`, the whole value of the declaration |
| Refused at compile time | An opaque encoding, when the config is built (`Config.ts:836-840`) | A field whose encoded side is not one string, a secret or nothing (TS2345); a missing key (TS2740); a key the declaration lacks (TS2353, TS2561) (shown) |
| A value its codec refuses | A `ConfigError` the reader settles | A defect: no caller settles it (`error-channel-holds-what-callers-settle`), and a value of the declaration's type the codec refuses is a bug (shown: port 65536 dies, never throws) |
| Source error | `SourceError` (`:214`) | Departs: `PlatformError` as it is. No caller settles a failed write, and the rule forbids wrapping it |
| Installed | A `Context.Reference` that defaults to `fromEnv` (`:351`) | Departs: a service with no default. No target is safe to write by default |
| Combinators | `orElse`, `nested`, `constantCase` | Not built: no caller needs them |
| What it captures | Configs built once per declaration | The same; the codec per declaration, each write per call |

**Who reads what, and when it exists:**

| Reader | Settings it reads | Where they come from, and by which reader |
|---|---|---|
| api, workers | `AppEnv`, workers also `OperatorEnv` | `Command.Dev`'s env, or `.alchemy/app.env` and `.env` by `bun --env-file` |
| Vite | `WebEnv` | The same |
| `make llm-prices` | `AppEnv.config.DATABASE_URL` | `.alchemy/app.env` by Effect's `fromDotEnv` |
| `postgres-mcp.sh` | `DATABASE_URL` | `.alchemy/app.env` by `sed` (`:11`) |
| Stack on a tree's stage | `PORT_BASE`, `APP_MODE` | `.env`, or the scripts' child env |
| Stack on a deploy | `DOMAIN` | CI. There is no `STAGE` or `PORT_BASE` there |
| Scripts, the e2e setup | `STAGE`, `PORT_BASE` | `.env` by Effect's `fromDotEnvContents`, or `make test-e2e`'s child env |
| Makefile | `PORT_BASE`, `STAGE` | `.env` by `sed` and `grep` (`Makefile:36-40,116`) |

Each field is its own `Config` at its own key, so a deploy never reads `PORT_BASE`. Shown: with
`DOMAIN` alone set, `DOMAIN` reads `Success`, `STAGE` reads `None`, and only `PORT_BASE` fails.

**Rows:**

- **`packages/config/config-fields.ts`**, a group, entry `./config` (`packages/config/index.ts`).
  Neighbour: `RowCodec` (`packages/schema/schema-row-codec.ts:89`).
  - `ConfigFields.Port`: `String → Int` in 1..65535. It accepted and refused what `Config.Port`
    does on `0`, `1`, `65535`, `65536`, `abc`, `3.5` (the first draft's run).
  - `build(schema)`: one `Config` per field. `buildKeys(schema)`: each field's key, for a text
    that names it.
  - `encode(schema)(value)`: the entries a whole value writes, an `Effect` that dies on a value
    its codecs refuse. It replaces the first draft's partial, throwing encode.
  - Types `ConfigField`, `ConfigFieldsOf`, `ConfigEntries`, `ConfigEntriesOf<F>`.
  ```ts
  type ConfigField = Schema.Codec<any, string | Redacted.Redacted<string> | undefined>
  static readonly encode = <F extends ConfigFieldsOf>(schema: Schema.Struct<F>) => {
    const encodeValue = Schema.encodeEffect(schema)            // Schema.ts:1983
    return (value: Schema.Struct<F>['Type']): Effect.Effect<ConfigEntriesOf<F>> =>
      encodeValue(value).pipe(
        Effect.orDie,
        Effect.map((encoded) => Rec.filterMap(encoded as Readonly<Record<string, unknown>>,
          (setting) => setting === undefined ? Result.failVoid : Result.succeed(setting))
          as ConfigEntriesOf<F>))                               // restores the keys Rec widens
  }
  ```
  A narrower write declares a narrower struct: `Schema.Struct.mapFields` (`Schema.ts:3546`) with
  `Struct.pick` (`Struct.ts:226`).
- **`packages/config/writer/config-writer.ts`**, `ConfigWriter`, entry `./config/writer`
  (`packages/config/writer/index.ts`). Key `@app-template/packages/config/writer/ConfigWriter`.
  Neighbour: `Transaction` (`packages/db/db-transaction.ts:4`).
  - `write(entries: ConfigEntries): Effect<void, PlatformError>`.
  - `layer({ path, header? }): Layer<ConfigWriter, never, FileSystem>`, by
    `layers-are-statics-of-their-service` (one construction, its options a function's argument).
    A second target (an env record, another format) would bring back named variants,
    `layer<Target>`.
  - Above it, unexported, `toDotEnvLine`, a plain function (it only builds its answer):
    - a value of `/^[A-Za-z0-9_.:/@%?=&,+-]+$/` is written bare (`PORT=3010`), as the Makefile's
      `sed` reads `PORT_BASE` bare (`Makefile:116`);
    - an empty value, or one holding `$`, `"` or `\`, dies: `Effect.die('<KEY>: a value that is
      empty or holds $, " or \\ reads back changed')`, naming the key alone, as the value may be a
      secret; neighbour of the string form `Effect.die('…')`:
      `application/core/chat/__tests__/services/chat/chat-aggregator.service.test.ts:185`;
    - any other is written in double quotes, unescaped: a space, `#`, `'`, a backtick, a leading
      or trailing space and a newline all read back unchanged (shown).
    - Assumed (S-e) says why this is the least.
  - The write goes through a temporary file `<path>.<Random.nextInt in base 36>.tmp` beside the
    target, `chmod 0600`, then a rename; the temporary file is removed on failure. This copies
    `writeFileAtomic` without `process.pid`, a Node global `packages/CLAUDE.md:9-10` keeps out of a
    package the web imports. It stays hand-written: the root `CLAUDE.md` admits Alchemy in
    `packages/` only by a subpath inside a static of a client's or a queue list's class, and this
    is neither.
  - It holds no Bun API, `Bun.env` or Node built-in: it imports `effect` alone, `FileSystem` its
    service (shown: no `Bun.`, `node:` or `process.` in the sketch's writer).
  - Its `WORKAROUND(no issue)` note replaces `runtime/common/app-env.ts:52-57`: no writer of the
    project's libraries writes a value both readers read back; Bun expands `$` even in single
    quotes and turns `\$` into `$`, which Effect's reader keeps, and both keep `\"` and `\\`; it
    goes when Bun and Effect read one escape alike.
- **`packages/package.json`:** `exports` `./config` and `./config/writer`, `imports` `#config/*`.
- **`packages/ui/ui-web-env.ts`**, `WebEnv` `{ schema, config }`: `API_PROXY_URL`, and `WEB_PORT`
  as `OptionFromUndefinedOr(Port)`. It imports `@app-template/packages/config` only, never
  `/writer`. Neighbour: `ui-api-route.ts:10`. It replaces Fit's `webEnvKey`.
- **`kernel/config/config-stage.ts`**, `AlchemyStage`: `schema` (`STAGE` and `DOMAIN` as
  `OptionFromUndefinedOr(String)`, `PORT_BASE` as `Port`, `APP_MODE` as
  `AppMode.pipe(withDecodingDefault('dev'))`), `config`, `key`. `buildKind` and `buildHostName`
  stay.
- **`kernel/config/app-env.ts`**, `AppEnv`: `schema` (`APP_ENV_FILE` optional, four `AWS_*` as
  `String`, `DATABASE_URL` as `Schema.Redacted(String)`, the codec of `Config.Redacted`,
  `Config.ts:1506`; `QUEUE_URLS` by `splitKeyValue`; `PORT`; `...WebEnv.schema.fields`), `config`,
  `key`, and `awsClient = Config.all({ endpoint, region, credentials })`. The comment at `:35`
  becomes: not JSON, as the writer refuses a `"`. `fileName` and `logSource` stay.
- **`kernel/config/config.ts`**, `OperatorEnv`: `{ ANTHROPIC_API_KEY: Schema.Redacted(String) }` and
  `config`. It replaces `anthropicApiKey` and Fit's `anthropicApiKeyName`. `logLevel` stays.
- **`packages/aws/queue/message-queue.ts:97`:**
  `layerClientFromConfig(config: Config.Config<Pick<SQSService.Config, 'endpoint' | 'region' |
  'credentials'>>): Layer<SQSService, ConfigError>`, a `Layer.unwrap` as at `llm.client.ts:50-55`.
  Its callers become `apps/api/api.layer.ts:89` and `apps/workers/workers.main.ts:27`, given
  `AppEnv.awsClient`; the comment at `api.layer.ts:73-74` goes with the environment read.
- **Readers**, each `X.config.KEY`: `api.layer.ts:86`, `api.main.ts:18`, `workers.layer.ts:53`,
  `queues.ts:52`, `refresh-llm-price.command.ts:23`, `llm.client.ts:54`, `app.stack.ts:32`,
  `web.app.ts:51,93`, `app-env.ts:103`, `e2e.test-setup.ts:71`, `stage.service.ts:66`,
  `worktree.service.ts:50`; `vite.config.ts:28,45` (the `Config.orElse` hint stays;
  `vite.config.test.ts:65-86` stays green). User messages read `AlchemyStage.key`:
  `stage.model.ts:8`, `worktree.model.ts:27`, `stage.ts:6`, `start-app.command.ts:11`,
  `deploy-app.command.ts:10`. `stage.model.ts:15` names Make's variable and stays.
- **Writers to a file**, each `(yield* ConfigWriter).write(yield* ConfigFields.encode(Decl)(value))`
  under `ConfigWriter.layer`:
  - **`AppEnvResource.provider`:** writes `news.env` under `ConfigWriter.layer({ path: news.path,
    header: news.header })`, `FileSystem` given by `Effect.provideService` from the provider's.
    `systemdEnvFile` and `writeFileAtomic` go, and with them the two Alchemy imports of
    `runtime/common/app-env.ts:9-10`.
  - **`WorktreeService.create`:** reads `Config.option(OperatorEnv.config.ANTHROPIC_API_KEY)`
    over the main tree's `.env` (`orDie`), then writes `TreeDotEnv` of
    `WorktreeSetup.buildDotEnv({ stage, portBase, key })` under `ConfigWriter.layer({ path:
    path.join(tree, '.env') })` (`:167-170`), `FileSystem` given from the service's own. `isSecret`
    goes.
  - **`scripts/worktree/worktree.model.ts`:** `TreeDotEnv = Schema.Struct({
    ...Struct.pick(AlchemyStage.schema.fields, ['STAGE', 'PORT_BASE']), ANTHROPIC_API_KEY:
    Schema.OptionFromUndefinedOr(OperatorEnv.schema.fields.ANTHROPIC_API_KEY) })`. Neighbour
    `StageName` (`:5`). `buildDotEnv` stays, returning `typeof TreeDotEnv.Type`.
- **Encodes that are no write** ((S-d), against intent):
  - **`AppEnvResource.write`:** `env = Output.all(url, Output.all(...queueUrls)).pipe(
    Output.mapEffect(([DATABASE_URL, urls]) => ConfigFields.encode(AppEnv.schema)({ … })))`,
    every key given (`Output.mapEffect` takes `Effect<B, never>`,
    `repos/alchemy/packages/alchemy/src/Output.ts:272`). The hand-joined `QUEUE_URLS` goes.
  - **`WebDev`:** `env: Output.asOutput(apiUrl).pipe(Output.mapEffect((API_PROXY_URL) =>
    ConfigFields.encode(WebDevEnv)({ API_PROXY_URL })))`, `WebDevEnv =
    WebEnv.schema.mapFields(Struct.pick(['API_PROXY_URL']))` beside it in `web.app.ts`.
  - **Child envs:** `StageCommand.buildStart(stage, mode)` becomes a plain function returning
    `Effect.map(ConfigFields.encode(StageStartEnv)({ APP_MODE: mode }), (env) => [...])`;
    `stage.service.ts:111` yields `ConfigFields.encode(StageE2eEnv)({ STAGE: Option.some(stage) })`.
    Both declarations sit in `scripts/stage/stage.model.ts`, by `mapFields(Struct.pick([...]))`.
    Shown: the result is assignable to `Readonly<Record<string, string>>`.
- **Goes:** `AppEnvKey`, `AlchemyStageKey`, the 13 `satisfies`, the statics
  `AppEnv.DATABASE_URL|QUEUE_URLS|PORT` and `AlchemyStage.STAGE|PORT_BASE|APP_MODE|DOMAIN`, and
  `MessageQueue.layerClient`.
- **`runtime/apps/web.app.ts:25`:** the memo adds `packages/config/**`. `packages/ui` now imports
  it, and without it a deploy keeps the old web (`apps/CLAUDE.md:39-42`).
- **`.misc/claude/postgres-mcp.sh:9`:** "The value is quoted in the file" becomes "The value may
  be quoted in the file"; its `sed` at `:11` takes both forms (shown on the written file).
- **`scripts/package.json` and `scripts/tsconfig.json`:** add `@app-template/packages` and its
  reference.

**Tests** (✗ means red before its commit):

- `packages/config/__tests__/config-fields.test.ts`:
  - ✗ reads `PORT` from an env holding nothing else; ✗ the deploy-only reads above;
  - ✗ the `Port` table against `Config.Port`;
  - ✗ `encode` keeps a `Redacted` field `Redacted` and writes `None` as no key;
  - ✗ `encode` at the port's edges: 1 and 65535 encode, 0 and 65536 die (shown);
  - ✗ `buildKeys`.
- `packages/config/__tests__/writer/config-writer.test.ts`:
  - ✗ lines bare and quoted, sorted, after the header, read back unchanged by `bun --env-file`
    (neighbour `runtime/__tests__/common/app-env.test.ts:10-15`) and by `fromDotEnvContents`:
    rows `3010`, a path with a space, `a #b`, ` a`, a newline, a backtick, `'`;
  - ✗ `it.effect.each` dies naming the key alone and leaves no file: `a$b`, `a"b`, `a\b`, `''`;
  - ✗ mode 0600; ✗ replaces the file whole.
- `packages/aws/queue/__tests__/message-queue.test.ts`: ✗ `layerClientFromConfig` fails as its
  config fails.
- `scripts/__tests__/worktree/create-worktree.command.test.ts`:
  - the expected texts at `:69`, `:87` (`ANTHROPIC_API_KEY=sk-test\nPORT_BASE=3010\nSTAGE=app_x\n`),
    `:146` (`STAGE=app_agent-1`) and `:226` (`STAGE=app_x`) change;
  - ✗ mode 0600;
  - ✗ an empty main key writes no line;
  - ✗ "copies the key of an `export ANTHROPIC_API_KEY=` line": red before, as `isSecret` keeps
    only lines that start `ANTHROPIC_API_KEY=` (`worktree-setup.ts:6,36`, read); green after,
    as Effect's reader takes `export` (shown `Some`).
- `scripts/__tests__/stage/stage-command.test.ts:12`: `buildStart` is run as an effect.
- `scripts/__tests__/worktree/worktree-setup.test.ts`: `buildDotEnv`'s rows become typed; a new
  case: the `Makefile` writes and reads `^${AlchemyStage.key.STAGE}=` and
  `^${AlchemyStage.key.PORT_BASE}=`, the comparison `one-source-per-fact` asks of a copy in
  another language.
- `runtime/__tests__/common/app-env.test.ts`:
  - its case at `:18` loses the `$` of `PASSWORD` (`p$a#ss` → `p#a ss`), now refused by the
    writer's own case, and its title says "# and a space";
  - a new comparing case beside it: `.misc/claude/postgres-mcp.sh` reads
    `s/^${AppEnv.key.DATABASE_URL}=`, the Makefile case's form for the other copy in another
    language. It sits here, not in `worktree-setup.test.ts`, as the file it reads is the one this
    resource writes.
- `kernel/config/__tests__/app-env.test.ts`: no case for `awsClient` (it would restate a wiring);
  `vite.config.test.ts` stays green unchanged.

**What a run shows differently, and what each addition saves** (`behaviour-only-as-asked`):

- **`.alchemy/app.env`.** A safe value is written bare (`PORT=3010`, where it was `"3010"`); keys
  stay sorted, the header and 0600 stay. Bun and Effect read every written value back unchanged
  (shown), where today `make llm-prices` would read a `$` as `\$`.
- **The refusal** of an empty value, `$`, `"` or `\`: without it, a reader gets another value than
  the stack wrote, unseen. Today's values hold none: the password is hex
  (`repos/alchemy/packages/alchemy/src/Random.ts:53`), the others are ports, paths and URLs.
- **The tree's `.env`.** Sorted, `STAGE` bare, the key re-encoded rather than its line copied.
  - It is 0600 and atomic (Q3, decided): without it, the copy of the key is readable by others.
  - An empty main key writes no line; it already read as missing (shown `None`).
  - An `export ANTHROPIC_API_KEY=` line is now copied (shown `Some`): without it, such a tree
    starts with no key and its replies fail.
  - Bare-when-safe keeps `Makefile:116` working: its `sed` read `3010` from the written file
    (shown).
- **The stack's encode** dies on a port outside 1..65535 at apply, where the process failed later
  at its start. It comes with writing by the declaration's codecs, which the owner asked for.
- **The SQS client** fails at start without `AWS_REGION` or `AWS_ENDPOINT_URL`, where the SDK's
  default chain filled them in. This is Assumed (g), already decided.

**Commits** (each green under `make check`), after `L3.1` (this Shape) and `L3.2` (the owner's
answers), as L1's rounds ran; the main session renumbers if the rounds before differ:

| Round | What it holds | Lines (estimate) |
|---|---|---|
| L3.3 | Skeleton: `packages/config` and its two entries, `WebEnv`, `layerClientFromConfig`, each body dying, the ✗ cases `it.fails` | ~180 |
| L3.4 | The read side: `ConfigFields` bodies, the declarations, every reader, SQS, the messages, the memo, the `CLAUDE.md` lines of the read. The key types survive as `keyof typeof X.schema.fields` | ~380 |
| L3.5 | The write side: `ConfigWriter` bodies, the provider, the stack's record, `WebDev`, the child envs, the worktree, the key types gone, the two comparing cases, the docs | ~360 |

**How this changes other steps:**

- The Map row L3 becomes this step: it takes from the old L3 `vite.config.ts:28,45`,
  `worktree-setup.ts:6`, `message-queue.ts:97` and Fit's Decision 4's 13 places.
- The old L3's rest joins L4: `worktree-setup.ts:11` against `Makefile:20`, `worktree.model.ts:5`
  and the three total tables.
- Fit's `webEnvKey`, `anthropicApiKeyName` and the four `AppEnv` keys become `WebEnv`,
  `OperatorEnv` and `AppEnv.awsClient`.
- L4 edits `worktree.service.ts` and `worktree-setup.ts` after this step, so it finds its rows by
  their text.

**Assumed:**

- decided: [N:ai] Assumed: (S-d), A, by the owner's "ok" of 2026-12-18. A child's environment and the stack's Outputs go through
  `ConfigFields.encode` alone, not through a writer's layer, against "the writing behind a service
  whose layer says where it goes".
  - **A (picked, recommended): state them as encodes that are not writes.** A spawn takes its env
    as an argument, and an Output resolves inside Alchemy at apply; neither has a target to write.
    Touches `stage-command.ts`, `stage.service.ts`, `runtime/common/app-env.ts`, `web.app.ts`.
    Cost: the writer's layer says where a file goes, not where a child's env goes.
  - **B: route them through a writer's layer**, `ConfigWriter.layerRecord(ref)`, which writes into
    a `Ref` each site reads back and hands on. Touches the same four sites, plus a second
    variant (`layer` becomes `layerDotEnvFile`), a `Ref`, a provide and a read per site, the
    Outputs' inside `Output.mapEffect`; about +40 lines. Cost: a write and a read for one argument.
- decided: [N:ai] Assumed: (S-b) Absence is declared in the codec (`OptionFromUndefinedOr`,
  `withDecodingDefault`), `WEB_PORT` included, so readers write no `Config.option`. Other option:
  required fields, with `Config.option` at each reader. Touches the three declarations and five
  readers.
- decided: [N:ai] Assumed: (S-c) `create` provides the writer at `path.join(tree, '.env')`, the
  path its own argument computes. Other option: provide it once in `scripts/main.ts`; the Rules
  pass found it would write the main tree's `.env` (its claim, not run here). Touches
  `worktree.service.ts`.
- decided: [N:ai] Assumed: Q3 The tree's `.env` is written at 0600, atomically, like `app.env`:
  it holds the key, and one write path serves both files.
- decided: `PlatformError` is the write's error, unwrapped; `LOG_LEVEL` stays where it is; the user
  messages read `AlchemyStage.key`; the `AWS_*` keys keep the SDK's names; the step lands as the
  three commits above.
- decided: [N:ai] Assumed: (S-e), by the owner's "ok". What the writer does with each kind of value, the
  least that never writes a value a reader reads back differently (both readers run on every
  value, `dotenv-probe.ts`):
  - bare for the safe set; double quotes, unescaped, for anything else; a defect for an empty
    value (Effect reads `KEY=` and `KEY=""` as missing, Bun as `""`), `$` (Bun expands it in any
    quotes and turns `\$` into `$`, Effect keeps `\$`), `"` and `\` (both readers keep `\"` and
    `\\`; unescaped, `"` ends the value and `\n` becomes a newline);
  - other option: single quotes for a value with `"` or `\`, which both readers read back; one
    more branch, for values no setting holds today;
  - other option: refuse everything outside the safe set; one branch fewer, but a tree under a
    folder with a space could no longer write `APP_ENV_FILE`, which today it can.
  - Touches `config-writer.ts`, `runtime/__tests__/common/app-env.test.ts`. Departs from no rule.
- decided: [N:ai] Assumed: (S-f), by the owner's "ok". A narrower write declares its own struct beside its
  writer's model: `StageStartEnv` and `StageE2eEnv` in `stage.model.ts`, `TreeDotEnv` in
  `worktree.model.ts`, `WebDevEnv` in `web.app.ts`; `buildStart` returns an `Effect`, as the
  encode may die. Other option: the service encodes and hands `buildStart` the env; `buildStart`
  then no longer says which mode its commands plan. Touches `stage-command.ts`,
  `stage-command.test.ts`.

**[Q:ai]**, both answered A by the owner's "ok" of 2026-12-18:

1. Where do `ConfigFields` and `ConfigWriter` sit?
   - **A (recommended): a new part `packages/config`, entries `./config` and `./config/writer`**,
     its name Effect's `Config`. Cost: two `exports` entries, one `imports` alias, one line of the
     order, the root line's `/writer`.
   - **B: `packages/schema`** (`./schema` and `./schema/writer`). It already holds codec groups,
     but a file-writing service would sit in it, and `schema` is the lowest part.
2. Is a key the field's name in CONSTANT_CASE?
   - **A (recommended): yes.** `git grep PORT_BASE` still finds the key in TypeScript.
   - **B: camelCase fields with `Str.configCase`.** No TypeScript line would hold the key, and a
     renamed field would silently rename a key CI and the Makefile read.

**Sketch** (type-checked and run). Files in
`/private/tmp/claude-501/s/430711386101/scratchpad/settings-revise/`: `sketch.ts`, `stack.ts`,
`run.ts`, `edge.ts`, `dotenv-probe.ts`, `multiline-probe.ts`.

- `/Users/v/lab/app-template/node_modules/.bin/tsc -p tsconfig.json` from that folder
  (`7.0.2+effect-tsgo.0.77.1`, effect 4.2.1, alchemy 2.0.0-beta.88, `strict`,
  `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`): exit 0, its six `@ts-expect-error`
  lines used. With them removed: TS2740 (a record with one key), TS2353 (`DOMAIN` on a tree's
  `.env`), TS2561 (`APP_MOD`), TS2551 (`PORT_BAS`), TS2322 (`'prod'`), TS2345 (a field
  `Schema.Int`). `stack.ts` type-checks `Output.mapEffect` over the encode against
  `Input<DevProps['env']>` and the file's env.
- `bun run run.ts` from that folder (Bun 1.4.5):
  - encode keys: 9, `WEB_PORT` `None` written as no key; Redacted keys `[DATABASE_URL]`;
  - `PORT` 70000: `threw false`, `exit Failure die=true fail=false`; `edge.ts`: 1 and 65535
    encode, 0, 65536 and 3.5 die;
  - `buildStart` env `{"APP_MODE":"local"}`, the e2e env `{"STAGE":"app_x"}`;
  - main key: `export` line `Some`, `""` `None`, missing `None`;
  - the written `app.env`: `APP_ENV_FILE="/t/a b/.alchemy/app.env"`, `DATABASE_URL=postgresql://…`
    bare, `PORT=3010`, the five quoted rows; Bun and Effect both read every value back unchanged;
    mode `600`; no `.tmp` left;
  - `a$b`, `a"b`, `a\b`, `''`, and a `Redacted` `sk-$`: each died, its message
    `K: a value that is empty or holds $, " or \ reads back changed`, naming no value, and no
    file written;
  - the tree's `.env`: `ANTHROPIC_API_KEY=sk-test\nPORT_BASE=3010\nSTAGE=app_x\n`, mode `600`;
    without a key, `PORT_BASE=3010\nSTAGE=app_x\n`;
  - `sed -n 's/^PORT_BASE=//p'` on it: `3010`; `postgres-mcp.sh:11`'s `sed` on the `app.env`:
    the URL.
- `bun run dotenv-probe.ts`: 20 values × 4 forms (bare, double-quoted escaped, double-quoted raw,
  single-quoted), each read by `bun --env-file` and `fromDotEnvContents`. No form reads back `$`,
  or an empty value, alike in both. Escaped `\$`: Bun `a$b`, Effect `a\$b`. Escaped `\"` and
  `\\`: both keep the backslash. Raw double quotes: alike for a space, `#`, `'`, a backtick, a
  newline, a leading and a trailing space; `"` ends the value, `\n` becomes a newline.
  `multiline-probe.ts`: a quoted newline followed by more keys reads alike in both.

**Left out of the losing designs:**

- Mirror: every value `Redacted` (Alchemy's `Command.Dev` masks the ports and the region in the
  log, `Dev.ts:193,218`); every value quoted (`Makefile:116`); `Schema.Port`, which accepts 0;
  `ConfigWriterError`, a wrap no caller settles; `LOG_LEVEL` moved, which nobody asked for.
- Consumers: keys derived by `configCase`, which `git grep` cannot find; a partial record.
- Minimal: `app.env` left on `systemdEnvFile`, so two `.env` formatters would coexist; the writer
  in `kernel`; the path relative to the working folder.
- This revision: `writeWith`, as every caller is `write(encode(Decl)(value))`; `layerDotEnvFile`,
  one construction; the partial `encode` with its `satisfies` at the stack (the first draft's
  (S-a)); a throwing `encode`; the `awsClient` case.

### Notes

[N:ai] Revised after the Design and Rules passes: Decisions 1, 2, 7, the two entries, a total
`encode` that dies, `writeWith` gone, `layer(options)`, (S-e) and (S-f) new, three cases added and
one dropped, the dotenv rows. Not verified:

- That Alchemy resolves a whole-record `Output.mapEffect` for the `env` of `Command.Dev`,
  `AppEnvResource.File` and the `EffectUI` `Server` at apply, and that its defect fails the apply
  with the key's message. Only the types were checked, and `Output.ts:272-360` was read.
- That the browser bundle holds nothing of `./config/writer`: no web file imports it, by the rows;
  nothing was built.
- That a `Redacted` value inside one record `Output` keeps Alchemy's masking and state encryption
  as per-key Inputs do today. Not run.
- That providing the writer at the scripts' root would write the main tree's `.env` ((S-c)): the
  Rules pass's claim.
- The line counts and the red or green of each case, which come from reading; `make check` was
  not run.

[N:ai] Reviewed to L3.7: Intent, Hunt, Rules (three groups) and Outside on the read side. No bug
found. Fixed at L3.8: `AWS_SECRET_ACCESS_KEY` read as a `Redacted`, a stale clause of
`docs/knowledge/tooling.md`, a line of `apps/CLAUDE.md` that retold the code. Declined, the
form of `ConfigFields.encode`: `Rec.filterMap` takes a `Result` at the pin, so `Rec.map` then
`Rec.getSomes` stays (L3.8's message holds the refusal). The Outside pass found the count of
the Map's L1 row wrong, 8 for 7, corrected in this round. `make check` at L3.8: exit 0, 498
unit passed and 7 expected fail, 127 e2e.

[N:ai] Reviewed to L3.11: Intent, Hunt, Rules (three groups) and Outside on the write side. Two
bugs, both shown by a run and fixed at L3.13. The stack's secret `'test'`, a `Redacted` since
L3.8, made Alchemy's command redactor replace every "test" in the output of `api-dev` and
`workers-dev`: the record now holds a distinctive fake value. `ConfigWriter` left its temporary
file, secrets in it, on an interrupt: the removal runs on any exit, and `.gitignore` names
`.env.*.tmp`. Also fixed there: the refusal of a key the `.env` cannot hold comes before
`make worktree`'s first change, through a new static `ConfigWriter.ensureWritable`; the writer
refuses `\r`; the runtime's comparing case reads through Effect's `FileSystem`, which adds
`@effect/platform-bun` to `runtime`'s dev dependencies; `Arr.zipWith`; two rows that restated
`buildDotEnv`; the import bans of `scripts` seen refused by a probe. Declined: `this.schema` in
a static field initialiser, which `static-calls-static-by-class-name` leaves out in its
Applicability. The Outside pass read past the range and raised a claim on L6, now a `Later` line.

[N:ai] L3.14 (OWNER): the owner's "1 ok 2 ok" of 2026-12-18. `WebProps.apiUrl` stays narrowed to
`string | Output.Output<string>`; `buildDotEnv` is folded into `WorktreeService.create`, so the
Shape's rows that name it describe a unit that is gone.

[N:ai] Seen at L3.14 (`ff35dcc6e3`), by me: `make check` exit 0, 515 unit and 127 e2e passed.
After `make reset`, `make app-start MODE=dev` applied the stack ("Done: 30 succeeded"), so
Alchemy resolves the whole-record `Output.mapEffect`; `.alchemy/app.env` holds the ten keys of
`AppEnv.schema` (read by `cut -d= -f1`) at mode `-rw-------`, no temporary file beside it; the
web answered 200 and the api answered; the run's output holds no "redacted". Not verified
still: the browser bundle without `ConfigWriter`; how Alchemy's state stores a `Redacted`
inside the record; a route of the api that reads the database.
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

### Shape

**Examples:**

- `test-checks-a-requirement`
  - Given a user's limit of one dollar. When their spend is 999,999,999 nanousd. Then a new call
    passes. At 1,000,000,000 it fails with `LlmUsageLimitReachedError`. Seam:
    `application/supporting/usage/__tests__/domain/llm-usage-totals/llm-usage-totals-policy.test.ts`.
  - Given the provider refuses a call with a `retryAfter` of 30 s. When `LlmCall.retry` runs it.
    Then the call is asked again at 30,000 ms and answered. At 30,001 ms it is not asked again.
    Seam: `kernel/llm/__tests__/llm-call.test.ts`.
  - Given 1000 keys, and then 1001. When `S3Bucket.deleteMany` runs. Then 1000 keys go in one
    `DeleteObjects`, and 1001 go in two, the last key alone. Seam: Q1 below (recommended: a new
    `packages/aws/s3/__tests__/s3.client.test.ts`).
- `assertion-sees-what-it-claims`
  - Given floci runs another image than the one the tree's Alchemy pins. When `remove-worktree
    --dir a --yes` runs. Then it fails with a `FlociImageMismatchError` whose `dir`, `image` and
    `running` are the tree, the pinned image and the running one, and nothing is reset. Seam:
    `scripts/__tests__/worktree/remove-worktree.command.test.ts`.
  - Given `GLOBAL_BUDGET_PER_DAY_ENABLED=true` and no dollars. When the budget's layer builds.
    Then it fails with a `Config.ConfigError` whose issues sit at the paths
    `[['GLOBAL_BUDGET_PER_DAY_ENABLED'], ['GLOBAL_BUDGET_PER_DAY_USD']]`. A toggle of `yes` gives
    `ENABLED` twice, so the two failures can be told apart. Seam:
    `llm-usage-global-budget.test.ts`.
  - Given an ask past the user's limit. When `POST /chats/:chatId/messages` runs. Then the answer
    is 429, and its body is compared whole: `{ _tag: 'LlmUsageLimitReachedError', renewsAt }`,
    with `renewsAt` taken from the constant the fixture is built from. Seam:
    `apps/api/__tests__/chat/chat.handler.test.ts`.

**Already there:**

- First-refused edges that already have a test:
  - `ensureBelow` at 1,000,000,000 (`llm-usage-totals-policy.test.ts:25-27`);
  - `ensureBelowBudget` at both edges (`:49-75`);
  - `retryAfter` at 31 s (`llm-call.test.ts:90-94`).
- A `Data.TaggedError` compared by its class and a field:
  `create-worktree.command.test.ts:129-130,208-209`. `Struct.pick` is used at
  `application/core/chat/__tests__/domain/run/run-policy.test.ts:28`, and `Struct.keys` in a
  test at `packages/config/__tests__/writer/config-writer.test.ts:48`.
- A schema failure compared by the path of each issue: `packages/config/__tests__/config-fields.test.ts:29-30,87-95,147-155`
  (L3.4), through `SchemaIssue.makeFormatterStandardSchemaV1()`, with a local `formatIssue`.
- A driver's refusal compared by its tag and the constraint name:
  `application/generic/user/__e2e__/data/user.repository.e2e.ts:112-114,126-128`.
- A wire body compared whole: `apps/api/__tests__/usage/usage.handler.test.ts:65` (no error),
  `chat.handler.test.ts:74` (an error, with its `_tag` written as a literal).
- An AWS double that records calls: `packages/aws/queue/__tests__/message-queue.test.ts:58-64`
  (`Layer.mock(SQSService, …)`).
- `deleteMany` already runs on floci with three keys
  (`packages/aws/s3/__e2e__/s3.client.e2e.ts:124-142`).
- Already compared whole and not in the list: `ConfirmationRefusedError`
  (`remove-worktree…test.ts:189`) and `UserNotFoundError`, which have no fields
  (`scripts/scripts-confirm.ts:12`, `user.model.ts:12`).
- Each row's `path:line` was read on `refactor/rules-alignment-L3` at `cbc5a164fa` (L3.4). They all
  hold. L3.4 changed none of this step's files (`git diff 6be09ffcb0 cbc5a164fa --stat`: under
  `scripts application apps kernel packages/aws docs/knowledge` only `message-queue.ts` changed,
  and that is source, not a test).

**Decisions:**

1. **No source file changes.** The step adds tests, one test-support export and removes one
   roadmap line. Two rows below ask the owner to choose between the rule's wording and a detail
   added to the rule (items 2 and 3).
2. **The question of `ConfirmationRequiredError` (`remove-worktree…test.ts:174`): is a literal
   copy written only to fit the rule's wording?**
   - Today the case checks the class and `changes(...) == []`. It is about where the work stops.
     `assertion-sees-what-it-claims` (strict) compares such a case's failure whole. The failure's
     one field is `question`, a sentence the code writes around one computed value, `${a}`
     (`remove-worktree.command.ts:31-34`).
   - **A. The rule as written:** `assert.strictEqual(failure.question, \`Remove ${a} and destroy
     its stage, its dev data with it?\`)`. Cost: the test copies the sentence, so any rewording
     breaks it although no behaviour changed. Gain: it also catches the warning losing "destroy
     its stage", which no other case checks.
   - **B. A detail added to `assertion-sees-what-it-claims`:** in a case about where the work
     stops, a field that holds text the code writes is compared by the values the code computes
     into it: `assert.include(failure.question, a)`. Cost: the rule is edited, on the owner's word,
     and nothing checks the sentence's wording. A failure that holds only a fixed sentence used to
     tell failures apart (`LlmError`'s `'a blank summary'`, the row below) is still compared whole.
   - **Recommended: B.** A case about where the work stops should not break when a sentence is
     reworded. If the warning's wording matters, that is a case about the text a person reads,
     which the rule already covers, and it should be its own case.
3. **The wire bodies in `chat.handler.test.ts` (Assumed L5-c, tagged open by the Rules pass).**
   `effect-test-comparators` reads two ways here. Its clause for a `Schema` class error says to
   compare the encoded forms, and "never the `_tag` string". Its clause for plain data covers a
   JSON body read off the wire.
   - **A. A literal per row, dates from shared constants:** `{ _tag: 'LlmUsageLimitReachedError',
     renewsAt: limitRenewsAt }`. `limitRenewsAt` and `budgetRenewsAt` are new constants. They are
     also read by the fixtures at `:45-50` (`DateTime.makeUnsafe(limitRenewsAt)`), which fixes
     the Rules pass's `fixture-is-a-default-and-its-variants` finding. Gain: the expected value
     pins the deployed wire shape, so a field renamed in the schema fails the handler's test,
     which `rule-tested-once-at-its-lowest-unit` makes responsible for that shape. Cost: a detail
     added to `effect-test-comparators`, "a body read off the wire is plain data, its `_tag`
     included", on the owner's word.
   - **B. Each row's error encoded through its own schema:** `wire:
     Schema.encodeSync(Schema.toCodecJson(LlmUsageLimitReachedError))(limitReached)`, 9 rows.
     This follows the error clause's text and needs no rule edit. Cost: the expected value changes
     together with the schema, so a renamed wire field passes this test. Each row also names its
     class twice. Shown by a run: this encode of the real `LlmUsageLimitReachedError` gives
     `{"_tag":"LlmUsageLimitReachedError","renewsAt":"2026-12-16T10:00:00.000Z"}`, and of
     `RunNotRetryableError` gives `{"_tag":"RunNotRetryableError"}` (scratch probe, effect 4.2.1).
   - **Recommended: A.** A handler's test exists to pin what goes out on the wire. Under B that
     shape follows the code.
4. **Where the list's wording does not fit the rule:**
   - `s3.client.ts:132`, "Places under two rules": the list says the new limit case "reads" the
     constant `batchSize`. The case states 1000 by value instead. `one-source-per-fact` says "a
     test's expected value is no copy". A case that read the constant would still pass with the
     limit off, because 999 or 2000 would split the same way the test computes. Moving the
     constant (`operations-grouped-by-meaning`, form) stays with L8.
   - `llm-call.test.ts:90`, the list's "at 30 s, beside 31 s": the first value refused is
     30,001 ms, not 31 s (Assumed L5-g).
5. **First of its kind:**
   - The folder `packages/aws/s3/__tests__/`, only under Q1's option C. Searched `git ls-files
     packages/aws/s3`: it holds only `__e2e__`, `index.ts` and `s3.client.ts`.
   - `assert.instanceOf<…>` with a type argument. Searched `git grep -n "instanceOf<" --
     '*__tests__*' '*__e2e__*'`: none. Without the type argument, tsc refuses a table whose rows
     hold several classes. Shown on a copy of the classes in a scratch probe: TS2345, `typeof A |
     typeof B | typeof C` is not assignable to `Constructor<A>`.
   - `issuePathsOf` in shared test support. Its neighbour is L3.4's local `formatIssue`
     (`config-fields.test.ts:29-30`), and it sits beside `assertSchemaEquals`
     (`packages/testing/schema.test-util.ts:15`).
   - No data-model row.
6. **Never deferred: none.** No stored data, secret or deployed contract changes.
7. **Order:** L3 is on the branch through L3.4 (`cbc5a164fa`). L4 edits `worktree.service.ts`
   after L3, and these rows are found by their text. L8 rewrites the log tuple that the
   `message-queue.test.ts` row touches.
8. **`[Q:ai]`:** one, Q1. **`Assumed:`:** nine lines below. L5-h and L5-i are new in this
   revision and have no tag yet.

**Rows:**

- **`packages/testing/schema.test-util.ts`, a new export, `issuePathsOf`.** Five of this step's
  test files need it (`test-support-lives-with-its-users`: a helper that two or more files would
  each repeat goes once into the shared support). It is exported by the wildcard at
  `packages/testing/index.ts:4`.
  ```ts
  /**
   * A helper: the path of each issue of `error` when it is a `SchemaError`, else `error` itself,
   * so a failed comparison shows what came instead.
   */
  export const issuePathsOf = (error: unknown): unknown =>
    Schema.isSchemaError(error)
      ? Arr.map(SchemaIssue.makeFormatterStandardSchemaV1()(error.issue).issues, ({ path }) => path)
      : error
  ```
  The form is L3.4's (`config-fields.test.ts:87-95`). `SchemaIssue.makeFormatterStandardSchemaV1`
  is at `repos/effect/packages/effect/src/SchemaIssue.ts:1303`.
- **`application/supporting/usage/__tests__/domain/llm-usage-totals/llm-usage-totals-policy.test.ts:19-23`.**
  - The case becomes `'passes a spend a nanousd under the limit'`, with `{ costNanousd:
    999_999_999 }`. Neighbour: `:49-56`.
  - The rows at `:25-27` stay: 1,000,000,000 is the first value refused.
- **`kernel/llm/__tests__/llm-call.test.ts`.**
  - `:21` becomes `const limitedError = (retryAfter: Duration.Duration) => errorOf(new
    AiError.RateLimitError({ retryAfter }))`. Its callers afterwards: `Duration.seconds(5)` at
    `:72`, `Duration.seconds(30)` in the new row, and `Duration.millis(30_001)` at `:92`.
  - A new row in the table at `:59-76`: `{ name: 'a retryAfter of 30 s, the longest waited, is
    waited out', replies: [Effect.fail(limitedError(Duration.seconds(30))), finished], sentAt:
    [0, 30_000] }`. Neighbour: `:71-74`.
  - The row at `:90-94` becomes `name: 'a retryAfter past 30 s, of 30.001 s, is not asked
    again', error: limitedError(Duration.millis(30_001))`.
  - The bound under test: `Duration.isLessThanOrEqualTo(…, Duration.seconds(30))`
    (`kernel/llm/llm-call.ts:28`).
- **Q1's option C: `packages/aws/s3/__tests__/s3.client.test.ts`, new, the first unit test of
  `packages/aws/s3`.** Neighbour: `packages/aws/queue/__tests__/message-queue.test.ts:58-64`.
  - `const bucket = 'files'`, and `const keys = Arr.makeBy(1001, (index) => \`k${index}\`)`.
  - `const toObjects = (some: ReadonlyArray<string>) => Arr.map(some, (Key) => ({ Key }))`.
  - `layerS3Deletes(asked: Ref.Ref<ReadonlyArray<unknown>>)`: `S3Bucket.layer({ bucket })` over
    `Layer.mock(S3Service, { deleteObjects: ({ Delete }) => Ref.update(asked,
    Arr.append(Delete)).pipe(Effect.as({ $metadata: {} })) })`. It records each request's `Delete`
    whole, so the SDK's optional members need no default.
  - `describe('S3Bucket')`, `describe('deleteMany')`, and an `it.effect.each` with two rows:
    - `'1000 keys in one request'` expects `[{ Objects: toObjects(Arr.take(keys, 1000)), Quiet:
      true }]`;
    - `'1001 keys in two, the last alone'` expects that request, then `{ Objects: [{ Key: 'k1000'
      }], Quiet: true }`.
  - Each row is compared by `assert.deepStrictEqual` on the `Ref` as read.
  - The split under test: `Arr.chunksOf(ObjectDelete.batchSize)` (`s3.client.ts:304-310`).
  - The Design pass ran this double on the real `s3.client.ts` and `@effect-aws/client-s3` 2.0.0:
    `tsc -p .` exited 0, and 1001 keys printed `2 [[1000,true,{"Key":"k999"}],[1,true,{"Key":"k1000"}]]`.
- **`scripts/__tests__/worktree/remove-worktree.command.test.ts`.**
  - Imports: `Struct` from `effect`; `FlociImageMismatchError`, `WorktreeCurrentError`,
    `WorktreeDirtyError`, `WorktreeMainError` and `WorktreeNestedError` from
    `#scripts/worktree/worktree.model`.
  - A new line in the constants section: `type Refusal = WorktreeMainError | WorktreeDirtyError |
    FlociImageMismatchError | WorktreeCurrentError | WorktreeNestedError`.
  - In the table at `:84-115`, each row's `tag` becomes `error: <Class>` and `fields: (a:
    string) => …`:
    - main: `{ dir: a }`;
    - dirty: `{ dir: a }`;
    - floci: `{ dir: a, image, running: 'ghcr.io/alchemy-run/floci:2.4.0-alchemy.6-jvm' }`;
    - current: `{ dir: a }`;
    - nested: `{ dir: a, worktree: \`${a}/.claude/worktrees/c\` }`.
    - These values are read from `worktree-policy.ts:30-68`. `ProgramService.read` and
      `readUnchecked` trim them (`scripts-program.service.ts:96,105`).
  - `:128` becomes three lines: `const expected = fields(a)`,
    `assert.instanceOf<Refusal>(failure, error)`, and
    `assert.deepStrictEqual(Struct.pick(failure, Struct.keys(expected)), expected)`. Neighbour:
    `run-policy.test.ts:28`. The form compiles (shown: `tsc` exit 0 on a copy with three classes).
  - After `:162`: `assert.strictEqual(failure.code, 128)`. Neighbour:
    `create-worktree.command.test.ts:129-130`.
  - After `:174`: Decision 2's option, `assert.include(failure.question, a)` under B, or the whole
    question under A.
- **`scripts/__tests__/worktree/create-worktree.command.test.ts:190`.**
  `assert.instanceOf(failure, WorktreeMainError)` and `assert.strictEqual(failure.dir, main)`,
  with `WorktreeMainError` imported. Neighbour: `:129-130`. `dir` is the trimmed `--show-toplevel`
  (`worktree.service.ts:129-130`).
- **`application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:224`.**
  - `assert.instanceOf(error, LlmError)` and `assert.strictEqual(error.message, 'a blank
    summary')` (`chat-assistant.llm.ts:161`). The message tells this failure apart from the
    unfinished-answer `LlmError`, so the whole value is the part the case is about.
  - `:9` imports `LlmError` as a value.
  - Neighbour: `kernel/llm/__tests__/llm-call.test.ts:132-133`.
- **`apps/api/__tests__/chat/chat.handler.test.ts`.** Shown under Decision 3's option A:
  - New constants above `:45`: `const limitRenewsAt = '2026-12-16T10:00:00.000Z'` and `const
    budgetRenewsAt = '2026-12-17T00:00:00.000Z'`. `limitReached` and `budgetReached` read them
    through `DateTime.makeUnsafe`.
  - In `:175-285`, each row's `error:` becomes `wire:`, the body as the client reads it:
    - `{ _tag: 'RunActiveError', id: queuedRun.id }`;
    - `{ _tag: 'ChatNotFoundError', id: chat.id }`;
    - `{ _tag: 'RunNotRetryableError' }`;
    - `{ _tag: 'LlmUsageLimitReachedError', renewsAt: limitRenewsAt }`, twice;
    - `{ _tag: 'LlmUsageGlobalBudgetReachedError', renewsAt: budgetRenewsAt }`, twice;
    - `{ _tag: 'RunLimitReachedError', userId: owner }`, twice.
  - `:283` becomes `assert.deepStrictEqual(yield* response.json, wire)`.
  - Under option B, each `wire:` is that row's error encoded through `Schema.toCodecJson(<Class>)`,
    and the constants still feed the fixtures.
- **`application/generic/user/__e2e__/data/user.repository.e2e.ts:87`.**
  - Add `assert.include(String(defect.reason.cause), 'credentials_pkey')`. Neighbour: `:113-114`.
  - `credentials_pkey` is the key of `hash` (`user.table.ts:25`; `init/snapshot.json:1646`).
  - `UniqueViolation` carries the cause the way other reasons do
    (`repos/effect/packages/sql/pg/src/internal/sqlError.ts:55-56`).
- **`application/supporting/usage/__tests__/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget.test.ts:42-54`.**
  - Each row gains `paths`:
    - "enabled without the dollars": `[['GLOBAL_BUDGET_PER_DAY_ENABLED'], ['GLOBAL_BUDGET_PER_DAY_USD']]`;
    - "neither true nor false": `[['GLOBAL_BUDGET_PER_DAY_ENABLED'], ['GLOBAL_BUDGET_PER_DAY_ENABLED']]`.
  - The case adds `assert.deepStrictEqual(issuePathsOf(error.cause), paths)` after its
    `instanceOf`, and imports `issuePathsOf` from `@app-template/packages/testing`.
  - Shown on the project's own `layerFromConfig` (scratch probe, effect 4.2.1): exactly these
    paths.
- **`…/user-llm-usage-calculator/user-llm-usage-limit.test.ts:39-51`.** The same, with
  `USER_SPEND_LIMIT_ENABLED` and `USER_SPEND_LIMIT_USD`. Shown on the project's layer: the same
  shapes.
- **`packages/aws/queue/__tests__/queues.test.ts`.**
  - After `:140`: `assert.deepStrictEqual(issuePathsOf(error.cause), [['ponged']])`.
  - After `:166`: `assert.deepStrictEqual(issuePathsOf(error.cause), [['WORKER_QUEUE']])`.
  - Shown on the project's `Queues.decodeUrls` and `QueueHandlers.fromConfig` over copies of the
    test's queues: `[["ponged"]]` and `[["WORKER_QUEUE"]]`.
- **`packages/aws/queue/__tests__/message-queue.test.ts:189-196`.**
  - The tuple's last element becomes `issuePathsOf(error)`, with expected value `[['chatId']]` in
    place of `true`. A decode that fails at another path shows that path in the diff, and a
    failure that is no `SchemaError` shows itself.
  - Shown through the real `MessageQueue.buildConsume` and `recordLogs`: the body
    `{"_tag":"Pinged","chatId":1}` logs one issue, `[{"path":["chatId"],"message":"Expected string"}]`.
  - The tuple itself is L8's, by the owner's [D] (e) on `recordLogs`. In L8 the expression moves
    unchanged into the line's `error` field.
- **`docs/knowledge/roadmap.md:858`.** The line "retryAfter limit checked at 31 s only" goes,
  because this step tests that limit at both edges.

**Tests.** No source changes, so no case is red before the change. A case that turns red shows a
bug and goes to the owner unfixed.

- Unit, by `bun --bun vitest run --project unit <file>`:
  - `llm-usage-totals-policy.test.ts`: 999,999,999 passes.
  - `llm-call.test.ts`: 30 s is waited out at `[0, 30_000]`; 30,001 ms fails at `[0]`.
  - `s3.client.test.ts` (option C): `[1000]` and `[1000, 1]`.
  - `remove-worktree…test.ts`: 5 table rows and 2 cases.
  - `create-worktree…test.ts`: one case.
  - `chat-assistant.llm.test.ts`: one case.
  - `chat.handler.test.ts`: 9 rows.
  - The two config files: 2 rows each.
  - `queues.test.ts`: 2 cases.
  - `message-queue.test.ts`: one case.
  - `issuePathsOf` is run by the five files that use it.
- E2e, by `make test-e2e`: `user.repository.e2e.ts`, one case. Under Q1's option A or B, also
  `s3.client.e2e.ts`.
- Then `make check`.

**What each addition saves** (`behaviour-only-as-asked`). No behaviour is added. Each case or
assertion catches one fault the old one missed:

- the limit off by one nanousd;
- a `retryAfter` of exactly 30 s refused;
- a key lost, or sent past S3's 1000, at the split;
- a refusal that names the wrong tree, image or worktree;
- another exit code;
- a question that names another tree;
- another summary failure;
- a wire body that lost a field;
- another unique constraint;
- a `ConfigError` or decode failure at another key or path.

`issuePathsOf` adds no behaviour. It saves five files from each repeating the same seven lines.

**Commits:**

- One round, `L5.3`: the whole step, after `L5.1` (this Shape) and `L5.2` (the owner's answers).
  This assumes rail 4's skeleton does not apply (Assumed L5-i).
- Order of work:
  1. Write `issuePathsOf`.
  2. Write the rows.
  3. Run the unit files, then `make test-e2e`.
  4. Run `make check`.
- The body quotes the runs and gives the reading order: `schema.test-util`,
  `llm-usage-totals-policy`, `llm-call`, the S3 case, the two scripts files,
  `chat-assistant.llm`, `chat.handler`, the two config files, `queues`, `message-queue`,
  `user.repository.e2e`, `roadmap.md`.
- Subject: `:white_check_mark: test(rules-alignment): L5.3 Check limits at both edges, failures
  whole` (42 characters past the prefix and the round id).
- Estimate, counted from the rows and not measured: about 140 lines of tests and test support and
  1 line of docs, plus about 45 lines under Q1's option C. That is under ~400, so no split.

**[Q:ai]**

- **Q1. Where the S3 limit case runs.**
  - Fit's line puts it in `packages/aws/s3/__e2e__/s3.client.e2e.ts`: "1000 keys and 1001, every
    key gone".
  - On floci, "every key gone" cannot tell "in one request" from "in two". A `batchSize` of 999
    also deletes every key, so the case would pass with the limit off (`test-checks-a-requirement`'s
    Purpose).
  - The options:
    - **A.** The e2e as Fit draws it, plus a pass-through recorder of `S3Service.deleteObjects`
      over floci's client.
      - It is the first of its kind.
      - It puts 2001 objects on floci in every e2e run.
      - Whenever the case fails midway, it breaks the teardown's assumption of "far fewer than the
        first page's 1,000 keys" (`packages/aws/__tests__/testing/e2e/bucket.test-util.ts:5-7`).
    - **B.** The e2e as Fit draws it, with no recorder. It sees every key gone but not the split,
      so it is a check written only to fit the rule's wording: an edge case that cannot fail at
      the edge. It also costs the 2001 objects.
    - **C.** A unit test over `Layer.mock(S3Service)` that records each request whole. It shows
      `[1000]` and `[1000, 1]` with the keys in order, and runs in `make test-unit`. The three-key
      e2e at `:124-142` stays the proof on the backend.
      - It costs a new folder, `packages/aws/s3/__tests__/`, of about 45 lines.
      - `backend-behaviour-proven-on-the-backend` is not at stake: the split is the code's own
        decision, not the backend's.
  - **Recommended: C.** Do I take C?

**Assumed:**

- [N:ai] Assumed: (L5-a) The S3 case's seam, as Q1 puts it. Touches
  `packages/aws/s3/__tests__/s3.client.test.ts`, or `s3.client.e2e.ts` and `bucket.test-util.ts`.
  Pick: C. Departs from no rule; departs from Fit's line. Tag: decided (Rules pass:
  `test-checks-a-requirement` makes the split the code's own limit), pending the owner's Q1.
- [N:ai] Assumed: (L5-b) How a library's failure shows the parts the code declares. Touches the
  two config tests, `queues.test.ts`, `message-queue.test.ts` and `user.repository.e2e.ts`.
  - The options:
    - every issue's path compared whole by `issuePathsOf`;
    - the bare name in its message, by `assert.include`, which cannot tell the config files' two
      failures apart (the Rules pass's finding);
    - the whole message by `strictEqual`, which restates the library's wording and breaks on a
      version bump.
  - Pick: paths for every schema failure, and the constraint's name for the driver's refusal.
    Neighbours: `config-fields.test.ts:87-95,147-155` (paths), `user.repository.e2e.ts:113-114`
    (name).
  - Tag: decided by the Rules pass (`assertion-sees-what-it-claims`: the path of each field
    refused); revised to fit.
- [N:ai] Assumed: (L5-c) The wire body's expected value. Touches `chat.handler.test.ts`. Tag: open
  (`effect-test-comparators` reads two ways). It is Decision 3, with both options. Pick: A.
- [N:ai] Assumed: (L5-d) The comparator of the refusals' table, `Struct.pick(failure,
  Struct.keys(expected))` by `deepStrictEqual`. Touches `remove-worktree.command.test.ts`. Tag:
  decided (`effect-test-comparators`' line for a `Data.TaggedError`).
- [N:ai] Assumed: (L5-e) The decode error inside the log tuple. Touches `message-queue.test.ts`.
  Pick: keep the tuple and change only its last element, now to `issuePathsOf(error)`. L8 turns
  the line into `{ level, message, annotations, error? }` by the owner's [D] (e). Tag: decided.
- [N:ai] Assumed: (L5-f) The spend under the limit. Touches `llm-usage-totals-policy.test.ts`.
  Pick: replace 990,000,000 with 999,999,999. Tag: decided (the last value accepted).
- [N:ai] Assumed: (L5-g) The first `retryAfter` refused. Touches `llm-call.test.ts`. Pick:
  30,001 ms, because the header's HTTP-date form gives a delay in milliseconds
  (`repos/effect/packages/effect/src/http/Headers.ts:787-790,825-828`, read through
  `repos/effect/packages/ai/anthropic/src/internal/errors.ts:191-200`). Departs from the list's
  wording. Tag: decided.
- [N:ai] Assumed: (L5-h) Where the path reading lives. Touches `packages/testing/schema.test-util.ts`.
  - The options: one shared `issuePathsOf`; or L3.4's local `formatIssue` and ternary copied into
    five files.
  - Pick: shared (`test-support-lives-with-its-users`).
  - L3.4's own copy in `config-fields.test.ts` stays as it is, because that file is L3's (For
    Later).
  - Untagged; new in this revision.
- [N:ai] Assumed: (L5-i) Whether `issuePathsOf` is a new unit under rail 4. The lab says "a test
  file is none" and does not mention a test-support export.
  - The options: run the step whole; or a skeleton round first, with a body that dies when run.
  - Pick: whole. The helper is 4 lines, and the five files that call it are its tests.
  - Untagged; new in this revision.

### Notes

[N:ai] L5.2 (OWNER): Decision 2 is B, Decision 3 is A and Q1 is C. The step adds two rule details
on the owner's word, one in `assertion-sees-what-it-claims`, one in `effect-test-comparators`. It
builds after step L3 lands, whose test files it edits: its branch then merges L3's.

[N:ai] Built at L5.5 and L5.6 before L3 landed, on the owner's "run in parallel" of 2026-12-18,
on the lab branch with L2, L7, L9, L11 and L12 merged in (L5.4); L3's test files meet L5's at the
merge. L5.5 wrote the two rule details. All 15 rows are done and no case turned red, so the
step showed no bug in the source.

[N:ai] Reviewed to L5.6: Intent, Hunt and two Rules groups. No row missed and nothing unasked.
Fixed at L5.7: the confirmation case types the symlink, so a question naming the typed path
fails (seen red under that mutation); the S3 recorder keeps the whole input, `Bucket` with it
(red under `Bucket: 'other'`); the unique violation is compared by its typed `constraint`, not
by a substring of the driver's text; the detail of `assertion-sees-what-it-claims` says "values
it places in it" and its why sits in Purpose; L5.6's message named `make check` without a
result, given in L5.7's. Declined, no rule line asks it: the S3 case states 1000 by value, as
a case states the limit it checks. `make check` at L5.7 (`3958c963e1`), by me: exit 0, 483 unit
and 127 e2e passed. Not verified: a mutation of the e2e assertion; the S3 case at a batch size
over 1000.

[N:ai] Drafted on the branch `refactor/rules-alignment-L3` at `6be09ffcb0`, and revised at
`cbc5a164fa` (L3.4) after the Rules and Design passes.

What was shown by a run:

- My scratch probes in `/private/tmp/claude-501/s/430711386101/scratchpad/shape-L5-rev/`, run by
  `bun run` against the project's own modules on effect 4.2.1, without a type check:
  - the issue paths of both config layers, `Queues.decodeUrls`, `QueueHandlers.fromConfig` and
    `buildConsume`;
  - the JSON encode of two real wire errors.
- The Design pass's probe: the S3 double type-checks and splits 1001 keys `[1000, 1]`.

Not verified:

- That every case passes. No row was run in the project's test runner. The expected `dir`,
  `image`, `running`, `worktree`, `code`, `'a blank summary'` and `credentials_pkey` come from
  reading the code.
- That `String(defect.reason.cause)` holds `credentials_pkey`. This is claimed from Postgres's
  message for SQLSTATE 23505; nothing ran it.
- That `issuePathsOf` and the `Refusal` table type-check under `tsconfig.base.json`. The tsc
  probes used `strict` and `exactOptionalPropertyTypes` only, and the paths probe ran without tsc.
- Whether floci refuses a `DeleteObjects` of more than 1000 keys (floci is not vendored). Only
  Q1's options A and B depend on it.
- The line estimate.

For Later:

- Class-only failure assertions that the list's strict rows leave out, where the error comes from
  a double: `Cause.TimeoutError` is checked by `instanceOf`, where `assertion-sees-what-it-claims`
  asks for identity. Joins L8 with the log lines there, or this step on the owner's word —
  `packages/aws/queue/__tests__/queue-poll.test.ts:188,212` — open
- `LlmError` compared by part of its message with no class check, in a table of three asks;
  whether the rule's "text a person reads" case covers it —
  `application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:300` — open
- L3.4's local `formatIssue` and its two ternaries read `issuePathsOf` once L5 lands
  (`test-support-lives-with-its-users`) — `packages/config/__tests__/config-fields.test.ts:29-30,87-95,147-155`
  — open
- The `limitedError` helper could take milliseconds as a number, so each row reads like the
  `sentAt` beside it (the Design pass, Speculative) — `kernel/llm/__tests__/llm-call.test.ts:21` —
  open
- The S3 recorder could type its `Ref` as the SDK's `Delete` input instead of `unknown`, so a
  wrong expected shape fails tsc; not checked whether `@effect-aws/client-s3` re-exports that type
  (the Design pass, Speculative) — `packages/aws/s3/__tests__/s3.client.test.ts` — open

Unverified: the green run of every row; the `credentials_pkey` text in the driver's cause;
`issuePathsOf` and the `Refusal` type under `tsconfig.base.json`; floci's limit on
`DeleteObjects`; the line estimate.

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
