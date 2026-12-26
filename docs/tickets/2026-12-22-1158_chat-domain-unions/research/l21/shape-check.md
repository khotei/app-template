# L21, the check of its Shape

One read-only workflow over `e925503fcf`: a `shaper` drafted the Shape from the audit (`opus high`), a Rules
reviewer (`opus medium`) and a hunter of removed cases (`opus high`) read the draft, and the `shaper` revised
it. Four agents, 903,340 tokens. Its answer: 18 findings from 2 of 2 checkers; the second draft: written; taken 17, declined 1; questions for the owner: 1. The second draft is the step's Shape in `lab.md`.

## The findings

- R1 [rules] rule KERNEL-PACKAGES-7, the added unit case S3Bucket.signUrl — assertion-sees-what-it-claims (strict): the title says 'signs a GET of the key' but no assertion sees the method. With s3.putObject in place of s3.getObject in signUrl, the URL lets its holder overwrite the file and all 29 unit cases of packages/aws stay green; tsc -b packages exits 0. — shown — fix: Add assert.strictEqual(url.searchParams.get('x-id'), 'GetObject') to the case.

- R2 [rules] rule KERNEL-PACKAGES-3, packages/aws/queue/__tests__/queues.test.ts:61 — test-verdict-is-determined (strict): both batches are offered at once and the case asserts m1 before m2, while QueuePoll.poll documents that it receives the next batch while earlier ones are handled, so their order is left open by the code. It passes today; a reversed order was not produced. — claimed — fix: Offer 'm1', take first, then offer 'm2' and take second, as packages/aws/queue/__e2e__/queue-poll.e2e.ts:27-30 does.

- R3 [rules] wrong level KERNEL-PACKAGES-11, packages/aws/queue/__tests__/queue-poll.test.ts:125 and :333 — rule-tested-once-at-its-lowest-unit (form): QueuePoll.poll states the receive's URL, but after the fold only the outer unit's case (queues.test.ts:61) sees it. With the receive sent to another URL, queue-poll.test.ts stays green. — shown — fix: Carry the removed case's own assertion into the case at :333: assert.deepStrictEqual(Arr.dedupe(Arr.map(calls, ({ url }) => url)), [queueUrl]). url then need not join the picked fields, and Decision 1's exception for the receive's URL goes.

- R4 [rules] wrong level KERNEL-PACKAGES-15b, packages/db/__e2e__/db.client.e2e.ts:44 — behaviour-proven-at-its-lowest-level (form): the Debug case is left at integration though Postgres decides none of it. An earlier confirmed finding (research/test-levels/findings.md:1020-1025, kernel-packages-misplaced-3) says a PgClient double with one method is enough, and wanted the Info row kept if the case did not move. The draft names neither point. — n/a — fix: Draw the case as a unit case and remove the integration one, or list the move under 'Not taken' or 'For Later' with its reason; in Decision 2 say the earlier reading that kept the Info row is reversed.

- R5 [rules] rule Decisions, 'Rules departed from: none. One line of the lab skill bends: its rail 5' — .claude/skills/lab/SKILL.md:18: 'only the owner's explicit word lifts one, for one step'. The draft bends rail 5 (at most one module a step) on its own reasoning and cites no word of the owner. — n/a — fix: Quote the owner's word that covers it (part 476 tells the session to finish the tests), or split the step by module.

- R6 [rules] rule APPS-2, apps/api/__tests__/chat/chat.handler.test.ts:477 — effect-test-comparators (form): a body read off the wire is compared by assert.deepStrictEqual or assert.deepInclude; the draft uses assert.propertyVal. Six assertions of the same file use deepInclude (:166, :216, :362, :363, :587, :606), one uses propertyVal (:622). — n/a — fix: assert.deepInclude(yield* response.json, { title }).

- R7 [rules] intent KERNEL-PACKAGES-12b, runtime/__tests__/common/app-env.test.ts:28 — The step's parts are usage, user, identity, the apps, the kernel and the packages; runtime/ is not one of them. The draft changes a runtime/ test without saying so, while it refuses KERNEL-PACKAGES-14 because scripts/ is 'outside the step's parts'. — n/a — fix: Add an Assumed line that takes runtime/ in, with its reason, or leave the row out by the same reason as KERNEL-PACKAGES-14.

