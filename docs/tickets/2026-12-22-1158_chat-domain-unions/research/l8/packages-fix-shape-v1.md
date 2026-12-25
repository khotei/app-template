Three findings of the whole branch's review end in `packages/`: a failed hide no longer keeps the handled messages of its batch in the queue (HD1), a case holds the guard that keeps minted keys to the model's own fields (HD3), and `Minted` takes the form its rule asks (RC2). Drawn over `8db0a381b7`: [packages-fix-shape-v1.diff](packages-fix-shape-v1.diff) (4 files, +71 −14: source 2 files, +22 −9; tests 2, +49 −5), cut by commit under `commits/`, its runs under `runs/`. Line numbers are at `8db0a381b7`.

`Already there:`
- A failed delete is already logged and stops nothing after it (`packages/aws/queue/queue-poll.ts:181`), held by a case (`queue-poll.test.ts:294`).
- One entry SQS refuses inside a batch call that succeeds is already logged and stops nothing (`logRefused`, `queue-poll.ts:44`). Only a call that fails whole is HD1's case.
- The guard HD3 names is right as it stands: no source line changes for it.
- `SchemaRowCodec` has the same guard on the update side (`schema-row-codec.ts:64`), held by no case either: `For Later`.

**Decisions:**

1. **HD1 is confirmed, and no deployed stage runs this code.**
   - **Shown** (`runs/hd1-red.txt`): of a batch of three with one reported failed and its hide failing, today's code makes no delete at all.
   - **Where it runs:** `QueuePoll` is the receive loop of the workers as a process: `make app-start` in its `dev` and `local` modes, and the e2e run. A deploy and `MODE=stack` run the workers as Lambdas (`runtime/app.stack.ts:150-153`), one message per invocation (`queues.ts`, `HandledQueue.consume`, `batchSize: 1`), where SQS's event source does the deleting. So the fix changes a developer's process and the e2e, not a deployed worker.
   - **What a second handling costs,** read in the handlers and in the cases that hold each step:

     | Handled a second time | What happens | Cost |
     |---|---|---|
     | A reply whose Run has ended | `RunNotFoundError`, logged `reply skipped`; no assistant asked, nothing written (`reply-to-message.use-case.test.ts:965`) | one receive |
     | A reply whose Run failed, and whose user retried before the second handling ended | The message holds its newest Run, now the retry's. The two deliveries meet on it, and the later one fails it as abandoned (`:379`); the reply the other was writing is not stored (`:829`) | **a lost reply, its request paid**; the user must retry again |
     | A title | The model is asked again before the chat is found titled (`title-chat.use-case.test.ts:178`), then `title skipped` | **one title request paid twice** |

     The second row is composed from the two cases named, not run as one. Its window is 20 to 30 seconds, what is left of the batch's last hide.
   - **SQS's side:** a call that succeeds may still refuse entries, listed in `Failed` (`@aws-sdk/client-sqs` 3.1154.0, `ChangeMessageVisibilityBatchCommand.d.ts:36`). A call that fails whole is a typed failure of `SQSService`, after the client's own three attempts.
   - **The options;** today's code, (a) and (b) each run with the hide, the delete, or both failing (`runs/hd1-options.txt`):

     | | Hide fails | Delete fails | Both fail | Operator's log |
     |---|---|---|---|---|
     | Today | **no delete**: the whole batch comes back within 30 s | hidden; the handled come back | no delete tried | one `Warn`, `The queue delivers the batch again` |
     | **(a) The hide's failure logged on the hide, then the delete. Pick** | handled deleted; the failed come back within 30 s | as today | both tried | a failed hide: `Warn`, `messages not hidden`; a failed delete: as today; both: two lines |
     | (b) The delete first, then the hide | handled deleted; the failed come back within 30 s | **no hide**: the failed come back within 30 s too, not after 15 or 2 minutes | the hide not tried | one `Warn`, today's text, false when the delete worked |
     | (c) The doc alone | as today | as today | as today | as today |

   - **Why (a):** it is one line, and neither call can stop the other. (b) moves the gap to the other call, where a failed message runs through its three receives faster, and turns an existing case red (`queue-poll.test.ts:319`, the order of the two calls). (c) leaves the costs above. Rules: `failures-handled-once-in-a-tail` (a failure whose meaning one step decides is settled on that step), `log-recover-annotate-apart` (`Effect.ignore` with a log, for a failure no one waits on).
2. **HD3 is confirmed, and ends in a case, not in the guard's removal.**
   - **What a model can be:** `Model.FieldOnly(['insert'])` over a field with a default is a model the library builds and `generateMinted` accepts. Without the guard its value holds a key that `Minted` says is not there (`runs/hd3-red.txt`); the type check passes, as the answer's type is asserted by a cast.
   - **Why a case:** `buildMintedKeys` is a second writing of the rule `MintedKeys` states, and no compiler compares the two; `one-source-per-fact` asks a test of such a copy.
   - **The other side:** no model of the codebase has such a field, and one whose column is required cannot be stored today: `encodeInsert` dies on it, `Missing key at ["token"]`, when its record is built by its class, with the guard or without (`runs/hd3-insert-only.txt`). Removing the guard would be one line less, and would leave the cast's own comment ("by the rule `MintedKeys` states") untrue for such a model.
