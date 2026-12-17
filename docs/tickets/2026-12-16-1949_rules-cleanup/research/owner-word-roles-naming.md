# Whose word stood behind each rule the draft bent to the code: principles-roles-naming

Lab `rules-cleanup`, step L1, 2026-12-17. Tree `/Users/v/lab/app-template` on `docs/rules-cleanup`
(HEAD 66cd33e6a4), read-only. Draft read whole:
`docs/tickets/2026-12-16-1949_rules-cleanup/research/consolidated/principles-roles-naming.md`
(20 rules). Also read: pending-owner.md rows 6, 7, 12; fix-r4.md rows 8, 17; allocation.md §1.1
(R1-R20), §4, §5 (P4, P9, C2, C4, C5); check-set-r1/r3 (F32, H4, H13, H15); today's
`.claude/rules/design/{naming,naming-verbs,naming-symbols,naming-messages,service-roles,handlers,name-and-body,writes-and-sends}.md`,
`effect/{failures,error-classes,errors-and-logs}.md`, `drizzle/{where,repositories}.md`.

Squash merges (#39 8172aa869c, #51 02629d1107, #97 341ef8c23a, e059c1c526 = PR #124) hide the
round commits; their branches are not in this clone (`git branch -a | grep -i spend` empty), so
"agent" below means: the squash body and the ticket's `[D]` lines carry no owner's word for that
line.

## Table

| # | draft rule | draft clause (short) | today's rule replaced | tier | origin | with / against | outcome |
|---|---|---|---|---|---|---|---|
| 1 | argument-shapes-derive-from-the-model | `<Aspect><Model>Where`, `<Aspect><Model><Method>` | Y method-argument-types-from-the-model: one `<Model>Where`; `<Actor><Model>Where` for a controller | form | agent | 11 / 5 | keep the draft clause |
| 2 | argument-shapes-derive-from-the-model | `<Model><Method>Where` for any narrower filter | same: narrowed in place; `<Model><Method>` + role only when a method takes two | form | agent | 3 / 2 | keep the draft clause |
| 3 | argument-shapes-derive-from-the-model | record key required, or for every user's records a lower time bound | where.md service-where-is-model-values: "Its key ... are required fields" | strict | unknown | 2 / 1 | add an Applicability |
| 4 | verb-marks-the-kind-of-work | `list` reads "those of the one user it is given" | naming-verbs: `list` "a store's read with no `where`, of every record or of those a user browses" | form | agent | 1 / 2 | keep the draft clause |
| 5 | verb-marks-the-kind-of-work | verb from the list only where the work is one of its kinds; library/format verbs and plain technical verbs stay | naming-verbs: "verb-first, and the verb marks the kind of work, by the list below" | form | library | 141 / 14 | keep the draft clause |
| 6 | verb-marks-the-kind-of-work | `to<Result>` conversions; a test helper named for what it gives | same; flagged as "not verb-first by the list" in spend-limits Later | form | library | 141 / 2 | keep the draft clause |
| 7 | name-carries-its-role | `Repository` row verbs add `count`, `aggregate` | naming-verbs: "`select<One\|Many>` / `insert` / `update` / `delete`: a repository's" | form | owner | 21 / 2 | owner decides |
| 8 | flow-commits-whole-or-writes-nothing (+ concurrent-rule) | a count across one user's records runs before the transaction | service-roles creating-check-in-its-creator: "a read it makes runs inside the creating transaction; never ... the command's `Messager`" | strict | agent | 0 / 1 | owner decides |
| 9 | one-concept-one-form | a word list in a document read on demand binds nothing | name-and-body Q2: "A word of the glossary means only what its entry says" | form | unknown | n/a | keep the draft clause |
| 10 | error-channel-holds-what-callers-settle | a wrap declares added failures on the shared shape; inner type wider than its body | error-classes errors-flat-and-declared: "a method's type is the union of exactly the errors its body raises" | strict | owner | many / 1 | add an Applicability |
| 11 | not-found-is-a-value-below-its-reader | a read by a credential fails without the record key | failures not-found-is-a-value-below-its-reader: "carries the key of its read alone" | strict | owner | 4 / 1 | add an Applicability |
| 12 | transport-stays-in-the-handler | a handler that only returns what the pipeline resolved makes no call | handlers handler-calls-one-thing: "calls one method of a service ... or one use case" | strict | agent | 12 / 1 | add an Applicability |

## Rows in full

### 1. `<Aspect><Model>Where` (P4, pending-owner row 6)
- Draft (`principles-roles-naming.md:213-222`): "Any other service of the module names its own filter
  `<Aspect><Model>Where` ... else the verb its role's noun is made from (`AggregateOrderWhere` for
  `OrderAggregator`)" and "another service's `<Aspect><Model><Method>` (`AggregateOrderComplete`)".
