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
| L4 | The docs true again: `tooling.md`, Boundary guards and Known gaps, the "Refused by" column, `glossary.md`, `aws.md`, `database.md`, the roadmap's `Later` lines, `build.py` and its two SVGs · visible: `make doc-lint` and `make link-check` green, `git grep -ni biome -- ':!repos' ':!docs/tickets' ':!docs/research'` lists roadmap entry 38 alone | minimal | build | in progress |
| L5 | `sort-keys`, a PR of its own after the others: the reorder of its places alone, with `make api-snapshot`; then `"sort-keys" = "error"` and the tables' override · visible: `bun lint` exits 0, `make check` green, the e2e run included | minimal | build | planned |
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

### Shape

Redrawn by the `shaper` on HEAD `674217d30f`, after L2 and L3 landed. Every `path:line` below was read at that HEAD. The probes ran in a scratch copy of HEAD (`git archive`, then `bun install --frozen-lockfile`, Bun 1.5.0).
- Lint messages are quoted as `bun lint -f unix` printed them for planted files, with the rule in the bracket.
- Each TS2307 claim comes from a `make typecheck` command run on planted files (`"$(bunx effect-tsgo get-exe-path)" -b`, written `effect-tsgo -b` below). One run reported 23 errors, every one of them from a plant.

Already there (L1 and L2 wrote these, and they are true):
- `tooling.md:18-25` (the config paragraph), `:42-43` (`make lint` and `make fmt` call `bun lint` and `bun fmt`) and the hook row at `:663`.
- The CI paragraph at `tooling.md:668-675`.
- The troubleshooting rows `tooling.md:683-687`: three `bun lint` rows, a `bun fmt` row and the hook row.
- `architecture.md:315-316` (`[fmt.sortImports]`).
- Steps 3 and 4 of adding a module at `architecture.md:627-630`. Their text is true; only their merge is this step's.
- The Boundary guards rows `architecture.md:648-651`. Seen in the copy:
  - `import/no-cycle` refused a cycle of three files through `@app-template/application/chat`, the module's own entry.
  - The zone refused `export *`, `export … from` and `import()` of `packages/aws/queue`, `db` and `config`.
- Nothing under `.claude/` names `biome` or `grit`.

Searched:
- `git grep -niE 'biome|grit' -- ':!repos' ':!docs/tickets' ':!docs/research'` (46 lines at HEAD).
- `git grep -nEi 'plugin|override|guard|refuse|ban|lint'` over `docs/knowledge/` and `README.md`.
- `git grep -n -i -E 'override|plugin|grit' -- docs/knowledge README.md .misc/readme/build.py '*CLAUDE.md'`. Past the rows below, it finds only lines that are not Biome's: the Effect language service's overrides, Claude Code's and Vite's plugins, and `sslmode`.

Decisions:
1. Rules departed from or changed: none. The step edits docs and the script that draws the README images. It adds no behaviour, so `behaviour-only-as-asked` has nothing to weigh, and it adds no unit.
   - The rules that load on its files (`make review-rules`) are `always/*`, `principles/comments.md` and `workflow/*`.
   - No `CLAUDE.md` sits above `docs/knowledge/` or `.misc/readme/`.
   - `one-home-per-requirement` holds for the doc lines that touch a requirement: where `apps/CLAUDE.md`, `packages/CLAUDE.md` or `application/CLAUDE.md` is the home, the doc links to it and does not restate it (rows `database.md:21` and `tooling.md:530-534`).
2. First of its kind: none. Data model: none. Cases of a kind never deferred: none.
3. The owner's decisions, settled:
   - `README.md:146-153`: "3 ok" to option (2). The sentence and the alt text are rewritten to what holds: the linker, `tsc -b` and `bun lint` refuse some imports, and review refuses the rest.
   - "OK too": Known gaps folds into the `apps/web` paragraph above it, and steps 3 and 4 of adding a module become one. No link outside `docs/tickets/` names `#known-gaps`: `git grep -n -i 'known-gaps'` found it nowhere else.
   - `Assumed:` lines (a), (b), (c) and (f) stand as picked, and (d) stands.
