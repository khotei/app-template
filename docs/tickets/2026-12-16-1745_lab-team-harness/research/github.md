**Answer:** On a squash-only repo the step-PR flow works without any rebase while the steps are unmerged: you merge each branch forward, and every PR's "Files changed" still shows only its own step. Squashing a step into L is the weak point. After it, the next step's PR shows the squashed step's changes again. Merging L into that step conflicts wherever it touched the squashed step's lines (cases b and c below). A `git merge -s ours <squash-sha>` before merging L avoids the conflict, under one condition (Q2, Part A). If step PRs land into L with a true merge commit, none of this happens. That needs `allow_merge_commit=true` plus a ruleset that keeps `main` squash-only, which this public repo on a user account can have. GitHub's own "Stacked pull requests" feature needs linear history and rebases, so it conflicts with "no rebase". Base-chained PRs that are not linked into such a stack are unaffected.

## Evidence

**Repo state.** `gh api repos/khotei/app-template` returned:
- `allow_merge_commit:false, allow_rebase_merge:false, allow_squash_merge:true, delete_branch_on_merge:true`
- `squash_merge_commit_title:"PR_TITLE", squash_merge_commit_message:"PR_BODY"`
- `allow_update_branch:false, visibility:"public", owner_type:"User"`

`gh api repos/khotei/app-template/rulesets` returned `[]`. `gh api .../branches/main/protection` returned `"Branch not protected" (HTTP 404)`.

### Q1. The base branch is deleted after a merge: the PR is retargeted, not closed

Source: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-and-deleting-branches-within-your-repository (line 63 of the article body):

> "If you delete a head branch after its pull request has been merged, GitHub checks for any open pull requests in the same repository that specify the deleted branch as their base branch. GitHub automatically updates any such pull requests, changing their base branch to the merged pull request's base branch."

So when S1 is squashed into L and auto-deleted, the S2 PR (base S1) gets base L.

The same page, line 61, also says: "If the branch is associated with at least one open pull request, deleting the branch closes the pull requests." That covers deleting a branch whose own PR is still open.

### Q2. Squash vs merge commit, in a local experiment

- **Script:** `<scratchpad>/stack.sh <a|b|c> <squash|merge>`
- **Temp repo:** `mktemp -d $TMPDIR/stackexp.XXXXXX`, removed afterwards.
- **Branches:** main → L (`lab.md`) → S1 (edits line 2 of `base.txt`, adds `s1.txt`) → S2.
- **Squash emulation:** `git merge --squash S1; git commit` on L.
- **How GitHub's diff is reproduced:** GitHub's PR diff is a three-dot diff. "Pull requests on GitHub show a three-dot diff … (merge base)" (https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-comparing-branches-in-pull-requests). So the experiment uses `git diff L...S2`.

| Case | S1 landed by | `git diff --stat L...S2` before merging L into S2 | `git merge L` in S2 |
|---|---|---|---|
| a: S2 adds `s2.txt` only | squash | `base.txt`, `s1.txt`, `s2.txt` (S1 shown again) | `Merge made by the 'ort' strategy.` After it, the diff shows `s2.txt` only |
| a | merge `--no-ff` | `s2.txt` only | clean |
| b: S2 rewrites S1's line | squash | `base.txt`, `s1.txt` | `CONFLICT (content): Merge conflict in base.txt`, hunk `<<<<<<< HEAD S2-rewrote ======= S1-a >>>>>>> L` |
| b | merge | `base.txt` (`-S1-a +S2-rewrote`) only | clean |
| c: late fix on S1, already merged into S2 before the squash | squash | `base.txt` (4 lines), `s1.txt`, `s2.txt` | same conflict on line 2 |
| c | merge | `base.txt`, `s2.txt` only | clean |

The two hunks in the table are the only conflicts the runs produced (cases b and c). Case c's late fix on line 5 merged without a conflict. With a true merge commit, nothing is needed: the PR diff is already S2-only, and merging L forward is clean or can be skipped.

**Squash recovery without conflicts (Part A).** Script: `<scratchpad>/stack2.sh`, case b, with L moving on after the squash.

```
is S1 tip ancestor of S2? yes
$ git merge -s ours --no-edit <squash-sha>   -> Merge made by the 'ours' strategy. (tree unchanged)
$ git merge --no-edit L                       -> clean, brings other.txt
$ git diff L...S2                             -> only -S1-a +S2-rewrote
```

This is valid only if everything the squash holds is already in S2: S1's final tip must be an ancestor of S2, and L before the squash must be already merged into S2. Otherwise `-s ours` silently drops the difference.

