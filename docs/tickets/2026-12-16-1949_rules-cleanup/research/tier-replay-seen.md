# Tiered replay: the consolidated set against the 25 seen units

Researcher, 2026-12-17. Tree `/Users/v/lab/app-template` at `8ca23fe4ea`, read-only. The 25 units and
their code are unchanged since round 3's tree (`git diff --stat 1d75635821 HEAD` over the six source
folders: no change). The consolidated set is the round-3 text, its proposed fixes not applied (for
example `effect.md:14-15` still reads "named fields copied by `Struct.pick`").

Held: the seven consolidated files whole, `claude-md-lines.md` and `pending-owner.md` as round 3 held
them, and `scratchpad/audit/tiers.md` (each rule's tier). Every unit was read whole (all 477 lines of
`chat.handler.test.ts`). Today's `.claude/rules/` files loaded into this session by path; they were
set aside, and no finding rests on them.

**How the review was held.** A strict rule, or the strict clause of a split rule as `tiers.md`
words it, is flagged from its text. A form rule, or a form clause, yields a finding only where the
unit departs from at least two existing units of the same kind in its folder (apps, kernel,
scripts) or its module (`application/<type>/<module>`) that agree with each other, each cited by
`path:line`. Where those neighbours differ, where fewer than two agree, or where none exist, there
is no finding.

**How findings are counted (as rounds 1-3).** A finding on accepted code is FALSE, unless
`code-sweep.json` marks the spot `real: true` or a Later line records it as a defect
(`docs/knowledge/roadmap.md` › Later, `lab.md` › Later); then it is TRUE. A line two careful readers
of the held rules could settle differently is TWO-READINGS. A unit is CLEAN when it draws no false
and no two-way finding. Sweep rows are numbered from 0, as in round 3.

## Answer

**21 of 25 units are clean** (round 3: 15). The tiered reading raises 3 false findings and 2 two-way
lines over 4 units, against round 3's 11 counted failures over 10 units:

- **False, from a strict rule: 2.** Both come from `invariant-held-by-the-database`. One clause is
  wider than its source (a `check` for every value the model checks, here applied to JSON columns),
  so the rule's text is wrong. The other clause is right and the code lacks the constraint (a
  reference to a sibling with no pair key). Neither is recorded anywhere, so both count as false.
- **False, from a form rule read against neighbours: 1.** `comment-says-why`: the unit carries a
  ticket id that no other comment in its module carries. The rule is right and the code drifted;
  no Later line records it.
- **Two-way: 2.** One strict clause: `assertion-sees-what-it-claims` says "a failure compared
  whole", but the case is about the field an error names. One form clause:
  `effect-test-comparators` against neighbours, where it is open whether a check that hands its
  input back is the same kind as a function that returns a new value.

The neighbour test drops 8 of round 3's 11 failures: F-1, F-3, P-1 (#2, #5, #23), P-2, T-1, T-2,
and F-5 (owner-optional). It turns none of round 3's true findings false.

10 true findings stand: 4 from a sweep row, 6 from the roadmap. 29 recorded or verified spots in
these units draw no finding (§4): 13 are dropped by the neighbour test, 4 are passed by a strict
rule's reading, 3 are spots the set's own text allows, and no rule of the set speaks to 9.

## 1. Per unit

