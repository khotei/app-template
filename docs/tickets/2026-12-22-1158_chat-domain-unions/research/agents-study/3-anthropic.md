# What Anthropic has published on multi-agent work

An agent's report, as returned (workflow `agents-handoff-study`, six agents `opus`, 790,329
tokens in all, read-only).

**Bottom line**
- Anthropic does say multi-agent setups often do worse than a single agent. The reasons it gives are lossy handoffs, coordination cost and context filling up.
- I found no statement that results returned together get "mixed up" in the orchestrator. The nearest documented concern is the volume of returned text.
- The return format is not optimised automatically. Claude Code passes back the agent's final message, and the docs tell you to specify what should be returned.
- The owner probably saw source A, but that is my inference.

**Sources** (pages fetched as raw text on 2026-12-23; quotes copied from it)
- **A** (2026-10-22): https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop
- **B** (2026-01-23): https://claude.com/resources/articles/building-multi-agent-systems-when-and-how-to-use-them
- **C** (2025-06-13): https://www.anthropic.com/engineering/multi-agent-research-system
- **D** (2025-09-29): https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- **E** (2026-03-24): https://www.anthropic.com/engineering/harness-design-long-running-apps
- **F** (2026-02-05): https://www.anthropic.com/engineering/building-c-compiler
- **G** (2026-12-15): https://www.anthropic.com/institute/scaling-agents
- **H** (2026-04-10): https://claude.com/resources/articles/multi-agent-coordination-patterns
- **I** (2026-04-07): https://claude.com/resources/articles/subagents-in-claude-code
- **J** (2025-11-26): https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
- Claude Code docs (undated): **K** https://code.claude.com/docs/en/sub-agents, **L** https://code.claude.com/docs/en/best-practices, **M** https://code.claude.com/docs/en/workflows, **N** https://code.claude.com/docs/en/costs
- Prompting docs (undated): **O** https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5, **P** the same path ending `prompting-claude-fable-5-2`
- Published prompts (undated): **Q** https://github.com/anthropics/claude-cookbooks/tree/main/patterns/agents/prompts (`research_lead_agent.md`, `research_subagent.md`; read through raw.githubusercontent.com)

## 1. Failure modes

**Loss in the handoff**
- A: "An agent that has seen the result of each earlier step can connect them, which leads to richer outputs and better insights than a set of summaries handed back by subagents."
- A: "Each call still hands back a lossy summary"
- H: "After several such handoffs, critical details are often lost or summarized away."

**Splitting by role**
- B: "Dividing by type of work (one agent writes features, another writes tests, a third reviews code) creates constant coordination overhead. Each handoff loses context."

**Duplicated or conflicting work**
- C: "Without detailed task descriptions, agents duplicate work, leave gaps, or fail to find necessary information."
- F: "Every agent would hit the same bug, fix that bug, and then overwrite each other's changes."

**The orchestrator's context filling**
- K: "Running many subagents that each return detailed results can consume significant context, and each subagent spends tokens of its own while it runs."
- D, on why size matters: "as the number of tokens in the context window increases, the model's ability to accurately recall information from that context decreases."
- L qualifies this for current models: "Running out of context is rarely the problem anymore."

**Token cost**
- B: "In our testing, multi-agent implementations typically use 3-10x more tokens than single-agent approaches for equivalent tasks."

**Poor fits**
- C: "some domains that require all agents to share the same context or involve many dependencies between agents are not a good fit for multi-agent systems today."

## 2. What to return, and what a brief holds

**Return**
- **Size.** D: "returns only a condensed, distilled summary of its work (often 1,000-2,000 tokens)." This describes the pattern; it is not a tested limit.
- **Short.** L: "Ask for short summaries back, so twenty results don't fill your context anyway."
- **Format named by the caller.** I: "Specify what should be returned. Summaries, specific findings, or recommendations. Naming the output format helps Claude deliver it."
- **Large output goes to files.** C: "Subagents call tools to store their work in external systems, then pass lightweight references back to the coordinator. This prevents information loss during multi-stage processing and reduces token overhead from copying large outputs through conversation history."
- **Structured output.** M: "If you pass a `schema` on an `agent()` call, that subagent returns JSON matching the shape instead of prose." A also recommends a "shared response schema for subagents".
- **Unresolved conflicts stay visible.** Q: "If unable to reconcile facts, include the conflicting information in your final task report for the lead researcher to resolve."
- **Citations.** In C, a separate CitationAgent adds them after synthesis.

