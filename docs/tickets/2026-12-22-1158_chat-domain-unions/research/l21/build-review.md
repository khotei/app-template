# L21 as built: the review

One read-only workflow over `57e5804cb4..e44ae5cc04`: Intent, Rules in two parts (`opus medium` each) and a
Hunt (`opus high`: 65 mutants over two copies, each changed unit file run 30 times), then a second reader
(`opus high`). Five agents, 1,059,254 tokens. Its answer: 7 findings from 4 of 4 passes; second reader: 6 confirmed (0 for the owner), 1 refuted, 0 unsettled; of a kind never deferred: 0.

## Confirmed

- RA-1 [rules:usage-apps] form fixture-is-a-default-and-its-variants application/supporting/usage/__tests__/services/user-llm-usage-limiter.test.ts:59 — The case is about a spend past the limit, but the rewritten lines build LlmUsageTotals by restating five counts it is not about (300, 60, 3, 30, 15), which no assertion reads. The rule: "A case's variant states by value only the fields the case is about and takes the others from those definitions … not a constructor call that restates by value a field the case is not about". `noTotals` is already imported in the file (:7), and the neighbour llm-usage-global-budget-limiter.test.ts:71 writes `{ ...noTotals, costNanousd: … }`. No two neighbours agree against the rule. — shown — second reader: confirmed: At application/supporting/usage/__tests__/services/user-llm-usage-limiter.test.ts:59-66 the case restates five counts (300, 60, 3, 30, 15) that no assertion reads. Only costNanousd decides the refusal, and the checks compare the error and the userId of the sums. fixture-is-a-default-and-its-variants (form) names this as the thing not to write, and `noTotals` is already imported at :7. I found no two neighbours that agree against the clause: llm-usage-global-budget-limiter.test.ts:71 writes `{ ...noTotals, costNanousd }`, and the calculator's and the state's `totals` are file constants, which the rule allows. The literal is older than the step (at 57e5804cb4 it stood inside `sum`), and the Shape said 'the same totals'. The commit rewrote those lines, so the clause is read from its text. The cost is reading only. — fix: `recordLlmUsageSums(new LlmUsageTotals({ ...noTotals, costNanousd: 1_020_000_000 }))`. Tried in my copy: 594 unit cases passed, typecheck, lint and format clean. (small)

- RK-1 [rules:kernel-packages] strict case-owns-its-environment: "reads nothing ambient (an env file, a developer's settings, a global another case can change)" packages/db/__tests__/db.client.test.ts:30 — PgClient.layer({ stream }) states no username, so @effect/sql-pg falls back to process.env.USER ?? process.env.USERNAME (src/internal/config.ts:75). With neither set, the layer fails with 'No username configured' and the case is red. — shown — second reader: confirmed: packages/db/__tests__/db.client.test.ts:30 gives PgClient no username, and the pinned @effect/sql-pg (src/internal/config.ts) resolves it as `options.username ?? url.username ?? process.env.USER ?? process.env.USERNAME`, failing with 'No username configured' when all are absent. My run `env -u USER -u USERNAME bun --bun vitest run --project unit packages/db/__tests__/db.client.test.ts` gave 1 failed with that error; with USER set it passed. So the verdict depends on an ambient variable, which case-owns-its-environment (strict) forbids: 'reads nothing ambient'. The step added the file. The harm is a loud false red in a shell or container without USER, never a false green. — fix: `PgClient.layer({ stream: () => new Socket().destroy(), username: 'test' })`. Tried in my copy: passes with USER and USERNAME unset, typecheck, lint and format clean. (small)

- RK-2 [rules:kernel-packages] strict assertion-sees-what-it-claims: "the comparator sees every field of what it compares" packages/aws/queue/__tests__/queue-poll.test.ts:314 — The new title says the poll 'names its queue in each call', but the double at :107 ignores the URL of getQueueAttributes, so the poll's first call is not compared: a visibility read at another URL leaves every unit case of the queue green. — shown — second reader: confirmed: This is the same defect as H3; count it once. The title at packages/aws/queue/__tests__/queue-poll.test.ts:314 says 'in each call', but the double at :107 answers getQueueAttributes without looking at its URL or recording the call. My run with that read sent to `${queueUrl}x` left 594 of 594 green at e44ae5cc04, and 598 of 598 at 57e5804cb4. Two corrections. The gap in proof is older than the step, and the Shape's 'For Later' already records it ('seen by no unit case, before or after; a wrong one ends the process, loudly'); what the step added is the title that denies it. Also, the strict clause is stretched here: the comparator does see the URL of every call it is handed, so this is an overclaiming title, not a blind comparison. I would treat it as form. — fix: Change the title alone, for example 'names its queue in a receive, hide and delete, and entries by message index'. It is 75 characters, so it stays a one-line diff after `bun fmt`; the finding's longer title makes the formatter re-indent the whole case. Tried: 594 passed, format clean. (small)

