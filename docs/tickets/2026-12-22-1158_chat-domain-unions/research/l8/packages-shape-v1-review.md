# L8's first draft, reviewed: Rules, Design, and a refuter

What a workflow of three `reviewer`s returned on 2026-12-24 for
[packages-shape-v1.md](packages-shape-v1.md) (658,240 tokens, 106 tool calls, 18 minutes;
Rules on `opus medium`, Design and the refuter on `opus high`): a Rules pass (R), a Design
pass (D), then a third agent that tried to refute each finding. Under each finding: the
refuter's verdict, and how the main session ended it (`review.md`, step 4). The draft is
revised by its `shaper` from this file.

## Findings

### R1 — effect-test-comparators (a library failure's tag is compared 'together with every part of the failure the code

- **Where:** packages-shape-v1.diff, packages/config/__tests__/writer/config-writer.test.ts, case 'warns of nothing when its temporary file was never made' (row 10)
- **What:** The case checks the failure only by `error.reason._tag === 'NotFound'`. The writer also decides which call fails and on which path, and the reason carries both: a probe printed `method: 'writeFile'` and `pathOrDescriptor`.
- **Harm:** A NotFound from `chmod` or `rename` passes too. In a scratch copy I made the writer write its temporary file into another folder, so `chmod` failed instead and the file was left behind. `bun --bun vitest run --project unit packages/config/__tests__/writer` still gave 13 passed (13).
- **Fix proposed:** Compare `Struct.pick(error.reason, ['_tag', 'method'])` with `{ _tag: 'NotFound', method: 'writeFile' }`. Also assert that `pathOrDescriptor` starts with `${folder}/absent/app.env.`, as the random part is open.
- **Shown or claimed:** shown; strict
- **Refuter:** holds. The assertion passes for a NotFound from any call. The strict clause of assertion-sees-what-it-claims covers it, because the path and the failing call are parts the writer's own code decides. A plainer break than the reviewer's also stays green. If the writer puts its temporary file in TMPDIR, the write and the chmod succeed and only the rename fails with NotFound. The file was then made, against the case's title. The proposed comparison is possible: `_tag` and `method` are own keys of `error.reason`, and `pathOrDescriptor` starts with `<folder>/absent/app.env.`. Shown by: In a copy of HEAD with the draft applied I ran config-writer.test.ts under two breaks: the temporary path moved to TMPDIR, and only the write redirected to the parent folder. Each gave 13 passed (13). A probe printed {"_tag":"NotFound","method":"writeFile"}, and the path prefix check was true.
- **End:** Fix in the draft: the failure compared by its tag and its method, and the path by its prefix.

### R2 — error-channel-holds-what-callers-settle ('the declared error type is exactly the typed failures the body raise

- **Where:** Row 9 and Decision 3; packages/db/db-transaction.ts:7-10 (doc of `run`)
- **What:** The new doc states that the type carries an error that never comes, which is the break itself. Decision 3 files this as 'the code changes', but only a comment changes, so it is none of the rule's three ends. The Shape then says 'Rules departed from: none'. The doc is also untrue for two of the service's three layers: `layerTest` and `layerTestAround` hand `self` its own failure, so a catch past `run` does run there. Read at packages/db/db-transaction.ts:10-32; nothing was run on Postgres.
- **Harm:** A later `catchTag('SqlError')` past `run` compiles and is green in a unit test over `layerTest`, but dies in production. The next review raises the same difference again.
- **Fix proposed:** Either type `run` as `Effect<A, Exclude<E, SqlError.SqlError>, R>`, with the doubles stated to match, or put an Applicability line to the owner. If the doc line stays, list the rule under `Decisions:` with its cost, note the report's 'packages-3 (as a doc line)', add it to the open work, and limit the sentence to `DbTransaction.layer`.
- **Shown or claimed:** claimed; The clause is in the Requirement but named in neither half of the Tier. The strict half does not reach it, as no caller settles a SqlError.
- **Refuter:** holds in part. The facts hold. The declared type still carries an error that `run` never raises. The quoted clause is in the Requirement but in neither half of the Tier. Only a comment changes, so Decision 3's 'the code changes' and 'Rules departed from: none' are both wrong. The new sentence is false for `layerTest` and `layerTestAround`. Two things weaken the finding. The doc line is the end the report itself chose ('3 (as a doc line)', called sound and cheap by its second reader), in the unit the owner accepted, so it is no silent pick by the shaper. The first fix also does not compile as written: typing `run` with `Exclude<E, SqlError.SqlError>` is refused at the real layer and at both doubles, so it needs a marked cast or another form. The workable end is to keep the doc line limited to `DbTransaction.layer`, list the rule with its cost under Decisions, and add an open-work item. Shown by: A unit probe ran `run(Effect.fail(SqlError)).pipe(catchTag('SqlError', …))`. It succeeded over `layerTest` and `layerTestAround`, and died over the real `layer` on a stubbed SqlClient; no Postgres was used. With the Exclude type, `tsc -b packages` gave TS2322 at db-transaction.ts:14 and TS2375 at :25 and :34. Rule text: .claude/rules/principles/failures.md. Report section 2, Unit 2, and packages-3 in research/l5/packages.md.
- **End:** The doc line stays, as the report's own end for packages-3 in the unit the owner took, limited to `DbTransaction.layer`; the rule is listed under `Decisions:` with its cost and "Rules departed from: none" corrected; the difference is a `Later` line until its end is made. The typed form is not taken: the refuter saw it fail the type check in three places.

