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
| L4 | `behaviour-only-as-asked` 7, `absence-spelled-by-its-kind` 3, `parameters-readable-at-the-call` 6, and the old L3's rest: `worktree-setup.ts:11` against `Makefile:20`, `worktree.model.ts:5`, the three total tables · visible: a git output of one line refused, red before | minimal | build | todo |
| L5 | The strict test rows: `test-checks-a-requirement` 3, `assertion-sees-what-it-claims` 12 · visible: the cases | minimal | build | in progress |
| L6 | The two lint scripts (2) and the anchored `paths:` of two rule files · visible: a probe, an anchored filter matches the root's file and not a nested one | minimal | build | done |
| L7 | The exported names: the verbs of `verb-marks-the-kind-of-work` (12), `Transaction` → `DbTransaction`, `RowCodec` → `SchemaRowCodec`, the layers' names · visible: `git grep -w` of each old name empty | right | build | done |
| L8 | Form, `packages/testing` and `packages/aws` (about 76 places), `recordLogs`' named fields first · visible: `make check`, no case's name changed | right | build | in progress |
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

## L8 — Form, `packages/testing` and `packages/aws` (about 76 places), `recordLogs`' named fields first

### Shape

Drafted in `.claude/worktrees/rules-alignment-L8-testing-aws` (branch `refactor/rules-alignment-L8`
at `e633aed4be`); revised on the Rules and Design reviews of the draft. The lines of
`packages/aws/queue/message-queue.ts`, `packages/aws/queue/__tests__/message-queue.test.ts` and
`kernel/config/__tests__/app-env.test.ts` are read on `refactor/rules-alignment-L3` (now
`0093b35928`; `git diff --stat 10de920622 0093b35928 -- <the three files>` prints nothing, so the
draft's reading still holds); these three files are **shared with L3, found by text**. Every place
of the list was found by its text; the list's line numbers are of an older commit.

**Already there:**

- L7 ended 12 of the list's places in these folders: the verbs (`getQueueName`, `toHandledOf`,
  `toQueueHandlers`, `signUrl`), the test layers ending in `Test` (`layerSqsSendsTest`,
  `layerSqsTest`, `RepliesTest`, `layerSqsDeliveringOnceTest`), the two test keys under
  `__tests__/`, `S3Bucket.layer` naming `S3Bucket`, the top-level `deleteBatchSize`. Shown by
  `git grep -nw "nameOf\|asOwn\|asComplete\|layerSqsSends\|layerSqs\|RepliesLayer\|layerSqsDeliveringOnce" -- packages/aws`:
  no hit.
- L3 ended 2: `MessageQueue.layerClientFromConfig(config)` in place of `layerClient`
  (`message-queue.ts:97` on L3), which takes the setting and the layer's name together.
- Docs that already open with their role: `packages/testing/stream.test-util.ts:3` ("A fixture:").
  Neighbours of every form below exist in the tree (each row names one).
- No Biome-resting place: `git grep -n "biome-ignore" -- packages/aws packages/testing` finds none,
  and no row rests on a lint plugin's demand.

**Decisions:** three questions wait for you, each with a recommendation a "yes" accepts; then the
one-word swap (no question), the rules departed from and the first-of-its-kind rows, the two
`Assumed:` lines the review tagged `open`, and the count tagged `decided`.

1. **`effect-function-form` at `run` (`message-queue.ts:150` on L3), and the pull of two rules at
   `deleteBatch` (`packages/aws/s3/s3.client.ts:292`).** The rule's one-call item: "A helper …
   whose body is one call, alone or piped through what it provides (an `Effect.gen` only so
   piped), is a plain function returning it". `run`'s body is one decode piped through steps that
   are no `provide`, so read from the text it becomes `Effect.fnUntraced`, which takes a generator
   only (`repos/effect/packages/effect/src/Effect.ts:10247-10297`). `effect-generator-form`'s pipe
   sentence does not reach `run`: its `mapError` and `annotateLogs` read `record`, "an argument
   beside the step before it".

   `deleteBatch` is a different case. Its `s3` was taken at construction ("Calling a method of a
   service its construction already took is no such read"), and every step feeds only the next,
   so `effect-generator-form` asks for the one pipe it already is, and `effect-module-for-the-shape`
   names its `Effect.filterOrFail` as "a check on a piped effect's result". `effect-function-form`
   asks for a generator. Neither side's loss is concrete harm (neither form opens a span; the
   defect is the same), so `two-rules-pull-apart` step 4 keeps the side the code takes: the pipe.
   **`deleteBatch` stays as it is under every option, and `s3.client.ts` takes no edit.** A pull
   ends only in the rules' text (`difference-ends-in-rule-or-code`), so a detail is written under
   either option, on your word.
   ```ts
   // now, message-queue.ts:150 (L3)
   const run = (record: SqsEvent['Records'][number]) =>
     decode(record.body).pipe(
       Effect.tapError((error) => Effect.logError('queue message does not decode', Cause.fail(error))),
       Effect.flatMap((message) => handle(message).pipe(Effect.tapCause(…), Effect.sandbox)),
       Effect.mapError(() => ({ itemIdentifier: record.messageId })),
       Effect.annotateLogs({ queueMessageId: record.messageId }),
     )
   // would become (B)
   const run = Effect.fnUntraced(
     function* (record: SqsEvent['Records'][number]) {
       const message = yield* decode(record.body).pipe(Effect.tapError(…))
       return yield* handle(message).pipe(Effect.tapCause(…), Effect.sandbox)
     },
     (handled, record) =>
       handled.pipe(
         Effect.mapError(() => ({ itemIdentifier: record.messageId })),
         Effect.annotateLogs({ queueMessageId: record.messageId }),
       ),
   )
   ```
   - **A (recommended): is it needed at all? No.** `run` stays as it is too. The one-call item
     takes a detail: "…alone, or piped through what it provides or through steps over its
     result", which ends `run` and the `deleteBatch` pull in one line. Cost: one rule line, on your
     word; the same end as L9's `DbClient.create` and L12's `readPrice` (lab.md, their Outputs).
     `message-queue.ts` then takes only `send` (6 diff lines).
   - B: `run` converted as shown (28 diff lines on the probe; it compiles). The `deleteBatch` pull
     still needs its own detail: "a helper that `effect-generator-form` makes one pipe is a plain
     function returning that pipe". Cost: 28 lines in a file shared with L3, and a rule line all
     the same.
   - Do I leave `run` and `deleteBatch` as they are, with detail A written into
     `effect-function-form`?