**Style**
- P publishes a ready text for "final reports or handoffs". It starts: "Write for an intelligent but low-context reader. The person reading has not seen your tool calls, your reasoning or the files you opened". It is written for human readers.
- **A session output style does not reach subagents.** K: "a subagent runs its own system prompt, so your output style doesn't shape its responses, except in a fork."
- `CLAUDE.md` files and project rules do load in custom subagents (K), unless the definition sets `omitClaudeMd`. So a return style belongs in the agent definition, the brief or `CLAUDE.md`.

**Brief**
- C: "Each subagent needs an objective, an output format, guidance on the tools and sources to use, and clear task boundaries."
- Q adds background context, key questions, starting points and "ideally just 1 core objective per subagent".
- **Effort scaling.** C: "Simple fact-finding requires just 1 agent with 3-10 tool calls, direct comparisons might need 2-4 subagents with 10-15 calls each".

## 3. Several at once, synthesis, verification, memory

**Several versus one**
- I found no comparison of simultaneous against one-by-one returns. K's warning concerns how many agents return and how much detail, not timing.
- Scripts avoid the problem. M: "A workflow script holds the loop, the branching, and the intermediate results itself, so Claude's context holds only the final answer."

**Synthesis**
- The lead does it. C: "The LeadResearcher synthesizes these results and decides whether more research is needed".
- A advises that the main agent "verify the conclusion against real data".

**Separate verification**
- Mostly supported. L: "A fresh reviewer does help, because it hasn't seen your reasoning, which is a different thing from delegating."
- It needs explicit criteria. H: "A verifier told only to check whether output is good, with no further criteria, will rubber-stamp the generator's output."
- It is not always worth it. E: "It is worth the cost when the task sits beyond what the current model does reliably solo."
- **The sources conflict.** O, for Opus 5 only, suggests this prompt text: "do not use subagents to verify or double-check your own work".

**Long-running orchestrator**
- C: "agents summarize completed work phases and store essential information in external memory before proceeding to new tasks."
- J: "compaction isn't sufficient." It recommends descriptive git commits plus a progress file.

## 4. Coding specifically

- C (2025): "most coding tasks involve fewer truly parallelizable tasks than research".
- B: "an agent handling a feature should also handle its tests, because it already possesses the necessary context."
- B's good boundaries: independent research, components with clean interfaces, black-box verification. Its bad ones: "Planning, implementation, and testing of the same feature share too much context."
- K likewise keeps phases that share significant context in the main conversation.
- I: "Two subagents editing the same file in parallel is a recipe for conflict."
- **Counter-evidence.** E's planner, generator and evaluator, handing off through files, built a working app where the solo run's was broken. G reports large agent teams doing much of Anthropic's own engineering.

## 5. Measured or advice

**Measured by Anthropic** (internal, not independently reproduced)
- **C:** multi-agent beat single-agent "by 90.2% on our internal research eval". This was research, with 2025 models. Token use was about 15× that of chat.
- **B:** 3–10× tokens; no method given. In one experiment with agents split by software role, "the subagents spent more tokens on coordination than on actual work."
- **A:** "a single agent with skills frequently outperformed both the one-prompt-for-everything design and the subagent design on quality". No figures are given, and these were enterprise deployments, not coding sessions. One customer saw "roughly 2x faster runtime" with a single loop.
- **E:** solo 20 min and $9, against harness 6 hr and $200. One prompt, with quality judged by the author.
- **G:** across 14 internal tests, the team scaling factor (0 = an added agent does not help, 1 = full benefit) ran "from 0.38 to 0.91". This measures speed among teams of 10 to 100 agents, not one agent against several.
- **N:** agent teams use "approximately 7x more tokens" when teammates run in plan mode.

**Advice or observation, without published measurements:** the 1,000–2,000 token size, brief contents, files with references, schemas, context-based splitting, and the "telephone game" explanation.

## Not found or not checked

- No measurement of how return format, length or style affects the orchestrator's quality.
- No controlled single-agent against orchestrator comparison on ordinary repository coding.
- Search results mentioned third-party papers finding that single agents match multi-agent at equal token budgets. I did not open them, so they are unverified.
- G's downloadable PDF was not read. Every page I tried to fetch opened.