- R8 [rules] message 'What each message names', L21.2, L21.3 and L21.7 — removed-case-leaves-its-claim-proven (strict): claims leave a case with no holder named in the message lists. USAGE-10's table loses 'in a period starting now'; 12b loses the value read back by Bun; APPS-3's title loses 'recognising none'. Decisions also does not say that APPS-3, APPS-5 and APPS-6 undo cases L10 drew on purpose (lab.md:5036, lab.md:5052). — n/a — fix: Name the holders: llm-usage-period-calculator.test.ts row 'a new period at now when none is open' (L21.2); config-writer.test.ts:106 (L21.7); the stub unrecognised, which has no recognise, so a call dies (L21.3). Add one Decision line on L10's cases.

- R9 [rules] rule KERNEL-PACKAGES-5, kernel/data/__e2e__/file/file.repository.e2e.ts:31 — assertion-sees-what-it-claims: the new title keeps 'writes the bytes', but the case compares only the count that put itself returns and the stored media type, so an object stored with other bytes passes. — claimed — fix: Title it 'insert stores the file under files/<id> with the media type and returns its byte count', or also compare head.ContentLength. The bytes are held by 'download returns the file with its bytes, and none for a missing id'.

- R10 [rules] rule Decision 7 and KERNEL-PACKAGES-5's unit case, packages/aws/s3/__tests__/s3.client.test.ts — double-is-the-plainest-for-its-job and effect-double-is-a-layer (form): a case that asserts what a boundary was handed takes a recorder in a Ref, as the file's own layerS3DeletesTest (:15) does. The draft reads the value out of a defect while Decisions says no rule is departed from. — n/a — fix: Record ContentDisposition in a Ref and then die, which should still fit both putObject overloads (not type-checked), or name the departure and its cost in Decisions.

- R11 [rules] count 'What': '11 cases and one fixture are made to prove what they claim' — The tables mark 12 cases and one fixture 'strengthen': USAGE-3, 6, 8; APPS-1, 2; KERNEL-PACKAGES-1, 3, 11, 7, 5, 12b, 1b. Eleven holds only if row 5, 'strengthen by a cut', is left out. Every other count adds up from the rows. — n/a — fix: Write 12, or say that the cut is counted apart.

- H1 [hunt] lost proof USAGE-9 — application/supporting/usage/__tests__/services/user-llm-usage-calculator.test.ts:47: the removed row 'with the limit off' is the only proof that the calculator still reads the user's totals over the open period when no limit is set. The state row only proves what is shown of totals it is handed. Input: a user with $0.51 spent and the limit off. Wrong outcome: GET /usage shows zero spend, or the spend of their whole history, and all unit cases stay green. The break is a likely one: both limiters beside it (user-llm-usage-limiter.ts, llm-usage-global-budget-limiter.ts) return early on `Option.isNone(limit)`, reading nothing. removed-case-leaves-its-claim-proven, strict. — shown — fix: Keep the calculator's table with both rows, and still add the state's row 'the whole spend a nanousd below its limit'. Unit counts become 601 for L21.2 and 593 at the end.

- H2 [hunt] lost proof APPS-3 — apps/api/__tests__/identity/identity.handler.test.ts:101: with the row 'a forged cookie' gone, no case at any level sends a cookie the authenticator refuses and reads the 401; both 401 cases left send no cookie. Input: a browser holding an unknown secret. Wrong outcome: a bare 500 in place of 401 IdentityUnknownError, with every unit case green. The break needs a branch on an absent credential, which the middleware does not have today. removed-case-leaves-its-claim-proven, strict. — shown — fix: Remove the other row. Keep the forged cookie as the plain case 'GET /identity with a forged cookie is 401 IdentityUnknownError, setting no cookie', and name chat.handler.test.ts:75 'GET /chats without a cookie is 401 …' as the holder of 'no cookie'. The number of cases is the same. Tried: the break above turns the kept case red, and an absent cookie refused by a defect turns :75 red. The visible check's grep then drops 'a forged cookie'.

