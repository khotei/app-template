**Answer.** The shell, Makefile and CI gates are already near their strictest. `make sh-lint` runs ShellCheck with every optional check but two and has 0 findings, and CI misses no gate of `make check`. What is left is mostly reach: three gaps where a gate passes unseen (group A), two tools the project lacks and whose first run is clean (group B), and the commit format, which only review holds (group C).

All runs were in my copy of dc94660669, `/private/tmp/claude-501/s/964436684703/scratchpad/lint-strict/shell-make-ci`. The tree is untouched. I ran `git init` and `git add` in the copy, because `sh-lint` and `doc-lint` list files through git.

## The state today

| Part | State | Shown by |
|---|---|---|
| `make sh-lint` | ShellCheck 0.11.0 by image digest, `enable=all`, no severity filter, so a style note fails it. Off: SC2250 (braces everywhere), SC2249 (default case). Exit 0, 0.4 s | `Makefile` `sh-lint`; `.misc/lint/shellcheckrc:6-12` |
| What it reaches | `*.sh` outside `repos/` and `docs/tickets/`: two files, `.claude/hooks/make-check.sh` and `.misc/claude/postgres-mcp.sh`. Not reached: `.husky/pre-commit`, `.husky/pre-push`, the Makefile's recipes, the workflows' `run:` blocks | its own `git ls-files` line, run |
| Strictest run, nothing disabled | 11 findings, all SC2250. The one inline exemption (`make-check.sh:10`, SC2016) is needed: removed, it gives 1 finding | run |
| Shell formatter | none in the project | `package.json`, `Makefile` |
| Makefile lint | none. By my count all 30 targets are in `.PHONY` and have a help line | counted |
| `scripts/**/*.ts` | inside `bun lint`, `bun fmt` and `make typecheck` | `tsc --listFilesOnly` per project |
| Config files | `bun lint` and `bun fmt` cover all. Three code files are in no tsconfig, so the type gate never reads them: `vitest.config.ts`, `.misc/lint/markdownlint-cli2.mjs`, `.misc/lint/rule-filters.mjs`. `apps/web/vite.config.ts` and `kernel/data/drizzle.config.ts` are typed | 388 code files compared with 385 typed |
| Workflow lint | none | `.github/workflows/` |
| CI against `make check` | equal: the matrix's 8 entries are `check`'s gates with `test` split into `test-unit` and the `e2e` job. Nothing missing on either side. The list is kept by hand | `diff` of the two lists |
| Git hooks | `pre-commit`: `bun lint --staged`, `bun fmt --staged --check`, `make typecheck`. `pre-push`: `make test`. Husky runs each with `sh -e`, so any line stops it. Seen first in CI or a hand-run `make check`: `sh-lint`, `doc-lint`, `link-check`, `api-client-check`, `migration-check` | `.husky/*`; `node_modules/husky/husky` |
| `package.json` scripts | `prepare` alone at the root, a `dev` in each of api, workers and web. Nothing to tighten | read |

## Group A. Gates that pass where they should not (strongest)

| # | Candidate | Findings | Fix | Recommendation |
|---|---|---|---|---|
| A1 | `pipefail` for make's recipes | 1 real hole | by hand | on, with the code brought to it |
| A2 | `sh-lint` also reads `.husky/pre-commit` and `.husky/pre-push` | 2 (SC2148, no shebang) | one comment line in each | on, with the code brought to it |
| A3 | `vitest.config.ts` in the type gate | 0 | none needed | on as it is |

**A1.** `sh-lint` pipes `git ls-files` into `xargs -r docker run`. When git fails, the list is empty and the gate is green: `GIT_DIR=/nonexistent make sh-lint` printed `fatal: not a git repository` and exited 0. The same command with `SHELL='/bin/bash -o pipefail'` exits 2.

```diff
// Makefile
+ SHELL = /bin/bash -o pipefail
```

- This form works on GNU Make 3.81. `.SHELLFLAGS` does not: probed, its failing pipe still exited 0.
- `sh-lint`, `doc-lint`, `lint` and `typecheck` stay green under it.
- Risk: `migration-check` ends in `| grep -q`. Under `pipefail` a writer that `grep -q` cuts short makes the pipe fail; a toy recipe with a large output gave error 141. I did not run `migration-check`, so check it or rewrite it first.
- Narrower option: rewrite the `sh-lint` recipe alone, so git's failure stops it.

**A2.** With `# shellcheck shell=sh` at the top of each hook, or `-s sh` on the call, both have 0 findings. Do not put `shell=sh` in the shared rc file: probed, it wrongly refuses arrays in a `#!/bin/bash` script.

**A3.** I planted `const wrong: number = "text"` in `vitest.config.ts`, and `make typecheck` still exited 0. Under the base config the file has 0 errors today. The cost is one more small tsconfig and a reference in the root `tsconfig.json`.

## Group B. Two new tools, clean today

| # | Candidate | Findings | Fixes itself | Recommendation |
|---|---|---|---|---|
| B1 | `actionlint` on `.github/workflows/` | 0 at defaults; 2 with ShellCheck's optional checks as `shellcheckrc` sets them | no | on as it is, at defaults |
| B2 | `shfmt -i 2` on the shell scripts | 0 of 4 files | yes, `-w` | on as it is |