2. **`case-reads-whole` at `packages/aws/s3/__e2e__/s3.client.e2e.ts:125-144` (the list's row
   ":131, `deleteMany` of three keys, then of none"): the case has two acts.** It runs
   `files.deleteMany(['drop-1', 'drop-2', 'missing'])` and then `files.deleteMany([])`; the rule
   says "The act is one call of the code under test". Your answer 4 does not settle it: its text,
   and the detail it put into the rule, cover "reads of one stored state through several keys or
   readers"; `deleteMany([])` is a second call of the operation under test, not a read. Its "no
   case is split" points the same way as A.
   ```ts
   // now, :133-134
   yield* files.deleteMany(['drop-1', 'drop-2', 'missing'])
   yield* files.deleteMany([])
   // would become (B, after L5 merges): the e2e drops :134, and L5's table in s3.client.test.ts takes a row
   { name: 'no key in none', deleted: [], requests: [] },
   ```
   - **A (recommended): is it needed at all? No.** Leave the case. `case-reads-whole` takes a
     detail: "a call of the same operation with an empty input, which the case only needs to
     survive, may follow the act". Cost: one rule line that narrows "one call", on your word; no
     code, and the empty call keeps running on floci.
   - B, drawn only once L5 has merged into the lab branch (L5 is built to L5.8 and not merged:
     `git merge-base --is-ancestor refactor/rules-alignment-L5 origin/refactor/rules-alignment`
     is false): the e2e keeps one act, and the empty input becomes a row of L5's table, which shows
     the doc's "none for no key" (`s3.client.ts:174`) by no `DeleteObjects` asked, where the e2e
     shows only that the call does not fail. Cost: 1 line out of the e2e, about 5 into a file L5
     owns (an estimate); L8.4 waits for L5's merge. Drawn before L5 merges, "none for no key"
     would lose its only test.
   - C: a third e2e case for the empty input, about 8 lines (an estimate), a case whose only check
     is its success.
   - Do I leave the case as it is and write detail A into `case-reads-whole`?

3. **A failure from a double in the log lines this step rewrites (`assertion-sees-what-it-claims`,
   strict: "a failure the unit passes on unchanged from a double: by identity").** Two places, put
   apart.

   3.1. `queue-poll.test.ts:188` and `:212`, which L5's `Later` line hands to this step: "Joins L8
   with the log lines there, or this step on the owner's word". The Purpose is at stake:
   `instanceOf` passes a `TimeoutError` the poll rebuilt.
   ```ts
   // now, queue-poll.test.ts:74,188
   ? Effect.fail(new Cause.TimeoutError('receive refused'))
   assert.instanceOf(logs[0]?.[2], Cause.TimeoutError)
   // would become (B)
   const receiveRefused = new Cause.TimeoutError('receive refused')   // with the file's constants
   ? Effect.fail(receiveRefused)
   assert.strictEqual(logs[0]?.error, receiveRefused)
   ```
   - A: is it needed at all? Leave `assert.instanceOf(logs[0]?.error, Cause.TimeoutError)`; L5's
     `Later` line stays open. Cost: the strict clause stays broken at two lines this step
     rewrites, and a later step edits them again.
   - **B (recommended):** two constants (`receiveRefused`, `deleteRefused`) that the double fails
     with, and two `strictEqual`s: 8 diff lines more, measured on the probe copy, which compiles.
     Cost: strict rows in a form step; L5's `Later` line ends here.

   3.2. `queues.test.ts:125`, the case "logs its poll's failures under its queue's name". It
   compares the level, the message and the `queue` annotation, and no failure. The rule's
   Applicability takes "the fields of a model or of plain data that the case is about, one or
   several …, by a comparator that checks those fields alone (a subset match)": the row's
   `Struct.pick(line, ['level', 'message', 'annotations'])` is that match, and "a failure is
   compared whole" binds only a case that compares one.
   ```ts
   // now, :125
   assert.deepStrictEqual(Arr.map(logs, Arr.take(3)), [['Warn', 'Receiving again', 'pinged']])
   // would become (B), beside the row's named fields
   assert.strictEqual(logs[0]?.error, receiveRefused)
   ```
   - **A (recommended): is it needed at all? No.** The row only names the tuple's fields. Cost:
     none in the rules; this case does not show the error reaching the line, which 3.1-B shows at
     `QueuePoll.poll`, the unit that logs "Receiving again" (`rule-tested-once-at-its-lowest-unit`).
   - B: a constant the `receiveMessage` double fails with and one `strictEqual`, about 3 lines (an
     estimate). Cost: code whose only reason is the rule's letter, and an identity check repeated
     one unit above the unit that logs.
   - Do I take 3.1 as B and leave 3.2 as A?

