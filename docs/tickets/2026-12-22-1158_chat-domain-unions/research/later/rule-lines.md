# Four instruction lines from the Later list, drafted and reviewed

A `shaper` (`opus high`), a Rules reviewer (`opus medium`), the shaper again; 359,972 tokens.

All four edits stand at `8d0cada51e`. Items 2, 3 and 4 are redrawn from the review; item 1's diff is unchanged. I applied the four together in a fresh copy, and `markdownlint-cli2` with the project's config exits 0. The same run refuses that rule file at 123 lines. The link check of `make docs` was not run.

### 1. The backend-test rule on a module's controllers
- **Checked:**
  - The rule meant is `backend-behaviour-proven-on-the-backend`, the only rule of `.claude/rules/tests/backend.md`. Its Subject binds source and test: "code whose outcome a backend decides, and its test".
  - `make review-rules PATHS=application/core/chat/controllers/user-chat-controller.ts` lists `tests/source.md` and not `tests/backend.md`. The controller's `__tests__` file already loads `tests/backend.md`, so only the source falls outside.
  - The rule names "a read and the write that follows it". `renameChat` and `deleteChat` in that controller each do this.
  - `data/models.md:8`, `data/repositories.md:7` and `data/tables.md:8` already list `application/*/*/controllers/**`.
  - Commit `72103515ae` left this glob out because the owner's OK named two globs. `lab.md` keeps it for the lab's end.
- **Verdict:** edit. The rule can be broken in a controller's source, and it does not load there. Its words "the service or use case that runs the flow" already cover a controller, which `principles/flows.md` calls "a service of its module".
- **Diff:** 59 → 60 lines. With it, `make review-rules` lists `tests/backend.md` for the controller.
```diff
--- a/.claude/rules/tests/backend.md
+++ b/.claude/rules/tests/backend.md
@@ -15,6 +15,7 @@
   - "application/*/*/infra/data/**"
   - "application/**/use-cases/**"
   - "application/*/*/services/**"
+  - "application/*/*/controllers/**"
   - "packages/db/**"
   - "packages/aws/**"
 ---
```
- **Cost:** 60 more lines load on a controller's source. The edit also makes an existing gap visible: no case renames a chat through the controller or the api over the real database (`git grep -i rename` over `apps/e2e` and the chat's `__e2e__` finds one comment, in the repository's own test). The next review of that file can ask for one.
- **Plain:** an agent that edits a controller now sees that its read-then-write flows are proven on the real database, as it already does in a use case.

### 2. A status move and "read right before the write"
- **Checked:**
  - The Requirement (`.claude/rules/data/repositories.md:93-95`) asks for "a read right before the write …, after any call to the outside". Line 96 says only "a record a move of its status made is written under the status it left".
  - That reads two ways: the status condition replaces the fresh read, or it is added to it.
  - The code takes the first reading. `reply-to-message.use-case.ts:149` writes `completed`, made from the Run started before the model's call, under `{ status: [started.status] }`.
  - All five `runs.update` calls outside tests are status moves under the status they left: that one, `:87` and `:92` in the same file, `ask-message.use-case.ts:84` and `retry-message.use-case.ts:58`.
  - A chat has other editable columns, and `cutChat` in the same use case does read it again before its write. So the excuse must stay limited to records that only status moves change.
- **Verdict:** edit. The current sentence stays whole, and the excuse and its limit are added to it. No guard on `updatedAt` comes back.
- **Diff:** 117 → 119 lines.
```diff
--- a/.claude/rules/data/repositories.md
+++ b/.claude/rules/data/repositories.md
@@ -93,7 +93,9 @@
 - **Requirement:** it is made from a read right before the write (`new PlacedOrder({ ...order, note
   })`), after any call to the outside and inside the transaction where one is open; where a rival's
   change must win or must stop the write, the update states that column as read as its condition.
-- **Applicability:** a record a move of its status made is written under the status it left.
+- **Applicability:** a record a move of its status made is written under the status it left, which
+  stands for that read where only such moves change the record (`the order read again after the
+  payment, then shipped` → `orders.update(shipped, { status: [paid.status] })`).
 - **Purpose:** the write puts back every column as the copy holds it, so the older the copy, the
   more changes of others it undoes; one made between that read and the write is still lost, but
   for a column the condition names.
```
- **Cost:** the file is one line under its limit of 120. If a Run later gets a column edited without a status move, the excuse stops covering it and the read must be added.
- **Plain:** an agent no longer adds a second read of the Run after the model's answer, and a reviewer no longer asks for one, because the status condition protects the write.

