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
| L13 | Form, `apps` (about 71) · visible: as L8 | right | build | done |
| L14 | Form, `runtime` and `scripts` (about 61) · visible: as L8 | right | build | in progress |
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

**Output** (rounds L13.1–L13.14): the form places of `apps`. The workers poll the queues by
`Effect.forEach` over `AppQueues.map((handled) => handled)`, which keeps `map`'s completeness
check; the docs of the two entries and of the test support say their role and their why;
helpers of one case are inlined and recorded calls take named fields; `serveRoutes` is one pipe;
the case that sent U+0000 through two routes is a table of two rows, each titled by its route,
the one place of the form steps where a case's title changes, on the owner's word. No behaviour
changed. Reviewed to L13.7 by Intent, Hunt and Rules (fixes at L13.8) and L13.10 with L13.11 by
Hunt, no finding. Visible: `make check` at L13.13, the merge of L4, L8 and L10, in that round's
message.

## L14 — Form, `runtime` and `scripts` (about 61)

### Shape

### Shape

**The count.** The list is `docs/tickets/2026-12-16-1949_rules-cleanup/research/final/alignment.md`,
tracked on the lab's branch (`git ls-files` lists it). Its tables hold **73 rows** whose path
starts with `runtime/` or `scripts/` (a `grep -cE` over the rows' path column: 73). The row under "Places under two
rules" (`worktree.service.ts:101`, list line 685) repeats rows 220 and 337 and is not counted
again. One more row, `kernel/config/app-env.ts:27` (`appEnvFileName`, list line 431), names
readers here and is counted with them: **74**.

- **19 strict**, owned elsewhere (Skipped).
- **55 form**, this step's:
  - **24 end in code**, 4 of them in Decision 1's group;
  - **26 stay** by the details the owner added to the rules;
  - **1 goes to the owner** (Decision 2, `rebuildTemplate`);
  - **2 are L4's** and **2 were ended by L7**.

L3 ended none of the 55. Each place was found by its text in this tree (`e633aed4be`) and, for
the six files L3 changes, in `refactor/rules-alignment-L3` at **`ff35dcc6e3`**. L3 moved there
from `10de920622`, the commit the reviews read, after they ran. Since then it also edits
`app-env.test.ts` and `worktree.service.ts`, and adds a ninth use of `renames` to
`create-worktree.command.test.ts`. L14 edits neither of the first two files.

**By rule, the 55 form places:**

| Rule | In code | Stay | Owner | Elsewhere |
|---|---|---|---|---|
| `comment-says-why` | 13 | 14 | — | 1 (L4) |
| `effect-function-form` | 1 | 11 | 1 | — |
| `effect-module-for-the-shape` | 4 (Decision 1) | — | — | — |
| `test-support-lives-with-its-users` | 2 | 1 | — | — |
| `absence-spelled-by-its-kind` (form) | 1 | — | — | — |
| `effect-generator-form` | 1 | — | — | — |
| `callback-is-a-lambda` | 1 | — | — | — |
| `case-reads-whole` | 1 | — | — | — |
| `verb-marks-the-kind-of-work` | — | — | — | 1 (L4) |
| `operations-grouped-by-meaning` | — | — | — | 2 (L7) |
| **Total** | **24** | **26** | **1** | **4** |

Decision 1 also draws two edits of `effect-module-for-the-shape` that are not on the list, in
files this step edits anyway: the append at `spawner.test-fake.ts:21`, and `Arr.contains` in the
16 inlined filters. They are counted apart.

**Examples:** none. This is a form step: no behaviour changes and no case is renamed.

**Already there:**

- `projectName` (`runtime/common/resource-name.ts:2`) and `appEnvFileName`
  (`kernel/config/app-env.ts:25`) are already top-level constants: L7 ended the two
  `operations-grouped-by-meaning` places.
- Test-support docs that open with their role, to copy from:
  - `A stub of …` (`application/core/chat/__tests__/testing/chat-queue.test-fake.ts:22`);
  - `A recorder standing in for …` (`chat-repository.test-fake.ts:12`);
  - `A fixture: …` (`chat-queue.test-fake.ts:12`).
- A doc that is only a WORKAROUND paragraph: `packages/aws/queue/queues.ts:186-187`.
- A `/* … */` note on a property of an object literal passed to a library:
  `runtime/app.stack.ts:164-167`.
- Spreading an object built by `UndefinedOr.map`:
  `application/core/chat/__tests__/testing/chat-assistant.test-fake.ts:29`.
- `{ discard: true }`: `application/core/chat/__e2e__/data/chat.repository.e2e.ts:182`.
- A generic `Effect.fnUntraced(function* <R>(…)`:
  `application/core/chat/__tests__/testing/chat.test-util.ts:26`.
- `Effect.forEach` over a list of queue classes: `packages/aws/queue/message-queue.ts:109`.
- `Arr.contains` in a predicate written at the call: `packages/schema/schema-row-codec.ts:84`
  and `packages/aws/queue/__tests__/queue-poll.test.ts:264`.
- `Ref.update(ref, (all) => Arr.append(all, x))`:
  `application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:48` and
  `application/core/chat/__tests__/services/chat/chat-store.service.test.ts:132`.

**Decisions:**

1. **The swaps made only for `effect-module-for-the-shape`. The owner has not said yet whether
   these are wanted.** Six edits are kept apart, so one answer can drop them all. The first four
   are places of the list; the last two are not on it, but sit in files this step edits anyway,
   so leaving them would mean a second edit of those files later.
   - `scripts/llm-price/refresh-llm-price.command.ts:32,33` (list; shared with L3): the
     `Effect.forEach(created, (price) => Console.log(…))` → `…, { discard: true })`.
   - `scripts/__tests__/testing/spawner.test-fake.ts:24` (list):
     `Object.entries(command.options.env ?? {})` → `Rec.toEntries(command.options.env ?? {})`.
     First of its kind (Decision 3).
   - `runtime/app.stack.ts:41` (list; shared with L3 and L4):
     `Effect.all(AppQueues.queues.map((queue) => …))` →
     `Effect.forEach(AppQueues.queues.classes, (queue) => …)`.
   - `spawner.test-fake.ts:21` (not on the list; the clause names "an append `Arr.append`"):
     ```ts
     // now
     Ref.update(calls, (recorded) => [...recorded, [...entries, ...argv]])
     // would become
     Ref.update(calls, (recorded) => Arr.append(recorded, [...entries, ...argv]))
     ```
   - The 16 filters that the inlining of `renames` and `changes` writes (rows below), 9 in
     `create-worktree…` in L3's text and 7 in `remove-worktree…`:
     `(argv) => argv.includes('-m')` → `(argv) => Arr.contains(argv, '-m')`.
     The clause's Applicability puts "a predicate handed to a combinator" outside the clause. So
     here the neighbours pick, not the clause: two predicates written at the call use
     `Arr.contains` (`schema-row-codec.ts:84`, `queue-poll.test.ts:264`), and one callback uses
     `.includes` (`run-move.test.ts:34`).

   **A (recommended): build them.**
   - Cost: about 13 changed lines. The 16 filters are written anyway, so they add no line.
   - No behaviour changes:
     - `{ discard: true }` drops an array nobody reads.
     - `Effect.all` over an iterable calls `forEach` with the same options
       (`repos/effect/packages/effect/src/internal/effect.ts:4819-4820`).
     - `Arr.append` and `Arr.contains` give what the spread and `.includes` give. A `tsc` probe
       compiles the spawner and both filters (Not verified names the probe's limits).
   - A further cost of `app.stack.ts:41`: `Queues.map` (`packages/aws/queue/queues.ts:305-309`)
     loses its last caller.
     - Its doc says it exists "as a stack declares a resource for each".
     - L13 makes the same swap at `apps/e2e/testing/stand.test-layer.ts:40` (the list's row
       there).
     - After both swaps, `git grep -n "queues\.map"` finds only its own case,
       `packages/aws/queue/__tests__/queues.test.ts:71-77`, and the doc at `queues.ts:204-206`,
       which names `queues.map`.
     - `queues.ts` sits in `packages/aws`, which is L8's folder, so this step does not edit it.
       A `Later` line ends it: remove `Queues.map` with its case, or keep it with its doc
       rewritten.

   **B: drop them.**
   - The six edits stay as written, and the filters keep `argv.includes` as moved.
   - The clause takes a detail such as "a global function, a spread or `Effect.all` that does the
     same work stays where it was written".
   - Cost: a rule edit on the owner's word. L9, L11 and L12 already made the same swaps
     (`Struct.keys`, `Num.min`, `{ discard: true }`), so the detail contradicts merged code, or
     those steps' swaps are reverted.

   **Build the six edits (A)?**

2. **`rebuildTemplate`, `runtime/__tests__/testing/e2e/e2e.test-setup.ts:39`
   (`effect-function-form`). The rule's text reads two ways here, so the owner picks.**

   The list asks for `Effect.fnUntraced`, reading the function as "a test's helper". But the
   rule's text puts "a step a process or a deployment runs once from start to end (applying
   migrations, …)" under `Effect.fn`. `rebuildTemplate` drops the template and applies the
   migrations, once per e2e run, and returns nothing. That also misses the helper's definition:
   "computes, reads or selects a value".
   ```ts
   // now
   const rebuildTemplate = Effect.fn('rebuildTemplate')(function* (clusterUrl) { … }, (effect, clusterUrl) => …)
   // B would become
   const rebuildTemplate = Effect.fnUntraced(function* (clusterUrl) { … }, (effect, clusterUrl) => …)
   ```
   **A (recommended): is the change needed at all? Leave the code, and give the rule the
   detail.**
   - The detail: a test run's global setup that applies migrations is "a step a process runs
     once", and a test's helper serves its cases.
   - Cost: a few words in an existing sentence of `.claude/rules/effect/functions.md`. That file
     is at 120 lines (`wc -l`), the limit `make doc-lint` checks, so the words must fit the
     wrap or another line must be trimmed. The list's place then ends in the rule.
   - Gain: `Effect.fn` keeps the span and the call-site stack frame it sets
     (`internal/effect.ts:1488-1511`, ending in `withSpanAndFrame` or `CurrentStackFrame`);
     `fnUntraced` sets neither (`:1405-1423`).

   **B: build the list's row.**
   - Cost: one line. A failed setup's cause loses that frame (claimed: read in the code above,
     not run).
   - The rule's text still names "applying migrations" under `Effect.fn`, so a later review may
     raise the place again.

   **Leave `rebuildTemplate` as it is, and add the detail to `effect-function-form` (A)?**

