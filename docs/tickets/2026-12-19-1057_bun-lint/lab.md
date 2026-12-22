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
| L5 | `sort-keys`, a PR of its own after the others: the reorder of its places alone, with `make api-snapshot`; then `"sort-keys" = "error"` and the tables' override · visible: `bun lint` exits 0, `make check` green, the e2e run included | minimal | build | done |
| L6 | Type-aware rules: `typeAware` on, every finding listed by rule, each rule fixed in the code (by Effect's forms where one serves) or turned off with its reason, on the owner's word a rule; where the rules run (the hook, `check`, CI) by their measured time · visible: `bun lint` with the type-aware rules exits 0, `make check` green | hard | build | in progress |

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

### Output

Object keys are sorted and stay so: `"sort-keys" = "error"` in `[lint.rules]`, the tables
`kernel/data/**/*.table.ts` left out by a `[[lint.overrides]]`. The reorder of 196 files
(+1392 −1392) was made by `eslint-plugin-perfectionist`'s `sort-objects`, run once in a copy and
applied as a patch; no commit's `package.json`, `bun.lock` or `bunfig.toml` names it. The OpenAPI
snapshot is regenerated, and three comments moved by hand to their keys. A new key is placed by
hand, as `make fmt`'s help says; `read-key-order-is-stated` says how an object whose key order is
read is written. What the reorder changed that someone can see, accepted by the owner: the key
order of encoded JSON, the first field a failure names, the Aurora secret's text, the predicate
order of multi-key filters. Visible: `bun lint` "No problems in 361 files", `make check` exit 0
(526 unit, 127 e2e).
Rounds: L5.1 and L5.3 the owner's answers, L5.2 the Shape, L5.4 the reorder, L5.5 the rule on,
L5.6 the review, L5.7 its fixes, L5.8 the owner's answer on it.

## L6 — Type-aware rules

### Shape

Drafted by the `shaper` on HEAD `1becd3b3e7` with Bun 1.5.0, and revised on its review. Every run used a scratch copy of HEAD (`git archive`, `bun install --frozen-lockfile`). The copy with the fixes is `/private/tmp/claude-501/s/296360861757/scratchpad/l6` and the copy without them is `/private/tmp/claude-501/s/296360861757/scratchpad/l6b`. The fixes tried before the review are in `/private/tmp/claude-501/s/296360861757/scratchpad/l6-fixes.patch`. The review's `onExcessProperty` change is applied in `l6` but is not in that patch. The planted probe is `/private/tmp/claude-501/s/296360861757/scratchpad/probe-keep/probe.ts`.

Already there: one key turns the rules on: `typeAware = true` in `[lint]`, which works the same as `--type-aware`. On HEAD's config, `bun lint --type-aware` gives the same 17 findings as the key. `--no-type-aware` overrides the key and warns `Skipped 1 rule that needs type information. Remove typeAware = false or --no-type-aware to run it.` `make lint`, `make fmt`, `.husky/pre-commit` and CI's `lint` job all call `bun lint` with no flag. So all of them read the key, and none needs an edit. `maxWarnings = 0` (`bunfig.toml:9`) already fails the 14 rules Bun turns on as warnings. On the unfixed copy it printed `error: Found too many warnings (maximum: 0)`. Under `-f github`, as in CI, such a finding is annotated as `::warning` and the job still fails. On `health-panel.test.ts` this printed `::warning file=apps/web/__tests__/health-panel.test.ts,line=47,…title=@typescript-eslint/require-await::…`, then `error: Found too many warnings (maximum: 0).`, exit 1. `.claude/CLAUDE.md:46-47` ("`bun lint` by the `[lint]` of `bunfig.toml`") stays true, because the key sits in `[lint]`.

**Decisions:** one row per rule, each for the owner to decide. The owner asked: "Lets apply all, track it and will see, something we will fix(with Effect primitives), soemthing disable".

| Rule | Findings (in tests) | Proposal | Cost | Lost if off |
|---|---|---|---|---|
| `@typescript-eslint/no-base-to-string` | 6 (6) | **fix** 3 in code: a Run write's `where.status` decoded by `RunStatus` (×2), and the fetch stub's input read as `new Request(input).url`. The other 3 are `String()` of an Effect `Redacted`, which prints `<redacted>` by its own `toString`. **Option:** `ignoredTypeNames` gains `Redacted` (see the `[Q:ai]` below) | 3 test files +9 −5; `bunfig.toml` +5 | `[object Object]` where a value was meant: a Drizzle operator filter in a test's label, or a `Request` recorded as a URL |
| `@typescript-eslint/restrict-template-expressions` | 4 (4) | **fix**: `${Formatter.format(defect)}` for an `unknown` defect (×3); `${String(value)}` in the spawner recorder | 2 files +11 −4 | `${unknown}`, `${array}`, and `${secret}` with a `Redacted` (a `` `Bearer ${token}` `` header sends `Bearer <redacted>`) |
| `@typescript-eslint/no-unsafe-argument` | 3 (2) | **fix**: `exitCode: number = 0`, because an `Effect.fnUntraced` generator's defaulted parameter is `any` (tsc accepted it assigned to `{ x: 1 }`); `JSON.parse(…) as Renderer.State` in `main.ts`, Effect's own form | 2 files +8 −7 | an `any` passed into a typed parameter: `recordSpawner('1')` compiles today |
| `@typescript-eslint/require-await` | 2 (2) | **fix**: the two fetch stubs return `Promise.resolve(…)` and drop `async` | 2 files +2 −2 | an `async` function that awaits nothing. Least value of the six: the tree has 3 `async` functions, all in tests |
| `@typescript-eslint/no-unsafe-assignment` | 1 (1) | **fix**: the Anthropic test recorder decodes the body by `Schema.fromJsonString(Schema.toEncoded(Generated.BetaCreateMessageParams))` with `{ onExcessProperty: 'error' }`. The decode now refuses a body that has a key the request's schema does not declare, or a value of the wrong type | 1 file +8 −5 | an `any` from `JSON.parse` bound to a typed name without a decode |
| `@typescript-eslint/no-floating-promises` | 1 (1) | **fix**: `findFreePort` becomes an `Effect.acquireUseRelease` that awaits `probe.stop(true)` | 1 file +6 −7 | a Promise that is neither awaited nor returned: its rejection goes unhandled, and it runs alongside the code after it |
| `@typescript-eslint/unbound-method` | 0 | **on**. It refuses one form the tree does not use today: destructuring a method an Effect service declares as a method signature. `const { nextIntUnsafe } = yield* Random.Random` gave `A method that is not declared with this: void … [Error/@typescript-eslint/unbound-method]`, because `repos/effect/packages/effect/src/Random.ts:33` declares `nextIntUnsafe(): number`. Code like this reads the service through its accessor (`yield* Random.nextInt`, `Random.ts:142`, as `packages/config/writer/config-writer.ts:78` does) or carries a disable with a reason | none today: all 83 `const { … } = yield* …` destructures in the tree pass | `const f = obj.method` that later loses its `this` |
| The other 16 rules the key turns on | 0 | **on** | none today | see item 1; each was seen refusing a planted line |
| `@typescript-eslint/no-misused-spread` (not in the key's set) | 32 (26: 20 in tests, 6 in test support), 6 in app code, all `new X({ ...x, … })` on a Schema class instance | **stays off**. `new AskedMessage({ ...message, run })` (`chat-aggregator.service.ts:98`) is the codebase's form: the spread fields go back into the class's own constructor, which restores the prototype. **Option:** on, with `allow = ["Message", "Chat", "Run", "LlmPrice", "AskedMessage"]`. That list cleared all 32 (`✓ No problems in 361 files`); three names left 3. Each later class spread like this needs its name added | off: none. On with `allow`: `bunfig.toml` +4, and one name added per new spread class | a spread of a Promise, a Map, an array or a function inside an object, which copies nothing or the wrong keys |

The 17 findings, by place:
- 7 in `.test.ts` files.
- 3 in one `.e2e.ts` file.
- 6 in test support: 1 in a `.test-util.ts`, 5 in a `.test-fake.ts`.
- 1 in app code: `apps/web/app/main.ts:13`.

No fix weakens an assertion:
- `runMoves` gives the same strings. On a guard that is not one status, it fails with a decode error instead of printing `[object Object]`.
- The recorder's decode adds a refusal and drops nothing. A planted `"planted":"x"` in a message was refused: `SchemaError(Expected no excess property at ["messages"][0]["planted"])`. Without the option, the default `"ignore"` (`repos/effect/packages/effect/src/SchemaAST.ts:491`) stripped that key, so `assert.deepStrictEqual(body?.messages, …)` would have missed it. With the option, `chat-assistant.llm.test.ts` passes 16 of 16.
- The spawner recorder gives the same text: `String(undefined)` and `String(redacted)` print what the template printed.
- `app-env.test.ts:16` keeps `String(secret)`, which is what the case tests.
- The e2e change only touches the message of a failed `assert`.
- 526 unit tests pass.

The context line's "14 of them in test files" counted 17 findings. The recount above finds 16 in tests and their support.

The other 17 rules the key turns on find 0 on this HEAD. Each was seen refusing a planted line in `packages/probe/probe.ts`, under `bun lint packages/probe -f unix`:
- `await-thenable`: `Unexpected await of a non-Promise`
- `no-array-delete`
- `no-duplicate-type-constituents`
- `no-for-in-array`
- `no-implied-eval`
- `no-misused-promises`: `Expected non-Promise value in a boolean conditional`
- `no-redundant-type-constituents`
- `no-unnecessary-type-assertion`
- `no-unsafe-call`
- `no-unsafe-enum-comparison`
- `no-unsafe-member-access`
- `no-unsafe-return`
- `no-unsafe-unary-minus`
- `only-throw-error`
- `prefer-promise-reject-errors`
- `restrict-plus-operands`
- `unbound-method`

The six rules with findings were each refused there too, 26 problems in all. With the option, `String(Redacted.make('s'))` passes and `` `${Redacted.make('s')}` `` is refused: `Invalid type "Redacted<string>" of template literal expression. [Error/@typescript-eslint/restrict-template-expressions]`.

None of the 23 rules sees an Effect that is never run. A statement `Effect.log('never run')` inside `Effect.gen` passed `bun lint`. The Effect language service in `make typecheck` refuses it (`TS377001 … effect(floatingEffect)`, as the review saw).

1. **What the key changes** (`bun lint --print-config kernel/config/app-env.ts`, key off vs on):
   - 22 rules are added: 8 as errors (`no-array-delete`, `no-floating-promises`, `no-for-in-array`, `no-unsafe-unary-minus`, `only-throw-error`, `restrict-plus-operands`, `restrict-template-expressions`, `unbound-method`) and 14 as warnings.
   - `no-misused-promises` goes from 0 to error, so 23 rules in all.
   - The base rules `no-implied-eval`, `no-throw-literal`, `prefer-promise-reject-errors` and `require-await` are set to 0, because their `@typescript-eslint` versions replace them.
   - `no-misused-spread` stays off. It is the last row of **Decisions**.
   - Naming one type-aware rule in `[lint.rules]` builds the type program even without the key: 3 findings and 1.23 s with only the `no-base-to-string` line.
2. **Fixes in `make fmt`.** With the key on, `bun lint --fix --fix-suggestions` then `bun fmt` changed no file on the unfixed tree, and the 17 findings stayed. On the probe, three rules were fixed with no report:
   - `no-duplicate-type-constituents` dropped the duplicate.
   - `no-unnecessary-type-assertion` dropped the `as`.
   - `no-unsafe-enum-comparison` wrote `Kind.A` for `'a'`.

   Each of these fixes keeps the type. `no-floating-promises` added no `void`. `make lint`, which runs without `--fix`, still refuses all three.
3. **Rules departed from or changed:** none. Under `behaviour-only-as-asked`, three fixes add behaviour inside tests. Each one's loss is given in its row:
   - the recorder's body decode, which now refuses unknown keys and wrong types;
   - `runMoves`' decode;
   - `findFreePort` waiting for the stop.
4. **First of its kind:**
   - The first `#` comment in `bunfig.toml`, searched: `git grep -n '^#' bunfig.toml`. A comment survives `bun fmt bunfig.toml` (seen).
   - In code, searched with `git grep -n "<name>" -- ':!repos' ':!docs'`:
     - `Schema.decodeUnknownSync`, `Schema.toEncoded`, `Effect.acquireUseRelease`, `Promise.resolve`, `onExcessProperty`: 0 each.
     - `Formatter.format(` is the first call of `format`. `git grep -n 'Formatter\.format('` gives 0. `Formatter.formatJson` already appears once (`apps/rest-api/__tests__/openapi.test.ts:10`), which is the e2e row's neighbour.
   - No data-model row.
5. **Of a kind never deferred:** none. No path that carries a secret changes, and the template ban on a `Redacted` stays.
6. **Where the rules run**, by `/usr/bin/time -l`, 5 runs each (the first run is cold):

   | Run | Key off | Key on |
   |---|---|---|
   | `bun lint`, whole tree (361 files) | 0.20–0.21 s (0.36 cold), 151–160 MB | 1.21–1.25 s (1.97 cold), 867–940 MB |
   | `bun lint --staged`, 3 files (a service, a model, a test util) | 0.13–0.14 s, 76–80 MB | 0.32–0.33 s, 285–290 MB |
   | `make typecheck` (one run) | 4.2 s | — |

   `--staged` works with the key: it judged the staged content of a file whose working copy was clean (1 problem, exit 1). The lint builds its own program on TypeScript 7.1.2 (`bun lint --env-info`), apart from `make typecheck`, so nothing is reused.

   Options:
   - (1) The key in `bunfig.toml`. The hook gains 0.19 s; `make lint`, `make check` and CI gain about 1 s; `make fmt` gains about 1 s. The config stays in one place.
   - (2) `--type-aware` only in `make lint`. The hook stays at 0.14 s, but a finding first shows in CI, and the config is split between two files, against the Intent.
   - (3) The key, plus `--no-type-aware` in the hook. This saves 0.19 s next to a 4.2 s type check.

   Pick: (1), `Assumed:` line (a) below.
7. `[Q:ai]` **An Effect `Redacted` in `String()` and in a template** (3 findings: `kernel/config/__tests__/app-env.test.ts:16` and `scripts/__tests__/testing/spawner.test-fake.ts:18,22`).
   - (A) `ignoredTypeNames` gains `Redacted` in `no-base-to-string` only (`bunfig.toml` +5 with its comment). `String(secret)` passes, a template still refuses a `Redacted`, and `spawner.test-fake.ts:22` becomes `${String(value)}`.
   - (B) No option. `app-env.test.ts:16` gets `// eslint-disable-next-line @typescript-eslint/no-base-to-string -- the case asserts what String() prints of a secret`, the first disable in code. `Formatter.format` would change what the case asserts. The recorder gets a `Redacted.isRedacted(word) ? '<redacted>' : word` helper, +3.
   - (C) Allow `Redacted` in both rules (`allow` of `restrict-template-expressions`, `from = "package"`, seen working). This loses the `` `Bearer ${token}` `` guard.

   Recommended: (A). **Add `Redacted` to `no-base-to-string`'s `ignoredTypeNames` only?**
8. Open: the nine rows of **Decisions**, one per rule (the 16 zero-finding rules share a row), each for the owner; 12 `Assumed:` lines, (a)–(m) below, with (i) withdrawn.

**Rows** (unit · change · neighbour)

- `bunfig.toml` `[lint]` · `typeAware = true` under `maxWarnings = 0` · `bunfig.toml:9`, a key of the same section
- `bunfig.toml` `[lint.rules]` · `no-base-to-string` with its option and its comment, per the `[Q:ai]` · `bunfig.toml:13` (`consistent-type-imports` with options); the comment is first of its kind, searched `git grep -n '^#' bunfig.toml`

  ```toml
  # Effect's Redacted prints <redacted> by its own toString; a template still refuses it.
  "@typescript-eslint/no-base-to-string" = [
    "error",
    { ignoredTypeNames = ["Error", "RegExp", "URL", "URLSearchParams", "Redacted"] },
  ]
  ```
- `application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:1,3,16,29-34` · the recorder decodes the body and refuses unknown keys · `packages/aws/queue/message-queue.ts:63` (`Schema.fromJsonString` over a schema); `Schema.toEncoded` and `onExcessProperty` are first, searched. The option's values are `"ignore" | "error"` (`repos/effect/packages/effect/src/SchemaAST.ts:540`), and `decodeUnknownSync` takes them (`repos/effect/packages/effect/src/Schema.ts:1883`)

  ```diff
  -import type { Generated } from '@effect/ai-anthropic'
  +import { Generated } from '@effect/ai-anthropic'
  -type RequestBody = typeof Generated.BetaCreateMessageParams.Encoded
  +const RequestBody = Schema.fromJsonString(Schema.toEncoded(Generated.BetaCreateMessageParams))
  +type RequestBody = typeof RequestBody.Type
  -    const body: RequestBody =
  +    const body =
         request.body._tag === 'Uint8Array'
  -        ? JSON.parse(new TextDecoder().decode(request.body.body))
  +        ? Schema.decodeUnknownSync(RequestBody, { onExcessProperty: 'error' })(
  +            new TextDecoder().decode(request.body.body),
  +          )
  ```
- `application/core/chat/__tests__/testing/chat.test-util.ts:43` and `…/services/facade/chat-replier.service.test.ts:683` · the guard's status decoded · `application/core/chat/domain/run/run-state.ts:8` (`Schema.is(RunStatus…)`); `decodeUnknownSync` is first, searched

  ```diff
  -  Arr.map(updates, ({ set, where }) => `${String(where.status)} → ${set.status}`)
  +  Arr.map(
  +    updates,
  +    ({ set, where }) => `${Schema.decodeUnknownSync(RunStatus)(where.status)} → ${set.status}`,
  +  )
  ```

  The same edit applies at `:683`, with `RunStatus` added to its import from `#chat/domain/run/run.model`.
- `application/generic/user/__e2e__/data/user.repository.e2e.ts:87,118,132` · the defect formatted · `apps/rest-api/__tests__/openapi.test.ts:10` (`Formatter.formatJson`); the first call of `Formatter.format(`, searched

  ```diff
  -      assert(SqlError.isSqlError(defect), `expected a SqlError defect, got ${defect}`)
  +      assert(
  +        SqlError.isSqlError(defect),
  +        `expected a SqlError defect, got ${Formatter.format(defect)}`,
  +      )
  ```
- `apps/web/__tests__/api.client.test.ts:17-20` · the stub records the URL and returns a Promise · `apps/web/__tests__/web.layer.test.ts:34` (`new Request(…)`)

  ```diff
  -      const recordingFetch = buildFetch(async (input) => {
  -        requested.push(String(input))
  -        return Response.json({ status: 'ok' })
  +      const recordingFetch = buildFetch((input) => {
  +        requested.push(new Request(input).url)
  +        return Promise.resolve(Response.json({ status: 'ok' }))
  ```
- `apps/web/__tests__/health-panel.test.ts:47` · `buildFetch(async () => answer())` → `buildFetch(() => Promise.resolve(answer()))` · the row above
- `apps/web/__tests__/vite.config.test.ts:11-16,42` · `findFreePort` awaits the stop · `apps/web/__tests__/vite.config.test.ts:29-41`, the api server released by `Effect.promise(() => server.stop(true))`

  ```diff
  -const findFreePort = () => {
  -  const probe = Bun.serve({ fetch: () => new Response(), port: 0 })
  -  const { port } = probe
  -  probe.stop(true)
  -  return port
  -}
  +const findFreePort = Effect.acquireUseRelease(
  +  Effect.sync(() => Bun.serve({ fetch: () => new Response(), port: 0 })),
  +  (probe) => Effect.succeed(probe.port),
  +  (probe) => Effect.promise(() => probe.stop(true)),
  +)
  -        const port = findFreePort()
  +        const port = yield* findFreePort
  ```
- `apps/web/app/main.ts:2,13` · `import { type Renderer, Router } from 'effect/ui'`; `JSON.parse(state.textContent)` → `JSON.parse(state.textContent) as Renderer.State`. `bun fmt` then wraps the call, +7 −6 · `repos/effect/packages/effect/src/ui/html/testing/Ssr.ts:496` (`JSON.parse(…) as Renderer.State`), `runtime/__tests__/common/app-env.test.ts:42`
- `scripts/__tests__/testing/spawner.test-fake.ts:11,22` · `exitCode = 0` → `exitCode: number = 0`; `` `${name}=${value}` `` → `` `${name}=${String(value)}` `` · `:12`, the typed `stdout` parameter beside it
- `docs/knowledge/tooling.md:18-20` · one sentence: "`typeAware = true` adds Bun's type-aware `@typescript-eslint` rules, which build their own TypeScript program apart from `make typecheck`: about 1 s more on the whole tree and 0.2 s on a few staged files. A type-aware rule named in `[lint.rules]` builds it even without the key. These rules see Promises; an Effect left unrun stays the Effect language service's, in `make typecheck`." · the paragraph it extends
- `docs/knowledge/tooling.md` › Troubleshooting · two rows · `docs/knowledge/tooling.md:683-685`
  - `bun lint` `restrict-template-expressions`: `Invalid type "Redacted<string>"` → use `Redacted.value(x)` where the value is meant, and `String(x)` where `<redacted>` is.
  - CI's `lint` job is red but shows only `::warning` annotations → `maxWarnings = 0` fails warnings too; fix each finding as an error.
- Unchanged, each read: `Makefile:158-162`, `.husky/pre-commit`, `.github/workflows/ci.yml:24-32`, `.claude/CLAUDE.md:46-50`, `.claude/rules/tests/checks.md`. Roadmap entry 38's open question (`roadmap.md:560`) is answered here, and the lab's close cuts the entry.

**Commits:** two, about 89 changed lines, each green under `make check`. The rows of a rule the owner turns off leave commit 1.
1. `:rotating_light: chore(bun-lint): L6.<r> Fix the type-aware rules' findings`: the 9 code files, +48 −32, with the key still off, so today's lint and every other gate still pass. The body gives the reading order (`main.ts`, the test support `chat.test-util.ts` and `spawner.test-fake.ts`, then the tests). It then lists each of the 17 findings by rule and `path:line`, with the edit that answers it, as seen by `bun lint --type-aware -f unix` on HEAD:
   - `no-base-to-string`: `chat.test-util.ts:43`, `chat-replier.service.test.ts:683` (the `RunStatus` decode); `api.client.test.ts:18` (`new Request(input).url`); `app-env.test.ts:16`, `spawner.test-fake.ts:18,22` (`Redacted`, held by commit 2's option).
   - `restrict-template-expressions`: `user.repository.e2e.ts:87,118,132` (`Formatter.format`); `spawner.test-fake.ts:22` (`String(value)`).
   - `no-unsafe-argument`: `spawner.test-fake.ts:30,33` (`exitCode: number`); `main.ts:13` (the cast).
   - `require-await`: `api.client.test.ts:17`, `health-panel.test.ts:47` (`Promise.resolve`).
   - `no-unsafe-assignment`: `chat-assistant.llm.test.ts:29` (the decode).
   - `no-floating-promises`: `vite.config.test.ts:14` (`acquireUseRelease`).

   The body also says that `app-env.test.ts:16` keeps `String(secret)` and that `spawner.test-fake.ts:18,22` pass `no-base-to-string` only through the option commit 2 adds.
2. `:wrench: chore(bun-lint): L6.<r> Run Bun's type-aware rules`: `bunfig.toml` +6 and `tooling.md` +4. The message quotes the probe's 23 refusals, the two `Redacted` lines and the timing table (`check-change-seen-failing`).

**Examples:**

- Given `typeAware = true` and a planted `packages/probe/probe.ts` with `Promise.resolve(1)` as a statement, when `bun lint packages/probe -f unix` runs, then it reports `probe.ts:26:3: Promises must be awaited, … [Error/@typescript-eslint/no-floating-promises]` and exits 1. Seam: the `[lint]` of `bunfig.toml`.
- Given `String(Redacted.make('s'))` and `` `${Redacted.make('s')}` ``, when `bun lint` runs, then the first passes and the second is refused by `restrict-template-expressions`. Seam: the rule's `ignoredTypeNames`.
- Given an adapter that sends `"planted":"x"` in a message, when the recorder decodes the body, then it throws `Expected no excess property at ["messages"][0]["planted"]`. Seam: the recorder in `chat-assistant.llm.test.ts`.
- Given a staged file holding `String({ a: 1 })` whose working copy is clean, when the hook's `bun lint --staged` runs, then it reports 1 problem and exits 1 in about 0.2 s. Seam: `.husky/pre-commit`.
- Given the unfixed tree with the key on, when `make fmt`'s `bun lint --fix --fix-suggestions` runs, then no file changes and 17 problems remain. Seam: the `Makefile`'s `fmt`.

**Visible check:** `bun lint` prints `✓ No problems in 361 files` (about 1.2 s). `bun lint --print-config kernel/config/app-env.ts | grep -c '"@typescript-eslint/no-floating-promises"'` prints `1`. `make check` exits 0, the e2e run included.

**Assumed** (the `shaper`'s picks for the owner)

- (a) `[N:ai] Assumed:` where the rules run: the key in `bunfig.toml`, which covers the hook, `make lint`, `make fmt` and CI. The other options are `--type-aware` in the `Makefile`'s `lint` alone, or `--no-type-aware` in `.husky/pre-commit`. Pick: the key.
- (b) `[N:ai] Assumed:` the Anthropic recorder decodes the body by the request's schema with `onExcessProperty: 'error'` (`chat-assistant.llm.test.ts`). The other option is `JSON.parse(…) as RequestBody`, as at `runtime/__tests__/common/app-env.test.ts:42`. Pick: the decode. It adds a check to a test double, so `behaviour-only-as-asked` asks what is lost without it: a cast trusts any JSON the adapter sends. The decode keeps every key the assertions see. Under the default `"ignore"` it would strip unknown keys instead.
- (c) `[N:ai] Assumed:` `runMoves` and `:683` decode the guard's status by `RunStatus`. The other option is a `Schema.is` branch with `Formatter.format`, which would quote every expected string. Pick: the decode.
- (d) `[N:ai] Assumed:` the e2e defect message uses `Formatter.format(defect)`, the form Effect's logger uses (`repos/effect/packages/effect/src/Logger.ts:438`). The other option is `String(defect)`, which prints `[object Object]` for a plain-object defect. Pick: `Formatter.format`.
- (e) `[N:ai] Assumed:` `findFreePort` becomes an Effect that awaits the stop. The other option is `void probe.stop(true)`, which keeps today's behaviour. Pick: the Effect, which matches the api server in the same file.
- (f) `[N:ai] Assumed:` the fetch stub records `new Request(input).url`. The other options are `input instanceof Request ? input.url : input.toString()` (a branch no call takes) or `assert.instanceOf(input, URL)` (a new assertion). Pick: `new Request(input).url`.
- (g) `[N:ai] Assumed:` the two stubs return `Promise.resolve(…)`. The other option is a `buildFetch` that takes a synchronous responder, which changes `fetch.test-fake.ts` and both callers, and lets a throw escape synchronously. Pick: `Promise.resolve` at the callers.
- (h) `[N:ai] Assumed:` `main.ts` casts to `Renderer.State`, Effect's own form. The other option is a Schema of `Renderer.State`, which Effect does not export. Pick: the cast.
- (i) Withdrawn: `no-misused-spread` is now a row of **Decisions**, for the owner to decide.
- (j) `[N:ai] Assumed:` Bun's severities are kept (`maxWarnings = 0` fails warnings too), and the one rule given an option is written `"error"`, like every line of `[lint.rules]`, rather than its default `warn`. Pick: `"error"`.
- (k) `[N:ai] Assumed:` the docs get one sentence and two troubleshooting rows in `tooling.md`; `.claude/CLAUDE.md`, `checks.md` and the roadmap stay as they are. The other option is no docs change. Pick: the sentence and the rows.
- (l) `[N:ai] Assumed:` the three type-aware fixes that `make fmt` applies without a report (duplicate constituent, unnecessary assertion, enum literal) stay in `make fmt`, because each keeps the type. The other option is `--fix-type` limits in the `Makefile`. Pick: as is.
- (m) `[N:ai] Assumed:` two commits, fixes then the key, over one commit. Pick: two, so that each rule's fix reads apart from the config. Commit 1's body lists every finding it answers, so it reads whole.

**Not checked:** `make check` as a whole, because it starts containers. That leaves out the e2e run (the `user.repository.e2e.ts` change), `link-check`, `migration-check`, `api-client-check`, `sh-lint` and `doc-lint`. What ran on the fixed copy, after the `onExcessProperty` change:
- `bun lint` with the key and the planted probe ignored: `✓ No problems in 361 files [1.72s]`.
- The `make typecheck` binary (`effect-tsgo get-exe-path` then `-b`): errors only at the 3 planted lines of `packages/probe/probe.ts`.
- `bun fmt --check`: only `packages/probe/probe.ts` needs formatting.
- `bun --bun vitest run --project unit`: 83 files, 526 passed.

### Notes

- `[N:ai]` The Shape's review, Rules and Design, seven findings, each fixed in the Shape by the `shaper`: the recorder's decode as drafted dropped keys its schema does not declare, so a test's comparison would miss them (`assertion-sees-what-it-claims`; it decodes with `onExcessProperty: 'error'` now, seen refusing a planted key); a search quoted as 0 hits had one; `no-misused-spread`, 32 findings, is a row for the owner, not a pick; the first commit's body lists the 17 findings with their edits; `unbound-method` refuses the destructure of a method an Effect service declares by signature (seen on `Random.Random`), named in its row; in CI a warning-level finding is annotated as a warning on a failed job (seen); none of the 23 rules sees an Effect never run, which `make typecheck` refuses.
- `[N:ai]` The owner's answer to the Shape's rows (Knowledge, 2026-12-22) leaves the pick of what is unhelpful or at odds with Effect to the session. The session's picks, each open to the owner's word: **fixed**, as the Shape's rows say: `no-base-to-string` (with `Redacted` in its `ignoredTypeNames`), `restrict-template-expressions`, `no-unsafe-argument`, `no-unsafe-assignment`, `no-floating-promises`; **off**: `require-await` (of the tree's three `async` functions the two that await nothing are test stubs of `fetch`, as L6.5 corrects, where `async () => answer()` is the plain form, and Effect code writes no `async`; its two rows leave commit 1), `unbound-method` (it refuses the destructure of a method an Effect service declares by signature, a form Effect's services are made for; 0 findings today), `no-misused-spread` (it refuses `new X({ ...x, … })` on a Schema class, the codebase's form; it stays as the key leaves it, unnamed in `bunfig.toml`). The key sits in `[lint]`, so the hook, `make lint`, `make fmt` and CI all read it.

- `[N:ai]` Reviewed to L6.4. Intent, Hunt and Rules read `c4e5eb6f3d..9e04e3a226`, each report checked by a second agent. Hunt: no finding; its second agent confirmed 13 of its 14 checked claims by a run and refuted one as stated with no harm (Effect has a second type named `Redacted`, `Schema.Redacted` at `repos/effect/packages/effect/src/Schema.ts:16783`; a probe showed `"Redacted"` in `ignoredTypeNames` hides nothing of it). `bun lint --explain @typescript-eslint/no-base-to-string` says a named list replaces the default, and the list repeats the four defaults. Fixed in L6.5 (REVIEW): the comment of `bunfig.toml` on `require-await` and the sentence of `tooling.md` on the rules turned off. Corrected by statement in L6.5's message: the same false sentence in L6.4's first `Decision:`, and two body lines of L6.3's message 73 characters wide, which stay as the commits are not rewritten. Named by the verifiers, older than this range and no finding of it: `JSON.parse(…) as Renderer.State` in `apps/web/app/main.ts` hands an unchecked state to the hydration, as the `any` before it did. The `Assumed:` lines of the implementer's report: four tagged `decided`, the wording of `tooling.md` `open` and settled by L6.5's sentence.
- `[A:ai]` The owner's question "could we run lint with ts-go from effect and will it bring value" (a researcher, each of its 16 claims confirmed by a second agent's run, on a copy at `9e04e3a226`). `bun lint` cannot use effect-tsgo: Bun 1.5.0 checks types in its own binary on its TypeScript 7.1.2, with no flag for another engine (`bun lint --help --all`), and refuses effect-tsgo's preset (`Unknown plugin: 'effecttsgo'`). effect-tsgo already acts as a lint: `make typecheck` fails on each of its diagnostics at error or warning, set in `tsconfig.base.json`. Of the 157 diagnostics of `@effect/tsgo` 0.77.1, 57 are off and 67 are suggestions that never reach the build. 15 of them have 0 findings in the tree and each fired on a probe (`strictBooleanExpressions`, `tryCatchInEffectGen`, `returnEffectInGen`, `runEffectInsideEffect`, `catchUnfailableEffect`, `effectTryWithoutCatch`, `unsafeEffectTypeAssertion`, `promiseAllInEffect`, `promiseRaceInEffect`, `leakingRequirements`, `schemaSyncInEffect`, `nestedEffectGenYield`, `globalTimersInEffect`, `globalRandomInEffect`, `globalConsoleInEffect`); `unnecessaryEffectGen` has 6, all in tests; `missingConcurrencyOption` 46, 19 outside tests; `lazyEffect` 6; eleven more give 15 to 851 each and read as noise or against the codebase's forms (`noStaticLayerOnService` 72, `deterministicKeys` 46, whose `keyPatterns` cannot yield the tree's keys). The two tools overlap little: `no-floating-promises` saw a dropped Promise and missed a dropped `Effect.log`, `floatingEffect` the reverse. Not run: Oxlint with effect-tsgo's preset (`oxlint` is not installed). The full answer: the session's scratch file `wf/l6-tsgo-research.json`.

- `[N:ai]` L6.8 (OWNER) turns the 15 on; reviewed by Intent, Hunt and Rules, each report checked by a second agent's own runs in a copy at `135a035ecc`: `effect-tsgo -b` exit 0; the bans the map and its overrides held before still fail on a probe; a test that logs to `console` passes under vitest, the error staying in `tsc`. One finding, by all three passes: the bullet of `tooling.md` said the 15 hold inside Effect code, while `strictBooleanExpressions` refuses a non-boolean condition in any code of any workspace (`(s: string) => (s ? 1 : 0)` → TS377029); the other 14 hold inside Effect code alone. Fixed in L6.9 (REVIEW), with the line of `.claude/CLAUDE.md` that named only the overrides among the checks that refuse code, a fact's correction that predates the lab. Declined, refuted by reading: "`pre-commit` does not run `make typecheck`" (`.husky/pre-commit`'s third line is `make typecheck`). Left as it is: the comment of `tsconfig.base.json` that explains four entries, as it claims no full list. Told to the owner 2026-12-22: `strictBooleanExpressions` binds all code, and one line of `tsconfig.base.json` takes it out.
- `[N:ai]` Reviewed to L6.8.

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
- `[D]` 2026-12-22, the type-aware rules: the owner, shown a row per rule with findings, the
  `Redacted` option, `no-misused-spread` and where the rules run: "ok, apply what is meaningfull
  and disable what is not helpfull or conflics with Effect, maybe look could we run lint with
  ts-go from effect and will it bring value". The picks under it are the session's, in L6's
  Notes; the question on Effect's `tsgo` goes to a `researcher`.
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
- `[N:ai]` L5's `Assumed:` lines, unstruck at its close: the one-off fix ran in a copy, its patch
  applied to the tree; the hand-moved comments landed with the tool's output; three more comments
  the sort moved stay, as each reads true where it ends; no `.claude/CLAUDE.md` clause on
  overrides and no `sort-keys` row in `tooling.md`; the rule's second example is
  `Effect.all({ reserve, charge })`. Not run: a deploy to an existing stage (the Aurora secret
  rewritten with the same values, read from Alchemy's code); the SQL text of a multi-key filter.
- `[D]` 2026-12-22, on the session's question "turn on the 15 Effect diagnostics with 0 findings as error, as one more round of L6?": "ok". The 15 are named in L6's Notes; `missingConcurrencyOption`, `unnecessaryEffectGen` and `lazyEffect` go to `Later`.
- `[D]` 2026-12-22, on the option of running the lint on Oxlint with effect-tsgo's preset: "ok lets leave as it is. bun lint format typecheck". No Oxlint; the tools stay `bun lint`, `bun fmt` and `make typecheck`.

## Later

- `make fmt` still rewrites `x == undefined` and `x == void 0` to `===`, as `eqeqeq` ignores `null` alone (the Hunt pass of L2.9's review, shown); written `== null`, both values match; `bunfig.toml`, `Makefile`, the `fmt` recipe.
- The fix of `consistent-type-imports` turns an import used only as a type into `import type`, which under `verbatimModuleSyntax` no longer loads the module at run time; a module imported for its side effect and named only in a type would lose it: claimed, not run; the tree has 0 findings; `bunfig.toml`.
- Effect diagnostics left as they are, with their findings in the tree at L6 (`@effect/tsgo` 0.77.1): `missingConcurrencyOption` 46 (19 outside tests, `application/supporting/llm-price` among them), `unnecessaryEffectGen` 6 (all in tests), `lazyEffect` 6 (all outside tests). Each is a choice of form to make before it is turned on.
- `// @effect-diagnostics-next-line <name>:off` silences an Effect diagnostic for one line (a verifier's and the implementer's probes on `strictBooleanExpressions`, L6.9), and no gate or rule holds such a comment; the tree has none (`git grep effect-diagnostics`). The pinned README names the directive only as an editor snippet.
