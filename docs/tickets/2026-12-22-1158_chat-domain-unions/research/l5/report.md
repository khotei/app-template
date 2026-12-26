# L5's pass: the gathered report, its units of change and questions

L5's read-only pass (`request.md`, parts 238 and 261), run 2026-12-23 on
`refactor/chat-domain-unions-L4` at `f0ec6f42c6` as a workflow of twelve `researcher`s on
`opus high` (2,991,307 tokens, 416 tool calls): one wrote the reference, what the chat module
teaches as patterns with their preconditions; one read each of `kernel/`, `packages/`,
`runtime/`, `apps/` and `scripts/` against it and the rules; a second reader a folder tried to
refute the findings; one gathered them. It changed nothing in the tree. Kept as the agents
returned it; the decisions on it are in `lab.md`, not here.

---

Reference: 30 patterns. Findings kept: 102 (by folder: kernel 17, packages 23, runtime 14, apps 23, scripts 25); refuted: 2.

**Answer.** 102 findings were kept: 69 fit into four units of change, some only in part and six only on the owner's word. The other 33 need no code now. Of the 10 of kind `bug`, 7 are in `scripts/`, mostly checks that run too late or not at all around destroying a stage. Outside the modules the chat's approach carries over as its "any code" half; the half that needs a domain does not apply.

I checked groupings at `f0ec6f42c6` by reading. I ran no test and compiled nothing. Sizes are sums of the readers' estimates.

## 1. The adaptation table

| Pattern | kernel | packages | runtime | apps | scripts |
|---|---|---|---|---|---|
| P1 variant per case | no: tables import no model | no: no model | no: no model | no: the wire takes the domain's unions | no: no record differs by case |
| P2 shared columns, `Never` | no: storage side only | no: supplies the mechanism | no: no stored variants | no: no stored model | no: nothing stored |
| P3 total choice | adapted: over a library's sets | adapted: totality held by a builder's type | as is: tables by stage kind | adapted: over HTTP's and Vite's sets | as is |
| P4 match an Option | as is | as is | as is | as is | as is |
| P5 check returns a `Result` | no: its one check is of an outside answer | adapted: refusals of a file format | no: nothing refuses | no: schemas and use cases refuse | as is: seven checks owe it |
| P6 check and build apart | adapted: a stage's name (left as it is) | no: `write` must check for itself | no: no check before a build | no: decoding narrows | adapted: the "build" is a list of commands or a removal |
| P7 typed status move | no: no status of ours | no: SQS's and S3's life cycles | no: Alchemy's life cycle | no: use cases own it | no: Alchemy's and Docker's |
| P8 tagged outcome | as is: `Answered`, `Unanswered` | no: no such choice | no: a literal picks a row | no: decides nothing | adapted: a list of commands as data |
| P9 maker only for a rule | no: no domain value | no: no business rule | adapted: a name earned by a fact others read | adapted: a step used once stays in its flow | adapted: a name's one form counts as a rule |
| P10 statics of a group | as is | as is | as is, factories left out | as is | as is |
| P11 helper named for its subject | no: no shared helper | as is: this is the generic level | adapted: `common/` is already listed | as is | as is |
| P12 constraint in the schema | as is, for settings | as is | adapted: the kernel's schemas, read here | adapted: the contract's inputs, in one unit | adapted: a stage's kind has no type |
| P13 derived, or compared by a test | adapted: the comparing test sits in chat | as is | as is; Makefile and `package.json` copies lack a test | as is; the poll loop and root id differ | as is; the floci facts lack a test |
| P14 derived shapes | as is | adapted: from a queue or settings | adapted: from a library's props | adapted: from the domain's `.json` | adapted: picks of `AlchemyStage` |
| P15 variant type parameter | as is | as is | as is | adapted: the endpoint names the variant | no: no such function |
| P16 repository without rules | no: application layer only | no: policy is a parameter | no: no record | no: no storage access | no: no record |
| P17 guard in the write | no: only the index is here | no: no rival writers | no: one writer per file | no: no write | adapted: the check sits inside the method that destroys |
| P18 load, decide, act | no: no such flow | as is | adapted: a stack is declarative | adapted: decode, one call, map | as is: where most bugs sit |
| P19 use case per command | no: application layer only | no: application layer only | no: no command | no: a handler makes at most one call | adapted: a command over one service method |
| P20 plumbing on its step | as is | as is | as is | as is | as is |
| P21 uninterruptible follow-up | no: writes no status | adapted: a file and its cleanup | adapted: the e2e template, already listed | no: no status written | adapted: no rule binds a Ctrl+C here |
| P22 started work ends | no: a finalizer does it | adapted: cleanup on any exit | no: no stored mark | no: the use case ends it | no: no stored mark |
| P23 failure settled once | as is | as is | as is | as is | as is |
| P24 error's class and text | as is | as is | no: declares no error | as is | as is |
| P25 decode at the edge | adapted: the tool's words | adapted: the tool's words | as is | as is | adapted: git's and docker's output |
| P26 setting as a unit | adapted: one declaration per writer | adapted: a parameter | adapted: the root that receives them | adapted: what a host decides | adapted: read from the tree's `.env` |
| P27 service only for the context | as is | as is | as is | as is | as is |
| P28 unit per actor | no: no actor | no: no actor | no: no actor | adapted: a handler calls it once | no: no actor |
| P29 names tell the act | adapted: the tool's words | adapted: the tool's words | adapted: Alchemy's words | as is | adapted: the tools' words |
| P30 rule tested once | as is | as is; limits lack cases | adapted; the worker's timeout has no case | adapted: what a handler hands on | as is |