- H1 [hunt] strict removed-case-leaves-its-claim-proven apps/api/__tests__/chat/chat.handler.test.ts:74 — The removed identity row 'no cookie' also claimed 'setting no cookie'. Its named holder, 'GET /chats without a cookie is 401 IdentityUnknownError', checks only the status and the body, and the kept forged-cookie case sends a cookie. Input: a request with no cookie, refused with a 401 that also sets user_secret. Wrong outcome: the browser is handed a secret no user holds, and every unit case stays green. Caught before by 'GET /identity with no cookie is 401 IdentityUnknownError, recognising none and setting no cookie'. The break needs a branch on an absent credential, which the middleware does not have today. — shown — second reader: confirmed: The removed row's title claimed three things of a request with no cookie: a 401, recognising none, and setting no cookie. L21.4's message names a holder for the first two and none for the third. The named case, apps/api/__tests__/chat/chat.handler.test.ts:74, checks only status and body. My run, with the middleware setting `user_secret` when an empty credential is refused: at 57e5804cb4 1 failed, exactly the removed row; at e44ae5cc04 594 passed. removed-case-leaves-its-claim-proven is strict and asks for a case that turns red. The weight is small: today's middleware sets no cookie anywhere and has no branch on an absent credential, and by reading, a cookie set on every refusal would still redden the forged-cookie case. No present behaviour is wrong. — fix: In 'GET /chats without a cookie is 401 IdentityUnknownError', add `assert.isTrue(Cookies.get(response.cookies, 'user_secret').pipe(Option.isNone))`, import `Cookies` from 'effect/http', and end the title with ', setting no cookie'. Name this holder in the fix commit's message. Tried: green on the present code, the one red case under the break; typecheck, lint and format clean. (small)

- H2 [hunt] strict removed-case-leaves-its-claim-proven application/supporting/usage/__tests__/services/llm-usage-period-calculator.test.ts:31 — The meter's table lost its claim 'in a period starting now'. The holder L21.2 names, the row 'a new period at now when none is open', never moves the clock during the read, so it cannot tell the instant the period was asked for from a later one. Input: a user with no open period, the select taking a second, and LlmUsagePeriodCalculator reading DateTime.now again after it. Outcome: the period starts a second late and every unit case stays green; at 57e5804cb4 both rows of the meter's table were red. No user would notice, as the usage is still minted after that start and counted in its period; what is lost is the sight of a claim the removed title made. — shown — second reader: confirmed: The meter's old table moved the clock a second inside `select` and expected `periodStartedAt: epoch`, so it did see that a new period starts at the instant it was asked for. The holder L21.2 names, the row 'a new period at now when none is open' in llm-usage-period-calculator.test.ts:31, never moves the clock and cannot see it. My run, with buildCurrent handed a fresh `yield* DateTime.now` after the read: at 57e5804cb4 2 failed (both rows of the meter's table), at e44ae5cc04 594 passed. By the strict removed-case-leaves-its-claim-proven the claim has lost its proof. The value is low: the period would start later by the length of one read, and the usage is minted after that. No money, access or stored data is at stake. — fix: In that table's `select`, put `Effect.andThen(TestClock.adjust('1 second'))` before `Effect.as(found)`, with `TestClock` from 'effect/testing' and a one-line comment that the period is of the instant it was asked for, however long the read takes. The comment makes the case plainly about that delay, the only place case-owns-its-environment lets a clock move; user-llm-usage-meter.test.ts:188 does the same. Tried: green on the present code, and that row alone red under the break; typecheck, lint and format clean. (small)

- H3 [hunt] form assertion-sees-what-it-claims packages/aws/queue/__tests__/queue-poll.test.ts:314 — The new title says the poll 'names its queue in each call', but the double's getQueueAttributes (line 107) ignores the URL and records nothing, so the first of the poll's four calls is not seen. Input: the queue's visibility read at another queue's URL. Outcome: green at both commits. By reading, the integration cases of the poll would die on it, so the behaviour is held there and only the title overclaims. L21.6's message names the receive, the hide and the delete alone. — shown — second reader: confirmed: This is the same defect as RK-2, and H3 states it more exactly: only the title overclaims. packages/aws/queue/__tests__/queue-poll.test.ts:314 says 'in each call', while the double at :107 ignores the URL of getQueueAttributes, the first of the poll's four calls. My run with that URL changed: 598 of 598 green at 57e5804cb4, 594 of 594 at e44ae5cc04. So no proof was lost. L21.6's message claims only the receive, the hide and the delete, and the Shape's 'For Later' admits the read is unseen. That the integration cases would fail on it is by reading only; no e2e run was allowed. — fix: One retitle settles RK-2 and H3: 'names its queue in a receive, hide and delete, and entries by message index'. Do not record the read in `asked`: 'waits five seconds between receives …' counts every entry there. (small)

## Refuted

