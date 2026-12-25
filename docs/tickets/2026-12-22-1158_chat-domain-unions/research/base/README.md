# The results over the lab's branch, kept for the owner's review at the end

The owner had every result of the runs over the lab's branch saved, to review at the lab's
end (request.md, part 412). This page is the way in: what each file holds, then every
finding with where it goes. The files keep each run as it came; nothing is decided by a
review itself. All ran read-only over `refactor/chat-domain-unions` at `L8.11`'s tree
(`8db0a381b7`), before L7's merge.

## The files

| File | What it holds | Who ran it |
|---|---|---|
| [applications-vs-chat-audit.md](applications-vs-chat-audit.md) | `usage`, `user` and `identity` held to the chat's form, trait by trait (part 400) | 9 `opus` agents, 1,733,492 tokens |
| [chat-form-traits.md](chat-form-traits.md) | the 56 traits of the chat's form that audit drew, and 24 places where the chat departs from itself | the audit's first agent |
| [code-review.md](code-review.md) | the `code-review` skill over the whole range, held to the ticket's goals (parts 403, 404) | one agent, `fable high`, 343,133 tokens |
| [pickup-second-reader.md](pickup-second-reader.md) | the code review's F1 shown by a run, and its D4 and D2 refuted | one `reviewer`, `opus high`, 218,890 tokens |
| [pickup-cases.txt](pickup-cases.txt), [pickup-red-run.txt](pickup-red-run.txt), [pickup-fix.diff](pickup-fix.diff) | that reader's two failing cases, their red run, and the fix it saw turn them green | the same |
| [review-all.md](review-all.md) | the lab's `review all`: nine passes, each held to the Intent (parts 403, 404) | 9 `reviewer` agents, `fable high`, 2,035,647 tokens; no second reader |
| [rules-carry-the-form.md](rules-carry-the-form.md) | whether the rules carry the code the lab wrote: an audit, a review, research and a probe (part 407) | 12 `opus` agents, 3,222,258 tokens |
| [rules-probe-draft.txt](rules-probe-draft.txt) | the module the probe's agent wrote from the proposed rules alone | the probe's agent |

## The code review: one confirmed bug, four older faults

| Id | Finding | Where it goes |
|---|---|---|
| F1 | `application/core/chat/use-cases/reply-to-message.use-case.ts:165`: the worker takes a user message's newest Run by date, so a failed Run dated later hides the queued one, which blocks its chat for good. A regression of L2.46, **confirmed by a run** | the fix of L11 (`L11.7` on), in its Shape, as a `:bug: fix` of its own |
| P1 | `application/core/chat/use-cases/ask-message.use-case.ts:92`: two asks on one chat at once end in a 500 for the loser, not the 409. Older than the range, widened by it | `Later` |
| P2 | `application/core/chat/domain/run/run-pickup.ts:36`: a second delivery while the first worker still answers fails the live Run, and the billed reply is thrown away. Older | `Later` |
| P3 | `application/core/chat/use-cases/title-chat.use-case.ts:53`: the title job bills a model call before it checks the chat is still untitled. Older | `Later` |
| P4 | `application/core/chat/domain/chat-context/chat-context-cutter.ts:103`: a cut that drops nothing still bills a summary and keeps every message. Older | `Later` |
| D1 | a lost update from the chat's whole-model writes, the cost the owner accepted in part 383; a guard on `updatedAt` would close it | the owner's question, open |
| D2 | `reply-to-message.use-case.ts:88`, a branch on one case | refuted: a choice of two |
| D3 | the init migration regenerated | no change: the Intent asks for it |
| D4 | `packages/aws/queue/queues.ts:275`, `fromConfig` dies | refuted as a change of behaviour: `Config.Literals` refuses the name first |

## The `review all`: 31 findings

Each pass judges the ticket's goals partly met, none not met. It did not find F1.