**What the folders' roles change.**
- None of the five folders owns a model, a stored status or an actor, so the domain and use-case patterns stay out. Adding them would break `domain-lives-in-modules`.
- In `kernel/` and `packages/` the "variants" are a library's closed sets, and the edge speaks the tool's words.
- In `runtime/` most work is declaration, so its version of the approach is total tables by stage kind and facts written once.
- In `apps/` the patterns are checked from the other side: a handler decodes, makes at most one call and maps.
- `scripts/` is closest to the chat's flows. It has no transaction and no database guard, so "check before the first change" and "the destroying method checks for itself" carry the weight.

## 2. The units of change

The order is by harm first, then from the inner folders to the outer. The lab already runs builds in turn after L4 and L6 (they share docs). The dependencies below are what would bind without that plan.

### Unit 1: `scripts/`, checks before anything is destroyed
- **Changes:**
  - Checks become plain `Result` functions, and git's output is decoded once into named fields.
  - `make worktree-remove` checks for a lock, and checks again inside `remove`.
  - `make worktree` leaves no link behind when it refuses.
  - `test-e2e` refuses a deploy stage.
  - The false reason about `drift` goes from every text that repeats it.
- **Findings:** scripts-1, 3, 4, 5, 7 to 13, 15 to 18, 19 (the method alone), 20, 21, 23 (its first part), runtime-1.
- **Size:** about 14 source files and 260 lines; about 12 test files and 450 lines; `scripts/CLAUDE.md`, `tooling.md`, `aws.md`.
- **Behaviour:** yes, refusals and messages of four commands. No deployed contract.
- **Depends on:** nothing, except that scripts-23 touches the price command, which runs a `usage` service, so that part waits for L4.
- **Commits:** the checks and the decoding with no behaviour change, then the fixes with their failing tests, then the test forms.
- **Build notes:**
  - scripts-10 comes before scripts-1 and scripts-7.
  - scripts-12 and scripts-13 rewrite the same lines.
  - For scripts-12, `docker ps` needs `--all` and an anchored name.

### Unit 2: `packages/`, the settings writer, the queue's limits, stated types
- **Changes:**
  - The interrupted settings write, and its silent cleanup.
  - Tests for three poll limits and one invariant.
  - `QueueError`'s text.
  - Form fixes in the queue, S3 and codec files.
