---
paths:
  - ".claude/rules/**"
  - ".claude/agents/**"
  - ".claude/skills/**"
  - ".claude/CLAUDE.md"
  - "application/**/CLAUDE.md"
  - "apps/**/CLAUDE.md"
  - "kernel/**/CLAUDE.md"
  - "packages/**/CLAUDE.md"
  - "runtime/**/CLAUDE.md"
  - "scripts/**/CLAUDE.md"
---

# The toolkit: skills, agents, rules and their changes

### procedures-are-skills
- **Subject:** a procedure of the toolkit.
- **Requirement:** it is a skill: a colon is reserved for plugin namespaces, and there is no
  `.claude/commands/`.
- **Purpose:** one kind of file holds every procedure, so a reader looks in one place.
- **Tier:** strict.

### tool-limits-on-the-agent
- **Subject:** a limit on the tools an agent may use.
- **Requirement:** it lives on the agent (`disallowedTools`); an agent that cannot edit has its
  skill persist its output.
- **Purpose:** the limit holds whichever skill starts the agent.
- **Tier:** strict.

### toolkit-change-gated-by-make-check
- **Subject:** a change to a skill, an agent, a rule or a `CLAUDE.md`.
- **Requirement:** it lands when `make check` passes. Then ask the owner whether to run the
  replays that evaluate the toolkit, naming their cost (hours and millions of tokens), and run
  them only on the owner's word.
- **Purpose:** the replays cost more than they told.
- **Tier:** strict.
