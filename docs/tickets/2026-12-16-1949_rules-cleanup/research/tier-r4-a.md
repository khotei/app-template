# Tiered replay, round 4, list A: the edited set on 25 units no earlier round read

Set under test: `scratchpad/audit/consolidated-r4/*.md` (seven rule files; `allocation.md` §3.2 and
`claude-md-lines.md` for "the project's instructions"), read by the tiers and the neighbour test of
`scratchpad/audit/tiers-r4.md`. `fix-r4.md` was not opened; the earlier replays' findings were not
read. Tree `/Users/v/lab/app-template`, branch `docs/rules-cleanup`, read-only.

Classing: FALSE unless `code-sweep.json` marks the spot `real: true` or `docs/knowledge/roadmap.md`
or a `Later` line of the lab file records it (then TRUE); TWO-READINGS where two careful reviewers
could read the line apart under the set. A unit is clean with no FALSE and no TWO-READINGS finding.

## Units

| # | path | kind | clean? |
|---|---|---|---|
| 1 | application/supporting/usage/domain/llm-price/llm-price.model.ts | model | yes |
| 2 | scripts/stage/stage.model.ts | model | yes |
| 3 | scripts/worktree/worktree-policy.ts | policy | no (F1, W1, W2) |
| 4 | application/core/chat/domain/chat/chat-context-tokenizer.ts | policy (rule group) | no (F3) |
| 5 | kernel/data/data-where.ts | where builder | yes |
| 6 | kernel/data/user/user.table.ts | table | no (W7) |
| 7 | application/supporting/usage/services/llm-usage-period/llm-usage-period-calculator.service.ts | service (Calculator) | yes |
| 8 | scripts/worktree/worktree.service.ts | script service | no (F2, W3, W4) |
| 9 | kernel/llm/llm-usage-meter.ts | meter | yes |
| 10 | apps/rest-api/identity/identity.middleware.ts | middleware contract | yes |
| 11 | apps/e2e/testing/stand.test-layer.ts | test layer | yes |
| 12 | scripts/main.ts | process entry | yes |
| 13 | application/core/chat/adapters/chat-assistant.llm.ts | LLM adapter | no (W5; T1 is TRUE) |
| 14 | packages/aws/queue/message-queue.ts | SQS client | no (F4, W6) |
| 15 | scripts/worktree/remove-worktree.command.ts | command | yes |
| 16 | scripts/stage/stage-command.ts | shared command shape | yes |
| 17 | runtime/templates/aurora-database.template.ts | deploy template | no (F5) |
| 18 | runtime/apps/web.app.ts | deploy app | yes |
| 19 | apps/web/vite.config.ts | build config | no (F6; T2 is TRUE) |
| 20 | apps/web/__tests__/web.layer.test.ts | web test | yes |
| 21 | application/core/chat/__tests__/services/facade/chat-title-generator.service.test.ts | service test over doubles | yes |
| 22 | kernel/llm/__tests__/llm-call.test.ts | kernel unit test | yes (T3 is TRUE) |
| 23 | application/supporting/usage/__tests__/domain/llm-usage-totals/llm-usage-totals-policy.test.ts | pure rule test | no (F7) |
| 24 | application/supporting/usage/__e2e__/data/llm-usage.repository.e2e.ts | repository e2e | yes |
| 25 | packages/aws/s3/__e2e__/s3.client.e2e.ts | client e2e | no (W8, W9) |

## Counts

25 units; 15 clean, 10 not. Findings 19: FALSE 7, TWO-READINGS 9, TRUE 3. Strict-tier findings 15
(F1, F2, F5, F6, F7, W1-W9, T1, T3), form-tier 4 (F3, F4, T2, and none other stood the neighbour
test). Dropped form readings: 23. Unflagged: 11 verified two-style spots, 4 other recorded items.

## Findings

### FALSE (7)