- RK-3 [rules:kernel-packages] form rule-tested-once-at-its-lowest-unit: "a rule is tested once, at the lowest unit whose code states it" packages/config/__tests__/writer/config-writer.test.ts:105 — With 'leaves the file readable and writable by its owner alone' removed, the final mode of a file that was not there before, a rule of ConfigWriter, is held only by two outer units: runtime/__tests__/common/app-env.test.ts:48 and create-worktree's case. The strict removed-case-leaves-its-claim-proven is still met; the claim now sits above its unit. — shown — second reader: refuted: The run reproduces, but the rule is not broken. rule-tested-once-at-its-lowest-unit (form) speaks of 'the lowest unit whose code states it'. What ConfigWriter states is one rule: the file is replaced through a temporary file at mode 0600. Its code never asks whether the target was there, so 'the final mode of a new file' is not a separate rule of the unit. That one rule is still tested at the unit: with the writer's mode opened to 0644, my run turned four cases red, two of them the writer's own ('makes its file at mode 0600, …' and 'replaces a file whole, keeping neither its lines nor its mode'). The finding's break passes the writer's cases only because it adds a branch on the target's existence that the code does not have. Even then app-env's case and create-worktree's turn red (my run: 2 failed), so the strict removed-case-leaves-its-claim-proven holds, and L21.8's message names both holders. The Shape also settled the placement: row 12a names these holders, 12b keeps the mode line, and Assumed (f) says app-env.test.ts 'then holds the mode 12a's case leaves'. — fix: None. (small)

## Not judged

- intent not judged: Every e2e result and integration break (read, not run, as the limits require); the messages' unit breaks beyond the 22 I made, among them `read` answering `[]`, the budget's `===`, the services built per batch, the env resource's breaks and the '38 cases' of L21.8; the typecheck, lint, format and doc gates the messages report; the rule files of data, deploy, effect, principles and typescript that make review-rules lists, `secret-is-redacted`'s text included, not opened. No file of the range was left unread.

- rules:usage-apps not judged: docs/knowledge/roadmap.md was read only around its edited line. Not run: the integration case of refresh-llm-price.use-case.e2e.ts (no backend run allowed), the lint, the format check, and the breaks the two commit messages list as seen. workflow/pull-requests.md and workflow/agents.md are inconclusive on this range (no PR handed over, no spawn in the diff). L21.5 to L21.8 are outside this part.

- rules:kernel-packages not judged: No integration case was run: `__e2e__` files were read only, and the commits' make test-e2e results are taken as stated. Type gate and lint were not rerun in my copy. Partly read rule files: data/models (output cut short); data/tables, deploy/deploy, principles/arguments, business-rules, deliveries, deployed-names, flows, module-edges, module-flows, modules, records, services, steps and writes by their Subjects only, which name production units the range does not change. effect/errors, effect/schemas, effect/modules, principles/units, choices, functions, imports and failures were read without every Purpose and Tier line. application/CLAUDE.md was not read. L21.2 and L21.4 belong to part one.

- hunt not judged: No integration or system case was run, as the limits require: queue-poll.e2e.ts, refresh-llm-price.use-case.e2e.ts, file.repository.e2e.ts, llm-price.table.e2e.ts, db-transaction.e2e.ts and the removed table, user and db.client cases were read only. docs/knowledge/roadmap.md was read for its changed line alone. Lint and format were not run. The rules were read only where a finding cites them; the Rules pass owns them.

## The second reader

Six of the seven findings are confirmed and one, RK-3, is refuted. RK-2 and H3 are the same defect, so five fixes remain. All are small, in test files alone, and none needs the owner or is a never-deferred matter.

By weight:
1. **RK-1** (strict): the new database client test fails in a shell without USER or USERNAME. This is the only finding where a present run goes wrong, and it fails loudly.
2. **H1** (strict): 'setting no cookie' for a request without a cookie has no holder left, and L21.4's message names none. One assertion restores it.
3. **H2** (strict): 'a period starting now' lost its proof, because the holder L21.2 names never moves the clock. Low harm, one line.
4. **RK-2 / H3**: the queue title says 'in each call', but the poll's first call is not seen. A retitle is enough. The gap in proof is older than the step and already stands in the Shape's 'For Later'.
5. **RA-1** (form): five counts restated where `noTotals` serves.

RK-3 is refuted because the writer's one rule, mode 0600, still turns two of the writer's own cases red. The break that passes them adds a branch the writer does not have, and the cases named in L21.8's message catch even that one.

**How it was checked.** I used two copies of my own, at 57e5804cb4 (598 unit cases) and e44ae5cc04 (594), under /private/tmp/claude-501/s/964436684703/scratchpad/l21-review/second-reader. I reran each break myself: RK-1 and RK-3 at e44ae5cc04, H1, H2 and RK-2/H3 at both commits. With all five fixes applied and the sources restored, the unit project gave 594 passed, and the Effect typecheck, `bun lint` and `bun fmt --check` were clean. Under their breaks, the H1 and H2 fixes each turned exactly one case red. I edited nothing in the step's worktree.

**For the fix commit.** Its message should name the new holders for H1 and H2, because the messages of L21.4 and L21.2 name none, or a wrong one, for those two claims.

**Not checked.** No integration or system case was run, by the brief's limits. That the poll's integration cases fail on a wrong attributes URL is therefore a reading, not a run. I judged only the lines the seven findings cite and what they rest on, not the rest of the range.

Not judged: the files of the range that no finding cites, as the task was the seven findings alone.

## The report: intent

Intent pass (I), 57e5804cb4..e44ae5cc04, docs/tickets excluded: no finding. The range builds the Shape row by row, and every commit names a holder for each claim it takes out.

## 1. The range against the Shape

