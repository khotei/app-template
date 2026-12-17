# Check of the owner-word trace for `effect.md` and `typescript.md`

Lab `rules-cleanup`, step L1, 2026-12-17. Researcher, read-only. Tree `/Users/v/lab/app-template`
at `138ba23877`, nothing written in it. Checked: `scratchpad/audit/owner-word-effect-typescript.md`
(19 rows). History is read from the PR mirror `scratchpad/hist/prs.git` (2 927 commits, all refs).
Tools written under `scratchpad/audit/ow-check/`:
- `origin.sh "<words>"`: `git --git-dir=<mirror> log --all -S'<words>' -- .claude/rules docs/knowledge`.
- `ownergrep.sh <re>`: lines matching `<re>` in commits whose subject has `(OWNER)` or whose body says "owner".
- `labs/dlines.txt`: every `[D…]` line of every version of every `docs/tickets/*/lab.md` in history (622 versions, 410 unique lines).

Counts run over own source with `git grep … -- '*.ts' ':!repos'`, unless a row says otherwise.

## Answer

Of the 19 rows, 9 change. Six rows had the wrong origin: an owner's word was there and the tracer
did not find it (rows 7, 9, 15, 16, 17, 18). Row 5's owner word turned out to be about another matter.
Two outcomes reverse because the code follows today's rule:
- row 2: 8 of 9 sites pass a named predicate;
- row 18: the owner settled today's rule on 2026-12-15.

Row 1's counts were wrong, in the tracer's row and in pending-owner.md:4 alike: 12 calls pass `discard`, not 5, and 19 drop the result without it, not 24. Three rows the tracer missed are added
(20–22). One more correction: typescript.md:90-93 says that no static function's body uses `this`, and it is false. Three do.

## Table