- Today (`.claude/rules/design/naming-symbols.md`, method-argument-types-from-the-model): "a where the
  service's one `<Model>Where` ... Only what neither gives is a type of its own, `<Model><Method>`";
  Applicability "an `<Actor><Root>Controller` declares one `<Actor><Model>Where`".
- Origin: the line came with #51 (`git log -S'<Model>Where'` → 02629d1107, 2026-11-24, body: "a
  where the model's one `<Model>Where`, narrowed in place") and was reworded in e059c1c526. The
  owner's call recorded beside it is about values, not names: `decisions.md:967` "the owner's call of
  a service's `where` in model values alone (2026-11-24)". No `[D]` names filter types. An agent's
  Later line flags the code: spend-limits `lab.md:425-426` "`AggregateChatWhere` duplicates
  `ReplyChatWhere`, two names for one value". → agent.
- Count: `git grep -nE "^export (type|interface) [A-Z][A-Za-z]*" -- 'application/*/*/services/**/*.ts'`.
  With today: ChatWhere, MessageWhere, RunWhere, LlmPriceWhere, LlmUsageWhere, UserWhere,
  UserChatWhere, UserMessageWhere, UserRunWhere, RunCreate, LlmPriceRefresh = 11. Against:
  AggregateChatWhere, AggregateChatComplete (`chat-aggregator.service.ts:24,27`), ContextChatWhere
  (`chat-context-builder.service.ts:18`), ReplyChatWhere (`chat-replier.service.ts:18`),
  TitleChatWhere (`chat-title-generator.service.ts:14`) = 5.
- Outcome: keep the draft clause (agent, form). Note: `ReplyChatWhere` and `AggregateChatWhere` are
  the same `Pick<Run, 'userMessageId' | 'chatId' | 'userId'>` (lines 18 and 24), which
  one-concept-one-form flags whatever this clause says.

### 2. `<Model><Method>Where`
- Draft (`:213-216`): "a method that needs more narrows it in place ..., or takes
  `<Model><Method>Where` (`OrderCountWhere` for `count`, `OrderManyWhere` for `getMany`)"; Left out
  (`:546-549`) drops "when a method takes two, the type adds the argument's role".
- Today: "which a method narrows in place (`SetRequired<OrderWhere, 'customerId'>`, a `Pick`) ...
  `<Model><Method>` with the argument's role when the method takes two (`OrderUpdateWhere`)".
- Origin: e059c1c526 (2026-12-16, squash of spend-limits). The widening itself was asked by an
  agent's Later line, spend-limits `lab.md:470-472`: "allow `<Model><Method>Where` for a where
  argument, as `RunCount` would read as the number (`RunCountWhere`)". No `[D]`. → agent.
- Count: in place `git grep -c "SetRequired<" -- application/core/chat/services/chat/chat-store.service.ts`
  → 3; against: RunCountWhere (`run-store.service.ts:23`), MessageManyWhere
  (`message-store.service.ts:16`) = 2.
- Outcome: keep the draft clause.

### 3. A bound in place of the record key
- Draft (`:209-212`): "Its record key is required, or, for a question over every user's records,
  the bound that narrows it (a lower time), so no filter matches every record".
- Today (`.claude/rules/drizzle/where.md`, service-where-is-model-values): "Its key, and the owner on
  a type only a user's calls take, are required fields".
