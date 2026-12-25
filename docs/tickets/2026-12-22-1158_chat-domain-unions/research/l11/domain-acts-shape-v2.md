### Shape (v2, drawn over `cb7e773657`; no source file differs at `102a809304`)

The names in this draft are the first draft's and stand only until he picks (part 337). `<acts>` below is the unit that combines an act's policies and factories; the diffs call it `ChatAggregate`, or `TO NAME` in the docs.

`Already there:` the policy that answers nothing (`RunLimitPolicy.ensureBelow`, `domain/run-limit/run-limit-policy.ts:10`); a factory that answers a class (`RunFactory.start`, `domain/run/run-factory.ts:42`); the class of a record no table holds (`IdentityClaims`, `application/generic/identity/domain/identity/identity.model.ts:9`); the type guard Effect derives from the statuses it is given (`isAnyOf`, `repos/effect/packages/effect/src/Schema.ts:6441`); inserts that take any variant's fields and mint the id and the times.

`Decisions:`

1. **An act that needs a failed Run keeps both a policy and a factory that takes a failed Run.** The policy is a yes/no question that also narrows the type: `RunPolicy.isRetryable = Run.isAnyOf(['failed'])`. `[Q:ai]` 1.

   | Option | `retry` | What a wrong edit does | Bends |
   |---|---|---|---|
   | **(a) a policy that narrows (pick)** | policy, then `RunFactory.retry(failed: FailedRun)` | admitting another status, or dropping the policy, does not compile. A new status is refused without a compile error, the safe side | nothing in part 307: the policy hands nothing back. 212, answer 1 (`RunPolicy.ensureActive`) |
   | (b) a match of the four statuses in `<acts>`, no `RunPolicy` | the match is the check; the factory takes `FailedRun` | a new status must be decided. `alt-retry-by-a-match.diff`, +27 −57 | "policies … clean" (307), "we should have policies" (338): `retry` and `startReply` have none |
   | (c) a policy that answers nothing, `ensureRetryable` | the factory takes any Run's three fields | all three wrong edits tried compile; only unit cases see them. `alt-retry-by-a-void-policy.diff`, +52 −47 | no word of his; the type stops proving the Run failed. `startReply` still needs a match |

   `choice-over-a-closed-set-is-total` (strict) already lets a refinement built from named variants stand; the rules diff adds "or a policy". The guard must be `isAnyOf`'s: one typed by hand compiles while testing the wrong status (probe).

2. **A Run has one draft, `QueuedRunDraft`.** `[Q:ai]` 2.

   | Option | Cost |
   |---|---|
   | **(a) the draft an act makes, alone (pick)** | the other statuses go in as plain fields, which only integration cases do. "Any run" (part 101) holds: 31 integration cases passed |
   | (b) a draft per status and their union | three classes no act makes. `alt-a-draft-for-every-status.diff`, +26 −12. It is part 314 read word for word: "a new type per variant and their union" |

   Messages keep two drafts and their union, since acts make both.

3. **An act is a static of `<acts>` if and only if it can be refused.** `[Q:ai]` 3.

   | Option | The reply's end |
   |---|---|
   | **(a) refusable acts alone (pick)** | the use case calls `RunFactory.complete(started, { assistantMessageId, usage })`. `completeReply` goes: a unit he accepted at `L2.62`, which combines no policy (part 338) |
   | (b) `completeReply` stays | one call answers the message with its completed Run; the caller reads only the Run. `alt-complete-reply-kept.diff`, +35 −8; the rule must then name an act over two records |

4. **The insert mints ids and times, as today; the ask answers its message, and the Run is made from the stored message.** The other way, both made in the act (`alt-id-in-the-act.diff`, +19 −7: production compiles; 1 type error in a test, 3 cases red). What decides it:
   - an id made in a draft's constructor follows the wall clock, not Effect's, so a test cannot fix it;
   - with minted ids the Run can only follow the stored message, by type: `RunFactory.queue(<a draft>)` is TS2741;
   - ids in the act change a line of `effect-model-variants` (strict).