**B1.** On a planted workflow it refused a misspelt runner label, `matrix.gat` for `matrix.gate`, an unquoted `$FOO`, and a pull request's title placed inside a `run:` block (script injection). No gate sees these today.
- Run time 0.27 s.
- Cost: one more image pinned by digest beside ShellCheck's, a `make` target, a line in `check` and one in the CI matrix.
- I ran 1.7.7, an image already on this machine; the project pins none. It carries ShellCheck 0.10.0, not the project's 0.11.0.
- The 2 optional findings are `ci.yml:65` (SC2312) and `ci.yml:88` (SC2292). Both are harmless there.

**B2.** The scripts already have this form, so it only keeps it. `-bn` (operators open a line) would refuse both `.sh` files; leave it out. Cost: a tool pinned by image, for four short files. I ran 3.15.0 from this machine. It is worth taking only if more shell is expected.

## Group C. The commit message, held by review alone

| # | Candidate | Findings | Recommendation |
|---|---|---|---|
| C1 | a `commit-msg` hook for the subject and the body's width | see below | on, with the code brought to it (new commits only) |

It would hold `gitmoji-and-type` (the closed list of pairs), `subject-line` (capital, no period, 50 characters) and `commit-format` (body wrapped at 72). I counted with a throwaway script:

| Range | Commits | No `<gitmoji> <type>(<scope>):` form | Wrong pair | Subject over 50 | Body line over 72 |
|---|---|---|---|---|---|
| `main~60..main` | 60 | 2 | 0 | 0 | 23 |
| `main..dc94660669` | 563 | 0 | 0 | 1 | 15 |

- Examples: `25dbbb9074` (no gitmoji), `d48bad94ce` (51 characters), `4e31a77c48` (body width). Some wide lines may be diagrams or tables, so a width check needs an exemption for them.
- The subject is already kept well; the gain is mostly the body's width.
- Cost: `commitlint` as a dependency, or a small script of ours. The hook does not see a PR's title and description, which become the squash commit, so those need a CI step too.
- `difference-ends-in-rule-or-code` says no difference ends in a new hook or check script. Your order to tighten the gates would override that line here, and the change must name it.

## Group D. When and how the gates run (a choice, not a lint)

| # | Candidate | Recommendation |
|---|---|---|
| D1 | `sh-lint` and `doc-lint` before a push | on, in `pre-push` |
| D2 | CI's matrix read from the Makefile instead of listed by hand | leave off for now: equal today |
| D3 | `permissions: contents: read` and `timeout-minutes` in `ci.yml` | on, by hand |

- **D1.** `one-change-per-commit` asks each commit to be green under `make check`, but the hooks run only part of it. `doc-lint` took 10 to 13 s in my copy and `sh-lint` 0.4 s. `pre-push` already needs Docker for the e2e run. Fuller option: `pre-push` runs `make check`, which also repeats the lint and the typecheck; its total time is not measured.
- **D2.** A `GATES` variable in the Makefile, printed as JSON by a first CI job, would leave one list. It costs an extra job before every gate.
- **D3.** `ci.yml` sets neither, while both Claude workflows set `permissions`. `ci.yml:88` waits in an `until` loop for a file, so a pull that never finishes holds the job until GitHub's own limit. No tool I could run checks this.

## Group E. Leave off

| Candidate | Findings | Why |
|---|---|---|
| SC2250, braces on every variable | 11: `make-check.sh:12`, `make-check.sh:19`, `postgres-mcp.sh:11` | turned off on purpose (`shellcheckrc:8-9`); no bug class |
| `checkJs` on the two `.mjs` files | 30 errors in 2 files: 15 missing parameter types, 10 `strictBooleanExpressions`, 5 others | hand fixes for about 210 lines that `doc-lint` runs each time; I saw no bug among them |
| ShellCheck on the Makefile's recipes | 6 over 36 recipes | no ready tool: it needs an extractor of ours. Two places are worth a hand fix, below |
| `make --warn-undefined-variables` | 1 over seven targets (`GITHUB_ACTIONS`, `Makefile:159`) | `STAGE`, `NAME` and `MODE` are optional by design, and it only warns |
| A Makefile linter (`checkmake`) | not run | not installed; the `.PHONY` and help checks I made by hand give 0 |
| A check that each `workspace:*` dependency has its tsconfig reference | 0 over 11 workspaces | no gate checks it, but it needs a script of ours and nothing has drifted |

**SC2249** (a default case) is a small extra: it is turned off for "the scripts' cases", and neither script has a `case` any more. Removing the line gives 0 findings.

**Worth a hand fix:** `Makefile:38` and `Makefile:41` (`make setup`) compare two `git rev-parse` outputs. If git fails, both are empty and equal, so the recipe goes on as if in the main tree and writes the main tree's `STAGE` and `PORT_BASE` into `.env`. This is read from the code and from ShellCheck's SC2312, not run.

## The gates' time in the copy

`bun lint` 2.6 to 3.2 s; `bun fmt --check` 0.04 s; `make typecheck` 10 s cold and 0.8 s warm; unit tests 10 s (598 passed). Other agents were running on the machine, so read these as rough.

## Not run

See the notRun field.
