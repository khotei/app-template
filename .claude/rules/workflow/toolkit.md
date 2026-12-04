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
