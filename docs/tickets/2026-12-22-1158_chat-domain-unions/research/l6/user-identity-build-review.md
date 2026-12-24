# The review of L6’s build (`L6.4`, `L6.5`)

The whole result of the workflow `review-l6-build`, run on 2026-12-25 over `git diff 6c525d60c2 e3b67266bc` (two commits, 35 files, +753 −594): five agents on `opus high` (`reviewer` for Intent, Hunt, Rules and the second reader; a `general-purpose` agent running the `code-review` skill at `high` as the outside read, given neither the plan nor what is decided), 711,294 tokens, 152 tool calls, about 11 minutes. Design did not run: the built tree is the tree the reviewed plan’s diffs give. Home and temp paths are replaced by placeholders. What the main session decided on each finding is in `lab.md`, L6’s Notes.

## Summary

14 findings from 4 of 4 reviewers; 0 of kind security; 7 read by a second reader: 7 confirmed, 0 refuted, 0 unsettled

## The findings about behaviour, each confirmed by the second reader

- I1 [intent] intent one-change-per-commit (strict) docs/knowledge/database.md:46 — L6.4 makes this line false and neither commit corrects it: "a value no model holds, such as the hash its service computes, has the check alone". UserSecretHash (application/generic/user/domain/user/user.model.ts:12) now declares the same pattern in user's domain, and L6.4's own Decision calls the table's pattern a second statement of it. L6.4 corrected the same fact in roadmap.md; L6.5 rewrote other parts of database.md and left this one. A reader who changes the hash's form from this page changes the check alone. — shown — second reader: confirmed: The hash's form is declared twice since L6.4, in the table and in user's domain, so "has the check alone" is false for the only example the line gives. The fix holds: drop the clause, or say that user's domain declares the hash's form again as UserSecretHash, though no Model.Class holds it. The harm is a doc only: a reader who changes one pattern may miss the other. — fix: Say that user's domain declares the hash's form again as UserSecretHash, and drop the "check alone" example or give one that is true.
- I2 [intent] intent one-change-per-commit (strict) docs/knowledge/architecture.md:92 — L6.5 makes this row false: a module's index.ts may take "only a file of services/facade/, or in chat's layout its use cases, ...", while application/generic/user/index.ts:2 now exports #user/use-cases/register-user.use-case and user is not in chat's layout (lines 31-33 of the same page, edited by the commit, say it keeps an older cut). The rules diff that waits for the owner corrects the twin line of application/CLAUDE.md; no diff corrects this one. — shown — second reader: confirmed: The row forbids an export the settled Shape makes on purpose, so the page is wrong, not the code. The proposed wording holds: "only a file of `services/facade/`, in `user` its use cases too, or in chat's layout its use cases, ...". — fix: Write "only a file of services/facade/, in user its use cases too, or in chat's layout its use cases, ...".
- I3 [intent] intent one-change-per-commit (strict) docs/knowledge/glossary.md:259 — L6.5 changed the Record entry to say that a row or an object in the bucket is "read and written as its model". The bucket's object is read and written as FileEntity, and the Entity entry the same commit rewrote (lines 276-279) says no module holds its model yet, so the two entries contradict each other. — shown — second reader: confirmed: A bucket object is read and written as FileEntity, so the Record entry is wrong for that half and contradicts the Entity entry. The fix holds: "read and written as its model, the bucket's as its entity". A reading cost only. — fix: Write "read and written as its model, the bucket's as its entity".
- H1 [hunt] behaviour docs/knowledge/database.md:129 — The doc says a column the model lacks fails typecheck at Drizzle's `values`, but for one with a default in the database. A nullable column with no default compiles too: add `locale: text()` to `users` and forget it in `User` -> no type error, null stored for every new user, and the column dropped by every read. At 6c525d60c2 the same edit was three type errors. The body of L6.5 also names only the default. — shown — second reader: confirmed: A nullable column with no default compiles and is stored as null, so the exception at database.md:129-130 is too narrow. The Shape's own cost line says "a not-null column"; the doc dropped that word. The fix holds: "but for one that is nullable or has a default in the database". The body of L6.5 is incomplete rather than false (it names only the default), so a word in the PR's description is enough. No column today is affected. — fix: Write "but for one that is nullable or has a default in the database", and correct the commit body's claim in the next text the trunk keeps.
- H2 [hunt] test application/generic/user/data/user.repository.ts:62 — `insertCredential` is documented to return nothing so that no span keeps the hash, but neither its type `Effect.Effect<void>` nor any case holds that. Replace `Effect.asVoid` by `Effect.as(credential)` -> every check I ran stays green while the span's success exit would hold a new user's hash on every first visit. The code is right today; only the protection is missing. Low severity, as the plan's review records that no exporter sends a successful exit. — shown — second reader: confirmed: The code at HEAD is right, and nothing but a comment holds that `insertCredential` answers nothing: `Effect<void>` accepts the credential. The decision that it answers nothing is settled; the missing case is not, so this is no repeat of a decided item. The fix holds and costs one assertion in an existing case. Low severity. — fix: In the existing case "stores the credential with its user" (application/generic/user/__e2e__/data/user.repository.e2e.ts:92), keep what `insertCredential` answers and assert it is `undefined`.
- R5 [rules] test test-checks-a-requirement (strict) kernel/data/__e2e__/user/user.table.e2e.ts:34 — credentials_hash_check bounds the hash at 64 digits, and the suite refuses only 64 upper-case letters: a table pattern of /^[0-9a-f]+$/ with its migration would keep every case green while the table takes a 63-digit or 65-digit hash. The domain's test holds those edges for its own separate pattern only. — claimed — second reader: confirmed: No case holds the table check's length, so the check could lose its bound unseen. The gap is older than the step: the case moved from user.repository.e2e.ts with the same `'A'.repeat(64)`, but L6.4 writes it anew in this file. The fix holds. The app itself cannot write such a hash, as UserSecretHash refuses it; the check guards a row written past the app. — fix: Make the refusal an it.effect.each over a digit fewer, a digit more and an upper-case digit, as kernel/data/__e2e__/chat/chat.entity.e2e.ts:39 does for a title.
- R7 [rules] test effect-double-is-a-layer (form) application/generic/user/__tests__/services/facade/user-reader.service.test.ts:11 — The new test records its reads by pushing into a plain array, as does identity-authenticator.service.test.ts:59 beside a recorder that keeps a Ref (:31). Chat's and usage's tests keep a Ref (run-limiter.test.ts:149, user-llm-usage-meter.service.test.ts:219). L6.5 lists both places as open work in roadmap.md:819-824 instead of writing them in the rule's form. — shown — second reader: confirmed: A form break, with no wrong behaviour: both doubles are a `Layer.mock`, only the record is an array. The old tests of both modules pushed into arrays too, and L6.5 listed the two places as open work, but nothing under "Already decided" settles them. The fix holds, and the roadmap item's whole clause from "elsewhere a read's `where` is pushed" can then go: its third place, user-chat-controller.test.ts, already keeps a `Ref`. — fix: Use Ref.makeUnsafe<ReadonlyArray<...>>([]) with Ref.update in both cases, and drop the two paths from that roadmap item.