| Id | Finding | Where it goes |
|---|---|---|
| HD1 | packages/aws/queue/queue-poll.ts:151 — Older than the range (queue-poll.ts is unchanged in it; L8.6 added its unit cases, none on this). A failed call of changeMessageVisibilityBatch for the messages consume reported failed ends handleBatch at :151 before … | the fix of L8 (`L8.12` on), in its Shape |
| I2 | application/core/chat/use-cases/reply-to-message.use-case.ts:88 — The one production branch on a union's status written as an `if` on a field, against the Intent's 'Code branches by a total match over a union' (lab.md:14) and the owner's aim. The abandon's … | refuted by the second reading (a choice of two, an early return): no change; `Later`, the refusal derived twice |
| I3 | application/core/chat/use-cases/ask-message.use-case.ts:71 — An operator-visible change the Intent's 'Users and operators see three changes' (lab.md:21) does not list: the chat's tracing span names. 38 names are gone and 22 are new (ChatMessager.ask -> … | the owner's: the Intent's sentence is his; PR #173's description takes the span names |
| D1 | kernel/data/data-where.ts:54 — For L9. `Where.encode` turns a `DateTime` alone into a bare `Date` (type :21-22, arm :52-55, doc :74-76, unit case kernel/data/__tests__/data-where.test.ts:58, fact line application/CLAUDE.md:112). Drizzle takes that value in no … | L9, with its `shaper`, as an open `[D:ai]`, not drawn |
| I1 | docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:13 — The Intent the range is held to states five things the code at HEAD no longer does, each replaced by a later [D] of Knowledge (parts 307, 383 to 392) while the section was left as it was: … | the owner's: the Intent is his text |
| I4 | docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:357 — The Map's Status column is stale for four steps: L8 reads 'not started' (:357) and L4, L6 and L11 read 'in progress' (:353, :354, :360), while the range holds each one's merge (91037e719f L8, … | done at `L9.18` |
| HA1 | application/core/chat/__tests__/services/run-limiter.test.ts:101 — The one case of the global budget runs with a Run limit set (`userRunLimit: oneRun`); at the base the ask's and the retry's budget cases ran with none (`userRunLimit: Option.none()`, the … | the fix of L11 (`L11.7` on), in its Shape |
| HA2 | application/core/chat/__tests__/domain/run/run-factory.test.ts:29 — The retry factory's case, and RunRetry's at __tests__/domain/run/run-retry.test.ts:21, stay green over a `createRetryRun` that keeps the failed Run's id and times: the fixture `failedRun` is … | the fix of L11 (`L11.7` on), in its Shape |
| HB1 | application/core/chat/__e2e__/infra/data/message.repository.e2e.ts:171 — The case "reads the chat's messages in creation order, not id order" inserts its two rows in creation order (lines 171-172), so Postgres's heap order already equals the expected order: … | the fix of L11 (`L11.7` on), in its Shape |
| HB2 | application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:775 — No case holds which user ReplyToMessageUseCase hands ChatContextSummariser.summarise (use-cases/reply-to-message.use-case.ts:118): the compaction cases compare the billed owners … | the fix of L11 (`L11.7` on), in its Shape |
| HB3 | application/core/chat/__tests__/use-cases/title-chat.use-case.test.ts:48 — Since the chat's update writes the chat whole, TitleChatUseCase must hand back the context it read (use-cases/title-chat.use-case.ts:63). Its one case of the write reads the fixture … | the fix of L11 (`L11.7` on), in its Shape |
| HB4 | application/core/chat/__e2e__/infra/data/run.repository.e2e.ts:246 — The case reads a Run by its id under its own chat and under a stranger; no case reads it under another chat of the same user. RunRepository.getOne filtering by `{ id, userId }` alone leaves … | the fix of L11 (`L11.7` on), in its Shape |
| HB5 | apps/api/chat/chat.handler.ts:51 — For L10, and as before the range: no unit case holds what the handlers `list`, `create`, `get` and `delete` hand UserChatController. The `getChat` doubles at apps/api/__tests__/chat/chat.handler.test.ts:479 and :494 ignore … | L10, for its Shape |
| HC1 | application/supporting/usage/__tests__/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget-limiter.service.test.ts:36 — The case "totals every user's usages created since the term's start" runs at the test clock's 0, where now equals the … | the step after L12 (the three modules' departures) |
| HC2 | application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts:245 — The one case of a model with no stored price bills Sonnet alone, so a fallback that takes Sonnet's default for every model passes every case. With … | the step after L12 (the three modules' departures) |
| HD2 | kernel/data/__e2e__/chat/run.entity.e2e.ts:142 — for L9: runs_failure_check, `(status = 'failed') = (failure is not null)`, has a case in one direction only ('a failed Run without its failure'), while runs_assistant_message_id_check and runs_usage_check have … | L9, with its `shaper` |
| HD3 | packages/schema/schema-model.ts:48 — The guard `Rec.has(model.fields, key)` of buildMintedKeys is held by neither the type checker nor a case: a model with a constructor-defaulted field that only its insert variant holds would be minted without the guard and … | the fix of L8 (`L8.12` on), in its Shape |
| RA1 | application/core/chat/__e2e__/infra/data/chat.repository.e2e.ts:157 — Eleven TestClock.adjust('1 second') calls sit in cases about a stored order, a newest Run or a renewed updatedAt, none about a delay or an expiry: chat.repository.e2e.ts:157,178,181,289; … | the fix of L11 (`L11.7` on), in its Shape |
| RA2 | application/core/chat/infra/data/chat.repository.ts:96 — The three differences between code and rules that lab.md:5125 leaves "for him, rule edits (none landed)" are in no line of ## Later and in no not-landed rules diff, so each has no recorded end. (1) … | (1) the fix of L11 (`L11.7` on), in its Shape, the owner's Decision 2; (2) and (3) `Later` |
| RA3 | application/core/chat/domain/run/run.model.ts:57 — RunActiveError { id } has no message getter, on code the range left as it was (it edited only the class's doc comment). Neighbours that have one: domain/run/run.model.ts:38 (RunNotFoundError), … | the fix of L11 (`L11.7` on), in its Shape |
| RB1 | apps/rest-api/index.ts:2 — for L10: the contract's entry exports `ApiChat`, which no code outside `apps/rest-api/chat/` reads since this range deleted `apps/api/chat/chat.mapper.ts`; `module-publishes-a-small-surface` lets an entry gain a name only when a … | L10, for its Shape |
| RB2 | apps/rest-api/chat/chat-api.model.ts:17 — for L10: the type aliases `export type ApiRun` (line 17, added in this range) and `export type ApiChat` (line 26, its reader deleted in this range) are read by nothing: every use of both names is of the schema value. … | L10, for its Shape |
| RC1 | docs/knowledge/glossary.md:498 — The Combining group entry links .claude/rules/principles/business-rules.md#act-that-refuses-is-one-static, a rule no file under .claude/rules holds at HEAD; it exists only in research/l11/domain-acts-rules-v5.diff. make … | closes when the six rule diffs land, on the owner's word |
| RC2 | packages/schema/schema-model.ts:26 — export type Minted<M> = Pick<...> is a named alias whose own expression is a Pick and is not wrapped in Types.Simplify; it is the one bare Pick alias in the code (written by L11.2). Neighbour on the rule's side: … | the fix of L8 (`L8.12` on), in its Shape |
| RC3 | docs/knowledge/roadmap.md:1013 — Lines 1013 and 1121 name application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts; L1 of this range moved the file to __tests__/infra/adapters/, so both anchors are false at HEAD. The lines themselves predate the … | the fix of L11 (`L11.7` on), in its Shape |
| RC4 | .claude/rules/tests/backend.md:2 — The file's paths name the repositories' folders (application/*/*/data/**, infra/data/**, the second added in this range) but neither application/*/*/use-cases/** nor services/**, while the rule's Subject names a … | the owner's: a rule file's `paths:` |
| RC5 | kernel/data/chat/run.table.ts:106 — for L9: the docs of RunColumns (run.table.ts:106), ChatColumns (chat.table.ts:45) and MessageColumns (message.table.ts:47) name the chat's entities, which this range deleted; only kernel/data/file/file.entity.ts is left. … | L9, with its `shaper` |
| D2 | application/supporting/usage/data/llm-price.repository.ts:16 — The update's where has three shapes for one meaning, the value as read: a pick of the model in the chat (application/core/chat/infra/data/chat.repository.ts:22), a list in the Run … | `Later` |
| D3 | kernel/data/llm/llm-price.table.ts:31 — For L9. `LlmPriceColumns` and `LlmUsageColumns` (kernel/data/llm/llm-usage.table.ts:77) are read by one type annotation each, in their own table's e2e file, now that L4's repositories decode through the models. L9's … | L9, with its `shaper` |
| D4 | application/core/chat/services/chat-context-summariser.ts:45 — The one factory a service calls: `summarise(userId, cut)` answers a `ChatContext` it builds by `ChatContextFactory.createChatContext(remain, compacted)`. The Intent has a pure build composed by a … | `Later` |
| D5 | application/core/chat/infra/data/run.repository.ts:76 — One method, two answers: the Run's `update` decodes the row `.returning()` hands back and filters it by status (:66-80), the chat's and the price's rebuild the model from their input with the `updatedAt` … | `Later` |

## The audit of the three modules: 20 departures stand

47 were claimed, 8 refuted, 19 already decided by the lab. The folders themselves are step
L12 (part 410). The 20 below go to the step after L12 (the three modules' departures), each decided at its Shape; two break
the template with no recorded reason, `usage-01` with `names-01`, and `names-04`.

| Id | Departure |
|---|---|
| usage-01 | breaks-the-template, policy, confirmed: application/supporting/usage/domain/user-llm-usage/user-llm-usage-state.ts:18 — UserLlmUsageState.build takes plain field shapes and rebuilds two values its only caller already holds as models, through a type whose name ends in … |
| usage-03 | differs-with-a-reason, other, confirmed: application/supporting/usage/services/facade/llm-price-refresher.service.ts:68 — The refresher's layer closes the adapter's layer. Recorded as open in docs/knowledge/roadmap.md:1068-1071. / true: As claimed: a known open item of … |
| usage-11 | differs-with-a-reason, other, corrected: application/supporting/usage/domain/llm-price/llm-price-changes.ts:21 — Six domain statics leave their return type inferred, where the chat states it on its policies, factories and combining groups. The rule … |
| usage-12 | cosmetic, tests, confirmed: application/supporting/usage/__tests__/services/facade/user-llm-usage-limiter.service.test.ts:18 — Test layers over doubles are named for the unit with Over. The rule layers-are-statics-of-their-service … |
| usage-13 | cosmetic, tests, corrected: application/supporting/usage/__tests__/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget-limiter.service.test.ts:30 — Most test files have no function per operation of the unit: each case takes the service … |
| usage-14 | cosmetic, tests, corrected: application/supporting/usage/__tests__/services/facade/user-llm-usage-calculator/user-llm-usage-calculator.service.test.ts:77 — Doubles and a fixture used by two files are written in each, against the form clause of … |
| usage-15 | cosmetic, other, confirmed: application/supporting/usage/services/facade/user-llm-usage-calculator/user-llm-usage-calculator.service.ts:26 — Two services annotate their span with the user's id. No other unit of application/ does (git grep … |
| usage-16 | cosmetic, other, corrected: application/supporting/usage/domain/llm-price/llm-price.model.ts:19 — The fields of LlmPrice are in another order than those of every other model of the two modules. / true: The one difference is where the spread sits: LlmPrice … |
| usage-17 | cosmetic, tests, confirmed: application/supporting/usage/__tests__/testing/index.ts:1 — The entry exports the meter's fake alone, and the fixtures are split by model, not named for the module. Only recordBilledOwners is imported from outside the module. / … |
| user-credential-interface | differs-with-a-reason, structure, confirmed: application/generic/user/domain/user/user.model.ts:18 — UserCredential, a value that is stored and that a use case takes, is a bare TypeScript interface. L6's Shape drew it so (lab.md:2098) and Decision 4 (lab.md:2004) gives the … |
| user-model-no-doc | cosmetic, docs, corrected: application/generic/user/domain/user/user.model.ts:6 — The model class User has no doc sentence; no lab.md line found decides it. / true: `User` is the only stored-record model without a class doc: `Chat`, `UserMessage`, … |
| user-e2e-repository-noun | cosmetic, tests, confirmed: application/generic/user/__e2e__/data/user.repository.e2e.ts:43 — The integration tests bind the repository to `repository`, not to the model's plain noun; no lab.md line found decides it. / true: The difference is real and … |
| user-fixture-not-at-epoch | cosmetic, tests, corrected: application/generic/user/__tests__/testing/user.test-fixture.ts:8 — The shared fixture is dated by a literal, not by epoch, with no reason stated; no lab.md line found decides it. That the milliseconds serve the database round … |
| identity-folder-of-user-secret | breaks-the-template, structure, corrected: application/generic/identity/domain/identity/user-secret-bytes.ts:5 — The user secret is a value of its own (a type, a byte count and a rule group), yet it shares the folder and model file of the identity's claims. The search of … |
| identity-authenticator-no-class-doc | breaks-the-template, docs, corrected: application/generic/identity/services/facade/identity-authenticator.service.ts:16 — The module's one service has no class doc, and its failing method authenticate has no doc on its line in the shape. / true: Only the one-sentence … |
| names-01-totals-fields | breaks-the-template, name, confirmed: application/supporting/usage/domain/llm-usage-totals/llm-usage-totals.model.ts:15 — `LlmUsageTotalsFields` is a pun on `…Fields`: it is a model's bare shape, read by UserLlmUsageState.build alone, not a new record's input. lab.md … |
| names-02-test-layer-over | breaks-the-template, tests, corrected: application/supporting/usage/__tests__/services/facade/user-llm-usage-limiter.service.test.ts:18 — Two names for one thing, a test's function that builds the unit's layer over doubles. `git grep` shows `<unit>Over` in seven unit … |
| names-03-identity-model-file | breaks-the-template, name, corrected: application/generic/identity/domain/identity/identity.model.ts:9 — The file and its folder are named `identity`, but no `Identity` is declared there; the class is `IdentityClaims`. The glossary keeps `Identity` for the API … |
| names-04-budget-model-file | breaks-the-template, name, confirmed: application/supporting/usage/domain/llm-usage-global-budget/llm-usage-global-budget.model.ts:4 — A model file is named for a model it does not hold: it has the refusal alone. `LlmUsageGlobalBudget` is the setting in … |
| names-11-calls-counts-requests | cosmetic, name, corrected: application/supporting/usage/domain/llm-usage-totals/llm-usage-totals.model.ts:9 — `calls` is `count()` of usages (data/llm-usage.repository.ts:45), and the glossary says a usage is one billed request, each retry of a call being … |

## The run on the rules: 126 gaps stand, none edited

179 items; 4 refuted by the second readers. Every edit of a rule or a `CLAUDE.md` waits for
the owner's word. What its agents put first:

- The landed instructions ask for the older design: `selectOne` and `selectMany`, an insert
  that generates ids, an update of the changed fields alone, a check and a build composed by
  the use case. The design the lab wrote stands only in the six diffs of `research/` that
  are not landed; landing them is the largest single gain.
- A factory for a new chat goes against `business-rule-is-pure` in both texts, so the fix
  the owner ordered (part 408) needs one phrase of that rule, or the next review undoes it.
- `write-names-its-rows` reads two ways on an update's miss, the point the chat's two
  repositories split on.
- In no instruction: `DbQuery.orDie` (a plain `Effect.orDie` passes the same signature, and
  Drizzle's error text prints a statement's parameters); that an empty list writes nothing;
  when an id and a time are generated (right before the write, after every wait); another
  aggregate held only by its id; the ban on a unit named `…Aggregate`, `…Service` or for its
  act; a secret as `Redacted`; how a service is declared; how a recorder is built.
- Two rules state a behaviour the library does not have at the pin, each seen in a run:
  `log-recover-annotate-apart` (`Effect.ignore` and a catch of every error let a defect
  through) and `json-schema-annotation-on-the-encoded-side` (a library check's annotation
  is carried).
- The probe: 48 of the 56 traits bind a module of its kind; the draft held 36 and departed
  from 12, most of them in the domain act, whose text is all unlanded.

## What the owner is asked, from these results

- F1's fix, P1 to P4 and the guard on `updatedAt`: which of the older faults this lab takes.
- The six rule diffs, the phrase for the chat's factory, and the gaps above: which land.
- I1 and I3: the Intent's sentences that later decisions replaced, and the span names.
- RC4: the `paths:` of the rule file for backend tests.
