### Shape (v1, drawn over `4b389d80bf`, whose code is that of `42b3421fa6`)

`Already there:` the policy that answers nothing (`RunLimitPolicy.ensureBelow`, `domain/run-limit/run-limit-policy.ts:10`); a factory answering a class (`RunFactory.start`, `domain/run/run-factory.ts:42`); the class of a record no table holds (`IdentityClaims`, `application/generic/identity/domain/identity/identity.model.ts:9`); the insert that takes any variant's fields and mints the id and the times (`infra/data/message.repository.ts:83`, `run.repository.ts:32`); Effect's insert variant of each model, whose fields a class can take (`repos/effect/packages/effect/src/schema/Model.ts:114`).

`Decisions:`

1. **The unit that runs an act's policies and answers its values is the aggregate: `ChatAggregate`, one class of pure statics per root.** `[Q:ai]` 1.

   | Option | The call | Lines it changes |
   |---|---|---|
   | (1) a domain service per act; "aggregate" stays the records only | `ChatAsk.ask(chat, text)`, `ChatRetry.retry(chat)`, `MessageReply.start(newest)` | the glossary's Domain service, widened to one model too; the rule-groups line of `application/CLAUDE.md`. The verb stands twice in a call |
   | **(2) `ChatAggregate`, his word (part 307)** | `ChatAggregate.ask(chat, text)`, `.retry(chat)`, `.startReply(newest)` | the glossary's Aggregate and Domain service; `application/CLAUDE.md`; `architecture.md:228-240`; the Subject of `business-rule-is-pure` |
   | (3) another word: `ChatActs` | `ChatActs.ask(chat, text)` | a new glossary entry; no clash with any text; not his word, and no pattern's name |

   Pick (2). It is no fifth sense: DDD's aggregate is the records that change together *with* the acts on them. The bare word stays the records, as `records.md:15` says and no hunk touches; the class named `<Root>Aggregate` holds their acts. `architecture.md` called each lone usage row an aggregate, which `records.md` excludes, so that cell changes. Cost: a reader must tell the word from the class. One class per root, not his "2 aggregates" of part 143: every act on a message starts from its chat or its Run.

2. **The value an act makes is `<Variant>Draft`, not `Draft<Variant>`:** `UserMessageDraft`, `AssistantMessageDraft`, their union `MessageDraft`; `QueuedRunDraft` and three more, their union `RunDraft`; `ChatDraft`, one class, as the chat is one model. It is his latest spelling (part 314); an adjective in front (`QueuedRun`) already means a status here; and the rules' example `DraftOrder` was a stored status, so the rule diff renames it (`PlacedOrder`, `'open'`). A draft is "not stored yet".

3. **A draft has no id and no time; the insert mints them, as today.** `[Q:ai]` 2.

   | Option | What `ask` answers | Seen in the copy |
   |---|---|---|
   | **(a) minted by the insert** | the message's draft. The use case inserts it, makes the Run's draft from the stored message (`RunFactory.queue(stored)`), inserts that, in one transaction | the build below |
   | (b) minted when the act runs | `{ message, run }`, both before the first write | `alt-1b-id-in-the-act.diff`: production code compiles, +18 −7; 5 unit cases fail, as each run makes another id |

   Pick (a). (b) changes a line of `effect-model-variants` (strict) to: "Ids come only from these variants, in the repository or in the draft an act makes". It lets every pure function that makes a draft answer another value for the same input, so its tests cannot compare values. Cost of (a): one act cannot answer a message and its Run together, and the reply's end stays two calls around its insert.