GitHub's own docs say the same about reuse after a squash: "If you keep working on the same head branch after a squash merge, later pull requests can include commits that were already squashed into the base branch. This can make merge conflicts more likely…" (https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges).

### Q3. "Fix where it was made" (stack2.sh, Part B)

Setup: S1 → S2 → S3, all unmerged. A fix is committed on S1, then `git merge S1` in S2 and `git merge S2` in S3. Both merges were clean (`ort`).

- **No force-push needed:** for each branch, the old tip is an ancestor of the new one (`merge-base --is-ancestor` printed `yes-fast-forward` for S1, S2 and S3).
- **PR S2, base S1** (`diff S1...S2`): only S2's lines and `s2.txt`. It shows the fixed context line `S1-decision-FIXED` unchanged, not as a change.
- **PR S3, base S2** (`diff S2...S3`): only `-l6 +S3`.
- **Commits tab, S2** (`log S1..S2`): `Merge branch 'S1' into S2`, `S2: step 2`. The S3 PR likewise lists `Merge branch 'S2' into S3`.
- **Result:** the merge commit appears in the PR's commit list but adds nothing to "Files changed".
- **If S2's base were L instead of S1:** `diff --stat L...S2` gives `base.txt 4 ++--, s2.txt`, so S1's changes would show in S2's PR.

### Q4. The affected step is already squashed into L (Part C)

Option 1: a fix PR F1 to L, then merge L forward into the open steps.
- F1's diff is just `-S1-decision +S1-decision-FIXED`.
- `git merge L` in S2 was clean. S2's PR diff stays S2-only, with the fixed line as context.
- Cost: one more small PR that the owner reviews; the wrong code stays in L's history until it is squashed to `main`. No conflict here because S2 was already synced to L with `-s ours`.

Option 2: `git revert <squash>` on L.
- L returned to `l2`. After `git merge L`, S2 lost S1's line entirely (`l1 l2 l3 S2-uses-decision`).
- Cost: every open step loses the step it builds on. The corrected step must land again in full (a revert of the revert plus the fix, or a new PR), and the owner reviews it again. The extra history (the revert plus the re-landing) disappears in the final squash to `main`.

Option 3 (I assume, not run): reopening S1 is not possible after its branch is deleted; restoring the branch and opening a new PR is option 1 with a different branch name.

Recommendation is a decision for the orchestrator. On the facts, option 1 is the only one that keeps "no code reviewed twice" for the open steps.

### Q5. REST endpoints

Sources: https://docs.github.com/en/rest/pulls/pulls and https://docs.github.com/en/rest/branches/branches, plus a read-only GraphQL introspection.

- **Change a PR's base:** `PATCH /repos/{o}/{r}/pulls/{n}` with body `base`. Exists. Its body params are `title, body, state, base, maintainer_can_modify`; there is no `draft`.
- **Update a PR branch:** `PUT /pulls/{n}/update-branch` does a merge only: "Updates the pull request branch with the latest upstream changes by merging HEAD from the base branch into the pull request branch." Its only body param is `expected_head_sha`. A rebase is possible only through GraphQL `updatePullRequestBranch` with `updateMethod: MERGE|REBASE` (introspection returned `"Update branch via merge" / "Update branch via rebase"`).
- **Merge a PR:** `PUT /pulls/{n}/merge` takes `commit_title`, `commit_message` ("Extra detail to append to automatic commit message"), `sha` and `merge_method: merge|squash|rebase`. The docs note: "This endpoint does not support stacked pull requests or merging with a merge queue." A newer `PUT /pulls/{n}/merge-async` takes the same params plus `merge_action` and `bypass_rules`, and "is the required API for merging stacked pull requests."
- **Create as draft:** `POST /pulls` with `draft` (boolean). Exists. Drafts are available in public repos on GitHub Free.
- **Mark ready for review:** GraphQL only. `markPullRequestReadyForReview` and `convertPullRequestToDraft` are in the Mutation list; there is no REST field. `gh pr ready` wraps it.
- **`POST /repos/{o}/{r}/merges`:** exists, with body `base`, `head`, `commit_message`. It returns 201 (merge commit), 204 (already merged) or 409 (conflict). I assume `allow_merge_commit=false` does not block it, because that setting governs PR merges; not tested, since testing would write to the repo.

Read-only checks in this environment all worked; none failed:
- `gh pr list` → `124 :sparkles: feat(spend-limits): Limit each user's model spend feat/spend-limits DRAFT`, exit 0.
- `gh pr view 124` → title, `state: DRAFT`, author `khotei`. It also prints a `gh event listen` hint.
- `gh api graphql -f query='{viewer{login}}'` → `{"data":{"viewer":{"login":"khotei"}}}`.

