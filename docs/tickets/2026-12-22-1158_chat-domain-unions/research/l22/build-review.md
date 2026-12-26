# L22, the review of its build to L22.8

One read-only workflow over `537da5e68a..21171a54be`: an Intent and a Rules reviewer (`opus medium`), a Hunt
(`opus high`), each with probes in a copy of its own, then a second reader of every finding (`opus high`).
Four agents, 505,876 tokens. Its answer: 3 findings from 3 of 3 passes; second reader: 3 confirmed (0 for the owner), 0 refuted, 0 unsettled; of a kind never deferred: 0.

## Confirmed

- I1 [intent] form comment-says-why tsconfig.base.json:16 — The comment at lines 16-17 says tsc -b emits declarations only "into each workspace's gitignored outDir". Since L22.6 the root project, which is no workspace project, also emits for the root's own files into node_modules/.cache/tsc/root. L22.6 corrected the same statement in docs/knowledge/tooling.md and left this copy. — shown — second reader: confirmed: tsconfig.base.json:16-17 says `tsc -b emits declarations only, into each workspace's gitignored outDir`. In my copy of 21171a54be, `make typecheck` exits 0 and node_modules/.cache/tsc/root holds tsconfig.tsbuildinfo and vitest.config.d.ts. The root is not in package.json's `workspaces`, so the sentence no longer covers every project. 7b54864fd9 (L22.6) corrected the same fact at docs/knowledge/tooling.md:649 and left this copy. A search for `each workspace's` finds no other. I tried to refute it on the form tier, as the line itself is unchanged. That fails: the Applicability of `comment-says-why` takes the case as its own (`A comment a change makes wrong was restating code`), and this change made it wrong. The harm is to reading only; no gate is affected. — fix: tsconfig.base.json:17: `// declarations only, into each project's gitignored outDir` (one word: workspace's -> project's). The why, that composite forbids noEmit (TS6310), stays. (small)

- R1 [rules] strict check-change-seen-failing tsconfig.json:2 — L22.6 puts vitest.config.ts under the base's Effect diagnostics as well as the compiler, and its message says so, but every probe it lists is TS2322. The rule asks that "each ban the change can affect is seen failing on one probe ... the bans it adds"; no Effect diagnostic was shown refusing a root file. Run here, it does refuse, so only the record is missing. — shown — second reader: confirmed: The message of 7b54864fd9 says the root's files are now `under the base's compiler options and Effect diagnostics`, but every probe in its Seen: list is TS2322, a compiler error. Neither the Shape's row 3, the lab's note in 8f3e0c48c1 nor the research names an Effect diagnostic refusing vitest.config.ts. `check-change-seen-failing` (strict) asks for a probe that `this ban alone refuses`, and TS2322 does not show that the plugin's diagnostics reach the root project. The gate itself is sound. In my copy, a string used as a ternary's condition in vitest.config.ts gives `error TS377029 ... effect(strictBooleanExpressions)`, exit 2. The same plant with the tsconfig.json of 537da5e68a gives exit 0, and with the plant removed exit 0. So this is a gap in the record, not a false green. One Effect probe is enough: the change adds one file to the project and leaves each diagnostic's severity as it was. — fix: No code change. In the step's next text (the lab.md note of the fix round, then the PR description), record: a string as a ternary's condition in vitest.config.ts: `make typecheck` exit 0 with the old root tsconfig, exit 2 by TS377029 with the new one, exit 0 once removed. Leave the commit message as it is. (small)

- R2 [rules] strict check-change-seen-failing Makefile:97 — Under L22.3's pipefail, api-client-check newly refuses a generator that fails after printing the whole client. The message states this from reading the pipe, and its Seen: list shows only a changed line and a clean tree, so the added refusal was not seen failing. Run here, it does refuse, so only the record is missing. — shown — second reader: confirmed: The message of 496ff63128 says `api-client-check` `now also fails on a generator that fails after it printed the whole client`, under `The other pipes, read again`. Its Seen: list has only a changed line (exit 2) and a clean tree (exit 0). The Shape adds a broken openapi.json, exit 2, but that does not show the new refusal: in my copy it exits 2 under /bin/sh as well as under the new SHELL. So the one refusal pipefail adds to this gate has no probe on record, which `check-change-seen-failing` (strict) asks for. The gate itself is sound. In my copy, with API_CLIENT='cd apps/web && { cat shared/api.generated.ts; exit 3; }', it exits 2 under the new SHELL and 0 with SHELL=/bin/sh. The same writer without the `exit 3` exits 0 under the new SHELL, so the refusal comes from the pipe's status alone. — fix: No code change. In the same next text as R1's, record the probe: a generator that prints the whole client and then exits 3 gives exit 0 under /bin/sh and exit 2 under the new SHELL; the same one exiting 0 passes. (small)