| # | rule › clause | replaced | tier | origin | with / against | outcome |
|---|---|---|---|---|---|---|
| 1 | effect-module-for-the-shape: `Effect.forEach`, no `discard` | style › effect-per-element-is-for-each | form | agent | 12 / 19 (outside tests 4 / 2) | owner decides |
| 2 | effect-module-for-the-shape: predicate no longer named | style › check-is-filter-or-fail | form | agent ("named"); owner E1 ("in a lambda") | 8 / 1 | restore the rule, change the code |
| 3 | Left out: `Types.Simplify` on built types | core › utility-types-from-types | form | agent | 24 aliases / 1 alias | add an Applicability |
| 4 | absence: `UndefinedOr.map`, never a ternary | schemas › absence-has-one-spelling (example) | form | agent | 0 / 5 | keep the draft clause |
| 5 | absence: a library's input may carry `undefined` | schemas › absence-has-one-spelling ("Never" column) | strict | library | n/a / 1 | add an Applicability |
| 6 | absence: a cast that restores keys is outside | schemas › absence-has-one-spelling ("a cast") | strict | agent | n/a / 1 | add an Applicability |
| 7 | effect-function-form: the tracing criterion | functions › effectful-function-follows-llms | form | owner + library | chat domain 9 / 0 | add an Applicability |
| 8 | effect-function-form: a variable named apart from its span | functions › variable-named-after-the-span | form | owner (code sketch) vs library | 64 / 1 | owner decides |
| 9 | effect-function-form: a one-expression arrow stays plain | functions › effectful-function-follows-llms | form | owner + library | 65 `fnUntraced` / 6 arrows | restore the rule, change the code |
| 10 | callback-is-a-lambda: a partial call passed as it is | callbacks › composable-function-takes-its-subject-last, callback-is-a-lambda | form | owner + library | 2 / 8 | restore the rule, change the code |
| 11 | layers-are-statics: a wrap stands in for `layer` | layers › layer-provides-its-dependencies | form | owner | n/a / 1 | add an Applicability |
| 12 | provide-from-the-nearest-dependency: `provideMerge` at a composition root | layers › provide-from-the-nearest-dependency | form | agent | 4 / 1 | keep the draft clause |
| 13 | log-recover-annotate-apart: bare `Effect.ignore` in a repeating loop | errors-and-logs › one-purpose-per-combinator | form | agent | 2 / 1 | keep the draft clause |
| 14 | log-recover-annotate-apart: an interrupt logged in a finalizer | errors-and-logs › one-purpose-per-combinator | form | library | n/a / 1 | add an Applicability |
| 15 | error-carries-what-its-readers-read: a refusal may leave out its caller's key | error-classes › error-an-operator-reads-has-a-message | form | owner | 1 / 1 | keep the draft clause |
| 16 | invariant-lives-in-the-schema: a storage's own set takes the storage's form | schemas › closed-set-is-literals | form | owner | n/a / 2 | keep the draft clause |
| 17 | operations-grouped-by-meaning: a resource factory stays a function | naming-groups › exported-function-is-a-static-of-its-group | form | owner | 1 / 2 | keep the draft clause |
| 18 | operations-grouped-by-meaning: a value two units read may be a group static | naming-symbols › class-fixed-value-is-a-static | form | owner | 3 / 3 | restore the rule, change the code |
| 19 | static-calls-static-by-class-name: `this` in a static field's initializer | naming-groups › static-called-by-class-name | strict | library | 0 / 57 initializers | add an Applicability |
| 20 | effect-module-for-the-shape: sameness by `Schema.toEquivalence` | errors-and-logs › nothing-changed-compares-with-equal | form | agent | 0 / 1 | keep the draft clause |
| 21 | callback-is-a-lambda: an implementation handed to a builder is no callback | callbacks › callback-is-a-lambda | form | owner (code sketch) | 0 / 1 | owner decides |
| 22 | layers-are-statics: a service whose every dependency stays open has `layer` alone | layers › layer-provides-its-dependencies | form | agent (owner's base rule) | 22 / 12 | add an Applicability |

## What changed, row by row

### 1. `discard` dropped: the counts were wrong, and the owner now decides
- **Origin:** agent, as the tracer found. `origin.sh 'discard: true'` gives `6e0a9701ec` (2026-10-18, "Each file states what the chat-core code taught").
- **Owner's word:** `ownergrep.sh discard` finds none. `e544f9b4e2` (L8.202 OWNER) shows `{ discard: true }`, but only on a context line of a quoted diff.
- **Counts:**
  - `git grep -n "discard: true"` finds 14 sites: 12 `Effect.forEach` calls and 2 `Effect.all` calls (`workers.main.ts:22`, `workers.test-layer.ts:19`).
  - Of the 24 statements `yield* Effect.forEach` whose result is unused (`git grep -nE "^[[:space:]]*yield\* Effect\.forEach"`, then checking the 8 lines after each), 5 pass `discard` and 19 do not: 17 in tests, plus `refresh-llm-price.command.ts:32,33`.
  - Outside tests, 4 calls pass `discard` (`queue-poll.ts:62`, `s3.client.ts:308`, `stage.service.ts:76`, `worktree.service.ts:216`) and 2 drop the result without it.
- **pending-owner.md:4 is wrong twice:** it says 5 calls pass `discard` and 24 drop the result, and it calls today's line "the owner's recorded word".
- **Outcome:** owner decides. The code is split, and the source code outside tests follows today's rule, so no majority decides. The owner should be asked again with these counts.

### 2. Named predicate: the code follows today's rule
- **Origin:** "a named predicate" is the agent's (`6e0a9701ec`). "called in a lambda" came with the owner's E1 (`ded630e755`, 2026-12-04).
- **Why the basis dropped "named":** it cites the `isSecret` dispute (basis-effect-core.md:50, 514). The alchemy-move lab's rejected items (`341ef8c23a:docs/tickets/2026-11-29-1013_alchemy-move/lab.md:687-688`) show that an agent's review rejected the finding *because* today's rule asks for a named predicate. That history supports the rule; it does not argue against it.
- **Count:** `git grep -n -A2 "Effect.filterOrFail"` finds 9 sites.
  - 8 pass a named predicate: 4 own (`LlmCall.isFinished`, `ObjectDelete.hasKeptKeys`, `isSuccess`, `isLink`) and 4 `Arr.isReadonlyArrayNonEmpty`.
  - 1 is inline: `chat-assistant.llm.ts:160`.
- **Outcome:** restore "named" and change that 1 site. An agent's rule that 8 of 9 sites follow is what the code chose.

### 5. A library's input may carry `undefined`: origin is the library, not the owner
- **What the owner's E6 says:** "reject E6 (`| undefined` is for Effect's own API)", `ded630e755:…/rules-traits/lab.md:41`. E6 was the Effect team's habit of declaring `| undefined` on optional fields (`repos/effect/.agents/skills/effect-development/SKILL.md:20-21`). So the word is about the types we declare, not about building an object for a library.
- **What the clause rests on:** the SDK's own type, `ContentDisposition?: string | undefined` (`node_modules/.bun/@aws-sdk+client-s3@3.1161.0/…/models_0.d.ts:15132`, re-read).
- E6 agrees with the clause's second sentence: an object of the codebase's own type never carries `undefined` on a key.
- **Outcome:** unchanged (add an Applicability).