- Origin: 02629d1107 (#51) and 341ef8c23a (`git log -S"Its key, and the owner on a type only a
  user's calls take"`); #51's body: "a chat's delete and reads require the owner in the service's
  type". No owner quote on the key; unknown. The case the draft keeps rests on the owner's
  `[D]` (spend-limits `lab.md:245-249`, 2026-12-16, "2. ok, but with same enabled"): the
  service's daily budget, a total over every user's usages per day.
- Count: `git grep -nE "usages\.(aggregate|getFirst|getMany)\(" -- 'application/**/*.ts' | grep -v __tests__`:
  with a user key `user-llm-usage-calculator.service.ts:29`, `llm-usage-period-calculator.service.ts:32`
  = 2; with a bound only `llm-usage-global-budget-limiter.service.ts:32`
  (`usages.aggregate({ createdAt: { from: term.startedAt } })`) = 1. Type: `LlmUsageWhere`'s second
  member (`llm-usage-store.service.ts:17-20`).
- Tier: strict (`tiers.md:69` "a required record key or bound and user").
- Outcome: add an Applicability: a service-wide total has no record key by nature, and the required
  lower bound keeps the purpose (no read matches every record). The draft clause is that
  Applicability; it belongs in Applicability, not in the Requirement.

### 4. `list` of one user's records (allocation F1)
- Draft (`:353`): "`list` takes no where: every record, those of the one user it is given, or a
  browsed page".
- Today (`naming-verbs.md`): "`list`: a store's read with no `where`, of every record or of those a
  user browses".
- Origin: e059c1c526; spend-limits `[D]` 2026-12-15 (`lab.md:219-222`) speaks of `aggregate` and
  `getFirst`, not `list`. The owner-accepted stop pair (`.claude/skills/lab/stops.md:89-91`) shows
  `list()` with no argument over a price catalogue, not a user's list. → agent.
- Count: `git grep -nE "readonly list: \(|\.list\(" -- application | grep -v __`: no argument
  `llm-price-store.service.ts:31` = 1; a user id `chat-store.service.ts:24`,
  `user-chat-controller.service.ts:31` = 2.
- Outcome: keep the draft clause.

### 5. Verbs outside the list (check-set-r1 F32)
- Draft (`:341-343, 362-364`): "where its work is one of the kinds below, the verb is that kind's";
  "A verb a library or a format fixes for its work (`encode`, `decode`, `parse`) and a plain verb for
  a technical step ... (`split`, `join`, `describe`) stay".
- Today (`naming-verbs.md`): "verb-first, and the verb marks the kind of work, by the list below".
- Origin: 3275e20e05 (2026-10-15, on `chore/monorepo-setup` c0bc48f1b6): "Add seven rules adapted
  from kotodama-core", no owner quote. The draft's side is the library's: `Schema.decodeEffect`,
  `Schema.encodeEffect` (`repos/effect/packages/effect/src/Schema.ts:1566,1983`). → library (draft side).
- Count: `git grep -hoE "static (readonly )?[a-z][A-Za-z]*" -- application apps kernel packages runtime scripts ':!**/__tests__/**' ':!**/__e2e__/**'`
  by first word: listed verbs layer 77, build 36, ensure 14, is 12, has 2 = 141; library or plain
  decode 5, encode 3, make 4, split 1, pick 1 = 14.
- Outcome: keep the draft clause.

### 6. `to<Result>` and test helpers named for what they give
- Draft (`:365-369`): "A test's own helper is named for what it gives ... (`asCustomer(doubles)`,
  `placedAt(time)`, `totalsOf(rows)`)"; "A conversion ... is named `to<Result>`, as libraries name
  their conversions (`toArray`)".
- Today: verb-first (row 5). An agent's Later line flagged the code by it, spend-limits
  `lab.md:286`: "`retryAfterOf`, `toUnfinishedError`, `toLlmError` not verb-first by the list".
- Origin: the replaced line as row 5 (unknown). The draft's side: `Option.toArray`
  (`repos/effect/packages/effect/src/Option.ts:1825`), `Chunk.toArray` (`Chunk.ts:424`). → library.
- Count: same command, first word `to` = 2 (`kernel/llm/llm-call.ts:14,20`). `retryAfterOf`
  (`:22`) is source, outside the test clause, and still fails the draft.
- Outcome: keep the draft clause.

### 7. `count` and `aggregate` on a repository (check-set-r3 H15)
- Draft (`:334`): the `Repository` row's verbs "`selectOne`, `selectMany`, `insert`, `update`,
  `delete`, `count`, `aggregate`".
- Today (`naming-verbs.md`): "`select<One|Many>` / `insert` / `update` / `delete`: a repository's";
  `aggregate` is listed as a read, `count` is not listed.
- Origin: aaf033494f (2026-11-03) and 341ef8c23a, e059c1c526, no owner quote. But the owner's
  `[D]` of 2026-12-15 (spend-limits `lab.md:219-222`) replaces the repository line
  (`selectTotal(where)`) with "A usage's reads over a `where` with `{ from, to }`:
  `aggregate(where)`, every total of the rows it selects ... `getFirst` / `selectFirst`". `count`
  has no owner's word; an agent's Later line (`lab.md:467-468`) asks an Applicability for its
  return shape only. → owner for `aggregate`, agent for `count`.
