# Names for the domain units that combine rules and factories, from where each is used

Asked by the owner in part 390 (`request.md`): a class and a method name for each unit that applies
policies and calls pure factories, found from its callers and its neighbours, never `Aggregate` or
`Service` and never the act of its use case (parts 388 and 389); part 391 limits this to the domain.

A workflow of eight agents, all `opus` (`domain-unit-names-from-usage`, 2026-12-24, at `3f8893e84f`):
one `researcher` mapped the units with their callers (`high`); three proposed names from different
sides, by what the unit answers, by the business moment, by what its caller reads (`researcher`,
`high`); two readers saw the calls alone, with the glossary and no code, and said what each does
(`reviewer`, `medium`); one picked a table against those readings (`researcher`, `high`); one was told
to refute it (`reviewer`, `high`). 1,171,518 tokens, 108 tool calls. Everything below is the agents';
nothing was compiled and no search of theirs was rerun by the main session. The list of forbidden
words given to them went past the owner's words (`Manager`, `Handler` and others); it bound only
these units.

## The table picked

| Unit | Class and method | Blind readers | The second reader |
|---|---|---|---|
| chat-user-message | `MessageAdmission.createUserMessage` | Best of this unit's candidates (sureness 4 and 5) | holds in part |
| run-retry | `RunRetry.createQueuedRun` | Best of this unit's candidates (sureness 5 and 5) | holds in part |
| run-start | `RunPickup.startOrAbandonRun` | Best of this unit's candidates (sureness 4 and 4) | holds in part |
| context-cut | `ChatContextCutter.cutIfDue` | Best of this unit's candidates (sureness 5 and 5) | holds |
| reply-end | `MessageReply.createAssistantMessage` | Sureness 4 and 4, with the mildest misreadings of the names that answer a message | refuted |
| usage-price | `LlmUsagePricing.createLlmUsage` | Top score, shared with LlmRequestPricing (sureness 5 and 5) | holds in part |

### The pattern

Pattern: class = `<Model><Moment>`, method = `<verb><Model>`.

- The class opens with the model the unit makes or works on. It ends in one plain noun for the business moment or work: Admission, Retry, Pickup, Reply, Pricing. That noun never repeats the method's verb and is never a doer in -er.
- The method is `create<Model>` when a new record comes back, and the domain's own verb plus the model when a record is moved (`startOrAbandonRun`).
- The call reads: at <moment>, create or move <model> from what I hold.
- A unit over one record and a unit over several follow the same pattern. To name a new one, ask which model comes out, at which moment, and by which verb.
- A refusal shows as `yield* Effect.fromResult(...)` over the call. A plain call cannot refuse.

One exception: `ChatContextCutter` stays, because it is the owner's own pick (part 93, as the units map cites it) and both readers read `cutIfDue` at sureness 5. Its method ends in the condition, not in a model, because no record comes out.

Costs of the pattern:
1. `create...` for a value not yet stored follows the owner's parts 383 and 388. The rule `verb-marks-the-kind-of-work` still says "`create` stores a new record" (.claude/rules/principles/names.md), so that line needs an edit on his word. Both readers often noted that `create` may read as stored.
2. The unit's method can share its name with the pure factory function it calls (`MessageFactory.createUserMessage`). Only the class tells the checked call from the unchecked one.
3. application/CLAUDE.md, "Rule groups by kind", names the old forms (`<FirstModel><Operation>`, `ensureAllowed`, `<Model>Cutter.cut`) and changes with the names.
4. `ChatAsk.isNew` (chat-ask.ts:38, called at ask-message.use-case.ts:94) loses its class. As a yes/no it belongs on a policy of the chat; its exact place is not settled here.

How it was checked: every class and method pair below is a candidate both blind readers saw; none is coined or combined. For clashes I ran `git grep -n -i -w` and `git ls-files` over tracked files, leaving out repos/ and counting docs/tickets/ apart. No scratch file was written, and nothing was compiled.

### chat-user-message: `MessageAdmission.createUserMessage`

- **File:** `application/core/chat/domain/message/message-admission.ts`
- **Call:** `const message = yield* Effect.fromResult(MessageAdmission.createUserMessage(chat, text))`
- **Said aloud:** At the message's admission to the chat, create the user's message from this text, or refuse it.
- **Blind readings:** Best of this unit's candidates (sureness 4 and 5). Developer: 'Checks the chat admits a new message (no active Run) and builds the user's message', answers 'The new user message, unsaved', can refuse: yes. Product: 'Checks the chat admits a new user message now, and makes it', can refuse: yes. Misleads: 'may suggest access rights or a rate limit, or only a check'; 'Slightly: create may read as stored'.
- **Why:** It is the only candidate where a reader named the exact rule, no active Run, from the call alone. An admission can be denied, so the refusal is in the class, and the method names the model that comes back. It does not say the message is sent. Cost: the user's limits are checked on the next line (ask-message.use-case.ts:76), and they are a kind of admission too, so the glossary entry must limit the word to the chat's own rule. If the unit answers the message with its queued Run, the method becomes `createAskedMessage`, after the model `AskedMessage` (message.model.ts); no reader saw that form.
- **Runners-up:** MessageIntake.createUserMessage: read correctly at 4 and 4, but the class only hints at a refusal and both readers thought of receiving from a queue. NextUserMessage.createIn: only the glossary's words, but 3 and 4, and both heard it as inserting into the chat or fetching the next message.
- **Clashes:** Class, file and method: none in code. The common word 'admission' is in docs/research/anonymous-chat-abuse-guards.md:14, :91, :130, :142, where it means the limits' check. `createUserMessage` stands in 2 ticket files, as the planned factory's function.
- **The second reader, holds in part:**

I read it in place at ask-message.use-case.ts:74-77. No clash: `git grep -i -E "admission|admit"` finds no such unit in application/. The refusal shows in the class and in `yield* Effect.fromResult(...)`. I found no better name, so I would keep it, on four conditions.

(1) 'Admission' says the message is let in, but the next line (`limiter.ensureWithinLimits`, :76) can still refuse it. In docs/research/anonymous-chat-abuse-guards.md:91 and :130 'admission' means exactly that limits check. The glossary entry must narrow the word to the chat's own rule.

(2) A clash the table missed: the use case's local `createMessage` (:58-62) stores the message in a transaction. The flow would read `createUserMessage` (makes a value), then `createMessage` (writes) two lines later. Rename the local one, for example `storeMessage`. `UserChatController.createChat` (user-chat-controller.ts:90) also stores, so the pun with `verb-marks-the-kind-of-work` ('`create` stores a new record') is real in this module, not only in the rule's text.

(3) A whole `UserMessage` cannot be built without its Run: `run` has no constructor default (message.model.ts:41). So the unit must also make the queued Run, or take one. If it answers an `AskedMessage`, I would keep `createUserMessage`, not `createAskedMessage`: the second was read by nobody and sounds like a message about asking. It then departs slightly from 'the method names the model that comes out'.

(4) `isNew` needs a home before `ChatAsk` goes.

Still doubtful: whether the owner finds 'admission' a natural word aloud. Both blind readers understood it, but no owner word covers it.

  Instead: MessageAdmission.createUserMessage (kept, with the conditions; fallback MessageIntake.createUserMessage)

### run-retry: `RunRetry.createQueuedRun`

- **File:** `application/core/chat/domain/run/run-retry.ts`
- **Call:** `const queued = yield* Effect.fromResult(RunRetry.createQueuedRun(chat))`
- **Said aloud:** For the Run's retry, create a queued Run in this chat, or refuse.
- **Blind readings:** Best of this unit's candidates (sureness 5 and 5). Developer: 'Checks the chat's newest Run failed and builds the queued Run that retries it', answers 'The new queued Run, unsaved', can refuse: yes. Product: 'Makes the queued Run that retries the chat's failed Run', can refuse: yes. Misleads: 'Little; a careful reader could still think the Run is put on a queue'.
- **Why:** Both readers got the condition, the answer and the refusal from the call. Retry is the glossary's own noun ('A new Run of the message a failed Run answered'), so no new word is needed. The method says a new Run comes out, in the variant the caller stores with `runs.insert`. Cost: the class still carries the use case's word retry, but as a noun, and the method is another verb, so it is not the refused `ChatRetry.retry` form.
- **Runners-up:** ReplyRetry.createQueuedRun: 5 and 4, but the glossary says a Reply is 'Never the Run', and it is the Run that is retried. RunRetry.replaceFailedRun: 4 and 4, says the condition, but both readers heard the failed Run being deleted or overwritten.
- **Clashes:** Class, file and method: none in code. `RunRetry` stands in 2 ticket files, as the earlier draft's `RunRetry.build` and `RunRetry.decide`. It is also the stem of the draft's `RunRetryPolicy`, which would be its policy.
- **The second reader, holds in part:**

In place (retry-message.use-case.ts:55-58) it reads well: `const queued = yield* Effect.fromResult(RunRetry.createQueuedRun(chat))`, then the limits, then `runs.insert(queued)`. It says a new Run comes out, and in which status. No class, file or method of that name exists in code. It passes the brief's constraint, since the method is not the class's verb.

The doubt is the owner's part 389. lab.md records it as 'none is named for the act of its use case', and he called `ChatAsk` itself a bad name, not only `ChatAsk.ask`. `RunRetry` is the same form: a model plus the act of `RetryMessageUseCase.retry`. The table answers only the method half of that objection. In its favour, Retry is a glossary noun that means the new Run itself ('A new Run of the message a failed Run answered'), but Ask is a glossary entry too. He should be asked this openly; it is missing from openForOwner.

Two smaller points. The class does not say that only a failed newest Run qualifies; the `yield*` alone shows a refusal. And if the first Run's factory function is also called `createQueuedRun`, `RunFactory.createQueuedRun(message)` and `RunRetry.createQueuedRun(chat)` differ only by class, so the factory's two functions need distinct names.

I have no better name. `ReplyRetry` retries the wrong thing by the glossary (a Reply is 'Never the Run'), `replaceFailedRun` was read as deleting the failed Run, and `FailedRunRetry` can be heard as 'a retry that failed'.

  Instead: RunRetry.createQueuedRun (kept, once the owner accepts a class that carries the word retry)

### run-start: `RunPickup.startOrAbandonRun`

- **File:** `application/core/chat/domain/run/run-pickup.ts`
- **Call:** `const outcome = yield* Effect.fromResult(RunPickup.startOrAbandonRun(newest))`
- **Said aloud:** At the Run's pickup, start it or abandon it, or refuse when it is no longer active.
- **Blind readings:** Best of this unit's candidates (sureness 4 and 4). Developer: 'On pickup by a worker, moves the newest Run to started or gives it up', answers 'A started Run or an abandoned (probably failed) Run', can refuse: yes. Product: 'When a worker picks up the newest Run, decides whether to start it or give it up', can refuse: yes. Misleads: may suggest taking the Run from the queue or launching work; 'abandon is no Run status'.
- **Why:** Pickup names the moment a worker takes the Run and is not the method's verb, so it avoids `RunStart.start`. The method names both outcomes the caller then matches, `Started` and `Abandoned` (`withRun`, reply-to-message.use-case.ts). Costs: a settled Run being refused shows only in the `yield*`, and abandoned means the Run is stored as failed, which the glossary entry should say. If the draft keeps `RunFactory.startOrAbandon`, that function should go, since choosing between the two moves into this unit.
- **Runners-up:** RunPickup.startOrAbandon: the same idea at 3 and 4, without the model the pattern asks for. AssistantReply.startRun: 2 and 2, both readers said it hides the other outcome.
- **Clashes:** Class, file and method: none in code or tickets, and the word 'pickup' has no hit in application, apps, kernel, packages, runtime, docs/knowledge or .claude. `startOrAbandon` stands in 16 ticket files as the drafted factory function.
- **The second reader, holds in part:**

In place (reply-to-message.use-case.ts:75-82) the method matches what the caller does next: it matches `Started` and `Abandoned`. 'Abandon' is already the tree's word for this (run-factory.ts:22; run-factory.test.ts:58 'abandons a Run found started'; the use case's comment at :67-68). `pickup` has no hit outside docs/tickets.

What does not hold yet:

(1) It is the name closest to the owner's part 388 complaint ('you expect that some action is performed'). Both readers noted it may suggest launching the work, at sureness 4 and 4. Nothing is started or stored at this call. The variable `outcome` and `fromResult` soften this but do not remove it.

(2) The refusal is hidden. 'Start or abandon' sounds as if it covers every case, so a reader cannot say why it would also refuse. A developer said so of the same method under another class (c22: 'what makes it refuse beyond abandoning is unclear'). The doc comment must say that a completed or failed Run is `RunNotFoundError`.

(3) The answer's type is `RunStartOutcome` (run-factory.ts:21). With the class renamed, one moment has two words, start and pickup. Rename it `RunPickupOutcome` with the class.

(4) The proposed glossary entry states something false: 'one left started by a stopped worker is abandoned'. docs/knowledge/roadmap.md, the 2026-11-21 entry on the reply's start, says the code cannot tell a dead worker's Run from a live one's and fails every Run it finds started. Write 'one found already started is abandoned: it is stored as failed'.

I looked for a truer verb. `startOrFailRun` uses the status's word but reads as 'start, else raise an error', which is worse.

  Instead: RunPickup.startOrAbandonRun (kept, with RunPickupOutcome as its answer and the corrected glossary entry)

### context-cut: `ChatContextCutter.cutIfDue`

- **File:** `application/core/chat/domain/chat-context/chat-context-cutter.ts`
- **Call:** `const cut = ChatContextCutter.cutIfDue(messages, { context, tokensLimit, usage })`
- **Said aloud:** Cut the chat's context, if a cut is due.
- **Blind readings:** Best of this unit's candidates (sureness 5 and 5). Developer: 'Cuts the context if the tokens used pass the share of the limit, else does nothing', answers 'An Option of the cut: messages to summarise and those that remain', can refuse: no. Product: 'splits the messages into those to summarise and those to keep', answers 'The cut, or nothing when none is due'. Misleads: 'Little; cut could suggest messages are deleted from the history'.
- **Why:** The class is the owner's own pick and the glossary already describes it. Only the method changes: today's `cut` hides that there may be no cut, and 'only the variable due hints that there may be none' (developer, on the present name). 'Due' is the glossary's word ('whether a cut is due'). Cost: the class is a doer noun and shares its word with the method, so it stays the one exception to the pattern. The glossary describes this class, which may have helped both readers.
- **Runners-up:** ChatContextCompaction.splitMessages: 4 and 4 and fits the pattern, but both readers thought the summary is written there, and it reverses the owner's pick. ChatContextOverflow.cutMessages: 3 and 3, sounds like an error although a cut is due before the limit is reached.
- **Clashes:** The class and file are this unit itself (chat-context-cutter.ts, its test, and its caller in reply-to-message.use-case.ts). `cutIfDue`: none in code or tickets. The pattern line `<Model>Cutter.cut` in application/CLAUDE.md would change.
- **The second reader, holds:**