### R3 — callback-is-a-lambda (a predicate is 'never a function passed by the name it is declared under elsewhere')

- **Where:** Row 2; packages/config/writer/config-writer.ts, `toDotEnvLine`: `Match.when(Predicate.isString, …)` and `Match.when(Redacted.isRedacted, …)`
- **What:** Two predicates are passed by name. The neighbour the row cites does the opposite four times: kernel/data/data-where.ts:49, 53, 57 and 61 each write `(value: unknown) => …`. The other `Match.when` calls (run.model.ts:40-41) take object patterns, so no two neighbours outvote the rule.
- **Harm:** Consistency only: the new code departs from the rule and from its own cited precedent.
- **Fix proposed:** `Match.when((value: unknown) => Predicate.isString(value), (plain) => plain)` and the same with `Redacted.isRedacted(value)`. `Match.exhaustive` still type-checks: with both lambdas `tsc -b packages` printed no error in a scratch copy, and with the Redacted arm removed it reported TS2345.
- **Shown or claimed:** shown; form
- **Refuter:** holds. This is a form break in code the change writes. The rule's Subject names a predicate handed to a combinator, and none of its Applicability items excepts this one. The only `Match.when` calls in the code that take a predicate are the four in kernel/data/data-where.ts (49, 53, 57, 61). All four write a lambda, so no neighbours outvote the rule. The lambda form type-checks and stays exhaustive. Shown by: `git grep 'Match.when('` finds only run.model.ts:40-41 (object patterns) and data-where.ts:49-61 (lambdas). With both lambdas `tsc -b packages` printed no error; with the Redacted arm removed it gave TS2345 at `Match.exhaustive`.
- **End:** Fix in the draft: both predicates as lambdas, as the row's cited neighbour writes them.

### R4 — comment-says-why (a workaround says what it works around and when it can go)

- **Where:** Row 8; packages/config/config-fields.ts, the new WORKAROUND paragraph on the class doc of `ConfigFields`
- **What:** The paragraph gives widened keys as the only reason for the casts and says they go once `Record`'s functions keep the keys. That is not enough. `Record.map` is typed `Record<K, B>`, one `B` for every key (repos/effect/packages/effect/src/Record.ts:652-654), while the casts in `build`, `buildKeys` and `encode` also restore a type per key (`Config<F[K]['Type']>`, `K`, each field's encoded type). The note also sits on the class, away from its casts, and the line about values in `encode` is dropped.
- **Harm:** When the stated condition is met, an agent would try to remove casts that are still needed.
- **Fix proposed:** Say that `Record`'s functions give one value type for all keys and widen a generic record's keys. The casts go when a map over a generic record keeps each key with its own value type. Put the note at the casts, as `queues.ts` does.
- **Shown or claimed:** claimed; form
- **Refuter:** holds in part. The stated end condition is wrong for two of the three casts. If a map kept a generic record's keys but still gave one value type, `buildKeys` would not type-check without its cast, and neither would `encode`. `build` would: tsc accepts `{ [P in keyof F]: Config<unknown> }` where `{ [K in keyof F]: Config<F[K]['Type']> }` is asked. So 'the casts go when they keep the keys' misleads for `buildKeys` and `encode`, not for `build`. The note does sit on the class, away from the casts, and the sentence on the values at `encode` is dropped. The proposed wording and placement are sound. Shown by: Type probes in the copy used a declared map with `Record.map`'s one-value signature and its keys kept. `buildKeys` was refused with TS2322 ('keyof F' is not 'K'). `encode` was refused with TS2322 ('unknown' is not assignable to 'Exclude<Encoded<F[K]>, undefined>'). `build` gave no error. Signature read at repos/effect/packages/effect/src/Record.ts:652-654.
- **End:** Fix in the draft, one edit with D5: the marker at each cast with what that cast asserts, the sentence on the values kept at `encode`, the end condition as the refuter corrects it.

### R5 — .claude/CLAUDE.md: '`:recycle:` refactor (no behaviour change)'; gitmoji-and-type

