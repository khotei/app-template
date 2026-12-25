**Answer.** The docs gate is sound in what it checks but narrow, and three of its gaps let a break through silently.
- Group A is the strongest: the gate's own three holes, plus a cache that halves its CPU time.
- Group B adds 38 built-in markdownlint rules with 0 findings and no measurable run time.
- Group C holds two strict rule-file rules by machine, also with 0 findings.
- Group D needs small text fixes.
- Groups E and F stay off, with reasons.

**How it was measured.** Everything ran in my own copy of dc94660669: `/private/tmp/claude-501/s/964436684703/scratchpad/lint-strict/docs-and-rules-lint`. Versions, as installed: markdownlint-cli2 0.24.2, markdownlint 0.42.2, lychee 0.24.2.

**Two written lines and one precedent to settle first**
- `difference-ends-in-rule-or-code` says "No end is a new hook, lint rule or check script that refuses the break". The root CLAUDE.md says "A constraint beyond them is a rule held by review". The owner's order for a stricter gate can override both, but by `two-rules-pull-apart` the commit must name the line it bends and the cost. This bears most on group C, whose checks are new.
- The owner once had a `commit-msg` hook for 72-column bodies deleted: "Why this? if we could just write rules?" (`docs/tickets/2026-12-16-1949_rules-cleanup/research/verify-tr-disputes.md:77`). At that time 7 of 41 commits broke the form.
- The closed lab `bun-lint` has the no-gos "no Markdown formatting by `bun fmt`" and "no hook that rewrites files". Nothing below proposes either.

## The state today

**`make doc-lint`** (`.misc/lint/markdownlint-cli2.mjs`)
- `default: false`. One built-in is on: MD013 at 100, with code blocks, tables and headings exempt.
- Four custom rules are on:

| Custom rule | What it holds |
|---|---|
| `missing-path` | a backticked repo path must exist; the roadmap is exempt |
| `source-path` | an instruction file names no `.ts`, `.tsx` or `.json` path |
| `unmatched-filter` | each `paths:` pattern of a rule file matches a file |
| `over-limit` | 120 lines for a CLAUDE.md and for a rule file, read from the root CLAUDE.md |

- `noInlineConfig: true`, so no comment can silence a rule.

**What each gate reaches**

| Files | doc-lint | link-check |
|---|---|---|
| `docs/knowledge`, `docs/research`, README, `.claude/CLAUDE.md`, rules, skills, agents | yes | yes, file only, no `#anchor` |
| folder CLAUDE.md files (application 2, apps, kernel, packages, runtime, scripts) | yes | **no** |
| `.github/*.md` (PR template and example) | yes | no |
| `docs/tickets` (365 files) | no, by design (records) | yes |
| commit messages, PR titles and bodies | no | no |

**Is a dead `paths:` pattern refused?** Yes. I planted `nowhere/**/*.ts` in a rule file; doc-lint failed on `unmatched-filter` and named the line. Today 331 filters (76 distinct) all match, and none reaches `repos/` or `docs/tickets/`. Nothing to add there.

**Hooks and CI.** `pre-commit` runs lint, fmt and typecheck; `pre-push` runs `make test`. Neither runs doc-lint or link-check, but CI runs both. No hook and no CI job reads a commit message or a PR title. There is no spell checker.

## Group A: close the gate's own holes (recommended, strongest)

| Candidate | Evidence | Findings | Cost |
|---|---|---|---|
| A1. Build the `config` keys from the `customRules` list | Seen in the copy: with the `over-limit` key deleted, and again with it mistyped as `over-limits`, a 240-line rule file passed `make doc-lint` with no output. With the key right, it failed. | 0 | a one-line change |
| A2. Cache `unmatched-filter`'s git call per pattern | It runs git 331 times for 76 distinct patterns, about 6.8 s under load. | 0 | saves time: user CPU 4.2-5.0 s to 2.4-2.6 s |
| A3. lychee `--include-fragments`, outside `docs/tickets` | A probe link to a missing heading passes today and fails with the flag. | 0 outside tickets, 2 in tickets | a second lychee run, 0.8 s |
| A4. Folder CLAUDE.md files added to `link-check` | They hold no relative link today, so it is cover for later. | 0 | none seen |

- **A3 catches a real fault.** Replaying the current lab branch, `docs/knowledge/glossary.md:507` pointed at the rule heading `act-that-refuses-is-one-static`, which no longer existed. The dead link stood through 21 commits that touch docs. On the trunk's history there were none.
- **Why A3 leaves tickets out.** The two dead anchors there are `2026-12-18-1411_rules-alignment/lab.md:25` and `2026-12-19-1057_bun-lint/lab.md:38`. Both point at a roadmap heading that is gone now that the lab is done, so each closed lab is likely to add one. The roadmap's figure of 22 is out of date: it is 2 today.
- **A4 leaves `.github` out.** The PR template's placeholders `(<link>)` would fail as 2 false errors.

## Group B: 38 built-in rules at 0 findings (recommended as one switch)

| What they protect | Rules |
|---|---|
| Text that renders wrong or loses content | MD011 reversed link, MD018 `#Heading`, MD037/038/039 stray spaces, MD042 empty link, MD051 dead anchor within the file, MD052/053 undefined or unused reference, MD056 table row with too many cells ("extra data will be missing"), MD045 image without alt text, MD005/007/028/030 list and quote structure |
| One form across the docs | MD003 atx, MD004 dash, MD009/010 trailing spaces and tabs, MD014, MD019/020/021/023/025/026/027, MD022 with `lines_below: 0`, MD024 with `siblings_only`, MD029 ordered, MD035, MD046 fenced, MD047, MD048 backtick, MD050 asterisk, MD054 inline links, MD055, MD059 |

