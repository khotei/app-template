<!--
  ┌──────────────────────────────────────────────────────────────────────────┐
  │  HOW TO USE THIS TEMPLATE — everything in THIS comment is review-only and │
  │  is LEFT OUT of the squash body (gh pr merge --body-file).               │
  ├──────────────────────────────────────────────────────────────────────────┤
  │  A PR into main squashes with "Pull request title and description", so:  │
  │    • PR TITLE       -> commit SUBJECT                                     │
  │    • PR DESCRIPTION -> commit BODY  (minus this comment)                 │
  │                                                                          │
  │  TITLE the PR as a commits.md subject line:                              │
  │    <gitmoji> <type>(<scope>): <subject>                                   │
  │    imperative · Capitalised · ≤50 chars · no trailing period             │
  │    e.g.  :sparkles: feat(roster-import): Add roster CSV import            │
  │  Scope = ticket slug or area (api, domain, …).                           │
  │  Format: .claude/rules/workflow/commits.md, its template and pairs in .claude/CLAUDE.md;
  │  see .claude/rules/workflow/pull-requests.md.
  │                                                                          │
  │  ── Author self-check (tick before requesting review) ──                 │
  │  [ ] Title is a commits.md subject (gitmoji + type(scope) + imperative ≤50)
  │  [ ] `make check` passes                                                 │
  │  [ ] How to read filled (pull-requests.md)                               │
  │  [ ] New dependency pinned in a named catalog (tooling.md › Catalogs)    │
  │  [ ] The lab's lab.md, if any, and ai-docs/knowledge/                    │
  │      updated if behaviour or conventions changed                         │
  │                                                                          │
  │  ── How to test ──                                                       │
  │  Steps a reviewer runs locally to verify the change.                     │
  │                                                                          │
  │  ── Screenshots / notes for reviewers ──                                 │
  │  UI diffs, scratch context — useful for review, noise in git history.    │
  │                                                                          │
  │  ── A step's PR (into its lab's branch) ──                               │
  │  Add `## Review` after Decisions: each review's report, newest first:    │
  │  its REVIEW commit, the findings fixed, those declined with their ends,  │
  │  and each [D:ai]. A PR into main has no Review section.                  │
  └──────────────────────────────────────────────────────────────────────────┘
-->

## Summary

WHAT this PR changes and WHY, in 2–3 sentences wrapped ~72 chars.
Understandable on its own — not a restatement of the ticket title.

## What changed

- Tight bullets of the notable changes.
- One line each; the diff carries the detail.

## How it works

Short note on the mechanism. Keep a diagram only if it earns its place.

How to read (the order, and each main change's links; .claude/rules/workflow/pull-requests.md):

1. `<path>`: what it does. Calls [`<path>#L<a>-L<b>`](<permalink at the head sha>);
   docs: [<library or ai-docs/knowledge anchor>](<link>).

<details><summary>Architecture / flow diagram (optional)</summary>

```mermaid
graph TD
  a[caller] --> b[thing this PR adds]
```

</details>

## Decisions

Decision: One paragraph per non-obvious choice — a trade-off made, an
alternative rejected, or a downstream implication. This is the highest-
value section for the next developer and the next AI agent reading
`git log`. Add more `Decision:` paragraphs as needed; drop the section
only if the change is genuinely trivial/mechanical.

## Refs

Refs: ai-docs/tickets/<YYYY-MM-DD-HHmm>_<slug>/