### 3. The PR's checks after a push
- **Checked:**
  - None of the skill's five files and none of the rules in `.claude/rules/workflow/` says to read a PR's checks after a push. `one-merge-at-a-time` asks for CI only before a merge.
  - The skill defines "done" in rail 7 (`SKILL.md:80`): "`make check` green, and the step's review settled". A step whose CI is red passes it.
  - The practice stands only in the lab's Knowledge ("after each push the PR's checks are read (`gh pr checks <n>`)"), which closes with the lab.
  - `ci.yml` runs on a pull request into any base, so a step's PR into the lab branch has checks too.
  - `gh pr checks --help` gives exit code 8 for "Checks pending", so the line must say "passed", not "read".
- **Verdict:** edit, in rail 7 of `SKILL.md` and not in `branches.md` as I first drafted. It is a step of the process, so the skill is its home. Rail 7 also binds a micro, and names a command already.
- **Diff:** +1 line; `SKILL.md` goes from 238 to 239 with item 4 (a skill has no line limit).
```diff
--- a/.claude/skills/lab/SKILL.md
+++ b/.claude/skills/lab/SKILL.md
@@ -77,8 +77,9 @@
-7. **Done is visible:** a command or link the owner can repeat, `make check` green, and the
-   step's review settled; a case seen only on a stub is not fixed.
+7. **Done is visible:** a command or link the owner can repeat, `make check` green, where a
+   PR is open its checks passed on the last push (`gh pr checks <n>`), and the step's review
+   settled; a case seen only on a stub is not fixed.
 8. **On the owner's word.** Each move starts on it; a PR and its merge wait for it, a merge
    forward (**Branches**) does not.
```
- **Cost:** the session waits for CI before it calls a step done. A step with no PR yet is done as before.
- **Plain:** the session no longer reports a step as done while the CI of its PR is red or still running.

### 4. Who looks things up
- **Checked:**
  - The owner's words (`request.md`, part 52): "span agnet, each review&resrach not even from lab is agent". They were said "while the main session was listing the places of part 51's rename by its own commands". Knowledge records them as "the main session runs neither by its own commands".
  - Rail 6 contradicts this: "Answer a question from the code and `repos/`, or hand it to a `researcher`" sets no width at which the question goes to an agent.
  - The opening paragraph (`SKILL.md:12-14`) already gives agents "a wide search" and leaves the session "a lookup by one command, a read of one file". Whether that fits his words is open: one `git grep` can list a rename's places, which is the act he objected to. The lab's `Later` item names this paragraph too.
- **Verdict:** edit rail 6. The opening paragraph waits for the owner's answer below.
- **Diff:** no line added.
```diff
--- a/.claude/skills/lab/SKILL.md
+++ b/.claude/skills/lab/SKILL.md
@@ -72,8 +72,8 @@
-6. **Facts are yours, decisions the owner's.** Answer a question from the code and `repos/`, or
-   hand it to a `researcher`; ask the owner only to decide. A claim is held to
+6. **Facts are yours, decisions the owner's.** Answer a question by at most one command or
+   one file read, else hand it to a `researcher`; ask the owner only to decide. A claim is held to
    `claim-only-what-was-seen`, a library's to `library-facts-from-the-pinned-version`. A claim an
    owner's decision to delete or reverse work rests on is first checked by a `researcher`, given
    the claim alone.
```
- **Question for the owner:** may the session still run a single `git grep` that lists places? I recommend yes: it costs one command, and an agent's start costs more. If no, two clauses narrow:
  - in the opening paragraph, `a lookup by one command` → `a check of one fact by one command`;
  - in rail 6, `at most one command` → `at most one command that checks one fact`.
- **Cost:** a question that takes two or three commands now costs an agent's start and its tokens. The "outside a lab too" half of his words still has no home in the instructions; the lab's close has to place it.
- **Plain:** the session answers by itself only what it already holds or what one command or one file shows. It still verifies agents' claims by command, and anything wider goes to a researcher.

