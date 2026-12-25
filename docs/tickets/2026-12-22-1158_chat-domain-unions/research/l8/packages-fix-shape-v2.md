Three findings of the whole branch's review end in `packages/`: a failed hide no longer keeps the handled messages of its batch in the queue (HD1), a case holds the guard that keeps minted keys to the model's own fields (HD3), and `Minted` takes the form its rule asks (RC2). Drawn over `1356ea0752`: [packages-fix-shape-v2.diff](packages-fix-shape-v2.diff) (4 files, +73 −16: source 2 files, +24 −11; tests 2, +49 −5), cut by commit under `commits-v2/`, its runs under `runs-v2/`, all made again over this base. Line numbers are at `1356ea0752`, whose `packages/` is `8db0a381b7`'s.

**What changed since v1**

One hunk of code: a doc comment. The rest is this text. Each by an end of the plan's review.

| Finding | Was | Is |
|---|---|---|
| R1 | the doc of `MintedKeys` said a field with a starting value on its insert alone "counts as generated", which reads as the opposite of the new case | it says which field does and which does not (row 5, commit 2) |
| R2 | three commits, the departure from the lab skill unnamed | named in Decision 5 |
| R-A1, R-A2, R-A3 | three `Assumed:` lines, tagged by me | tagged `decided` by the review, each with the clause that decides it |
| D1 | the lost reply "composed from two cases, not run as one" | shown by one case, `reply-to-message.use-case.test.ts:888`; the `Unverified:` line goes |
| D2 | after the fix, "neither" a title paid twice nor a reply lost | true of the messages the delete took; the rest is said |
| D3 | "neither call can stop the other" | "neither call's failure stops the other"; what a pending hide still holds back is said |
| D4 | nothing on a batch with no handled message | said in the operator's row |
| D5 | the `Later` line on the update side's guard: its recipe not tried | the recipe run, and what the guard prevents |
| D6 | three options for HD1 | a fourth, (d), run like the others; the pick stays (a) |
| The base | `8db0a381b7`, 570 unit cases | `1356ea0752`, 602 |

`Already there:`
- A failed delete is already logged and stops nothing after it (`packages/aws/queue/queue-poll.ts:181`), held by a case (`queue-poll.test.ts:294`).
- One entry SQS refuses inside a batch call that succeeds is already logged and stops nothing (`logRefused`, `queue-poll.ts:44`). Only a call that fails whole is HD1's case.
- The guard HD3 names is right as it stands: no code changes for it, only a doc comment beside it.
- `SchemaRowCodec` has the same guard on the update side (`schema-row-codec.ts:64`), held by no case either: `For Later`.

**Decisions:**