| # | Unit | true (not counted) | counted | clean |
|---|---|---|---|---|
| 1 | `application/core/chat/services/chat/chat-store.service.ts` | — | — | yes |
| 2 | `.../services/facade/chat-replier.service.ts` | T1 | — | yes |
| 3 | `.../domain/run/run-policy.ts` + `domain/chat/chat-policy.ts` | — | — | yes |
| 4 | `apps/api/chat/chat.handler.ts` | T2 | — | yes |
| 5 | `apps/queues/chat/reply-to-message.handler.ts` | T3 | — | yes |
| 6 | `.../domain/run/run.model.ts` | T4, T5 | — | yes |
| 7 | `.../data/chat.repository.ts` | — | — | yes |
| 8 | `apps/api/api.layer.ts` | — | — | yes |
| 9 | `kernel/llm/llm.client.ts` | — | — | yes |
| 10 | `apps/rest-api/chat/chat-api.model.ts` | — | — | yes |
| 11 | `.../__tests__/domain/run/run-policy.test.ts` | — | W2 | **no** |
| 12 | `.../__tests__/services/chat/chat-store.service.test.ts` | T6 | — | yes |
| 13 | `apps/queues/__tests__/chat/reply-to-message.handler.test.ts` | — | — | yes |
| 14 | `application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts` | — | — | yes |
| 15 | `scripts/__tests__/stage/reset.command.test.ts` | — | — | yes |
| 16 | `apps/api/__tests__/chat/chat.handler.test.ts` | T7 | W1 | **no** |
| 17 | `runtime/resources/database.resource.ts` | — | — | yes |
| 18 | `scripts/stage/reset.command.ts` | — | — | yes |
| 19 | `.../services/chat/chat-aggregator.service.ts` | T8, T9 | — | yes |
| 20 | `.../services/facade/chat-messager/chat-messager.service.ts` | — | F3 | **no** |
| 21 | `.../data/run.entity.ts` | T10 | — | yes |
| 22 | `.../domain/run/run-move.ts` | — | — | yes |
| 23 | `.../services/facade/user-chat-controller.service.ts` | — | — | yes |
| 24 | `application/core/chat/index.ts` | — | — | yes |
| 25 | `kernel/data/chat/run.table.ts` | — | F1, F2 | **no** |

Checked 25; clean 21; false 3 (strict 2, form 1); two-way 2 (strict clause 1, form 1); true 10;
missed 29.

## 2. Counted findings

### F1. `invariant-held-by-the-database` (strict): no `check` on the JSON columns' inner fields, false (#25)

- **Where:** `kernel/data/chat/run.table.ts:53` (`failure: jsonb()`) and `:56` (`usage: jsonb()`).
- **The clause:** `data-and-deploy.md:16-17` asks for "each value the model checks: a `check` no
  stricter than the model's, unless the column's type already refuses what the model refuses".
- **Why it flags:** the model checks `cause: Schema.String` and five `Schema.Int`
  (`run.model.ts:15-28`), and `jsonb` refuses no shape.
- **Why it is false:** the code checks only scalar columns. `kernel/data` has 3 `jsonb` columns,
  16 `check(…)` calls and no check over a JSON path (`git grep` over `kernel/data/**/*.table.ts`).
  The row's decode through `RunColumns` refuses a wrong shape. Round 3 found the clause widened
  from its source, which bound a branded value.
- **What follows:** this rule's text is wrong; the clause needs narrowing to scalar columns.

### F2. `invariant-held-by-the-database` (strict): sibling reference with no pair key, false by the count (#25)

- **Where:** `kernel/data/chat/run.table.ts:55`, `assistantMessageId: uuid().references(() => messages.id, …)`, one column.
- **The clause:** `data-and-deploy.md:13-15` asks for "a child naming a sibling of the same parent:
  a foreign key over the pair".
- **Why the rule is right:** its neighbour `userMessageId` has the pair (`run.table.ts:75-80`), and
  `messages_id_chat_id_unique` exists to take it (`message.table.ts:32`).
- **Why it counts as false:** no sweep row, roadmap line or Later line records the gap.
- **What follows:** this is drift, not a wrong rule. The fix is a Later line (a migration), and
  the owner decides.

### F3. `comment-says-why` (form): ticket ids in comments, false by the count (#20)

