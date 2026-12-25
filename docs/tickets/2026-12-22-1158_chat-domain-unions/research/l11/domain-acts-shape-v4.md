### Shape (v4, drawn over `cb7e773657`; no source file differs at `a81bf6c45b`)

`Already there:` the policy that answers nothing (`RunLimitPolicy.ensureBelow`, `domain/run-limit/run-limit-policy.ts:10`); a factory that answers a class (`RunFactory.start`, `domain/run/run-factory.ts:42`); the class of a record no table holds (`IdentityClaims`, `application/generic/identity/domain/identity/identity.model.ts:9`); the type guard Effect derives from the statuses it is given (`isAnyOf`, `repos/effect/packages/effect/src/Schema.ts:6441`); inserts that take any variant's fields and mint the id and the times.

`Decisions:` 1 to 14 are answered (part 341, "ok."), and the names are his. New in this draft: a patch he may take (3), and two rule edits (15, 16) that land with commit 3 on his word. No question is left.

1. **A service of the domain is named for its act, one a file:** `ChatAsk.ask`, `ChatRetry.retry`, `RunStart.start`. `isNew` stays on `ChatAsk` (part 156).

2. **A policy is named for its act:** `ChatAskPolicy`, `RunRetryPolicy`, `RunStartPolicy`. `ChatContextPolicy` and `RunLimitPolicy` keep his names of parts 91 to 93.

