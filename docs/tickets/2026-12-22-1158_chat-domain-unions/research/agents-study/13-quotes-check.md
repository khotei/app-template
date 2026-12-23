# The quotes reopened, and what Anthropic removes with each model

An agent's report, as returned (one `general-purpose` agent, `opus medium`, 147,864 tokens,
read-only): each quote the two studies rest on, reopened on its page on 2026-12-23.

Everything was opened today (2026-12-23). Of the quotes you listed, one is on a different page than cited (11b) and one is only partly supported (1c). The rest are on their pages; 4b, 8c and 9 were your paraphrases, so I give the real text.

## Verdicts

**1. Unhobbling agent harnesses** (Lance Martin, Dec 08, 2026)
- **(a) FOUND VERBATIM**, as consecutive bullets under "Multi-agent". Before: "Tell Claude when sub-agent delegation is worthwhile." Then: "Avoid mandatory delegation. / Let Claude divide work by the context each part needs. / Avoid fixed sub-agent roles (e.g., roles that mirror your org chart)." After: the next heading, "Resource signals and persistence".
- **(b) FOUND VERBATIM.** Before: "Give Claude the goal, the reasons behind it, and completion criteria." Then: "Avoid prescribing steps unless their order or completeness matters." After: "Remove outdated rules."
- **(c) FOUND, with one correction.**
  - Specialist: "requiring Claude to send fact-finding to a specialist, rather than just making one available, raised cost per ticket by ~55%." The baseline is the same harness with the specialist optional. The text gives no accuracy result for this case.
  - Reviewer: "a reviewer that checks every tool call raised cost per ticket by ~89% and didn't improve accuracy". "No accuracy gain" therefore belongs to the reviewer only.
  - "Toy support-desk benchmark" is the post's own wording.
- **(d) FOUND here and in an earlier source.**
  - This post: "For models like Claude Opus 5 and Claude Fable 5, Claude Code removed over 80% of its system prompt, including many fixed rules, with no measurable loss on coding evaluations."
  - Earlier: https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/ (Thariq Shihipar, Jul 24, 2026): "We removed over 80% of Claude Code's system prompt for models like Claude Opus 5 and Claude Fable 5 with no measurable loss on our coding evaluations."
  - What was removed is in the gap section.

**2. When to fold subagents** (Diane Sarkis, October 22, 2026)
- **(a) FOUND VERBATIM**, as the end of a sentence that opens "In our comparisons across several enterprise deployments, a single agent with skills frequently outperformed…".
  - Before: "…recently the Applied AI team has found a pattern of enterprise agent deployments that have benefited from folding routers, planners, and domain subagents into the main agent loop."
  - After: "For example, one company found the dozen specialist subagents within its customer-facing agent made a consistent on-brand experience difficult to maintain and added latency that hurt the user experience."
- **(b) FOUND VERBATIM**, as the end of a sentence: "A simpler loop is also easier to move to the next model; in migrations we have helped customers with, rigid multi-agent structures were often what stopped the new model from doing more of the work."
  - Before: "Each new model lets you move more of the decision-making out of the harness and into the model itself."
  - After: "The single agent loop design requires discipline: …"
- **(c) FOUND VERBATIM.** Before: "You don't have to make that move in one step, though." The sentence ends "…scores worse, then rinse and repeat." It is the article's last line.
- **(d)** Enterprise agents built on Claude Platform, mainly customer-facing: "a single customer interface" across products. It is not about coding agents, though it cites Claude Code's prompt cut as an example. It also says subagents "are effective at verification, parallel work, and modular permissioning."

**3. Multi-agent systems** (January 23, 2026; the URL now redirects to `claude.com/resources/articles/…`)
- **(a) FOUND VERBATIM.** Before: "…they engage in a "telephone game," passing information back and forth with each handoff degrading fidelity." After: "Effective decomposition boundaries include: …" No figures are given for the experiment.
- **(b) FOUND VERBATIM**, opening "In our testing, …". Before: teams with separate planning, execution, review and iteration agents "spent more tokens coordinating than executing." After: "This overhead stems from duplicating context across agents, coordination messages between agents, and summarizing results for handoffs."

