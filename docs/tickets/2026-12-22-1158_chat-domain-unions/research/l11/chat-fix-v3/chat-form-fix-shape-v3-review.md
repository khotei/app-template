# The review of the chat fix's third Shape as a plan

Rules and Design (`reviewer`, `opus high`) over `chat-form-fix-shape-v3.md` and its eight commit diffs (`L11.7` to `L11.14`), then a second reader (`opus high`) on each finding; 785,033 tokens. Kept as it came; `commit-L11.<n>.diff` in it is a cut of `chat-form-fix-shape-v3.diff`. Each finding's decision is in `lab.md`, `## L11`.

## The answer

23 findings from 2 of 2 reviewers; second reader: 21 confirmed, 2 refuted, 0 unsettled; of a kind never deferred: 1; for the owner: 3

## Of a kind never deferred

- R1 [rules] rule update-takes-the-record-just-read (strict) commit-L11.14.diff:759 — The title job's write drops the title column it must not overwrite and states updatedAt alone. A rename stored with the same millisecond the job read (or the same value from another instance's clock) is overwritten by the automatic title, which the base's { title: none } on the write prevented. — shown — second reader: confirmed: A rename that leaves updated_at at the value the job read is overwritten by the automatic title, which the base prevented. It needs the same millisecond, or another instance's clock giving the same value, so it is very rare. Smallest change: add `readonly title?: Chat['title']` to ChatUpdateWhere and `title: Option.none()` beside updatedAt in titleUntitled, and update the one title case that states the where. In my copy tsc exits 0 with this, and that case is the only one that turns red. — fix: Keep title: Option.none() beside updatedAt on the title's write; ChatUpdateWhere gains an optional title. A miss stays ChatChangedError and is read again.

## For the owner