- **F1** parameters-readable-at-the-call, strict clause outside tests ("no two positional
  parameters of one type that can swap unseen"; Applicability: "Two positional parameters may share
  a type where their order is the call's meaning"). `scripts/worktree/worktree-policy.ts:52`
  `ensureClean(tree: string, status: string)`. A swap compiles and refuses every tree as dirty
  (`Str.isEmpty(tree)` is false). Not in code-sweep, roadmap or `Later`. The rule's text holds;
  the accepted code departs from it.
- **F2** parameters-readable-at-the-call, strict. `scripts/worktree/worktree.service.ts:49`
  `parsePortBase(dotEnv: string, path: string)`, called at :147. A swap compiles and parses the
  path as `.env` text: no `PORT_BASE` found, so that tree's port base is silently left out of
  `taken` and a later tree may get the same ports (wrong data). Unrecorded. Rule-true.
- **F3** verb-marks-the-kind-of-work, form ("the name starts with a verb … Pure: `build` derives a
  domain value from others"). `application/core/chat/domain/chat/chat-context-tokenizer.ts:21,31,80`
  `usageTokensSize`, `tokensSize`, `withContext`: pure derivations named by a noun or a
  preposition. Neighbours that faced the same choice (a pure group function deriving a value) and
  agree: `application/core/chat/domain/chat/chat-state.ts:20` (`ChatState.build`),
  `application/core/chat/domain/message/message.util.ts:23` (`MessageText.buildOpening`). Stands
  the neighbour test; unrecorded.
- **F4** effect-generator-form, form (Applicability: "a function whose every step feeds only the
  next, and that takes no service from the context, is one `pipe` of those steps instead (in an
  `Effect.fn`, its further arguments)"). `packages/aws/queue/message-queue.ts:121-125`: `send` is a
  generator of `encode(message)` then `sendBody(body)`. Neighbours in `packages/aws` that faced the
  same choice and agree: `packages/aws/s3/s3.client.ts:261-268` (`S3Bucket.download`) and
  `:271-277` (`S3Bucket.head`), each a lambda plus further arguments. Unrecorded.
- **F5** absence-spelled-by-its-kind, strict ("never … a cast or `!`"; "The cast … bans are those
  that drop from a value's type an absence the type checker sees … by `as`, `!` or a library's own
  cast"). `runtime/templates/aurora-database.template.ts:135-136`
  `aurora.cluster.endpoint.as<string>()`, `aurora.cluster.port.as<number>()`: Alchemy types both
  `string | undefined` / `number | undefined`
  (`repos/alchemy/packages/aws/src/RDS/DBCluster.ts:248,256`), and `Output.as<T>()` is its cast
  (`repos/alchemy/packages/alchemy/src/Output.ts:80`). The comment at :132 states why it is set.
  The same pattern is recorded for `runtime/app.stack.ts:134` only (`roadmap.md:459`), not here.
- **F6** one-source-per-fact, strict (Applicability: "Where the dependency order keeps a reader
  from the source, the reader keeps its own copy, and a test compares it with the source where no
  type check or decode between them does"). `apps/web/vite.config.ts:28,45` name
  `'API_PROXY_URL'` and `'WEB_PORT'`, copies of `AppEnvKey` members (its own doc at :25-26 says
  so). `git grep -n "WEB_PORT\|API_PROXY_URL"` finds only `apps/web/__tests__/vite.config.test.ts`,
  which stubs the same literals and compares nothing with `AppEnvKey`. Unrecorded.
- **F7** test-checks-a-requirement, strict ("a limit: the last value accepted and the first
  refused"). `application/supporting/usage/__tests__/domain/llm-usage-totals/llm-usage-totals-policy.test.ts:19-23`:
  `ensureBelow` passes `990_000_000` against a limit of `1_000_000_000`, so a check off by up to
  10,000,000 nanousd stays green; the same file's `ensureBelowBudget` case uses `999_999_999`
  (:52). Unrecorded.

### TWO-READINGS (9)

- **W1** parameters-readable-at-the-call, strict. `scripts/worktree/worktree-policy.ts:36`
  `ensureOutside(tree: string, here: string)`. Reading A: two strings positional, flagged. Reading
  B: the check is `here === tree` and the error's `dir` equals both when it fails, so a swap
  changes nothing and the tier's cost "(wrong data)" never arises. The rule does not say whether a
  symmetric call needs its order to be its meaning.
- **W2** behaviour-only-as-asked, strict ("no unasked default, fallback"). `scripts/worktree/worktree-policy.ts:31`
  `const [, commonDir = ''] = dirs`. Reading A: a default for an absent value, and reachable
  (`WorktreeState.isLinked` at `scripts/worktree/worktree-state.ts:8` is true for a one-element
  array, so `getMain` would answer `.`). Reading B: it only satisfies the index type after the
  check, where `absence-spelled-by-its-kind` bans the `!` that is the other spelling. "Asked" is
  not visible on accepted code.
- **W3** parameters-readable-at-the-call, strict. `scripts/worktree/worktree.service.ts:101`
  `readGit(tree: string, ...args: ReadonlyArray<string>)`. Whether a rest list counts among
  "positional parameters of one type" is not said; it mirrors `git -C <tree> <args>`.
- **W4** behaviour-only-as-asked, strict. `scripts/worktree/worktree.service.ts:185`
  `Effect.catchReason('PlatformError', 'NotFound', () => Effect.succeedNone)` on Alchemy's
  `Floci.ts`. Reading A: a fallback that silently drops the floci-image guard if an Alchemy release
  moves the file. Reading B: a tree with no install has no pin, which
  `WorktreeState.buildFlociImage`'s doc (`worktree-state.ts:28-29`) already names as none.
- **W5** invariant-lives-in-the-schema, strict ("a closed set is `Schema.Literals([...])`").
  `application/core/chat/adapters/chat-assistant.llm.ts:24` `ChatAssistantPurpose = 'reply' |
  'summary' | 'title'`, a TS union used only as `'x' satisfies ChatAssistantPurpose` before
  `LlmUsagePurpose.make` (`chat-replier.service.ts:58`, `chat-title-generator.service.ts:45`,
  `chat-context-builder.service.ts:93`). Reading A: a closed set off the schema. Reading B: no
  value of it is ever decoded or built at run time, so no path "builds invalid values".
- **W6** setting-read-by-who-knows-it, strict ("the deployment stack or the host (an address …):
  passed in by the composition root …; never read by a variable name inside the unit that uses
  it"), with the derived line "A client takes the stack's address from its caller".
  `packages/aws/queue/message-queue.ts:97` `SQSService.layer(...)`, whose own doc (:91-92) says it
  reads its address, region and credentials from the environment. Reading A: the stack's address
  read by variable name inside the client. Reading B: the SDK's default chain is the host's own
  mechanism and our code names no variable.
- **W7** backend-behaviour-proven-on-the-backend, strict ("each constraint the schema adds (… a
  foreign key's delete action) has its case"). `kernel/data/user/user.table.ts:29`
  `onDelete: 'cascade'`: `application/generic/user/__e2e__/data/user.repository.e2e.ts` covers the
  hash check (:91-117) and the key's refused insert (:121) but no cascade. Reading A: owed. Reading
  B: the Applicability ties the case to "the outcome its parent's delete has where a rule chose
  one", and nothing the system runs deletes a user.
- **W8** test-checks-a-requirement, strict (a limit at both edges). `packages/aws/s3/__e2e__/s3.client.e2e.ts:125-144`:
  `deleteMany` is tested with 3 keys; its chunk size `ObjectDelete.batchSize = 1000`
  (`packages/aws/s3/s3.client.ts:132`) has no 1000/1001 case anywhere (`packages/aws/s3` has no
  `__tests__`). Reading A: the code's own limit, untested at its edge. Reading B: an inner chunking
  the requirement ("removes the keys asked for") never names.
- **W9** assertion-sees-what-it-claims, strict ("the comparator sees every field of what it
  compares"). `packages/aws/s3/__e2e__/s3.client.e2e.ts:119` `assert.lengthOf(open ?? [], 1)`.
  Reading A: the upload's fields go unseen (its `Key` is known). Reading B: a precondition whose
  claim, under `Prefix: key`, is the count alone ("an outcome checked for its kind alone").

### TRUE (3)

- **T1** one-source-per-fact, strict. `application/core/chat/adapters/chat-assistant.llm.ts:160`
  `pipe(summary, Str.trim, Str.isNonEmpty)` beside `MessageText.isBlank`
  (`application/core/chat/domain/message/message.util.ts:16`); the summary later becomes a message
  text. code-sweep #4, `real: true`.
- **T2** comment-says-why, form ("a comment … that works around a defect or limit of a tool opens
  with one fixed, searchable marker …, then says what it works around and when it can go").
  `apps/web/vite.config.ts:42-43` says no "when it can go". Agreeing neighbours: same file :10-11,
  :56-59, `apps/web/server/main.ts:32-33`. code-sweep #68 and #82, `real: true`.
- **T3** test-checks-a-requirement, strict. `kernel/llm/__tests__/llm-call.test.ts:90-95` checks
  the 30 s `retryAfter` bound (`kernel/llm/llm-call.ts:26-28`) only at 31 s; no 30 s case.
  Recorded at `docs/knowledge/roadmap.md:877`.

## Form readings the neighbour test dropped (23, not counted)

- chat-context-tokenizer.ts:37 `onSome: ChatContextTokenizer.usageTokensSize` (callback-is-a-lambda,
  form): no chat neighbour faced passing an existing named function to a combinator.
- chat-context-tokenizer.ts:48 `splitToCompact` typed over the `Message` class (business-rule-is-pure,
  form): it hands back the records it takes; the neighbours return new values.
- chat-context-tokenizer.ts:60,68 `text.length`, `Math.min` (effect-module-for-the-shape, form): no
  neighbour met the choice.
- worktree-policy.ts:17,26 `ensure…` handing back a value (name-and-body, form):
  `scripts/stage/stage-policy.ts:10-13` agrees with the unit.
- worktree.service.ts:139 `Arr.filter(yield* list(), …)` (flow-reads-in-run-order, form): one outside
  neighbour (`remove-worktree.command.ts:10-13`).
- data-where.ts:33-35 `&&` between predicates (effect-module-for-the-shape, form): no `kernel/data`
  neighbour composes predicates.
- message-queue.ts:97 `layerClient` on `MessageQueue` (layers-are-statics, form): the agreeing
  `layerClientFrom<Source>` statics are in `kernel/` (`database.client.ts:46`, `llm.client.ts:50`),
  none in `packages/aws`.
- stand.test-layer.ts:28 `ChatAssistantTest` constant beside the shared `recordChatAssistant`
  (layers-are-statics, test-support-lives-with-its-users): no `apps/e2e` neighbour met it.
- stand.test-layer.ts:40 `Effect.all(… .map(…))` (effect-module-for-the-shape): neighbours agree with
  the unit (`apps/workers/__tests__/testing/workers.test-layer.ts:17`, `apps/workers/workers.main.ts:20`,
  `runtime/app.stack.ts:41`).
- stand.test-layer.ts:74 `Layer.provideMerge(Apps)` (provide-from-the-nearest-dependency): no neighbour.
- scripts/main.ts:29 `ScriptsLayer` constant (layers-are-statics): no neighbour in `scripts/`.
- chat-assistant.llm.ts:174 `layer` as a function (layers-are-statics): no adapter neighbour.
- chat-assistant.llm.ts:151 `catchTag` → `fail` rather than `mapError`: no neighbour met it.
- stage-command.ts:16 type alias (one-concept-one-form): one `scripts/` neighbour, `worktree.service.ts:37`.
- web.app.ts:108 rows `unknown` (total-table, form): nearest neighbour `runtime/app.stack.ts:70`
  also leaves its result `unknown`.
- aurora-database.template.ts:99-104 `Option.fromUndefinedOr` + `match` (absence, form): no runtime neighbour.
- vite.config.ts:84 `buildApiProxy(Effect.runSync(apiProxyUrl))` (flow-reads-in-run-order): no neighbour.
- chat-title-generator.service.test.ts:43,44,81,116 `assertEquals` (effect-test-comparators, form):
  `chat-context-builder.service.test.ts:117`, `chat-replier.service.test.ts:582` agree.
- chat-title-generator.service.test.ts:70-93 repeats `MessageText.buildOpening`'s case
  (`message.util.test.ts:8-10`) (rule-tested-once, form); it is also the one case showing the
  service hands the opening, so it reads two ways besides.
- llm-call.test.ts:80,121,145,167,194 `assertEquals` (form): folder neighbour `llm.client.test.ts` agrees.
- llm-usage.repository.e2e.ts:134,157,175 `deepStrictEqual` on a totals row, not schema-encoded (form):
  no neighbour compared a totals row another way.
- s3.client.e2e.ts:91 `failed` (one-concept-one-form): `queues.test.ts:137,163` never had `error` taken.
- s3.client.e2e.ts:5 package export (module surface, form): `queue-poll.e2e.ts:5` agrees,
  `queues.test.ts:24` differs; s3.client.e2e.ts:134,139-142 a second act and a bare boolean tuple.

## Unflagged

The code's own two styles (code-sweep, `real: true`) inside the units, no finding (11):
#43 `data-where.ts` (`Where` vs its file name); #44 `data-where.ts:33-41` (module-level helpers);
#24 `user.table.ts:35` (`CredentialColumns` here, users' schema in `user.entity.ts:7`); #31
`llm-usage-period-calculator.service.ts:25` (no `annotateCurrentSpan({ userId })`); #74
`message-queue.ts:126` (lower-case log text); #80 `stage-command.ts:16`, `web.app.ts:37`,
`llm-call.test.ts:10` (alias vs interface); #83 `web.app.ts:63,98`, `aurora-database.template.ts:88`
(comment form); #10 `chat-title-generator.service.test.ts:28` (`Ref` recorder); #46
`llm-call.test.ts:80,167` (`assertEquals`); #86 `s3.client.e2e.ts:91` (`failed`); #90
`s3.client.e2e.ts:5` (package export). No rule of the set governs #31, #74 and #83; the others
are form readings the neighbour test dropped.

Other recorded items inside the units, no finding (4): reads recorded in each file's own `Ref`
(`roadmap.md:868,885`; `chat-title-generator.service.test.ts:28,101`); the floci-image guard
workaround (`roadmap.md:464`; `worktree-policy.ts:63`); `drift --repair` (`roadmap.md:461`;
`stage-command.ts:36,66`); the Router by `Struct.pick` (`roadmap.md:456`; `web.app.ts:66`).

## What still fails and why

1. **parameters-readable-at-the-call** (strict clause): 2 FALSE, 2 TWO-READINGS, all in `scripts/`.
   The clause is right for `parsePortBase` (a swap gives wrong data) and literal for `ensureClean`,
   but "where their order is the call's meaning" is undefined for (subject, observed value), and
   the rule says nothing of a symmetric call or a rest parameter.
2. **behaviour-only-as-asked** (strict clause): 2 TWO-READINGS. "Asked" lives in a plan or a message,
   which a reviewer of accepted code does not hold, and a default that satisfies the index type
   pulls against `absence-spelled-by-its-kind`'s ban on `!`.
3. **absence-spelled-by-its-kind** (cast clause): 1 FALSE. A library cast over a value the platform
   guarantees is recorded for one site (`app.stack.ts:134`) and not for its twin in the template.
4. **one-source-per-fact** (copy-with-a-test clause): 1 FALSE, 1 TRUE. The web's env key copies have
   no comparing test.
5. **test-checks-a-requirement** (limit edges): 1 FALSE, 1 TRUE, 1 TWO-READINGS. The clause works;
   the code lags (990M), and an inner chunk size reads two ways.
6. **invariant-lives-in-the-schema** (closed set), **setting-read-by-who-knows-it** (an SDK's default
   chain), **backend-behaviour-proven-on-the-backend** (a cascade nothing runs),
   **assertion-sees-what-it-claims** (a count as a precondition): 1 TWO-READINGS each.
7. Form findings that stood the neighbour test: **verb-marks-the-kind-of-work** (F3),
   **effect-generator-form** (F4), **comment-says-why** (T2). F3 and F4 are FALSE only because
   nothing records them; the neighbours cited agree.

Unverified: whether nothing deletes a user (W7, from searching e2e files only); whether `SQSService`
reads the endpoint from the environment (W6, from the unit's own doc, not the SDK's source).
