# Bun lint

Flow: lab · Base: `593f8fadc0`, the head of `chore/bun-1.5` (the pin's bump to Bun 1.5.0 and
the research's recheck, which land with this lab's PR)

## Intent

Proposed by `init`, for the owner to rewrite: `make lint`, `make fmt`, the pre-commit hook and CI
run on Bun's own `bun lint` and `bun fmt`, configured only in `bunfig.toml`; `@biomejs/biome`
and its two GritQL plugins leave the repository. Imports are grouped as the owner chose; object
keys, union members and the variables of one declaration are kept sorted, so that new code lands
in one predictable order. Which folder may import which is held by `tsc`, the instructions and
review. The pin's bump to Bun 1.5.0 and the research land with it, as one PR.

> "I want to move from biome to oxlint. […] I like eslint-plugin-perfectionist and how imports
> organised (this is very important to me). But without installation eslint, only on clean
> oxlint. […] This linter/formater should enhance our rules, help find bugs, and style code to
> easy to review. […] organise it on scripts/husky/CI. […] Config should be inside bun toml
> file. I don't want create new linter config file. […] Verify that lint fix or format fix all
> like we do with biome." (#131)

The owner, 2026-12-19: on the GritQL plugins' port, "don't care"; "A. [fmt.sortImports] ok";
"This should be single PR"; on the plugin, "ok, but what we could enable
(eslint-plugin-perfectionist) with native bun lint enable it, wort keys I belive good for fast
search"; on native `sort-keys` with no fix, its places reordered once by hand in its own commit
and the tables excluded, "yes"; on `sort-type-constituents`, "enable it"; offered the plugin
again once it was shown to install without `eslint`, "A" (no plugin); on `sort-keys` changing
the order of `Effect.all`'s effects at `s3.client.ts:264`, "Don't think this is issue".

No-gos: no port of the GritQL plugins or of Biome's path overrides to lint, beyond the web's
guard if the owner takes one; no `eslint-plugin-perfectionist` and no `eslint`; no linter config
file outside `bunfig.toml`; the type gate stays `make typecheck` (no `bun check`, no
`--type-check`); no language server and no editor dependency; no Markdown formatting by
`bun fmt`; no hook that rewrites files; no guard for a part's subpath or an Effect idiom.

## Context

Seeded by [roadmap › 38 `bun-lint`](../../knowledge/roadmap.md#38-bun-lint) as read at
`593f8fadc0`: "Lint and format run on Bun's built-in `bun lint` and `bun fmt`, and
`@biomejs/biome` leaves the catalog. Lint holds only the shape of code […]; which folder may
import which is held by `.claude/rules/` and review, as the owner decided on 2026-12-15."
Issue #131 asks the same and adds: the config inside `bunfig.toml`, imports organised as
`eslint-plugin-perfectionist` does "without installation eslint", husky and CI wired, and
"lint fix or format fix all like we do with biome". Every run below was on a copy of the tree
at `593f8fadc0` with Bun 1.5.0; the runs behind a line are in
[the research › On stable 1.5.0](../../research/biome-to-bun.md#on-stable-150) unless the line
names its own.

**The idea**

- `[A:ai]` The move gives: no lint dependency, the whole config in `bunfig.toml` (an unknown
  key, rule or option exits 2), and a gate of 0.3–0.6 s where `biome check` takes 4.6–9.8 s.
  It gives up: the editor's language server (`bun lint --lsp` is an error), JSON lint, GritQL,
  and Biome's order inside an import group (`run.model` before `run-move`).
- `[A:ai]` The type gate stays `make typecheck`: `bun check` and `bun lint --type-check`
  reported neither `globalDateInEffect` nor `floatingEffect` on a seeded file, and run
  TypeScript 7.1.2 where the catalog pins 7.0.2.
- `[A:ai]` Of the research's five "drop" rows, tsc holds three (a value import of a type:
  TS1484; the packages and apps rings and a module's deep subpath: TS2307, each planted and
  seen). Two are held by nothing once Biome goes, against the table's verdict: `noCommonJs`
  and `useIterableCallbackReturn` (Bun's default `no-unused-expressions` caught 3 of 6 planted
  cases, as a warning). `import/no-commonjs` and `array-callback-return` catch all of them, and
  with `eqeqeq`, `no-self-compare` and `no-unreachable`, which Biome's preset had and Bun's
  default set lacks, find 0 on today's tree. The research's table keeps its line; this is its
  correction.

**The requirements**

- `[A:ai]` Import order by `[fmt.sortImports]`: groups, `customGroups` by glob, names inside
  `{ }` sorted, duplicates merged; 108 files change once and a second `bun fmt` changes none.
- `[A:ai]` Of `eslint-plugin-perfectionist`'s 24 rules Bun 1.5.0 has counterparts of three
  kinds: imports (`[fmt.sortImports]`), object keys (`sort-keys`: 1,249 findings in 202 files,
  **no fix**: `bun lint --fix` left a planted file as it was, and `--explain sort-keys` does
  not say "fixable"), union and intersection members (`@typescript-eslint/sort-type-constituents`:
  80 in 45, fixable, marked deprecated); and `sort-vars`, `[fmt] sortPackageJson`.
- `[A:ai]` The plugin, were it wanted: `bun add` brings `eslint` as a peer (82 packages), and
  `[install] peer = false` breaks the tree (`make typecheck` 22 errors, 4 test files fail: two
  copies of `drizzle-orm`); a root `packageExtensions` marking that peer optional installs 17
  packages and no `eslint`, and a groups-only config then passed fix, format, typecheck and the
  526 unit tests (run: `init-requirements`, 2026-12-19). Its `sort-objects` fixes; exempting
  `Schema` and table callers removes 51 of its 1,400 findings.
- `[A:ai]` Fix-all: `bun lint --fix --fix-suggestions` then `bun fmt` matched
  `biome check --write --unsafe` on a planted file; `make fmt` today runs `--write` alone
  (`Makefile:173`), which plain `--fix` matches but for unused imports. Over the whole tree with a candidate set
  and no plugin it fixed 5 problems, formatted 113 files, and `make typecheck` and the unit
  tests passed; a second run changed nothing (run: `init-risks`).
- `[A:ai]` Hook and CI: `bun lint --staged` and `bun fmt --staged --check` are read-only and
  judge the index; the fixing forms exit 2 on a partly staged file that needs a fix. One line
  of the CI matrix changes; `bun lint` prints GitHub annotations by itself.

**The risks**

- `[A:ai]` `[lint.categories] correctness = "error"` turns 15 type-aware rules on in plain
  `bun lint`: 43 errors no fix removes, 32 of them `no-misused-spread` on
  `new AskedMessage({ ...message, run })`, the codebase's own form; 2.5 s against 0.64 s.
- `[A:ai]` 2026-12-19, corrects the line above, for L6: `typeAware = true` (or `--type-aware`) is
  another switch than `[lint.categories]` and turns on 23 `@typescript-eslint` rules, 9 as errors
  and 14 as warnings, which `maxWarnings = 0` also fails; `no-misused-spread` is not among them.
  On a copy of `377bf6106a` with Fit's `[lint]` they add 17 findings of 6 rules, 14 of them in
  test files, none removed by `--fix` or `--fix-suggestions`: `no-base-to-string` 6,
  `restrict-template-expressions` 4, `no-unsafe-argument` 3, `require-await` 2,
  `no-unsafe-assignment` 1, `no-floating-promises` 1 (`bun lint --type-aware -f unix`). Whole
  tree 1.22-1.32 s and 993 MB against 0.20 s and 165 MB (`/usr/bin/time -l`); one staged file
  0.26-0.43 s. It runs TypeScript 7.1.2 (`bun lint --env-info`) beside the catalog's 7.0.2 and
  reads no Effect diagnostic; `--type-check` adds 17 TS2883 errors where `effect-tsgo -b` exits
  0. The run: a `researcher`, in a scratch copy of the tree.
- `[A:ai]` The web boundary loses its only mechanical guard: `apps/web/app/main.ts` importing
  `@app-template/packages/db` passed `make typecheck`, `bun lint` and `vite build` (8
  "externalized for browser compatibility" warnings); Biome refuses it today. A package the
  web does not declare still fails with TS2307.
- `[A:ai]` `sort-keys` moves code whose order can be seen: a model's fields (the OpenAPI
  document's key order), a Drizzle table's columns, the move table `moveRunRules`
  (`run-move.ts:13-18`). `sort-type-constituents` reaches no Run status: `RunStatus` is
  `Schema.Literals([...])` (`run.model.ts:11`), an array neither rule reads; its 80 findings
  are key unions of `Pick<…>` and unions of errors.
- `[A:ai]` `--fix-suggestions` deletes an import used only in a JSDoc `{@link X}`; the tree has
  none today. `import/no-duplicates` needs `prefer-inline`, and `bun/format` stays off.
- `[A:ai]` `import/no-cycle` and Biome's `noImportCycles` agree: a value cycle of four files
  through `#` aliases is reported by both, a cycle of `import type` by neither.
- `[A:ai]` Open issues of oven-sh/bun that touch this setup: #46839 (`bun fmt --staged` after
  `git commit <path>`), #48747 (`bun fmt` not idempotent on a call chain; ours was), #48505
  (`semi = false` and an overload), #51160 (a leading comment moved below the first import).

**The constraints**

