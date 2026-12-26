# The gates: what each stands on, what is a workaround, what is plainer

Read-only research on part 483. Base: c0aa794b74 (L22 merged state), in a copy at
/private/tmp/claude-501/s/964436684703/scratchpad/gates-simpler/gates-map/copy, with `bun install` there.
"Seen" means I ran it in that copy. Scripts and outputs lie beside the copy in gates-map/.
The machine was loaded (load average 23 to 51), so times are rough.

## Answer

He is right. The same breaks are refused by about 20 lines of plain recipes: `lint`, `typecheck`,
`docs`, `generated`, `test`. Most of what L22 added holds up one older choice, a list of files piped
into `xargs`. Hand the list over as arguments and pipefail, `xargs -0`, the hooks' shell comments and
the `grep -q` warning all have nothing left to do.

## The simple form, run

File: /private/tmp/claude-501/s/964436684703/scratchpad/gates-simpler/gates-map/mk.simple, under Make 3.81
and plain /bin/sh.

```make
SCRIPTS_SH = $(shell git ls-files -co --exclude-standard '*.sh' '.husky/*' ':!:repos/' ':!:docs/tickets/')
DOCS_MD = $(shell git ls-files -co --exclude-standard '*.md' ':!:.github/' ':!:repos/' ':!:docs/tickets/')

lint:
	bun lint
	bun fmt --check
	@docker run ... $(SHELLCHECK_IMAGE) --rcfile .misc/lint/shellcheckrc --shell sh $(SCRIPTS_SH)
typecheck:
	bunx effect-tsgo tsc -b
docs:
	bunx markdownlint-cli2 --config .misc/lint/markdownlint-cli2.mjs
	@docker run ... $(LYCHEE_IMAGE) --offline --no-progress --include-fragments $(DOCS_MD)
generated:
	cd apps/web && bunx --no-install --bun openapigen -s ../rest-api/openapi.json -n Api -f httpapi | diff - shared/api.generated.ts
	bunx drizzle-kit generate --config $(DRIZZLE_CONFIG) --explain --output json </dev/null | tee /dev/stderr | grep -q '"status":"no_changes"'
.PHONY: lint typecheck docs generated
```

Clean tree: exit 0 for all four. The hooks had no shell comment in this run. Planted breaks:

| Planted | Target | Exit | Said |
|---|---|---|---|
| `cd $FOO` in postgres-mcp.sh | lint | 2 | SC2086, SC2154 |
| `[ $FOO = 1 ] && cd $BAR` in pre-push | lint | 2 | SC2086, SC2154, SC2164 |
| bad spacing; `==` | lint | 2 | needs formatting; eqeqeq |
| number = 'x' in kernel/config; in vitest.config.ts | typecheck | 2 | TS2322 |
| an Effect left unrun | typecheck | 2 | TS377001 |
| dead backticked path; dead anchor; dead link in runtime/CLAUDE.md | docs | 2 | missing-path; Cannot find fragment; File not found |
| a line in api.generated.ts; a column in user.table.ts | generated | 2 | the diff; status "ok" |
| git fails (GIT_DIR=/nonexistent) | docs, lint | 2 | the tool refuses an empty list |

Trap: `docs` must be in `.PHONY`. A folder docs/ exists, and without the line `make docs` printed
"`docs' is up to date" and exited 0 having checked nothing (seen).

Times, three runs: lint 4.2, 5.1, 4.9 s; typecheck 1.5, 0.8, 0.6 (warm); docs 7.1, 4.2, 4.4;
generated 1.7, 1.1, 1.5.

## Every gate today