## The second reader

All three findings are confirmed, all are small, and none needs the owner. No gate gives a false green or a false red in any of them.

- **I1** is a one-word fix to a comment in tsconfig.base.json that L22.6 made inaccurate.
- **R1 and R2** are missing records. The refusals work, but the commits do not show them. My runs show both, each with the old configuration passing the same plant, so one line each in the fix round's note and the PR description closes them. No commit needs rewriting.
- **For R2**, the Shape's broken-openapi.json run cannot stand in for the missing probe: that case exits 2 under the old shell too.

My runs were in a copy of 21171a54be, with its own repository and its own `bun install`, at /private/tmp/claude-501/s/964436684703/scratchpad/l22-review/second-reader-refute. Every plant was reverted and `git status` there is clean. While restoring openapi.json I also wrote one scratch file of my own at /tmp/none, outside that directory, and removed it. In the L22 worktree I only read through git.

What I could not check: whether the implementer ran either probe without recording it, since I read only the commits, lab.md and the research folders; and both refusals under the GNU Make of CI's runner, since my runs used this machine's make.

Not judged: the rest of the range beyond these three findings, as the brief gave me only them.

## Unverified

- intent not judged: The commits of actions/checkout v4.4.0 and anthropics/claude-code-action v1.0.298 against their tags (ls-remote not allowed to this pass, neither is in repos/); the messages' "before" states, timings, gh run durations and actionlint run (taken from the messages); make test-unit not rerun; the new SHELL under make app-start, a deploy and CI's GNU Make; each intermediate commit's gates on its own; agents.md, pull-requests.md and toolkit.md inconclusive on a diff.

- rules not judged: Every file of the range was read. Not read: GitHub's workflow syntax reference and the actions' own sources (timeout-minutes and permissions were compared only with the vendored repos/effect/.github/workflows/check.yml); the action pins were not checked against their repositories. Not run: GNU Make and GNU xargs as on CI's runner, make check, the e2e run. workflow/agents.md and workflow/pull-requests.md are inconclusive: the range holds no spawn record and no PR text.

- hunt not judged: The wording of L22.2 and the rules on form (other passes); GNU Make 4.x and GNU xargs (neither on this machine, so SHELL with an option on CI is unverified); make check, test-e2e, setup, reset, app-*, vendor-*, worktree*, migration and api-snapshot under the new SHELL, by reading only; the actions' own source at their pins; the workflows as run on GitHub.

## The intent pass

Intent pass (I) over 537da5e68a..21171a54be. One small finding. Every row is built as drawn, no part of a built row is missing, and nothing is built that no row asks for.