4. `docs/knowledge/roadmap.md` entry 38 (`:501-567`) and `docs/research/` are left unchanged.
5. `Assumed:` lines: 6, below. The owner settled (a), (b), (c) and (f). L2 built (d). (g) is new.

**Rows** (unit · change · neighbour)

- `docs/knowledge/architecture.md:87-102`, the "Refused by" column. Each cell names what refuses the row's ✗ now. The ✓ and ✗ cells stay. Neighbour: `architecture.md:105`.
  - `:87` (domain), `:88` (services), `:90` (`domain/index.ts`), `:91` (`index.ts`) and `:92` (`use-cases`): "review". The override globs and the role-service paths go. Seen: a domain file importing `@app-template/kernel/data` and a service importing `@app-template/kernel/config` both passed `effect-tsgo -b` and `bun lint`.
  - `:89` (`queues/`, `adapters/`): "`import/no-cycle` on a cycle, else review".
  - `:93` (`kernel/data`): "TS2307, a module, `use-cases`; a part of the kernel: `import/no-cycle` on a cycle, else review". Seen: TS2307 on `@app-template/application/chat`; `@app-template/kernel/llm` passed both tools.
  - `:94` (rest of `kernel`): `noImportCycles` becomes `import/no-cycle`. Seen: TS2307 from `kernel/llm` on `@app-template/application/chat`.
  - `:95` (`packages/*`): "TS2307, any workspace; a package above it: `import/no-cycle` on a cycle, else review". Seen: TS2307 on `@app-template/kernel/config`; `packages/schema` importing `@app-template/packages/db` passed both tools.
  - `:96` (`apps/api`): "TS2307, another app but the two contracts, and `runtime`; review, the data". Seen: TS2307 on `@app-template/workers`, `@app-template/runtime` and `@app-template/web`.
  - `:97` (the API contract): "TS2307, any workspace but `application`, an app in its tests too; review, the rest of the ✗". This takes the form of the cells at `:99` and `:102`.
    - Seen: TS2307 on `@app-template/packages/db`, `drizzle-orm`, `@app-template/kernel/data` and `@app-template/api`, and in `__tests__/` on `@app-template/api` and `@app-template/queues`.
    - Seen: `@app-template/application/chat` and `@app-template/application/chat/queues` passed both tools.
  - `:98` (an api folder): "as `apps/api`; review, another folder's files, a root file, another module's entry or `/domain`, a subpath but `/domain`".
  - `:99` (`apps/queues`): "TS2307, a module's files, an app; review, the rest of the ✗". Seen: TS2307 on `@app-template/application/chat/services/chat/chat-store.service` and `@app-template/api`; `/chat/domain` passed.
  - `:100` (`apps/workers`): "TS2307, another app but `apps/queues`, and `runtime`; review, the data". Seen: TS2307 on `@app-template/api`, `@app-template/runtime` and `@app-template/rest-api`.
  - `:101` (`apps/web`): "`import/no-restricted-paths`, a package but `ui`; TS2307, any workspace but `packages`". Seen: TS2307 on `@app-template/kernel/config` and `@app-template/application/chat`. The zone's message is in the troubleshooting row at `tooling.md:683`.
  - `:102` (`runtime`, the static graph): "TS2307, an undeclared workspace and a subpath an entry's `exports` lack; review, the rest of the ✗". Seen: TS2307 on `@app-template/rest-api`, `@app-template/workers/workers.layer` and the chat-store subpath; `@app-template/workers/testing` passed.