- H3 [hunt] not buildable KERNEL-PACKAGES-7 — packages/aws/s3/__tests__/s3.client.test.ts, the added case 'signs a GET of the key for the lifetime given' does not see that a GET is signed: it checks only the path, the date, the expiry and that some signature is there. Input: signUrl('files/k1', 5 minutes) signing PutObject. Wrong outcome: a reader of a file is handed a URL that overwrites it, and the case stays green. The strengthened FileRepository case compares only host, path and expiry, so it does not see it either (read). The Shape counts this row under 'Money and access, never deferred'. — shown — fix: Add `assert.strictEqual(url.searchParams.get('x-id'), 'GetObject')` to the case. The SDK writes that parameter into the signed URL. Tried: green on the present code, red under the break.

- H4 [hunt] lost proof KERNEL-PACKAGES-12b — runtime/__tests__/common/app-env.test.ts:28: the rewritten case swaps the values the present one is about (a password of `p#a ss`, a URL with %40, %2F and %23) for two plain ones. The claim that the resource hands each value on unchanged, '# and a space included', is then proven nowhere; config-writer.test.ts:106 starts at the writer, after the resource. The second reader asked for the whole text with the URL and the password. Input: a database password holding '#'. Wrong outcome: the env file holds a cut or re-encoded value, and the case stays green. removed-case-leaves-its-claim-proven, strict. — shown — fix: Drop the Bun process as planned but keep the present case's two values, and compare the whole text: the header line, then the fixture's `DATABASE_URL` line as `app-env.test.ts:34` holds it, then `PASSWORD="p#a ss"`. Tried: green, and red under both breaks.

- H5 [hunt] intent USAGE-9, USAGE-10 (new, outside the audit) — No unit case, before or after the step, sees whose period or usage is asked for: the stubbed `select` in user-llm-usage-calculator.test.ts:76 and user-llm-usage-meter.test.ts ignores its where, and the limiter's test does not check the user either. Input: a user's call billed, shown or limited by another user's id. Wrong outcome: the spend is counted in another user's period, or the limit is read from another user, with all unit cases green. By reading alone, the system case 'a user whose reply reached their spend limit is refused the next ask' would catch the calculator's and the limiter's break, but not the meter's. test-checks-a-requirement: what a service hands its boundaries. — shown — fix: In the cases USAGE-9 and USAGE-10 already edit, record the where that `select` is handed and compare its userId with `user`; in the limiter's case compare the userId of the recorded sum. No new case is needed. Tried for the calculator with a stub that dies on another user: green, and red under the break. If the step is kept to its audit, write it into Later.

- H6 [hunt] intent KERNEL-PACKAGES-12a (same file, outside the audit) — packages/config/__tests__/writer/config-writer.test.ts:106 'writes each value bare or in double quotes, sorted under the header, …' hands its entries over already in key order, so it cannot see the sort its title claims. Input: entries out of order. Wrong outcome: the file's lines come in the caller's order, with every case green. The case lies before the step too, and the Shape now names it as the holder for 12b. — shown — fix: Hand the writer the entries reversed in that case: `Rec.fromEntries(Arr.reverse(Rec.toEntries(entries)))`. Tried: green, and red under the break. Or drop 'sorted' from the title.

- H7 [hunt] message KERNEL-PACKAGES-12a — The two holders named for packages/config/__tests__/writer/config-writer.test.ts:259 do not see the final mode of a file that did not exist before: :270 starts from an existing file, and :197 stops before the rename. The claim stays proven, but by cases the row and the message do not name. removed-case-leaves-its-claim-proven asks the message to name them. — shown — fix: Remove the case as planned and name those two cases beside :270 and :197, in the row and in L21.7's message.

## Taken

