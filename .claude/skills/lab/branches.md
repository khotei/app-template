# Branches

Part of the lab skill. A section or a move named here and not headed here is in
[SKILL.md](SKILL.md), or in the file its line there links.

A macro's lab branch holds its `L0` rounds, a vendored pull (`make vendor-<lib>`) among them, as
its PR to `main` carries the pull's `git-subtree-*` lines, its learn steps' and the `L1` a micro
became, and lands on `main` by one squash; each other step is a branch and a PR into it, never
rebased. You read GitHub's side from `origin/<branch>` after a `git fetch --prune`, and
`git switch` to the branch a round lands on only while no agent works in the tree and
`git status --short` is empty. Of the merges, only a merge forward, a step's branch taking its
target, is a round, of that step: `:wrench: chore(<slug>): L<n>.<r> Merge <what>`.

- **A step's branch** `<type>/<slug>-L<n>` is cut when `step` opens it, from `origin/` of the
  newest step's branch there not yet merged, else of the lab's branch, and pushed. Its target is
  that step's branch while it exists on `origin`, else the lab's branch.
- **After rail 1**, the local lab branch takes `origin/` of itself by `git merge --ff-only`, and
  each open step whose target holds a commit it lacks merges it, with no word of the owner,
  `git merge -m "<subject>" origin/<target>`, the lowest step first; a conflict you resolve there,
  in `lab.md` each side's change kept, one Map row a step, and one in code you show the owner
  before the merge commit.
- **Its PR** opens on the owner's word after the review of its first round built, as a draft into
  its target titled `<gitmoji> <type>(<slug>): <Subject> (L<n>)`, the reports of its reviews so
  far in its body (Review step 5); from then each round and merge on its branch is pushed. After
  the close, `gh pr ready <n>`, and on the owner's word
  `gh pr merge <n> --merge --subject "<the PR's title>"`, as `squash-merge-with-the-description`
  allows.
- **A fix lands where its decision was made:** a round of that step, on its branch while it is
  unmerged, else on a branch `<type>/<slug>-L<n>.<r>` cut from `origin/` of the lab's branch,
  named by its first round, with a PR of its own. A closed step's section takes the fix's Notes
  and redrawn rows under its Output until the fix's close; its Map row stays `done`.
- **A step the owner drops** has its PR closed unmerged on his word, its branch kept, its Map row
  `dropped`, and so has each step stacked on it; its rework opens as a new step, its `shaper`
  given the dropped step's Shape.
- **The lab's PR** opens as a draft at the lab's close, on the owner's word, its How to read
  starting with the step PRs in their order, each linked; once `review all` is settled,
  `gh pr ready <n>`, and remind the owner that an ultra review of it, `/code-review ultra <n>`,
  is his to type and is billed.
