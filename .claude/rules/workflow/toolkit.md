---
paths:
  - "**/CLAUDE.md"
  - ".claude/**"
  - "docs/knowledge/**"
---

# The toolkit: skills, agents, rules and their changes

Why the toolkit is cut so: `docs/knowledge/sdd.md`. How a line of it is written:
[claude-md.md](claude-md.md).

### dispute-settled-by-a-run
- **Subject:** a dispute over whether a line changes what an agent does.
- **Requirement:** it is settled by the no-op experiment, a cheap run of that one line, never
  argued ([how](../../../docs/knowledge/sdd.md#evaluating-the-toolkit)).
- **Purpose:** a run shows what an argument only claims.

### lesson-changes-a-rule
- **Subject:** a lesson learned from building.
- **Requirement:** it changes a skill, a rule or a check, never a `CLAUDE.md`, only on the user's
  OK, and a line it adds names the line it replaces.
- **Purpose:** a file that only takes lines grows until no session reads it whole.

### procedures-are-skills
- **Subject:** a procedure of the toolkit.
- **Requirement:** it is a skill: a colon is reserved for plugin namespaces, and there is no
  `.claude/commands/`.
- **Purpose:** one kind of file holds every procedure, so a reader looks in one place.

### tool-limits-on-the-agent
- **Subject:** a limit on the tools an agent may use.
- **Requirement:** it lives on the agent (`disallowedTools`); an agent that cannot edit has its
  skill persist its output.
- **Purpose:** the limit holds whichever skill starts the agent.

### toolkit-change-gated-by-make-check
- **Subject:** a change to a skill, an agent, a rule or a `CLAUDE.md`.
- **Requirement:** it lands when `make check` passes. Then ask the owner whether to run the
  replays of [sdd.md › Evaluating the toolkit](../../../docs/knowledge/sdd.md#evaluating-the-toolkit),
  naming their cost (hours and millions of tokens), and run them only on the owner's word.
- **Purpose:** the replays cost more than they told
  ([why](../../../docs/knowledge/decisions.md#toolkit-changes-gated-by-make-check)).

### agent-model-fits-the-task
- **Subject:** the model and effort of each agent a session spawns: an implementer, a shaper, a
  reviewer of any pass (a Rules pass or audit too), a researcher, a workflow's `agent()`; and the
  main session, which orchestrates them on `opus`.
- **Requirement:** `opus`, never `sonnet`; `fable` only as the last notch below; both passed on
  every spawn, as a typed agent's frontmatter wins otherwise, and named with a one-line reason at
  launch. The pick answers three questions of the task: does a check (a test, tsc, lint,
  `make check`) catch its error; how wide is its context (a file, a module, several modules); is
  it subtle (interruption, concurrency, a retry, money, security, a loss of data, a contract that
  cannot change once deployed). Then:

  | Task | Model and effort |
  |---|---|
  | A move, rename, config, a doc line, a glossary entry | `opus low` |
  | Code to a settled Shape that a test catches | `opus medium` |
  | The same, wide or subtle | `opus high` |
  | A review against written lines (Rules, Intent), a lookup | `opus medium` |
  | Research whose answer settles a design | `opus high` |
  | A Hunt, a Design review, a Shape across modules | `opus high` |
  | The same, fixing a schema or a deployed contract | `opus xhigh` |

  A run that fails or falls short runs again one notch higher. Past `opus xhigh` the notch is
  `fable high`: one such agent per lab step, or per task outside a lab, named to the owner at
  launch; any other `fable` spawn only on the owner's word. A step's report lists each agent's
  model, effort and tokens.
- **Purpose:** a model and effort copied by habit spend tokens where a check already catches the
  error and save them where nothing does; at medium effort a review against written lines
  matched high; `fable` spends the subscription's limits fastest, so it pays only where `opus
  xhigh` fell short.