| Target | Tool and pin | Added by | Three runs, s |
|---|---|---|---|
| api-client-check | openapigen of @effect/openapi-generator 4.2.1 (catalog) | 8172aa869c (#39), e059c1c526 | 0.4 0.3 0.2 |
| lint | bun lint, bun fmt, Bun 1.5.0 (packageManager) | 4e31a77c48 (#152) | 3.4 3.4 3.8 |
| typecheck | @effect/tsgo 0.77.1 over TypeScript 7.0.2 (catalog) | this command: 8172aa869c | 11.8 cold, 1.2 0.8 |
| link-check | lychee 0.24.2, image by digest | 8172aa869c; anchors L22.7 | 1.4 3.2 2.3 |
| migration-check | drizzle-kit 1.0.0-rc.6 (catalog) | b7d6edf98c (#8), 8172aa869c | 0.9 0.6 0.7 |
| sh-lint | ShellCheck 0.11.0, image by digest | da59b81b29; hooks L22.4 | 1.5 1.3 0.8 |
| doc-lint | markdownlint-cli2 0.24.2 (catalog) | aaf033494f; L22.5 | 3.8 4.0 2.8 |
| test-unit | vitest 5.1.0 (catalog), 594 cases | not traced | 5.0 4.1 4.2 |
| test-e2e | not run, by my limits | | |

- `make fmt` (4e31a77c48): fmt, lint with fixes, fmt. Not timed.
- pre-commit (4 lines): `bun lint --staged`, `bun fmt --staged --check`, `make typecheck`. pre-push (2): `make test`.
- ci.yml (100 lines): a job per gate through a matrix of 8 names, and an e2e job.
- .misc/lint/: markdownlint-cli2.mjs 163 lines, rule-filters.mjs 52 (also `make review-rules`, no gate),
  shellcheckrc 12.

## Each piece of machinery

**1. `SHELL = /bin/bash -o pipefail` (L22.3). Works around our own pipe.** Taken out, with git failing,
`make sh-lint` and `make link-check` go from exit 2 to exit 0. With the list as arguments, no pipefail is
needed: ShellCheck exits 3 ("No files specified") and lychee 2. The new form is also stricter: on macOS
an empty list through `xargs` exits 0 today, and 3 as arguments. One rare case is lost, a generator that
prints the whole client and then fails (L22.10's probe).

**2. `grep ... >/dev/null` for `grep -q` (L22.3). Exists only because of pipefail.** Without pipefail a
planted column is still refused, exit 2.

**3. `xargs`, `-z`, `-0`. Not needed.** A list from git is: lychee walking the tree itself (`--hidden
--exclude-path`) reads the same 463 files in 7 to 12 s, against 0.4 to 1.0 s for one call on git's list.

**4. `# shellcheck shell=sh` in the hooks (L22.4). Not needed, and its reason is false.** Taken out alone:
SC2148, exit 2. With `--shell sh` in the recipe, or `shell=sh` in shellcheckrc: exit 0, and a break planted
in a hook is refused. The commit rejected that because it "would hold the `bash` script to sh too". There
is no bash script: all four files are sh (`git grep '^#!.*bash'` outside repos/ and tickets: none).

**5. ShellCheck itself.** It reads two hooks (6 lines) and two scripts (55 lines). I found no commit where a
finding of it forced a fix; of the five scripts the repository held when it came (da59b81b29), two are left. In Docker because it is not in bun.lock.
Its config file can go too: `--enable all --exclude SC2249,SC2250` gives exit 0, and SC2312 still fires.

**6. Two lychee calls (L22.7).** The second exists for two dead anchors in closed tickets
(2026-12-18-1411_rules-alignment/lab.md:25, 2026-12-19-1057_bun-lint/lab.md:38). Ways to one call:
- (a) leave docs/tickets/ out, as the other two doc and shell gates do. Lost: a dead file link in a ticket.
  This is the form I ran above.
- (b) mend the two links and read everything with anchors: one call, exactly those 2 errors today. Cost:
  each roadmap heading that goes later turns old tickets red (22 were stale on 2026-11-22, f772ca1d34).
Anchors are worth keeping: the lab's review found a real dead one the old gate had passed
(docs/tickets/2026-12-22-1158_chat-domain-unions/research/base/review-all.md:39).

**7. markdownlint-cli2.mjs, 163 lines.** Four own rules. All five bans were seen refusing a plant.

| Rule | Refuses | Lines | Caught for real |
|---|---|---|---|
| missing-path | a backticked path that is gone | 14 | yes: architecture.md, L10's Shape (apps-shape-v2.md:235) |
| source-path | a .ts or .json path in an instruction | 13 | once: a draft of names.md (l3/verify.md:39) |
| unmatched-filter | a rule's `paths:` that matches no file | 12, and 8 for the cache | twice: 83762d14bf, 3af241f1aa |
| over-limit | CLAUDE.md or a rule over 120 lines | 18, and 11 to parse the limit | shapes edits: 65fbe60ae8 cut 124 back to 119 |
| MD013 (built in) | prose over 100 wide | 1 | none found |

The rules earn their place; about 48 lines around them do not:
- the limits read out of a sentence of CLAUDE.md, which stops the gate if reworded (seen, exit 2). A
  constant 120 does it. Cost: the number stands in two places, against one-home-per-requirement.
- the list of top folders for the globs: `**/*.md` with the tool's own `gitignore` lints the same 85 files.
- the cache of git calls: one `git ls-files` and Node's `matchesGlob` replace it.
A 115-line version (gates-map/slim-final.mjs) refuses the same six plants, is green on the clean tree and
takes the same time (2.2 to 2.4 s both).
The list that turns the rules on (L22.5) stays: `default: false` turns own rules off too.

**8. The typecheck path, `"$$(bunx effect-tsgo get-exe-path)" -b`. Right, but the tool has a command for it:**
`bunx effect-tsgo tsc -b` (its --help: runs the patched tsc "without patching node_modules"). With tsc
unpatched in my copy, an unrun Effect gave: plain `tsc -b` exit 0, today's form 2, the command 2.

**9. The root tsconfig.json project (L22.6). Keep.** Ordinary TypeScript, not a workaround. With
`"files": []` again, a type error in vitest.config.ts passes (exit 0); as it is, exit 2.

**10. api-client-check. Keep, plainer.** `| diff -` shows the difference itself, where `cmp -s` and a
message hide it. `--no-install` stays: it stops bunx fetching a stranger's package of that name.

**11. migration-check. Keep, plainer.** drizzle-kit exits 0 when there is a change (seen: status "ok", exit 0),
so the status must be read from its JSON. Two runs can be one. Cost: a red gate shows JSON, not SQL, and
the hint on what to do needs a line of its own. Today any failure, a table file that throws for one, also
prints "The entities differ" (seen).

**12. CI's matrix by hand.** It exists to run the gates in parallel (341ef8c23a); before it CI was one job,
`make -k check`, with no list. Ways:
- (a) one job, `make -k check STAGE=...`: no list, so nothing to hold to `make check`, and question 4 falls
  away. `-k` ran the later targets past a red one and still exited 2 (seen on the four targets). Cost: one
  long log, and the gates' time is added to the e2e job's (not measured on CI).
- (b) the matrix with five names. Parallel, still by hand.

**13. FMT_LEAVES (L24, not merged). A workaround for a flag we pass ourselves.** With L24's bunfig.toml on a
planted file, plain `bun lint --fix` left all four risky lines alone, made the safe `===` of `typeof`, sorted
the union, and exited 1 for what is left. L24's list skips that safe fix and exits 0 over findings that
remain. Dropping `--fix-suggestions` removes the 10 lines. Cost: an unused import is no longer deleted by
`make fmt`. The owner said yes to that flag for that reason on 2026-12-19 (bun-lint lab.md:533), so it is
his to reopen.

**14. `status=$$?` in lint.** Lets a red lint still show the format. Two plain lines show the first only.

**15. `-f github` in lint.** Not detected by Bun itself (seen with GITHUB_ACTIONS=true). Keep if he wants
marks on the PR's lines; the log shows the finding without it.

**Images by digest, actions by commit:** ordinary pins, no workaround.

## Wrong today

- `make help` and CLAUDE.md call `check` "the cheapest first". It is not: lint runs second and
  migration-check fifth (times above).
- L22.4's stated reason (the bash script) is false, see 4.
- `make sh-lint` passes an empty list on macOS (its commit says so).
- link-check skips all of .github/ for the template's placeholders, so a dead link in
  PULL_REQUEST_example.md passes (seen, exit 0). Only the template needs leaving out.
- doc-lint's help does not say that repos/ is left out.

## The split he names

Nothing stops it but Docker: `make lint` needs none today and would need it for ShellCheck. Put last, the
two Bun checks still answer first. pre-commit calls `bun lint --staged` itself, so it does not change.

| Target | Order | A red first line hides |
|---|---|---|
| lint | bun lint, bun fmt --check, ShellCheck (then actionlint, if wanted) | the later ones, until it is fixed |
| docs | markdownlint, lychee | dead links (seen: with both planted, only missing-path is shown) |

CI and the hooks would name `lint`, `typecheck`, `docs`, `generated`, `test-unit` (or `check` alone).

## His words, two readings

- "Without splitting sh, not sh": (A) ShellCheck stays, as a line of `lint`; (B) it goes, as 61 lines of
  shell rarely change. A costs an image and Docker for `make lint`. B costs the one check on
  make-check.sh, the hook that holds the implementer to a green tree. I would take A.
- actionlint "same??": (A) no; (B) one more line of `lint`. bun fmt already refuses broken YAML in a
  workflow (seen, exit 2). Not caught without it: a wrong `matrix.` name, a mistyped key, script injection
  (L22's Shape says it refused five such plants). By his standard, A: a broken workflow mostly fails loudly;
  the injection case does not.
- Question 3 (script and doc lint before a push) he did not answer. With this form it is one line,
  `make lint docs`, about 9 s.

## Unverified

- Everything on CI: one job's time, `tee /dev/stderr` and Make 4 there.
- actionlint: not run, as its image is not among the Makefile's.
- `make check` as a whole and the e2e run: outside my limits.
- "None found" for ShellCheck and MD013 rests on commit messages and ticket files, not on every past run.
- Three existing unit tests read the Makefile or a script as text (app-process.test.ts:60,
  worktree-setup.test.ts:62, app-env.test.ts:72): noticed, not judged.

## Slips

- `bun install` in my copy ran `prepare`, which set the hooks path in the copy's own git config; I unset it.
- One probe hung on an empty file name; I ended that process, my own.
- A safety check refused two of my commands unrun; I sent the probes again in plainer syntax with no
  removal in them.