**How the rows were compared.** I applied the Shape's own `gates-v2.diff` to a copy of 57e5804cb4 and ran `diff -u` against 21171a54be on ten of the range's eleven files. The eleventh is `rules-for-rules.md`, which the Shape does not draw.
- Row 1 (SHELL, `migration-check`), row 2 (doc lint), row 3 (tsconfig), row 4 (hooks, `sh-lint`), row 6 (`link-check`) and row 7's `ci.yml`: identical to the drawn diff, comments and help texts included.
- Remaining differences, all accounted for:
  - The two Claude workflows keep checkout v4.4.0 (the Notes' second change), and `claude-code-action` is filled at v1.0.298, as row 7 asks of the build.
  - `tooling.md` and `roadmap.md` lack row 5's sentences, which is right while row 5 is unbuilt.
  - One roadmap line about `LlmPricePageClient` differs. The range does not touch it, so it comes from the older base.
- L22.2: the owner's sentence is in place, one line, the file at 88 lines (`wc -l`). It does not contradict its own rule's Requirement: an Applicability narrows it, and the other rules that load with it do not cover the case.

**What must not change.** `git diff --stat` shows 11 files. No application code, test, `.claude/CLAUDE.md`, `.env.example`, `check` prerequisite or CI matrix entry is touched. No optional row (8 or 9) leaked into the code or the docs.

**What the diff deletes**
- `xargs -r`: decided.
- `grep -q`: replaced by `grep … >/dev/null`.
- The four hand-written `config` keys: now built from `customRules`.
- `"files": []`: replaced by `include`.
- The globs of `link-check`: replaced by git's list and the `docs/tickets/**/*.md` glob.
- Two roadmap entries (unread anchors, the doubled custom-rule list): both faults are repaired, so both cuts are right. The other roadmap entries that name these gates stay true.
- No guard is lost.

**The docs' sentences, each read against the code**
- `tooling.md:31-32` (`sh-lint`'s scope; hooks run by `sh`, no shebang): true. git lists four files, and `node_modules/husky/husky` runs `sh -e "$s"`.
- `tooling.md:33-35` (`link-check`): true. A planted dead anchor in `glossary.md` and a planted dead file link in `kernel/CLAUDE.md` were both refused.
- `tooling.md:594-598` and `:649-651` (root project, `root/` output): true. The run wrote `node_modules/.cache/tsc/root/` and `git status` stayed clean.
- `tooling.md:728-732` (read-only token, limits, pins): true of the three workflows.
- `tooling.md` still says of `.env.example` that nothing checks it lists every name: true, as row 5 is not built.
- Elsewhere in `docs/knowledge/`, each `CLAUDE.md`, the rules, skills and hooks, I searched for the gates' names, tsconfig, typecheck, `/bin/sh`, pipefail and the actions' names. No sentence there is false because of the range. `architecture.md:641` ("one project per workspace") still holds for the workspaces. The one stale sentence is a comment in `tsconfig.base.json`, below.

**Finding**
- `tsconfig.base.json:16-17` — `comment-says-why`: "A comment a change makes wrong was restating code: it goes" — form — the comment says `tsc -b` emits "into each workspace's gitignored outDir"; since L22.6 it also emits for the root's own files into `node_modules/.cache/tsc/root`. L22.6 corrected the same statement in `tooling.md` and left this one. Fix: "into each project's gitignored outDir".

**Runs in my own copy of 21171a54be**
- Exit 0: `make typecheck`, `sh-lint`, `doc-lint`, `link-check`, `migration-check`, `api-client-check`, `help`; `bun lint`, `bun fmt --check`.
- `GIT_DIR=/nonexistent make sh-lint` and `make link-check`: exit 2 each.
- A root `zz.config.mts` with a string as a condition: refused by TS377029, so the root project does run the Effect diagnostics, as L22.6's message says.

**The commit messages**
- Subjects: each at most 50 characters past the prefix, round id and source; imperative, no trailing period. Bodies are within 72 (one line in L22.7 counts 73 bytes, because of a multi-byte ellipsis).
- Gitmoji and type pairs, all on the root `CLAUDE.md`'s list: `:memo:` docs, `:hammer:` chore, `:rotating_light:` chore, `:wrench:` chore, `:construction_worker:` ci.
- Every message ends in `Refs:` before its trailer, and every one that touches more than one place names its reading order.
- Decisions the Shape's Commits table asks for are all present: SHELL over `.SHELLFLAGS`, no `grep -q`, the directive over a shebang, `-r` dropped, the root project over a new file, `*` over `*.ts`, tickets left out, the cost of a file deleted and not staged. L22.5 states its silent hole and times without a `Decision:`, which is all the table asks. L22.8's v4 Decision replaces the Shape's v7 text, as the Notes say.
- Facts: each has a command and result, or is marked unverified or credited to who ran it (GNU xargs to the shaper). I repeated the ones named above. L22.2 says "the other gates but the e2e run, exit 0 each" without listing them, thinner than the later messages but still checkable against the `check` target, so no finding.
- Pins: the `ci.yml` commits match the vendored workflows (`git grep` in `repos/`: checkout v7.0.1, setup-bun v2.2.0, cache v6.1.0).

**Rule files listed by `make review-rules BASE=537da5e68a`**
- `always/always.md`: none.
- `always/rules-for-rules.md`: none.
- `principles/comments.md`: one, above.
- `rules-for-rules/layers-and-form.md`: none.
- `rules-for-rules/set-and-loading.md`: none.
- `tests/checks.md`: none; each changed ban has a planted break in its message. The pins, token and limits have no local probe, which L22.8 says.
- `workflow/agents.md`: inconclusive; it binds spawns, which a diff does not show.
- `workflow/commit-scope.md`: none on content; that each commit is green alone rests on its message, not rerun.
- `workflow/commits.md`: none.
- `workflow/pull-requests.md`: inconclusive; no PR in the range.
- `workflow/toolkit.md`: inconclusive; asking the owner about the replays happens after the step lands.
- Root `CLAUDE.md`: none.

Not judged: the commits of checkout v4.4.0 and claude-code-action v1.0.298 against their tags (`git ls-remote` is not mine to run, and neither is in `repos/`); the messages' "before" states, timings, the `gh run list` durations and the actionlint run, taken from the messages; `make test-unit`, not rerun; the new SHELL under `make app-start`, a deploy, and CI's GNU Make; each intermediate commit's gates.

## The rules pass

# L22, Rules pass (R), range 537da5e68a..21171a54be

Two findings, both small. Each is a refusal the range adds that no commit showed failing. I ran both probes in my copy and both refuse, so no code changes; only the record is missing. No finding ends in a rule or a CLAUDE.md edit.

## Findings

- `tsconfig.json:2` (L22.6) - check-change-seen-failing: "each ban the change can affect is seen failing on one probe ... the bans it adds" - strict - The root project now holds `vitest.config.ts` to the base's Effect diagnostics as well as to the compiler. The commit says so ("under the base's compiler options and Effect diagnostics"), but every probe in its `Seen:` is TS2322, a plain type error. An Effect diagnostic refused on a root file was never shown. Shown here: a string used as a condition, added to `vitest.config.ts`, gives `error TS377029 ... effect(strictBooleanExpressions)`, exit 2; taken out, exit 0. Fix: record this probe in the next text that carries the step (its report or the PR description).
- `Makefile:97` (L22.3) - check-change-seen-failing, same clause - strict - Under pipefail `api-client-check` also refuses a generator that fails after printing the whole client. The message states this from reading ("The other pipes, read again") and lists probes only for a changed line and a clean tree, so this new refusal was never seen. Shown here: `make api-client-check API_CLIENT='cd apps/web && { cat shared/api.generated.ts; exit 3; }'` exits 2; the same with `SHELL=/bin/sh` exits 0. Fix: as above.

## The rule files, each read whole

- `always/rules-for-rules.md`: none.
- `always/always.md`: none. Library facts are listed below.
- `principles/comments.md`: none.
  - The new comments say why.
  - The Makefile's notes on tool limits (Make 3.81 and `.SHELLFLAGS`, lychee's glob walk) carry no `WORKAROUND(` marker. The clause is form, and neighbouring notes in the same file state a tool's limit without one: `bun check` ignoring plugins above `typecheck`, and `bunx --no-install` above `API_CLIENT`. The neighbours outvote it.
- `rules-for-rules/layers-and-form.md`, `rules-for-rules/set-and-loading.md`: none (L22.2 below).
- `tests/checks.md`: the two findings.
- `workflow/agents.md`: inconclusive. The models and effort of the step's spawns are not in the range.
- `workflow/commit-scope.md`: none.
  - L22.2 names no reading order; it changes one line of one file, so there is no order to name.
  - L22.5 holds the derived keys and the git cache together, as one row of the Shape does.
- `workflow/commits.md`: none. Every gitmoji and type pair is on the list, subjects are within 50 characters past the prefix, bodies wrap at 72, and `Refs:` is the last paragraph before the trailer.
- `workflow/pull-requests.md`: inconclusive, there is no PR text in the range.
- `workflow/toolkit.md`: none in the range. `toolkit-replays-on-the-owners-word` falls due once L22.2 lands: the owner is asked then whether to run the replays.
- Named by the brief, not listed by `make review-rules` for these files: `behaviour-only-as-asked` and `minimal-inside-each-unit`: none. The Shape's rows name each addition, the git cache included.

## L22.2 against the rules for rules

- `rule-is-one-trait`: the field sits between Requirement and Purpose and holds an exception, which is what Applicability may hold.
- `rule-reads-whole-alone`: no path, link, rule id or project symbol. "No such end" reads back to the Requirement's "No end is a new hook, lint rule or check script" in the same block.
- `rules-agree-where-they-meet`: "gate" keeps one sense. The other uses in the rules (`agents.md`, `commit-scope.md`, `pull-requests.md`) are "the command that runs every gate", and `.claude/CLAUDE.md` uses it the same way. A search of `.claude` for "check script", "new gate" and "lint rule" found no other line that forbids a new check. `checks.md` only says how a changed check is proven.
- `line-earns-its-place`: it changes a decision, because an ordered gate no longer has to be named as a bent line. That is my judgement; no run with and without the line was made.
- Limit: 88 lines of 120, as the commit says; `make doc-lint` exits 0.

## check-change-seen-failing, by commit

- L22.3: `sh-lint` and `migration-check` are shown refusing; `api-client-check` is shown in part (finding 2).
- L22.4: shown for a hook, for a script and for a missing directive. The refusal of an empty list under GNU xargs is marked as the shaper's run. ShellCheck 0.11.0 with no file exits 3 here.
- L22.5: all five bans shown. I repeated `unmatched-filter`: refused.
- L22.6: shown for type errors, not for Effect diagnostics (finding 1).
- L22.7: shown for a dead anchor, a dead file, a ticket's file and a failing git. I repeated the dead anchor and the failing git: both refused.
- L22.8: no local check changes. The message marks the pins, the token and the limits unverified.

## library-facts-from-the-pinned-version

- Make 3.81: `SHELL = /bin/bash -o pipefail` works. In a scratch makefile `set -o` shows pipefail on, and `false | cat` fails the recipe.
- bash: `pipefail` seen on the installed 3.2.57.
- ShellCheck 0.11.0, by the project's digest: `--rcfile` is in its `--help`; `# shellcheck shell=sh` is accepted on both hooks.
- lychee 0.24.2, by the project's digest: `--help` says `--include-fragments` with no value is `anchor-only`.
- markdownlint 0.42.2, read in `lib/markdownlint.mjs`: `default: false` sets the start state of every rule in the list, custom ones included, and only a config key turns one on. The new comment is right.
- The Effect `tsc`: `--listFilesOnly` on the root project names `vitest.config.ts` alone, and the cache gains a `root/` folder, as `tooling.md` says.
- Husky's `.husky/_/h` runs a hook by `sh -e`, as L22.4 says.
- GitHub's workflow syntax: GitHub's own reference was not read. `timeout-minutes` and a top-level `permissions:` are used the same way in the vendored `repos/effect/.github/workflows/check.yml`.

## Notes, no finding

- `Makefile:174`: the help of `typecheck` still says "every workspace", though it now also reads the root's own files. No rule line covers an incomplete help text.
- With a generator that fails late, `api-client-check` prints "The web client is stale: run make api-snapshot", which is not the cause. The generator's own stderr is not hidden.

## Runs in my copy at 21171a54be

Exit 0 each: `make typecheck`, `sh-lint`, `doc-lint`, `link-check`, `api-client-check`, `migration-check`, `help`. `bun lint` reported no problems, `bun fmt --check` all files formatted, and `make test-unit` 594 passed. Every plant was reverted and the copy is clean.

Not judged: every file of the range was read. Not read: GitHub's workflow syntax reference and the actions' own sources; the action pins were not checked against their repositories (left to the Hunt and the second reader). Not run: GNU Make and GNU xargs as CI's runner has them, `make check`, the e2e run. No text in the range to judge `agents.md` and `pull-requests.md` on.

## The hunt pass

# Hunt (H), L22, range 537da5e68a..21171a54be

**No finding.** I found no clean tree that a repaired gate now fails, and no break inside a gate's stated scope that it still passes. The limits I did see are listed under each repair. Every run was in my own copy, `/private/tmp/claude-501/s/964436684703/scratchpad/l22-review/hunt/tree`: an archive of 21171a54be with its own repository and its own `bun install`.

**A slip of mine to know about.** A `cd` failed, so two probe Makefiles, `new.mk` and `old.mk`, were written into `/Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L13-instructions`, my default folder. They were there from 22:53 for a few minutes, untracked. Before touching them I checked that the size, time and names were mine. I then moved those two files by name into my scratch folder. `git status --short` in that tree is empty again, and nothing else there changed. A gate run in that tree in those minutes would have seen two extra untracked files. Separately, the harness's safety check refused two of my commands that wrote a probe Makefile. They deleted nothing, and I ran the same probe in plainer syntax.

**Clean copy.** `make help`, `typecheck`, `sh-lint`, `doc-lint`, `link-check`, `api-client-check` and `migration-check` exit 0 each. `make test-unit`: 594 passed. `bun lint`: "No problems in 386 files". `bun fmt --check`: 422 files formatted.

## 1. SHELL = /bin/bash -o pipefail
Probe Makefiles on Make 3.81, with the new SHELL line and without it:

| Probe | New SHELL | /bin/sh |
|---|---|---|
| `false \| cat` | exit 2 | exit 0 |
| `yes \| head -1` | Error 141, exit 2 | exit 0 |
| `echo 'a\nb'` | `a\nb` | `a\nb` |
| `set -o` | pipefail on, posix off, errexit off | pipefail off, posix on, errexit off |
| `$SHELL` in the recipe | `/bin/zsh` | `/bin/zsh` |

The option is therefore not exported to child programs. `dash -c "echo 'a\nb'"` does print two lines, but no recipe echoes a backslash. The Makefile has no `[ … == ]`, here-string, trap, `echo -e` or `echo -n`, and nothing relies on `set -e`.

Every pipe of the file:

| Pipe | Left side fails | Right side stops early |
|---|---|---|
| `help` (grep \| awk) | fails, only if no target matches | awk reads to the end |
| `migration-check` | refused | grep reads to the end; a stub writing 200,000 lines after the match: exit 0 |
| `api-client-check` | refused | `cmp` stops at the first difference, which is already a refusal; equal input: exit 0 |
| `sh-lint`, `link-check` (git \| xargs) | `GIT_DIR=/nonexistent`: "Error 128", exit 2 each | xargs reads the whole list |
| three `vendor-*` pipes in `$(shell …)` | status dropped by Make, as before (by reading; barred to run) | tr reads to the end |

- `setup` uses `grep -q` on a file, not on a pipe.
- `.claude/hooks/make-check.sh` and `.misc/claude/postgres-mcp.sh` have their own `#!/bin/sh`, and Husky runs its hooks by `sh`. None of them is reached by the new SHELL.
- One real difference, harmless here: bash outside POSIX mode sources `$BASH_ENV`, which sh did not. A probe printed `FROM_BASH_ENV` under the new SHELL only. The variable is not set in this session's environment.
- **Unverified:** SHELL with an option on GNU Make 4.x. No `gmake`, source or manual is on this machine. From memory it accepts a multi-word SHELL the same way. The PR's CI will show it.

## 2. migration-check and api-client-check
Real `migration-check` recipe:
- Clean tree: drizzle-kit prints `{"status":"no_changes","dialect":"postgresql"}`, exit 0.
- `probe: text()` added to `credentials`: exit 2, with `ALTER TABLE "credentials" ADD COLUMN "probe" text;` shown.
- A `throw` in the config: exit 2, "Error  boom" shown.
- A missing import in a table file: exit 2, "Cannot find module" shown.

With a stub `bunx`:
- `migration-check`: `no_changes` with exit 1, a status other than `no_changes`, an error, and a missing binary: exit 2 each.
- `api-client-check`: half a client then exit 1, a whole client then exit 1, nothing, and a client with extra output: exit 2 each. The whole client: exit 0.

A real truncated `openapi.json` is refused with the parser's own error above the "stale" line. After an error of the tool itself, both recipes still print their "differ" or "stale" advice. That was so before this range, and the real cause is printed above it.

## 3. Doc lint
- I asked git every filter with no cache: `{ filters: 331, globs: 76, diff: 0 }`, none without a match.
- I planted breaks in three rule files, two of them sharing one dead filter. MD013, `missing-path`, `source-path`, `over-limit` and `unmatched-filter` (in both files) all fired.
- The base's config, uncached and with keys by hand, gave the same list on those files (`diff`: SAME) and on the clean tree (exit 0).
- The config has four custom rules and all four are on; there is no fifth.
- `default: false` still holds: `#Bad heading`, runs of blank lines and mixed bullets in the same file raised nothing.
- A rule dropped from `customRules` leaves `make doc-lint` at exit 0, but `bun lint` refuses it (`no-unused-vars`, line 124).

## 4. Root tsconfig
- `--listFilesOnly` names `vitest.config.ts` alone today.
- With files planted at the root it also takes `.ts`, `.mts`, `.tsx`, `.min.ts` and `.d.ts`. It does not take `.js`, `.mjs`, `.json` or a dotfile (`.r4.ts`).
- The planted type error was refused in the first four. An error inside a `.d.ts` passes, because `skipLibCheck` is on, as in every workspace.
- It emits `vitest.config.d.ts` and `tsconfig.tsbuildinfo` into `node_modules/.cache/tsc/root`, a folder no other project names.
- An error planted in each of the 11 workspaces at once: 11 TS2322, exit 2.
- The Effect language service now reads root files: nested min and max in a root file gave TS377230.
- The type-aware `bun lint` gives the same three reports on a planted `vitest.config.ts` under the old and the new tsconfig.
- `tsc -b --force`: 3.6 to 3.8 s new, 3.5 s old. Warm `make typecheck`: 0.7 s.

## 5. sh-lint
- It lists `.claude/hooks/make-check.sh`, `.husky/pre-commit`, `.husky/pre-push` and `.misc/claude/postgres-mcp.sh`.
- A hook with no directive: SC2148, exit 2. A hook with a space in its name is read and refused.
- Limit: a file in `.husky/` that is no shell script is refused as if it were one (a `README.md` by SC2148, a `#!/usr/bin/env bun` hook by SC1008). None exists, and the refusal names the file, so I raise no finding.
- Limit: a shell script with no extension outside `.husky/` is unread, as before. None is tracked (`git grep -lE '^#!'`).

## 6. link-check
- `--dump-inputs`, old list against new: 455 against 462. The only difference is the seven folders' `CLAUDE.md`; nothing was lost.
- The first list is 83 files and 2,631 bytes, against an ARG_MAX of 1,048,576.
- The main checkout, which holds the other worktrees, also lists 83. Its top folders are `.claude` 62, `docs` 13, `application` 2, and one each of `apps`, `kernel`, `packages`, `runtime`, `scripts` and `README.md`. No worktree's file is in it.
- A path with a space is read, and a dead anchor in it is refused. An untracked, unignored root `.md` is read too, which the old list did not do.
- Existing headings that resolved, so no false red: plain, code span, repeated (`#rep`, `#rep-1`), punctuation, `›`, underscore with an em dash, Cyrillic, a link in a heading, bold, an emoji code, setext, numbered, `<a id>`, `<a name>` and `<h2 id>`.
- Refused: `#rep-2`, a heading inside a code fence, a dead anchor in the same file, in a reference link, in an `<a href>` and on a folder, and a missing image.
- Passed though doubtful: `#Plain-Heading` (wrong case), an anchor on a file that is not Markdown (`tsconfig.json#L3`), and `{#custom-id}` syntax, which GitHub does not render to my knowledge (unverified). `{#` appears in no Markdown outside the tickets.
- A ticket's dead anchor passes, as decided, and its dead file is refused. A link from `docs/knowledge` to a dead anchor inside a ticket is refused.
- When the first lychee run fails, make stops and the tickets are not read in that run.

## 7. Workflows
- `git ls-remote` for the four actions: each pin is the commit of both the major tag and the tag in its comment. checkout v7 = v7.0.1 = `3d3c42e5`; checkout v4 = v4.4.0 = `11d5960a`; cache v6 = v6.1.0 = `55cc8345`; setup-bun v2 = v2.2.0 = `0c5077e5`; claude-code-action v1 = v1.0.298 = `bbf0250c`, the `^{}` line of an annotated tag. The code run today is unchanged.
- The three files parse with `Bun.YAML`. Limits read 15, 30, 30 and 30, and permissions are as written.
- `contents: read`: no step of `ci.yml` writes to the repository, and the images are public pulls. The vendored Alchemy uses the same checkout and cache commits under the same top-level permission (`repos/alchemy/.github/workflows/check.yml`).
- The only endless wait is the `until` loop for the images, which the 30-minute limit now ends.
- The Claude workflows' checkout is the commit `v4` already resolved to, so what they need from it is unchanged.
- From memory, unverified: `claude-code-action` compares a pull request's workflow file with the default branch's. The Claude review of this very PR may therefore refuse or skip itself. That would be no fault of the pin.

Not judged: the wording of L22.2 and the rules on form (other passes); GNU Make 4.x and GNU xargs (neither on this machine); `make check`, `test-e2e`, `setup`, `reset`, `app-*`, `vendor-*`, `worktree*`, `migration` and `api-snapshot` under the new SHELL, by reading only (`check`, `setup`, `test-e2e` and others barred); the actions' own source at their pins; the workflows on GitHub.
