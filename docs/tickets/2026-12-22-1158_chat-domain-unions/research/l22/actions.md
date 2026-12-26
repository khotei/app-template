# The versions of the GitHub actions (part 483: "did you upgrade versions? Why not, is it has benefits")

Read on 2026-12-26. Tree: chat-domain-unions-L22-gates at c0aa794b74; before L22: 7526bbf805.

## Answer

L22 raised no version. It replaced each moving tag by the commit that tag pointed at. Every pin except
one is the newest release today. The exception is `actions/checkout` in the two Claude workflows: v4.4.0,
where `ci.yml` has v7.0.1. Raising it is worth doing: two `uses:` lines, no option to change.

Why L22 did not: commit 21171a54be says "A pin is asked, not a bump, and no run would show a bump there
before the merge". The step's Shape had planned v7 there (lab.md:9841). The second reason is only
partly right, see "What a PR can show".

## Before, now, newest

| Action | Workflow | Before L22 | At c0aa794b74 | Newest release |
|---|---|---|---|---|
| actions/checkout | ci.yml (2 jobs) | `@v7` | 3d3c42e5aac5 # v7.0.1 | v7.0.1 (2026-07-20) |
| actions/checkout | claude.yml, claude-code-review.yml | `@v4` | 11d5960a3267 # v4.4.0 | v7.0.1 |
| oven-sh/setup-bun | ci.yml (2 jobs) | `@v2` | 0c5077e51419 # v2.2.0 | v2.2.0 (2026-03-14) |
| actions/cache | ci.yml (2 jobs) | `@v6` | 55cc8345863c # v6.1.0 | v6.1.0 (2026-06-26) |
| anthropics/claude-code-action | claude.yml, claude-code-review.yml | `@v1` | bbf0250c9672 # v1.0.298 | v1.0.298 (2026-12-12) |

Sources: `git diff 7526bbf805 c0aa794b74 -- .github`; `git ls-remote --tags` of each action;
`gh release list` and `releases/latest`. Each pin equals both its exact tag and its major tag today
(checkout v7 and v4, setup-bun v2, cache v6, claude-code-action `v1^{}`). GitHub marks the release named
`v1` as claude-code-action's "Latest"; its tag points at the same commit as v1.0.298.

A consequence of pinning: these no longer move by themselves. claude-code-action releases often
(v1.0.288 on 2026-11-23 to v1.0.298 on 2026-12-12), and its main branch is 24 commits past the pin with no
tag yet (`gh api .../compare/v1.0.298...main`), several of them hardening ("Hide checkout's credentials
from the session (#2171)"). They arrive only when someone changes the pin.

## actions/checkout, v4.4.0 to v7.0.1

- **Inputs and defaults: identical.** `diff` of the two action.yml files has one difference, line 116:
  `using: node20` becomes `using: node24`. So `fetch-depth` stays 1, `persist-credentials` true,
  `sparse-checkout` null.
- **Runtime and least runner:** release v5.0.0: "Update actions checkout to use node 24" and "Minimum
  Compatible Runner Version v2.327.1". All our jobs are `runs-on: ubuntu-latest`, GitHub's own runners.
- **Where the token is kept (v6):** README at v7.0.1: "`persist-credentials` now stores credentials in a
  separate file under `$RUNNER_TEMP` instead of directly in `.git/config`" and "No workflow changes
  required". From a Docker container action, git with the token needs runner v2.329.0; claude-code-action is
  `using: "composite"` (action.yml:198), not one.
- **Fork safety (v7.0.0):** refuses fork PR code under `pull_request_target` and `workflow_run`. v4.4.0
  already has it ("backport `allow-unsafe-pr-checkout` to v4"), and no workflow of ours uses either event.
  So it is no gain and no break here.
- **Dependencies (v7):** README: "Updated direct and transitive dependencies, including security fixes for
  known vulnerabilities".
- v7.0.1 itself: three small fixes (the unsafe-PR check skipped at its default, branch-name trimming,
  escaping of `--unset` values). v4.4.0's notes say only "backport fixes to releases-v4"; which, was not read.
- **End of Node 20:** no announcement and no warning text was found in the release notes, READMEs and
  action.yml read. GitHub's blog and our run logs were outside this task's limits. From memory only,
  UNVERIFIED: GitHub has announced Node 20's removal from its runners and warns in runs that use it.
  Confirm it in the "Annotations" of any Claude Code Review run, which uses v4.

## What claude-code-action itself uses

At v1.0.298 (pinned and newest, so one reading): examples/claude.yml:29, .github/workflows/claude.yml:65
and .github/workflows/claude-review.yml:20 say `actions/checkout@v6`. All 10 examples that check out do,
except test-failure-analysis.yml:26 (v4); docs/solutions.md:405 is also v4. Its README names no checkout.
None uses v7. The step both of ours resemble passes `fetch-depth: 1`, as ours do. Its own setup-bun pin is
the same commit as ours (action.yml:203).

## Our options against the newer versions

| Option | Affected? |
|---|---|
| checkout `fetch-depth: 1` | no: same input, same default |
| setup-bun `bun-version-file`; cache `path`, `key`, `restore-keys` | no: already at the newest |
| claude-code-action `claude_code_oauth_token`, `prompt`, `claude_args`, `plugins`, `plugin_marketplaces`, `additional_permissions` | no: already at the newest; all six are inputs in its action.yml |

## What a PR can show before the merge

- **ci.yml:** yes, runs on `pull_request`. PR #192 ran these pins green (lab.md:9491-9494).
- **claude-code-review.yml:** the checkout step, yes: it runs on `pull_request`, but only when the PR is not
  a draft (its `if:`). The Claude step probably not: the action has an output
  `skipped_due_to_workflow_validation_mismatch` (action.yml:451), used when no `github_token` is passed, as
  in ours. Its name says the action skips when the workflow differs from the default branch's. The source
  was not read, so this is an inference.
- **claude.yml:** `issue_comment` and `issues` run from the default branch: only after the merge. The two
  review events may run from the PR; not checked.

After the merge, one `@claude` comment and one non-draft PR show the rest. If it fails, only the Claude
helpers stop; no gate depends on them. Undo is the same two lines.

## Recommendation

| Action | Do | Gain | Risk |
|---|---|---|---|
| checkout, Claude workflows | raise to 3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1 | off Node 20; token out of .git/config; newer dependencies; one version in the repository | the action's docs show v6, not v7; the pair is not seen running |
| checkout, ci.yml | leave | newest | - |
| setup-bun | leave | newest, on node24 | - |
| cache | leave | newest, on node24 | - |
| claude-code-action | leave; raise when a release brings what is wanted | newest | the pin ages; nothing here raises it |

Alternative for checkout: v6.1.0, the major the action's examples use. It has the same runtime and token
layout, but leaves two versions in the repository.

Gate images (out of scope): ShellCheck v0.11.0 (Makefile:142). lychee 0.24.2 (Makefile:143).

## Unverified

- GitHub's end date for Node 20, and the warning v4 prints in a run.
- claude-code-action v1.0.298 working with checkout v7.0.1.
- That the Claude step skips on a PR that edits its workflow (inferred from an output's name).
- Which branch the two review events of claude.yml take the workflow from.