- Count: `git grep -nE "Effect\.fn(Untraced)?\('[A-Za-z]+Repository\.[a-zA-Z]+'" -- '*.ts' ':!repos' | grep -oE "Repository\.[a-zA-Z]+" | sort | uniq -c`:
  selectOne 7, selectMany 4, insert 7, update 3 = 21 with (delete 2 also with); aggregate 1,
  count 1 = 2 against; `download`, `insertCredential` fit neither.
- Outcome: owner decides: whether the 2026-12-15 `aggregate(where)` names the repository's verb or
  only the store's. If the repository's, the draft row stands with `aggregate`; `count` then falls
  to "keep the draft clause" (agent, form).

### 8. The count before the transaction (C2)
- Draft (`:117-118`): "A check over records the flow does not write (... a count across all of one
  user's records) runs before the transaction, over a plain read"; `:136-137` "a concurrent
  overshoot is accepted".
- Today (`service-roles.md`, creating-check-in-its-creator): "it sits in the one unit that creates
  the model, its `Aggregator` ... and a read it makes runs inside the creating transaction; never a
  service of its own nor the command's `Messager`"; `writes-and-sends.md` no-lock-in-the-process:
  "A count per owner fits no guard: it checks first and accepts the overshoot".
- Origin of the replaced line: e059c1c526; `decisions.md:724-727` restates it, Rejected (`:746-747`):
  "A Limiter for a check of the module's own records before a create: the check leaves the
  transaction that writes what it counts". No owner quote → agent. Later owner's words for this
  case: `[D]` 2026-12-16 (spend-limits `lab.md:224-229`) "I think slot is a bad logic"; "lets do
  simpliest way, like regular checks and think about concurrency leter" → "A user's active Runs
  are a plain count before the ask, its overshoot under parallel asks accepted here; the exact
  user's limit ... roadmap entry 39"; and `[D]` (`lab.md:251-254`) "layerWithLimits and in one
  include all limits no need to split" → the wrap holds "the user's active Runs".
- Count: `git grep -nE "runs\.count|\.count\(" -- 'application/**/*.ts' | grep -v __tests__`:
  the one count `chat-messager.service.ts:153`, inside `ChatMessager.layerWithLimits`, before
  `inner.ask` (`:158-160`) = 1 against; 0 with.
- Outcome: owner decides. The owner's word placed this count before the ask "here", with the exact
  limit deferred; the draft makes it a general rule for any owner-wide count. Both: (a) the draft
  clause; (b) today's line, the count in the creator inside its transaction, and
  `chat-messager.service.ts:153` a Later line.

### 9. The glossary binds nothing (P9)
- Draft (`:414-415`): "A word the project's instructions define means only what that line says; a
  word list kept in a document read on demand binds nothing".
- Today (`name-and-body.md`, question 2): "A word of the [glossary](../../../docs/knowledge/glossary.md)
  means only what its entry says".
