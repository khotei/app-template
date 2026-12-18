# A commit's scope

### one-change-per-commit
- **Subject:** what one commit holds.
- **Requirement:** one deliverable unit of change and meaning, its tests and docs with it, that a
  reader reviews whole without opening another commit, green under the command that runs every
  gate, which the project's instructions name; a step of a planned change or a task lands as one
  such commit or several (`a function here, its tests in the next` → `a unit's form, each new
  body a placeholder that dies when run and each test expected to fail, then its bodies`); and
  one author: the agent's work, the owner's edits and a review's fixes are each a commit of
  their own, a later one holding only something new. Its body names the reading order, from the
  model to its callers and tests, as the diff lists files by path.
- **Applicability:** a step a tool takes only on a clean tree and commits itself (a vendored
  library's pull after its version bump) is the next commit of the same change, not a part left
  apart.
- **Purpose:** the owner reviews by commit without jumping between commits or files, and a diff
  of two commits shows what one author changed.
- **Tier:** strict: whole and green, one author a commit; form: the reading order in the body.
