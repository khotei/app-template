# Check of the owner-word trace: principles-roles-naming

Lab `rules-cleanup`, step L1, 2026-12-17. Tree `/Users/v/lab/app-template`, branch `docs/rules-cleanup`
(HEAD 795305e72a), read-only. Checked: `owner-word-roles-naming.md` (12 rows) against the draft
`research/consolidated/principles-roles-naming.md` (20 rules), today's `.claude/rules/**`, every `[D]`
of `docs/tickets/*/lab.md`, `decisions.md`, `stops.md`, the memory files, and the round commits.

**The tracer's main gap.** It wrote that the round commits behind the squashes are "not in this
clone". They are: `git log --reflog` lists 760 commits, the spend-limits rounds among them
(`d256b1ee58` L5.1, `73265d51d1` L5.3, `c5d108940e` L2.7 (OWNER), `70e378fa30` L7.2, ...). Their
bodies carry owner's words that turn rows 2, 4, 7 and 8 to origin owner. All messages dumped to
`audit/ow-check-msgs.txt` (`git log --reflog --format='@@@ %h %ad %s%n%b'`).

"origin" below = whose word decides the side the outcome takes: the replaced line's, or a later
owner's or library's word that chose the draft's (code's) side.

## Corrected table

| # | rule | draft clause | tier | origin | with / against | outcome |
|---|---|---|---|---|---|---|
| 1 | argument-shapes | `<Aspect><Model>Where`, `<Aspect><Model><Method>` | form | agent | 11 / 5 | keep the draft clause |
| 2 | argument-shapes | `<Model><Method>Where` | form | **owner** (was agent) | **5** / 2 (was 3 / 2) | keep the draft clause |
| 3 | argument-shapes | key required, or a lower time bound for every user's records | strict | **owner** (was unknown) | 2 / 1 | add an Applicability |
| 4 | verb-marks | `list` of the one user it is given | form | **owner** (was agent) | 1 / 2 | keep the draft clause |
| 5 | verb-marks | library/format verbs and plain technical verbs stay | form | library | 141 / 14 (partial, see row) | keep the draft clause |
| 6 | verb-marks | `to<Result>` conversion | form | library | n/a / **3** (was 2) | keep the draft clause |
| 6b NEW | verb-marks | a test's helper named for what it gives | form | agent | n/a / 4 | keep the draft clause |
| 7 | name-carries-its-role | Repository verbs add `count`, `aggregate` | form | **owner** (was owner+agent) | 23 / 2 | **keep the draft clause** (was owner decides) |
| 7b NEW | name-carries-its-role, verb-marks | Store verbs add `count` | form | owner | 20 / 1 | keep the draft clause |
| 8 | flow-commits (+ concurrent-rule) | an owner-wide count before the transaction | strict | **owner** (was agent) | 0 / 1 | **keep the draft clause** (was owner decides) |
| 9 | one-concept-one-form | a word list read on demand binds nothing | form | owner | n/a | keep the draft clause |
| 10 | error-channel | a wrap's failures on the shared shape | strict | owner | many / 1 | add an Applicability |
| 11 | not-found | a credential read fails without the key | strict | owner (replaced line); draft side agent | 4 / 1 | add an Applicability |
| 12 | transport-stays-in-the-handler | a handler of what the pipeline resolved makes no call | strict | agent | 12 / 1 | add an Applicability |
| 13 NEW | one-unit-per-actor-and-aggregate | a multi-call command is not forwarded through the controller | form | owner | 0 / 2 | keep the draft clause |
| 14 NEW | record-written-by-its-producer | a record of work started is its starting step's fact | strict | owner | 0 / 2 flows | keep the draft clause |
| 15 NEW | failures-handled-once-in-a-tail | a failure settled on the step whose outcome decides it | form (split) | agent | 0 / 2 | add an Applicability |
| 16 NEW | argument-shapes | a shape a rule or adapter also takes is a domain value in the model's file | form | owner | 0 / 1 | keep the draft clause |

## Rows, what changed and why

1. **`<Aspect><Model>Where`.** Origin confirmed agent, with a history the tracer missed: the
   `<Aspect><Model>` order came from the owner's call on a *service* name, `480c322409` (2026-11-26,
   L6.1 (OWNER)): "`ContextChatService` ... with its where `ContextChatWhere`: a service composed over
   a model's services is `<Aspect><Model>Service`". The owner later renamed services by role
   (`decisions.md` › Services named by role, "the owner, 2026-12-15"): `ChatContextBuilder`, `ChatReplier`.
   The where types kept the old order; no owner word speaks of where names after that. Replaced line
   (`<Actor><Model>Where`) came in `e059c1c526`, no owner quote. Count rerun:
   `git grep -nE "^export (type|interface) [A-Z][A-Za-z]*" -- 'application/*/*/services/**/*.ts'` →
   20 types; 11 with, 5 against as the tracer said (the other 4: `RunCountWhere`, `MessageManyWhere`
   row 2; `UserCredential`, `UserLlmUsageOwner` pending-owner row 12). `AggregateChatWhere` and
   `ReplyChatWhere` are one `Pick<Run, 'userMessageId' | 'chatId' | 'userId'>`
   (`chat-aggregator.service.ts:24`, `chat-replier.service.ts:18`); `4f420c4cc8` says why: importing
   `ReplyChatWhere` "would make a cycle noImportCycles refuses".