- Origin: 8172aa869c (#39, 2026-11-22, `git log -S"means only what its entry says"`); its body
  speaks of the glossary's growth (37 → 56 entries), not of an owner's call. → unknown. A later
  owner's `[D]` covers it: rules-cleanup `lab.md:306-310`, 2026-12-16: "все, что должно быть для
  и-агента, оно должно быть в файлах для и-агента ... То, что у нас в knowledge и в доках, это
  чисто для человека записи" → "`docs/knowledge/` is written for a person and binds no agent".
- Count: not a code form; none.
- Outcome: keep the draft clause (the later owner's word).

### 10. A wrap's error type (wider than its body)
- Draft (`:445-446`): "A wrap installed under its service's own name declares the failures it adds
  on the service's shared shape; the inner implementation's type is then wider than its body."
- Today (`error-classes.md`, errors-flat-and-declared): "a method's type is the union of exactly the
  errors its body raises".
- Origin: owner. `decisions.md:235-247` "Errors flat and declared": "the owner's decision of
  2026-12-11 between three typechecked sketches of the chat's errors". Later owner's word on the
  wrap: spend-limits `lab.md:443-444` "(L5) `error-classes.md` › `errors-flat-and-declared`: an
  Applicability for a wrap on its service's own tag, which declares its errors on the shared shape
  (the owner, 2026-12-16: "2. A")"; `lab.md:445-446` names the site: "the inner `ChatMessager`
  declares the wrap's two 429s it never raises".
- Count: against 1 (`ChatMessager` inner, the one wrap under its own tag,
  `chat-messager.service.ts:135-170`); with: every other service shape, not counted.
- Outcome: add an Applicability. The 2026-12-11 word is about flat errors against a wrapper; the
  2026-12-16 "2. A" asks for this exception. The draft clause is that Applicability.

### 11. A not-found by a credential carries no key
- Draft (`:457-458`): "a read by a credential fails without the record key, which must not echo the
  credential".
- Today (`failures.md`): "its reader turns it into the `*NotFoundError` that carries the key of its
  read alone".
- Origin: owner. `decisions.md:971-972`: "the owner's call of one read, `getOne(where)`, and one
  `RunNotFoundError` carrying the read's key (2026-11-21)". That call was about a Run read by its
  ids, not a credential.
- Count: `git grep -nA3 -E "class [A-Za-z]+NotFoundError" -- application kernel packages`: with a key
  ChatNotFoundError `{ id }`, MessageNotFoundError `{ id }`, RunNotFoundError `{ where }`,
  LlmPriceNotFoundError `{ model }` = 4; without `UserNotFoundError` (`user.model.ts:12-15`, read by
  `credentials`, `user-store.service.ts:17-18,38`) = 1.
- Tier: strict half (`tiers.md:78` "a not-found from a credential read never echoes the credential").
- Outcome: add an Applicability: the owner's key rule for a record read by its ids, and no key where
  the key is a credential (the strict harm). The draft clause is that Applicability.

### 12. A handler with no application call
- Draft (`:35-37`): "A handler that only returns what the transport's own pipeline already resolved
  (the caller a middleware recognised) makes none."
- Today (`handlers.md`, handler-calls-one-thing): "it decodes the input, calls one method of a
  service its module's entry exports, or one use case"; handler-span already exempts "an api
  handler of a constant".
- Origin: 341ef8c23a, e059c1c526, no owner quote → agent.
- Count: `git grep -cE "Effect\.fn\('[A-Za-z]+Handler\.[a-zA-Z]+'" -- 'apps/api/**/*.handler.ts'`
  → chat 10, identity 2, usage 1 = 13 traced endpoints; with no call `IdentityHandler.get`
  (`apps/api/identity/identity.handler.ts:39-41`, `return yield* Identity`) = 1; with one call 12.
- Tier: split, strict half "one application call" (`tiers.md:61`).
- Outcome: add an Applicability: the strict harm (a rule or a composition in the handler) cannot
  occur with no call. The draft clause is that Applicability.

## Examined, not rows
- name-carries-its-role C4 (pending-owner row 7): nine role rows move to the project's line A4;
  a move of text, not toward the code.
- argument-shapes's `UserLlmUsageOwner` (pending-owner row 12): no text change; the rule flags it.
- verb-marks owner's call 3 (fix-r4 row 17, `head`, `url`): text unchanged.
- error-channel's throw (fix-r4 row 8, `apps/web/app/main.ts:10-11`): the draft's text is stricter
  than today's; only the tier is form, and today's rule ("a refused operation") does not reach a
  missing DOM root.
- transport-stays-in-the-handler F8 (`resolve` then `reset`) and the subcommand composition root:
  `scripts/stage/reset.command.ts` lies outside today's `handlers.md` paths (`application/**`,
  `apps/**`), so today's rule did not flag it.
- record-written-by-its-producer (C5): its exception for a parent's key copied into a child is
  today's `drizzle/entities.md` "an owner copied from the parent → a foreign key over the pair".
- message-names-the-fact: the clause on commands sent as messages keeps no code; every queue
  message is an event (`application/core/chat/queues/chat.events.ts:12,18,21`).

## Unverified
- The round commits behind the squashes (#39, #51, #97, e059c1c526) are not in this clone; an
  owner's word in a round body would change an "agent" or "unknown" origin.
- Whether kotodama-core's verb rule (adapted in 3275e20e05) was the owner's own text was not read.
- Row 3's "with" count covers call sites of the usage store only; other where types were not
  checked call by call.
- argument-shapes's "a shape a business rule or an adapter takes as well is a domain value,
  declared in its model's file" was not checked against today's "never in the model's file" sites.