- **Findings:** packages-1, 2, 3 (as a doc line), 4, 5, 7 to 11, 12 (two names; `DbClient.create` stays), 13, 14, 15 (without its three internal functions), 16, 17 (the two imports), 19 (without the `orDie`).
- **Size:** about 9 source files and 100 lines; about 10 test files and 200 lines, one of them chat's queue double.
- **Behaviour:** small. No leftover `.tmp` file, one new warning, one more sentence in a failed Run's stored text (not served).
- **Depends on:** the codec signatures are used by `usage` and `user`, so it is type-checked after L4 and L6.
- **Build notes:** packages-1, 5, 8 and 9 are all in `config-writer.ts`.

### Unit 3: `kernel/` with `runtime/`, one source per fact and one total choice
- **Changes:**
  - The choice over the provider's error reasons becomes total.
  - Copied facts get one source or a comparing test: ports, dev commands, the 60 seconds, the master user.
  - Stale docs, entries, file names and unused dependencies.
- **Findings:**
  - kernel-1, 3, 4, 5 (three docs), 7, 8, 10 (without the Aurora layer), 14, 15.
  - runtime-2, 3 (option A), 4 (without line 131), 5, 7 (question 7), 8, 9, 11, 12 (the single value), 14, 15.
- **Size:** about 18 source files and 130 lines; about 5 test files and 70 lines, plus 3 renames; one manifest and the lock file; `architecture.md`, `tooling.md`, the roadmap's workaround table, `application/CLAUDE.md:34`.
- **Behaviour:** none, except one tracing span's name.
- **Depends on:** unit 1, as both edit `runtime/app.stack.ts`. Nothing in L4 unless question 1 goes the other way.
- **Why one unit:** `runtime/` is the main reader of the kernel's settings, kernel-4 already crosses into it, and each half alone is small.
- **Build notes:**
  - runtime-2's test must tie each offset to its own make target.
  - kernel-15 still needs an e2e run and a Lambda bundle.

### Unit 4: `apps/`, the contract and what the handlers hand on
- **Changes:**
  - The text limit is counted in one unit, with its edges tested.
  - The narrower answer to an ask.
  - One poll loop instead of two.
  - The missing handler cases, and one unsafe concurrent test.
- **Findings:** apps-1 (the text half), 2, 3 (question 6), 4 (question 7), 5 to 9, 11, 12, 15, 16, 17 (three of its four cases), 18, 19 (its clear parts).
- **Size:** about 12 source files and 50 lines; `openapi.json` and the generated client; about 10 test files and 230 lines; about 12 doc lines.
- **Behaviour:** yes, a longer text of emoji is accepted, and one response type narrows.
- **Depends on:** unit 2, as `pollQueues` calls the queue methods it retypes.
- **Build notes:** apps-8's path assertion does not tell a NUL from a missing key; a stronger case needs the accepted twin.

**Map rows:** I propose all four as rows of L5, in this order. If fewer are wanted, units 1 and 2 hold most of the real harm, and unit 4 holds the one user-facing bug.

### Left out of the units

| End | Findings | Reason |
|---|---|---|
| Owner's question, "no" recommended | kernel-9, scripts-2, scripts-6, apps-21 | see section 3 |
| Roadmap, new entries | apps-13, apps-22, packages-18 | small gain, or an addition nobody asked for |
| Roadmap, one shared entry | scripts-14, apps-14 | both choices are already total. `runtime/` keeps like tables whose rows hold functions or unread settings, so one word in the rule should settle all of them |
| Already on a list, stays there | kernel-6, 11, 12, 13; runtime-13; apps-24; the rest of scripts-23 | no new way out was found |
| Drop | kernel-2; packages-6, 20, 21; runtime-6; apps-20; scripts-24, 25 | no harm present today, or behaviour nobody asked for |
| No code, notes on the catalogue | kernel-16, 17; packages-22, 23; apps-23; scripts-22 | mostly covered by existing rules |

The Map row wants each item ended "in a rule or in code". A dropped strict or form finding therefore still needs a line saying which end it took (`difference-ends-in-rule-or-code`).

## 3. What the owner decides

**1. A provider's answer that arrives cut or unreadable (kernel-9).** Today a cut answer is billed, sent again up to three times, and never recorded.
- A: make the choice total and keep today's behaviour. About 22 lines; the billing gap stays on the roadmap. The owner chose on 2026-12-16 to keep the neighbouring case open (an unreadable answer leaves no row).
- B: also stop the resend and record the request. A user sees a failure where a retry might have worked. The row would be stored with the outcome `timeout`, which is not true. It also stops the retry of some answers already recorded, and it waits for L4.
- **Recommendation: A. Do we only make the choice total now, and leave billing to its own change?**

