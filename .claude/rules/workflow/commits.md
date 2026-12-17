# Commit messages

### commit-format
- **Subject:** every commit's message.
- **Requirement:** the message template the project's instructions name: a subject line, then a
  body that says what changed and why, wrapped at the width they name, a `Decision:` paragraph per
  non-obvious choice, and the reference paragraph, each part as the blocks after it say.
- **Purpose:** `git log -p` rebuilds the context without the ticket.
- **Tier:** form.

### subject-line
- **Subject:** a commit's subject.
- **Requirement:** imperative, capitalised, no trailing period, within the length the project's
  instructions name past the prefix, the round id and the source; an emoji of the prefix written
  as its `:code:` shortcode, not the emoji character.
- **Purpose:** `git log --oneline` lists what each commit does, and a search of subjects finds a
  prefix by its text.
- **Tier:** form.

### scope-of-the-subject
- **Subject:** the `<scope>` of a subject.
- **Requirement:** the slug of the ticket the change belongs to (`checkout-redesign`), else the
  area it changes (`api`, `domain`, `ci`, `tooling`).
- **Purpose:** a ticket's commits are found by its slug, any other commit by its area.
- **Tier:** form.

### decision-paragraph
- **Subject:** a non-obvious choice a commit makes.
- **Requirement:** a `Decision:` paragraph, required whenever a choice is non-obvious, naming its
  trade-off, the alternative it rejected or what it implies downstream; one paragraph per
  decision.
- **Purpose:** a constraint's history lives in these paragraphs, so a reader of `git log` learns
  why without the session.
- **Tier:** form.

### refs-paragraph
- **Subject:** the commit of a change that has a ticket folder, or that a tracker issue the owner
  handed over asked for.
- **Requirement:** `Refs:` names the ticket folder, in the form the project's instructions name,
  as the last paragraph before any trailers. A change made for a handed issue has, in that place,
  `Closes #<n>`, or `Refs #<n>` for a follow-up the owner orders apart.
- **Purpose:** the commit leads back to its ticket, and the merge of a handed issue's change closes
  it.
- **Tier:** form.

### round-id-opens-the-subject
- **Subject:** a commit of a change that runs in rounds.
- **Requirement:** it opens its subject with its round id, in the form the project's instructions
  name.
- **Purpose:** `git log --oneline` shows the step and the round a change belongs to.
- **Tier:** form.

### gitmoji-and-type
- **Subject:** a commit's gitmoji and type.
- **Requirement:** only the pairs of a gitmoji and a type that the project's instructions name.
- **Purpose:** a closed list keeps the kinds of change few, so a search by type finds them all.
- **Tier:** form.