4. **Not a question: one one-word swap made for `effect-module-for-the-shape`**, counted apart:
   `Array.isArray(message)` → `Arr.isArray(message)` in `recordLogs`
   (`repos/effect/packages/effect/src/Array.ts:833-836` is `= Array.isArray`, the same function).
   Whether such swaps are wanted is still open (the lab's brief names it; none of your nine form
   answers covers it). This one stays under either answer: it sits in a line the change rewrites
   anyway (the tuple's element becomes the field `message`), and the rule binds a line a change
   writes by its text. A `Struct.pick` that replaces a tuple slice is part of the named line, not a
   swap.

5. **Rules departed from or changed:** the `deleteBatch` pull (Decision 1: `two-rules-pull-apart`
   step 4 keeps the pipe; `effect-function-form` loses, at the cost of one helper over a piped
   call where its text asks for `Effect.fnUntraced`, with no span either way; its text end is the
   detail of 1-A or 1-B); and the detail of 2-A if you pick it. **First of its kind:** none; 1-B's
   further argument that reads the function's argument has its neighbour at `message-queue.ts:127`,
   `(sent, message) => Effect.annotateLogs(sent, …)`. **Data-model rows:** none (`LogLine` is a
   type of test support). **Never deferred:** none: no stored data, secret or deployed contract
   moves.

6. **`Assumed:` lines the review tagged `open`** (each a matter of taste; no line decides it):
   - L8-a, what `annotations` holds. Pick: the keys `recordLogs` is called with, by `Struct.pick`;
     the other option is every annotation of the fiber, `recordLogs()` with no key.
   - L8-d, `LogLine` an `interface` (neighbour `Asked`, `queue-poll.test.ts:29`) or a `type`.
     Pick: the interface.

   Six more are tagged `decided` (L8-b, c, e, f, g, h), below.

**Examples:** none. This is a form step: no behaviour changes and no case's name changes.

**Rows** (each file once; "list" counts the list's places a row ends; "off" a place not on the
list):

*Commit 1, `recordLogs` and every reader that reads a line's positions*

- **`packages/testing/log.test-fake.ts`** (`assertion-sees-what-it-claims` form, `comment-says-why`
  ×2, the swap of Decision 4). Neighbour of the record type: `Asked`, an interface of a recorder's
  record (`packages/aws/queue/__tests__/queue-poll.test.ts:29`); of the role doc
  `application/core/chat/__tests__/testing/chat-repository.test-fake.ts:12`.
  ```ts
  /**
   * A log line as the recorder `recordLogs` holds it; `error` is there only where the line's cause
   * fails with one.
   */
  export interface LogLine {
    readonly level: LogLevel.LogLevel
    readonly message: unknown
    readonly annotations: Record.ReadonlyRecord<string, unknown>
    readonly error?: unknown
  }

  /**
   * A recorder standing in for the logger: each log line as its level, its first message part, the
   * annotations of `keys` it carries, and the error its cause fails with, so a test asserts the
   * level with the message.
   */
  export function recordLogs(...keys: ReadonlyArray<string>) {
    const logs: Array<LogLine> = []
    const logger = Logger.make<unknown, void>(({ logLevel, message, cause, fiber }) => {
      const line: LogLine = {
        level: logLevel,
        message: Arr.isArray(message) ? message[0] : message,
        annotations: Struct.pick(fiber.getRef(References.CurrentLogAnnotations), keys),
      }
      logs.push(
        Option.match(Cause.findErrorOption(cause), {
          onNone: () => line,
          onSome: (error) => ({ ...line, error }),
        }),
      )
    })
    return { logs, layer: Logger.layer([logger]) }
  }
  ```
  `LogLevel.LogLevel` is `repos/effect/packages/effect/src/LogLevel.ts:69`; `Struct.pick` keeps the
  keys the record holds (`Struct.ts:226-236,897-924`), so a named key never annotated is absent;
  `Logger.make`'s options are `Logger.ts:109-115`. Old type `ReadonlyArray<unknown>`; 47 diff lines.
- **Each reader, one rule for all:** a tuple slice `Arr.take(line, n)` (or the partial call
  `Arr.take(n)`) → `(line) => Struct.pick(line, [<the fields the slice held>])`; `logs[0]?.[k]` →
  `logs[0]?.error`; a whole tuple → a whole line. Each assertion keeps what it saw (Assumed L8-c).
  Neighbour of `Struct.pick` in an assertion:
  `application/core/chat/__tests__/domain/run/run-policy.test.ts:28`.
  - `packages/aws/queue/__tests__/queue-poll.test.ts` (list: log lines :187, :209, :279, the
    recorded calls :240, partial calls :65, :80, :90, :187, :209; off: the misplaced doc, the
    partial call at :236, and under Decision 3.1-B the identity at :188, :212). 86 diff lines on the
    probe copy (3.1-B included).
    - `Ref.update(asked, Arr.append<Asked>({ action: 'receive', … }))` →
      `Ref.update(asked, (all) => Arr.append(all, { action: 'receive', … }))`, ×3 (the return type
      keeps `'receive'` a literal: the probe compiles without `<Asked>`). Neighbour
      `application/core/chat/__tests__/services/chat/chat-store.service.test.ts:132`.
    - `:236` `Effect.repeat({ until: Arr.some(({ action }) => action === 'delete') })` →
      `Effect.repeat({ until: (calls) => Arr.some(calls, ({ action }) => action === 'delete') })`
      (`callback-is-a-lambda`; not on the list: `git grep -n "Arr.some" --
      docs/tickets/2026-12-16-1949_rules-cleanup/research/final/` finds none). Neighbour
      `queues.test.ts:121`, `until: (count) => count > 0`.
    - `assert.deepStrictEqual(Arr.map(logs, Arr.take(2)), [['Warn', 'Receiving again']])` →
      `assert.deepStrictEqual(Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])), [{ level: 'Warn', message: 'Receiving again' }])`,
      and `logs[0]?.[2]` → `logs[0]?.error` as Decision 3.1 says; ×2 (:187-188, :209-212).
    - `[['Warn', logged, 'refused', 'ReceiptHandleIsInvalid', 'receipt expired']]` →
      `[{ level: 'Warn', message: logged, annotations: { queueMessageId: 'refused', code: 'ReceiptHandleIsInvalid', reason: 'receipt expired' } }]`.
    - `Result.succeed([action, ids])` against `[['hide', ['0']], ['delete', ['0', '1']]]` →
      `(call) => call.action === 'receive' ? Result.failVoid : Result.succeed(Struct.pick(call, ['action', 'ids']))`
      against `[{ action: 'hide', ids: ['0'] }, { action: 'delete', ids: ['0', '1'] }]`.
    - Off the list: the doc at :36-40 describes `layerSqsTest` but sits on `refuseEntries` above
      that function's own doc (:41); it moves onto `layerSqsTest` (:56) and opens with its role,
      "A recorder standing in for SQS: hands out `batches` in order, …".
    - `Struct` joins the import.
  - `packages/aws/queue/__tests__/queues.test.ts` (list: :125 log line and partial call, :215 log
    lines, :184 partial call). Shared with L5 (its rows after :140 and :166), found by text. 12 diff
    lines; under Decision 3.2-B, about 3 more.
    - `Arr.map(logs, Arr.take(3))` against `[['Warn', 'Receiving again', 'pinged']]` →
      `Arr.map(logs, (line) => Struct.pick(line, ['level', 'message', 'annotations']))` against
      `[{ level: 'Warn', message: 'Receiving again', annotations: { queue: 'pinged' } }]`.
    - `[['Info', 'reply', '0'], ['Info', 'reply', '1']]` →
      `[{ level: 'Info', message: 'reply', annotations: { run: '0' } }, { …, annotations: { run: '1' } }]`.
    - `Ref.update(seen, Arr.append(scope))` → `Ref.update(seen, (all) => Arr.append(all, scope))`.
  - `packages/aws/queue/__tests__/message-queue.test.ts` (list: :148 log line, partial calls :50,
    :122; off: the send-refusal tuple, which the new shape forces). Shared with L3 and L5, found by
    text; lines below are L3's. 49 diff lines.
    - `:61` `Ref.update(sent, Arr.append([QueueUrl, MessageBody] as const))` →
      `Ref.update(sent, (all) => Arr.append(all, [QueueUrl, MessageBody] as const))`; `:147` the
      same for `messageId`.
    - `:112-122` `Arr.map(logs, ([level, message, queue, chatId, messageId, logged]) => [… logged === error])`
      → `Struct.pick(line, ['level', 'message', 'annotations'])` against
      `{ level: 'Error', message: 'message not queued', annotations: { queue: 'pinged', chatId: 'c1', messageId: 'm1' } }`,
      then `assert.strictEqual(logs[0]?.error, error)` (the identity the tuple checked).
    - `:173` `[['Error', 'queue message failed', 'pinged', 'a']]` →
      `[{ level: 'Error', message: 'queue message failed', annotations: { queue: 'pinged', queueMessageId: 'a' } }]`
      (a die's cause holds no failure, so the line has no `error`, as the old tuple had none).
    - `:187-196` (L5's strict row): `([level, message, queue, queueMessageId, error]) => [… Schema.isSchemaError(error)]`
      → `({ level, message, annotations, error }) => ({ level, message, annotations, error: Schema.isSchemaError(error) })`
      against `{ …, annotations: { queue: 'pinged', queueMessageId: 'a' }, error: true }`. If L5
      lands first, the field reads `issuePathsOf(error)` against `[['chatId']]` (L5's row moved
      unchanged into `error`).
  - `packages/db/__e2e__/db.client.e2e.ts:32-35` (list: :35; L9 left it to L8).
    `expected: ReadonlyArray<ReadonlyArray<unknown>>` with `[['Debug', 'sql', 'select $1::text as greeting', ['hello']]]`
    → `expected: ReadonlyArray<LogLine>` with
    `[{ level: 'Debug', message: 'sql', annotations: { query: 'select $1::text as greeting', params: ['hello'] } }]`;
    `LogLine` imported from `@app-template/packages/testing` (`packages/testing/index.ts:2`). 12
    diff lines.
  - `kernel/config/__tests__/app-env.test.ts:45` on L3 (list: :25). Shared with L3; L10's folder.
    `[['Info', message]]` → `[{ level: 'Info', message, annotations: {} }]`. 2 diff lines.
  - `application/core/chat/__tests__/services/facade/chat-messager/chat-messager.service.test.ts:304-307`
    (list: :306). `Arr.map(logs, (line) => Arr.take(line, 2))` including `['Info', 'chat initialization skipped']`
    → `(line) => Struct.pick(line, ['level', 'message'])` including
    `{ level: 'Info', message: 'chat initialization skipped' }`. 4 diff lines.
  - `application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts:266-269`
    (list: :264, under two rules). `Arr.map(logs, Arr.take(3))` →
    `Struct.pick(line, ['level', 'message', 'annotations'])` against
    `{ …, annotations: { model: 'claude-sonnet-5-5' } }`; `logs[0]?.[3]` → `logs[0]?.error`. 15 diff
    lines.
  - `apps/queues/__tests__/chat/chat-initialized.handler.test.ts` (list: :44, :55, :66, each under
    two rules). L13's folder; L13 leaves these lines. The two `Arr.take(2)` → `Struct.pick(line,
    ['level', 'message'])`; the `Arr.take(5)` → `Struct.pick(line, ['level', 'message',
    'annotations'])` against `annotations: { messageId: firstMessage.id, chatId, userId: owner }`;
    `logs[0]?.[2]` and `?.[5]` → `?.error`. 31 diff lines.
  - `apps/queues/__tests__/chat/reply-to-message.handler.test.ts` (list: :53, :64, :77, :100 log
    lines, :64 partial call, :22 `levels` under `test-support-lives-with-its-users`). L13's folder.
    `levels` (a helper of one file that reads a recorder into another shape) goes, its three calls
    written in their cases as `Arr.map(logs, (line) => Struct.pick(line, ['level', 'message']))`;
    the `Arr.take(5)` as in the file above; `?.[2]`, `?.[5]` → `?.error`. 40 diff lines.
  - Unchanged readers: `chat-replier.service.test.ts` (×2) and `chat-title-generator.service.test.ts`
    assert `logs` against `[]`, which holds. `application/CLAUDE.md:98` names `recordLogs` only, and
    stays true.

*Commit 2, the sources and the rest of the test support*

- **`packages/aws/queue/queue-poll.ts`** (list: `callback-is-a-lambda` :139, :140, :144, :150).
  Shared with L4 (its row at `:111`, which L4's draft Decision 1-A leaves unedited), found by
  text. 49 diff lines.
  - `Arr.filter(Messages, isFailed)` → `Arr.filter(Messages, (message) => isFailed(message))`;
    `Arr.filter(Messages, Predicate.not(isFailed))` → `(message) => !isFailed(message)`;
    `Predicate` leaves the import. Neighbour `s3.client.ts:300`.
  - `logRefused` takes its three arguments at once (`(message, messages, { Failed = [] }) =>
    Effect.forEach(…)`, a one-call helper, so a plain function by `effect-function-form`'s detail);
    `Effect.tap(logRefused('message not hidden', retried))` →
    `Effect.tap((response) => logRefused('message not hidden', retried, response))`, ×2. Neighbour
    of a plain helper over one call: `hide`, `:113`.
- **`packages/aws/queue/queues.ts`** (list: `effect-function-form` :91, `comment-says-why` :221,
  :289). 23 diff lines.
  - `const buildContext = <S, E, R>(services: Layer.Layer<S, E, R>) => Effect.gen(function* () {…})`
    → `const buildContext = Effect.fnUntraced(function* <S, E, R>(services: Layer.Layer<S, E, R>) {…})`
    (the rule: "An arrow whose body is `Effect.gen` is inside it"; a helper, so untraced).
    Neighbour of a generic generator: `queue-poll.ts:101`.
  - The two two-line `//` `WORKAROUND(no issue)` notes in bodies (`:221-222`, `:289-290`) → one
    `/* … */` block each. Neighbour `packages/db/db.client.ts:15`.
- **`packages/aws/queue/message-queue.ts`** (list: `effect-generator-form` :121-125; `run` waits on
  Decision 1). Shared with L3; lines are L3's. 6 diff lines under 1-A, 34 under 1-B.
  - `send: Effect.fn('MessageQueue.send')(function* (message) { const body = yield* encode(message); yield* sendBody(body) }, …)`
    → `Effect.fn('MessageQueue.send')((message: MessageOf<K>) => encode(message), Effect.flatMap((body) => sendBody(body)), Effect.tapError(…), (sent, message) => …)`.
    Every step feeds only the next and no service is read; `send` keeps `Effect<void>`, as
    `SendBody` returns `void` (`message-queue.ts:30` on L3). Neighbour `s3.client.ts:261-269`.
- **`packages/aws/s3/s3.client.ts`**: no row under any option; `deleteBatch` stays a pipe
  (Decision 1).
- **`packages/aws/s3/__e2e__/s3.client.e2e.ts`**: under 2-A nothing; under 2-B, once L5 has
  merged, `:134` `yield* files.deleteMany([])` goes (1 line) and L5's `s3.client.test.ts` takes
  the row; under 2-C a new case.
- **`packages/aws/queue/__tests__/testing/queue.test-fake.ts`** (list: `comment-says-why` :8, :14,
  :24; `callback-is-a-lambda` :16). 15 diff lines.
  - `/** The services of \`queues\`, each sending every message through \`send\`. */` →
    `/** A stub of the sends of \`queues\`: each sends every message through \`send\`. */`; `:14` →
    "A recorder standing in for the sends of `queues`: keeps each message …"; `:20-23` → "A stub of
    SQS as a poll reads it: hands out the body …". Neighbours
    `application/core/chat/__tests__/testing/chat-queue.test-fake.ts:22`, `chat-repository.test-fake.ts:12`.
  - `Ref.update(sent, Arr.append(message))` → `Ref.update(sent, (all) => Arr.append(all, message))`.
- **`packages/aws/__tests__/testing/e2e/bucket.test-util.ts:4-8`** (list: `comment-says-why` :8,
  `effect-function-form` :8; :4's second sentence stays). `Effect.fn('deleteBucket')(function* …)`
  → `Effect.fnUntraced(function* …)` (a test's helper); the doc opens "A helper: deletes a test's
  bucket …". Neighbour `queue.test-util.ts:10`. 4 diff lines.
- **Role docs, one line each** (list: `comment-says-why`), neighbours
  `application/core/chat/__tests__/testing/chat.test-fixture.ts:21` (fixture),
  `chat.test-util.ts:6` (helper), `packages/db/__tests__/testing/e2e/postgres.test-layer.ts:34`
  (test client):
  - `packages/aws/__tests__/testing/e2e/aws.test-layer.ts:22,25-27`: "An SQS client on the e2e
    run's floci." → "A test client: SQS on the e2e run's floci."; S3 the same. 5 diff lines.
  - `aws.test-util.ts:1,4`: "A fixture: the region …", "A helper: a stage no other test holds, …".
  - `bucket.test-layer.ts:8-12`: "A test client: `S3Bucket` over a bucket …" (its second sentence
    stays).
  - `queue.test-util.ts:6-9`: "A helper: a queue named `name`, …".
  - `packages/testing/clock.test-fixture.ts:3`: "A fixture: the instant every `it.effect`'s
    `TestClock` starts at."
  - `packages/testing/png.test-fixture.ts:1`: "A fixture: a PNG signature …".
  - `packages/testing/schema.test-util.ts:6-7,25`: "A helper: asserts that two values encode …";
    "A stub of a repository's `selectOne`: a read that finds `value`, as the row of `model` it
    returns." Shared with L5 (`issuePathsOf` joins this file), found by text.

**Stays by the rules' details** (the owner's answers; counted, no edit):

- `comment-says-why`, 11 docs whose second sentence gives a why, a limit or a failure, or says
  what several declarations do together: `message-queue.ts` `MessageQueue` (:62), `Class` (:70),
  `buildConsume` (:138 on L3); `queue-poll.ts` `batchesInFlight` (:67), `poll` (:90);
  `queues.ts` `HandledQueue.poll` (:141), `QueueHandlers` (:194), `Queues` (:280);
  `bucket.test-layer.ts:8`, `bucket.test-util.ts:4`, `queue-poll.e2e.ts:10`.
- `effect-function-form`, 4 helpers whose body is one call: `hide` (`queue-poll.ts:113`), `read`
  ×2 (`queues.test.ts:134,159`), `put` (`s3.client.e2e.ts:130`).

**Skipped** (19 of the list's 79 places in the two folders, and none for Biome):

- L7, 12: the verbs 4, the test layers' names 4, the test keys 2, the static arrow 1, the
  top-level constant 1 (Already there).
- L3, 2: `setting-read-by-who-knows-it` and `layers-are-statics-of-their-service` at
  `message-queue.ts:97`.
- L4, 1: `behaviour-only-as-asked` at `queue-poll.ts:111`.
- L5, 4: `test-checks-a-requirement` at `s3.client.ts:132`; `assertion-sees-what-it-claims`
  (strict) at `queues.test.ts:140,166` and `message-queue.test.ts:168`.
- Biome: 0 (searched above).

**Count of the list's places this step ends**, by rule: 77 places, 68 distinct `path:line`, as 9
sit under two rules; 60 of them in `packages/aws` and `packages/testing` (which with the 19
skipped make the folders' 79), 17 at the readers in `application`, `apps`, `kernel` and
`packages/db`.

| rule | places | in code | stay by a detail | under a Decision |
|---|---|---|---|---|
| `comment-says-why` | 29 | 18 | 11 | |
| `effect-function-form` | 8 | 2 | 4 | 2 (Decision 1: `run`; `deleteBatch` stays under every option) |
| `effect-generator-form` | 1 | 1 | | |
| `callback-is-a-lambda` | 19 (14 in `packages/aws`, 5 at the readers) | 19 | | |
| `assertion-sees-what-it-claims` (form) | 18 (17 log lines, 1 recorded call) | 18 | | |
| `test-support-lives-with-its-users` | 1 (`levels`) | 1 | | |
| `case-reads-whole` | 1 | | | 1 (Decision 2) |
| **total** | **77** | **59** | **15** | **3** |

Besides, off the list: 3 in code (the misplaced doc, the send-refusal tuple the shape forces, the
partial call at `queue-poll.test.ts:236`), 2 identities under Decision 3.1-B (L5's `Later` line),
and 1 one-word swap (Decision 4).

**Assumed:**

- [N:ai] Assumed: (L8-a) What `annotations` holds. Options: the annotations of the keys
  `recordLogs` is called with, by `Struct.pick` (every reader file keeps its call); or every
  annotation of the fiber, `recordLogs()` taking no key (each expected line then lists every
  annotation, the message fields `send` annotates among them). Pick: the named keys; a line
  always has `annotations`, `{}` where none is named, as the owner's [D] (e) says "required as
  always recorded". Departs from no rule. Tag: open.
- [N:ai] Assumed: (L8-b) A line whose cause holds no failure has no `error` key, not
  `error: undefined`, built by `Option.match` on `Cause.findErrorOption`, so a whole expected line
  lists only what was logged. Tag: decided, by `absence-spelled-by-its-kind` (strict: "never
  `{ key: undefined }` on an object of the codebase's own type"). The type checker would not
  refuse it: a probe under `exactOptionalPropertyTypes` (`tsc -p` with `noEmit`,
  `probe-L8-final/a.ts`) accepted `{ error: undefined }` on `error?: unknown` and refused only
  `{ note: undefined }` on `note?: string` (TS2375).
- [N:ai] Assumed: (L8-c) Each reader keeps what its assertion saw (a slice becomes a
  `Struct.pick` of the same fields; an identity check stays `strictEqual`) rather than every line
  compared whole with its `error`: chai 6.3.0, which `@effect/vitest`'s `assert` re-exports through
  vitest, compares two `Error`s by `name`, `message` and `code` only
  (`node_modules/.bun/chai@6.3.0/node_modules/chai/index.js:1149-1150`), so a whole-line compare
  would pass a rebuilt error the `strictEqual` refuses. Tag: decided, by
  `assertion-sees-what-it-claims` (a double's failure by identity; the fields a case is about by a
  subset match).
- [N:ai] Assumed: (L8-d) `LogLine` is an interface with `level: LogLevel.LogLevel` (neighbour
  `Asked`, `queue-poll.test.ts:29`), still exported for `db.client.e2e.ts`'s table type. Tag:
  open.
- [N:ai] Assumed: (L8-e) Order: L8 builds once L3 has merged into the lab branch, merged forward
  first, as L5 does; the three files shared with L3 are drawn on L3's text. Of L5 and L8, the one
  that lands second rewrites `message-queue.test.ts:187-196` and the two `queues.test.ts` cases by
  text; 2-B is drawn only after L5. Tag: decided, by the owner's [D] "Run steps in parallel".
- [N:ai] Assumed: (L8-f) The readers in `apps/queues` (L13's folder), `kernel/config` (L10's),
  `application/` and `packages/db` (closed steps) are edited here, in the `recordLogs` commit;
  L13 and L10 leave those lines. Tag: decided, by the lab's Map row for L8 (`recordLogs`' named
  fields first).
- [N:ai] Assumed: (L8-g) Places off the list are drawn only where a row's file holds them and the
  fix is a line (the misplaced doc and the `until` partial call of `queue-poll.test.ts`); the
  others go to `Later` below. Tag: decided, by `difference-ends-in-rule-or-code` (the open work).
- [N:ai] Assumed: (L8-h) Round ids: this Shape `L8.1`, your answers `L8.2 (OWNER)`, the two
  commits `L8.3` and `L8.4`, a merge of L3 before them taking its own id; each id follows the
  highest the lab skill's Rounds search finds. Tag: decided, by the lab skill's Rounds section and
  `CLAUDE.md`'s round-id line.

**Commits:** two, disjoint files, each green alone (the type check refuses a reader left on the old
tuple: the first probe's run printed 12 errors in the four `packages` files that read positions).

1. `L8.3` `:recycle: refactor(rules-alignment): L8.3 Name recordLogs' fields at every reader`
   (39 characters past the prefix and the id). `log.test-fake.ts`, `queue-poll.test.ts`,
   `queues.test.ts`, `message-queue.test.ts`, `db.client.e2e.ts`, `app-env.test.ts`,
   `chat-messager.service.test.ts`, `user-llm-usage-meter.service.test.ts`,
   `chat-initialized.handler.test.ts`, `reply-to-message.handler.test.ts`: 298 diff lines on the
   probe copy (3.1-B and the `:236` lambda included; about 290 under 3.1-A, an estimate). Its body
   names what else these files take, as each file is edited once: the `Arr.append` partial calls
   turned into lambdas (`queue-poll.test.ts` ×3, `queues.test.ts`, `message-queue.test.ts` ×2), the
   `until` partial call, the recorded-call rewrite, the moved doc of `layerSqsTest`, and under 3.1-B
   the two refusals compared by identity. Reading order: `log.test-fake.ts`, then the `packages`
   readers, then `kernel`, `application`, `apps`.
2. `L8.4` `:recycle: refactor(rules-alignment): L8.4 Bring packages/aws and testing to the forms`
   (43 characters). `queue-poll.ts`, `queues.ts`, `message-queue.ts`, `queue.test-fake.ts`,
   `bucket.test-util.ts`, the role docs (`aws.test-layer.ts`, `aws.test-util.ts`,
   `bucket.test-layer.ts`, `queue.test-util.ts`, `clock.test-fixture.ts`, `png.test-fixture.ts`,
   `schema.test-util.ts`): 130 diff lines under 1-A, 158 under 1-B; under 2-B, after L5's merge,
   `s3.client.e2e.ts` and L5's `s3.client.test.ts` about 6 more (an estimate). Reading order: the
   sources, then the test support.

Diff lines are `+` and `-` lines of `diff -ruN` between L3's tree and the probe copy, before Biome's
formatter. Visible: `make check` exit 0 with the unit and e2e counts unchanged (480 and 127 at
L12.5, plus what L5 adds); and no case's title changed:
`git diff <base> -- '*.test.ts' '*.e2e.ts' | grep -E "^[-+] *(describe|it)(\.[a-z]+)*\("` prints
nothing.

**Probe** (`claim-only-what-was-seen`): the draft's probe tree (`git archive
refactor/rules-alignment-L3` without `repos/` and `docs/`, each workspace's `node_modules` linked
to the L8 worktree's, every row applied with Decision 1 as B) was copied to
`/private/tmp/claude-501/s/430711386101/scratchpad/probe-L8-final/tree`; there `s3.client.ts` was
put back as the L8 worktree has it, and the `:236` lambda and Decision 3.1-B were applied. Then
`tsc -p tsconfig.probe.json` (the workspace's config with `noEmit`, no `composite`) for
`packages`, `kernel`, `application` and `apps/queues`: exit 0 each. The patch is
`probe-L8-final/probe-L8-final.patch` there. The design review ran, on the draft's probe tree
(before those three edits), `bun --bun vitest run --project unit packages/aws/queue/__tests__
kernel/config/__tests__/app-env.test.ts …/chat-messager …/user-llm-usage-meter.service.test.ts
apps/queues/__tests__/chat`: 8 files, 65 tests passed. That run wrote vitest's cache into the L8
worktree's `node_modules/.vite` through the link (ignored: `.gitignore:2`); this revision ran no
vitest.

**Review findings, decided:**

- Rules, `queue-poll.test.ts:236` partial call: fixed, a row of commit 1.
- Rules, `queues.test.ts:125` identity: put apart as Decision 3.2, "is it needed at all" first and
  recommended.
- Rules, Decision 2 not citing answer 4 and recommending B: Decision 2 now says why answer 4 does
  not reach the case, leads with A and recommends it; B is drawn only after L5's merge.
- Rules, L8-b's reason: fixed, the reason is `absence-spelled-by-its-kind` (my own probe shows the
  same as the review's).
- Rules, Decision 4's "your answer": fixed, the question is named as the brief's open one, and the
  swap stays as a line the change writes.
- Rules, the `Assumed:` tags: applied (L8-a and L8-d open, in Decisions; six decided, each with
  its line).
- Design, `deleteBatch` under `effect-generator-form`: fixed, Decision 1 names the pull, keeps the
  pipe by `two-rules-pull-apart` step 4 and scopes the question to `run`.
- Design, 2-B before L5: fixed, 2-B is conditional on L5's merge.
- Design, L8.3's body: fixed, the body names the other edits of its files.
- Design candidate 1 (Strong): the same as the `deleteBatch` fix. Candidate 2 (Worth exploring):
  a `Later` line, below.

**Declined:** none.

**Not verified:**

- That every case passes after this revision's three edits (the `:236` lambda, the identity
  constants of 3.1-B, `deleteBatch` put back): they were type-checked, not run. The design
  review's 65 passing tests cover the other rows of the four test folders it named.
- That `db.client.e2e.ts`'s line passes (e2e only, not run).
- That L8.3 alone and L8.4 alone each compile: the probe compiled them together; no export is
  renamed and every helper they touch is file-local, so nothing found ties them.
- That 1-B's `run` annotates the decode failure's log as before (read in the code; the unit tests
  of the draft's probe passed with it).
- That Biome's formatter leaves the drawn shapes as they are, and the line counts after it.
- The line counts marked as estimates (2-B, 2-C, 3.2-B, commit 1 under 3.1-A).
- Under 2-B, whether floci refuses a `DeleteObjects` of no key (not vendored; it does not change
  the pick).

**For Later** (found beside the list, not drawn):

- A helper of one file that two cases use, which `test-support-lives-with-its-users` inlines:
  `createQueue` and `readBodies` — `packages/aws/queue/__e2e__/queue-poll.e2e.ts:14,23`;
  `splitIntoMebibytes`, `readPartCount` — `packages/aws/s3/__e2e__/s3.client.e2e.ts:24,32` — open
- `queue-poll.e2e.ts`'s own `createQueue` near-copies the shared one of
  `packages/aws/__tests__/testing/e2e/queue.test-util.ts:10` with a visibility of 0 s — open
- Two docs open with "A util:", a role `comment-says-why` does not list —
  `packages/testing/stream.test-util.ts:6`, `packages/testing/uuid.test-util.ts:4` — open
- `recordLogs` generic over its keys (`recordLogs<const K extends string>(...keys:
  ReadonlyArray<K>)`, `annotations: Partial<Record<K, unknown>>`, `LogLine<K extends string =
  string>`), so the type checker refuses a misspelled key in an expected line, which today fails
  only when the case runs; not probed (the design review's candidate 2) —
  `packages/testing/log.test-fake.ts` — open

### Notes

[N:ai] L8.3 (OWNER): the owner's answers of 2026-12-18. "Вопрос 4. Делаю? OK": Decision 3.1 is B (the double's failure compared by identity at `queue-poll.test.ts`), 3.2 is A. "Вопрос 6. Делаю? OK": the one-word swaps for `effect-module-for-the-shape` are built. Mine, a matter of cut: the 12 places of `apps/queues/__tests__/chat/` are this step's (L13's Decision 3, A). Open, their code untouched until answered: Decisions 1 (`run`, `deleteBatch`) and 2 (the e2e's `deleteMany([])`), on which the owner asked for the diff and the trade-off.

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
