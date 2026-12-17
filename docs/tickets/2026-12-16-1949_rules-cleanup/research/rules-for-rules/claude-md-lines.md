# The `CLAUDE.md` lines the rules for rules defer to

Every line goes into the root, `.claude/CLAUDE.md`: each binds wherever an instruction file is
written, and the root is the one `CLAUDE.md` that loads in every agent. Each is written as the
root's `## Working here` bullets are. Line numbers of the tree are at `fc554c4f7a`
(`docs/rules-cleanup`).

| # | line | the rule that defers to it | evidence |
|---|---|---|---|
| 1 | `` - A `CLAUDE.md` holds at most 120 lines and a rule file 120, checked by `make doc-lint`. `` | `instruction-file-within-its-limit` ("the line limit the project's instructions name") | the numbers: `[D]` `lab.md:369-376` (a rule file 120; a `CLAUDE.md` 120, replacing the 80 of `:373-374`) |
| 2 | `` - `repos/` holds the vendored libraries' sources, read-only; every other tracked folder is the project's own. A worktree is a copy under `.claude/worktrees/<name>/`. `` | `rule-loads-where-it-can-be-broken` ("the folders the project's instructions name as its own") | `git ls-files \| cut -d/ -f1 \| sort -u`; `repos/alchemy/CLAUDE.md` is tracked, so `**/CLAUDE.md` would reach a vendored file |
| 3 | `` - `make review-rules PATHS=<files>` lists the rules that load on those files, which need not exist yet; `BASE=<ref>` lists those that bind the diff from it. `git ls-files ':(glob)<pattern>'` lists the files a `paths:` pattern matches, `*` and `**` read as the loader reads them. `` | `rule-loads-where-it-can-be-broken` (a plan's rules listed "with the command the project's instructions name"); the `rules-check` skill, step 2 | `Makefile:149`; `.misc/lint/rule-filters.mjs:1-6` ("a draft's" files); `.misc/lint/markdownlint-cli2.mjs:98-99` (git's glob reads `*` and `**` as the harness does) |
| 4 | `` - The open work is the `Later` list: a lab's in its `lab.md`, else the roadmap's in `docs/knowledge/roadmap.md`. `` | `difference-ends-in-rule-or-code` ("the open work the project's instructions name") | `.claude/skills/lab/SKILL.md:66-70`; `docs/knowledge/roadmap.md:6-7` (the roadmap "lists open work alone") |
| 5 | `` - The share of the loaded lines a cut for the load alone must remove: a fifth. `` | `line-earns-its-place` ("the share … the project's instructions name") | the owner's memory `token-cuts-threshold.md` ("at least ~20%"), routed to this clause by `research/cover-memory.md` U51; the memory goes by `[D]` `lab.md:357-363`, so its value lands here |

The draft's former rows 3 (no braces in `paths:`) and 4 (no source file's path) are cut: the doc
lint's `unmatched-filter` and `source-path` checks print the fix in their messages
(`.misc/lint/markdownlint-cli2.mjs:87`, `:109`), and `line-earns-its-place` writes no line where a
check prints the fix.

## What installing them takes

- **The lint's parsed line moves (line 1).** `.misc/lint/markdownlint-cli2.mjs:20-29` reads the
  limits from the one line of `.claude/rules/workflow/claude-md.md` that equals `LIMITS_LINE`
  once its digits become `<n>`, and throws when none or two match. The rules for rules ask for
  "the limit the project's instructions name" and name no command, so no rule can carry that
  line. The installing commit changes the constants: `LIMITS_RULE` → `.claude/CLAUDE.md`;
  `LIMITS_LINE` →
  `` '- A `CLAUDE.md` holds at most <n> lines and a rule file <n>, checked by `make doc-lint`.' ``.
  Line 1 has digits only in its two limits and fits one line of 100, so the parse holds.
- **Four more lint lines change in that commit:**
  - `:20-21`, the comment: "the maintenance rule's limits line" → the root `CLAUDE.md`'s;
  - `:47-48`, the comment, cites `docs/knowledge/decisions.md › Instructions name patterns`, a
    file `[D]` `lab.md:357-363` removes: state the why in the comment itself (a path in an
    instruction is an instance a rename turns false);
  - `:87`, the `source-path` message: cut "or the doc that owns the fact", as a doc for people
    binds no agent (`[D]` `lab.md:314-320`);
  - `:121`, the `over-limit` message, "the test in ${LIMITS_RULE} says which lines go": the test
    is `line-earns-its-place`'s, so it names that rule's id.
- **Room in the root.** `wc -l .claude/CLAUDE.md`: 40 of the 120 lines `[D]` `lab.md:375-376`
  allows. The five lines take about 9 physical lines.
- **What the rules for rules flag in the root**, for L5 (a reading of `.claude/CLAUDE.md:8-39`,
  not a run of the skill):
  - `:8-9` (the map is a link into a doc for people), `:17-19`, `:30`, `:33` (a requirement or
    its reason behind a link into `docs/knowledge/`): `one-home-per-requirement`;
  - `:20-21`, `:22-23`, `:34` (a rule named by its file's path, `:22` also restating a
    principle): `one-home-per-requirement`;
  - `:13-14` ("`make check` passes before work is reported"), `:24`, `:31-32` (requirements on a
    report, a commit and a merge): `line-sits-in-its-layer`, as requirements they are rules;
  - `:35-36` (a glossary in a doc for people as binding), `:37-39` (`decisions.md`, removed by
    `[D]` `lab.md:357-363`): `one-home-per-requirement`.
- **No `CLAUDE.md` of a workspace takes a line:** every fact above binds instruction files,
  whose folder is the root's.
