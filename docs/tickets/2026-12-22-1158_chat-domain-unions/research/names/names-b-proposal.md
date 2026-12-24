# Ready models: a check that answers, answers a named model, and its name says which

Built over commit `1217a77d3e` for the chat module. Each fact is marked (run) or (read).

## The idea

`AskableChat` is three fields picked out of a chat. It becomes `SettledChat`: a whole chat whose
newest Run, if any, has ended. The glossary already says "a Run in either [`completed`, `failed`]
is settled" (read, `docs/knowledge/glossary.md:111`), so the word is not new.

`ensure…` now always answers nothing or a refusal. A check that hands a value back is called
`require<Model>` and answers that model or a refusal. The name says what you get.

```ts
// before
ChatAsk.ensureAllowed(chat: Pick<Chat, 'id' | 'run' | 'userId'>): Result<AskableChat, RunActiveError>
ChatRetry.ensureAllowed(chat: Pick<Chat, 'run'>): Result<FailedRun, RunNotRetryableError>
RunPolicy.ensureActive(newestRun: Run): Result<ActiveRun, RunNotFoundError>
ChatAsk.buildMessageFields(chat: AskableChat, text: string): MessageFields<'user'>

// after
ChatAsk.requireSettledChat(chat: Chat): Result<SettledChat, RunActiveError>
ChatRetry.requireFailedRun(chat: Pick<Chat, 'run'>): Result<FailedRun, RunNotRetryableError>
RunPolicy.requireActiveRun(newestRun: Run): Result<ActiveRun, RunNotFoundError>
ChatAsk.buildMessageFields(chat: SettledChat, text: string): MessageFields<'user'>
```

Two new models, each in the form of a neighbour:

```ts
// run.model.ts, beside ActiveRun = QueuedRun | StartedRun
export const SettledRun = Model.Union([CompletedRun, FailedRun]).pipe(SchemaUnion.toTagged('status'))
// chat.model.ts, made as AskedMessage is made from UserMessage
export class SettledChat extends Model.Class<SettledChat>('SettledChat')({
  ...Struct.omit(Model.fields(Chat), ['run']),
  run: Schema.OptionFromNullOr(SettledRun).pipe(Model.FieldOnly(['select'])),
}) {}
```

The ask then reads:

```ts
const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
const settledChat = yield* Effect.fromResult(ChatAsk.requireSettledChat(chat))
yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
const message = yield* createMessage(settledChat, text)
```

`SettledChat` is never stored or read from the database; the check makes it from the chat's Run. So
"a chat's state is derived, never stored" still holds.

## A skipped check

A probe file with callers that skip the check, type-checked before and after (run):

| Caller | Today | Proposal |
|---|---|---|
| the `Chat` as read | refused, TS2345 | refused, TS2345 |
| a literal `{ id, run: Option.none(), userId }` | **compiles** | refused, TS2739: `context, createdAt, title, updatedAt` missing |
| `{ ...chat, run: Option.none() }` | compiles | compiles |
| any `Run` to `ChatRetry.buildRunFields` or `RunFactory.buildStartOutcome` | refused | refused |

The third row is a deliberate lie about the Run. No type here stops it, today or after.

## Every place of the map