5. **The chat's draft is made by its caller:** `chats.insert(new ChatDraft({ userId }))`. Part 314 word for word asks a factory for the chat too; part 177 keeps a factory for a making that decides a rule, and this one decides none.

6. **An update answers what it does today, `{ updatedAt }`, and the controller makes the renamed chat, as today.** The other way, the whole chat (`alt-update-answers-the-chat.diff`, +12 −8): production compiles, 31 type errors in four test files, 1 case red, and two of the three callers drop the answer.

7. **What is lost.** Today a skipped ask check does not compile. After this, `messages.insert(MessageFactory.ask(chat, text))` in the use case compiles and lints clean; one unit case of `AskMessageUseCase` fails. This bends `method-applies-its-own-rules` (strict) for `MessageFactory.ask`, on part 307. The retry stays held by the type: its factory takes only a failed Run.

8. **The line "`ensure` hands back nothing" lands in this step, and the five places it turns false become open work.** Beside it, not picked:
   - the `names.md` hunk lands with the last step that changes a check: no false place, but L4, L6 and L7 are drawn against the old line meanwhile;
   - the five places change here: about +22 −33 in five files (the reviewer's count), in `scripts/` and `kernel/` too, against rail 5.

   A form clause is judged in code a change writes, and also in unchanged code that departs from two agreeing neighbours. `ensureStage` and `ensureLinked` do, so a review may raise them before L7.

9. **Two levels of service in the domain (part 340), one of them needed today.** The levels are in "The form". The chat needs no composing service. The nearest act is the reply, its start, message and end: three calls of the use case, because the model's call and the writes lie between them and the end needs the stored message's id.

10. **Decisions of his this bends,** on parts 307, 314 and 338:

    | Part | What changes |
    |---|---|
    | 143 | not two aggregates: one unit for a chat with its messages and Runs |
    | 145, 146, 149, 152, 154 | `ChatAsk` and `ChatRetry`, each check with its build, go |
    | 156 | the ask's check and `isNew` move to `ChatPolicy` |
    | 166, 167 | `MessageReply` goes; `MessageFactory` returns |
    | 212, answers 1 and 4 | the start's check and outcome are one call, `startReply`; `buildStartOutcome` stays |
    | 91 to 93 | `isOverLimit` → `isCutDue`, `ensureBelow` → `ensureBelowLimit` |
    | `L2.62` | `MessageReply.complete` goes |

- `[N:ai] Assumed:` **`<Model>Fields` stays the name of what an insert takes**, moved from the model's file to the repository's (parts 99 to 107).
- `[N:ai] Assumed:` **three false names go**, in a commit of their own.
- `[N:ai] Assumed:` **no overload for many is written here.** Parts 324 and 332 put it where a caller writes many; no caller of the chat does.

`[Q:ai]` 1. Does the retry keep a policy that narrows, `isRetryable`, with a factory that takes a failed Run? I recommend yes.
`[Q:ai]` 2. Does a Run have the one draft an act makes, `QueuedRunDraft`? I recommend yes.
`[Q:ai]` 3. Does `<acts>` hold only acts that can be refused, so `completeReply` goes? I recommend yes.

**How the ask runs**

```
AskMessageUseCase ──chat, text──▶ <acts>.ask
                                    ├─ ChatPolicy.ensureNoActiveRun(chat) ─▶ RunActiveError
                                    └─ MessageFactory.ask(chat, text)     ─▶ UserMessageDraft
AskMessageUseCase ──limits──▶ RunLimiter
AskMessageUseCase ──insert(draft)──▶ stored ──RunFactory.queue──▶ insert ─▶ AskedMessage
```

**Units** (under `application/core/chat/` unless said; all still to build, all drawn in the diff)

| # | Unit | Change | Neighbour |
|---|---|---|---|
| 1 | `domain/chat/chat-aggregate.ts` `ChatAggregate` | new: `ask`, `retry`, `startReply` | first of its kind, searched: `Aggregate\b` in `application/**/*.ts` |
| 2 | `domain/chat/chat-policy.ts` `ChatPolicy` | new: `ensureNoActiveRun`; `isNew` from `ChatAsk` | `domain/run-limit/run-limit-policy.ts:10` |
| 3 | `domain/run/run-policy.ts` `RunPolicy` | `ensureActive` → `isActive`; new `isRetryable` | first narrowing policy, searched: `isAnyOf\(`; the guard's use: `infra/data/message.repository.ts:49` |
| 4 | `domain/message/message-factory.ts` `MessageFactory` | new: `ask`, `reply` | `domain/run/run-factory.ts:33` |
| 5 | `domain/run/run-factory.ts` `RunFactory` | `queue` answers a draft; new `retry`; the rest kept | itself |
| 6 | `domain/{message/message,run/run,chat/chat}.model.ts` | the drafts in; `MessageFields`, `RunFields` out | first of its kind (data model), searched: `class .*Draft`; its form `identity.model.ts:9` |
| 7 | `packages/schema/schema-field.ts` `SchemaField.omitMinted` | new: a model's insert fields without those the insert mints | `SchemaField.Never`, same file |
| 8 | `infra/data/{message,run,chat}.repository.ts` | the `…Fields` types declared here; no body changes | `infra/data/chat.repository.ts:18` |
| 9 | the three message use cases | call `<acts>` or a factory; order of steps unchanged | themselves |
| 10 | `controllers/user-chat-controller.ts` | `createChat` inserts a `ChatDraft` | itself |
| 11 | `ChatAsk`, `ChatRetry`, `MessageReply`, `AskableChat` | gone | — |
| 12 | context cutter, context policy, run-limit policy, summariser, limiter | the three names only | — |

Kept, already in the form: `ChatContextFactory.compact`, `ChatContextBuilder.build`, `ChatContextCutter.cut` (none is an answer, not a refusal), `RunLimiter`. `ChatContextCut`, the pair of `splitToCompact` and `ContextMessage` stay plain types: they never reach a write. `ChatAssistant.reply`'s answer stays as parts 171 and 174 set it.

```ts
// packages/schema/schema-field.ts · a field is minted when its insert constructor fills it and the
// select one does not (constructorDefault: repos/effect/packages/effect/src/SchemaAST.ts:631)
SchemaField.omitMinted: <M extends InsertableModel>(model: M) => /* the insert variant's fields without MintedKeys<M> */

// domain/message/message.model.ts · Schema.Class: Schema.ts:17582; toTaggedUnion: Schema.ts:6502
export class UserMessageDraft extends Schema.Class<UserMessageDraft>('UserMessageDraft')(
  SchemaField.omitMinted(UserMessage),
) {}
export const MessageDraft = Schema.Union([UserMessageDraft, AssistantMessageDraft]).pipe(
  Schema.toTaggedUnion('author'),
)

// domain/run/run-policy.ts
export class RunPolicy {
  static readonly isActive = Run.isAnyOf(activeRunStatuses) // (run: Run) => run is QueuedRun | StartedRun
  static readonly isRetryable = Run.isAnyOf(['failed'])     // (run: Run) => run is FailedRun
}

// domain/chat/chat-aggregate.ts · Result.fromOption: Result.ts:453; map :844; liftPredicate :942
export class ChatAggregate {
  static readonly ask = (chat: Pick<Chat, 'id' | 'run' | 'userId'>, text: string):
    Result.Result<UserMessageDraft, RunActiveError> =>
    ChatPolicy.ensureNoActiveRun(chat).pipe(Result.map(() => MessageFactory.ask(chat, text)))

  static readonly retry = (chat: Pick<Chat, 'run'>):
    Result.Result<QueuedRunDraft, RunNotRetryableError> =>
    chat.run.pipe(
      Option.filter(RunPolicy.isRetryable),
      Result.fromOption(() => new RunNotRetryableError()),
      Result.map((failed) => RunFactory.retry(failed)),
    )

  static readonly startReply = (newest: Run): Result.Result<RunStartOutcome, RunNotFoundError> =>
    Result.liftPredicate(newest, RunPolicy.isActive,
      ({ userMessageId }) => new RunNotFoundError({ where: { userMessageId } }),
    ).pipe(Result.map((active) => RunFactory.buildStartOutcome(active)))
}
```

The callers, only the lines that change:

```diff
 // ask-message.use-case.ts
-const askable = yield* Effect.fromResult(ChatAsk.ensureAllowed(chat))
+const draft = yield* Effect.fromResult(ChatAggregate.ask(chat, text))
-const stored = yield* messages.insert(ChatAsk.buildMessageFields(askable, text))
+const stored = yield* messages.insert(draft)

 // retry-message.use-case.ts
-const failed = yield* Effect.fromResult(ChatRetry.ensureAllowed(chat))
+const draft = yield* Effect.fromResult(ChatAggregate.retry(chat))
-const queued = yield* runs.insert(ChatRetry.buildRunFields(failed))
+const queued = yield* runs.insert(draft)

 // reply-to-message.use-case.ts
-const active = yield* Effect.fromResult(RunPolicy.ensureActive(newest))
-const started = yield* Match.valueTags(RunFactory.buildStartOutcome(active), {
+const outcome = yield* Effect.fromResult(ChatAggregate.startReply(newest))
+const started = yield* Match.valueTags(outcome, {
-const message = yield* messages.insert(MessageReply.buildMessageFields(started, answered.text))
-const replied = MessageReply.complete(started, { message, usage: answered.usage })
+const message = yield* messages.insert(MessageFactory.reply(started, answered.text))
+const completed = RunFactory.complete(started, { assistantMessageId: message.id, usage: answered.usage })
```

**Names and shapes to pick** (part 337, 338; one rename pass once he picks). "Honest pick" means the business has no word for the input and the fields read are the input.

| Today's name in the diff | File | Takes | Answers | The input |
|---|---|---|---|---|
| `ChatAggregate` | `domain/chat/chat-aggregate.ts` | — | — | — |
| `.ask` | | `Pick<Chat, 'id' \| 'run' \| 'userId'>`, `text: string` | `UserMessageDraft` or `RunActiveError` | "a chat": honest pick; the text could be typed as the message's own text |
| `.retry` | | `Pick<Chat, 'run'>` | `QueuedRunDraft` or `RunNotRetryableError` | "a chat": honest pick |
| `.startReply` | | `Run` | `RunStartOutcome` or `RunNotFoundError` | "the message's newest Run": said by the parameter `newest` |
| `ChatPolicy` | `domain/chat/chat-policy.ts` | — | — | — |
| `.ensureNoActiveRun` | | `Pick<Chat, 'run'>` | nothing or `RunActiveError` | honest pick |
| `.isNew` | | `Pick<Chat, 'run'>` | yes or no | honest pick |
| `RunPolicy` | `domain/run/run-policy.ts` | — | — | — |
| `.isActive`, `.isRetryable` | | `Run` | yes or no, narrowing the Run | whole model |
| `MessageFactory` | `domain/message/message-factory.ts` | — | — | — |
| `.ask` | | `Pick<Chat, 'id' \| 'userId'>`, `text` | `UserMessageDraft` | honest pick |
| `.reply` | | `Pick<StartedRun, 'chatId' \| 'userId'>`, `text` | `AssistantMessageDraft` | the business has the word: a started Run. `StartedRun` whole reads better |
| `RunFactory` | `domain/run/run-factory.ts` | — | — | — |
| `.queue` | | `Pick<UserMessage, 'chatId' \| 'id' \| 'userId'>` | `QueuedRunDraft` | a stored message before its Run: no word for it yet, one worth finding |
| `.retry` | | `FailedRun` | `QueuedRunDraft` | whole variant |
| `UserMessageDraft`, `AssistantMessageDraft`, `MessageDraft` | `domain/message/message.model.ts` | — | — | — |
| `QueuedRunDraft` | `domain/run/run.model.ts` | — | — | — |
| `ChatDraft` | `domain/chat/chat.model.ts` | — | — | — |
| `SchemaField.omitMinted`, `MintedKeys` | `packages/schema/schema-field.ts` | a model | its fields to draft from | library code, no business word |
| `ChatContextPolicy.isCutDue` (was `isOverLimit`) | `domain/chat-context/chat-context-policy.ts` | `ContextUsage`, `{ tokensLimit }` | yes or no | true above 0.8 of the limit, not above it |
| `RunLimitPolicy.ensureBelowLimit` (was `ensureBelow`), its `activeCount` (was `active`) | `domain/run-limit/run-limit-policy.ts` | a count, `{ limit, userId }` | nothing or `RunLimitReachedError` | below what; a count, not a Run |
| `ChatContextCut.toSummarise` (was `summarised`) | `domain/chat-context/chat-context-cutter.ts` | — | — | those messages are not summarised yet |

Lines that fix a name pattern:

| Line | Fixes |
|---|---|
| `application/CLAUDE.md:65-68` | `<Model>Policy`, `<Model>Factory`, and `TO NAME` for the unit |
| `application/CLAUDE.md:11` | the file of a domain service, `<first-model>-<operation>.ts`; not edited |
| `application/CLAUDE.md:87-88` | `SchemaField.omitMinted` |
| `name-carries-its-role` (`names.md`) | a role as a name's last noun; not edited |

No rule line in the rules diff names a pattern. Added lines a new name would change: 155 of 535 in the code diff (18 for the unit alone), 2 of 61 in the rules diff (1), 15 of 32 in the docs diff (5).

**What `insert` and `update` take** (the compiler over a probe in the copy)

| Call | Verdict | Answer |
|---|---|---|
| `messages.insert(new UserMessageDraft({ chatId, text, userId }))`, or the same fields with `author: 'user'` | compiles | the fields with `createdAt`, `id` |
| `runs.insert(RunFactory.queue(message))`, or a status's own fields | compiles | that status's variant |
| `chats.insert(new ChatDraft({ userId }))`, `chats.insert({ userId })` | compiles | `Chat` |
| `runs.insert` of a failed Run with no `failure`, or with no `status`; a message with no `text` | refused, TS2345 | — |
| `messages.insert(<acts>.ask(chat, text))`, its refusal unread | refused, TS2345 | — |
| `chats.update({ title }, where)` | compiles | `{ updatedAt }` |
| `chats.update({}, where)`, `runs.update({ status }, where)` | refused, TS2345 | — |
| `RunFactory.retry(run)`, `RunFactory.start(run)`, a `Run` not narrowed | refused, TS2345 | — |

**His words on writes, and the chat today**
- One or many: "pick overload insert/update/delete and use it any where where we need to deal with 'many'" (324). No chat caller writes many.
- No row written: "put check only there" (325), where the database cannot raise. The chat checks it on update and delete alone.
- The where: `.where(DbFilter.encode(chats, Where.encode(where)))` (331) is what the chat's updates and deletes write.
- What a set writes: "null -> update valuue to null, if option(undefined) didn't update" (335). `ChatSet` does so: a field left out is not written, `Option.none()` writes null.
- **Part 334, not drawn:** "update by id … like insert single argument", or `{ set, where }`. The chat has 8 update calls, 3 of chats and 5 of Runs (`git grep`), plus 16 in tests. None could go by id alone: a chat's where carries its owner's id, the title's also "no title yet", and a Run's the status it was read in. So `update({ set, where })` would change those 24 calls, two signatures and the fakes that read both arguments, and nothing they write.

**The form, for another module's shaper**

Everywhere:
1. An `ensure…` checks one condition and answers its error or nothing. The caller goes on with the value it had.
2. A value the caller does not have yet is no check's answer: the lookup answers an optional and its step raises the absence (`scripts/worktree/worktree.service.ts:139-140`).

In the modules of `application/`:

3. A policy holds a model's checks: `ensure…`, `is…`, and `build…` of what they compare. Where a value is made from one variant, the policy is an `is…` over the variants it names, and narrows.
4. A factory makes a new record's draft or a record's next variant. It refuses nothing a user can reach.
5. A primitive service of the domain is over one model with the records under it. It has a static per act that can be refused: it calls the act's policies and factories, and answers what they made or the refusal.
6. A composing service of the domain is over several models. It calls models, policies, factories and primitive services.
7. Both are pure statics in `domain/`, no `Context.Service`. Neither reads nor writes; the use case does.
8. An act nothing refuses is the factory's static, called by the use case. A module whose records stand alone and whose acts combine nothing has no such service.
9. A quota lets no value be made: the service that reads for it calls the policy.
10. A draft is a class of the insert variant's fields without what the insert mints, one for each variant an act makes. A record whose every field is minted has none.
11. A factory constructs a draft where making it decides a rule, else its caller does. The constructor dies on a bad value, a defect; so the fields are checked at the edge, before the act.
12. An insert takes a draft or the plain fields. One record a call answers one; a list only where a caller writes many.
13. An update takes the fields it changes, or a whole variant with its read status in the where. Never a draft.
14. A value that needs an id from an earlier insert is made after it, in the same transaction.
15. A comparison that may find nothing to store keeps its own group and answers drafts or none. A value that lacks a field the domain computes is no draft.
16. A row no model declares (a credential) is a `Schema.Class` draft over the domain value and its parent's id, or stays a plain `…Fields` type: L6's Shape picks and says so.

**Rule edits** (`domain-acts-rules-v2.diff`, 8 files, +61 −49, not applied; lands once the code is accepted)

| Line | Edit | Cost |
|---|---|---|
| `verb-marks-the-kind-of-work` (`names.md:70`) | `ensure` hands back nothing; `is` may narrow | five places outside the chat turn false |
| `business-rule-is-pure` (`business-rules.md:14`) | defines policy, factory, the two levels of service, draft; an act is one static; the reach, quota and narrowing cases | a skipped policy compiles where the factory needs no variant |
| `status-move-is-a-typed-function` (`:60`) | the record is narrowed before the move; `DraftOrder` → `PlacedOrder` | none seen |
| `choice-over-a-closed-set-is-total` (`choices.md:46`) | the refinement may be a policy's; the example status `draft` → `open` | a new status is refused with no compile error |
| `pure-code-returns-plain-values` (`modules.md:102`) | "the value it hands back" → "what it answers, if anything" | none |
| `argument-shapes-derive-from-the-model` (`arguments.md:30`, `:44`) | `<Model>Fields` from the drafts where each variant has one; a draft sits in its model's file | usage and user follow in L4 and L6 |
| `effect-model-variants` (`models.md:66`), `comments.md:50` | a draft is a `Schema.Class`; the example status | none |
| `application/CLAUDE.md:65`, `:87` | the rule groups (`TO NAME`); `omitMinted` | none; 119 lines |

The docs diff (`domain-acts-docs-v2.diff`, 7 files, +33 −23): the glossary's Rule, Policy, Domain service and a new entry Draft; `architecture.md`, `database.md`, `testing.md`, `roadmap.md`, the README's picture. No text calls this unit an aggregate; that word stays `one-repository-per-record`'s.

**Open work this leaves, for `Later`**

| Place | Hands back or builds | Step |
|---|---|---|
| `LlmCall.ensureFinished` (`kernel/llm/llm-call.ts:84`) | the answer | L9 |
| `StagePolicy.ensureKind` (`scripts/stage/stage-policy.ts:10`; its comment `:7`) | the stage | L7 |
| `WorktreePolicy.ensureStage`, `ensureLinked` (`scripts/worktree/worktree-policy.ts:17`, `:26`) | the stage; the common dir | L7 |
| `ensureSuccess` (`scripts/scripts-program.service.ts:28`) | the exit code | L7 |
| `ensureListed`, `ensureNameFree`, in L7's draft only | the worktree; the link's file info | L7 |
| `LlmUsagePricing.build` (`llm-usage-pricing.ts:40`) | a new record's plain fields | L4 |
| `UserStore.create` (`user-store.service.ts`) | the credential as a literal | L6 |

Also `Later`, not drawn: whether a pair a service answers to one caller gets a class (G15); whether a user with its credential is one record or two. RC8's line falls away: `startReply` no longer matches the status twice.

**The Intent, proposed.** From "A user's act on a chat is a domain service" to "completes its Run (`L2.62`)" →
> An act on a chat, its messages or its Runs that can be refused is a pure static of the domain. It combines the act's policies, which check and hand nothing back, and the factories, and answers what a factory made (a draft before its insert, or the next variant) or the refusal. The ask's Run is made from its stored message. That a write takes an act's answer where a policy governs it is held by the factory's argument, or by the use cases' tests.

The No-go's first sentence → "No chat union; no message variants by status: a message, a Run and a chat not stored yet are drafts, no variant of the stored model." The others stay.

**Examples:**

- An ask needs no Run in work. Seam: `<acts>.ask`.
  - Given a chat no ask has reached, When the user asks "Plan a weekend in Lisbon", Then the act answers that message's draft, with no id and no time.
  - Given a chat whose newest Run is started, When the user asks, Then `RunActiveError` naming that Run.
- A policy hands nothing back. Seam: `ChatPolicy.ensureNoActiveRun`.
  - Given a chat whose newest Run is failed, When it is checked, Then nothing.
- Only a failed Run is retried. Seam: `<acts>.retry`.
  - Given a chat whose newest Run is failed, When the user retries, Then the draft of a queued Run of the same user message.
  - Given one whose newest Run is completed, or no Run, Then `RunNotRetryableError`.
- A reply starts through an active Run. Seam: `<acts>.startReply`.
  - Given a queued Run, Then the outcome holds it as read and its started variant.
  - Given a started Run a worker left, Then it is failed with the text of `RunStartedError`.
  - Given a completed Run, Then `RunNotFoundError` naming its user message.
- A refused act stores nothing. Seam: `AskMessageUseCase.ask`.
  - Given a chat with a Run in work and a user past their limit, When the user asks, Then `RunActiveError`, no insert and no event.
- A renamed chat carries the write's time. Seam: `UserChatController.renameChat`.
  - Given a chat older than the write, When it is renamed, Then the answer has the new title and the write's time.
- A draft holds no minted field. Seam: `SchemaField.omitMinted`.
  - Given a model with an id, times and a field with a default of its own, Then only the id and the times are left out.

`behaviour-only-as-asked`: nothing a user sees changes; no table, column or migration. One effect nobody asked for: a text the model refuses now dies when the draft is made, before the limits, with the draft's text, not at the insert with the row's. No text reaches it today: the api refuses it (`apps/rest-api/chat/chat.http.ts:59`), and so does the assistant's adapter (`chat-assistant.llm.ts:84-94`). Commit 1's `Decision:` says so.

**Visible check:** `bun --bun vitest run --project unit application/core/chat packages/schema` (222 passed), and `git grep -nE 'ChatAsk|ChatRetry|MessageReply|AskableChat' -- application` prints nothing.

**Commits,** each green alone in the copy. Size: one module and one function of a package, one step (rail 5).

| # | Commit | Holds |
|---|---|---|
| 1 | `:recycle: refactor` | policies, factories, drafts, `<acts>`, callers, tests, docs: 45 files, +593 −454 (code 38 files, +560 −431). The docs go here because `make doc-lint` fails on a path to a deleted file |
| 2 | `:recycle: refactor` | the three names: 9 files, +28 −26 |
| 3 | `:memo: docs` | the rules and `application/CLAUDE.md`, once the code is accepted: 8 files, +61 −49 |

Commit 1's message names five lines its code breaks until commit 3 and why, the No-go on a rule edit before its code is accepted: `business-rules.md:22-25` and `:62-64`, `modules.md:102-103`, `arguments.md:44-47`, `application/CLAUDE.md:65-69`. It also names `method-applies-its-own-rules` with Decision 7's cost.

**Files other Shapes' diffs also change** (their newest diffs under `research/`): none of the chat's code. The one that lands second is redrawn over the first.

| File | Also changed by |
|---|---|
| `packages/schema/__tests__/schema-field.test.ts` | L8 |
| `application/CLAUDE.md` | L4, L6, L9 |
| `models.md` | L4, L6 |
| `names.md` | L4's two rule patches |
| `choices.md`, `modules.md`, `arguments.md` | L9's rule patches |
| `architecture.md` | L4, L6, L9, L10 |
| `database.md` | L4, L6, L9 |
| `glossary.md` | L4, L6 |
| `testing.md` | L4 |
| `roadmap.md` | L4, L6, L7, L9, L10 |