1. **HD1 is confirmed, and no deployed stage runs this code.**
   - **Shown** (`runs-v2/hd1-red.txt`): of a batch of three with one reported failed and its hide failing, today's code makes no delete at all.
   - **Where it runs:** `QueuePoll` is the receive loop of the workers as a process: `make app-start` in its `dev` and `local` modes, and the e2e run. A deploy and `MODE=stack` run the workers as Lambdas (`runtime/app.stack.ts:146-149`), one message per invocation (`queues.ts`, `HandledQueue.consume`, `batchSize: 1`), where SQS's event source does the deleting. So the fix changes a developer's process and the e2e, not a deployed worker.
   - **What a second handling costs,** read in the handlers and in the cases that hold each step:

     | Handled a second time | What happens | Cost |
     |---|---|---|
     | A reply whose Run has ended | `RunNotFoundError`, logged `reply skipped`; no assistant asked, nothing written (`reply-to-message.use-case.test.ts:965`) | one receive |
     | A reply whose Run failed, and whose user retried before the second handling ended | The message holds its newest Run, now the retry's: the second handling starts it, the retry's own event finds it started and fails it, and the first one's write dies (`:888`, run as one over doubles: `runs-v2/lost-reply.txt`) | **a lost reply, its request paid**; the user must retry again |
     | A title | The model is asked again before the chat is found titled (`title-chat.use-case.test.ts:178`), then `title skipped` | **one title request paid twice** |

     That the lost reply is stored nowhere follows from `completeRun`, which writes the message and the Run in one transaction. The window is 20 to 30 seconds, what is left of the batch's last hide.
   - **SQS's side:** a call that succeeds may still refuse entries, listed in `Failed` (`@aws-sdk/client-sqs` 3.1154.0, `ChangeMessageVisibilityBatchCommand.d.ts:36`). A call that fails whole is a typed failure of `SQSService`, after the client's own three attempts.
   - **The options;** today's code, (a), (b) and (d) each run with the hide, the delete or both failing, and with a hide that never answers (`runs-v2/hd1-options.txt`):

     | | Hide fails | Delete fails | Both fail | Operator's log |
     |---|---|---|---|---|
     | Today | **no delete**: the whole batch comes back within 30 s | hidden; the handled come back | no delete tried | one `Warn`, `The queue delivers the batch again` |
     | **(a) The hide's failure logged on the hide, then the delete. Pick** | handled deleted; the failed come back within 30 s | as today | both tried | a failed hide: `Warn`, `messages not hidden`; a failed delete: as today; both: two lines |
     | (b) The delete first, then the hide | handled deleted; the failed come back within 30 s | **no hide**: the failed come back within 30 s too, not after 15 or 2 minutes | the hide not tried | one `Warn`, today's text, false when the delete worked |
     | (c) The doc alone | as today | as today | as today | as today |
     | (d) Both at once, each settling its own failure | as (a) | as (a) | as (a) | as (a) |

   - **Why (a):** it is one line, and neither call's failure stops the other. (b) moves the gap to the other call, where a failed message runs through its three receives faster, and turns an existing case red (`queue-poll.test.ts:319`, the order of the two calls). (c) leaves the costs above. Rules: `failures-handled-once-in-a-tail` (a failure whose meaning one step decides is settled on that step), `log-recover-annotate-apart` (`Effect.ignore` with a log, for a failure no one waits on).
   - **What (d) would add, and its cost** (`Speculative` in the review): the handled messages are deleted even while a hide hangs, or when the process stops during it. It costs a second `Effect.ignore` and both conditions rewritten as values; all 13 cases pass over it. Not taken: the finding is a call that fails, and nobody has seen a hide hang outside a double.
   - **What stays as today under (a):** a hide that never answers, or a stop while the hide is pending, still holds the delete back, with nothing logged; the whole batch then comes back within 30 s.
2. **HD3 is confirmed, and ends in a case, not in the guard's removal.**
   - **What a model can be:** `Model.FieldOnly(['insert'])` over a field with a default is a model the library builds and `generateMinted` accepts. Without the guard its value holds a key that `Minted` says is not there (`runs-v2/hd3-red.txt`); the type check passes, as the answer's type is asserted by a cast.
   - **Why a case:** `buildMintedKeys` is a second writing of the rule `MintedKeys` states, and no compiler compares the two; `one-source-per-fact` asks a test of such a copy.
   - **The other side:** no model of the codebase has such a field, and one whose column is required cannot be stored today: `encodeInsert` dies on it, `Missing key at ["token"]`, when its record is built by its class, with the guard or without (`runs-v2/hd3-insert-only.txt`). Removing the guard would be one line less, and would leave the cast's own comment ("by the rule `MintedKeys` states") untrue for such a model.
3. **RC2 is confirmed** (form): `Minted` is a named alias whose own expression is a `Pick`. Its one neighbour of the kind, a generic alias in the same package, is wrapped (`schema-row-codec.ts:88`). The code that runs is the same: transpiled by Bun, the file differs only in how its import wraps.
4. **None of the kinds never deferred is met:** no security hole; no stored data is lost (a lost reply is one never stored, and its Run says so); no deployed contract changes.
5. **Departs from the lab skill, in form:** `.claude/skills/lab/SKILL.md:68` asks "each review's fixes as one `REVIEW`"; these land as three. Why: a fix of behaviour, a test and a refactor of a type take three gitmoji and type pairs, and each is whole on its own (`one-change-per-commit`); the lab's log already has a review's fixes cut by kind (`L2.74` a test, `L2.75` docs). Cost: three rounds to read for one review. Commit 2 also carries one doc comment of a source file (row 5) under `:white_check_mark:` test, a pair `.claude/CLAUDE.md` keeps for tests only: the comment goes with the case that made it misread.
6. **`first of its kind` rows:** none. No rule file or `CLAUDE.md` changes. Three `Assumed:` lines, all `decided`.

**Flow**