- R1 and H3 (the signed URL's method): `x-id` compared to `GetObject` in the signUrl case. Own run: green now, and the only red with `s3.putObject` signed instead.

- R2 (order of two batches): 'm1' is offered and taken, then 'm2' is offered and taken. Services built per batch turn the case red (run).

- R3 (the receive's URL): the folded case's own assertion moves into `queue-poll.test.ts:333`, retitled. The receive, the hide and the delete at another URL each turn it red (run), and Decision 1's exception for that URL is gone.

- R4 (the Debug case's level): the case moves to a new unit file, `packages/db/__tests__/db.client.test.ts`, and the integration file is deleted. The one-method double does not type-check, so it runs the library's own client on a closed socket. Red with the statement at Info, with no parameters, and with Drizzle's own logger (run). Decision 7 says the earlier reading that kept the Info row is reversed.

- R5 (rail 5): taken as the one `[Q:ai]`. Part 476 is quoted, but it names no rail, so I did not count it as the lift. The alternative, three Map rows with the same commits, is written out, and usage can be built first under either answer.

- R6: `assert.deepInclude(yield* response.json, { title })`.

- R7: `Assumed:` (f) takes one file of `runtime/` in, with its reason. KERNEL-PACKAGES-14's refusal no longer rests on 'outside the step's parts'.

- R8: the three holders are named in the message lists of L21.2, L21.3 and L21.7, and each was seen red in a run. Decision 3 says which removals undo L10's cases.

- R9: retitled 'insert stores the file under files/<id> with its media type and returns its byte count'; the download case is named as the holder of the bytes.

- R10: the header is recorded in a `Ref`, then the double dies. It type-checks against both overloads (run), and `attachment` for `inline` turns the case red.

- R11: recounted after the new rows: 15 cases and one fixture strengthened, one more case cut to its claim and counted apart.

- H1 (USAGE-9): the removal is withdrawn, so both of the calculator's rows stay and the state's new row is still added. Both of the hunter's breaks turn 'with the limit off' red, and nothing else (own run).

- H2 (APPS-3): the forged cookie stays as the plain case and 'no cookie' goes, held by `chat.handler.test.ts:75`. Own runs: a sent cookie refused by a defect is red in the kept case only; an absent cookie refused by a defect, or recognised as a new user, is red at :75.

- H4 (12b): the present case's two values stay and the whole text is compared. A value cut at `#` and a secret encoded again both turn it red (own run).

- H5 (whose usage is read): taken in the calculator's table, the meter's table and the limiter's case, with no new case. Another user's id handed on in each service turns its own case red (own run).

- H6 (the sort): taken, the entries are handed over in reverse. One correction to the finding: with `scripts/` in the run, three cases of `create-worktree.command.test.ts` also see the sort, so it was unseen only by the writer's own case.

- H7 (12a's holders): the row and L21.7's message now also name the `app-env.test.ts` case and the `create-worktree` case. Both are red when a new file is opened after the rename (own run).

## Taken in another form

- None whole. Three fixes were taken in another form than proposed: R4's one-method `PgClient` double (`Layer.mock` asks for 15 more members, TS2740 seen), R5's first option of treating part 476 as the lift of rail 5 (the words name no rail), and H5's stub that dies on another user (a double that interprets its query is banned by `double-is-the-plainest-for-its-job`, so the id is recorded and compared).

## Unverified

- - Every integration row was type-checked and linted, never run; each break marked "read" is for the build to see red. Least sure: that floci's two message counts fall to 0 within ten seconds of the delete.
- That Postgres's cause text names the added constraint (USAGE-3) and the absent table (KERNEL-PACKAGES-1b) as the neighbours' cases do.
- The e2e counts 147, 146 and 144, which are counted from the rows, and `make check` whole, `doc-lint` included: it did not start in the copy, which is no git repository.
- That no system case sees the meter bill another user's period: read in `apps/e2e/api/chat.e2e.ts`, not run.

For the main session: the drafted code of the final state is in /private/tmp/claude-501/s/964436684703/scratchpad/l21/shaper-v2-final (every changed or new file but the deleted `packages/db/__e2e__/db.client.e2e.ts`). The step's tree is untouched (`git status --short` empty).

- rules not judged: The other rule files that make review-rules lists (data, deploy, effect, principles, typescript), not read whole, as the rows change no production code; whether any integration row passes or turns red on its break, since no e2e run was allowed; the unit breaks marked "seen" outside packages/aws, taken from the draft; lint and format of the drafted files.

- hunt not judged: Every integration case and every integration break was read, not run, as the limits require: USAGE-3, KERNEL-PACKAGES-1, 1b, 5 (the assertion cut), 7 (the FileRepository case), 8, 9a to 9e, 10, 15b and 16. The system suite was also only read. `make check`, lint and format were not run. The roadmap's edited line was not built. The meter's and the limiter's halves of H5's fix were not built.