- `[A:ai]` Biome refuses the tree `bun fmt` printed (111 errors, 106 of them
  `organizeImports`), and passes it with its `formatter` and `assist` disabled: the reformat
  can land before Biome leaves. `bun fmt` alone reproduces it: 108 files, +215 −152.
- `[A:ai]` `check-change-seen-failing` asks a probe seen failing for each ban the change adds;
  it names "not formatters", so `[fmt]` is exempt. It loads on `biome.json` today and not on
  `bunfig.toml`: its `paths:`, and those of `comment-says-why`, change.
- `[A:ai]` What names Biome and changes: four files deleted (`biome.json`, 5 lines;
  `.misc/lint/biome.base.json`, 767; `biome-imports.grit`, 148; `biome-effect.grit`, 133),
  `Makefile:159-173`, `ci.yml:31`, `.husky/pre-commit:2`, `.claude/CLAUDE.md:47-50`,
  `application/CLAUDE.md:16,29`, `apps/CLAUDE.md:41`, `.claude/agents/reviewer.md:67`,
  `docs/knowledge/` (`tooling.md`, `architecture.md` › Boundary guards, `glossary.md`,
  `aws.md`, `database.md`), `.misc/readme/build.py` and the two SVGs it prints.
- `[A:ai]` The guards' constraints as rules today: `application/CLAUDE.md:14-19` holds the
  module's folders, queues and adapters among them (the entry's "none yet" is out of date);
  no line holds `drizzle-orm` out of services and entries, `@effect/*` out of a module's
  entries, or the API contract's import list.
- `[A:ai]` With `maxWarnings = 0` Bun's default set fails today's tree on one warning,
  `@typescript-eslint/no-empty-object-type` at `runtime/common/app-env.ts:33`.

**Open, which no fact settles**

- The web boundary: review alone, or one `[[lint.overrides]]` for `apps/web/**`.
- The five bug checks Biome had (`array-callback-return`, `import/no-commonjs`, `eqeqeq`,
  `no-self-compare`, `no-unreachable`): on, or lost.
- Type-aware rules: off, or on after their findings, `no-misused-spread` off.
- The hook: checks only, as today, or fixes.
- `sort-keys` where order is seen (`*.table.ts`, `Schema` fields): which files it skips.

## Fit

`init`'s sketch by the `shaper`, reviewed by a Rules and a Design pass, all on copies of the tree
at `593f8fadc0` (`git archive`, then `bun install`). The run: the config below, `bun fmt`,
`bun lint --fix`, `bun fmt` again; then `effect-tsgo -b` exits 0, 526 unit tests pass, and a
second pass changes nothing. It leaves 1,301 findings: 1,221 `sort-keys` in 196 files (904 in
tests; no fix) and 80 `sort-type-constituents` in 45 (78 fixed by `--fix`, 2 by hand where
comments sit between members); every other rule finds 0. Each added ban was seen failing: the
planted file `packages/probe/probe.ts` in the copy, `bun lint packages/probe -f unix`, one
finding each from the eleven rules of `[lint.rules]`; the file then removed.

**Decisions** (what the owner reads first)

1. The size: minimal, medium or full ([Options](#options)).
2. Rules changed: the `paths:` of `check-change-seen-failing` (`biome.json` → `/bunfig.toml`)
   and of `comment-says-why` (`.misc/**/*.grit` → `/bunfig.toml`); without it neither loads
   where the lint config lives (`make review-rules PATHS=bunfig.toml`). Cost: none.
3. Departures: the step limit of ~400 changed lines, by the reorder of 1,221 places in one
   commit on the owner's word; the owner's decision of 2026-12-15 (folders held by rules and
   review), if the web takes a guard.
4. First of its kind: `[lint]` and `[fmt]` in `bunfig.toml`.
5. Of a kind never deferred: none. The web's other workspaces stay refused by TS2307 under
   every answer; the tables are excluded from `sort-keys` and the migrations ignored; the
   reordered `openapi.json` equals the old one once object keys and `required` arrays are sorted
   (tried on 16 of 19 field lists).
6. `[Q:ai]` **The web's guard** (the review: against the decision of 2026-12-15, so the pick is
   struck). Once Biome goes, `apps/web` importing `@app-template/packages/db` passes
   `bun lint`, `tsc` and `vite build`: server code in the browser bundle. (1) Review alone.
   (2) One rule, `import/no-restricted-paths`, a zone from `./apps/web` to `./packages` except
   `./ui`: it refused `import`, `export … from`, `export *` and `import()` of `packages/db`,
   `aws`, `config` and `schema`, passed `packages/ui`, added 0 findings and no time, and
   repeats no pattern; it misses the type `import('…').X`. (3) ~~The override of
   `no-restricted-imports` for `apps/web/**`~~, which misses `import()` and repeats the
   relative pattern. Recommended: (2). **Guard the web with the zone?**
7. `[D:ai]` **The hook's order.** It runs `make typecheck` (seconds) before the staged checks
   (0.2–0.4 s), where `check` orders its gates cheapest first. (1) As today. (2)
   `bun lint --staged`, `bun fmt --staged --check`, then `make typecheck`. Recommended: (2).
   **Cheapest first in the hook?**
8. `[D:ai]` **Showing the reorder moved only keys.** 1,221 places are reordered by hand in 196
   files; the tests and the OpenAPI document's equality are its only check. (1) Those alone.
   (2) Also a scratch script that compares each file's syntax tree before and after with every
   object's members sorted, its output quoted in the commit's message: it reported "only keys
   moved" on 15 of 15 hand-edited files and flagged a planted change of a value. Recommended:
   (2), which is the medium size. **Compare by script?** The Design pass also raised
   `Effect.all` over a record, whose effects run in key order: the owner answered that
   `s3.client.ts:264` is no issue (both effects read one fetched object and both failures end
   in `orDie`), and the tree's only other one is already sorted.
9. Open, 3 `Assumed:` lines: type-aware rules out of the gate; `allowInterfaces` for
   `app-env.ts:33`; roadmap `Later` 1164 left. Decided by the owner's words or a rule: 7.

Already there: Bun 1.5.0 pinned (`79292a93cb`); `bunfig.toml` with `env = false` and
`[install]` (`bunfig.toml:1-5`); no relative import, `==`, `!` assertion or `.only` test in the
code; no other linter config tracked outside `repos/`.

**Across the parts** (unit · change · neighbour)

- `bunfig.toml` · adds `[lint]`, `[lint.rules]`, `[[lint.overrides]]`, `[fmt]`,
  `[fmt.sortImports]`, `[[fmt.overrides]]`, as below · first of its kind, searched:
  `git ls-files | grep -iE "oxlintrc|eslint|prettier|oxfmt|editorconfig"`
- `Makefile` · `lint` is `bun lint` then `bun fmt --check`; `fmt` is `bun lint --fix`, then
  `bun fmt`, exiting with lint's status; the `BIOME` variable and the plugin-error grep go;
  `check` puts `lint` first · `Makefile:130,158-173`
- `.husky/pre-commit` · checks only, in the order decision 7 picks · `.husky/pre-commit:1-2`
- `.github/workflows/ci.yml` · the entry `lint BIOME=ci` becomes `lint`, first · `ci.yml:31`
- `package.json`, `bun.lock` · `@biomejs/biome` leaves the `tools` catalog · `package.json:22,64`
- `biome.json`, `.misc/lint/biome.base.json`, `biome-imports.grit`, `biome-effect.grit` · deleted
- `.claude/rules/tests/checks.md:3`, `.claude/rules/principles/comments.md:13` · decision 2
- `.claude/CLAUDE.md:46-50` · the same five lines: `bun lint` with the `[lint]` of
  `bunfig.toml` among the checks that refuse code, `bun fmt` not named (the rule exempts
  formatters); "a `[[lint.overrides]]` holds only the files its globs name and replaces, not
  merges, a rule's options there"
- `application/CLAUDE.md` · clauses, no new line: `:16-17` and `:29` lose their Biome clauses;
  `:14-17` gain `drizzle-orm` only in `data/`, and of `kernel/data` a service takes the tables
  and the bucket alone; `:10` gains that the entry imports no workspace and no `@effect/*`;
  `:65` gains that of `packages/db` a service takes `DbTransaction` alone · `:18-20`
- `apps/CLAUDE.md` · `:41` names the web's guard as decision 6 answers; a new line for the API
  contract's imports (`effect`, a module's model entry, its own files) · `apps/CLAUDE.md:28`
- `.claude/agents/reviewer.md:67`, `.misc/lint/markdownlint-cli2.mjs:151` · the word Biome goes
- `docs/knowledge/` · `tooling.md` (where lint config lives, the hook and CI rows, the
  troubleshooting rows), `architecture.md` (the "Refused by" column, Boundary guards, Known
  gaps), `glossary.md:458`, `aws.md:301`, `database.md:404`, the roadmap's `Later` lines that
  name Biome (936, 1028, 1143, 1164)
- `.misc/readme/build.py:390,429-431,641` · then `python3 .misc/readme/build.py` prints
  `architecture.svg` and `principles.svg`
- source, once · the reformat by `bun fmt`: 118 files, +289 −219 (108 by the import groups, 9
  `package.json` by `sortPackageJson`, `bunfig.toml`); `sort-type-constituents`: 44 files; the
  `sort-keys` reorder: 1,221 places by hand, each field's `/** … */` moving with it, then
  `make api-snapshot`, as a model's field order is the OpenAPI document's key order
  (`openapi.json` 178 lines, `api.generated.ts` 20, on 16 field lists)