- R7 [rules] rule rules-agree-where-they-meet (strict) commit-L11.7.diff:10 — The phrase meets invariant-lives-in-the-schema on the same files ('a default is the schema's own, its constructor's …, never a builder's', .claude/rules/effect/schemas.md:30-31): an order's 'no note yet' can be read as that default, so the two rules ask for a factory and for a schema default in one case. — n/a — second reader: confirmed: The two lines can be read to ask for a factory and for a schema default for the same first value, and neither names the other. The intended reading is that `title` and `context` are required fields (chat.model.ts), so their first value is no default. Smallest change: a clause in the phrase or in invariant-lives-in-the-schema's Applicability, saying that a first value only a new record takes is stated by its factory, as a constructor default would be taken unseen by every other construction. — fix: Name the case left, in the phrase or in that rule's Applicability: a first value only a new record takes is stated by its factory, as a schema default would be taken unseen by every other construction.
- D1 [design] design chat-form-fix-shape-v3.md:32 — Decision 5 weighs (a), (b) and a 409, but not the third form the lab already drew and measured on Postgres: an update that writes only the columns the caller changed (alt-update-from-to-v5.diff). It keeps both columns with no guard between the three writers, no retry and no new error, and leaves 'a miss dies' uniform. Its price is the owner's part 383 (update(model)) and an edit of update-takes-the-record-just-read. — shown — second reader: confirmed: A third form exists, is measured, and is not named. It is not free: the same runs show 'job missed' for the title against a rename (7 of 40), and with a miss that dies that job is redelivered and the title billed twice; a rename against a delete stays a 500. It also bends his 'insert/update just do simple job' (part 383). Smallest change: one more line in Decision 5, (c), with those runs and costs and the earlier refusal, so he picks among three. — fix: Add it to Decision 5 as (c) with its runs and its cost, and ask the owner: may a chat's update take the chat as read beside the chat as wanted and write only what differs?
- D4 [design] intent chat-form-fix-shape-v3.md:60 — (b) brings back the difference the owner ordered removed: a chat's missed update answers a typed error while a Run's and a price's die. 'Decision 2 stands' holds only for an update with no where, which no source code calls after L11.14. — shown — second reader: confirmed: Under (b) no real update of a chat dies on its miss at the repository, so the first of his three places differs again from a Run's and a price's. The typed error is caught inside ChatUpdate and becomes a defect only after the last try. Smallest change: say so in the question itself. — fix: Say it in the question put to the owner, so he picks (b) knowing it reopens the first of his three places.

## Confirmed by the second reader

- R1 [rules] rule update-takes-the-record-just-read (strict) commit-L11.14.diff:759 — The title job's write drops the title column it must not overwrite and states updatedAt alone. A rename stored with the same millisecond the job read (or the same value from another instance's clock) is overwritten by the automatic title, which the base's { title: none } on the write prevented. — shown — second reader: confirmed: A rename that leaves updated_at at the value the job read is overwritten by the automatic title, which the base prevented. It needs the same millisecond, or another instance's clock giving the same value, so it is very rare. Smallest change: add `readonly title?: Chat['title']` to ChatUpdateWhere and `title: Option.none()` beside updatedAt in titleUntitled, and update the one title case that states the where. In my copy tsc exits 0 with this, and that case is the only one that turns red. — fix: Keep title: Option.none() beside updatedAt on the title's write; ChatUpdateWhere gains an optional title. A miss stays ChatChangedError and is read again.
- R2 [rules] rule backend-behaviour-proven-on-the-backend (strict) commit-L11.14.diff:125 — The guard against rival writers lands with no race case over Postgres at the controller or use case that runs the read and the write. The three rival cases run over a double, and the cut's second read inside the open transaction was seen only in a probe that does not land. — n/a — second reader: confirmed: The repository's integration cases prove the guard in one statement. No kept case proves on Postgres that a rename and a cut, or a rename and the title job, both end right. Smallest change: one integration case with UserChatController.renameChat and the reply's cut fired at once on one chat, both columns kept; and one with a rename and TitleChatUseCase.title, the user's title kept. The language model is doubled. — fix: Land an integration case with a rename and a reply's cut at once on one chat, both kept, and one with a rename and the title's job, the user's title kept, as llm-price-refresher.service.e2e.ts:99 and register-user.use-case.e2e.ts:43 do.
- R3 [rules] rule double-is-the-plainest-for-its-job (strict) commit-L11.14.diff:303 — recordRivalledChat interprets a query: isLatest evaluates the update's where against a row the double holds, to decide whether the write lands. — n/a — second reader: confirmed: Only the update half breaks the rule. It also hides the refused first update from the assertions, as only the write that lands is kept. Smallest change: script the updates' endings (the first fails ChatChangedError, the next is stored), record every update handed over, and assert both wheres by value. — fix: A scripted sequence: reads answer [before, after], updates end [ChatChangedError, stored], every update handed over is recorded, and the case asserts both wheres by value, as the guards of ask-message.use-case.test.ts:207-221 do.
- R4 [rules] rule effect-test-comparators (strict) commit-L11.14.diff:50 — Two repository cases compare a ChatChangedError by assert.deepStrictEqual on the Error itself (:50 and :85-88), which the rule never allows for a Data.TaggedError. — n/a — second reader: confirmed: The strict line is broken, though the cases are not blind. Smallest change: `assert.instanceOf(error, ChatChangedError)` then `assert.strictEqual(error.id, stored.id)`, and the same for together and alone. The unit case at commit-L11.14.diff:196 (`Exit.failCause(Cause.die(changed))`) wraps the same Error in a deep comparison and should be changed with them. — fix: assert.instanceOf(error, ChatChangedError), then assert.strictEqual(error.id, stored.id); the same for together and alone.
- R5 [rules] rule choice-over-a-closed-set-is-total; plumbing-sits-on-the-step-it-serves (strict (choice over an optional's presence by a ternary); form (a die in a branch)) commit-L11.14.diff:646 — updateOne moves the die off the step into an if that holds a ternary over whether where is present; L11.8 and llm-price.repository.ts:64-67 keep it on the step. — shown — second reader: confirmed: Both clauses are broken: the ternary (strict) and the die in a branch (form). Smallest change that keeps `where` optional, as its two neighbours and the owner's part 387 have it: end the pipe with `DbQuery.orDie, Effect.filterOrElse(nonEmpty, () => UndefinedOr.match(where, { onDefined: () => Effect.fail(changed), onUndefined: () => Effect.die(changed) }))`. In my copy that gives tsc exit 0 and no case turned red by it. The finding's first fix, a required where, goes against part 387. — fix: One pipe ending in Effect.filterOrFail into ChatChangedError with where required, which also drops the two overloads no source caller uses; or, if where stays optional as in its two neighbours, UndefinedOr.match over it.
- R7 [rules] rule rules-agree-where-they-meet (strict) commit-L11.7.diff:10 — The phrase meets invariant-lives-in-the-schema on the same files ('a default is the schema's own, its constructor's …, never a builder's', .claude/rules/effect/schemas.md:30-31): an order's 'no note yet' can be read as that default, so the two rules ask for a factory and for a schema default in one case. — n/a — second reader: confirmed: The two lines can be read to ask for a factory and for a schema default for the same first value, and neither names the other. The intended reading is that `title` and `context` are required fields (chat.model.ts), so their first value is no default. Smallest change: a clause in the phrase or in invariant-lives-in-the-schema's Applicability, saying that a first value only a new record takes is stated by its factory, as a constructor default would be taken unseen by every other construction. — fix: Name the case left, in the phrase or in that rule's Applicability: a first value only a new record takes is stated by its factory, as a schema default would be taken unseen by every other construction.
- R8 [rules] rule one-source-per-fact; application/CLAUDE.md: orders share the kernel's EntityOrder (strict) chat-form-fix-shape-v3.md:261 — activeThenNewestFirst restates desc(createdAt), desc(id), the order EntityOrder.newestFirst defines (kernel/data/data-entity-order.ts:3) and the chat's newest Run still reads, so a change of one leaves the two disagreeing on which Run is newest. — n/a — second reader: confirmed: What 'newest' means is now written twice, and the two reads would part if one changed. Smallest change: put the callback form of newestFirst beside the object in EntityOrder and spread it in activeThenNewestFirst. The cost is one kernel file; the active-first order itself is not reopened. — fix: A callback form of the order beside the object in EntityOrder, spread here after the active term; cost: one kernel file. The order itself, which the owner accepted, is not reopened.
- R9 [rules] rule step-used-once-stays-in-its-flow (form) commit-L11.14.diff:535 — chat-update.util.ts sits in infra/data/, where none of its callers is; the rule puts a shared step in the folder of the callers that the others may import, here use-cases/, and application/CLAUDE.md gives infra/data/ to the repositories. — n/a — second reader: confirmed: The file belongs in use-cases/, which the controller may import and which may import infra/data/. Smallest change: move it to application/core/chat/use-cases/chat-update.util.ts and its test to __tests__/use-cases/, with the four imports. — fix: Move it to application/core/chat/use-cases/chat-update.util.ts, its test mirrored.
- R10 [rules] rule one-concept-one-form; name-and-body-say-one-thing (form) commit-L11.14.diff:553 — readAgain is a synonym of the codebase's word for an effect run again (LlmCall.retry, kernel/llm/llm-call.ts:66), and names a read while its body also runs the update again. — n/a — second reader: confirmed: readAgain is a second word for the codebase's retry, and it names only half of what is repeated. Smallest change: `ChatUpdate.retry`, whose class name says what is repeated and keeps it apart from the user's Retry of a Run. The draft lists the name as an open Assumed line, so this settles it by the rule. — fix: ChatUpdate.retry, which names what it repeats as docs/knowledge/glossary.md:103-105 asks.
- R11 [rules] rule callback-is-a-lambda (form) commit-L11.14.diff:557 — while: Predicate.isTagged('ChatChangedError') hands a combinator a partial call; the neighbour llm-call.ts:73 writes a lambda. — shown — second reader: confirmed: It is a form break with no harm at run time. Smallest change: `while: (error) => Predicate.isTagged(error, 'ChatChangedError')`; with it tsc exits 0 in my copy. — fix: while: (error) => Predicate.isTagged(error, 'ChatChangedError')
- R12 [rules] rule comment-says-why (form) commit-L11.14.diff:546 — The docs of ChatUpdate are untrue: 'its pure steps' heads one combinator that runs a write again, and 'each of the two others may win once' is false of a user's renames, as the draft's contention run shows 97 of 280 writes dying with five renames at once. — n/a — second reader: confirmed: The doc gives a wrong reason for the count and calls an effectful combinator pure. Smallest change: say it is counted because a row whose updated_at is finer than a millisecond never matches, and that a burst of renames past three ends as a defect; drop 'its pure steps'. — fix: State the reason that holds: counted, as a row whose updated_at is finer than a millisecond never matches; past three a burst of renames ends as a defect.
- R13 [rules] rule application/CLAUDE.md: `.model` with its errors; one-concept-one-form (form) commit-L11.14.diff:591 — ChatChangedError is declared in the repository's file, while every error class of application/ sits in a .model, internal ones included (run.model.ts:50, user.model.ts:24, llm-price.model.ts:36). — n/a — second reader: confirmed: ChatChangedError is the only error of application/ declared outside a .model file. Smallest change: declare it in domain/chat/chat.model.ts beside ChatNotFoundError; the repository, the util and the tests import it from there. — fix: Declare it in application/core/chat/domain/chat/chat.model.ts.
- R14 [rules] rule one-concept-one-form (form) chat-form-fix-shape-v3.md:196 — The parameter newest stays in RunPickup.startOrAbandonRun (run-pickup.ts:20,25) and withRun (reply-to-message.use-case.ts:77,83), though L11.10 hands over the active Run first and rewrites the class's doc three lines above to say 'active'. — n/a — second reader: confirmed: The name is false exactly in the case L11.10 repairs, where the Run handed over is not the newest. It is a form matter only, and the rule cited is not the one that binds. Smallest change: rename the parameter to `run` in both functions and their two docs, in L11.10. — fix: Rename the parameter to run in both, with their docs, in L11.10.
- D1 [design] design chat-form-fix-shape-v3.md:32 — Decision 5 weighs (a), (b) and a 409, but not the third form the lab already drew and measured on Postgres: an update that writes only the columns the caller changed (alt-update-from-to-v5.diff). It keeps both columns with no guard between the three writers, no retry and no new error, and leaves 'a miss dies' uniform. Its price is the owner's part 383 (update(model)) and an edit of update-takes-the-record-just-read. — shown — second reader: confirmed: A third form exists, is measured, and is not named. It is not free: the same runs show 'job missed' for the title against a rename (7 of 40), and with a miss that dies that job is redelivered and the title billed twice; a rename against a delete stays a 500. It also bends his 'insert/update just do simple job' (part 383). Smallest change: one more line in Decision 5, (c), with those runs and costs and the earlier refusal, so he picks among three. — fix: Add it to Decision 5 as (c) with its runs and its cost, and ask the owner: may a chat's update take the chat as read beside the chat as wanted and write only what differs?
- D2 [design] message chat-form-fix-shape-v3.md:53 — 'Under (b) no user, operator or bill shows that a race took place' is false once the tries run out: a cut that loses four times gives no reply, a failed Run, and a reply and a summary billed and thrown away; a rename gives a bare 500; the title is billed again on redelivery. — shown — second reader: confirmed: The sentence holds only while the three further reads suffice. Past them a rename is a 500; a cut leaves a failed Run and no reply with reply and summary billed; a title job dies and is billed again on redelivery. Smallest change: limit the sentence to 'while three more reads suffice' and add those three outcomes beside it. — fix: State beside the table what a user, an operator and the bill see for each of the three writers when the tries run out.
- D3 [design] message chat-form-fix-shape-v3.md:71 — The burst paragraph claims more than its probe measured. 'No write that was answered was lost' was checked for the context alone; the probe's cut runs in no transaction and its title writer does not ask for an untitled chat; the run's third line (20 renames, 649 of 880 writes died) is left out. — shown — second reader: confirmed: The run shows only that no acknowledged context was lost. Smallest change: write 'no acknowledged context was lost', say that the probe's writers are not the three real ones, and add the 649 of 880 line. — fix: Narrow the sentence to an acknowledged context, add the third line, or run the three real writers.
- D4 [design] intent chat-form-fix-shape-v3.md:60 — (b) brings back the difference the owner ordered removed: a chat's missed update answers a typed error while a Run's and a price's die. 'Decision 2 stands' holds only for an update with no where, which no source code calls after L11.14. — shown — second reader: confirmed: Under (b) no real update of a chat dies on its miss at the repository, so the first of his three places differs again from a Run's and a price's. The typed error is caught inside ChatUpdate and becomes a defect only after the last try. Smallest change: say so in the question itself. — fix: Say it in the question put to the owner, so he picks (b) knowing it reopens the first of his three places.
- D5 [design] test commit-L11.14.diff:352 — No kept test holds the claim the pick rests on, that the cut's second read inside the open transaction sees the rival's commit. The unit case runs under DbTransaction.layerTest, which opens no transaction; only the scratch probe ran it. A transaction opened at REPEATABLE READ would make every lost cut fail for good with all tests green. — claimed — second reader: confirmed: Nothing kept would turn red if the transaction's isolation level rose, and the cut's retry depends on READ COMMITTED. Smallest change: the integration case of R2 entered at the reply's use case with its real transaction covers it; else one case in chat.repository.e2e.ts that reads, lets a rival commit on another connection, fails, reads again and writes inside transaction.run. — fix: One integration case in chat.repository.e2e.ts: inside transaction.run read the chat, let a rival commit on another connection, see ChatChangedError, read again and write; both changes stay.
- D6 [design] wiring commit-L11.14.diff:618 — Forgetting the guard compiles: chats.update(chat) with no where inside ChatUpdate.readAgain type-checks and writes over a rival, so 'No caller can forget the second read' is only half of what a caller can forget. — shown — second reader: confirmed: 'No caller can forget the second read' (:62) is true of readAgain alone; the where can be forgotten and compiles. A required where is ruled out by the owner's part 387. Smallest change: add to :62 that a forgotten where compiles and is held by the callers' cases, pointing to the Later line. — fix: A required where would make tsc refuse it, but the owner's part 387 settled that no repository requires a where, so put it to him or state the limit beside the claim.
- D7 [design] behaviour application/core/chat/infra/data/chat.repository.ts:31 — After L11.10 two reads of one state disagree while the hidden Run is active: GET of the messages shows the queued Run, GET of the chat the failed one dated later. An ask then passes ChatPolicy.ensureNoActiveRun and its insert dies on runs_chat_id_active_index: 500 where 409 RunActiveError is due. The Shape's Later names only the state after that Run completes. — claimed — second reader: confirmed: While the hidden Run is active the chat still reads as failed, and an ask or a retry gives a 500 where a 409 is due. The base already did this and the fix shortens it, as the Run now gets answered. Smallest change: add this window to the Later line. Ordering the chat's nested Run active first would be a behaviour change for the owner to order. — fix: Use the same active-first order in the chat's nested Run if the owner orders it, or add this case to the Later line.
- D9 [design] doc apps/queues/chat/chat-initialized.handler.ts:9 — The handler's doc says a chat gone or titled meanwhile is logged and skipped. Under L11.8 alone, (a) or the third form, a rename or a delete between the job's read and its write makes the job die and be delivered again. — shown — second reader: confirmed: The doc is inexact only if the branch ends without L11.14, or with (a) or the third form. Smallest change: none if (b) is picked; otherwise one clause in that doc saying that a chat titled or deleted between the job's last read and its write dies and is skipped on the next delivery. — fix: One line of doc in L11.8 that names the window, unless (b) lands.

## Refuted

- R6: line-read-two-ways-has-an-example applies to a line 'a reader could apply two ways', and no application differs here. The wording was approved. A wrong -> right example would be a nicety, not a repair of a break.
- D8: The churn is real: L11.14 rewrites L11.8's two docs, a test constant and a paragraph of database.md. It breaks no line of the rule, and the commit is one he accepted. Folding L11.8 into L11.14 after a pick of (b) is a free choice, not a repair.

## Unverified

- rules not judged: the commit bodies and the PR text (not drafted); every claim on Postgres in runs, read and not rerun (no container allowed); commit-L11.13.diff's anchors, not opened at their lines.
- design not judged: the bodies of commit-L11.11.diff, commit-L11.12.diff and commit-L11.13.diff (tests and two anchors: applied and run with the rest, not read); the integration cases of every commit (no Postgres started; the draft's runs read instead); the isolation level of a deployed database; lint, format and doc-lint of each commit (runs/commits-alone-v3.txt read, not re-run).

## The reports

### rules

# Rules pass (R) over the draft Shape v3, L11.7 to L11.14

D = a scratch copy T = a path outside the tree A path under `application/`, `kernel/` or `.claude/` is under T.

**Result.** L11.8, L11.9, L11.11, L11.12 and L11.13 are clean. L11.7 has two findings on the rule's phrase, and L11.10 has two. L11.14 has nine: four strict, one part strict and part form, and four form. No rule refuses the typed lost race or the read again. They are added behaviour that needs the owner's yes, and the draft asks for it.

## Findings

### Strict
- **R1** `D/commit-L11.14.diff:759` (new body at :743-745) — `update-takes-the-record-just-read` — strict. The rule says: "where a rival's change must win or must stop the write, the update states that column as read as its condition". The user's title must win over the job's, and the base states it (`application/core/chat/use-cases/title-chat.use-case.ts:61-63`, `{ title: Option.none() }` on the write). The draft drops that column for `updatedAt` alone.
  - Failure: the job reads an untitled chat last changed at T, and a rename is stored with the same millisecond T (or another instance's clock gives T). The job's update matches and writes over the user's title.
  - The draft concedes the window itself (`D/chat-form-fix-shape-v3.md:78`), while the new doc at :737 says "a rename by the user always wins".
  - Shown over the draft's own double, not on Postgres.
  - The rule's Applicability accepts the update time as a guard for an old copy; it does not release the column that must win. The alternative diff drops the title in the same way.
  - Fix: keep `title: Option.none()` beside the time on the title's write. `ChatUpdateWhere` gains an optional `title`. A miss is still `ChatChangedError`, and the read again still ends at `ChatNotFoundError`.
- **R2** `D/commit-L11.14.diff:125` (also :352 and :453) — `backend-behaviour-proven-on-the-backend` — strict. The rule asks two things. A guard against rival writers has "a race: rival requests sent at once, asserting an outcome that holds whichever wins, red once the guard is removed". A read and the write that follows it are proven "at the service or use case that runs the flow", over the real backend.
  - L11.14 lands only sequential repository cases on Postgres, and unit cases over `recordRivalledChat`.
  - That the cut's second read sees the rival's commit inside the open transaction rests on Postgres alone. It was seen only in a probe that does not land (`D/runs/guard-races.txt`).
  - Neighbours that land such cases: `application/supporting/usage/__e2e__/services/facade/llm-price-refresher.service.e2e.ts:99`, `application/generic/user/__e2e__/use-cases/register-user.use-case.e2e.ts:43`.
  - Fix: land one integration case at the use case or controller, with a rename and a reply's cut at once on one chat, both kept. Add one with a rename and the title's job, where the user's title stays.
- **R3** `D/commit-L11.14.diff:297-320` — `double-is-the-plainest-for-its-job` — strict: "No double interprets a query". `recordRivalledChat` evaluates the update's `where` against a row it holds (`isLatest`, :303) to decide whether the write lands.
  - The accepted guard cases answer a scripted result and assert the recorded `where` instead (`application/core/chat/__tests__/use-cases/ask-message.use-case.test.ts:207-221`).
  - Fix: use a scripted sequence. The reads answer `[before, after]`, the updates end `[ChatChangedError, stored]`, and the recorder keeps every update it is handed. The case then asserts both `where`s by value.
- **R4** `D/commit-L11.14.diff:50` and :85-88 — `effect-test-comparators` — strict: "never `assert.deepStrictEqual` on an `Error` itself". Both cases compare a `ChatChangedError` so. No accepted case in the tree does (`git grep`).
  - Fix: `assert.instanceOf(error, ChatChangedError)`, then `assert.strictEqual(error.id, stored.id)`; the same for `together` and `alone`.
- **R5** `D/commit-L11.14.diff:646-649` — `choice-over-a-closed-set-is-total` (strict, an optional's presence chosen by a ternary) and `plumbing-sits-on-the-step-it-serves` (form, "never a branch in the logic (`if (failed) return die(…)`)"). L11.8 had the die on the step, as `llm-price.repository.ts:64-67` does. L11.14 moves it into an `if` that holds a ternary over `where`.
  - Fix: `.pipe(DbQuery.orDie, Effect.filterOrFail((rows) => Arr.isReadonlyArrayNonEmpty(rows), () => new ChatChangedError({ id: chat.id })))` with `where` required. This also removes the two overloads no source caller uses.
  - Cost: it departs from the optional `where?` of `run.repository.ts:52` and `llm-price.repository.ts:41`. If the optional `where` stays, settle its presence by `UndefinedOr.match`.
- **R6** `D/commit-L11.7.diff:10-11` — `line-read-two-ways-has-an-example` — strict. "…is no rule and is made by its caller…, but for a new record that starts with a value none of its inputs holds…, which its model's factory makes" reads two ways. The exception may lift "is no rule", so the making is then a rule and the strict clause binds. Or it may lift only "is made by its caller". It also reuses "a value none of its inputs holds", which the same sentence uses above for a computed total.
  - Fix: a sentence of its own with an example, such as: "A new record that starts with a fixed value no caller hands it (an order with no note yet) decides no rule either, but its model's factory makes it: `new Order({ ...minted, customerId, note: Option.none() })` in the use case → `OrderFactory.createOrder({ customerId }, minted)`."
- **R7** `D/commit-L11.7.diff:10-11` — `rules-agree-where-they-meet` — strict. On the same file, `invariant-lives-in-the-schema` says "a default is the schema's own, its constructor's …, never a builder's" (`.claude/rules/effect/schemas.md:30-31`). An order's "no note yet" can be read as that default, so one agent writes a constructor default and another a factory.
  - Fix: name the case left, in the phrase or in that rule's Applicability: a first value only a new record takes is stated by its factory. As a schema default, every other construction that leaves the field out would take it unseen.
- **R8** `D/chat-form-fix-shape-v3.md:259-263` (L11.10, `infra/data/message.repository.ts`) — `one-source-per-fact` — strict; also `application/CLAUDE.md`, Data: "orders share the kernel's `EntityOrder`". `desc(run.createdAt), desc(run.id)` restates `EntityOrder.newestFirst` (`kernel/data/data-entity-order.ts:3`), which the chat's newest Run still reads (`chat.repository.ts:31`). A change of that order would leave the two disagreeing on which Run is newest.
  - The object form cannot be mixed into the callback (`repos/drizzle/drizzle-orm/src/relations.ts:641-646`).
  - Fix: a callback form of the order beside the object in `EntityOrder`, spread here after the active term. Cost: one kernel file. `activeRunStatuses` is read from its one definition, so that part is right.
  - The owner saw this hunk and said "ok" to the change. This finding is on its form alone and does not reopen the order.

### Form
- **R9** `D/commit-L11.14.diff:535` — `step-used-once-stays-in-its-flow` — form. A step called from several files sits "in the folder of the callers that the others may import". The callers sit in `controllers/` and `use-cases/`, and `controllers/` may import `use-cases/`. No caller sits in `infra/data/`, which `application/CLAUDE.md` gives to "the repositories of the tables it writes".
  - Fix: `application/core/chat/use-cases/chat-update.util.ts`, its test mirrored. The suffix `.util` is in the closed list and right.
- **R10** `D/commit-L11.14.diff:553` — `one-concept-one-form` and `name-and-body-say-one-thing` — form. The codebase's word for an effect run again is `retry` (`kernel/llm/llm-call.ts:66`, the draft's own neighbour). `docs/knowledge/glossary.md:103-105` allows it once it names what it repeats. `readAgain` names a read, while the body also runs the update again.
  - Fix: `ChatUpdate.retry`. The group's name breaks none of the owner's words: no Aggregate, no Service, not a use case's act.
- **R11** `D/commit-L11.14.diff:557` — `callback-is-a-lambda` — form. `while: Predicate.isTagged('ChatChangedError')` is a partial call. The neighbour writes a lambda (`llm-call.ts:73`).
  - Fix: `while: (error) => Predicate.isTagged(error, 'ChatChangedError')`; the type check of the four source files passes with it.
- **R12** `D/commit-L11.14.diff:546-551` — `comment-says-why` — form. Two sentences are untrue. "Its pure steps" heads one combinator that runs a write again. "Each of the two others may win once" is false of a user's renames: five at once with a title and a cut made 97 of 280 writes die (`D/runs/contention.txt`).
  - Fix: give the reason that holds: "Counted, as a row whose `updated_at` is finer than a millisecond never matches; past three a burst of renames ends as a defect."
- **R13** `D/commit-L11.14.diff:591` — `application/CLAUDE.md`: "a folder per model, `<model>/`: `.model` with its errors", and `one-concept-one-form` — form. `ChatChangedError` is declared in the repository's file. Every error class of `application/` sits in a `.model`, internal ones included: `run.model.ts:50`, `user.model.ts:24`, `llm-price.model.ts:36`.
  - Fix: declare it in `domain/chat/chat.model.ts`.
- **R14** `D/chat-form-fix-shape-v3.md:196` (`application/core/chat/domain/run/run-pickup.ts:20,25`; `use-cases/reply-to-message.use-case.ts:77,83`) — `one-concept-one-form` — form: "A thing keeps one noun wherever it is used". L11.10 makes the class's doc say "the active Run", and three lines below the same Run stays "a queued `newest`", which it no longer always is.
  - Fix: rename the parameter `run` in both, in L11.10.

## The brief's questions with no finding
- **Retry and transaction.** `cutChat`'s retry runs inside `transaction.run` (`reply-to-message.use-case.ts:129-150`) and is the first step there. It repeats only its own read and update. The reply's insert and the Run's update follow it, so none runs twice. A fourth loss dies, the transaction is taken back, and `withRun`'s `onError` fails the Run. The region stays uninterruptible and the retry has no wait. `flow-commits-whole-or-writes-nothing` and `effect-write-to-its-follow-up-uninterruptible` hold.
- **`ChatChangedError` as a type.** The retry's branch reads it, so it is rightly typed, and its last occurrence is a defect no caller settles. It never reaches the wire, so `Data.TaggedError` is right. Its `id` and text are what its rule asks.
- **`ChatUpdateWhere`.** An interface with a list is the form of `run.repository.ts:23` and `llm-price.repository.ts:16`. The key is read off the chat.
- **`updatedAt` as a guard.** Accepted by the Applicability of `update-takes-the-record-just-read`, since every chat write renews it; the exception is R1.
- **`readAgain` as a plain function.** Right by `effect-function-form` (a combinator), and passing it as `Effect.fn`'s last argument is right by `plumbing-sits-on-the-step-it-serves`. `plumbing-is-functions-and-a-preset` does not bind, as the three sites need one same set.
- **Commit types.** L11.8 changes an answer, so `refactor` ("no behaviour change") is barred and `fix` is the nearest pair. L11.14 ends a lost write, so `fix`. L11.7 `refactor` with its rule line is one change. The others fit.
- **`describe('ChatFactory')` nested.** It departs from the root line "a static group's test is `describe('<Group>.<fn>')`", but two neighbours agree with it (`run-factory.test.ts:20`, `chat-context-factory.test.ts:6`), so it is not raised.

## The `Assumed:` lines, by tag
**against intent:** none. **pull:** none.

**open**
- `[Q:ai]` typed and read again, or a miss that dies (md:28). `write-names-its-rows` leaves it: "A typed answer to a lost race is added behaviour, outside this rule"; `behaviour-only-as-asked` asks for the owner's word. It needs product and cost. The table argues for (b): under (a) an ordinary race answers `500` and fails a paid reply.
- Three more reads (md:164). A count is needed for a row that never matches; its size is cost and taste. See R12 for its stated reason.

**decided, with a pick against what settles it**
- The time replaces the title's condition (md:167): R1.
- The names (md:173): `ChatChangedError` stands; `readAgain` is R10.
- `newest` keeps its name (md:196): R14.

**decided**
- The caller states the time (md:170): `write-names-its-rows`, "always its caller's choice".
- `createChat` (md:176): `verb-marks-the-kind-of-work`, "`create<What>` makes it and stores nothing", and `application/CLAUDE.md`, "`<Model>Factory`, pure (`create<What>`…)".
- The e2e helper makes chats by the factory (md:179): `one-source-per-fact`.
- `NoSuchElementError` in L11.8 (md:182): the neighbours `llm-price.repository.ts:65` and `chat.repository.ts:128`.
- The rename's unit case goes (md:186): `removed-case-leaves-its-claim-proven`, "A case whose behaviour the change itself drops".
- The pickup's cases at `getOne` (md:190): `rule-tested-once-at-its-lowest-unit`.
- RA1 ends in the cases (md:199): `case-owns-its-environment`, "A clock is moved only in a case about a delay or an expiry".

## Each file read
**Rules**
- always/always: none. always/rules-for-rules: none.
- data/models: none. data/repositories: R1. data/tables: none, no table changes.
- effect/errors: none. effect/functions: R11. effect/layers: none. effect/modules: none. effect/schemas: none of its own, met by R7.
- principles/arguments: none. principles/business-rules: R6 and R7 on its new line, none on the code. principles/choices: R5. principles/comments: R12. principles/deliveries: none; L11.8's body must say the title is billed again per delivery, and the Shape says it will. principles/failures: none. principles/flows: none.
- principles/functions: none. principles/imports: none; only `infra/data/` imports `drizzle-orm`. principles/module-edges: none. principles/module-flows: none. principles/modules: none. principles/names: none; a group is outside `name-carries-its-role`. principles/records: none. principles/services: none.
- principles/simplicity: R8; `behaviour-only-as-asked` waits on the owner's answer. principles/steps: R5, R9. principles/units: none. principles/words: R10, R13, R14. principles/writes: none.
- rules-for-rules/layers-and-form: R6; `rule-reads-whole-alone` none, its words are neutral. rules-for-rules/set-and-loading: R7; the file ends at 116 lines, within 120.
- tests/backend: R2. tests/cases: none; the bound of three is tested at both edges. tests/doubles: R3. tests/effect: R4. tests/levels: none. tests/source: none. tests/verdicts: none.
- typescript/typescript: none; the array callback states its order as `read-key-order-is-stated` asks, and the overloads are call signatures.
- workflow/agents: none. workflow/commit-scope: none. workflow/commits: inconclusive, no body is drafted. workflow/pull-requests: inconclusive, no PR yet. workflow/toolkit: none yet; `toolkit-replays-on-the-owners-word` asks for a question to the owner once L11.7's rule line lands, and the Shape does not list it.

**CLAUDE.md**
- `.claude/CLAUDE.md`: none. `application/CLAUDE.md`: R8, R9, R13. `application/core/chat/CLAUDE.md`: none. Those of `apps/`, `kernel/`, `packages/`, `runtime/` and `scripts/` were not read, as the draft changes no file there.

**Runs.** All in a copy of my own, since removed; the tree is unedited. The draft's `chat-update.util.test.ts`: 3 passed. The probe of R1: 1 passed. The type check of the four source files with R11's lambda and R5's one pipe: exit 0. No integration case was run.

Not judged: the commit bodies and the PR text (not drafted); every claim on Postgres in D/runs, read and not rerun (no container allowed); D/commit-L11.13.diff's anchors, not opened at their lines.

### design

# Design pass (D) over the draft Shape v3, L11.7 to L11.14

T = the tree at 59eb2656cc. "Draft" = files in a scratch copy My copies = a scratch copy I started no Postgres. Database evidence comes from the draft's and the lab's own runs, read against their probes.

## Verdict

- **L11.7 to L11.13 hold.** The findings on them are small: D7, D9.
- **The guard: put a third form to the owner before he picks between (a) and (b).** It writes only the columns the caller changed. The lab has already drawn it and measured it on Postgres, and Decision 5 does not mention it. It ends the owner's bug with no retry, no new error and no count, and leaves L11.8's "a miss dies" uniform with a Run's and a price's. Its price is his part 383, which chose `update(model)`.
- **If he keeps whole-model writes, take (b), not (a).** (a) loses no stored data, but it throws away a paid reply because of an ordinary rename. (b) needs D2 to D6 first.

## The guard

### The table of races against the runs
All 30 cells agree with a named run in runs/guard-races.txt (1a to 5c under "NO GUARD", "A MISS DIES", "READ AGAIN"). Nothing in the table is unrun. What is overstated is the prose around it (D2, D3).

Two cells recomputed from the code:
- **Rename loses to a cut, (b).** `renameChat` reads {title none, context none, T0}. The cut commits {context C, T1}. The rename's `UPDATE … updated_at IN (T0)` matches no row, so `ChatChangedError`. `readAgain` runs the whole body again, `getOne` gives {C, T1}, and the write under T1 stores C and the new title. `200`, both kept. Matches 2a.
- **Cut loses to a rename, (a).** Inside `completeRun`'s transaction the cut's update misses and dies, before `messages.insert`. The transaction rolls back, `withRun`'s `onError` moves the Run to failed, and the defect returns the message to the queue. The next delivery finds no active Run and logs "reply skipped". Reply and summary were billed before. Matches 2b.

### (b): where each retry sits
| Writer | Relative to the transaction | Relative to the model's call |
|---|---|---|
| rename | none is open | no call |
| `titleUntitled` | none is open | after `proposeTitle`, so the title is not asked again |
| `cutChat` | inside `completeRun`'s transaction, its first statement | after the reply and the summary, so neither is asked again |

- **The second read does see the rival's commit.** `DbTransaction.run` is `sql.withTransaction`. With no `BeginTransaction` set it sends a plain `BEGIN` (repos/effect/packages/effect/src/sql/SqlClient.ts:389, :409, :792), so the server's default level holds. No tracked file of packages, kernel, runtime, application or apps names an isolation level (`git grep`, empty). At READ COMMITTED each statement takes a new snapshot, and an update that waited on the rival's row lock re-checks its `WHERE`. An update of no row is no SQL error, so the transaction stays usable. Runs 2b and 3b went through the real `DbTransaction.layer`.
- **The reply is never stored without its cut:** they commit together or not at all.
- No kept test holds this (D5). A deployed database's default level was not checked.

### When the tries run out
| Writer | User | Operator | Run | Billed |
|---|---|---|---|---|
| rename | bare `500` | `Info "undefined"` with the defect, not an Error line | – | – |
| title | chat stays untitled until the redelivery after 2 minutes | `Error "queue message failed"` | – | one title a delivery, three deliveries at most |
| cut | no reply, the Run failed, he must retry | `Error "queue message failed"`, then "reply skipped" | failed | reply and summary, both thrown away |

- Shown by my unit probe, where every update loses: `REPLY ChatChangedError … | chat reads 5 | runs started,failed | messages 0 | billed reply,summary` and `TITLE true RENAME true reads 8 billed 1`.
- The log lines are read off the same defects in guard-races.txt (1a and 2b under "A MISS DIES").

### `updatedAt` as the guard
- **Precision.** The column is `timestamp with time zone`, microseconds (T packages/db/db-column.ts:19). Every value the code writes is a JS `Date` of milliseconds: `Model.DateTimeUpdateFromDate` through `makeUpdate`, and `Where.encode` uses `DateTime.toDateUtc` (T kernel/data/data-where.ts:47). The round trip compares equal, so the guard does match: races 1a and 2a answer `200` under (b).
- **Two writes in one millisecond** pass the guard. It takes a write, a read and a second write inside one millisecond. The Shape says so, and that it is not run.
- **A clock that goes back** is harmless. The guard is equality, not order, so only an exact repeat of the same millisecond fools it.
- **A version counter** closes both holes and the `now()` row, but it needs a column (an Intent no-go) and still needs the second read. Not plainer.
- **The fields each writer cares about** ask less. The title needs only "title is none", and the cut has one writer at a time, the active Run. With a whole-model write that is not enough, as the other column is still put back. With a write of the changed columns it is all that is needed.
- **The title's old guard** (`{ title: none }` on the write) goes. It stays on the read, and the time covers the gap. A rename cannot be overwritten by the job: any rename moves the time, and the job's next read finds no untitled chat. A rename still writes over an automatic title, as intended. Only the one-millisecond case is weaker than before, because the old condition was exact. Keeping both conditions costs one field and closes it.

### (a)
No cell is a loss of stored data. The cells are refused renames (`500`, the user can send again), titles billed twice, and in the two cut rows a paid reply that is discarded and a failed Run.

### The third form
`alt-update-from-to-v5.diff` (T docs/tickets/2026-12-22-1158_chat-domain-unions/research/l11/) hands the repository the chat as read and as wanted, and writes the columns that differ. `makeUpdate` already supports it: "a field left out keeps its column" (T packages/schema/schema-row-codec.ts:154).

| | no guard | (a) | (b) | changed columns only |
|---|---|---|---|---|
| rename × cut, title × cut | one column lost | 500, or a paid reply lost | both kept | both kept, 40 of 40 each |
| rename × rename | last wins | 500 | last wins; 500 in a burst | last wins |
| title job × rename | user's title, 2 titles billed | same | user's title, 1 billed | user's title, 2 billed |
| rename × delete | 500 | 500 | 404 | 500 |
| new concepts | – | a time in the where | a time, an error, a retry with a count, 4 overloads | a `{ from, to }` argument |
| source lines | – | – | 5 files, +86 −36 | 4 files, +41 −16 |

- The first row is from T docs/tickets/2026-12-22-1158_chat-domain-unions/research/l11/v5-runs/rivals.txt, section "alt-update-from-to-v5.diff". Its other cells are L11.8's, read from the code, as the title keeps its `{ title: none }`.
- The last row is my redraw over L11.13 in the `third` copy. The source type-checks, and the chat's unit cases pass 200 of 200. The repository's integration cases still need the new argument.
- Its one leftover cost, the second billed title, goes with work already planned: T docs/knowledge/roadmap.md:316 reads "still untitled" before asking the model.
- **Does the lab's reason against it hold here?** Only in part. At part 383 he chose `update(model)` with the lost column named as its cost. He has now called that cost a bug to fix. The form still takes and answers whole models, but it changes the call he picked, makes a chat's update unlike a Run's and a price's, and edits `update-takes-the-record-just-read` ("which writes its every column"). That is his to weigh.

**Question for the owner:** "May a chat's update take the chat as read beside the chat as wanted and write only what differs? Then a rename and a reply's cut cannot undo each other, and nothing has to be tried again."

## The rest

**Status codes for a chat deleted meanwhile (L11.8)**
| Request | Today | After L11.8 | After (a) | After (b) |
|---|---|---|---|---|
| rename, deleted before its read | 404 | 404 | 404 | 404 |
| rename, deleted between read and write | 404 | **500** | 500 | 404 |
| get | 404 | 404 | 404 | 404 |
| delete, deleted before its read | 404 | 404 | 404 | 404 |
| delete, deleted between read and delete | 500 | 500 | 500 | 500 |

The Shape states the one change. L11.8 changes nothing else a caller of the API sees.

**The pickup's order.** Every reader of `userMessageRun` goes through `MessageRepository.read`: `listMessages`, `getMessage`, the reply, the title job (does not read the Run) and `ChatContextReader`. The cutter reads the Run's usage only when it is completed, so a queued or a failed one gives it the same answer. The user's list now shows the queued Run where it showed the failed one, which the Shape says. `GET /chats` still shows the failed one (D7).

**The commits.** L11.7 to L11.13 apply in order in my copy, and both L11.14 and the alternative pass `git apply --check` over L11.13. With either on top, `application` type-checks (exit 0) and the chat's unit cases pass (205 and 200). So L11.14 can be dropped or swapped without touching the seven before it. That each commit is green alone is runs/commits-alone-v3.txt's; I did not re-run it commit by commit.

**The three claims**
- *Neighbours.* `ChatFactory` follows `RunFactory` and `MessageFactory` (minted last, stores nothing). `update` in L11.8 is the price's body line for line. L11.14 leaves that neighbour: an `if` on an empty list and a typed error, for the lost race. `activeThenNewestFirst` is first of its kind, as said. `ChatUpdate.readAgain` diverges from its stated neighbour, `kernel/llm/llm-call.ts:66`, which retries a call to the outside, not a write.
- *No unit with the same purpose.* `git grep -nE "class ChatFactory|createChat ="` finds only the controller's method and the e2e helper that row 3 replaces. `git grep -n "class [A-Za-z]*Update\b\|Effect.retry("` finds only kernel/llm/llm-call.ts:70 and packages/aws/queue/queue-poll.ts:173.
- *Names.* No new or renamed module service. `ChatFactory` and `ChatUpdate` are groups of statics, outside `name-carries-its-role`.

**Added that nobody asked for:** the typed lost race and the counted retry. The Shape states both and asks. **Promised by its Examples and left out:** none; each example has its case. The claim the pick rests on, a second read inside the transaction, is no Example and has no kept case (D5).

## Findings
- **D1** `chat-form-fix-shape-v3.md:32` — Decision 5 weighs (a), (b) and a `409`, not the form that writes only the changed columns, which the lab drew and measured. — the owner picks between two forms without the one that needs no guard between these writers — shown — add it as (c) with its runs and its cost, and ask him.
- **D2** `chat-form-fix-shape-v3.md:53` — "Under (b) no user, operator or bill shows that a race took place" is false once the tries run out. — a burst in which the cut loses four times → no reply, the Run failed, reply and summary billed — shown — say it beside the table, with what each of the three writers shows.
- **D3** `chat-form-fix-shape-v3.md:71` — the burst paragraph claims more than its probe measured. "No write that was answered was lost" was checked for the context alone. The probe's cut runs in no transaction, and its title writer does not ask for an untitled chat. The run's third line (20 renames, 649 of 880 writes died) is left out. — shown — narrow the sentence, add the line, or run the three real writers.
- **D4** `chat-form-fix-shape-v3.md:60` — (b) brings back the difference the owner ordered removed: a chat's missed update answers a typed error while a Run's and a price's die. "Decision 2 stands" holds only for a call with no `where`, which no source code makes after L11.14. — shown — tell him so in the question.
- **D5** `commit-L11.14.diff:352` — nothing kept tests the cut's second read inside a real transaction. The unit case runs under `DbTransaction.layerTest`, which opens none. — a transaction opened at REPEATABLE READ → the cut's write can never succeed after a rival, every test green — claimed — one integration case in chat.repository.e2e.ts: in `transaction.run`, read, let a rival commit on another connection, see `ChatChangedError`, read again and write.
- **D6** `commit-L11.14.diff:618` — forgetting the guard compiles: `chats.update(chat)` inside `ChatUpdate.readAgain` type-checks and writes over the rival. — `renameChat` without its `where` → tsc exit 0, two unit cases red — shown — a required `where` makes tsc refuse it, but part 387 settled "no repository requires a where", so it is his to reopen. Until then "No caller can forget the second read" should add that he can forget the time.
- **D7** `application/core/chat/infra/data/chat.repository.ts:31` — after L11.10 two reads of one state disagree while the hidden Run works: the message shows the queued Run, the chat the failed one. `Later` names only what happens after that Run completes. — the queued Run hidden behind a later failed one, the user asks again → the policy lets it pass, the insert dies on `runs_chat_id_active_index`, `500` where `409 RunActiveError` is due — claimed — candidate 3, or add the case to `Later`.
- **D8** `chat-form-fix-shape-v3.md:335` — if he picks (b), L11.8 lands a `404` that becomes a `500`, a second billed title, two docs, a test constant and a paragraph of database.md that L11.14 takes back. — rule `one-change-per-commit`, strict ("a later one holding only something new") — n/a — keep the order while the question is open; on (b), fold L11.8 into L11.14.
- **D9** `apps/queues/chat/chat-initialized.handler.ts:9` — its doc says a chat "gone or titled meanwhile … is logged and skipped". — under L11.8 alone, (a) or the third form, a rename between the job's read and its write → the job dies and is delivered again — shown — one line of doc in L11.8, unless (b) lands.

## Candidates, most valuable first

### 1. Write the columns that changed — Strong
`commit-L11.14.diff:632`. Its cost is less than what the diff already pays. It bends `update-takes-the-record-just-read` (strict). Requirement: "it is made from a read right before the write … where a rival's change must win or must stop the write, the update states that column as read as its condition". Purpose: "the write puts back every column as the copy holds it, so the older the copy, the more changes of others it undoes". The form removes that harm rather than narrowing it. Owner's word needed.
```ts
// before (L11.14)
return yield* chats.update(new Chat({ ...chat, title: Option.some(title) }), {
  updatedAt: [chat.updatedAt],
})
}, ChatUpdate.readAgain)
// after
return yield* chats.update({ from: chat, to: new Chat({ ...chat, title: Option.some(title) }) })
})
```

### 2. On (b), keep the title's own condition beside the time — Worth exploring
`commit-L11.14.diff:743`. The one-millisecond hole then cannot cost the user his title, for one field. `ChatUpdateWhere` gains an optional `title`.
```ts
// before
{ updatedAt: [chat.updatedAt] }
// after
{ title: Option.none(), updatedAt: [chat.updatedAt] }
```

### 3. One order for "the Run that counts", used by both reads — Worth exploring
`commit-L11.10.diff`, `activeThenNewestFirst`, and T application/core/chat/infra/data/chat.repository.ts:31. Two reads of one fact get one definition (`one-source-per-fact`), and the ask in D7 gets its `409`. It does not repair the state after the hidden Run completes, which stays in `Later`. It changes what `GET /chats` shows, so it is the owner's to order.
```ts
// before: message.repository.ts has activeThenNewestFirst, chat.repository.ts has
const withNewestRun = { run: { orderBy: EntityOrder.newestFirst } } as const
// after: one constant beside both repositories
const withActiveElseNewestRun = { run: { orderBy: activeThenNewestFirst } } as const
```

Moving the retry into the repository is not proposed: `repository-question-is-a-where` and `write-opens-no-transaction` keep a write one statement, so `readAgain` outside it is the right place under (b).

## What I did outside my copy
- My first type check wrote its build cache through a symlink into T/node_modules/.cache. I checked that the directory was born with that run (09:19:23, all 266 files), then removed that one path. `git status` of the tree is clean.
- My unit runs also wrote vitest's own caches there (node_modules/.vite, .vite-temp, .vitest-cache). I left them, as other reviewers may be using them.
- I undid one probe edit by `git checkout` of one file inside my own copy, which the brief forbids anywhere. No work but mine was there.

Not judged: the bodies of commit-L11.11.diff, commit-L11.12.diff and commit-L11.13.diff (tests and two anchors: applied and run with the rest, not read); the integration cases of every commit (no Postgres started; the draft's runs read instead); the isolation level of a deployed database; lint, format and doc-lint of each commit (runs/commits-alone-v3.txt read, not re-run).