### 7. The tracing criterion: the owner spoke
- **Owner's word:** `3b19e6018b` (2026-11-25, "(OWNER) Write a check as fnUntraced, a move as fn") quotes the owner: "проверки на fnUntraced, переходы на Effect.fn" (a check on `fnUntraced`, a status move on `Effect.fn`).
- **An OWNER round:** `e47a86c629` (2026-11-25) made a handler `Effect.fn` and an effectful group builder `Effect.fnUntraced`.
- **Library:** `repos/effect/LLMS.md:56-57,88-90` (effect 4.2.1).
- **What the owner did not cover:** a loop for its process's life, a wrap's own operation, and a helper. These rest on LLMS.md's "when tracing is not needed" and on an agent's `Decision:` in `d256b1ee58`.
- **Counts rerun:**
  - `git grep -n "Effect.fnUntraced\|Effect.fn('" -- application/core/chat/domain`: 6 untraced, all checks or private helpers; 3 traced, the moves `RunMove.start`, `.complete`, `.fail`. The tracer wrote 4 and 3.
  - The same over `runtime scripts packages/aws` (tests excluded): 21 untraced, 27 traced.
- **Outcome:** unchanged (add an Applicability). Its check and move halves now stand on the owner's word.

### 8. The variable named apart from its span
- Recount verified: 65 functions, 62 match their span, 2 use the reserved-word synonym `remove`, and 1 departs (`user-llm-usage-meter.service.ts:37`, `record` for `billTo`).
- `63b07afc3a` (L1.59 OWNER, 2026-12-14) quotes the owner's own sketch, `const record = Effect.fn('ChatUsageMeter.billTo')(…)`.
- **Outcome:** unchanged (owner decides).

### 9. A plain one-expression arrow: the owner's rounds went the other way
- The tracer's library-only origin missed three OWNER rounds. Each turned an arrow over a pipe into an `Effect.fnUntraced` generator:
  - `dd03edf01a`: `askReply`;
  - `cd14701d9d`: `readBody`;
  - `3b19e6018b`: `ensureRunRetryable`, "the one rule in another form, a plain arrow over a `.pipe`".
- The constant-effect bullet has its own source: the OWNER round `e47a86c629`, "one that calls nothing (the health endpoint's constant) a plain function with no span". So that bullet may stay.
- **Counts:** `git grep -n "Effect.fnUntraced("` finds 65, and every body is a generator (each multi-line `Effect.fnUntraced(` is checked for `function*` on its next line: no exception). The 6 arrows exist at the cited lines.
- **Outcome:** unchanged (restore the rule, change the code), now with owner evidence.

