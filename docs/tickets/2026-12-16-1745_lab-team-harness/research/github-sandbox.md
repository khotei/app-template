# The stack on GitHub itself: a run on a private sandbox repository

An agent (`general-purpose`, `opus high`, 2026-12-17) ran the lab's branch flow on a private
repository of dummy files, `lab-stack-sandbox`, in the owner's account. Each line is the command
it reports and that command's trimmed output; the main session re-ran none of them.

| # | Question | Result | Command → output |
|---|---|---|---|
| 1 | Merge commits and squash both allowed, branches deleted on merge | pass | `gh api -X PATCH repos/…/lab-stack-sandbox -F allow_merge_commit=true -F allow_squash_merge=true -F delete_branch_on_merge=true` → all three `true` |
| 2 | A stacked PR (`feat/x-L2` → `feat/x-L1`) shows only its own step | pass | `gh pr view 2 --json files` → `a.txt +1 -2, b.txt +1 -0`; PR 1 shows only its two added lines |
| 3 | A fix on step 1, merged forward into step 2 by a plain push | pass | both PR diffs still show only their own step |
| 4 | Step 1 merged by `gh pr merge 1 --merge` | pass | `feat/x-L1` deleted by GitHub; `gh pr view 2 --json baseRefName,mergeable,mergeStateStatus` → `feat/x`, `MERGEABLE`, `CLEAN`; PR 2's diff unchanged |
| 5 | A fix branch for the merged step, its PR merged, the lab branch merged forward into step 2 | pass, with one conflict by hand | `git merge origin/feat/x` → `CONFLICT (content)` in `a.txt`; resolved by a merge commit, no force-push; PR 2 still shows only step 2; the line step 2 deleted did not come back, nor after the squash to `main` |
| 6 | A ruleset that holds `main` to squash | not run | `gh api -X POST repos/…/rulesets` → `403`, "Upgrade to GitHub Pro or make this repository public to enable this feature." |
| 7 | A ruleset that refuses a squash into lab and step branches | not run | the same `403`; `GET …/rulesets` also `403` |
| 8 | Merging as the owner with no CI and no `--admin` | pass without rulesets | every `gh pr merge --merge` and the final `--squash` went through; `main` holds `Lab x (#4)`, one parent |

What the run adds:

- The conflict of item 5 came from the test: the fix changed the line right above one that step 2
  deletes, and git treats touching lines as a conflict. A fix to a merged step that touches lines
  next to a later step's edits needs a resolution by hand in that step's branch.
- `delete_branch_on_merge` also deleted the lab branch `feat/x` once its PR was squashed into
  `main`.
- Right after a push `mergeable` reads `UNKNOWN`, and `MERGEABLE` a few seconds later.
- No PR was closed by the deletion of its base: PR 2 was retargeted.

The ruleset bodies that were sent and refused only by the plan check:

```json
{"name":"main-squash-only","target":"branch","enforcement":"active",
 "conditions":{"ref_name":{"include":["~DEFAULT_BRANCH"],"exclude":[]}},
 "rules":[{"type":"pull_request","parameters":{"required_approving_review_count":0,
  "dismiss_stale_reviews_on_push":false,"require_code_owner_review":false,
  "require_last_push_approval":false,"required_review_thread_resolution":false,
  "allowed_merge_methods":["squash"]}}]}
```

The second is the same with `"include":["refs/heads/feat/**"]` and
`"allowed_merge_methods":["merge"]`.

Unverified, the agent's: whether a `pull_request` rule on `refs/heads/feat/**` also blocks the
plain push to a step branch that item 3 needs (it assumes yes, so the rule would cover lab
branches only); whether `allowed_merge_methods` refuses `--merge` or asks for `--admin`; whether
classic branch protection is open on this plan.