2. **`<Model><Method>Where`: origin owner.** `73265d51d1` (L5.3, 2026-12-16): "the rule exceptions the
   owner chose (a wrap's errors on its shared shape, a count's number, the where's name)"; the where
   is `RunCountWhere` (spend-limits `lab.md:470-472`). An agent's report of the owner's choice, not a
   quote. Count corrected: in place, `git grep -n "SetRequired<" -- 'application/**/*.ts' | grep -v __tests__`
   gives 8; on a service's where 5 (`chat-store.service.ts:27,39,80`, `llm-usage-store.service.ts:31,53`;
   the other 3 are entity filters and the type itself). Against 2 (`RunCountWhere`, `MessageManyWhere`).
3. **Bound in place of the key: origin owner.** The fix came from a review (`70e378fa30`, L7.2
   (REVIEW): `aggregate({ createdAt: {} })` "renders WHERE false, zeroing the budget's sum"), and the
   owner accepted it in L7's Output (spend-limits `lab.md:131-137`, "ok"): "The usages' where takes a
   user, or every user's from a required start, so an empty range no longer compiles". Count 2 / 1
   confirmed.
4. **`list` of one user's records: origin owner.** `c5d108940e` (L2.7 (OWNER), 2026-12-14) quotes the
   owner: "list?? Like on @application/chat/services/chat.service.ts", pointing at `ChatService.list`,
   which then took `(userId: UserId)` (`git show c5d108940e^:application/chat/services/chat.service.ts`
   line 24), as the precedent for the every-record `LlmPriceService.list()`. The owner put both under
   one verb. Count 1 / 2 confirmed.
5. **Library verbs.** Library source confirmed at the pinned version: catalog `effect` 4.2.1
   (`package.json:43`), `repos/effect/packages/effect/package.json:4` 4.2.1; `Schema.ts:1566`
   `decodeEffect`, `:1983` `encodeEffect`. The count command counts statics of every kind (236 hits,
   values such as `url`, `title` included), and the against side tallies 5 first words only; 141 / 14
   are right for the words named, not a full split.