- **Where:** Commits, item 4 (`:recycle: refactor`), row 5 and the Decision 2 table; packages/aws/s3/s3.client.ts, `download` and `head`
- **What:** The defect of an object with no content type changes its text from empty to `Effect.fromOption: Option.none` (repos/effect/packages/effect/src/internal/effect.ts:1150 and :1138). Row 5 says so, but the table of behaviour that changes leaves it out, and the commit is typed as a refactor. The `fromConfig` change in the same commit is not a behaviour change: `Config.Literals` is built from the same list the find searches (packages/aws/queue/queues.ts:265-281), so no input reaches the new `orDie`.
- **Harm:** The owner reads `Decisions:` first and does not see an operator-visible text change. The commit's type then says there is none.
- **Fix proposed:** Add the S3 text to the Decision 2 table and to commit 4's message as a side effect of the form. State there that `fromConfig`'s old error could not be reached. No new test is owed for either.
- **Shown or claimed:** claimed; form
- **Refuter:** holds. The defect's text changes from an empty message to 'Effect.fromOption: Option.none'. The Shape says so under row 5, but its table 'Behaviour that changes' leaves it out and the commit is typed as a refactor (no behaviour change). This is a small point of form about the record: the new text still names neither the key nor the missing field. `fromConfig`'s removed error could not be reached, as the finding says. Shown by: Read at repos/effect/packages/effect/src/internal/effect.ts:1138 (`new NoSuchElementError("Effect.fromOption: Option.none")`) and :1150 (`new NoSuchElementError()`), and in the draft diff of s3.client.ts. For `fromConfig`, a probe with an unknown, a padded and a missing name each failed in `Config.Literals`, before the lookup. The S3 path was not run.
- **End:** Fix in the draft: the S3 defect's new text joins the table of Decision 2 and commit 4's message; `fromConfig`'s old error is stated as unreachable.

### R6 — one-change-per-commit (one deliverable unit of change and meaning)

