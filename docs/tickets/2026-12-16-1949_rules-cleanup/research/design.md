# Audit: the design rules (`.claude/rules/design/`, 20 files) and `stops.md`

Tree: /Users/v/lab/app-template, branch `docs/rules-cleanup`. Read-only. 90 units: 77 `###` blocks
(Q1–Q6 of name-and-body.md and the "Where a change goes" list of composition.md counted as units,
since they bind), 9 questions and 4 before→after pairs of `stops.md`. The brief said 17 files;
there are 20 (`ls .claude/rules/design | wc -l`).

Verdict counts: keep 42 · rewrite 16 · merge 17 · delete 1 · conflict 14.

Checked against code (by `git grep`/`ls`/`bun .misc/lint/rule-filters.mjs`): 52 of 90 units, marked
✓ in the evidence column. Every relative link and anchor in the 20 files and stops.md resolves (72
links, script over `grep -E '^#'` headings).

## comments.md (`paths: **/*.ts, Makefile, **/package.json`)

| unit | verdict | hard/judgement | bends? | evidence (≤25 words) |
|---|---|---|---|---|
| comment-says-why | keep | judgement | yes | ✓ 650 TSDoc blocks in source; none restate a `@param`. Said nowhere else. |
| what-a-comment-never-holds | keep | hard | yes | ✓ 0 `@param/@since/@category`; 2 breaks: "roadmap 39" ticket refs, `chat-messager.service.ts:145,150` (spend-limits, merged today). |
| workaround-is-labelled | keep | hard | no | ✓ 29 `WORKAROUND(` in code, all in the required form. `paths:` includes `package.json`, which holds no comments. |

## composition.md (`**/*.ts`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| unit-keeps-one-purpose | keep | judgement | no | Same text as decisions.md:658-662 (the decision, its why); the rule is the operative copy. |
| Where a change goes (list 1–4) | rewrite | judgement | yes | Item 4 packs five placements; its "check another module answers" clause is repeated in 5 other files; item 2 conflicts with creating-check-in-its-creator. |

## domain-rules.md (`application/**, apps/**`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| status-move-is-a-pure-transition | keep | hard | yes | ✓ `RunMove`, `RunStatusInvalidError{id,from,to}` run.model.ts:31; all 3 callers `runs.update(run, yield* RunMove.x)` chat-aggregator.service.ts:73,118,145. |
| rule-is-a-pure-function | merge -> drizzle/model-rules.md#rules-in-groups-beside-the-model | judgement | no | "a static of its model's group of its kind" vs "statics of a class per kind"; "Store holds none" = layering#store-owns-its-records. |
| method-applies-its-own-rules | rewrite | judgement | no | Vague ("its rules"); pulls against handler-calls-one-thing: `ChatMessager.ask(chat)` trusts the Controller's owner read made first (chat.handler.ts:58-60). |

## handlers.md (`application/**, apps/**`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| handler-calls-one-thing | rewrite | hard | yes | ✓ code matches; example `buildApiOrder(order)` is an exported free function naming-groups refuses; code uses `ChatMapper.build` (chat.handler.ts:22). |
| message-handled-once | rewrite | hard | yes | ✓ no `catchCause/catchDefect/Effect.ignore` in apps/queues; one block holds ~6 requirements (once, Replier ends work, tail, claim before outside call, catchTags, defect). |
| queue-handlers-in-the-worker | rewrite | hard | yes | ✓ `apps/queues/queues.ts:24`; restates architecture.md:256-257 and naming.md `.handler` row; unique part: listener inside the event's one handler. |
| handler-span | keep | hard | yes | ✓ all 15 `Effect.fn` spans in apps/api, apps/queues match `<Group>Handler.<endpoint>`; HealthHandler (constant) has none. |