- `architecture.md:117-118` · "which Biome holds" and "which the plugin holds" become one clause, "review holds both". It goes before the existing link to `module-publishes-a-small-surface` · `architecture.md:144-146`
- `architecture.md:150-155` · New text: "`/config` and `/data` are at the bottom, and `/data` imports no other part. `/llm` sits above them and imports `/config` through its entry. `bun lint`'s `import/no-cycle` refuses a cycle of parts; review alone refuses a part reaching another part's files, `kernel/data`'s source importing any part, or a part importing one beside it, a new part the `/llm` entry say". The link to `dependencies-point-one-way` stays · `architecture.md:147-149`
- `architecture.md:311-314` · "Each layer of a module keeps its name in the path (`#chat/services/…`)." stays, and its "so a layer's Biome override …" clause goes. Then: "Relative `./` and `../` paths are banned, by `bun lint`'s `no-restricted-imports` and `no-restricted-syntax`." The `#/` sentence stays · `architecture.md:315-316`
- `architecture.md:421-426` · New text: "the first use case creates `application/use-cases/<module>/` with its export and alias in `application/package.json` (`./use-cases`, `#use-cases/*`)." The override, the bans and the plugin's rule go. "When a flow becomes one …" stays · `architecture.md:620-622`
- `architecture.md:627-633`, adding a module · Steps 3 and 4 become one step 3, and steps 5 and 6 become 4 and 5. The new step 3 reads: "**No lint entry.** A new module adds no line to `bunfig.toml`: `tsc -b` and review hold its imports (Boundary guards), and review holds both entries (`module-publishes-a-small-surface`)". Both existing links stay · `architecture.md:631-632`
- `architecture.md:647`, the Boundary guards row of a relative path. Today the row says `no-restricted-imports` catches any relative path. In the copy it caught only `import`, `export … from` and `export * from`, while `no-restricted-syntax` caught ``import(`./b`)``, `import('./b').B`, `vi.mock('./b')`, `vi.doMock('./b')` and ``vi.importActual(`./b`)``. So:
  - Guard cell: "`bun lint` `no-restricted-imports` and `no-restricted-syntax`, in the `[lint.rules]` of `bunfig.toml`".
  - Catches cell: "a `./` or `../` path: in `import` and `export … from` (the first); in `import()`, a type's `import('…')`, `vi.mock` and its kin (the second)".
  - Neighbour: `architecture.md:649`.
- `architecture.md:653-656` · Before "Symptoms and fixes:", add: "Beside them, `make typecheck` refuses `Date.now`, `new Date`, `crypto.randomUUID`, `fetch` and `process.env` anywhere in `application/`, `apps/rest-api/` and `apps/queues/`." The sentence moves here from Known gaps, as (c) says, and takes the three folders of the override at `tsconfig.base.json:55`. Seen: TS377066, TS377068, TS377078, TS377061 and TS377076 on a planted domain file · `architecture.md:637-643`
- `architecture.md:658-692`, Known gaps folded into the `apps/web` paragraph (owner, "OK too") · The heading `### Known gaps`, its intro (`:664-665`) and items `:672-692` go. `:658-660` stays as it is and gains one sentence: "A type of server code named inside an expression in the web's code, `export type X = import('@app-template/packages/db').DbTransaction`, passes the web's zone, which does not see `import()` inside a type, and `tsc -b`, as the web declares `@app-template/packages` for `ui`: the type is erased, so nothing reaches the browser, but the client then depends on the shape of server code, and only review refuses it." Seen: the plant `apps/web/app/probe.ts` passed `bun lint` and `effect-tsgo -b` · `architecture.md:658-660`
- `docs/knowledge/database.md:21` · ", and a module's `data/` override." becomes ", and for a module's `data/`, application/CLAUDE.md (a link to `../../application/CLAUDE.md`)." The override went with Biome in L2, and `application/CLAUDE.md:15-18` holds what `data/` imports. Neighbour: the same sentence's link to `kernel/CLAUDE.md`, `database.md:21`.
- `docs/knowledge/tooling.md:530-534` · New text: "Code the browser imports is a package, a folder of `packages/`, never a workspace of its own, since the web declares no workspace of the app but `packages`. What such a package may hold is in packages/CLAUDE.md (a link to `../../packages/CLAUDE.md`), and what it adds to the web's lint zone and its build in apps/CLAUDE.md (a link to `../../apps/CLAUDE.md`); a new module, kernel part or other package adds nothing there (Boundary guards (a link to `architecture.md#boundary-guards`))." The paragraph restates neither home's requirement (`packages/CLAUDE.md:10-11`, `apps/CLAUDE.md:45-48`) · neighbour: `tooling.md:683`, which links `apps/CLAUDE.md` the same way.
- `tooling.md:571-573` · New text: "Each is a `composite` project that references what it imports; inside `kernel/`, `packages/` and `application/` one project holds every part, and review tells the parts apart". It links Boundary guards (`architecture.md#boundary-guards`) · `tooling.md:574-579`
- `tooling.md:684`, by (g). The fix cell stays.
  - Symptom cell: "`bun lint` `@typescript-eslint/no-restricted-imports`: `'<path>' import is restricted from being used by a pattern. … never a relative path`, or `no-restricted-syntax`: `import by the part's alias, #<part>/…, never a relative path`".
  - Cause cell: "a `./` or `../` path inside a workspace, in an import, an `import()`, a type's `import('…')` or `vi.mock`".
  - Neighbour: `tooling.md:683`.