- `repos/`, AWS, the runtime · not reached: both commands ignore `repos/`
  (`repos/drizzle/.oxlintrc.json` is tracked, so the ignore stays); nothing under `runtime/`
  names Biome; `sort-keys` moves stack props (`runtime/app.stack.ts:49,66,68`), not logical ids

**Bans removed** (`check-change-seen-failing`: each planted in the copy and run through
`effect-tsgo -b`; the step that deletes Biome shows each refused by Biome on its parent commit,
and held afterwards as here)

| Ban | Held afterwards by | Probe |
|---|---|---|
| app → app, packages → kernel, kernel → application | tsc | TS2307 |
| a module's deep subpath by package specifier | tsc | TS2307 |
| the API contract: `packages/db`, `drizzle-orm` | tsc | TS2307 |
| the API contract: a service entry | the new `apps/CLAUDE.md` line, review | passes |
| domain: `drizzle-orm`, `@effect/platform-bun`, `kernel/data`, `#chat/services/…` | `application/CLAUDE.md:18-20`, review | passes |
| `data/` → `services`, `queues/` → `services` | `application/CLAUDE.md:14-15`, review | passes |
| services: `adapters`, `drizzle-orm`, `kernel/data`, `packages/db` | the `:14-17` and `:65` clauses, review | passes |
| a part's subpath (`#usage/…` from chat) | `module-publishes-a-small-surface`, review | passes |
| the runtime and api-folder rings | `.claude/CLAUDE.md`'s order, review | not probed |
| the Effect idioms of `biome-effect.grit` | `effect-generator-form`, `effect-module-for-the-shape`, `flow-reads-in-run-order`, review | not probed |
| a relative path; an import cycle | `bun lint` (`no-restricted-imports`, `import/no-cycle`) | kept |
| the web | decision 6 | — |

**Through the gate**

```
bunfig.toml [lint] ──read by──▶ bun lint   exit 0 clean | 1 a finding | 2 a bad config
bunfig.toml [fmt]  ──read by──▶ bun fmt    --check: 0 | 1 a file needs formatting
make lint  : bun lint ──then──▶ bun fmt --check
make fmt   : bun lint --fix ──status kept──▶ bun fmt     (fix first: 4 files then need a format)
make check : lint → api-client-check → typecheck → link-check → … → test
pre-commit : bun lint --staged → bun fmt --staged --check → make typecheck   (read-only)
CI matrix  : lint first, the rest in check's order
```

Seen in the copy: with only a `.md` staged both hook commands exited 0; with a bad `.ts` staged
both exited 1 and the index stayed as it was. `bun lint` on the tree: 0.20–0.25 s.

**The config** (as `bun fmt` prints it)

```toml
[lint]
ignorePatterns = ["repos/**", "kernel/data/migrations/**", "apps/web/shared/api.generated.ts"]
maxWarnings = 0

[lint.rules]
"@typescript-eslint/no-empty-object-type" = ["error", { allowInterfaces = "with-single-extends" }]
"@typescript-eslint/no-non-null-assertion" = "error"
"@typescript-eslint/sort-type-constituents" = "error"
"array-callback-return" = "error"
"eqeqeq" = "error"
"import/no-commonjs" = "error"
"import/no-cycle" = "error"
# decision 6, answer (2):
"import/no-restricted-paths" = [
  "error",
  { zones = [
    { target = "./apps/web", from = "./packages", except = ["./ui"], message = "the web ships to the browser: of the workspace it imports packages/ui alone" },
  ] },
]
"no-restricted-imports" = [
  "error",
  { patterns = [
    { regex = "^\\.\\.?/", message = "import by the part's alias, #<part>/…, never a relative path" },
  ] },
]
"no-self-compare" = "error"
"no-unreachable" = "error"
"sort-keys" = "error"
"sort-vars" = "error"

[[lint.overrides]]
files = ["kernel/data/**/*.table.ts"]
rules = { "sort-keys" = "off" }

[fmt]
printWidth = 100
semi = false
singleQuote = true
sortPackageJson = true
ignorePatterns = [
  "repos/**",
  "**/*.md",
  "kernel/data/migrations/**",
  "apps/rest-api/openapi.json",
  "apps/web/shared/api.generated.ts",
]

[fmt.sortImports]
groups = [
  ["builtin", "bun"],
  "external",
  "effect",
  "alchemy",
  "workspace",
  ["internal", "subpath"],
  ["parent", "sibling", "index"],
  "style",
  "unknown",
]
customGroups = [
  { groupName = "bun", elementNamePattern = ["bun"] },
  { groupName = "effect", elementNamePattern = ["effect", "effect/**", "@effect/**"] },
  { groupName = "alchemy", elementNamePattern = ["alchemy", "alchemy/**", "@alchemy.run/**"] },
  { groupName = "workspace", elementNamePattern = ["@app-template/**"] },
]
ignoreCase = false

[[fmt.overrides]]
files = ["*.yml", "*.yaml"]
options = { singleQuote = false }
```

Whether a `#` comment in `bunfig.toml` survives `bun fmt` is not checked; the config ran
without one.