3. **First of its kind:** `Rec.toEntries`, in Decision 1. Searched
   `git grep -n "Record.toEntries\|Rec.toEntries" -- '*.ts' ':!repos'`: no result. It is
   `repos/effect/packages/effect/src/Record.ts:393`. It is imported as `Record as Rec`, as at
   `runtime/common/app-env.ts:15` in L3's text. There is no data-model row.

4. **No case of a kind never deferred:** no stored data, secret or deployed contract changes.

5. **Places near the list's that the list missed (Assumed L14-g; one review tagged it `open`,
   the other `against intent`).**
   - `makeWorktree` (`create-worktree.command.test.ts:29`): 15 uses in L3's text.
   - `makeWorktrees` (`remove-worktree.command.test.ts:30`): 7 uses here, 8 in L5's text.
   - `readWithBun` (`runtime/__tests__/common/app-env.test.ts:18` in L3's text): one case.

   Each reads two ways under `test-support-lives-with-its-users`. The first two are each, by its
   doc, "a fixture" (the trees and what git prints), which a file may declare. They are also an
   effect value that writes files, the rule's "a step of a case", which owner answer (6)
   inlines. `readWithBun` is a step of one case.

   **A (recommended): two `Later` lines, nothing drawn.** This follows L12, whose
   not-listed helpers of two e2e files went to `Later` (lab.md › Later).
   - Cost: the rule and the code differ at these three places until a later step ends them.
   - `create-worktree…` and `remove-worktree…` are then edited by that step again, against the
     Map's "each file edited once". `app-env.test.ts` is L3's file, and L14 does not edit it.

   **B: draw them here.**
   - The fixtures inlined into 22 cases (23 with L5's): about 300 more lines and a second scripts
     commit, each fixture repeated in every case.
   - `readWithBun` inlined: about 6 lines, in a file L3 edits.

   **Add the two `Later` lines and draw nothing more (A)?**

6. **Decided by the reviews: 5 `Assumed:` lines,** L14-b to L14-f. L14-a went: it is now
   Decision 2. L14-h is new in this revision and not yet reviewed.

**Rows:** each file is edited once. "Stays" means stays by a rule's detail: counted, not edited.

*runtime/* (7 files)

- **`runtime/apps/api.app.ts`**
  - `effect-function-form` `:46`. `runAsRequestRoot`, an arrow over `Effect.gen`, becomes
    `Effect.fnUntraced(function* <E, R>(handler: Effect.Effect<HttpServerResponse…, E, R>) { …same
    body… })`, a helper.
    - It needs no stated type: the draft's `tsc` probe inferred `E` and `R` from a call, so
      `h.pipe(runAsRequestRoot)` still types.
    - Neighbour: `chat.test-util.ts:26`.
  - `comment-says-why` `:64`. The 3-line `// WORKAROUND(alchemy-run/alchemy#3753): …` above
    `export default class ApiFunction` becomes the last paragraph of the doc at `:58-63`. The
    doc's first paragraph stays byte for byte. Neighbour: the same file's `:36-45`.
  - `:58` stays (detail 1): its second and third sentences give a limit (the timeout, 128 MB) and
    a why (the order after the migrations).
- **`runtime/apps/web.app.ts`** (shared with L3, found by text)
  - `comment-says-why`, 2 places, each becoming one `/* … */` block with the same text:
    - `// WORKAROUND(alchemy-run/alchemy#4103): …` (3 lines, on `domain:`, L3's `:68`);
    - `// WORKAROUND(no issue): the port set here …` (5 lines, on `dev:`, L3's `:110`).

    Neighbour: `runtime/app.stack.ts:164-167`.
  - Three docs stay (detail 1):
    - `buildWebMemo`'s: a rejected alternative;
    - `WebDeploy`'s: why one origin, and the `DOMAIN` case;
    - `WebDev`'s: a coupling with `.alchemy/app.env`.
- **`runtime/app.stack.ts`** (shared with L3 and L4)
  - `effect-module-for-the-shape` `:41`: a Decision 1 row.
  - `AppsDev`'s doc stays (detail 1): "The entries are named, never imported" is a why.
  - The stack's doc stays (detail 1): it names where each stage runs and why a switch of shape
    keeps the data.
  - `:132`'s `//` WORKAROUND is L4's, which removes it together with the cast at `:134`.
- **`runtime/common/app-env.ts`** (shared with L3, found by text at L3's `:95-102`)
  - `comment-says-why`: the doc of `AppEnvResource.write`. Only the clause that restates the
    `return` at L3's `:142` is cut. The fields sentence stays: per the detail, a sentence that
    says what a write puts in the file restates nothing. The paragraph is rewrapped at 100:
    ```diff
    -   * apply and removed when a shape declares it no more, and returns the record, the ports, the
    -   * api's address and the file's path. The record holds the file's path, which a process logs at
    -   * its start, floci's address and region for the AWS SDK, credentials floci takes whatever they
    -   * are, the database's URL, each queue's URL by its name, and the ports and the address the web's Vite proxies
    -   * `/api` to.
    +   * apply and removed when a shape declares it no more. The record holds the file's path, which a
    +   * process logs at its start, floci's address and region for the AWS SDK, credentials floci takes
    +   * whatever they are, the database's URL, each queue's URL by its name, and the ports and the
    +   * address the web's Vite proxies `/api` to.
    ```
    Neighbour, a doc that keeps its sentence on what a write holds:
    `aurora-database.template.ts:150-154`.
- **`runtime/templates/aurora-database.template.ts`** (shared with L4's plan at `:129-136`)
  - `absence-spelled-by-its-kind` (form) `:99-104`. This
    ```ts
    Option.fromUndefinedOr(migrations).pipe(Option.match({ onNone: () => ({}), onSome: … }))
    ```
    becomes
    ```ts
    UndefinedOr.map(migrations, (folder) => ({ migrations: folder, migrationsTransport: 'direct' as const }))
    ```
    and is still spread at `:127`.
    - `Option` leaves the import at `:7`, as no other line uses it (the draft's `tsc` probe).
      L4 may also touch that import line, so a merge conflict is possible there.
    - `UndefinedOr.map` is at `repos/effect/packages/effect/src/UndefinedOr.ts:33`.
    - Neighbour: `chat-assistant.test-fake.ts:29`.
  - The doc at `:72` stays (detail 1): its second and third sentences say why `capacity` and
    `ssl` are effects, and who reads the statics.
- **`runtime/templates/lambda-worker.template.ts`**
  - `comment-says-why` `:36`. The sentence "Its logical id is `worker-<queue>`." (`:40`)
    restates `` `worker-${handled.queue.queueName}` `` at `:55`, so it is cut. The sentence on
    `timeout` and the margin is a why, and stays. Neighbour: `aurora-database.template.ts:150-154`.
- **`runtime/__tests__/testing/e2e/e2e.test-setup.ts`** (shared with L3)
  - `comment-says-why` `:29`. The 3-line `// WORKAROUND(no issue): the certificate goes
    unchecked …` on `const onDatabase` becomes a `/** … */` doc of that one paragraph. Neighbour:
    `queues.ts:186-187`.
  - `effect-function-form` `:39`: Decision 2. With A, no edit. With B, one line:
    `Effect.fn('rebuildTemplate')(` → `Effect.fnUntraced(`. That overload, which takes a further
    argument, is at `repos/effect/packages/effect/src/Effect.ts:10283`. Neighbour:
    `chat-assistant.llm.test.ts:84`.
- **No edit:**
  - `runtime/__tests__/common/app-env.test.ts`: `readWithBun` stays (detail 3), as its body is
    one call, `Effect.sync(…)`. See also Decision 5.
  - `runtime/app.e2e.stack.ts`: the stack's doc stays (detail 1), as its second sentence says what
    it leaves to each test.

*scripts/* (7 files)

- **`scripts/__tests__/testing/cli.test-layer.ts`**
  - `comment-says-why`, 4 places, each doc opening with its role:
    - `NoDotEnvTest`: `A tree without a .env.` → `A stub of the file system: a tree without a
      .env.`
    - `layerDotEnvTest`: → `A stub of the file system: a tree whose .env holds content.`
    - `layerCliTest`: → `A fixture: the environment a command runs in …`
    - `recordRemovals`: → `A recorder standing in for the file system: a tree whose .env holds
      content, keeping each path removed …`

    Neighbours: `chat-queue.test-fake.ts:12,22` and `chat-repository.test-fake.ts:12`.
  - `callback-is-a-lambda` `:25`: `Ref.update(removed, Arr.append(path))` →
    `Ref.update(removed, (paths) => Arr.append(paths, path))`. Neighbours:
    `chat-assistant.llm.test.ts:48`, `chat-store.service.test.ts:132`.
- **`scripts/__tests__/testing/spawner.test-fake.ts`**
  - `comment-says-why` `:4-9`: → `A recorder standing in for ChildProcessSpawner that runs
    nothing: it records each command's argv …`; the rest stays as it is.
  - `effect-module-for-the-shape` `:21` and `:24`: Decision 1 rows. The import gains `Array as Arr`
    and `Record as Rec`.
- **`scripts/__tests__/testing/terminal.test-fake.ts`**
  - `comment-says-why`, 2 places:
    - `layerTerminalTest`: → `A scripted sequence for the terminal: a person presses keys in
      order, …`
    - `NoTerminalTest`: → `A stub of the terminal's capabilities: no terminal, as under CI or a
      pipe, so nothing may be asked.`
- **`scripts/scripts-confirm.ts`**
  - `effect-generator-form` `:34-35`: the service is read before the early return:
    ```diff
    -    if (confirmed) return
         const { canPrompt } = yield* TerminalCapabilities.TerminalCapabilities
    +    if (confirmed) return
    ```
    It reads a service the type already requires and has no other effect. Neighbour:
    `scripts/stage/stage.service.ts:61-63`.
- **`scripts/llm-price/refresh-llm-price.command.ts`** (shared with L3): `:32,33`, Decision 1 rows.
- **`scripts/__tests__/worktree/create-worktree.command.test.ts`** (shared with L3 and L5)
  - `test-support-lives-with-its-users` `:51`. `renames` goes and is inlined at its 9 uses in L3's
    text: `renames(yield* spawner.calls)` →
    `Arr.filter(yield* spawner.calls, (argv) => Arr.contains(argv, '-m'))`. The
    `Arr.contains` follows Decision 1; with B, it is `argv.includes('-m')`.
  - `case-reads-whole` `:81`. The first run is setup, so the blank line moves:
    ```diff
         const create = runCli([...]).pipe(Effect.provide(spawner.layer))
    -
         yield* create
    +
         yield* create
    ```
  - `runCli` stays (detail 3): one call, piped through what it provides.
- **`scripts/__tests__/worktree/remove-worktree.command.test.ts`** (shared with L5)
  - `test-support-lives-with-its-users` `:59`. `changes` goes and is inlined at its 7 uses:
    `Arr.filter(yield* spawner.calls, (argv) => argv[0] === 'make' || Arr.contains(argv, 'remove'))`.
    A `tsc` probe compiles it.
  - `runCli` stays (detail 3).
- **No edit; places that stay:**
  - `effect-function-form`, by detail 3 (one call, alone or piped through a provide):
    - `runCli` in `deploy-app`, `reset`, `start-app` and `test-e2e…test.ts`;
    - `runIn` in `deploy-app` and `start-app…test.ts`;
    - `runAll` (`stage.service.ts`, L3's `:76`);
    - `readGit` (`worktree.service.ts`, whose parameters are L4's).
  - `test-support-lives-with-its-users`, by detail 5: `buildRun` (`start-app.command.test.ts:35`)
    builds a case's expected value from the file's fixtures `alchemy` and `stack`.
  - `comment-says-why`, by detail 1, each doc's later sentences giving a limit, a coupling or a
    failure:
    - `ProgramService.run` (`scripts-program.service.ts:40`);
    - `AlchemyClient.run` (`alchemy.client.ts:10`);
    - `buildStart` (`stage-command.ts`, L3's `:32`);
    - `start` and `removeAppEnv` (`stage.service.ts`, L3's `:35,79`; L4 may rewrite the second at
      `:86`);
    - `buildFlociImage` (`worktree-state.ts:27`): "None when no pin is found" says when the
      absence comes, as the rule's example does.

**Skipped:** 23 of the 74.

- **19 strict places owned elsewhere.**
  - L3 owns 4: `one-source-per-fact` at `worktree-setup.ts:6,11` and `worktree.model.ts:5`, and the
    total table at `stage.service.ts:90`.
  - L4 owns 11: `behaviour-only-as-asked` 4, `parameters-readable-at-the-call` 4, and
    `absence-spelled-by-its-kind` strict 3 (`app.stack.ts:134`,
    `aurora-database.template.ts:135,136`).
  - L5 owns 4: `assertion-sees-what-it-claims` at `remove-worktree…:128,162,174` and
    `create-worktree…:190`.
- **2 form places that are L4's.**
  - `comment-says-why` at `app.stack.ts:132`, removed together with the cast.
  - `verb-marks-the-kind-of-work` at `worktree-policy.ts:26`, which Fit puts with L4's decode.
- **2 form places ended by L7:** `operations-grouped-by-meaning`, for `projectName` and
  `appEnvFileName`.
- **Biome:** none. No listed place rests on a `biome-ignore`, a plugin or the formatter. Where
  an inlined line passes 100 characters, the line is wrapped as the neighbours are, with no
  Biome run.

**Declined:**

- The design review asked to drop the `rebuildTemplate` row and keep the code, as "decided
  against L14-a". **Declined in part.** The code is kept (Decision 2, A), but the place cannot
  simply be dropped. `difference-ends-in-rule-or-code` says: "A finding is never set aside
  without one of the three", and "each end that edits a rule is made on the owner's word". So the
  place goes to the owner as Decision 2, which is the end the rules review asked for.
- The design review said "`research/final/alignment.md` is not in this ticket's tree. It exists
  only on disk". **The fix is applied** (the full path is named above). **The claim is
  declined:** `git ls-files docs/tickets/2026-12-16-1949_rules-cleanup/research/final/` lists
  `alignment.md`, so the file is tracked on the lab's branch. No end is needed: the finding
  concerned the draft's text, not a rule.
- The design review said that after L13's swap "`Queues.map` has no caller left". **Narrowed:**
  its own case, `queues.test.ts:71-77`, still calls it. The cost and its `Later` line stand in
  Decision 1.

Every other finding of the two reviews is applied above:

- the app-env doc keeps its fields sentence, and the `return` is at `:142`;
- `Arr.contains` in the inlined filters, and the append at `spawner.test-fake.ts:21`, moved
  into Decision 1;
- the `Queues.map` cost is named in Decision 1;
- `rebuildTemplate` goes to the owner;
- the `cli.test-layer.ts:25` neighbours are corrected;
- the visible check lists case names with `vitest list`;
- L14-g is put to the owner (Decision 5).

**Assumed:**

- [N:ai] Assumed: (L14-b) a `//` note of several lines on a property of an object literal handed
  to a library (`web.app.ts`, twice) takes `/* … */`, as a note in a body does. It does not take
  `/** … */`, as such a property is no member of a shape of ours. Neighbour:
  `app.stack.ts:164-167`. Tagged `decided`.
- [N:ai] Assumed: (L14-c) a `//` WORKAROUND above a declaration joins that declaration's doc as
  its last paragraph (`api.app.ts`), as `:36-45` does. Where there is no doc
  (`e2e.test-setup.ts`), it becomes a doc of that one paragraph, as `queues.ts:186-187` is.
  Tagged `decided`.
- [N:ai] Assumed: (L14-d) the roles, each from the rule's list. Tagged `decided`.
  - `layerTerminalTest` is "a scripted sequence": a person's keys in order.
  - `layerCliTest` is "a fixture": it builds an environment and stands in for no one service.
  - `NoDotEnvTest` and `layerDotEnvTest` are "a stub of the file system".
  - `recordRemovals` and `recordSpawner` are "recorders".
- [N:ai] Assumed: (L14-e) the rows of L3's six files are drawn against L3's text (`ff35dcc6e3`).
  The build merges the lab branch forward after L3 lands, and edits none of those files before
  then. Tagged `decided`.
- [N:ai] Assumed: (L14-f) `runAsRequestRoot` takes no `Effect.fn.Return` annotation. A `tsc`
  probe inferred `E` and `R` from a call, and `effect-function-form` asks for the stated type
  only "where its type is stated". Tagged `decided`.
- [N:ai] Assumed: (L14-g) `makeWorktree`, `makeWorktrees` and `readWithBun` go to `Later` and are
  not drawn. Put to the owner as Decision 5.
- [N:ai] Assumed: (L14-h, new in this revision, not reviewed) native method calls on arrays that
  the list did not name stay: `.map` at `spawner.test-fake.ts:18,24` and
  `terminal.test-fake.ts:21`.
  - The clause's examples are global functions (`Math.min`, `Object.keys`), an append and a
    spread.
  - L11's Output names no swap of a method.
  - Other option: `Arr.map` at the three places, in files this step edits.

**Later** (lines to add to lab.md's `Later`):

- L14: `Queues.map` keeps only its own case once `app.stack.ts:41` and
  `stand.test-layer.ts:40` call `Effect.forEach`. Its doc ("as a stack declares a resource for
  each") and `queues.ts:204-206` go stale; remove it with its case, or keep it with its doc
  rewritten — `packages/aws/queue/queues.ts:305-309` — open (with Decision 1, A).
- L14: the fixtures `makeWorktree` and `makeWorktrees`, effect values that write a tree for 15
  and 7 (L5: 8) cases, read as a fixture or as a helper under
  `test-support-lives-with-its-users` —
  `scripts/__tests__/worktree/create-worktree.command.test.ts:29`,
  `scripts/__tests__/worktree/remove-worktree.command.test.ts:30` — open (with Decision 5, A).
- L14: `readWithBun`, a step of one case, not on the list —
  `runtime/__tests__/common/app-env.test.ts:18` — open (with Decision 5, A).

**Commits:** three, or four with Decision 2's A. All line counts are estimates (see Not verified).

- **L14.1** (`:wrench:` chore): merges the lab branch forward once L3 is in it. It changes no file
  of this step.
- **L14.2** (`:recycle:` refactor, "Bring runtime to the forms"): 7 files, about 75 changed lines.
- **L14.3** (`:recycle:` refactor, "Bring scripts to the forms"): 7 files, about 85 changed lines.
  - Reading order: the test support, then `scripts-confirm.ts` and the command, then the two
    worktree tests.
  - The two folders share no symbol (`renames`, `changes` and `runAsRequestRoot` are file-local,
    by `git grep`), so L14.2 and L14.3 are each green alone (claimed).
- **L14.4** (`:memo:` docs, only with Decision 2's A): the detail of `effect-function-form`, a few
  words, with `.claude/rules/effect/functions.md` held at 120 lines.

**Order of merges:**

- L3 edits six of the 14 files: `app.stack.ts`, `web.app.ts`, `app-env.ts`, `e2e.test-setup.ts`,
  `refresh-llm-price.command.ts` and `create-worktree.command.test.ts`. So the build starts after
  the merge forward, as L11.10 did.
- L4, which so far equals L3 at `10de920622`, plans edits to other hunks of `app.stack.ts`
  (`:132-134`) and of `aurora-database.template.ts` (`:129-136`, and perhaps the import at
  `:7`).
- L5 (`ba6f6a52d4`) edits lines beside the inlines in both worktree tests (`remove-worktree…`
  `:128,162,174`, `create-worktree…:190`). Whichever of L14 and L5 merges second resolves those
  hunks by their text; a conflict is certain.
- L8, L10 and L13 touch no file under `runtime/` or `scripts/` (`git diff --name-only`, empty).

**Visible:**

- `make check` green.
- `git diff --stat` over the step's commits lists only the 14 files, or 15 with L14.4.
- No case's name changes. Run
  `bun --bun vitest list --project unit runtime scripts > <scratch>/cases-<rev>.txt` at L14.1
  and at the last commit; `diff` of the two prints nothing. This catches the forms a grep of the
  diff misses: a name on the line after `it.effect(`, `])('refuses $refusal…'`, and
  `layer(…)('create-worktree'`. Vitest 5.1.0 has the command (`list [...filters]`, in
  `node_modules/vitest/dist/chunks/cac.BYbt0aJp.js`); it was not run.

**Not verified:**

- **Rows in L3's files.** No probe ran on L3's six files as L3 has them at `ff35dcc6e3`. Their
  rows are drawn by reading L3's text: `web.app.ts`, `app-env.ts`, the refresh command,
  `create-worktree…`.
- **The probes' compiler.** The `tsc` probes (the draft's, and this revision's on
  `spawner.test-fake.ts` and the two filters: `tsc` 7.0.2 with `noEmit` in the scratchpad, exit
  0) used plain `tsc`, not `effect-tsgo`. So the Effect language service's overrides were not
  checked on these edits.
- **Whether a span frame shows.** That `Effect.fn` puts a frame into a failed setup's printed
  cause and `fnUntraced` does not is read in `internal/effect.ts`, not run.
- **The case-name check.** `vitest list` was not run, so it is not shown that it prints every
  case's full name for these files.
- **Tests and Biome.** No test ran, unit or e2e. That no behaviour changes, the
  `scripts-confirm.ts` reorder included, rests on reading. Biome was not run on the edits.
- **Line counts.** Every count except the draft's eight probe diffs is an estimate.
- **L4 and L5 hunks.** L4 has no commits of its own yet, so where its edits fall is read from its
  plan. L5's are read at `ba6f6a52d4`; its worktree also holds edits that are not committed.

### Notes

[N:ai] L14.3 (OWNER): the owner's answers of 2026-12-18. "Вопрос 6. Делаю? OK": Decision 1 is A (the six edits for `effect-module-for-the-shape` are built). Open, their code untouched until answered: Decision 2 (`rebuildTemplate`), on which the owner asked for the diff and the trade-off, and Decision 5 (`makeWorktree`, `makeWorktrees`, `readWithBun`), on which the owner asked whether they are needed at all.

[N:ai] Built at L14.4 and L14.5. Reviewed to L14.5: Intent, Hunt and two Rules groups. No bug and
no behaviour change. Fixed at L14.6: the recorded line of `spawner.test-fake.ts` is joined by
`Arr.appendAll`. `make check` at L14.8, the merge of L3 and L5, by me: exit 0, 518 unit and 127
e2e.

[N:ai] L14.7 and L14.9 (OWNER). On "Вопрос 5. Делаю A?": "OK, apply": `makeWorktree` and
`makeWorktrees` stay, by the text L10.6 writes into `test-support-lives-with-its-users`, and
`readWithBun`, which served one case, is inlined (L14.7). On the eight letter-only places: "Do
all like in rules.": `rebuildTemplate` is `Effect.fnUntraced`, a failed setup no longer carrying
its span or frame, the cost the owner was shown (L14.9). A Hunt pass read L14.9: no finding.
`make check` at L14.9, the implementer's: exit 0, 518 unit and 127 e2e. Not verified: the lost
span on a failing setup, read at the pin and not run.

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
- L14: whether a native method of an array (`.map`) is a "hand-written equivalent" under
  `effect-module-for-the-shape`, whose clause names global functions, an append and a spread
  (the Shape's Assumed L14-h kept them) — `scripts/__tests__/testing/spawner.test-fake.ts:22` —
  open