**Rows.** Every row of the five parts is built as drawn: the change, the title, the assertion, the holder.
- L21.2, usage: USAGE-1, 2, 3, 5, 6, 8, both halves of 9, 10, and the hunt's limiter row.
- L21.4, the api's handlers: APPS-1, 2, 3, 5, 6, both rows of 7, and 9.
- L21.5, the tables: 9a to 9e, 10, 16.
- L21.6, the queue: 1, 3, both rows of 11.
- L21.7, S3 and files: 2, 7 (unit and integration), 5 (unit and the cut), 8.
- L21.8, config, db, where, app env: 12a, the hunt's sort row, 12b, 13, 15a, 15b (both rows), 1b.

No row is missing.

**One departure.** APPS-1 records the secrets as `Redacted`, which is reported in its message and already decided.

**Nothing undrawn.** There is no case, helper or double the Shape does not draw. The third argument of `layerRefreshLlmPriceUseCaseTest`, the inline `readFor` recorders and the limiter's use of the existing `recordLlmUsageSums` are all drawn. `layerSqsDeliveringOnceTest` leaves with its export, and `git grep` finds no use of it.

**Nothing outside tests.** No production file, rule or CLAUDE.md changes. The one non-test line is `docs/knowledge/roadmap.md:1053`, which USAGE-1 draws.

**Counts**, taken from the diffs, a table row counting as a case:

| Commit | Unit added / removed | Unit | E2e added / removed | E2e |
|---|---|---|---|---|
| before | | 598 | | 152 |
| L21.2 | +4 −1 | 601 | 0 | 152 |
| L21.4 | −5 | 596 | 0 | 152 |
| L21.5 | 0 | 596 | +1 −6 | 147 |
| L21.6 | −1 | 595 | 0 | 147 |
| L21.7 | +3 | 598 | −1 | 146 |
| L21.8 | +1 −5 | 594 | −2 | 144 |

They match the Shape's table and the messages. I ran the unit project in my copy at e44ae5cc04: 96 files, 594 passed. The e2e counts are from the diffs only. Line totals are +390 −420 against the Shape's +387 −418, with no undrawn content behind the difference.

**Deleted guards.** No production guard is deleted. Each removed assertion has a holder named in its message: the `Content-Disposition` text, the value Bun reads back, the 0600 case, 'in a period starting now', 'recognising none'.

## 2. The owner's picture after the step

**Still proven at two levels, of what the audit confirmed: none.** Pairs that look alike claim different things:
- The poll's delete: unit shows it is asked for with the right entries and URL; integration shows SQS then holds nothing.
- The file name's header: unit shows its text; the S3 client's integration case shows the round trip.
- The signed URL: unit shows the method, clock and lifetime given; the repository's case shows the five minutes it chooses.
- The cookie's secret: unit shows which secret is authenticated; the system journey only passes through it.

**Still proven nowhere, confirmed by the audit and absent from the Not taken table: one half of a finding.** It is USAGE-1's bad-status answer. The Shape settles it in Decision 8 (a loud error earns no case), and the roadmap line and the Shape's For Later both say it is open. The other seven confirmed gaps have a case: USAGE-5, USAGE-6, APPS-1, APPS-2, KERNEL-PACKAGES-2, 7, 16.

**One observation, not a finding.** The five-minute lifetime is the code's own choice but is seen at integration, in `file.repository.e2e.ts`. The audit's second reader and the Shape both placed it there, no lower case holds it, and `behaviour-proven-at-its-lowest-level` lets a higher case stand until one does.

## 3. The commits' messages

**Holders.** Each removed or folded case is named with the case that keeps its claim. The two said to owe none ('a text not a string', the Info row) checked Schema's type test and Effect's level filter.

**Facts.** I made 22 of the messages' unit breaks in my copy, one at a time. The red cases were those the messages name each time:
- Usage: the usage's creation time taken for the period's start in the meter and in the period calculator; another user's id in the calculator, the limiter and the meter; a period closed a millisecond early; the page read inside the transaction.
- The api: another secret authenticated; a sent cookie's refusal and an absent cookie's refusal made defects; `Schema.Trim` gone (with the OpenAPI snapshot, as the message says).
- The queue: the receive, the hide and the delete at another URL; `consume` never run (eight poll cases and the `HandledQueue.poll` case).
- S3: a delete's errors ignored; a PUT signed; `attachment` for `inline`.
- The rest: the writer's sort gone; its mode left out; the statement logged at Info; a list encoded otherwise.

**Form.** The subjects are 34 to 45 characters past the prefix and round id, imperative, with no trailing period, and worded as the Shape has them. Bodies wrap at 72: the one line my byte count flagged is 73 bytes because of a '…'. Each has its `Decision:` paragraphs, a reading order, then `Refs:` before the trailer.

## 4. Rules

Read whole: the files of `.claude/rules/tests/` and `workflow/` (commits, commit-scope), `always/`, and the root CLAUDE.md. Findings: none in each, held to this pass's question (levels, holders, messages).

My copy and the break script stay in /private/tmp/claude-501/s/964436684703/scratchpad/l21-review/ (`intent-I/`, `mut-I.py`). The step's tree was only read.