### Q6. Different merge methods per branch: yes, if the repo allows merge commits

Source: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets:

> "Optionally, you can require a merge type of merge, squash, or rebase. This means the targeted branches may only be merged based on the allowed type. Additionally if the repository has disabled a merge method and the ruleset required a different method, the merge will be blocked."

The REST rule parameter is `allowed_merge_methods`: "Allowed values include `merge`, `squash`, and `rebase`. At least one option must be enabled." (https://docs.github.com/en/rest/repos/rules).

So the setup would be: repo `allow_merge_commit=true` (keeping squash), plus a ruleset on `main` with `pull_request.allowed_merge_methods=["squash"]`. Lab branches, with no ruleset, then accept merge commits. The repo-level flag must be true, because a ruleset cannot allow a method the repo has disabled. Alternatively, "Require linear history" on `main` blocks merge commits but still allows rebase, and rebase is off at repo level anyway.

Availability (about-rulesets page banner): "Rulesets are available in public repositories with GitHub Free and GitHub Free for organizations, and in public and private repositories with GitHub Pro, GitHub Team, and GitHub Enterprise Cloud." The repo is public, so this applies.

Side effect (my inference, not run): with `allow_merge_commit=true`, a PR to `main` cannot be merged by a merge commit once the ruleset exists, but a direct push of a merge commit to `main` can, because `main` is unprotected. The ruleset should then also restrict pushes; whether it should is a decision.

### Q6a. GitHub's native stacked PRs conflict with "no rebase"

Source: https://docs.github.com/en/pull-requests/reference/stacked-pull-requests:
- "The stack has a **fully linear history** between its branches" is a merge requirement.
- "To restore a linear history, run a cascading rebase."
- "When the bottom pull request is merged, a rebase happens automatically."

The server-side "Rebase stack" "Force-pushes each rebased branch" (managing-stacked-pull-requests).

Stacks are opt-in. Per creating-stacked-pull-requests: "GitHub recognizes the chain and shows a **recommendation banner** offering to turn them into a stack … confirm to link". So base-chained PRs stay ordinary PRs unless someone confirms that banner.

### Q7. PR limits

- **Body length:** I found no official GitHub doc for it. `peter-evans/create-pull-request` PR #1915 adds `// 65536 characters is the maximum allowed for the pull request body.` and truncates to 65536 (`gh api repos/peter-evans/create-pull-request/pulls/1915/files`). A community thread says the limit is not in the API docs: https://github.community/t/maximum-length-for-the-comment-body-in-issues-and-pr/148867.
- **Mermaid:** "Diagram rendering is available in GitHub Issues, GitHub Discussions, pull requests, wikis, and Markdown files." (https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams).
- **Squash commit body:** configuring-commit-squashing says you can choose "the pull request title and description" as the default message. The repo's `squash_merge_commit_message=PR_BODY` means the squash commit body defaults to the PR body. Through the API, `commit_message` overrides it; through `gh pr merge`, `--body` does.

## Options (only where the evidence allows several)

- **A. Keep squash-only; step PRs squash into L.** Nothing to configure. After each step lands, every open later step must merge L forward, and that conflicts wherever the later step touched the squashed step's lines. The fix is `git merge -s ours <squash-sha>` then `git merge L`, which is safe only under the ancestor condition in Q2. L's history is squashes, which are squashed again into `main`.
- **B. Allow merge commits at repo level, plus a `main` ruleset allowing squash only.** Step PRs land into L as true merge commits, and every merge forward in the experiment was clean with S2-only diffs. It costs one setting change and one ruleset, and `main` should also get push protection.
- **C. Adopt GitHub's native stacks.** You get stack merge, auto-retarget and CI against the trunk, but it requires linear history and rebases with force-push, which contradicts the owner's "no rebase".

## Unverified

- I assume GitHub's conflict status and "Files changed" match local `git merge` and `git diff A...B`. The docs say GitHub "creates a test merge commit whose parents are the latest commit on the base branch and the pull request's head commit" (available-rules-for-rulesets) and that PRs show three-dot diffs. No PR was created on GitHub.
- How GitHub renders a merge commit when you open it alone in the Commits tab.
- Whether retargeting also happens when the head branch is deleted by auto-delete rather than by hand. I assume yes; the doc wording covers any deletion after the merge.
- Whether `POST /merges` works with `allow_merge_commit=false`.
- The 65,536 limit is not documented by GitHub.

Repo `./` was not touched: same branch `feat/spend-limits`, `git status --short` empty. Temp repos were removed; the scripts stay in the scratchpad (paths above).