## layering.md (`application/**, apps/**`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| model-imports-only-utils | rewrite | hard | yes | ✓ followed (chat.model→Run held as field); Purpose "a .util imports only effect" stale: 6/6 `.util.ts` import `packages/schema` (naming.md row says so). |
| port-speaks-the-domain | keep | judgement | yes | ✓ 0 `*.port.ts` files exist; applies today through "a service over a client" (UserLlmUsageMeter ACL, architecture.md:174-177). |
| store-owns-its-records | rewrite | hard | no | ✓ 6 stores import no Policy/Move/other store; text mixes 5 requirements and a clause about Controllers, which are not stores. |
| composed-service-reaches-records-through-the-store | merge -> layering.md#store-owns-its-records | hard | no | "each row has one owner" vs "each record has one owner every caller goes through". |
| aggregator-writes-its-models | keep | hard | yes | ✓ only ChatAggregator calls `messages.create`/`runs.create|update` (git grep). domain-map.md:52 links it. |
| role-service-is-the-last-grouping | rewrite | judgement | no | Mixes Biome-override mechanics (= architecture.md Add a module, item 3) with the use-case boundary (= composition item 4). |

## minimal.md (`**/*.ts`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| less-code-never-fewer-units | conflict <-> memory minimal-means-simple-not-short | judgement | no | Rule: "less code in each unit"; owner via memory: minimal "not about amount of code… few concepts, flat". |
| deletion-test | keep | judgement | yes | Unique test; module-entries "No service is made only to forward" repeats it by link. |
| variation-is-a-value | conflict <-> naming-verbs.md#verb-marks-the-kind-of-work | judgement | no | "never a new name" vs "a grouping is `aggregate<By>` (`aggregateByDay`) of its own". |
| tests-are-no-caller | merge -> minimal.md#what-still-goes | hard | no | "code no caller reaches is dead" vs "dead code"; also stops Q6. |
| what-still-goes | merge -> minimal.md#deletion-test, #one-definition-per-fact | judgement | yes | Its three items are each defined in deletion-test (pass-through) and one-definition-per-fact (copy per variant). |
| fold-is-the-owners-call | keep | judgement | no | Tension with deletion-test "delete it" (who decides a pass-through?) and memory ask-only-critical (a fold is reversible). |
| one-definition-per-fact | rewrite | hard | yes | Mixes literal search, layer-provide depth, guard copies; ✓ `activeRunStatuses` copied run.model.ts:111 / run.table.ts:91, which application/CLAUDE.md:16-17 mandates without "ask". |