- **Where:** `chat-messager.service.ts:145` ("roadmap 39") and `:150-151` ("roadmap 39
  (`active-runs-hardening`)").
- **The clause:** `principles-structure.md:457`, "never carries a ticket id or the change's
  history".
- **The neighbour test:** the unit departs from every other comment in its module. A search for
  `roadmap` or a lab slug over the six source folders finds only these lines. Neighbouring whys
  carry no id, for example `chat-aggregator.service.ts:68,111` and `chat-store.service.ts:74,84`.
- **Why it counts as false:** no Later line records it. This is drift; round 3 kept it as D-1.

### W1. `assertion-sees-what-it-claims` (strict clause): a failure compared by the field it names, two readings (#16)

- **Where:** `chat.handler.test.ts:93-101`. It decodes `RequestInvalidError` and compares
  `Arr.map(error.issues, ({ path }) => path)` with `[['text']]`.
- **Reading 1, flags:** the strict clause says "a failure is compared whole, never by its message,
  its tag or its class alone" (`tests.md:191`). This assertion is not whole.
- **Reading 2, passes:** the case is "naming the field". Comparing whole would assert each issue's
  message, which Effect Schema writes, and `test-checks-a-requirement` keeps library guarantees out
  of a case. Its comparison is not one that "passes for any instance of its class" (the Purpose).
  Of the Applicability's cases, the subset match is written for "a model or plain data", not a
  failure.
- **Status:** new against round 3, which passed this line.

### W2. `effect-test-comparators` (form clause): identity on a value a check hands back, two readings (#11)

- **Where:** `run-policy.test.ts:19`, `assert.strictEqual(yield* RunPolicy.ensureUnstarted(queued), queued)`, and `:40`.
- **The clause:** `tests.md:330-331`, "plain data … returned by the unit: `assert.deepStrictEqual`".
- **Reading 1, flags:** take the neighbours to be assertions on a value a unit returns. Then they
  agree on `deepStrictEqual`: `chat-context-tokenizer.test.ts:128,154`, `run-move.test.ts:84-85`.
  The unit departs.
- **Reading 2, passes:** take the neighbours to be tests of a check that hands its input back.
  There are none in `__tests__/domain/`, so there is no finding. Identity also proves the record
  is not rebuilt.
- **Status:** round 3 counted this as false (F-2).

### True findings (not counted against cleanliness)

| id | rule (tier) | `path:line` | recorded at |
|---|---|---|---|
| T1 | `port-speaks-the-domain` (strict) | `chat-replier.service.ts:21,36`: `reply` declares the kernel LLM client's `LlmError` | roadmap.md:1102-1104 |
| T2 | `one-concept-one-form` (form): `userChats` departs from role-noun bindings `identity.handler.ts:23`, `usage.handler.ts:11`, `identity-middleware.layer.ts:9` | `apps/api/chat/chat.handler.ts:13` | sweep #58 |
| T3 | `port-speaks-the-domain` (strict), "every caller that could see past it" | `reply-to-message.handler.ts:24`: `LlmError` caught | roadmap.md:1102-1104 |
| T4 | `error-carries-what-its-readers-read` (strict clause: the record key) | `run.model.ts:71-75`: `RunNotRetryableError {}` names no chat | roadmap.md:649-651 |
| T5 | `error-carries-what-its-readers-read` (form clause: the getter); neighbours with a getter `chat.model.ts:31`, `message.model.ts:13`, `run-limit.model.ts:10` | `run.model.ts:65,71` | sweep #2 |
| T6 | `test-support-lives-with-its-users` + `layers-are-statics-of-their-service` (form): own `chatServiceOver` beside the shared `layerChatTest`, which `chat-aggregator.service.test.ts:58`, `chat-context-builder.service.test.ts:79` and `chat-messager.service.test.ts:112` use | `chat-store.service.test.ts:18-22` | sweep #11, #19, #97 |
| T7 | `assertion-sees-what-it-claims` (strict: never by its tag alone) | `chat.handler.test.ts:283`: `deepInclude(…, { _tag: error._tag })` over errors with fields | sweep #56 |
| T8 | `flow-commits-whole-or-writes-nothing` (strict: a check over the written aggregate reads inside the transaction) | `chat-aggregator.service.ts:80,103`: `ensureNoActiveRun(chat.run)` and `ensureRetryable(chat.run)` on the caller's read | roadmap.md:1099-1101 |
| T9 | `one-source-per-fact` (strict) | `chat-aggregator.service.ts:24`: `AggregateChatWhere` repeats `ReplyChatWhere`'s pick (`chat-replier.service.ts:18`), which is handed into it | roadmap.md:1105-1107 |
| T10 | `repository-question-is-a-where` (strict clause: a single-row read states its order) | `run.entity.ts:12-16`: `userId` as a key lets an unordered `selectOne({ userId })` compile | roadmap.md:1113-1114 |

- **T2:** one reader would pass it, because `UserChatController` is bound as `userChats` at all 7
  sites in the codebase, so "a thing keeps one noun wherever it is used"
  (`principles-roles-naming.md:400-401`) holds. The neighbour test overrides that clause.
- **T9:** one reader would pass it. `argument-shapes-derive-from-the-model` asks that each service
  declare its own filter in its own file (`principles-roles-naming.md:216-224`), which pulls
  against the strict rule.

## 3. Form findings dropped, and whether the sweep lists them

### Dropped because the neighbours differ, or fewer than two agree

| finding (rule) | unit `path:line` | the neighbours | sweep row (`real: true`)? |
|---|---|---|---|
| P-1, a where as a literal or a pick (`effect-module-for-the-shape` × `argument-shapes-derive-from-the-model`) | `chat-replier.service.ts:53`, `user-chat-controller.service.ts:63-92`, `reply-to-message.handler.ts:14-18` | a literal at `user-chat-controller.service.ts:63`; a pick at `chat-replier.service.ts:53` | **no** |
| T-1, which model `<Aspect><Model>Where` names (`argument-shapes`) | `user-chat-controller.service.ts:16,19` | `ReplyChatWhere` picks `Run` (`chat-replier.service.ts:18`); `UserChatWhere` picks `Chat` (`user-chat-controller.service.ts:13`) | **no** (the roadmap records the word order, :894-897) |
| `assertEquals` on models (`effect-test-comparators`) | `chat-store.service.test.ts:84,113,142,159` | `assertEquals` in `chat-replier.service.test.ts` (7) and `chat-context-builder.service.test.ts` (5); none in `chat-aggregator.service.test.ts` or `run-store.service.test.ts` | **yes**, #12 and #99 |
| `type … = {}` among interfaces (`one-concept-one-form`) | `chat-aggregator.service.ts:27` | interfaces at `chat-assistant.llm.ts:82` and `message.entity.ts:20`; an alias at `message-store.service.ts:16` | **yes**, #80 |
| `levels(logs)` against an inline `Arr.map(logs, Arr.take(2))` (`one-concept-one-form`) | `reply-to-message.handler.test.ts:22` | one neighbour, which differs: `chat-initialized.handler.test.ts:44` | **yes**, #57 |
| mutable `Array` recorders (`effect-double-is-a-layer`, form clause) | `chat.handler.test.ts:108,144,306,335,409` | one `Ref` recorder in `apps/api/__tests__` (`usage.handler.test.ts:58`); no recorder in `identity` or `health` | **yes**, #55 |
| F-5, a descending index's null order (owner-optional, form) | `run.table.ts:85` | `.desc().nullsFirst()` at `chat.table.ts:38`; ascending at `message.table.ts:30` | **no** |

Of these 7, 4 are verified inconsistencies (#12/#99, #80, #57, #55). They are the code's own two
styles, which the tiered reading leaves to an alignment of the code. The other 3 are not in the
sweep: P-1, T-1 and F-5. These are places where two rules, or a rule and a second form, split the
code without a sweep row. P-1 and T-1 are pulls that round 3 counted.

### Dropped because the unit agrees with its neighbours

- **F-1** (`Struct.pick` for named fields, `reply-to-message.handler.ts:35-40`, test `:13-19`): it
  agrees with `chat-initialized.handler.ts:26-31` and its test `:13`.
- **F-3** (`encodeRow(Chat)(chat)` passed to `andThen`, `chat-store.service.test.ts:131,183`): it
  agrees with `user-chat-controller.service.test.ts:104` and with the other sites of this form,
  ten in seven files (round 3).
- **P-2** (`asOwner`, `chat.handler.test.ts:30`): no neighbour of that kind. The other api tests
  call `layerApiTest` directly (`identity.handler.test.ts:46`, `usage.handler.test.ts:69`).
  `replyingWith` agrees with `titlingWith` at `chat-initialized.handler.test.ts:18-20`.
- **T-2** (`complete` declares `ChatNotFoundError`, which its caller dies on in its tail): the tier
  keeps strict only "a settled failure is typed, never a defect …". This failure is typed below and
  made a defect in the caller's tail (`chat-replier.service.ts:84`), which breaks no strict clause.
  No neighbour of the other form exists in the module.

## 4. Missed: recorded or verified spots in these units that drew no finding (29)

### Dropped by the neighbour test (13)

**The unit agrees with its neighbours (9):**

| unit `path:line` | what | recorded at |
|---|---|---|
| `reply-to-message.handler.ts:13` | `replies`, agreeing with `chat-initialized.handler.ts:13` `titles` | sweep #58 |
| `llm.client.ts:63,76` | `private static`, agreeing with folder neighbour `llm-call.ts` (7) | sweep #44 |
| `chat-store.service.test.ts:79` | `const service`, agreeing with `message-store` and `run-store` tests | sweep #11, #108 |
| `reply-to-message.handler.test.ts:31` | mutable `asked`, agreeing with `chat-initialized.handler.test.ts:24` | sweep #55, #96 |
| `llm-price.repository.e2e.ts:10` | `RepositoryTest`, agreeing with `llm-usage.repository.e2e.ts:16` | sweep #35, #101 |
| `llm-price.repository.e2e.ts:61,72` | `Option.toArray` and `isTrue(isNone)`, agreeing with `llm-usage.repository.e2e.ts:213` | sweep #35 |
| `chat-replier.service.ts:18` | `ReplyChatWhere`'s word order, agreeing with `TitleChatWhere` and `ContextChatWhere` | roadmap.md:894-897 |
| `chat-store.service.test.ts:127-133` | reads recorded by hand, agreeing with `chat-title-generator.service.test.ts:56` and `user-chat-controller.service.test.ts:73` | roadmap.md:868-870, 885-886 |
| `chat-aggregator.service.ts:24,27` | word order of both names, agreeing with the module's other filters | roadmap.md:894-895 |

**The neighbours differ, or fewer than two agree (4):** sweep #12/#99, #80, #57 and #55, as listed
in §3.

### A strict rule speaks, and its reading passes the spot (4)

- **`chat-replier.service.ts:27-32`.** The doc of `reply` promises that an interrupt reaches the
  stored text, but `Cause.pretty` (`run-move.ts:51`) drops it beside a fail (roadmap.md:790-792).
  `failed-record-keeps-its-text` would flag it, but only with a library fact the code does not
  show.
- **`llm.client.ts:79-80`.** The client and `streamRequest` are forwarded unmetered
  (roadmap.md:994-997). `wrap-or-compose-by-who-needs-it` asks that every operation be named, and
  forwarding by name is the wrap stating what each operation gets (`principles-structure.md:72-74`).
- **`chat-messager.service.ts:103`.** Newness is judged on a read before the write
  (roadmap.md:598-603). `flow-commits-whole-or-writes-nothing` binds a check that refuses, not a
  decision that refuses nothing.
- **`chat-messager.service.ts:101-112`.** `ChatInitialized` is lost when the ask dies after its
  commit (roadmap.md:604-609). `fact-sent-after-its-commit` names an interrupt and a crash, not a
  die on the refusal's write.

### The set's own text allows the spot (3)

- **`api.layer.ts:49`, `ApiLeavesLayer` outside `ApiApp`** (roadmap.md:1128-1130). A test
  recomposes it (`api.test-layer.ts:26`), which `effect.md:218-219` allows.
- **`chat-messager.service.ts:129`, `layerNoDeps` exported** (roadmap.md:1110-1112). It is an open
  construction, and the set's own wrap example has one (`effect.md:317`).
- **`run.entity.ts:21-27`, `setColumns` copied by hand** (roadmap.md:741-744). The text excuses it
  in `principles-structure.md:147`: "A narrower list a lower layer keeps as its own check … is no
  copy".

### No rule of the set speaks (9)

- `llm.client.ts:21-23`: a `//` run at declaration level (sweep #83).
- `reset.command.test.ts:30`: an inline provide where siblings use `runIn` (sweep #87).
- `llm.client.ts:98-106`: a billed 200 that fails to decode leaves no row (roadmap.md:962-964).
- `llm.client.ts:98-106`: a 200 cut mid-read is retried, and its billed sends go unreported
  (roadmap.md:974-977).
- `llm.client.ts:84`: a report is lost under a timeout (roadmap.md:984-987).
- `llm.client.ts:84`: a recorder blocks inside `onExit` (roadmap.md:988-991).
- `chat-store.service.test.ts:197`: cases at file level. The set calls a test file's layout a
  project fact (`tests.md:394-395`) (roadmap.md:923-927).
- `chat-aggregator.service.ts:112-116`: the start fails a Run a live worker still holds
  (roadmap.md:705-714).
- `user-chat-controller.service.ts:79-85`: a delete between two reads gives `200 []`
  (roadmap.md:637-644).

### Not counted

- Spots outside the units: `recordSpawner`'s shape (sweep #89/#102, `spawner.test-fake.ts:10`) and
  the race that ends in a 500 (roadmap.md:618-627, way out in `RunStore.create`).
- An unverified claim: the retry race, "claimed by a review, not reproduced" (roadmap.md:628-636).
- Accepted or system-level costs: the api dying between commit and send, and a database outage
  under a reply (roadmap.md:570-595).
- Rows where the unit holds the majority style: sweep #16, #41 and #42 (`chat.repository.ts`), #64
  (`chat.handler.test.ts`), #82 (`database.resource.ts`) and #39 (`run.entity.ts`).

## 5. Against round 3

| round 3 failure | tiered reading |
|---|---|
| F-1 (#5, #13) | dropped: the unit agrees with its neighbour |
| P-1 (#2, #5, #23) | dropped: the neighbours differ (not in the sweep) |
| F-2 (#11) | two-way (W2) |
| F-3 (#12) | dropped: the unit agrees with its neighbours |
| P-2 (#16) | dropped: no neighbour of that kind |
| T-1 (#23) | dropped: the neighbours differ |
| T-2 (#19) | dropped: the clause is not strict |
| D-1 (#20) | false (F3, form) |
| F-4 (#25) | false (F1, strict) |
| F-5 (#25) | dropped: owner-optional, and the neighbours differ |
| D-2 (#25) | false (F2, strict) |

New in this run: W1 (#16), a strict clause that round 3 passed.

With roadmap-recorded defects not counted as true (sweep rows only), T1, T3, T4, T8, T9 and T10
turn false, and clean falls from 21 to 16. #2, #5, #6, #19 and #21 then turn unclean.

## 6. Mis-tiering, on this evidence

- **No strict rule looks mis-tiered.** The two strict false findings are about data integrity. One
  is a clause wider than its source (F1); the other is code that lacks a constraint the rule rightly
  asks for (F2).
- **The one strict two-way (W1) wants a case, not a lower tier.** Its harm is real (a comparison
  that passes for any instance of the class), and the missing case is "a failure checked for the
  part its requirement names".
- **The neighbour test can override a rule's own clause.** In T2 it flagged `userChats`, while
  `one-concept-one-form`'s "one noun wherever it is used" holds across all 7 bindings in the
  codebase. The finding is true only because the sweep lists it.
- **Three clauses of the set clear recorded defects in these units:** F2's neighbour
  `setColumns`, `ApiLeavesLayer` and `layerNoDeps` (§4). Each is an Applicability written to keep
  accepted code clean, against a roadmap line. This is a cost the tiering does not change.

## Evidence

- `git rev-parse --short HEAD` → `8ca23fe4ea`; `git diff --stat 1d75635821 HEAD` over the six
  source folders → no change.
- Sweep: `python3 -I` over `code-sweep.json`, 71 rows `real: true`, each matched to the units by
  file name in the exemplars and the verified reason.
- Ticket ids: `git grep -nE "roadmap|active-runs-hardening|<lab slugs>"` over the six source
  folders → only `chat-messager.service.ts:145,150,151`.
- Service bindings: `git grep -nE "const [a-z]+ = yield\* <Service>$"` → `userChats` 7,
  `replies` 9, `titles` 4; in `apps/api`, `authenticator` ×2 and `calculator`.
- Error getters: a `python3 -I` scan of `application/core/chat/domain` → 8 error classes; only
  `RunActiveError` and `RunNotRetryableError` have no `message` getter.
- `kernel/data`: 3 `jsonb` columns, 16 `check(…)` calls, none over a JSON path;
  `messages_id_chat_id_unique` at `message.table.ts:32`.
- Indexes: `chat.table.ts:38` `.desc().nullsFirst()`, `message.table.ts:30` and `run.table.ts:85`
  ascending.
- Interfaces and aliases in the chat module: `git grep` → 2 interfaces, 2 object aliases.
- Comparators per chat service test: a `grep -c` per file (table in §3).
- `ApiRoutesLayer`, `ApiServicesLayer` and `ApiLeavesLayer` are read by `api.test-layer.ts:12,24-26`.

## Unverified

- No second agent replayed this reading. The 2 two-way lines, T2 and T9 are where a second reader
  is likeliest to differ.
- What counts as "the same kind" and "the same folder or module" is my reading of the hypothesis.
  I took the module for `application/`, the folder elsewhere, and the narrowest kind that names
  the job. A wider kind would turn W2 false, and would turn the kernel-wide `private static`
  split (sweep #44) into neighbours that differ.
- The missed count depends on which roadmap entries count as defects of a unit's code. The cut is
  in §4.
- I did not probe whether the SQS client's reading of floci's address from the environment
  (`api.layer.ts:73-74,89`) breaks `setting-read-by-who-knows-it`. The client sits outside the
  units, and it is latent, as in round 3.