Not judged: every e2e result and integration break (read, not run, as the limits require); the messages' unit breaks beyond the 22 above, among them `read` answering `[]`, the budget's `===`, the services built per batch, the env resource's breaks and the '38 cases' of L21.8; the typecheck, lint, format and doc gates the messages report; the other rule files `make review-rules` lists (data, deploy, effect, principles, typescript) and `secret-is-redacted`'s text, which I did not open.

## The report: rules:usage-apps

Rules pass, part one (RA): L21.2 and L21.4, read at e44ae5cc04. One finding, small and form only. No strict break found.

## Finding

- `application/supporting/usage/__tests__/services/user-llm-usage-limiter.test.ts:59` — `fixture-is-a-default-and-its-variants`: "A case's variant states by value only the fields the case is about and takes the others from those definitions … not a constructor call that restates by value a field the case is not about" — form. The case is about a spend past the limit, yet the lines this change rewrote state five other counts by value (300, 60, 3, 30, 15). No assertion reads them. `noTotals` is already imported in the file (`:7`, used at `:48`). The nearest neighbour writes the variant as the rule asks: `new LlmUsageTotals({ ...noTotals, costNanousd: 1_000_000_000 })` (`llm-usage-global-budget-limiter.test.ts:71`). I found no two neighbours agreeing against the rule: the other whole constructions are a value the case compares whole (`user-llm-usage-calculator.test.ts:24`, `user-llm-usage-state.test.ts:16`, `llm-usage.repository.e2e.ts:164` and `:179`). — Fix: `recordLlmUsageSums(new LlmUsageTotals({ ...noTotals, costNanousd: 1_020_000_000 }))`. I made this edit in my copy: the file's 3 unit cases pass and `bunx tsc -b application` prints no error.

## Weighed and not raised

- **The `select` recorder written inline in two files** (calculator `:81`, meter `:186`), against `test-support-lives-with-its-users` ("written only where the cases of two or more test files would each repeat its steps … and then once, in the shared test support", form). Neighbours in the folder already record a repository's read inline: `llm-usage-period-calculator.test.ts:64` and the meter's `getOne` at `:221`. The two new doubles also differ, as the meter's moves the clock. L21.2's message names the choice and its reason.
- **The cap's row in `user-llm-usage-state.test.ts:28` sits well past the limit**, not a nanousd past it (`test-checks-a-requirement`, limit clause). The code is `Num.min(cost, limit)`. By reading, an off-by-one in the value shown (`limit + 1`) still fails that row, and the new row holds the other side.
- **`'transaction'` listed twice with `// at its open` and `// at its close`** (`refresh-llm-price.use-case.test.ts:158-162`). This is an ordered list of like values, in the same form as `application/core/chat/__tests__/use-cases/ask-message.use-case.test.ts`.
- **A third positional parameter in `layerRefreshLlmPriceUseCaseTest`** (`:55`). `parameters-readable-at-the-call` allows more positional parameters where their types are distinct, and these are.
- **The usage row whose spend and limit are both `'0.05'`** (`usage.handler.test.ts:42-49`). By reading, a swap of the two fields passes this row but fails the next one (`limitUsd: null`, `spentUsd: '0.0632'`), so the table sees it.

## What the added, strengthened and retitled cases were checked for

- **Titles against assertions (`assertion-sees-what-it-claims`):**
  - the page client's success compares the whole list;
  - the period's row stands exactly one millisecond before its end;
  - both budget rows compare the whole error through its schema;
  - the refused refresh compares the library's class, its reason's tag and the constraint's name;
  - the meter's "in their open period" is seen by `periodStartedAt: startedAt`, and "once that period is read" by `createdAt` a second later;
  - identity's 200 compares the secret handed on;
  - the rename's trim shows in both the call and the body.
- **Doubles:** each new one is a recorder in a `Ref` that answers a fixed value. None interprets its query, and each holds only the operations of its flow.
- **`secret-is-redacted`:** `identity.handler.test.ts:88-99` keeps `Redacted` values and unwraps them only inside the assertion. The unwrap is needed there, as the comparison is of the plain text.
- **`removed-case-leaves-its-claim-proven`:** both messages name a holder for each removed case or claim, or say why none is owed. I found each named holder in the files of my part and did not re-run the breaks.

## Files of the range

| File | Findings |
|---|---|
| usage `__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts` | none (read, not run) |
| usage `__tests__/domain/llm-usage-period/llm-usage-period-state.test.ts` | none |
| usage `__tests__/domain/llm-usage-totals/llm-usage-totals-policy.test.ts` | none |
| usage `__tests__/domain/user-llm-usage/user-llm-usage-state.test.ts` | none |
| usage `__tests__/infra/adapters/llm-price-page.client.test.ts` | none |
| usage `__tests__/services/user-llm-usage-calculator.test.ts` | none |
| usage `__tests__/services/user-llm-usage-limiter.test.ts` | 1, form |
| usage `__tests__/services/user-llm-usage-meter.test.ts` | none |
| usage `__tests__/testing/llm-usage.test-fixture.ts` | none |
| usage `__tests__/use-cases/refresh-llm-price.use-case.test.ts` | none |
| `apps/api/__tests__/chat/chat.handler.test.ts` | none |
| `apps/api/__tests__/identity/identity.handler.test.ts` | none |
| `apps/api/__tests__/usage/usage.handler.test.ts` | none |
| `docs/knowledge/roadmap.md` (the edited item and the Tests list around it) | none; the edited item's `llm-price-page.client.ts:137-142` lands on `read` |

