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
| L2 | The catalogue's where (6) · visible: `llm-price.repository.e2e.ts` reads by a list and leaves out a stored model not in it | minimal | build | todo |
| L3 | `one-source-per-fact` 4, `setting-read-by-who-knows-it` 1 with its layer's name, the total tables 3 · visible: the comparing tests, `make check`, `make app-start MODE=local` | minimal | build | todo |
| L4 | `behaviour-only-as-asked` 7, `absence-spelled-by-its-kind` 3, `parameters-readable-at-the-call` 6 · visible: a git output of one line refused, red before | minimal | build | todo |
| L5 | The strict test rows: `test-checks-a-requirement` 3, `assertion-sees-what-it-claims` 12 · visible: the cases | minimal | build | todo |
| L6 | The two lint scripts (2) and the anchored `paths:` of two rule files · visible: a probe, an anchored filter matches the root's file and not a nested one | minimal | build | in progress |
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

## L6 — Rule filters anchored at the root, and the callback sentence's detail

### Shape

**Examples:**

- `rule-loads-where-it-can-be-broken`
  - Given `tests/checks.md` filtered by `/package.json`. When `make review-rules
    PATHS=package.json` runs. Then it lists `.claude/rules/tests/checks.md`. With
    `PATHS=repos/effect/package.json` it does not. Seam: `make review-rules`
    (`.misc/lint/rule-filters.mjs`).
  - Given front matter `paths:` / `  - "/package.json"`. When `filtersOf` reads it. Then it returns
    `{ filter: '/package.json', glob: 'package.json', lineNumber: 3 }`. Seam: the unit test of
    Decision 4. Shown on a scratch copy: red before the change, green after.
  - Given a scratch git repo whose rule is filtered by `/a.json`. When a new session there reads
    `a.json`, and another reads `sub/a.json`. Then the rule loads on the first and not on the
    second. Seam: Claude Code's loader. This is the gate before L6.3 (Decision 2), not yet run.
- `check-change-seen-failing`
  - Given a temporary rule file filtered by `/nothing.json`, or by `/only.json` where only
    `sub/only.json` exists. When `make doc-lint` runs. Then `unmatched-filter` fails and names the
    anchored filter. Seam: `make doc-lint` (`.misc/lint/markdownlint-cli2.mjs`). Shown on a scratch
    repo holding both changed scripts: exit 1,
    `.claude/rules/x/unmatched.md:3 error unmatched-filter … [/nothing.json]`, and the same for
    `[/only.json]`.
