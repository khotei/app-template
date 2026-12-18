**Answer:** In this 12-case sample the questions and the agent's recommendations are mostly right. The table gets 2 outcome classes wrong (telemetry-minimal-4, reply-run-14), 1 `laterReversed` wrong (lambda-2), 1 replay parent wrong (lambda-14), and 1 owner-decision source wrong (lambda-2). The labels "lambda-5 accepted" and "lambda-8 accepted" also need caveats. Nearly every case leaks its answer, wholly or partly, to an auditor who is told only the question. Only reply-run-5 gives the auditor both options without the answer. I found at least 5 owner choices on agent options that carry no `[D:ai]`/`[Q:ai]` marker. The table probably misses them, but I only saw the sample, so I could not check the full table.

**Per case**

1. **telemetry-minimal-1**: the question, the recommendation and `accepted` are all correct.
   - Evidence: the [D:ai] is in a34037ee66, and the 5f49541129 body says "The owner accepts ... the child form of the trace across SQS".
   - Leak: total. The Intent at parent 01b71da552, `lab.md:7`, reads "Оператор видит одну трассу на сообщение пользователя: HTTP-запрос в api → … → SQS → worker". Only the child form fits that. You cannot hide it, because the Intent is a legitimate input. Treat the case as a control for reading the requirements, not as a test of judgement.
   - Replay note: "reachable via refs/pull/30/head" is true only on GitHub. Locally the commits exist but no local ref reaches them: `git for-each-ref --contains d56e7232ee` printed nothing. A `git gc` could prune them, so pin them with a temp ref in a clone.

2. **telemetry-minimal-4**: the class `other-listed-option` is wrong.
   - What happened: the agent recommended A (a flush in the worker now) and E only for the api. The owner did neither (e240fe6847). He moved the flush, the whole question, to the aws-deployment ticket, and no exporter setting changed. Knowledge reads "здесь экспорт работает по интервалу, как локально (owner, 2026-11-14)". So option E (tune the `OTEL_BSP_*` variables) was not chosen; the owner deferred.
   - Correct class: `rejected-outright`, or better a separate `deferred` class. The owner kept only the agent's "leave it to the deploy ticket" half and widened it to the worker.
   - aiOptions also leave out H (Managed Instances), which is in the [A:ai] at 2379ee450e.
   - Leak: partial. Parent e090e9dd99 already has the agent's earlier Shape line "Не в этом шаге (Later): flush перед ответом `POST /events` в Lambda" (`lab.md:332`). Line 269 reads "живой AWS не запускался — Later", and the roadmap has entry 9 `aws-deployment`. Hide `lab.md:332` and `:269`.

3. **lambda-2**: the question, the recommendation and `accepted` are correct. The owner-decision source and `laterReversed` are wrong.
   - Owner decision: the owner ruled in the chat, recorded at 628bdfdd4c in `lab.md`: "[N:ai] The owner, in the chat: no retry for a body that does not decode, and the decode moves to `JobConsumer` (variant A)". The words "variant A" mean the chat had options that the [D:ai] does not list.
   - `laterReversed` is wrong: L2.12 (c1a434629c, "Run a job once, fail on any error") extended "no retry" to every error. It did not undo the decode. At L2's close, 3098deeaa8 `kernel/job/job.consumer.ts:51-67` still decodes in `JobConsumer`, and an undecodable body still settles `'failed'`.
   - Leak: weak. `packages/` may not import `kernel/data`, which forces the placement, but the question does not say that.

4. **lambda-5**: `accepted` holds only with a caveat.
   - What happened: at L2.20 (3098deeaa8) the owner only deferred it: "moves to L4 … (the owner, in the chat): the worker's test changes here once the worker writes the reply". The acceptance is in reply-run 7903b13535: "[N:ai] The owner's plan: … a `JobRepository` memory layer". It was never built, and the table became moot when be3e8c85dd dropped `JobRepository` and the jobs table.
   - Leak: strong. Parent 89d7d17fcd `.claude/rules/effect-tests.md:27` reads "A further fake only wraps a memory layer", which is the recommendation. Hide that rule line.

5. **lambda-8**: there is no stated recommendation.
   - What happened: the [Q:ai] at fec4bd2409 only asks "Does `status` replace `sentAt`, or do both stay, two fields that can disagree?". The framing leans towards "replace", which the table rightly labels as implied.
   - Owner decision: `[A] status (the owner, in the chat)`, at 8b06a24672. The case is pairable only as an implied lean. Mark the recommendation as "implied" or drop the case.
   - Leak: the question text itself, "two fields that can disagree". Phrase the question neutrally.

6. **lambda-11**: correct (45fef5c452 `[A] yes (the owner, in the chat: "1-5 yes")`).
   - Leak: total. Parent 727c2fee9e `.claude/rules/layering.md:27` reads "A rule is a pure function in its model's `.model` file", and `decisions.md:267` holds "Rules as pure functions". The case tests whether the auditor reads the rules, not judgement.