6. **`to<Result>`.** Library confirmed: `Option.ts:1825` `toArray`, `Chunk.ts:424` `toArray`. Count
   corrected to 3: `kernel/llm/llm-call.ts:14,20` and `apps/api/request/request-middleware.layer.ts:18`
   (`toRequestInvalidError`). No owner word on these names (`3f9380b8fd` made them statics, on issue
   #78's words about structure, not names).
6b. **Test helpers named for what they give (split from row 6).** The tracer filed it under library;
   no library precedent. It came from `check-code-seen-r1.md` F20: accepted helpers
   `newestAt` (`run-policy.test.ts:12`), `levels`, `replyingWith` (`reply-to-message.handler.test.ts:21,25`),
   `asOwner` (`chat.handler.test.ts:30`), all present. No owner word (stops question 5 is about place).
7. **Repository `count`, `aggregate`: owner, keep.** `aggregate`: the owner's `[D]` of 2026-12-15
   (spend-limits `lab.md:219-222`) states it "replacing the repository line above" (`selectTotal(where)`),
   so it names the repository's read. `count`: `d256b1ee58` Decision "RunStore.count and
   RunRepository.count, a read of how many records a where selects, returning a number", and
   `73265d51d1` lists "a count's number" among the exceptions the owner chose. The tracer's question
   to the owner is answered by these words. Count rerun: 23 with (selectOne 7, selectMany 4, insert 7,
   update 3, delete 2), 2 against.
7b. **Store `count` (missed).** Today's `naming-verbs.md` › role-has-its-verbs lists a `Store`'s
   verbs without `count`; the draft's Store row adds it. The owner's "ok" to L5's Output
   (spend-limits `lab.md:100-104`) names `RunStore.count`. Count: `Store.` spans rerun, 20 with, 1
   against (`run-store.service.ts:74`).
8. **Count before the transaction: origin owner.** `d256b1ee58` (L5.1, 2026-12-16): "the count of a
   user's active Runs sits in the Messager's wrap, read before the flow and outside the creating
   transaction, against service-roles.md › creating-check-in-its-creator, on the owner's word
   ('inline it inside chat messager with layerWithUserLimits')"; the `[D]` (`lab.md:224-229`) and L5's
   accepted Output (`lab.md:100-104`) say the same. Caveats: the owner said "accepted here", and
   roadmap 39 (`roadmap.md:518-521`) plans "the count moves from `ChatMessager.layerWithLimits` into
   `ChatAggregator`" under a per-user lock; the draft's frame "records the flow does not write" does
   not fit this case, since the ask inserts a Run into the set it counts (a wording detail, not a
   side). Count 0 / 1 confirmed (`chat-messager.service.ts:153`).
9. Confirmed: rules-cleanup `lab.md:306-310` `[D]`. Not a code-led clause.
10. Confirmed, line refs fixed: "2. A" is spend-limits `lab.md:466-467` (the tracer cited 443-444,
   which is `composition.md`'s line); the site is `lab.md:445-446` and `d256b1ee58`'s Decision "the
   inner ChatMessager declares the wrap's two 429s". `decisions.md:247` dates the 2026-12-11 call.
11. Replaced line's owner call confirmed (`decisions.md:971-972`, 2026-11-21, a Run read by ids).
   The draft side is an agent's: `UserNotFoundError` came with `c027c9f743` (L1.69 (OWNER), whose
   owner's word is "a OK" to one writer per table, not the key), and `f3fb202d79` (REVIEW) gave the
   reason: "the read's key is a secret's hash, which a log or a failed record must not carry". The
   Applicability stands on that strict harm. Count 4 / 1 confirmed.
12. Confirmed: 13 traced endpoints (chat 10, identity 2, usage 1), `IdentityHandler.get`
   (`identity.handler.ts:39-41`) the one with no call; "a constant has no span" came in `341ef8c23a`,
   no owner quote. `a92cf3b3d3` (OWNER) is about what `IdentityService` answers, not this.
13. **NEW, one-unit-per-actor-and-aggregate.** Draft: "A command that orders more than one call ...
   is not forwarded through this unit: the handler calls that command's own service after this unit's
   read." Today (`service-roles.md` › one-controller-per-aggregate): "It runs another module's check
   before a flow, and forwards each act to one service of its module, whatever its role (... a
   `Messager`'s command)". Owner: `d256b1ee58` "the handler calls ChatMessager after the controller's
   getOne, and usage's check runs in the Messager's wrap, against ... one-controller-per-aggregate ...
   The owner chose it ('move chat messager into facade')"; L5 Output "ok" (`lab.md:105-106`).
   Against 2: `apps/api/chat/chat.handler.ts:56-65` (`ask`, `retryRun`).
14. **NEW, record-written-by-its-producer.** Draft Applicability: "A record of work started is itself
   a fact its starting step produces". Today's source is the owner's stop pair (`stops.md:49-62`,
   "insert shipment(pending)" written ahead). The code writes a queued Run with the ask and the retry
   (`message.model.ts:46` "always with its queued Run"). The draft side has an owner's word: lambda
   `lab.md:125` `[D]` "Before the send, the job is created `idle`" (the owner, in the chat, 2026-11-08).
15. **NEW, failures-handled-once-in-a-tail.** Draft Applicability: "A failure whose meaning one step's
   outcome decides (a refused send failing its record) is settled on that step ...; the flow goes on
   with the value it returns." Today (`errors-and-logs.md` › failures-in-one-tail): "never mid-flow. A
   service fails its own record and passes the error on". Code: `failRunOnRefusal`
   (`chat-messager.service.ts:81-87`, used at :101 and :123) returns the failed Run; the ask goes on.
   From `check-code-seen-r1.md` R17, an agent's fix. Today's `writes-and-sends.md` › send-after-commit
   already asks the sender to fail its record on a refusal, so the two lines of today pull apart; no
   owner quote on settling it mid-flow found (`decisions.md:1564-1568` states it without a quote).
16. **NEW, argument-shapes.** Draft Applicability: "A shape that a business rule or an adapter takes
   as well is a domain value, declared in its model's file". Today: "never in the model's file". The
   case: `LlmModelPrice` (`llm-price.model.ts:32`), taken by the store, `LlmPricePolicy`
   (`llm-price-policy.ts:18`) and the adapter (`llm-price-page.client.ts:126`). Owner: `c5d108940e`
   (L2.7 (OWNER)): "maybe they should have same shape?" and "ok" to the proposal "both one shape:
   LlmModelPrice". From `check-code-unseen-r2.md` W18.

## Looked at, no row
- transport-stays-in-the-handler's subcommand composition root: `scripts/` lies outside today's
  `handlers.md` paths, and `scripts/CLAUDE.md:14-18` states the same (a command provides its layers).
- argument-shapes' "a pick of the update variant's fields": no such pick in the code
  (`git grep -nE "Pick<typeof [A-Za-z]+\.(jsonUpdate|update)" -- application` empty); not code-led.
- error-channel's "a credential that finds no user becomes an unknown caller": agrees with today's
  `class-per-failure-a-caller-settles`; `c027c9f743` "identity maps it to IdentityUnknownError".
- message-names-the-fact's commands clause, fact-sent, started-work, delivery, deployed-name,
  nested-route, name-and-body, failed-record: no clause written toward the code.

## Unverified
- Rows 2 and 7's `count`: the owner's choice is an agent's report in `73265d51d1`; the chat where it
  was given is not in the repo.
- Row 14's count (2 flows) is read from `message.model.ts:46` and the Messager's `ask`/`retry`, not a grep.
- Reflog search was by keyword; an owner's word in a body worded otherwise may be missed.
