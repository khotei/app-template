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
| L1 | The schema (15 places): the constraints of `invariant-held-by-the-database`, `LlmUsage`'s `FieldExcept` fields, the parent-delete cases, `init` regenerated · visible: `make test-e2e`, each new case red before | minimal | build | in progress |
| L2 | The catalogue's where (6) · visible: `llm-price.repository.e2e.ts` reads by a list and leaves out a stored model not in it | minimal | build | todo |
| L3 | Settings declared once (the owner's [D]): `one-source-per-fact` at `vite.config.ts:28,45`, `worktree-setup.ts:6` and the 13 `satisfies` places, `setting-read-by-who-knows-it` at `message-queue.ts:97`; reading and writing from one declaration · visible: `make check`, `make worktree NAME=x` writes the tree's `.env` at 0600, `make app-start MODE=local` | minimal | build | in progress |
| L4 | `behaviour-only-as-asked` 7, `absence-spelled-by-its-kind` 3, `parameters-readable-at-the-call` 6, and the old L3's rest: `worktree-setup.ts:11` against `Makefile:20`, `worktree.model.ts:5`, the three total tables · visible: a git output of one line refused, red before | minimal | build | todo |
| L5 | The strict test rows: `test-checks-a-requirement` 3, `assertion-sees-what-it-claims` 12 · visible: the cases | minimal | build | todo |
| L6 | The two lint scripts (2) and the anchored `paths:` of two rule files · visible: a probe, an anchored filter matches the root's file and not a nested one | minimal | build | todo |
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

### Shape

[N:ai] Redrawn after the owner's rounds L1.6 and L1.7; the rows below it are the Shape as settled
at L1.2, kept for the record, and this note says what stands in the code:

- `chats.user_id` cascades; `runs_assistant_message_id_chat_id_fk` over both columns, cascading;
  the eight `Model.FieldExcept` fields of `LlmUsage`; each parent-delete case, the new
  `kernel/data/__e2e__/user/user.table.e2e.ts` among them.
- `messages_text_check` is `btrim(text) <> ''` (L1.7), the looser side of `MessageText.isBlank`.
- `chats_title_check`, `runs_failure_check` and `runs_usage_check` are as before the lab.
- Gone (L1.6): `whitespaceClass`, the title's length, `chats_context_check`, the document checks
  of `runs.failure` and `runs.usage` with `buildSafeIntegerPath` and `runUsageFieldPaths`, the
  renamed status checks, `llmPriceModels` and the two `model` checks, and their cases.
- `invariant-held-by-the-database` holds a `check` for a business rule over a value, in one
  plain condition; a value's form and a set that grows stay with the model's schema.

**Examples:**

- `invariant-held-by-the-database`
  - Given a user with a chat. When a statement deletes the user. Then the chat is gone. Seam:
    `kernel/data/__e2e__/chat/chat.entity.e2e.ts`.
  - Given a chat. When a script stores a message whose text is a tab and a line break. Then Postgres
    refuses it through `messages_text_check`. Seam:
    `kernel/data/__e2e__/chat/message.entity.e2e.ts`.
  - Given a done Run and its reply. When its usage is stored without `outputTokens`. Then Postgres
    refuses it through `runs_usage_check`. Seam: `kernel/data/__e2e__/chat/run.entity.e2e.ts`.
- `stored-record-declared-once`
  - Given the usage model. When code reads `LlmUsage.update`. Then it holds none of `outcome`,
    `model`, the four counts, `costNanousd` or `costEstimated`. Seam: `make typecheck` only. There
    is no case, because no code builds a usage's update (`git grep -n
    "LlmUsage\.update\|LlmUsage\.jsonUpdate\|makeUpdate(LlmUsage" -- ':!repos'` finds nothing).
- `backend-behaviour-proven-on-the-backend`
  - Given a user with a usage. When a statement deletes the user. Then Postgres refuses it through
    `llm_usages_user_id_users_id_fkey`. Seam: `kernel/data/__e2e__/llm/llm-usage.table.e2e.ts`.
  - Given a done Run. When its assistant's message is deleted. Then the Run is gone. Seam:
    `run.entity.e2e.ts`.

**Already there:**

- The target of the pair key, `messages_id_chat_id_unique` (`kernel/data/chat/message.table.ts:32`).
- Three `Model.FieldExcept` fields of `LlmUsage` (`llm-usage.model.ts:23,24,47`).
- The delete actions that four of the cases only prove:
  - `credentials` cascades (`user.table.ts:29`);
  - `llm_usages.user_id` has no action (`llm-usage.table.ts:39-41`);
  - the two cascades of `runs` (`run.table.ts:55,80`).
- The checks `chats_title_check`, `runs_failure_check` and `runs_usage_check` exist
  (`chat.table.ts:34-37`, `run.table.ts:61,66`). This step extends the first and renames the other
  two by the columns they read.
- A repository case already accepts a valid `context`
  (`application/core/chat/__e2e__/data/chat.repository.e2e.ts:278-297`).
- How a refused write is asserted today, which every new refusal case copies:
  - `flipSqlError` (`packages/db/__tests__/testing/e2e/sql-error.test-util.ts:7`, imported from
    `@app-template/packages/db/testing/e2e`);
  - then `assert.strictEqual(error.reason._tag, 'ConstraintError')` and
    `assert.include(String(error.reason.cause), '<constraint>')` (`chat.entity.e2e.ts:40-43`,
    `llm-usage.table.e2e.ts:64-67`);
  - SQLSTATE `23503` on a delete maps to `ConstraintError` as on an insert
    (`repos/effect/packages/sql/pg/src/internal/sqlError.ts:58`).
- `make test-e2e` already rebuilds `e2e_template` from `kernel/data/migrations/` on every run
  (`runtime/__tests__/testing/e2e/e2e.test-setup.ts:38-57`), and the e2e stack applies no migrations
  (`runtime/app.e2e.stack.ts:9-12`).

**Decisions:**

1. **No rule departed from or changed.**
2. **The title's trim is stated in this step.** `chats_title_check` takes the same whitespace set as
   the message's text: `ChatTitle` checks `Schema.isTrimmed()` (`chat.model.ts:14`), which is
   `s.trim() === s` at the pin (`repos/effect/packages/effect/src/Schema.ts:6912`), and the strict
   clause of `invariant-held-by-the-database` binds the check this step rewrites. The set is one
   `whitespaceClass` in `chat.table.ts`, which both checks read. The owner: "YES".
3. **Rail 4 is lifted for this step.** One build round, `L1.3`, the step whole: the cases first, run
   red on the old schema, that run quoted in the commit body. The owner: "Do it in current."
4. **The check names are separate, by the columns each reads** (`kernel/CLAUDE.md`'s
   `<table>_<columns>_<kind>`: one column set, one name).
   - The status relations become `runs_status_failure_check` and `runs_status_usage_check`.
     `runs_failure_check` and `runs_usage_check` then hold the documents alone, so a refusal names
     what failed.
   - `chats_title_check` stays one check. Its three conditions, trimmed, non-empty and at most 120
     characters, all read one column, and the name form has no slot for a second name over the same
     column set.
   - `runs_assistant_message_id_check` and `llm_usages_cost_estimated_check` read two columns under
     one column's name too. Consistency asks to rename them, and this step does not touch them: that
     is a `Later` line.
   - The owner: "pick best even if need to change a lot".
5. **Data model:**
   - `messages_text_check`: `` sql`${table.text} ~ ${`[^${whitespaceClass}]`}` ``. This is option C,
     decided by `invariant-held-by-the-database`: `btrim` is not the check SQL can state, and
     `[:space:]` refuses U+0085, which the code accepts. The review's run on Postgres 18.7, with the
     `\u` escapes and the range in the brackets: refused U+2000, U+2005, U+200A, U+2028, U+3000,
     U+FEFF, `\v`, `\f`, U+1680 and `''`; accepted U+0085, U+200B and `' a '`. Its cost:
     ECMAScript's whitespace list kept in step by hand, now in one place. It reads the shared class
     by the owner's "YES" to Decision 2.
   - Each other constraint below, with its exact Drizzle text. `chats_user_id_users_id_fkey` takes
     `onDelete: 'cascade'`. `runs_assistant_message_id_messages_id_fkey` is replaced by
     `runs_assistant_message_id_chat_id_fk`.
   - Shown by the review's run on Postgres 18.7: drizzle-orm's
     `PgDialect.sqlToQuery(check.value.inlineParams(), 'indexes')` inlines the jsonpath as a quoted
     literal Postgres accepts, and `chats_context_check` refuses a missing head, `"m1"`, a head with
     a trailing `\n`, JSON `null`, `[]` and `{}`; `inArray` renders `"model" in
     ('claude-sonnet-5-5', 'claude-haiku-5-5')`; a user's delete with a chat, its messages and a
     done Run leaves nothing; a user's delete with a chat and a usage is refused by
     `llm_usages_user_id_users_id_fkey`, and the chat stays; floci's RDS container runs
     `postgres:18-alpine`.
   - `LlmUsage` gets eight fields with `Model.FieldExcept(['update', 'jsonUpdate'])`.
     `LlmUsage.fields` stays the default variant's plain schemas
     (`repos/effect/packages/effect/src/schema/VariantSchema.ts:538-541`), so
     `Schema.decodeUnknownEffect(LlmUsage.fields.outcome)` at `user-llm-usage-meter.service.ts:45`
     still takes a schema. I read this; I did not compile it.
   - No answer of the owner names these lines apart; they are settled by the rules and the runs
     cited.
6. **First of its kind** (no answer of the owner names these apart):
   - The JSON checks: a strict path tested with `@?`, passing on SQL `NULL`. Searched `git grep -n
     "jsonb_\|@?" -- kernel/data ':!kernel/data/migrations'`: none.
   - `buildSafeIntegerPath`'s key, `ConditionalKeys<RunUsage, number>`. Searched `git grep -n
     "ConditionalKeys" -- kernel`: none.
   - A JSON document written as SQL in an e2e case (`` sql`${document}::jsonb` `` for one column of
     `.values`, allowed by `repos/drizzle/drizzle-orm/src/pg-core/query-builders/insert.ts:48-53`).
     This writes a missing key without a cast. Searched ``git grep -n 'sql`' --
     kernel/data/__e2e__``: none.
   - A parent's delete by the case's own statement (`db.delete(<parent>).where(eq(…))`). Fit's
     search found no e2e that deletes a parent.
   - The folder `kernel/data/__e2e__/user/`. Searched `git ls-files kernel/data/__e2e__`: only
     `chat`, `file` and `llm` exist.
7. **Never deferred: losing stored data.** Regenerating `init` means one `make reset` per local
   stage.
   - **This step runs no reset.** Its check, `make test-e2e`, migrates a fresh template from the
     folder on every run.
   - The reset of this tree's stage comes after `L1.3` and before the next `make app-start` here
     (L3's visible check). The main session runs it. It destroys the stage's app and e2e stacks
     (`Makefile:42-44`), so the local users, chats, messages, Runs, usages and prices are lost;
     `make llm-prices` restores the prices. The next `make test-e2e` redeploys the e2e stack.
   - Without the reset, a deploy refuses the changed `init` (`docs/knowledge/database.md:385-386`,
     read, not run).
   - Another tree: after it merges this change, it runs `make reset` before its next `make
     app-start`. Its `make test-e2e` needs no reset. Today `git worktree list` shows this tree
     alone.
   - The constraints become a contract only with the first deployed database. None exists
     (`roadmap.md:145`). From then on, each new model is a migration of the two `model` checks,
     which the rule asks for.
   - The owner: "You could clean all in docker if you need."
8. **`Assumed:` lines:** all four decided, below.

**Rows:**

- **`kernel/data/chat/chat.table.ts`.**
  - `userId` becomes `uuid().notNull().references(() => users.id, { onDelete: 'cascade' })`.
    Neighbour: `user.table.ts:27-29`. Drizzle's default name `chats_user_id_users_id_fkey` stays.
  - A new `export const whitespaceClass = String.raw` with the text `\t\n\v\f\r
    \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff`, declared before the table as
    `secretHashPattern` is (`user.table.ts:7-11`). Its doc: "The characters JavaScript's `trim`
    removes, its WhiteSpace and LineTerminator, as the body of a bracket expression in escapes
    JavaScript and Postgres regular expressions read alike." `String.raw` keeps the escapes as text,
    so the SQL holds the same `\u` escapes the review ran. Exported, as `message.table.ts` reads it.
  - `chats_title_check` becomes `` sql`${table.title} !~
    ${`^[${whitespaceClass}]|[${whitespaceClass}]$`} and ${table.title} <> '' and
    char_length(${table.title}) <= 120` ``. Neighbours: `user.table.ts:31` (a pattern passed as a
    value), the inline `>= 0` limits at `llm-usage.table.ts:61`.
  - [N:ai] Redrawn at L1.4: the length is `char_length(title) + char_length(regexp_replace(title,
    <basicPlaneCharacterPattern>, '', 'g')) <= 120`, the UTF-16 units `ChatTitle` counts, with the
    rows of 60 and 61 characters past U+FFFF; the `database.md` row on code points went with it.
  - A new `chatContextJsonPath`, declared before the table. Its doc gives the why: `@?` over one
    strict path refuses a missing key, a JSON `null` and an array, which `jsonb_typeof` and a lax
    path let through. Its value: `'strict $ ? (@.type() == "object" && @.compacted.type() ==
    "string" && @.headMessageId like_regex
    "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$")'`.
    The pattern is `Schema.isUUID`'s, at `repos/effect/packages/effect/src/Schema.ts:7020-7026`.
  - A new `check('chats_context_check', sql`${table.context} is null or ${table.context} @?
    ${chatContextJsonPath}`)`. First of its kind.
- **`kernel/data/chat/message.table.ts`.**
  - It imports `whitespaceClass` beside `chats` from `#kernel/data/chat/chat.table` (already
    imported at `:6`; `kernel/CLAUDE.md` lets a table import only tables, besides packages).
  - A new `check('messages_text_check', sql`${table.text} ~ ${`[^${whitespaceClass}]`}`)`.
    Neighbour: `user.table.ts:31`.
  - The comment at `:31` becomes "The target of `runs_user_message_id_chat_id_fk` and
    `runs_assistant_message_id_chat_id_fk`."
- **`kernel/data/chat/run.table.ts`.** `RunUsage` here is the table's own schema (`:29-38`); the
  table imports no domain model.
  - `assistantMessageId: uuid()` loses its `.references`, and its doc at `:54` stays.
  - A new `foreignKey({ name: 'runs_assistant_message_id_chat_id_fk', columns:
    [table.assistantMessageId, table.chatId], foreignColumns: [messages.id, messages.chatId]
    }).onDelete('cascade')`, under the comment "One key over both columns, so the reply can only be
    a message of the Run's chat". Neighbour: `:75-80`. In the probe, a `NULL` id passed and a
    cascade deleted the Run. `set null` would break `runs_assistant_message_id_check`.
  - A new `runFailureJsonPath = 'strict $ ? (@.type() == "object" && @.cause.type() == "string")'`.
  - A new, unexported `buildSafeIntegerPath = (key: ConditionalKeys<RunUsage, number>) =>` ``
    `@.${key}.type() == "number" && @.${key} == @.${key}.floor() && @.${key} >=
    ${Number.MIN_SAFE_INTEGER} && @.${key} <= ${Number.MAX_SAFE_INTEGER}` ``. Its doc reads "a count
    as `Schema.Int` reads it" (`Schema.ts:7995`). `ConditionalKeys` is type-fest 6.0.3's
    (`kernel/package.json:29`; exported at `kernel/node_modules/type-fest/index.d.ts:89`), so
    `'model'` fails to compile.
  - A new total table, by `variation-by-a-closed-key-is-a-total-table`: `const runUsageFieldPaths =
    { model: '@.model.type() == "string"', promptTokens: buildSafeIntegerPath('promptTokens'),
    outputTokens: …, cacheReadTokens: …, cacheWriteTokens: … } as const satisfies Record<keyof
    RunUsage, string>`. A fifth field of `RunUsage` then fails the type check until its row exists.
    Neighbour: `runtime/app.stack.ts:21`.
  - A new `runUsageJsonPath = `` `strict $ ? (@.type() == "object" &&
    ${Arr.join(Record.values(runUsageFieldPaths), ' && ')})` ``, by `Record.values`
    (`repos/effect/packages/effect/src/Record.ts:1038`) and `Arr.join` (`Array.ts:4791`).
  - `:61` becomes `check('runs_status_failure_check', sql`(${table.status} = 'failed') =
    (${table.failure} is not null)`)`, its text unchanged.
  - A new `check('runs_failure_check', sql`${table.failure} is null or ${table.failure} @?
    ${runFailureJsonPath}`)`. Neighbour: `chats_context_check` above.
  - `:66` becomes `check('runs_status_usage_check', sql`(${table.status} = 'done') = (${table.usage}
    is not null)`)`, its text unchanged.
  - A new `check('runs_usage_check', sql`${table.usage} is null or ${table.usage} @?
    ${runUsageJsonPath}`)`.
- **`kernel/data/llm/llm-price.table.ts`.**
  - A new `export const llmPriceModels = ['claude-sonnet-5-5', 'claude-haiku-5-5'] as const`, with
    the doc "The models a price or a usage may name: each one the app has called, kept after the app
    stops calling it, as stored rows still name it." This is the form of `llmUsageOutcomes` at
    `llm-usage.table.ts:21`, without a `pgEnum`, as Assumed (d) decided.
  - A new `check('llm_prices_model_check', inArray(table.model, llmPriceModels))`. `inArray` in a
    statement drizzle-kit writes has a neighbour at `run.table.ts:83`, rendered at
    `migration.sql:94`.
- **`kernel/data/llm/llm-usage.table.ts`.** Import `llmPriceModels` from
  `#kernel/data/llm/llm-price.table`, and add `check('llm_usages_model_check', inArray(table.model,
  llmPriceModels))`. Neighbour: the row above.
- **`application/supporting/usage/domain/llm-usage/llm-usage.model.ts`.** `outcome`, `model`,
  `inputTokens`, `outputTokens`, `cacheReadTokens`, `cacheWriteTokens`, `costNanousd` and
  `costEstimated` each take `.pipe(Model.FieldExcept(['update', 'jsonUpdate']))`. Neighbours:
  `:23,24,47`, `run.model.ts:85`. Without them, an update of a usage could rewrite its billed counts
  and cost, which only the insert sets.
- **`application/supporting/usage/domain/llm-price/llm-price.model.ts:20-23`.** The comment becomes:
  "Text, as stored and as a usage's model is: a row of a model the app no longer calls never refuses
  a read. The closed `LlmModel` is the price's, at the write, and the tables' checks hold the same
  set, so a new model is also a migration." Plus one clause on `llmModels` at `llm-usage.util.ts:8`,
  as (L1-e) says.
- **`kernel/data/migrations/`, regenerated.** The command lines come from `database.md:383-386` and
  `Makefile:67-79`:
  ```sh
  rm -r kernel/data/migrations/20261216142514_init
  make migration NAME=init
  make migration-check
  ```
  - `make migration-check` should print nothing and exit 0.
  - Nothing names the folder (`git grep -n 20261216142514 -- ':!repos' ':!docs/tickets'`: none), and
    `migrationsFolder` reads the parent folder (`kernel/data/data-migrations.ts:4`).
- **`kernel/data/__e2e__/chat/chat.entity.e2e.ts`** (neighbours `:32-45`, `:47-56`):
  - the accept case becomes rows: `Trip`, `'a'.repeat(120)`, and `'Trip\u0085'`, which JavaScript's
    trim keeps;
  - refuse rows through `chats_title_check`: `'a'.repeat(121)`, `'\tTrip'`, `'Trip\u00a0'`;
  - `it.effect.each` refusing a context through `chats_context_check`: `{"compacted":"s"}` (the
    missing key), and a head of `"m1"`;
  - "a user's delete drops their chats": delete `users` by id, then
    `assertSchemaEquals(Schema.Array(ChatColumns), rows, [])` (neighbour
    `run.entity.e2e.ts:100-102`).
- **`kernel/data/__e2e__/chat/message.entity.e2e.ts`** (neighbour `:39-57`):
  - refuse rows through `messages_text_check`: `'  '`, `'\t\n'`, `'\u00a0'`;
  - "accepts a text of U+0085, which JavaScript's trim keeps": the edge of the set.
- **`kernel/data/__e2e__/chat/run.entity.e2e.ts`** (neighbours `:119-153`, `:169-179`):
  - the rows at `:133` and `:138` assert `runs_status_usage_check`, the row at `:143`
    `runs_status_failure_check`; `git grep -n "runs_failure_check\|runs_usage_check" -- ':!repos'
    ':!docs/tickets' ':!kernel/data/migrations'` finds no other reader, docs included;
  - a failed Run with failure `{}` through `runs_failure_check`;
  - `it.effect.each` through `runs_usage_check`: usage without `outputTokens`; usage with
    `promptTokens` 1.5; `promptTokens` 9007199254740992; `promptTokens` -9007199254740992;
  - `it.effect.each` accepting a usage with `promptTokens` 9007199254740991, and with
    -9007199254740991: the limit at both edges, as `test-checks-a-requirement` asks; the other
    counts share the builder;
  - "refuses a done Run naming a reply of another chat through the key over both": the case adds a
    message in `otherChatId`;
  - the case at `:209-225` asserts `runs_assistant_message_id_chat_id_fk`;
  - "an assistant message's delete drops its Run";
  - "a user message's delete drops its Runs".
- **`kernel/data/__e2e__/llm/llm-price.table.e2e.ts`** (neighbour `:27-47`): a refuse row with
  `model: 'claude-opus-1'` through `llm_prices_model_check`.
- **`kernel/data/__e2e__/llm/llm-usage.table.e2e.ts`** (neighbour `:40-69`):
  - the same model row through `llm_usages_model_check`;
  - "refuses a user's delete while a usage names them through its key" (neighbour `:71-78`).
- **`kernel/data/__e2e__/user/user.table.e2e.ts`**, a new file and the first of its folder.
  Neighbour: `__e2e__/llm/llm-usage.table.e2e.ts:1-39` (its layout, `DatabaseClientTest`).
  - `describe('credentials')`;
  - "a user's delete drops their credentials", with a hash of 64 lower-case hex characters.
- **`docs/knowledge/database.md`**, the lines this change makes false:
  - `:41`: the title is "trimmed, non-empty, of at most 120 characters";
  - `:49-51`: `chats_title_check` "counts code points, where `ChatTitle` counts UTF-16 units", its
    trim now the brand's;
  - `:60-65`: `chats` joins the cascades, and the reply's pair key
    `runs_assistant_message_id_chat_id_fk` joins the user message's;
  - `:419-421`: "Each guard the database adds, each constraint and each delete action of its foreign
    keys has its e2e case: a unit test mocks the repository, so it sees none." Where a case sits
    stays with `backend-behaviour-proven-on-the-backend`.

**What each addition saves** (`behaviour-only-as-asked`):

- Each check: without it, a writer that skips the code (a script, a new path) stores a row whose
  decode fails on every read of it.
- The cascade on `chats`: without it, a user's delete is refused. The rule asks for the action
  whether or not a delete exists.
- The pair key: without it, a Run can name another chat's message as its reply.
- The renamed status checks: without them, a refusal of `runs_failure_check` or `runs_usage_check`
  would not say whether the status or the document failed.
- `FieldExcept`: as in its row.
- Each case: without it, a constraint can be dropped unseen.

**Commits:**

- One round, `L1.3`, the step whole (rail 4 lifted by Decision 3; `L1.1` was the Shape, `L1.2` the
  owner's answers).
  1. Write every case, the renamed assertions included.
  2. Run `make test-e2e` on the old schema. Expected red, 21: in `chat.entity.e2e.ts` the
     121-character title, `'\tTrip'`, `'Trip\u00a0'`, the two contexts and the chats cascade (6);
     the three blank texts (3); in `run.entity.e2e.ts` the three renamed status rows, the failure,
     the four usages (missing key, 1.5, the two counts past the limit), the other chat's reply and
     the renamed pair-key name (10); the two models (2). Expected green, 9: the 120-character title,
     `'Trip\u0085'`, the message's U+0085, the two counts at the limit, and the four parent deletes
     the schema already holds. 30 in all.
  3. Change the tables, the models and the docs.
  4. Regenerate `init`.
  5. Run `make check`, green.
- The commit body quotes both runs. It gives the reading order: the five tables, `migration.sql`,
  the two models, the six e2e files, `database.md`.
- Subject: `:bug: fix(rules-alignment): L1.3 Hold the schema's rules in Postgres`.
- Estimate, generated migration and snapshot apart: about 100 lines of code and 285 of tests, 385 of
  code and tests, and 15 of docs. That is under rail 5's ~400, so no split. If the round measures
  past 400, rail 5 ("a step past ~400 changed lines of code and tests splits into steps") asks a
  step of its own, not a second round: `FieldExcept` and the two comments, about 25 lines, as a new
  Map row after L1. I counted this from the rows; nothing measured it.