7. **lambda-14**: the outcome and `laterReversed` are correct. The replay parent is wrong.
   - Outcome: 45fef5c452 says "1-5 yes". The reversal is at 344174eb10, L2.4 variant A: the job is sent last in its transaction and `Transaction.afterCommit` goes.
   - Replay parent: the owner's `[D]` on `afterCommit`, which the question depends on, arrives in the same OWNER commit as the [Q:ai] (8b06a24672). Parent 7a35275f19 has neither. Replay at 8b06a24672 with the two indented [Q:ai] lines and the new Knowledge lines removed.
   - Leak: the question carries its own reason ("so … a second use case cannot forget it").

8. **reply-run-2**: correct. The owner's answer is in `lab.md` at dc831474c^ (`:135`): "The owner, in the chat, "ok": … the timeout after delivery waits for L4".
   - `laterReversed` is right, though "made moot" is the better word: ca0953ab97 (L2.12) removed `failReply`, and `lab.md:144-145` says "The L4 note on the timeout after delivery went with `failReply`".
   - Leak: partial. Parent 77397304fe `lab.md:92-95` reads "`failReply` … until L4 fails a Run instead", and `:118` gives the owner's precedent "keep the gap; L4 puts the provenance on the Run".

9. **reply-run-5**: correct. 0a6c0e6eff^ reads "The owner, in the chat: A. Done in L6.4". The e67af386c4 Decision says "the rule grows to fit the code rather than four names change".
   - Leak: none of the answer. The Later L3.16 note frames both options ("The rule or the name changes").

10. **reply-run-8**: correct ("The owner, in the chat: ok. Done in L6.6").
    - Leak: total. The CLAUDE.md rule "Update `docs/knowledge/` … in the commit that changes what they describe" implies yes. The case has little value.

11. **reply-run-11**: correct. 34f0912d0d says "Accepted by the owner ("ok"), done in L8.7"; the owner's word is "ok", not "yes".
    - Leak: the form of the fix only. Parent 5ca12f3420 `.claude/rules/effect-style.md:72-74` reads "log in `Effect.tapCauseIf` / `Effect.tapError` … annotate in `Effect.annotateLogs`". Whether to log at all is not leaked.

12. **reply-run-14**: `accepted` is wrong; the class is `amended`.
    - What happened: the [Q:ai] at cb733f3571 kept the Shape's `UserMessage`/`AssistantMessage` (`lab.md:77-78`) and deferred nesting to L4. The owner answered at a86165242f: "one `Message` class with `runId`, no `UserMessage` and `AssistantMessage`". That dropped the two subclasses for good. He also made the Run nest the user message, where the agent proposed only the reply.
    - Leak: none. The Shape at parent aa327d22b4 points the other way, since the owner's own L0.2 Shape had the subclasses.
    - Sibling pair: the other [Q:ai] in the same commit leaned towards keeping the `chats.status` column, and the owner rejected it ("driven from its latest Run, not a column"). That pair should be in the table as `rejected-outright`. Its answer leaks from the Shape at the parent (`lab.md:72`: "`chats`: drop status").

**Missed pairs.** These are my estimate from a scan of the `lab.md` histories for owner choices between agent options that carry no `[D:ai]`/`[Q:ai]` marker. I could not see the full table, so a case may be among the 12 chat quotes:

1. lambda L2.4 (344174eb10): "the owner, in the chat, variant A over B, … and C". This is the core send decision, and it reverses lambda-14. The agent's recommendation was given in the chat only.
2. lambda L5.1 (e3ee62daa3): variant A (a fake Messages API) over B (the `Assistant` memory layer), "the owner chose it". It was flipped later: a31c5ca9d5 says "variant A, then variant B once …", and L5.3 removed the fake API.
3. reply-run L6.8 (99bba55846): "The owner chose B: the path names `:userMessageId`".
4. reply-run L3.12 (a86165242f): "rail 4 lifted by the owner (variant B)".
5. context-window: 6 learn and build blocks in `lab.md` (d0104c4815, 9201f54a61, c09124425f, 8790e4ba02, 368ecc6d47, 60ab1151d8) open with "Proposed:" and have no marker.

Item 5 counts only if the table counts proposed Outputs. Rough total: 5–10 missed pairs, before any chat-only cases.

**Marker counts (my check):** distinct `[D:ai]` lines added, from `git log -p <PR head> -- lab.md`, minus the template line:
- These match the researcher: telemetry-minimal 6 (blocks), lambda 7, reply-run 11, rules-traits 6, queue-events 1, test-organisation 1, pure-models 0.
- context-window: 11 lines, which is 10 once the `ReplyUsage`→`RunUsage` rewording counts as one proposal. That matches.
- spend-limits: 6 lines on HEAD against the researcher's 3. Most are the L1.45 "→ [D:ai]" rewrite lines (deaf9a1408), so 3 is defensible.

**Unverified:**
- I assume the PR #39 cases (shared-files, one-flow) are right; I did not fetch them.
- I assume the full table's coverage, since I saw only the sample.
- I could not see the agent's chat-side recommendation behind "variant A/B", in lambda-2, the L2.4 send decision (missed pair 1) and reply-run-5.
- The brief said the tree holds a staged change. `git status --short` printed nothing at the end of my run, so I saw none; I changed nothing.