3. **RC2 is confirmed** (form): `Minted` is a named alias whose own expression is a `Pick`. Its one neighbour of the kind, a generic alias in the same package, is wrapped (`schema-row-codec.ts:88`). The code that runs is the same: transpiled by Bun, the file differs only in how its import wraps.
4. **None of the kinds never deferred is met:** no security hole; no stored data is lost (a lost reply is one never stored, and its Run says so); no deployed contract changes.
5. **`first of its kind` rows:** none. No rule file or `CLAUDE.md` changes. Three `Assumed:` lines, all `decided`.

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
| Given a batch of three whose first message its consume reports failed, and SQS failing the call that hides it, when the batch settles, then the other two are deleted, and one `Warn`, `messages not hidden`, carries SQS's failure | `QueuePoll.poll` over the test's SQS | today's code (`runs/hd1-red.txt`); option (b), by the log's text |
| Given a model with a defaulted field its insert alone holds, when its minted fields are generated, then they are the id and the times alone | `SchemaModel.generateMinted` | the guard removed (`runs/hd3-red.txt`) |

Row 4 owes no case: no behaviour changes, and the existing case already states `Minted`'s fields by `toEqualTypeOf`.

**Assumed:**
- [N:ai] Assumed (`decided`, `failures-handled-once-in-a-tail` and the runs of (a) and (b)): how does a failed hide stop keeping the handled messages back? (a) its failure is logged on the hide and the delete runs, row 1; (b) the delete goes first, rows 1 and 2 and one existing case; (c) the doc alone. Pick (a).
- [N:ai] Assumed (`decided`, `log-recover-annotate-apart`): what does the line say? (a) `messages not hidden`, beside `message not hidden`, the line for one refused entry; (b) today's `The queue delivers the batch again`, false once the delete works. Row 1. Pick (a).
- [N:ai] Assumed (`decided`, `one-source-per-fact` and what the library's model can be): does HD3 end in a case or in the guard's removal? (a) one field on the existing fixture, row 3; (b) one line less in `buildMintedKeys`. Pick (a).

No `[Q:ai]`.

**What a user, an operator or a deployed stage can see**

| Who | Before | After | Reason |
|---|---|---|---|
| A developer running the workers as a process, when SQS fails the hide of a batch's failed messages | one `Warn`, `The queue delivers the batch again`, with SQS's failure; the handled messages come back within 30 s | one `Warn`, `messages not hidden`, with the same failure; the handled messages are deleted, the failed ones come back within 30 s | HD1 |
| The same, when the delete fails too | one line | two lines, one a call | HD1 |
| The same developer's chats, in that case | a title may be paid twice; a reply retried in those seconds may be lost | neither | HD1 |
| A deployed stage, its users and operators | — | nothing | no Lambda runs `QueuePoll` |

**Asked of each added thing** (`behaviour-only-as-asked`): the recovery is HD1; without it the handled messages are handled again. Its log line is what keeps the hide's failure heard, as today; without it an operator sees a message come back early and no reason. No option, retry or export is added.

**Commits, in order.** Each is whole and green alone (`runs/commit-<n>-checks.txt`: type check, lint, format, unit tests).

| # | Subject | Holds | Unit cases, whole project |
|---|---|---|---|
| 1 | `:bug: fix(chat-domain-unions): L8.12 (REVIEW) Delete the handled messages past a failed hide` | rows 1 and 2; the case first, seen red | 571 |
| 2 | `:white_check_mark: test(chat-domain-unions): L8.13 (REVIEW) Hold the minted keys to the model's own fields` | row 3; the case seen red with the guard removed | 571 |
| 3 | `:recycle: refactor(chat-domain-unions): L8.14 (REVIEW) Simplify the type of a record's minted fields` | row 4 | 571 |

`8db0a381b7` has 570. Commit 1's body says the fault is older than the lab, that no deployed stage runs the loop, and carries a `Decision:` paragraph with options (a) to (c). Commits 2 and 3 open `Fixes L11.2: …`, which wrote both places; commit 2 carries Decision 2.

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
- `packages/schema/schema-row-codec.ts:64`: the same guard on the update side, `Rec.has(model.fields, key)` in `buildRenewedKeys`, is held by no case: with it removed the 25 cases of `packages/schema` pass (`runs/hd3-insert-only.txt`). A field with an `Override` default that the update variant alone holds should turn it red; not tried.
- `application/core/chat/use-cases/title-chat.use-case.ts`: a second delivery of a title asks and pays the model before it reads whether the chat is still untitled. Any redelivery costs this, on a deployed stage too; `delivery-is-safe-to-repeat` allows a repeat that only costs money where the change's message says so.

`Unverified:`
- **On the AWS emulator:** `queue-poll.e2e.ts` and `apps/e2e` were not run. A hide that fails whole was provoked over the unit test's double alone.
- **What else `make check` holds** beyond type check, lint, format and unit tests.
- **The lost reply of Decision 1** as one run: it is composed from two cases.
- **A hide that never answers:** the client sets no request timeout by default, so such a hide would still keep the delete waiting, as today. Not provoked.