- **Where:** Commits, item 1 (`:bug: fix`, rows 1 and 10): the property and its `readBack` rewrite of the existing case
- **What:** The property checks the quoting rule, not the interrupted write, and by the Shape's own words is green on today's writer. Commit 3 already holds tests for behaviour that is already there. The three other new cases do belong in commit 1, each red without the fix by the Shape's own table.
- **Harm:** In a fix commit a reader looks for what the property proves about the fix, and it proves nothing about it.
- **Fix proposed:** Move the property, `acceptedValue` and the `readBack` extraction to commit 3. It still lands before commit 4, which it guards.
- **Shown or claimed:** claimed; strict clause; the harm here is to the reader only
- **Refuter:** holds in part. The property tests the quoting rule and is green on today's writer, as the Shape itself says, so it tells a reader of the fix nothing. Commit 3 is the better home and still lands before commit 4, which the property guards. The strength is overstated: the rule's strict tier is 'whole and green, one author a commit', and commit 1 would be both. This is a better placement, not a strict break, and the Shape already discloses the choice. Shown by: Read: packages-shape-v1.md, Commits items 1, 3 and 4 ('it is green on today's writer, so it guards commit 4'); the Tier in .claude/rules/workflow/commit-scope.md; packages-13 and packages-1 are separate findings in the report. The commits were not built one by one.
- **End:** Fix in the draft: the property, `acceptedValue` and the `readBack` extraction move to commit 3. A better placement, no strict break, as the refuter reads it.

### R7 — parameters-readable-at-the-call (an options object is 'destructured where it is taken')

- **Where:** Row 14; packages/aws/__tests__/testing/e2e/queue.test-util.ts, `createQueue`'s second parameter
- **What:** `options` is taken whole and spread into the SQS request (`{ ...options, QueueName }`), so the signature does not show what reaches SQS.
- **Harm:** Reading only: a key added to the type later goes to SQS unseen. The one outside caller, apps/e2e/testing/stand.test-layer.ts:41, passes no options and is unaffected.
- **Fix proposed:** Take `{ Attributes }: { readonly Attributes?: … } = {}` and pass `sqs.createQueue({ Attributes, QueueName: … })`, if the SDK's type admits `undefined` on that key. Otherwise build the key by `UndefinedOr.map`.
- **Shown or claimed:** claimed; form (the whole rule is form in test code)
- **Refuter:** holds. This is a form break: the rule says the options object is destructured where it is taken, and the whole rule is form in test code. The search of the test-support files showed no function that takes an options object whole, so no two neighbours excuse it. The proposed fix type-checks without `UndefinedOr.map`, because the SDK declares the key as `| undefined`. The only outside caller passes no options. Shown by: With `{ Attributes }: { … } = {}` and `sqs.createQueue({ Attributes, QueueName })` in the copy, `tsc -b packages` printed no error. @aws-sdk/client-sqs models_0.d.ts types the key `Attributes?: Partial<Record<QueueAttributeName, string>> | undefined`. Caller: apps/e2e/testing/stand.test-layer.ts:41. The request was not sent to SQS or floci.
- **End:** Fix in the draft.

### R8 — comment-says-why (a doc never restates the code, a name or a type)

- **Where:** Row 3; packages/aws/queue/queue-error.ts, the class doc 'A send that `queue` refused, for the client's error `cause`.'
- **What:** The sentence repeats the two fields and the getter's text just below it. The fields, the text and `cause` themselves meet `error-carries-what-its-readers-read`, and `Data.TaggedError` is the right class for an error that never reaches the wire.
- **Harm:** One more line to keep in step with the message.
- **Fix proposed:** Drop the doc, or keep only what the class does not say, for example that the refusal is already logged when it reaches a caller.
- **Shown or claimed:** claimed; form
- **Refuter:** holds. The doc repeats the class's two fields and the getter's sentence, which comment-says-why refuses (form). Most error classes of the codebase carry no doc; those that do add a fact. The plain fix is to drop it. The alternative text ('already logged when it reaches a caller') would repeat the doc of `QueueSend.send` at packages/aws/queue/message-queue.ts:23-26. Shown by: Read: the draft's queue-error.ts, the rule's text, and the `TaggedError` classes listed over tracked files outside tests. `buildSend` logs by `Effect.tapError` in message-queue.ts.
- **End:** Fix in the draft, one edit with D1.

### D1 — Worth exploring. Shown by a probe printing `QueueError: the queue pinged refused a message | [cause]: TimeoutE

- **Where:** /Users/v/lab/app-template/packages/aws/queue/queue-error.ts:3 (row 3)
- **What:** The new text says the queue "refused a message", but QueueError wraps every failed send, a timeout included. The draft's own test uses a TimeoutError as the cause. ask-message.use-case.ts already allows for the other outcome: "as SQS took the event after all".
- **Harm:** A send times out after SQS took the message. The log and the failed Run's stored text then say "the queue user-message-created refused a message", so an operator rules out a delivery that did happen. Naming the queue is right: queueName is the app's own logical name, not a URL. The text goes to the log, where buildSend already annotates the queue, and to runs.failure.cause, which is Model.Sensitive and not served.
- **Fix proposed:** `a send to the queue ${this.queue} failed`, with the class doc and row 3's assertion to match. The cause still says why.
- **Shown or claimed:** shown; Worth exploring. Shown by a probe printing `QueueError: the queue pinged refused a message | [cause]: TimeoutError: request timed out`. A timeout after a real delivery was not provoked.
- **Refuter:** holds. `QueueError` wraps every failure of `sendMessage`, and `Cause.TimeoutError` is one of its declared errors. After a timeout, 'refused a message' claims more than is known. The text ends in the log and in the failed Run's stored text. The harm is limited, because the `[cause]` line right after it says it was a timeout. The codebase uses 'refuses' for any failed send in message-queue.ts:24, queues.ts:329 and ask-message.use-case.ts. If the text changes, the first two docs should follow. The report proposed this exact sentence, so changing it departs from the report's draft. Shown by: @effect-aws/client-sqs src/SQSService.ts:502-508 lists `Cause.TimeoutError` first; @effect-aws/commons src/Service.ts:82-83 builds it from the SDK's TimeoutError. A probe printed `QueueError: the queue pinged refused a message | [cause]: TimeoutError: request timed out`. `failure` is `Model.Sensitive` at run.model.ts:115. A timeout after a real delivery was not provoked.
- **End:** Fix in the draft: the text says a send failed, never that the queue refused, as a timeout is wrapped too; the doc, row 3's assertion and Decision 2 follow.

### D2 — Strong

- **Where:** /Users/v/lab/app-template/docs/tickets/2026-12-22-1158_chat-domain-unions/research/l8/packages-shape-v1.md:28 (Decision 1)
- **What:** "No stored data is lost today, so no never-deferred kind is met" answers only one of the three kinds in .claude/skills/lab/SKILL.md:93. A leftover settings file falls under the first, "a security hole", which the Shape never judges.
- **Harm:** That verdict decides how much review the step gets, and it rests on the wrong question. The facts do support "not met". I interrupted today's writer 12,000 times (20 B, 5 kB, 200 kB): 2,943 leftovers, every one 0 bytes. The file is created at 0600 and both paths are ignored by git (.gitignore:10,24). A file with content needs a failed step plus a refused removal, or a killed process.
- **Fix proposed:** State the security verdict with that evidence, and name what remains: a killed process, and a removal that is refused, which now warns. Also correct line 241: `force: true` is in the report, under packages-5.
- **Shown or claimed:** shown; Strong
- **Refuter:** holds. SKILL.md names three kinds never deferred: a security hole, a loss of stored data, an irreversible contract. Decision 1 concludes 'no never-deferred kind is met' from the loss of data alone. The verdict matters, because review.md gives a case of such a kind the full set of passes. The evidence supports 'not met': every leftover of today's writer was empty, and the draft left none. Line 241 is also wrong: `force: true` is in the report's packages-5, with its reason. Shown by: A loop in the copy ran 1,500 interrupts at each of 20 B, 5 kB and 200 kB. Today's writer left 16, 69 and 181 files, all of 0 bytes; the draft left none; no settings file was damaged in either. .claude/skills/lab/SKILL.md:93-94, review.md:21, .gitignore:10 and :24, and packages-5 in research/l5/packages.md were read.
- **End:** Fix in the draft: Decision 1 states the verdict on a security hole too, with its evidence, and names what remains (a killed process; a refused removal, which now warns).

### D3 — Worth exploring

- **Where:** /Users/v/lab/app-template/packages/config/__tests__/writer/config-writer.test.ts (row 10; diff lines 737-761, 819-839)
- **What:** The property is titled "writes any value it accepts", but its generator is a hand-made list of pieces that never asks the writer what it accepts.
- **Harm:** If the writer starts accepting a value it should refuse, the property stays green. I let the writer accept `$`: only the neighbouring example case failed. The title is also not strictly true: a lone surrogate (`a\uD800`) is accepted and both readers return U+FFFD.
- **Fix proposed:** Add the refused pieces (`$`, `"`, `\`, `\r`) and keep only values that ConfigWriter.ensureWritable passes, so the writer defines "accepted". Otherwise narrow the title to the listed pieces. I propose no code for the surrogate, as no real setting holds one.
- **Shown or claimed:** shown; Worth exploring
- **Refuter:** holds. The generator is a hand-made list, so the property never asks the writer what it accepts, and it stays green when the writer starts to accept `$`. The harm is small today, because the example cases beside it catch each refused kind. The title is not strictly true: a lone surrogate is accepted and reads back changed. The proposed fix works: with the four refused pieces added and a filter through `ConfigWriter.ensureWritable`, the property is green on the draft and red on that break. Shown by: With `$` removed from `unwritableValue`, only the example case for `$` failed (1 failed, 12 passed). With the fix in place, the draft gave 13 passed, and the same break failed both the property ('falsified after 14 run(s)') and the example. A probe that wrote 'a\uD800' got 'a' followed by U+FFFD from both Bun and Effect.
- **End:** Fix in the draft: the generator asks the writer what it accepts, or the case's title names the listed pieces; the `shaper` picks.

### D4 — Worth exploring

- **Where:** /Users/v/lab/app-template/packages/config/__tests__/writer/config-writer.test.ts:117
- **What:** The Shape keeps the old case "leaves no file behind when interrupted while it writes", which interrupts at `chmod`, after the write. It will sit beside the new case that does interrupt the write.
- **Harm:** Two titles claim the same moment and one is wrong. The report says this case misses the bug for exactly that reason.
- **Fix proposed:** Rename it: "leaves no file behind when interrupted after its write, before the rename".
- **Shown or claimed:** shown; Worth exploring
- **Refuter:** holds. The kept case holds `chmod`, which runs only after the file write has ended, so 'while it writes' names the wrong moment once a case beside it interrupts the write itself. Read loosely, 'it writes' can mean the whole `write` method, so the title is ambiguous rather than plainly false. Other interrupt cases in the codebase name the exact step held ('interrupted while its Run is stored'), which supports the rename. Shown by: packages/config/__tests__/writer/config-writer.test.ts:117-141 on HEAD: the double overrides `chmod` alone. packages-1 of the report says the present test 'interrupts at the chmod, after the write, and misses this'. Neighbouring titles: ask-message.use-case.test.ts:254 and :469, retry-message.use-case.test.ts:196.
- **End:** Fix in the draft: the old case is renamed for where it interrupts.

### D5 — Worth exploring

- **Where:** /Users/v/lab/app-template/packages/config/config-fields.ts:36-57 (row 8)
- **What:** One marker on the class replaces the comment beside `encode`'s cast and says the casts only restore keys. They also assert values: `build` casts through `unknown` to `Config<F[K]['Type']>`, and `encode` goes from `Record<string, unknown>` to `ConfigEntriesOf<F>`. The old line "the values keep their encoded types" is lost.
- **Harm:** Someone removing the workaround once Record keeps its keys would find the casts still needed. Nothing beside `encode` says that its value types are asserted.
- **Fix proposed:** Put the marker on each cast with what that cast asserts, and keep the sentence on values at `encode`.
- **Shown or claimed:** shown; Worth exploring
- **Refuter:** holds in part. This is the same defect as R4. The class note gives a condition under which the casts at `buildKeys` and `encode` would still be needed, and `encode` loses its sentence on the values. For `build` the claim is not shown: with the keys kept, tsc accepts the result without the cast, although the value types are asserted there in meaning. Treat it with R4 as one fix: the marker at each cast, with what that cast asserts. Shown by: The same type probes as for R4: `buildKeys` and `encode` refused with TS2322, `build` accepted. Draft diff of packages/config/config-fields.ts, where the comment at `encode` is removed.
- **End:** One edit with R4.

### D6 — Speculative

- **Where:** /Users/v/lab/app-template/packages/aws/queue/queues.ts:367 (row 4, layerSendFromBinding)
- **What:** One stated type is wider than its body. tsc infers `Exclude<Exclude<RQ, Scope>, SendMessage>`; the draft states `Exclude<RQ, Scope.Scope>`. Comparing the emitted declarations before and after, the other stated types match the inferred ones, apart from `readonly` on the `row` and `set` of makeInsert and makeUpdate.
- **Harm:** None today, as no caller's `declare` needs SendMessage. One that did would be asked for a service this method already provides. In general, a stated type makes tsc refuse a new error or a new requirement on the line itself, but it stays silent when the body stops needing something.
- **Fix proposed:** `Exclude<RQ, Scope.Scope | SendMessage>`
- **Shown or claimed:** shown; Speculative
- **Refuter:** holds in part. The stated type is wider than the body: a `declare` that needs `SendMessage` is asked for it under the draft and not under the inferred type. No caller in the repository is affected. The proposed fix does not compile: `Exclude<RQ, Scope.Scope | SendMessage>` is refused, because tsc does not equate it with the nested form while `RQ` is open. The form that works is `Exclude<Exclude<RQ, Scope.Scope>, SendMessage>`. Shown by: A type probe with a `declare` requiring `SendMessage`: the draft reports a remaining requirement, and the inferred type reports none. The proposed type gave TS2375 at queues.ts:378. The nested form gave no error in `tsc -b` over the whole repository.
- **End:** Fix in the draft with the form the refuter saw compile, `Exclude<Exclude<RQ, Scope.Scope>, SendMessage>`; the proposed one is refused by the type check.

### D7 — Speculative

- **Where:** /Users/v/lab/app-template/packages/aws/s3/s3.client.ts:54-74,262,271 (row 5)
- **What:** The reader loses nothing. Today `Effect.fromNullishOr` fails with an empty NoSuchElementError; the draft's says "Effect.fromOption: Option.none". Neither names the content type or the object's key.
- **Harm:** An object stored without a content type ends in a defect that does not say which object. This gap is older than the step.
- **Fix proposed:** Keep the row as drafted. A text naming the key, through `Effect.fromOption`'s second argument, is behaviour nobody asked for, so propose it for Later.
- **Shown or claimed:** shown; Speculative
- **Refuter:** holds. Neither text names the object or the missing content type, so an operator is no worse off, and the gap is older than the step. A text that names the key would be behaviour nobody asked for (behaviour-only-as-asked), so Later is the right place. The changed text still belongs in the record, as R5 says. Shown by: Read: internal/effect.ts:1120-1150 (`fromOption` takes an optional second argument for the failure) and the draft diff of s3.client.ts. The S3 client was not run.
- **End:** The row stays as drafted; a `Later` line for a text that names the object's key.

### D8 — No change

- **Where:** /Users/v/lab/app-template/packages/config/writer/config-writer.ts:81-86 (row 1)
- **What:** Checked, no change needed: shielding the write alone closes the leak. In 3,000 interrupts on real files there was no leftover, no damaged settings file and no false warning. An interrupt held at `chmod` or at `rename`, and a defect in the write, each still ended in the removal.
- **Harm:** A write that never returns would hold the interrupt, and a second Ctrl-C only interrupts again (NodeRuntime.ts:54-60). The path is always a new regular file, so this needs a hung disk, where the uninterruptible removal would probably block today too (claimed). The Warn is safe: with a real refused removal it held the path and no value.
- **Fix proposed:** None. Pick (a), the write alone, holds.
- **Shown or claimed:** shown; No change
- **Refuter:** holds. Shielding the write alone closes the leak. After the shielded write ends, a pending interrupt stops the pipe at the next step and `onError` removes the file. An interrupted `chmod` or `rename` still in flight left nothing behind in the runs either, and no false warning came. A second Ctrl-C only interrupts the same fiber again. The path cited is repos/effect/packages/platform/node-shared/src/NodeRuntime.ts, not platform/node. The remark on a hung disk stays unproven. Shown by: 4,500 interrupts of the draft's writer on real files (20 B, 5 kB, 200 kB): 0 leftovers, 0 damaged settings files, 0 warnings. Read: NodeFileSystem.ts `writeFile` (abort signal, no finalizer) and `onSigint` in node-shared's NodeRuntime.ts. I did not rerun the interrupts held at `chmod` or `rename`, nor a refused removal on a real disk.
- **End:** No change.

### D9 — No change

- **Where:** /Users/v/lab/app-template/packages/aws/queue/queues.ts:553-570 (row 4, fromConfig)
- **What:** Checked, no change needed: the comment is true. `Config.Literals` is `Config.schema(Schema.Literals(literals), name)` (repos/effect Config.ts:1149), and both the names and the lookup come from the same `handled` list. An unknown, padded or missing name still fails as a ConfigError listing the names.
- **Harm:** If it ever were false, the worker Lambda would die at init with "Effect.fromOption: Option.none" instead of a ConfigError holding only the name. Both are poor texts for a case that cannot come.
- **Fix proposed:** None
- **Shown or claimed:** shown; No change
- **Refuter:** holds. The comment is true. The literals and the lookup come from the same `handled` list, so the lookup cannot miss a name `Config.Literals` admitted. An unknown, a padded and a missing name each still fail with a `ConfigError` that lists the names. Shown by: A probe over the draft printed, for 'nope', ' pinged' and no value, `ConfigError(SchemaError(Expected "pinged" | "ponged" at ["Q"]))`. `Config.Literals` read as `schema(Schema.Literals(literals), name)` in repos/effect/packages/effect/src/Config.ts. The text of the impossible case is read from internal/effect.ts:1138.
- **End:** No change.

### D10 — No change

- **Where:** /Users/v/lab/app-template/packages/aws/queue/__tests__/queue-poll.test.ts:224 (rows 11, 13, 14)
- **What:** Checked, no change needed: the limits are written as literals (10 and 11, 12,499 and 12,500 ms, 900), not read from the constants, so a changed constant fails. The cases failed at 9 and 11 batches, at a 5,001 ms cap and at `hide(retried, 0)`. The 200 turns have room, as 20 already pass.
- **Harm:** None found. The queue fixture has two real users, and `git grep` finds no other Pinged queue. createQueue's optional Attributes leaves the call in apps/e2e as it is.
- **Fix proposed:** None
- **Shown or claimed:** shown; No change
- **Refuter:** holds. The three limits are literals in the cases, and each case fails when its limit moves. The 200 turns leave room. The fixture has two users, and no other `Pinged` queue exists outside `repos/`. `createQueue` without options builds the same request as before. Shown by: In the copy, `batchesInFlight` at 9 and at 11, the cap at 5,001 ms and `hide(retried, 0)` each gave 1 failed, 11 passed, the failure being the matching new case. With 20 turns in place of 200, 12 passed. `git grep` for `class (Pinged|Ponged)` finds only the two test files the fixture replaces, apart from repos/alchemy. No e2e was run.
- **End:** No change.

### D11 — No change

- **Where:** /Users/v/lab/app-template/docs/tickets/2026-12-22-1158_chat-domain-unions/research/l5/report.md:82-92 against the Shape's rows
- **What:** Scope checked: every finding the report lists for Unit 2 has a row, with the report's own exclusions kept (DbClient.create, three internal functions, the `orDie` in queue-poll.ts, the e2e entry's three names). I found no setting, retry, option or export outside test support that the report does not name.
- **Harm:** None
- **Fix proposed:** None
- **Shown or claimed:** shown; No change
- **Refuter:** holds. Every finding the report lists for Unit 2 (packages-1 to 5, 7 to 17, 19) has a row, with the report's exclusions kept: `DbClient.create`, the three internal functions, the `orDie` in queue-poll.ts and the entry's three names. The one addition the Shape calls new, `force: true`, is also in the report (packages-5). I found no added setting, retry or option outside test support. Shown by: Read: report.md section 2, Unit 2, and packages-1 to packages-23 in research/l5/packages.md, against the Shape's fifteen rows and the whole draft diff. In the copy the whole repository type-checks and the unit suite passes (558 passed).
- **End:** No change.

## What the refuter added

- `application/core/chat/__tests__/testing/chat-queue.test-fake.ts:27` (row 3): the double builds `QueueError` with `queue: 'refusing'`, which is no queue's name. The Run stored in chat's refused-send cases then says 'the queue refusing refused a message'. No chat case looks at the new sentence: ask-message.use-case.test.ts:176 and retry-message.use-case.test.ts:144 only check that the text includes 'SQS is unavailable'. The Shape's reason for the field is that a failed Run's text says which queue, and only `error.message` in message-queue.test.ts holds that. Form and small: use a real name from `chatQueues`, such as `UserMessageCreatedQueue.queueName`. Read, not run as a break.
  - **End:** Taken: the double names a real queue of the chat's list.
- Two proposed fixes do not type-check as written, so the shaper should not copy them: D6's `Exclude<RQ, Scope.Scope | SendMessage>` (TS2375 at queues.ts:378; the nested `Exclude<Exclude<RQ, Scope.Scope>, SendMessage>` compiles) and R2's first option for `DbTransaction.run` (three errors in db-transaction.ts, one of them in the real layer).
  - **End:** Taken into the ends of D6 and R2 above.
- R4 and D5 are one finding, and R8 and D1 touch the same doc and sentence of `QueueError`. Each pair should be settled by one edit.
  - **End:** Taken: one edit a pair.

## The tags of the `Assumed:` and `Decisions:` lines (Rules pass)

- **open** — Assumed 6: which `Pinged` the two queue tests share. Pick (a) `{ chatId, messageId }`: `test-support-lives-with-its-users` asks for one shared fixture but no line picks its fields. It needs taste only. (a) keeps the message-queue case that checks two ids in the log, so I see no reason against it.
- **open** — Assumed 8: how many runs the property makes. Pick (a) 25: `test-checks-a-requirement` asks for a property and names no count. It needs a cost choice: each run starts a Bun process.
- **decided** — Assumed 1: what the shield covers. Pick (a) the file write alone: `behaviour-only-as-asked`: 'a change adds only the behaviour its request names'. The pass's packages-1, in the unit the owner said ok to, names the write alone. `effect-write-to-its-follow-up-uninterruptible` does not ask for (b): its Subject is a flow that writes a status, and this is a file.
- **decided** — Assumed 2: how a failed cleanup speaks. Pick (a) `Warn`: `log-recover-annotate-apart`: a failure no one waits on ends by `Effect.ignore` 'with `{ log, message }`', and a dropped failure is logged at the outcome's level, with a text that names the work and its outcome. The approved finding packages-5 gives this level and text, and packages/aws/queue/queue-poll.ts:181 has the same form.
- **decided** — Assumed 3: what `QueueError` carries. Pick (a) the queue's name in a field and in its text: `error-carries-what-its-readers-read`: 'An operation that acts on no one record has no record key; its error's text names what failed', by a getter on `message`, with the client's error as `cause`. A fixed text would not say which queue failed.
- **decided** — Assumed 4: which of two bad keys `ensureWritable` names. Pick (a) the first as given: The owner's Intent, 'Preserve existing policies and behavior', and `behaviour-only-as-asked`. `Result.all` stops at the first failure in list order, so today's answer is kept.
- **decided** — Assumed 5: how the interrupt is shown. Pick (a) by call order over the library's no-op file system: `test-verdict-is-determined` refuses (b), which by the Shape passed two times in three on today's code. `test-checks-a-requirement` asks for an interrupt sent inside the shielded span while the test holds a call there, which (a) does. `double-is-the-plainest-for-its-job` puts the library's own test double first.
- **decided** — Assumed 7: how `createQueue` takes a visibility. Pick (a) an optional `Attributes`: `variation-is-a-value`: 'the variant is a value the method takes', never a name per variant. `test-support-lives-with-its-users` asks for one helper once two files need it. The parameter's spelling is R7.
- **decided** — Decision 1: no stored data is lost today, so no never-deferred kind is met: A statement of fact, not a choice. The target is replaced only by the rename at packages/config/writer/config-writer.ts:80-86. I did not rerun the 1,700 interrupts, so the counts stay the shaper's claim.
- **decided** — Decision 2: behaviour that changes, the report's three: Report section 2, Unit 2, 'Behaviour', names the same three (no leftover file, one warning, one sentence in a stored text not served), in the unit the owner said ok to. `log-recover-annotate-apart` and `error-carries-what-its-readers-read` ask for the last two. The table leaves out the S3 defect's text (R5).
- **decided** — Decision 3: packages-3 ends as a doc line of `DbTransaction.run`: `error-channel-holds-what-callers-settle` settles it the other way: 'the declared error type is exactly the typed failures the body raises'. So the pick is also a finding (R2). The report the owner said ok to lists 'packages-3 (as a doc line)', but that is no instruction naming the line it bends, which `two-rules-pull-apart` asks for.
- **decided** — Decision 4: `first of its kind` rows none; rules departed from none: The first half holds for what I checked: `FileSystem.layerNoop` (scripts/__tests__/testing/cli.test-layer.ts:7) and `Effect.fn.Return` (packages/db/db-migrate.ts:16) have neighbours. The second half is wrong. The Shape departs, unlisted, from `error-channel-holds-what-callers-settle` (R2), `effect-test-comparators` and `assertion-sees-what-it-claims` (R1), `callback-is-a-lambda` (R3), `comment-says-why` (R4, R8), `one-change-per-commit` (R6), `parameters-readable-at-the-call` (R7) and the refactor line of the root CLAUDE.md (R5).

## Not judged

- No file of the range was left unread: all 20 were judged as the diff leaves them on HEAD.
- Inconclusive, backend-behaviour-proven-on-the-backend: packages/aws/queue/__e2e__/queue-poll.e2e.ts, packages/aws/s3/__e2e__/s3.client.e2e.ts and packages/aws/__tests__/testing/e2e/queue.test-util.ts were read only. The limits forbid the e2e run, so `createQueue` with `VisibilityTimeout: '0'` on floci is unproven.
- Inconclusive, the fit over L4's and L6's stack: I applied the diff on HEAD alone, where 80 unit cases of packages/ passed and `tsc -b packages` printed no error. The shaper's 86 cases and whole-repository type check are not rerun.
- Not rerun: that each of the four commits is green alone, the reds in the Examples table, the 1,700 and 1,500 interrupt runs, and the stand-in runs of `consume` and S3.
- Rules files with no finding (none), read whole: arguments, business-rules, choices, deliveries, deployed-names, flows, imports, module-edges, module-flows, modules, names, records, services, simplicity, steps, units, words, writes, effect/errors, effect/layers, effect/modules, effect/schemas, typescript, data/models, data/repositories, data/tables, deploy, tests/backend, tests/cases, tests/doubles, tests/source, always.md, agents.md, pull-requests.md, packages/CLAUDE.md, application/CLAUDE.md and chat's CLAUDE.md. Files with findings: principles/failures and rules-for-rules (R2), comments (R4, R8), principles/functions (R7), effect/functions (R3), tests/effect and tests/verdicts (R1), commit-scope (R6), commits and the root CLAUDE.md (R5).
- Library facts checked at the pin and found as the Shape cites them: the Node write's abort signal, `force`, `Result.all`, `Effect.fromResult`, `Effect.ignore`'s options and `consumeQueueMessages`. `Config.Literals`' own source was not opened.
- The e2e files (queue-poll.e2e.ts, s3.client.e2e.ts, queue.test-util.ts) were read and type-checked only. Nothing was run against floci, so createQueue with VisibilityTimeout '0' is unproven.
- HandledQueue.consume in a real Lambda: only its emitted type was compared, before and after.
- DbTransaction.run's new doc sentence (row 9) against Postgres: not run.
- The fit over L4's v5 and L6: I applied the diff on HEAD alone, where `tsc -b` printed no error and the unit suite passed (558 cases). The Shape's counts (86 in packages, 553 in all) come from its own stack.
- The interrupt probes ran on macOS under Bun only, not on Linux.
- packages/schema/__tests__/schema-field.test.ts and schema-row-codec.test.ts: read, and they pass, but I did not try to break them.
- Rule wording and form, which the Rules pass owns.
