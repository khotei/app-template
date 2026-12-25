# Policies apart, one composing unit per act

Lens: a policy only checks, a factory only makes, one unit per act composes them and hands back
what is ready to store. Built for `chat`. "Run" below means I ran it, "read" that I only read it.

## The idea

```
use case ──chat, text──▶ ChatAsk.buildMessageFields ──▶ ChatPolicy.ensureNoActiveRun  (nothing | refusal)
         ◀─Result: fields | RunActiveError──────────└─▶ the message's fields
use case ──userId──▶ RunLimiter.ensureWithinLimits   (nothing | refusal)
use case ──fields──▶ insert
```

- An `ensure…` in chat never hands a value back.
- The composing unit is the domain service that exists: `ChatAsk`, `ChatRetry`, `MessageReply`.
- It is pure and answers a `Result`: what the act stores, or why it is refused.
- `AskableChat` is gone, and so are both `ensureAllowed`.

## Signatures

```ts
// before
ChatAsk.ensureAllowed(chat): Result<AskableChat, RunActiveError>
ChatAsk.buildMessageFields(chat: AskableChat, text): MessageFields<'user'>
ChatAsk.isNew(chat): boolean
ChatRetry.ensureAllowed(chat): Result<FailedRun, RunNotRetryableError>
ChatRetry.buildRunFields(failed: FailedRun): RunFields<'queued'>
RunPolicy.ensureActive(newest): Result<ActiveRun, RunNotFoundError>
RunFactory.buildStartOutcome(active: ActiveRun): RunStartOutcome

// after
ChatPolicy.ensureNoActiveRun(chat): Result<void, RunActiveError>
ChatPolicy.isNew(chat): boolean
ChatAsk.buildMessageFields(chat, text): Result<MessageFields<'user'>, RunActiveError>
ChatRetry.buildRunFields(chat): Result<RunFields<'queued'>, RunNotRetryableError>
MessageReply.buildStartOutcome(newest: Run): Result<RunStartOutcome, RunNotFoundError>
```

```ts
// ask-message.use-case.ts
const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
const fields = yield* Effect.fromResult(ChatAsk.buildMessageFields(chat, text))
yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
const message = yield* createMessage(fields)
```

The refusals and their order stay: the chat's own (409) before a limit's (429). Existing cases hold it (run).

## Where the narrowing goes

A check that answers nothing leaves no trace in the types. So:

- **Ask.** The message needs only the chat's id and owner. A void check fits; `ChatAsk` calls it, then builds.
- **Retry and reply.** The next step needs a failed, queued or started Run. After a void check the
  type is still `Run`, and a second match would need arms that cannot happen. There the composing
  unit's one total match is the check: an arm refuses or calls the factory. No policy is left for them.

So the split is literal in one act of three. The limits (`RunLimitPolicy`, usage's) already have it.

## Why a pure service, not the use case

If the use case called the policy and then a factory, nothing would tie the two. I probed that
literal split (run): a `MessageFactory.ask(chat, text)` with the check left out passes the type
check and the lint. So does calling the check and forgetting `yield* Effect.fromResult(…)`.

## A skipped check (run, a probe file, since removed)

| Caller | Today | Proposal |
|---|---|---|
| ask: insert without the check | TS2345, `Chat` is no `AskableChat` | TS2345, a `Result` is no `MessageFields` |
| retry: insert without the check | TS2345, `Run` is no `FailedRun` | TS2345, a `Result` is no `RunFields` |
| reply: start any Run | TS2345, `Run` is no `ActiveRun` | TS2339, no `from`/`to` on a `Result`; `RunFactory.start(run)` TS2345 |
| ask: a hand-written `{ id, run: Option.none(), userId }` | compiles | no such argument exists |

Not closed by either (read): a use case that writes the insert's fields by hand.

## `ChatAggregator` does not come back

The removed one (read, commit `dbd8bd788e^`) was a service with the stores and the transaction: it
checked, wrote and committed. The Intent moved that to the use cases. This unit reads and writes nothing.
The word "aggregator" would name the old thing, so `<FirstModel><Operation>` stays.

## Places of the map

| Places | What this lens does |
|---|---|
| P1, P2, P3, P12, P33, P37, P38 | changed, as above |
| P14 | `RunFactory.queue` now makes the retry's Run too; one builder in place of two |
| P5, P6 | unchanged: already void |
| P7 to P10 (drawn usage) | unchanged: already void, and the limiters compose them. P7 `ensureBelow` could be `ensureBelowLimit`, like its sibling `ensureBelowBudget` |
| P4 | unchanged: a pipe step must pass its subject on |
| P11 | unchanged: void |
| `WorktreePolicy.ensureStage`, `ensureLinked` (scripts) | would break the edited verb rule; open work, not built |
| P28 (drawn usage) | not this lens, but `UserLlmUsageState.build` could take the `LlmUsageTotals` its caller holds instead of rebuilding it |
| P25, P26, P36 (drawn usage) | unchanged: they build and never refuse |
| P30, P31 (drawn user, identity) | unchanged: no check there; the anonymous returns are a naming matter |
| P34, P35 | unchanged: `MessageReply.complete` and `ChatContextCutter.cut` already compose |
| P13, P15 to P24, P27, P29, P32, P39 to P42 | unchanged: names or shapes this split does not touch (P22 only moves file) |

## What it reverses

- Intent, line 13: "its `ensureAllowed` hands back the narrowed value its `build…Fields` takes" and
  "a `Result` check and a pure build, which the use case composes (part 212)".
- Parts 145 to 154: `ensureAllowed`, `AskableChat`; "`ChatPolicy.ensureNoActiveRun` … go". It returns; `MessageFactory` does not.
- Part 156: `ChatRetry.ensureAllowed`; "`isNew` joins `ChatAsk` and `ChatPolicy` goes".
- Part 212, Q1 (A), one day old: `RunStart.decide` split into `RunPolicy.ensureActive` and
  `RunFactory.buildStartOutcome`. This joins them again. It can be left out: one `ensure` then still hands a value back.

## Needs your word: rules (`proposal-rules.diff`)

`verb-marks-the-kind-of-work`, `business-rule-is-pure`, `status-move-is-a-typed-function`,
`pure-code-returns-plain-values`, and the rule groups' line of `application/CLAUDE.md`. All four
rules describe a check that hands its value on. The Intent's line 13 changes too (not in a diff).

## Cost

- "Ready model" is not reached for the ask: it hands back insert fields. The id and time come from the insert (`effect-model-variants`).
- `build…` can now refuse. Only the `Result` type and `Effect.fromResult` say so.
- The use case no longer shows a line named for the check; a reader opens `ChatAsk` to see it.
- Three acts, two forms: a policy for the ask, a match for the retry and the reply.
- Redraw (run, over a copy): L4's instructions fail in three hunks (`application/CLAUDE.md:51`,
  `architecture.md:237`, `glossary.md:440`), L10 in one (`roadmap.md:677`). L4's code and L6's code apply.

## Checks (run in the copy)

- Type check exit 0 before and after; `bun lint application/core/chat` no problems; format clean.
- `application/core/chat apps/api`: 29 files, 228 tests before; 29 files, 228 after. Whole unit project after: 87 files, 550.
- Red: `started` let through in `ChatPolicy` fails 3 cases; the check dropped from `ChatAsk` fails 2.
- Not run: any e2e. Size: source 9 files +113 −118, tests 6 files +162 −138.