In place (reply-to-message.use-case.ts:109-116) `cutIfDue` tells the caller why an Option comes back, which `cut` hides. Both readers were at sureness 5. It uses the glossary's own words ('whether a cut is due') and pairs with the fourth draft's `ChatContextPolicy.isCutDue`. `cutIfDue` has no hit in code. It refuses nothing, and a plain call shows that.

Three corrections to the table's reasoning, none of which refutes the name:

(1) 'The owner's own pick' is too strong. In request.md, part 93, he answered 'ok' to the session's proposal of `ChatContextCutter.cut`. That ok covered the method too, and part 96 (also 'ok') repeats 'whose one entry is `cut`'. So renaming the method changes something he accepted and must be put to him; openForOwner does not list it.

(2) The class is a doer noun sharing its verb with the method, the form he later refused for the ask. It stands only because he accepted it.

(3) If the result is named `cut`, the lambda `Option.map(due, (cut) => ...)` at :115 shadows it. Keep `due`, or rename one of the two.

The glossary describes this class, so the readers' 5 and 5 is partly recall; one reader said so of `cut` (c10).

  Instead: none

### reply-end: `MessageReply.createAssistantMessage`

- **File:** `application/core/chat/domain/message/message-reply.ts`
- **Call:** `const message = MessageReply.createAssistantMessage(started, { text: answered.text, usage: answered.usage })`
- **Said aloud:** For the reply to the message, create the assistant's message from the started Run, its text and its usage.
- **Blind readings:** Sureness 4 and 4, with the mildest misreadings of the names that answer a message. Developer: 'Builds the assistant's message that replies to the Run's user message', answers 'The assistant's message, unsaved', can refuse: no; misleads: 'Little; may read as asking the assistant, though the text is passed in'. Product: 'Makes the assistant's message that replies to the user's message', can refuse: no; misleads: 'May read as storing or sending the message'.
- **Why:** Use this name only if the fifth draft brings back one call that makes the assistant's message together with its completed Run. The unit applies no rule and refuses nothing, so two factory calls in the use case, as the fourth draft draws them, need no unit, and I recommend that. If the call returns, the class and file already exist, Message plus Reply fits the pattern, and it pairs with `MessageAdmission.createUserMessage`. Cost: the call does not say that the Run is completed; that shows only in the model, whose `run` is a `CompletedRun`.
- **Runners-up:** RunSettlement.completeRun: 4 and 5, but it answers the Run alone, adds nothing over `RunFactory.complete`, and 'settlement' was heard as payment. ReplyArrival.createAssistantMessage: 4 and 4, but both readers heard an event being handled.
- **Clashes:** The class and file are this unit's own today (message-reply.ts:8, its test, and reply-to-message.use-case.ts:139 and :141). The method: none in code or tickets.
- **The second reader, refuted:**

The name hides the unit's only reason to exist. The one thing it adds over a factory is that the Run is completed together with the message, and neither the class nor the method says so. A reader noted this for the same shape (c11: 'does not say whether the Run is completed too').

In place it is worse: today's caller uses only the completed Run (`replied.run`, reply-to-message.use-case.ts:141-143) and never the joined message. So `const message = MessageReply.createAssistantMessage(...)` names the half the caller already has. It would also stand beside `MessageFactory.createAssistantMessage` with the same method name, no check and no refusal to tell them apart.

It also fails the owner's definition of the kind: it applies no policy. Answer 7 of part 341 ('ok.') already dropped it: '`completeReply` goes and the use case calls `RunFactory.complete`'. The table itself recommends no unit; I would make that the answer and take the name off the list, so he is not asked to choose a name for a unit nobody proposes to build.

If one call does come back, its name must mention the Run's completion. No tested name does that for a joined answer: `RunSettlement.completeRun` read well (4 and 5), but it answers the Run alone.

  Instead: No unit: MessageFactory.createAssistantMessage, then the Run factory's completing function (RunFactory.complete today)

### usage-price: `LlmUsagePricing.createLlmUsage`

- **File:** `application/supporting/usage/domain/llm-usage/llm-usage-pricing.ts`
- **Call:** `const usage = LlmUsagePricing.createLlmUsage({ ...billed, periodStartedAt: period.startedAt }, price)`
- **Said aloud:** At pricing, create the LLM usage of this billed request at this price.
- **Blind readings:** Top score, shared with LlmRequestPricing (sureness 5 and 5). Both readers saw the call with plain `request, price` arguments. Developer: 'Builds the usage record of one request with its cost at the given price', answers 'The LlmUsage record, unsaved', can refuse: no. Product: 'Makes the usage record of one language model request, with its cost at the given price', can refuse: no. Misleads: 'Little; create could suggest a stored row'.
- **Why:** The class already fits the pattern and says that the pricing, the one rule inside, happens here. Only the empty verb `build` goes, and the method names the model that is stored next. Cost: 'LLM usage' is said twice, and written inside `usages.create(...)` the word create would stand twice, so the value should get its own line first. It applies no policy and refuses nothing, so by the owner's definition it could also be read as a pure factory.
- **Runners-up:** LlmRequestPricing.createLlmUsage: also 5 and 5 and without the repetition, but the class drops the model that comes out and its file no longer opens with its folder's model. LlmUsageFactory.createLlmUsage: 5 and 4, but both readers said it hides that a cost is calculated.
- **Clashes:** The class and file are this unit's own today (llm-usage-pricing.ts:36, its test, user-llm-usage-meter.service.ts:78, docs/knowledge/ai.md:136). The method: none in code or tickets.
- **The second reader, holds in part:**

The class holds. It is today's name (llm-usage-pricing.ts:36), it says the pricing happens here, it opens with the model that comes out, and both readers were at 5 with the method. `LlmRequestPricing` gains nothing worth a rename, and `LlmUsageFactory` hides the cost calculation. Answer 7 of part 341, to which he said 'ok.', already counts `LlmUsagePricing` as a composing unit although it refuses nothing, so the 'is it a factory?' doubt is settled for now.

The method is the doubtful half. In this module `create` is the verb of the Stores and it writes: `LlmUsageStore.create` (llm-usage-store.service.ts:39), `LlmPriceStore.create`, and `UserStore.create` in user. The only caller is `usages.create(LlmUsagePricing.build(...))` (user-llm-usage-meter.service.ts:77-79), so the pick puts a `create` that stores around a `create` that does not, both about one LlmUsage. This call has no `fromResult` to show it is pure, and both readers noted that 'create' may read as stored. Moving the value to its own line helps but does not remove the pun.

The owner's `create...` for a new record (parts 383 and 388) outweighs this, so I would keep the method, on two conditions: the value gets its own line (`const usage = ...`, then `usages.create(usage)`), and the rule line on `create` is edited in the same change. The pun ends for good only when usage's Stores become repositories with `insert`, as chat has.

