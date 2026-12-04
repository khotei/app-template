---
paths:
  - "**/*.ts"
---

# When two rules pull apart

### two-rules-pull-apart
- **Subject:** a choice two rule lines settle differently.
- **Requirement:** before settling a choice, list each rule line that applies. When two ask for
  different code, never pick silently: say what each protects and what goes wrong here if it
  loses; apply the one whose loss does concrete harm, and when neither does, leave the code.
  Write the trade-off as one `Decision:` paragraph; when both losses are concrete, give both
  options with their cost and ask. The owner's word is no rule line: it stands, and the line it
  changes is named with its cost. A flow read whole comes before question 4 of
  [name-and-body.md](name-and-body.md): a step leaves it for a
  declaration only when two places use it.
- **Purpose:** a silent pick hides the trade-off from the reader who has to live with it.
