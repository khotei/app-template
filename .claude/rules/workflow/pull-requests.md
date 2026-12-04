---
paths:
  - ".github/**"
---

# Pull requests

The format is owned by `commits.md`; this file only adapts it to the PR surface. Template:
`.github/PULL_REQUEST_TEMPLATE.md`. A filled PR and the commit it produces:
`.github/PULL_REQUEST_example.md`.

### squash-merge-with-the-description
- **Subject:** the merge of a PR.
- **Requirement:** a squash, by `gh pr merge <n> --squash --body-file <file>`, the file being the
  description without its `<!-- … -->` block. Required repo setting: *Settings → Pull Requests →
  Allow squash merging*, default message *Pull request title and description*.
- **Purpose:** each PR becomes one commit on `main`, its subject the PR title and its body the PR
  description, which is the permanent history; GitHub keeps HTML comments in that body.

### pr-title
- **Subject:** a PR's title.
- **Requirement:** a `commits.md` subject line.
- **Purpose:** only the title sets the squash subject.

### pr-body
- **Subject:** a PR's body.
- **Requirement:** the template's sections, one `Decision:` per choice, an optional Mermaid
  diagram inside `<details>`.
- **Purpose:** the body is the squash commit's body, which a reader of `git log` gets.

### how-to-read
- **Subject:** a PR's **How to read** section.
- **Requirement:** written when the PR opens and refreshed on each push: the order to read the
  files in and, for each main change, the code it calls or relies on, as a permalink at the head
  sha, and the docs or decision behind it, a library's at the tag its `make vendor-<lib>` target
  pins. **Write a link only after opening it and checking it lands on the right lines.**
- **Purpose:** it leaves the PR readable without the session behind it, and stays in the squash
  body for a later `git log` reader.

### reviewer-only-block
- **Subject:** reviewer-only content (title rule, self-check, how to test, screenshots).
- **Requirement:** it lives in ONE `<!-- … -->` block, which the merge leaves out. Never nest
  comments, and never write a literal `-->` inside one.
- **Purpose:** a nested comment or a literal `-->` closes the block early and leaks review notes
  into history.

### one-merge-at-a-time
- **Subject:** the order of merges.
- **Requirement:** one PR merges at a time, on the latest `main`. When `main` has moved since a
  PR's branch was last updated on it, update the branch on `main`, let `make check` and CI pass
  again, then merge; with several PRs ready, merge one and repeat for the next.
- **Purpose:** each merge was checked on the `main` it lands on.