`priceRequest` avoids the pun, but both readers expected only an amount of money back.

  Instead: LlmUsagePricing.createLlmUsage (kept, on its own line before the store's write)

### Put to the owner by the picker

1. The word for the check on a new user message: `MessageAdmission` or `MessageIntake`. Either is a new glossary word. Admission was read better (4 and 5 against 4 and 4) and says the message can be refused, but it can be confused with the limits checked on the next line. Intake is more neutral and does not say it can refuse. Recommendation: `MessageAdmission`, with the entry "Admission: the chat's own rule that lets a user's message in, no active Run; not the user's limits". Take it?

2. The new glossary word Pickup, for `RunPickup.startOrAbandonRun`: "Pickup: the moment a worker takes a user message's newest Run to answer it; a queued Run is started, one left started by a stopped worker is abandoned, which stores it as failed". Without a new word the choices tested were weaker. Recommendation: add it. Take it?

3. `LlmUsagePricing` or `LlmRequestPricing`, both with `createLlmUsage` and both read at 5 and 5. The first keeps today's class and file and opens with the model that comes out. The second says more exactly what is priced and does not repeat 'usage'. Recommendation: keep `LlmUsagePricing`. Take it?

### The second reader on the pattern

Holds in part. `<Model><Moment>` with `create<Model>` works for units that make a new record, and I would keep it for those. It is weaker in four places.

1. Units that move a record. The pattern says the class's noun never repeats the method's verb, but for a move the natural noun is that verb. The next unit of the kind, say a user cancelling a Run (my own example, on no list I read), would be `RunCancellation.cancelRun`, which the pattern forbids. The author must then invent a second word for one act, as Pickup was invented for start. Loosen it: the noun may not be the use case's own verb with the same method verb, and a new noun enters the glossary first.

2. The class can be mistaken for a value. `RunRetry` and `RunPickup` look like `RunUsage` and `RunFailure` (run.model.ts), which are data, and like the value group `LlmUsageCost`. Only the method's verb tells them apart, so the method must always start with a verb and name its model.

3. 'A refusal shows as `yield* Effect.fromResult(...)`' is true, but it comes from the call's wrapper, not from the name. Of the three units that refuse, only `MessageAdmission` hints at a refusal by itself. The others need it in their doc comment.

4. It covers fewer units than the table suggests. Of six, `ChatContextCutter` is a declared exception and `reply-end` should not exist, so the pattern rests on four.

The cost list should also name:
- docs/knowledge/glossary.md, entry 'Domain service', which gives `<FirstModel><Operation>` with `ChatAsk` and `ChatRetry` as its examples;
- the file moves: `chat-ask.ts` and `chat-retry.ts` leave `domain/chat/` for `domain/message/` and `domain/run/`;
- the same-name pairs to clear: `createMessage` in the ask use case, `RunStartOutcome`, and `LlmUsageStore.create`.

Two questions are missing from openForOwner: whether a class may still carry the use case's word (`RunRetry`) after his part 389, and the change of `cut` to `cutIfDue`, since he accepted `cut` in parts 93 and 96.

How I checked: I read the four callers, the units' code, names.md, the glossary, application/CLAUDE.md, the lab's notes on parts 341, 383 and 388 to 391, and request.md parts 93 and 96, and searched tracked files with `git grep`. I ran no test, compiled nothing and wrote no file. The fifth draft was not available to me, so what depends on its factory names is unverified.

Not judged: none.

## The units as mapped

### chat-user-message

- **module:** application/core/chat (domain/chat/)
- **level:** one-record: a chat, given with its newest Run. With whole models it may also make that message's queued Run, which touches three models under the one chat.
- **nowNamed:** HEAD: no single unit. Class `ChatAsk` (application/core/chat/domain/chat/chat-ask.ts:14) has `ensureAllowed` (:19), the check, and `buildMessageFields` (:42), the making; the use case calls them apart. Fourth draft: `ChatAsk.ask` in the same file, drawn body at research/l11/domain-acts-shape-v4.diff:1052-1079 (drafted lines 10-18). `isNew` (HEAD :39; draft :24) stays on the same class in both and is a plain yes/no, not a combining static.
- **takes:** HEAD: `ensureAllowed(chat: Pick<Chat,'id'|'run'|'userId'>)`, then `buildMessageFields(chat: AskableChat, text: string)`. Draft: `(chat: Pick<Chat,'id'|'run'|'userId'>, text: string)`. Business input: the chat the user asks in, and the text. After the later decision for whole models, a new record's id and times also have to come in; lab.md:7403 region says this is still open (use case hands them to a pure factory as the pick, or the factory is an effect).
- **checks:** One rule: the chat has no active Run (its newest Run is not `queued` or `started`; no Run at all passes). Draft: `ChatAskPolicy.ensureNoActiveRun(chat)` (diff:1010-1029). Refusal: `RunActiveError { id }` naming the active Run, HTTP 409 (run.model.ts:57). It does NOT check the user's spend, the global budget or the number of active Runs: those are `RunLimiter.ensureWithinLimits`, called by the use case right after it.
- **makes:** HEAD: `AskableChat`, then the plain fields `MessageFields<'user'>`. Draft: calls `MessageFactory.draftUserMessage(chat, text)` and answers `UserMessageDraft`. Since then drafts are gone (part 383): it answers a whole model. lab.md (part 388 note) reads that as a `UserMessage`. The model `UserMessage` requires its `run` on construction (message.model.ts:37-42), and `AskedMessage` (message.model.ts:59) is the user's message with its queued Run. So whether this unit also calls the Run's `create…` factory and answers message plus queued Run is for the fifth draft; the workflow brief describes it as 'makes the user's message with its queued Run'. In HEAD and in the fourth draft the Run is made separately in the use case, by `RunFactory.queue(stored)`.
- **businessMeaning:** The user asks in one of their chats. While the chat has an active Run the ask is refused; otherwise the user's message for that chat, belonging to the chat's owner, is made, ready to be stored with a queued Run that the assistant's reply will come from.
- **callers:** One production caller, `AskMessageUseCase.ask`, application/core/chat/use-cases/ask-message.use-case.ts:
```
74  const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
75  const askable = yield* Effect.fromResult(ChatAsk.ensureAllowed(chat))
76  yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
77  const message = yield* createMessage(askable, text)
```
and inside `createMessage`, one transaction (:58-62):
```
59  const stored = yield* messages.insert(ChatAsk.buildMessageFields(askable, text))
60  const run = yield* runs.insert(RunFactory.queue(stored))
61  return new AskedMessage({ ...stored, run })
```
Just before: the chat is read with its newest Run. Just after: the user's limits are checked, then the message and its queued Run are stored, then the event `UserMessageCreated` is sent (:84), then `if (!ChatAsk.isNew(askable)) return userMessage` (:94) and, for a new chat, `ChatInitialized` is sent (:97-99).
Fourth draft, same place (diff:1608-1613):
```
const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
const draft = yield* Effect.fromResult(ChatAsk.ask(chat, text))
yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
const message = yield* createMessage(draft)
```
Important for a name: at this call nothing is stored or sent and the limits are not yet checked. A name saying the message is stored, sent or accepted for good would be false. The use case is called from controllers/user-chat-controller.ts:159 (`asks.ask({ id, userId }, text)`).
- **neighbours:** In domain/chat/ at HEAD: `chat-retry.ts` (`ChatRetry`), `chat.model.ts` (`Chat`, `ChatTitle`, `ChatNotFoundError`), `chat.util.ts` (`ChatId`). Added by the draft: `chat-ask-policy.ts` (`ChatAskPolicy.ensureNoActiveRun`). In domain/message/: draft's `message-factory.ts` (`MessageFactory`), HEAD's `message-reply.ts` (`MessageReply`), `message.model.ts` (`UserMessage`, `AssistantMessage`, `AskedMessage`). At the call site beside it: `RunLimiter.ensureWithinLimits`, `RunFactory`, `AskMessageUseCase.ask`, and the local `createMessage`.
- **refusedNames:** `ChatAggregate` (.ask, .createUserMessage): refused by the owner, parts 15, 337, 389 ('semantic meaning is zero'). `MessageAsk.build` / `.decide`: 'wrong, it outof line' (part 143), 'hard to understand from namings what it does and why' (part 146). `ChatAsk.composeMessage`: 'why compose Message? I don't undersnat this naming' (part 151). `accept`: 'accept verify and return fields yes? So it should reflect action' (part 152). `ChatAsk.ensureAllowed` + `buildMessageFields`: taken in part 154, later objected to because `ensure` hands back fields under the unclear type `AskableChat`. `ChatAsk.ask`: refused in parts 388-389 (you expect an action, it only checks and hands back fields). Reader of names alone: class `ChatAsker` low ('it could be the user'), though its call `.ask` was read correctly, refusal included; `ChatPreparer` and `ChatReply` class names found unclear, 'nobody says preparer'. The second reader refuted `ChatAsk.isFirst` for `isNew`: the argument is a chat, and the glossary says a chat no ask has reached is new. `ChatAsking` was raised only as a warning: it sounds like `ChatAsk`. The `require…` names (`requireSettledChat`) of an earlier proposal name today's condition and not the act, and turn false with a second condition (names-review.md:267, :396).

### run-retry

- **module:** application/core/chat (domain/chat/)
- **level:** one-record: a chat, given with its newest Run. It creates a new Run; it does not change the failed one.
- **nowNamed:** HEAD: no single unit. Class `ChatRetry` (application/core/chat/domain/chat/chat-retry.ts:12) has `ensureAllowed` (:14), the check, and `buildRunFields` (:29), the making. Fourth draft: `ChatRetry.retry` in the same file (diff:1112-1146; drafted line 14).
- **takes:** HEAD: `ensureAllowed(chat: Pick<Chat,'run'>)`, then `buildRunFields(failed: FailedRun)`. Draft: `(chat: Pick<Chat,'run'>)`. The caller hands in the chat and not a Run, so no older Run can be passed. A new record's id and times: open, as for the user's message.
- **checks:** One rule: only the chat's newest Run, and only once it is `failed`, is retried. Draft: `RunRetryPolicy.isRetryable(run)`, true for `failed` alone (diff:1380-1384); the unit raises the refusal itself. Refusal: `RunNotRetryableError` (no fields, HTTP 409, run.model.ts:63), for a chat with no Run and for a newest Run that is queued, started or completed. The limits are checked by the use case after it.
- **makes:** HEAD: the narrowed `FailedRun`, then the plain fields `RunFields<'queued'>` (chatId, userId, userMessageId, status queued). Draft: calls `RunFactory.retry(failed)` and answers `QueuedRunDraft`. By the later decisions: a whole `QueuedRun`, from a Run factory function named `create…` and not a bare `retry` (part 388). The new Run answers the same user message as the failed one; no new message is made.
- **businessMeaning:** The user retries a chat whose last reply failed. If the chat's newest Run is failed, a new queued Run of the same user message is made, so the assistant tries again to answer it; in any other state the retry is refused.
- **callers:** One production caller, `RetryMessageUseCase.retry`, application/core/chat/use-cases/retry-message.use-case.ts:
```
55  const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
56  const failed = yield* Effect.fromResult(ChatRetry.ensureAllowed(chat))
57  yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
58  const queued = yield* runs.insert(ChatRetry.buildRunFields(failed))
60  const event = new MessageRetried({ ...Struct.pick(queued, ['chatId', 'userId']), messageId: queued.userMessageId })
```
Just before: the chat is read with its newest Run. Just after: the limits, then the new Run is stored, then `MessageRetried` is sent (:68); if the queue refuses it, the new Run is failed with `RunFactory.fail` (:70-75). The use case answers the Run.
Fourth draft (diff:1679-1684):
```
const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
const draft = yield* Effect.fromResult(ChatRetry.retry(chat))
yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
const queued = yield* runs.insert(draft)
```
The use case is called from controllers/user-chat-controller.ts:166 (`retries.retry({ id, userId })`).
- **neighbours:** In domain/chat/: `ChatAsk`, `Chat`, draft's `ChatAskPolicy`. In domain/run/ at HEAD: `run-factory.ts` (`RunFactory`: queue, start, complete, fail, buildStartOutcome), `run-policy.ts` (`RunPolicy.ensureActive`), `run.model.ts`; draft: `run-retry-policy.ts` (`RunRetryPolicy`), `run-start-policy.ts`, `run-start.ts`. At the call site: `RunLimiter`, `RunFactory.fail`, `RetryMessageUseCase.retry`.
- **refusedNames:** `ChatAggregate.retry`: Aggregate refused. `RunRetry.build` / `RunRetry.decide` (lab.md:264; parts 16, 50): superseded, no recorded objection to the class name itself that I found, but the class says the act. `ChatRetry.ensureAllowed` + `buildRunFields`: taken in part 156, taken back with the ask's. `ChatRetry.retry`: taken back by part 388, named for the act of its use case. Reader of names alone: `ChatRetrier` low, 'not a business word', and 'retrier' is hard to say; `ChatRetrier.retry` was read correctly, but the reader would rather say 'retry the reply'; `ChatReply.retry` read high as a call, though the class `ChatReply` was found unclear; `ChatPreparer` unclear. A bare `RunFactory.retry` is refused for the factory (part 388). A caution from the second reader: 'retry policy' is also what Effect and SQS call repeat counts and delays; the word Run tells them apart. The glossary reserves retry for the user's new Run and bans rerun, resend, regenerate.

### run-start

- **module:** application/core/chat (domain/run/)
- **level:** one-record: a Run (the user message's newest one)
- **nowNamed:** HEAD: no single unit; the use case combines two statics in `withRun`: `RunPolicy.ensureActive` (application/core/chat/domain/run/run-policy.ts:8) and `RunFactory.buildStartOutcome` (application/core/chat/domain/run/run-factory.ts:56). Fourth draft: `RunStart.start`, new file domain/run/run-start.ts (diff:1398-1419; drafted lines 9 and 11).
- **takes:** `newest: Run`, the newest Run of the user message being answered, any of the four statuses.
- **checks:** One rule that refuses: the Run is still active (`queued` or `started`). Draft: `RunStartPolicy.isActive(run)` (diff:1393-1397); the unit raises the refusal. Refusal: `RunNotFoundError { where: { userMessageId } }`, HTTP 404 on the class, text 'no active Run for message …' (run.model.ts:28-48), for a completed or failed Run. Not a refusal but an outcome: a Run found already `started` was left by a worker that stopped, so the answer is Abandoned, carrying `RunStartedError { id }`, which the caller stores and then fails with.
- **makes:** Answers `RunStartOutcome` (run-factory.ts:21), a tagged union: `Started { from: QueuedRun, to: StartedRun }` or `Abandoned { error: RunStartedError, from: StartedRun, to: FailedRun }`. `from` is the Run as read, whose id and status guard the write; `to` is the Run to write. Factories behind it: `RunFactory.start(queued)` for the first, `RunFactory.fail(started, Cause.fail(error))` for the second. The draft puts the two behind `RunFactory.startOrAbandon(active)`. With factories pure and single-purpose, choosing between start and abandon can sit in this unit; that is a design point, not settled in what I read.
- **businessMeaning:** A worker takes up the reply to a user's message. The message's queued Run is started; a Run found already started was left by a worker that stopped, so it is failed as abandoned; a Run already completed or failed leaves nothing to reply to and is refused.
- **callers:** One production caller, `ReplyToMessageUseCase.withRun` in the workers' reply, application/core/chat/use-cases/reply-to-message.use-case.ts:
```
71  const withRun = Effect.fn('ReplyToMessageUseCase.withRun')(function* <A, E, R>(
72    newest: Run,
73    work: (started: StartedRun) => Effect.Effect<A, E, R>,
75  const active = yield* Effect.fromResult(RunPolicy.ensureActive(newest))
76  const started = yield* Match.valueTags(RunFactory.buildStartOutcome(active), {
77    Abandoned: ({ error, from, to }) =>
78      runs.update(to, { id: from.id, status: [from.status] }).pipe(Effect.andThen(Effect.fail(error))),
81    Started: ({ from, to }) => runs.update(to, { id: from.id, status: [from.status] }),
82  })
84  return yield* work(started).pipe(Effect.onError((cause) => runs.update(RunFactory.fail(started, cause), …)))
```
Just before: the user message is read with its newest Run (:153-158) and `userMessage.run` is passed (:159). Just after: the outcome's `to` is written; Abandoned fails the reply, Started goes on to ask the assistant for the reply (:160).
Fourth draft (diff:1649-1650):
```
const outcome = yield* Effect.fromResult(RunStart.start(newest))
const started = yield* Match.valueTags(outcome, {
```
The use case is reached from apps/queues/chat/reply-to-message.handler.ts:14, on `UserMessageCreated` or `MessageRetried`.
- **neighbours:** In domain/run/ at HEAD: `run-factory.ts` (`RunFactory`, `RunStartOutcome`), `run-policy.ts` (`RunPolicy`), `run.model.ts` (`Run`, `ActiveRun`, `QueuedRun`, `StartedRun`, `CompletedRun`, `FailedRun`, `RunStartedError`, `RunNotFoundError`), `run.util.ts` (`RunId`). Draft adds `RunStartPolicy.isActive` and `RunRetryPolicy.isRetryable`. In domain/message/: `MessageReply` at HEAD, `MessageFactory` in the draft. Names that sound near: `RunStartedError`, `StartedRun`, `RunStartOutcome`, `RunFactory.start`.
- **refusedNames:** `ChatAggregator.start`, `ChatAggregate.startReply`: Aggregate refused; `startReply` as a verb was read high (as `ChatPreparer.startReply`). `RunStart.build`, `RunStart.decide`: the second accepted in part 50, split in part 212. `RunPolicy.ensureActive` + `buildStartOutcome` at HEAD; `buildStartOutcome` read low, 'nobody would say it'; `RunFactory.startOrAbandon` read high, 'a queued one is started, one already started is failed as abandoned'. `RunStart.start`: in this task's list of refused names (class and verb the same act); noted as close by ear to `RunStartedError`, `StartedRun` and `RunFactory.start`. `RunStarter` read medium; the call `RunStarter.start(newest)` read as 'a business sentence', with the abandoned case showing only in the outcome's type. `MessageReply.start` was one earlier proposal's form (names-review.md:104). `ChatReply.start` read high as a call, its class unclear. For the use case's own step, `withStartedRun` was renamed `withRun` at the owner's request (part 197, lab.md:7892).

### context-cut

- **module:** application/core/chat (domain/chat-context/)
- **level:** composing: a chat's messages (each with its Run), its stored context, a reply's usage and a limit
- **nowNamed:** HEAD: `ChatContextCutter.cut`, application/core/chat/domain/chat-context/chat-context-cutter.ts:74 (class) and :81 (static). Fourth draft: the same names; only the answer's field `summarised` becomes `toSummarise` and the policy's names change (diff:927-970).
- **takes:** `(messages: ReadonlyArray<Message>, { context: Option<ChatContext>, tokensLimit: number, usage: ContextUsage })`. `messages` are the chat's messages from where its context starts; `usage` is the prompt and output tokens of the reply just received. The earlier table proposed one named value for the first two, `cut(stored: StoredChatContext, { tokensLimit, usage })`; the draft did not take it.
- **checks:** `ChatContextPolicy.isOverLimit(usage, { tokensLimit })` (chat-context-policy.ts:27; draft `isCutDue`): the context is past 0.8 of the tokens limit. It refuses nothing: when no cut is due, or the context has no message, it answers none. Also uses `ChatContextPolicy.buildUsageTokensSize` (draft `buildSize`) for the size, and its own share, 0.3 of the limit, for what remains.
- **makes:** Answers `Option<ChatContextCut>` (:10): `remain`, the messages that stay, the first being the context's new head; `summarised` (draft `toSummarise`), the messages to be summarised, opened by the previous summary. It calls no factory of a stored record; it calls `ChatContextBuilder.build(context, dropped)` (chat-context-builder.ts:17) for the second list. The new `ChatContext` itself is made later, by `ChatContextFactory.compact(remain, compacted)` in `ChatContextSummariser`, once the language model has written the summary.
- **businessMeaning:** After a reply, when what the chat sends the language model has grown past its share of the tokens limit, the context is cut: it says which earlier messages are to be summarised and which messages the next replies still send. Nothing is deleted; the chat's history stays whole.
- **callers:** One production caller, `answer` in `ReplyToMessageUseCase`, application/core/chat/use-cases/reply-to-message.use-case.ts:
```
100  const current = yield* contexts.read({ id: userMessage.chatId, userId: userMessage.userId })
101  const answered = yield* assistant.reply(ChatContextBuilder.build(current.context, current.messages)).pipe(meter.billTo({ … }))
109  const due = ChatContextCutter.cut(current.messages, {
110    context: current.context,
111    tokensLimit: chatContextTokensLimit,
112    usage: answered.usage,
113  })
114  const context = yield* Effect.transposeOption(
115    Option.map(due, (cut) => summariser.summarise(userMessage.userId, cut)),
116  )
117  return { answered, context }
```
Just before: the assistant has replied and its usage is known. Just after: if a cut is due, `ChatContextSummariser.summarise` asks the language model for a summary of the cut's messages and answers the new `ChatContext`, which `completeRun` stores on the chat (:130-137). The local name at the call is `due`. The call is the same in the fourth draft.
- **neighbours:** In domain/chat-context/: `chat-context-policy.ts` (`ChatContextPolicy`, `ContextUsage`, `maxContextTokens`), `chat-context-builder.ts` (`ChatContextBuilder.build`, what is sent), `chat-context-factory.ts` (`ChatContextFactory.compact`), `chat-context.model.ts` (`ChatContext`). In services/, doer nouns from the project's role list: `chat-context-reader.ts` (`ChatContextReader.read`, `StoredChatContext`), `chat-context-summariser.ts` (`ChatContextSummariser.summarise`).
- **refusedNames:** None refused: `ChatContextCutter` and `cut` are the owner's own pick (part 93), kept by every proposal and by the fourth draft, and `application/CLAUDE.md:67` names `<Model>Cutter.cut` as the pattern. It does repeat class and verb, the form he later refused for the ask, and its -er noun can be taken for a unit of services/. Reader of names alone: class medium ('splits the messages into those to summarise and those to keep', correct); `cut` high when given one named stored context, medium with the loose pair; `ChatContextCut` medium, 'one syllable away from Cutter'. `summarised` was replaced by `toSummarise`, since nothing is summarised yet. The glossary bans history, window and prompt for this word.

### reply-end

- **module:** application/core/chat (domain/message/)
- **level:** one-record by its records (the assistant's message with the Run that wrote it); it joins two models. Borderline: it applies no policy and can refuse nothing.
- **nowNamed:** HEAD: `MessageReply.complete`, application/core/chat/domain/message/message-reply.ts:8 (class) and :20 (static); beside it `buildMessageFields` (:10), a pure making. Fourth draft: the class is deleted (diff:1193-1229); the use case calls `MessageFactory.draftAssistantMessage` and `RunFactory.complete` itself. Name it only if the fifth draft brings back one call for the end of a reply.
- **takes:** `(started: StartedRun, reply: { message: Omit<AssistantMessage,'run'>, usage: RunUsage })`: the started Run, the assistant's message as stored, and what the reply cost.
- **checks:** None. No policy and no refusal. The type alone holds that the Run is started.
- **makes:** HEAD: calls `RunFactory.complete(started, { assistantMessageId, usage })` and answers an `AssistantMessage` holding its `CompletedRun`. With whole models and ids handed in from outside, one call could make both the assistant's message and the completed Run from the started Run, the text and the usage; that is my reading of the later decisions, drawn nowhere I read.
- **businessMeaning:** The assistant has replied: its message is written in the chat and the Run that wrote it is completed, naming that message and what the reply cost.
- **callers:** One production caller, `completeRun` in application/core/chat/use-cases/reply-to-message.use-case.ts, one transaction:
```
130  yield* Effect.transposeOption(Option.map(context, (next) => chats.update({ context: Option.some(next) }, …)))
138  const message = yield* messages.insert(MessageReply.buildMessageFields(started, answered.text))
141  const replied = MessageReply.complete(started, { message, usage: answered.usage })
143  yield* runs.update(replied.run, { id: started.id, status: [started.status] })
```
Just before: a cut context is stored, then the assistant's message. Just after: only `replied.run`, the completed Run, is read and written; the joined message is not used.
Fourth draft (diff:1657-1668):
```
const message = yield* messages.insert(MessageFactory.draftAssistantMessage(started, answered.text))
const completed = RunFactory.complete(started, { assistantMessageId: message.id, usage: answered.usage })
yield* runs.update(completed, { id: started.id, status: [started.status] })
```
- **neighbours:** In domain/message/: `message.model.ts` (`UserMessage`, `AssistantMessage`, `AskedMessage`, `ContextMessage`), `message.util.ts` (`MessageId`, `MessageText`); draft adds `message-factory.ts` (`MessageFactory`). In domain/run/: `RunFactory.complete`, `RunFactory.fail`.
- **refusedNames:** `ChatAggregate.completeReply`: Aggregate refused. `MessageReply.complete` was accepted earlier (parts 50, 166-167; `L2.62`) and dropped by the fourth draft as an act nothing refuses. `ReplyCompletion.complete` was read correctly by the reader of names alone ('answers the assistant's message with its completed Run'); `ChatReply.complete` was another runner-up. The glossary bans response and completion as words for a reply.

### usage-price

- **module:** application/supporting/usage (domain/llm-usage/)
- **level:** composing: a billed request and its model's token prices
- **nowNamed:** HEAD: `LlmUsagePricing.build`, application/supporting/usage/domain/llm-usage/llm-usage-pricing.ts:36 (class) and :37 (static). The chat's fourth draft leaves usage alone and lists it as open work for L4. L4's newest draft (research/l4/usage-shape-v10-no-history.diff:3541-3559) keeps `LlmUsagePricing.build` and answers `LlmUsageFields`.
- **takes:** `(request: LlmBilledRequest, price: LlmTokenPrices)`. `LlmBilledRequest` (:12) is a tagged union: `Answered` (user, period start, purpose, model, outcome, four token counts) or `Unanswered` (user, period start, purpose, model, bytes sent, maxTokens). `LlmTokenPrices` are the four prices of a token in billionths of a dollar.
- **checks:** None. It applies no policy and refuses nothing; the meter never refuses a request past the limit (user-llm-usage-meter.service.ts:16-22). The one rule inside is how to price: an answered request by its tokens, an unanswered one by an estimate from what it sent, marked `costEstimated`, outcome `timeout`, tokens zero.
- **makes:** HEAD: plain fields, `typeof LlmUsage.jsonCreate.Type`; by the later decision a whole `LlmUsage`. Calls the pure calculations `LlmUsageCost.build(answered, price)` and `LlmUsageCost.buildEstimated(unanswered, price)` (llm-usage-cost.ts:8 and :24). It calls no `…Factory`; usage has none today. By its form it could equally be read as a factory of `LlmUsage`, which the second reader pointed out.
- **businessMeaning:** One request sent to a language model on behalf of a user is priced at its model's price and becomes a usage billed to that user in their current period. A request that got no answer is priced by an estimate, as the provider bills it all the same.
- **callers:** One production caller, `record` in `UserLlmUsageMeter`, application/supporting/usage/services/facade/user-llm-usage-meter.service.ts:
```
66  const period = yield* periods.getCurrent(owner.userId)
67  const price = yield* prices.getOne({ model: billed.model }).pipe(
69    Effect.catchTag('LlmPriceNotFoundError', (error) => … Effect.as(llmPriceDefaults[billed.model]) …))
77  yield* usages.create(
78    LlmUsagePricing.build({ ...billed, periodStartedAt: period.startedAt }, price),
79  )
```
Just before: the request is decoded to a billed one (:37-64), the user's current period is found, and the model's price is read, or the code's default price is taken. Just after: the usage is stored; nothing else follows. The meter is what chat pipes on its calls to the assistant (`meter.billTo({ purpose, userId })`), at reply-to-message.use-case.ts:104, title-chat.use-case.ts:54 and chat-context-summariser.ts:40.
- **neighbours:** In domain/llm-usage/: `llm-usage-cost.ts` (`LlmUsageCost`), `llm-usage.model.ts` (`LlmUsage`, `LlmUsagePurpose`), `llm-usage.util.ts` (`LlmModel`, `Nanousd`). Other rule groups of the module: `LlmPricePolicy.diff`, `LlmUsageTotalsPolicy`, `LlmUsagePeriodState`, `LlmUsageGlobalBudgetTermState`, `UserLlmUsageState`. Services: `UserLlmUsageMeter`, `UserLlmUsageLimiter`, `LlmUsageGlobalBudgetLimiter`, `UserLlmUsageCalculator`, `LlmUsagePeriodCalculator`, `LlmPriceRefresher`.
- **refusedNames:** None refused by the owner that I found. The earlier table kept the class and moved `build` to `price`, 'Price this billed request at these prices'; the second reader held both and doubted only the level: the class refuses nothing, so by the factory's definition a second reader would write `LlmUsageFactory`. Runners-up: `LlmUsageFactory`, `priceRequest`, `bill` (already the meter's act, `billTo`), `build`. The reader of names alone never read usage's names, so how `LlmUsagePricing` reads is untested. Its -ing ending as a mark of a composing unit was judged a convention with one example. The glossary's words: usage, price, cost (a usage's), meter; banned: charge, billing record, spend for a usage, rate, tariff, billing for the meter.

### The mapper's notes

Answer: the domain has four units that truly fit the kind or are settled as one: the user's ask, the retry, the start of a Run, and the context cut. Two more are borderline: the end of a reply, which has no policy and is deleted in the fourth draft, and the pricing of a usage, which refuses nothing and is close to a factory. I found none in user, identity or the kernel. At HEAD the first three are not one unit each: a check and a making are called apart by the use case.

HOW IT WAS READ
- The tree at 3f8893e84f, working tree clean (`git status --short` empty). I read every non-test file of the chat's domain, use cases and services, and usage's domain and services except its two stores, its two settings and its client. I also read user's and identity's domain and services, and kernel/llm/llm-call.ts and llm-usage-meter.ts.
- Callers come from `git grep` over application, kernel, apps, scripts and packages without tests. Each unit has exactly one production caller.
- Line numbers inside files that exist only in the fourth draft ('drafted lines') are counted from the diff, not from a file. Nothing was compiled or run, and no scratch file was written.

POINTS THAT DECIDE A NAME
1. At the ask's and the retry's call nothing is stored or sent, and the user's limits are not yet checked: `limiter.ensureWithinLimits` is the next line. A name must not claim the message is stored, sent or finally accepted.
2. The ask's unit: HEAD and the fourth draft make the message only, and the use case makes the Run from the stored message (`RunFactory.queue(stored)`). `UserMessage` cannot be constructed without its `run`, so a whole model pulls the queued Run into this unit. Whether it answers `UserMessage` or `AskedMessage`, and where ids and times come from, is left to the fifth draft, which I did not find in the tree.
3. The start answers an outcome with two cases and also refuses. Most earlier names hid the Abandoned case.
4. The context cut refuses nothing; it answers none when no cut is due. Its name is the owner's own pick (part 93), so a rename there reopens his decision.
5. `ChatAsk.isNew` needs a home if the class `ChatAsk` is renamed. It asks whether a chat has been reached by any ask, and is called once, at ask-message.use-case.ts:94.

NOT UNITS OF THE KIND, AND WHY
- `RunFactory.buildStartOutcome` / `startOrAbandon`: a factory that picks between two factories, listed under run-start.
- `ChatContextBuilder.build`, `ChatContextFactory.compact`: pure, no policy.
- `RunLimiter.ensureWithinLimits` (application/core/chat/services/run-limiter.ts): combines the user's spend limit, the global budget and the count of active Runs, but it reads stored records and lives in services/, with the role Limiter. A pure unit giving one verdict over the chat, the spend, the budget and the active Runs does not exist; the earlier research named it only as the next possible composing case.
- Usage: `LlmPricePolicy.diff` (llm-price-policy.ts:17; `LlmPriceChanges.diff` in L4's newest draft) compares listed with stored prices and says what to create and update; it calls no policy or factory. `UserLlmUsageState.build` (user-llm-usage-state.ts:17) joins totals, period and limit into `UserLlmUsage`, a pure making. `LlmUsagePeriodState.buildCurrent` and `LlmUsageGlobalBudgetTermState.buildCurrent` are pure makings. `LlmUsageTotalsPolicy` holds policies that the limiter services call directly.
- User and identity: no policy and no factory. `UserStore.create` and `IdentityAuthenticator.recognise` are services that read or write; L6's draft turns the first into `RegisterUserUseCase`. The second reader noted that a new user with their credential spans two records and could be read as a composing unit if a pure one were drawn.
- Kernel: a search for `Policy` and `Factory` in kernel/ (docs and migrations excluded) printed nothing. `LlmCall.ask` combines retries, error mapping and the finish check, but over effects of a model call, not over a domain record.
- `renameChat` (controllers/user-chat-controller.ts:108-117) and the automatic title (title-chat.use-case.ts:61-63) change a chat with no domain unit today. Once updates take a whole model, these and the storing of a cut context need something that makes the changed chat; whether that is a plain factory function is not drawn in what I read.

CONSTRAINTS WORTH KNOWING
- Doer nouns already taken as roles for services/ (application/CLAUDE.md:54-64): Refresher, Limiter, Meter, Authenticator, Calculator, Reader, Summariser, with Controller and Repository from the rule's table. A domain unit with such a noun would be taken for a service with a layer.
- `name-carries-its-role` puts a class of statics outside its rule, so its role nouns do not bind these units. `verb-marks-the-kind-of-work` does bind the method: `ensure` checks, `build` derives, `create` stores a new record, and a domain act takes its own verb. The owner's `create…` for a pure factory departs from that rule's sense of `create`; a unit's method starting with `create` meets the same line.
- `application/CLAUDE.md:67-69` and the glossary's entry Domain service name `ChatAsk`, `ChatRetry`, `ensureAllowed` and `<FirstModel><Operation>`, so a rename changes those lines.

UNVERIFIED
- The names `ChatAsk`, `ChatRetry` and `RunStart` themselves were never read by the reader of names alone; only their nearest forms were (domain-units-names-and-shapes.md, section UNVERIFIED).
- How the reader of names alone judged each name is taken from that file's `blind` lines. The raw readings were not kept.
- I did not read lab.md whole, only the parts on names, factories and parts 383 to 390, so a refusal recorded elsewhere could be missing.

## Every candidate with both blind readings

### chat-user-message

- **c1** `UserQuestion.createMessage` (proposed by-what-it-answers): `const message = yield* UserQuestion.createMessage(chat, text)`
  - Said aloud: Create the message of the user's question in this chat, from this text.
  - Why: The thing that comes into being is the user's question, and a message comes back, UserMessage or AskedMessage with its queued Run. It does not say stored, sent or accepted, which would be false here: the limits are checked and the message is stored after this call (ask-message.use-case.ts:75-77). The word is already used: docs/knowledge/ai.md:63 'the user's question', chat-context-cutter.ts:38 'the question after it'. Costs: a text need not be a question, and the word needs a glossary entry. The use case's local helper createMessage (ask-message.use-case.ts:58), which does store, must be renamed so the two are not confused. isNew needs a home too; it stays a yes/no about the chat.
  - Clashes: Class and file: none in the project's code. git grep -i also matches AskUserQuestion, a Claude Code tool, in docs/tickets/2026-12-16-1949_rules-cleanup/research/verify-tr-rejections.md:35, and one doc string in repos/effect. Method: local helper createMessage at application/core/chat/use-cases/ask-message.use-case.ts:58, and the Anthropic client's createMessage at kernel/llm/llm.client.ts:82.
  - Reader 1 (sure 3, can refuse: yes): does: Checks the chat can be asked and builds the user's message, probably with its queued Run, from the text. Answers: The new user message, probably unsaved Misleads: The bare yield* with create may read as storing the message; 'question' is not a glossary word (Ask, Message are).
  - Reader 2 (sure 3, can refuse: yes): does: Makes the user's message for this chat from the text, probably after checking the chat may be asked now. Answers: A new user message Misleads: Reads as if the message is stored; 'question' is not the product's word (ask, message). Nothing in the name hints at a refusal.
- **c16** `ChatExchange.openWithMessage` (proposed by-the-business-moment): `const message = yield* Effect.fromResult(ChatExchange.openWithMessage(chat, text))`
  - Said aloud: Open an exchange in this chat with the user's message; it is refused while the last exchange is still open.
  - Why: It names what the rule protects: a chat has at most one user message waiting for its reply (glossary, Active Run: 'A chat has at most one'). The refusal follows from the word, since you cannot open a second exchange while one is open. 'WithMessage' tells the reader a message comes back. It does not claim anything is stored or sent, which is true at this call: the limits are checked and the insert happens after it (ask-message.use-case.ts:75-77). It also holds if the unit answers the message together with its queued Run. Cost: 'exchange' is a new domain word and needs the glossary entry given in the pattern. The glossary bans 'turn', the nearest synonym (glossary.md:72).
  - Clashes: none: `git grep -n -i ChatExchange` finds 0 in own code, tickets and repos/; `git ls-files | grep -i chat-exchange` finds 0; the word 'exchange' is unused in application, apps, kernel, packages, docs/knowledge and .claude
  - Reader 1 (sure 3, can refuse: yes): does: Checks the chat is free and builds the user's message that opens a new exchange. Answers: The user's message, probably with its queued Run Misleads: Suggests a chat or an exchange object is opened, perhaps only for the first message; the answer is not named, and exchange is no glossary word.
  - Reader 2 (sure 3, can refuse: yes): does: Opens a new question-and-answer round in the chat with the user's message, if the chat is free. Answers: The user's message Misleads: 'Open' suggests a chat or an exchange object is created and returned; an exchange is not a term of the product.
- **c17** `NextUserMessage.createIn` (proposed by-the-business-moment): `const message = yield* Effect.fromResult(NextUserMessage.createIn(chat, text))`
  - Said aloud: Create the user's next message in this chat, with this text.
  - Why: Uses only the glossary's words and plain English, and says exactly what comes back: a user message. 'Next' hints at the rule that the previous one must be settled first. Cost: the refusal is only hinted at. `createIn` also sits close to the factory's `MessageFactory.createUserMessage`, so a reader may ask which of the two to call. It gives no shared class for the retry and the start.
  - Clashes: none: 0 hits for the class and the file name in own code, tickets and repos/
  - Reader 1 (sure 3, can refuse: yes): does: Builds the next user message of the chat, if the chat accepts one. Answers: The new user message, unsaved Misleads: 'createIn' may suggest it is inserted into the chat; 'Next' may suggest a read of the next message.
  - Reader 2 (sure 4, can refuse: yes): does: Makes the chat's next user message from the text, if the chat can take one. Answers: A new user message Misleads: 'Next' might suggest it fetches a queued message; 'createIn' reads as storing it in the chat.
- **c18** `UserQuestion.putTo` (proposed by-the-business-moment): `const message = yield* Effect.fromResult(UserQuestion.putTo(chat, text))`
  - Said aloud: Put the user's question to the chat.
  - Why: This is how a person says it, and the tests already call the user's message a question (`const question = yield* askFailed(chatId, 'Hi')`, message.repository.e2e.ts:171). Costs: 'question' is a second word for the glossary's Message and would need an entry ('Question: a user's message with the queued Run that is to answer it'). 'Put to' may also sound as if the message was already sent, which is close to what the owner disliked in `ChatAsk.ask`.
  - Clashes: none for the class or file in own code. The case-insensitive hits in one repos/ file and one ticket file are not a unit of ours; the ticket's is the tool name `AskUserQuestion`
  - Reader 1 (sure 2, can refuse: yes): does: Checks the chat can be asked and builds the user's message with this text. Answers: The user's message Misleads: Suggests the question is sent or stored (HTTP PUT, put in a store); the name does not say a message is created.
  - Reader 2 (sure 3, can refuse: yes): does: Puts the user's question to the chat, making the user's message if the chat can be asked. Answers: A user message Misleads: Sounds as if the question is really sent to the assistant or stored; one might expect the answer back.
- **c2** `ChatMessages.createUserMessage` (proposed by-what-it-answers): `const message = yield* ChatMessages.createUserMessage(chat, text)`
  - Said aloud: Among the chat's messages, create a user message in this chat, from this text.
  - Why: It needs no new word, and the method names the returned model exactly. Weaker as a class: a plural reads as a list or a repository and does not say the unit's task, close to the owner's complaint about ChatAggregate. The method would also be the same as the decided pure MessageFactory.createUserMessage, so a caller could pick the factory and skip the check.
  - Clashes: Class and file: none in the project's code; repos/drizzle test schemas have chatMessagesInCore (drizzle-kit/tests/postgres/schemas/schema1.ts:489). Method: same name as the MessageFactory.createUserMessage decided in parts 383 and 388, not in the code yet.
  - Reader 1 (sure 3, can refuse: yes): does: Builds a user's message in the chat from the text, after checking the chat has no active Run. Answers: The new user message Misleads: ChatMessages reads like a repository or collection of the chat's messages, so create with yield* suggests an insert.
  - Reader 2 (sure 3, can refuse: unsure): does: Makes a user's message in this chat from the text. Answers: A new user message Misleads: Looks like a store of a chat's messages, so I would think it writes the message to the database; no hint of a refusal beyond the yield.
- **c30** `MessageIntake.createUserMessage` (proposed by-what-the-caller-reads): `const message = yield* Effect.fromResult(MessageIntake.createUserMessage(chat, text))`
  - Said aloud: Read the chat; at message intake, create the user's message for this chat from the text, or refuse; check the user's limits; store the message.
  - Why: The next write is `messages.insert(message)` (ask-message.use-case.ts:59), and the call names exactly that model. An intake is the point where something from outside is looked at and taken in, so a check belongs to it. It does not claim the message is stored or sent, which would be false here, since the limits come after it (:76). If the fifth draft answers the message with its queued Run, only the method changes, to `createAskedMessage`, after the existing model `AskedMessage` (message.model.ts:59). Weak side: the refusal over an active Run is hinted, not said.
  - Clashes: none: 0 hits for the class, no file; the word 'intake' has 0 hits outside docs/tickets and repos
  - Reader 1 (sure 4, can refuse: yes): does: Checks the chat accepts a message and builds the user's message. Answers: The new user message, unsaved Misleads: Intake suggests receiving from a queue or an input pipeline.
  - Reader 2 (sure 4, can refuse: yes): does: Takes in a user's message: checks the chat can accept it and makes it. Answers: A new user message Misleads: 'Intake' might suggest receiving from a queue or storing.
- **c31** `MessageAdmission.createUserMessage` (proposed by-what-the-caller-reads): `const message = yield* Effect.fromResult(MessageAdmission.createUserMessage(chat, text))`
  - Said aloud: Read the chat; if the message is admitted to it, create the user's message; check the limits; store the message.
  - Why: It says the refusal most strongly of the three: an admission can be denied. Two weak sides: the limits, checked on the next line, are also a kind of admission, so the name claims a little more than the one check it makes; and it sits close to `accept`, which the owner questioned in part 152.
  - Clashes: none for the class or the file; the common word 'admission' has 4 hits, all in docs/research/anonymous-chat-abuse-guards.md (:14, :91, :130, :142), where it means the limits' check, which is the confusion named above
  - Reader 1 (sure 4, can refuse: yes): does: Checks the chat admits a new message (no active Run) and builds the user's message. Answers: The new user message, unsaved Misleads: Admission may suggest access rights or a rate limit, or only a check.
  - Reader 2 (sure 5, can refuse: yes): does: Checks the chat admits a new user message now, and makes it. Answers: A new user message Misleads: Slightly: 'create' may read as stored.
- **c32** `ChatMessaging.addUserMessage` (proposed by-what-the-caller-reads): `const message = yield* Effect.fromResult(ChatMessaging.addUserMessage(chat, text))`
  - Said aloud: Read the chat; add the user's message to the chat; check the limits; store the message.
  - Why: The most natural sentence, and `add` keeps it apart from the factory's `createUserMessage`. Weak side: 'add' can be heard as already stored, which is false at this line, and 'messaging' does not say that a rule is applied. It also departs from the pattern's `create<Model>` and starts from the chat, not from the model written.
  - Clashes: none: 0 hits for the class, no file
  - Reader 1 (sure 3, can refuse: yes): does: Adds a user's message to the chat if it accepts one. Answers: The user's message Misleads: 'add' suggests the message is stored or the chat is changed; Messaging suggests sending or queue messages.
  - Reader 2 (sure 3, can refuse: yes): does: Adds a user's message to the chat, if allowed. Answers: The new user message Misleads: 'Add' suggests the message is stored in the chat or the chat is changed; 'messaging' suggests sending.
### context-cut

- **c10** `ChatContextCutter.cut` (proposed by-what-it-answers): `const due = ChatContextCutter.cut(current.messages, { context: current.context, tokensLimit, usage: answered.usage })`
  - Said aloud: The chat context cutter cuts the messages.
  - Why: The name in the code and the owner's own pick (part 93, as the map cites it), read correctly by the blind reader. Keep it if he does not want to reopen it. It is the one exception to the pattern: a doer noun, and the class and method say the same act. application/CLAUDE.md names it as the form <Model>Cutter.cut.
  - Clashes: It is the current name: application/core/chat/domain/chat-context/chat-context-cutter.ts:74.
  - Reader 1 (sure 4, can refuse: no): does: Works out the cut a reply calls for, if the context is over its share of the tokens limit. Answers: Probably an Option of the cut: what is summarised and what remains Misleads: Suggests it always cuts; only the variable 'due' hints that there may be none.
  - Reader 2 (sure 4, can refuse: no): does: Works out the cut the context needs after a reply: which messages are summarised and which remain. Answers: The cut if one is due, otherwise nothing Misleads: Sounds as if it always cuts; only the variable 'due' hints that it may not. (The glossary describes this name, so my certainty is not from the name alone.)
- **c25** `ChatContextCutter.cutIfDue` (proposed by-the-business-moment): `const cut = ChatContextCutter.cutIfDue(messages, { context, tokensLimit, usage })`
  - Said aloud: Cut the chat's context if a cut is due.
  - Why: It keeps the class the owner picked (part 93) and adds what the call hides today, that there may be no cut. The caller already names the answer `due` (reply-to-message.use-case.ts:109), and the glossary says 'whether a cut is due' (glossary.md:59). 'If due' explains the `Option` in the answer. Cost: the class and the method still share the word cut, and the -er noun looks like a role from services/.
  - Clashes: the class and file are this unit itself: application/core/chat/domain/chat-context/chat-context-cutter.ts:74. `cutIfDue`: none. application/CLAUDE.md names `<Model>Cutter.cut` as the pattern, so that line would change on the owner's word
  - Reader 1 (sure 5, can refuse: no): does: Cuts the context if the tokens used pass the share of the limit, else does nothing. Answers: An Option of the cut: messages to summarise and those that remain Misleads: Little; cut could suggest messages are deleted from the history.
  - Reader 2 (sure 5, can refuse: no): does: If the context has grown past its share of the tokens limit, splits the messages into those to summarise and those to keep. Answers: The cut, or nothing when none is due Misleads: Slightly: could read as removing the messages from the chat.
- **c26** `ChatContextOverflow.cut` (proposed by-the-business-moment): `const cut = ChatContextOverflow.cut(messages, { context, tokensLimit, usage })`
  - Said aloud: When the chat's context overflows, cut it.
  - Why: It names the business moment, the context has grown past its share of the tokens limit, with a noun that is not the verb and not a doer. Costs: it replaces a name the owner chose himself. It needs an entry: 'Overflow: a context whose last prompt and reply passed their share of the tokens limit'. The cut is also due at 0.8 of the limit, before anything really overflows.
  - Clashes: none: 0 hits for the class and the file name anywhere; 'overflow' is unused in application, apps, kernel and docs/knowledge
  - Reader 1 (sure 3, can refuse: no): does: Works out the cut for a context that has grown over its limit. Answers: Probably an Option of the cut: what to summarise and what to keep Misleads: Overflow suggests the limit is already exceeded or an error, and that the part cut is the overflow; it does not say none may be due.
  - Reader 2 (sure 3, can refuse: no): does: When the context is over its limit, cuts off the older messages. Answers: The cut (messages to summarise and to keep), perhaps nothing when there is no overflow Misleads: Suggests the model's limit is already exceeded and that messages are dropped; does not say nothing may come back.
- **c39** `ChatContextCompaction.splitMessages` (proposed by-what-the-caller-reads): `const cut = ChatContextCompaction.splitMessages(messages, { context, tokensLimit, usage })`
  - Said aloud: The assistant has replied; for the chat context's compaction, split the messages into those to summarise and those that remain, if it is due; summarise the cut.
  - Why: The method says what comes out, two groups of messages, and does not sound as if anything were deleted. The code already uses the word: `splitToCompact` and 'split for its compaction' (chat-context-cutter.ts:37 and below), the stored field `compacted` (chat-context.model.ts), `ChatContextFactory.compact`. The next line hands `cut` to `summariser.summarise` (reply-to-message.use-case.ts:114-116). Weak side: the glossary's word for the act is 'cut', so the entry Context would need the word compaction beside it, and a rename of the owner's own pick is his to take.
  - Clashes: none for the class or the file; the word 'compaction' stands at chat-context-cutter.ts:37 in this same sense, and in .claude/CLAUDE.md:102 and the lab skill for an agent session's compaction
  - Reader 1 (sure 4, can refuse: no): does: Splits the context's messages into those to summarise and those to keep, by the tokens limit. Answers: The two parts, perhaps an Option when no cut is due Misleads: Suggests a split always happens, and Compaction that the summary is written here; could also read as splitting the text of messages.
  - Reader 2 (sure 4, can refuse: no): does: Splits the context's messages into those to be summarised and those that stay, given the tokens limit. Answers: Two groups of messages, perhaps nothing when no cut is due Misleads: Suggests a split always comes back; 'compaction' may suggest the summary is written here.
- **c40** `ChatContextOverflow.cutMessages` (proposed by-what-the-caller-reads): `const cut = ChatContextOverflow.cutMessages(messages, { context, tokensLimit, usage })`
  - Said aloud: The assistant has replied; on a chat context overflow, cut the messages, else nothing; summarise the cut.
  - Why: It best explains why the answer is an `Option`: no overflow, no cut. It also keeps the glossary's verb 'cut'. Weak side: a cut is due from 0.8 of the limit (chat-context-policy.ts, `cutShare`), so nothing has overflowed yet, and the word sounds like an error.
  - Clashes: none: 0 hits for the class, no file; the word 'overflow' has 0 hits outside docs/tickets and repos
  - Reader 1 (sure 3, can refuse: no): does: Works out which messages to cut from a context over its tokens limit. Answers: Probably an Option of the cut: messages to summarise and to keep Misleads: Suggests messages are deleted, or that only the cut ones come back; Overflow sounds like an error.
  - Reader 2 (sure 3, can refuse: no): does: When the context has outgrown its limit, cuts the older messages off. Answers: The cut (messages to summarise and to keep), perhaps nothing without an overflow Misleads: Could read as deleting messages or shortening their text; 'overflow' suggests the limit is already exceeded.
- **c9** `ChatContextCompaction.cutMessages` (proposed by-what-it-answers): `const due = ChatContextCompaction.cutMessages(current.messages, { context: current.context, tokensLimit, usage: answered.usage })`
  - Said aloud: For the compaction of the chat's context, cut its messages.
  - Why: The matter is the compaction: this unit cuts, the summariser writes the summary, and ChatContextFactory.compact makes the new context. The code already uses the word: 'split for its compaction' (chat-context-cutter.ts:37), the field compacted (chat-context.model.ts:10). cutMessages says the messages come back divided; cutContext would promise a ChatContext, which this does not make. There is no yield*, so it cannot refuse; it answers none when no cut is due. Cost: it reverses the owner's own pick of part 93, and Anthropic has a stop reason `compaction` (docs/knowledge/roadmap.md:876).
  - Clashes: Class and file: none in the project's code; repos/effect has ContextCompactionItem (packages/ai/openrouter/src/Generated.ts:30423). Method: none.
  - Reader 1 (sure 3, can refuse: no): does: Decides whether the context passed its share of the tokens limit and, if so, splits the messages into those to summarise and those to keep. Answers: Probably an Option of the cut: messages to summarise and the ones that remain Misleads: Suggests messages are deleted or shortened, and that compaction (the summary) is done here; it does not say that no cut may be due.
  - Reader 2 (sure 3, can refuse: no): does: Works out whether the context is over its share of the tokens limit and, if so, which messages are cut off to be summarised and which remain. Answers: Perhaps an optional cut: messages to summarise and messages to keep Misleads: Sounds as if messages are deleted or always cut, and 'compaction' as if the summary is written here.
### reply-end

- **c11** `AssistantReply.createMessage` (proposed by-what-it-answers): `const message = AssistantReply.createMessage(started, { text: answered.text, usage: answered.usage })`
  - Said aloud: Create the message of the assistant's reply, from its started Run, this text and this usage.
  - Why: For a fifth draft where one call makes both records: an AssistantMessage comes back, holding its CompletedRun, which the use case then writes as message.run. It mirrors UserQuestion.createMessage, whose message holds its queued Run. There is no yield*, as nothing refuses. Cost: the call does not say that the Run is completed; that shows only in the model.
  - Clashes: Class and file: none in the code; the dropped model in docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:249. Method: local helper at application/core/chat/use-cases/ask-message.use-case.ts:58 and the Anthropic client's createMessage at kernel/llm/llm.client.ts:82.
  - Reader 1 (sure 4, can refuse: no): does: Builds the assistant's message for a started Run from the answered text and usage. Answers: The assistant's message, unsaved Misleads: Little: may read as asking the assistant to write the message, though the text is passed in.
  - Reader 2 (sure 4, can refuse: no): does: Makes the assistant's message for the started Run from the answered text and usage. Answers: The assistant's message Misleads: May read as storing or sending the message; does not say whether the Run is completed too.
- **c12** `AssistantReply.completeRun` (proposed by-what-it-answers): `const completed = AssistantReply.completeRun(started, { assistantMessageId: message.id, usage: answered.usage })`
  - Said aloud: Complete the Run of the assistant's reply, with this message and this usage.
  - Why: Right if the unit answers the CompletedRun alone; it continues retryRun and startRun. With only that to do it adds nothing to RunFactory.complete, so the fourth draft's choice of no unit is then the simpler one.
  - Clashes: Class and file: none in the code, as above. Method: local helper completeRun at application/core/chat/use-cases/reply-to-message.use-case.ts:120, which stores and would need another name.
  - Reader 1 (sure 4, can refuse: no): does: Moves a started Run to completed with its assistant message's id and usage. Answers: The completed Run, unsaved Misleads: Could read as storing the completion.
  - Reader 2 (sure 5, can refuse: no): does: Moves the started Run to completed, with the assistant message's id and usage. Answers: A completed Run Misleads: May read as saving the change; it probably only makes the value.
- **c27** `ChatExchange.closeWithReply` (proposed by-the-business-moment): `const message = ChatExchange.closeWithReply(startedRun, { text, usage })`
  - Said aloud: Close the exchange with the assistant's reply.
  - Why: The mirror of `openWithMessage`: the user's message opens the exchange and the assistant's reply closes it. One call would answer the assistant's message with its completed Run. There is no `yield*` because nothing is checked, so it cannot refuse. Costs: a failed Run also closes an exchange, but through `RunFactory.fail`, so the class does not hold every ending. The one-call shape is the map's reading and is drawn nowhere. Name it only if the fifth draft brings this unit back.
  - Clashes: none: 0 hits for `closeWithReply` outside repos/; class as above
  - Reader 1 (sure 3, can refuse: no): does: Builds the assistant's message that ends the exchange of a started Run. Answers: The assistant's message Misleads: Suggests the Run is completed or the chat closed and the exchange comes back, not just a message.
  - Reader 2 (sure 3, can refuse: no): does: Ends the question-and-answer round with the assistant's reply, making the assistant's message. Answers: The assistant's message Misleads: 'Close' suggests the Run is completed or the chat closed, while only a message seems to come back.
- **c28** `AssistantReply.complete` (proposed by-the-business-moment): `const message = AssistantReply.complete(startedRun, { text, usage })`
  - Said aloud: Complete the assistant's reply with this text and what it cost.
  - Why: It uses the domain's own status word, completed, and stays nearest to `MessageReply.complete`, which the owner had accepted (parts 50, 166 and 167). Cost: it is one word away from `RunFactory.complete`, which it calls.
  - Clashes: none in own code; the former model `AssistantReply` was removed on the owner's word (lab.md:5265-5269). `MessageReply` (message-reply.ts:8) is the unit it would replace
  - Reader 1 (sure 2, can refuse: no): does: Completes a started Run with the text and usage of its reply. Answers: By the name a completed Run; by the variable the assistant's message, perhaps with the Run in it Misleads: Suggests a completed Run comes back while the variable is a message; may also read as an LLM completion call.
  - Reader 2 (sure 3, can refuse: no): does: Completes the assistant's reply for the started Run from the text and usage. Answers: The assistant's message, judging by the variable; by the name I would expect a completed Run Misleads: Suggests the Run moves to completed; could also read as asking the model for a completion.
- **c41** `ReplyArrival.createAssistantMessage` (proposed by-what-the-caller-reads): `const message = ReplyArrival.createAssistantMessage(started, { text: answered.text, usage: answered.usage })`
  - Said aloud: The reply has arrived; create the assistant's message, with its Run completed, from the started Run, the text and the usage; store the message; update the Run.
  - Why: Use it only if one call comes back that makes both models; the pair to `MessageIntake.createUserMessage` is easy to hear. The unit checks nothing and refuses nothing, so the two factory calls in the use case, as the fourth draft draws them, need no unit and no name, and that is the simpler side. Weak side: the class opens with Reply while the model written is a Message, and the completed Run is not in the name.
  - Clashes: none: 0 hits for the class, no file; 'arrival' is used once for a delivery of a queue message (.claude/rules/principles/deliveries.md:58)
  - Reader 1 (sure 4, can refuse: no): does: Builds the assistant's message of a started Run from the text that arrived. Answers: The assistant's message, unsaved Misleads: ReplyArrival sounds like an event or a handler, not a rule.
  - Reader 2 (sure 4, can refuse: no): does: When the reply has arrived, makes the assistant's message from its text and usage. Answers: The assistant's message Misleads: 'Arrival' sounds like an event being handled; may read as storing the message.
- **c42** `RunSettlement.completeRun` (proposed by-what-the-caller-reads): `const completed = RunSettlement.completeRun(started, { assistantMessageId: message.id, usage: answered.usage })`
  - Said aloud: Store the assistant's message; settle the Run: complete it with that message and what it cost; update the Run.
  - Why: It fits the line that follows today, where only `replied.run` is written (reply-to-message.use-case.ts:143), and 'settled' is the glossary's word for a completed or failed Run. Weak side: with a usage in the arguments, 'settlement' can be heard as a payment, and in this form it adds nothing over `RunFactory.complete`.
  - Clashes: none for the class or the file; 'settlement' stands in .claude/rules/principles/failures.md:20 for the handling of a failure
  - Reader 1 (sure 4, can refuse: no): does: Moves a started Run to completed with its assistant message and usage. Answers: The completed Run, unsaved Misleads: Settlement may suggest payment or billing, as usage is passed; may read as stored.
  - Reader 2 (sure 5, can refuse: no): does: Settles the started Run as completed, with its message id and usage. Answers: A completed Run Misleads: Slightly: 'settlement' can sound like billing, and complete may read as saved.
- **c43** `MessageReply.createAssistantMessage` (proposed by-what-the-caller-reads): `const message = MessageReply.createAssistantMessage(started, { text: answered.text, usage: answered.usage })`
  - Said aloud: For the reply to the message, create the assistant's message from the started Run, the text and the usage; store it; update the Run.
  - Why: It keeps the class and file of today and changes only the method, from `complete` to what comes out. Weak side: the class is heard as a thing, a reply, and not as a moment, so it reads like a model.
  - Clashes: it is this unit's class today: application/core/chat/domain/message/message-reply.ts:8
  - Reader 1 (sure 4, can refuse: no): does: Builds the assistant's message that replies to the Run's user message. Answers: The assistant's message, unsaved Misleads: Little; may read as asking the assistant, though the text is passed in.
  - Reader 2 (sure 4, can refuse: no): does: Makes the assistant's message that replies to the user's message. Answers: The assistant's message Misleads: May read as storing or sending the message.
### run-retry

- **c19** `ChatExchange.retryFailedRun` (proposed by-the-business-moment): `const queued = yield* Effect.fromResult(ChatExchange.retryFailedRun(chat))`
  - Said aloud: Retry the failed Run of the chat's last exchange; it is refused when that Run has not failed.
  - Why: It keeps the glossary's sentence, a failed Run is retried by a new Run, and puts the condition in the name, so a reader sees why it can refuse (`RunNotRetryableError`). The call takes the chat and names a Run, which shows that the unit picks the newest Run itself. Cost: it keeps the use case's verb 'retry'. The class is not the act, so it is not the refused `ChatRetry.retry`, but it is the first pick most exposed to his objection in part 388 that you expect an action to happen.
  - Clashes: none: class as above; `git grep retryFailedRun` finds 0 outside repos/
  - Reader 1 (sure 4, can refuse: yes): does: Checks that the chat's newest Run failed and builds the new queued Run that retries it. Answers: The new queued Run Misleads: Could suggest the failed Run itself is changed or re-executed, not that a new one is made.
  - Reader 2 (sure 4, can refuse: yes): does: Retries the chat's failed Run by making a new queued Run; refuses if the newest Run did not fail. Answers: A new queued Run Misleads: Might read as the same Run being run again; 'exchange' adds nothing clear.
- **c20** `ChatExchange.reopen` (proposed by-the-business-moment): `const queued = yield* Effect.fromResult(ChatExchange.reopen(chat))`
  - Said aloud: Reopen the chat's last exchange.
  - Why: The natural partner of 'open' and 'close', and it avoids the use case's verb completely. Costs: 'reopen' is a second word for the glossary's Retry. It also hides that only a failed exchange qualifies, because a completed one sounds just as reopenable, and it does not say that a Run comes back.
  - Clashes: none for the class or file; the method name was not searched on its own
  - Reader 1 (sure 2, can refuse: yes): does: Makes a chat whose Run failed active again, by a new queued Run. Answers: By the name a reopened chat; by the variable a queued Run Misleads: Suggests a closed chat is opened again and a chat comes back; nothing says retry or Run.
  - Reader 2 (sure 2, can refuse: yes): does: Reopens the chat's last exchange after a failure, so its message is answered again. Answers: A queued Run, judging only by the variable Misleads: Reads as reopening a closed or archived chat; nothing says retry, failed or Run.
- **c21** `AssistantReply.tryAgain` (proposed by-the-business-moment): `const queued = yield* Effect.fromResult(AssistantReply.tryAgain(chat))`
  - Said aloud: Try the assistant's reply again in this chat.
  - Why: It is close to 'retry the reply', which the earlier reader of names alone said they would rather say. Costs: it can be read as calling the language model, since `assistant.reply(...)` is the real call (reply-to-message.use-case.ts:101-102). It also does not say that a Run comes back.
  - Clashes: none in own code today. The name was used before: a domain model `AssistantReply` was removed on the owner's word (parts 171 and 174, lab.md:5265-5269) and still appears in 6 ticket files. `ChatAssistantAnswer<'reply'>` is its neighbour now
  - Reader 1 (sure 3, can refuse: yes): does: Builds a new queued Run for the message whose Run failed. Answers: The new queued Run Misleads: Suggests the assistant is asked again now, or a call repeated; the glossary's word is retry.
  - Reader 2 (sure 3, can refuse: yes): does: Has the assistant's failed reply tried again, by making a new queued Run. Answers: A new queued Run Misleads: Sounds as if the reply is attempted right now; does not say a Run is made or that only a failed one qualifies.
- **c3** `AssistantReply.retryRun` (proposed by-what-it-answers): `const queued = yield* AssistantReply.retryRun(chat)`
  - Said aloud: Retry the Run of the assistant's reply in this chat.
  - Why: What the user wants again is the assistant's reply; what comes back is a Run. The earlier blind reader asked to say 'retry the reply' (domain-units-names-and-shapes.md, row ChatRetry.retry). The api already calls this act retryRun (apps/rest-api/chat/chat.http.ts:63). The Run keeps its own name in the method, so the glossary's 'reply, never the Run' holds. Cost: AssistantReply can be taken for a model; it was one in an earlier design and was dropped (parts 171 and 174, research/l5/reference.md:388).
  - Clashes: Class and file: none in the code; the dropped model of that name appears in docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:249, :672 and :5269. Method: the endpoint and handler retryRun at apps/rest-api/chat/chat.http.ts:63 and apps/api/chat/chat.handler.ts:64, the same act one layer out.
  - Reader 1 (sure 3, can refuse: yes): does: Checks that the chat's newest Run failed and builds a new queued Run for the same user message. Answers: The new queued Run Misleads: Suggests the assistant is called again now, or an Effect.retry; AssistantReply also reads as the reply's text, not an operation on Runs.
  - Reader 2 (sure 4, can refuse: yes): does: Retries the chat's failed Run by making a new queued Run for the same user message. Answers: A new queued Run Misleads: Sounds as if the reply is run again right there, or the same Run reused, rather than a new queued Run made.
- **c33** `RunRetry.createQueuedRun` (proposed by-what-the-caller-reads): `const queued = yield* Effect.fromResult(RunRetry.createQueuedRun(chat))`
  - Said aloud: Read the chat; for a Run retry, create a queued Run from the chat, or refuse; check the limits; store the queued Run.
  - Why: The caller already calls the value `queued` and stores it with `runs.insert` (retry-message.use-case.ts:58), so the method names the exact variant that is written. The class is the glossary's own noun: a Retry is 'a new Run of the message a failed Run answered'. The verb is not the class's, so it is not the `ChatRetry.retry` form he refused. Weak side: that the newest Run must be failed is carried only by the word Retry.
  - Clashes: no class and no file of this name in code. The name stands in earlier drafts, docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:264 (`RunRetry.build`), and is the stem of the draft's `RunRetryPolicy` (lab.md:4976), which would be its policy
  - Reader 1 (sure 5, can refuse: yes): does: Checks the chat's newest Run failed and builds the queued Run that retries it. Answers: The new queued Run, unsaved Misleads: Little; a careful reader could still think the Run is put on a queue.
  - Reader 2 (sure 5, can refuse: yes): does: Makes the queued Run that retries the chat's failed Run. Answers: A new queued Run Misleads: Slightly: could read as the Run being put on a queue or stored.
- **c34** `RunRetry.replaceFailedRun` (proposed by-what-the-caller-reads): `const queued = yield* Effect.fromResult(RunRetry.replaceFailedRun(chat))`
  - Said aloud: Read the chat; replace its failed Run with a new one, or refuse when there is none; check the limits; store the new Run.
  - Why: The method says the condition: with no failed Run there is nothing to replace, so a reader expects the refusal. Weak side: the failed Run stays stored and unchanged, so 'replace' may be heard as an update or a delete, and the queued status of the answer is not said.
  - Clashes: as for RunRetry above; the method name was not searched
  - Reader 1 (sure 4, can refuse: yes): does: Builds a new queued Run in place of the chat's failed one. Answers: The new queued Run Misleads: 'replace' suggests the failed Run is deleted or overwritten in the store.
  - Reader 2 (sure 4, can refuse: yes): does: Makes a new Run in place of the chat's failed one, refusing if the newest Run did not fail. Answers: A new queued Run Misleads: 'Replace' suggests the failed Run is deleted or overwritten.
- **c35** `ReplyRetry.createQueuedRun` (proposed by-what-the-caller-reads): `const queued = yield* Effect.fromResult(ReplyRetry.createQueuedRun(chat))`
  - Said aloud: Read the chat; to retry the reply, create a queued Run; check the limits; store it.
  - Why: It follows the earlier blind reader, who would rather say 'retry the reply' (as the map reports). It also avoids the software sense of a retry policy. Weak side: the glossary says a failed Run is retried, the reply being the text and 'never the Run', and no folder is named for a reply.
  - Clashes: none: 0 hits for the class, no file
  - Reader 1 (sure 5, can refuse: yes): does: Checks the chat's Run failed and builds a new queued Run for another reply. Answers: The new queued Run, unsaved Misleads: Little; may suggest a reply exists to be retried, or that the Run is put on a queue.
  - Reader 2 (sure 4, can refuse: yes): does: Makes the queued Run that tries a failed reply again. Answers: A new queued Run Misleads: Slightly: could read as putting the Run on a queue; 'reply retry' may suggest repeated model calls.
- **c4** `ReplyRetry.createRun` (proposed by-what-it-answers): `const queued = yield* ReplyRetry.createRun(chat)`
  - Said aloud: For the reply's retry, create the Run in this chat.
  - Why: By the glossary a Retry is itself a new Run of the message a failed Run answered, so the class names the thing that comes into being and create says a new Run is made while the failed one stays as it is. Cost: the class is near the refused ChatRetry, and it adds one more class where AssistantReply would hold the step.
  - Clashes: none
  - Reader 1 (sure 4, can refuse: yes): does: Creates the new queued Run that retries the chat's failed Run. Answers: A queued Run Misleads: The bare yield* may read as the Run being stored; the name does not say it can refuse.
  - Reader 2 (sure 4, can refuse: yes): does: Makes the new Run that retries the chat's failed reply. Answers: A new queued Run Misleads: May read as storing the Run; 'reply retry' could also be the model call's own retries.
- **c5** `ChatRuns.retryRun` (proposed by-what-it-answers): `const queued = yield* ChatRuns.retryRun(chat)`
  - Said aloud: Among the chat's Runs, retry the Run of this chat.
  - Why: Fallback family of ChatMessages. The rule is about the chat's Runs, as only the newest one, once failed, is retried. The class is a bare plural and reads like a list or a repository.
  - Clashes: Class and file: none. Method: the endpoint retryRun at apps/rest-api/chat/chat.http.ts:63.
  - Reader 1 (sure 3, can refuse: yes): does: Builds a new queued Run in place of the chat's newest failed Run, refusing if that Run has not failed. Answers: The new queued Run Misleads: Suggests the same Run is executed again, and ChatRuns reads like a repository of Runs.
  - Reader 2 (sure 4, can refuse: yes): does: Retries the chat's newest failed Run with a new queued Run. Answers: A new queued Run Misleads: Looks like a store of a chat's Runs that saves and launches the retry; could read as the same Run restarted.
### run-start

- **c22** `ChatExchange.startOrAbandonRun` (proposed by-the-business-moment): `const outcome = yield* Effect.fromResult(ChatExchange.startOrAbandonRun(newestRun))`
  - Said aloud: Start the exchange's newest Run, or abandon it if a stopped worker left it started.
  - Why: It names both outcomes the caller must then match, `Started` and `Abandoned` (reply-to-message.use-case.ts:76-82). The earlier reader of names alone read `startOrAbandon` correctly and rated it high. With `newestRun` as the argument the sentence is complete. Costs: the refusal of a completed or failed Run is not in the name. The unit would also move from domain/run/ to domain/chat/, and whether that creates an import cycle was not checked.
  - Clashes: none for the class. `startOrAbandon` is the fourth draft's name for a `RunFactory` function (domain-acts-shape-v4.diff, run-start.ts), not in the tree. If this unit takes the choice between the two, that function should go, or two units carry one name
  - Reader 1 (sure 3, can refuse: yes): does: Decides whether the newest Run is started or given up, and builds the moved Run. Answers: A started Run or an abandoned (probably failed) Run Misleads: Suggests the work is launched; abandon is no status, and what makes it refuse beyond abandoning is unclear.
  - Reader 2 (sure 3, can refuse: yes): does: Decides whether the newest Run is started or given up and makes the resulting Run. Answers: A started Run or an abandoned (failed) Run Misleads: Sounds as if the work is launched or stopped; 'abandon' is unclear against the statuses.
- **c23** `RunPickup.startOrAbandon` (proposed by-the-business-moment): `const outcome = yield* Effect.fromResult(RunPickup.startOrAbandon(newestRun))`
  - Said aloud: At the pickup of this Run, start it or abandon it.
  - Why: It names the exact moment, a worker takes a Run up to answer it, with a noun that is not the verb, and it stays in domain/run/ beside `RunFactory`. It is the best choice if the owner wants one class per moment instead of one shared class. Cost: a new word, with the entry 'Pickup: the moment a worker takes a user message's newest Run to answer it'.
  - Clashes: none: 0 hits for the class and the file name anywhere; 'pickup' and 'pick up' are unused in application, apps, kernel and docs/knowledge
  - Reader 1 (sure 3, can refuse: yes): does: On a worker picking up a Run, moves it to started, or gives it up if it cannot go on. Answers: A started Run or an abandoned (probably failed) one Misleads: Pickup suggests taking work off a queue or a lock; the action itself may seem performed.
  - Reader 2 (sure 4, can refuse: yes): does: When a worker picks up a Run, decides whether it is started or given up. Answers: A started Run or an abandoned (failed) Run Misleads: 'Pickup' may suggest it takes the Run from the queue; 'abandon' could mean skip rather than fail.
- **c24** `AssistantReply.startOrAbandon` (proposed by-the-business-moment): `const outcome = yield* Effect.fromResult(AssistantReply.startOrAbandon(newestRun))`
  - Said aloud: Start the assistant's reply, or abandon it.
  - Why: The words are the business's own and `startReply` was read high before. Costs: it can be read as asking the language model to begin. The glossary also says a reply is 'Never the Run, which is the work', while what this call starts is a Run.
  - Clashes: none in own code; the former model `AssistantReply` was removed on the owner's word (lab.md:5265-5269)
  - Reader 1 (sure 3, can refuse: yes): does: Decides whether the reply's Run is started or given up. Answers: A started or an abandoned (probably failed) Run Misleads: Suggests the reply itself starts being written, and that a reply comes back, not a Run.
  - Reader 2 (sure 3, can refuse: yes): does: Starts the reply to the newest Run, or gives it up if it cannot go on. Answers: A started Run or an abandoned (failed) Run Misleads: Sounds as if the assistant begins writing the reply here.
- **c36** `RunPickup.startOrAbandonRun` (proposed by-what-the-caller-reads): `const outcome = yield* Effect.fromResult(RunPickup.startOrAbandonRun(newest))`
  - Said aloud: The worker picks up the Run: start it, or abandon it, or refuse when it is no longer active; write the outcome; then ask the assistant for the reply.
  - Why: Pickup is the moment a worker takes the Run off its queued state, a different word from the act, so it is not `RunStart.start` again. `startOrAbandon` was read high by the earlier blind reader, and it announces the caller's next lines, the match on `Abandoned` and `Started` that writes `to` (reply-to-message.use-case.ts:76-82). Weak side: the third result, the refusal of a settled Run, shows only in the `Result`. If the factory keeps a `startOrAbandon` of its own, as the fourth draft draws, the two names nearly repeat; pure factories would keep only `start` and `fail`, and the choice would move here.
  - Clashes: none for the class or the file; the word 'pickup' has 0 hits outside docs/tickets and repos. `startOrAbandon` exists only in the ticket's drafts (for example lab.md:5000)
  - Reader 1 (sure 4, can refuse: yes): does: On pickup by a worker, moves the newest Run to started or gives it up. Answers: A started Run or an abandoned (probably failed) Run Misleads: May suggest the work is launched and stored; abandon is no Run status, so what is left of the Run is unclear.
  - Reader 2 (sure 4, can refuse: yes): does: When a worker picks up the newest Run, decides whether to start it or give it up. Answers: A started Run or an abandoned (failed) Run Misleads: May suggest taking the Run from the queue or launching work; 'abandon' is not a status.
- **c37** `ReplyPickup.startOrAbandonRun` (proposed by-what-the-caller-reads): `const outcome = yield* Effect.fromResult(ReplyPickup.startOrAbandonRun(newest))`
  - Said aloud: The worker takes up the reply: start or abandon its Run; write the outcome; ask the assistant.
  - Why: It is closest to the use case's own words, as the draft's policy comment says 'Which Run a reply may take up'. Weak side: what is written is a Run, so the class points at another thing than the next line, and it breaks the pattern's first half.
  - Clashes: none: 0 hits for the class, no file
  - Reader 1 (sure 3, can refuse: yes): does: When the reply work is picked up, decides if its Run starts or is given up. Answers: A started or an abandoned (probably failed) Run Misleads: ReplyPickup suggests fetching a ready reply; the start may seem performed.
  - Reader 2 (sure 3, can refuse: yes): does: When a worker picks up a reply to write, starts its Run or gives it up. Answers: A started Run or an abandoned (failed) Run Misleads: 'Reply pickup' could read as collecting a finished reply; 'abandon' is not a status.
- **c38** `RunHandover.startOrAbandonRun` (proposed by-what-the-caller-reads): `const outcome = yield* Effect.fromResult(RunHandover.startOrAbandonRun(newest))`
  - Said aloud: At the Run's handover to a worker, start it or abandon it; write the outcome.
  - Why: It covers the abandoned case well: the Run was handed to a worker before and that worker stopped. Weak side: a handover has two sides and the call shows only one, so a reader may look for who hands over.
  - Clashes: none: 0 hits for the class, no file; the word 'handover' has 0 hits outside docs/tickets and repos
  - Reader 1 (sure 3, can refuse: yes): does: When a Run is handed to a worker, moves it to started or gives it up. Answers: A started or an abandoned (probably failed) Run Misleads: Handover suggests a Run passed from one worker to another, or sent to a queue.
  - Reader 2 (sure 3, can refuse: yes): does: When a Run passes to a new worker, starts it or gives it up. Answers: A started Run or an abandoned (failed) Run Misleads: Suggests one worker or party hands the Run to another, which may only be the case on a redelivery.
- **c6** `AssistantReply.startRun` (proposed by-what-it-answers): `const outcome = yield* AssistantReply.startRun(newest)`
  - Said aloud: Start the Run of the assistant's reply, the newest one.
  - Why: The worker takes up the assistant's reply, and the step is the start of its Run. It avoids the refused repetition RunStart.start and sits in the same class as the retry and the end of the reply. ChatReply.start and startReply both read high as calls before. Cost: the name does not say that a Run left started is failed as abandoned; only the type RunStartOutcome and the local name outcome say it.
  - Clashes: Class and file: none in the code; the dropped model in docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:249. Method: none in application, apps or kernel.
  - Reader 1 (sure 2, can refuse: unsure): does: Moves the chat's newest queued Run to started so the reply can begin. Answers: An 'outcome': the started Run, or some other case the name does not tell Misleads: Suggests the work really starts and always starts; it hides why the answer is an outcome and not a started Run.
  - Reader 2 (sure 2, can refuse: yes): does: Moves the newest Run from queued to started so the assistant can reply. Answers: By the name a started Run, but the variable 'outcome' suggests one of several results Misleads: Suggests the reply generation is launched, and always a start; hides whatever other outcome there is.
- **c7** `AssistantReply.startOrAbandonRun` (proposed by-what-it-answers): `const outcome = yield* AssistantReply.startOrAbandonRun(newest)`
  - Said aloud: Start the Run of the assistant's reply, or abandon it.
  - Why: The same class, with both outcomes said in the call: Started and Abandoned. RunFactory.startOrAbandon was read exactly by the blind reader. Longer to say, and too close to that factory's drafted name if the factory keeps it.
  - Clashes: Class and file: none in the code, as above. Method: near RunFactory.startOrAbandon of the fourth draft, not in the code.
  - Reader 1 (sure 3, can refuse: unsure): does: Decides whether the newest Run can be started or must be given up, and answers it moved accordingly. Answers: A union: a started Run, or an abandoned (probably failed) Run Misleads: Suggests the work is launched and the result stored; 'abandon' is no Run status, so it is unclear if it means failed or skipped.
  - Reader 2 (sure 3, can refuse: unsure): does: Decides whether the newest Run can be started or must be given up, and makes the started or the failed Run. Answers: Either a started Run or an abandoned (failed) Run Misleads: Sounds as if the assistant's work is launched or killed; 'abandon' is not a Run status, so it is unclear whether it means failed or just skipped.
- **c8** `ChatRuns.startRun` (proposed by-what-it-answers): `const outcome = yield* ChatRuns.startRun(newest)`
  - Said aloud: Among the chat's Runs, start this newest Run.
  - Why: Fallback family, with no new word. The caller holds a user message's Run and no chat, so the class fits this call less than the retry.
  - Clashes: none
  - Reader 1 (sure 2, can refuse: unsure): does: Moves the newest Run of a chat to started. Answers: An outcome: probably the started Run or a sign it could not start Misleads: Suggests execution begins and is stored, and that starting is the only result; ChatRuns reads like a repository.
  - Reader 2 (sure 2, can refuse: yes): does: Moves the newest Run to started. Answers: A started Run, or some 'outcome' the name does not explain Misleads: Suggests the work is launched and the change saved; hides that there may be another outcome than a start.
### usage-price

- **c13** `LlmUsagePricing.createUsage` (proposed by-what-it-answers): `const usage = LlmUsagePricing.createUsage({ ...billed, periodStartedAt: period.startedAt }, price)`
  - Said aloud: By the pricing of usage, create the usage of this billed request at this price.
  - Why: The class stays, as it already names the matter and fits the pattern; only build becomes the step with its model, an LlmUsage. There is no yield*, as nothing refuses. Cost: written inside usages.create(...), the word create stands twice, once pure and once storing, so the value is better named on its own line first.
  - Clashes: Class and file: the current unit, application/supporting/usage/domain/llm-usage/llm-usage-pricing.ts:36. Method: none in application, apps or kernel.
  - Reader 1 (sure 4, can refuse: no): does: Builds a usage record of one billed request, its cost computed at the given price. Answers: The usage record with its cost, unsaved Misleads: Little; Pricing suggests only a cost comes back, while createUsage gives the record.
  - Reader 2 (sure 4, can refuse: no): does: Makes the usage record of one billed request, its cost worked out from the price. Answers: An LLM usage with its cost Misleads: May read as storing the usage; 'pricing' could suggest it sets prices.
- **c14** `LlmRequestPricing.createUsage` (proposed by-what-it-answers): `const usage = LlmRequestPricing.createUsage({ ...billed, periodStartedAt: period.startedAt }, price)`
  - Said aloud: By the pricing of a request, create its usage at this price.
  - Why: More exact: the request is what is priced and the usage is what comes out, so class and method do not both say usage. Cost: a rename with a small gain, a file that no longer opens with its folder's model llm-usage, and a class near the kernel's LlmRequestUsage.
  - Clashes: none for class and file; near LlmRequestUsage, imported at application/supporting/usage/services/facade/user-llm-usage-meter.service.ts:3.
  - Reader 1 (sure 4, can refuse: no): does: Prices one language model request and builds its usage record in the period. Answers: The usage record with its cost Misleads: Little; 'usage' could be confused with a Run's usage.
  - Reader 2 (sure 4, can refuse: no): does: Makes the usage record of one language model request, costed at the given price. Answers: An LLM usage with its cost Misleads: May read as storing the usage.
- **c15** `LlmUsagePricing.priceRequest` (proposed by-what-it-answers): `const usage = LlmUsagePricing.priceRequest({ ...billed, periodStartedAt: period.startedAt }, price)`
  - Said aloud: Price this billed request at this price.
  - Why: The most natural sentence, and it avoids create for a value that is not stored. It breaks the pattern: the method names what goes in and not the usage that comes back, and it repeats the class's act.
  - Clashes: Class and file: the current unit, application/supporting/usage/domain/llm-usage/llm-usage-pricing.ts:36. Method: a runner-up in docs/tickets/2026-12-22-1158_chat-domain-unions/research/names/domain-units-names-and-shapes.md:511; not searched in the code (unverified).
  - Reader 1 (sure 3, can refuse: no): does: Computes the cost of one billed request at the given price. Answers: By the name a cost; by the variable a usage record with its cost Misleads: Suggests only an amount of money comes back, not a whole usage record.
  - Reader 2 (sure 4, can refuse: no): does: Works out what one language model request cost at the given price. Answers: By the verb a cost amount; the variable says a whole usage record with the cost Misleads: Suggests only a number comes back, not a full usage record.
- **c29** `BilledLlmRequest.price` (proposed by-the-business-moment): `const usage = BilledLlmRequest.price(billedRequest, tokenPrices)`
  - Said aloud: Price the billed request at these token prices.
  - Why: It follows the one-record half of the pattern strictly: the class is the thing and the method is what becomes of it. Cost: it is the type `LlmBilledRequest` with its words swapped, so one of the two would have to be renamed. That makes it clearly weaker than the first.
  - Clashes: no exact clash, 0 hits for the class and the file name. Near clash: type `LlmBilledRequest`, application/supporting/usage/domain/llm-usage/llm-usage-pricing.ts:12
  - Reader 1 (sure 3, can refuse: no): does: Computes the cost of a billed request from the token prices. Answers: By the name a price or cost; by the variable a usage record with it Misleads: 'price' reads as a getter or an amount, not as building a usage; BilledLlmRequest reads as a model.
  - Reader 2 (sure 4, can refuse: no): does: Prices one billed language model request at the token prices. Answers: A usage record with its cost, though the name suggests just the cost Misleads: Reads as returning a price or an amount, not a usage record.
- **c44** `LlmUsagePricing.createLlmUsage` (proposed by-what-the-caller-reads): `const usage = LlmUsagePricing.createLlmUsage(request, price)`
  - Said aloud: Find the user's period and the model's price; at pricing, create the usage from the request and the price; store the usage.
  - Why: The class already fits the pattern, a model and the moment it comes from, so only the empty `build` goes. The next line is `usages.create(usage)` (user-llm-usage-meter.service.ts:77), and the method names that model. Weak side: 'LLM usage' is said twice in one call.
  - Clashes: it is this unit's class today: application/supporting/usage/domain/llm-usage/llm-usage-pricing.ts:36; the method name has 0 hits
  - Reader 1 (sure 5, can refuse: no): does: Builds the usage record of one request with its cost at the given price. Answers: The LlmUsage record, unsaved Misleads: Little; create could suggest a stored row.
  - Reader 2 (sure 5, can refuse: no): does: Makes the usage record of one language model request, with its cost at the given price. Answers: An LLM usage with its cost Misleads: Slightly: 'create' may read as stored.
- **c45** `LlmRequestPricing.createLlmUsage` (proposed by-what-the-caller-reads): `const usage = LlmRequestPricing.createLlmUsage(request, price)`
  - Said aloud: Find the period and the price; price the LLM request and create its usage; store the usage.
  - Why: It is truer to what is priced, a billed request (`LlmBilledRequest`, llm-usage-pricing.ts:12), and drops the repetition. Weak side: the class no longer opens with the model that is written, and the file would not start with its folder's model.
  - Clashes: none: 0 hits for the class, no file
  - Reader 1 (sure 5, can refuse: no): does: Prices one language model request and builds its usage record. Answers: The LlmUsage record with its cost, unsaved Misleads: Little; create could suggest a stored row.
  - Reader 2 (sure 5, can refuse: no): does: Makes the usage record of one language model request, costed at the given price. Answers: An LLM usage with its cost Misleads: Slightly: 'create' may read as stored.
- **c46** `LlmUsageFactory.createLlmUsage` (proposed by-what-the-caller-reads): `const usage = LlmUsageFactory.createLlmUsage(request, price)`
  - Said aloud: Find the period and the price; create the usage from the request and the price; store the usage.
  - Why: By the owner's own definition it is a pure factory: it applies no policy, refuses nothing and answers one model. Then it is not a unit of this kind and takes the factories' name. Weak side: the name no longer says that the pricing happens here, the one rule inside.
  - Clashes: no class and no file in code; 8 hits, all in docs/tickets, as an earlier runner-up (research/names/domain-units-names-and-shapes.md:503)
  - Reader 1 (sure 5, can refuse: no): does: Builds a usage record from a request and a price. Answers: The LlmUsage record, unsaved Misleads: Hides that the cost is computed; only the price argument hints at it.
  - Reader 2 (sure 4, can refuse: no): does: Builds a usage record from the request and the price. Answers: An LLM usage, presumably with its cost Misleads: Hides that a cost is calculated; only the price argument hints at it.

Reader 1: a developer new to the project who has read only its glossary. Reader 2: a product person who knows the chat product and reads code a little.

## Each proposer's pattern

### by-what-it-answers

The class is a noun for the business matter whose rule decides here, never a bare model name, a doer (-er) or the act of the use case. The method is the step's verb plus the model it answers. The call therefore reads <matter>.<step><Model>(what it is about). A one-record unit is <Party><its part in the chat>: UserQuestion is what the user puts in, AssistantReply is what the assistant gives back, and every step of one matter is a method of its one class (retryRun, startRun, createMessage on AssistantReply). A composing unit opens with the model it works on and ends in the matter that joins the others, <FirstModel><Matter in -ion or -ing>: ChatContextCompaction, LlmUsagePricing. A new unit is named by three questions: whose matter is it, which step is taken, which model comes back. A refusal shows in the call as `yield*` on the Result; a call with no `yield*` cannot refuse. Fallback family, if the owner wants no new word: the chat's records as a whole, ChatMessages and ChatRuns, with the same method pattern; its classes say less. Two points for the owner. (1) `create…` for a value not yet stored follows parts 383 and 388, but the rule verb-marks-the-kind-of-work (names.md) still says `create` stores a new record, so that line needs an edit. (2) UserQuestion and 'compaction' have no glossary entry of their own and would need one. No name here was tested on a blind reader; that is unverified.

### by-the-business-moment

The class is the noun for the thing in the chat's life that this moment moves (never the act of the use case, never the doer), and the method is the verb for what becomes of it at that moment plus the record it makes or moves. All one-record units on the same thing are statics of its one class. The first picks share `ChatExchange`: openWithMessage, retryFailedRun, startOrAbandonRun, closeWithReply. A composing unit moves no record. It works a value out of several models, so its class is `<Model it works out or prices><noun of that work>` (`LlmUsagePricing`; `ChatContextCutter` is the owner's own pick and the one -er form), and its method is that work's verb plus its object or its condition (priceRequest, cutIfDue). To name the next unit, ask which thing in the chat's life moves, then what becomes of it and through which record. New glossary entry needed for the first picks: "Exchange: one user message and the assistant's reply to it, with every Run that answers it; open while its newest Run is active, closed once that Run is completed or failed; a chat has at most one open. Avoid: turn, round, conversation." Limits of this answer: calls are written with `yield* Effect.fromResult(...)`, as ask-message.use-case.ts:75 does today. A new record's id and times are left out, since who makes them is still open (lab.md, the note under part 383). Nobody has compiled or test-read any of these names.

### by-what-the-caller-reads

Class = `<Model><Moment>`: the model the caller's next line writes, plus one plain noun for the business moment it comes from (Intake, Retry, Pickup, Arrival, Pricing), never the method's own verb and never a doer (-er). Method = a verb plus what comes out: `create<Model>` for a new record, the domain's own verb plus the model for a changed one (`startOrAbandonRun`). A one-record unit takes the model of that record. A composing unit takes the model its parts are made into or taken from, and where no record comes out its method says what is done to the parts (`splitMessages`). So the call reads 'at <moment>, create <model> from <what I hold>', and the next line inserts or updates that model. The file is the class in kebab case, in the folder of the class's model. Three costs. (1) The method may share its name with the pure factory function behind it (`MessageFactory.createUserMessage` beside `MessageIntake.createUserMessage`): the class alone tells the checked call from the unchecked one, and calling the factory directly still compiles. (2) The refusal is not in the method's name: it shows in the `yield*` over a `Result` and only partly in the moment noun. (3) Intake, Pickup and Arrival are new words, so each needs a glossary line. Settled nowhere in what I read: where `ChatAsk.isNew` goes once the class `ChatAsk` goes; `ChatPolicy.isNew` was one earlier proposal's place (names-review.md, the comparison table, proposal D). None of these names was tried on a blind reader. The 'spoken' lines are my own reading. Clashes were checked by `git grep -n -i <Class>` and `git ls-files | grep -i <file>` over the whole tracked tree. No scratch file was written.

