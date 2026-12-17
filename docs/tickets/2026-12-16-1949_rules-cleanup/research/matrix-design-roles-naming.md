# Matrix: design rules on roles and naming, and stops.md

Slice `design-roles-naming`, lab `rules-cleanup`, step L1 second phase. Researcher, 2026-12-16.
Tree `/Users/v/lab/app-template` at `0baa8dbf9a`, read-only. Facts and proposed verdicts only; the owner decides.

- **Units:** 50, from 10 rule files (37 `###` blocks, plus the six questions of name-and-body.md as 6 units) and stops.md (9 questions, 4 pairs).
- **Lines today:** 653 (`wc -l`). **After every verdict:** about 540.
- **Verdicts:** keep 15, sharpen 16, pointer 2, merge 11, delete 1, owner 5.
- **Table gap:** the verdict table has no row for worth C with good text and no code to point at. The six questions of name-and-body.md, `finding-names-the-question`, fall there. I marked these 7 units `keep` and flagged each one "(C, gap)".

Legend:
- **Worth:** A a bug or lost data · B structure · C reading · D taste.
- **Code:** shows · mixed · contradicts · no-code · not-in-code.
- **Record:** fixed:rejected for the file, from history.md §2 (file level only, since ids are cited about 30 times in all), plus overrides and churn.