- `docs/knowledge/glossary.md:458-459` · New text: "A check by configuration that refuses code: `exports`, the isolated linker, `tsc -b` and `bun lint` with the `[lint]` of `bunfig.toml`". The Boundary guards link stays · `glossary.md:460`
- `docs/knowledge/aws.md:301-302` · New text: "…(`WorkersApp.pollProcess`, `runtime/apps/workers.app.ts`): TS2307 refuses another app in the api but the contracts, and in `runtime` a subpath of the workers their `exports` lack, while review refuses their `/testing` there; the stack's static graph loads …". Seen: the api importing `@app-template/workers` and runtime importing `/workers.layer` gave TS2307; runtime importing `/testing` passed · `aws.md:303-306`
- `docs/knowledge/database.md:404-405` · New text: "`bun fmt` skips `kernel/data/migrations/` (an `ignorePatterns` entry of the `[fmt]` of `bunfig.toml`): the files are drizzle-kit's output, and …", the reason unchanged.
  - Seen: with the entry removed, `bun fmt --check kernel/data/migrations` printed "1 file needs formatting" for `snapshot.json`.
  - `[lint]` does not ignore the folder, which holds only `.sql` and `.json`.
  - Neighbour: `database.md:399-403`.
- `docs/knowledge/roadmap.md:94`, by (b) · "only the web's lint zone and its manifest hold the browser's imports", keeping the same line count · `roadmap.md:93`
- `roadmap.md:936-937`, by (f) · New text: "a ban on `AnthropicClient` outside `kernel/llm` by `no-restricted-imports`' `importNames` in the `[lint]` of `bunfig.toml` would refuse it". Seen: with `paths = [{ name = "@effect/ai-anthropic", importNames = ["AnthropicClient"] }]` and a `[[lint.overrides]]` for `kernel/llm/**`, a plant in `apps/workers` printed `'AnthropicClient' import from '@effect/ai-anthropic' is restricted.`, and `kernel/llm` passed · `roadmap.md:931-933`
- `roadmap.md:1028` · New text: "outside the module only review keeps `ChatStore` out of its entry, and TS2307 refuses its file (Hunt)". Seen: `apps/api` importing `…/chat/services/chat/chat-store.service` gave TS2307 · `roadmap.md:1024-1026`
- `roadmap.md:1141-1143` · The item about `biome-effect.grit` goes, by (a) · `roadmap.md:1144-1147`
- `roadmap.md:1163-1165` · New text: "…already exports (`module-publishes-a-small-surface`); it can go now, as the lint override over a module's services' tests that kept it went with `bun-lint` — `application/core/chat/__tests__/testing/chat.test-layer.ts:31` — open" · `roadmap.md:1166-1169`
- `README.md:147-149`, the alt text · New text: "…(kernel/data); beside them the four guards, three of bun lint and the isolated linker with tsc -b, that refuse some wrong imports, and review, which refuses the rest". The figure's three `bun lint` boxes hold four rules · `README.md:207-209`
- `README.md:152-153` · New text: "`kernel/data` is the one source of truth over the database and the bucket. The isolated linker, `tsc -b` and `bun lint` refuse some wrong imports before a review, and review refuses the rest. The rules a change most often breaks:" · `README.md:144`
- `.misc/readme/build.py:384` and `:390-391`.
  - The section comment `:384` becomes `# 3. Architecture: the three rings, imports point inward, a few guards and review refuse the rest`.
  - The caption becomes `"the data, kernel/data. The isolated linker with tsc -b and bun lint refuse some "` then `"imports that point the wrong way; review refuses the rest.")`.
  - The comment prints nothing into an SVG.
  - Neighbour: `build.py:632-634`.
