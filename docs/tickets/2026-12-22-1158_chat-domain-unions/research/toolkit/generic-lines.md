# The generic lines of the lab skill, for `/doctor prompt-audit`

The study (`8-ours-vs-builtin.md`, section 3) counted 47 lines as generic method and recorded only three of them:
`:14`, `:67` and `:328`. Its list of the 47 is in no file of `research/agents-study/`. So the
table below is a new sort by hand (44 lines), not the study's 47: use it as a first guess to set beside the
audit's result. None was cut for being generic. Where the row says "changed", proposal 1 or 3 changed the line
for its own reason (line-map.md has how).

| Old | Named by the study | Now | The old line |
|---|---|---|---|
| 8 |  | SKILL.md:8 | Orchestrate the move in `$ARGUMENTS` from the main session: you read, decide, verify by command, |
| 9 |  | SKILL.md:9 | write `lab.md`, commit and talk with the owner; agents draft each Shape, review it and build the |
| 11 |  | SKILL.md:11 | `agent-model-fits-the-task`. An agent is spawned where author and checker must differ |
| 12 |  | SKILL.md:12 | (`shaper` → reviewers, `implementer` → reviewers) or the work would fill your context (code, |
| 13 |  | SKILL.md:13 | probes, a wide search); a lookup by one command, a read of one file, a finding's decision or a |
| 14 | yes | SKILL.md:14 | line of `lab.md` you do yourself. Knowledge passes through you: each brief carries what earlier |
| 15 |  | SKILL.md:15 | agents settled (the Shape, the decided findings, the declined ones, the owner's words quoted), and |
| 16 |  | SKILL.md:16 | an agent that holds a context is continued by `SendMessage`, not started fresh. The owner leads: |
| 67 | yes | SKILL.md:74 | 6. **Facts are yours, decisions the owner's.** Answer a question from the code and `repos/`, or |
| 68 |  | SKILL.md:75 | hand it to a `researcher`; ask the owner only to decide. A claim is held to |
| 72 |  | SKILL.md:79 | 7. **Done is visible:** a command or link the owner can repeat, `make check` green, and the |
| 218 |  | step.md:8 | whole feature has been played. In an unfamiliar area, run the reference example (the library's |
| 219 |  | step.md:9 | docs, `repos/`) as is, write how into the step's Reference, and propose a budget of reference + |
| 220 |  | step.md:10 | N lines; an overrun stops and asks. A bug's step starts from one command that shows it failing, |
| 221 |  | step.md:11 | found by phases 1 and 2 of `mattpocock-skills:diagnosing-bugs`; that command is its visible check. |
| 232 |  | SKILL.md:202 | - **`research <q>`:** `[R] <q>` in the step's Notes, and a `researcher` in the background, |
| 233 |  | SKILL.md:203 | given the question without the owner's guess and the paths it concerns. At a key |
| 246 |  | step.md:27 | order to read rules from that tree, in the background, so the owner's words reach you. First |
| 247 |  | step.md:28 | tell the owner in a few lines what the step will produce, each file or rule it changes and how, |
| 248 |  | step.md:29 | and that the tree is the agent's until it reports: you commit nothing meanwhile and write only |
| 257 |  | step.md:38 | owner's, else hand it back. An |
| 258 |  | step.md:39 | agent's claim that something cannot fail, is never reached or contradicts an earlier report or |
| 259 |  | step.md:40 | commit is the agent's until a run decides it: run it yourself, judging by the command's exit |
| 260 |  | step.md:41 | status rather than by one expected message, before it reaches the owner or a commit; else relay |
| 261 |  | step.md:42 | it as "<agent> claims, not run". |
| 278 |  | step.md:58 | replaces, as `difference-ends-in-rule-or-code` asks. Re-read the next Map row against the code |
| 279 |  | step.md:59 | just written and the size this step came to, and |
| 328 | yes | review.md:37 (changed) | 3. **A `reviewer` agent per pass below, in parallel**; each brief names its |
| 329 |  | review.md:38 (changed) | pass, the range, its sources, the word limit of 400 and the findings already decided on this |
| 337 |  | review.md:44 | - **Intent**: the step's goal, Shape and Knowledge (for `all`, the Intent, the |
| 338 |  | review.md:45 | Map and Knowledge; for a micro change, the owner's request quoted), the range's files and |
| 339 |  | review.md:46 | their callers; |
| 340 |  | review.md:47 | - **Hunt**: the range's files, their callers and, for a test fake, the adapter |
| 341 |  | review.md:48 (changed) | it stands in for; past ~1,000 changed lines, a reviewer for each ~1,000, split by folder, |
| 342 |  | review.md:49 | each unit with its tests; |
| 364 |  | review.md:70-71 (rewrapped) | no decided findings, so its read is not anchored on yours; each finding is `claimed` until |
| 365 |  | review.md:71-72 (rewrapped) | you read the lines it cites, and one they refute is dropped with those lines quoted. |
| 366 |  | review.md:73-76 (changed) | 4. **Decide** on each finding as its report states it. None is set aside: one you decline ends in |
| 381 |  | review.md:91 | - the feature runs without it: a `Later` line. A `claimed` bug is refuted only by a run: its |
| 382 |  | review.md:92 | input as a test that stays green, quoted. |
| 390 |  | review.md:100 | range held, which the review of a change after it leaves as it is; each `[D:ai]` as one |
| 391 |  | review.md:101 | block (what is wrong, what it leads to, the options with their cost, your recommendation, the |
| 392 |  | review.md:102 | question); each declined finding with its end. On a step's open PR, the report also goes |
| 448 |  | SKILL.md:236 | A lesson is a mistake that recurred in this lab (a stop, a `REVIEW` round, a declined finding). |