```
consume ──batchItemFailures──▶ failed, handled
  failed  ──hide for the queue's visibility──▶ SQS   call fails ──▶ Warn 'messages not hidden'
     │ then, either way
  handled ──deleteMessageBatch──▶ SQS                 call fails ──▶ Warn 'The queue delivers the batch again'
```

**Rows**

| # | Unit | Finding | Neighbour |
|---|---|---|---|
| 1 | `packages/aws/queue/queue-poll.ts`: `handleBatch`'s hide settles its own failure; the doc of `poll` says so | HD1 | `Effect.ignore({ log, message })` at `queue-poll.ts:181` |
| 2 | `packages/aws/queue/__tests__/queue-poll.test.ts`: one case; the SQS double fails the hide of the message `unhidable` | HD1 | the case at `:294` and the double's `undeletable` at `:96` |
| 3 | `packages/schema/__tests__/schema-model.test.ts`: the fixture `Order` gains `source`, a defaulted field its insert alone holds; the case's name says so | HD3 | `step` of `Counter`, `schema-row-codec.test.ts:242`, a defaulted field the update alone holds |
| 4 | `packages/schema/schema-model.ts`: `Minted` in `Types.Simplify` | RC2 | `Written`, `schema-row-codec.ts:88` |
| 5 | *New.* Same file: the last sentence of `MintedKeys`' doc | HD3, R1 | — |

**Row 1:**

```diff
         yield* hide(retried, queueVisibility).pipe(
           Effect.tap((response) => logRefused('message not hidden', retried, response)),
+          Effect.ignore({ log: 'Warn', message: 'messages not hidden' }),
         )
```

The doc of `poll` gains: "A failed hide for the queue's visibility holds up no delete: the messages it was for come back after `visibilitySeconds` too." `Effect.ignore` and its options: `repos/effect/packages/effect/src/Effect.ts:4610`; it drops failures alone, so a defect still ends the loop as today. `poll`'s signature does not change.

**Row 3:**

```ts
source: Schema.String.pipe(
  Schema.withConstructorDefault(Effect.succeed('web')),
  Model.FieldOnly(['insert']),
),
```

**Row 5,** landing with row 3, whose field made the old sentence misread: "A field both variants hold, with a starting value on its insert alone, counts as generated; one the insert alone holds does not."

**Row 4:**

```ts
export type Minted<M extends InsertableModel> = Types.Simplify<
  Pick<M['Type'], MintedKeys<M> & keyof M['Type']>
>
```

`Types.Simplify`: `repos/effect/packages/effect/src/Types.ts`. No reader of `Minted` changes; the whole repository type-checks.

**Examples**

| Given / When / Then | Seam | Turned red by |
|---|---|---|
| Given a batch of three whose first message its consume reports failed, and SQS failing the call that hides it, when the batch settles, then the other two are deleted, and one `Warn`, `messages not hidden`, carries SQS's failure | `QueuePoll.poll` over the test's SQS | today's code (`runs-v2/hd1-red.txt`); option (b), by the log's text |
| Given a model with a defaulted field its insert alone holds, when its minted fields are generated, then they are the id and the times alone | `SchemaModel.generateMinted` | the guard removed (`runs-v2/hd3-red.txt`) |

Row 4 owes no case: no behaviour changes, and the existing case already states `Minted`'s fields by `toEqualTypeOf`.

**Assumed:**