- `build.py:429-431` · The rows become `("`bun lint` `no-restricted-imports`, `no-restricted-syntax`", "a relative path")`, `("`bun lint` `import/no-cycle`", "a cycle of imports")` and `("`bun lint` `import/no-restricted-paths`", "in `apps/web`, a package but `packages/ui`")` · `build.py:432`
- `build.py:641-642` · New text: "`bun lint`, the isolated linker and `tsc -b` refuse the boundaries they already hold before anyone reads the code; a new constraint is a rule a reviewer holds." The source cell becomes "`.claude/rules/`, `bunfig.toml`" · `build.py:645`
- `.misc/readme/architecture.svg`, `.misc/readme/principles.svg` · Printed by `python3 .misc/readme/build.py`, never edited by hand · the five other SVGs it prints

**Commits:** one, `:memo: docs(bun-lint): L4.6 Name bun lint in the docs`, holding every row above. Reading order:
1. `architecture.md`: the column, then the bullets at `:117` and `:150`, the import paths, use cases, adding a module, then Boundary guards and the web's paragraph.
2. `database.md:21`, `tooling.md`, `glossary.md`, `aws.md`, `database.md:404`, `roadmap.md`, `README.md`.
3. `build.py` and its two SVGs.

Its `Decision:` paragraphs carry (a), (c) and (g). In the copy, the `build.py` strings alone changed 14 lines in `build.py`, 32 in `architecture.svg` and 4 in `principles.svg`. The `:384` comment adds one line to `build.py` and none to an SVG.

**Examples:**
- Given the step's commit, when `git grep -ni biome -- ':!repos' ':!docs/tickets' ':!docs/research'` runs, then it lists 11 lines of `docs/knowledge/roadmap.md` and nothing else. All 11 sit inside entry 38 (`:503`, `:507`, `:521`, `:522`, `:524`, `:525`, `:532`, `:557`, `:563`, `:564`, `:566` at HEAD). Seam: `git grep`. The list is the HEAD output minus the rows above.
- Given `build.py`'s new strings, when `python3 .misc/readme/build.py` runs, then:
  - it exits 0;
  - only `architecture.svg` and `principles.svg` differ from HEAD's;
  - no SVG holds `biome` or `grit`;
  - a second run changes nothing.

  Seen in the copy: exit 0, the other five SVGs byte for byte as tracked, and the second run identical by `cmp`. The QuickLook render of `architecture.svg` showed four guard boxes, the first title wrapped to two lines. Seam: `build.py`'s layout checks, which exit when a label leaves its box, two texts overlap or a text leaves the image.
- Given two planted files:
  - `packages/probe/a.ts` with `import { b } from './b'`, `vi.mock('./b')` and `export type T = import('./b').B`;
  - `apps/web/app/probe.ts` with `export type X = import('@app-template/packages/db').DbTransaction`.

  When `bun lint -f unix` runs, then the first file gets one `@typescript-eslint/no-restricted-imports` error and two `no-restricted-syntax` errors, and the web file passes. The messages are the ones the troubleshooting row and Boundary guards quote. Seam: `bun lint` by the `[lint.rules]` of `bunfig.toml`.