4. **What the form binds where no rule is checked:** every new record gets a draft; an update stays the plain fields it changes.
   - Only acts that can refuse: `chats.insert({ userId })` stays; a few lines fewer; "for chat" of part 314 unmet.
   - **Every create, no update (pick):** `chats.insert(new ChatDraft({ userId }))`; `ChatSet` stays.
   - Updates too, as a whole `Chat`: a rename would also write `context` (the probe's row: `context, id, title, updatedAt`, against `id, title, updatedAt`), so it would undo a cut stored meanwhile. It breaks `update-writes-only-what-it-changes` (strict).

   `UserChatFields` (`{ userId }`, what the controller is asked with) stays: it is an argument, not a made value.

5. **What a write answers stays as his parts 99 to 107 set it**, and the renamed chat is made in the aggregate, not spread in the controller. `[Q:ai]` 3.

   | Option | Rename in the controller | Cost |
   |---|---|---|
   | **(a) `{ updatedAt }`, the model made by `ChatAggregate.rename(chat, { title, updatedAt })`** | one update, one call | a plain copy sits in the domain, where `business-rule-is-pure` gives it to its caller (form) |
   | (a′) as today | `new Chat({ ...chat, ...renamed, updatedAt })` | none; the controller makes a model |
   | (b) always the model | `return yield* chats.update(…)` | `alt-3b-update-answers-the-chat.diff`: production code compiles, +11 −9 (the tests' two fakes and one e2e line do not); a second read in the rename, the title and the cut, of which two drop it; changes `write-names-its-rows` (form) and parts 99 to 107 |

   A message's insert still answers its fields with id and time: without its Run it is no `Message` yet. The use case that stored both joins them (`AskedMessage`).

6. **A refusal that needs the narrowed Run is a total match in the aggregate, not a check that hands the Run back.** A policy is for a condition the next step does not need in its type.
   - Ask and retry fit a policy: the retry copies three fields every Run has.
   - The reply's start needs a queued or started Run, so `startReply` matches the four variants and two arms refuse. No cast, no second check, no impossible arm.
   - Cost: inside `ChatAggregate.retry` the type no longer proves the Run failed; tests do (Examples).

7. **What is lost, and what holds it.** Today a skipped check does not compile (`AskableChat`). After this, `messages.insert(MessageFactory.ask(chat, text))` with no policy compiles and passes the lint (probe). Four mutations (the policy dropped inside `ask`, inside `retry`, and each use case calling the factory straight) each fail one or two unit cases. An act's answer used without reading its refusal still does not compile.

8. **The rule edit lands with L11 and names the places it turns false as open work.** The other way, waiting for the last of them, leaves the chat breaking `business-rules.md`, and the shapers of L4, L6 and L7 reading the old line. Cost: until those steps land, five places outside the chat break the line; `verb-marks-the-kind-of-work` is form, so a review raises them only in code a change writes.

9. **Decisions of his this bends**, each on parts 307 and 314: 145 to 154 and 156 (`ChatAsk`, `ChatRetry`, their `ensureAllowed`), 166 and 167 (`MessageReply`; `MessageFactory` returns), 212 answer 1 (`RunPolicy.ensureActive`; `RunFactory.buildStartOutcome` stays), 91 (the name `isOverLimit`), 163 only in that the chat now has a draft (still no `ChatFactory`).

- `[N:ai] Assumed:` **four Run drafts, one per status**, though only `queued` is made. His part 101 says an insert takes "any run", and the integration tests insert all four. The other way, `QueuedRunDraft` alone, is about 15 lines shorter and refuses him that.
- `[N:ai] Assumed:` **`<Model>Fields` stays the name of what an insert takes**, moved from the model's file to the repository's and derived from the draft (`argument-shapes-derive-from-the-model`; parts 99 to 107).
- `[N:ai] Assumed:` **three false names go** in a commit of their own; the rest stay, listed below.

`[Q:ai]` 1. Is the unit `ChatAggregate`, or a domain service per act (`ChatAsk.ask`)? I recommend `ChatAggregate`.
`[Q:ai]` 2. Do ids stay minted by the insert, so the ask answers its message and the Run follows in the use case? I recommend yes.
`[Q:ai]` 3. Does an update keep answering `{ updatedAt }`, with the renamed chat made in the aggregate? I recommend yes.

**How the ask runs**

```
AskMessageUseCase ──chat, text──▶ ChatAggregate.ask
                                    ├─ ChatPolicy.ensureNoActiveRun(chat) ─▶ RunActiveError
                                    └─ MessageFactory.ask(chat, text)     ─▶ UserMessageDraft
AskMessageUseCase ──limits──▶ RunLimiter
AskMessageUseCase ──insert(draft)──▶ stored ──RunFactory.queue──▶ insert ─▶ AskedMessage
```

**Units** (paths under `application/core/chat/`; still to build, all drawn in the diff)

| # | Unit | Change | Neighbour |
|---|---|---|---|
| 1 | `domain/chat/chat-aggregate.ts` `ChatAggregate` | new: `ask`, `retry`, `startReply`, `rename`, `completeReply` | first of its kind, searched: `Aggregate\b` in `application/**/*.ts` |
| 2 | `domain/chat/chat-policy.ts` `ChatPolicy` | new: `ensureNoActiveRun`; `isNew` from `ChatAsk` | `domain/run-limit/run-limit-policy.ts:10` |
| 3 | `domain/run/run-policy.ts` `RunPolicy` | `ensureActive` → `ensureRetryable` | the same |
| 4 | `domain/message/message-factory.ts` `MessageFactory` | new: `ask`, `reply` | `domain/run/run-factory.ts:33` |
| 5 | `domain/run/run-factory.ts` `RunFactory` | `queue` answers a draft; new `retry`; `start`, `complete`, `fail`, `buildStartOutcome`, `RunStartOutcome` kept | itself |
| 6 | `domain/message/message.model.ts`, `domain/run/run.model.ts`, `domain/chat/chat.model.ts` | the drafts in; `MessageFields`, `RunFields` out | first of its kind (data model), searched: `class .*Draft`; its form: `identity.model.ts:9` |
| 7 | `infra/data/{message,run,chat}.repository.ts` | `MessageFields`, `RunFields` declared here from the drafts, `ChatFields` from `ChatDraft`; no body changes; the Run's `WORKAROUND` stays | `infra/data/chat.repository.ts:18` |
| 8 | `use-cases/{ask,retry,reply-to}-message.use-case.ts` | call the aggregate; order of steps unchanged | themselves |
| 9 | `controllers/user-chat-controller.ts` | `createChat` inserts a `ChatDraft`; `renameChat` answers `ChatAggregate.rename` | itself |
| 10 | `ChatAsk`, `ChatRetry`, `MessageReply`, `AskableChat` | gone | — |
| 11 | `chat-context-policy.ts`, `chat-context-cutter.ts`, `run-limit-policy.ts`, `chat-context-summariser.ts`, `run-limiter.ts` | names only (table below) | — |

Kept, already in the form: `ChatContextFactory.compact` (makes a named value), `ChatContextBuilder.build`, `ChatContextCutter.cut` (none is an answer, not a refusal), `RunLimiter` (answers nothing). `TitleChatUseCase.title` is kept: "only an untitled chat takes the title" is a condition of its write's where, which `business-rule-is-pure` leaves to the use case.

```ts
// domain/message/message.model.ts · Schema.Class: repos/effect/packages/effect/src/Schema.ts:17582
const mintedFields = ['createdAt', 'id'] as const
export class UserMessageDraft extends Schema.Class<UserMessageDraft>('UserMessageDraft')(
  Struct.omit(UserMessage.insert.fields, mintedFields), // Struct.ts:268
) {}
// AssistantMessageDraft the same
export const MessageDraft = Schema.Union([UserMessageDraft, AssistantMessageDraft]).pipe(
  Schema.toTaggedUnion('author'), // Schema.ts:6502
)

// domain/chat/chat-policy.ts, domain/run/run-policy.ts
ChatPolicy.ensureNoActiveRun: (chat: Pick<Chat, 'run'>) => Result<void, RunActiveError>
ChatPolicy.isNew:             (chat: Pick<Chat, 'run'>) => boolean
RunPolicy.ensureRetryable:    (newest: Run) => Result<void, RunNotRetryableError>

// domain/message/message-factory.ts, domain/run/run-factory.ts
MessageFactory.ask:   (chat: Pick<Chat, 'id' | 'userId'>, text: string) => UserMessageDraft
MessageFactory.reply: (started: Pick<StartedRun, 'chatId' | 'userId'>, text: string) => AssistantMessageDraft
RunFactory.queue:     (message: Pick<UserMessage, 'chatId' | 'id' | 'userId'>) => QueuedRunDraft
RunFactory.retry:     (ended: Pick<Run, 'chatId' | 'userId' | 'userMessageId'>) => QueuedRunDraft

// domain/chat/chat-aggregate.ts · Result.map: Result.ts:844
export class ChatAggregate {
  static readonly ask = (chat: Pick<Chat, 'id' | 'run' | 'userId'>, text: string):
    Result.Result<UserMessageDraft, RunActiveError> =>
    ChatPolicy.ensureNoActiveRun(chat).pipe(Result.map(() => MessageFactory.ask(chat, text)))

  static readonly retry = (chat: Pick<Chat, 'run'>):
    Result.Result<QueuedRunDraft, RunNotRetryableError> =>
    Option.match(chat.run, {
      onNone: () => Result.fail(new RunNotRetryableError()),
      onSome: (newest) =>
        RunPolicy.ensureRetryable(newest).pipe(Result.map(() => RunFactory.retry(newest))),
    })

  static readonly startReply = (newest: Run): Result.Result<RunStartOutcome, RunNotFoundError> =>
    Run.match(newest, {
      completed: ({ userMessageId }) => Result.fail(new RunNotFoundError({ where: { userMessageId } })),
      failed: ({ userMessageId }) => Result.fail(new RunNotFoundError({ where: { userMessageId } })),
      queued: (queued) => Result.succeed(RunFactory.buildStartOutcome(queued)),
      started: (started) => Result.succeed(RunFactory.buildStartOutcome(started)),
    })

  static readonly rename: (chat: Chat, { title, updatedAt }) => Chat
  static readonly completeReply: (started: StartedRun, { message, usage }) => AssistantMessage // as MessageReply.complete
}
```

The callers, only the lines that change:

```diff
 // ask-message.use-case.ts, ask
-const askable = yield* Effect.fromResult(ChatAsk.ensureAllowed(chat))
+const draft = yield* Effect.fromResult(ChatAggregate.ask(chat, text))
 yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
-const message = yield* createMessage(askable, text)
+const message = yield* createMessage(draft)
 // createMessage
-const stored = yield* messages.insert(ChatAsk.buildMessageFields(askable, text))
+const stored = yield* messages.insert(draft)
 const run = yield* runs.insert(RunFactory.queue(stored))

 // retry-message.use-case.ts, retry
-const failed = yield* Effect.fromResult(ChatRetry.ensureAllowed(chat))
+const draft = yield* Effect.fromResult(ChatAggregate.retry(chat))
 yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
-const queued = yield* runs.insert(ChatRetry.buildRunFields(failed))
+const queued = yield* runs.insert(draft)

 // reply-to-message.use-case.ts, withRun and completeRun
-const active = yield* Effect.fromResult(RunPolicy.ensureActive(newest))
-const started = yield* Match.valueTags(RunFactory.buildStartOutcome(active), {
+const outcome = yield* Effect.fromResult(ChatAggregate.startReply(newest))
+const started = yield* Match.valueTags(outcome, {
-const message = yield* messages.insert(MessageReply.buildMessageFields(started, answered.text))
-const replied = MessageReply.complete(started, { message, usage: answered.usage })
+const message = yield* messages.insert(MessageFactory.reply(started, answered.text))
+const replied = ChatAggregate.completeReply(started, { message, usage: answered.usage })
```

**What `insert` and `update` take** (the compiler over a probe file in the copy)

| Call | Verdict | Answer |
|---|---|---|
| `messages.insert(new UserMessageDraft({ chatId, text, userId }))` | compiles | the draft's fields with `createdAt`, `id`; `author: 'user'` |
| `messages.insert({ author: 'user', chatId, text, userId })` | compiles | the same |
| `runs.insert(RunFactory.queue(message))`, or its fields with `status: 'queued'` | compiles | `QueuedRun` |
| `runs.insert({ …, status: 'started' })`, `runs.insert(new FailedRunDraft(…))` | compiles | `StartedRun`, `FailedRun` |
| `chats.insert(new ChatDraft({ userId }))`, `chats.insert({ userId })` | compiles | `Chat` |
| `chats.update({ title }, where)` | compiles: `set` is any of `title`, `context`, at least one | `{ updatedAt }` |
| `runs.update(completed, where)`, `runs.update({ ...started }, where)` | compiles: `set` is a whole variant, or a plain object of all its fields | the variant of its status |
| `runs.update({ status: 'started' }, where)` | refused, TS2345 | — |
| an insert with no `text`, no `status`, or a failed Run with no `failure` | refused, TS2345 | — |
| `messages.insert(ChatAggregate.ask(chat, text))`, its refusal unread | refused, TS2345 | — |

**Names the review and the audit doubted**

| Name | End |
|---|---|
| `ChatContextPolicy.isOverLimit` | → `isCutDue`: it is true above 0.8 of the limit, not above the limit |
| `RunLimitPolicy.ensureBelow(active, …)` | → `ensureBelowLimit(activeCount, …)`: below what; a count, not a Run |
| `ChatContextCut.summarised` | → `toSummarise`: those messages are not summarised yet |
| `RunNotFoundError`, `RunStartedError` | kept: the first is on the wire, the second's text is stored |
| `RunStartOutcome`, `AskedMessage`, `isNew` | kept: parts 212, 20 and 41, 156 |
| `ContextUsage`, `StoredChatContext`, `ChatContextFactory.compact`, two senses of "context" | kept: a doubt, no false statement; the one name proposed (`RunUsageTokens`) was refuted by its reviewer |
| the argument of `completeReply`, `UserChatFields`, the `…Where` names | kept: one reader each, or the form a rule gives |

**The form, for another module's shaper**

1. (everywhere) An `ensure…` checks one condition and hands back nothing: it answers its error or nothing.
2. (everywhere) A caller goes on with the value it had; it never takes one from a check.
3. (modules) A policy `<Model>Policy` holds the checks (`ensure…`) and the predicates (`is…`).
4. (modules) A factory `<Model>Factory` makes values and refuses nothing: a new record's draft, or the next variant.
5. (modules) An aggregate `<Root>Aggregate` holds an act per static: its policies, then what the factories make, or the first refusal. It reads and writes nothing.
6. (modules) A step that needs a present value or one variant takes it by a total match in the aggregate; the other arms refuse.
7. (modules) A draft `<Variant>Draft` is a class of the insert variant's fields without what the insert mints. A union's drafts form the union `<Model>Draft`.
8. (modules) A repository's `<Model>Fields` derive from the draft: the insert takes the draft or a literal, one record a call.
9. (modules) An update takes the fields it changes, or a whole variant under a guard on its status; never a draft.
10. (modules) An act over one record that nothing refuses is the factory's static, called by the use case.
11. (modules) A value that needs an id minted by an earlier insert is made after it, in the same transaction.

**Rule and doc edits.** `domain-acts-rules-v1.diff`, not applied, lands once the code is accepted:

| Line | Edit | Cost |
|---|---|---|
| `verb-marks-the-kind-of-work` (`names.md:70`) | `ensure` hands back nothing, for every `ensure…` | five places outside the chat turn false (below) |
| `business-rule-is-pure` (`business-rules.md:14`, `:22`) | check in a policy, value in a factory, one static of `<Root>Aggregate` over both | a new kind of group; a skipped check compiles |
| `status-move-is-a-typed-function` (`:60`, `:62`) | the check before a move is the total match; `DraftOrder` → `PlacedOrder` | none seen |
| `pure-code-returns-plain-values` (`modules.md:102`) | "the value it hands back" → "what it answers, if anything" | none |
| `argument-shapes-derive-from-the-model` (`arguments.md:44`) | defines the draft; `<Model>Fields` derives from it | usage's and user's fields follow in L4 and L6 |
| `choices.md:21,24,30`, `comments.md:50` | the example status `draft` → `open` | none |
| `application/CLAUDE.md:65` | the rule groups; still 120 lines | none |

`steps.md:19` stays: "the refusal a check hands back" is still true. The comments at `worktree-policy.ts:14` and `stage-policy.ts:9` stay until L7: they are true of the code beside them. `domain-acts-docs-v1.diff` changes the glossary (Aggregate, Rule, Policy, Domain service; a new entry Draft), `architecture.md`, `database.md`, `roadmap.md` and the README's picture.

Places outside the chat the `ensure` line turns false, for `Later`:

| Place | Hands back | Redrawn by |
|---|---|---|
| `LlmCall.ensureFinished` (`kernel/llm/llm-call.ts:84`) | the answer | L9 (`kernel/`), not among the Shapes part 319 names: to assign |
| `StagePolicy.ensureKind` (`scripts/stage/stage-policy.ts:10`) | the stage, read by no caller | L7, whose draft already answers nothing |
| `WorktreePolicy.ensureStage` (`scripts/worktree/worktree-policy.ts:17`) | the stage | L7, still so in its draft |
| `WorktreePolicy.ensureLinked` (`:26`) | the common dir | L7, whose draft already answers nothing |
| `ensureSuccess` (`scripts/scripts-program.service.ts:28`) | the exit code | L7, still so in its draft |
| L7's draft only: `ensureListed`, `ensureNameFree` | the worktree; the link's file info | L7 |

**The Intent, proposed.** Its sentences "A user's act on a chat is a domain service … completes its Run (`L2.62`)" →
> The acts on a chat, its messages and its Runs are the pure statics of `ChatAggregate`: each runs the act's policies, which check and hand nothing back, and answers what the factories make, a draft before its insert or the next variant, or the policy's refusal. That a write takes an act's answer, never a factory's where a policy governs it, is held by the use cases' tests.

Its No-go "and no `DraftMessage`" →
> No message variants by status; a message, a Run and a chat not stored yet are drafts, no variant of the stored model.

**Examples:**

- An ask needs no Run in work. Seam: `ChatAggregate.ask`.
  - Given a chat no ask has reached, When the user asks "Plan a weekend in Lisbon", Then the act answers that message's draft, with no id and no time.
  - Given a chat whose newest Run is started, When the user asks, Then the act answers `RunActiveError` naming that Run.
- A policy hands nothing back. Seam: `ChatPolicy.ensureNoActiveRun`, `RunPolicy.ensureRetryable`.
  - Given a chat whose newest Run is failed, When the ask's policy checks it, Then it answers nothing.
- A retry needs a failed Run. Seam: `ChatAggregate.retry`.
  - Given a chat whose newest Run is failed, When the user retries, Then the act answers the draft of a queued Run of the same user message.
  - Given one whose newest Run is completed, or none, Then `RunNotRetryableError`.
- A reply starts through an active Run. Seam: `ChatAggregate.startReply`.
  - Given a completed Run, When the reply starts, Then `RunNotFoundError` naming its user message.
- A refused act stores nothing. Seam: `AskMessageUseCase.ask`, `RetryMessageUseCase.retry`.
  - Given a chat with a Run in work and a user past their limit, When the user asks, Then `RunActiveError`, no insert and no event.

**Tests.** New: `chat-aggregate`, `chat-policy`, `message-factory`. Changed: `run-policy`, `run-factory`, the three use cases' and the controller's expected inserts, the fakes' types, two drafts among the integration cases' plain fields. Gone: `chat-ask`, `chat-retry`, `message-reply`, each claim now held in the new three. Red first: with the new bodies as placeholders 70 of 196 chat cases failed; with `rename`'s, 3 of 197.

`behaviour-only-as-asked`: nothing a user sees changes; no table, column or migration. Unasked effect: a text the model refuses now dies when the draft is made, before the limits, not at the insert. The api and the assistant's adapter refuse such a text before it gets there.

**Visible check:** `bun --bun vitest run --project unit application/core/chat` (197 passed), and `git grep -nE 'ChatAsk|ChatRetry|MessageReply|AskableChat' -- application` prints nothing.

**Commits.** (1) drafts, factories, policies, aggregate, callers, tests and docs: 35 files, +530 −414 without the docs. (2) the three names: 9 files, +28 −26. (3) the rules and `application/CLAUDE.md`, once the code is accepted. One module, one step (rail 5).

**Files other Shapes' diffs also change:** none of the chat's code. `application/CLAUDE.md`: L4, L6, L9. `architecture.md`, `roadmap.md`: L4, L6, L9, L10 (`roadmap.md` L7 too). `database.md`: L4, L6, L9. `glossary.md`: L4, L6. `names.md`: L4's two `usage-rule-group…` patches. `choices.md`, `modules.md`: L9's `rule-choices-v3`. `arguments.md`: L9's `rule-scopes-v2`. Whichever lands second is redrawn over the first.