**Assumed:**

- decided: [N:ai] Assumed: (L1-a) The check names are separate, by the columns each reads, as
  Decision 4 draws. The owner: "pick best even if need to change a lot".
- decided: [N:ai] Assumed: (L1-b) How the JSON checks are written: a path constant beside its table,
  passed as a value (neighbour `user.table.ts:11,31`), the four count clauses built by
  `buildSafeIntegerPath` over a total table, by `minimal-inside-each-unit` (copies that differ only
  in a value merge). The other option was the literal SQL, four clauses copied.
- decided: [N:ai] Assumed: (L1-d) A malformed document is written in e2e as ``
  sql`${document}::jsonb` `` from each row's JSON text, by `absence-spelled-by-its-kind`: a cast to
  the column's type would make a missing key look present. Touches `chat.entity.e2e.ts` and
  `run.entity.e2e.ts`.
- decided: [N:ai] Assumed: (L1-e) The comment that a new model is a migration goes at
  `llm-price.model.ts:20-23`, as the list says, plus one clause on `llmModels`
  (`llm-usage.util.ts:8`), where a model is added; Assumed (d) decided against a comparing test, so
  this comment is the only warning there. The owner: "OK".

### Notes

[N:ai] Settled by the owner on 2026-12-18, each answer quoted in Decisions. Not verified:

