# How Claude Code returns a subagent's work

An agent's report, as returned (workflow `agents-handoff-study`, six agents `opus`, 790,329
tokens in all, read-only).

**Short answer.** By default only a subagent's final message enters the main context, not its tool calls or file reads. No documented mechanism optimises the form of that report. The levers are the definition's body, the spawn prompt, and `schema` in workflows. The docs confirm part of the owner's concern: many detailed returns "can consume significant context". They do not say that simultaneous returns get mixed up.

**Method.** Pages were fetched as raw markdown on 2026-12-23. "Not documented" means a keyword search of `llms-full.txt` and the main pages found nothing; I did not read every page. Installed CLI: 2.1.352 (`claude --version`). Base URL for CC paths: `https://code.claude.com/docs/en/`.

## 1. Agent tool, on finish
- **Only the final result: documented.**
  - "The parent doesn't see the subagent's intermediate tool calls or outputs, only that final result." (`tools-reference#agent-tool-behavior`)
  - "intermediate tool calls and results stay inside the subagent; only its final message returns to the parent." (`agent-sdk/subagents`)
  - "Only the summary and a small metadata trailer come back." (`context-window`)
- **Summarised by the harness? Documented only in part.** The "summary" is what the subagent writes. The harness scan "never removes or rewords anything", though it may add backslashes or a marker line (`sub-agents#subagent-output-scanning`).
- **Auto mode: documented.** The report goes through `SubagentHandback`, and "Claude receives the report as a separate message from the subagent." (`agent-sdk/typescript`)
- **Size cut for a report: not documented.** Related changelog entries:
  - 2.1.325: subagents cut off at the output token limit "are now asked for the whole answer again, more briefly, instead of returning only its end".
  - 2.1.0, about background tasks generally: "truncating to 30K chars with file path reference". Whether this still applies to agent reports is unverified.

## 2. Background agents and workflows
- **Background delivery: documented.** This is the default for spawns from the main conversation. "A background subagent's results reach Claude as a completion notification in a later turn." (`sub-agents`)
- **On disk: documented.**
  - The launch result carries `outputFile` (`agent-sdk/typescript`).
  - Transcripts are at `~/.claude/projects/{project}/{sessionId}/subagents/agent-{agentId}.jsonl` (`sub-agents`).
- **Workflow intermediates: documented.** "Intermediate results stay in script variables instead of landing in Claude's context." and "Claude's context holds only the final answer." (`workflows`)
- **Schema: documented.** "If you pass a `schema` on an `agent()` call, that subagent returns JSON matching the shape instead of prose." After five failed validations the call fails. (`workflows`)
- **`agent()` without a schema:** prose is implied by the sentence above. That it is exactly the final message is not stated for workflows.
- **Workflow delivery: documented.** "The final result arrives later as a task completion." The launch result includes `transcriptDir` and `scriptPath`. (`agent-sdk/typescript`)
- **Size at which a workflow result is cut: not documented.**
- **Where the full workflow result is kept: partly documented.**
  - Saved results are kept "under that session's directory in `~/.claude/projects/`" (`workflows`); no exact file is named.
  - The SDK's task notification type has an `output_file` field, but its description does not list workflows.

## 3. What a definition controls
- **Frontmatter: documented.** Fields include `tools`, `disallowedTools`, `model`, `effort`, `maxTurns`, `skills`, `hooks`, `memory`, `background`, `omitClaudeMd` and `isolation`. The field table has **no output-format or schema field** (`sub-agents#supported-frontmatter-fields`).
- **Body: documented.** "The body becomes the system prompt that guides the subagent's behavior." So a report form written there reaches every spawn of that type. The docs' own examples do this: "For each issue, provide: - Root cause explanation - Evidence supporting the diagnosis…" and "report only the gaps that affect correctness" (`best-practices`).
- **Strength:** this is an instruction, not enforcement. Of prompts, `CLAUDE.md` and skills, the docs say "there's no *guarantee* that it'll follow your instructions" (`best-practices`). Applying that to agent bodies is my inference. `schema` is the validated route.
- **Output styles do not reach subagents: documented.** "your output style doesn't shape its responses, except in a fork." (`sub-agents#what-loads-at-startup`)
- **CLAUDE.md files and project rules do load** into custom subagents unless `omitClaudeMd` is set (same section). A communication style meant for the owner therefore also reaches agents, unless it exempts them.
- **Enforcement hook: documented.** `SubagentStop` can return `decision: "block"` with a `reason` to keep the subagent running (`hooks#subagentstop`).

## 4. Continuing a finished subagent
- **Documented:**
  - "Claude uses the `SendMessage` tool with the agent's ID or name as the `to` field to resume it."
  - "Resumed subagents retain their full conversation history, including all previous tool calls, results, and reasoning."
  - It works without agent teams, and after a restart if the same session is resumed. (`sub-agents#resume-subagents`)
- **Exceptions: documented.** Explore and Plan may return no ID. An agent the user stopped refuses messages.
- **Resuming a workflow's inner agent by `SendMessage`: not documented.** Workflows resume by run, returning saved results.

## 5. Recommendations and warnings
**Keeping the main context small (documented)**
- "Ask for short summaries back, so twenty results don't fill your context anyway." (`best-practices`)
- `/compact` with a focus, and `/clear` between tasks (`context-window`).
- `MEMORY.md` loads only its first 200 lines or 25KB (`memory`).

**Writing results to files.** I found no such advice for subagents in the Claude Code docs. Anthropic's engineering post gives it: "Subagents call tools to store their work in external systems, then pass lightweight references back to the coordinator." (https://www.anthropic.com/engineering/multi-agent-research-system)

**Warnings in the Claude Code docs**
- "Running many subagents that each return detailed results can consume significant context, and each subagent spends tokens of its own while it runs." (`sub-agents`)
- "Handing the same task to a subagent doesn't make the answer any better. A fresh reviewer does help, because it hasn't seen your reasoning" (`best-practices`)
- Use the main conversation when "Multiple phases share significant context, such as planning, implementation, and testing". (`sub-agents`)

**Anthropic articles (not product docs)**
- This is possibly the analysis the owner saw (my guess): https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them
  - "they suffered from lost context at each handoff and spent more tokens coordinating than executing."
  - "multi-agent implementations typically use 3-10x more tokens"
  - "In one experiment with agents specialized by software development role (planner, implementer, tester, reviewer), the subagents spent more tokens on coordination than on actual work."
  - It lists "Blackbox verification" and "Independent research paths" as effective boundaries.
- On brief content: "Each subagent needs an objective, an output format, guidance on the tools and sources to use, and clear task boundaries." (multi-agent-research-system)
- On report size: "returns only a condensed, distilled summary of its work (often 1,000-2,000 tokens)". (https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

## 6. Several background agents finishing together
- **Documented, on the Python SDK page:** "When several background tasks finish close together, Claude Code can answer their notifications in one turn rather than one turn each." SDK result messages still arrive one per notification, "in order" (`agent-sdk/python`).
- **Suggests an intended cap per request, value not given:** changelog 2.1.321, "Fixed one request carrying far more background agent reports than intended after Claude was stopped while several were waiting".
- **Not documented:** the cap's value, the order in which the model sees the reports, any merging, and any quality loss from simultaneous arrival.
- **Documented alternative:** a workflow script collects parallel results in variables and returns one result, so the main session does not receive each report separately.