**Visible check:** `make doc-lint && make link-check && git grep -ni biome -- ':!repos' ':!docs/tickets' ':!docs/research'`.
- `link-check` needs Docker.
- The grep lists exactly the 11 entry-38 lines of `docs/knowledge/roadmap.md` named in the first example, and no other file. Their numbers hold if the `:94` row keeps its line count.
- Then `python3 .misc/readme/build.py && git status --short .misc/readme`, which shows nothing after the commit.

**Assumed:**
- `[N:ai] Assumed:` (a) Roadmap `Later` `:1141-1143`, the effect plugin against `flow-reads-in-run-order`. (1) Drop it: L2 deleted the plugin and the No-gos forbid porting it, so the difference ends as a change of the code. (2) Keep it marked closed. Touches `roadmap.md`. Pick: (1), named in the commit's `Decision:`. Departs from no rule. Settled by the owner.
- `[N:ai] Assumed:` (b) `roadmap.md:94` names "the `apps/web/**` override", which is false after L2. (1) Say "the web's lint zone". (2) Leave it. Pick: (1). Departs from no rule. Settled by the owner.
- `[N:ai] Assumed:` (c) Known gaps. (1) Keep only the web's type import, folded into the `apps/web` paragraph, and move the `make typecheck` sentence after the Boundary guards table: the other five items describe forms that pass a guard that is gone. (2) Keep all six with "review" written in. Touches `architecture.md`. Pick: (1). Departs from no rule. Settled by the owner, the fold included.
- `[N:ai] Assumed:` (d) Troubleshooting. (1) Three `bun lint` rows, one per import guard. (2) Also a generic `bun lint` row. Pick: (1), which L2 built (`tooling.md:683-685`), so this step adds no row. Departs from no rule. Settled by the owner.
- `[N:ai] Assumed:` (f) `roadmap.md:936` names the native form of the ban (`no-restricted-imports` with `importNames`) rather than "a lint ban". Seen in the copy, as the row says. Departs from no rule. Settled by the owner.
- `[N:ai] Assumed:` (g) The lab's `Later` line: `tooling.md:684` quotes the declaration ban's message alone, so a reader who meets `no-restricted-syntax`'s message (from `import()`, a type's `import('…')` or `vi.mock`) finds no row. (1) Fix it in this step: one cell each for the symptom and the cause, with both messages as printed. (2) Leave it in `Later`. Touches `tooling.md` and the `Later` list of `lab.md`. Pick: (1). Boundary guards `:647` changes in this step for the same split of the ban, and the probe that printed both messages already ran. Its `Later` line is then dropped. Departs from no rule.

Not checked:
- `make doc-lint` on the edited docs. The rows' sentences are not yet wrapped to 100 columns; `make doc-lint` on the unchanged copy passed.
- `make link-check`, including the two new links to `application/CLAUDE.md` and `packages/CLAUDE.md`.
- The rendered look of `principles.svg`.
- `README.md`'s alt text against the image, beyond counting four boxes.

---

Unverified:
- TS2307 for `use-cases` in the `kernel/data`, `kernel` and API contract cells is inferred from the manifests, not planted, because the folder does not exist. `kernel` declares `packages` alone, and `application` exports no `./use-cases`.
- These "review" parts rest on Fit's "Bans removed" table, not on a rerun:
  - the api folder's cell (`:98`);
  - the cell of `queues/` and `adapters/` (`:89`);
  - a kernel part reaching another part's files by `#kernel/…`.
- The API contract cell's "the rest of the ✗" covers a module's `/testing` outside the tests by the manifest (`application` exports `./chat/testing`); only `/queues` was planted.
- `import/no-cycle` prints `Dependency cycle detected.` for a cycle of two files but `Dependency cycle via <specifier>:<line>` for three, both seen. `tooling.md:685` quotes the first, with the cause "two files import each other", which is true, so no row changes it.
- The probe copy is `/private/tmp/claude-501/s/296360861757/scratchpad/L4r`.
  - Its `build.py` and SVGs hold the earlier `build.py` edits, without the `:384` comment. They are committed into a scratch `git init` there, so that `make doc-lint` could resolve paths.
  - Every planted file was removed, the last being `apps/rest-api/probe-q.ts`, and `bunfig.toml` was restored, checked by `cmp` against the tree.
  - No container was started, and nothing in `/Users/v/lab/app-template` was written.

