# The review of L8’s build (`L8.4` to `L8.9`)

The whole result of the workflow `review-l8-build`, run on 2026-12-25 over `git diff 5c9c20eab2 74005358c9` (six commits, 26 files, +546 −231): four `reviewer` agents (Intent and Rules on `opus medium`, Hunt and the second reader on `opus high`), 883,538 tokens, 117 tool calls, about 9 minutes. Design did not run: the built tree is the tree the reviewed plan’s diff gives. Home and temp paths are replaced by placeholders. What the main session decided on each finding is in `lab.md`, L8’s Notes.

## Summary

6 findings from 3 of 3 reviewers; 0 of kind data-loss; 4 read by a second reader: 4 confirmed, 0 refuted, 0 unsettled

## The findings about behaviour, each confirmed by the second reader

- I1 [intent] intent packages/config/__tests__/writer/config-writer.test.ts:149 — The settings writer's property departs from part 283 and Decision 5 (25 runs, each a file of at least 20 values): it generates 20 values, then drops those the writer refuses, so the file written and read back holds 3 to 12 values, with no floor. The message of L8.6 states 'each a file of at least 20 values', which is false. — shown — second reader: confirmed: The statement is false: each run generates 20 values, but the file holds only the 3 to 12 the writer accepts. The property still does its job: the five broken writers were caught 50 times of 50 with the generator as it stands, so this is a wrong figure put to the owner, not a hole in the test. The first proposed fix does NOT hold: a per-value `Arbitrary.filter` exhausts the discards and the case goes red. Two ends hold: tell the owner the true figure and correct the sentence in the PR's description, or generate more values (150 gave files of 36 to 67) and keep the filter in the body. — fix: Generate accepted values only, with Arbitrary.filter over the writer's own check, so minLength: 20 holds for the file; or put the true figure to the owner and correct the sentence in the PR's description.
- H1 [hunt] test packages/aws/queue/__tests__/message-queue.test.ts:83 — The only case that reads QueueError's queue name builds a list of one queue, so a body that always names the list's first queue (`this.classes[0]!.queueName` at packages/aws/queue/queues.ts:340) stays green: a failed send to any later queue would be recorded under the wrong name, in a failed Run's stored text too. The code at HEAD is right; the test does not hold it. — shown — second reader: confirmed: The code at HEAD is right; no unit case holds that the error names the queue that was sent to rather than the list's first. The proposed fix works, but a plainer one does too: keep the case as it is and only build its sends from `Queues.make(PongedQueue, PingedQueue).layerSendFromUrls(urls)`. That keeps the assertion on both logged ids with no second send. — fix: In this case build the sends as `Queues.make(PingedQueue, PongedQueue).layerSendFromUrls(urls)`, send a `Ponged` through `PongedQueue` and expect 'a send to the queue ponged failed'; keep the assertion on the two logged ids (chatId, messageId) by a send through PingedQueue as well.
- H2 [hunt] test packages/config/writer/config-writer.ts:102 — Older than the range, on a line it rewrites: no test holds that the temporary file is created at mode 0600. Dropping `{ mode: 0o600 }` leaves the secrets at the umask's mode until the chmod, which the comment at :101 says never happens, and every unit case stays green because the two mode cases read only the final file. — shown — second reader: confirmed: A test gap older than the range: `git diff 5c9c20eab2 74005358c9` leaves the `writeFileString(..., { mode: 0o600 })` line itself unchanged. The code at HEAD creates the file at 0600, so nothing is exposed today, but the promise in the comment at :101 is held by no unit case. The proposed fix holds. The packages-21 alternative also holds for the mode, but dropping the `chmod` breaks two cases that use it as their hold or failure point, so those would have to be rewritten. — fix: In the case that holds `chmod` ('leaves no file behind when interrupted after its write, before the rename'), read the temporary file's mode while chmod is held and expect 0600. If the open candidate packages-21 (drop the chmod) is taken, the existing final-mode cases hold it and nothing is added.
- R1 [rules] test double-is-the-plainest-for-its-job (form) packages/config/__tests__/writer/config-writer.test.ts:227 — The interrupt case's recorder keeps only the words 'written' and 'removed' and drops each call's path, so a cleanup that removes the settings file instead of the temporary one leaves the case green, though its name claims "removes its temporary file". Another case ("leaves no file behind when interrupted after its write, before the rename") does catch that break. Neighbouring recorders keep the arguments: packages/aws/queue/__tests__/queue-poll.test.ts:73, packages/aws/queue/__tests__/message-queue.test.ts:37. — shown — second reader: confirmed: A form break only: the case's name claims it removes its temporary file, and it sees only that some removal followed the write. The suite is not blind to the break, since the neighbouring interrupt case over the real file system catches it, so nothing can be lost unseen. The proposed fix holds. — fix: Record `{ call, path }` in both `writeFileString` and `remove`, and assert the order together with the removed path being the written one.

