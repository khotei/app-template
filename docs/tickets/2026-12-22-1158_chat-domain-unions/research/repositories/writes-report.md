# Part 341: a repository's `insert` and `update` take the model, the schema makes the row

## Answer

- **Insert: yes.** It takes the draft; `SchemaRowCodec.makeInsert`, which exists, makes the row. No new function. It gets simpler: 37 source lines fewer, and the Run insert loses its generic and its WORKAROUND.
- **Update of a Run: yes, and it is today's form.** The next variant goes in whole; the schema writes only the columns that status fills. It needs a guard beside it, as today.
- **Update of a chat: no.** A whole chat writes every column, so a reply's cut context wiped a rename and a title wiped a cut context in the runs below. Guarding by `updatedAt` stops that when the times differ, but refuses writes that do not conflict.
- **Pick:** `insert(draft)`; `update(what changes, where)`: a Run's next variant, or a chat's changed fields. The price keeps `update(price)`.

Base of every patch: HEAD `1f858508ac` + `research/l11/domain-acts-shape-v2.diff`. Each: `git apply --check` ok on it.

## Options

Sizes are against the base, insert part included in every built option. Checks: `effect-tsgo -b` exit 0; `bun lint` no problems in 365 files; unit project over `application/core/chat`, `packages/schema`, `kernel/data`; chat's integration cases on a Postgres 18.7 of my own.

| Option | Source | Tests | Unit | Integration |
|---|---|---|---|---|
| base, today's form + drafts | 0 | 0 | 222 (without `kernel/data`) | 31 |
| **pick**: `insert(draft)`, `update(set, where)` | 5 files, +22 −59 | 4 files, +86 −116 | 232 | 30 |
| way 1: `update(model)` by id | 11 files, +66 −126 | 12 files, +210 −323 | 232 | 29 |
| way 2: `update(model, where)` | 8 files, +42 −81 | 7 files, +144 −177 | 232 | 30 |
| way 3: `update(model)`, guard `updatedAt` built inside | 12 files, +72 −130 | 13 files, +222 −318 | 232 | 30 |

