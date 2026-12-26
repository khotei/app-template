# The experiment: one free review of L3.5 to L3.11

An agent's report, as returned (workflow `own-agents-vs-builtin-study`, six agents `opus`,
989,983 tokens in all, read-only).

```json
{
 "approach": "I worked mostly alone. The range is small (about 290 lines each way), and nearly every question it raises could be answered by running something.\n\n1. I read the seven messages, the L3 Shape (I stopped at \"### Notes\") and the whole diff.\n2. I called the built-in `code-review` skill once: high effort, on the range, with nits and pre-existing bugs included. It ended with \"this skill ended without a final reply. No report is included\", so it contributed nothing and I did not retry it.\n3. I ran `make review-rules BASE=92117e7f2b` and read about 20 of the rule files it lists. I did not open the other listed files, such as effect/layers, principles/steps and data/models.\n4. I exported the range's last commit with `git archive` into my scratchpad and ran the chat unit cases, the full unit suite, `effect-tsgo -b` and `bun lint application`. I then broke single lines (mutations) to see which tests or types notice.\n5. I exported each of the seven commits separately and replayed most of the \"Seen\" claims in the messages.\n6. I grepped docs, README sources and rules at 555b35fc80 for names and facts the change makes false.\n\nNot used:\n- `security-review` and `simplify`: there is no new attack surface, and `simplify` edits code.\n- The third-party review skill: it needs subagents.\n- Subagents: I had no tool to spawn them.\n\nHow blind this was: I did not open the forbidden files. My session context did show the subjects of some later commits (L3.13 to L3.17). One of them, \"Name the Run limit's wrong key alone at start\", points at finding F2, so F2 is not fully blind. I confirmed it with my own probe.",
 "findings": [
  {
   "id": "F1",
   "where": "application/core/chat/use-cases/retry-message.use-case.ts:55 and application/core/chat/use-cases/ask-message.use-case.ts:74 (L3.10, L3.11); tests in application/core/chat/__tests__/use-cases/",
   "problem": "No unit test checks whose chat the ask and the retry read. L3.10 rewrites both reads to spell out `{ id: where.id, userId: where.userId }` and gives a reason for it (an extra field never reaches the statement), but no case asserts the where handed to `ChatRepository.getOne`. If either read used another user's id, every unit test would stay green. The gap is older than the range. However, L3.10 edits exactly these lines, and L3.11 removes the retry test's `recordChatReads`, the recorder that already kept the where. The message's 'the chat's read under another user: 3 failed' holds for `ChatContextReader` only, and the message does not say so.",
   "evidence": "SHOWN. In a scratch copy of 555b35fc80 I replaced `where.userId` with a foreign id in both reads: `bun --bun vitest run --project unit` gave 87 files, 550 passed, the same as unbroken. Each mutation alone gave 191 of 191 chat cases passing. The same mutation in chat-context-reader.ts gave 3 failed, 188 passed, which is the number the message quotes. `StrangerApiClient` is used in only one e2e case, the delete (apps/e2e/api/chat.e2e.ts:145), so no e2e sends a stranger's ask or retry. Limit of the harm: `ChatWhere` requires `userId`, so leaving it out does not compile, and a wrong id would probably break the owner's e2e journeys (claimed, no e2e run). Rule: `rule-tested-once-at-its-lowest-unit` (form), a use case's test checks 'what it hands its boundaries'.",
   "fix": "In each use case's ordering case or first case, record the read and assert `[{ id: chat.id, userId: owner }]`, as chat-context-reader.test.ts:71 does. `recordChatReads` already returns the wheres. Passing a where with an extra field (a title) would also cover the decision's stated reason.",
   "severity": "test-gap"
  },
  {
   "id": "F2",
   "where": "application/core/chat/infra/settings/user-run-limit.ts:9-19; pinned by application/core/chat/__tests__/infra/settings/user-run-limit.test.ts:44-48 (L3.9)",
   "problem": "When the owner turns the limit on but forgets the count, or sets it to 0, the startup error first blames the correct key. It says the toggle was expected to be \"false\" and only then reports the missing count. An owner who follows the first line turns the limit off. The behaviour predates the range, but L3.9 rewrites this schema and its new test fixes both paths as the expected result.",
   "evidence": "SHOWN by a probe over `UserRunLimit.layerFromConfig`. With `USER_ACTIVE_RUNS_LIMIT_ENABLED=true` alone the error is `SchemaError(Expected \"false\" | undefined at [\"USER_ACTIVE_RUNS_LIMIT_ENABLED\"] / Missing key at [\"USER_ACTIVE_RUNS_LIMIT\"])`. With the count at 0 the toggle line appears again, followed by 'Expected a value greater than 0'. The same probe on the commit before L3.9 (553660e3b2) prints identical text, so this is not a regression. The usage setting's test pins the same pair of paths.",
   "fix": "Choose the shape by the toggle first, then decode only that shape (read the toggle, then the count when it is `true`), so only the wrong key is named. Change the test row to `paths: [['USER_ACTIVE_RUNS_LIMIT']]`. The usage module's settings have the same flaw.",
   "severity": "bug"
  },
  {
   "id": "F3",
   "where": "docs/knowledge/roadmap.md, section 'From `spend-limits`' › Limits, the bullet 'The toggle's union and its read into an `Option` have three copies' (L3.9)",
   "problem": "The added words 'which usage's two follow in L4' point at the wrong step. In this section, L-numbers are steps of the finished `spend-limits` lab, and the same bullet opens with '(L4, L5, L7; Design)' in that sense. A reader will take 'in L4' as spend-limits' L4, which is already done, not as L4 of `chat-domain-unions`.",
   "evidence": "SHOWN by reading roadmap.md at 555b35fc80. The section heading is at line 870 and the bullet is near line 985. Neighbouring bullets use 'L6's line', 'Design of L4' and 'since L6' for the spend-limits steps. The L3.9 message uses 'until L4' for the current lab.",
   "fix": "Name the lab: 'which usage's two follow in L4 of `chat-domain-unions`'.",
   "severity": "stale-doc"
  },
  {
   "id": "F4",
   "where": "Commit 555b35fc80 (L3.11), first paragraph of the message",
   "problem": "'the transaction only added a round trip before and after it' is slightly too strong. `RunRepository.insert` does more after its statement: it decodes the stored row and dies if that fails. Inside the transaction such a failure rolled the insert back. Now it would leave a committed queued Run with no event sent, and the chat would stay busy. The message names only the lost-process case as a cost.",
   "evidence": "CLAIMED, read from the code and not run. In application/core/chat/infra/data/run.repository.ts, `insert` calls `db.insert(runs).values(row)`, then `SchemaRowCodec.decodeUnknownOne(...)`, which ends in `Effect.orDie`, then `Effect.fromOption(made).pipe(Effect.orDie)`. packages/db/db-transaction.ts wraps the whole effect in `sql.withTransaction`. In practice this is close to unreachable, because the row was just encoded by the same variant. Dropping the transaction is the owner's decision and is not questioned here.",
   "fix": "No code change needed. Since the commit is already shown, correct the sentence in the PR description, for example: 'and would have rolled back a failed decode of the row it had just encoded'.",
   "severity": "message-fact"
  },
  {
   "id": "F5",
   "where": "application/core/chat/domain/run/run.model.ts:142 (after L3.8)",
   "problem": "The doc of `activeRunStatuses` still says 'as a read's where names them'. L3.8 removed statuses from the Run's read, so only the count and an update's guard take them now. The same commit corrected this very phrase in database.md ('a Run's statuses' became 'a count's statuses') but left the comment.",
   "evidence": "SHOWN. `git grep activeRunStatuses 555b35fc80 -- application apps kernel`: the only production use of the model's constant is `runs.count({ status: activeRunStatuses, userId })` in run-limiter.ts:46. `RunWhere` is now `Pick<Run, 'chatId' | 'id' | 'userId'>`. It is arguable, as a count can be called a read.",
   "fix": "Change it to 'as a count's where names them'.",
   "severity": "nit"
  },
  {
   "id": "F6",
   "where": "Commits 181e944058 (L3.5) and 553660e3b2 (L3.8)",
   "problem": "Each commit holds two independent changes. L3.5 moves the type `RunFields` to another file and also rewrites how `RunNotFoundError` builds its text, plus an unrelated test helper in reply-to-message.use-case.test.ts. L3.8 removes the read's status generic and also makes the update's status required. The L3.5 subject needs an 'and' to describe itself. Neither message records this as a departure from `one-change-per-commit`.",
   "evidence": "SHOWN from the diffs: in each pair, either half compiles and reads without the other, and they share only a file. Mitigation: the L3 Shape planned units 1 and 4 with this grouping, and both commits are green (184 and 183 chat unit cases pass in per-commit copies). The rule's strict part, whole and green with one author, is met; only 'one deliverable unit of change' is in question.",
   "fix": "Leave the history as it is, since shown commits are not rewritten. In the next Shape, give a type move and a behaviour-neutral rewrite separate units.",
   "severity": "nit"
  },
  {
   "id": "F7",
   "where": "application/core/chat/__e2e__/infra/data/run.repository.e2e.ts:237 (L3.8)",
   "problem": "The case 'reads a completed Run by its id' lost its reason and was only renamed. It used to show that a read with no statuses returns a Run of any status. With the status parameter gone, it repeats what other cases in the file already check.",
   "evidence": "CLAIMED from reading; no e2e was run. The old title was 'by its id with no statuses reads a completed Run'. In the same file, 'to completed stores the reply and its usage, read back as the completed Run' already asserts `getOne(keyOf(started))` equals the completed Run, and the first `getOne` case covers the lookup by id, chat and owner.",
   "fix": "Delete the case, or keep it only if the insert of an already completed Run is what it is meant to prove, and title it for that.",
   "severity": "nit"
  }
 ],
 "verdict": "The range is sound: I found no regression in behaviour, and nothing here blocks it.\n\n**Worth fixing**\n- F1: nothing in the unit suite notices if the ask or the retry reads another user's chat. This is the most useful fix.\n- F2: a misleading startup error, older than the range, which the new test now locks in.\n- F3: one roadmap line that points at the wrong lab's step.\n\nF4 to F7 are small.\n\n**Checks on the final commit, in a scratch copy**\n- The type check and `bun lint application` are clean.\n- 550 of 550 unit tests pass, 191 of them in chat.\n\n**Commit messages**\nEvery number I replayed matched:\n- the chat case counts I compared (184, 183 and 191);\n- the failing runs quoted for L3.5, L3.6 (old policy), L3.7 (check skipped), L3.9 (old off shape) and L3.10;\n- TS2741 and TS2345 for L3.8;\n- L3.11's 10 passes over the old code and with the transaction put back.\n\nA third key in `RunNotFoundError.where` does fail the type check, as L3.5 intends.\n\n**Not reported as findings**\nThe departures the Shape lists as decided by the owner: the retry without a transaction, `RunFactory` choosing an outcome, `Match` over an object pattern, and `buildStartOutcome` taking the class. The Shape's open question 2 (should `Started` carry its next Run too) is also left out, because it was already put to the owner.\n\n**Not checked**\n- Any e2e run, or `make check`: both were forbidden. The messages' e2e and lint-file counts are therefore unverified.\n- L3.7's 'another cause: 3 failed', L3.6's `>` and missing-`fromResult` runs, L3.9's 'over the code before: 8 passed' and its two bound mutations.",
 "effort": "No subagents: I had no tool to spawn them. About 25 tool calls, one of them the `code-review` skill, which returned no report.\n\n**One slip in the real tree, now undone.** While linking dependencies into my scratch copy, a shell alias on `ls` made my loop create two stray symlinks inside the repository's untracked `node_modules/.bun`: `vitest/vitest` and `drizzle-kit/drizzle-kit`. I identified them by timestamp and target and removed only those two. A follow-up search found no others, and I changed no tracked file. `git status` shows a modified request.md and a new `research/agents-study/` folder; neither is mine. Two similar older links dated Nov 24 (`typescript/typescript`, `markdownlint-cli2/markdownlint-cli2`) were there before, and I left them.\n\n**What I would have wanted**\n- A `code-review` run that returned a report, so its findings could be compared with mine.\n- A way to spawn one independent reviewer for a second opinion on the findings.\n- Permission to run the repository e2e in an isolated stage, to confirm F7 and the retry race without a transaction."
}
```