- That `make migration NAME=init` writes these checks and `make migration-check` then passes. The
  review ran the dialect's inlining; nobody ran drizzle-kit.
- The predicted red and green of each case, and the line estimate. Both come from reading, not a
  run.
- That `LlmUsage.fields.outcome` still type-checks with `FieldExcept` (read in `VariantSchema.ts`,
  not compiled). The `pgEnum` → `Schema.Literals` mapping I read at
  `repos/drizzle/drizzle-orm/src/effect-schema/column.ts:359-366`. That it would fail against the
  domain's `Schema.String` was not compiled.
- That a deploy refuses a changed applied `init` without a reset (`database.md:385-386`, read).
- A `` sql`${text}::jsonb` `` value inside an insert's `.values` on the Effect driver. I read the
  type; I did not run it.
- `whitespaceClass` as a `String.raw` in Bun, and the title's `!~ '^[…]|[…]$'` in Postgres: neither
  run. The message's pattern equals the one the review ran.

[N:ai] Reviewed to L1.3. Its review (Intent, Hunt, two Rules, Design, Outside), each finding's end:

- Fixed in L1.4: the title's length counted code points where `ChatTitle` counts UTF-16 units
  (`invariant-held-by-the-database`; shown, 61 × U+1F600 stored and `.length` 122); no case
  deleted a chat (`backend-behaviour-proven-on-the-backend`); no case saw `strict` (shown at L1.4:
  with `strict` cut, the array row alone goes red); three `database.md` lines restated a rule
  (`one-home-per-requirement`); a literal U+00A0; the comment "the same set"; two repository docs;
  three facts of L1.3's message with nothing named that showed them, corrected in L1.4's body.
