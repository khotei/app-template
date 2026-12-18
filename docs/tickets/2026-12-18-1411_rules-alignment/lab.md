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
| L7 | The exported names: the verbs of `verb-marks-the-kind-of-work` (12), `Transaction` → `DbTransaction`, `RowCodec` → `SchemaRowCodec`, the layers' names · visible: `git grep -w` of each old name empty | right | build | in progress |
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

### Shape

Drawn from `refactor/rules-alignment-L7` at `34e5ef6bb0`, in
`.claude/worktrees/rules-alignment-L7-names`, then revised on the Rules and Design reviews of the
draft. Every line number is of `34e5ef6bb0` unless it names L3's branch.

**Goal.** Each exported or shared name the list marks takes the form its rule asks, and every
caller is renamed with it; no behaviour changes. **Visible:** the commands under *Check* print what
they name, and `make check` passes.

**Places this step ends: 32 of the 34 the list (and lab.md Context) holds under these rules.**

| Rule | Listed | L7 | Elsewhere |
|---|---|---|---|
| `verb-marks-the-kind-of-work` | 13 (11 + the two `aggregate`) | 12 | 1 to L4 (`ensureLinked`, Decision 7) |
| `one-concept-one-form` | 2 | 2 | |
| `operations-grouped-by-meaning` | 4 | 4 | |
| `service-key-is-unique-by-its-path` | 2 | 2 | |
| `layers-are-statics-of-their-service` | 6 | 5 | 1 is L3's (`message-queue.ts:97`, `layerClientFromConfig`) |
| `static-calls-static-by-class-name` | 6 | 6 | |
| `argument-shapes-derive-from-the-model` | 1 | 1 | |
| **Total** | **34** | **32** | **2** |

**Already there:**

- The neighbours the two group renames copy: `DbColumn`, `DbFilter`, `DbQuery`, `DbClient`,
  `DbMigration` (`packages/db/db-column.ts:11`, `db-filter.ts:20`, `db-query.ts:8`,
  `db.client.ts:6`, `db-migrate.ts:10`); `SchemaCodec`, `SchemaId`
  (`packages/schema/schema-codec.ts:4`, `schema-id.ts:3`).
- The name `signUrl` is already used for this act at the one caller
  (`kernel/data/file/file.repository.ts:63`).
- `LlmUsageCost.build` sits beside `estimate` (`llm-usage-cost.ts:8`). `build<What>` for a second
  derivation of one value:
  `application/supporting/usage/domain/llm-usage-period/llm-usage-period-state.ts:10,17`
  (`buildOpenFrom`, `buildCurrent`).
- `to<Result>` conversions: `kernel/llm/llm-call.ts:14,20` (`toUnfinishedError`, `toLlmError`),
  `apps/api/request/request-middleware.layer.ts:18`.
- `sum` is already the verb of the `Store` and `Repository` rows of `name-carries-its-role`
  (`.claude/rules/principles/names.md:57-58`); `count` sits beside it in code
  (`application/core/chat/data/run.repository.ts:24`, `run-store.service.ts:44`).
- Test layers named `<Subject>Test` / `layer<Subject>Test(…)`: `layerMessageQueueTest`
  (`packages/aws/queue/__tests__/testing/queue.test-fake.ts:8`), `layerRefusingQueueTest`
  (`application/core/chat/__tests__/testing/chat-queue.test-fake.ts:23`), `RepliesTest`'s
  neighbour `RepositoriesTest` (`application/core/chat/__e2e__/data/chat.repository.e2e.ts:15`).
