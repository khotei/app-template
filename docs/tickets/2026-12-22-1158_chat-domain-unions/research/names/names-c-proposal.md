# One call per act

An act that can be refused becomes one function. It fails with the refusal, or it answers the value
the use case stores. Nothing travels from a check to a build, so `AskableChat` is gone.

"run" = seen by a command in my copy. "read" = read in the code.

## The change in the chat module (built)

```ts
// before
ChatAsk.ensureAllowed(chat): Result<AskableChat, RunActiveError>
ChatAsk.buildMessageFields(chat: AskableChat, text): MessageFields<'user'>
ChatRetry.ensureAllowed(chat): Result<FailedRun, RunNotRetryableError>
ChatRetry.buildRunFields(failed: FailedRun): RunFields<'queued'>
RunPolicy.ensureActive(newest: Run): Result<ActiveRun, RunNotFoundError>
RunFactory.buildStartOutcome(active: ActiveRun): RunStartOutcome

// after
ChatAsk.ask(chat, text): Result<MessageFields<'user'>, RunActiveError>
ChatRetry.retry(chat): Result<RunFields<'queued'>, RunNotRetryableError>
RunFactory.buildStartOutcome(newest: Run): Result<RunStartOutcome, RunNotFoundError>
```

`ChatAsk.isNew(chat)` stays. The use case asks it of the chat it read, so the ask does not have to
answer two things. `RunPolicy` goes with its file. After this, every `ensure…` left in the chat
module answers nothing (read).

```diff
// use-cases/ask-message.use-case.ts
  const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
- const askable = yield* Effect.fromResult(ChatAsk.ensureAllowed(chat))
+ const fields = yield* Effect.fromResult(ChatAsk.ask(chat, text))
  yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
- const message = yield* createMessage(askable, text)
+ const message = yield* createMessage(fields)
  …
- if (!ChatAsk.isNew(askable)) return userMessage
+ if (!ChatAsk.isNew(chat)) return userMessage
```

The order stays: the chat's refusal (409), then a limit's (429), then the write. The message's
fields are now made before the limits are checked. That is pure code, so nothing is stored early.

## Is it "a ready model"?

Not fully. The answer is the insert's fields. A `UserMessage` has an id, a time and a Run, and the
insert makes the id and the time (read: `message.repository.ts`). So fields are the most finished
value there is before the write. After the write the use case holds a real model, as today:
`AskedMessage`, then `UserMessage`. The reply's start does answer ready models (`from`, `to`).

## The names

- `ask` and `retry` are the acts. Their form follows `ChatContextCutter.cut` and `RunFactory.queue`.
  `application/CLAUDE.md` already allows "the act's verb" on a domain service.
- Weak point: `ChatAsk.ask` repeats itself, and the name alone does not say "message fields". The
  type says it.
- `buildStartOutcome` can now refuse, and its name does not say so. The type does.

## Does a skipped check still fail to compile? (run)

| The caller | Today | Proposed |
|---|---|---|
| gives the unchecked chat or Run to the build | 3 errors, TS2345 | no such build exists |
| stores the act's answer without raising the refusal | — | 3 errors, TS2345 |
| writes `{ id, run: Option.none(), userId }` by hand, as an `AskableChat` | compiles | no such type exists |
| writes the insert's fields by hand | compiles | compiles |

One hole of the two is closed. The last one is the repository's: `insert` takes any fields.

## Checks (run)

- Type check: exit 0 before and after.
- `bun lint application/core/chat`: no problems, 72 files before, 70 after.
- Unit tests, chat and `apps/api`: 228 passed before, 224 after. The whole unit project: 546 after.
- Broken on purpose: an ask let through on a queued Run fails 1 case. A reply's start let through on
  a failed Run fails 1 case.

## The other modules

| Place | This lens |
|---|---|
| P5–P10, the limits' checks | unchanged: they answer nothing, and nothing is built from them |
| P4 `LlmCall.ensureFinished` | unchanged: a step of a pipe has to pass its value on |
| P11 `ConfigWriter.ensureWritable` | unchanged: answers nothing |
| P34 `MessageReply.complete`, P35 `ChatContextCutter.cut` | unchanged: already one call |
| P32 `start`, `complete`, `fail` | unchanged: the parameter's type is the check |
| P25, P26, P36 usage's prices and `…State` groups | unchanged: none of them refuses |
| P28 `LlmUsageTotalsFields` | outside this lens |
| P27 `UserLlmUsageOwner` | outside this lens; a name to fix, as it also holds a purpose |
| P30 user | unchanged: no check there |
| P31 `authenticate` | unchanged: already one call, claims or `IdentityUnknownError` |
| P31 `generateSecret`, `recognise` | unchanged: two values are needed, and neither is a check |
| `WorktreePolicy.ensureStage`, `ensureLinked` in `scripts/` | hand a value back; not built, a follow-up |

## What it costs

- It reverses decisions of 2026-12-23: `ensureAllowed` with a separate build (parts 145–156), and
  the split of the reply's start into `RunPolicy.ensureActive` and `RunFactory.buildStartOutcome`
  (part 212, answer 4). It comes close to the one-call `accept` of part 152.
- One function now does two things. The check can no longer be called alone. A screen that wants to
  know "may the user ask now?" would have to pass a text, or get its own `is…` function.
- The reply's start now has two kinds of refusal: `RunNotFoundError` is a failure, and
  `RunStartedError` is a value inside `Abandoned`, because that Run must be stored as failed first.
- Four rules in three files and one `CLAUDE.md` line change (`proposal-rules.diff`).
- L4's instructions diff (v8 and v9) needs one hunk redrawn, the glossary's **Policy**. L4's code,
  L6's three diffs and L10's diff apply as they are (run, in order).

The reply's part can be left out: without it the rest type-checks and passes its tests (run). Then
`RunPolicy.ensureActive` stays the one `ensure…` in chat that answers a value.

## Files

- `proposal.diff`: code and tests, 11 files.
- `proposal-docs.diff`: `docs/knowledge` and the readme's drawing.
- `proposal-rules.diff`: rules and `application/CLAUDE.md`, only on the owner's word.