## Rule files, each read whole

- `tests/cases.md`: 1 finding.
- `tests/levels.md`, `tests/doubles.md`, `tests/effect.md`, `tests/verdicts.md`, `tests/backend.md`, `tests/source.md`: none.
- `effect/errors.md`, `effect/functions.md`, `effect/layers.md`, `effect/modules.md`, `effect/schemas.md`: none.
- `typescript/typescript.md`: none.
- `principles/`: `arguments`, `comments`, `functions`, `imports`, `module-edges`, `modules`, `names`, `simplicity`, `steps`, `units`, `words`: none.
- `principles/`: `business-rules`, `choices`, `deliveries`, `failures`, `flows`, `module-flows`, `records`, `services`, `writes`, and `deploy/deploy.md`: none; they bind production code or resources, and this part changes neither.
- `workflow/commits.md`, `workflow/commit-scope.md`: none on the two messages (subject form, body width, `Decision:`, `Refs:`, reading order). The breaks they list as seen are the implementer's; I did not repeat them.
- `workflow/pull-requests.md`: inconclusive, as the brief hands over no PR. `workflow/agents.md`: inconclusive, as it binds the session's spawns, not this diff.
- `always/always.md`, `always/rules-for-rules.md`: none.
- `.claude/CLAUDE.md`, `application/CLAUDE.md`, `apps/CLAUDE.md`: none (test levels, a test file's parts in order, support names, message format).

## Runs

All in my own copy, `/private/tmp/claude-501/s/964436684703/scratchpad/l21-review/rules-RA`, an archive of e44ae5cc04 with its own `bun install`:

- `bun --bun vitest run --project unit application/supporting/usage apps/api`: 22 files, 109 passed.
- With the proposed fix made: `bun --bun vitest run --project unit` on the limiter's test, 3 passed; `bunx tsc -b application` printed no error.

Not judged: no file of this part is left unread, except `docs/knowledge/roadmap.md`, read only around its edited line. Not run: the integration case of `refresh-llm-price.use-case.e2e.ts` (no backend run allowed), the lint, the format check, and the breaks the two commit messages list as seen. L21.5 to L21.8 are outside this part.

## The report: rules:kernel-packages

# Rules pass, part two (RK): L21.5 to L21.8 at e44ae5cc04

Three findings, all small: one strict break, one title that claims more than its case sees, one form finding. No bug in the code under test. I ran probes and mutants only in my own copy, /private/tmp/claude-501/s/964436684703/scratchpad/l21-review/rules-rk, over the unit project.

## Findings

- `packages/db/__tests__/db.client.test.ts:30`: `case-owns-its-environment`, "reads nothing ambient (an env file, a developer's settings, a global another case can change)". Strict. `PgClient.layer({ stream })` states no username, so `@effect/sql-pg` falls back to `process.env.USER ?? process.env.USERNAME` (its `src/internal/config.ts:75`). With neither set, the layer fails with "No username configured" and the case is red.
  - Shown: `env -u USER -u USERNAME bun --bun vitest run --project unit packages/db/__tests__/db.client.test.ts` gives 1 failed.
  - Fix: `PgClient.layer({ stream: () => new Socket().destroy(), username: 'test' })`. The same command then gives 1 passed.
- `packages/aws/queue/__tests__/queue-poll.test.ts:314`: `assertion-sees-what-it-claims`, "the comparator sees every field of what it compares". Strict. The new title says the poll "names its queue in each call". The double at `:107` ignores the URL of `getQueueAttributes`, so the poll's first call is not compared.
  - Shown: with that call's `QueueUrl` set to `http://other.test/q` in `queue-poll.ts:113`, `bun --bun vitest run --project unit packages/aws/queue` gives 23 passed.
  - Fix: retitle to "names its queue in each receive, hide and delete, and a batch's entries by their messages' indexes". Recording the read in `asked` instead would change the count in 'waits five seconds between receives …', which counts every call.
- `packages/config/__tests__/writer/config-writer.test.ts:105`: `rule-tested-once-at-its-lowest-unit`, "a rule is tested once, at the lowest unit whose code states it". Form.
  - The removed case 'leaves the file readable and writable by its owner alone' held the final mode of a file that was not there before. That rule is `ConfigWriter`'s own.
  - Its only holders are now two outer units: `runtime/__tests__/common/app-env.test.ts:48` and create-worktree's case.
  - `removed-case-leaves-its-claim-proven` is still met, because both holders turn red and the commit message names them. Only the unit is wrong.
  - Shown: with the writer opening a new file to 0644 after its rename, the config, runtime/common and scripts unit tests give 2 failed, neither of them the writer's.
  - Fix: one line in the writer's first case, which writes a new file: `assert.strictEqual((yield* fs.stat(path)).mode & 0o777, 0o600)`, with the title saying so. Under the same break that case then turns red. The mode assertion at `app-env.test.ts:48` could then go.

## What the brief asked about

- **Do the new unit cases claim what only the backend decides?** No.
  - `deleteMany` dying on `Errors` is the code's own answer to a boundary's answer.
  - `signUrl` checks the method, key, lifetime and signing time the code picks. The library signs in memory, and the case passes with an empty environment (`env -i`).
  - `put` checks a header the code builds.
- **The Debug case on a closed socket:** Postgres decides none of it, and the comment "logged, then fails unsent" is true. In a probe against a listening server, the destroyed socket made 0 connections, while the same client without `stream` made 1 and sent 69 bytes. Its only fault is the username above.
- **Doubles:** each is the plainest kind for its job and holds only its flow's operations.
  - The scripted double in `queues.test.ts` is written in its one case.
  - The recorder of `putObject` dies for a stated reason.
  - No double stores data to read it back.
- **Support removed:** `layerSqsDeliveringOnceTest` and its export are gone and nothing refers to them. `layerMessageQueueTest` and `recordMessages` keep users in the chat's tests.
- **Foreign keys:** each key of the touched tables keeps the case its delete action asks for: a cascade by a parent's delete, and `llm_usages` by the refused delete. The negative counts of `llm_usages` have their accepted zero in `llm-usage.repository.e2e.ts:41-48`.
- **Strengthened cases:**
  - The poll's integration case waits on visible plus hidden messages, so an undeleted batch cannot pass.
  - `run`'s defect is compared by the library's kind and the table it names.
  - The writer's reversed entries show the sort.
- **`case-reads-whole`, `effect-test-is-an-effect`, `effect-test-comparators`, the order of a test file's parts:** no break in any added or changed case.

## Rules, file by file

Read whole:
- tests/backend, doubles, effect, levels, source: none.
- tests/cases: one finding (form).
- tests/verdicts: two findings (strict).
- typescript/typescript, principles/comments, names, words, simplicity, effect/functions, effect/layers, data/repositories: none.
- always/always, always/rules-for-rules, workflow/*: none on the messages of L21.5 to L21.8. Each names the holder of every case it removes.

Subject, Requirement and Applicability read:
- effect/errors: none.
- effect/schemas: none. `PASSWORD: 'p#a ss'` in app-env is a made-up plain entry the case needs.
- effect/modules, principles/units, choices, functions, imports, failures: none.

Inconclusive, only partly read:
- data/models: my output cut it short. The range declares no model.
- data/tables, deploy/deploy, principles/arguments, business-rules, deliveries, deployed-names, flows, module-edges, module-flows, modules, records, services, steps, writes: Subjects only. Those Subjects name production units, and the range changes no production file.

CLAUDE.md files:
- Root, packages, kernel, runtime: none.
- application/CLAUDE.md: not read. The one file under it, `user.repository.e2e.ts`, only loses a case.

Not judged: no integration case was run (`__e2e__` files were read only, and the commits' `make test-e2e` results are taken as stated); type gate and lint not rerun in my copy; the rule files marked partly read above; `application/CLAUDE.md`; L21.2 and L21.4, which are part one's.

## The report: hunt

Hunt pass (H) over 57e5804cb4..e44ae5cc04, L21.

**Verdict:** two lost proofs, both small and neither a wrong outcome in today's code. No flaky case. One title claims a call its double does not record.

**Set-up.** Two copies of my own under /private/tmp/claude-501/s/964436684703/scratchpad/l21-review/: `hunt-new` at e44ae5cc04 and `hunt-old` at 57e5804cb4, each with its own `bun install`. Each mutant was run over the whole unit project in both copies, then edited back. Baseline: 594 passed (new) and 598 passed (old). The step's tree was only read.

## 1. Lost proofs: 65 mutants

| Unit | Red at both | Red at 57e5804cb4, green at e44ae5cc04 | Green at both |
|---|---|---|---|
| Identity middleware, handlers, contract | refusal of a sent cookie sets one; GET /identity recognises instead; usage of another-cased id; 401 declared as a plain struct; contract text without the U+0000 pattern; 401 to 403 | **a refusal with no cookie sets one** | - |
| Meter, period calculator | purpose constant; period's end for its start; openFrom an hour off; usage minted before the period; that one together with a late period start | **the period's now read again after the select** | - |
| Calculator, policies, states | totals up to now; limit not handed on; range swapped; period open at its end; `>` for `>=` on limit and on budget; max for min | - | - |
| Refresh | page read once as the use case is built | - | stored prices read before the transaction; writes outside it (its integration case holds this); update before insert |
| QueuePoll, HandledQueue, buildConsume | failed messages deleted too; no delete when none failed; poll stops after one batch; permit never released; one batch at a time; poll logs unnamed; build context over the run's; undecoded record acknowledged | - | attributes read at another URL (finding 3); no WaitTimeSeconds |
| S3Bucket | batch size 999 | - | `*` and `!` left unencoded; name dropped on a multipart put; media type altered; URL signed with a response override |
| ConfigWriter | header last; temporary file at 0644; chmod 0640; reverse sort; space left bare; hash left bare; temporary file kept on error | - | - |
| AppEnv's file | kept on destroy; secrets left out; space in the path encoded; value cut at a space | - | - |
| ConfigFields | key lower-cased; port maximum 65534; every field defaulted; other key in the error | - | - |
| Where.encode | range needing both bounds; bounds swapped; list sorted | - | a range with `to` alone left as it is |
| DbClient.create | - | - | statement logged past the minimum level (see below) |

Red only at e44ae5cc04, so gained: a transaction opened before the page read; `)` left unencoded in the disposition; one kept key ignored; a statement logged at Trace; its parameters as text. The last two were held at 57e5804cb4 by the integration case that moved.

- **Two contract mutants keep fewer holders.** "401 as a plain struct" and "text without the U+0000 pattern" are now red in the OpenAPI snapshot alone; before, a case was red too. That is a holder, but whoever regenerates the snapshot accepts the break.
- **DbClient's removed Info row.** The Shape owes it no holder. I ran it as a probe in memory. With `logQuery` overriding `MinimumLogLevel`, the Info row is red and the kept Debug case green. The break is contrived, so I raise no finding.
- **Where's removed rows.** Two mutants of its types are refused by the type gate at both commits: a readonly list (in run.repository.ts:70 and :105) and a whole range as a bound (in data-where.test.ts). The claim that the checker holds the types stands for these two.

**Integration cases, read and not run:**
- *Foreign keys:* each removed case has a remaining case that names the same constraint or shows its cascade.
- *`insertCredential` for a user no row holds:* the holders are the cascade and the UniqueViolation case. Code that swallowed `ConstraintError` alone would pass both. It needs a branch the code lacks, and the one caller inserts the user first, so no finding.
- *FileRepository:* the disposition text is held by the new unit case, the name by selectMany and download, and a missing id by the delete case.

## 2. Flakiness and order

- Each of the 19 changed unit files ran 30 times in a row, four files at a time: 0 failures in 570 runs, no warning or error line in the output.
- The whole unit project ran 5 times: 594 passed each time. Two shuffled runs (seeds 1798229990336 and 1798229994376) passed too.
- The queue, db and usage service tests ran 80 times at 16 processes at once: 0 failures.
- **queues.test.ts, two batches:** no race. The second is offered only after the first is handled, and nothing is asserted about the delete the interrupt may cut.
- **Recorders:** every `Ref.makeUnsafe` in the changed files sits inside a case's or a helper's function, none at a describe's level, so no state leaks between cases run at once.
- **TestClock:** the meter's one-second step runs inside its own `select`, on its own case's clock.
- **PgClient on a closed socket:** the same code as a plain Bun script ended 12 ms after its start with exit 0, so no handle stays open. No warning was printed.
- **The poll's ten-second wait (read):** when green it costs one or two 100 ms counts; when red it adds ten seconds, within the 30-second test timeout. It cannot pass early, as an undeleted message still counts as hidden. The later `assert.deepStrictEqual(left, { hidden: 0, visible: 0 })` can never fail: the wait is the real check, and a red run shows a timeout and no counts.

## 3. Cases that could pass for the wrong reason

- **signUrl:** path, `x-id`, date and expiry are what our code hands over, so a wrong method, lifetime or clock is red. A URL signed with an extra response override still passes. The signature's form proves only that something was signed.
- **Price of zero (read):** a table with no checks passes it; the negative rows beside it hold that side, so the pair is sound.
- **Page before transaction:** a page read once at build passes this case but is red in 'reads no stored price and writes none when the page cannot be read'. Writes outside the transaction pass it and are held by the integration case.
- **Page client's read:** the expected value comes from `LlmPricePage.decode`, so a wrong decode passes here; decode has its own cases.
- **put's disposition:** `*` and `!` left bare still pass. No case saw them before either.
- **deleteMany's death, the state's new row, the budget's row past it, the env file's text:** I found no wrong implementation of the claim that passes.

## Findings

- `apps/api/__tests__/chat/chat.handler.test.ts:74` — removed-case-leaves-its-claim-proven — strict — a GET with no cookie, refused with a 401 that also sets `user_secret` → the browser is handed a secret no user holds, and every unit case stays green — shown.
- `application/supporting/usage/__tests__/services/llm-usage-period-calculator.test.ts:31` — removed-case-leaves-its-claim-proven — strict — the clock moves during the read of a user with no open period, and now is read again after it → the period starts a second late, unseen — shown. No user would notice; it is a lost sight of a stated claim.
- `packages/aws/queue/__tests__/queue-poll.test.ts:314` — assertion-sees-what-it-claims — form — the read of the queue's attributes at another URL → green, though the title says "in each call" — shown.

Both fixes for the lost proofs were tried in my copy: green on the present code, red under their break.

Not judged: no integration or system case was run, as the limits require; queue-poll.e2e.ts, refresh-llm-price.use-case.e2e.ts, file.repository.e2e.ts, llm-price.table.e2e.ts, db-transaction.e2e.ts and the removed table, user and db.client cases were read only. docs/knowledge/roadmap.md was read for its changed line alone. Lint and format were not run. The rules were read only where a finding cites them, as the Rules pass owns them.