### 15. A refusal that leaves out the caller's key: the owner said "ok" to it
- The L4 Output reads "(the owner 2026-12-15, "ok") … refused with 429 `LlmUsageLimitReachedError { renewsAt }`" (`docs/tickets/2026-12-13-1450_spend-limits/lab.md:84-86`).
- The L5 Output reads "(the owner 2026-12-16, "ok") … 429 `RunLimitReachedError { userId }`" (:98-100).
- Both fields were okayed by the owner. The rule line is the agent's (`41b71ab4c4`).
- **Outcome:** keep the draft clause. pending-owner.md:5 can cite these two Outputs. That the owner chose to leave the key out, not only the behaviour, is a guess.

### 16. A storage's own set: the owner settled it
- `4ff03dbdce` (2026-11-26, "(OWNER) Compare the active statuses in a test") reads: "the model and the table each declare the list and no call hands one to the other", and it compares the two lists in a test.
- Drizzle's `pgEnum(enumName, values: T | Writable<T>)` is at `repos/drizzle/drizzle-orm/src/pg-core/columns/enum.ts:128-131` (rc.6), re-read.
- `git grep -n "as const satisfies ReadonlyArray<"` finds 4.
- **Outcome:** unchanged (keep the draft clause).

### 17. A resource factory: the owner chose the form
- `2b312867a6` (L9.2 OWNER, 2026-12-15): "a worker Lambda is declared by a template, as a queue is by SQSQueue … `LambdaWorker(handled, …)`".
- PR #104's body (`164894faea`): "Decision (owner): resources are named as templates and instances … `<Tech><Kind>`: `AuroraDatabase`, `SQSQueue`".
- **Count:** `extends (AuroraDatabase|SQSQueue|LambdaWorker)(` finds 3 sites. `SQSQueue` and `LambdaWorker` are called outside `runtime/templates` 3 times, not 4: `app.stack.ts:43`, `api.app.ts:29`, `workers.app.ts:39`.

### 18. A value two units read: the owner settled today's rule
- The lab's Knowledge section, "Settled by the owner on 2026-12-15", says: "A fixed value one class of its file reads is that class's `static readonly` … any other stays a module `const`; lists and lookup tables unchanged" (`6b42529240:docs/tickets/2026-12-15-1439_ddd-structure/lab.md:166-168,222-224`).
- An earlier word points the other way: issue #79, quoted in `2e6a262c83` (2026-11-27), "group logic into classes with static methods and fields. Group it by meaning". That request created `RowOrder.newestFirst` (today `EntityOrder.newestFirst`) and `setColumns`.
- The later and more specific word is today's rule, and it leaves lists and lookup tables as they were.
- **Outcome:** restore the rule. The draft already exempts a list, a lookup table and an object literal, which covers `RunStatement.setColumns` and `EntityOrder.newestFirst`. That leaves one scalar to change: `AppEnv.fileName`, read in `runtime/common/app-env.ts:110` and `scripts/scripts-app-env.ts:6`.
- The owner may read the two words as situational (memory `decisions-are-situational.md`).

### 19. `this` in a static: the Left-out note is false
- `git grep -nE "static (readonly )?[a-zA-Z]+ = .*(\(this[,)]|this\.)"` finds 57 initializer lines, which confirms the tracer.
- Library: `repos/effect/migration/services.md:187`, re-read.
- typescript.md:90-93 says that no static function's body uses `this`. Three do, each a static arrow whose body names `this`:
  - `apps/queues/queues.ts:44`: `layerTest = (urls) => Layer.succeed(this, urls)`;
  - `apps/rest-api/__tests__/testing/rest-api.test-layer.ts:12`;
  - `packages/db/db-transaction.ts:30-31`.
- Both today's rule and the draft flag these three. They are a drift for a `Later` line, not a clause led by the code.
- The draft's other new case, "a static a base class declares to act on whichever subclass it is called on", keeps no code: no `this: Self` or `InstanceType<this>` was found.