- A derived argument type in a service's file: `LlmPriceWhere =
  Types.Simplify<Pick<LlmPrice, 'model'>>`
  (`application/supporting/usage/services/llm-price/llm-price-store.service.ts:15`);
  `Types.Simplify` at the pin: `repos/effect/packages/effect/src/Types.ts:270-272` (effect 4.2.1).
- Top-level fixed values: exported `logLevel` (`kernel/config/config.ts:7`), unexported
  `pricingSection` (`application/supporting/usage/adapters/llm-price-page.client.ts:30`).
- A static arrow that names its own class: `ChatContextTokenizer.usageTokensSize`
  (`chat-context-tokenizer.ts:37`), `LlmCall.retryAfterOf` (`llm-call.ts:28`).
- None of the new names exists yet, on L7 or on L3: `git grep -nw -e DbTransaction -e
  SchemaRowCodec -e buildUsageTokensSize -e buildTokensSize -e buildWithContext -e buildEstimated
  -e getRetryAfter -e getQueueName -e toHandledOf -e toQueueHandlers -e buildRenewedKeys -e
  layerApiClientTest -e layerSqsSendsTest -e layerSqsTest -e RepliesTest -e
  layerSqsDeliveringOnceTest -e appEnvFileName -e projectName -e pricingPageUrl -e
  deleteBatchSize -- application apps kernel packages runtime scripts` prints only the local
  `signUrl` of `file.repository.ts:63,67,73`. `-w sum` prints Drizzle's imported `sum` at
  `llm-usage.repository.ts:1,15`, which a property key `sum:` does not shadow, and prose.

**Decisions:**

1. **[Q:ai] The `Transaction` → `DbTransaction` rename turns the lint gate red unless six Biome
   strings change.** The owner's "forget about biome" pulls against `one-change-per-commit`
   (strict: each commit green under `make check`, whose `lint` runs `bunx biome`, `Makefile:158`).
   Both instructions are the owner's ("3. B" asked for the rename), so `two-rules-pull-apart`
   leaves the pick to the owner. `.misc/lint/biome.base.json:352,489,542,588,638,688` each admit
   only `importNamePattern: "Transaction"` of `@app-template/packages/db`, with
   `invertImportNamePattern: true`. Biome 2.6.8 matches that name whole. A probe in the scratchpad
   held that one entry and ran the worktree's `node_modules/.bin/biome lint`: it refused
   `import { DbTransaction }` ("× only Transaction", 1 error) and admitted
   `import { Transaction }`.
   ```diff
   // .misc/lint/biome.base.json:352 (and :489, :542, :588, :638, :688; each message the same)
   - "importNamePattern": "Transaction",
   + "importNamePattern": "DbTransaction",
   ```
   - **A (recommended):** change the six patterns and their six messages to `DbTransaction` in the
     rename's commit: 12 lines, one find-and-replace, no other Biome work. Cost: one edit of a
     config the owner plans to remove; it bends "forget about biome" for these 12 lines alone.
   - **B:** the `Transaction` rename waits until Biome is gone, and `RowCodec` → `SchemaRowCodec`
     lands alone. Cost: one of the two places of the owner's "3. B" stays open as a `Later` line,
     and a second pass over 11 code files and 14 doc lines comes then.
   - **Q1. Do I change the six strings in the rename's commit (A)?**

2. **First of its kind (two forms), each read from its rule's text** (`tier-sets-how-a-rule-is-read`,
   a pass that brings accepted code in line).
   - A pure `get<Field>`: `getRetryAfter`, `getQueueName`. Searched `git grep -nE "(readonly|const)
     get[A-Z][A-Za-z]* = "`: 18 lines, each an effectful read (`getOne`, `getMany`, `getCurrent`, …),
     none a pure field read.
   - A static `Layer` arrow that names its own class:
     `Layer.effect(this, this.make(models))` → `Layer.effect(ChatAssistant, ChatAssistant.make(models))`.
     Searched `git grep -nE "Layer\.(effect|succeed)\([A-Z]\w+, [A-Z]\w+\.(make|of)" -- application apps kernel packages runtime scripts`: no hits. The draft had not
     compiled this form, so I probed it. Three classes in the scratchpad had the shapes of
     `ChatAssistant.layer` (a `make` with an argument, no return annotation), `AppQueueUrls.layerTest`
     and `Transaction.layerTestAround`, each static arrow naming its class. effect-tsgo
     `7.0.2+effect-tsgo.0.77.1` checked them with the Effect language service on. It raised nothing
     on the three. It refused the two controls: a layer assigned to the wrong service's type
     (TS2375), and `Effect.fail(1 as unknown)`, which only the plugin refuses (TS377030
     `anyUnknownInErrorContext`). So the plugin was on.

   The rules decide both, so neither is a question. No row touches the data model: no table,
   column or model field changes.

