# The first request of 2026-12-16

What the owner wants (their words, condensed by the owner):

1. **Plan only the next step.** The lab sets the direction (Intent, No-gos, rough Map); only the
   step at hand gets a detailed Shape.
2. **One step = one branch = one PR.** A lab branch `<type>/<slug>` is cut from `main` and holds
   `lab.md`; its PR to `main` is the final one. Each step is a branch cut from the lab branch (a
   dependent step from the previous step's branch), and its PR targets the lab branch. Inside it,
   commits split for reading (today's rounds). Its description is a full review report: how to
   review it, in what order, what to look at, the decisions taken and why, a mermaid diagram
   where a flow changes.
3. **Audit before and after every step**: the Shape/design audit before, the review after.
4. **The agent does not wait for the owner.** The owner answers once, before the task starts,
   including whether to be asked anything along the way. After that the agent decides, audits
   its decisions and records them in the PR report.
5. **A decision that turns out wrong is fixed where it was made.** If step N shows that a
   decision of steps 1..N-1 must change, the new decision is audited first (does it solve the
   problem, does it fit the architecture and `decisions.md`). If confirmed, the agent changes it
   in the earliest affected unmerged branch and merges that branch forward through the stack
   (1→2→…→N). A merge happens only when an earlier branch has something a later one lacks. No
   rebase. Goal: **the owner never reviews code that is later thrown away.** Open: what to do
   when the affected step is already merged into the lab branch.
6. **Independent steps run in parallel** (own branches/worktrees).
7. **The end:** each approved step PR merges into the lab branch. The lab branch's PR goes to
   `main` as **one squash**, its description (the squash body) is the overall review guide:
   PR order, how they relate, the decisions, links to each step PR and its report.
8. **The hard open question: how can the agent audit its own decisions in place of the
   owner?** The owner often amends the recommended option, picks a non-recommended one, or
   brings a 3rd/4th option nobody proposed. Design a mechanism the owner can trust, with
   evidence, not argument.