3. **A policy may answer yes or no and narrow the Run, by one line of `isAnyOf`.** The service raises the refusal, and the factory takes the narrowed variant alone.
   - What it holds: `RunFactory.retry` and `startOrAbandon` refuse a Run the policy did not narrow (TS2345).
   - Its cost: a status added later is refused with no compile error, and `choice-over-a-closed-set-is-total` (strict) gains "or a policy". Dropping `started` from the start's policy compiles too; four unit cases fail.
   - The other side, his to take: `alt-active-and-settled-lists-v4.diff`, +6 −4 in `run.model.ts` alone. `Run` is built from two lists, the active and the settled, and `ActiveRun` from the first. The cost then reads: a status added later must be put among the active or the settled; one put among the settled is refused by the retry with no compile error. Run with a fifth status, `paused`:

     | | Where the author puts it | What the type check says in `domain/` |
     |---|---|---|
     | as drawn | in `Run` | the ask's policy and the cutter lack an arm; nothing points at `ActiveRun` or the two narrowing policies |
     | as drawn | in `Run`, and he remembers `ActiveRun` | the same, and `startOrAbandon` lacks an arm (TS2741) |
     | with the patch | among the active: `Run` and `ActiveRun` both get it | the same, `startOrAbandon` too |
     | with the patch | among the settled | the ask's policy and the cutter lack an arm; nothing else |

     Outside `domain/` all four fail alike: the Run's repository against the kernel's list of statuses, the model's test and the e2e. So the patch adds no error of its own; it makes the author choose a side in the one place he has to edit.
   - Refused, a match of the four statuses in the service (`alt-retry-by-a-match-v4.diff`, +25 −61): the retry and the start would have no policy.
   - Refused, a policy that answers nothing (`alt-retry-by-a-void-policy-v4.diff`, +48 −51): the factory would take any Run, and only tests would hold it.
   - Refused, a table of all four statuses: a negated body, or the right status set to false, still compiles (run by the names table's second reader), and the start's table would be a third list of the active statuses.

4. **The message factory says what it makes:** `draftUserMessage(chat, text)` and `draftAssistantMessage(started, text)`, the second taking a whole `StartedRun`, so a queued one is refused by type.
   - It bends one-concept-one-form: `RunFactory.queue` and `.retry` answer drafts too, and do not say `draft…`. He picked both.

5. **Six smaller renames:** `startOrAbandon`, `cutDueShare`, `buildSize`, and the second draft's `isCutDue`, `ensureBelowLimit` (with `activeCount`) and `toSummarise`.

6. **A Run has one draft, `QueuedRunDraft`.** The message keeps two and their union. The other side: `alt-a-draft-for-every-status-v4.diff`, +26 −12.

7. **An act that can be refused is one static of a domain service.** The reply's end refuses nothing and has no policy, so the use case calls `RunFactory.complete`, and `completeReply` goes. The other side: `alt-complete-reply-kept-v4.diff`, +42 −5.

8. **A domain service is defined by what it combines and spans (part 340), not by refusing.** The two levels differ by what the static takes. The third draft said "one model with the records under it" against "several models", which put the cutter on both; the words change, the levels do not (part 341, answer 7).

   | Level | Takes | In the chat |
   |---|---|---|
   | primitive: one act on one record | one record, given with the records read under it | `ChatAsk`, `ChatRetry`, `RunStart` |
   | composing: a value made from several | several records or values | `ChatContextCutter`, under his name of part 93: a chat's messages, its context and a usage; it refuses nothing |

   No new composing service is needed. The reply's start, message and end stay three calls of the use case: the model's call and the writes lie between them, and the end needs the stored message's id.

9. **The insert mints ids and times, as today; the ask answers its message, and the Run is made from the stored message.** The other side: `alt-id-in-the-act-v4.diff`, +19 −8; production compiles, 1 type error in a test, 3 cases red.
   - An id made in a draft's constructor follows the wall clock, not Effect's.
   - With minted ids the Run can only follow the stored message, by type (TS2741).
   - Ids in the act change a line of `effect-model-variants` (strict).

10. **The chat's draft is made by its caller,** `new ChatDraft({ userId })`. Part 314 word for word asks a factory for it too; part 177 keeps a factory for a making that decides a rule.

11. **An update answers `{ updatedAt }`, as today, and the controller makes the renamed chat.** The other side: `alt-update-answers-the-chat-v4.diff`, +12 −8; 31 type errors in four test files, 1 case red.

12. **What is lost.** Today `buildMessageFields` refuses a chat no check passed. After this `draftUserMessage` takes any chat: `messages.insert(MessageFactory.draftUserMessage(chat, text))` in the use case compiles and lints clean, and one unit case of `AskMessageUseCase` holds it.
    - As today, a draft made another way compiles: a literal in the ask, `RunFactory.queue` of any Run in the retry. The use cases' tests hold both. The third draft said that a skipped ask check does not compile today and that the retry stays held by type: both were too broad.
    - It bends `method-applies-its-own-rules` (strict) for the ask, on part 307, until commit 3 (Decision 15).
    - Refused: a policy that narrows the chat; the draft's constructor and a literal stay open, and the refusal looks the active Run up again.

13. **The line "`ensure` hands back nothing" lands in this step, and the places it turns false become open work** (table below). A form clause is also judged in unchanged code that departs from two agreeing neighbours, as `ensureStage` and `ensureLinked` do, so a review may raise them before L7.

14. **His earlier words this bends,** on parts 307, 314, 338, 340 and 341:

    | Part | What changes |
    |---|---|
    | 50, 62 | `MessageFactory.ask`, `.reply` → `draftUserMessage`, `draftAssistantMessage` |
    | 91 to 93 | `isOverLimit`, `ensureBelow`, `cutShare`, `buildUsageTokensSize` renamed |
    | 143 | one call that checks and makes is back |
    | 145, 146, 149, 152, 154, 156 | `ChatAsk`, `ChatRetry` and `isNew` stay; `ensureAllowed` and `build…Fields` become one act each |
    | 166, 167 | `MessageReply` goes; `MessageFactory` returns |
    | 212, answers 1 and 4 | `ensureActive` → `RunStartPolicy.isActive`, `buildStartOutcome` → `startOrAbandon`, both behind `RunStart.start` |
    | 294, 307 | "policies ensure and void or error" holds for the checks that narrow nothing |
    | `L2.62` | `MessageReply.complete` goes |

15. **A rule changes: `method-applies-its-own-rules` (`records.md`, strict) gains a line.** "A factory's static is no such method: it refuses nothing, and the act that calls it applies the rules and hands it what they let through." Without it every factory behind an `ensure…`, in every module, breaks this rule by following the next one.

16. **A rule is split: `business-rule-is-pure` keeps what a rule is and where it sits; a new block beside it, `act-that-refuses-is-one-static`, holds the act.** The new block defines policy, factory, domain service and draft, says that an act is one static, and that its value reaches a write only through that act. `rule-is-one-trait` (strict) asks one property a block, and code can keep one of these and break the other.

- `[N:ai] Assumed:` **no overload for many is written here.** Parts 324 and 332 put it where a caller writes many; no caller of the chat does.
- `[N:ai] Assumed:` **the repositories' signatures stay as they are drawn** until he picks the two forms of parts 341 to 343.
- `[N:ai] Assumed:` **`MessageFields<A>` and `RunFields<S>` keep their names and their exports for now.** No production file outside each repository reads them: only the tests' fakes and one integration file do (unexported, only those fail to compile). They are the "fields" he called dump names in part 314. If an insert takes models (part 341), `MessageFields` becomes `MessageDraft`. `RunFields` would be `QueuedRunDraft`, which refuses the integration cases that insert a Run of another status, so those cases need another way in. If they stay, the business reading is `NewMessage<A>` and `NewRun<S>`, against the pattern `<Model>Fields` of `argument-shapes-derive-from-the-model` (form). It goes to him with the forms of the writes.

**How the ask runs**

```
AskMessageUseCase ──chat, text──▶ ChatAsk.ask
                                    ├─ ChatAskPolicy.ensureNoActiveRun(chat)     ─▶ RunActiveError
                                    └─ MessageFactory.draftUserMessage(chat, text) ─▶ UserMessageDraft
AskMessageUseCase ──limits──▶ RunLimiter
AskMessageUseCase ──insert(draft)──▶ stored ──RunFactory.queue──▶ insert ─▶ AskedMessage
```

**Units** (under `application/core/chat/` unless said; all still to build, all drawn in the diff)

| # | Unit | Change | Neighbour |
|---|---|---|---|
| 1 | `domain/chat/chat-ask.ts`, `chat-retry.ts` | `ensureAllowed` and `build…Fields` → `ask`, `retry`; `isNew` stays; `AskableChat` gone | themselves |
| 2 | `domain/run/run-start.ts` `RunStart` | new: `start` | `domain/chat/chat-ask.ts` |
| 3 | `domain/chat/chat-ask-policy.ts` `ChatAskPolicy` | new: `ensureNoActiveRun` | `domain/run-limit/run-limit-policy.ts:10` |
| 4 | `domain/run/run-start-policy.ts`, `run-retry-policy.ts` | new: `isActive`, `isRetryable`; `RunPolicy` gone | first narrowing policy, searched: `isAnyOf\(`; the guard's use: `infra/data/message.repository.ts:49` |
| 5 | `domain/message/message-factory.ts` `MessageFactory` | new: `draftUserMessage`, `draftAssistantMessage`; `MessageReply` gone | `domain/run/run-factory.ts:33` |
| 6 | `domain/run/run-factory.ts` `RunFactory` | `queue` answers a draft; new `retry`; `startOrAbandon` | itself |
| 7 | `domain/{message/message,run/run,chat/chat}.model.ts` | the drafts in; `MessageFields`, `RunFields` out | first of its kind (data model), searched: `class .*Draft`; its form `identity.model.ts:9` |
| 8 | `packages/schema/schema-field.ts` `SchemaField.omitMinted` | new: a model's insert fields without those the insert mints. Not the model's `jsonCreate`, which usage reads today (`llm-usage-pricing.ts:40`): it is what the API may send, so it drops every `Sensitive` field | `SchemaField.Never`, same file |
| 9 | `infra/data/{message,run,chat}.repository.ts` | the `…Fields` types declared here; no body changes | `infra/data/chat.repository.ts:18` |
| 10 | the three message use cases | call a service or a factory; order of steps unchanged | themselves |
| 11 | `controllers/user-chat-controller.ts` | `createChat` inserts a `ChatDraft` | itself |
| 12 | context cutter, context policy, run-limit policy, summariser, limiter | names only | — |

Kept, already in the form: `ChatContextFactory.compact`, `ChatContextBuilder.build`, `ChatContextCutter.cut` with its arguments (none is an answer, not a refusal), `RunLimiter`. `ChatContextCut`, the pair of `splitToCompact` and `ContextMessage` stay plain types: they never reach a write. `ChatAssistant.reply`'s answer stays as parts 171 and 174 set it. `StoredChatContext` is not moved.

```ts
// packages/schema/schema-field.ts · a field is minted when its insert constructor fills it and the
// select one does not, a starting value on the insert alone included (constructorDefault: repos/effect/packages/effect/src/SchemaAST.ts:631)
SchemaField.omitMinted: <M extends InsertableModel>(model: M) => /* the insert variant's fields without MintedKeys<M> */

// domain/message/message.model.ts · Schema.Class: Schema.ts:17582; toTaggedUnion: Schema.ts:6502
export class UserMessageDraft extends Schema.Class<UserMessageDraft>('UserMessageDraft')(
  SchemaField.omitMinted(UserMessage),
) {}
export const MessageDraft = Schema.Union([UserMessageDraft, AssistantMessageDraft]).pipe(
  Schema.toTaggedUnion('author'),
)

// domain/run/run-start-policy.ts, run-retry-policy.ts
RunStartPolicy.isActive = Run.isAnyOf(activeRunStatuses)  // (run: Run) => run is ActiveRun
RunRetryPolicy.isRetryable = Run.isAnyOf(['failed'])      // (run: Run) => run is FailedRun

// domain/chat/chat-ask.ts · Result.map: Result.ts:844
export class ChatAsk {
  static readonly ask = (chat: Pick<Chat, 'id' | 'run' | 'userId'>, text: string):
    Result.Result<UserMessageDraft, RunActiveError> =>
    ChatAskPolicy.ensureNoActiveRun(chat).pipe(
      Result.map(() => MessageFactory.draftUserMessage(chat, text)),
    )

  static readonly isNew = (chat: Pick<Chat, 'run'>): boolean => Option.isNone(chat.run)
}

// domain/chat/chat-retry.ts · Result.fromOption: Result.ts:453
export class ChatRetry {
  static readonly retry = (chat: Pick<Chat, 'run'>):
    Result.Result<QueuedRunDraft, RunNotRetryableError> =>
    chat.run.pipe(
      Option.filter((run) => RunRetryPolicy.isRetryable(run)),
      Result.fromOption(() => new RunNotRetryableError()),
      Result.map((failed) => RunFactory.retry(failed)),
    )
}

// domain/run/run-start.ts · Result.liftPredicate: Result.ts:942
export class RunStart {
  static readonly start = (newest: Run): Result.Result<RunStartOutcome, RunNotFoundError> =>
    Result.liftPredicate(newest, (run) => RunStartPolicy.isActive(run),
      ({ userMessageId }) => new RunNotFoundError({ where: { userMessageId } }),
    ).pipe(Result.map((active) => RunFactory.startOrAbandon(active)))
}
```

The callers, only the lines that change:

```diff
 // ask-message.use-case.ts
-const askable = yield* Effect.fromResult(ChatAsk.ensureAllowed(chat))
+const draft = yield* Effect.fromResult(ChatAsk.ask(chat, text))
-const stored = yield* messages.insert(ChatAsk.buildMessageFields(askable, text))
+const stored = yield* messages.insert(draft)

 // retry-message.use-case.ts
-const failed = yield* Effect.fromResult(ChatRetry.ensureAllowed(chat))
+const draft = yield* Effect.fromResult(ChatRetry.retry(chat))
-const queued = yield* runs.insert(ChatRetry.buildRunFields(failed))
+const queued = yield* runs.insert(draft)

 // reply-to-message.use-case.ts
-const active = yield* Effect.fromResult(RunPolicy.ensureActive(newest))
-const started = yield* Match.valueTags(RunFactory.buildStartOutcome(active), {
+const outcome = yield* Effect.fromResult(RunStart.start(newest))
+const started = yield* Match.valueTags(outcome, {
-const message = yield* messages.insert(MessageReply.buildMessageFields(started, answered.text))
-const replied = MessageReply.complete(started, { message, usage: answered.usage })
+const message = yield* messages.insert(MessageFactory.draftAssistantMessage(started, answered.text))
+const completed = RunFactory.complete(started, { assistantMessageId: message.id, usage: answered.usage })
```

**The names, final**

| Call | Takes | Answers | Said aloud |
|---|---|---|---|
| `ChatAsk.ask` | `Pick<Chat, 'id' \| 'run' \| 'userId'>`, `text: string` | `UserMessageDraft` or `RunActiveError` | ask this in the chat |
| `ChatAsk.isNew` | `Pick<Chat, 'run'>` | yes or no | is the chat new? |
| `ChatRetry.retry` | `Pick<Chat, 'run'>` | `QueuedRunDraft` or `RunNotRetryableError` | retry the chat's last Run |
| `RunStart.start` | `newest: Run` | `RunStartOutcome` or `RunNotFoundError` | start the newest Run |
| `ChatAskPolicy.ensureNoActiveRun` | `Pick<Chat, 'run'>` | nothing or `RunActiveError` | the ask's policy: no active Run |
| `RunRetryPolicy.isRetryable` | `Run` | `run is FailedRun` | can this Run be retried? |
| `RunStartPolicy.isActive` | `Run` | `run is ActiveRun` | is this Run active? |
| `MessageFactory.draftUserMessage` | `Pick<Chat, 'id' \| 'userId'>`, `text: string` | `UserMessageDraft` | draft the user's message in this chat |
| `MessageFactory.draftAssistantMessage` | `StartedRun`, `text: string` | `AssistantMessageDraft` | draft the assistant's message of this started Run |
| `RunFactory.queue` | `Pick<UserMessage, 'chatId' \| 'id' \| 'userId'>` | `QueuedRunDraft` | queue a Run for this message |
| `RunFactory.retry` | `FailedRun` | `QueuedRunDraft` | retry this failed Run |
| `RunFactory.start` | `QueuedRun` | `StartedRun` | start this queued Run |
| `RunFactory.startOrAbandon` | `ActiveRun` | `RunStartOutcome` | start or abandon the active Run |
| `RunFactory.complete` | `StartedRun`, `{ assistantMessageId, usage }` | `CompletedRun` | complete the started Run with this reply |
| `RunFactory.fail` | `ActiveRun`, `cause` | `FailedRun` | fail the active Run for this cause |
| `RunLimitPolicy.ensureBelowLimit` | `activeCount: number`, `{ limit, userId }` | nothing or `RunLimitReachedError` | the user's active Runs are below the limit |
| `ChatContextPolicy.isCutDue` | `ContextUsage`, `{ tokensLimit }` | yes or no | is a cut due? |
| `ChatContextPolicy.buildSize`, `.cutDueShare` | `ContextUsage`; — | `number`; `0.8` | the context's size; the share at which a cut is due |
| `ChatContextCutter.cut` | the messages, `{ context, tokensLimit, usage }` | `ChatContextCut` (`remain`, `toSummarise`) or none | cut the context, if it is due |
| `SchemaField.omitMinted` | a model | its insert fields without the minted ones | the model's fields, minted ones omitted |

| Type | What it is | Said aloud |
|---|---|---|
| `UserMessageDraft`, `AssistantMessageDraft`, `MessageDraft` | a message not stored yet; the third is their union | the user's message, drafted |
| `QueuedRunDraft` | a Run not stored yet | a queued Run, drafted |
| `ChatDraft` | a chat not stored yet | a chat, drafted |
| `MintedKeys<M>` | the keys an insert mints | the minted keys of the model |
| `MessageFields<A>`, `RunFields<S>`, `ChatFields` | what an insert takes as a literal | see `Assumed:` |

Each `Pick` of a chat is what the static reads, as `business-rule-is-pure` asks; the call passes the whole chat. `RunFactory.queue`'s pick is a stored message before its Run, for which the business has no word.

**What `insert` and `update` take today** (the second draft's compiler probe, not rerun; parts 341 to 343 may change it)

| Call | Verdict | Answer |
|---|---|---|
| `messages.insert(new UserMessageDraft({ chatId, text, userId }))`, or the same fields with `author: 'user'` | compiles | the fields with `createdAt`, `id` |
| `runs.insert(RunFactory.queue(message))`, or a status's own fields | compiles | that status's variant |
| `chats.insert(new ChatDraft({ userId }))`, `chats.insert({ userId })` | compiles | `Chat` |
| `runs.insert` of a failed Run with no `failure`, or with no `status`; a message with no `text` | refused, TS2345 | — |
| `messages.insert(ChatAsk.ask(chat, text))`, its refusal unread | refused, TS2345 | — |
| `chats.update({ title }, where)` | compiles | `{ updatedAt }` |
| `chats.update({}, where)`, `runs.update({ status }, where)` | refused, TS2345 | — |
| `RunFactory.retry(run)`, `RunFactory.start(run)`, a `Run` not narrowed | refused, TS2345 | — |

**His words on writes, and the chat today**
- One or many: "pick overload insert/update/delete and use it any where where we need to deal with 'many'" (324). No chat caller writes many.
- No row written: "put check only there" (325), where the database cannot raise. The chat checks it on update and delete alone.
- The where: `.where(DbFilter.encode(chats, Where.encode(where)))` (331) is what the chat's updates and deletes write.
- What a set writes: "null -> update valuue to null, if option(undefined) didn't update" (335). `ChatSet` does so: a field left out is not written, `Option.none()` writes null.
- Open with him, drawn apart: `insert` and `update` that take models (341), one `select` with a limit under `getOne` (342, 343).
- **Part 334, not drawn:** "update by id … like insert single argument", or `{ set, where }`. The chat has 8 update calls, 3 of chats and 5 of Runs (`git grep`), plus 16 in tests. None could go by id alone: a chat's where carries its owner's id, the title's also "no title yet", and a Run's the status it was read in. So `update({ set, where })` would change those 24 calls, two signatures and the fakes that read both arguments, and nothing they write.

**The form, for another module's shaper**

Everywhere:
1. An `ensure…` checks one condition and answers its error or nothing. The caller goes on with the value it had.
2. A value the caller does not have yet is no check's answer: the lookup answers an optional and its step raises the absence (`scripts/worktree/worktree.service.ts:139-140`).

In the modules of `application/`. The other kinds (`<Model><Value>`, usage's `<Model>State`) stay as `application/CLAUDE.md` lists them.

3. A policy holds the checks of an act, `<Act>Policy`, or of a model, `<Model>Policy`: `ensure…`, `is…`, and `build…` of what they compare. Where a value is made from some variants alone, the policy is an `is…` that names them and narrows to them.
4. A factory makes, from one model, a new record's draft, a record's next variant, an act's outcome with the values its caller writes (`startOrAbandon`), or a value a record holds (`compact`). It refuses nothing a user can reach.
5. A service of the domain combines policies, factories and models. It is defined by what it combines and spans, not by refusing.
   - Primitive, `<Model><Act>`: one act on one record, given with the records read under it (`ChatAsk`).
   - Composing, `<FirstModel><Operation>`: a value made from several records or values it is given (a chat's messages, its context and a usage; a request and a price). It may call primitive services (`LlmUsagePricing`; `ChatContextCutter`, under its own name).
   - A draft computed from several values is the composing service's (`LlmUsagePricing`).
6. An act that can be refused is one static of such a service: it answers what the factories made, or the refusal.
7. Both levels are pure statics in `domain/`, no `Context.Service`. Neither reads nor writes; the use case does.
8. An act nothing refuses, made by one factory, is the factory's static, called by the use case. A module whose acts combine nothing has no such service.
9. A quota lets no value be made: the service that reads for it calls the policy.
10. A draft is a class of the insert variant's fields without what the insert mints, one for each variant an act makes. A record whose every field is minted has none.
11. A factory constructs a draft where making it decides a rule, else its caller does. The constructor dies on a bad value, a defect; so the fields are checked at the edge, before the act.
12. An insert takes a draft or the plain fields. One record a call answers one; a list only where a caller writes many.
13. An update takes the fields it changes, or a whole variant with its read status in the where. Never a draft.
14. A value that needs an id from an earlier insert is made after it, in the same transaction.
15. A comparison that may find nothing to store keeps its own group, `<Model>Changes` with `diff` (`LlmPriceChanges.diff`, L4), and answers drafts or none. A value that lacks a field the domain computes is no draft.
16. A row no model declares (a credential) is a `Schema.Class` draft over the domain value and its parent's id, or stays a plain `…Fields` type: L6's Shape picks and says so.

**Rule edits** (`domain-acts-rules-v4.diff`, 10 files, +83 −55, not applied; lands once the code is accepted)

| Line | Edit | Cost |
|---|---|---|
| `verb-marks-the-kind-of-work` (`names.md:70`) | `ensure` hands back nothing; `is` may narrow | five places outside the chat turn false |
| `business-rule-is-pure` (`business-rules.md:14`) | keeps purity, typing, small pieces and placement; a domain service is a rule group | none |
| `act-that-refuses-is-one-static` (new, `business-rules.md`) | defines policy, factory, the two levels of service, draft; an act is one static; the reach, quota and narrowing cases, the last with an example. Its value reaches a write only through the act "where a policy can refuse an act", so the cutter, which refuses nothing, is out | a skipped policy compiles where the factory needs no variant |
| `method-applies-its-own-rules` (`records.md:66`) | a factory's static is no such method | the same |
| `status-move-is-a-typed-function` (`:60`) | the record is narrowed before the move; `DraftOrder` → `PlacedOrder` | none seen |
| `choice-over-a-closed-set-is-total` (`choices.md:46`) | the refinement may be a policy's, "each leaving every other case out or refused"; the example status `draft` → `open` | a new status is refused with no compile error |
| `pure-code-returns-plain-values` (`modules.md:102`) | "the value it hands back" → "what it answers, if anything" | none |
| `argument-shapes-derive-from-the-model` (`arguments.md:30`, `:44`) | `<Model>Fields` from the drafts where each variant has one; a record with every field minted has no draft; a draft sits in its model's file | usage and user follow in L4 and L6 |
| `effect-model-variants` (`models.md:66`), `comments.md:50` | a draft is a `Schema.Class` over the model's own insert fields; the example status | none; 120 lines, a line won in the same block's Tier |
| `domain-returns-no-event` (`deliveries.md:76`) | "a rule group over several models" → "a domain service" | none |
| `application/CLAUDE.md:10`, `:65`, `:87` | the file of a group or service is its class's name; `<Act>Policy` or `<Model>Policy`; the two patterns of a service, its verbs still `is…` and `build…`; `omitMinted` | none; 120 lines |

The docs diff (`domain-acts-docs-v4.diff`, 7 files, +41 −27): the glossary's Rule, Policy, Domain service and a new entry Draft; `architecture.md` (its recipe for a new module names the files of a policy, a factory and an act; a draft is no value object), `database.md`, `testing.md`, `roadmap.md`, the README's picture. "Aggregate" stays `one-repository-per-record`'s word.

**Open work this leaves, for `Later`**

| Place | Hands back or builds | Step |
|---|---|---|
| `LlmCall.ensureFinished` (`kernel/llm/llm-call.ts:84`) | the answer | L9 |
| `StagePolicy.ensureKind` (`scripts/stage/stage-policy.ts:10`; its comment `:7`) | the stage | L7 |
| `WorktreePolicy.ensureStage`, `ensureLinked` (`scripts/worktree/worktree-policy.ts:17`, `:26`; its class's doc `:14`) | the stage; the common dir | L7 |
| `ensureSuccess` (`scripts/scripts-program.service.ts:28`) | the exit code | L7 |
| `docs/knowledge/ai.md:12`, `:28`, `:178` | describe `ensureFinished` as a step of `LlmCall.ask`; read again once it hands nothing back | L9 |
| `ensureListed`, `ensureNameFree`, in L7's draft only | the worktree; the link's file info | L7 |
| `LlmUsagePricing.build` (`llm-usage-pricing.ts:40`) | a new record's plain fields | L4 |
| `UserStore.create` (`user-store.service.ts`) | the credential as a literal | L6 |

Also `Later`, not drawn: whether a pair a service answers to one caller gets a class (G15); whether a user with its credential is one record or two. `StoredChatContext`'s name (already there). RC8's line falls away: `RunStart.start` no longer matches the status twice. If he leaves Decision 3's patch, the two lists of a Run's statuses. The doc of `buildTokensSize` (`chat-context-cutter.ts:21-22`) says "None" where the function answers 0.

**The Intent, proposed** (line 13 and the No-go; the main session writes them). From "A user's act on a chat is a domain service" to "completes its Run (`L2.62`)" →
> An act on a chat, its messages or its Runs that can be refused is one static of a service of the domain, named for the act (`ChatAsk`, `ChatRetry`, `RunStart`): it runs the act's policy, which hands nothing back or narrows the Run, and answers what a factory made (a draft before its insert, or the Run's next variant) or the refusal. The ask's Run is made from its stored message, and the use case completes the reply's Run. `RunFactory.retry` and `startOrAbandon` take only the narrowed Run; that a use case goes through its act is held by its tests.

The No-go's first sentence, "No chat union; no message variants by status, and no `DraftMessage`." →
> No chat union; no message variants by status: a message, a Run and a chat not stored yet are drafts (`UserMessageDraft`), no variant of the stored model.

**Examples:**

- An ask needs no Run in work. Seam: `ChatAsk.ask`.
  - Given a chat no ask has reached, When the user asks "Plan a weekend in Lisbon", Then the act answers that message's draft, with no id and no time.
  - Given a chat whose newest Run is started, When the user asks, Then `RunActiveError` naming that Run.
- A policy hands nothing back. Seam: `ChatAskPolicy.ensureNoActiveRun`.
  - Given a chat whose newest Run is failed, When it is checked, Then nothing.
- Only a failed Run is retried. Seam: `ChatRetry.retry`.
  - Given a chat whose newest Run is failed, When the user retries, Then the draft of a queued Run of the same user message.
  - Given one whose newest Run is completed, or no Run, Then `RunNotRetryableError`.
- A reply starts through an active Run. Seam: `RunStart.start`.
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

**Visible check:** `bun --bun vitest run --project unit application/core/chat packages/schema` (222 passed), and `git grep -nE 'AskableChat|ensureAllowed|MessageReply|RunPolicy\.|buildStartOutcome' -- application` prints nothing.

**Commits,** each green alone in the copy. Size: one module and one function of a package, one step (rail 5).

| # | Commit | Holds |
|---|---|---|
| 1 | `:recycle: refactor` | services, policies, factories, drafts, callers, tests, docs: 49 files, +574 −406 (code 42 files, +534 −380). The docs go here because they name what goes |
| 2 | `:recycle: refactor` | the six smaller renames and their line of `roadmap.md`: 13 files, +41 −40 |
| 3 | `:memo: docs` | the rules and `application/CLAUDE.md`, once the code is accepted: 10 files, +83 −55 |

Commit 1's message names the lines its code breaks until commit 3 and why, the No-go on a rule edit before its code is accepted: `business-rules.md:22-25` and `:62-64`, `modules.md:102-103`, `arguments.md:44-47`, `application/CLAUDE.md:10-11` and `:65-69`, and `choices.md:46-48` (`choice-over-a-closed-set-is-total`, strict): the policy names the variants, not its caller, on part 341; its cost, a status added later is refused with no compile error. It also names `method-applies-its-own-rules` with Decision 12's cost.

It names where each removed case's claim lives: the retry's refusals by status in `run-retry-policy.test.ts` and its draft in `run-factory.test.ts` `retry`; the ask's refusals in `chat-ask-policy.test.ts`; the reply's start in `run-start.test.ts` and `run-start-policy.test.ts`; the assistant's message in `message-factory.test.ts`; `MessageReply.complete` goes with its code, the Run's completion staying in `run-factory.test.ts`.

**Files other Shapes' diffs also change** (their newest diffs under `research/`): none of the chat's code. The one that lands second is redrawn over the first.

| File | Also changed by |
|---|---|
| `packages/schema/__tests__/schema-field.test.ts` | L8 |
| `application/CLAUDE.md` | L4, L6, L9 |
| `models.md` | L4, L6 |
| `records.md` | L6's rule patch |
| `business-rules.md`, `comments.md`, `deliveries.md` | none |
| `names.md` | L4's two rule patches |
| `choices.md`, `modules.md`, `arguments.md` | L9's rule patches |
| `architecture.md` | L4, L6, L9, L10 |
| `database.md` | L4, L6, L9 |
| `glossary.md` | L4, L6 |
| `testing.md` | L4 |
| `roadmap.md` | L4, L6, L7, L9, L10 |
