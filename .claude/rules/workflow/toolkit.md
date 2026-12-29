---
paths:
  - ".claude/rules/**"
  - ".claude/agents/**"
  - ".claude/skills/**"
  - ".claude/CLAUDE.md"
  - "api/**/CLAUDE.md"
  - "domain/**/CLAUDE.md"
  - "application/**/CLAUDE.md"
  - "apps/**/CLAUDE.md"
  - "core/**/CLAUDE.md"
  - "e2e/**/CLAUDE.md"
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

### toolkit-replays-on-the-owners-word
- **Subject:** a change to a skill, an agent, a rule or a `CLAUDE.md`, and the replays that
  evaluate the toolkit.
- **Requirement:** once the change lands, ask the owner whether to run the replays, naming their
  cost, and run them only on the owner's word.
- **Purpose:** an instruction's change can lower the agents' work where no check sees it, which
  only a replay shows; the replays spend hours and millions of tokens, a cost only the owner
  chooses to pay.
- **Tier:** strict.