## The other findings

- I4 [intent] message claim-only-what-was-seen (strict) docs/knowledge/roadmap.md:739 — L6.4's message says "Two comments and one roadmap item follow", but the commit changes two roadmap items: it shortens the UserSecret item and deletes the L12 item on a case with no blank line (user.repository.e2e.ts:92-102). An open item leaves the list with no message saying why. The deletion itself is right, as the case it cites went with the commit, and the plan's Commits table names both. — shown — fix: State the second roadmap item (L12's, ended as its case moved) in the PR's description.
- R1 [rules] rule one-change-per-commit (strict) docs/knowledge/database.md:45 — "a value no model holds, such as the hash its service computes, has the check alone" is false since L6.4: user's domain declares UserSecretHash with the same pattern (application/generic/user/domain/user/user.model.ts:12). Neither commit updated the sentence, though L6.5 edits this file. — shown — fix: Say that user's domain declares the hash's form on its side too (UserSecretHash), and drop the "check alone" clause or give it an example that is still true.
- R2 [rules] rule one-change-per-commit (strict) docs/knowledge/testing.md:40 — "no use case has an integration test yet" is false since L6.5 added application/generic/user/__e2e__/use-cases/register-user.use-case.e2e.ts (a rollback and a race); the seam table's integration row above it still reads "a service's writes" alone. L6.5 updated tooling.md:107 for the same fact and did not touch testing.md. — shown — fix: Say the chat's cases are system tests and the registration's are integration tests, and make the table's row "a service's or a use case's writes".
- R3 [rules] rule one-change-per-commit (strict) docs/knowledge/tooling.md:107 — The edited flow row says the suite holds a race or a rollback "that no request of the api reaches", but the only __e2e__/use-cases/ file holds the registration's rollback, which apps/e2e/api/identity.e2e.ts reaches through the api. Which case stays is T3 of Later; only the sentence is raised. — shown — fix: Drop "that no request of the api reaches" for use cases, or settle the sentence together with T3.
- R4 [rules] rule one-change-per-commit (strict) docs/knowledge/glossary.md:259 — L6.5 changed Record to "read and written as its model" for both a table's row and an object in the bucket, but the bucket's object is read and written as FileEntity, as the Entity entry rewritten by the same commit says ("no module holds its model yet"). — shown — fix: Write "read and written as its model, the bucket's as its entity".
- R6 [rules] rule effect-function-form (form) application/generic/user/data/user.repository.ts:61 — L6.5 moved insertCredential's DbQuery.orDie from Effect.fn's further arguments into a .pipe inside the lambda, with Effect.asVoid. Neighbours take the rule's side: chat.repository.ts:122-131, run.repository.ts:103-112, llm-price.repository.ts:118-122. — shown — fix: Effect.fn('UserRepository.insertCredential')((credential) => db.insert(credentials).values(credential), DbQuery.orDie, Effect.asVoid)
- R8 [rules] message claim-only-what-was-seen (strict) docs/knowledge/roadmap.md:1114 — L6.4's message says one roadmap item follows, but its diff changes two: it rewrites the UserSecret item and deletes L12's open item on a case with no blank line, which the message does not mention. — shown — fix: Leave the commit; name the closed L12 item, and why it closed, in the next text the trunk keeps (the PR's description).

## How each verdict was reached

- **I1: confirmed.** Read whole at HEAD. docs/knowledge/database.md:41-47: "A model that holds the value declares it again on its side ... a value no model holds, / such as the hash its service computes, has the check alone." application/generic/user/domain/user/user.model.ts:12-14: `UserSecretHash = Schema.String.check(Schema.isPattern(/^[0-9a-f]{64}$/))`, the same pattern as kernel/data/user/user.table.ts:11. The message of L6.4 (c55b9a50ca) says "the table's pattern stays a second statement of it". `git diff -U0 6c525d60c2 e3b67266bc -- docs/knowledge/database.md` has no hunk on lines 41-47. `git grep -n 'check alone\|no model holds' -- docs application kernel ':!docs/tickets'` finds this place alone. Nothing under "Already decided" covers it: item 2 decides that two patterns stand, which is what makes the line false.
- **I2: confirmed.** Read at HEAD. docs/knowledge/architecture.md:92, on a module's index.ts: "of its module only a file of `services/facade/`, or in chat's layout its use cases, controllers, settings and its assistant". application/generic/user/index.ts:2: `export { RegisterUserUseCase } from '#user/use-cases/register-user.use-case'`. architecture.md:31-33, edited by L6.5, says user keeps "an older cut", so the clause on chat's layout does not cover it. No hunk of the range's diff of architecture.md touches line 92. user-identity-rules-v7.diff edits only application/CLAUDE.md and kernel/CLAUDE.md; it corrects the twin there ("user also `use-cases/`, which that `index.ts` exports too"). A grep of user-identity-docs-v7.diff for `only a file of` and `facade` finds only test paths.
- **I3: confirmed.** Read at HEAD. docs/knowledge/glossary.md, Record: "a row of its table, or an object in the bucket with its metadata, read and written as its model". Entity, in the same file: "The bucket's record as `FileRepository` reads and writes it, in the data layer's own types (`FileEntity`, with its `Where`), as no module holds its model yet." The code sides with the second: kernel/data/file/file.repository.ts:47-54 takes `FileEntityInsert` and answers `FileEntity`. The range changed the Record line from "as its entity" to "as its model" and rewrote the Entity entry, both in L6.5.
- **H1: confirmed.** Run in temp copies of both commits, with `locale: text()` added to `users` in kernel/data/user/user.table.ts. At e3b67266bc, `effect-tsgo -b` exits 0. At 6c525d60c2 it gives three errors: TS2741 at user.repository.e2e.ts(13,43) and user-store.service.ts(45,27), TS2322 at user-store.service.test.ts(33,13). At HEAD with `text().notNull()` it is refused at user.repository.ts(57,56), TS2769. On my own Postgres 18, with `"locale" text` added to the migration, a probe case that inserts `ada` through UserRepository and asserts the stored `locale` is `[null]` passed. The same nullable column added to `chats` also gives no type error at HEAD.
- **H2: confirmed.** Run in a temp copy with `Effect.asVoid` replaced by `Effect.as(credential)` at user.repository.ts:62: `effect-tsgo -b` exit 0, `bun lint` on the file reports no problems, 14 of 14 integration cases on my Postgres 18 and 14 of 14 unit cases of application/generic pass. With the proposed fix (keep the answer in the case "stores the credential with its user" and `assert.isUndefined` it), that mutant fails that case ("expected { ...(3) } to equal undefined", 1 failed, 13 passed), and the HEAD body passes 14 of 14; the edited test type-checks and lints. That the span then holds the hash I did not run: it is the control the plan reports.
- **R5: confirmed.** Run in a temp copy on my Postgres 18 with the pattern loosened to `/^[0-9a-f]+$/` in user.table.ts and in the migration: `effect-tsgo -b` exit 0, 14 of 14 integration cases and 24 of 24 unit cases of application/generic and kernel/data pass. A probe that inserts hashes of 63 and of 65 digits then stores both. With the fix (an `it.effect.each` over a digit fewer, a digit more and an upper-case digit), the mutant fails the first two (2 failed, 14 passed) and the HEAD table passes 16 of 16; the edited file type-checks, lints and is formatted. Rule read whole, .claude/rules/tests/cases.md:43-45: a constraint's "edges take their cases here as any rule's do (a check over a limit: the last value accepted and the first refused)", and its Tier is strict for a limit at both edges.
- **R7: confirmed.** Read whole: .claude/rules/tests/effect.md, `effect-double-is-a-layer`, whose form clause asks for "a recorder that keeps its calls in a `Ref`" and whose Purpose says "every recorder takes one form, read with `yield*`". `git grep -n 'push(' HEAD -- 'application/*test*'` finds two doubles that record this way, user-reader.service.test.ts:24 and identity-authenticator.service.test.ts:71 (the other three pushes, in reply-to-message.use-case.test.ts, are the case's own counts, no double). Both lines are added by L6.5. In the same modules, register-user.use-case.test.ts:18 and identity-authenticator.service.test.ts:32 keep a `Ref`, so no two neighbours agree against the clause. Run in a temp copy with both cases rewritten over `Ref.makeUnsafe` and `Ref.update`: `effect-tsgo -b` exit 0, no lint problem, formatted, 14 of 14 unit cases pass.

## Not judged, as each pass says

- intent not judged: the integration cases and `make check` were not run (their files were read whole); the prose of `docs/knowledge/` outside the range's hunks, but for the lines on use cases, entities, hashes, Stores and identity found by search.
- hunt not judged: the wording of `README.md`, `docs/knowledge/architecture.md`, `glossary.md`, `roadmap.md` and `tooling.md` (their diff read for false statements about behaviour, not checked line by line); the rules, the intent and the design, which are other passes; `apps/e2e`, not run, as it needs the emulator.
- outside not judged: Everything: the whole range 6c525d60c2..e3b67266bc (35 files). The code-review skill ended twice without a report, so what it read is unknown and nothing in the range counts as judged by this pass.

## Report: intent

### Intent pass (I) on the build of L6: `6c525d60c2..e3b67266bc`

**The code does what the Shape and the owner's parts ask, and no more. I found no behaviour change beyond the two trace items, and nothing about the secret or its hash.** Four findings: three doc lines the commits make false and leave, and one wrong count in a message. None touches the code.

### Findings

- `docs/knowledge/database.md:46` — `one-change-per-commit` (strict: whole) — "a value no model holds, such as the hash its service computes, has the check alone" is false since `L6.4`. `UserSecretHash` (`application/generic/user/domain/user/user.model.ts:12`) declares the same pattern in user's domain, and `L6.4`'s own `Decision:` calls the table's pattern "a second statement of it". `L6.4` corrected the same fact in `roadmap.md` ("a credential's hash keeps its format in Postgres alone"). `L6.5` rewrote other parts of `database.md` and left this line. A reader who changes the hash's form from this page changes the check alone. — shown: `grep -n 'value no model holds' -A2 docs/knowledge/database.md` → lines 46-47 — fix: say that user's domain declares the hash's form again as `UserSecretHash`, and drop the "check alone" example or give one that is true.
- `docs/knowledge/architecture.md:92` — `one-change-per-commit` (strict: whole) — the table of allowed imports lets a module's `index.ts` take "only a file of `services/facade/`, or in chat's layout its use cases, …". Since `L6.5`, `application/generic/user/index.ts:2` exports `#user/use-cases/register-user.use-case`, and user is not in chat's layout: `:31-33` of the same page, edited by this commit, says it keeps an older cut. The undelivered rules diff corrects the twin line of `application/CLAUDE.md`, but no diff corrects this one. By this table the built entry is refused. — shown: `git show e3b67266bc:application/generic/user/index.ts` — fix: "only a file of `services/facade/`, in user its use cases too, or in chat's layout …".
- `docs/knowledge/glossary.md:259` — `one-change-per-commit` (strict: whole; small) — `L6.5` changed Record to "a row of its table, or an object in the bucket with its metadata, read and written as its model". The bucket's object is read and written as `FileEntity`, and the Entity entry the same commit rewrote (`:276-279`) says "no module holds its model yet". The two entries contradict each other. — shown: `sed -n 256,284p docs/knowledge/glossary.md` — fix: "read and written as its model, the bucket's as its entity".
- `docs/knowledge/roadmap.md:739` — `claim-only-what-was-seen` (strict) — `L6.4`'s message says "Two comments and one roadmap item follow". The commit changes two roadmap items: it shortens the `UserSecret` item and deletes the L12 item on a case with no blank line (`user.repository.e2e.ts:92-102`). So an open item leaves the list with no message saying why. The plan's Commits table names both. The deletion itself is right, as the case it cites went with this commit. — shown: `git show c55b9a50ca -- docs/knowledge/roadmap.md | grep -c '^@@'` → `2` — fix: state the second item in the PR's description.

### The 10 Units: each as its row says

| Row | Seen in the tree |
|---|---|
| 1 | `UserSecretHash` and `UserCredential` in `user.model.ts`, as in Signatures |
| 2 | both cases of the check in `user.table.e2e.ts`, under `credentials` |
| 3 | `insert` with its two overloads, `insertCredential` answering `void`, `getOne`; the three types as written |
| 4 | the entity and the Store are gone |
| 5, 6 | bodies and signatures as drawn; `transaction.run` is the last argument |
| 7 | the three calls changed as drawn; the layer provides both units |
| 8 | `Keyed`, `FilterOf` and `makeInsert` gone. At the parent, `UserEntityWhere` and `UserStore.create` were the only production callers |
| 9 | the fixture is new, both test layers and the `#testing/identity/*` alias are gone |
| 10 | the six test files are there |

The entries match too. `user/index.ts` publishes `UserReader` and `RegisterUserUseCase`; `user/domain` gains `UserCredential` and `UserSecretHash`. Of the names that left, only identity's service and its tests read any: `git grep` finds no reader in `apps/`, `shared/` or another module.

### Examples: each has its case

- `UserSecretHash`: `user.model.test.ts`, one accepted text and the four refusals (63, 65, upper case, `g`).
- `authenticate` (2), `recognise` (known, unknown, unknown twice, a read that dies): the six cases of identity's test.
- `register`: two unit cases (id, time, order, answer; two ids) and two on Postgres (a taken credential, two at once).
- `insert`: a list with a taken id, and an empty list. The empty-list case reads only the answer, not the table, as usage's twin does; no finding.
- `insertCredential` (3) and `getOne` (2, the message included): `user.repository.e2e.ts`.

### What a user or an operator sees

- **Both stated items hold.** The span names change as listed. On an unknown secret `UserReader.read` and `UserRepository.getOne` end failed. "Every first visit" is right: `IdentityHandler.recognise` hands the missing cookie's empty secret to `recognise`, which looks it up.
- **I looked for anything else and found nothing.** `apps/`, `shared/` and the migrations are not in the range. So the 201, the 401, the cookie's attributes and the wire are as they were. The relational read takes the same filter object, `{ credentials: { hash, kind } }`, which `Where.encode` passes as is. The two inserts are the same statements in the same transaction, and the id and time are still generated inside it.
- **One edge the message does not list, no finding:** a stored user row that does not decode would now end `UserRepository.getOne` failed, where `selectOne` ended well. The defect is the same.
- **The cost of a digest in the wrong form** (a defect in place of an unknown identity) is stated in `L6.4`, and `Digest` cannot give one.

### Cases removed or edited

Every row of the plan's table is in the message of its commit, under the case's real name, and each named case exists and holds the claim.

- **The row "none"** ("selects none for an id with another user's credential") is right. The claim was that two keys of one where hold together. `UserWhere` has the one key `credentials`, so there is no such call left to prove. The behaviour is dropped by the change, which `removed-case-leaves-its-claim-proven` allows.
- **`makeInsert`'s two cases:** the minted half and the refusal with its text are held by `generateMinted`'s and `encodeInsert`'s cases.
- **Not listed, no finding:** identity's "reads the user by the hex SHA-256 …" now asserts the credential, not the where. `UserReader.read`'s case holds the where.

### Statements and guards deleted

None lost. The one transaction is in `RegisterUserUseCase.register`. The not-found and the decode are in `UserRepository.getOne`. The table's check is unchanged. The type check that refused a column missing from the full row is now Drizzle's `values`, less a column with a default, as the message and `database.md:127` say.

### The two messages

- **Counts are consistent with the diffs.** Unit: `L6.5` adds 5 cases and removes 5, so 562 at both commits. Integration: `L6.4` moves 2 (158), `L6.5` adds 11 and removes 5 (164). I did not rerun either total; the 50 unit cases of the two modules, `packages/schema`, `packages/db` and `kernel/data` passed here.
- **The three `Decision:` paragraphs the plan lists for `L6.5` are there**, each with the line it bends, the cost and the rejected option.
- **Format:** body lines are at most 72 characters, and subjects, `Refs:` and the reading order are in place.
- **The glossary's "the module that signs in"** (corrected in `L6.5`): no finding. The line was false before `L6.4`, so that commit did not make it so. `database.md:46` is the line `L6.4` did make false.

### A note on the plan's visible check

Its `git grep -nE '…|\bKeyed\b|…'` cannot find `Keyed` on this machine: run at the parent commit, over `packages/db`, `git grep -nE '\bKeyed\b'` prints nothing though the type is declared there. `git grep -nw Keyed` works, and at HEAD it finds only the known `application/CLAUDE.md:109`. The result stands; the command does not prove it.

Commands run in the tree were `git` reads and one unit run. I started no container and made no copy. "Seen failing first", the wrong bodies and the tracer probe of the messages are the build's claims, not rerun.

Not judged: the integration cases and `make check` were not run (their files were read whole); the prose of `docs/knowledge/` outside the range's hunks, but for the lines on use cases, entities, hashes, Stores and identity found by search.

## Report: hunt

### Hunt over `6c525d60c2..e3b67266bc` (L6 build: `user`, `identity`)

**Verdict.** I found no way for one browser to be taken for another, and no new place where the secret or its hash shows. Two small findings: one false sentence in the docs, and one stated promise that neither a type nor a test holds.

Everything ran in `git archive` copies of both commits, on a Postgres 18 container of my own. The container and both copies are removed, and the tree is untouched.

### Findings

- H1 `docs/knowledge/database.md:129` — bug (a false statement about a silent loss). The line says a column the model lacks "fails typecheck at Drizzle's `values`, but for one with a default in the database". A nullable column with no default compiles too. — add `locale: text()` to `users` and forget it in `User` → no type error, every new user is stored with null, and every read drops the column; at `6c525d60c2` the same edit was three type errors, one in `user-store.service.ts:45` — shown: `effect-tsgo -b` over both copies with that one column added — name both cases: "but for one that is nullable or has a default in the database". The body of `L6.5` names only the default as well, so the correction belongs in the next text the trunk keeps (`claim-only-what-was-seen`). `lab.md:2005` says "a not-null column", which is right.

- H2 `application/generic/user/data/user.repository.ts:62` — bug (a guard that lets its own break pass). `insertCredential` is documented to return nothing, so that no span keeps the hash. Its type `Effect.Effect<void>` does not hold that, and no case reads what it returns. — replace `Effect.asVoid` by `Effect.as(credential)` → typecheck and lint pass, 14 unit and 11 integration cases of `generic/` stay green, and the span's success exit holds a new user's hash on every first visit (the hash in the exit was seen by the plan's own control run in `v7-runs/secret-and-hash-in-traces.txt`, not by mine). The code is right today; only the protection is missing. — shown: that mutation, run — in the existing case "stores the credential with its user" (`application/generic/user/__e2e__/data/user.repository.e2e.ts:92`), keep the answer and assert it is `undefined`. Low severity: the plan's review records that no exporter sends a successful exit.

### What I ran, and what held

**The api over the real `IdentityAuthenticator`, Postgres and raw sockets, old code against new.** The two outputs are byte for byte the same (`diff`: SAME).

| Cookie or state | GET /identity | POST /identity |
|---|---|---|
| none, empty, 6000 characters, UTF-8 non-ASCII, raw latin-1 bytes, `a%00b`, a broken percent escape, an SQL quote | 401, no cookie | 201, a fresh 43-character cookie, one user and one credential more; the sent value is never echoed |
| a raw NUL byte | 400 from the server, before the code | the same, no row |
| the read of the user dies | 500, no cookie | 500, no cookie, **no user registered** |
| the credential's insert dies | not run | 500, no cookie, no user left behind |

- Two browsers each get their own user back.
- A secret with a character added, in upper case, padded with `=`, or cut by one is 401.
- The secret inside double quotes is accepted, by cookie parsing, in the old code too.

**The SQL of `UserRepository.getOne`** binds both keys to one credential row and joins that row to the user:

```sql
select … from "users" as "d0" where exists (select * from "credentials" as "f0"
  where (("d0"."id" = "f0"."user_id") and ((("f0"."hash" = $1) and ("f0"."kind" = $2))))) limit $3
```

- Two hashes that share a prefix, held by two users, each find their own user; the bare prefix finds none. A user with two credential rows is found by either, and only by those.
- An `undefined` hash makes Drizzle throw. `{}` and `{ credentials: {} }` build an unfiltered read, but `UserWhere` requires `hash` and `kind`, so no typed caller can write them.
- `UserSecretHash.make` refuses an upper-case hash.

**`RegisterUserUseCase.register`:**

- Interrupted between the two writes: 0 users, 0 credentials.
- Four at once with four credentials: four users. Four at once with one credential: one success, three die, one user stored.
- Inside an outer transaction that fails: nothing stays.
- `recognise` whose fresh secret a rival already holds: dies, and the rival's user is not returned.
- `insert` of a list with a repeated id: dies, and none of the list is stored.

**Leaks.** With a recording tracer and logger at every level, on a known secret and on a read that dies: the secret is in no span, log or cause. The hash is only in the `Debug` `sql` lines, as already decided.

**Wrong bodies I tried.** These fail a case: `getOne` without the hash, `register` without its transaction, `recognise` answering a secret other than the stored one. Dropping `kind` from the filter stays green, but `secret` is the only kind, so no input shows it. Annotating a span with the hash also stays green; I raise no finding, as no test can list every such line.

**Errors absorbed.** The two `catchTag`s of the authenticator each take one named failure: `UserNotFoundError` becomes `IdentityUnknownError`, and that becomes a registration. A defect passes both. The second does not cover the registration itself.

**Removals.** `git grep` finds no caller of `Keyed`, `FilterOf`, `makeInsert`, `UserStore` or `UserEntity` in code, only the `application/CLAUDE.md` lines already known. `Where.encode` changed in its comments alone. The typecheck of the copy is clean; 435 unit cases of `application`, `packages`, `kernel` and `apps/api` pass, as do 126 Postgres cases of chat, usage, user, `packages/db` and `kernel/data`.

Not judged: the wording of `README.md`, `docs/knowledge/architecture.md`, `glossary.md`, `roadmap.md` and `tooling.md` (their diff read for false statements about behaviour, not checked line by line); the rules, the intent and the design, which are other passes; `apps/e2e`, not run, as it needs the emulator.

## Report: rules

### Rules pass (R) over the build of L6, `6c525d60c2..e3b67266bc`

Eight findings, none of them a wrong behaviour of the code. Four are doc sentences the range made or left false, one is a missing edge on a strict test clause, two are form breaks in code the range writes, and one is a count in a commit message.

What I ran in the tree: `git` reads, `make review-rules PATHS=<the 35 files>` (43 rule files), and `bun --bun vitest run --project unit application/generic packages/schema packages/db kernel/data` (10 files, 50 cases passed). I ran no probe, container or integration test, so what Postgres does is read from the code only.

### Findings

- R1 `docs/knowledge/database.md:45` — `one-change-per-commit` ("its tests and docs with it") — strict — The sentence "a value no model holds, such as the hash its service computes, has the check alone" is false since L6.4: `application/generic/user/domain/user/user.model.ts:12` declares `UserSecretHash` with the same pattern. L6.4 removed the roadmap's line saying the hash's format is in Postgres alone, and left this one. L6.5 edits this file and also leaves it — shown: `git grep -n "has the check alone" -- docs/knowledge`, against `user.model.ts:12-15`. Fix: say that user's domain declares the hash's form on its side too (`UserSecretHash`), and drop the "check alone" clause or give it an example that is still true.
- R2 `docs/knowledge/testing.md:40` — `one-change-per-commit` — strict — "the cases that prove it today are system tests, as no use case has an integration test yet" is false since L6.5 added `application/generic/user/__e2e__/use-cases/register-user.use-case.e2e.ts` (a rollback and a race). L6.5 updated the same fact in `docs/knowledge/tooling.md:107` and did not touch `testing.md`. The seam table's integration row above it also still reads "a service's writes" alone — shown: `git grep -n "no use case has an integration" -- docs/knowledge`; `git diff --name-only 6c525d60c2 e3b67266bc` does not list `testing.md`. Fix: say the chat's are system tests and the registration's are integration tests, and make the row "a service's or a use case's writes".
- R3 `docs/knowledge/tooling.md:107` — `one-change-per-commit` — strict — The edited row says the flow suite holds "a race or a rollback of a service's or a use case's writes together that no request of the api reaches". The only `__e2e__/use-cases/` file holds the registration's rollback, which a request does reach: `apps/e2e/api/identity.e2e.ts`, "a recognise whose credential is refused stores no user". Which of the two cases stays is T3 of `Later` and is not raised here; only the sentence is — shown: read of both files. Fix: drop "that no request of the api reaches" for use cases, or settle it together with T3.
- R4 `docs/knowledge/glossary.md:259` — `one-change-per-commit` — strict — L6.5 changed Record's "read and written as its entity" to "as its model" for both kinds it names, a table's row and an object in the bucket. The bucket's object is read and written as `FileEntity`, as the Entity entry rewritten by the same commit says ("no module holds its model yet") — shown: `git show e3b67266bc -- docs/knowledge/glossary.md`. Fix: "read and written as its model, the bucket's as its entity".
- R5 `kernel/data/__e2e__/user/user.table.e2e.ts:34` — `test-checks-a-requirement` ("a check over a limit: the last value accepted and the first refused") — strict — `credentials_hash_check` bounds the length at 64. The suite accepts 64 digits and refuses only 64 upper-case letters, so a table pattern of `/^[0-9a-f]+$/`, with its migration, would keep every case green while the table takes a 63-digit or 65-digit hash. The domain's own test (`user.model.test.ts:15-16`) has both edges, but it checks the other statement of the pattern. L6.4 moved the case here with its old value — claimed, from the read. Fix: make the refusal an `it.effect.each` over a digit fewer, a digit more and an upper-case digit, as `kernel/data/__e2e__/chat/chat.entity.e2e.ts:39` does for a title.
- R6 `application/generic/user/data/user.repository.ts:61` — `effect-function-form` ("What serves its whole result is passed as `Effect.fn`'s further arguments, never as `.pipe` on it or around its body") — form — L6.5 moved `DbQuery.orDie` from a further argument into a `.pipe` in the lambda. The neighbours take the rule's side: `application/core/chat/infra/data/chat.repository.ts:122-131` (with the same `Effect.asVoid`), `application/core/chat/infra/data/run.repository.ts:103-112`, `application/supporting/usage/data/llm-price.repository.ts:118-122` — shown: `git show 6c525d60c2:application/generic/user/data/user.repository.ts`. Fix: `Effect.fn('UserRepository.insertCredential')((credential) => db.insert(credentials).values(credential), DbQuery.orDie, Effect.asVoid)` (not compiled by me).
- R7 `application/generic/user/__tests__/services/facade/user-reader.service.test.ts:11` — `effect-double-is-a-layer` ("a recorder that keeps its calls in a `Ref`") — form — This new file pushes each `where` into a plain array. So does the rewritten case at `application/generic/identity/__tests__/services/facade/identity-authenticator.service.test.ts:59`, beside `recordRegistrations` (`:31`), which keeps a `Ref`. The chat's and usage's built tests use a `Ref`: `application/core/chat/__tests__/services/run-limiter.test.ts:149`, `application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts:219`. L6.5 lists both places as open work at `docs/knowledge/roadmap.md:819-824` instead of writing them in the rule's form — shown: `git grep -nE "Array<.*> = \[\]|Ref\.make" -- application`. Fix: `Ref.makeUnsafe<ReadonlyArray<…>>([])` with `Ref.update` in both cases, and drop the two paths from that roadmap item.
- R8 `docs/knowledge/roadmap.md:1114` — `claim-only-what-was-seen` — strict, small — L6.4's message says "one roadmap item follow[s]", but its diff changes two: it rewrites the `UserSecret` item and deletes L12's open item on a case with no blank line. An open item goes with no word in the message — shown: `git show c55b9a50ca -- docs`. Fix: the commit stands; name the closed L12 item, and why it closed, in the next text the trunk keeps (the PR's description).

### The two commit messages

- `commit-format`, `subject-line`, `scope-of-the-subject`, `round-id-opens-the-subject`: none. Both bodies wrap at 72, and both subjects are under 50 characters past the prefix and the round id.
- `gitmoji-and-type`: none. The pair's text is `:recycle:` refactor, "no behaviour change". Its neighbour `L4.161` (`e4573dee64`) is a refactor that changed only spans. `L4.162` (`15fb83128c`) is `:bug:` fix because what a refresh does changed. L6.5 changes span names and which spans end failed, and nothing a user, a route or a row shows, so it sits with `L4.161`, and its message states the trace changes.
- `decision-paragraph`: none. L6.4 has one and L6.5 four, each with its cost; the rule each bends is named.
- `refs-paragraph`: none. `Refs:` is the last paragraph before the trailer in both.
- `one-change-per-commit`: the docs left behind are R1 to R4. One author and the reading order are there in both; `make check` green is the messages' own claim, which I did not rerun.
- `claim-only-what-was-seen`: R8. The case counts of L6.5 (3 unit, 11 integration) match the files.

### The asked search

`git grep -nE 'UserStore|UserEntity|selectOne|Keyed|FilterOf|makeInsert|signs in' -- docs/knowledge README.md` has one hit about this code, `docs/knowledge/testing.md:79` (`selectOne`), already decided.

One sentence I note without a finding, as it is older than the range and can be read two ways: `docs/knowledge/glossary.md:35-36` says the `User` record "extends the claims", while `User` is `{ createdAt, id }` and `IdentityClaims` is `{ userId }`, with no shared field.

### Rule files, each read whole

- `always/always`: R8. `always/rules-for-rules`: none.
- `data/models`, `data/repositories`, `data/tables`: none.
- `deploy/deploy`: none, as nothing in the range is deployed differently.
- `effect/functions`: R6. `effect/errors`, `effect/layers`, `effect/modules`, `effect/schemas`: none.
- `principles/`: `arguments`, `business-rules`, `choices`, `comments`, `deliveries`, `deployed-names`, `failures`, `flows`, `functions`, `imports`, `module-edges`, `module-flows`, `modules`, `names`, `records`, `services`, `simplicity`, `steps`, `units`, `words`, `writes`: none. The departures from `write-names-its-rows` and `command-runs-in-its-use-case` are named in the message and already decided.
- `tests/cases`: R5. `tests/effect`: R7.
- `tests/backend`, `tests/checks`, `tests/doubles`, `tests/levels`, `tests/source`, `tests/verdicts`: none. For `levels`, the rollback held at two levels is T3.
- `typescript/typescript`: none.
- `workflow/commit-scope`: R1 to R4. `workflow/commits`: none. `workflow/agents`: none. `workflow/pull-requests`: inconclusive, as the range holds no PR.

### CLAUDE.md files

- `.claude/CLAUDE.md`: none.
- `application/CLAUDE.md`, `kernel/CLAUDE.md`: none, judged by the new text of the three diffs not yet landed; their lines on user's Store and entity are known to be out of date.
- `packages/CLAUDE.md`: none.

Not judged: none

## Report: outside

NO REVIEW RESULT: the `code-review` skill returned no findings and no verdict. Do not read the empty `findings` list as a clean review.

I invoked `code-review` with `high 6c525d60c2` twice from <the worktree>. Both runs ended with the same result: "Skill "code-review" completed (forked execution). Result: NOTE: this skill ended without a final reply. No report is included."

The first run listed its tools as Bash, Read and StructuredOutput. My guess, not verified, is that the forked run sent its findings through StructuredOutput instead of a text reply, and the harness dropped them. I looked for a transcript of the run under a Claude project folder named for this worktree. No such folder exists. I did not search other sessions' transcripts.

The range it should have covered is 6c525d60c2..e3b67266bc (L6.4 c55b9a50ca and L6.5 e3b67266bc): 35 files, 753 insertions, 594 deletions. The tree was clean after the first run and while the second was starting (`git status --short` printed nothing). I edited and committed nothing, and started no containers or temp copies.

I did not review the diff myself, because the task was to return the skill's own findings and mine would have passed for them.

Still open: this pass has to be run again. Either run `/code-review high 6c525d60c2` from a session that is not under a structured-output workflow, or give an agent a brief to review the range directly.

## The outside read, run again after the fixes

The outside pass of the workflow returned nothing (the `code-review` skill, run under a
structured answer, ended twice without a report). It ran again on 2026-12-25 as an agent
of its own (`general-purpose`, `opus high`, 70,541 tokens, 8 tool calls, about 7 minutes)
over `6c525d60c2..151dc90c78`, the build with its fixes: the skill at `high` returned no
findings ("No important findings."), by reading alone, no test run. Its limits, as the
agent states them: the skill read part of the ticket's `lab.md`, so the read is not fully
unanchored; by default it leaves out nits and bugs older than the change.

A first run of the skill took `6c525d60c2` as the commit to review, not as the base, and
raised one finding outside the range, on `lab.md` as that commit left it: the Shape's
intro says every choice taken for the owner is a `[D:ai]` of L6's Notes, while Decision 9
(`recognise` stays a service, bending `command-runs-in-its-use-case`) had none. Ended in
`L6.7`: that `[D:ai]` is written in the Notes.