### Rows added
- **20. Sameness by `Schema.toEquivalence`** (the tracer listed this under "considered"). Today's line "compares models with `Equal.equals`" is the agent's (`6e0a9701ec`). Outside tests there are 0 `Equal.equals` calls and 1 `Schema.toEquivalence` (`llm-price-policy.ts:7`). `packages/testing/schema.test-util.ts:12` records why `Equal.equals` on errors fails under Bun. Outcome: keep the draft clause.
- **21. An implementation handed to a builder is no callback.** The clause keeps `UserLlmUsageMeter.of(LlmUsageMeter.make(record))` (`user-llm-usage-meter.service.ts:86`), which passes a named function. Today's callbacks.md:13-14 says "never a function passed by its name". This is the same owner sketch as row 8 (`63b07afc3a`). Outcome: owner decides, together with row 8.
- **22. `layer` alone where every dependency stays open.** The clause came from the replay finding F-13 (`research/check-code-unseen-r1.md:77-86`), written to keep the repositories. Today's base rule is the owner's (E4; `90d6e3c2a9` "A service carries its dependencies (layerNoDeps + layer)"), and today's `layers.md:22-24` already keeps a client open through every `layer`. Count: 12 files have `static readonly layer = Layer.effect(this` and no `layerNoDeps`; 22 have a `layerNoDeps`. Outcome: add an Applicability. A service with nothing to close carries nothing, so the owner's word does not give way.

### Rows unchanged after their check
- **3.** Origin agent: `dc1eec9fd9`. In `ownergrep.sh Simplify`, the owner quotes Simplify types (`7322b9fe7c`, `139cd4a3d5`) about where they live, not about the wrap. A multi-line read of every alias (`ow-check/aliases.tsv`) finds 24 headed by `Types.Simplify` and 1 not (`llm-usage.entity.ts:11`). The basis's "28 unwrapped" counts inline types.
- **4.** `UndefinedOr.map` exists at `repos/effect/packages/effect/src/UndefinedOr.ts:33` (4.2.1). It has 5 sites, and 0 ternaries.
- **6.** `Struct.ts:226-230`, re-read. The cast at `schema-row-codec.ts:81` widens to `Partial<A> & …`, which adds an absence and drops none.
- **10.** Counts verified: 8 and 2.
- **11.** The later `[D]` of 2026-12-16 renames the wrap to `layerWithLimits` with "in one include all limits" (spend-limits lab.md:250-252). That is the same word, not a reversal.
- **12.** Verified: 4 and 1.
- **13.** Verified: 2 and 1. `runtime/apps/api.app.ts:54` `Effect.ignoreCause` is outside this clause.
- **14.** The library clause re-read at `repos/effect/packages/effect/src/internal/core.ts:640-655` and `internal/effect.ts:4305-4313`. The origin moves to library, since the clause rests on the source and on no agent's choice. Count: 1.

## Considered, not rows
- The draft's own pipeables named as pipe steps (`pipe(lines, OrderTotal.build)`): today's policy-is-parts-and-a-preset already has a site list its own parts in its pipe (`DbQuery.orDie` 22 times), so this is no departure.
- "a condition its body tests ends it by an early return, not by `filterOrFail`": backed by the OWNER round `70a4012068`, "Guard a busy chat by an early return".
- The generator form's "or a step reads an argument beside the step before it" (replay W15) and pure code's "a type another API fixes": today's text already leaves these cases out, so neither is a departure.

## Unverified
- The `.ts` counts use line regexes. A call split across lines may be missed. Row 1 checks the 8 lines after each call.
- The owner's "ok" to the L4 and L5 Outputs (row 15) covers the behaviour. That he chose which fields the errors carry is my reading.
- Chat transcripts were not searched. Owner words exist only where a commit, a lab or memory recorded them.
- The Effect "Avoid Tacit Usage" page (row 10) is not vendored, so I did not read it.