### Findings decided
1. Item 1, the diff holds: taken. The diff is unchanged, and the missing rename case is now in Cost.
2. Item 2, the sentence can be misread: taken. The current sentence stays and the excuse is added after it. I left out "even after a call to the outside", because "that read" points to the Requirement that says it and the example shows it.
3. Item 2, no `wrong → right` example: taken. The wrong side is the second read after the payment.
4. Item 2, the draft narrowed the line: taken. The limit now sits on the excuse alone.
5. Item 3, rail 7 is the better home: taken, with "where a PR is open" added, since rail 8 has a PR wait for the owner's word and a step can be done before it.
6. Item 3, "it" and pending checks: taken through "passed on the last push". The `branches.md` line is dropped.
7. Item 4, "one lookup" reads three ways: taken as "at most one command or one file read". I left out "of fact", because the rail's title says it.
8. Item 4, my inference was shown as settled: taken. It is now the owner's question, with the second wording ready.

**Unverified:**
- No agent was run with and without any of these lines, so their effect on agents is a reading of the text. Once any lands, `toolkit-replays-on-the-owners-word` has the session ask the owner about replays.
- The example `orders.update(shipped, { status: [paid.status] })` was not compiled; it copies the form of the `runs.update` calls.

The edited copy is `/private/tmp/claude-501/s/964436684703/scratchpad/later-rule-lines/shaper/copy2`. Nothing in the repository or its worktrees was changed.

## Unverified

- I did not run markdownlint or make docs: the main checkout has no markdownlint-cli2 binary at node_modules/.bin. For items 1 and 2 I checked line counts, and for item 2 the line width as well. The shaper's exit 0 on the four edits together is his claim.
- I ran no agent with and without any of these lines; every two-ways reading comes from the text alone.
- The CI failures behind item 3 (twelve pushes reported green, `make test-unit` red on 7 of 8 runs) are confirmed only in the session's memory note, which calls them the session's own lesson and not the owner's words. I did not check them on GitHub.
- The example `orders.update(shipped, { status: [paid.status] })` was not compiled, in the draft or in my replacement.
- The status condition stands for a fresh read only if a record never returns to a status it left. That holds for a Run by RunFactory's moves; I did not test it for other records.

## The findings

- item 1 [holds]: The verdict (edit) and the one-line diff stand as written. The controller's source falls outside .claude/rules/tests/backend.md, while its test already loads it. The rule can be broken there, because renameChat and deleteChat each read and then write. The Requirement's words "the service or use case that runs the flow" cover a controller: .claude/rules/principles/flows.md:71 calls that unit "a service of its module, not a transport's controller". || shown: I ran make review-rules in my copy. For application/core/chat/controllers/user-chat-controller.ts it listed tests/source.md and not tests/backend.md; for its __tests__ file it listed tests/backend.md. With the glob added, it lists tests/backend.md for the source. The file is then 60 lines. data/models.md, data/repositories.md and data/tables.md already carry the same glob. Commit 72103515ae left this glob out only because the owner's OK named two globs. || fix: None to the diff. One addition to the Cost line for the owner: the test gap exists today and the edit only makes it visible. I found no case for a rename through the controller or the api in application/core/chat/__e2e__ (no controllers/ folder) or in apps/e2e/api/chat.e2e.ts; only ChatRepository.update has its own cases. The next review of this file can therefore ask for one under a strict rule.
- item 2 [reads-two-ways]: The verdict (edit) is right, but the drafted sentence can be misread. "A record that only moves of its status change" parses first as "a record that only moves", or as "moves of its status change", because "change" reads as a noun. "Is not read again" then sounds like a ban on any second read, when it is meant as an excuse from one. || shown: I read the draft against the Requirement at .claude/rules/data/repositories.md:93-95 and the current Applicability at :96. The gap is real: line 96 names the condition but does not say that it replaces the fresh read. The code takes the excused reading: all five production runs.update calls are status moves that pass the status they left (ask-message.use-case.ts:84, reply-to-message.use-case.ts:87, :92 and :149, retry-message.use-case.ts:58). || fix: Keep the current sentence and add only what it lacks (119 lines, widest line 98):
- **Applicability:** a record a move of its status made is written under the status it left, which
  stands for that read, even after a call to the outside, where only such moves change the record
  (`the order read again, then shipped` → `orders.update(shipped, { status: [paid.status] })`).