**2. Commands that refuse more (scripts-1, 3, 5, 12).** `make worktree-remove` would refuse a locked tree, a tree changed while the prompt waited, and a docker that cannot answer. `make test-e2e` would refuse `prod` and `pr-<n>`.
- A: all four. About 60 source lines, git and docker are read twice, and one line of `scripts/CLAUDE.md` changes.
- B: only the lock and the e2e stage. Smaller, but work written during the prompt is still found only after the stage is gone.
- **Recommendation: A. Do we add all four refusals?**

**3. Two worktrees with one stage name (scripts-2).** It happens with `NAME=main`, or with a taken name and `KEEP=1`. The second reader refuted the feared loss of the other tree's database, by reading Alchemy's code.
- A: leave it to the roadmap. The documented "each tree owns its stage" can still be broken by hand.
- B: refuse the name. About 25 source and 40 test lines, for a check nobody asked for.
- **Recommendation: A. Do we leave this check out?**

**4. A stage's kind carried in its type (scripts-6).** This is the chat's "the build takes only what the check hands back", adapted to stages.
- A: only the missing check in `test-e2e`, 2 lines. A later command can forget it again.
- B: a branded type per kind, so a forgotten check fails to compile. About 70 lines, for a command that does not exist yet.
- **Recommendation: A. Do we skip the branded type?**

**5. How the length of a message is counted (apps-1).** The api counts an emoji as two, while the published contract counts it as one. A text of 10,001 emoji passes the contract and gets a 400.
- A: count the text as the contract does, one line. The title keeps its count, which its own doc states on purpose. The missing title limit in the rename request goes to the roadmap.
- B: change the title too. It then allows up to 120 emoji, but the rename request still publishes no limit.
- C: change nothing and accept the 400.
- **Recommendation: A. Do we change the text alone?**

**6. Two names in the HTTP contract (apps-3, apps-21).** The answer to an ask is declared as "a message of either author", though it is always the user's. The endpoint is `retryRun`, while the code below it says `retryMessage`.
- A: narrow the ask's answer and keep `retryRun`. The served bytes stay the same. The endpoint answers a Run, on a `/runs` route.
- B: also rename the endpoint. This changes the operation's name in `openapi.json` and the generated client.
- C: change neither.
- **Recommendation: A. Do we narrow the answer and keep the name?**

**7. Two folds that need the owner's word (apps-4, runtime-7).** `WorkersApp.pollProcess` would become `pollQueues`, run by both the process and the e2e. `ResourceName.buildDeadLetter` would become a line in its only caller.
- A: both. The e2e then runs the process's real loop; the queue's deployed name stays `<queue>-dlq`.
- B: only the first, which removes a real copy.
- C: neither. The poll loop stays written twice.
- **Recommendation: A. Do we make both folds?**

## 4. Bugs

| Id and place | Input | Wrong outcome | Status |
|---|---|---|---|
| scripts-1, `scripts/worktree/worktree.service.ts:190-216` | remove a clean, locked worktree | its stage is destroyed, then git refuses and the tree stays | shown, with a stand-in `make reset` |
| scripts-2, `scripts/worktree/worktree.service.ts:122-163` | `NAME=main`, or a taken name with `KEEP=1` | two trees hold one `STAGE` | shown; the loss of the other's data was refuted by reading |
| scripts-4, `scripts/worktree/worktree.service.ts:165-179` | branch `wt/<name>` exists, or a detached HEAD | git refuses, but the link is left and there is no `.env` | shown |
| scripts-5, `scripts/stage/stage.service.ts:109-113` | `make test-e2e STAGE=prod` | the repair and the e2e run go ahead on that stage | shown with a fake `bun`; the leftover on floci is claimed |
| scripts-7, `scripts/worktree/worktree.service.ts:213` | remove a detached worktree | the message names an empty branch and an incomplete command | shown |
| scripts-8, `scripts/worktree/worktree.service.ts:191` | a mistyped `DIR` | a stack trace instead of a refusal | shown |
| scripts-23, `scripts/llm-price/refresh-llm-price.command.ts:24` | no `.alchemy/app.env` | a stack trace instead of a refusal | shown; already listed |
| packages-1, `packages/config/writer/config-writer.ts:81-86` | an interrupt during the file write | a `.tmp` file stays beside the target | shown: 93 of 1,000 runs, all 93 empty |
| apps-1, `apps/rest-api/chat/chat.http.ts:59` | a text of 10,001 emoji | the contract accepts it, the api answers 400 | shown |
| kernel-9, `kernel/llm/llm-call.ts:38-52` | a 200 with a cut body | sent up to three times, none recorded | shown for the retry decision; the three sends are the roadmap's earlier probe, not rerun; already listed |