### Notes

- `[N:ai]` The first Shape, drawn at `377bf6106a` before L2 and L3 existed, is replaced whole by this redraw (L4.3): L2 had written several of its rows, and its lines had moved. The first Shape's review, Rules and Design, was each fixed in it.
- `[N:ai]` The redraw's review, a facts pass and a coverage and Rules pass, seven findings, each fixed in the Shape by the `shaper`: `database.md:21` still named a module's `data/` override (a row added); the API contract's cell left out a module's other entries; the README's alt text miscounted `bun lint`'s rules; the `make typecheck` sentence named one of the three folders its override covers; a `tooling.md` row restated a requirement whose home is `apps/CLAUDE.md` (`one-home-per-requirement`; it links the homes now); `build.py:384`'s comment; the CI paragraph's line numbers.
- `[N:ai] Reviewed to L4.6`
- `[N:ai]` The review of L4.6, Intent and Rules, the Rules report checked by a second agent. Intent: none; it reran the relative-path probe, three TS2307 cells (`apps/rest-api` on `@app-template/packages/db`, `apps/queues` on `@app-template/api`, `kernel/data` on `@app-template/application/chat`), the web's type import, and `build.py` (seven SVGs byte for byte). Rules: one, confirmed (`claim-only-what-was-seen`): L4.6's message says each "Refused by" cell names what refuses the import today and names two probes only. It ends as that rule's Applicability says, by a statement in the next commit's message, L4.7, and in the PR's body; the doc lines stand.
- `[N:ai]` After L4.6, `make check` exit 0 by the session's own run (526 unit, 127 e2e, `link-check` 0 errors); the `biome` search lists 11 lines, all of roadmap entry 38.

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
- `[N:ai]` L1's `Assumed:` lines, unstruck at its close: in `make lint`, `bun fmt --check` runs
  after Biome; `biome.base.json` keeps its dead `formatter` options until L2 deletes the file;
  `tooling.md` says `bun fmt` ignores `**/*.md` and quotes `bun fmt --check`'s plural message.
- `[N:ai]` Two `Assumed:` lines Fit tags open stand unstruck: `allowInterfaces` for `app-env.ts:33`, roadmap `Later` 1164 left.
- `[N:ai]` L3's `Assumed:` lines, unstruck at its close: the two places plain `--fix` leaves are
  sorted by `make fmt`, not by hand; `RunWhere`'s doc keeps its order of clauses;
  `overloads-are-call-signatures` is strict; the comment rule's example is `OrderStatus`. The
  Rules pass over L3.6 and L3.7 noted, as no break, that neither example's wrong side is one the
  fix would reorder: each shows the forbidden form.

## Later

- `make fmt`'s help text saying that key order is the author's, as `sort-keys` has no fix (taken by the owner, L2.3, for L5);
  `Makefile:173`.
- The Design pass's claim that sorted keys change behaviour where `Config.all` takes a record
  (`kernel/config/app-env.ts:62`): claimed, not run; the guess is that only the setting named
  first in a failure changes.
- `make fmt` still rewrites `x == undefined` and `x == void 0` to `===`, as `eqeqeq` ignores `null` alone (the Hunt pass of L2.9's review, shown); written `== null`, both values match; `bunfig.toml`, `Makefile`, the `fmt` recipe.
- The fix of `consistent-type-imports` turns an import used only as a type into `import type`, which under `verbatimModuleSyntax` no longer loads the module at run time; a module imported for its side effect and named only in a type would lose it: claimed, not run; the tree has 0 findings; `bunfig.toml`.