- Hunt: no finding; the whitespace class matches Bun's `trim` on every code point to U+FFFF (its
  run on a scratch Postgres 18).
- Shown by the main session: `buildSafeIntegerPath('model')` fails with TS2345 (`make typecheck`
  on a probe line, removed); `make check` exit 0 at L1.3 (143 e2e) and at L1.4 (152 e2e).
- To `Later`: the two Design candidates; the lint plugin stricter than its rule.
- The Outside pass read `lab.md` alone: the settings step had no Map row (it gets one with its
  Shape); the `[D]` on Docker reads wider than the session uses it, the note under it.
- The implementer's `Assumed:` lines, all tagged `decided` by the Rules pass: the `pipe` join, the
  usage documents from the fixture, `insertChat`, the cases' names and rows, the trailer; at L1.4,
  `basicPlaneCharacterPattern` as a constant beside the table (neighbour `secretHashPattern`).
- Still not verified: that a deploy refuses a changed applied `init` without a reset. This tree's
  stage holds an older `init` and takes one `make reset` before its next `make app-start`.

[N:ai] After the review, the owner's rounds: L1.6 dropped the checks that copy the model and
rewrote the rule's third item; its review (Rules with the intent, Hunt) found the removal exact
and four things L1.7 settled: `messages_text_check` on the owner's word, the rule's trim example
on the owner's word, two `database.md` sentences, `kernel/CLAUDE.md:28-30`. Shown by the Hunt
pass and rerun by the implementer: `RowCodec.makeUpdate` refuses a bad value inside `Option.some`
(a title, a context, a failure, a usage); `RowCodec.makeInsert` accepts an unknown `model` for
`LlmUsage` and `LlmPrice`. `make check` by the main session in the step's worktree: exit 0 at
L1.6 (125 e2e) and L1.7 (127 e2e), 480 unit tests each.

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
   - `DATABASE_URL` stays the only `Redacted` value of the stack's record (shown below).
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
- [D] 2026-12-18, the input of `LlmUsageStore.create` narrows its `model` to `LlmModel`, in L2: the
  Stores' schemas take any string for `model`, and the set is checked above them. The owner: "ok".
- [D] 2026-12-18, L3's skeleton takes `Required<Pick<SQSService.Config, …>>` on
  `layerClientFromConfig` and a static `make` on `ConfigWriter`. The owner: "OK".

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
- This tree's stage and each other tree's holds an older `init` and takes one `make reset` before
  its next `make app-start` — `kernel/data/migrations/` — open