scripts-3 (`scripts/worktree/worktree.service.ts:218`) is filed as a rule break but causes the same harm as scripts-1, and it was shown: work written during the prompt is found only after the reset.

## 5. Unverified and unread

**Not run by any reader**
- Any e2e suite, a full `make check`, a deploy, a browser, or anything against floci, AWS or Postgres.
- Most fixes were compiled in scratch copies at most. The fixes for scripts-2 and scripts-12, and most type spellings of packages-15, were not compiled.
- kernel-15: the packages resolve after a fresh install, but the e2e suite and a Lambda bundle were not run.
- runtime-12: that CloudFront silently waits 20 seconds on a misspelt key is not shown.
- runtime-4: floci's default Postgres and the redactor's behaviour were not checked.

**Not read whole**
- `kernel/data/migrations/20261222142056_init/snapshot.json`, `apps/web/shared/api.generated.ts` and `apps/rest-api/openapi.json`. All three are generated; the last two were searched.
- Every other tracked file of the five folders was read, by the readers' own account.
- No folder's reader returned nothing.

**Open for L5 but not in the findings**
- The scope of `principles/arguments.md`, which loads on `kernel/`, `packages/` and `runtime/` though they hold no module. `lab.md`'s Later list assigns it to L5.
- That list also gives L5 the `WhereOf` type (kernel-11) where L4 leaves it. It needs a probe, or the owner's word that review holds the clause.

**Two side effects of the pass to pass on**
- The kernel's reader ran `kill 83074` on a search process it had not started, probably another agent's search for `DOMAIN` in `.env.example` and `docs/knowledge/aws.md`. This was outside its limits. An agent whose search ended early should run it again.
- A `packages/` agent's first test run wrote cache files into the tree's `node_modules/.vite` and `node_modules/.vitest-cache`. Git ignores both, and it reported no tracked file changed.

## Refuted by the second reader
- runtime-10 runtime/templates/lambda-worker.template.ts:64 — P5 and P12 (a value's bound); pulls against behaviour-only-as-asked (strict): The timeout does become 0 for a visibility of a minute or less, but Alchemy does not then interrupt each handling at once. With a timeout of 0 and the 10 s margin, Lambda is configured with 10 s and a grace of 10 s, so the budget is 0 or less and `withInvocationDeadline` runs the handler unguarded. A handling that ends within Lambda's 10 s succeeds; a longer one is killed by Lambda itself without the clean interrupt. So messages do not all end in the dead-letter queue. What is left is that such a queue would silently get a 10 s hard limit with no clean interrupt. No queue has such a visibility today (15 and 2 minutes), and adding a check now is behaviour nobody asked for, so nothing is to be done.
- apps-10 apps/e2e/api/chat.e2e.ts:121-127,183-189,314-320,380-384 — test-support-lives-with-its-users: The repetition is real and the helper compiles, but the cited rule does not ask for it; read from its text it says the opposite. A one-call step stays in each case's own text however many cases of one file repeat it, and a helper is written only where two or more test files need it. Only a setup or a read of several calls may become a function of the file, and `refuseOnDefect` is one catch on one call. As a rule finding it falls. Taste could still favour it, against that clause. Also, only two of the four cases carry the repeated sentence (:182, :379); the other two have longer comments of their own about who loses the race (:108-112, :307-310).