**Assumed** (the `shaper`'s picks for the owner, as the Rules pass tagged them)

- `[Q:ai]` against intent: the web's guard, decision 6.
- `[N:ai] Assumed:` open: type-aware rules stay out of the gate (43 findings, 32 on the
  codebase's own spread form, 2.5 s against 0.64 s); "`typeAware` after its findings" is a
  `Later` line.
- `[N:ai] Assumed:` open: `runtime/common/app-env.ts:33` keeps its `interface … extends` by
  `allowInterfaces = "with-single-extends"`, Alchemy's own form
  (`repos/alchemy/packages/aws/src/SQS/Queue.ts:164`), over a type alias or an inline disable.
- `[N:ai] Assumed:` open: roadmap `Later` 1164 (`chat.test-layer.ts:31` re-exports
  `DbTransaction` until Biome's override goes) is left, its condition noted as met.
- Decided, 7: the five bug checks Biome had (`array-callback-return`, `import/no-commonjs`,
  `eqeqeq`, `no-self-compare`, `no-unreachable`, the last off for `.ts` in Bun's own set) and
  `no-non-null-assertion` are on, each finding 0; the hook checks only; `sort-keys` skips the
  tables alone, default options; `make fmt` runs `--fix`, as `Makefile:173` applies safe fixes
  only today; `lint` runs first in `check` and in CI; the relative-path ban stays one native
  line; nothing is installed for the editor.

## Options

Every commit of every size stays green under `make check`. The owner picks one.

**Minimal:** four steps. The reorder is checked by the tests and by the OpenAPI document's
equality once its keys are sorted. Risk: a place whose key order is seen and no test reads.
Leaves to `Later`: type-aware rules, `--fix-suggestions`, `vitest/no-focused-tests`,
`make fmt`'s help saying key order is the author's.

| Step | Goal, and how to see it | Pass | Kind |
|---|---|---|---|
| L1 | The format, one commit: `[fmt]` and its sections; Biome's `formatter` and `assist` off; `bun fmt --check` in `make lint`, `bun fmt` in `make fmt`, `bun fmt --staged --check` in the hook; the 118-file reformat · visible: `bun fmt --check` says every file is formatted, `make check` green | minimal | build |
| L2 | The lint swap, two commits: (a) `[lint]` without the sorting rules, the web's guard as answered, `make lint` and `make fmt` on Bun, `check`'s order, the hook, CI; (b) Biome deleted, with the rule scopes, the `CLAUDE.md` clauses, `reviewer.md` · visible: `bun lint` exits 0, each added ban seen failing and each removed one shown by its probe, `git ls-files \| grep -iE 'biome\|\.grit'` empty | minimal | build |
| L3 | The sorting rules, three commits: (a) `sort-type-constituents` and `sort-vars` on, `--fix` and 2 hand edits; (b) the `sort-keys` reorder alone, with `make api-snapshot`; (c) `"sort-keys" = "error"` and the tables' override · visible: `bun lint` exits 0, `make check` green, the e2e run included | minimal | build |
| L4 | The docs true again: `tooling.md`, Boundary guards and Known gaps, the "Refused by" column, `glossary.md`, `aws.md`, `database.md`, the roadmap's `Later` lines, `build.py` and its two SVGs · visible: `make doc-lint` and `make link-check` green, `git grep -ni biome -- ':!repos' ':!docs/tickets' ':!docs/research'` lists roadmap entry 38 alone | minimal | build |

**Medium:** minimal, and: L3(b)'s message quotes the script's comparison (decision 8) and the
OpenAPI document's equality; L2(a) turns on `vitest/no-focused-tests` (seen refusing
`describe.only` and `it.only`, missing `it.effect.only`; 0 on the tree); `make fmt`'s help says
key order is the author's. Trade-off: a scratch script, for a reorder a reviewer trusts without
reading 196 files. Leaves to `Later`: type-aware rules, `--fix-suggestions`.

**Full:** medium, and a fifth step. Risk: about 1 s and 1 GB a run, and TypeScript 7.1.2 in
`bun lint` beside the catalog's 7.0.2.

| Step | Goal, and how to see it | Pass | Kind |
|---|---|---|---|
| L5 | `typeAware` in the gate, `no-misused-spread` off, its findings fixed; `make fmt` with `--fix-suggestions` and a probe for an import used only in `{@link}` · visible: `bun lint --type-aware` exits 0, the probe keeps its import, `make check` green | hard | build |

## Map

The minimal size, the key reorder last on the owner's word.

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | The format, one commit: `[fmt]` and its sections; Biome's `formatter` and `assist` off; `bun fmt --check` in `make lint`, `bun fmt` in `make fmt`, `bun fmt --staged --check` in the hook, the cheap checks before `make typecheck`; the 118-file reformat · visible: `bun fmt --check` says every file is formatted, `make check` green | minimal | build | done |
| L2 | The lint swap, two commits: (a) `[lint]` without the sorting rules, the web's zone, `make lint` and `make fmt` on Bun, `check`'s order, the hook, CI; (b) Biome deleted, with the rule scopes, the `CLAUDE.md` clauses, `reviewer.md` · visible: `bun lint` exits 0, each added ban seen failing and each removed one shown by its probe, `git ls-files \| grep -iE 'biome\|\.grit'` empty | minimal | build | done |
| L3 | `sort-type-constituents` and `sort-vars` on, `--fix` and 2 hand edits · visible: `bun lint` exits 0, `make check` green | minimal | build | done |
| L4 | The docs true again: `tooling.md`, Boundary guards and Known gaps, the "Refused by" column, `glossary.md`, `aws.md`, `database.md`, the roadmap's `Later` lines, `build.py` and its two SVGs · visible: `make doc-lint` and `make link-check` green, `git grep -ni biome -- ':!repos' ':!docs/tickets' ':!docs/research'` lists roadmap entry 38 alone | minimal | build | done |
| L5 | `sort-keys`, a PR of its own after the others: the reorder of its places alone, with `make api-snapshot`; then `"sort-keys" = "error"` and the tables' override · visible: `bun lint` exits 0, `make check` green, the e2e run included | minimal | build | in progress |
| L6 | Type-aware rules: `typeAware` on, every finding listed by rule, each rule fixed in the code (by Effect's forms where one serves) or turned off with its reason, on the owner's word a rule; where the rules run (the hook, `check`, CI) by their measured time · visible: `bun lint` with the type-aware rules exits 0, `make check` green | hard | build | planned |

## L1 — The format on `bun fmt`

### Output

The format runs on `bun fmt` by `[fmt]` of `bunfig.toml`; Biome's formatter and import organiser
are off and Biome stays the linter until L2. `make lint` checks the format after Biome,
`make fmt` formats and keeps Biome's status, the hook checks staged files before
`make typecheck`. Visible: `bun fmt --check` "All 399 files are formatted.", `make check` exit 0.
Rounds: L1.1 the Shape, L1.2 the step, L1.3 its review's fixes, L1.4 and L1.6 the owner's
decisions, L1.5 the review's record.

## L2 — The lint swap

### Output

Lint runs on `bun lint` by `[lint]` of `bunfig.toml`, and Biome is gone: its four config files and
the dependency. `make lint` runs both tools and keeps the first failure; `make fmt` formats,
fixes, formats; the hook and CI call the same. The web is held by a zone of
`import/no-restricted-paths`; the bans only Biome held are clauses of `application/CLAUDE.md` and
`apps/CLAUDE.md`, for review. Visible: `bun lint` "No problems in 361 files", `make check` exit 0,
`git ls-files | grep -iE 'biome|\.grit'` lists `docs/research/biome-to-bun.md` alone.
Rounds: L2.1 the Shape, L2.2 and L2.3 the owner's answers, L2.5 the swap, L2.6 Biome removed,
L2.7 and L2.11 the reviews' fixes, L2.9 and L2.10 the owner's rounds, L2.4, L2.8 and L2.12
`lab.md`.

## L3 — Sorted union and intersection members

### Output

The members of a union and an intersection are sorted and stay so:
`@typescript-eslint/sort-type-constituents` (`caseSensitive = true`) and `sort-vars` in
`[lint.rules]`; `make fmt` sorted 80 places in 45 files, and no hand edit was needed. Two rule
lines cover what the fix breaks unseen: a union's comment sits above its declaration
(`comment-says-why`), and overloads are call signatures of one object type
(`overloads-are-call-signatures`). Visible: `bun lint` "No problems in 361 files", `make check`
exit 0 (526 unit, 127 e2e).
Rounds: L3.1 the Shape, L3.2 and L3.8 the merges of L2, L3.3 the owner's option, L3.4 the step,
L3.5 its review, L3.6 and L3.7 the owner's two rules, read by a Rules pass with no finding, L3.9
`lab.md`.

## L4 — The docs true again

### Output

The docs name what holds each boundary now that Biome is gone: the "Refused by" column of
`architecture.md`, Boundary guards, the steps of adding a module (3 and 4 made one), Known gaps
folded into the `apps/web` paragraph, a line or two each in `tooling.md`, `glossary.md`, `aws.md`,
`database.md` and `roadmap.md`, `README.md`'s sentence and alt text, and `build.py` with the two
SVGs it prints. Visible: `git grep -ni biome -- ':!repos' ':!docs/tickets' ':!docs/research'` lists
11 lines, all of roadmap entry 38; `make check` exit 0 (526 unit, 127 e2e, `link-check` 0 errors).
Rounds: L4.1 the first Shape, L4.2 and L4.4 the merges, L4.3 the Shape redrawn on the tree L2 and
L3 left, L4.5 the owner's answer, L4.6 the step, L4.7 its review.

## L5 — Sorted object keys

### Shape

Drafted by the `shaper` on HEAD `1a76bc7d54` and revised after the review. Only `lab.md` differs from `b11dce1851`. Every run below was on `/private/tmp/claude-501/s/296360861757/scratchpad/l5-shaper/tree`. That copy was made by `git archive HEAD`, then `bun install --frozen-lockfile`, with no `.env`. It reproduced the probe's reorder byte for byte: `cmp` against `perf-sort` branch `custom` (`e0ceb77c`) found 0 of 196 files differing.

**Already there:**
- `bunfig.toml:7-46` holds `[lint]` and `[lint.rules]` without `sort-keys`. `[[fmt.overrides]]` is at `bunfig.toml:81`.
- There is no `[[lint.overrides]]`: `grep -n "^\[" bunfig.toml` lists none.
- `make api-snapshot` exists (`Makefile:88-90`).
- `make fmt`'s help (`Makefile:161`) does not mention key order.
- The `Later` line on `Config.all` already left in L5.1.
- With today's `bunfig.toml`, the sorted tree passes `bun lint` ("No problems in 361 files") and `bun fmt --check` ("All 397 files are formatted.").

**Decisions:**

1. **Departures**
   - **The step limit.** Commit 1 is 198 files, +1494 −1493 (`git diff --shortstat`, the copy). That is far past the ~400-line limit of the lab's rail 5. It is Fit's decision 3, on the owner's word, with the Map row "the reorder of its places alone". Two things make it reviewable:
     - The commit body carries the exact recipe (**Commits** below). The recipe ends with `make api-snapshot`, so its output includes `openapi.json` and `api.generated.ts`. Rerun on the commit's parent, it should differ from the commit only in the three hand-edited comments (rows 3–5). This is a prediction until the commit exists. The implementer runs it on the commit and puts the command and its output in the body.
     - Per file, the multiset of tokens split on whitespace and commas is equal before and after in 197 of 198 files. The one exception is `apps/queues/chat/reply-to-message.handler.ts`, whose comment is reworded (row 4). Seen in the copy.
   - **The Intent's No-go "no `eslint-plugin-perfectionist` and no `eslint`".** The owner's `[D]` of L5.1 narrows it: the plugin runs once, outside the working tree. No commit's `package.json`, `bun.lock` or `bunfig.toml` names it, and the visible check shows this.
   - **`comment-says-why`.** The reorder separates three comments from the keys they cover. Each is fixed by a change of the code (`difference-ends-in-rule-or-code`), and no rule changes. No other rule is departed from.
2. **First of its kind:** `[[lint.overrides]]`, the first lint override in `bunfig.toml`. Searched with `grep -n "^\[" bunfig.toml`. Its TOML form follows `[[fmt.overrides]]` at `bunfig.toml:81`.
3. **Data-model rows:** field order only. No field, table or column is added or removed. The probe counts 22 reordered declarations (`l5-probe.md:39`): `Schema.Struct` 10, `Model.Class` 6, `Schema.Class` 5, `MessageQueue.Class` 1. Seen in the copy's diff:
   - `Model.Class`: `Chat`, `Message`, `Run`, `User`, `LlmUsage`, and `Order` in `packages/schema/__tests__/schema-row-codec.test.ts`.
   - `Schema.Class`: among them `LlmUsageGlobalBudgetTerm`, `LlmUsagePeriod`, `LlmUsageTotals` and `UserLlmUsage`.
   - `Schema.Struct`: among them `RunUsage`, `LlmTokenPrices`, `RequestIssue`, `ApiUserLlmUsage`, `AppEnv.schema`, `AlchemyStage.schema` and the Aurora `MasterUser`.
   - `MessageQueue.Class`: `ChatInitializedQueue`'s options (`application/core/chat/queues/chat.queues.ts:33`). These are queue settings, not encoded fields.
   - Outside the count: the three chat events, through `const ids` at `application/core/chat/queues/chat.events.ts:9`.

   The tables are not touched: the override excludes them.
4. **Kinds never deferred: none.** Judged case by case:
   - *A contract that cannot change once deployed.* No reader in the tree reads JSON member order:
     - Schema decodes by key.
     - The web client is regenerated from the snapshot in the same commit.
     - Alchemy's `DBCluster.ts:487-494` and `ConnectHttp.ts:224` `JSON.parse` the secret and read `.username` and `.password`.
     - No queue is FIFO: `git grep -niE "fifo|deduplication"` outside `repos/` and `docs/` finds nothing.
     - Another reorder can undo this one.
   - *A loss of stored data.*
     - The tables are excluded.
     - The `jsonb` columns (`chat.table.ts:30`, `run.table.ts:54,57`) are decoded by key.
     - Drizzle takes insert and update column order from the table (`repos/drizzle/drizzle-orm/src/pg-core/dialect.ts:166,643`).
     - The secret keeps the same values.
5. **What the reorder changes that someone can see** (the owner accepted each):

   | What changes | Seen | Accepted by |
   |---|---|---|
   | Encoded JSON key order: API responses, the `RequestIssue` error body, the three chat events on their queues, `RunUsage` written to `runs.usage` | probe C11 (`{"title","chatId"}` → `{"chatId","title"}`) | "Sort." |
   | `openapi.json` (+89 −89) and `api.generated.ts` (+10 −10), regenerated in commit 1 | the copy: the same bytes as the probe's; `make api-client-check` exit 0 | Knowledge: `make api-snapshot` in the step |
   | The first missing field a decode error names (`title` → `chatId`). The first setting `Config.all` (`kernel/config/app-env.ts:62`) and `AppEnv.schema` name (`AWS_ENDPOINT_URL` → `AWS_ACCESS_KEY_ID`) | probe C11, C12 | "Sort."; the L5.1 `[A:ai]` |
   | The Aurora secret's text, `{"password":…,"username":…}` (`runtime/templates/aurora-database.template.ts:31,41-44`) | probe C13 | "Sort." |
   | `Effect.all` at `packages/aws/s3/s3.client.ts:263`: `blob` now runs before `head` | read | "Don't think this is issue" |
   | Log annotation order (`packages/db/db.client.ts:23`, the handlers' `annotateLogs`) | read | "Sort." |
   | The SQL text and `$n` parameter order of multi-key filters, for example `runs.count({ status, userId })` at `chat-messager.service.ts:153`. Rows returned stay the same; the query text in `db.client.ts`'s logs changes | read: `DbFilter.encode` hands the filter to Drizzle's `relationsFilterToSQL`, which walks `Object.entries(filter)` (`repos/drizzle/drizzle-orm/src/relations.ts:2135`). Not run | "Sort." |
   | A `Data.TaggedError`'s JSON in logs, in the order of its call site (`new StageKindError({ kind, stage })`, `scripts/stage/stage-policy.ts:11`); the stack's printed outputs (`apps: { api, web }`, `runtime/app.stack.ts:103,114`) | the review's `bun` probe for the error; read for the outputs | "Sort." |

   Alchemy compares props after sorting their keys (`repos/alchemy/packages/alchemy/src/Diff.ts:250-256`), so reordered props alone update no resource. The secret's `secretString` text does differ. The next deploy of an existing stage therefore likely writes a new version of the secret with the same values (`SecretsManager/Secret.ts:420-457`). Not run.

   Nothing changes in:
   - Drizzle's column order;
   - the `.env` writer, which sorts keys itself (`packages/config/writer/config-writer.ts:70`);
   - `markdownlint`'s config, which reads `default` before its rules (probe C10).
6. **Tests:**
   - Unit: 526 passed after `make api-snapshot` (the copy). `openapi.test.ts` is the only snapshot outside `repos/`: `git grep -lE "toMatch(Inline|File)?Snapshot" -- ':!repos'` lists `apps/rest-api/__tests__/openapi.test.ts` alone.
   - e2e: I read the 20 `*.e2e.ts` files and found:
     - no `JSON.stringify`, no snapshot, and no schema-error text;
     - object comparisons by `assert.deepStrictEqual` and `assert.deepInclude`, whose chai 6.3.0 `objectEqual` sorts both sides' keys (`node_modules/.bun/chai@6.3.0/node_modules/chai/index.js:1306`);
     - constraint names checked by `assert.include(String(error.reason.cause), '<constraint>')` on inserts whose column order is the table's;
     - no assertion on SQL text or parameter order.

     So I expect no e2e case to fail. The e2e suite was not run.
7. **The owner's settled words:**
   - "1. Плагин на один раз или насовсем? A": the plugin is used once, no dependency lands, native `sort-keys` stays on, and a new key is placed by hand.
   - "2. Секрет Aurora и схемы. Sort.": nothing is excluded but the tables.
   - Knowledge: the tables are excluded; the `Effect.all` record is left as sorted ("Don't think this is issue"); there is no comparing script; `make api-snapshot` runs in the step; `make fmt`'s help says key order is the author's.
   - The plugin's other rules are not run.
8. **Open:** 8 `Assumed:` lines (below) and no `[Q:ai]`. The form for a future record whose key order is read (a Drizzle `orderBy`, an `Effect.all` record) waits on the owner, outside this Shape.

**Rows** (unit · change · neighbour)

1. **The source, once** (196 files, +1392 −1392) · sorted by the recipe (**Commits**): object keys in code-point order, destructuring left as written, spreads keeping their place · neighbours: `cff206e641` (L3.4) and `ce09ef54d6` (L1.2), each a lint or format tool's output committed with its recipe and counts.
2. **`apps/rest-api/openapi.json`, `apps/web/shared/api.generated.ts`** · regenerated by `make api-snapshot` · `Makefile:88-90`.
3. **`kernel/config/app-env.ts:20`** · `/** floci's address and region, and credentials floci takes whatever they are. */` moves one line up, above `AWS_ACCESS_KEY_ID`, so it heads the four `AWS_*` keys again. Once sorted, those keys sit next to each other · neighbour: the group doc of the same struct as it stands, `kernel/config/app-env.ts:20-24`.
4. **`apps/queues/chat/reply-to-message.handler.ts:20-22`** · `// The Run holds this failure and the assistant's now, so the handling ends.` was written over `RunStartedError` and `LlmError`, which both log `'reply failed'`. The sort puts `LlmError` first, so the comment leaves its line. It goes above `Effect.catchTags({`, reworded to name its two keys:
   ```ts
       // On an LlmError or a RunStartedError the Run holds the failure and the assistant's now, so
       // the handling ends.
       Effect.catchTags({
   ```
   Neighbour: the note on a later stage of the same pipe, `apps/queues/chat/reply-to-message.handler.ts:25-29` (`/* An interrupt skips … */` above `Effect.onErrorIf`).
5. **`runtime/templates/aurora-database.template.ts:126`** · `// Postgres 18 needs its parameter group's family named, or floci starts its default 16.` moves unchanged from above `engineVersion` to above `parameterGroup`, because `instance` now separates `parameterGroup` from `engineVersion` · neighbour: `:129`, a one-line note over the key it explains (`dataApi`).
6. **`bunfig.toml`** · gets `"sort-keys" = "error"` between `"no-unreachable"` and `"sort-vars"` (`bunfig.toml:43-44`). The override goes between `[lint.rules]` and `[fmt]` (`bunfig.toml:46-48`), in the form `bun fmt --check` accepts:
   ```toml
   [[lint.overrides]]
   files = ["kernel/data/**/*.table.ts"]
   rules = { "sort-keys" = "off" }
   ```
   Without `sort-keys`, a new key lands in any order, against the Intent's "kept sorted". Without the override, `bun lint` refuses the six tables with 28 findings (`chat` 2, `message` 4, `run` 10, `llm-price` 4, `llm-usage` 7, `user` 1). A table's key order is its column order. Neighbours: `bunfig.toml:44` (`"sort-vars" = "error"`, a native rule on its default options) and `bunfig.toml:81` (`[[fmt.overrides]]`).
7. **`Makefile:161`** · the help gets the author's key order:
   ```make
   fmt: ## Format with bun fmt, apply bun lint's fixes and suggestions, then format again; object keys are placed by hand, as sort-keys has no fix
   ```
   Without it, a reader expects `make fmt` to sort keys. Seen: on a planted `{ total: 1, id: 2 }`, `make fmt` left the file as written and exited 2. Neighbour: `Makefile:158` (`lint: ## …`).

Not reached:
- `.claude/CLAUDE.md`: its line on the checks that refuse code (`:46-50`) already names `bun lint` by the `[lint]` of `bunfig.toml`.
- `docs/knowledge/roadmap.md` entry 38 (its open question on the sorting rules): the section is cut at the lab's close, as the lab skill's `close` move says.
- `docs/knowledge/tooling.md` and `architecture.md`: no line in them becomes false.
- The comments at `e2e.test-setup.ts:78`, `chat-assistant.llm.ts:104` and `apps/web/vite.config.ts:67`: decided by `Assumed:` line 4.

**Commits:** two, each green under `make check`, each by the `implementer`. Each id follows **Rounds**. At HEAD they are L5.4 and L5.5 as L5.2 is this Shape and L5.3 the owner's answer.

1. `:rotating_light: chore(bun-lint): L5.4 Sort object keys by code point`, holding rows 1–5. The recipe, run from the tree's root on a clean tree:
   ```sh
   BASE=$(git rev-parse HEAD); TREE=$PWD
   D=$(mktemp -d); mkdir "$D/tree"; git archive "$BASE" | tar -x -C "$D/tree"
   cd "$D/tree" && git init -q && git add -A && git -c user.name=probe -c user.email=probe@localhost commit -qm base
   bun install --frozen-lockfile
   bun add -d --catalog=tools eslint-plugin-perfectionist@5.14.0   # 82 packages; the copy's package.json and bun.lock only
   ```
   Then three insertions in the copy's `bunfig.toml` only, verbatim from the probe's `e0ceb77c`:
   - after `maxWarnings = 0` in `[lint]`:
     ```toml
     plugins = ["eslint-plugin-perfectionist"]
     ```
   - after `"no-unreachable" = "error"` in `[lint.rules]`:
     ```toml
     "perfectionist/sort-objects" = [
       "error",
       { useConfigurationIf = { objectType = "destructured" }, type = "unsorted" },
       { type = "custom", alphabet = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~", ignoreCase = false, specialCharacters = "keep" },
     ]
     "sort-keys" = "error"
     ```
   - before `[fmt]`:
     ```toml
     [[lint.overrides]]
     files = ["kernel/data/**/*.table.ts"]
     rules = { "sort-keys" = "off", "perfectionist/sort-objects" = "off" }
     ```

   Then:
   ```sh
   bun lint --fix      # "Fixed 871 problems in 196 files", then "No problems in 361 files"
   bun fmt             # "Formatted 0 files, 397 unchanged"
   git diff --binary -- . ':!bunfig.toml' ':!package.json' ':!bun.lock' > "$D/reorder.patch"   # 196 files, +1392 −1392
   cd "$TREE" && git apply "$D/reorder.patch"
   make api-snapshot   # openapi.json +89 −89, api.generated.ts +10 −10
   ```
   After that come the three hand edits (rows 3–5), then `make check`, then removing `$D`. Seen in the copy:
   - before the fix, `bun lint -f json` gave `perfectionist/sort-objects` 1,224 findings and `sort-keys` 1,221, each in 196 files;
   - after the fix and the snapshot: `effect-tsgo -b` exit 0, unit tests 526 of 526, `make api-client-check` and `make migration-check` exit 0, and `bun lint` and `bun fmt --check` clean.

   The body says:
   - the reading order: `application/core/chat/domain/chat/chat.model.ts` (one reordered model), then `apps/rest-api/openapi.json`, then the three hand-edited files, then the rest by path;
   - the recipe and its counts;
   - the rerun check, run once the commit exists: the recipe through `make api-snapshot` on `HEAD~1`, its `git diff` against `HEAD`, and that output (expected: the three hand-edited comments alone);
   - the token check below and its output;
   - a `Decision:` for each of: the plugin used once; nothing but the tables excluded; the size past the step limit;
   - the visible changes listed in Decisions 5.

   The token check:
   ```sh
   git diff --name-only HEAD~1 HEAD | while read -r f; do cmp -s <(git show "HEAD~1:$f" | tr -s ' \n\t,' '\n' | sort) <(git show "HEAD:$f" | tr -s ' \n\t,' '\n' | sort) || echo "$f"; done   # prints reply-to-message.handler.ts alone
   ```
2. `:wrench: chore(bun-lint): L5.5 Keep object keys sorted with sort-keys`, holding rows 6–7. The body quotes the probes that `check-change-seen-failing` asks for:
   - **Planted files:** `packages/probe/probe.ts` (`{ total: 1, id: 2, Zone: 3 }`) and `kernel/data/probe/probe.table.ts` (`{ total: 1, id: 2 }` and `a == b`), then `bun lint packages/probe kernel/data/probe -f unix`:
     - **With both lines:** exit 1. In `probe.ts`, two findings: `Expected object keys to be in ascending order. 'id' should be before 'total'.` and `'Zone' should be before 'id'. [Error/sort-keys]`. In the table file, `eqeqeq` alone.
     - **Without `"sort-keys"`:** `eqeqeq` alone.
     - **Without the override:** the table file's `sort-keys` too.
     - **`bun lint --staged`**, with both plants staged: only `probe.ts`'s `sort-keys`, so the hook honours the override (seen by the review).
   - **The override changes one setting and nothing else on the table files:**
     ```sh
     diff <(bun lint --print-config kernel/data/chat/chat.table.ts) <(bun lint --print-config kernel/data/data-where.ts)
     # 462c462
     # <       0
     # ---
     # >       2
     ```
     Line 462 is `sort-keys`'s severity. Every other rule's severity and options, `eqeqeq`'s `{"null": "ignore"}` among them, are the same on a table file as on its sibling. Seen in the copy with the final `bunfig.toml`.
   - The plants are removed by name.

**Examples:**

- **Given** a `.ts` outside `kernel/data/**/*.table.ts` with `{ total: 1, id: 2 }`, **when** `bun lint` runs (the seam: `make lint`, and `bun lint --staged` in the hook), **then** it exits 1 with `'id' should be before 'total'. [Error/sort-keys]`.
- **Given** a `kernel/data/**/*.table.ts` with unsorted keys and `a == b`, **when** `bun lint` runs (the seam: the `[[lint.overrides]]` of `bunfig.toml`), **then** `sort-keys` reports nothing and `eqeqeq` still refuses the line.
- **Given** an unsorted object, **when** `make fmt` runs (the seam: the `fmt` recipe), **then** the keys stay as written and `make fmt` exits non-zero on `sort-keys`, as its help says.
- **Given** the reordered schemas, **when** `make api-snapshot` and then the unit suite run (the seam: `apps/rest-api/__tests__/openapi.test.ts`), **then** the snapshot test passes and `make api-client-check` exits 0.

**Visible check:**
```sh
bun lint                                                        # ✓ No problems in 361 files
git grep -n perfectionist -- package.json bun.lock bunfig.toml  # nothing, at each of the two commits
git diff <L5.4's parent> HEAD -- package.json bun.lock          # empty
make check                                                      # exit 0, the e2e run included
```

**Assumed:**

1. `[N:ai] Assumed:` **Where the one-off fix runs.**
   - (a) In a copy made by `git archive`, with its patch applied to the tree by `git apply`. The tree's `package.json`, `bun.lock`, `bunfig.toml` and `node_modules` never hold the plugin.
   - (b) In the tree: `bun add`, the lines, the fix, then `git restore package.json bun.lock bunfig.toml` (the implementer's own edits) and `bun install --frozen-lockfile`. Seen:
     - `bun remove eslint-plugin-perfectionist` leaves the plugin's catalog entry in `package.json` and `bun.lock` (+1 line each);
     - the restore brings back both files' shasums (`e2d2936f…`, `917d7529…`);
     - `node_modules/.bun` keeps 12 `eslint` and `@typescript-eslint` entries, which are untracked.

   Pick (a). No rule is departed from.
2. `[N:ai] Assumed:` **Where the three hand edits land.**
   - (a) In L5.4, with the tool's output. The commit is whole, and the recipe's diff against it shows exactly those edits.
   - (b) In a commit of their own after it. L5.4 would then deliver comments separated from their keys, against "whole" in `one-change-per-commit`.

   Pick (a).
3. `[N:ai] Assumed:` **The reply handler's comment (row 4).**
   - (a) Above `catchTags`, naming `LlmError` and `RunStartedError`.
   - (b) The comment on each of the two keys.
   - (c) Read as covering `RunStartedError` alone, and left as it is.

   Pick (a), on the verifier's reading that it covered both `'reply failed'` lines.
4. `[N:ai] Assumed:` **Three comments the sort moves away from a key stay as they are**, because each still reads true where it ends:
   - `runtime/__tests__/testing/e2e/e2e.test-setup.ts:78` (`// Its providers target floci; no Command.Dev needs the sidecar.`) now heads `dev`, `providers` and `sidecar`, the three keys it speaks of.
   - `application/core/chat/adapters/chat-assistant.llm.ts:104` (`// The reply's model, as what a cut leaves out …`) sits over the `const summaryModel` statement, not over a key. `model: models.replyModel` is now its second key.
   - `apps/web/vite.config.ts:67` (`// floci routes a Function URL by its host, so the request carries the target's.`) sits over `changeOrigin`, the key it explains. `target` is now the object's last key.

   The other option: rewrite them. Pick: leave them.
5. `[N:ai] Assumed:` **The Aurora comment (row 5)** moves unchanged over `parameterGroup`, rather than staying over `engineVersion` reworded. Naming `engineVersion` in it would take the line past 100 columns.
6. `[N:ai] Assumed:` **No `.claude/CLAUDE.md` clause on overrides.** Fit sketched a clause ("a `[[lint.overrides]]` … replaces, not merges, a rule's options there"), which L2's Shape left "for the step that adds the first override". It is not written. The other option: a clause at `.claude/CLAUDE.md:46-50`. That needs a 121st line in a file at its limit of 120, so another fact would have to move out. Why no clause:
   - It states a tool's behaviour, which by `line-sits-in-its-layer` belongs in an idiom, not a `CLAUDE.md`.
   - `check-change-seen-failing` already holds the hazard: it asks a probe for "every ban another configuration holds over the same files". L5.5's `--print-config` diff is that probe.
   - Seen: an override that sets only a severity (`"eqeqeq" = "error"`) keeps the base options (`[2, "always", {"null": "ignore"}]`); one that gives options replaces them (`["error", "smart"]` → `[2, "smart"]`).
7. `[N:ai] Assumed:` **No `sort-keys` row in `tooling.md` › Troubleshooting.** The help line was asked for, and the rule's message names the fix. The other option: a row. No rule decides this; it is taste.
8. `[N:ai] Assumed:` **L5.4's gitmoji and type: `:rotating_light: chore`** (lint), as L3.4 has. Not `:recycle: refactor`: it says "no behaviour change", which is false here (Decisions 5).

**Not checked:**
- The e2e suite (127 cases at L4) and the whole `make check`: they start containers.
- `make link-check`, `make doc-lint` and `make sh-lint` on the copy.
- A deploy to an existing stage.
- `bunfig.toml` with a `#` comment.
- The SQL text of a multi-key filter before and after the sort.

**Unverified:**
- That the e2e run passes. Read, not run: no assertion reads key order, SQL text or a schema error's text.
- That a deploy rewrites the Aurora secret with the same values and updates no other resource. Read from `Secret.ts:420-457` and `Diff.ts:250-256`, not run.
- That Postgres's `jsonb` stores keys in its own order whatever the order written. From PostgreSQL's docs, not run; decoding is by key either way.
- That `s3.client.ts:263` surfaces a different failure when both effects fail. The probe read this from Effect's source; not run.
- That a multi-key filter's predicates come out in the new key order. Read from `relations.ts:2135`, not run.
- That the recipe rerun through `make api-snapshot` differs from L5.4 only in the three comments. The commit does not exist yet.

Paths:
- the copy: `/private/tmp/claude-501/s/296360861757/scratchpad/l5-shaper/tree`
- its patch: `/private/tmp/claude-501/s/296360861757/scratchpad/l5-shaper/reorder.patch`
- the final `bunfig.toml`: `/private/tmp/claude-501/s/296360861757/scratchpad/l5-shaper/bunfig.final.toml`
- the `--print-config` outputs: `/private/tmp/claude-501/s/296360861757/scratchpad/l5-shaper/pc-table.txt` and `pc-where.txt` in the same folder
- the scanner for comments moved off their keys: `/private/tmp/claude-501/s/296360861757/scratchpad/l5-shaper/groups.py`

The real tree and the probe's copies were not changed.

### Notes

- `[N:ai]` The Shape's review, Rules and Design, ten findings. Fixed in the Shape by the `shaper`: the override's proof is a `--print-config` diff of a table file against its sibling, not a count of rules; the recipe ends with `make api-snapshot`, and the rerun claim is a prediction until the commit exists; a quoted `git grep` needed `-E`; a pick cited a rule that does not bind it; the reading order opens with a model; the schema counts; two rows added to the table of visible changes (the SQL text and parameter order of a multi-key filter, read from `repos/drizzle/drizzle-orm/src/relations.ts:2135`; a tagged error's JSON and the stack's outputs); two more comments the sort moves, named in `Assumed:` 4. The Rules pass tags `Assumed:` 1, 2, 6 and 8 `decided`, 3, 4, 5 and 7 `open`, none `pull` or `against intent`.
- `[N:ai]` Decided by the owner, (1): the clause lands in L5.5 (Knowledge, 2026-12-19). **`sort-keys` pushes a record whose key order is read into the wrong order.** With the rule on, the only order lint accepts is by code point. Four kinds of record read their order: a Drizzle `orderBy` priority, an `Effect.all` record (it runs in key order), `Config.all` (it names the first missing setting), a relational `where` (its keys set the predicate order). None breaks today: `EntityOrder` (`kernel/data/data-entity-order.ts:3,5`) is `{ createdAt, id }`, already sorted. A later `{ updatedAt: 'desc', id: 'desc' }` would be sorted to `{ id, updatedAt }` and order rows by `id` first, a wrong answer no check catches (claimed, not run). Seen in the shaper's copy: `// eslint-disable-next-line sort-keys -- <reason>` silences the finding, a bare disable is refused by `unicorn/no-abusive-eslint-disable`, and the tree holds no disable line yet. (1) A rule clause, in L5.5: a record whose key order is read takes the form that states the order, a tuple or an array, where the API has one (`orderBy: (t, { desc }) => [desc(t.updatedAt), desc(t.id)]`, `Effect.all([head, blob])`), else a named disable with what reads the order; about six lines of a rule file, its home by `line-sits-in-its-layer`. (2) No clause: each author picks. Recommended: (1); the owner, on order in records: "we should use another struct". **Add the clause in L5.5?**
- `[N:ai]` After L5.5, by the session's own run: `make check` exit 0 (526 unit, 127 e2e); `git diff 7bd0b35c0a HEAD -- package.json bun.lock` empty; `git grep -n perfectionist -- package.json bun.lock bunfig.toml` nothing. The implementer's `Assumed:` lines: the clause is a rule of its own, `read-key-order-is-stated`, in `typescript/typescript.md`, not `principles/records.md`, where "record" means a stored record; the named disable sits over each key the lint reports, as a disable above a multi-line object's first line is reported unused (its probe).
- `[N:ai] Reviewed to L5.5`
- `[N:ai]` The review of L5.4 and L5.5, Intent, Hunt and Rules, each report checked by a second agent: four findings, all confirmed. The Hunt pass also parsed every changed `.ts` file before and after: no key crossed a spread in 197 files, and of 882 reordered runs of keys none holds a duplicate key or a getter. The Rules pass's second finding is a rule finding and is fixed in the `REVIEW` round: `read-key-order-is-stated` says `sort-keys` accepts code-point order, and Bun 1.5.0 compares UTF-16 code units (shown: `{ "｡": 1, "😀": 2 }`, in code-point order, is refused; the reverse passes); L5.5's `Decision:` states the same.
- `[N:ai]` Decided by the owner, (1), as the code stays (Knowledge, 2026-12-19); L5.7 narrows the rule. **The new rule binds more than was meant, and the tree breaks it.** `read-key-order-is-stated` (strict) asks the tuple form of every object a library reads in key order where the API has one, and exempts none whose order is already the one the code needs or changes no result. Four places are such objects: `packages/aws/s3/s3.client.ts:263` (`Effect.all({ blob, head })`), `kernel/config/app-env.ts:62-63` (`Config.all`), `application/supporting/usage/services/facade/user-llm-usage-meter.service.ts:39` (`Effect.all({ model, outcome })`), `kernel/data/data-entity-order.ts:3,5` (`EntityOrder`, an `orderBy`). The next review would raise each as a strict break (the Intent and the Rules pass, each confirmed). (1) An Applicability on the rule: it binds an object whose keys, in the order the code needs, the lint reports; one already in the lint's order, and one whose read order changes no result the code relies on, is outside. No code changes; an `EntityOrder` that gains a key out of order meets the rule then. (2) The four places take the tuple form now: `EntityOrder` is a kernel type its readers pass to `orderBy`, so its form and each reader change. Recommended: (1). **Narrow the rule?**
- `[N:ai]` Decided by the owner, (1): accepted (Knowledge, 2026-12-19). **One more place where the sort changes the first failure named.** `application/supporting/usage/adapters/llm-price-page.client.ts:18`, `priceColumns`, stood in the page's column order (1, 2, 4, 5) and is read by `Effect.all(Record.map(priceColumns, …))` at `:78`, which the search for `Effect.all({` does not find. With several unreadable cells in a model's row, `LlmPricePage.decode` now dies naming the cache-read cell, where it named the input cell (the Hunt pass, shown by a run on both versions; confirmed). The prices read are the same. (1) Accept it with the kind the owner accepted (the first field a failure names). (2) Put the record back in column order under a named disable on each key the lint reports. Recommended: (1). **Accept it?**
- `[N:ai]` L5.7, the review's fixes, one commit of the rule file alone: the rule binds only an object whose needed order the lint reports, and says UTF-16 code-unit order; its second example is `Effect.all({ reserve, charge })`, effects whose order a result relies on (the implementer's `Assumed:`); `Config.all` left its Subject. After it, `make check` exit 0 by the session's own run (526 unit, 127 e2e).

### Output

## Knowledge

- `[D]` 2026-12-19, the size: minimal. The owner, shown the three sizes: "Other seems like ok".
  Type-aware rules, `--fix-suggestions`, `vitest/no-focused-tests` and `make fmt`'s help
  stay in `Later`.
- `[D]` 2026-12-19, the web's guard: the `import/no-restricted-paths` zone from `./apps/web`
  to `./packages` except `./ui`. The owner: "2. Граница apps/web. OK". It departs, for the
  web alone, from the decision of 2026-12-15 that folders are held by rules and review.
- `[D]` 2026-12-19, the hook: `bun lint --staged`, `bun fmt --staged --check`, then
  `make typecheck`. The owner: "3. Порядок в хуке. OK".
- `[D]` 2026-12-19, the key reorder: no comparing script; `sort-keys` is the last step, a PR of
  its own. The owner: "4. Проверка перестановки ключей. Just apply as separate PR after
  others." Read by the session as a step's PR into the lab's branch, which the owner was told.
- `[D]` 2026-12-19, `Effect.all` over a record at `packages/aws/s3/s3.client.ts:264` is
  left as it is when its keys are sorted. The owner: "Don't think this is issue".
- `[D]` 2026-12-19, sorting: no `eslint-plugin-perfectionist`; native `sort-keys` (the tables
  excluded), `@typescript-eslint/sort-type-constituents`, `sort-vars` and
  `[fmt] sortPackageJson` on; the import groups by `[fmt.sortImports]`; the two GritQL plugins
  not ported. The owner's words are quoted in the Intent.
- `[D]` 2026-12-19, type-aware rules: a step of this lab, after the others. The owner: "Lets
  apply all, track it and will see, something we will fix(with Effect primitives), soemthing
  disable". It strikes Fit's `Assumed:` line that kept them out of the gate; each rule's end
  (fixed or off, with its reason) is put to the owner in that step.
- `[D]` 2026-12-19, `make fmt` runs `bun lint --fix --fix-suggestions`: an import nothing but a
  JSDoc `{@link}` reads is deleted. The owner: "if impornt not used we should delete it", and
  asked "Включаю `--fix-suggestions` в `make fmt`?", "1. yes". L2 holds it.
- `[D]` 2026-12-19, `.claude/CLAUDE.md`'s line of the checks that refuse code does not name
  `bun fmt --check`; `check-change-seen-failing` stays as it is. The owner, asked "Убираю
  `bun fmt --check` из `.claude/CLAUDE.md:46`?": "1. ok".
- `[D]` 2026-12-19, no `--no-script` on the `bun fmt` calls: a `fmt` script in the root
  `package.json`, which Bun 1.5.0 would run in place of the formatter (the Hunt pass of L1.2's
  review, shown in a scratch repo), is not guarded against, and its `Later` line is dropped. The
  owner: "\"fmt\": \"make fmt\" don't care, this should not happen".
- `[D]` 2026-12-19, the doc paragraphs the deletion of Biome's files breaks (`tooling.md:18-29`,
  `architecture.md:627-638`, `:652-656`) are written once, in L2's second commit, not stubbed
  there and rewritten in L4. The owner: "1 a".
- `[D]` 2026-12-19, `make fmt` runs `bun fmt`, then `bun lint --fix --fix-suggestions`, then
  `bun fmt`, the lint's status kept. The owner, asked "Ставлю формат первым?": "2 ok".
- `[D]` 2026-12-19, five `Later` lines are taken, the owner quoting them: "OK too". L2: `make lint`
  runs both tools and keeps the first failure's status, `bun lint -f github` in CI,
  `vitest/no-focused-tests`. L3: `caseSensitive = true` for `sort-type-constituents`. L4: Known
  gaps folded into the `apps/web` paragraph, and steps 3 and 4 of adding a module made one. L5:
  `make fmt`'s help saying key order is the author's.
- `[D]` 2026-12-19, L2's review: `== null` stays allowed (`eqeqeq` with `null = "ignore"`),
  `unicorn/no-abusive-eslint-disable` is on, and `check` and CI run `api-client-check` before
  `lint`. The owner, asked the three with their recommendations: "ok".
- `[D]` 2026-12-19, of the open `Later` lines the owner leaves the pick to the session: "Pick
  what is important and fix, what is not skip". Taken into L2: the relative-path ban's
  `import()`, type and `vi.mock` forms, a class imported only as a type, the web's stale links.
- `[N:ai]` L2's `Assumed:` lines, unstruck at its close: `allowInterfaces = "with-single-extends"`
  for `runtime/common/app-env.ts`; `[lint]` ignores `repos/**` and `api.generated.ts` alone; the
  api folders' ring is a bullet of `apps/CLAUDE.md`; `services/` take no `kernel/config`, with no
  exception for the replier and the context builder (stricter than Biome), and `kernel/llm/model`
  is admitted for every service (looser than Biome for the messager and the title generator);
  `consistent-type-imports` with `disallowTypeAnnotations = false`.
- `[D]` 2026-12-19, a comment on a union or an intersection sits above its declaration; `make fmt`
  keeps `--fix-suggestions` for every rule, though its sort deletes a comment between members. The
  owner, offered the rule taken out of the suggestions, or multi-line comments: "No, put comments
  undre type declaration." L3.6 writes it into `comment-says-why`.
- `[D]` 2026-12-19, intersections stay sorted (`checkIntersections` at its default), and a
  function's overloads are written as call signatures of one object type, never an intersection
  of function types. The owner, asked A (`checkIntersections = false`) or B: "B". L3.7 writes
  the rule `overloads-are-call-signatures`. Accepted with it: an intersection of aliases is
  reordered by name and no lint reports it, so the rule and review hold that case.
- `[D]` 2026-12-19, L4 takes the `Later` line on `tooling.md`'s troubleshooting row of a relative
  path: the row quotes `no-restricted-syntax`'s message beside the declaration ban's (the Shape's
  `Assumed:` (g)). The owner, asked "Закрываю в L4?": "ok".
- `[D]` 2026-12-19, the key reorder is made by a tool used once: `eslint-plugin-perfectionist`'s
  `perfectionist/sort-objects`, loaded by `bun lint`, sorts the keys and is then removed; native
  `sort-keys`, which has no fix in Bun 1.5.0, stays on, and a new key is placed by hand. The
  plugin's other rules are not run. The owner: "Lets install run perfectionsit with all sorts in
  order to skip manuall work, and then remove it", then, shown the probe and asked one-off (A) or
  for good (B): "A". It narrows the decision above against the plugin: no dependency lands.
- `[D]` 2026-12-19, nothing is left out of the sort but the tables: the Aurora master-user secret
  (`runtime/templates/aurora-database.template.ts:31`) and the schemas are sorted like the rest,
  though the secret's JSON text, the key order of encoded API responses and queue messages, and
  the field a decode error or `Config.all` names first then change. The owner, asked whether to
  exclude the secret alone: "Sort."
- `[A:ai]` 2026-12-19, the probe of the reorder (a `researcher` on a copy, each of its 18 claims
  rerun by a second agent): the plugin at 5.14.0 with a code-point alphabet fixed all 1,221
  native findings in 196 files, +1392 −1392, native `sort-keys` then 0 and a second run changing
  nothing; `effect-tsgo -b` exit 0; the OpenAPI snapshot test fails until `make api-snapshot`
  (`openapi.json` +89 −89), then 526 unit tests pass; the e2e run was not run. `Config.all` at
  `kernel/config/app-env.ts:62`: the values are equal, the setting named first in a failure
  changes (`AWS_ENDPOINT_URL` → `AWS_ACCESS_KEY_ID`), which answers its `Later` line. A comment
  over a group of keys ends over another key in at least three places.
- `[D]` 2026-12-19, a record whose key order is read is written in a form that states the order,
  a tuple or an array, where the API has one, else under a named
  `// eslint-disable-next-line sort-keys -- <what reads the order>`; a rule clause says so, written
  with `sort-keys` in L5.5. The owner, on order in records: "as I know for sorted keys we should
  use another struct", and asked "Добавляю?": "ok".
- `[D]` 2026-12-19, the records the sort reordered or left that a library reads in key order stay
  as they are after the format (`s3.client.ts:263`, `app-env.ts:62-63`,
  `user-llm-usage-meter.service.ts:39`, `data-entity-order.ts:3,5`, and `priceColumns` at
  `llm-price-page.client.ts:18`, where the first unreadable cell a failure names changed); the
  rule `read-key-order-is-stated` is narrowed to an object whose needed order the lint reports.
  The owner, asked to narrow the rule or rewrite the places, and to accept `priceColumns`: "I
  don't see any issue, leave it sorted as it is after format".
- `[N:ai]` L1's `Assumed:` lines, unstruck at its close: in `make lint`, `bun fmt --check` runs
  after Biome; `biome.base.json` keeps its dead `formatter` options until L2 deletes the file;
  `tooling.md` says `bun fmt` ignores `**/*.md` and quotes `bun fmt --check`'s plural message.
- `[N:ai]` Two `Assumed:` lines Fit tags open stand unstruck: `allowInterfaces` for `app-env.ts:33`, roadmap `Later` 1164 left.
- `[N:ai]` L3's `Assumed:` lines, unstruck at its close: the two places plain `--fix` leaves are
  sorted by `make fmt`, not by hand; `RunWhere`'s doc keeps its order of clauses;
  `overloads-are-call-signatures` is strict; the comment rule's example is `OrderStatus`. The
  Rules pass over L3.6 and L3.7 noted, as no break, that neither example's wrong side is one the
  fix would reorder: each shows the forbidden form.
- `[N:ai]` L4's `Assumed:` lines, unstruck at its close: the roadmap's `Later` item on the Effect
  plugin is dropped; `roadmap.md:94` says "the web's lint zone"; of Known gaps the web's type
  import alone stays; `roadmap.md:936` names the native form of the ban; the implementer wrapped
  the Shape's sentences at 100 columns without rewording. Not seen: the rendered `principles.svg`;
  the cells on `use-cases` are inferred from the manifests, as the folder does not exist.

## Later

- `make fmt` still rewrites `x == undefined` and `x == void 0` to `===`, as `eqeqeq` ignores `null` alone (the Hunt pass of L2.9's review, shown); written `== null`, both values match; `bunfig.toml`, `Makefile`, the `fmt` recipe.
- The fix of `consistent-type-imports` turns an import used only as a type into `import type`, which under `verbatimModuleSyntax` no longer loads the module at run time; a module imported for its side effect and named only in a type would lose it: claimed, not run; the tree has 0 findings; `bunfig.toml`.