`decided`:
- [N:ai] Assumed (`failures-handled-once-in-a-tail`: a failure whose meaning one step's outcome decides "is settled on that step"): how does a failed hide stop keeping the handled messages back? (a) its failure is logged on the hide and the delete runs, row 1; (b) the delete goes first, rows 1 and 2 and one existing case; (c) the doc alone; (d) both at once, row 1 rewritten. Pick (a). The rule settles where the failure ends; the runs rule out (b).
- [N:ai] Assumed (`log-recover-annotate-apart`: "a text that names the work and its outcome alone, never what went wrong"): what does the line say? (a) `messages not hidden`, beside `message not hidden`, the line for one refused entry; (b) today's `The queue delivers the batch again`, false of the handled messages once the delete works. Row 1. Pick (a).
- [N:ai] Assumed (`one-source-per-fact`: a copy "is compared with its source by a test", unless the type check refuses every difference, which it does not here): does HD3 end in a case or in the guard's removal? (a) one field on the existing fixture, row 3; (b) one line less in `buildMintedKeys`. Pick (a).

No `[Q:ai]`.

**What a user, an operator or a deployed stage can see**

| Who | Before | After | Reason |
|---|---|---|---|
| A developer running the workers as a process, when SQS fails the hide of a batch's failed messages | one `Warn`, `The queue delivers the batch again`, with SQS's failure; the handled messages come back within 30 s | one `Warn`, `messages not hidden`, with the same failure; the handled messages are deleted, the failed ones come back within 30 s. Where no message was handled, only the line's text changes | HD1 |
| The same, when the delete fails too | one line | two lines, one a call | HD1 |
| The same developer's chats, when the hide fails and the delete works | a title may be paid twice; a reply retried in those seconds may be lost | neither, for the messages the delete took; the failed one still comes back within 30 s, as today, and may meet its user's retry | HD1 |
| The same chats, when the delete fails too | as above | as today: the handled messages come back as well | — |
| A deployed stage, its users and operators | — | nothing | no Lambda runs `QueuePoll` |

**Asked of each added thing** (`behaviour-only-as-asked`): the recovery is HD1; without it the handled messages are handled again. Its log line is what keeps the hide's failure heard, as today; without it an operator sees a message come back early and no reason. No option, retry or export is added.

**Commits, in order.** Each is whole and green alone (`runs-v2/commit-<n>-checks.txt`: type check, lint, format, unit tests).

| # | Subject | Holds | Unit cases, whole project |
|---|---|---|---|
| 1 | `:bug: fix(chat-domain-unions): L8.12 (REVIEW) Delete the handled messages past a failed hide` | rows 1 and 2; the case first, seen red | 603 |
| 2 | `:white_check_mark: test(chat-domain-unions): L8.13 (REVIEW) Hold the minted keys to the model's own fields` | rows 3 and 5; the case seen red with the guard removed | 603 |
| 3 | `:recycle: refactor(chat-domain-unions): L8.14 (REVIEW) Simplify the type of a record's minted fields` | row 4 | 603 |

`1356ea0752` has 602. Commit 1's body says the fault is older than the lab, that no deployed stage runs the loop, and carries a `Decision:` paragraph with options (a) to (d). Each body gives its reading order and ends in `Refs: docs/tickets/2026-12-22-1158_chat-domain-unions/`; commit 2 names the renamed case. Commits 2 and 3 open `Fixes L11.2: …`, which wrote both places; commit 2 carries Decision 2.

**Cases added or edited**

| Commit | Case | What happens |
|---|---|---|
| 1 | `deletes the acknowledged messages when the hide of the failed ones fails` | new |
| 2 | `generates the id and the times alone, neither a starting value nor a relation` | renamed `generates id and times alone, no starting value, relation or insert-only field`; its fixture gains `source`, no expectation changes |

No case is removed, and no existing case turned red.

**Visible check:**

```sh
bun --bun vitest run --project unit packages   # 89 cases before, 90 after
make check
```

**For `Later`:**
- `packages/schema/schema-row-codec.ts:64`: the same guard on the update side, `Rec.has(model.fields, key)` in `buildRenewedKeys`, is held by no case; with it removed the type check and the 25 cases of `packages/schema` pass. It prevents a silent wrong write: over a model with `step: Model.Field({ update: VariantSchema.Overrideable(Schema.Number, { defaultValue: Effect.succeed(7) }) })`, `makeUpdate(Counter)({ id, step: Model.Override(3) })` writes `step: 3` with the guard and 7 without it, and with `step` left out it writes no `step` with the guard and 7 without it (`runs-v2/update-guard.txt`). That is the case to add. No model has such a field today, and the guard stands.
- `application/core/chat/use-cases/title-chat.use-case.ts`: a second delivery of a title asks and pays the model before it reads whether the chat is still untitled. Any redelivery costs this, on a deployed stage too; `delivery-is-safe-to-repeat` allows a repeat that only costs money where the change's message says so.

`Unverified:`
- **On the AWS emulator:** `queue-poll.e2e.ts` and `apps/e2e` were not run. A hide that fails whole was provoked over the unit test's double alone.
- **What else `make check` holds** beyond type check, lint, format and unit tests.
- **A hide that never answers, in a real process:** the client sets no request timeout by default, read in its installed code; provoked over a double alone, as was the stop while a hide is pending.