Fakes changed, all in `__tests__/testing/chat-repository.test-fake.ts`: `recordChatWrites`, `recordMessageWrites`, `recordRunWrites` (way 2 leaves the Run's update fake). Way 1 and 3 also change `runMoves` and drop `from` of `RunStartOutcome`, which production no longer reads.
Integration cases dropped with their behaviour: the direct insert of a failed Run (all built options); the chat's rival case (way 1). In way 3 the case "keeps a title written since the read" is gone, because that write now dies.

## A. Insert

Calls that pass plain fields (count by regex over the chat's files):

| | production | tests |
|---|---|---|
| HEAD | 5 of 5 (`RunFactory.queue` answers plain fields there) | 44 of 44 (7 through `RunFactory.queue`) |
| HEAD + L11 | 0 of 5 | 35 of 44 |

```diff
 // chat.repository.ts, message.repository.ts, run.repository.ts
-insert: (fields: ChatFields) => Effect<Chat>
+insert: (draft: ChatDraft) => Effect<Chat>
-insert: <F extends MessageFields>(fields: F) => Effect<F & Pick<Message, 'createdAt' | 'id'>>
+insert: <D extends MessageDraft>(draft: D) => Effect<D & Pick<Message, 'createdAt' | 'id'>>
-insert: <F extends RunFields>(fields: F) => Effect<(typeof Run.cases)[F['status']]['Type']>
+insert: (draft: QueuedRunDraft) => Effect<QueuedRun>
```

- No list overload: no caller in the chat writes many (part 324 as read in `lab.md`). The price has one.
- The compiler refuses `chats.insert({ userId })` and a Run's plain fields (TS2739). It does **not** refuse a plain message literal, or a stored `Chat` passed as a draft: types are structural. A stored `Chat` inserted dies on `chats_pkey` (run I1).
- The model's insert variant instead of the draft was not built: its make input offers the id and the times, fields a caller must not fill.

## B. What a rival does, on Postgres

The second write uses the record read **before** the first one landed. "1 s" is the time between writes on the test clock.

| Case (1 s apart) | pick | way 1 | way 2 | way 3 |
|---|---|---|---|---|
| R1 complete a Run failed as abandoned | dies | dies, only by `runs_failure_check` | dies | dies |
| R2 two deliveries start one queued Run | dies | **both start** | dies | dies |
| R3 refused send fails a Run a worker started | dies | **fails it** | dies | dies |
| C1 two titles | first stays | **second wins** | first stays | first stays |
| C2 rename, then title | rename stays | **rename lost** | rename stays | rename stays |
| C3 title, then rename | rename wins | rename wins | rename wins | **rename dies** |
| C4 rename, then cut context | both kept | **rename lost** | **rename lost** | **context dies** |
| C5 cut context, then title | both kept | **context lost** | **context lost** | **title dies** |
| M1 `updated_at` with microseconds, no rival | writes | writes | writes | **dies** |
| P1 two titles on two connections, live clock | 1 of 2 | 2 of 2 | 1 of 2 | 1 of 2 |

With 0 ms between writes only way 3 changes: R2, R3 and C1 to C5 go through as in way 1, and R1 dies by the check constraint. `updatedAt` is a millisecond (`dateTime.ts:375`), so a rival write in the same millisecond as the value read does not move it. That is narrow in production (the read value is an older write's time) and always open under a test clock that stands still.

C4 inside the use case: `chats.update` and `runs.update(completed)` share one transaction (`reply-to-message.use-case.ts`, `completeRun`), so by reading, a refused context write takes the reply back and `withRun` fails the Run after the model was paid. Not run at that level. Ways 2 and 3 re-read the chat inside that transaction, which narrows the window and adds one read per cut.

**One rule, "guarded by the `updatedAt` it was read with":** possible.
- Factories need nothing: `RunFactory.start/complete/fail` spread the Run read (`run-factory.ts`), so `updatedAt` travels; the old **status** does not. A renamed `new Chat({ ...chat, title })` carries it too.
- `Where.encode` needs the `{ eq: Date }` line of the v10 usage diff. Without it, way 3 fails to compile (TS2345 twice), and run anyway the chat's rival case fails: the write goes through.
- Microseconds: a read drops them, so such a row never matches again. The app writes milliseconds; a hand or SQL backfill with `now()` would lock the row. `timestamp(3)` or a migration rule would close it; not built.

## C. One changed field

`update-writes-only-what-it-changes` (strict). Requirement: "only the fields it changes, with those its record's declaration generates at each update (an update time): `{ note }`, not `{ ...order, note }`." Applicability: "an update that writes a record as it was read, every column, runs under a guard on the field each rival write moves (its status), so a rival's change makes the update miss."

- **pick** passes by the Requirement.
- **way 1** fails both.
- **way 2** passes for Runs; fails for the chat: its guard ("no title") is not moved by a context write (C4, C5).
- **way 3** passes by the Applicability while two writes differ in their millisecond.
- A whole **Run** is no exception: its update variant holds `id`, `updatedAt`, `status` and what that status fills (`run.model.ts`), so the schema already writes only the change.

## D. What update answers

- Runs: the stored variant, as today. The caller needs it: `started` feeds the next write, and in way 3 its new `updatedAt` is the next guard, so "nothing" would break way 3.
- Chat, pick: `{ updatedAt }`, as today; one of three callers reads it (rename). Ways 1 to 3 answer the whole `Chat`, which saves rename two lines.

## Call sites

```diff
 // user-chat-controller.ts:118, way 3
-const renamed = { title: Option.some(title) }
-const { updatedAt } = yield* chats.update(renamed, { id: chat.id, userId })
-return new Chat({ ...chat, ...renamed, updatedAt })
+return yield* chats.update(new Chat({ ...chat, title: Option.some(title) }))
 // title-chat.use-case.ts:63
-yield* chats.update({ title: Option.some(proposed) }, untitled)
+yield* chats.update(new Chat({ ...untitled, title: Option.some(proposed) }))
 // reply-to-message.use-case.ts:144
-yield* runs.update(completed, { id: started.id, status: [started.status] })
+yield* runs.update(completed)
```

## Types that follow the argument (part 344)

Seen under the compiler with an exact-equality check: `messages.insert(userDraft)` answers author `'user'`, an assistant's draft `'assistant'`; `runs.update(started, …)` a `StartedRun`, `completed` a `CompletedRun`, `FailedRun | StartedRun` that union; assigning a `StartedRun` answer to `CompletedRun` is TS2375. No cast in any body; the Run is decoded by `Run.cases[status]`.

- `runs.insert` needs no generic: one draft exists, `queued`.
- `chats.update` has no variant to follow.
- `bba0f3c631` gave `RunRepository.getOne` a status generic: a where naming statuses answered those variants. It cost a conditional type, a guard function, a refined decode and a widened where. `553660e3b2` removed it, as no caller passed a status. `insert`, `update` and `MessageRepository.getOne` kept theirs.
- Effect does the same: `isAnyOf` narrows by a `const Keys` generic, `match` has a value-first and a cases-first overload (`Schema.ts:6399-6443`); the body behind them ends in `as any`.

## The price

`update(price)` of the v10 usage diff is way 3. It fits there: one kind of writer, which writes all four prices, so a refusal is always a real conflict. In a second copy (HEAD + v10): type check clean, 12 integration cases passed.

## Folder

`patches/` (four diffs), `runs/*.txt` (the probe's lines), `harness/` (the probe, the Postgres setup, the edit scripts), `base/`, `price/` (scratch copies).