## module-entries.md (`application/**, kernel/**`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| model-entry-exports-by-name | keep | hard | no | ✓ 4 `domain/index.ts`: named exports only, from `.model/-state/.util`; path part held by Biome. |
| entry-exports-the-services-others-call | conflict <-> docs/knowledge/domain-map.md#exported-or-inner-service | hard | yes | "a supporting module's `<Model>Store`" vs "supporting or generic module… may export its Store"; ✓ generic/user/index.ts exports `UserStore`. |
| entry-changes-by-addition | keep | hard | yes | Process rule, said nowhere else. |
| queues-entry-reads-them-alone | keep | hard | no | ✓ only 5 files under apps/queues import `application/chat/queues`. Rule names apps/queues, but `paths:` omits apps/** (scope gap). |
| other-layers-take-the-entries-names | rewrite | hard | no | Most restates `biome-imports.grit` (architecture.md:579); only `import * as` is unguarded (Known gaps, architecture.md:603-605). |

## module-imports.md (`application/**, kernel/**`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| no-cycle-between-modules | keep | hard | yes | ✓ edges chat→usage,user; usage→user; identity→user: no cycle. Unique: `import type` cycle unseen by `noImportCycles`. |
| depend-toward-stability | keep | hard | yes | ✓ all 4 edges point toward stability (counts: chat→usage 18, chat→user 14, usage→user 9, identity→user 5). |
| no-import-of-a-part-above | keep | hard | yes | Names packages, but `paths:` omits packages/** (rule-filters --paths packages/db/db-transaction.ts: not listed). |
| test-support-stays-in-tests | keep | hard | no | Known gap architecture.md:610-615 confirms review-only; applies to every workspace, loads on two. |
| kernel-taken-narrowly | keep | hard | no | ✓ scope wrong: subject is `runtime`, but `--paths runtime/apps/api.app.ts` lists no module-imports.md. |

## module-reactions.md (`application/**, kernel/**`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| reaction-is-an-event | merge -> module-reactions.md#sync-call-or-event | hard | no | "listens to an event" vs "otherwise an event the other listens to"; also architecture.md:405. |
| ordered-flow-is-a-use-case | merge -> use-cases.md#use-case-holds-only-its-flow | hard | yes | "each module's call commits in its own transaction" vs "each module's call commits in that module's own". |
| sync-call-or-event | keep | judgement | yes | Unique criterion with source quote. |

## modules.md (`application/**, kernel/**`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| decision-read-before-an-exception | merge -> .claude/CLAUDE.md (decisions bullet) | judgement | no | "read its decision… first" vs "read that decision first and state what breaks". |
| module-sits-in-its-subdomain-type | keep | hard | no | ✓ `ls application` → core, generic, supporting. Restated architecture.md:185-202 (linked). |
| layer-folders-by-entry-and-model | keep | hard | yes | ✓ services/facade/, services/<model>/, settings beside their service (user-run-limit.ts). domain-map.md:76 contradicts it (stale). |
| rules-and-models-stay-in-modules | keep | judgement | yes | stops Q3 cites it. |
| rule-called-never-copied | keep | judgement | yes | Restated architecture.md:399-404 (linked). |

## name-and-body.md (`**/*.ts`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| six-questions-head-the-naming-rules | conflict <-> rule-conflicts.md#two-rules-pull-apart | judgement | no | "a line these refuse is a defect of that line" vs "apply the one whose loss does concrete harm". |
| Q1 name tells the intent | keep | judgement | yes | ✓ "handle" exempted as glossary term; 6 handlers use `.handle`. |
| Q2 one word per concept | keep | judgement | no | stops pair 1 is an instance of it. |
| Q3 body does what the name promises | keep | judgement | no | Unique. |
| Q4 one level of abstraction | conflict <-> rule-conflicts.md#two-rules-pull-apart, effect/composing.md#step-used-once-stays-in-its-flow | judgement | yes | "cut out… when two places use it **or its model's rule holds it**" vs "only when two places use it". |
| Q5 cohesion | keep | judgement | yes | composition links it as the measure. |
| Q6 one sentence | keep | judgement | no | comments.md builds on it. |
| finding-names-the-question | keep | hard | no | Review format, unique. |

## naming-groups.md (`**/*.ts`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| exported-function-is-a-static-of-its-group | conflict <-> naming.md#file-name-carries-its-role (`.template` row) | hard | yes | Row allows `<Template>(<element>)`; exceptions omit it. ✓ code: `SQSQueue`, `LambdaWorker` (runtime/templates), `WebSite` (web.app.ts:111) are free functions. |
| static-called-by-class-name | conflict <-> effect/layers.md#layer-provides-its-dependencies | hard | no | "never `this`" vs `Layer.effect(this, this.make)`; ✓ 38 statics use `this` (git grep), composition.md example too. |

## naming-messages.md (`**/*.ts, **/package.json`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| event-names | conflict <-> handlers.md#queue-handlers-in-the-worker | hard | no | "its handler (`OrderShippedHandler.handle`) take that name" vs "`<Work>Handler.handle` for the messages that ask the same work"; ✓ ReplyToMessageHandler. Events 3/3 `<Object><PastVerb>`. |
| deployed-message-keeps-its-wire | keep | hard | no | Unique, irreversible-loss guard. |

## naming-symbols.md (`**/*.ts, **/package.json`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| type-names | merge -> service-roles.md#service-named-by-its-role, use-cases.md#use-case-is-a-service | hard | no | "a use case is `<Verb><Object>UseCase`" said also in use-cases.md:18 and naming.md `.use-case` row. |
| method-argument-types-from-the-model | keep | hard | yes | ✓ `ChatWhere` chat-store.service.ts:14, `RunCountWhere`, `RunCreate` run-store.service.ts:23-28. |
| constant-names | rewrite | hard | yes | ✓ `ChatHandler`, `HealthHandler`, `StandTest`, `DatabaseClientTest` are Layer constants fitting neither `<Service><Variant>` nor `<Owner><What>Layer`. |
| class-fixed-value-is-a-static | keep | hard | yes | ✓ `moveRunRules` (a table) stays const, as allowed. model-rules.md links it. |
| test-layer-is-a-layer-test-static | rewrite | hard | no | "a constant `<Model>Test` (`layer<Model>Test(…)`)" names two forms; ✓ code: functions `layerChatTest`, `layerUserTest`, `layerIdentityTest`; 2 classes hold `layerTest`. |

## naming-verbs.md (`**/*.ts, **/package.json`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| verb-marks-the-kind-of-work | rewrite | judgement | yes | Reads as a closed list; ✓ code uses `reply, summarise, ask, retry, recognise, read, count` outside it; `aggregate<By>` clashes with variation-is-a-value. |
| role-has-its-verbs | keep | hard | yes | ✓ 20 services checked; one break: `RunStore.count` run-store.service.ts:44 (not a Store verb). |

## naming.md (`**/*.ts, **/package.json`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| file-name-carries-its-role (+ table) | rewrite | hard | yes | ✓ every suffix in code is a row. Rows `.stack/.template/.app/.resource/.layer/.command` restate architecture.md:273-283, runtime/CLAUDE.md:3-6, scripts/CLAUDE.md:9-13. |
| file-without-a-role-names-its-owner | keep | judgement | yes | ✓ 58 suffix-less files sampled, consistent; packages/CLAUDE.md:16 restates it. |

## rule-conflicts.md (`**/*.ts`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| two-rules-pull-apart | conflict <-> name-and-body.md#six-questions-head-the-naming-rules, Q4 | judgement | no | One of four precedence mechanisms; names one pair only (flow vs Q4), and states it opposite to Q4. |

## service-roles.md (`application/**`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| service-named-by-its-role | keep | hard | yes | ✓ 20/20 application services end in a table noun; scripts' `*Service` exempt by Applicability. |
| one-controller-per-aggregate | conflict <-> handlers.md#handler-calls-one-thing | hard | no | ✓ chat.handler.ts:13-14 yields Controller and ChatMessager; Controller has no ask/retry; architecture.md:253 "its ask over ChatMessager" stale. |
| creating-check-in-its-creator | conflict <-> composition.md#where-a-change-goes (2), domain-map.md:60-63 | hard | yes | ✓ active-Run count check sits in ChatMessager's wrap, outside the transaction (chat-messager.service.ts:131-170). |

## use-cases.md (`application/**, apps/**`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| use-case-is-what-a-handler-calls | merge -> composition.md#where-a-change-goes | judgement | yes | Same list ("order of two modules' writes… event… check of another module"). ✓ `application/use-cases` does not exist. |
| use-case-is-a-service | keep | hard | yes | Unexercised (0 use cases); architecture.md:393-398 restates. |
| first-use-case-creates-its-folder | merge -> architecture.md#a-use-case | hard | no | Same steps at architecture.md:345-350. |
| use-case-holds-only-its-flow | conflict <-> architecture.md#a-use-case (example) | hard | yes | "opens no transaction over modules" vs example's one `transaction.run` over both modules' writes, architecture.md:380-385. |
| sets-in-one-batch-call | rewrite | hard | no | Two requirements; subject in use-cases but applies to services; ✓ `LlmPriceStore.update` reads one row per model (llm-price-store.service.ts:58-60). |

## writes-and-sends.md (`application/**, apps/**`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| checks-before-writes | keep | hard | yes | ✓ ChatMessager wrap checks before `inner.ask`. |
| writes-in-one-transaction | keep | hard | yes | ✓ `transaction.run` in ChatAggregator:99,146. The "local to one module" clause is repeated 5× (see Duplicates). |
| send-after-commit | rewrite | hard | no | ✓ `Effect.uninterruptible` chat-messager.service.ts:114,124; one block holds 4 requirements and the outbox history. |
| no-lock-in-the-process | keep | judgement | yes | Links database.md#guards; agrees with code's per-owner count. |

## stops.md (`.claude/skills/lab/`, read by the shaper)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| Q1 What breaks if removed? | conflict <-> minimal.md#less-code-never-fewer-units | judgement | no | On a wrap nothing breaks if folded; minimal keeps it. Rail 2 carves units out (SKILL.md:28-30); Q1 does not. |
| Q2 already in Effect/neighbour | merge -> effect/core.md#shape-copies-its-precedents-mechanisms | judgement | no | Same five mechanisms ("what it brands, what tsc refuses…"); SKILL.md:112-115 asks for the neighbour too. |
| Q3 rule a pure function in a module | merge -> modules.md#rules-and-models-stay-in-modules | judgement | no | Q3 cites that block itself. |
| Q4 named for what it returns, wraps/composes | merge -> composition.md, minimal.md#deletion-test, name-and-body Q3 | judgement | no | Links minimal itself. |
| Q5 test helper beside its one test | conflict <-> effect/test-support.md#test-code-at-the-bar-of-app-code | judgement | no | "beside its one test" vs "earns its place only when several tests… not of one file". |
| Q6 who reads it? none: not written | merge -> effect/error-classes.md#one-name-per-failure | judgement | no | "a field nobody reads (no branch, no operator) is not written". |
| Q7 unit knows only its own | keep | judgement | no | Not stated in a rule. |
| Q8 flow top to bottom, one tail | merge -> effect/errors-and-logs.md#failures-in-one-tail, effect/composing.md#step-used-once-stays-in-its-flow | judgement | no | Both say it in full. |
| Q9 neighbour's shape | merge -> name-and-body.md Q2, SKILL.md:112-115 | judgement | no | Shaper already writes neighbour `path:line` per row. |
| Pair: One noun, path says delete | merge -> name-and-body.md Q2 | judgement | no | Noun part = Q2; route-shape half unique (no rule on routes). stops.md:4-5 says a pair a rule states is deleted. |
| Pair: use case writes only its actor's | keep | judgement | no | Not in any rule; no use case exists yet. |
| Pair: reuse by sourceId | keep | judgement | no | `git grep sourceId` finds only stops.md. |
| Pair: diff and read take Effect's | delete | hard | no | naming-verbs states `diff(wanted, stored)`, `getOne`/`getFirst`; effect/core module rule states the Array part. |

## `paths:` scope

`bun .misc/lint/rule-filters.mjs --paths <file>` shows which design rules load:

- `runtime/apps/api.app.ts`, `packages/db/db-transaction.ts`: the 10 `**/*.ts` files only. So
  `kernel-taken-narrowly` (about runtime), `no-import-of-a-part-above` and
  `test-support-stays-in-tests` (about packages and every workspace) never load where they bind.
- `apps/queues/queues.ts`: no module-entries.md (whose `queues-entry-reads-them-alone` names
  apps/queues) and no service-roles.md.
- `package.json`: loads comments, naming, naming-symbols, naming-verbs, naming-messages, none of
  which says anything about a manifest (JSON holds no comments). Wasted load.
- `domain-rules`, `layering`, `writes-and-sends`, `use-cases` load on `apps/**` too, though their
  subjects live in `application/` (handlers.md alone needs apps).
- composition.md also loads by `.claude/CLAUDE.md`'s explicit read, beside its `**/*.ts` filter.

## What `rule-conflicts.md` shows

Its existence says conflicts recur often enough that a meta-rule was written, yet the corpus holds
four different ways to settle them:

1. rule-conflicts.md:10-14: weigh concrete harm; neither harms → leave the code; ask when both do.
2. name-and-body.md:16-17: the six questions win; the other line is a defect.
3. SKILL.md:119-121: repos/ → `.claude/rules/` → neighbour, for a library construct; architecture +
   composition + naming → neighbour, for placement and name.
4. modules.md:14-17 and `.claude/CLAUDE.md`: read the decision before an exception.

It names one pair (a flow read whole vs name-and-body Q4) and states it as the opposite of Q4's own
text (see Conflicts 6). It names none of the pairs found below.

## Conflicts

1. **Where a per-owner create check goes.**
   service-roles.md:67-69 "sits in… its `Aggregator`… a read it makes runs inside the creating
   transaction; never a service of its own nor the command's `Messager`" vs composition.md:27-29
   "Every holder must get it… (a guard each write passes…) → wrap" and domain-map.md:60-62 "a
   check over a read before the flow". Situation: the user's active-Run limit. Code (merged today):
   `ChatMessager.layerWithLimitsNoDeps` runs `runs.count` + `RunLimitPolicy.ensureBelow` in a wrap
   of the Messager, outside the transaction (chat-messager.service.ts:131-170).
2. **One unit per handler vs read-then-act.**
   service-roles.md:50-58 "forwards each act… (a `Messager`'s command)… a handler group depends on
   one unit per resource" vs handlers.md:11-13 "calls one method of a service… before it at most the
   Controller's `getOne`". Situation: `ask`. Code follows handlers: chat.handler.ts:13-14,57-61;
   architecture.md:253 ("its ask over ChatMessager") is stale.
3. **Transaction across modules.** use-cases.md:39-40 "It opens no transaction over modules",
   writes-and-sends.md:19-20, module-reactions.md:21-22, architecture.md:339-340, domain-map.md:116
   vs architecture.md:380-385 example: "the writes of both modules commit together or not at all…
   `}).pipe(transaction.run)`". Situation: an agent writing the first use case copies the example.
   The same example calls `orders.place` on a Store (not a Store verb) and `requireActive` (not
   `ensure`).
4. **`this` in statics.** naming-groups.md:37 "by its class's name, never `this`" vs
   effect/layers.md:20,38 `Layer.effect(this, this.make)` and composition.md:48-59. Situation: any
   new service's `layer`. 38 statics use `this`. The rule's purpose (a static held as a value)
   does not apply to a static field initializer.
5. **Exported template functions.** naming-groups.md:11-24 (exceptions: a class factory only) vs
   naming.md:47 `.template` "or one called for each element of a list, `<Template>(<element>)`".
   Situation: `SQSQueue(queue)`, `LambdaWorker(handled, …)`.
6. **Cut out a step used once.** name-and-body.md:44 "cut out… when two places use it or its
   model's rule holds it" (example: a single `ensureOrderNotEmpty`) vs rule-conflicts.md:15-17 "a
   step leaves it… only when two places use it" and effect/composing.md step-used-once. Situation:
   a one-off check that is a piece of a model rule.
7. **Two meta-rules.** name-and-body.md:16-17 "a name, body or doc these refuse is a defect of that
   line" vs rule-conflicts.md:11-12 "apply the one whose loss does concrete harm… when neither
   does, leave the code". Situation: naming-verbs' Store verb vs Q1 intent name.
8. **A variation as a new name.** minimal.md:28-29 "a variation… is a value it already takes…
   never a new name" vs naming-verbs.md:38-39 "a grouping is `aggregate<By>` (`aggregateByDay`) of
   its own". Situation: totals grouped by day.
9. **Handler name for a shared-work queue.** naming-messages.md:16 "its handler
   (`OrderShippedHandler.handle`) take that name" vs handlers.md:41 "`<Work>Handler.handle` for the
   messages that ask the same work". Situation: `ReplyToMessageHandler` for two events.
10. **Which module may export its Store.** module-entries.md:38 "a supporting module's
    `<Model>Store`" vs domain-map.md:136-138 "supporting or generic module… may export its
    `<Model>Store`". Code: generic/user/index.ts exports `UserStore`.
11. **"Minimal".** minimal.md:12 "less code in each unit… never fewer units" vs memory
    minimal-means-simple-not-short "not about amount of code… few concepts and library functions,
    flat nesting". Situation: a wrap that adds two layer statics where an inline check is flatter.
12. **What breaks if removed.** stops.md:9 Q1 vs minimal.md:12-14. Situation: a shaper asks Q1 of a
    wrap; nothing breaks if folded, so Q1 says remove, minimal says keep. SKILL.md:28-30 (rail 2)
    reconciles it for rail 2 only.
13. **One-test helper.** stops.md:22 Q5 "beside its one test" vs effect/test-support.md:18-19 "earns
    its place only when several tests… not of one file". Situation: a helper one test needs.
14. **A copy guarded by an import ban.** minimal.md:59-60 "list the copies and the guard in a
    `Decision:` and ask" vs application/CLAUDE.md:16-17 "a value its table declares too… the model
    declares again". Situation: `activeRunStatuses` run.model.ts:111 / run.table.ts:91. Weak.
15. **Fold vs ask-only-critical** (cross-topic): minimal.md:49 fold "is the owner's call" vs memory
    ask-only-critical "Act on reversible work without a yes/no". Weak.

Stale doc lines met on the way (outside the rules): domain-map.md:76 (Messager "in
`services/<model>/`"; it is in `services/facade/` and exported), domain-map.md:73 (Calculator "not
exported"; `UserLlmUsageCalculator` is exported), architecture.md:253 (Controller's ask),
architecture.md:395 (a queue's `listen`: no such API in packages/aws/queue).

## Duplicates across files

- **"A check another module answers before one module's flow → the service its entry exports"**:
  composition.md:42-44, layering.md:79-80, module-reactions.md:22-24, use-cases.md:13,
  architecture.md:406-408, domain-map.md:100-102 (6 copies).
- **"A transaction is local to one module"**: writes-and-sends.md:19-20, use-cases.md:39-40,
  module-reactions.md:21-22, architecture.md:339-340, domain-map.md:116 (5).
- **What a use case is**: use-cases.md:9-14, composition.md:40-42, layering.md:77-79,
  architecture.md:338-345, domain-map.md:103 (5).
- **`<Verb><Object>UseCase`**: naming-symbols.md:21, use-cases.md:18, naming.md:38.
- **Reaction is an event**: module-reactions.md:12-17, :29-33, architecture.md:405, domain-map.md:105.
- **Store owns its records**: layering.md:31-52 (two blocks), domain-rules.md:29, service-roles table.
- **Where things live**: naming.md table rows `.stack/.template/.app/.resource/.layer/.command` vs
  architecture.md:273-283; runtime/CLAUDE.md:3-6; scripts/CLAUDE.md:9-13; packages/CLAUDE.md:16-17 vs
  naming.md#file-without-a-role-names-its-owner; kernel/CLAUDE.md:17 vs naming-groups.
- **Rules as group statics**: domain-rules#rule-is-a-pure-function vs drizzle/model-rules.md:7-16.
- **First use case's folder**: use-cases.md:27-32 vs architecture.md:345-350.
- **Read the decision first**: modules.md:14-17 vs .claude/CLAUDE.md (decisions bullet).
- **stops questions** 2, 3, 4, 6, 8, 9 restate effect/core, modules, composition/minimal,
  error-classes, errors-and-logs/composing, name-and-body Q2.
- **Naming files' overlap** (asked): the six naming files hold mostly separate subjects (files,
  symbols, groups, events, verbs, the six questions). The overlaps are type-names (= service-roles
  + use-cases), event handler names (= handlers.md), the verbs' role list (≈ service-roles table
  "What it does"), and stops pairs 1 and 4. name-and-body adds a meta-precedence that clashes with
  rule-conflicts.

Share to delete or merge outright: 18 units, about 110 of ≈1170 lines (≈10 %, estimated from the
blocks' line spans). The 16 rewrites would trim more; not counted.

## composition.md vs minimal.md vs lab rail 2

They agree in text: rail 2 (SKILL.md:25-30) weighs behaviour, "never units", and defers to
composition.md; minimal.md defers to composition for placement. The pull is in practice, not in
text: stops Q1 and the owner's memory ("few concepts, flat") push toward fewer units; composition
item 2 and minimal push toward a new wrap. Conflicts 1, 11 and 12 are where it shows. The spend-limits
code chose the wrap.

## Unverified

- Whether `ChatMessager.ask(chat)` trusting the Controller's read breaks method-applies-its-own-rules
  depends on reading "its rules" as including ownership; I did not settle it.
- sync-call-or-event vs the chat→usage meter (a sync call whose answer chat does not need): not
  checked whether a meter failure fails chat's flow.
- comment-says-why "only when a caller cannot get it otherwise": 650 TSDoc blocks not judged one by one.
- tests-are-no-caller: no search done for code reached only by tests.
- class-fixed-value-is-a-static: module consts read by one class not enumerated.
- No claim about a library was needed beyond `repos/effect` paths the rules quote; those were not
  re-read.
