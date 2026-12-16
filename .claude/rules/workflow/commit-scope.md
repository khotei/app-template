# A commit's scope

The message's format: [commits.md](commits.md).

### one-change-per-commit
- **Subject:** what one commit holds.
- **Requirement:** one functionality a reader can view at once, whole and green under
  `make check`: a lab's step, or a task, its tests and docs with it, never a part of it alone;
  and one author: the agent's work, the owner's edits and a review's fixes are each a commit of
  their own, a later one holding only something new. Its body names the reading order, from the
  model to its callers and tests, as the diff lists files by path.
- **Purpose:** the owner reviews by commit without jumping between commits or files, and a diff
  of two commits shows what one author changed ([decision](../../../docs/knowledge/decisions.md#rounds-by-commit)).

### body-says-what-and-why
- **Subject:** a commit's body.
- **Requirement:** it says what and why. A fact (a number, a behaviour, "X fails") is written
  only when a command's output showed it, naming the command and its result. A `Decision:`
  paragraph states the choice and its trade-off without a test run, but a fact inside it follows
  the same rule.
- **Purpose:** a later reader trusts the body without rerunning anything, so it holds only what
  was seen.
