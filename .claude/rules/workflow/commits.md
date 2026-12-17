# Commit messages

### commit-format
- **Subject:** every commit's message.
- **Requirement:** the format below, its parts as the blocks after it say.
- **Purpose:** `git log -p` rebuilds the context without the ticket.
- **Tier:** form.

```
<gitmoji> <type>(<scope>): <Subject>

<body: what and why, wrapped at 72 chars>

Decision: <non-obvious choice: trade-off, rejected alternative, or downstream implication>

Refs: docs/tickets/<ticket folder>/
```

### subject-line
- **Subject:** a commit's subject.
- **Requirement:** imperative, capitalised, no trailing period, ≤ 50 characters past the prefix,
  round id and source; the gitmoji as its `:code:` shortcode, not the emoji character.
- **Purpose:** `git log --oneline` lists what each commit does, and a search of subjects finds a
  gitmoji by its text.
- **Tier:** form.

### scope-of-the-subject
- **Subject:** the `<scope>` of a subject.
- **Requirement:** the lab's slug (`monorepo-setup`), else the area (`api`, `domain`, `ci`,
  `tooling`).
- **Purpose:** a lab's commits are found by its slug, any other commit by its area.
- **Tier:** form.

### decision-paragraph
- **Subject:** a non-obvious choice a commit makes.
- **Requirement:** a `Decision:` paragraph, required whenever a choice is non-obvious; one
  paragraph per decision.
- **Purpose:** a constraint's history lives in these paragraphs, so a reader of `git log` learns
  why without the session.
- **Tier:** form.

### refs-paragraph
- **Subject:** the commit of a change that has a ticket folder, or that a tracker issue the owner
  handed over asked for.
- **Requirement:** `Refs:` names the ticket folder, as the last paragraph before any trailers. A
  change made for a handed issue has, in that place, `Closes #<n>`, or `Refs #<n>` for a follow-up
  the owner orders apart.
- **Purpose:** the commit leads back to its ticket, and the merge of a handed issue's change closes
  it.
- **Tier:** form.

### lab-round-id
- **Subject:** a lab's commit.
- **Requirement:** it opens its subject with its round: `.claude/skills/lab/SKILL.md › Rounds`.
- **Purpose:** `git log --oneline` shows the step and the round a change belongs to.
- **Tier:** form.

## Vocabulary

### gitmoji-and-type
- **Subject:** a commit's gitmoji and type.
- **Requirement:** only the pairs of this table.
- **Purpose:** a closed list keeps the kinds of change few, so a search by type finds them all.
- **Tier:** form.

| Gitmoji | Type | Use |
|---|---|---|
| `:sparkles:` | `feat` | new behaviour |
| `:bug:` | `fix` | bug fix |
| `:recycle:` | `refactor` | restructuring without a behaviour change |
| `:fire:` | `chore` | removing code or files |
| `:white_check_mark:` | `test` | tests only |
| `:memo:` | `docs` | docs and rules |
| `:wrench:` | `chore` | configuration |
| `:hammer:` | `chore` | scripts, Makefile |
| `:rotating_light:` | `chore` | linter setup or lint fixes |
| `:construction_worker:` | `ci` | CI |
| `:lipstick:` | `feat` | UI and style |
| `:lock:` | `fix` | security |
| `:tada:` | `chore` | the initial commit only |
| `:rewind:` | `revert` | a revert of a rejected round |
