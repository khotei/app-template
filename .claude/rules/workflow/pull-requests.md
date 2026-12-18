# Pull requests: the commit format on the PR surface

### squash-merge-with-the-description
- **Subject:** the merge of a PR.
- **Requirement:** a squash, by `gh pr merge <n> --squash --body-file <file>`, the file being the
  description without its `<!-- … -->` block. Required repo setting: *Settings → Pull Requests →
  Allow squash merging*, default message *Pull request title and description*.
  - A PR that pulls a vendored repository by `git subtree --squash` carries that pull's
    `git-subtree-dir:` and `git-subtree-split:` lines in its description, each at a line's start
    and outside the `<!-- … -->` block, for one prefix per PR.
- **Applicability:** a PR into a branch other than the trunk (a step of a planned change into
  that change's branch) merges by a merge commit, `gh pr merge <n> --merge`, which the
  repository then also allows; that branch reaches the trunk by the squash above.
- **Purpose:** each PR into the trunk becomes one commit on it, its subject the PR title and its
  body the PR description, which is the permanent history; GitHub keeps HTML comments in that
  body. The squash drops a subtree pull's own commit, and the next pull reads the newest commit on
  `main` that names its prefix, the last split line in it winning. A squash of a step into its
  change's branch would show the step again in the PR above it and bring back what a later step
  deleted.
- **Tier:** strict.

### pr-title
- **Subject:** a PR's title.
- **Requirement:** a commit's subject line.
- **Purpose:** only the title sets the squash subject.
- **Tier:** form.

### pr-body
- **Subject:** a PR's body.
- **Requirement:** the sections of the repository's PR template, one `Decision:` per choice, an
  optional Mermaid diagram inside `<details>`.
- **Purpose:** the body is the squash commit's body, which a reader of `git log` gets.
- **Tier:** form.

### how-to-read
- **Subject:** a PR's **How to read** section.
- **Requirement:** written when the PR opens and refreshed on each push: the order to read the
  files in and, for each main change, the code it calls or relies on, as a permalink at the head
  sha, and the docs behind it, a library's at the tag the project pins.
- **Purpose:** it leaves the PR readable without the session behind it, and stays in the squash
  body for a later `git log` reader.
- **Tier:** form.

### reviewer-only-block
- **Subject:** reviewer-only content (title rule, self-check, how to test, screenshots).
- **Requirement:** it lives in ONE `<!-- … -->` block, which the merge leaves out. Never nest
  comments, and never write a literal `-->` inside one.
- **Purpose:** a nested comment or a literal `-->` closes the block early and leaks review notes
  into history.
- **Tier:** strict.

### one-merge-at-a-time
- **Subject:** the order of merges.
- **Requirement:** one PR merges at a time, on the latest of its target branch (`main` for a PR
  into the trunk). When the target has moved since the PR's branch was last updated on it, update
  the branch on it, let the command that runs every gate and CI pass again, then merge; with
  several PRs ready, merge one and repeat for the next.
- **Purpose:** each merge was checked on the branch state it lands on.
- **Tier:** strict.
