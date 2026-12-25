# Names and shapes for the domain's services, policies, factories and drafts

Asked by the owner's parts 337, 338 and 340 (`request.md`), quoted whole in each agent's
brief. A workflow of seven agents, 1,964,327 tokens, 228 tool calls, about 32 minutes: three
`researcher`s (`opus high`) each proposing one table by a scheme of its own (A, a service an
act; B, a service a whole; C, the fewest instruction edits); a `reviewer` (`opus medium`)
reading each proposal's names alone, with no code, and saying what it takes each to do; a
`reviewer` (`opus medium`) holding the proposals to the rules; a `researcher` (`opus high`)
picking one table from the three and their two readings; a `reviewer` (`opus high`) as the
second reader, told to refute each row. The table was drawn over the first draft of L11's
Shape (`research/l11/domain-acts-shape-v1.md`) in a scratch copy and compared with the second.

Read here by the main session: this file whole. Not rerun here: every compile, probe and
search the agents cite. The three proposals and the two readings (about 290,000 characters)
are left out; each row's `why` names the scheme it came from and `blind` what the reader
with names alone made of it.

Counts: 90 rows; the second reader holds 73, holds 14 in part and refutes 3. Its verdicts
are the section `VERDICTS`, what it says the table missed the section `MISSED`. **The table
below is the picker's, before the second reader: where a verdict does not hold, the verdict
is what stands,** and `lab.md` (L11's Notes, the round that keeps this file) says how each
ends.

# PRINCIPLE
Name a unit for the act or the rule a person of the business would say, and its function by that act's verb, in the glossary's words alone. An act that can be refused has one domain service: `<Model><Act>`, the act as a noun, over one entity with the records under it (`ChatAsk.ask`), or `<FirstModel><Act>ing` over several entities (`LlmUsagePricing.price`); it never ends in a role noun of `services/`. A policy is named for its rule (`OneActiveRunPolicy`), or for the thing when it lists the several checks that thing passes (`WorktreePolicy`): `ensure…` answers nothing or the refusal, `is…` answers yes or no and narrows to the variant the factory takes. A factory is named for the model it makes and never refuses: it takes a model, a variant or a named value and answers a draft (`<Variant>Draft`, a record not stored yet), the next variant or a named outcome.

# PLACEMENT
Both levels are classes of statics in `domain/`: no `Context.Service`, no layer, no read, no write.

```
use case ─chat, text─▶ ChatAsk.ask                      domain/chat/chat-ask.ts
                         ├─ OneActiveRunPolicy.ensureNoActiveRun ─▶ RunActiveError
                         └─ MessageFactory.draftAsk              ─▶ UserMessageDraft
use case ─draft─▶ MessageRepository.insert
```

PRIMITIVE: one entity with the records under it, one service per act that can be refused.
- Name: `<Model><Act>`, a plain noun. File: `domain/<model>/<model>-<act>.ts`.
- May call: the policies, factories, value groups and models of that entity and of the records under it. Never another domain service.
- Chat has three: `ChatAsk` and `ChatRetry` in `domain/chat/`, `RunStart` in `domain/run/`.
- `ChatContextCutter` and `ChatContextBuilder` are not of this level. They refuse nothing, so they stay value groups, as `application/CLAUDE.md:67` already calls the cutter.

COMPOSING: several entities, or several primitive services.
- Name: `<FirstModel><Act>ing`. File: the folder of its first model, as you settled in part 134.
- May call: primitive services, policies, factories, value groups and models of any entity it spans. Never another composing service.
- Chat has none today and needs none: every act there starts from one chat or one Run.
- The act that would need one: a single verdict on an ask over the chat, the user's spend, the global budget and the user's active Runs. Today the use case and `RunLimiter` read and check these one after another.

USAGE: one composing service, `LlmUsagePricing`, over a usage and a price. No primitive one: its refusals are quotas, and the limiter that reads for a quota calls the policy itself.
USER, IDENTITY: neither level. Nothing there refuses by a rule of the domain.
SCRIPTS, KERNEL: policies only. Part 319 binds the services and drafts to the modules of `application/`.

TELLING THEM APART
- Primitive or composing: a plain act (Ask, Retry, Start) or an -ing word (Pricing). The folder does not tell. The -ing word must be told once, in one line of `application/CLAUDE.md`.
- Domain or `services/`: a unit of `services/` ends in a doer from a closed list (Limiter, Reader, Summariser and the rest) and is obtained by `yield*`. A domain service ends in an act and is called on its class.
- What the name alone does not tell: `ChatContextCutter` and `ChatContextBuilder` end in a doer and are pure. You picked both (part 93), so they stay.

Who calls them: use cases, controllers and `services/`. They call a factory directly only where no policy governs the act (`RunFactory.queue`, `complete`, `fail`, `MessageFactory.draftReply`).

# TABLE

## [chat|primitive service|rename] ChatAggregate (its ask) (domain/chat/chat-aggregate.ts) -> ChatAsk (domain/chat/chat-ask.ts)
- does: The user's ask of a chat: refused while a Run is active, else answers the message to store.
- sig: class of statics: ask, isFirst
- spoken: the chat's ask
- why (HEAD; A's and C's second choice): An ask is the glossary's noun for this act, and you already took this name for it (part 154).
- blind: Not read blind. The nearest name read, ChatAsker, was low: it could be the user. The verb ask was called business speech.
- runners-up: ChatAsker (A); ChatPreparer (B); ChatReply (C)

## [chat|primitive service|rename] ChatAggregate.ask (domain/chat/chat-aggregate.ts) -> ChatAsk.ask (domain/chat/chat-ask.ts)
- does: Runs the check, then answers the user's message as a draft, or the refusal.
- sig: ask(chat: Pick<Chat, 'id' | 'run' | 'userId'>, text: UserMessage['text']): Result<UserMessageDraft, RunActiveError>
- spoken: Ask this chat: plan a weekend in Lisbon.
- why (A's second choice; the signature is B's): The user asks a chat, the same verb as AskMessageUseCase.ask.
- blind: Read as ChatAsker.ask: refuses while a reply is active, else answers a user message waiting for its insert. Matches the body.
- runners-up: ChatAsker.ask; ChatPreparer.ask; ChatReply.ask

## [chat|primitive service|rename] ChatPolicy.isNew (ChatAsk.isNew at HEAD) (domain/chat/chat-policy.ts) -> ChatAsk.isFirst (domain/chat/chat-ask.ts)
- does: True while no ask has reached the chat, so this ask also has it titled.
- sig: isFirst(chat: Pick<Chat, 'run'>): boolean
- spoken: The chat's ask: is it the first?
- why (none: coined; B's second choice was FirstAskPolicy.isFirst): It is a question about the ask, and isNew on this class would say that the ask is new.
- blind: Not read blind. ChatAsker.isNew was low, 'the subject should be the chat'; NewChatPolicy.isNew was medium.
- runners-up: ChatAsk.isNew, as at HEAD; NewChatPolicy.isNew (B); ChatPolicy.isNew (C)

## [chat|primitive service|rename] ChatAggregate (its retry) (domain/chat/chat-aggregate.ts) -> ChatRetry (domain/chat/chat-retry.ts)
- does: The user's retry of a chat: only a failed newest Run is retried, by a new Run.
- sig: class of statics: retry
- spoken: the chat's retry
- why (HEAD; A's and C's second choice): Retry is the glossary's noun for this act, and you already took this name for it (part 156).
- blind: Not read blind. ChatRetrier was low, 'not a business word'.
- runners-up: ChatRetrier (A); ChatPreparer (B); ChatReply (C)

## [chat|primitive service|rename] ChatAggregate.retry (domain/chat/chat-aggregate.ts) -> ChatRetry.retry (domain/chat/chat-retry.ts)
- does: Answers the next Run of the failed Run's message as a draft, or the refusal, also for a chat with no Run.
- sig: retry(chat: Pick<Chat, 'run'>): Result<QueuedRunDraft, RunNotRetryableError>
- spoken: Retry this chat.
- why (A's and C's second choice): The chat itself says which Run is newest, so no caller can hand in an older one.
- blind: Read as ChatRetrier.retry: checks that the chat's Run failed, answers a new Run's draft or a refusal. Matches. The reader would rather say 'retry the reply'.
- runners-up: ChatRetrier.retry; ChatPreparer.retry; ChatReply.retry (read high)

## [chat|primitive service|rename] ChatAggregate (its startReply) (domain/chat/chat-aggregate.ts) -> RunStart (domain/run/run-start.ts)
- does: The workers' start of a user message's newest Run.
- sig: class of statics: start
- spoken: the Run's start
- why (A's second choice): It takes a Run and no chat, the glossary says the workers start it, and its answer is already called RunStartOutcome.
- blind: Not read blind. RunStarter was medium: 'starts a Run, taking a queued one to started'.
- runners-up: RunStarter (A); MessageReply (C's second choice); ChatPreparer (B)

## [chat|primitive service|rename] ChatAggregate.startReply (domain/chat/chat-aggregate.ts) -> RunStart.start (domain/run/run-start.ts)
- does: Starts a queued Run, abandons one a stopped worker left started, refuses an ended one.
- sig: start(newest: Run): Result<RunStartOutcome, RunNotFoundError>
- spoken: Start the newest Run.
- why (A's second choice; the shape is B's and C's): What starts is the Run; the outcome's two cases say that a start may end as abandoned.
- blind: Read as RunStarter.start: 'start the newest run, yes, a business sentence'. The reader guessed the refusal of a finished Run; the abandoned case showed only in the outcome.
- runners-up: RunStarter.start; ChatPreparer.startReply (read high); ChatReply.start (read high)

## [chat|primitive service|may go] ChatAggregate.completeReply (domain/chat/chat-aggregate.ts) -> MessageReply.complete (domain/message/message-reply.ts)
- does: Joins the assistant's stored message with its completed Run; its one caller reads only the Run.
- sig: complete(started: StartedRun, reply: { message: Omit<AssistantMessage, 'run'>; usage: RunUsage }): AssistantMessage
- spoken: Complete the message's reply.
- why (HEAD; A's second choice): If it goes, the use case calls RunFactory.complete; if it stays, it keeps the name you took at L2.62.
- blind: Read as ReplyCompletion.complete: answers the assistant's message with its completed Run. Matches the body.
- runners-up: ReplyCompletion.complete (A); ChatReply.complete (C)

## [chat|primitive service|may go] ChatAggregate.rename (domain/chat/chat-aggregate.ts) -> none: the controller writes the copy (controllers/user-chat-controller.ts)
- does: Copies the chat under its new title and time.
- sig: new Chat({ ...chat, title: Option.some(title), updatedAt })
- spoken: Rename the chat (UserChatController.renameChat).
- why (A, B, C): It decides no rule, so its caller writes it (parts 163, 165, 177; already settled by the review).
- blind: Read high as 'rename the chat'; that sentence stays on the controller's method.

## [chat|policy|rename] ChatPolicy (domain/chat/chat-policy.ts) -> OneActiveRunPolicy (domain/chat/one-active-run-policy.ts)
- does: Holds the rule that a chat has at most one active Run.
- sig: class of statics: ensureNoActiveRun
- spoken: the one-active-Run policy
- why (none: coined from A's OneReplyAtATimePolicy and its second choice OneRunPolicy): It says the rule as the glossary does ('A chat has at most one') and does not mix Reply with Run.
- blind: Not read blind. OneReplyAtATimePolicy was high ('a person of the business would state the rule so') but hard to type; ActiveRunPolicy was medium, with the right guess.
- runners-up: OneReplyAtATimePolicy (A); ActiveRunPolicy (B); OneRunPolicy (A's second)

## [chat|policy|keep] ChatPolicy.ensureNoActiveRun (domain/chat/chat-policy.ts) -> OneActiveRunPolicy.ensureNoActiveRun (domain/chat/one-active-run-policy.ts)
- does: Refuses with RunActiveError, naming the Run, while the newest one is queued or started.
- sig: ensureNoActiveRun(chat: Pick<Chat, 'run'>): Result<void, RunActiveError>
- spoken: Ensure the chat has no active Run.
- why (A, C): The glossary's words and the refusal's own.
- blind: High: refuses if the chat's Run is queued or started, else nothing. Matches.
- runners-up: ensureNone (B)

## [chat|policy|may go] RunPolicy (domain/run/run-policy.ts) -> RunRetryPolicy (domain/run/run-retry-policy.ts)
- does: Holds the rule on which Run may be retried.
- sig: class of statics: isRetryable
- spoken: the Run retry policy
- why (B): It names the rule; it goes only if you take a match inside ChatRetry instead of a policy.
- blind: Medium: 'the rule on which Runs may be retried; may be heard as retry counts and delays'. Matches.
- runners-up: FailedRunRetryPolicy (A); RunPolicy (C, read low)

## [chat|policy|may go] RunPolicy.ensureRetryable (domain/run/run-policy.ts) -> RunRetryPolicy.isRetryable (domain/run/run-retry-policy.ts)
- does: Tells whether a Run may be retried: a failed one alone.
- sig: isRetryable(run: Run): run is FailedRun, its type read off a table of all four statuses
- spoken: Is this Run retryable?
- why (A, B, C; the table is A's): A yes or no hands nothing back, yet it tells the compiler that the Run failed.
- blind: High: answers whether the Run failed and so may be retried. Matches.
- runners-up: ensureRetryable, with a factory that takes any Run

## [chat|policy|rename] the match inside ChatAggregate.startReply; RunPolicy.isActive in the second draft; RunPolicy.ensureActive at HEAD (domain/chat/chat-aggregate.ts) -> RunStartPolicy.isActive (domain/run/run-start-policy.ts)
- does: Holds the rule that a reply starts only through a queued or started Run.
- sig: isActive(run: Run): run is ActiveRun, from a table of all four statuses
- spoken: Run start policy: is this Run active?
- why (the class is coined; the static is A's, B's and C's): It gives the start a policy and a factory like the other two acts, and the table keeps the compile error on a new status that the match gave.
- blind: The static is high, 'is this run active, yes'. The class was not read blind.
- runners-up: ActiveRunReplyPolicy (A, read low); ActiveRunPolicy.isActive (B); the match inside RunStart.start, with no policy

## [chat|factory|keep] MessageFactory (domain/message/message-factory.ts) -> MessageFactory (domain/message/message-factory.ts)
- does: Makes a new message by who says it, as a draft.
- sig: class of statics: draftAsk, draftReply
- spoken: the message factory
- why (A, B, C): It says what it makes, and factories are your word (part 338).
- blind: High: makes new messages of the user and the assistant. Matches.

## [chat|factory|rename] MessageFactory.ask (domain/message/message-factory.ts) -> MessageFactory.draftAsk (domain/message/message-factory.ts)
- does: Makes the user's message in their chat, checking nothing.
- sig: draftAsk(chat: Pick<Chat, 'id' | 'userId'>, text: UserMessage['text']): UserMessageDraft
- spoken: Draft the ask in this chat.
- why (none: coined from A's draft): As ask(chat, text) it reads exactly like the act that checks first, and calling the wrong one compiles.
- blind: Not read blind. A's draft was medium, 'it does not say whose'; ask was medium, 'a factory that asks reads as sending'.
- runners-up: draft (A); ask, your pick of part 50 (B, C)

## [chat|factory|rename] MessageFactory.reply (domain/message/message-factory.ts) -> MessageFactory.draftReply (domain/message/message-factory.ts)
- does: Makes the assistant's message in the chat of the Run that wrote it.
- sig: draftReply(started: StartedRun, text: AssistantMessage['text']): AssistantMessageDraft
- spoken: Draft the reply of this started Run.
- why (A's name, C's input): The pair of draftAsk; the whole StartedRun refuses a queued Run, which the draft's pick of two fields let in.
- blind: High: 'answers the assistant's message waiting for its insert; natural'. Matches.
- runners-up: reply, your pick of part 50 (B, C)

## [chat|factory|keep] RunFactory (domain/run/run-factory.ts) -> RunFactory (domain/run/run-factory.ts)
- does: Makes a new Run's draft and each Run's next status.
- sig: class of statics
- spoken: the Run factory
- why (A, B, C): Your pick, and it says what it makes.
- blind: High: makes a Run in each of its states. Matches.

## [chat|factory|keep] RunFactory.queue (domain/run/run-factory.ts) -> RunFactory.queue (domain/run/run-factory.ts)
- does: Makes the first Run of a stored user message.
- sig: queue(message: Pick<UserMessage, 'chatId' | 'id' | 'userId'>): QueuedRunDraft
- spoken: Queue a Run for this message.
- why (A, B, C): Your pick (part 50); the input stays a pick, as a stored message has no Run yet.
- blind: High: a new queued Run waiting for its insert. Matches.

## [chat|factory|keep] RunFactory.retry (domain/run/run-factory.ts) -> RunFactory.retry (domain/run/run-factory.ts)
- does: Makes the next Run of the message a failed Run answered.
- sig: retry(failed: FailedRun): QueuedRunDraft
- spoken: Retry the failed Run.
- why (A, B, C): The name is yours; the input goes back from any Run to a failed one, so a skipped check does not compile.
- blind: High: takes a failed Run, answers a new queued draft for the same message. Matches.

## [chat|factory|keep] RunFactory.start (domain/run/run-factory.ts) -> RunFactory.start (domain/run/run-factory.ts)
- does: Moves a queued Run to started.
- sig: start(queued: QueuedRun): StartedRun
- spoken: Start the queued Run.
- why (A, B, C): Your pick; a variant in, the next variant out.
- blind: High, matches. The reader could confuse it with a service's start; the input tells them apart.

## [chat|factory|keep] RunFactory.complete (domain/run/run-factory.ts) -> RunFactory.complete (domain/run/run-factory.ts)
- does: Ends a started Run with its reply's message and usage.
- sig: complete(started: StartedRun, reply: Pick<CompletedRun, 'assistantMessageId' | 'usage'>): CompletedRun
- spoken: Complete the started Run with this reply.
- why (A, C for the input): Your pick; the reply's two fields are now read off the completed Run instead of written by hand.
- blind: High, matches.

## [chat|factory|keep] RunFactory.fail (domain/run/run-factory.ts) -> RunFactory.fail (domain/run/run-factory.ts)
- does: Ends an active Run with the full text of what ended it.
- sig: fail(active: ActiveRun, cause: Cause<unknown>): FailedRun
- spoken: Fail the active Run with this cause.
- why (A, B, C): Your pick.
- blind: High, matches.

## [chat|factory|rename] RunFactory.buildStartOutcome (domain/run/run-factory.ts) -> RunFactory.startOrAbandon (domain/run/run-factory.ts)
- does: Starts a queued Run, or fails one a stopped worker left started.
- sig: startOrAbandon(active: ActiveRun): RunStartOutcome
- spoken: Start or abandon the active Run.
- why (A): It says both results, in the words of the outcome's two cases.
- blind: High: 'a queued one is started, one already started is failed as abandoned'. Exact. The old name was low: 'nobody would say it'.
- runners-up: buildStartOutcome, your pick of part 212 (B, C)

## [chat|outcome|keep] RunStartOutcome (domain/run/run-factory.ts) -> RunStartOutcome (domain/run/run-factory.ts)
- does: What came of the start, with the Run as read and the Run to write.
- sig: Started { from: QueuedRun, to: StartedRun } | Abandoned { error: RunStartedError, from: StartedRun, to: FailedRun }
- spoken: the outcome of the Run's start
- why (A, B, C): It now names the answer of RunStart word for word.
- blind: High: started, or abandoned. Matches.

## [chat|draft|keep] UserMessageDraft (domain/message/message.model.ts) -> UserMessageDraft (domain/message/message.model.ts)
- does: The user's message before it is stored.
- sig: { author: 'user', chatId, text, userId }
- spoken: the user's message draft
- why (A, B, C): Your word (part 314) after the variant's name.
- blind: High and true, with one warning: it can be heard as text not yet sent.
- runners-up: NewUserMessage

## [chat|draft|keep] AssistantMessageDraft (domain/message/message.model.ts) -> AssistantMessageDraft (domain/message/message.model.ts)
- does: The assistant's message before it is stored.
- sig: { author: 'assistant', chatId, text, userId }
- spoken: the assistant's message draft
- why (A, B, C): The same form.
- blind: High, matches.
- runners-up: NewAssistantMessage

## [chat|draft|keep] MessageDraft (domain/message/message.model.ts) -> MessageDraft (domain/message/message.model.ts)
- does: Either message before it is stored.
- sig: UserMessageDraft | AssistantMessageDraft, by author
- spoken: a message draft
- why (A, B, C): The name you wrote in part 314.
- blind: High, matches.
- runners-up: NewMessage

## [chat|draft|keep] ChatDraft (domain/chat/chat.model.ts) -> ChatDraft (domain/chat/chat.model.ts)
- does: A new chat before it is stored; the controller makes it, as no rule does.
- sig: { context: Option<ChatContext>, title: Option<ChatTitle>, userId }, the first two none by default
- spoken: a chat draft
- why (A, B, C): Part 314 asks the same form for the chat.
- blind: High, matches; 'slightly odd' aloud.

## [chat|draft|keep] QueuedRunDraft (domain/run/run.model.ts) -> QueuedRunDraft (domain/run/run.model.ts)
- does: A new Run before it is stored; every new Run is queued.
- sig: QueuedRun's insert fields without createdAt, id and updatedAt
- spoken: a queued Run draft
- why (C): It follows <Variant>Draft like the message's, and it holds whether or not the other three go.
- blind: High: 'a new queued Run before it is stored; sayable, exact'. Matches.
- runners-up: RunDraft (A, B)

## [chat|draft|may go] StartedRunDraft, CompletedRunDraft, FailedRunDraft (domain/run/run.model.ts) -> the same names (domain/run/run.model.ts)
- does: Nothing makes one, tests included.
- sig: each status's insert fields without the minted ones
- spoken: a started, completed or failed Run draft
- why (A, B, C): No Run begins in these statuses, so the business has no such thing.
- blind: Low, all three: 'contradictory', 'heard as a draft that failed'.

## [chat|draft|may go] RunDraft (the union) (domain/run/run.model.ts) -> RunDraft (domain/run/run.model.ts)
- does: Joins the four Run drafts; the repository reads its insert type off it.
- sig: the four drafts, by status
- spoken: a Run draft
- why (C): It goes with the three, and the insert's type then comes from the model's own insert variants.
- blind: High in C: any new Run before it is stored. Matches.

## [chat|policy|keep] RunLimitPolicy (domain/run-limit/run-limit-policy.ts) -> RunLimitPolicy (domain/run-limit/run-limit-policy.ts)
- does: Holds the rule on how many Runs a user may have active at once.
- sig: class of statics: ensureBelowLimit
- spoken: the Run limit policy
- why (A, B, C): It is already named for its rule.
- blind: High, matches.

## [chat|policy|keep] RunLimitPolicy.ensureBelowLimit (domain/run-limit/run-limit-policy.ts) -> RunLimitPolicy.ensureBelowLimit (domain/run-limit/run-limit-policy.ts)
- does: Refuses a new Run to a user who has as many active Runs as the limit.
- sig: ensureBelowLimit(activeCount: number, { limit, userId }: { limit: RunLimit; userId: UserId }): Result<void, RunLimitReachedError>
- spoken: Ensure the active count is below the user's limit.
- why (B, C): The business has no word for the count, and A's UserActiveRuns was heard as a list of Runs.
- blind: High, matches.
- runners-up: ensureBelowLimit(active: UserActiveRuns, limit) (A)

## [chat|value and error|keep] RunLimit, RunLimitReachedError (domain/run-limit/run-limit.model.ts) -> the same names (domain/run-limit/run-limit.model.ts)
- does: The most Runs a user may have active, and the refusal at it.
- sig: a branded whole number above 0; { userId }, HTTP 429
- spoken: the Run limit; Run limit reached
- why (A, B, C): Both say it, and the error is on the wire.
- blind: High, both.

## [chat|policy|keep] ChatContextPolicy (domain/chat-context/chat-context-policy.ts) -> ChatContextPolicy (domain/chat-context/chat-context-policy.ts)
- does: Holds the rule on when a chat's context is due a cut.
- sig: class of statics: cutDueShare, buildSize, isCutDue
- spoken: the chat context policy
- why (A, C): Your own pick (part 93) and the one exception to naming a policy for its rule; ChatContextCutPolicy would stand beside Cut and Cutter and sound like both.
- blind: Medium: 'sayable but vague', with the right guess, its size.
- runners-up: ChatContextCutPolicy (B, read high)

## [chat|policy|rename] ChatContextPolicy.cutShare (domain/chat-context/chat-context-policy.ts) -> ChatContextPolicy.cutDueShare (domain/chat-context/chat-context-policy.ts)
- does: The share of the limit past which a cut is due.
- sig: 0.8
- spoken: the share at which a cut is due
- why (none: coined, as all three kept a name read low): The old name could also mean the share that is cut away, and it now pairs with isCutDue.
- blind: The old name was low in every scheme: the share that triggers, or the share cut off. The new one was not read.
- runners-up: cutShare (A, B, C)

## [chat|policy|rename] ChatContextPolicy.buildUsageTokensSize (domain/chat-context/chat-context-policy.ts) -> ChatContextPolicy.buildSize (domain/chat-context/chat-context-policy.ts)
- does: Adds a reply's prompt and output tokens: how large the context was.
- sig: buildSize(usage: ContextUsage): number
- spoken: The context's size at this usage.
- why (A, C): The old name stacks three nouns; build is the rules' verb for a derived value, and count is kept for stored records.
- blind: Medium: the context's size in tokens, matches; but 'nobody builds a size'.
- runners-up: buildContextTokens (B)

## [chat|policy|keep] ChatContextPolicy.isCutDue (domain/chat-context/chat-context-policy.ts) -> ChatContextPolicy.isCutDue (domain/chat-context/chat-context-policy.ts)
- does: Whether the context a reply used is past that share of the limit.
- sig: isCutDue(usage: ContextUsage, { tokensLimit }: { tokensLimit: number }): boolean
- spoken: Is a cut due?
- why (A, C): It is the question itself, and it is true of the body.
- blind: High, matches.
- runners-up: isDue (B)

## [chat|value|keep] ContextUsage, maxContextTokens (domain/chat-context/chat-context-policy.ts) -> the same names (domain/chat-context/chat-context-policy.ts)
- does: The two token counts that size a context, and the most it may hold.
- sig: Pick<RunUsage, 'outputTokens' | 'promptTokens'>; 1_000_000
- spoken: context usage; max context tokens
- why (A, B, C): Both say what they hold.
- blind: Medium and high, both match.

## [chat|factory|keep] ChatContextFactory (domain/chat-context/chat-context-factory.ts) -> ChatContextFactory (domain/chat-context/chat-context-factory.ts)
- does: Makes the context a cut leaves.
- sig: class of statics: compact
- spoken: the chat context factory
- why (A, B, C): It is named for what it makes, and you kept it (part 177).
- blind: Medium: makes a chat's context, matches; the reader could not tell it from the builder.

## [chat|factory|keep] ChatContextFactory.compact (domain/chat-context/chat-context-factory.ts) -> ChatContextFactory.compact (domain/chat-context/chat-context-factory.ts)
- does: Makes the context that opens with the summary and starts at the first message that remains.
- sig: compact(cut: Pick<ChatContextCut, 'remain'>, summary: string): ChatContext
- spoken: Compact the context by this cut and its summary.
- why (A, B, C for the input): The name stays; it now takes the cut its caller holds, not a loose list and a text called compacted.
- blind: Medium: takes what remains and a summary, answers the new context. Matches.

## [chat|value|keep] ChatContextCutter (domain/chat-context/chat-context-cutter.ts) -> ChatContextCutter (domain/chat-context/chat-context-cutter.ts)
- does: Decides where a chat's context is cut.
- sig: class of statics: cut
- spoken: the chat context cutter
- why (A, B, C): Your pick (part 93); it refuses nothing, so it is a value group and no domain service.
- blind: Medium: splits the messages into those to summarise and those to keep. Matches.

## [chat|value|keep] ChatContextCutter.cut (domain/chat-context/chat-context-cutter.ts) -> ChatContextCutter.cut (domain/chat-context/chat-context-cutter.ts)
- does: Answers the cut a reply calls for, or none.
- sig: cut(stored: StoredChatContext, { tokensLimit, usage }: { tokensLimit: number; usage: ContextUsage }): Option<ChatContextCut>
- spoken: Cut the stored context, if it is due.
- why (B, C): The messages and their context are one named thing the caller already holds.
- blind: High with this input; medium with the draft's loose pair.
- runners-up: cut(messages, { context, tokensLimit, usage }) (A)

## [chat|outcome|keep] ChatContextCut (domain/chat-context/chat-context-cutter.ts) -> ChatContextCut (domain/chat-context/chat-context-cutter.ts)
- does: What to summarise and what remains.
- sig: { remain: NonEmpty<Message>, toSummarise: ReadonlyArray<ContextMessage> }
- spoken: the chat context's cut
- why (A, B, C): The glossary's word, and both fields read plainly.
- blind: Medium, matches; one syllable away from Cutter.

## [chat|value|keep] StoredChatContext (services/chat-context-reader.ts) -> StoredChatContext (domain/chat-context/chat-context.model.ts)
- does: The kept context with the messages from where it starts, as read.
- sig: { context: Option<ChatContext>; messages: ReadonlyArray<Message> }
- spoken: the stored chat context
- why (B, C): Only its place changes: the domain now takes it and may not import services/.
- blind: Low: expected a ChatContext as stored. The name is already on your Later list.
- runners-up: leave it in services/ and keep the cutter's loose pair (A)

## [chat|value|keep] ChatContextBuilder, .build, .summaryLead (domain/chat-context/chat-context-builder.ts) -> the same names (domain/chat-context/chat-context-builder.ts)
- does: Makes what a reply sends the model: the summary, when there is one, before the messages.
- sig: build<M extends ContextMessage>(context: Option<ChatContext>, messages: ReadonlyArray<M>): ReadonlyArray<ContextMessage | M>; summaryLead: a fixed sentence
- spoken: Build the context from these messages.
- why (A, C): Your pick (part 93); two inputs stay, as the cutter passes only the messages it drops.
- blind: Medium: assembles what the model is sent, matches; it answers messages, not a ChatContext.
- runners-up: build(stored) (B), false at one of its callers

## [chat|value|keep] ChatContext (domain/chat-context/chat-context.model.ts) -> ChatContext (domain/chat-context/chat-context.model.ts)
- does: What a chat keeps of its context once cut.
- sig: { compacted: string, headMessageId: MessageId }
- spoken: the chat's context
- why (A, B, C): The glossary's word; its keys are stored, so they stay.
- blind: High, matches.

## [chat|model|keep] Chat, ChatTitle, maxTitleLength, ChatNotFoundError, ChatId (domain/chat/chat.model.ts, chat.util.ts) -> the same names (the same files)
- does: The chat with its newest Run, its title and the title's bound, the not-found, the id.
- sig: unchanged
- spoken: the chat, the chat's title, chat not found
- why (A, B, C): Each is the glossary's word or plain, and the error is on the wire.
- blind: High, all five.

## [chat|model|keep] Message, UserMessage, AssistantMessage, MessageNotFoundError, MessageId (domain/message/message.model.ts, message.util.ts) -> the same names (the same files)
- does: What the user or the assistant said, with its Run; the not-found; the id.
- sig: unchanged
- spoken: the user's message, the assistant's message
- why (A, B, C): The glossary's words.
- blind: High, all five.

## [chat|outcome|keep] AskedMessage (domain/message/message.model.ts) -> AskedMessage (domain/message/message.model.ts)
- does: A user's message as an ask stored it, always with its queued Run.
- sig: UserMessage's fields with run: QueuedRun
- spoken: the asked message
- why (A, B, C): The form did not change it and your parts 20 and 41 keep it, though it reads poorly alone.
- blind: Low: 'one asks a question, not a message'; the queued Run is not in the name.

## [chat|value|keep] ContextMessage (domain/message/message.model.ts) -> ContextMessage (domain/message/message.model.ts)
- does: A message as the language model is sent it.
- sig: { author, text }
- spoken: a context message
- why (A, B, C): Context is the glossary's word for what a reply sends.
- blind: Medium, matches.

## [chat|value|keep] MessageText, .isBlank, .buildOpening, .openingLength, textPattern (domain/message/message.util.ts) -> the same names (domain/message/message.util.ts)
- does: The pure steps on a message's text, and the text Postgres can store.
- sig: isBlank(text: string): boolean; buildOpening(text: string): string; openingLength: 2_000; textPattern: RegExp
- spoken: Is the text blank? The opening of this text.
- why (A, B, C): The form leaves them as they are, and textPattern is storage's limit with no business word.
- blind: isBlank high; buildOpening medium ('one takes an opening'); textPattern low.

## [chat|model|keep] Run, QueuedRun, StartedRun, CompletedRun, FailedRun, ActiveRun, activeRunStatuses, RunId (domain/run/run.model.ts, run.util.ts) -> the same names (the same files)
- does: The work of answering one user message, by its status, and the id.
- sig: unchanged
- spoken: a queued Run, an active Run
- why (A, B, C): You settled the statuses in part 56.
- blind: High, all eight.

## [chat|value|keep] RunFailure, RunUsage (domain/run/run.model.ts) -> the same names (domain/run/run.model.ts)
- does: Why a Run failed, and what its reply used.
- sig: { cause: string }; { cacheReadTokens, cacheWriteTokens, model, outputTokens, promptTokens }
- spoken: the Run's failure, the Run's usage
- why (A, B, C): Plain words, and stored.
- blind: High, both.

## [chat|error|keep] RunActiveError, RunNotRetryableError, RunNotFoundError (domain/run/run.model.ts) -> the same names (domain/run/run.model.ts)
- does: An ask refused, a retry refused, no Run or no active Run found.
- sig: { id: RunId } 409; {} 409; { where: { id } | { userMessageId } } 404
- spoken: Run active; Run not retryable; Run not found
- why (A, B, C): They are on the wire and carry the same words as the policies that lead to them.
- blind: Medium, high and high; all match.

## [chat|error|keep] RunStartedError (domain/run/run.model.ts) -> RunStartedError (domain/run/run.model.ts)
- does: Says that a worker started this Run and stopped before it ended.
- sig: { id: RunId }
- spoken: Run started error
- why (A, B, C): RunAbandonedError would say it better, but this name opens the text stored in a failed Run, which the Intent keeps.
- blind: Low: 'already started, or failed on start'.
- runners-up: RunAbandonedError, if the stored text may change

## [chat|entry|keep] index.ts (domain/index.ts) -> index.ts (domain/index.ts)
- does: Exports the ids, models and errors a wire shape reads.
- sig: unchanged
- spoken: not spoken
- why (A, B, C): No name it exports changes.
- blind: High, matches.

## [usage|composing service|keep] LlmUsagePricing (domain/llm-usage/llm-usage-pricing.ts) -> LlmUsagePricing (domain/llm-usage/llm-usage-pricing.ts)
- does: Turns one billed request and its model's prices into the usage to store.
- sig: class of statics: price
- spoken: the usage's pricing
- why (A, C for the level and name; B for the place): It spans a usage and a price, and its -ing word is the sign of the composing level.
- blind: Not read blind: the reader saw the chat's names alone, so this holds for every row below.
- runners-up: LlmUsageFactory (B); the same name at the root of domain/ (A, C)

## [usage|composing service|rename] LlmUsagePricing.build (domain/llm-usage/llm-usage-pricing.ts) -> LlmUsagePricing.price (domain/llm-usage/llm-usage-pricing.ts)
- does: Prices an answered request at its tokens, an unanswered one by an estimate.
- sig: price(request: LlmBilledRequest, prices: LlmTokenPrices): LlmUsageDraft
- spoken: Price this billed request at these prices.
- why (A's verb, C's parameter): To price is the act itself; bill is already the meter's act.
- blind: Not read blind.
- runners-up: priceRequest (C); bill (B); build

## [usage|draft|rename] typeof LlmUsage.jsonCreate.Type (LlmUsageFields in L4's Shape) (domain/llm-usage/llm-usage-pricing.ts) -> LlmUsageDraft (domain/llm-usage/llm-usage.model.ts)
- does: A usage before it is stored.
- sig: LlmUsage's insert fields without createdAt and id, a Schema.Class
- spoken: a usage draft
- why (A, B, C): The form of part 314.
- blind: Not read blind.
- runners-up: LlmUsageFields

## [usage|value|keep] LlmBilledRequest (domain/llm-usage/llm-usage-pricing.ts) -> LlmBilledRequest (domain/llm-usage/llm-usage-pricing.ts)
- does: One billed request, answered or known only by what it sent.
- sig: Answered { tokens, outcome, … } | Unanswered { bytes, maxTokens, … }
- spoken: a billed request
- why (A, B, C): Plain business words.
- blind: Not read blind.

## [usage|value|keep] LlmUsageCost, .build, .buildEstimated (domain/llm-usage/llm-usage-cost.ts) -> the same names (domain/llm-usage/llm-usage-cost.ts)
- does: What a request cost, or is estimated to have cost when no answer came.
- sig: build(usage: Pick<LlmUsage, the four token counts>, price: LlmTokenPrices): number; buildEstimated(unanswered: Pick<the Unanswered case of LlmBilledRequest, 'bytes' | 'maxTokens'>, price: LlmTokenPrices): number
- spoken: The usage's cost; the estimated cost of this unanswered request.
- why (B, C): The names match the stored costEstimated; only the loose pair becomes the unanswered request.
- blind: Not read blind.
- runners-up: LlmUsageCost.estimate (A)

## [usage|policy|rename] LlmUsageTotalsPolicy, .ensureBelow (domain/llm-usage-totals/llm-usage-totals-policy.ts) -> LlmUsageLimitPolicy.ensureBelowLimit (domain/llm-usage-limit/llm-usage-limit-policy.ts)
- does: Refuses once the user's spend reached their limit, until the period renews.
- sig: ensureBelowLimit(usage: Pick<UserLlmUsage, 'period' | 'totals'>, limit: LlmUsageLimit): Result<void, LlmUsageLimitReachedError>
- spoken: Ensure the user's usage is below the limit.
- why (B's name, A's input): One class held two rules; each now has its own, beside its error and in the words of RunLimitPolicy.ensureBelowLimit.
- blind: Not read blind; its twin RunLimitPolicy.ensureBelowLimit was high.
- runners-up: SpendPolicy (A); LlmUsageTotalsPolicy (C)

## [usage|policy|rename] LlmUsageTotalsPolicy.ensureBelowBudget (domain/llm-usage-totals/llm-usage-totals-policy.ts) -> LlmUsageGlobalBudgetPolicy.ensureBelowBudget (domain/llm-usage-global-budget/llm-usage-global-budget-policy.ts)
- does: Refuses once every user's spend reached the global budget, until the term renews.
- sig: ensureBelowBudget(totals: Pick<LlmUsageTotals, 'costNanousd'>, { budget, term }: { budget: LlmUsageLimit; term: Pick<LlmUsageGlobalBudgetTerm, 'endsAt'> }): Result<void, LlmUsageGlobalBudgetReachedError>
- spoken: Ensure the total spend is below the budget.
- why (B): The glossary keeps a user's limit and the global budget apart.
- blind: Not read blind.
- runners-up: SpendPolicy.ensureBelowBudget (A)

## [usage|factory|rename] LlmUsagePeriodState (domain/llm-usage-period/llm-usage-period-state.ts) -> LlmUsagePeriodFactory (domain/llm-usage-period/llm-usage-period-factory.ts)
- does: Makes the period a user's usage falls in.
- sig: class of statics: duration (24 hours), buildCurrent, buildEarliestStart
- spoken: the usage period factory
- why (A, B, C): It makes a period, and State told nobody that.
- blind: Not read blind.
- runners-up: LlmUsagePeriodState, no edit

## [usage|factory|keep] LlmUsagePeriodState.buildCurrent (domain/llm-usage-period/llm-usage-period-state.ts) -> LlmUsagePeriodFactory.buildCurrent (domain/llm-usage-period/llm-usage-period-factory.ts)
- does: Answers the period still open, else a new one that starts now.
- sig: buildCurrent(openStartedAt: Option<DateTime.Utc>, now: DateTime.Utc): LlmUsagePeriod
- spoken: Build the current period.
- why (B, C): Current is the glossary's word and that of its caller, getCurrent.
- blind: Not read blind.
- runners-up: continueOrOpen (A)

## [usage|factory|rename] LlmUsagePeriodState.buildOpenFrom (domain/llm-usage-period/llm-usage-period-state.ts) -> LlmUsagePeriodFactory.buildEarliestStart (domain/llm-usage-period/llm-usage-period-factory.ts)
- does: The time 24 hours ago: a period started after it is still open.
- sig: buildEarliestStart(now: DateTime.Utc): DateTime.Utc
- spoken: The earliest start of a period open now.
- why (A; C's second choice): 'Open from', said aloud, sounds like the moment something opens.
- blind: Not read blind.
- runners-up: buildEarliestOpenStart (B); buildOpenFrom (C)

## [usage|factory|rename] LlmUsageGlobalBudgetTermState, .buildCurrent (domain/llm-usage-global-budget-term/llm-usage-global-budget-term-state.ts) -> LlmUsageGlobalBudgetTermFactory.buildCurrent (domain/llm-usage-global-budget-term/llm-usage-global-budget-term-factory.ts)
- does: Makes the budget's term: the UTC day a time falls in.
- sig: buildCurrent(now: DateTime.Utc): LlmUsageGlobalBudgetTerm
- spoken: Build the budget's current term.
- why (B, C): The same reason and the same verb as the period's.
- blind: Not read blind.
- runners-up: openAt (A)

## [usage|factory|rename] UserLlmUsageState, .build (domain/user-llm-usage/user-llm-usage-state.ts) -> UserLlmUsageFactory.build (domain/user-llm-usage/user-llm-usage-factory.ts)
- does: Joins the totals, the period and the limit into what a user sees of their usage.
- sig: build(totals: LlmUsageTotals, { limit, period }: { limit: Option<LlmUsageLimit>; period: LlmUsagePeriod }): UserLlmUsage
- spoken: Build the user's usage from these totals.
- why (A, B): It makes the model UserLlmUsage, and it takes models in place of bare field objects.
- blind: Not read blind.
- runners-up: UserLlmUsageState, no edit

## [usage|value|may go] LlmUsageTotalsFields (domain/llm-usage-totals/llm-usage-totals.model.ts) -> LlmUsageTotals, the model, in its place (domain/llm-usage-totals/llm-usage-totals.model.ts)
- does: The totals as a bare object.
- sig: the existing model
- spoken: the usage totals
- why (A, B): Its only reader is the build above, which now takes the model.
- blind: Not read blind.

## [usage|value|rename] LlmPricePolicy, .diff (LlmPriceChanges in L4's Shape) (domain/llm-price/llm-price-policy.ts) -> LlmPriceChanges.diff (domain/llm-price/llm-price-changes.ts)
- does: Compares the listed prices with the stored ones and refuses nothing.
- sig: diff(listed: ReadonlyArray<LlmListedPrice>, stored: ReadonlyArray<Pick<LlmPrice, 'model' | keyof LlmTokenPrices>>): LlmPriceDiff
- spoken: The price changes between the listed and the stored.
- why (A, B): It is no policy, and L4 already has this name; it is a value group, as it calls no policy or factory.
- blind: Not read blind.
- runners-up: LlmPriceUpdate (C's second)

## [usage|outcome|rename] the unnamed { create, update } of diff (domain/llm-price/llm-price-policy.ts) -> LlmPriceDiff (domain/llm-price/llm-price-changes.ts)
- does: The prices a refresh adds and changes.
- sig: { create: ReadonlyArray<LlmListedPrice>; update: ReadonlyArray<LlmListedPrice> }
- spoken: the price diff
- why (A, B, C; the element type is the body's own): It names an answer that had no name, with the rule's two words inside.
- blind: Not read blind.

## [usage|value|rename] LlmModelPrice (LlmPriceFields in L4's Shape) (domain/llm-price/llm-price.model.ts) -> LlmListedPrice (domain/llm-price/llm-price.model.ts)
- does: What the pricing page lists for one model.
- sig: { model: LlmModel, cacheReadNanousd, cacheWriteNanousd, inputNanousd, outputNanousd }
- spoken: a listed price
- why (A, B): The page lists it and a refresh leaves an equal one unstored, so it is no draft of a record.
- blind: Not read blind.
- runners-up: LlmPriceDraft (C)

## [usage|model|keep] LlmUsage, LlmUsageId, LlmUsagePurpose, LlmModel, llmModels, Nanousd, NanousdFromUsd, LlmPrice, LlmPriceId, LlmTokenPrices, llmPriceDefaults, LlmUsageTotals, LlmUsagePeriod, LlmUsageGlobalBudgetTerm, LlmUsageLimit, LlmUsageLimitFromUsd, UserLlmUsage, LlmUsageLimitReachedError, LlmUsageGlobalBudgetReachedError, LlmPriceNotFoundError (domain/*/*.model.ts, *.util.ts) -> the same names (the same files)
- does: The module's models, values and errors.
- sig: unchanged
- spoken: the user's limit, the global budget, the period
- why (B): Each is a glossary word or a plain unit, and the two limits' errors are on the wire.
- blind: Not read blind.

## [user|draft|rename] UserCredentialFields (L6's Shape) (infra/data/user.repository.ts) -> UserCredentialDraft (domain/user/user.model.ts)
- does: A credential with its user's id, before it is stored.
- sig: { hash: UserSecretHash, kind: 'secret', userId: UserId }
- spoken: a user credential draft
- why (A, B, C): The same word as every record not stored yet; L6 may still keep a plain type, as no model declares the row.
- blind: Not read blind.
- runners-up: UserCredentialFields

## [user|model|keep] User, UserId, UserNotFoundError; UserCredential, UserSecretHash (L6's Shape) (domain/user/user.model.ts, user.util.ts) -> the same names (the same files)
- does: The user, the id, what a user is recognised by, its hash, and no user found.
- sig: unchanged
- spoken: the user's credential
- why (A, B, C): Glossary words; a new user has no field to draft, so there is no UserDraft.
- blind: Not read blind.

## [identity|model|keep] IdentityClaims, IdentityUnknownError, UserSecret, randomBytesPerSecret (domain/identity/identity.model.ts) -> the same names (domain/identity/identity.model.ts)
- does: Who a request says it is from, an unknown secret, the secret and its length.
- sig: unchanged
- spoken: the user's secret
- why (B, C): Glossary words.
- blind: Not read blind.

## [identity|value|may go] UserSecretBytes, .build (domain/identity/user-secret-bytes.ts) -> the same names (domain/identity/user-secret-bytes.ts)
- does: The bytes a secret's hash reads.
- sig: build(secret: UserSecret): Uint8Array
- spoken: The bytes of the user's secret.
- why (A, B, C): L6's Shape folds it into the authenticator; if it stays, its name is true.
- blind: Not read blind.

## [identity|outcome|keep] the unnamed { claims, secret } and { credential, secret } of L6's Shape (use-cases/recognise-user.use-case.ts, services/identity-authenticator.ts) -> unnamed until L6 (the same files)
- does: Two pairs, each answered to one caller.
- sig: unchanged
- spoken: not spoken
- why (A, which names neither): IssuedUserSecret would name one half of its pair, and the review already leaves both pairs to L6.
- blind: Not read blind.
- runners-up: RecognisedUser (B, C); IssuedUserSecret (B, C)

## [scripts|policy|rename] StagePolicy, .ensureKind (scripts/stage/stage-policy.ts) -> StageKindPolicy.ensureKind (scripts/stage/stage-kind-policy.ts)
- does: Refuses a stage of another kind than the command's.
- sig: ensureKind(stage: string, kind: StageKind): Result<void, StageKindError>
- spoken: Ensure the stage is of this kind.
- why (B): It holds one rule, so it is named for that rule; it stops handing the stage back (part 319).
- blind: Not read blind.
- runners-up: StagePolicy (A, C); ensureOfKind (A)

## [scripts|policy|keep] WorktreePolicy (scripts/worktree/worktree-policy.ts) -> WorktreePolicy (scripts/worktree/worktree-policy.ts)
- does: Lists the checks a worktree passes before a script changes it.
- sig: class of statics
- spoken: the worktree policy
- why (A, C): It holds many checks of one thing, so it is named for the thing.
- blind: Not read blind.
- runners-up: WorktreeRemovalPolicy with StageNamePolicy (B)

## [scripts|policy|rename] WorktreePolicy.ensureStage (scripts/worktree/worktree-policy.ts) -> WorktreePolicy.ensureStageName (scripts/worktree/worktree-policy.ts)
- does: Refuses a stage name that Alchemy's CLI does not take.
- sig: ensureStageName(stage: string): Result<void, StageInvalidError>
- spoken: Ensure the worktree's stage name is valid.
- why (A, C): The old name sounds as if it made a stage, and the check is of the name.
- blind: Not read blind.
- runners-up: StageNamePolicy.ensureValid (B)

## [scripts|policy|rename] WorktreePolicy.ensureHoldsNone (scripts/worktree/worktree-policy.ts) -> WorktreePolicy.ensureHoldsNoWorktree (scripts/worktree/worktree-policy.ts)
- does: Refuses a tree with another worktree inside it.
- sig: ensureHoldsNoWorktree(tree: string, worktrees: ReadonlyArray<Pick<Worktree, 'tree'>>): Result<void, WorktreeNestedError>
- spoken: Ensure the tree holds no other worktree.
- why (C): The old name did not say none of what.
- blind: Not read blind.
- runners-up: ensureNoneInside (A)

## [scripts|policy|keep] WorktreePolicy.ensureLinked, .ensureOutside, .ensureClean; .ensureUnlocked (L7's Shape) (scripts/worktree/worktree-policy.ts) -> the same names (scripts/worktree/worktree-policy.ts)
- does: Refuse the main tree, the tree the command runs in, a tree with uncommitted work, a locked tree.
- sig: ensureLinked(tree: string, dirs: WorktreeGitDirs); ensureOutside(tree: string, here: string); ensureClean(tree: string, { status }: { status: string }); ensureUnlocked(worktree: Pick<Worktree, 'lock' | 'tree'>); each Result<void, its error>
- spoken: Ensure the tree is linked; that we are outside it; that it is clean; that it is unlocked.
- why (A, B, C): Git's own words, in L7's shapes.
- blind: Not read blind.

## [scripts|policy|may go] WorktreePolicy.ensureFlociImage (scripts/worktree/worktree-policy.ts) -> the same name (scripts/worktree/worktree-policy.ts)
- does: Refuses a reset that would recreate floci from another image.
- sig: unchanged
- spoken: Ensure floci's image is the pinned one.
- why (A): L7's Shape removes it.
- blind: Not read blind.
- runners-up: ensureSameFlociImage (C)

## [scripts|value|rename] WorktreePolicy.ensureListed (L7's Shape) (scripts/worktree/worktree-policy.ts) -> WorktreeState.findListed (scripts/worktree/worktree-state.ts)
- does: Finds the tree in git's list.
- sig: findListed(tree: string, worktrees: ReadonlyArray<Worktree>): Option<Worktree>
- spoken: Find this tree in the list.
- why (A): The caller does not have the worktree yet, so it is a lookup; the service raises WorktreeNotFoundError.
- blind: Not read blind.
- runners-up: no unit, the find written in the service (C)

## [scripts|step|keep] ensureNameFree (L7's Shape); ensureSuccess (scripts/worktree/worktree.service.ts; scripts/scripts-program.service.ts) -> the same names (the same files)
- does: Refuse a link name already taken; fail when a program exits non-zero.
- sig: ensureNameFree(link: string): Effect<void, WorktreeNameTakenError>; ensureSuccess<E>(exitCode: Effect<ExitCode, E>): Effect<void, ChildExitError | E>
- spoken: Ensure the name is free; ensure the program succeeded.
- why (A, C): The names are true; both stop handing a value back (part 319).
- blind: Not read blind.

## [kernel|policy|keep] LlmCall.ensureFinished (kernel/llm/llm-call.ts) -> LlmCall.ensureFinished (kernel/llm/llm-call.ts)
- does: Fails an answer that the language model did not finish.
- sig: ensureFinished(answer: { finishReason: FinishReason }): Result<void, LlmError>
- spoken: Ensure the answer is finished.
- why (B, C): The name is true; it now checks the answer and hands nothing back, and LlmCall.ask taps it.
- blind: Not read blind.
- runners-up: failUnfinished (A)

## [kernel|policy|keep] LlmCall, .ask, .retry, .failAsLlmError, .isTransportError; private isFinished, isRetryableSoon, isWorthRetrying (kernel/llm/llm-call.ts) -> the same names (kernel/llm/llm-call.ts)
- does: How the app calls a language model: its retries, its one error, its finish.
- sig: unchanged
- spoken: Ask the language model.
- why (A, C): The glossary already sets it apart from a policy of the domain.
- blind: Not read blind.

# CALL SITE
```diff
 // ask-message.use-case.ts · ask
-const draft = yield* Effect.fromResult(ChatAggregate.ask(chat, text))
+const draft = yield* Effect.fromResult(ChatAsk.ask(chat, text))
 yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
 const message = yield* createMessage(draft) // inserts it, then RunFactory.queue(stored)
 // … the message's event is sent …
-if (!ChatPolicy.isNew(chat)) return userMessage
+if (!ChatAsk.isFirst(chat)) return userMessage

 // retry-message.use-case.ts · retry
-const draft = yield* Effect.fromResult(ChatAggregate.retry(chat))
+const draft = yield* Effect.fromResult(ChatRetry.retry(chat))
 yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
 const queued = yield* runs.insert(draft)

 // reply-to-message.use-case.ts · withRun
-const outcome = yield* Effect.fromResult(ChatAggregate.startReply(newest))
+const outcome = yield* Effect.fromResult(RunStart.start(newest))
 const started = yield* Match.valueTags(outcome, { Abandoned: …, Started: … })
 // · answer
-const due = ChatContextCutter.cut(current.messages, {
-  context: current.context, tokensLimit: chatContextTokensLimit, usage: answered.usage })
+const due = ChatContextCutter.cut(current, {
+  tokensLimit: chatContextTokensLimit, usage: answered.usage })
 // · completeRun, if completeReply goes
-const message = yield* messages.insert(MessageFactory.reply(started, answered.text))
-const replied = ChatAggregate.completeReply(started, { message, usage: answered.usage })
-yield* runs.update(replied.run, { id: started.id, status: [started.status] })
+const message = yield* messages.insert(MessageFactory.draftReply(started, answered.text))
+const completed = RunFactory.complete(started, {
+  assistantMessageId: message.id, usage: answered.usage })
+yield* runs.update(completed, { id: started.id, status: [started.status] })
```

# RETRY SHAPE
A shape exists that keeps both a policy and a factory that takes a failed Run. The policy answers yes or no, and its yes carries the type. The type is read off a table that names all four statuses.

```ts
// domain/run/run-retry-policy.ts
const retryable = {
  completed: false, failed: true, queued: false, started: false,
} as const satisfies Record<Run['status'], boolean>

/** Only a failed Run is retried. */
export class RunRetryPolicy {
  static readonly isRetryable = (
    run: Run,
  ): run is Extract<Run, { readonly status: ConditionalKeys<typeof retryable, true> }> =>
    retryable[run.status]
}

// domain/run/run-factory.ts
static readonly retry = (failed: FailedRun): QueuedRunDraft =>
  new QueuedRunDraft(Struct.pick(failed, ['chatId', 'userId', 'userMessageId']))

// domain/chat/chat-retry.ts
static readonly retry = (chat: Pick<Chat, 'run'>): Result.Result<QueuedRunDraft, RunNotRetryableError> =>
  chat.run.pipe(
    Option.filter(RunRetryPolicy.isRetryable),
    Result.fromOption(() => new RunNotRetryableError()),
    Result.map((failed) => RunFactory.retry(failed)),
  )

// domain/run/run-start.ts: the start in the same form, RunStartPolicy.isActive over its own table
static readonly start = (newest: Run): Result.Result<RunStartOutcome, RunNotFoundError> =>
  Result.liftPredicate(newest, RunStartPolicy.isActive,
    ({ userMessageId }) => new RunNotFoundError({ where: { userMessageId } }),
  ).pipe(Result.map((active) => RunFactory.startOrAbandon(active)))
```

`ConditionalKeys` is type-fest's, which `domain/` may import for types.

What it keeps
- A policy for each of the three acts, and one place for the retry's refusal: a chat with no Run and a Run that did not fail leave by the same line.
- The proof by type. Each of these edits was refused by the compiler when I tried it:
  - `started: true` in the retry's table: TS2345
  - a status left out of the table: TS2741
  - the check dropped from `ChatRetry.retry`: TS2345
  - `completed: true` in the start's table: TS2345
  - `RunFactory.retry(run)` on any Run
- `choice-over-a-closed-set-is-total` as it stands, with no edit: every status has its row. The second draft's `Run.isAnyOf(['failed'])` needs that rule widened, and refuses a new status without anyone being asked.

What it gives up
- "Policies ensure and void or error" (parts 294, 307) for two of the three acts: the policy answers yes or no, and the service raises the refusal.
- About six lines a policy more than `Run.isAnyOf(['failed'])`.
- The compiler trusts the predicate's one-line body, as it does any type guard.

What it does not close: the ask. `MessageFactory.draftAsk(chat, text)` called with no check still compiles; only a test holds that, and the different verb makes the slip visible.

# INSTRUCTION LINES

- application/CLAUDE.md:10-11
  now: never a model, rule groups `<model>-<kind>.ts`, a domain service `<first-model>-<operation>.ts`), `use-cases/`
  would: never a model, and the rule groups and domain services, each file its class's name in kebab case), `use-cases/`
- application/CLAUDE.md:65-69 (the file is at its cap of 120 lines, so five lines stay five)
  now: - Rule groups by kind: `<Model>Policy` (`ensure…`, `is…`, `build…` of what they compare); `<Model>Factory` (the moves, named for the act, and `build…`, an act's outcome included); `<Model><Value>` for one value (`build`, or the value's own verb: `<Model>Cutter.cut`); a domain service `<FirstModel><Operation>` over several models (`ensureAllowed`, `is…`, `build…`, the act's verb); in usage also `<Model>State`.
  would: - Rule groups by kind: `<Rule>Policy`, named for its rule (`ensure…`, `is…`, `build…` of what they compare); `<Model>Factory` (drafts, moves and outcomes, each its act's verb, else `build…`); `<Model><Value>` for one value (`build`, `diff`, or its own verb: `<Model>Cutter.cut`). A domain service, pure statics called on the class: `<Model><Act>` over one model with the records under it (`<Model>Ask.ask`), `<FirstModel><Act>ing` over several; never a service role's noun. (Five lines. Until L4 lands, usage's `<Model>State` needs its clause kept.)
- CLAUDE.md (root), Code, the line on domain-driven design
  now: a module's service is a `Context.Service` with its `Layer`
  would: a module's service is a `Context.Service` with its `Layer`, a domain service a class of statics
- .claude/rules/principles/business-rules.md:14-16, business-rule-is-pure, Subject
  now: a rule group over two or more models owned by none of them (a domain service, its functions statics, no service of the context)
  would: The second draft's text (domain-acts-rules-v2.diff), with one change: 'A policy is a model's checks' → 'A policy holds a rule's checks'.
- .claude/rules/principles/business-rules.md:22-25, Requirement
  now: so an act that can refuse is a check and a build apart, the build taking what the check hands back (`OrderReorder.decide(order)` → `OrderReorder.ensureAllowed(order)`, then `OrderReorder.buildFields(shipped)`)
  would: the check in a policy, the value it lets be made in a factory, which refuses nothing; an act that can refuse is one static of a domain service, which runs the act's policies and answers what the factory made, or the refusal (the check, then the build in a use case → `OrderReorder.reorder(order)`)
- .claude/rules/principles/business-rules.md:28-30, Requirement
  now: The unit that writes reads what the rule needs, composes its pieces and writes; the repository and the model hold no rule, and a rule group over several models reads nothing.
  would: The unit that writes reads what the rule needs, calls the act and writes; the repository and the model hold no rule, and no group that holds rules reads or writes.
- .claude/rules/principles/business-rules.md:62-64, status-move-is-a-typed-function
  now: The check before a move fails with a typed failure named for what refuses (`OrderShippedError`) and hands back the record narrowed to the variant the move takes.
  would: Before a move, the record is narrowed to the variants the move takes, and any other is answered with a typed failure named for what refuses (`OrderShippedError`).
- .claude/rules/principles/names.md:69-73, verb-marks-the-kind-of-work
  now: `build` derives a domain value from others (…, the fields a write stores); `ensure` checks a condition and fails when it does not hold, handing back nothing or the value it checked, narrowed by the check (…); `is`/`has` is a predicate
  would: `build` derives a domain value from others (a total, a label, a list with one item added); `ensure` checks a condition, fails when it does not hold and hands back nothing; `is`/`has` is a predicate, which may narrow the value to the variants it admits
- .claude/rules/effect/modules.md:102-103, pure-code-returns-plain-values
  now: a check that refuses returns a `Result` of the value it hands back and its failure
  would: one that refuses returns a `Result` of what it answers, if anything, and its failure
- .claude/rules/principles/arguments.md:30-31 and :44-47
  now: The fields a repository's insert takes are `<Model>Fields`, the model's insert variant without what the repository generates … (`OrderFields`, built by `OrderFactory` and `OrderReorder`, in the order's model file)
  would: The second draft's text: `<Model>Fields` read off the drafts where each variant has one, and a draft declared in its model's file. No name of this table changes it.
- .claude/rules/typescript/typescript.md:20 and :52 (examples: not false, but they show a policy named for its model)
  now: `OrderPolicy.maxLines`; `OrderPolicy.ensureOpen(order)`, `OrderPolicy.maxLines`
  would: `OrderSizePolicy.maxLines`; `OrderSizePolicy.ensureWithinSize(order)`, `OrderSizePolicy.maxLines`
- scripts/CLAUDE.md:31 (with L7)
  now: A stage runs under its kind's commands alone (`StagePolicy.ensureKind`)
  would: A stage runs under its kind's commands alone (`StageKindPolicy.ensureKind`)
- docs/knowledge/glossary.md:491-493, Domain service
  now: A group of pure rules over two or more models that none of them owns, named for its first model and its operation, `<FirstModel><Operation>` (`ChatAsk`, `ChatRetry`): statics that read nothing
  would: A pure act of `domain/` that runs its policies and answers what a factory made, or the refusal: over one entity with the records under it, `<Model><Act>` (`ChatAsk`, `ChatRetry`, `RunStart`), or over several, `<FirstModel><Act>ing` (`LlmUsagePricing`): statics that read nothing
- docs/knowledge/glossary.md:440-443, Policy
  now: A model's checks before a write, `<Model>Policy`, each an `ensure<Rule>`, a `Result` that is a refusal, or nothing or the value it checked, narrowed where the check narrows it, or an `is<Rule>`
  would: A rule before a write, named for what it says (`OneActiveRunPolicy`), or for the thing whose several checks it lists: each an `ensure<Rule>`, a `Result` of nothing or the refusal, or an `is<Rule>`, which may narrow to the variant an act needs
- docs/knowledge/glossary.md:424-428, Rule
  now: a model's by its kind (a Policy, a Factory, a State) or an operation's over several models (a domain service) … A check that can refuse and the build that follows it are two rules.
  would: a policy's, a factory's or a value's; a domain service combines them for one act. A check that can refuse and the value it lets be made are two rules.
- docs/knowledge/glossary.md:432-434, State (with L4), and a new entry, Draft
  now: a user's usage against its limits, `UserLlmUsageState.build`; no entry for Draft
  would: a user's usage against its limits, `UserLlmUsageFactory.build`. Draft: a new record as an act makes it, before its insert mints its id and times (`UserMessageDraft`). Not a text the user has typed and not sent.
- docs/knowledge/architecture.md:239, the row Domain service
  now: a rule group over two or more models, owned by none of them: pure, named `<FirstModel><Operation>` (`ChatAsk`) | `domain/<first-model>/`
  would: pure statics that combine an act's policies and factories, over one model with the records under it (`ChatAsk`) or over several (`LlmUsagePricing`) | `domain/<first-model>/`
- docs/knowledge/architecture.md:322
  now: `application/core/chat/domain/chat/chat-ask.ts`, `domain/run/run-factory.ts`, `domain/run/run-policy.ts` | `ChatAsk`, `RunFactory`, `RunPolicy`
  would: `application/core/chat/domain/chat/one-active-run-policy.ts`, `domain/run/run-factory.ts`, `domain/run/run-retry-policy.ts` | `OneActiveRunPolicy`, `RunFactory`, `RunRetryPolicy`
- docs/knowledge/architecture.md:324
  now: `ChatAsk`, the rules of an ask over a chat, its message and its Run, statics with no layer
  would: `ChatAsk`, the ask of a chat: its policy, then its message's draft, statics with no layer (file and name stay)
- docs/knowledge/architecture.md:91 (with L4)
  now: only a model folder's `.model`, `-state` and `.util` files, never a rule group but a `-state`
  would: only a model folder's `.model` and `.util` files, never a rule group
- docs/knowledge/architecture.md:354 (with L7)
  now: `stage-policy.ts` … `StagePolicy`, which stage kind a command takes
  would: `stage-kind-policy.ts` … `StageKindPolicy`, which stage kind a command takes
- docs/knowledge/database.md:352
  now: [*] --> queued: RunFactory.queue, ChatRetry.buildRunFields (AskMessageUseCase, RetryMessageUseCase)
  would: [*] --> queued: RunFactory.queue, RunFactory.retry (AskMessageUseCase, RetryMessageUseCase)
- docs/knowledge/database.md:98-100
  now: (`RunFields<S>`, `MessageFields<A>`, `ChatFields`), as the domain's rules build them or a caller writes them
  would: the same, 'as a draft or as plain fields' (the second draft edits it; no name of this table changes it)
- docs/knowledge/roadmap.md:615
  now: (the ask's and the retry's `ensureAllowed`)
  would: (`ChatAsk.ask`, `ChatRetry.retry`)
- docs/knowledge/roadmap.md:680
  now: The reply's start (`RunFactory.buildStartOutcome` in `application/core/chat/domain/run/run-factory.ts`)
  would: The reply's start (`RunFactory.startOrAbandon` in the same file)
- docs/knowledge/roadmap.md:930 (with L7) and :963-965 (with L4)
  now: `StagePolicy.ensureKind`; `LlmUsagePeriodState.duration` … `llm-usage-period-state.ts:7`
  would: `StageKindPolicy.ensureKind`; `LlmUsagePeriodFactory.duration` … `llm-usage-period-factory.ts`
- docs/knowledge/ai.md:136 and :146 (with L4)
  now: `LlmUsagePricing.build`; `LlmPricePolicy.diff`
  would: `LlmUsagePricing.price`; `LlmPriceChanges.diff`
- docs/knowledge/testing.md:29
  now: domain service            its rule over several models, its edge values     unit
  would: domain service            its act: the value made and each refusal          unit
- .misc/readme/build.py:458 and the generated .misc/readme/module-design.svg:61
  now: `ChatAsk` `ChatRetry` `RunPolicy`
  would: `ChatAsk` `ChatRetry` `RunStart`

# FOR THE OWNER

- Q: How is the unit that runs an act named? The reader who saw names alone found all three proposals' class names unclear (ChatAsker, ChatPreparer, ChatReply).
  options: (a) One per act, by the act's noun: ChatAsk.ask, ChatRetry.retry, RunStart.start. The first two are your own names and their files stay; class and verb repeat each other, as in your ChatContextCutter.cut || (b) One per act, by the doer, like the services in services/: ChatAsker.ask, ChatRetrier.retry, RunStarter.start. The nearest reading of 'name it as regular services', but the name no longer shows that the unit is pure, and 'retrier' is hard to say || (c) One per chat: ChatPreparer.ask, .retry, .startReply. One file, but nobody says 'preparer', and it goes back on part 16 (a group per act)
  pick: (a)
- Q: Four functions you named or accepted earlier read badly alone. Do they change?
  options: (a) Yes: MessageFactory.ask and .reply become draftAsk and draftReply, RunFactory.buildStartOutcome becomes startOrAbandon, ChatAsk.isNew becomes isFirst || (b) No: all four stay. Then MessageFactory.ask(chat, text) looks the same as ChatAsk.ask(chat, text), and a call of the wrong one skips the check and compiles
  pick: (a)
- Q: May a policy answer yes or no where the act needs one kind of Run (the retry, the start), and the service raise the error?
  options: (a) Yes, over a table of all four statuses: a skipped check, a wrong status and a new status each fail to compile; about six lines more a policy; no rule on choices changes || (b) Yes, by one line, Run.isAnyOf(['failed']), as the second draft has it: shorter, but a new status is refused silently and the rule on choices must be widened || (c) No, every policy answers nothing or an error (parts 294, 307 to the letter): RunFactory.retry then takes any Run, and only tests catch a skipped check
  pick: (a)

# BENDS
- Part 338, 'name it as regular services': read as the project's pattern for a domain service (the act's noun), not as the doer nouns of services/. Question 1 puts it to him.
- Parts 294 and 307, 'policies ensure and void or error': RunRetryPolicy and RunStartPolicy answer yes or no, and the service raises the refusal. Question 3.
- Part 50: MessageFactory.ask and reply become draftAsk and draftReply; RunFactory's five verbs stay. RunStart, accepted there, returns with start in place of decide. Question 2 for the first half.
- Part 156: isNew becomes isFirst, on the same class ChatAsk. ChatRetry stays. Question 2.
- Part 212, answers 1 and 4: RunPolicy.ensureActive becomes RunStartPolicy.isActive; buildStartOutcome becomes startOrAbandon; the check and the outcome, split there, are again behind one call, RunStart.start.
- Part 143: one call that checks and makes is back, the form he called 'wrong' of MessageAsk.decide; his part 307 already took this knowingly.
- Parts 145 to 154: the name ChatAsk stays; its ensureAllowed and buildMessageFields become one ask (already replaced by part 307).
- Parts 166 and 167: MessageReply goes unless completeReply stays (already undone by part 307).
- Part 314, 'new type and union': a Run gets one draft if the three unused ones go, and a price is a listed price, no draft. The first is already a question of the second draft, as is completeReply; neither is counted here.
- Part 337, 'and for other things too': ChatContextPolicy keeps its model's name, as he picked it himself (part 93).
- Parts 91 to 93: the names stay; ChatContextCutter.cut takes the stored context whole, and cutShare becomes cutDueShare.
- Part 134 is followed, not bent: folders by model, LlmUsagePricing stays in domain/llm-usage/. A and C would have moved it to the root of domain/.
- L4's, L6's and L7's drafted Shapes: the three State groups become factories, LlmUsageTotalsPolicy splits in two, LlmUsageFields, LlmPriceFields and UserCredentialFields are renamed, StagePolicy becomes StageKindPolicy, ensureListed becomes WorktreeState.findListed. Part 319 already has these Shapes redrawn once the chat is settled.
- business-rule-is-pure (strict; .claude/rules/principles/business-rules.md:14-30): a domain service over one entity, and one call per act in place of a check and a build apart.
- status-move-is-a-typed-function (:62-64): the check no longer fails and hands back the narrowed record; it narrows, and the service refuses. The strict part holds: a move is still typed from its variant.
- method-applies-its-own-rules (strict), for the ask alone: a use case that calls MessageFactory.draftAsk skips the rule and compiles; part 307 took that cost.
- verb-marks-the-kind-of-work (form): ensure hands back nothing (part 319) and an is may narrow. draftAsk, draftReply, startOrAbandon and price use its clause 'Domain act: its own verb'.
- application/CLAUDE.md:10-11 and :65-69: the patterns <Model>Policy, <FirstModel><Operation> over several models, and <Model>State.
- Not bent: choice-over-a-closed-set-is-total, as both policies read a table of every status.

# UNVERIFIED
- Checked by a run: I drew every chat name and shape of the table over a copy of the draft (/private/tmp/claude-501/s/081770698815/scratchpad/names3-table) and type-checked its domain, use cases, services, controllers and infra with the project's compiler and settings, its Effect plugin included: exit 0. Usage's domain folder with its new names: exit 0. The three acts were run once under Bun over no Run and each status, and answered as the table says.
- Checked by a run: the wrong edits listed in the retry's shape, and four wrong calls marked as expected errors, are each refused by the compiler.
- Checked by git grep -nw outside docs/tickets: none of the new names I searched has a hit in the project's own files; ChatAsk and ChatRetry exist and are kept. RunStart appears as a word in 6 vendored files and isFirst in 11. RunStartPolicy was searched in .ts and .md files only.
- Not read blind: ChatAsk, ChatRetry, RunStart, OneActiveRunPolicy, RunStartPolicy, draftAsk, isFirst, cutDueShare, and every name outside the chat. Each row gives the nearest name that was read. A second blind reading of these is owed before you rely on how they sound.
- Not compiled: the chat's tests (they still name the draft's units), usage's callers, and every signature of user, identity, scripts and kernel; those are written from reading the code and the lab file.
- Not run: the lint, any unit or integration test, make check, make doc-lint. LlmUsageCost now takes a type from the pricing file, which imports the cost: a cycle of types alone, which docs/knowledge/architecture.md is reported to allow, but the lint was not run on it.
- If the three unused Run drafts go, RunFields in infra/data/run.repository.ts must be derived in another way; I compiled with all four drafts still there.
- That -ing marks a composing service is a convention with one example in the code, LlmUsagePricing; a reader must be told it once.
- That RunStartedError's name opens the text stored in a failed Run is taken from the draft and the proposals; I did not read a stored row.
- I compared with the second draft (research/l11/domain-acts-shape-v2.md), which is newer than the copy this task named. Its names are the first draft's; it differs in shape at RunPolicy.isActive and isRetryable by isAnyOf, and in already having dropped completeReply, rename and the three Run drafts.

# VERDICTS (second reader)

- [holds] ChatAggregate (its ask) -> ChatAsk
  truth: The class holds the ask. It is the name he took in part 154, and nothing else in the tree uses it for another thing. It ends in an act, so nobody takes it for a services/ unit. It is pure and sits in domain/chat/.
  better: 
  shown: Read names3-table/chat/domain/chat/chat-ask.ts and HEAD's chat-ask.ts; request.md part 154; git grep -nw ChatAsk outside docs/tickets: 7 files, all of this unit.
- [holds] ChatAggregate.ask -> ChatAsk.ask
  truth: True of the body: it refuses while the newest Run is queued or started, else answers a UserMessageDraft. The type UserMessage['text'] is plain `string`, so it documents the input and checks nothing. In the glossary an Ask also stores and sends, which this pure static does not do. The answer's name, a draft, says so.
  better: 
  shown: My copy of the table's tree: tsc exit 0. bun probe/run.ts gave: queued and started refused RunActiveError; completed, failed and no Run answered UserMessageDraft. A type probe showed UserMessage['text'] is identical to string.
- [refuted] ChatPolicy.isNew -> ChatAsk.isFirst
  truth: Three faults. (1) The argument is a chat, so ChatAsk.isFirst(chat) asks whether the chat is first. The table's other predicates, isActive(run) and isRetryable(run), are about their argument. (2) The glossary's word is new: 'A chat no ask has reached is new'. (3) He placed and named isNew on ChatAsk in part 156, and the new form does not change what it does (Option.isNone(chat.run)), so the brief keeps a picked name. The blind reader's complaint, 'the subject should be the chat', still applies to isFirst.
  better: Keep ChatAsk.isNew(chat: Pick<Chat, 'run'>): boolean. If the subject must be heard, ChatAsk.isNewChat(chat), which names-review.md's proposal A already offered.
  shown: HEAD application/core/chat/domain/chat/chat-ask.ts (isNew); docs/knowledge/glossary.md, Ask entry; request.md part 156; names-review.md:62.
- [holds] ChatAggregate (its retry) -> ChatRetry
  truth: His name (part 156), and the glossary's noun for the act.
  better: 
  shown: Read HEAD chat-retry.ts and the table's copy; request.md part 156; git grep -nw ChatRetry: 7 files, all of this unit.
- [holds] ChatAggregate.retry -> ChatRetry.retry
  truth: True of the body. A failed newest Run gives a QueuedRunDraft; every other Run, and no Run, is refused by one line.
  better: 
  shown: tsc exit 0 on my copy. Under Bun: failed gave QueuedRunDraft; completed, queued, started and no Run gave RunNotRetryableError.
- [holds] ChatAggregate (its startReply) -> RunStart
  truth: He accepted RunStart in part 50, its input is a Run, and the glossary says the workers start it. One cost to tell him: aloud it stands close to RunStartedError, StartedRun and RunFactory.start.
  better: 
  shown: Read names3-table run-start.ts and request.md part 50. git grep -nw RunStart: 0 files of the project, 6 vendored.
- [holds] ChatAggregate.startReply -> RunStart.start
  truth: The input, the refusal and the outcome match the body, and the outcome type tells the abandoned case. It says the same sentence as RunFactory.start, 'start the Run'. That is harmless, because the factory takes a QueuedRun alone, so a wrong call does not compile.
  better: 
  shown: Under Bun: queued gave Started, started gave Abandoned, completed and failed gave RunNotFoundError. tsc exit 0.
- [holds] ChatAggregate.completeReply -> MessageReply.complete (may go)
  truth: True of the body. Its one caller reads only replied.run, so the 'may go' mark is right.
  better: 
  shown: Read l11-check chat-aggregate.ts (completeReply) and reply-to-message.use-case.ts (completeRun).
- [holds] ChatAggregate.rename -> none (may go)
  truth: It is a plain copy that decides no rule, so its caller makes it (parts 163, 165, 177). The review already ended it.
  better: 
  shown: Read the body; domain-acts-shape-v1-review.md, RC1 End.
- [holds in part] ChatPolicy -> OneActiveRunPolicy
  truth: It is no longer model plus pattern word, but three things are off. (1) It claims more than it holds. 'At most one active Run' also binds the retry, which adds a Run and never calls this policy, so it is only the ask's check. (2) It does not say one per what. The next policy, RunLimitPolicy, limits active Runs per user and its limit may be 1, so the two are heard as one rule. (3) Its siblings RunRetryPolicy and RunStartPolicy are named for the act they govern, so three policies follow two patterns.
  better: ChatAskPolicy in domain/chat/chat-ask-policy.ts, with ensureNoActiveRun as drawn. That gives one pattern: ChatAskPolicy, RunRetryPolicy, RunStartPolicy.
  shown: Read the table's chat-ask.ts, chat-retry.ts and one-active-run-policy.ts, and run-limit.model.ts (RunLimit is any whole number above 0). git grep -nw ChatAskPolicy: 0 files.
- [holds] ChatPolicy.ensureNoActiveRun -> OneActiveRunPolicy.ensureNoActiveRun
  truth: The static is exact and the match is total. Under this class name it sounds odd ('one active Run: ensure no active Run'); under ChatAskPolicy it reads plainly.
  better: 
  shown: Read the body in l11-check chat-policy.ts and the table's copy. Under Bun, queued and started are refused with RunActiveError.
- [holds] RunPolicy -> RunRetryPolicy (may go)
  truth: It names the act it governs. The risk is that 'retry policy' is also what Effect and SQS call repeat counts and delays; the prefix Run is what tells them apart.
  better: 
  shown: git grep -nw RunRetryPolicy: 0 files, vendored included. glossary.md, Retry and Policy entries.
- [holds in part] RunPolicy.ensureRetryable -> RunRetryPolicy.isRetryable (may go)
  truth: The name is true, and the shape keeps both a policy and a FailedRun input. It passes choice-over-a-closed-set-is-total: a table total over the statuses. status-move-is-a-typed-function's 'the check fails and hands back the record' does not bind it, since a retry makes a new Run and moves no status; the edit to that line is needed for the start. The claim put to him, 'a wrong status fails to compile', is only half true: a table that admits no status compiles, and so does a negated body. The draft's Run.isAnyOf(['failed']) cannot have a body that differs from its type, a cost of the table form that is not stated plainly.
  better: Keep the name and signature. In question 3 say: 'admitting a status the factory does not take, leaving a status out, or dropping the check fails to compile; refusing the right status, or a negated body, does not, and a unit case holds it.'
  shown: Mutations in names3-refuter-table under tsc: started: true gave TS2345; a missing row gave TS2741; `!retryable[…]` compiled; failed: false compiled. The isAnyOf form also compiled.
- [holds in part] the match in startReply / RunPolicy.isActive -> RunStartPolicy.isActive
  truth: True of the body, and total. But the table is a third production list of the active statuses, beside the union ActiveRun (with activeRunStatuses read off it) and the match in ensureNoActiveRun. The return type spells Extract<…ConditionalKeys…> where the business has the word ActiveRun. The protection is one-sided: with started: false everything compiles, and a Run a stopped worker left would answer RunNotFoundError and stay started.
  better: isActive(run: Run): run is ActiveRun, over the same total table, or Run.isAnyOf(activeRunStatuses), which reads the one list but needs the choice rule's line widened. Either way keep a unit case for the started Run.
  shown: Mutation started: false in run-start-policy.ts: tsc printed nothing. Read run.model.ts (ActiveRun, activeRunStatuses) and one-active-run-policy.ts.
- [holds] MessageFactory -> MessageFactory
  truth: It is model plus pattern word, but he asked for factories by that word in part 338, and what it makes is heard: messages.
  better: 
  shown: Read message-factory.ts; request.md part 338.
- [holds in part] MessageFactory.ask -> MessageFactory.draftAsk
  truth: The reason to leave `ask` is sound: this is the one factory call that skips a check and still compiles. The new word is off. In the glossary an Ask is what the user does to a chat, never the message, and what is made here is a user's message. 'Draft the ask' also sounds like a user typing something not yet sent, the very sense the table's own Draft entry excludes. The rename does not stop the slip.
  better: MessageFactory.draftUserMessage(chat: Pick<Chat, 'id' | 'userId'>, text: UserMessage['text']): UserMessageDraft. The name and the result type then say one thing.
  shown: Probe messages.insert(MessageFactory.draftAsk(chat, 'x')) compiles. glossary.md, Ask and Message entries. git grep -nw draftUserMessage: 0 files.
- [holds] MessageFactory.reply -> MessageFactory.draftReply
  truth: In the glossary a Reply is also the assistant's message that holds it, so the name is true. Taking the whole StartedRun is better than the draft's pick. If the user's one becomes draftUserMessage, its pair is draftAssistantMessage.
  better: 
  shown: probe/wrong.ts: a QueuedRun is refused (the expected error is used, tsc exit 0). glossary.md, Reply entry.
- [holds] RunFactory -> RunFactory
  truth: His name, and it says what it makes.
  better: 
  shown: Read run-factory.ts; request.md part 50.
- [holds] RunFactory.queue -> RunFactory.queue
  truth: True of the body. The pick is honest: at the call the stored message has no Run yet, so it is not a whole UserMessage. It answers a draft without the word draft, unlike the two message statics; that is a difference of form, not a false name.
  better: 
  shown: Read run-factory.ts and createMessage in ask-message.use-case.ts; tsc exit 0.
- [holds] RunFactory.retry -> RunFactory.retry
  truth: Its input is FailedRun again, so the type proves that the Run failed.
  better: 
  shown: probe/wrong.ts: RunFactory.retry(run) on any Run is refused; started: true in the policy's table gives TS2345 at chat-retry.ts:16.
- [holds] RunFactory.start -> RunFactory.start
  truth: A variant in, the next variant out, as status-move-is-a-typed-function asks.
  better: 
  shown: Read the body; tsc exit 0.
- [holds] RunFactory.complete -> RunFactory.complete
  truth: True, and both reply fields are now read off CompletedRun.
  better: 
  shown: Read the table's run-factory.ts; tsc exit 0 with the use case calling it.
- [holds] RunFactory.fail -> RunFactory.fail
  truth: True of the body and typed from ActiveRun.
  better: 
  shown: Read the body and its callers in the three message use cases.
- [holds] RunFactory.buildStartOutcome -> RunFactory.startOrAbandon
  truth: It says both results in the outcome's own two words, and says the refusal nowhere, which is right for a factory. It replaces a name he took in part 212 for a unit whose work did not change. It may go in only on his answer to question 2, where the table puts it.
  better: 
  shown: Read the body: queued gives Started, started gives Abandoned; Bun run the same. git grep -nw startOrAbandon: 0 files. request.md part 212.
- [holds] RunStartOutcome -> RunStartOutcome
  truth: A named outcome with both cases, the Run as read and the Run to write.
  better: 
  shown: Read run-factory.ts and withRun in reply-to-message.use-case.ts.
- [holds] UserMessageDraft -> UserMessageDraft
  truth: The insert's fields without the id and time it mints; his word (part 314).
  better: 
  shown: Read message.model.ts in l11-check; git grep -nw: 0 files at HEAD.
- [holds] AssistantMessageDraft -> AssistantMessageDraft
  truth: The same form for the other variant.
  better: 
  shown: Read message.model.ts in l11-check.
- [holds] MessageDraft -> MessageDraft
  truth: The union of the two by author; the name he wrote in part 314.
  better: 
  shown: Read message.model.ts; the [D] of part 314 in lab.md.
- [holds] ChatDraft -> ChatDraft
  truth: The chat's insert fields without the minted ones. The controller makes it, which part 177 allows.
  better: 
  shown: Read chat.model.ts in l11-check; git grep -nw ChatDraft: 0 files at HEAD.
- [holds] QueuedRunDraft -> QueuedRunDraft
  truth: True, and it stays true whether or not the other three go.
  better: 
  shown: Read run.model.ts and both makers in run-factory.ts.
- [holds] StartedRunDraft, CompletedRunDraft, FailedRunDraft -> the same (may go)
  truth: No unit makes one, so 'may go' is right.
  better: 
  shown: domain-acts-shape-v1-review.md, RC3; read run.model.ts and run-factory.ts: only QueuedRunDraft is constructed.
- [holds] RunDraft (the union) -> RunDraft (may go)
  truth: It exists only to join the four, so it goes with the three.
  better: 
  shown: Read run.model.ts; the review's RC3.
- [holds] RunLimitPolicy -> RunLimitPolicy
  truth: It is named for its rule, the limit.
  better: 
  shown: Read run-limit-policy.ts and its caller run-limiter.ts.
- [holds] RunLimitPolicy.ensureBelowLimit -> the same
  truth: It passes a count below the limit and refuses one at it or past it, exactly as named. The count has no word in the glossary.
  better: 
  shown: Read the body: activeCount >= limit fails.
- [holds] RunLimit, RunLimitReachedError -> the same
  truth: Both are true, and the error is on the wire with status 429.
  better: 
  shown: Read run-limit.model.ts.
- [holds in part] ChatContextPolicy -> ChatContextPolicy
  truth: It is his pick (parts 91 to 93), which speaks for keeping it. It still fails the table's own principle and his part 337: it is model plus pattern word, and it holds one check (isCutDue), so by the principle it is named for that rule. The table renames StagePolicy to StageKindPolicy for exactly that reason, and the blind reader called this name vague. The row admits an exception; it should be put to him, not settled in the table.
  better: Ask him in one line: keep ChatContextPolicy, or ChatContextCutPolicy in chat-context-cut-policy.ts.
  shown: Read chat-context-policy.ts (one is…, one build…, one constant) and stage-policy.ts. The `principle` and `bends` fields of the table.
- [holds] ChatContextPolicy.cutShare -> cutDueShare
  truth: It is the share of the limit past which isCutDue answers true. It no longer sounds like the share cut away, and the cutter's keepShare says the other one.
  better: 
  shown: Read chat-context-policy.ts and chat-context-cutter.ts (keepShare 0.3). git grep -nw cutDueShare: 0 files.
- [holds] ChatContextPolicy.buildUsageTokensSize -> buildSize
  truth: It adds prompt and output tokens, and `build` is the rules' verb for a total. The unit, tokens, is now said only by the input and by tokensLimit.
  better: 
  shown: Read the body and its uses in chat-context-cutter.ts and isCutDue.
- [holds] ChatContextPolicy.isCutDue -> isCutDue
  truth: True above 0.8 of the limit and false at it, which 'due past this share' says.
  better: 
  shown: Read the body: size > share * tokensLimit.
- [holds] ContextUsage, maxContextTokens -> the same
  truth: Both say what they hold.
  better: 
  shown: Read chat-context-policy.ts.
- [holds] ChatContextFactory -> ChatContextFactory
  truth: It makes a ChatContext, the principle's form, and part 177 kept it. By name alone the reader could not tell it from ChatContextBuilder; the Builder is the odd one, as it makes messages and no ChatContext.
  better: 
  shown: Read chat-context-factory.ts and chat-context-builder.ts; the [D] of part 177.
- [holds] ChatContextFactory.compact -> compact
  truth: The cut it takes is what its one caller already holds, and `compacted` and headMessageId come out as the name says.
  better: 
  shown: Read chat-context-summariser.ts; the table's copy type-checks, exit 0.
- [holds in part] ChatContextCutter -> ChatContextCutter
  truth: He picked the name, so it stays. The class of unit given to it is wrong. The table keeps it out of the services because it 'refuses nothing', yet LlmUsagePricing also refuses nothing and is called a composing service. The Cutter calls a policy, a builder and two models, which is what part 340 describes. Its -er noun beside ChatContextReader and ChatContextSummariser is also what the brief calls being taken for a services/ unit; the table says so but does not ask him.
  better: Keep the name and list it as a service of the domain, or drop 'an act that can be refused' from the definition of a service. The answer to 'does the chat have a composing unit today' then changes from none to this one.
  shown: Read chat-context-cutter.ts: it calls ChatContextPolicy.isCutDue and buildSize, ChatContextBuilder.build, Message.match and Run.match. request.md part 340.
- [holds] ChatContextCutter.cut -> cut(stored, …)
  truth: It takes the thing its caller already holds and answers a named cut or none.
  better: 
  shown: Read reply-to-message.use-case.ts (`current` comes whole from contexts.read); the table's copy type-checks.
- [holds] ChatContextCut -> ChatContextCut
  truth: The glossary's noun, and both fields read plainly.
  better: 
  shown: Read chat-context-cutter.ts; glossary.md, Context entry.
- [holds in part] StoredChatContext -> StoredChatContext (moved to domain/)
  truth: The move works and makes no cycle. The name was read low: it sounds like a ChatContext as stored, while it is that value plus the messages from its head, so a reader meets stored.context, a context inside a context. It is on the Later list as doubtful, and moving it now makes it the domain's word and the cutter's input. In a pure domain 'stored' also speaks of the read, not of the business.
  better: CurrentChatContext { context: Option<ChatContext>; messages: ReadonlyArray<Message> }, the caller's own word (`const current = …`); or ask him in the same pass that moves it.
  shown: Read chat-context-reader.ts and reply-to-message.use-case.ts; lab.md Later, 'names with a doubt no proposal ends'. git grep -nw CurrentChatContext: 0 files.
- [holds in part] ChatContextBuilder, .build, .summaryLead -> the same
  truth: It is his pick and true as 'what is sent'. But a doer noun outside services/ is what the table's own test forbids ('never a role noun'), and what it builds is a list of messages, not a ChatContext, while ChatContextFactory makes the ChatContext. The rows do not put this pair to him.
  better: Keep it, and put the pair (Builder, Factory) to him with the ChatContextPolicy question.
  shown: Read chat-context-builder.ts: it answers ReadonlyArray<ContextMessage | M>. names-review.md:110 lists the two senses of context as open.
- [holds] ChatContext -> ChatContext
  truth: The glossary's word, with stored keys.
  better: 
  shown: Read chat-context.model.ts; it is the type of the chat's context column.
- [holds] Chat, ChatTitle, maxTitleLength, ChatNotFoundError, ChatId -> the same
  truth: Glossary words or plain ones.
  better: 
  shown: Read chat.model.ts and chat.util.ts; glossary.md, Chat and Title entries.
- [holds] Message, UserMessage, AssistantMessage, MessageNotFoundError, MessageId -> the same
  truth: The glossary's words.
  better: 
  shown: Read message.model.ts and message.util.ts.
- [holds] AskedMessage -> AskedMessage
  truth: True of the body: a user's message with its queued Run, as the ask stored it. The reason cites part 41 wrongly: that part is about writing L3 beside L2's audit. Part 20, one record from the ask, is the ground.
  better: 
  shown: Read message.model.ts and createMessage; request.md:771 (part 41) and part 20.
- [holds] ContextMessage -> ContextMessage
  truth: Author and text, as the model is sent them.
  better: 
  shown: Read message.model.ts.
- [holds] MessageText, .isBlank, .buildOpening, .openingLength, textPattern -> the same
  truth: Each is true of its body.
  better: 
  shown: Read message.util.ts and title-chat.use-case.ts.
- [holds] Run, its variants, ActiveRun, activeRunStatuses, RunId -> the same
  truth: The settled words of part 56.
  better: 
  shown: Read run.model.ts and run.util.ts.
- [holds] RunFailure, RunUsage -> the same
  truth: Plain and stored.
  better: 
  shown: Read run.model.ts.
- [holds] RunActiveError, RunNotRetryableError, RunNotFoundError -> the same
  truth: All three are on the wire. RunNotFoundError is weak in one place: RunStart.start is handed a completed Run and answers that no Run was found. The glossary defines it so, and names-review lists it as open.
  better: 
  shown: Read run.model.ts (the two messages), user-chat-controller.ts:71 (getRun) and glossary.md, Active Run entry.
- [holds] RunStartedError -> RunStartedError
  truth: The name opens the stored failure text, so a rename changes stored data. The table marked this unverified; it is shown.
  better: 
  shown: run-factory.test.ts:76 matches '^RunStartedError: Run … was started by a worker' against the stored cause.
- [holds] domain/index.ts -> the same
  truth: No name it exports changes.
  better: 
  shown: Compared HEAD's index.ts with l11-check's: the same names.
- [holds in part] LlmUsagePricing -> LlmUsagePricing (composing service)
  truth: The name is true and called, by the meter. Its level is not settled by the principle, which gives two answers. 'An act that can be refused has one domain service' excludes it, since it refuses nothing. 'A factory is named for the model it makes, never refuses, takes a named value and answers a draft' describes it word for word, so a second reader writes LlmUsageFactory. The -ing mark has this one example, and the act the table names as the next composing one would be ChatAsking beside ChatAsk, two names that sound alike.
  better: Keep the name. Define the composing level by what it spans, not by refusal or by -ing: 'a service of the domain over several entities, <FirstModel><Operation>', as application/CLAUDE.md says today. Or call it LlmUsageFactory.price.
  shown: Read llm-usage-pricing.ts and user-llm-usage-meter.service.ts; compared with the `principle` and `placement` fields.
- [holds] LlmUsagePricing.build -> price
  truth: The act itself, true for both cases of the request.
  better: 
  shown: Read the body and its caller; the table's usage copy type-checks, exit 0.
- [holds] typeof LlmUsage.jsonCreate.Type -> LlmUsageDraft
  truth: A usage before its insert mints the id and time.
  better: 
  shown: Read llm-usage.model.ts and the table's llm-usage-pricing.ts; exit 0. git grep -nw: 0 files.
- [holds] LlmBilledRequest -> LlmBilledRequest
  truth: Two named cases with what each one knows.
  better: 
  shown: Read llm-usage-pricing.ts.
- [holds in part] LlmUsageCost, .build, .buildEstimated -> the same
  truth: The names are true, and the type-only cycle with the pricing file passes the lint. The signatures are uneven: one takes a loose pick of LlmUsage, the other a pick of the request's Unanswered case, though the caller hands both the same request. The parameter is `price` here and `prices` in LlmUsagePricing.price for the same LlmTokenPrices.
  better: build(answered: Pick<the Answered case of LlmBilledRequest, the four token counts>, prices: LlmTokenPrices): number; buildEstimated(unanswered: Pick<the Unanswered case, 'bytes' | 'maxTokens'>, prices: LlmTokenPrices): number
  shown: Read llm-usage-cost.ts and llm-usage-pricing.ts in the table's copy. bun lint over that copy: no import/no-cycle error; a value cycle I planted in the same folder was reported, so the rule was live.
- [holds] LlmUsageTotalsPolicy.ensureBelow -> LlmUsageLimitPolicy.ensureBelowLimit
  truth: Named for its rule and beside its error. Its caller already holds the UserLlmUsage it takes.
  better: 
  shown: Read user-llm-usage-limiter.service.ts: usage comes from calculator.getCurrent. The table's copy: exit 0.
- [holds] LlmUsageTotalsPolicy.ensureBelowBudget -> LlmUsageGlobalBudgetPolicy.ensureBelowBudget
  truth: The glossary's word and its own rule. The budget typed as LlmUsageLimit is an older open doubt.
  better: 
  shown: Read llm-usage-global-budget-limiter.service.ts; the table's copy: exit 0.
- [holds] LlmUsagePeriodState -> LlmUsagePeriodFactory
  truth: buildCurrent makes the period. Two of its three statics, duration and the bound, make none, so the name is true of the main one only.
  better: 
  shown: Read llm-usage-period-state.ts and the calculator.
- [holds] LlmUsagePeriodState.buildCurrent -> LlmUsagePeriodFactory.buildCurrent
  truth: It answers the open period, else a new one.
  better: 
  shown: Read the body and LlmUsagePeriodCalculator.getCurrent.
- [holds in part] LlmUsagePeriodState.buildOpenFrom -> buildEarliestStart
  truth: False at its edge. The value is now minus 24 hours, and a period that started at exactly that instant is already over: the body's own test is strictly later. So it is not the earliest start of an open period but the last start of a closed one.
  better: buildLatestClosedStart(now: DateTime.Utc): DateTime.Utc; or keep buildOpenFrom, whose comment says 'started after it'.
  shown: Ran the table's factory under Bun: for now 2026-01-02T00:00Z, buildCurrent(some(buildEarliestStart(now)), now) started a new period at now, not the one that started at that instant.
- [holds] LlmUsageGlobalBudgetTermState.buildCurrent -> LlmUsageGlobalBudgetTermFactory.buildCurrent
  truth: It makes the term, the UTC day `now` falls in.
  better: 
  shown: Read the body and the budget limiter.
- [holds] UserLlmUsageState.build -> UserLlmUsageFactory.build
  truth: It makes a UserLlmUsage, and its caller already holds the models it takes.
  better: 
  shown: Read user-llm-usage-calculator.service.ts and llm-usage-store.service.ts:29 (sum answers LlmUsageTotals); the table's copy: exit 0.
- [holds] LlmUsageTotalsFields -> LlmUsageTotals (may go)
  truth: Its only reader is the build above.
  better: 
  shown: git grep -n LlmUsageTotalsFields -- '*.ts': the declaration and user-llm-usage-state.ts alone.
- [holds in part] LlmPricePolicy.diff -> LlmPriceChanges.diff
  truth: The class name is true and L4's own. The signature is behind L4's newest draft, the one without history: `stored` there is ReadonlyArray<LlmPrice>, the model, where the row keeps a loose pick of its fields.
  better: diff(listed: ReadonlyArray<LlmListedPrice>, stored: ReadonlyArray<LlmPrice>): LlmPriceDiff
  shown: research/l4/usage-shape-v10-no-history.diff:3336-3339.
- [refuted] the unnamed { create, update } -> LlmPriceDiff
  truth: The shape contradicts L4's newest draft. There `update` holds stored rows at their new prices, ReadonlyArray<LlmPrice>, so the write can name the row by what was read (part 333). The row's update of LlmListedPrice has no id, and the two types do not fit each other either way. The name is not new: that draft already has it. Beside LlmPriceChanges it is also a second word for one thing.
  better: LlmPriceDiff { create: ReadonlyArray<LlmListedPrice>; update: ReadonlyArray<LlmPrice> }. It is L4's to settle, so the row should point there.
  shown: usage-shape-v10-no-history.diff:3318-3323 and :4759. A tsc probe assigning each update type to the other: TS2322 both ways.
- [holds] LlmModelPrice -> LlmListedPrice
  truth: It is what the page lists. In L4's newest draft the same type is also what an insert takes, under LlmPriceFields, so L4 must say which of the two names stays.
  better: 
  shown: Read llm-price.model.ts and llm-price-page.client.ts; usage-shape-v10-no-history.diff:3449; lab.md:1060 (L4's ninth revision already used LlmListedPrice).
- [holds] LlmUsage, LlmUsageId and the module's other models, values and errors -> the same
  truth: Glossary words or plain units.
  better: 
  shown: Read every .model and .util file of usage's domain; glossary.md, Usage section.
- [refuted] UserCredentialFields -> UserCredentialDraft
  truth: By the table's own glossary entry, a draft is a record 'before its insert mints its id and times'. A credential's insert mints nothing: its table has three columns, hash, kind and userId, and this type holds all three. It is the whole record, not a draft. The row itself says L6 may keep a plain type.
  better: UserCredentialFields, declared in infra/data/user.repository.ts as L6 draws it: the name application rules give to what an insert takes.
  shown: kernel/data/user/user.table.ts:22-36 ('the row its insert takes whole'); lab.md:2212.
- [holds] User, UserId, UserNotFoundError, UserCredential, UserSecretHash -> the same
  truth: Glossary words. A new user has no field to draft.
  better: 
  shown: Read user.model.ts and user-store.service.ts (makeInsert(User)({})).
- [holds] IdentityClaims, IdentityUnknownError, UserSecret, randomBytesPerSecret -> the same
  truth: Glossary words and a true constant.
  better: 
  shown: Read identity.model.ts; glossary.md, Identity entry.
- [holds] UserSecretBytes.build -> the same (may go)
  truth: True of the body. L6 folds it into the authenticator.
  better: 
  shown: Read user-secret-bytes.ts; lab.md, L6 row 7.
- [holds] { claims, secret }, { credential, secret } -> unnamed until L6
  truth: The table says plainly that it leaves both to L6. They stay bare objects, which part 338 is against, so L6 must answer them.
  better: 
  shown: lab.md:2239 onward (L6's signatures) and the Later line on G15.
- [holds] StagePolicy.ensureKind -> StageKindPolicy.ensureKind
  truth: One rule, named for it, and no caller uses the stage it hands back today.
  better: 
  shown: Read stage-policy.ts and the three calls in stage.service.ts:90,99,104: each discards the answer.
- [holds] WorktreePolicy -> WorktreePolicy
  truth: It lists many checks of one thing, which the principle allows.
  better: 
  shown: Read worktree-policy.ts: six checks.
- [holds] WorktreePolicy.ensureStage -> ensureStageName
  truth: The check is of the name against the StageName schema. Its one caller uses the value handed back today, so that caller must keep the name it built.
  better: 
  shown: Read worktree-policy.ts and worktree.service.ts:127.
- [holds] WorktreePolicy.ensureHoldsNone -> ensureHoldsNoWorktree
  truth: It now says none of what.
  better: 
  shown: Read the body and worktree.service.ts:196.
- [holds] WorktreePolicy.ensureLinked, .ensureOutside, .ensureClean, .ensureUnlocked -> the same
  truth: The names are true and the shapes are L7's as drawn.
  better: 
  shown: Read worktree-policy.ts; lab.md:3236-3242.
- [holds] WorktreePolicy.ensureFlociImage -> the same (may go)
  truth: L7 removes it.
  better: 
  shown: lab.md, L7: FlociImageMismatchError and buildFlociImage go.
- [holds in part] WorktreePolicy.ensureListed -> WorktreeState.findListed
  truth: Taking it out of the policy is right, since the caller does not have the worktree yet. The new unit is not needed: it is one Arr.findFirst with one caller and decides no rule. It also lands in a <Model>State group, the kind the same table drops from usage because State told nobody anything.
  better: No unit: in getRemovable, Arr.findFirst(worktrees, (worktree) => worktree.tree === tree), its absence raised there as WorktreeNotFoundError.
  shown: lab.md:3238 and :3256 (its one caller). Read worktree-state.ts.
- [holds in part] ensureNameFree, ensureSuccess -> the same
  truth: ensureSuccess is true. ensureNameFree is not: L7 draws that a link already at the path is kept, so the check passes on a name that is taken by a link and refuses only a file or folder there.
  better: ensureLinkable(link: string): Effect<void, WorktreeNameTakenError>; ensureSuccess as it is.
  shown: lab.md:3259 ('NotFound is free, a link is kept, anything else is WorktreeNameTakenError'). Read scripts-program.service.ts:28.
- [holds] LlmCall.ensureFinished -> the same
  truth: The name is true. With a plain answer in and nothing out, LlmCall.ask must tap it instead of piping it, and the kernel's tests of it change; the row names the first.
  better: 
  shown: Read llm-call.ts:84 and :107; git grep ensureFinished: ask is its only production caller.
- [holds] LlmCall and its statics -> the same
  truth: The glossary already sets this policy apart from the domain's.
  better: 
  shown: Read llm-call.ts; glossary.md, Policy entry.

# MISSED
- The principle does not give one name. It ties a service to 'an act that can be refused'; part 340 ties it to combining policies, factories and models. By the first, LlmUsagePricing is no service; by the second, ChatContextCutter is one. The table lists each on the other side of its own rule. Fix: define a service by what it combines and spans, and drop the refusal test or apply it to both.
- The -ing mark of the composing level fails on the table's own next case. A verdict on an ask over the chat, the user's spend, the budget and the active Runs would be ChatAsking beside ChatAsk, two names that sound alike. One example, LlmUsagePricing, carries the whole convention.
- The principle on three usage or user units with no row. (1) The price a usage is billed at when no row is stored (`llmPriceDefaults` for a missing LlmPrice, user-llm-usage-meter.service.ts): one reader names a policy (LlmPriceDefaultPolicy), another a value (LlmTokenPrices), another leaves it in the meter. (2) The kernel's LlmRequestUsage turned into an LlmBilledRequest, same file: a factory by 'makes a named value', yet it can die, and a factory never refuses. (3) A new user with their credential (UserStore.create, RegisterUserUseCase in L6): it spans two records and refuses nothing, so it is a use case only, or a composing service by part 340. Two readers get two names in each.
- Exports with no row, all from the second draft, which the table says it compared with: SchemaField.omitMinted and MintedKeys (packages/schema/schema-field.ts), and MessageFields<A> and RunFields<S>, now exported by the repositories. The last two are the '…Fields' names he called dump fields in part 314; the table mentions them only in an instruction line.
- scripts: WorktreeState keeps its State name and its other statics (isLinked, and L7's buildGitDirs and buildLinked) with no row, while the table drops all three State groups of usage because 'State told nobody that'. One kind, two answers, not named.
- Instruction lines that turn false and are not listed: the lab's own Intent, lab.md:13 ('its ensureAllowed hands back the narrowed value its build…Fields takes', 'MessageReply builds the reply's fields') and its No-go on DraftMessage; domain-returns-no-event in .claude/rules/principles/deliveries.md:76 ('a rule group over several models'), the old words for a domain service; docs/knowledge/ai.md:12, :28 and :178, which describe ensureFinished as a step of the pipe, to be re-read once it hands nothing back.
- The proposed line for application/CLAUDE.md says '`<Rule>Policy`, named for its rule', but the table keeps ChatContextPolicy and WorktreePolicy and names RunRetryPolicy and RunStartPolicy for their act. The line would be false of four of its policies the day it lands. '`<Act>Policy` or `<Thing>Policy`' would be true.
- Bends not named: one-source-per-fact (strict), as RunStartPolicy's table restates the statuses ActiveRun and activeRunStatuses already hold; and one-concept-one-form, as MessageFactory's statics say `draft` while RunFactory.queue and .retry also answer drafts and do not.
- Question 3 overstates option (a). 'A wrong status fails to compile' is true only for a status the factory does not take. `started: false` in the start's table and `failed: false` or a negated body in the retry's all compile. He should read that before he picks (a) over (b), whose body cannot differ from its type.
- Usage's rows are drawn over HEAD, while L4's newest draft (research/l4/usage-shape-v10-no-history.diff) already has LlmPriceDiff, LlmPriceChanges and a type that is both the listed price and the insert's fields. The price rows should say they wait for that draft.
- Not judged by a run: the owner's ear for the names the table itself marks unread, and the scripts' and kernel's signatures, which I read against the code and L7's text but did not compile. The chat's tests still name the draft's units and were not run. My scratch folder is /private/tmp/claude-501/s/081770698815/scratchpad/names3-refuter-table; nothing in the repository or in l11-check was changed.