- `effect-module-for-the-shape` (under Decision 3's A)
  - Given `const isActive = (order: Order) => isPaid(order) && isOpen(order)`. When a reviewer
    holds it to the rule. Then it is a finding, with the fix
    `Predicate.and((order: Order) => isPaid(order), (order: Order) => isOpen(order))`. Given
    `Arr.filter(orders, (order) => isPaid(order) && isOpen(order))`, there is no finding. Seam: the
    rule's text. The fix compiles (Decision 3).

**Already there:**

- `filtersOf` already parses `paths:` once for both scripts. It is exported at
  `.misc/lint/rule-filters.mjs:13` and imported by `markdownlint-cli2.mjs:7`, so one field there
  serves all three readers.
- No reader of a leading `/` exists. Searched
  `git grep -n "startsWith('/')\|\^\\\\/\|slice(1)" -- .misc/lint`: none.
- No rule has an anchored filter. Searched `git grep -n -e '- "/' -- .claude/rules/`: none.
- The six bare filters of the two files are the only ones in the set. An `awk` over every
  `.claude/rules/*.md` front matter lists `checks.md`'s `biome.json`, `Makefile`, `package.json`,
  `tsconfig.json` and `tsconfig.base.json`, and `comments.md`'s `Makefile`.
- Decision 3's A form is already in the code twice: `kernel/llm/llm-call.ts:37-40`
  (`Predicate.and` over two lambdas with typed parameters) and `kernel/llm/llm.client.ts:63-67`
  (`Predicate.or`, same form). Searched
  `git grep -n -E "Predicate\.(and|or)\(" -- '*.ts' ':!repos'`: these two.
- Vitest's unit project already collects a test under `.misc`: `globProjectFiles` passes
  `dot: true` (`node_modules/.bun/vitest@5.1.0+…/vitest/dist/chunks/index.Di8au7q4.js:6335`), and
  the default exclude is only `**/node_modules/**` and `**/.git/**`
  (`dist/chunks/defaults.B1FCaFfh.js:6`). `vitest.config.ts` adds only `repos/**` and
  `.claude/worktrees/**`. Shown: the scratch run of Decision 4 collected
  `.misc/lint/__tests__/rule-filters.test.ts`.
- The list's rows still point at the lines they name on `refactor/rules-alignment-L3`
  (`cbc5a164fa`). `matchesNoFile` is at `markdownlint-cli2.mjs:101-105`. The globs and
  `Bun.Glob(filter)` are at `rule-filters.mjs:40-42`. `isWhereRange` is at
  `kernel/data/data-where.ts:33-35`. All three were read.

**Decisions:**

1. **The rules this step changes, each on the owner's word.** This step departs from no rule.
   - The owner's `[D]`s in Knowledge name both edits. The `paths:` of `tests/checks.md` and
     `principles/comments.md` become anchored ("6. ok", Fit's Decision 5). `checks.md` gets
     `/biome.json`, `/Makefile`, `/package.json`, `/tsconfig.json` and `/tsconfig.base.json`.
     `comments.md` gets `/Makefile` and also gains `/tsconfig.base.json` and `/*.ts`.
     `effect-module-for-the-shape` takes the detail of Decision 3 ("5. ok", Fit's Decision 3).
   - What the anchors change. Today the bare filters also load the two rules on vendored files.
     `git ls-files ':(glob)repos/**/<name>' | wc -l` gives 500 `package.json`, 413 `tsconfig.json`,
     6 `tsconfig.base.json`, 0 `biome.json` and 0 `Makefile`. The draft's 499 missed one path that
     git prints quoted (`vite-worker-♫-fixture/package.json`). So 919 vendored files lose the two
     rules. The `biome.json` and `Makefile` anchors only keep one form.
   - The project's own nested manifests keep their rule.
     `git ls-files ':(glob)**/package.json' ':(glob)**/tsconfig.json' ':(exclude)repos/**'` lists
     24 files: the two roots, plus `package.json` and `tsconfig.json` of `application`, `kernel`,
     `packages`, `runtime`, `scripts` and six `apps/*`. `checks.md` names each by its own filter
     (`application/package.json`, `apps/*/package.json`, …).
   - What the new filters of `comments.md` add. `comment-says-why` loads on `vitest.config.ts` and
     on `tsconfig.base.json`. `vitest.config.ts` is the root's only `.ts`
     (`git ls-files ':(glob)*.ts'`). `grep -c -E '//|/\*'` counts lines with comments in both:
     `vitest.config.ts` 6, `tsconfig.base.json` 16.
     `git ls-files ':(glob)**/*.json' ':(exclude)repos/**' | xargs grep -l -E '^\s*//'` finds only
     `tsconfig.base.json`.
   - Once the rule edits land, `toolkit-replays-on-the-owners-word` asks the owner once whether to
     run the replays, naming their cost. **The main session asks this; the step does not.**
2. **The loader's reading of a leading `/` is a condition of L6.3, seen before the commit.**
   - If the loader does not read `/` as the root, both rules stop loading on every root file. No
     gate would notice (`rule-loads-where-it-can-be-broken`). The `filtersOf` doc and the
     `CLAUDE.md` line would also state a false fact (`claim-only-what-was-seen`).
   - So before L6.3, in a scratch git repo outside the tree, make a `.claude/rules/x.md` with
     `paths: ["/a.json"]` and a codeword in its body, plus `a.json` and `sub/a.json`. Start one new
     `claude -p` session there that reads `a.json` and reports the codeword or `NONE`. Start a
     second that does the same for `sub/a.json`. The commit quotes both outputs.
   - My limits bar a call to the real Anthropic API, so **the main session runs this probe, or puts
     it to the owner.** A binary search did not settle it. `strings` and `grep` on the 2.1.345
     binary found no `paths` matcher, and neither review's search found one.
   - If the root read does not load the rule, or the nested read does, L6.3 does not land. The
     question goes back to the owner with two options. Keep the bare filters: the cost is the 919
     vendored loads. Or use another form that the probe shows the loader reads.
3. **[Q:ai] The detail on the callback sentence: A, B or C?** (Tag: open.) Knowledge's `[D]`
   "5. ok" picked A. Since then the owner has rejected "dumb code written to fit a rule", so here
   are the options again.
   - **A, the `[D]`, recommended.** The sentence binds the argument written at the call. A named
     predicate's body stays under the clause.
     - At L10, `isWhereRange` becomes `Predicate.and((value: unknown) =>
       Predicate.isObject(value), (value: unknown) => Predicate.hasProperty(value, 'from') ||
       Predicate.hasProperty(value, 'to'))`, about 4 lines for 3.
     - This is not code written to fit a rule. It is the form `llm-call.ts:37-40` and
       `llm.client.ts:63-67` already take, so the rule's example types each lambda's parameter as
       they do.
     - It departs from `alignment.md:303`, which asks for a nested `Predicate.or` of the two
       `hasProperty` tests. `callback-is-a-lambda` forbids a built predicate as an argument
       (`.claude/rules/effect/functions.md:100-102`), so the `||` stays inside the lambda. The
       design review's `tsc` probe also shows that a flat `Predicate.or` without `isObject` fails
       to destructure (TS2339).
     - Shown (`tsc` 7.0.2+effect-tsgo on effect 4.2.1, `--strict`, scratch `ex.ts`): exit 0 for
       the rule's example, for `isWhereRange` as above, and for
       `Match.when((value: unknown) => isWhereRange(value), ({ from, to }) => …)`.
     - Cost: the explicit `value is WhereRange<unknown>` annotation goes, and the form reads longer
       than the `&&` it replaces. Gained: one form for a named predicate made of two, the one the
       code already holds.
   - **B.** The detail goes the other way: the sentence also covers a named predicate's body. The
     `data-where.ts` row drops as a misreading, and no code changes. Cost: "`Predicate.and`, never
     `&&`" then binds almost no code, because `callback-is-a-lambda` already writes a predicate made
     of two at a call as a `&&` lambda (`functions.md:100-102`). The two neighbours become one way
     among two.
   - **C, a change of the rules.** Cut the clause "a predicate of one value made of two predicates
     … never `&&` or `||` between their calls" (`.claude/rules/effect/modules.md:25-27`) and the
     sentence at `:53-54`. `callback-is-a-lambda` alone then sets the form. `data-where.ts` and the
     two neighbours stay as they are. Cost: about as many lines as A's detail. Named predicates
     would have two forms, `&&` and `Predicate.and`, and no rule would pick between them.
   - Whichever is picked, L6 edits only the rule. The code at `data-where.ts` is L10's place.
4. **[Q:ai] What shows the red before the change: probes, plus a unit test for the reading?** (Tag
   of (L6-a): against intent.)
   - **The `doc-lint` half is settled by a rule.** `unmatched-filter` refuses code, and
     `behaviour-lands-with-its-failing-test` says "a change to a check that refuses code is proven
     by a probe, not by a test" (`.claude/rules/tests/source.md:17-18`). So it takes probes.
   - **The `make review-rules` half (`PATHS=` and `BASE`) only reports.** `check-change-seen-failing`
     leaves it out ("not checks that only report", `tests/checks.md:35-36`). The same rule's
     Applicability covers "every change of behaviour" (`source.md:16`). The owner's "each with a
     test that fails before its change" asks the same. I read this half as settled too, so the
     test is drawn.
   - **B, drawn and recommended:** `.misc/lint/__tests__/rule-filters.test.ts` pins `filtersOf`'s
     `glob` field, the one thing both modes of `review-rules` read.
     - Shown on a scratch root (the repo's `vitest.config.ts`, `node_modules` linked, `bun --bun
       vitest run --project unit`): 1 failed before the change, 1 passed after it.
     - Cost: it is the first test under `.misc` (`git ls-files ':(glob).misc/**/__tests__/**'`:
       none). No `tsc -b` project types it, because the root `tsconfig.json` references no `.misc`.
       No test rule loads on it (`make review-rules PATHS=.misc/lint/__tests__/rule-filters.test.ts`
       lists none from `tests/`). About 15 lines.
   - **A:** probes alone, quoted in the commit. Cost: nothing guards the `review-rules` half
     against a later undo. `make check`'s `doc-lint` guards only the `doc-lint` half.
5. **First of its kind:**
   - The root anchor in a rule's filter. Searched `git grep -n -e '- "/' -- .claude/rules/`: none.
   - Dropping the anchor in a script. Searched
     `git grep -n "startsWith('/')\|\^\\\\/\|slice(1)" -- .misc/lint`: none.
   - A test of a `.misc` script. Searched `git ls-files ':(glob).misc/**/__tests__/**'`: none.
     There is also no tracked `*.test.ts` under any dot folder outside `repos/`.
   - There is no data-model row, and no case is of a kind never deferred.
6. **`Assumed:` tags from the Rules pass:** (L6-a) against intent, put as Decision 4. (L6-b) and
   (L6-c) are decided.

**Rows:**

- **`.misc/lint/rule-filters.mjs`.**
  - `filtersOf` (`:13`) returns `{ filter, glob, lineNumber }`, where `glob` is the filter without
    a leading `/`. Neighbour: its own `found.push` at `:26`. This changes an exported signature
    and adds none. It is shown in the scratch copy:
    ```js
        for (const filter of filters.filter(Boolean))
          found.push({ filter, glob: filter.replace(/^\//, ''), lineNumber: index + 1 })
    ```
  - Its doc (`:11-12`) gains the reason for the field (`comment-says-why`). It is written only once
    Decision 2's gate shows the loader's reading: "A leading `/` anchors a filter at the root for
    the harness; git's pathspec refuses it and `Bun.Glob` misses the root's file with it, while both
    read a pattern from the root already, so its glob drops it." Shown on a scratch repo:
    `git ls-files ':(glob)/package.json'` exits 128 with "'/package.json' is outside repository",
    and `new Bun.Glob('/package.json').match('package.json')` is `false`.
  - `:40` becomes ``filters.map(({ glob }) => `:(glob)${glob}`)``, and `:42` becomes
    `filters.some(({ glob }) => paths.some((path) => new Bun.Glob(glob).match(path)))`.
- **`.misc/lint/markdownlint-cli2.mjs`.**
  - `matchesNoFile(glob)` at `:101-105` passes `` `:(glob)${glob}` ``. The rest of its body stays.
  - `unmatchedFilter` at `:115-116` reads
    `for (const { filter, glob, lineNumber } of filtersOf(params.frontMatterLines))` and checks
    `matchesNoFile(glob)`. Its `detail` keeps `filter`, so the error names the filter as written,
    anchor included. Neighbour: `:115-116` itself.
  - Shown by a probe of both changed scripts: they ran on a scratch repo, and
    `biome format --stdin-file-path` gave no diff against them.
- **`.misc/lint/__tests__/rule-filters.test.ts`, new** (Decision 4's B). This is the first of its
  kind (Decision 5). It follows `CLAUDE.md`'s order of a test file's parts: imports, a constant of
  front-matter lines, then `describe('rule-filters')` › `describe('filtersOf')`, with one case.
  ```ts
  import { describe, expect, it } from 'vitest'
  import { filtersOf } from '../rule-filters.mjs'

  const lines = ['---', 'paths:', '  - "/package.json"', '  - "apps/*/package.json"', '---']
  // it('drops the root anchor from the glob and keeps the filter as written', …):
  expect(filtersOf(lines)).toEqual([
    { filter: '/package.json', glob: 'package.json', lineNumber: 3 },
    { filter: 'apps/*/package.json', glob: 'apps/*/package.json', lineNumber: 4 },
  ])
  ```
- **`.claude/rules/tests/checks.md`, front matter.** `"biome.json"` → `"/biome.json"`,
  `"Makefile"` → `"/Makefile"`, `"package.json"` → `"/package.json"`, `"tsconfig.json"` →
  `"/tsconfig.json"`, `"tsconfig.base.json"` → `"/tsconfig.base.json"`. Each keeps its place in the
  list. Neighbour: the nested filters beside them, `"application/package.json"` and the rest.
- **`.claude/rules/principles/comments.md`, front matter.** `"Makefile"` → `"/Makefile"`, followed
  by the new `"/tsconfig.base.json"`. A new `"/*.ts"` goes after `"scripts/**/*.ts"`.
- **`.claude/rules/effect/modules.md`, `effect-module-for-the-shape`'s Applicability**
  (`:53-54`). This is Decision 3's A. Under B the added text says the opposite. Under C the clause
  at `:25-27` and this sentence go. Neighbour: the `wrong → right` example of
  `.claude/rules/effect/functions.md:100-102`. Under A the file goes from 96 to 99 lines, each line
  within 100 columns.
  ```
      A predicate handed to a combinator is a callback, written as callbacks are, outside this
      clause; the sentence binds the argument written at the call, not the body of a predicate
      declared under a name, which this clause binds:
      `const isActive = (order: Order) => isPaid(order) && isOpen(order)` →
      `const isActive = Predicate.and((order: Order) => isPaid(order), (order: Order) => isOpen(order))`.
  ```
  - The example passes `callback-is-a-lambda`, which loads with it: each argument is a lambda.
  - The example types each parameter, as both neighbours do, so it needs no `<Order>` type argument.
    Shown: scratch `ex.ts`, with `interface Order` and declared `isPaid` and `isOpen`, exits 0
    under `tsc --strict`.
  - The commit that writes it quotes this run, as `claim-only-what-was-seen` asks of a rule's
    example. It names the line it corrects, as `difference-ends-in-rule-or-code` asks.
- **`.claude/CLAUDE.md:52-54`** (Assumed (L6-c)). The file is at 120 lines, its limit. So the three
  lines are rewritten as three lines of 94, 95 and 99 columns (measured with `awk`; MD013's
  `line_length` is 100). They are written only once Decision 2's gate shows the loader's reading.
  ```
    yet; `BASE=<ref>` lists those that bind the diff from it. `git ls-files ':(glob)<pattern>'`,
    a leading `/` dropped, lists the files a `paths:` pattern with a slash matches, as the loader
    does; one with no slash the loader matches at any depth, git and `make review-rules` at the root.
  ```
  L3 edits only this file's lines 14-15.

**Tests:**

The round runs each probe in its tree and reverts it before the commit, and the commit body quotes
each run. "Red before" means: with the rule filters anchored and the scripts unchanged.

- Gate (Decision 2): the two scratch-repo sessions load the anchored rule on `a.json` alone.
- `make test-unit`'s new case fails: `glob` is missing from each entry. **Red.** Shown on the
  scratch copy.
- `make doc-lint` exits 1, and `unmatched-filter` throws "Command failed: git ls-files …
  :(glob)/package.json … is outside repository". **Red.** Shown on the scratch copy.
- `make review-rules` (BASE `HEAD`) exits 1 on the same `fatal` from `git diff`. **Red.** Shown on
  the scratch copy, as `bun .misc/lint/rule-filters.mjs HEAD`.
- `make review-rules PATHS=package.json` leaves out `tests/checks.md`. **Red.** Shown on the
  scratch copy: only the bare rule was listed.
- After the change:
  - the case passes;
  - `make doc-lint` exits 0;
  - `PATHS=package.json` and `PATHS=tsconfig.base.json` list `tests/checks.md`, and the second
    also lists `principles/comments.md`;
  - `PATHS=vitest.config.ts` lists `principles/comments.md`;
  - `PATHS=repos/effect/package.json` lists neither. This one is the same before the change,
    because the scripts already read a bare filter at the root alone.
- Seen failing after the change (`check-change-seen-failing`): a temporary
  `.claude/rules/probe.md` filtered by `/nothing.json`, then by a filter whose file exists only
  nested, makes `make doc-lint` exit 1 and name each. The probe file is then removed. Shown on the
  scratch copy. `doc-lint`'s other bans (`missing-path`, `source-path`, `over-limit`, `MD013`) are
  unaffected: only `unmatchedFilter` calls `filtersOf` (`git grep filtersOf`).

**What each addition saves** (`behaviour-only-as-asked`):

- The `glob` field: without it, an anchored filter crashes `make doc-lint` and
  `make review-rules`, and `PATHS=` misses the root's file. The `[D]` asks for the anchors.
- The anchors: without them, the two rules load on 919 vendored files (500 + 413 + 6) whose
  checks and comments they cannot change.
- `/tsconfig.base.json` and `/*.ts` in `comments.md`: without them, `comment-says-why` does not
  load on the two root files that hold comments.
- The unit test: without it, nothing in `make check` fails if `review-rules` stops dropping the
  anchor (Decision 4).
- The detail: without it, the sentence reads two ways (Context's `[A:ai]` on
  `data-where.ts:33-35`).

**Commits:** no source unit is added (rail 4: `filtersOf`'s return and `matchesNoFile`'s parameter
change, and the new file is a test), so there is no skeleton round. Two rounds follow the Shape's
own (`L6.1` the Shape, `L6.2` the owner's answers, as in L1 and L3):

1. `:hammer: chore(rules-alignment): L6.3 Anchor the root-only rule filters`. It lands only after
   Decision 2's gate shows the loader's reading. In this order:
   - write the test and see it fail;
   - anchor the seven filters;
   - run the three red probes;
   - change both scripts;
   - run the green probes and the seen-failing probe;
   - write the `filtersOf` doc and the `CLAUDE.md` lines;
   - `make check`.

   Reading order: `rule-filters.mjs`, its test, `markdownlint-cli2.mjs`, the two rule files,
   `CLAUDE.md`.
2. `:memo: docs(rules-alignment): L6.4 Bind the callback sentence to the call`. It holds the detail
   (or B's or C's text), quotes the `tsc` probe, and runs `make doc-lint`.

Estimate: about 20 changed lines in the scripts, 15 in the test, 10 in the rule filters, 5 in
`modules.md` and 3 in `CLAUDE.md`, so about 53. No split. This is counted from the rows and the
scratch diffs, not measured in the tree.

**Assumed:**

- [N:ai] Assumed: (L6-a), against intent. What shows the red before the change. Put to the owner
  as Decision 4: B is drawn, A is the other option.
- [N:ai] Assumed: (L6-b), decided (`one-change-per-commit`). The scripts, their test, the anchors
  and the `CLAUDE.md` lines go in one commit. The scripts' change has no meaning without the
  anchors, and the anchors fail `doc-lint` without the scripts, so one commit is whole and green.
  The other option was two commits, the scripts first. It touches only the commit plan.
- [N:ai] Assumed: (L6-c), decided (`one-home-per-requirement`). The anchor's meaning is written in
  the `CLAUDE.md` lines on `git ls-files ':(glob)<pattern>'`, which an anchored pattern makes fail,
  and nowhere else. A clause in `rule-loads-where-it-can-be-broken` would be new rule text, which
  the entry's no-go keeps without the owner's word.

### Notes

[N:ai] Reviewed to L6.4. Rules: no finding, the three `Assumed:` lines `decided`. Intent and Hunt:
two findings. (1) The gate had not shown an anchor followed by a wildcard: run after L6.4 as the
L6.2 gate ran, a temporary rule filtered by `/*.ts` gave its codeword on a read of
`vitest.config.ts` and `NONE` on a read of `scripts/__tests__/stage/deploy-app.command.test.ts`.
(2) A filter that is `/` alone gets the glob `''`, which git matches to every file, so
`unmatched-filter` passes it: a `Later` line, as no rule writes it. No `REVIEW` commit of code.

[N:ai] L6.2 (OWNER): Decision 3 is A and Decision 4 is A, so `.misc/lint/__tests__/` is not
added and the `review-rules` half is shown by probes quoted in the commit. Decision 2's gate ran in
this worktree with a temporary untracked rule `.claude/rules/zz-probe.md` holding a codeword, one
new `claude -p --allowedTools Read --model opus` session a line, the rule removed after:
no `paths:` → the codeword; `biome.json` on a read of `biome.json` → the codeword; `/biome.json`
on `biome.json` → the codeword; `/package.json` on `apps/api/package.json` → `NONE`;
`package.json` on `apps/api/package.json` → the codeword. So the loader of Claude Code 2.1.345
reads a leading `/` as the root. The same probe in a scratch repo under the scratchpad loaded no
rule at all, a rule with no `paths:` included, so it decided nothing.

[N:ai] Drawn on `refactor/rules-alignment-L3` at `cbc5a164fa`, read-only. The probes ran in
`/private/tmp/claude-501/s/430711386101/scratchpad/shape-L6/` (`repo/`: both scripts, before and
after; `ts/`) and in `/private/tmp/claude-501/s/430711386101/scratchpad/shape-L6-rev/` (`vt/`: the
unit test red and green; `ts/ex.ts` and `ts/bare.ts`: the `tsc` probes).

L6's files are disjoint from L1.6's (`.claude/rules/data/tables.md`, the tables) and from L3's
(`packages/config`, the settings), except `.claude/CLAUDE.md`: L3 edits its lines 14-15, L6 its
lines 52-54. So L6 can be built beside them in its own worktree, cut from the lab's branch, as the
Map row's "stacks on: the branch" says.

Not verified:

- That Claude Code's loader reads a leading `/` as the root's anchor. Decision 2's gate decides it
  before L6.3. I could not run it, because it calls the API.
- `make doc-lint`, `make review-rules` and `make test-unit` on the real tree with the edits. They
  ran only on scratch copies.
- That Biome accepts the new test file as drawn. Its format was not run.
- The line estimate, counted from the rows.

For Later:

- `make doc-lint` and `make review-rules` read a bare filter with no slash at the root alone, while
  the loader reads it at any depth. After L6 no rule holds one, but a new one would pass the lint
  and load on vendored files unseen — `.misc/lint/markdownlint-cli2.mjs:101`,
  `.misc/lint/rule-filters.mjs:42` — Speculative
- Two homes state that the loader matches a pattern with no slash at any depth:
  `.claude/CLAUDE.md:54` and `.claude/rules/rules-for-rules/set-and-loading.md:46-47`
  (`one-home-per-requirement`). This predates L6, and it ends only on the owner's word —
  `git grep -n 'at any depth'` — Worth exploring
- L10's `Match.when((value) => isWhereRange(value), …)` (`alignment.md:398-401`) fails with TS7006
  ("Parameter 'value' implicitly has an 'any' type") under `--strict`. Typed `(value: unknown)`, it
  narrows and destructures. L10's Shape should type each `Match.when` lambda's parameter
  (scratch `ts/bare.ts` exit 1, `ts/ex.ts` exit 0) — Worth exploring
- `Predicate.isObject` in `isWhereRange` may add nothing at run time, since `hasProperty` already
  tests for an object or a function (`repos/effect/packages/effect/src/internal/predicate.ts`). It
  stays for its type: the design review's probe shows the form without it fails TS2339 at the
  destructuring call — `kernel/data/data-where.ts:33-35` — Worth exploring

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
- [D] 2026-12-18, the input of `LlmUsageStore.create` narrows its `model` to `LlmModel`, in L2: the
  Stores' schemas take any string for `model`, and the set is checked above them. The owner: "ok".
- [D] 2026-12-18, L3's skeleton takes `Required<Pick<SQSService.Config, …>>` on
  `layerClientFromConfig` and a static `make` on `ConfigWriter`. The owner: "OK".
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
