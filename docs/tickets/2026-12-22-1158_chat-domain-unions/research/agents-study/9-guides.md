# Current guides on hand-written orchestration

An agent's report, as returned (workflow `own-agents-vs-builtin-study`, six agents `opus`,
989,983 tokens in all, read-only).

Anthropic's newest guidance argues against fixed roles, mandatory delegation and prescribed steps. It still endorses fresh-context review, parallel work, deterministic gates, and orchestration scripts that Claude writes for each task. The evidence for "simpler is better" is mostly not from coding, and Anthropic itself says to measure before removing.

I read the pages as downloaded text on 2026-12-23. Docs pages show no date, so they are marked "undated".

## 1. Against custom machinery

**Anthropic, "Unhobbling agent harnesses", 2026-12-08** (https://claude.dev/blog/unhobbling-agent-harnesses/)
- "Avoid mandatory delegation. Let Claude divide work by the context each part needs. Avoid fixed sub-agent roles (e.g., roles that mirror your org chart)."
- "Avoid prescribing steps unless their order or completeness matters."

**Anthropic, "When to fold subagents into your main agent loop", 2026-10-22** (https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)
- "a single agent with skills frequently outperformed both the one-prompt-for-everything design and the subagent design on quality, and often at a lower cost and latency per task."
- "rigid multi-agent structures were often what stopped the new model from doing more of the work."
- Scope: enterprise and customer-facing agents on Claude Platform, not coding.

**Anthropic, "Multi-agent systems: When to use them", 2026-01-23** (https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them)
- "In one experiment with agents specialized by software development role (planner, implementer, tester, reviewer), the subagents spent more tokens on coordination than on actual work."

**Anthropic, "Building effective agents", 2024-12-19** (https://www.anthropic.com/research/building-effective-agents)
- Frameworks "create extra layers of abstraction that can obscure the underlying prompts".
- The page now warns that much of its tooling landscape has changed.

**Mike Lanzetta, practitioner, 2026-08-19** (https://innerloopai.substack.com/p/i-killed-my-agent-team)
- Deleted 16 agent definitions and 24 commands after about a year. By August the reviewers "had one verdict for everything: approved."
- He kept the review questions as the durable part, and calls context boundaries and separation of duties unproven "hypotheses".
- One person's anecdote.

## 2. For structure

- **Three cases for subagents** (Anthropic, 2026-10-22, above): context bloat that measurably degrades the loop; parallel tasks with disposable contexts; tool confusion or conflicting instructions.
- **Scripts per task** (Anthropic, 2026-06-02, https://claude.dev/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code/): workflows counter "agentic laziness", "self-preferential bias" and "goal drift". They list fan-out-and-synthesize and adversarial verification as patterns. Limit: "most traditional coding tasks do not need a panel of 5 reviewers."
- **Evaluator** (Anthropic, 2026-03-24, https://www.anthropic.com/engineering/harness-design-long-running-apps): "worth the cost when the task sits beyond what the current model does reliably solo."
- **Planner and workers** (Cursor, 2026-01-14, https://cursor.com/blog/scaling-agents): equal-status agents failed and separate roles worked. But "Many of our improvements came from removing complexity", including an integrator role.
- **Human checkpoints** (Anthropic, 2026-10-15, https://claude.dev/blog/solving-code-review-at-anthropic/): people still decide whether to build, and review risky code and "architecture that sets a pattern others will copy".
- **Mechanical enforcement** (OpenAI, 2026-02-11, https://openai.com/index/harness-engineering/): custom linters and structural tests, with a short instruction file as "a map, not a 1,000-page instruction manual."

## 3. Coding specifically

- **One writer:** Cognition, 2026-04-22 (https://cognition.com/blog/multi-agents-working): "multi-agent systems work best today when writes stay single-threaded and the additional agents contribute intelligence rather than actions." This narrows its 2025-06-12 post "Don't Build Multi-Agents".
- **Clean-context review:** the same post says review works best "when the coding and review agents do not share any context beforehand". The writer then filters findings using its wider context.
- **Conflicting edits:** Anthropic, 2026-02-05 (https://www.anthropic.com/engineering/building-c-compiler): on one indivisible task, agents "would hit the same bug, fix that bug, and then overwrite each other's changes."
- **Docs, undated** (https://code.claude.com/docs/en/agent-teams): for "sequential tasks, same-file edits, or work with many dependencies, a single session or subagents are more effective."
- **Review must converge** (2026-10-15 post): one PR went through "more than fifty rounds". The fixes were a three-round cap, diff-only re-review and no repeated findings.
- **Tune one reviewer** (2026-11-16, https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/): "Adding a second, more expensive, reviewer on top of the primary one is often a worse approach than tuning the primary."

## 4. What each form is for now

| Form | Recommended use | Source |
|---|---|---|
| CLAUDE.md | Only what Claude "cannot see from your code" | 2026-12-16, https://claude.dev/blog/rethinking-claude-code-best-practices/ |
| Skill | A real procedure you want to "see and steer" in the main thread; opinions particular to the team; not "overconstrained, except in highly important areas"; `SKILL.md` under 500 lines | 2026-06-18, https://claude.com/blog/steering-claude-code-skills-hooks-rules-subagents-and-more; 2026-07-24, https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/; docs |
| Subagent | Noisy side work, parallel work, a fresh reviewer, fewer tools. Define a custom one "when you keep spawning the same kind of worker with the same instructions" | https://code.claude.com/docs/en/sub-agents |
| Workflow | More agents than one conversation can coordinate, or cross-checked findings | https://code.claude.com/docs/en/workflows |
| Hook, deny rule, CI | Anything that must never be broken | 2026-12-16 post |

Built-ins found in the docs: the Explore, Plan and general-purpose agents; `/code-review`, `/verify`, `/simplify`, `/batch`, `/deep-research`, `/ship`. I did not compare their quality with the project's own.

## 5. What changed

- **Step rules:** step-by-step instructions are now on the "what to remove" list. "A real procedure, like a release, fits better in a skill" (2026-12-16).
- **Subagents to save context:** "Running out of context is rarely the problem anymore" (https://code.claude.com/docs/en/best-practices).
- **Delegating for a better answer:** the same page says it "doesn't make the answer any better. A fresh reviewer does help."
- **Review after every stage:** now one check on finished work (2026-12-08).
- **Delegation prompts:** once encouraged; the Fable 5.2 guide says to review lines that tell the model to delegate.
- **The reverse direction:** Cognition moved from "don't" to a narrow yes, and Claude now writes orchestration scripts itself.
- **Verification advice conflicts by model:**
  - Opus 5 guide: remove "use a subagent to verify".
  - Fable 5 guide: "Separate, fresh-context verifier subagents tend to outperform self-critique."
  - Opus 5.6 post, 2026-12-21 (https://claude.dev/blog/getting-the-most-out-of-opus-5-6/): "Use subagents for review", scaled to the stakes.

## 6. Measured or advice

**Measured**

| Result | Task | Caveat |
|---|---|---|
| Mandatory specialist: about +55% cost. Reviewer on every tool call: about +89%, no accuracy gain | Support-desk benchmark (2026-12-08) | Anthropic calls it a "toy"; not coding |
| Over 80% of Claude Code's system prompt removed, "no measurable loss" | Its coding evaluations | Says nothing about project skills |
| Separate grader: up to +10 points task success | Structured file generation (2026-11-16) | Internal |
| Review catches 2 bugs per PR on average, about 58% severe | PRs written by Cognition's agent | Vendor's own product |
| Multi-agent +90.2% over single agent; about 15× the tokens of chat | Research eval (2025-06-13, https://www.anthropic.com/engineering/multi-agent-research-system) | Older models; the post says most coding tasks parallelise less |
| +80.9% on parallel work, −39% to −70% on sequential | 180 configurations (Google, 2026-01-28, https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/) | Finance and planning benchmarks |

**Advice or observation without a published number:** avoid fixed roles, one writer, skills over subagents, human checkpoints. "Frequently outperformed" (2026-10-22) gives no score.

## 7. The three statements that bear most on this project

1. **On the four agents and the long procedure:** "Avoid fixed sub-agent roles" and "Avoid prescribing steps unless their order or completeness matters" (2026-12-08). The planner, implementer, tester, reviewer experiment is the closest published analogue to this project's roles. The lab skill's 450 lines are under the 500-line limit, so the question is prescriptiveness, not length.
2. **On what to keep:** "ideally you don't want the agent that wrote the code to review or approve its own work" (2026-12-16). This supports a separate read-only reviewer and the owner's checkpoints.
3. **On how to decide:** "Build a small end-to-end eval, fold in one subagent, and keep it as a subagent only if the folded version scores worse" (2026-10-22). It suggests starting with as few as 10 examples.

Per-task Workflow scripts are the part best aligned with current guidance, provided the task needs that scale. My inference: the guidance supports pruning and testing this machinery, not deleting it wholesale. `/doctor prompt-audit` is Anthropic's tool for a first pass, and it changes nothing until told to.

## Not found or not checked

- No published measurement compares a hand-written coding procedure with Claude's own delegation on a real repository.
- The Opus 5.6 prompting guide says nothing on when to delegate.
- I did not open "Evidence from scaling agents at Anthropic", "The political economy of multi-agent governance", or any recorded talks.
- Lanzetta quotes Claude Code's creator advising people to delete CLAUDE.md, skills and hooks every six months. I did not verify that at its source.