**4. Rethinking best practices** (Lydia Hallie, Dec 16, 2026)
- **(a) FOUND VERBATIM.** "It helps to think of a PR as three separate jobs. Claude can help you with all three, but ideally you don't want the agent that wrote the code to review or approve its own work. So you want to split it up like this:" (a fresh agent finds problems, the PR's agent fixes them, your rules decide the merge).
- **(b) FOUND.** It is a row in the "What to remove / Why" table: "Step-by-step instructions" / "Claude can pick the steps if it knows the goal. A real procedure, like a release, fits better in a skill". The table is introduced with "this is what you can usually take out".

**5. Opus 5.6** (Addy Osmani, Dec 21, 2026)
- **(a) FOUND VERBATIM**, as a heading. The text: "fresh subagents that hadn't worked on it reviewed the frames and noted what looked computer-generated." "You can ask for this with anything that people will see, such as a landing page, chart or game."
  - Scaling: "Before asking for something big, think through how much review you need. If people are going to look at it, ask for a second round. If it's a minor fix, tell Claude when to stop."
  - Also: "I want this type of process for a migration, but not when I'm editing a line of copy." It suggests a cap such as "two rounds max."
- **(b) Little.**
  - On old rules: "Check your CLAUDE.md for old writing rules, too. A rule like "sacrifice grammar" can make Opus 5.6's replies hard to read."
  - On steps: "share the goal and how it'll be scored, and let the model work out the steps."
  - I found nothing on emphatic wording or scaffolding.

**6. Verification** (Nov 16, 2026): **FOUND VERBATIM.** Before: "We don't try to improve reviews by stacking on more reviewers." After: "Instead, we have a REVIEW.md that says what the reviewer should pay attention to for this code."

**7. Dynamic workflows** (Jun 02, 2026): **FOUND VERBATIM**, opening "For example, …". Before: "For regular coding tasks, try and ask yourself: does it really need more compute?" After: "The same judgment applies one level up, at the architecture layer…"

**8. Best practices docs** (no date in the fetched text)
- **(a) FOUND VERBATIM**, but about skills: "The `CLAUDE.md` rule applies to skills too: only write down what Claude can't find on its own." It is a standalone note. The paragraph before ends "A long release procedure sitting in a skill doesn't weigh on your unrelated bug fix the way it would in `CLAUDE.md`." After: "For a workflow with side effects… add `disable-model-invocation: true`."
- **(b) FOUND VERBATIM**, in the "What you can stop doing" table, against "Use subagents to protect your context window". After: "Subagents are still great for parallel work, keeping noisy output out of your way, and independent review, but each of those costs extra tokens."
- **(c) FOUND**, next row: "Handing the same task to a subagent doesn't make the answer any better. A fresh reviewer does help, because it hasn't seen your reasoning, which is a different thing from delegating."
- **(d) FOUND VERBATIM on the skills page**, not here: "Once a skill loads, its content stays in context across turns, so every line is a recurring token cost." Before: "Keep the body itself concise." After: "State what to do rather than narrating how or why…"

**9. Skills docs** (undated): **FOUND.**
- Compaction: "Claude Code re-attaches the most recent invocation of each skill after the summary, keeping the first 5,000 tokens of each. Re-attached skills share a combined budget of 25,000 tokens." The budget fills from the most recently invoked skill, "so older skills can be dropped entirely".
- Length: "Keep `SKILL.md` under 500 lines. Move detailed reference material to separate files."

**10. `/doctor prompt-audit`: EXISTS** (https://code.claude.com/docs/en/memory; needs v2.1.283 or later).
- What it looks for: "problems such as instructions written for older models, references to files or commands that don't exist, and files that contradict each other."
- File changes: "You get a report of findings with proposed edits, and nothing in your files changes until you ask Claude to apply them."
- Default scope: CLAUDE.md, CLAUDE.local.md and AGENTS.md, plus rules, skills, commands, subagents and output styles under `.claude/` and `~/.claude/`. A path narrows it.
- It runs through the bundled `/claude-api` skill and is unavailable if that is disabled. `/claude-api prompt-audit` and `harness-audit` cover custom harnesses.

**11. Prompting guides** (undated)
- **(a) FOUND VERBATIM** in the Opus 5 guide. It is part of a sample prompt under "Controlling subagent spawning", for a model that "delegates to subagents more readily than prior models."
  - The sentence: "Do not delegate work you can finish yourself in a handful of tool calls, and do not use subagents to verify or double-check your own work."
  - Before: "Delegate to a subagent only for large tasks that are genuinely independent and parallelizable…" After: "If one subagent can complete the task, use one rather than several, and keep spawn counts low."
  - A separate section says it directly: remove "use a subagent to verify", because it causes "over-verification", "with no loss in quality".
- **(b) NOT ON THE PAGE cited (Fable 5.2).** It is **verbatim in the older Fable 5 guide**, `…/prompting-claude-fable-5`. Before: "Make self-verification explicit in long-run prompts." After: "For long-running tasks, instruct: `Establish a method for checking your own work at an interval of [X]…`". Do not attribute it to Fable 5.2.

## The gap: does Anthropic remove harness parts with each model?

**Yes, by its own staff's account.**
- Boris Cherny, Lex Fridman Podcast, December 20, 2026 (https://lexfridman.com/boris-cherny-katelyn-lesse-transcript): "as the model improves, we tend to delete the scaffolding because the model gets more intelligent, and it doesn't need it." "When we shipped Opus five, we deleted like eighty percent of the system prompt. When we shipped Opus five point five, we deleted, I think another twenty, thirty, fifty percent, something like that".
- Cherny at Y Combinator (third-party transcript without speaker names; other sites date it to late July 2026; https://sozai.app/transcript/boris-cherny-cut-80-percent-claude-code-prompt/): "Every time that a new model comes out, we delete a bunch of the system prompt".
- Engineering post, Mar 24, 2026 (https://www.anthropic.com/engineering/harness-design-long-running-apps): "every component in a harness encodes an assumption about what the model can't do on its own".

**What they removed** (Jul 24 post unless noted)
- Fixed rules such as "default to writing no comments", replaced by "match its comment density, naming, and idiom".
- Tool examples and repeated instructions.
- Review and verification guidance, moved into skills.
- TodoWrite, replaced by Task (Apr 10 post, "Seeing like an agent").
- In the March harness: context resets, then sprints. The planner stayed, and the evaluator moved to one final pass.

**Measured**
- The prompt cut: "no measurable loss" on internal coding evaluations. No figures are published.
- Toy benchmark (Dec 08 post): a verification ritual cost about +23%, and "be extra careful" about +11%. Audits cut cost about 23% on faults the authors planted, which they call "illustrative".
- Caveats:
  - Only frontier models get the short prompt; "the older models still have the full system prompt" (Cat Wu, https://simonwillison.net/2026/Jul/21/cat-and-thariq/).
  - A developer's capture reported by 36kr shows 15,225 characters for Opus 4.7, 4,467 for Opus 4.8 and 7,694 for Opus 5. So the prompt does not shrink with every model. I did not check that capture.

**Advice to users: two versions**
- *Delete and re-add* (the Y Combinator talk): "every 6 months delete your Claude MD. Delete your skills. Delete your hooks. See what the model does". Add an instruction back "only when you see it repeatedly stumble on the same thing." Keep evals.
- *Audit and test* (written guidance): run `/doctor prompt-audit` "whenever you move to a new model" (Dec 16 post). Run evals before and after (Dec 08 post). The March author tried a radical cut, could not match the original's performance, and switched to "removing one component at a time".

**Named as harmful or unneeded**
- Capitals: "Claude applies those too widely" (Dec 16 post).
- Step-by-step instructions, "think hard", code descriptions and old fixes (same table).
- Over-prescriptive skills: "often too prescriptive for Claude Fable 5 and can degrade output quality" (Fable 5 guide).
- Standing delegation lines, if the model over-delegates in testing (Fable 5.2 guide).
- Forced verification (Opus 5 guide).
- Examples: they "constrain" newer models (Jul 24 post).
- Fixed subagent roles (Dec 08 post). I found nothing against role prompts as such.

**Named as worth keeping**
- What the code cannot show: test commands, misleading code, team decisions, anything "you've had to correct twice already" (best-practices docs).
- Team procedures, as skills.
- Hard limits, as deny rules, hooks or CI (Dec 16 post). This conflicts with "delete your hooks" from the talk.
- Rules with their reason, required approvals, and narrow tools that enforce a boundary.
- Checks on finished work, and fresh review of code.

**My reading:** the removal practice is well attested. The evidence that old instructions do harm is mostly cost on a toy benchmark plus unpublished internal testing. None of these sources measures deleting a user's own CLAUDE.md, skills or hooks.

## Not opened
All the pages you listed opened. I did not watch the Y Combinator video, so check those quotes against it before relying on their exact wording.