| Place | What this lens does |
|---|---|
| P1, P12, P37 `ChatAsk.ensureAllowed`, `AskableChat` | built: `requireSettledChat`, `SettledChat` |
| P2, P38 `ChatRetry.ensureAllowed` | built: `requireFailedRun`; the model existed |
| P3 `RunPolicy.ensureActive` | built: `requireActiveRun`; the model existed |
| P4 `LlmCall.ensureFinished` (kernel) | hands its value back, so it breaks the new wording; rename `requireFinished`, 5 places in code and tests, 3 in `ai.md`; not built |
| P5 to P11, void checks | unchanged: they already answer nothing |
| `WorktreePolicy.ensureStage` (scripts) | the same; `requireStage`, in L7's redraw; not built. Its `ensureLinked` hands a path back too, but L7's draft no longer reads it |
| P13, P14 `MessageFields`, `RunFields` | **unchanged**, see below |
| P15, P16, P17, P29 `…Where`, `…Set`, `ChatFields` | unchanged: arguments, never results; `argument-shapes-derive-from-the-model` asks for a pick, and a whole model as a filter would filter by every field (strict) |
| P18 `ContextMessage` | unchanged: a summary's lead line has an author and a text, no id and no Run, so no stored model fits it |
| P19 `ContextUsage` | unchanged: an argument; `business-rule-is-pure` prefers the pick. The name is weak, but that is not this lens |
| P20 `StoredChatContext`, P21 `ChatContextCut` | unchanged: named, and made of ready models already. A class would check a whole history again and add no rule |
| P22, P32 to P36 | unchanged: they answer models, or an outcome that holds models |
| P23, P24 a message without its Run | unchanged: `write-names-its-rows` prescribes it; the message becomes a model one line later, with its Run |
| P25 `LlmBilledRequest`, P27 `UserLlmUsageOwner`, P26 price types, P42 | unchanged: arguments or insert fields, or a file's name |
| P28 `LlmUsageTotalsFields` (usage) | built as a small diff over L4: the type goes, `UserLlmUsageState.build` takes `LlmUsageTotals` and `LlmUsagePeriod` themselves; its caller already holds both |
| P30 `UserCredential` | unchanged: a named value, and no model declares its row |
| P31 `recognise` answers `{ claims, secret }` | give it a name in L6, a `Schema.Class` `RecognisedUser` in `identity.model.ts`; not built. `generateSecret` unchanged: one caller, in its own module |
| P39 to P41, names of `ChatContextBuilder`, `RunStartedError`, `AskedMessage` | doubts worth a talk; not about what a check hands back, so untouched |

**Why `MessageFields` and `RunFields` stay.** A ready `QueuedRun` needs an id and two times. The rule
`effect-model-variants` (strict) lets only the insert make those. A model before the insert would be
a `DraftMessage`, which this lab's No-gos exclude by name. `runs.insert` already answers the ready
`QueuedRun`.

## What needs your word

`proposal-rules.diff` (11 lines added, 10 removed) edits three texts:

1. `verb-marks-the-kind-of-work`: "`ensure` … handing back nothing or the value it checked, narrowed
   by the check" becomes "handing back nothing; `require<Model>` checks the same way and hands back
   the model it names".
2. `business-rule-is-pure`, its example: `OrderReorder.ensureAllowed` → `requireShippedOrder`.
3. `application/CLAUDE.md`, rule groups: `require<Model>` joins a Policy and replaces `ensureAllowed`.

It reverses or bends:

- 2026-12-23, parts 145 to 154: "`ensureAllowed` hands back an `AskableChat`"; part 156:
  "`ChatRetry.ensureAllowed`"; part 212: the name `RunPolicy.ensureActive`.
- The Intent, line 13: "its `ensureAllowed` hands back the narrowed value" needs the new name. The
  property it asks for, "a skipped check does not compile", holds.
- "The chat one model" is bent: there is now a second class of a chat. It is no union, so the No-go
  "No chat union" stands.

**If you want no rule edit:** keep the models and the verb, `ensureSettledChat`, `ensureFailedRun`,
`ensureActiveRun`. Only the `application/CLAUDE.md` line changes. An `ensure` then still answers.

## Checks

- Type check: clean before and after (run). `bun lint` on the 11 changed files: no problems (run).
- Unit, `application/core/chat apps/api`: 228 passed before, 228 after (run). All units: 550 after (run).
- Broken on purpose (run): a queued Run let through turned 1 case red; a changed title, 3 cases red.
- The usage diff over L4 v8: 98 cases of `usage` and `apps/api` pass (run). The type check there shows
  the same 3 errors before and after, all in one e2e file of L4 whose package is not installed here.
- No e2e ran: not allowed here.

## Cost

- A second chat class to keep. It follows `Chat`'s fields by itself; only its `run` is written apart.
- The check copies and re-validates the chat once per ask. Not measured.
- `buildMessageFields` reads two fields and takes a whole chat. That is the price of the proof.
- `ensure` and `require` are near synonyms in English; only the rule and the noun tell them apart.
- L4 v8 and v9: the code applies; their instruction diffs must be redrawn in `application/CLAUDE.md`
  and the glossary's Policy entry (run). L6 applies. L10 applies once L4 v8's docs are in (run).