- **Run time.** With B and rule-shape (C1) added over A2, user CPU stayed at 2.3-2.7 s. Wall time varied from 3 to 9 s because the machine was loaded.
- **What they would have caught.** I replayed 32 of the 38 over every changed version of these files: 950 file versions on the trunk gave 1 finding (MD038), and 432 on the lab branch gave 0. This is cheap insurance, not a cure for a present problem.
- **Settings matter.** MD022 at its default refuses our rule form (148 findings); with `lines_below: 0` it gives 0.

## Group C: rule-file rules held by machine (recommended, on the owner's word)

| Candidate | Rule it holds | Findings |
|---|---|---|
| C1. custom `rule-shape` | `rule-is-one-trait`: `### <kebab-id>`, then Subject, Requirement, [Applicability], Purpose, Tier in that order. `rule-loads-where-it-can-be-broken`: front matter holds `paths:` alone. An id used in two files also fails, which serves `one-home-per-requirement`. | 0 in 148 rules |
| C2. custom `known-rule-id` | `one-home-per-requirement`: a definition, skill or CLAUDE.md "names its rule by the rule's id". A backticked id of three or more words must be a rule or a make target. | 0 |

- **C1 was built and run in the copy.** On a planted file it refused an extra front matter key, a duplicate id, fields out of order, a wrong Tier word and a non-kebab id.
- **C2 was only counted by a script,** not built as a lint rule. The lab branch removed or renamed 5 rule ids, and no agent, skill or CLAUDE.md was left naming a dead one, so review has held this so far. Six ids have two words (`pr-title`, `commit-format` and others) and would go unchecked.

## Group D: on, with the text brought to it

| Candidate | Findings | Fix |
|---|---|---|
| D1. MD033 no inline HTML, allowing `img`, `details`, `summary` | 5 | by hand. An unescaped `<value>` is read as an HTML tag, so the rendered page drops the word: `layers-and-form.md:34` and `:67`, `skills/lab/step.md:42`, and two in the PR template's line 77 |
| D2. MD049 one emphasis mark per file | 50, all in `docs/knowledge/glossary.md` | mechanical |
| D3. MD012 double blank lines, MD031 blank lines around fences | 2 and 2, in two `docs/research` files | mechanical |

`--fix` for D2 and D3 ran in the copy: 27 lines added and 27 removed over three docs, then doc-lint and link-check were green.

## Group E: leave off

| Rule | Findings | Why |
|---|---|---|
| MD001 heading step | 49 | refuses the prescribed rule form, `#` then `###` (`always.md:3`) |
| MD032 blank lines around lists | 149 | refuses `### id` followed directly by `- **Subject:**` (`always.md:4`) |
| MD060 table style | 368 | refuses our delimiter rows `\|---\|---\|` (`names.md:56`) |
| MD041 first line is a title | 8 | agents and skills open with front matter and prose (`implementer.md:24`) |
| MD036 bold as heading | 4 | refuses the `**Remember**` blocks of `testing.md` |
| MD040 fence language | 7 | the ASCII schemes have no language; the word `text` tells a reader nothing |
| MD034 bare URLs | 21 | the URLs already link on GitHub; 20 of 21 sit in one research file |
| MD058 blank lines around tables | 2 | layout only, and it spends lines of files under the 120 limit |
| MD013 stricter: tables, stern, headings, code | 330, 46, 1, 3 | mostly long cells and code spans that cannot be broken |
| MD044 proper names (21 names tried) | 69 | mostly false: `lambda` as a function, `vitest` and `alchemy` as commands |
| MD043 required headings | inert without a list | one list for all files, and our files differ by kind |
| doc-lint over `docs/tickets` | 38 rules fire, about 21,000 findings | closed records; rewriting them has no reader |

## Group F: commit messages and spelling (leave off, options below)

**Commit form, over the history**

| Check | Trunk, 71 commits | Lab branch, 563 commits |
|---|---|---|
| subject form | 3 misses, all early (#31, #32 and the initial commit) | 0 |
| gitmoji and type pair | 0 | 0 |
| subject over 50 | 0 | 1 (`d48bad94ce`, 51) |
| a body line over 72, URL lines left out | 24 commits, their bodies being PR descriptions | 15 commits |

Review already holds the subject. The one weak spot is the 72 width, which the owner has declined to guard.
- **Option F1:** a `commit-msg` hook of our own, with no package. It would have stopped 16 of 563 commits at most, and it reopens his earlier refusal.
- **Option F2:** a CI step on the PR title. It would have stopped nothing on the trunk since #32.

**Spelling.** I ran a rough check against the macOS word list. The 85 docs held one apparent misspelling, "deffer" at `docs/knowledge/roadmap.md:586`, inside a quotation. Comments in 391 code and config files held none. The cost would be 184 words to allow in the docs, most of them correct technical words. cspell (a package with a dictionary to maintain) or typos (a binary or image) would be the tools; the project has neither and I installed neither.

## Suggested order for the owner
1. Group A?
2. Group B?
3. Group C, with the bent line named in its commit?
4. Group D?
5. Groups E and F stay off?

None of A to D needs a new line in the CI matrix: they all live in `doc-lint` and `link-check`.