- item 2 [rule]: line-read-two-ways-has-an-example (strict) asks that a line readable two ways show the meant reading as `wrong → right`. The draft gives only a right form, orders.update(shipped, { status: [paid.status] }). A reader who does read the record again would write the same call, so the example does not settle the question the edit exists to settle. || shown: .claude/rules/rules-for-rules/layers-and-form.md, line-read-two-ways-has-an-example, Requirement: "one example shows the reading meant: `wrong → right` in the line, or after the rule's block a `diff`". || fix: Use the example in the replacement above, whose wrong side is the second read.
- item 2 [not-minimal]: The draft narrows the line as well as clarifying it. Today every record made by a status move is written under the status it left. The draft says so only for records that nothing but status moves change, so an order that also has an editable note loses that sentence. The harm is limited, because concurrent-rule-is-a-guard-in-the-write still asks for the status guard, but the change of scope was neither asked for nor listed under Cost. The shaper's limit itself is right and should stay, on the excuse only: without it, a stale copy would undo a rival's edit of another column. || shown: I compared repositories.md:96 with the drafted line, and read .claude/rules/principles/writes.md, concurrent-rule-is-a-guard-in-the-write, Requirement: "an update conditioned on the status the record must still be in". || fix: The replacement above keeps the first clause whole and puts the limit on the excuse alone.
- item 3 [not-minimal]: The gap is real and the skill is the right home, but branches.md is not the best line. The skill defines "done" in rail 7 of SKILL.md: "`make check` green". The draft leaves that line as it is, so the skill would define green in two places, and rail 7 would still pass a step whose CI is red. The draft also leaves out a micro's PR, as the shaper admits, although rail 7 binds micro and macro alike. || shown: I read all five skill files and .claude/rules/workflow/. SKILL.md:80 reads "**Done is visible:** a command or link the owner can repeat, `make check` green, and the step's review settled". one-merge-at-a-time asks for CI only before a merge. git grep for "pr checks" and "checks --watch" over .claude and docs/knowledge finds nothing. || fix: Edit rail 7 in place of branches.md (+1 line; a skill has no line limit):
7. **Done is visible:** a command or link the owner can repeat, `make check` green, a PR's checks
   passed on its last push (`gh pr checks <n>`), and the step's review settled; a case seen only on
   a stub is not fixed.
- item 3 [reads-two-ways]: If the line stays in branches.md, "a PR's checks by `gh pr checks <n>` after each push, before you call it green" has two weak points. "It" could be the PR, the push or the step. An agent that runs the command right after a push has "read the checks" while they are still pending, and nothing says they must have passed. The clause also lengthens a sentence that already joins the fetch to the `git switch` condition. || shown: gh pr checks --help lists "Additional exit codes: 8: Checks pending" and a separate --watch flag, so the plain command returns before the checks finish. || fix: Say "passed", as the rail 7 wording above does. If branches.md is kept, make it a sentence of its own: "A pushed round is green once its PR's checks pass (`gh pr checks <n>`)."
- item 4 [reads-two-ways]: Editing rail 6 alone is a fair verdict, since "Answer a question from the code and `repos/`, or hand it to a `researcher`" gives no test for choosing. But "Answer a question by one lookup, else hand it to a `researcher`" can be read wrongly in three ways. (a) "One lookup" matches only the opening's "a lookup by one command", so "a read of one file", which the opening lists apart, looks excluded. (b) A question answered from what the session already holds needs no lookup, yet literally goes to a researcher. (c) It can mean "try once, then hand over". || shown: SKILL.md:13-14 lists "a lookup by one command, a read of one file" as two separate permissions; rail 6 is at SKILL.md:75-76. The rest of the skill still lets the session verify by a command: the opening, step.md ("run it yourself") and review.md step 4. || fix: "Answer a question of fact by at most one command or one file read, else hand it to a `researcher`; ask the owner only to decide." Rewrap the paragraph to 100 columns. This allows no lookup, one command or one file, and nothing wider.
- item 4 [wrong-fact]: "One lookup is not research, so this fits" is the shaper's inference, presented as settled. The owner said part 52 while the session was listing a rename's places by its own commands, and one such listing can be a single `git grep`. The opening's "a lookup by one command", which the draft keeps, can therefore still permit the act he objected to. || shown: request.md:853-857: "Said while the main session was listing the places of part 51's rename by its own commands." lab.md:13131-13132: "the main session runs neither by its own commands". The lab's own Later item (lab.md:16798-16801) names the opening paragraph as well as rail 6. || fix: Keep the edit to rail 6 alone, but show the owner this as the open point, with one question: may the session still run a single `git grep` that lists places, or only a command that checks one fact? If he says no, the opening's clause changes too: "a lookup by one command" becomes "a check of one fact by one command".