## The other findings

- I2 [intent] message claim-only-what-was-seen (strict) packages/schema/__tests__/schema-row-codec.test.ts:83 — The message of L8.6 (63e42b79c6) says 'two refusals passed on any throw'. Only the SchemaField.Never case did (assert.throws); 'dies on a row of another shape' asserted Schema.isSchemaError(defect), so another kind of throw failed it, as the same message says lower down. — shown — fix: Correct it in the PR's description: one refusal passed on any throw, the other on any schema error.
- R2 [rules] rule test-support-lives-with-its-users (form) packages/config/__tests__/writer/config-writer.test.ts:97 — `isAccepted` is declared in the test file but serves one case alone (the property, line 155). The rule calls a function that "serves one case alone" a helper, and a helper is written only where two or more test files would repeat its steps. Counter-reading: it runs `ensureWritable`, an operation of the unit under test, but over no doubles, which is what that allowance is for. — n/a — fix: Write its pipe (`ConfigWriter.ensureWritable({ V: value })`, `Effect.as(true)`, `Effect.catchDefect(…)`) inside the property's `Effect.filter` lambda and drop the declaration; `readBack` stays, as two cases share it.

## How each verdict was reached

- **I1: confirmed.** In a temp copy of 74005358c9 I logged values.length and accepted.length before the write and ran `bun --bun vitest run --project unit packages/config/__tests__/writer/config-writer.test.ts` three times. Result: 75 property runs, 20 values generated in each, 3 to 11 accepted, mean 6.65, all 75 files below 20. The lines: `Arbitrary.array(settingValue, { minLength: 20 })` at config-writer.test.ts:149, then `Effect.filter(values, (value) => isAccepted(value))` at :154. They contradict Decision 5 at lab.md:3428 ('each a file of at least 20 values') and the same sentence in the message of 63e42b79c6 (L8.6). 
  
  Harm check: I ran the property case alone, 10 times per writer, over five broken writers (accepting `$`, `"`, `\` or a carriage return, and one leaving bare all but blanks, tabs, line feeds, `#`, quotes, `$` and `\`). It was red 10/10 for each, and 0/10 over the right writer. 
  
  Fix check: with `settingValue.pipe(Arbitrary.filter(...the writer's check...))` under `minLength: 20`, the case fails with 'Property exhausted after 0 run(s) and 251 discard(s)'. With `{ minLength: 150, maxLength: 150 }` and the filter kept in the body, 13 of 13 passed and the files held 36 to 67 values.
- **H1: confirmed.** In a temp copy I changed packages/aws/queue/queues.ts:340 to `queue: this.classes[0]!.queueName` and ran the whole unit project, `bun --bun vitest run --project unit`: Test Files 91 passed (91), Tests 570 passed (570). `git grep 'a send to the queue'` over the project's own TypeScript finds only queue-error.ts:9 and the one assertion at message-queue.test.ts:92, whose list is `Queues.make(PingedQueue)`. I did not run the e2e suite over the wrong body. 
  
  Fix check, on message-queue.test.ts: (a) the case sending a `Ponged` over `Queues.make(PingedQueue, PongedQueue)` gave 6 passed over the right body and 1 failed over the wrong one ('a send to the queue pinged failed' against '...ponged failed'). (b) The case left sending `pinged`, over `Queues.make(PongedQueue, PingedQueue).layerSendFromUrls(urls)`, also gave 6 passed, and 1 failed over the wrong body.
- **H2: confirmed.** In a temp copy I removed `, { mode: 0o600 }` from packages/config/writer/config-writer.ts:102 and ran `bun --bun vitest run --project unit`: Test Files 91 passed (91), Tests 570 passed (570). 
  
  Fix check: I made the held `chmod` double stat the temporary file and asserted its mode is 0600. Right body: 13 passed. Without the mode option: 1 failed, 'expected 420 to equal 384', so the file stood at 0644 under umask 022 before its chmod. 
  
  For packages-21, with both `chmod` and the mode dropped, the two final-mode cases ('leaves the file readable and writable by its owner alone', 'replaces a file whole, keeping neither its lines nor its mode') go red. With `chmod` alone dropped, those two stay green, but the interrupt case that holds `chmod` times out and the 'warns of a temporary file it could not remove' case fails.
- **R1: confirmed.** The lines at packages/config/__tests__/writer/config-writer.test.ts:227 and :231 are `remove: () => Ref.update(calls, (all) => Arr.append(all, 'removed'))` and `... Arr.append(all, 'written')`: neither takes the path. `double-is-the-plainest-for-its-job` item 3 reads 'a recorder, which keeps each call's arguments', and its Tier makes the kind of double form. 
  
  Neighbours: a `git grep` for recorders that append a bare word found only these two lines, while message-queue.test.ts:37-43, queue-poll.test.ts:73 onward and `recordRemovals` in scripts/__tests__/testing/cli.test-layer.ts keep the arguments, so no two neighbours outvote the clause. 
  
  Run: in a temp copy with `fs.remove(temporary, ...)` changed to `fs.remove(path, ...)`, the writer's test file gave 1 failed, 12 passed; the only red case is 'leaves no file behind when interrupted after its write, before the rename'. With the recorder keeping `{ call, path }` and the removed path asserted equal to the written one: right body 13 passed, wrong body 2 failed, this case among them.

## Not judged, as each pass says

- hunt not judged: the e2e files (`packages/aws/queue/__e2e__/queue-poll.e2e.ts`, `packages/aws/s3/__e2e__/s3.client.e2e.ts`, `packages/aws/__tests__/testing/e2e/queue.test-util.ts`) were read and type-checked but not run, as they need the emulator; `HandledQueue.consume` in a real Lambda, `layerSendFromBinding`'s send at run time and the writer on Linux were not run; `db-transaction.ts`'s new doc was read against its code, not run on Postgres.
- rules not judged: the e2e files `packages/aws/queue/__e2e__/queue-poll.e2e.ts`, `packages/aws/s3/__e2e__/s3.client.e2e.ts` and `packages/aws/__tests__/testing/e2e/queue.test-util.ts` were read against the rules but not run, as the brief forbids the emulator.

## Report: intent

### Intent pass (I): build of L8, `5c9c20eab2..74005358c9`

Two findings. Neither is a behaviour change or a loss of data. The build does what the Shape's 17 rows ask, except that row 10's property writes fewer values per run than the owner settled in Decision 5 (part 283).

### Findings

- **I1** `packages/config/__tests__/writer/config-writer.test.ts:149`: departs from part 283 and Decision 5 ("25 runs of at least 20 values", "each a file of at least 20 values").
  - **What happens:** the generator makes 20 values, then the body drops every one the writer refuses. The file written, and so what Bun and Effect read back, holds only the rest. Nothing sets a floor, so a run with nothing accepted would pass on an empty file.
  - **Shown:** I logged `values.length` and `accepted.length` in a temp copy and ran the file three times. All 75 runs generated exactly 20 values. The files held 3 to 12, 7.2 on average, and none reached 20.
  - **The commit message says the same wrong thing:** `L8.6` states "each a file of at least 20 values" and gives it as the owner's decision.
  - **What limits the harm:** the `shaper`'s runs (its claim, not rerun here) had the property catch each of its broken writers in 10 of 10 runs. It is weaker than what was settled, not blind.
  - **Fix:** generate accepted values only, by `Arbitrary.filter` (`repos/effect/packages/effect/src/Arbitrary.ts:602`) over the writer's own check, so `minLength: 20` holds for the file. Otherwise put the true figure to the owner and correct the sentence in the PR's description.

- **I2** `packages/schema/__tests__/schema-row-codec.test.ts:83`: `claim-only-what-was-seen`, strict.
  - **What is wrong:** the message of `L8.6` (`63e42b79c6`) opens with "two refusals passed on any throw". That is true of `SchemaField.Never` alone (`assert.throws`). The other, "dies on a row of another shape", asserted `Schema.isSchemaError(defect)`, so another kind of throw failed it. The same message says so correctly lower down.
  - **Fix:** correct it in the PR's description: one refusal passed on any throw, the other on any schema error.

### The 17 units

| Rows | Result |
|---|---|
| 1 to 9, 16 | As the Shape gives them: names, signatures, markers, stated types. `Written` and `ReadableModel` are unexported. No deviation. |
| 10 | Three cases, the renamed case and the property are there. Departs by I1. |
| 11 to 15 | As stated. `queue.test-fixture.ts` is not exported from the package. |
| 17 | As stated. Neither test the removed roadmap item named holds `encode` or `selectMany` (`git grep`). |

**Examples:** each of the ten has a case that holds it. The property's example is held over fewer values than settled (I1).

**Checks and statements removed:** none is lost.
- The `Effect.die` of a bad value now sits in `write` and `ensureWritable`, as `Effect.orDie` over a `Result`. The defect is the same string.
- `fromConfig`'s old `ConfigError` for an unknown name is unreachable, as `Config.Literals` is given the names of the same list.

### What a caller or an operator can see

- **Temporary file and warning:** as stated. The only two callers of `write` are the two the Shape lists (`runtime/common/app-env.ts:71`, `scripts/worktree/worktree.service.ts:182`).
- **Text of a failed send:** as stated. A probe of `Cause.pretty` and of the log line gave `QueueError: ` before and `QueueError: a send to the queue user-message-created failed` after, with the same `[cause]`.
- **S3 defect:** as stated. The probe gave no text before and `Effect.fromOption: Option.none` after, still a `NoSuchElementError`.
- **Exports:** `Handled` and the type `HandledQueue` left `packages/aws/queue/index.ts`, and `git grep` finds no importer. The one mention left is the comment in `runtime/templates/lambda-worker.template.ts`, already decided. `provideHandle`, `createUpload` and `toQueueHandlers` have no use left.
- **Anything else (part 394):** I found no behaviour change beyond the listed ones.

### Cases removed or edited

They match the Shape's table and the messages. No claim is lost: the split `SchemaField.Never` case keeps both halves, and the `isSchemaError` assertion became a stricter path.

### Commits

**Counts and red runs I repeated in a temp copy**

| Commit | Result |
|---|---|
| `L8.4` | 12 cases in the file and 565 in the unit project. Over the old writer, 2 of 12 red with the texts quoted. Without `force`, the third case is red as quoted (run with HEAD's version of the test file). |
| `L8.5` | 220 cases of `packages/aws/queue` and `application/core/chat`, 565 in all. Over the old class, 1 of 6 red as quoted (also with HEAD's test file). |
| `L8.6` | 570 in all. |
| HEAD | 89 cases in `packages`. |

- **Decisions:** the fourth commit carries both `Decision:` paragraphs it owes (the type parameters, and `makeUpdate` with its three options), plus two more.
- **Format:** no body line is over 72 characters.
- **Whole alone:** the only text a commit makes false and leaves is the `Handled` comment, which `L8.7` names and which is already decided.

**Not rerun, taken from the messages and the `shaper`'s files:** the compile errors under wrong bodies, the red runs of the three queue-poll limits, the 166 e2e cases, and `make check`.

Not judged: none

## Report: hunt

### Hunt over L8 (`5c9c20eab2..74005358c9`)

I found no bug in the source the range changes, and nothing that loses or miswrites a value. There are two findings. Both are tests that stay green under a wrong body the case or its comment claims to hold. Everything ran in temp copies of both commits; the worktree is clean at `74005358c9`.

### Findings

- `packages/aws/queue/__tests__/message-queue.test.ts:83` — test gap (Intent: `QueueError` names the queue whose send failed) — with `packages/aws/queue/queues.ts:340` building the error from `this.classes[0]!.queueName`, a failed send to any later queue of a list names the first queue → the whole unit project stays green, because the only case that reads the name builds a list of one queue. In production that wrong name would go into a failed Run's stored text. The code at HEAD is right: a probe over a list of two named each queue correctly. — shown: mutation in the temp copy, `bun --bun vitest run --project unit packages application apps kernel runtime scripts`: 91 files, 570 passed — in this case, build the sends as `Queues.make(PingedQueue, PongedQueue).layerSendFromUrls(urls)`, send a `Ponged` through `PongedQueue`, and expect `a send to the queue ponged failed`. The logged ids then become `ping`. I tried it: green on the right body, red on the wrong one. The case's claim about two logged ids (`chatId`, `messageId`, Decision 4) would need its own assertion, or a send through each queue.
- `packages/config/writer/config-writer.ts:102` — test gap, older than the range, on a line the range rewrites — dropping `{ mode: 0o600 }` from `writeFileString` creates the temporary file, secrets included, at the umask's mode until the `chmod` runs → the unit project stays green, because the two mode cases read only the final file, which the `chmod` repairs. The comment at `:101` states exactly this guarantee ("never readable by others, even before its `chmod`"). — shown: same command under that mutation, 570 passed — in the case that holds `chmod` (`leaves no file behind when interrupted after its write, before the rename`), read the temporary file's mode while `chmod` is held and expect `0600`. If the open candidate packages-21 (drop the `chmod`) is taken, the existing final-mode cases hold it and no new assertion is needed.

### What I ran, and what held

**Settings writer, on real files**
- 1,500 interrupts at random points of a 300 KB write: no temporary file left, and the settings file was never missing, torn or off mode 0600. The old source left a temporary file behind under the same probe.
- 300 pairs of concurrent writes to one file: always one whole version.
- 60 processes writing in a loop, each killed by SIGINT: a whole file at 0600 each time, no leftovers.
- A refused cleanup (folder made read-only before the rename): one `WARN` naming the path and no value, the rename's own error kept, the leftover at 0600.
- A directory at the target path: the rename is refused and the temporary file is removed.
- 10,000 random values, 5,861 accepted. Bun's `--env-file` and Effect's reader both returned every accepted value unchanged, except those holding a lone surrogate, which both read as U+FFFD. I raise no finding: UTF-8 cannot carry one, so no environment or file can supply it, and that behaviour is older than the range.
- Refused values left an existing file untouched, and the refusal text held the key alone. `write` names the first bad key as sorted and `ensureWritable` the first as given, as decided.

**`QueueError`**
- A timeout, an `Error` and a plain string, each on both queues of a list: right name, right text, cause kept by identity.
- No caller matches the old text or fields. The two `catchTag('QueueError')` readers use the tag and the whole error.
- Sends go one message at a time (`sendMessage`), so no batch with failed entries exists on this path.

**`queues.ts`, old against new on the same stand-in events**
- Cases: one record dying, all failing (die, throw, interrupt), bodies that do not decode, a duplicate id, an empty batch, an unknown ARN. `batchItemFailures`, batch size, declaration and the number of service builds were identical.
- `fromConfig` gave the same answers for a known, an unknown and an absent name. Its new defect cannot be reached, as `Config.Literals` takes its names from the same list.

**Codecs**
- The transpiled JavaScript of `schema-codec`, `schema-row-codec`, `schema-model`, `db-filter`, `db-transaction` and `schema.test-util` is identical.
- Outside `packages/`, the emitted declarations differ only in `AppEnv.key` and `AlchemyStage.key` (literals widened to `string`; every reader puts them in a text) and in the order of a union in `rest-api/api.http`.
- Eleven type probes (a wider input, a hidden requirement, a wrong row) are refused on the same lines with the same codes before and after. `makeUpdate`'s inferred answer changes only by `readonly`.

**`s3.client.ts`, old against new on a stubbed S3**
- Six file names (absent, empty, quotes, non-ASCII, a line break with reserved characters), a multipart upload, a missing content type, a malformed disposition: same requests and same answers.

**The new tests, by mutation**
- 31 wrong bodies over the writer, the poll, the queues and `config-fields`: 28 turned a case red. The three survivors are the two findings and a writer that also refuses non-ASCII values; that one would fail loudly at its caller, so I do not raise it.
- `SchemaField.Never` over `Schema.String`, and a decode that decodes nothing, each turn two cases red.
- 24 parallel runs of the `packages/config` and `packages/aws` unit files on 10 cores all passed. The property that starts Bun processes took at most 3.7 s, under Vitest's 5 s default.

### Housekeeping

The scratchpad is shared with other agents. I overwrote one existing scratch file there, `<a temp dir>` (created Dec 24 22:22, not mine), by using the same name for a backup. Its earlier content is lost. Nothing in the repository was touched. I removed my two source copies and the signal probe's folder; some small probe outputs remain in the scratchpad.

Not judged: the e2e files (`packages/aws/queue/__e2e__/queue-poll.e2e.ts`, `packages/aws/s3/__e2e__/s3.client.e2e.ts`, `packages/aws/__tests__/testing/e2e/queue.test-util.ts`) were read and type-checked but not run, as they need the emulator; `HandledQueue.consume` in a real Lambda, `layerSendFromBinding`'s send at run time and the writer on Linux were not run; `db-transaction.ts`'s new doc was read against its code, not run on Postgres.

## Report: rules

### Rules pass over L8's build (`5c9c20eab2..74005358c9`)

There are two findings. Both are at Tier form and both are in `config-writer.test.ts`. I found no break of a strict clause and no data loss. I read the 26 changed files, the 42 rule files that `make review-rules` lists, every `CLAUDE.md`, and the three rule diffs that have not landed.

### Findings

- **R1** `packages/config/__tests__/writer/config-writer.test.ts:227`: `double-is-the-plainest-for-its-job`, item 3 ("a recorder, which keeps each call's arguments"). Form.
  - The new interrupt case records the bare words `'written'` and `'removed'` and drops the path of each call. Its name says it removes "its temporary file", which the assertion cannot see.
  - Shown: in a copy outside the tree I changed `fs.remove(temporary, …)` to `fs.remove(path, …)`, a cleanup that deletes the settings file and leaves the temporary one. `bun --bun vitest run --project unit packages/config/__tests__/writer` gave `1 failed | 12 passed (13)`. The one red case was "leaves no file behind when interrupted after its write, before the rename". This case stayed green.
  - The suite as a whole still catches that break, so this is a weak assertion, not an unguarded behaviour.
  - The recorders beside it keep the arguments: `packages/aws/queue/__tests__/queue-poll.test.ts:73` and `packages/aws/queue/__tests__/message-queue.test.ts:37`.
  - Fix: record `{ call, path }` for both operations and assert the order together with the removed path being the written one.
- **R2** `packages/config/__tests__/writer/config-writer.test.ts:97`: `test-support-lives-with-its-users` ("a function or an effect value that … serves one case alone, is a helper", and a helper is written only for two or more test files). Form.
  - `isAccepted` has one caller, the property at line 155.
  - Counter-reading: the rule also allows one function per operation of the unit under test, and this one runs `ensureWritable`. That allowance is for running the unit over a case's doubles, and there are none here.
  - Fix: write its pipe inside the property's `Effect.filter` lambda. `readBack` stays, as two cases share its several calls.

### Seen, with no rule line to cite

- `application/core/chat/__tests__/testing/chat-queue.test-fake.ts:31` stubs all three chat queues with an error that always names `UserMessageCreatedQueue`. The retry cases (`retry-message.use-case.test.ts:154`, `:188`) therefore store a text naming a queue the retry did not send to. No case reads that part of the text, so none is wrong today.
- `application/CLAUDE.md:86` names `makeInsert`, which is gone. The range did not cause it, and `l6/user-identity-rules-v7.diff` already corrects it.

### Rule files

**Always and workflow**
- `always/always.md`, `always/rules-for-rules.md`: none.
- `workflow/commit-scope.md`: none.
- `workflow/commits.md`: none.
  - Subjects are within 50 characters past the prefix, and no body line is over 72 (`awk` over the six messages).
  - The gitmoji and type pairs are listed ones, and `Refs:` is the last paragraph before the trailer.
  - Both `fix` commits change a behaviour their messages quote a red run for. I did not rerun those.
- `workflow/pull-requests.md`: inconclusive, as the range holds no PR.
- `workflow/agents.md`: inconclusive, as the range holds no spawn.

**Data and deploy**
- `data/models.md`, `data/repositories.md`, `data/tables.md`: none, by their present and their new text.
- `deploy/deploy.md`: none.

**Effect**
- `effect/errors.md`: none. `QueueError` keeps its `cause`, and the failed cleanup ends by `Effect.ignore` with `log` and `message`.
- `effect/functions.md`, `effect/layers.md`, `effect/schemas.md`: none.
- `effect/modules.md`: none. `toDotEnvLine` answers a `Result`, as the new text of `pure-code-returns-plain-values` asks.

**Principles**
- `arguments.md`, `business-rules.md`, `choices.md`, `comments.md`, `deliveries.md`, `deployed-names.md`: none.
- `failures.md`: none beyond the settled `DbTransaction.run`.
- `flows.md`, `functions.md`, `imports.md`, `module-edges.md`, `module-flows.md`, `modules.md`, `names.md`: none.
- `records.md`, `services.md`, `simplicity.md`, `steps.md`, `units.md`, `words.md`, `writes.md`: none.

**Tests and TypeScript**
- `tests/backend.md`, `tests/levels.md`, `tests/source.md`, `tests/effect.md`, `tests/cases.md`: none.
- `tests/doubles.md`: R1, R2.
- `tests/verdicts.md`: none. The interrupt case is placed by two `Deferred`s, the ten-batches case counts scheduler turns with no clock, and the five-seconds case uses `TestClock` at both edges.
- `typescript/typescript.md`: none.

**`CLAUDE.md` files**
- `.claude/CLAUDE.md`, `packages/`, `kernel/`, `apps/`, `runtime/`, `scripts/`, `application/core/chat/`: none.
- `application/CLAUDE.md`: none from the range (see the `makeInsert` note above).

### Docs, comments and messages against the code

- **The grep you asked for:** I read its hits. The only ones the code makes false are already decided (`lambda-worker.template.ts:15`, `architecture.md:337`) or covered by a waiting diff (`application/CLAUDE.md:86`).
- **`L8.9`'s claims hold:**
  - `git grep selectOne` finds only `FileRepository` and its e2e file.
  - Neither test the dropped roadmap item named holds `encode` or `selectMany`.
  - `chatsReading` stubs `getOne`.
  - `encodeRow` has four callers in `application/`.
- **The `ConfigFields.build` marker holds:** I probed its removal condition with `tsc`. A `map` that keeps the record's keys compiles there without the cast.
- **`L8.5`'s "220 unit cases" fits:** HEAD gives 223 over the same two folders, and `L8.6` added three there.
- **Not rerun:** the messages' `make check` totals and their wrong-body compile runs.

Not judged: the e2e files `packages/aws/queue/__e2e__/queue-poll.e2e.ts`, `packages/aws/s3/__e2e__/s3.client.e2e.ts` and `packages/aws/__tests__/testing/e2e/queue.test-util.ts` were read against the rules but not run, as the brief forbids the emulator.

## The outside read, over the build with its fixes

Run on 2026-12-25 as an agent of its own (`general-purpose`, `opus high`, 68,608 tokens, 7
tool calls, about 4 minutes) over `5c9c20eab2..b065dde252`: the `code-review` skill at
`high`, given neither the plan nor what is decided, returned no important finding. Its
notes hold five lower items it left out of its answer, each checked by the agent against
the code; none loses data or shows a secret:

1. `packages/config/writer/config-writer.ts:110`: the cleanup can warn "temporary settings
   file not removed" for a file never made, where a parent of the target path is a regular
   file (`remove` with `force: true` is silent only for a missing path). Shown by a probe
   of the raw file calls. To `Later`.
2. `packages/config/writer/config-writer.ts:106`: the shield covers the write alone, so an
   interrupt that lands as the rename is handed to the platform ends the fiber as
   interrupted with the new settings in place, whole. Read from the code. The Shape's
   `Assumed:` line picked this (the shield covers the file write alone). To `Later`, as a
   sentence the doc of `write` could state.
3. `application/core/chat/__tests__/testing/chat-queue.test-fake.ts:31`: the refusing
   double names `UserMessageCreatedQueue` in its `QueueError` whichever queue was sent
   to; no assertion reads the name. To `Later`.
4. `packages/aws/s3/s3.client.ts:265`, `:275`: the defect of an object with no content
   type names neither the key nor the field. Already a `Later` line.
5. `runtime/templates/lambda-worker.template.ts:15`: the comment names `Handled<…>`, gone
   since `L8.7`. Already L9's.

Its limits, as the agent states them: the skill read the range's commit messages and
part of `docs/knowledge/roadmap.md`, so the read is not fully unanchored; several smaller
files were read as diff only; the e2e files were not run.
