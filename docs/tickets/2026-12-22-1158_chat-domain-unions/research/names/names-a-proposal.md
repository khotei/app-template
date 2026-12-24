# Names alone: `require<Model>` hands a model back, `ensure<Condition>` hands nothing back

**The idea.** Two verbs in place of one. `ensure…` stays a check that passes or fails. `require…`
is a check that also hands a value back, and its name ends with that value's type.
No type's shape, no argument and no behaviour changes.

```ts
// today                                                     // proposed
ChatAsk.ensureAllowed(chat): Result<AskableChat, …>          ChatAsk.requireSettledChat(chat): Result<SettledChat, …>
ChatRetry.ensureAllowed(chat): Result<FailedRun, …>          ChatRetry.requireFailedRun(chat): Result<FailedRun, …>
RunPolicy.ensureActive(run): Result<ActiveRun, …>            RunPolicy.requireActiveRun(run): Result<ActiveRun, …>
limiter.ensureWithinLimits(userId): Effect<void, …>          unchanged
```

The ask reads so (`ask-message.use-case.ts`):

```ts
const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
const settledChat = yield* Effect.fromResult(ChatAsk.requireSettledChat(chat))
yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
const message = yield* createMessage(settledChat, text)
```

**Why these words** (read)
- `settled`: the glossary already says "a Run in either is settled", of a completed or failed Run.
- `require`: no function of the project starts with it. `get` means a read, `validate` is close to
  "validator", which the glossary bans, and `build` cannot refuse.

**What a name cannot fix.** `SettledChat` is still `{ id, userId, run }`, not a `Chat`. Your
question "where there anything about chat?" gets a true name, not a ready model. If you want the
model itself, choose another lens.

## Every name changed in chat (built)

| Place | Before | After | Why |
|---|---|---|---|
| P12, P37 | `AskableChat`, `askable` | `SettledChat`, `settledChat` | says what the chat is, and keeps the noun |
| P1, P38 | `ChatAsk.ensureAllowed` | `requireSettledChat` | names the condition and the answer |
| P2, P38 | `ChatRetry.ensureAllowed`, `failed` | `requireFailedRun`, `failedRun` | it takes a chat and answers a Run |
| P3 | `RunPolicy.ensureActive`, `active` | `requireActiveRun`, `activeRun` | the same verb for the same work |
| `chat-ask.ts:38` | `ChatAsk.isNew` | `isNewChat` | the chat is new, not the ask |
| P19 | `ContextUsage` | `RunUsageTokens` | two token counts of a Run's usage |
| `chat-context-policy.ts:27` | `isOverLimit` | `isCutDue` | true from 0.8 of the limit, not above it |
| P5 | `ensureBelow(active: number)` | `ensureBelow(activeCount: number)` | `active` also named a Run |
| `run-factory.ts:27` | doc: "Each Run's next variant…" | says `queue` answers insert fields | the old sentence was false of `queue` |

## Left alone in chat, and why

| Place | Why unchanged |
|---|---|
| P4 `LlmCall.ensureFinished` | a step of a pipe that passes on what it got; the rule edit names this case |
| P6 `ensureWithinLimits` | already hands nothing back |
| P13 to P17, P29 `…Fields`, `…Where`, `…Set` | a rule fixes these names |
| P18, P22, P33 `ContextMessage`, `RunStartOutcome` | the props match the name; the outcome holds ready models |
| P20, P39 `StoredChatContext`, `ChatContextBuilder` | they match the glossary's Context; the odd one is the model `ChatContext`, a wider rename |
| P21 `summarised` | the glossary uses the same words for the cut |
| P32 `RunFactory.queue` | the Intent names the four verbs, though this one answers fields, not a Run |
| P34 `MessageReply.complete` | the Intent names it; it already answers a ready model |
| P40 `RunStartedError` | its name is stored in the failure's text, so a rename changes data. `RunAbandonedError` would be truer |
| P40 `RunNotFoundError` | it is on the wire |
| P41 `AskedMessage` | settled by you, and messages have no status |
| P23, P24, P35 | nothing named, or named by a rule |

## Usage, user, identity (drawn, not built)

| Place | This lens would |
|---|---|
| P7 | `LlmUsageTotalsPolicy.ensureBelow` → `ensureBelowLimit`, beside `ensureBelowBudget` |
| P25 | `LlmUsagePricing.build` → `buildUsageFields`, as `buildMessageFields`; `LlmBilledRequest` stays |
| P27 | `UserLlmUsageOwner` → `UserLlmUsageBilling`: it holds who pays and what for |
| P28 | no good name for `LlmUsageTotalsFields`; taking the model itself is better, which is not this lens |
| P8, P9, P10 | unchanged: void checks that name their condition |
| P26, P29, P30 | unchanged: a rule's names, or true ones; the price files are being redrawn |
| P31 | unchanged: the answers have no name; `recognise` is the glossary's word |
| P36 | unchanged: no check in them; `LlmPriceChanges.diff` is already a `Later` item |
| P42 | unchanged: a type for the budget would be a new type, not a rename |

## Rules to edit, on your word (`proposal-rules.diff`)

- `verb-marks-the-kind-of-work`: `ensure` loses "or the value it checked, narrowed by the check";
  `require` joins the list.
- `business-rule-is-pure`: its example becomes `OrderReorder.requireShippedOrder(order)`.
- `application/CLAUDE.md`, rule groups: `ensureAllowed` → `require…`; the Policy gains `require…`.

**Without a rule edit:** `ensureSettled` and `ensureFailed`, `ensureActive` as today. The condition
is then named, but `ensure` still hands a value back, which is what you objected to.

**What the new rule makes false elsewhere** (read): `scripts/` has three `ensure` that hand a value
back: `WorktreePolicy.ensureStage`, `ensureLinked` and `StagePolicy.ensureKind`. They need a `Later`
line or a commit of their own.

## Decisions of yours it reverses

- 2026-12-23, parts 145 to 154: "`ensureAllowed` hands back an `AskableChat`". Two names go; the
  form stays.
- 2026-12-23, part 156: the names `ChatRetry.ensureAllowed` and `isNew`.
- The Intent's line "its `ensureAllowed` hands back the narrowed value": the name only.

## Checks

- Types: exit 0 before and after (run).
- Lint and format of the 15 files: clean (run).
- Unit tests of chat and `apps/api`: 228 passed before, 228 after (run).
- Two breaks seen red: a queued chat let through, and the cut's share at 0.9 (run).
- A skipped check still does not compile: the same three errors before and after (run). A caller
  that writes `{ id, run: Option.none(), userId }` by hand compiles, before and after (run).
- L4, L6 and L10 source diffs apply unchanged (run). L4's drawn instructions need two hunks redrawn:
  the glossary's Policy entry and `application/CLAUDE.md`'s rule groups (run).
