# Verification of tier-r4-a.md (round 4, list A)

Re-judged under the set of `scratchpad/audit/consolidated-r4/*.md` (seven rule files read whole,
`claude-md-lines.md` for the project's lines) and the tiers and neighbour test of
`scratchpad/audit/tiers-r4.md`. Tree `/Users/v/lab/app-template`, branch `docs/rules-cleanup`,
read only. Today's `.claude/rules/` were not used to raise or drop anything.

## Result

| | the reader | after verification |
|---|---|---|
| units clean | 15 of 25 | **14 of 25** |
| FALSE | 7 | **7** (F4 out, A1 in) |
| TWO-READINGS | 9 | **11** (F4 and A2 in) |
| TRUE | 3 | **3** |

Changes: F4 moves from FALSE to TWO-READINGS; unit 5 (`kernel/data/data-where.ts`), which the
reader called clean, has one missed FALSE (A1) and one missed TWO-READINGS (A2). Every other class
the reader gave holds.

Note on numbering: the reader's code-sweep numbers are 0-based indexes into
`research/code-sweep.json` (`inconsistencies[i]`/`verified[i]`); its #4 is the 5th entry, #68 and
#82 the 69th and 83rd. Seen by printing those entries (python over the JSON).

## 1. Each finding re-judged

### FALSE, held (6)

- **F1** `scripts/worktree/worktree-policy.ts:52` `ensureClean(tree: string, status: string)`;
  caller `scripts/worktree/worktree.service.ts:181`. Two positional strings; a swap compiles and
  `Str.isEmpty(tree)` is false, so every tree is refused as dirty with `dir` = the status text.
  The Applicability's one exception, "where their order is the call's meaning (the record as read,
  then the record it becomes)", names a before-and-after pair, not a subject and its observed
  value. Not in code-sweep (no `real: true` entry names the file), roadmap or `Later`
  (`grep -n -i "worktree\|ensureClean" docs/knowledge/roadmap.md` finds only `:464` and `:901`,
  other matters). **FALSE.** The swap costs a loud refusal, not the tier's "(wrong data)": see
  cause 1.
- **F2** `scripts/worktree/worktree.service.ts:49` `parsePortBase(dotEnv: string, path: string)`,
  called at `:147`. A swap parses the path as `.env` text, finds no `PORT_BASE`
  (`Config.option`), and the tree's port base drops silently out of `taken` (`:149`): wrong data,
  the tier's own cost. Unrecorded. **FALSE.**
- **F3** `application/core/chat/domain/chat/chat-context-tokenizer.ts:21,31,80` `usageTokensSize`,
  `tokensSize`, `withContext`: pure derivations not named by a verb. Neighbours that faced the
  same choice (naming a pure derivation) and agree: `application/core/chat/domain/chat/chat-state.ts:20`
  (`ChatState.build`), `application/core/chat/domain/message/message.util.ts:23`
  (`MessageText.buildOpening`). `git grep -nE "static readonly [a-z]…"` over
  `application/core/chat` (tests excluded), filtered for verb-first names, leaves only these three
  lines: no neighbour disagrees. Unrecorded. **FALSE.**
- **F5** `runtime/templates/aurora-database.template.ts:135-136`
  `aurora.cluster.endpoint.as<string>()`, `aurora.cluster.port.as<number>()`. At the installed pin
  `runtime/node_modules/@alchemy.run/aws/src/RDS/DBCluster.ts:248,256` types them
  `string | undefined`, `number | undefined`; `Output.as<T>()` is the library's cast
  (`repos/alchemy/packages/alchemy/src/Output.ts:80`). The Applicability bans exactly "a library's
  own cast" that drops an absence the type checker sees. The roadmap records the twin at
  `runtime/app.stack.ts` only (`docs/knowledge/roadmap.md:459`); `grep "as<"` over
  `docs/knowledge/decisions.md` and `aws.md`: no match. **FALSE.**
- **F6** `apps/web/vite.config.ts:28,45` `'API_PROXY_URL'`, `'WEB_PORT'`, copies of `AppEnvKey`
  members (`kernel/config/app-env.ts:21-22`). `git grep -n "WEB_PORT\|API_PROXY_URL"` (outside
  `repos`, `docs`, `.claude`): the only test is `apps/web/__tests__/vite.config.test.ts`, which
  stubs the same literals and compares nothing with `AppEnvKey`. The Applicability asks "a test
  compares it with the source where no type check or decode between them does"; none does.
  **FALSE.** Fact the reader did not give: `docs/knowledge/decisions.md:1486-1487` records the copy
  as an accepted cost ("the web's Vite config reads its two keys by name, as the web declares no
  kernel"), but decisions.md is not among the places that make a finding TRUE, and it names no
  comparing test.
- **F7** `application/supporting/usage/__tests__/domain/llm-usage-totals/llm-usage-totals-policy.test.ts:21`
  accepts `990_000_000` against `1_000_000_000`; the policy refuses at `>=`
  (`llm-usage-totals-policy.ts:28`), so the last value accepted is `999_999_999`, which the same
  file uses for the budget (`:52`). Strict clause "a limit: the last value accepted and the first
  refused". Unrecorded. **FALSE.**

### FALSE → TWO-READINGS (1)

- **F4** `packages/aws/queue/message-queue.ts:121-125`, `send` a generator of `encode(message)`
  then `sendBody(body)`. Two things read apart:
  - Two rules. `effect-generator-form` Applicability: such a function "is one `pipe` of those
    steps instead (in an `Effect.fn`, its further arguments)". `effect-function-form`: "a
    generator body may keep such a step as a statement". The tie-break settles this one:
    `two-rules-pull-apart` says a rule whose Applicability names the narrower case holds, and the
    generator rule's case (every step feeds only the next, no service) is narrower. So the pipe
    wins.
  - The neighbour test. The two cited neighbours, `packages/aws/s3/s3.client.ts:261-268,271-277`,
    sit in `packages/aws/s3/`, not in the unit's folder `packages/aws/queue/`. The set defines a
    module as "one business capability's folder" (`domain-lives-in-modules`), so a package has no
    module, only "its folder". In `packages/aws/queue/` no function faced the same choice:
    `queue-poll.ts:101,123` and `queues.ts:353,368` each read a service or several earlier
    values. Reading A: "its folder" covers the package `packages/aws`, so the finding stands.
    Reading B: "its folder" is `packages/aws/queue`, which has no neighbour, so the test drops it.
  
  **TWO-READINGS** (neighbour-test scope).

### TWO-READINGS, held (9)

- **W1** `worktree-policy.ts:36` `ensureOutside(tree, here)`. The check is `here === tree` and
  the error's `dir` equals both when it fails (`:37`), so a swap changes nothing. A: two strings,
  so the rule's text flags them. B: the order has no meaning to swap. The rule is silent on a
  symmetric call. Held.
- **W2** `worktree-policy.ts:31` `const [, commonDir = ''] = dirs`. A: an unasked "default for
  an absent value", reachable only if git prints one line (`WorktreeState.isLinked` at
  `worktree-state.ts:8` is then true). B: it only narrows the index type. The `!` is banned, but
  `Arr.get` would spell the absence too, so the default is not forced. Neither reading wins from
  the text, because "asked" is not visible on accepted code. Held.
- **W3** `worktree.service.ts:101` `readGit(tree: string, ...args: ReadonlyArray<string>)`.
  Whether a rest list counts among "positional parameters of one type" is not said. Held.
- **W4** `worktree.service.ts:185` `catchReason('PlatformError','NotFound', () => Effect.succeedNone)`.
  A: a fallback that drops the floci guard silently. B: a tree with no install pins no image, an
  answer, not a failure (`error-channel-holds-what-callers-settle` Applicability: "An answer
  that may be empty … is no failure"). Held.
- **W5** `application/core/chat/adapters/chat-assistant.llm.ts:24` `ChatAssistantPurpose`, a TS
  union. Its only uses are `'x' satisfies ChatAssistantPurpose` inside `LlmUsagePurpose.make`
  (`chat-replier.service.ts:58`, `chat-title-generator.service.ts:45`,
  `chat-context-builder.service.ts:93`), and `LlmUsagePurpose` is an open branded `NonEmptyString`
  (`application/supporting/usage/domain/llm-usage/llm-usage.model.ts:12`). A: "a closed set is
  `Schema.Literals`". B: no run-time path builds or decodes a value of it, so the strict harm
  ("another path builds invalid values") cannot arise. Held.
- **W6** `packages/aws/queue/message-queue.ts:97` `SQSService.layer({ useQueueUrlAsEndpoint: false })`.
  Its doc (`:91-92`) and `apps/api/api.layer.ts:74-75` say the client reads floci's address from
  the environment. `@effect-aws/client-sqs` `dist/esm/SQSService.js:58` shows only that `layer`
  takes a config; the SDK's own read was not opened. A: the stack's address read by a variable
  name inside the client. B: our code names no variable; the SDK's default chain is the host's.
  Held.
- **W7** `kernel/data/user/user.table.ts:29` `onDelete: 'cascade'`, with no cascade case. Nothing
  deletes a user: `git grep` for deletes finds only chats, files and a test fake. A: the
  Requirement lists "a foreign key's delete action" among constraints that each have a case. B:
  the Applicability ties that case to "the outcome its parent's delete has where a rule chose
  one". With no delete, "a foreign key no rule gives a delete outcome has its case in the insert
  it refuses", and that case exists
  (`application/generic/user/__e2e__/data/user.repository.e2e.ts:121`). Held. I lean to A, since
  the table chose the cascade, but the text allows B.
- **W8** `packages/aws/s3/__e2e__/s3.client.e2e.ts:125-144` with
  `ObjectDelete.batchSize = 1000` (`packages/aws/s3/s3.client.ts:132`), and no 1000/1001 case. A:
  the code's own chunk rule, untested at its edge. B: the clause's "limit" is "the last value
  accepted and the first refused", and `deleteMany` refuses no count; 1000 is S3's
  (`s3.client.ts:131` doc). Held.
- **W9** `s3.client.e2e.ts:119` `assert.lengthOf(open ?? [], 1)`. A: "the comparator sees every
  field". B: the claim is the count of open uploads under `Prefix: key`, and the `UploadId` is
  left open by S3. Held; B is the stronger reading.

### TRUE, held (3)

- **T1** `chat-assistant.llm.ts:160` `pipe(summary, Str.trim, Str.isNonEmpty)` beside
  `MessageText.isBlank` (`message.util.ts:16`): code-sweep 5th entry ("Checking a text is blank",
  `real: true`).
- **T2** `apps/web/vite.config.ts:42-43` workaround without "when it can go". Code-sweep 69th entry
  ("WORKAROUND marker with or without the condition", `real: true`, names `:42-43`) and 83rd entry
  (`real: true`, "web vite.config.ts:42"). Agreeing neighbours `:10-11`, `:56-59`.
- **T3** `kernel/llm/__tests__/llm-call.test.ts:90-95` checks the 30 s `retryAfter` bound
  (`kernel/llm/llm-call.ts:26-28`) only at 31 s; `docs/knowledge/roadmap.md:877` "retryAfter limit
  checked at 31 s only".

## 2. Clean units reread

The reader's 15 clean units, in table order: 1, 2, 5, 7, 9, 10, 11, 12, 15, 16, 18, 20, 21, 22,
24. Every second one gives 8, fewer than 12, so all 15 were reread whole, by a strict reviewer.

| # | unit | result |
|---|---|---|
| 1 | `llm-price.model.ts` | clean |
| 2 | `stage.model.ts` | clean |
| 5 | `kernel/data/data-where.ts` | **not clean: A1 FALSE, A2 TWO-READINGS** |
| 7 | `llm-usage-period-calculator.service.ts` | clean |
| 9 | `kernel/llm/llm-usage-meter.ts` | clean (one form reading dropped, below) |
| 10 | `identity.middleware.ts` | clean |
| 11 | `stand.test-layer.ts` | clean |
| 12 | `scripts/main.ts` | clean |
| 15 | `remove-worktree.command.ts` | clean |
| 16 | `stage-command.ts` | clean |
| 18 | `runtime/apps/web.app.ts` | clean |
| 20 | `web.layer.test.ts` | clean |
| 21 | `chat-title-generator.service.test.ts` | clean |
| 22 | `llm-call.test.ts` | clean (T3 TRUE; one form reading dropped) |
| 24 | `llm-usage.repository.e2e.ts` | clean |

### Missed findings

- **A1 FALSE**: `callback-is-a-lambda`, strict clause ("a function with optional or overloaded
  parameters never passed by name"). `kernel/data/data-where.ts:45`
  `Match.when(Arr.isArray, (values) => …)`. At the pin (effect 4.2.1, `package.json:43`),
  `Arr.isArray` has two overloads:
  `(self: unknown): self is Array<unknown>` and `<T>(self: T): self is Extract<T, ReadonlyArray<any>>`
  (`node_modules/.bun/effect@4.2.1/node_modules/effect/dist/Array.d.ts:1513-1572`; the same in
  `repos/effect/packages/effect/src/Array.ts:833-836`). None of the Applicability's exceptions
  fits: it is not a whole step of a pipe nor a partial data-last call. Not in code-sweep (the
  entries on `data-where.ts` are the group's name and its private helpers), roadmap or `Later`.
  The tier's harm, a silent wrong value as with `map(parseInt)`, does not arise for a
  one-argument predicate; see cause 7.
- **A2 TWO-READINGS**: `callback-is-a-lambda`, form clause. `data-where.ts:43,44,46` pass
  `Option.isOption`, `DateTime.isDateTime` and `isWhereRange` by name (one signature each,
  `Option.ts:329`, `DateTime.ts:448`). No unit in `kernel/data/` itself faced the choice. In
  `kernel/data/file/file.repository.ts:35,89,101`, three lambdas wrap a named function that could
  have been passed (`(found) => Arr.getSomes(found)`, `(files) => Arr.head(files)`,
  `(one) => FileObject.buildKey(one)`). Whether a subfolder of a kernel part is "its folder" is
  the same open scope as F4. **TWO-READINGS.**

### Considered and not raised

- Unit 24, the `lte` bound of `aggregate`'s range (`:131`), has no row at its edge. The
  inclusivity is Drizzle's rendering through `DbFilter.encode`
  (`application/supporting/usage/data/llm-usage.repository.ts:51`), which
  `test-checks-a-requirement` keeps out ("No case checks what a library … guarantees").
- Unit 22, `LlmError` compared by class and `message`. `kernel/llm/llm.model.ts:10` holds only
  `message`, so the failure is compared whole.
- Unit 16, `buildStart(stage: string, mode: AppMode)`: a swap fails to compile (`string` is not
  `AppMode`).

### Form readings the neighbour test drops, added to the reader's 23 (not counted)

- Unit 9, `llm-usage-meter.ts:39` `withRequestUsageRecorder` (verb-marks-the-kind-of-work): no
  `kernel/llm` neighbour named a combinator that provides a value. Effect's own `with<X>`
  (`Effect.ts`: `withSpan`, `withTracer`, …) would also count as a word a library fixes.
- Unit 22, `llm-call.test.ts:171-198`: `LlmCall.ask` repeats retry's "a third failure ends the
  call" (rule-tested-once-at-its-lowest-unit). No neighbouring outer-unit test in `kernel/llm`.
- Unit 5, `data-where.ts:62` `Struct.map(where, encodeWhereValue)`: `Struct.map` takes a
  `Struct.lambda` value; no neighbour.

## 3. Recount

- Units: 25; clean 14 (1, 2, 7, 9, 10, 11, 12, 15, 16, 18, 20, 21, 22, 24); not clean 11 (3, 4,
  5, 6, 8, 13, 14, 17, 19, 23, 25).
- Findings: FALSE 7 (F1, F2, F3, F5, F6, F7, A1); TWO-READINGS 11 (W1-W9, F4, A2); TRUE 3 (T1,
  T2, T3).

## Causes left

1. **parameters-readable-at-the-call**, Applicability "Two positional parameters may share a type
   where their order is the call's meaning". It gives one example, a before-and-after pair. It
   says nothing of a subject with its observed value (F1), a symmetric check (W1) or a rest
   parameter (W3). The tier's "(wrong data)" fits F2 but not F1, whose swap refuses loudly.
   1 FALSE that is rule-true (F2), 1 FALSE (F1), 2 TWO-READINGS (W1, W3).
2. **behaviour-only-as-asked**, "no unasked default, fallback". Whether a default or fallback
   was "asked" cannot be judged on accepted code (W2, W4).
3. **absence-spelled-by-its-kind**, "by `as`, `!` or a library's own cast". The clause is right;
   the code lags, and the roadmap records the cast at one site of two (F5).
4. **one-source-per-fact**, "a test compares it with the source where no type check or decode
   between them does". The clause is right; the comparing test is missing. decisions.md records
   the copy but is not a TRUE source (F6).
5. **test-checks-a-requirement**, "a limit: the last value accepted and the first refused". Right
   for F7 and T3. W8 reads two ways on whether an inner chunk size is a "limit".
6. **verb-marks-the-kind-of-work**, "the name starts with a verb". Right; the code lags (F3).
7. **callback-is-a-lambda**, strict clause "optional or overloaded parameters". It catches
   `Arr.isArray`, an overloaded predicate whose tacit use costs no wrong value (A1). The clause is
   wider than the harm the tier names.
8. **Neighbour test**, "neighbours of its kind in its folder or module". It does not say whether
   "its folder" takes in a sibling subfolder of a shared part (a package, a kernel part), which
   has no module by the set's definition (F4, A2).
9. **invariant-lives-in-the-schema**, "a closed set is `Schema.Literals([...])`", for a
   compile-time-only set no value is built from (W5).
10. **setting-read-by-who-knows-it**, "never read by a variable name inside the unit that uses
    it", for an SDK's default chain (W6).
11. **backend-behaviour-proven-on-the-backend**, "a foreign key's delete action … where a rule
    chose one", for a cascade that no delete reaches (W7).
12. **assertion-sees-what-it-claims**, "the comparator sees every field of what it compares", for
    a count used as a precondition (W9).

Resolved by the set's own tie-break, not counted as a cause: `effect-generator-form` against
`effect-function-form` ("a generator body may keep such a step as a statement"). The generator
rule's narrower Applicability holds, per `two-rules-pull-apart`.

## Unverified

- W6: whether the AWS SDK reads the endpoint by an environment variable name. Only our docs
  (`message-queue.ts:91-92`, `api.layer.ts:74-75`) say so; the SDK's source was not opened.
- W7: "nothing deletes a user" rests on `git grep` for delete calls outside `repos`, `docs` and
  `.claude`; a raw SQL delete in a script was not searched for separately.
- Unit 24: whether each case gets its own database under `Effect.provide(RepositoryTest)` was not
  run. The cases insert the same user ids, so a shared database would fail them, and accepted code
  passes `make check` by the lab's premise (not rerun here).