3. **Never deferred: none.** No stored record, secret or deployed name moves. The service key
   `'@app-template/packages/db/Transaction'` → `'…/DbTransaction'` is an in-process key; the
   queue names `getQueueName` reads stay the same; `'app-template'` keeps its value as a top-level
   constant; no environment is deployed (`docs/knowledge/roadmap.md:145`, "Built, never run on
   AWS.").

4. **[N:ai] Assumed (L7-a), open: the merge order with the steps built in parallel, L3 first
   among them.** L3's local branch holds commits L3.3–L3.9 that edit 7 of this step's files
   (`git diff --stat 34e5ef6bb0...refactor/rules-alignment-L3`: 88 insertions and 46 deletions in
   those 7). The overlaps: one hunk of L3 rewrites `kernel/config/app-env.ts` lines 1–47, where
   `fileName` now sits at `:16`, and L7 deletes it; L3 changes `docs/knowledge/architecture.md:335`
   and `:349`, while L7 changes `:336` and `:349`. The conflict is claimed: no L7 commit exists to
   merge yet. L3 adds no caller of an old name: each old name's `git grep -lw` file count is the
   same on `34e5ef6bb0` and on `refactor/rules-alignment-L3`. L3 does add one new place:
   `ConfigWriter.layer` (`packages/config/writer/config-writer.ts:31-35` on L3), a static arrow
   with `Layer.effect(this, this.make(options))`. L9, L11 and L12 have branches at `34e5ef6bb0`
   with no commits yet.
   ```
   now (draft): L7 merges after L9, L11, L12; L3 unnamed
   would become: L7 builds now in parallel → merges into the lab branch last of L3, L9, L11, L12,
                 after one merge-forward round (as L3.6 did) that takes their side in each
                 conflict and reapplies its renames by text
   ```
   - **A (recommended):** as above. `ConfigWriter.layer` goes to L3 through the main session,
     as L5's `layerS3Deletes` does: `Layer.effect(ConfigWriter, ConfigWriter.make(options))`.
     If L3 closes without that edit, L7 converts it at its merge-forward, and the static-`this`
     scan under *Check* finds it. Cost: L7's PR waits for four steps. Its merge-forward
     resolves conflicts in up to ~45 shared files (below, *Shared*), each a renamed line beside
     another step's edit, done by redoing the rename.
   - **B:** L7 merges as soon as it is green, and each later step merges the lab branch forward.
     Cost: four steps each resolve conflicts in their own files and rename any caller they add
     of an old name. Their checks do not grep the old names, so a caller they add could keep
     one unnoticed.
   - **Q2. Do I build L7 now and merge it last, after one merge-forward round (A)?**

5. **[N:ai] Assumed (L7-b), open: the docs for people and the README figures follow the
   renames.** The `CLAUDE.md` lines are decided (item 7). The open part covers the current-state
   lines of `docs/knowledge/`: `architecture.md:88,333,336,339,349,515,516,670`,
   `database.md:6,51,112,121,124,129,288,303,304`, `glossary.md:87,205-208,405,506,631`,
   `tooling.md:95` and `ai.md:58`. It also covers the README figures' source and output:
   `.misc/readme/build.py:480,563`, `module-design.svg:89` and `patterns.svg:43`, edited by hand.
   ```
   now:          .misc/readme/module-design.svg:89  and <tspan class="code">Transaction</tspan>,
   would become:                                    and <tspan class="code">DbTransaction</tspan>,
   ```
   - **A (recommended):** all of them follow, in the commit of their rename. Cost: about 30 doc
     lines. Whether the SVG boxes fit two and six more characters is not verified.
   - **B:** `docs/knowledge/` follows, and the README figures stay as they are, as a `Later` line.
     Cost: the README shows `Transaction` and `RowCodec` until that line is done.
   - The roadmap stays either way. Its lines are records or `Later` items
     (`roadmap.md:157,528,541,723,1051,1057,1113-1114,1306`). The items this step ends (`:1051`
     and `:1057` in their verb half, `:1113`) go to the owner at the lab's close.
   - **Q3. Do the docs and the README figures follow the renames (A)?**

6. **[N:ai] Assumed (L7-d), open: the four new top-level constants' names.**
   ```ts
   // now                                                   // would become
   AppEnv.fileName          (kernel/config/app-env.ts:27)       export const appEnvFileName = 'app.env'
   ResourceName.project     (runtime/common/resource-name.ts:3) export const projectName = 'app-template' as const
   LlmPricePage.url         (llm-price-page.client.ts:92)       const pricingPageUrl = 'https://…/pricing.md'
   ObjectDelete.batchSize   (s3.client.ts:132)                  const deleteBatchSize = 1000
   ```
   - **A (recommended):** each new name is the static's name plus the noun its class gave it, so
     the name still says whose value it is, as `one-concept-one-form` keeps the noun. Cost: none
     beyond the rename.
   - **B:** the bare names `fileName`, `project`, `url`, `batchSize`. Cost: they collide with
     locals and fields readers meet beside them (`fileName` the field at
     `kernel/data/file/file.entity.ts:6`, `url` the local at `file.repository.ts:67`).
   - **Q4. Do I name them `appEnvFileName`, `projectName`, `pricingPageUrl`, `deleteBatchSize`
     (A)?**

7. **Decided by the owner's words and the rules, 6 lines (no question).**
   - **(L7-b), its `CLAUDE.md` part:** `.claude/CLAUDE.md:64`, `application/CLAUDE.md:65,67,96`
     take the new names and nothing else. Decided by `one-home-per-requirement`: the
     instructions name the unit that opens a transaction (`writes.md:38`).
   - **(L7-c):** each `describe('<Group>.<fn>')` and `describe('<method>')` follows its unit, as
     the root `CLAUDE.md` line on a test file's parts asks. The `it` titles stay: the owner's
     standing word is "no case's name changed unless the rule asks it", and no rule asks it. The draft renamed the three e2e titles; that pick is struck.
     ```
     llm-usage.repository.e2e.ts:120,145,168  "aggregate totals …", "aggregate of no rows …"  (kept)
     llm-usage-store.service.test.ts:81       describe('aggregate') -> describe('sum')
     ```
   - **(L7-e):** span names follow their method (`'LlmUsageRepository.sum'`,
     `'LlmUsageStore.sum'`, `'S3Bucket.signUrl'`), as `effect-function-form` asks for
     `Effect.fn('<Holder>.<name>')`. No test reads a span name: a `git grep` of
     `LlmUsageStore.aggregate` and `S3Bucket.url` finds only their declarations.
   - **(L7-f):** the import lines a rename makes longer are reflowed by `make fmt`, since
     `make check` runs every gate. No Biome file is edited for it.
   - **`ensureLinked`** (`scripts/worktree/worktree-policy.ts:26`, `verb-marks-the-kind-of-work`)
     goes to L4. L4's settled design makes it take `GitDirs` and hand back the checked `dirs`,
     which the rule admits. The owner decided it: "7. yes, apply." (Knowledge).
   - **`UserLlmUsageOwner`** (`argument-shapes-derive-from-the-model`) derives from the model.
     The rule's Purpose is at stake: "the model's field list is the one author of every shape a
     method takes". The change adds no type: the interface keeps its name and members, and its
     four users stay the same.
     ```ts
     // now, user-llm-usage-meter.service.ts:15-18
     export interface UserLlmUsageOwner { readonly userId: UserId; readonly purpose: LlmUsagePurpose }
     // would become
     export type UserLlmUsageOwner = Types.Simplify<Pick<LlmUsage, 'userId' | 'purpose'>>
     ```

   **No row adds code, a type, a helper or a test.** Each row renames, moves a declaration within
   its file, or replaces one declaration with a derived one of the same name. So the owner's
   question "is it needed at all" has no place here.

**Examples:** none. This is a form step and changes no behaviour, so no case is asked for, and no
case's name changes (Decisions 7, L7-c).

**Rows** (each `old -> new`, then the count of like places; neighbours as cited):

*Commit 1: the groups named by their files (`one-concept-one-form` 2,
`static-calls-static-by-class-name` 1)*

- **`packages/db/db-transaction.ts:4`** `one-concept-one-form`: `export class Transaction` ->
  `export class DbTransaction`, and its key `'@app-template/packages/db/Transaction'` ->
  `'@app-template/packages/db/DbTransaction'` (`service-key-is-unique-by-its-path`). Neighbour
  `packages/db/db-filter.ts:20`. Callers: 11 code files, 37 lines (`packages/db/index.ts:6`,
  `db-transaction.e2e.ts` with its `describe('Transaction')`, `chat-aggregator.service.ts`, the
  re-export at `chat.test-layer.ts:31`, two chat tests, `user-store.service.ts`,
  `user.test-layer.ts`, `llm-price-refresher.service.ts` and its test). Local `transaction`
  variables stay.
- **`packages/db/db-transaction.ts:28-31`** `static-calls-static-by-class-name`:
  `Layer.succeed(this, this.of({ run: … }))` inside the arrow `layerTestAround` ->
  `Layer.succeed(DbTransaction, DbTransaction.of({ run: … }))`. `:19` and `:22` are initializers,
  outside the rule, and keep `this`. Neighbour `chat-context-tokenizer.ts:37`.
- **`packages/schema/schema-row-codec.ts:89`** `one-concept-one-form`: `export class RowCodec` ->
  `export class SchemaRowCodec`. Neighbour `packages/schema/schema-codec.ts:4`. Callers: 12 code
  files, 48 lines (`packages/schema/index.ts`, the three `describe('RowCodec.…')` of its test, six
  Stores in `application/*`, three chat model tests).
- **Instruction lines** (4): `.claude/CLAUDE.md:64`, `application/CLAUDE.md:65,67,96` -> the new
  names, nothing else in the lines (Decisions 7).
- **Docs for people** naming them, under Decisions 5 A: `architecture.md:88,333,336,515,516,670`,
  `database.md:6,51,112,121,124,129,288,303,304`, `glossary.md:87,631`, `tooling.md:95`, and
  `.misc/readme/build.py:480,563`, `module-design.svg:89`, `patterns.svg:43`.
- **`.misc/lint/biome.base.json`**: the six patterns and six messages, under Decisions 1 A only.

*Commit 2: the verbs (`verb-marks-the-kind-of-work` 12)*

- **`application/core/chat/domain/chat/chat-context-tokenizer.ts`** (3 places):
  - `usageTokensSize` -> `buildUsageTokensSize` (`:21`; callers `:37`,
    `chat-replier.service.ts:62`; test `:20,22`);
  - `tokensSize` -> `buildTokensSize` (`:31`; caller `:54`; test `:26,28,32`);
  - `withContext` -> `buildWithContext` (`:80`; callers `chat-context-builder.service.ts:67,89`;
    test `:150,154,160`; `docs/knowledge/ai.md:58`).

  The local `tokensSize` (`:52`) and `isOverLimit`'s parameter (`chat-context-policy.ts:6-8`) are
  values and stay. Neighbours `chat-state.ts:20` (`build`) and `message.util.ts:23`
  (`buildOpening`).
- **`application/supporting/usage/domain/llm-usage/llm-usage-cost.ts:24`**: `estimate` ->
  `buildEstimated`; caller `llm-usage-pricing.ts:65`; test `llm-usage-cost.test.ts:24,31`. The
  noun "estimate" in `llm-usage-pricing.ts:57` and in `llm-usage-pricing.test.ts:56` stays.
  Neighbours `:8` (`build`) and `llm-usage-period-state.ts:10`.
- **`kernel/llm/llm-call.ts:22`**: `retryAfterOf` -> `getRetryAfter`; callers `:28`, `:46`. First
  of its kind (Decisions 2).
- **`packages/aws/queue/queues.ts`** (3 places, all unexported):
  - `nameOf` -> `getQueueName` (`:28`; `:264`, `:318`, `:355`);
  - `asOwn` -> `toHandledOf` (`:182`; `:254`, `:270`);
  - `asComplete` -> `toQueueHandlers` (`:190`; `:254`, `:262`).

  Neighbour `llm-call.ts:20` (`toLlmError`).
- **`packages/schema/schema-row-codec.ts:47`**: `renewedKeys` -> `buildRenewedKeys`; caller
  `:108`. Neighbour `chat-assistant.llm.ts:51` (`buildMessage`).
- **`packages/aws/s3/s3.client.ts:173`**: `readonly url:` -> `readonly signUrl:`; at `:279`
  `const url = Effect.fn('S3Bucket.url')` -> `const signUrl = Effect.fn('S3Bucket.signUrl')`;
  the return at `:312`. Caller `kernel/data/file/file.repository.ts:63`: `bucket.url(…)` ->
  `bucket.signUrl(…)`. Neighbour: that caller's own name.
- **`aggregate` -> `sum`** (2 places; 9 files, 22 lines renamed):
  - `application/supporting/usage/data/llm-usage.repository.ts:17,36,51`: the doc, the member, and
    the span `'LlmUsageRepository.sum'`. The SQL comment at `:53`, "An aggregate with no
    `GROUP BY`", stays.
  - `services/llm-usage/llm-usage-store.service.ts:28,47-48,58`: the span `'LlmUsageStore.sum'`.
  - Callers: `llm-usage-global-budget-limiter.service.ts:32`,
    `user-llm-usage-calculator.service.ts:29`.
  - Doubles and calls: `llm-usage-store.service.test.ts:81` (`describe`), `:95`, `:113`;
    `llm-usage-global-budget-limiter.service.test.ts:54`; `user-llm-usage-calculator.service.test.ts:81`;
    `user-llm-usage-limiter.service.test.ts:65,92`; `llm-usage.repository.e2e.ts:129,153,173`.
    The `it` titles at `:120,145,168` and the local `aggregated` (`llm-usage-store.service.test.ts:95`)
    stay.

  Neighbour `run-store.service.ts:44` (`count`). The glossary under Decisions 5 A:
  - `glossary.md:205-208`: "**Aggregate** (the verb)" -> "**Sum** (the verb)", `aggregate<By>`
    -> `sum<By>`, `_Avoid_: Sum, total, summarise` -> `_Avoid_: aggregate (the verb), total,
    summarise`, and "Not DDD's aggregate, a noun." dropped;
  - `:405`: ", nor the verb aggregate, a read of totals" dropped;
  - `:506`: "which `aggregate` returns" -> "which `sum` returns".

*Commit 3: layers, keys, fixed values and the owner type (`layers-are-statics-of-their-service` 5,
`service-key-is-unique-by-its-path` 2, `static-calls-static-by-class-name` 5,
`operations-grouped-by-meaning` 4, `argument-shapes-derive-from-the-model` 1)*

- **Test layers** -> `layer<Subject>Test(…)` / `<Subject>Test` (5 places, 9 files, 24 lines):
  - `apps/rest-api/__tests__/testing/rest-api.test-layer.ts:23`: `layerApiClient` ->
    `layerApiClientTest`. Callers `:52`, `apps/api/__tests__/identity/identity.handler.test.ts:7,59`,
    `apps/api/__tests__/testing/api.test-layer.ts:10,71`, `apps/e2e/testing/stand.test-layer.ts:10,66`;
    `docs/knowledge/architecture.md:339`.
  - `packages/aws/queue/__tests__/message-queue.test.ts:47`: `layerSqsSends` ->
    `layerSqsSendsTest` (`:71`).
  - `queue-poll.test.ts:56`: `layerSqs` -> `layerSqsTest` (7 calls).
  - `queues.test.ts:56`: `RepliesLayer` -> `RepliesTest` (`:91`).
  - `__tests__/testing/queue.test-fake.ts:24`: `layerSqsDeliveringOnce` ->
    `layerSqsDeliveringOnceTest` (`testing/index.ts:3`, `queues.test.ts:24,98`).

  Neighbour `queue.test-fake.ts:8`.
- **`packages/aws/queue/__tests__/queues.test.ts:47,52`**, the keys (classes at `:45,50`):
  `'@app-template/packages/aws/queue/Replies'` ->
  `'@app-template/packages/aws/queue/__tests__/Replies'`, and `Database` the same. Neighbour
  `rest-api.test-layer.ts:9` (`'@app-template/apps/rest-api/__tests__/testing/ApiClient'`).
- **Static arrows that name `this`** -> the class (5 places):
  - `chat-assistant.llm.ts:174`: `Layer.effect(this, this.make(models))` ->
    `Layer.effect(ChatAssistant, ChatAssistant.make(models))`;
  - `apps/queues/queues.ts:43-44`: -> `Layer.succeed(AppQueueUrls, urls)`;
  - `rest-api.test-layer.ts:11-12`: -> `ApiClient`; `:44-48`: -> `StrangerApiClient`;
  - `packages/aws/s3/s3.client.ts:315-317`: -> `Layer.effect(S3Bucket, S3Bucket.make(options))`.

  `queues.ts:50-53` (`layerFromConfig`) is an initializer and stays. Neighbour
  `chat-context-tokenizer.ts:37`. The form compiles under effect-tsgo (Decisions 2).
- **Fixed values to top-level constants** (4 places; names under Decisions 6):
  - `kernel/config/app-env.ts:26-27` (on L3 `:15-16`, found by text): `AppEnv.fileName` ->
    `export const appEnvFileName = 'app.env'`, keeping its doc. Readers
    `runtime/common/app-env.ts:110`, `scripts/scripts-app-env.ts:6`,
    `docs/knowledge/architecture.md:349`.
  - `runtime/common/resource-name.ts:3`: `ResourceName.project` ->
    `export const projectName = 'app-template' as const`. Readers `runtime/app.stack.ts:161`,
    `runtime/app.e2e.stack.ts:25`. The class doc (`:1`) would turn false, so it splits:
    `/** How this app names its AWS resources: its stacks by the project, a dead-letter queue by
    its queue. */` -> on the constant, `/** The project's name, which names its stacks. */`; on
    the class, `/** How this app names a dead-letter queue: by its queue. */`.

    Both neighbour `kernel/config/config.ts:7`.
  - `llm-price-page.client.ts:92`: `LlmPricePage.url` -> `const pricingPageUrl` (reader `:133`).
  - `s3.client.ts:132`: `ObjectDelete.batchSize` -> `const deleteBatchSize = 1000`, keeping its
    doc (reader `:307`). The class doc (`:129`) would turn false:
    `/** A delete of many keys: how many one request takes and whether S3 kept any. */` ->
    `/** A delete of many keys: whether S3 kept any. */`.

    Both neighbour `llm-price-page.client.ts:30`.
- **`application/supporting/usage/services/facade/user-llm-usage-meter.service.ts:15`**:
  Decisions 7. Users `:27,38`, `usage/index.ts:9` and two test files keep the name. Neighbour
  `llm-price-store.service.ts:15`. `type Types` is imported from `effect`, and the `UserId` and
  `LlmUsagePurpose` imports drop if unused.

**Renames by name** (`git grep -lw <name> -- application apps kernel packages runtime scripts` at
`34e5ef6bb0`; for a common word, the qualified pattern; L3 and L5 callers checked on
`refactor/rules-alignment-L3` and `refactor/rules-alignment-L5`):

| Old -> new | Code files | Instruction and doc lines | L3 / L5 callers |
|---|---|---|---|
| `Transaction` -> `DbTransaction` | 11 (+ `application/CLAUDE.md`) | `.claude/CLAUDE.md:64`; `application/CLAUDE.md:65,96`; `architecture.md:88,333,670`; `database.md:6,303,304`; `glossary.md:87,631`; `tooling.md:95`; `build.py:480`; `module-design.svg:89`; Biome 12 lines; roadmap `:157,541,723` kept | none / none |
| `RowCodec` -> `SchemaRowCodec` | 12 (+ `application/CLAUDE.md`) | `application/CLAUDE.md:67`; `architecture.md:336,515,516`; `database.md:51,112,121,124,129,288`; `build.py:563`; `patterns.svg:43`; roadmap `:528,1306` kept | none / none |
| `usageTokensSize` -> `buildUsageTokensSize` | 3 | none | none / none |
| `ChatContextTokenizer.tokensSize` -> `buildTokensSize` | 2 (`-lw` 5, with locals) | none | none / none |
| `withContext` -> `buildWithContext` | 3 | `ai.md:58` | none / none |
| `LlmUsageCost.estimate` -> `buildEstimated` | 3 (`-lw` 4, with a noun) | roadmap `:1051` kept | none / none |
| `retryAfterOf` -> `getRetryAfter` | 1 | roadmap `:1057` kept | none / none |
| `nameOf`, `asOwn`, `asComplete`, `renewedKeys` | 1 each | none | none / none |
| `S3Bucket.url` -> `signUrl` | 2 | none | none / none (L5's `s3.client.test.ts` is not on its branch yet) |
| `aggregate` -> `sum` | 9 (`-lw` 10, with `chat-aggregator.service.ts:33`) | `glossary.md:205-208,405,506`; roadmap `:1113-1114` kept | none / none |
| `layerApiClient` -> `layerApiClientTest` | 4 | `architecture.md:339` | none / none |
| `layerSqsSends`, `layerSqs`, `RepliesLayer` | 1 each | none | none / none |
| `layerSqsDeliveringOnce` -> `…Test` | 3 | none | none / none |
| `AppEnv.fileName` -> `appEnvFileName` | 3 | `architecture.md:349` (L3 edits the same line) | none new / none |
| `ResourceName.project` -> `projectName` | 3 | none | none / none |
| `LlmPricePage.url`, `ObjectDelete.batchSize` | 1 each | none | none / none |

For each name the count on L3 equals the count on `34e5ef6bb0`, which my loop over both refs
printed. L5's local branch changes only `lab.md` (`git diff --stat 34e5ef6bb0...refactor/rules-alignment-L5`:
1 file).

**Shared with steps built in parallel, found by text at the merge** (the order: Decisions 4):

- **L3** (local commits L3.3–L3.9, not yet in the lab branch): `kernel/config/app-env.ts`,
  `runtime/common/app-env.ts`, `runtime/app.stack.ts`, `apps/queues/queues.ts` (L3 at `:52`, L7 at
  `:43-44`), `.claude/CLAUDE.md` (L3 at `:15-16`, L7 at `:64`), `docs/knowledge/architecture.md`
  (L3 at `:335,349`, L7 at `:336,349`), `packages/aws/queue/__tests__/message-queue.test.ts` (L7
  renames `:47,71`). The place passed to L3: `ConfigWriter.layer`, `Layer.effect(this,
  this.make(options))` -> `Layer.effect(ConfigWriter, ConfigWriter.make(options))`
  (`packages/config/writer/config-writer.ts:35` on L3).
- **L5** (Shape settled, no code yet): `queues.test.ts` (L5 after `:140`, `:166`),
  `message-queue.test.ts` (L5 `:189-196`). Its new `packages/aws/s3/__tests__/s3.client.test.ts`
  calls `S3Bucket.layer` (name kept) and states 1000 by value. It declares
  `layerS3Deletes(asked)`, which `layers-are-statics-of-their-service` names
  `layerS3DeletesTest(asked)`; the main session passes that to L5.
- **L9**: `db-transaction.ts`, `db-transaction.e2e.ts`, `packages/db/index.ts`,
  `schema-row-codec.ts` and its test, `packages/schema/index.ts`.
- **L11**: `chat-context-tokenizer.ts` and its test, `chat-context-builder.service.ts`,
  `chat-replier.service.ts`, `chat-assistant.llm.ts`, `chat-aggregator.service.ts`, the three chat
  Stores, three model tests, `chat.test-layer.ts`, two service tests.
- **L12**: `llm-usage-cost.ts` and its test, `llm-usage-pricing.ts`, the usage repository, Store,
  limiter and calculator and their tests, `user-llm-usage-meter.service.ts`,
  `llm-price-page.client.ts`, `llm-price-refresher.service.ts` and its test,
  `user-store.service.ts`, `user.test-layer.ts`.

**Skipped:**

- Places resting on Biome: none of the list's places. The one Biome edit is Decisions 1.
- Owned by another step, 2:
  - `packages/aws/queue/message-queue.ts:97` `layerClient` (L3's `layerClientFromConfig`);
  - `scripts/worktree/worktree-policy.ts:26` `ensureLinked` (L4, Decisions 7).
- Found outside the list and not drawn: 15 test `Layer`s that `layers-are-statics-of-their-service`
  would name `<Subject>Test` or `layer<Subject>Test(…)`. They go to `Later` on the owner's word.
  - Constants: `chat-messager.service.test.ts:76,79,88,93` (`usagesPassing`, `usagesRefusing`,
    `budgetsPassing`, `budgetsRefusing`); `apps/e2e/testing/stand.test-layer.ts:38,66` (`Apps`,
    `Browsers`); `packages/db/__tests__/testing/e2e/postgres.test-layer.ts:31` (`LiveClock`);
    `scripts/__tests__/stage/start-app.command.test.ts:32` (`treeDotEnv`).
  - Functions of options:
    `llm-usage-global-budget-limiter.service.test.ts:17`,
    `user-llm-usage-calculator.service.test.ts:33`, `user-llm-usage-limiter.service.test.ts:32`,
    `user-llm-usage-meter.service.test.ts:118`, `llm-usage-period-calculator.service.test.ts:14`
    (each `<unit>Over`), `llm-price-refresher.service.test.ts:48` (`refreshOver`),
    `apps/queues/__tests__/chat/chat-initialized.handler.test.ts:18` (`titlingWith`).

  Two searches found them: `git ls-files | grep -E "(__tests__|__e2e__|apps/e2e/)" | xargs grep -nE
  "^(export )?const \w+ = Layer\."`, less the names ending in `Test`, and the Rules review's read.
  I read each line and saw that it builds a `Layer`. The list may still miss a function whose
  body starts on a later line.

**Assumed** (each also under Decisions):

- [N:ai] Assumed: (L7-a) open, Decisions 4.
- [N:ai] Assumed: (L7-b) open in its docs and README part, Decisions 5; its `CLAUDE.md` part
  decided, Decisions 7.
- [N:ai] Assumed: (L7-c) decided, Decisions 7: each `describe` follows its unit, and the `it`
  titles stay (struck: "the three e2e cases … -> 'sum totals …'").
- [N:ai] Assumed: (L7-d) open, Decisions 6.
- [N:ai] Assumed: (L7-e) decided, Decisions 7.
- [N:ai] Assumed: (L7-f) decided, Decisions 7.

**Commits** (3). Sizes come from counting the rows' lines, with a renamed line counted as one
removed and one added; I did not measure them:

| # | Subject | Files | `--stat` lines, code and tests | with docs |
|---|---|---|---|---|
| 1 | `:recycle: refactor(rules-alignment): L7.<r> Name the db and schema groups by file` | 23 code + 4 `CLAUDE.md` + 4 docs + 3 README + Biome | ~180 | ~270 |
| 2 | `:recycle: refactor(rules-alignment): L7.<r> Name each function by its work` | 21 + 2 docs | ~125 | ~140 |
| 3 | `:recycle: refactor(rules-alignment): L7.<r> Name test layers and place fixed values` | 20 + 1 doc | ~140 | ~145 |

Each commit compiles and passes alone, since a rename touches every caller in its commit. The
files are disjoint except `schema-row-codec.ts` (1, 2), `s3.client.ts` (2, 3) and
`architecture.md` (1, 3), each edited in sequence. Each body gives the reading order: the
declaration, its callers, its tests, its docs. Under Decisions 1 B, commit 1 drops the
`Transaction` rows (about 75 lines). A merge-forward round (Decisions 4 A) comes before them as
`:wrench: chore(rules-alignment): L7.<r> Merge the lab branch`.

**Check** (each run after commit 3, and again after the merge-forward; the expected output follows
each command):

```sh
git grep -nw -e usageTokensSize -e withContext -e retryAfterOf -e nameOf -e asOwn -e asComplete \
  -e renewedKeys -e Transaction -e RowCodec -e layerApiClient -e layerSqsSends -e layerSqs \
  -e RepliesLayer -e layerSqsDeliveringOnce -- ':!repos' ':!docs/tickets' ':!docs/knowledge/roadmap.md'   # nothing
git grep -nE "ChatContextTokenizer\.tokensSize|static readonly tokensSize|LlmUsageCost\.estimate|static readonly estimate|S3Bucket\.url'|bucket\.url\(|readonly url: \(key|AppEnv\.fileName|ResourceName\.project|LlmPricePage\.url|ObjectDelete\.batchSize|interface UserLlmUsageOwner|packages/aws/queue/(Replies|Database)'" \
  -- ':!repos' ':!docs/tickets' ':!docs/knowledge/roadmap.md'   # nothing
git grep -nw aggregate -- application
  # llm-usage.repository.ts:53 (the SQL comment), chat-aggregator.service.ts:33, the three e2e titles (24 lines today)
python3 -I docs/tickets/2026-12-18-1411_rules-alignment/research/found-by/scans/staticthis.py "$PWD"
  # nothing (6 lines today: the six static arrows above; after L3, also ConfigWriter.layer until it converts)
make check
```

The static-`this` check is the lab's tracked scan. It reads a static arrow's body across its
lines, so it also finds what a parallel step adds. The Design review proposed
`git grep -nE "=> *Layer\.(effect|succeed)\($|=> *Layer\.(effect|succeed)\(this"`. On
`34e5ef6bb0` that grep finds only `chat-assistant.llm.ts:174` and `s3.client.ts:317`, and misses
the four arrows whose `this` sits on a later line. L4 checks `ensureLinked`.

**The draft's reviews, decided:**

- **Fixed in the draft:**
  - The test keys are at `queues.test.ts:47,52` (the classes are at `:45,50`).
  - The path of `llm-usage-period-state.ts`.
  - `S3Bucket`'s return is at `:312`, and `layerFromConfig` at `:50-53`.
  - L3's committed state is drawn into Decisions 4 and *Shared*.
  - `ConfigWriter.layer` is passed to L3, with a fallback at the merge-forward.
  - The static-`this` check runs by scan, not over a fixed file list.
  - The two class docs that would turn false are rows.
  - The 8 test layers are added to *Skipped*, for `Later`.
  - The Assumed lines are tagged as the Rules pass tagged them.
  - L7-c keeps the `it` titles by the owner's standing word.
- **To the owner:** the Biome pull (Decisions 1, tag `pull`); the merge order (Decisions 4, the
  Design pass's Strong candidate and tag `open`); the docs and the constant names (Decisions 5
  and 6, tag `open`).

**Declined:**

- **"`static-calls-static-by-class-name` at the six static arrows changes only for the rule's
  letter; ask 'is it needed at all?' first"** (Rules). Declined. Its end under
  `difference-ends-in-rule-or-code` is a change of the code (the rows stay), because the rule
  names these places and its Purpose is at stake:
  - Tier: "form: a static arrow that names `this`, which keeps `this` bound to the class".
  - Purpose: "Naming the class works in every form, so neither the writer nor the reviewer has to
    know which form a static has, and any static may be held as a value".
  - The cleanup weighed the narrowing "nor for an arrow's body"
    (`docs/tickets/2026-12-16-1949_rules-cleanup/research/check-disputes-r3.md:178-200`), and the
    installed rule took the form tier instead.
  - The owner's "is it needed at all" covers a change that adds code, a type, a helper or a test.
    Swapping `this` for the class name adds none.
  - The compile doubt is answered by the effect-tsgo probe (Decisions 2).
- **"`service-key-is-unique-by-its-path` at `queues.test.ts:47,52` changes only for the letter"**
  (Rules). Declined, with the same end, because the Applicability names these keys and the Purpose
  is at stake:
  - Applicability: "those a test declares included".
  - Purpose: "a key built from the path is unique and says where to look".
  - Today's key points to `packages/aws/queue/`, where no `Replies` or `Database` is declared.
  - The change edits two strings and adds nothing.

**Not verified:**

- No rename was applied or compiled. The commits' sizes come from counting the rows, not from a
  measurement.
- The conflicts of L7's merge with L3 come from L3's hunks only, since no L7 commit exists to
  merge. Which lines L9, L11 and L12 will edit is unknown: their branches have no commit past
  `34e5ef6bb0`.
- Whether the README SVG boxes fit `DbTransaction` (+2 characters) and `SchemaRowCodec` (+6)
  without moving their layout, and whether rerunning `.misc/readme/build.py` would rewrite the
  SVGs byte for byte otherwise.
- The effect-tsgo probe of the static arrows used three minimal classes of the same shapes, not
  the six real files.
- `UserLlmUsageOwner`'s derived type equals the interface only by the draft shaper's probe (stock
  `tsc` with a copy of `Types.Simplify`), which I did not rerun; commit 3's `make check` shows it.
- That no dashboard or deployment reads the span names `L7-e` changes: nothing is deployed
  (`roadmap.md:145`), but no search covers tools outside the repository.
- The list of test layers outside the list may miss more (*Skipped*).

### Notes

[N:ai] L7.2 (OWNER): the owner's "ok" of 2026-12-18 took each recommendation: Q1 A (the six
Biome patterns follow the rename), Q3 A (the docs and the README figures follow), Q4 A (the four
constants' names). Decided beside the Shape: L7 merges first after L3, not last; `renewedKeys` is
L9's; `db-transaction.ts:28` and all six static arrows are L7's.

[N:ai] The row that dropped the re-export of `DbTransaction` from `chat.test-layer.ts` is not
built: Biome's override for a module's services' tests refuses `packages/db`, and the owner's
word admits no Biome edit past the six patterns. It is a `Later` line.

[N:ai] Reviewed to L7.4: Intent, Hunt (the range changes a guard, `biome.base.json`) and two
Rules groups. No bug: the service key has no other holder, the six static arrows read their
class only when called, `UserLlmUsageOwner` is the same type by a `tsc` probe, the Biome
patterns refuse what they refused. Three form findings fixed at L7.5: a local named
`aggregated`, a class doc restating its member's, a doc restating `deleteBatchSize`'s value.
`make check` at L7.4, the main session's: exit 0, 480 unit, 127 e2e; at L7.5, the implementer's:
480 and 127, after one rerun of the e2e on `PgConnection: Connection timed out` while other
trees ran theirs. Not verified: that `DbTransaction` and `SchemaRowCodec` fit their boxes in the
two README figures, which were edited by hand and not rendered.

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