## handlers.md (61 lines; record for the file: 27 modifications, 8 REVIEW, 4 OWNER rounds; no fixed:rejected row)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| handler-calls-one-thing | B | bad-example | shows: 10/10 chat endpoints call one method, or `getOne` then one; 0 repository imports in apps/api, apps/queues | churn only | sharpen | Replace `buildApiOrder` (naming-groups refuses it; decisions.md:521 rejects `buildApi<Model>`) with `ChatMapper.build`, chat.handler.ts:22. |
| message-handled-once | A | several-requirements (once; Replier ends work; one tail; status guard; outside call after claim; catchTags; bans) | shows: 2/2 tails `Effect.catchTags`; 0 `catchCause`/`catchDefect`/`Effect.ignore` in apps/queues | none; conflict with errors-and-logs.md:17-19 (`Effect.ignore`) | sharpen | Split in two; scope the `Effect.ignore` ban to a handler's tail. chat-messager.service.ts:112 ignores a non-waited send legitimately. |
| queue-handlers-in-the-worker | B | several-requirements; restates architecture.md and the naming.md `.handler` row | shows: 2/2 in apps/queues/chat/; one chain, apps/queues/queues.ts:24-32; cross-module listener: no-code | none | sharpen | Cut to the unique part (another module's listener inside the event's one handler; a queue per listener is the owner's). Point the rest to queues.ts:24-32. |
| handler-span | C | good | shows: 15/15 `Effect.fn` spans `<Group>Handler.<endpoint>`; constant health has none; 3 builders untraced (code-sweep #50, real=false) | none | pointer | Point to apps/api/usage/usage.handler.ts:7-21 and apps/queues/chat/reply-to-message.handler.ts:11; the span form is functions.md#effectful-function-follows-llms. |

## service-roles.md (73 lines; record 7:0; 2 owner overrides at L5.1 `d256b1ee58`)

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| service-named-by-its-role (+ table) | B | good (Applicability: settings, scripts, `.client`) | shows: 19/19 application `*.service.ts` end in a table role; settings exempt | 7 fixed; reviewer.md:46 cites it | keep | The "Picked when" column decides a new unit's role, which code cannot teach. Scripts' `*Service` are exempt (roadmap.md:900 open). |
| one-controller-per-aggregate | B | stale (absolute-but-broken) | contradicts: `UserChatController` has no ask and reads no other module; the handler yields `ChatMessager` after `getOne`, chat.handler.ts:13-14,56-65 | owner override, history C#7 (L5.1); Later roadmap.md:1139 | sharpen | Rewrite to the owner's L5 form: a Messager's command is called by the handler after the Controller's `getOne`, and another module's check sits in the Messager's wrap. |
| creating-check-in-its-creator | A | absolute-but-broken | contradicts 2/2: the run-limit count sits in the Messager's wrap, outside the transaction (chat-messager.service.ts:131-158); `ensureNoActiveRun` runs before the transaction (chat-aggregator.service.ts:80) | owner override C#6 (L5.1); Later roadmap.md:1135-1138; decisions inventory C2 | owner | See Owner decisions 1. The override covered one situation, and decisions.md:723-726 still states the old line. |

## use-cases.md (50 lines; record: named once; the concept churned: function, then service (E3), then folder removed (L1.89))

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| use-case-is-what-a-handler-calls | B | several-requirements; duplicated 5 times (design.md Duplicates) | no-code (`git ls-files \| grep use-case` → the rule file alone) | decisions inventory C1 | owner | The "service call plus its event" clause pulls against decisions.md:147-153 and reaction-is-an-event. See Owner decisions 2. |
| use-case-is-a-service | B | several-requirements; its `Transaction` clashes with holds-only-its-flow (decisions inventory C7) | no-code | E3 owner "ok" (rules-traits) | sharpen | Drop `Transaction` from the list `make` yields: each module's call commits in its own transaction (use-cases.md:39-40). |
| first-use-case-creates-its-folder | B | good, procedure | no-code | linked from decisions.md:1909 | merge -> docs/knowledge/architecture.md#a-use-case | The same steps are at architecture.md:345-350, in more detail. |
| use-case-holds-only-its-flow | B | several-requirements; the transaction clause repeats writes-and-sends | no-code | none | sharpen | Link the transaction clause to writes-in-one-transaction. Fix the defect in the doc instead: the example at architecture.md:373-385 opens one `transaction.run` over both modules. |
| sets-in-one-batch-call | C | several-requirements; misplaced (the subject is a store's, not a use case's) | mixed: `LlmPriceStore.create` inserts once, while `update` reads one row per model (llm-price-store.service.ts:57-60) | none | sharpen | Move the batch rule to store-owns-its-records. Cut "return a model as is", which handlers.md says already. |

## writes-and-sends.md (49 lines; record: history A#2, writes-in-one-transaction against checks-before-writes, settled by review L2.3 `b5b7b33ebf`)

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| checks-before-writes | A | good (boundary: a step's guard may repeat) | shows: the wrap checks before `inner.ask` (chat-messager.service.ts:150-161); `ensureNoActiveRun` runs before the transaction (chat-aggregator.service.ts:80) | A#2 | keep | The code shows the order but not why (a refused flow writes nothing). |
| writes-in-one-transaction | A | good (Applicability: bucket) | shows: 4/4 `transaction.run`, piped or as the last argument (chat-aggregator:99,146; user-store:48; llm-price-refresher:47); refresher reads the page first | A#2 | keep | Make it the one home of "a transaction is local to one module"; 4 other copies link here (design.md Duplicates). |
| send-after-commit | A | several-requirements (order, form, fail-or-ignore, uninterruptible, accepted cost) | shows: `Effect.uninterruptible` on ask/retry (chat-messager.service.ts:114,124); send after the aggregate commits; the Replier is `interruptible` inside (chat-replier:67) | none | sharpen | Point to chat-messager.service.ts:86-124 for the form; keep only the rejected alternatives (outbox on the owner's word, never a retry, sweep or send inside). |
| no-lock-in-the-process | A | good, with a link to database.md#guards | shows: guarded writes die (3/3, code-chat.md #13); the count accepts overshoot (chat-messager.service.ts:150-154) | linked from service-roles and decisions.md:726 | keep | The forbidden alternatives (a lock, a caught guard death) are not-in-code. |

## naming.md (53 lines; record 24:3, the most churned file: 74 modifications, 16 REVIEW and 16 OWNER rounds; conflicts A#1, #9, #12, #13 all fixed)

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| file-name-carries-its-role (+ table) | B | several-requirements: the `Where` column restates architecture.md:273-283 and runtime/scripts CLAUDE.md | shows: 29/29 suffixes in the tree are rows (command in Checked) | 24:3; churn 74 | sharpen | Keep suffix → what it holds. Link the `Where` column to architecture.md#where-things-live, the churn source (A#1, A#9). |
| file-without-a-role-names-its-owner | C | vague (nested owner chain) | mixed: code-sweep #43 real (db-transaction.ts → `Transaction`), #32 real (`user-secret-bytes.ts` in domain/identity) | rewritten in ddd-structure L8.3 (A#13) | sharpen | Replace the nested chain by two exemplars: `db-filter.ts` → `DbFilter` (packages/db) and `run-policy.ts` (application/core/chat/domain/run). |

## naming-groups.md (39 lines; record: named twice)

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| exported-function-is-a-static-of-its-group | C | absolute-but-broken; several-requirements (the layer placements repeat layers.md) | shows, with an unlisted case: of 8 exported non-test functions, 3 are test support and 2 class factories; `SQSQueue(queue)` and `LambdaWorker(handled, …)` are called per element (app.stack.ts:43, workers.app.ts:30) | decisions inventory C8 | sharpen | Add the naming.md `.template` case `<Template>(<element>)` to Applicability; the code and naming.md:47 agree. |
| static-called-by-class-name | C | absolute-but-broken | mixed: static-to-static calls name the class (9 files, e.g. kernel/llm/llm-call.ts, 10 sites); `this` appears only in layer statics (39 `Layer.effect(this, this.make)`/`this.layerNoDeps`) | none | sharpen | Add an Applicability: a layer static's `this` (`Layer.effect(this, this.make)`, layers.md:20) is no static held as a value. |

## naming-messages.md (31 lines; record: named twice; `job-names` removed)

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| event-names | B | several-requirements; its handler clause contradicts handlers.md:40-41 | shows: 3/3 events are `<Object><PastVerb>` (chat.events.ts:12,18,21); handlers are named by event once and by work once (code-sweep #60, real=false: situational) | none | sharpen | Cut "its handler (`OrderShippedHandler.handle`) take that name"; handlers.md#queue-handlers-in-the-worker and queues.ts:29-31 hold the handler's name. |
| deployed-message-keeps-its-wire | A | good | not-in-code (the cost of a rename is deploy-time loss) | none | keep | An irreversible loss of queued work that tsc cannot see. |

## naming-symbols.md (74 lines; record 9:0, 1 kept against (A#3), 22 modifications; E5 `layerTest` accepted by the owner)

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| type-names | C | good; but it restates 3 places | shows: every error is `<Model><Problem>Error` (code-chat.md #21, code-generic-supporting.md #19) | none | merge -> .claude/rules/design/service-roles.md#service-named-by-its-role | The service and use-case forms are owned by service-roles.md and use-cases.md:18. The error form is shown by the code (chat.model.ts:31-39). |
| method-argument-types-from-the-model | B (the Controller's where is the module's published type) | several-requirements | mixed: 10/16 service argument types follow; 6 break (`AggregateChatWhere`, `ContextChatWhere`, `ReplyChatWhere`, `TitleChatWhere`, `MessageManyWhere`, `RunCountWhere`) | Later roadmap.md:894-900, :1153-1155 | owner | See Owner decisions 3. |
| constant-names | C | absolute-but-broken; several-requirements | contradicts in part: about 30 exported schema constants are PascalCase (`RunStatus` run.model.ts:11); `ChatHandler` (a layer) fits neither form | kept against it, A#3 (lab.md:285): lint and tsc refuse the inline layer | sharpen | Add the boundary "a schema constant and a handler group are PascalCase". Narrow "a layer read once inline" to code outside tests (biome-effect.grit:33, TS377033). |
| class-fixed-value-is-a-static | C | good | shows: code-sweep #3 real=false (the static or const follows who reads it); `MessageText.openingLength` message.util.ts:14 | model-rules.md:23 links it | pointer | Point to message.util.ts:14; keep one clause, the `make` gotcha (tsc refuses the class inside its own base expression), which the code cannot show. |
| test-layer-is-a-layer-test-static | C | vague ("a constant `<Model>Test` (`layer<Model>Test(…)`)" names two forms) | shows: code-sweep #54 real=false: a constant `<X>Test` (database.test-layer.ts:11), a function `layer<X>Test(…)` with options (chat.test-layer.ts:60), 3 `layerTest` statics; e2e `RepositoriesTest`/`RepositoryTest` (#101, real) | E5 owner-accepted; glossary.md:631 and decisions.md:2083 link it | sharpen | State it as "constant `<X>Test`; a function `layer<X>Test(…)` when it takes options", naming the two exemplars. |

## naming-verbs.md (63 lines; record 4:0, 1 Later (`count`, roadmap.md:1150))

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| verb-marks-the-kind-of-work (+ list) | C | vague (reads as a closed list); several-requirements (12 bullets) | mixed: the code uses `reply`, `ask`, `retry`, `summarise`, `recognise`, `title`, `count` outside the list; `aggregate<By>` is no-code | Later roadmap.md:1126-1127 (`retryAfterOf`, `toLlmError` "not verb-first by the list"); C#1 the owner chose `selectOne(where, { orderBy })` over a new name | sharpen | Say the list covers reads, writes and pure kinds; a domain act takes its own verb (role-has-its-verbs). Drop `aggregate<By>`, per the owner's L9.1. |
| role-has-its-verbs (+ list) | C | good | shows: about 55 methods of 19 services; 1 break, `RunStore.count` (run-store.service.ts:44) | Later `count` (roadmap.md:1150) | merge -> .claude/rules/design/service-roles.md#service-named-by-its-role | A Verbs column in the role table: a new role is then one row, not two files (service-roles.md:16-17 asks for both). |

## name-and-body.md (68 lines; record 5:1, 2 Later; decision `names-judged-by-one-rule`)

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| six-questions-head-the-naming-rules | C | conflicts with rule-conflicts.md:10-14 | not-in-code | history P3 (judgement findings deferred by construction); decisions inventory C6 | owner | See Owner decisions 4. |
| Q1 name tells the intent | C | good (glossary boundary) | shows: `handle` is used only as the glossary's handler (6 handlers) | none | keep | (C, gap) A judgement test that no code shows. |
| Q2 one word per concept | C | good | not-in-code | stops pair 1 is an instance | keep | (C, gap) The one home for stops pair 1's noun half. |
| Q3 body does what the name promises | C | good | not-in-code | none | keep | (C, gap) Unique. stops Q4 links here. |
| Q4 one level of abstraction | C | conflicts with rule-conflicts.md:15-17 and composing.md step-used-once | follows Q4: 4/4 single-use rule pieces are cut out (`ensureNoActiveRun`, `ensureRetryable`, `ensureUnstarted`, `RunLimitPolicy.ensureBelow`: chat-aggregator.service.ts:80,103,114; chat-messager.service.ts:155) | C#10 (owner pulled out a step used once, `6b953c2d1f`) | owner | See Owner decisions 5. |
| Q5 cohesion | C | good (a measure, not an argument) | not-in-code | composition.md links it | keep | (C, gap) |
| Q6 one sentence | C | good | not-in-code | comments.md:3 builds on it | keep | (C, gap) |
| finding-names-the-question | C | good | not-in-code (review format) | none | keep | (C, gap) Lets the author apply a fix without a second round. |

## stops.md (92 lines; record: none at unit level; toolkit inventory C12 asks whether stops bind)

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| Q1 What breaks if removed? | C | no-boundary (a wrap: nothing breaks when folded) | not-in-code | C#2, C#3: the owner kept forwarding services against deletion-test | merge -> .claude/rules/design/minimal.md#deletion-test | It is the deletion test. Its "purpose reappears" boundary settles the wrap case that Q1 leaves open. |
| Q2 already in Effect, Alchemy or the code | B | several-requirements | not-in-code | duplicates memory neighbour-before-signature | merge -> .claude/rules/effect/core.md#shape-copies-its-precedents-mechanisms | The same five mechanisms. The neighbour `path:line` is SKILL.md:112-115. |
| Q3 rule a pure function in a module | B | good | shows (rules in domain/) | none | merge -> .claude/rules/design/modules.md#rules-and-models-stay-in-modules | Q3 cites that block (stops.md:18). Move "a value a rule reads and its formula are the rule's" there. |
| Q4 named for what it returns, wraps or composes | C | several-requirements | not-in-code | none | merge -> .claude/rules/design/composition.md#unit-keeps-one-purpose | Its parts are name-and-body Q3 and minimal#deletion-test (which stops.md:21 links). |
| Q5 test helper beside its one test | C | conflicts with test-support.md:18-19 | mixed: code-sweep #97 and #18 real: `layerUserTest` and `layerIdentityTest` are shared yet used by one file; usage keeps 8 local `…Over` | none | merge -> .claude/rules/effect/test-support.md#test-code-at-the-bar-of-app-code | One home for where a test helper sits. That rule already says that one two files share goes to `testing/`. |
| Q6 who reads it? none: not written | C | good | not-in-code | C#4: the owner kept three public names only tests read | merge -> .claude/rules/effect/error-classes.md#one-name-per-failure | "A field nobody reads is not written" is said there. Widen it to a type or method. |
| Q7 unit knows only its own | B | vague ("knows nothing of who calls") | shows: services name no queue or request; the delivery's end is the handler's tail (reply-to-message.handler.ts:20-34) | none | keep | A boundary (dependency direction) that no rule states whole. Close: errors-and-logs#failures-in-one-tail. |
| Q8 flow top to bottom, one tail | C | good | shows | none | merge -> .claude/rules/effect/errors-and-logs.md#failures-in-one-tail | Plus style.md#generator-stays-flat. Both say it in full. |
| Q9 neighbour's shape | C | good | not-in-code | duplicates memory neighbour-before-signature | merge -> .claude/skills/lab/SKILL.md (Shape rows carry the neighbour, :112-115) | Stops Q2 asks the same neighbour. The list of questions can stay as links. |
| Pair: one noun, the path says what a delete means | B (a route is a deployed contract) | good | no-code (no link routes yet) | none | keep | The noun half is name-and-body Q2; the route half has no rule. Disagrees with the first audit's merge. |
| Pair: a use case writes only its actor's | B | good | no-code | none | keep | No rule says it; there is no use case yet. |
| Pair: reuse by sourceId | B | good | no-code (`git grep sourceId` → stops.md and a ticket only) | none | keep | A data-shape precedent, stored once. |
| Pair: a diff and a read take Effect's | C | stale (a rule states it) | shows: `LlmPricePolicy.diff` (llm-price-policy.ts:17-31, `Arr.partition`); `getOne` in every store | none | delete | naming-verbs.md:25-26,31-33 state `diff(wanted, stored)` and `getOne`. stops.md:4-5: "a pair a code rule comes to state is deleted". |

## Owner decisions

### 1. Where a creating check goes (service-roles.md › creating-check-in-its-creator)
- **Rule:** service-roles.md:67-69, "it sits in the one unit that creates the model, its `Aggregator` … a read it makes runs inside the creating transaction; never a service of its own nor the command's `Messager`".
- **Code and the owner's L5.1:**
  - roadmap.md:1135-1138: "since L5 a count of an owner's active records is a check the command's `<Model>Messager.layerWithLimits` runs before the flow, to be stated once".
  - `ChatMessager.layerWithLimitsNoDeps` counts the user's active Runs in a wrap, outside any transaction (chat-messager.service.ts:131-158).
  - The per-chat check `ChatPolicy.ensureNoActiveRun` sits in the Aggregator, but before its transaction, over the handler's read (chat-aggregator.service.ts:80).
  - So 0 of 2 creating checks read inside the transaction.
- **Recommendation:** restate the rule as two cases.
  - A check over one aggregate's state stays in its Aggregator.
  - A count across an owner's records is the command's Messager wrap, run before the flow, its overshoot accepted (writes-and-sends.md#no-lock-in-the-process).
  - Drop "inside the creating transaction". Update decisions.md:723-726 with it.
- **Question:** Restate creating-check-in-its-creator as these two cases, per the L5 code?

### 2. Is "one service's call plus the event its fact raises" a use case?
- **Rule:** use-cases.md:11-12, "an order of two modules' writes, or one service's call with the event its fact raises after it". composition.md item 4 and layering.md#role-service-is-the-last-grouping say the same.
- **Other side:**
  - decisions.md:147-153: "the events sent after them, sits in that module's `Messager`".
  - module-reactions.md#reaction-is-an-event: "an event the fact's module sends after its commit".
- **Code:** `ChatMessager` sends `UserMessageCreated` and `ChatInitialized` itself after its commit (chat-messager.service.ts:97-112), and no use case exists.
- **Recommendation:** a use case is only an order of two modules' writes. Drop the event clause from use-cases.md, composition.md item 4 and layering.md.
- **Question:** Drop the event clause, leaving the module's own service to send its facts?

### 3. The names of a method's argument types (naming-symbols.md › method-argument-types-from-the-model)
- **Rule:** naming-symbols.md:28-32, "a where the service's one `<Model>Where` … Only what neither gives is a type of its own, `<Model><Method>`".
- **Code:** 6 of the 16 service argument types break it:
  - `AggregateChatWhere` (chat-aggregator.service.ts:24), `ContextChatWhere`, `ReplyChatWhere`, `TitleChatWhere`: an old word order, on services that are not the model's store;
  - `MessageManyWhere` (message-store.service.ts:16): a second where of one store;
  - `RunCountWhere` (run-store.service.ts:23).
- **Later lines:** roadmap.md:1153-1155 asks to "allow `<Model><Method>Where` for a where argument, as `RunCount` would read as the number". roadmap.md:894-900 lists the old-order names.
- **Recommendation:** allow `<Model><Method>Where` for any method whose where is not the store's `<Model>Where`, and rename the 4 old-order types to that form.
- **Question:** Allow `<Model><Method>Where` and rename the four?

### 4. Two meta-rules for naming disputes
- **name-and-body.md:16-17:** "Another rule's line that asks for a name, body or doc these refuse is a defect of that line, fixed or reported with the change."
- **rule-conflicts.md:10-14:** "apply the one whose loss does concrete harm, and when neither does, leave the code … The owner's word is no rule line."
- **Record:**
  - reviewer.md:36-37 sends a line that name-and-body refuses as `judgement`, and SKILL.md:249 turns every `judgement` finding into a `Later` line (history P3).
  - spend-limits L5 left 21 `Later` lines asking a rule to change.
- **Recommendation:** one meta-rule, rule-conflicts.md. Cut name-and-body's "defect of that line" sentence and keep the six questions as the test of a name.
- **Question:** Cut that sentence, so rule-conflicts.md alone settles two lines that pull apart?

### 5. A step used once (name-and-body Q4)
- **name-and-body.md:44:** "a step is cut out under a name that passes 1 when two places use it or its model's rule holds it".
- **The other side:**
  - rule-conflicts.md:15-17: "a step leaves it for a declaration only when two places use it";
  - composing.md#step-used-once-stays-in-its-flow.
- **Code:** 4 of 4 rule pieces are used once and cut into a Policy (chat-aggregator.service.ts:80,103,114; chat-messager.service.ts:155). The owner pulled out a step used once (`6b953c2d1f`, history C#10).
- **Recommendation:** keep Q4 as written. Narrow rule-conflicts.md's sentence to "a step that is no piece of a model's rule".
- **Question:** Narrow rule-conflicts.md so that a model rule's piece is cut out even when used once?

## Where my verdict differs from the first inventory (design.md)

- **handler-span:** keep → pointer. The code shows it 15/15, and functions.md#effectful-function-follows-llms owns the span form.
- **one-controller-per-aggregate:** conflict → sharpen. The record settles it: the owner's L5.1 override and the `Later` at roadmap.md:1139.
- **creating-check-in-its-creator:** conflict → owner. Besides the Messager wrap, `ensureNoActiveRun` also reads outside the transaction (chat-aggregator.service.ts:80), so 0 of 2 checks follow it.
- **event-names:** conflict → sharpen. handlers.md and the code agree on `<Work>Handler` (code-sweep #60, real=false). Only naming-messages' clause pulls the other way.
- **static-called-by-class-name:** conflict → sharpen. Static-to-static calls name their class; `this` appears only in layer initialisers (39).
- **exported-function-is-a-static-of-its-group:** conflict → sharpen. The code (`SQSQueue(queue)`, `LambdaWorker(…)`) and naming.md:47 settle it.
- **use-case-is-what-a-handler-calls:** merge → owner. decisions.md:147-153 and the Messager's sends contradict its event clause (decisions inventory C1).
- **use-case-holds-only-its-flow:** conflict → sharpen. The defect is architecture.md's example, not the rule.
- **method-argument-types-from-the-model:** keep → owner. 6 of 16 types break it, and the `Later` at roadmap.md:1153 asks a change.
- **constant-names:** rewrite → sharpen, with a new fact: about 30 PascalCase schema constants break "camelCase".
- **class-fixed-value-is-a-static:** keep → pointer. code-sweep #3 verified that the code follows it.
- **role-has-its-verbs:** keep → merge into the service-roles table. The two tables list the same 12 roles, and a new role edits both (service-roles.md:16-17).
- **file-without-a-role-names-its-owner:** keep → sharpen. code-sweep #43 and #32 are real, and its nested owner chain is the vague part.
- **test-layer-is-a-layer-test-static:** rewrite → sharpen. code-sweep #54 verified one convention, so the fix is wording, not a choice.
- **stops Q1:** conflict → merge into minimal.md#deletion-test, whose "purpose reappears" answers the wrap case.
- **stops Q5:** conflict → merge into test-support.md, one home for helper placement.
- **stops pair "one noun":** merge → keep. Its route half has no other home.

## Cross-audit: other inventories' Conflicts touching this slice

- **libraries.md C4 and decisions.md C5** (`Effect.ignore`): message-handled-once bans it, while errors-and-logs.md:17-19 offers it. The code uses it only outside handlers (chat-messager.service.ts:112). This led to the scoped ban in the message-handled-once verdict.
- **decisions.md C1** became Owner decision 2. **C2** became Owner decision 1, plus `ensureNoActiveRun`.
- **decisions.md C4:** `buildApiOrder` is the bad example of handler-calls-one-thing.
- **decisions.md C6** became Owner decision 4. **C7** led to the use-case-is-a-service verdict (drop `Transaction`). **C8** is decisions.md:772 against naming-groups' Applicability: decisions.md should link the rule's exceptions.
- **libraries.md C10:** Q4 and composing are "settled" by rule-conflicts, but the code follows Q4's other clause. That became Owner decision 5.
- **libraries.md Duplicates:** handler-span ↔ functions.md ↔ observability.md:9, so pointer. layer-variant-is-a-static ↔ naming-groups ↔ constant-names ↔ naming-verbs `layer<Variant>`: the layer placements in naming-groups should link layers.md.
- **toolkit.md C12 and roadmap-memory.md C3:** whether stops bind. The shaper must "answer" stops.md questions (shaper.md:22), while memory `decisions-are-situational` calls the pairs precedents. Merging 8 of the 9 questions into their rules moves them into lines that do bind.
- **roadmap-memory.md Duplicates:** stops.md:10-11 = memory neighbour-before-signature, which supports merging Q2 and Q9.

## Checked

Commands, run from /Users/v/lab/app-template unless noted:
- `wc -l` on the 10 rule files and stops.md: 653.
- `git ls-files 'apps/api/**/*.handler.ts' 'apps/queues/**/*.ts'`; read chat.handler.ts, queues.ts, chat-initialized.handler.ts, reply-to-message.handler.ts.
- `git grep -n -E "Repository|kernel/data|DatabaseClient" -- apps/api apps/queues` (non-test): 0.
- `git grep -n -E "catchCause|catchDefect|Effect\.ignore|catchAll\b" -- apps application` (non-test): 1, chat-messager.service.ts:112.
- `git grep -n "buildApi"`: the rule, vite.config.ts (unexported), decisions.md:521.
- `git grep -n -E "Effect\.fn\('" -- apps/api apps/queues | grep -v "'[A-Z]…Handler\.…'"`: 0 off-pattern.
- Service classes: `git grep -h -o -E "export class [A-Z][A-Za-z]+ extends Context\.Service" -- application`; each file's shape members by awk; read identity-authenticator.service.ts:15-60.
- Read chat-messager.service.ts:95-175, chat-aggregator.service.ts:66-100, user-store.service.ts:40-50, llm-price-refresher.service.ts:28-50, llm-price-store.service.ts:36-78, llm-price-policy.ts:1-35.
- `git grep -n "transaction.run"`, `"Effect.uninterruptible\|Effect.interruptible"`, `"\.send("` under application and apps.
- `git ls-files | grep use-case`: the rule file alone; `ls application`.
- File suffixes: `git ls-files '*.ts' | … | grep -o -E '\.[a-z-]+\.ts$' | sort | uniq -c`.
- Exported functions: `git grep -n -E "^export (const [a-zA-Z]+ = (\(|<|async|Effect\.fn)|function )"` (non-test).
- `this` in statics: a count of `this.make|layerNoDeps|layer`, `Layer.effect(this` (39); class-name calls per domain or kernel group file (loop).
- Events and queues: `grep class` in chat.events.ts and chat.queues.ts.
- PascalCase constants: `git grep -n -E "^(export )?const [A-Z][A-Za-z]+ = "` (non-test).
- Test layers: `git grep -n -E "(const|function) [A-Za-z]*Test[ =(<]"`; `git grep -n "static readonly layerTest"`.
- Where types: `git grep -n -E "^export (type|interface) [A-Za-z]*(Where|Create|Update)…" -- 'application/**/services/**'`.
- Single-use policies: `git grep -n -E "RunLimitPolicy\.ensureBelow|ChatPolicy\.ensureNoActiveRun|RunPolicy\.[a-z]+"`.
- `git grep -n sourceId`; `differenceWith|Arr\.partition|static readonly diff`.
- `git show b5b7b33ebf --format=%s%n%b`.
- architecture.md:336-410; roadmap.md:890-906, 1125-1175; spend-limits lab.md:425-480.
- Unit ids referenced outside their files: `git grep -n -E '<ids>' -- docs .claude`.
- code-sweep.json (scratchpad audit folder): `python3 -I`, filtering inconsistencies with their `verified` entries.
- Read in full: design.md, history.md, code-chat.md, code-processes.md, code-generic-supporting.md. Read their Conflicts sections: libraries.md:280-345, toolkit.md:186-193 and 312-420, decisions.md:124-200, roadmap-memory.md:219-256.

## Unverified

- Whether `this` inside an arrow or generator static held as a value misbehaves in practice (static-called-by-class-name's Purpose); I did not run it.
- The ~55-method count for role-has-its-verbs comes from an awk over shapes, so a multi-line member may be missed.
- About 30 PascalCase schema constants is an approximate count from the grep (generated api.generated.ts excluded).
- The worth grades are my reading. History cites rule ids too rarely (about 30 times in all) to grade by record.
