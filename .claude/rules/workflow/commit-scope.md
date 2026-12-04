# A commit's scope

The message's format: [commits.md](commits.md).

### one-change-per-commit
- **Subject:** what one commit holds.
- **Requirement:** one change a reader can judge alone, green under `make check`. Independent
  parts of a step or task are separate commits; a part that cannot be green alone joins the one
  it needs.
- **Purpose:** the owner reviews by commit, and parts landed in one diff cannot be judged part
  by part ([decision](../../../docs/knowledge/decisions.md#rounds-by-commit)).

### body-says-what-and-why
- **Subject:** a commit's body.
- **Requirement:** it says what and why. A fact (a number, a behaviour, "X fails") is written
  only when a command's output showed it, naming the command and its result. A `Decision:`
  paragraph states the choice and its trade-off without a test run, but a fact inside it follows
  the same rule.
- **Purpose:** a later reader trusts the body without rerunning anything, so it holds only what
  was seen.
