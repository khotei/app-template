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
| L2 | The lint swap, two commits: (a) `[lint]` without the sorting rules, the web's zone, `make lint` and `make fmt` on Bun, `check`'s order, the hook, CI; (b) Biome deleted, with the rule scopes, the `CLAUDE.md` clauses, `reviewer.md` · visible: `bun lint` exits 0, each added ban seen failing and each removed one shown by its probe, `git ls-files \| grep -iE 'biome\|\.grit'` empty | minimal | build | in progress |
| L3 | `sort-type-constituents` and `sort-vars` on, `--fix` and 2 hand edits · visible: `bun lint` exits 0, `make check` green | minimal | build | in progress |
| L4 | The docs true again: `tooling.md`, Boundary guards and Known gaps, the "Refused by" column, `glossary.md`, `aws.md`, `database.md`, the roadmap's `Later` lines, `build.py` and its two SVGs · visible: `make doc-lint` and `make link-check` green, `git grep -ni biome -- ':!repos' ':!docs/tickets' ':!docs/research'` lists roadmap entry 38 alone | minimal | build | planned |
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

### Shape

Drafted by the `shaper` on a copy of the tree at `377bf6106a`; reviewed by a Rules and a Design pass.

**Already there:** Bun 1.5.0 is pinned. `bunfig.toml:7-43` holds `[fmt]`, `[fmt.sortImports]` and `[[fmt.overrides]]` (L1). The hook already runs the cheap checks first, `bun fmt --staged --check` then `make typecheck` (`.husky/pre-commit:2-3`). Fit's row for `.misc/lint/markdownlint-cli2.mjs` is done: `git grep -ni biome .misc/lint/markdownlint-cli2.mjs` finds nothing, since L1.2 rewrote its line 151. The root `package.json` has no `lint` script, so `bun lint` runs the linter itself (`package.json:16-18`). `.claude/worktrees` is gitignored (`.gitignore:44`), and `bun lint` skipped a planted `.claude/worktrees/probe/packages/bad.ts` with `==` in it ("No problems in 361 files").

**Decisions:**

1. **Rules changed.** `check-change-seen-failing` (`.claude/rules/tests/checks.md:3`, `"biome.json"` → `"/bunfig.toml"`) and `comment-says-why` (`.claude/rules/principles/comments.md:13`, `".misc/**/*.grit"` → `"/bunfig.toml"`).
   - Seen: `make review-rules PATHS=bunfig.toml` lists neither rule today and both after the edit.
   - Cost: none.
2. **Departure, decided.** The web's zone departs, for `apps/web` alone, from the decision of 2026-12-15 that folders are held by rules and review (Knowledge, 2026-12-19).
3. **The goal's visible check cannot pass as written.** After the deletion, `git ls-files | grep -iE 'biome|\.grit'` still lists `docs/research/biome-to-bun.md`, the research this lab lands. The check becomes "lists `docs/research/biome-to-bun.md` alone".
4. **Step size.** Commit (b) deletes 1,053 lines of config (`wc -l` of the four files: 5 + 767 + 148 + 133). Rail 5's ~400 limit counts code and tests, so no split is proposed.
5. **No first-of-kind row.** `[lint]` takes `[fmt]` (`bunfig.toml:7`) as its neighbour. No data-model row.
6. **Kinds never deferred: none.**
   - The one guard against server code in the browser stays, as the zone.
   - The zone and Biome both refuse `import`, `import type` and `import()` of `@app-template/packages/db` from `apps/web`. Both miss the type form `import('…').X` (seen on both).
7. **Commit (b) is green only with six path spans edited.** Deleting the files fails `make doc-lint` with 7 `missing-path` errors:
   - `docs/knowledge/architecture.md:631,654`
   - `docs/knowledge/tooling.md:25`
   - `docs/research/biome-to-bun.md:37,38,176`

   With each `.misc/lint/<file>` span written as `<file>`, `make doc-lint` exits 0. These six spans are the docs lines `one-change-per-commit` (green) forbids leaving to L4.
8. Commit (b) writes the final text of `tooling.md:18-29`, `architecture.md:627-638` and `:652-656`, once (the owner, L2.2: "1 a"); the three spans of `docs/research/biome-to-bun.md` lose their folder.
9. `make fmt` formats, fixes, then formats (the owner, L2.2: "2 ok"): `sort-type-constituents` reads a union's line breaks, so a fix before the format can leave a union `make lint` refuses.
10. The clauses that take the place of Biome's bans in `application/CLAUDE.md` (`:10`, `:14-17`, `:65`) and `apps/CLAUDE.md` (the `rest-api` bullet, the api folders' ring): each states what Biome refused until now, so review can hold it (the Intent: "held by `tsc`, the instructions and review").
11. **Assumed lines:** 6; the Rules pass tags 1, 2, 4, 5, 6 `decided` and 3 `open` (below).

#### Rows (unit · change · neighbour)

**Commit (a): the swap.**

- **`bunfig.toml`** · adds `[lint]` and `[lint.rules]` before `[fmt]`, as written below · neighbour `bunfig.toml:7-18` (`[fmt]` and its `ignorePatterns` form)
- **`Makefile`**
  - Deletes `:158-161`, the plugin-error comment and `BIOME = check`.
  - `lint` (`:163-171`) becomes `@bun lint $(if $(GITHUB_ACTIONS),-f github); status=$$?; bun fmt --check && exit $$status`: both tools run and the first failure's status is kept, as `fmt` keeps it, and in CI `bun lint` prints GitHub's annotations (`-f github` seen printing `::error file=…,title=eqeqeq::…` by the Design pass) · L2.3
  - `fmt` (`:173-174`) becomes `bun fmt; bun lint --fix --fix-suggestions; status=$$?; bun fmt && exit $$status`, L1's form for keeping the fixer's status · L2.2
  - `check` (`:130`) runs `lint` second, after `api-client-check`, the cheaper (0.14 s against 0.24 s) · L2.9
  - Neighbour: `Makefile:173-174`.
- **`.husky/pre-commit:1`** · `bunx biome check --staged --no-errors-on-unmatched` → `bun lint --staged` · neighbour `.husky/pre-commit:2`
- **`.github/workflows/ci.yml`** · `- lint BIOME=ci` (`:31`) goes, and `- lint` follows `api-client-check` (`:25`) · L2.9;, as the comment at `:16` says the list follows `check` · neighbour `ci.yml:25-32`
- **`.claude/rules/tests/checks.md:3`, `.claude/rules/principles/comments.md:13`** · decision 1 · neighbour `"/Makefile"` in each file (`checks.md:4`, `comments.md:10`)
- **`.claude/CLAUDE.md:46-50`** · the same five lines, keeping the file at 120 (the second line names `bun lint` in Biome's place):
  > The checks that refuse code: `package.json` `exports`, Bun's isolated linker, `tsc -b` references, `bun lint` by the `[lint]` of `bunfig.toml`, the Effect language service's overrides in `tsconfig.base.json`, and `make check`'s `migration-check` and `api-client-check`. A constraint beyond them is a rule held by review; the zone of `import/no-restricted-paths` holds only the folders its paths name, so a moved folder leaves it unseen.

  - `bun fmt --check` is not named (Knowledge).
  - The last clause was seen by the Design pass: with the zone's target set to `./apps/webx`, `apps/web/app/probe.ts` importing `@app-template/packages/db` passed ("No problems in 362 files", exit 0). The clause on `[[lint.overrides]]` waits for the step that adds the first override.
  - Neighbour: the line itself.
- **`application/CLAUDE.md`** · clauses, no new bullet · neighbour `application/CLAUDE.md:18-20`
  - `:10`: the entry `index.ts` imports no workspace and no `@effect/*` package.
  - `:14-19`: drop "each by a Biome override naming its file". Only `data/` imports `drizzle-orm`, and of the workspaces only `@app-template/kernel/data` and `@app-template/packages/{db,schema}`, no `@effect/*`; `services/` import no `@effect/*`, of `@app-template/kernel/llm` only `/llm/model`, neither `@app-template/kernel/config` nor `@app-template/packages/aws/queue`, and of `@app-template/kernel/data` no `Database…` name, `relations` or `migrationsFolder` · L2.7
  - `:29`: drop "and its Biome override".
  - `:65`: of `@app-template/packages/db` a service takes `DbTransaction` alone.
- **`apps/CLAUDE.md`** · neighbour `apps/CLAUDE.md:28`
  - `:20-21`: the clause "as the contract's check refuses the module entry it reads" becomes "as the layer reads the module's entry", the ban itself stated once, in the new bullet below (`one-home-per-requirement`). That check was Biome's `apps/rest-api/**` override.
  - `:40-41`: "the `apps/web/**` Biome override's allowed imports" → "the `except` of the web's zone in the `[lint]` of `bunfig.toml`".
  - New bullet under "The API contract": `rest-api` imports only `effect`, a module's model entry (`@app-template/application/<module>/domain`) and its own files, its tests aside; never a module's entry, which loads its services and the data layer.
  - New clause on the api's folders: Assumed 5.
- **`.claude/agents/reviewer.md:67`** · "which Biome and the Rules pass own" → "which `tsc`, `bun lint` and the Rules pass own" · neighbour: the line itself
- **`docs/knowledge/tooling.md`** · the lines on the commands this step changes (Assumed 2) · neighbour: L1.2's edit of the same file
  - `:18-19`: the lint config is the `[lint]` of `bunfig.toml`; `.misc/lint/` keeps markdownlint's and ShellCheck's.
  - `:46-47`: `make lint` and `make fmt` call `bun lint` and `bun fmt`.
  - `:667`: the hook row.
  - `:675-676`: CI, `lint` first, no `BIOME=ci`.
  - `:687-690`: the troubleshooting rows by `bun lint`'s messages (the zone's, the relative path's, `Dependency cycle detected.`).
  - `:692`: "after Biome" → "after `bun lint`".

**Commit (b): Biome removed.**

- **`biome.json`, `.misc/lint/biome.base.json`, `.misc/lint/biome-imports.grit`, `.misc/lint/biome-effect.grit`** · deleted (`git rm`)
- **`package.json`, `bun.lock`**
  - `bun remove @biomejs/biome` drops `package.json:20` and 23 lines of `bun.lock`. It leaves the catalog entry (`package.json:32`, `bun.lock:225`), which is deleted by hand, then `bun install`.
  - Seen: `grep -c biome package.json bun.lock` 0 and 0; `bun install --frozen-lockfile` "no changes".
  - Neighbour: `package.json:32-37` (the `tools` catalog).
- **`docs/research/biome-to-bun.md:37,38,176`** · each deleted path's span is written without its folder, as `missing-path` refuses it otherwise · L2.2
- `docs/knowledge/tooling.md:18-29` · The code's lint and format config is `[lint]` and `[fmt]` of `bunfig.toml`, read by `bun lint` and `bun fmt`, and a lint rule is written only there. `.misc/lint/` keeps markdownlint's and ShellCheck's configs and the rule filter, for what serves the repo. The paragraph about the Biome stub, extends and plugins (`:23-27`) goes. `:27-29` becomes "Markdown is markdownlint's alone: `bun fmt` ignores `**/*.md`." · `tooling.md:19-20` · L2.2
- `docs/knowledge/architecture.md:627-638`, adding a module, steps 3–5 · Step 3 becomes "**No lint entry.** A new module adds no line to `bunfig.toml`: `tsc -b` and review hold its imports"; its exception for role services goes, because `application/CLAUDE.md` holds it after L2. Step 4: "Review holds both entries (`module-publishes-a-small-surface`, linked as the step's line 4 links it today)". Step 5: "the web's manifest refuses the module (TS2307) with no edit" · `architecture.md:622-626` · L2.2
- `docs/knowledge/architecture.md:652-656`, the Boundary guards table · The three Biome rows become three `bun lint` rows, each reported by `make lint`, `pre-commit` and CI:
  - `no-restricted-imports`, one `regex` pattern in `[lint.rules]` of `bunfig.toml`: any `./` or `../` path.
  - `import/no-cycle`: a cycle of value imports (the old row's examples).
  - `import/no-restricted-paths`, one zone: in `apps/web`, a file of `packages/` other than `packages/ui`, by `import`, `export … from`, `export *` and `import()`.
  - The two tsc rows, the paragraph after the table and the paragraph on `apps/web` stay.
  - Neighbour: `architecture.md:657`
  - L2.2. The rest of `docs/knowledge/` is L4's.

#### The config

As it stands in `bunfig.toml` after L2.11, between `[install]` and `[fmt]` (`eqeqeq`'s option and `unicorn/no-abusive-eslint-disable` are L2.9's, `consistent-type-imports` and `no-restricted-syntax` L2.10's, the selector's fit L2.11's):

```toml
[lint]
ignorePatterns = ["repos/**", "apps/web/shared/api.generated.ts"]
maxWarnings = 0

[lint.rules]
"@typescript-eslint/consistent-type-imports" = ["error", { disallowTypeAnnotations = false }]
"@typescript-eslint/no-empty-object-type" = ["error", { allowInterfaces = "with-single-extends" }]
"@typescript-eslint/no-non-null-assertion" = "error"
"array-callback-return" = "error"
"eqeqeq" = ["error", "always", { null = "ignore" }]
"import/no-commonjs" = "error"
"import/no-cycle" = "error"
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
"no-restricted-syntax" = [
  "error",
  { selector = """\
    ImportExpression > Literal[value=/^[.]/], \
    ImportExpression > TemplateLiteral > TemplateElement:first-child[value.raw=/^[.]/], \
    TSImportType > Literal[value=/^[.]/], \
    CallExpression[callee.object.name=/^vi(test)?$/][callee.property.name=/^(mock|doMock|unmock|doUnmock|importActual|importMock)$/] > Literal.arguments:first-child[value=/^[.]/], \
    CallExpression[callee.object.name=/^vi(test)?$/][callee.property.name=/^(mock|doMock|unmock|doUnmock|importActual|importMock)$/] > TemplateLiteral.arguments:first-child > TemplateElement:first-child[value.raw=/^[.]/]\
    """, message = "import by the part's alias, #<part>/…, never a relative path" },
]
"no-self-compare" = "error"
"no-unreachable" = "error"
"unicorn/no-abusive-eslint-disable" = "error"
"vitest/no-focused-tests" = "error"
```

`vitest/no-focused-tests` is the owner's of L2.3, from `Later`: Options saw it refuse `describe.only` and `it.only`, miss `it.effect.only` and find 0 on the tree; its probe is run again in this step, as a row of Bans added.

Seen on Fit's variant of this config, with `kernel/data/migrations/**` still in `ignorePatterns`:
- `bun lint` printed "No problems in 361 files" and exited 0.
- `bun fmt --check` printed "All 399 files are formatted."
- `bun lint --print-config` maps `no-restricted-imports` to `@typescript-eslint/no-restricted-imports` on `.ts` files.

What each line saves (`behaviour-only-as-asked`):
- **`repos/**`:** without it `bun lint` exits 2 on `repos/drizzle/.oxlintrc.json` ("unknown field `lint-staged`").
- **`api.generated.ts`:** a finding there could not be fixed by hand, since `make api-snapshot` rewrites the file. It has 0 findings today.
- **`maxWarnings = 0`:** without it a warning-level rule passes the gate. `no-explicit-any` is a warning in Bun's set. Biome ran with `--error-on-warnings` (`Makefile:164`). Seen: a lone `(value: any)` probe gave "Found too many warnings (maximum: 0)", exit 1.
- **`allowInterfaces`:** without it `runtime/common/app-env.ts:34:18` fails (Assumed 3).
- **The eight bans:** each holds a ban Biome had, or the owner's zone.

No `[[lint.overrides]]`, no sorting rule, no `typeAware` and no `--no-script` (Knowledge).

#### Bans added

Each was planted alone in the copy, then removed. `bun lint -f unix` refused each with one finding of the named rule. Each probe was also refused by Biome at HEAD.

| Ban | Probe | `bun lint` finding |
|---|---|---|
| non-null assertion | `text!.length` | `@typescript-eslint/no-non-null-assertion` |
| a callback that returns on one path | `.map((n) => { if (n > 1) return n })` | `array-callback-return` |
| `==` | `a == b` | `eqeqeq` |
| CommonJS | `require('node:fs')` | `import/no-commonjs` |
| a cycle | two `#db/…` files that import each other | `import/no-cycle`, on both |
| a relative path | `import … from './db.client'`, `'../db/db.client'`, `export * from './db.client'` | `@typescript-eslint/no-restricted-imports` |
| self-compare | `a === a` | `no-self-compare` |
| unreachable code | a statement after `return` | `no-unreachable` |
| a warning | `(value: any)` | `no-explicit-any`, failing by `maxWarnings` |
| an empty interface | `export interface Probe {}` | `@typescript-eslint/no-empty-object-type` |
| the web | `apps/web/app` importing `@app-template/packages/db`, `import type` of it, `import('@app-template/packages/aws/s3')`, and `export *` of `@app-template/packages/config` in `apps/web/features` | `import/no-restricted-paths` |

`@app-template/packages/ui` from `apps/web/app` passes.

#### Bans removed

Each probe was refused by `bunx biome lint` at HEAD. After (a) it was run through `bun lint` and `effect-tsgo -b`, with these results:

| Ban (where Biome refused it) | After (a) | Held by |
|---|---|---|
| app → app (`apps/api` → `@app-template/workers`); packages → kernel | TS2307 | `tsc` |
| API contract → `@app-template/packages/db`, `drizzle-orm` | TS2307 | `tsc` |
| web → `@app-template/kernel/config`, `@app-template/application/chat/domain`, `@app-template/rest-api` (Biome's allow-list; the zone covers `./packages` alone) | passes `bun lint`, TS2307 (the Design pass) | the web's manifest (`apps/web/package.json:12-14`), `tsc` |
| kernel → application; a module's deep subpath by specifier | TS2307 before and after; Biome never refused these | `tsc` (unchanged) |
| API contract → a module's entry | passes | the new `apps/CLAUDE.md` bullet, review |
| domain → `drizzle-orm`, `@effect/platform-bun`, `@app-template/kernel/data`, `#chat/services/…` | passes ×4 | `application/CLAUDE.md:18-20`, review |
| model entry re-exports a policy (`domain/index.ts`) | passes | `module-publishes-a-small-surface`, review |
| module entry imports a workspace, re-exports a non-facade service | passes ×2 | the new `application/CLAUDE.md:10` clause, review |
| `data/` → services; `queues/` → services; adapters → services | passes ×3 | `application/CLAUDE.md:14-15`, review |
| queues → `drizzle-orm`; services → `drizzle-orm`, adapters, `relations` of `@app-template/kernel/data`, `DbClient` of `@app-template/packages/db` | passes ×5 | the new `:14-17` and `:65` clauses, review |
| the messager → `@app-template/kernel/config` (a per-file override) | passes | review |
| services' and domain's tests → adapters, `relations`, `@app-template/kernel/data` | passes ×3 | review |
| `kernel/data` → `@app-template/kernel/config` | passes | `kernel/CLAUDE.md:29`, review |
| a part's subpath (`#usage/…` from chat) | passes | `module-publishes-a-small-surface`, review |
| an api folder → another (`#api/usage/…` from `apps/api/chat`) | passes | the clause of Assumed 5, review |
| runtime → `@app-template/kernel/llm` | passes | `runtime/CLAUDE.md:8-12`, review |
| a relative path by `import()`, `import('./x').X`, `vi.mock('../…')` | passes ×3 | `.claude/CLAUDE.md:15-16`, review |
| Effect plugin: a nested call, a combinator over a service, `.pipe` on a service, `.use`, `=== undefined`, `fromNullishOr` + `orDie`, `.sort(lambda)` | passes ×7 | `effect-generator-form`, `effect-module-for-the-shape`, `flow-reads-in-run-order`, review |
| `noStaticOnlyClass` outside its override | passes | nothing, on purpose: `operations-grouped-by-meaning` asks for static-only groups |
| `noImportCycles`, `noCommonJs`, `useIterableCallbackReturn`, `noExplicitAny`, the web | refused | the bans added above |
| `useImportType` | TS1484 | `tsc` (Context; not rerun) |

Effect plugin, detail: of the sort probes, a subtraction comparator `(a, b) => a - b` is still refused by the Effect language service (`effect(preferEffectNumber)`); a `localeCompare` one passes.

#### Through the gate

```
bunfig.toml [lint] ──read by──▶ bun lint   exit 0 clean | 1 a finding or a warning | 2 a bad config
make lint  : bun lint ──status kept──▶ bun fmt --check             (0.26 s on the tree)
make fmt   : bun fmt ──▶ bun lint --fix --fix-suggestions ──status kept──▶ bun fmt
make check : api-client-check → lint → typecheck → link-check → migration-check → sh-lint → doc-lint → test
pre-commit : bun lint --staged → bun fmt --staged --check → make typecheck   (read-only)
CI matrix  : lint, then check's order (test as test-unit; test-e2e its own job)
```

#### Commits

**(a) `:wrench: chore(bun-lint): L2.<r> Lint with bun lint`**
- Reading order: `bunfig.toml`, `Makefile`, `.husky/pre-commit`, `ci.yml`, the two rules' `paths:`, `.claude/CLAUDE.md`, `application/CLAUDE.md`, `apps/CLAUDE.md`, `reviewer.md`, `tooling.md`.
- The message quotes each added ban's probe and each removed ban's Biome refusal and its holder afterwards (the tables above).
- It names `one-change-per-commit` and what Assumed 2's pick costs: until L4, `architecture.md` (Boundary guards, Known gaps, "Refused by"), `glossary.md:458`, `aws.md:301`, `database.md:404` and the roadmap name Biome's guards as current.
- Then `make check` green.

**(b) `:fire: chore(bun-lint): L2.<r+1> Remove Biome`**
- The four files, the catalog entry and `bun.lock`, and the six path spans.
- The message quotes `git ls-files | grep -iE 'biome|\.grit'` and `make doc-lint` exit 0.

No skeleton: neither commit adds a unit with a signature. Once (a) lands, the session asks the owner about the replays, since (a) changes a rule, a `CLAUDE.md` and an agent's definition (`toolkit-replays-on-the-owners-word`).

#### Examples

1. **The web stays out of `packages`.**
   - Given `apps/web/app/x.ts` with `import { DbClient } from '@app-template/packages/db'`,
   - When `make lint`,
   - Then `bun lint` refuses it with "the web ships to the browser: of the workspace it imports packages/ui alone" (`import/no-restricted-paths`). The same file importing `@app-template/packages/ui` passes.
   - Seam: `make lint`. Seen.
2. **A removed ban is held by review.**
   - Given `apps/rest-api/x.ts` with `import * as Chat from '@app-template/application/chat'`,
   - When `make lint` and `make typecheck`,
   - Then both pass. At (a)'s parent Biome refused it, and afterwards the new `apps/CLAUDE.md` bullet and the Rules pass hold it.
   - Seam: `make lint`, `make typecheck`. Seen.
3. **`make fmt` fixes what it can and keeps the failure.**
   - Given a file with two unused imports, `;` at line ends and `a === a`,
   - When `make fmt`,
   - Then the imports are gone ("Fixed 2 problems in 1 file"), the `;` too ("Formatted 1 file"), the self-compare stays, and `make` fails ("make: *** [fmt] Error 1").
   - Seam: `make fmt`. Seen.
4. **The hook judges the index before the type check.**
   - Given a staged `.ts` with `==`,
   - When the hook runs,
   - Then `bun lint --staged` exits 1 before `make typecheck`. With only a `.md` staged it prints "No staged files to lint" and exits 0.
   - Seam: `.husky/pre-commit`. The commands' exits were seen; husky was not run.

#### Visible check

```sh
bun lint; echo $?                            # 0
make lint                                    # exit 0
make check                                   # green, Docker running
git ls-files | grep -iE 'biome|\.grit'       # docs/research/biome-to-bun.md alone
```

The probes are quoted in (a)'s message.

#### Assumed

- **`[N:ai] Assumed:` 1. Which commit carries the lines that state what refuses code.**
  - (1) (a), with the swap: the `CLAUDE.md` clauses, `reviewer.md`, the rules' `paths:` and the `tooling.md` lines. (b) holds only the dead config, the dependency and the six path spans.
  - (2) (b), as the goal lists them. Then (a) leaves `.claude/CLAUDE.md:46-50`, `application/CLAUDE.md:16-17` and `apps/CLAUDE.md:20-21,40-41` naming Biome checks that nothing runs, for one commit.
  - Pick (1). It departs from the goal's wording for `one-change-per-commit` (whole).
- **`[N:ai] Assumed:` 2. Which `docs/knowledge/` lines L2 takes beyond decision 7.**
  - (1) The `tooling.md` lines on the commands this step changes, in (a), as L1.2 edited `tooling.md` for the format; the account of the guards stays L4's (`architecture.md` Boundary guards, Known gaps, the "Refused by" column, `tooling.md:576`, `glossary.md`, `aws.md`, `database.md`, the roadmap, `build.py`).
  - (2) None. L4 takes all, and the departure from `one-change-per-commit` (docs with the change) is named in (a)'s message.
  - Pick (1).
- **`[N:ai] Assumed:` 3. `runtime/common/app-env.ts:34`.** Carried open from Fit; this step writes the line.
  - (1) `allowInterfaces = "with-single-extends"` in `bunfig.toml`, Alchemy's own form.
  - (2) A type alias in `app-env.ts`.
  - (3) An inline disable in `app-env.ts`.
  - Pick (1).
- **`[N:ai] Assumed:` 4. `[lint] ignorePatterns`.**
  - (1) `repos/**` and `apps/web/shared/api.generated.ts`. `kernel/data/migrations/**` is dropped from Fit's sketch: it holds one `.sql` and one `.json`, which `bun lint` does not read (`bun lint --list-files` lists none of them).
  - (2) Fit's three patterns.
  - Pick (1), by `minimal-inside-each-unit` (no dead config).
- **`[N:ai] Assumed:` 5. The api folder's ring, which only `biome-imports.grit` held and no instruction line states.**
  - (1) A clause in `apps/CLAUDE.md`: an api folder reads of the api only its own files, and of the modules only its own module's entry and `/domain`.
  - (2) None, and a `Later` line.
  - Pick (1). Without it, `dependencies-point-one-way` binds no order there (its Applicability: "the order the project's instructions declare").
- **`[N:ai] Assumed:` 6. `reviewer.md:67`.**
  - (1) "which `tsc`, `bun lint` and the Rules pass own".
  - (2) "which the Rules pass owns".
  - Pick (1), since `tsc` and `bun lint` still refuse part of import direction.

The step's `Later` line on `make lint` stopping at its first failing tool stays open. Its `path:line` moves to the new `lint` recipe.

#### Unverified

- The hook run end to end through husky, and CI on GitHub.
- Context's claim that `bun lint` prints GitHub annotations by itself. With `GITHUB_ACTIONS=true` in this shell it printed its plain format, not `::error` lines.
- `make check` whole. In the copy after (b), `make lint`, `make typecheck` (exit 0), `make test-unit` (526 passed) and `make doc-lint` with the six spans (exit 0) were run. `api-client-check`, `migration-check`, `link-check`, `sh-lint` and `test-e2e` were not.
- `bun lint` and `bun fmt --check` on the exact `ignorePatterns` of Assumed 4. They were run with Fit's three patterns and with `repos/**` alone ("No problems in 362 files").
- `useImportType` → TS1484 (Context's run, not repeated).
- The rest of Biome's recommended preset, rule by rule.
- The wording of the new `CLAUDE.md` and `tooling.md` lines against `make doc-lint`'s width check.

Probes ran in `/private/tmp/claude-501/s/296360861757/scratchpad/L2-copy`, which now holds (a) and (b) applied, the six doc spans and no probe files. The probe lists are `/private/tmp/claude-501/s/296360861757/scratchpad/probe-tools/plant.py` and `/private/tmp/claude-501/s/296360861757/scratchpad/probe-tools/plant2.py`.

### Notes

- `[N:ai]` The Shape's review, Rules and Design, each fixed in the Shape: the web's other workspaces as a row of Bans removed; `.claude/CLAUDE.md`'s clause on a moved folder kept, for the zone; `apps/CLAUDE.md:20-21` not repeating the new bullet; (a)'s message naming `one-change-per-commit` and the docs left to L4; the new `CLAUDE.md` clauses named in Decisions. `[lint]`'s `ignorePatterns` sits first and on one line where `[fmt]`'s is a list after the options: `bun fmt` prints `bunfig.toml`, so the tool decides.

- `[N:ai] Reviewed to L2.6`
- `[N:ai]` The review of L2.5 and L2.6, Intent, Hunt and two Rules, each finding then checked by a second agent (11 confirmed, 1 refuted). Fixed in L2.7: `application/CLAUDE.md:18` said a service takes the tables and the bucket alone of `kernel/data`, false of six store services (the Shape's row, from Fit, redrawn above); Biome's lists of what `services/` and `data/` import had no home; `apps/CLAUDE.md`'s api ring caught `__tests__`; `tooling.md:19` held a requirement; four false facts of the two messages, corrected in L2.7's. Refuted: the zone passing `import('@app-template/packages/aws')`, a specifier that does not resolve and `tsc` refuses.
- `[N:ai] Assumed:` (the implementer's) the api ring is a bullet of its own; three troubleshooting rows for Biome's four; "no `Database…` name", as Biome's pattern was unanchored; no exception of `kernel/config` for the replier and the context builder, stricter than Biome, as no service imports it today; `/llm/model` admitted for every service, looser than Biome for the messager and the title generator.
- `[N:ai]` Applied in L2.9, the owner's "ok": `"eqeqeq" = ["error", "always", { null = "ignore" }]`, as `make fmt`'s `--fix-suggestions` rewrote `x == null` to `x === null`.
- `[N:ai]` Applied in L2.9, the owner's "ok": `unicorn/no-abusive-eslint-disable`, so an `eslint-disable` comment names its rule.
- `[N:ai]` Applied in L2.9, the owner's "ok": `api-client-check` before `lint` in `check` and the CI matrix.
- `[N:ai]` L2.10, the owner's "Pick what is important and fix, what is not skip" over the open `Later` lines: the relative-path ban's three other forms by `no-restricted-syntax`, and `@typescript-eslint/consistent-type-imports` (`disallowTypeAnnotations = false`) for a class imported only as a type; four stale links of `apps/web/node_modules/@app-template/` removed by the session, after which the web importing `@app-template/kernel/config` gets TS2307 in the main checkout. Skipped as L5's: `make fmt`'s help on key order, the `Config.all` claim.
- `[N:ai]` The review of L2.9 and L2.10, Hunt and Rules, each finding checked by a second agent. Fixed in L2.11: the selector refused a type argument `'./a'` and `vi.stubEnv('.FOO', …)`, and passed a relative path in a template literal and under `vitest.`; 13 relative forms refused and 12 others passing on its probe. These lines of `lab.md`, which the two rounds left behind, are this round's. Two findings are `Later` lines.

### Output

## L3 — Sorted union and intersection members

### Shape

Drafted by the `shaper` on a copy of the tree at `377bf6106a`; reviewed by a Rules and a Design pass.

Every `path:line` and count below comes from a copy of `HEAD` (`377bf6106a`). Before drawing anything I added Fit's `[lint]`, `[lint.rules]` and `[[lint.overrides]]` to that copy, without `sort-keys`, `sort-vars` or `sort-type-constituents`, to stand in for the tree L2 leaves. L2 does not exist yet, so **recheck each `path:line` and count when the step runs**. On that L2 state `bun lint` printed "No problems in 361 files" and `bun fmt --check` printed "All 399 files are formatted."

Already there: nothing finds a `sort-vars` case in today's tree. With the rule on, `bun lint -f unix` reported 80 findings, all of them `sort-type-constituents` (72 unions, 8 intersections) in 45 files. No hand edit is needed: L2's `make fmt` (`bun lint --fix --fix-suggestions`, then `bun fmt`) sorts all 80 (see `Assumed:` 1).

Decisions:
1. Rules departed from or changed: none. The step changes 46 files, +97 −95, well under the ~400-line step limit. After L2 moves the `paths:` of `check-change-seen-failing` (decision 2 in Fit) to `bunfig.toml`, that rule loads here. Each ban this step adds was planted in a probe and seen refused (see `Examples:`).
2. First of its kind, or a data-model row: none. Both `[lint.rules]` lines follow the L2 lines next to them, and the code change is a tool's output, committed as L1.2 committed the formatter's.
3. Kinds that are never deferred: none. Every reordered member is a type, and a type is erased at run time. A `Bun.Transpiler` (`loader: 'ts'`) comparison of each changed file against its parent gave `same 45 / 45`. The OpenAPI snapshot test in the unit run passed, `make api-client-check` exited 0, and no file under `apps/rest-api` or `apps/web`, and no snapshot file, changed (`git diff HEAD~2 HEAD --stat -- apps/rest-api apps/web` printed nothing). An error union's order changes only in a signature as it is written and shown, e.g. `Effect.Effect<void, ChatAssistantError | RunNotFoundError | RunStartedError>`.
4. Fit was wrong about the two places `--fix` leaves. Fit said comments sit between their members; they do not. Each union is followed by a doc comment on the next declaration, and Bun 1.5.0 then refuses plain `--fix`. A probe showed this: `type R =\n  | B\n  | A` followed by `/** doc */` stayed reported under `--fix`, and the same file without the doc comment was fixed.
5. `Assumed:` lines: 2; the Rules pass tags the first `open`, the second `decided` (`comment-says-why`).

**Rows** (unit · change · neighbour)

- `bunfig.toml` `[lint.rules]` · adds `"@typescript-eslint/sort-type-constituents" = ["error", { caseSensitive = true }]` after `no-non-null-assertion` (the option is the owner's, L2.3: "OK too"; it sorts as `sort-vars` and `[fmt.sortImports]` do, and moves one more union, `packages/aws/queue/queue-poll.ts:107`, `R | Scope.Scope | SQSService`, as the Design pass saw · L3.3) and `"sort-vars" = "error"` after `no-unreachable`, with default options (`bun lint --explain`: `caseSensitive = false`, unions and intersections both checked, named types first, `null`/`undefined`/`void` last) · the rule lines of L2 next to them: `bunfig.toml:13` (`no-non-null-assertion`) and `bunfig.toml:32` (`no-unreachable`) in the copy. After `bun fmt` they sit at `:14` and `:33`, and `bun fmt --check bunfig.toml` passes.
- Source, once · `make fmt` sorts the members of 80 unions and intersections in 45 files, +95 −95 (32 source files, 13 test or e2e files). The modules touched are `application/` 28, `packages/` 7, `apps/` 3, `kernel/` 3, `scripts/` 3 and `runtime/` 1. The largest change is `packages/aws/queue/queues.ts`, with 10 findings, e.g. `S | ROut` → `ROut | S` and `K & Admitted<Q, H, K>` → `Admitted<Q, H, K> & K`. The two places plain `--fix` leaves are `application/core/chat/services/run/run-store.service.ts:14` (`RunWhere`: its two `Types.Simplify<…>` members swap, its inner `Pick` keys are sorted) and `scripts/__tests__/worktree/remove-worktree.command.test.ts:32` (`Refusal`: `FlociImageMismatchError | WorktreeCurrentError | WorktreeDirtyError | WorktreeMainError | WorktreeNestedError`) · L1.2 (`ce09ef54d6`, "Format the tree with bun fmt"), a tool's output committed whole.

**Commit**: one, `:rotating_light: chore(bun-lint): L3.2 Sort union and intersection members`. It holds `bunfig.toml` and the 45 files `make fmt` rewrites. Its body gives the reading order (`bunfig.toml`, then `packages/aws/queue/queues.ts`, then the rest by path) and states what the two rules add: without them, a new union or a new multi-variable declaration lands in any order, against the Intent's "kept sorted"; then `Refs: docs/tickets/2026-12-19-1057_bun-lint/`. `sort-vars` finds no case today, so the subject names no declaration.

**Examples:**
- Given `export type Status = 'open' | 'closed'` and `export type Both = { b: 1 } & { a: 1 }` in a planted `packages/probe/probe.ts`, when `bun lint packages/probe -f unix` runs, then it exits 1 with two `[Error/@typescript-eslint/sort-type-constituents]` findings. Without the two new lines the same probe printed "No problems in 1 file" and exited 0. Seam: `bun lint` on the probe, which is removed afterwards.
- Given `const b = 1, a = 2` in the same probe, when `bun lint` runs, then it reports `[Error/sort-vars]` "Variables within the same declaration block should be sorted alphabetically". It passed without the line. Seam: the same.
- Given `RunWhere`'s unsorted union followed by `/** A user's Runs … */`, when `make fmt` runs, then the members are sorted, the doc comment stays, and a second `make fmt` changes nothing. Seen with the commands `make fmt` runs: `bun lint --fix --fix-suggestions` then `bun fmt` (6 files formatted). The result was byte for byte the hand-edited tree (`git diff HEAD` empty), and a second pass of both commands printed "No problems in 361 files" and "Formatted 0 files, 399 unchanged". Seam: `make fmt` over the tree.

**Visible check:** `bun lint` exits 0 ("No problems in 361 files", seen), and `make check` is green, the e2e run included. In the copy I ran these pieces: `effect-tsgo -b` exit 0, `bun --bun vitest run --project unit` 526 passed in 83 files, `make api-client-check` 0, `bun fmt --check` "All 399 files are formatted.", `bun lint` 0.

**Assumed:**
- `[N:ai] Assumed:` open. How are the two places plain `--fix` leaves sorted? (a) By two hand edits at `run-store.service.ts:14` and `remove-worktree.command.test.ts:32`, as the goal says. (b) By L2's `make fmt`, whose `--fix-suggestions` sorts them and keeps the doc comment. Both give the same bytes, as seen. Pick: (b). It departs from no rule, only from the goal's wording.
- `[N:ai] Assumed:` open. `RunWhere`'s doc (`run-store.service.ts:9-13`) names the read by id first, while the sorted union now lists the read by statuses first. (a) Leave the doc. (b) Swap its two clauses. Pick: (a). The doc is still true, so `comment-says-why` does not ask for a change.

Not checked: `make check` as a whole: `doc-lint`, `link-check`, `migration-check`, `sh-lint` and the e2e run (needs Docker).

Unverified:
- `RunWhere`'s new order: the rule compares the source text with its line breaks (the Design pass, shown: a union `bun fmt` joins onto one line is reported after `bun lint --fix` then `bun fmt`), so a reflow can flip an order; L2's decision on `make fmt`'s order answers it.
- Whether Bun has an upstream issue for "a doc comment after the union blocks `--fix`" was not searched.
- Whether L2 lands `make fmt` exactly as `bun lint --fix --fix-suggestions` then `bun fmt` is taken from Knowledge (2026-12-19), not seen. The copy ran those two commands directly.

The copy is `/private/tmp/claude-501/s/296360861757/scratchpad/L3-copy`. Its working tree matches its last commit, which holds the L3 result.

### Notes

- `[N:ai]` The Shape's review, Rules and Design, each fixed in the Shape: the commit's subject (no declaration is sorted, 8 intersections are), its `Refs:` paragraph, the second `Assumed:` line's citation. Seen by the passes: the tables' `sort-keys` override does not drop the two new rules on a `*.table.ts` file; `Admitted<Q, H, K> & K` (`packages/aws/queue/queues.ts:217,302`) refuses in both orders under `tsc` 7.0.2.
- `[N:ai] Reviewed to L3.4`
- `[N:ai]` The review of L3.4, Intent, Hunt and Rules, each report checked by a second agent: Intent and Rules none; Hunt two, both confirmed, neither changing a line of the range (no reordered intersection holds overloads; no comment line is deleted). In this tree `queue-poll.ts:107` was reported under both settings of `caseSensitive`, which changed its order alone.
- `[D:ai]` **The rule reorders an intersection of function types, which are overloads.** `((b: 'x') => 'specific') & ((a: string) => 'general')` is rewritten by `bun lint --fix` with its members swapped, and `ReturnType<…>` changes; the file compiled before and fails after (`effect-tsgo --noEmit --strict` on a probe, twice). (1) `checkIntersections = false`, seen leaving the probe and still reporting unions; the 8 intersections sorted in L3.4 stay as they are. (2) As it is. Recommended: (1). **Leave intersections unsorted?**
- `[D:ai]` **`make fmt` deletes the comments inside a union.** A union with a comment between its members is reported with a suggestion, "Sort constituents of type (removes all comments)", and `--fix-suggestions` applies it: `'z' /* zz */ | 'a'` became `'a' | 'z'`, a member's doc comment moved to another member, exit 0. Plain `--fix` leaves such a union reported. (1) `make fmt` applies suggestions with this one rule off, then plain `--fix`: `bun lint --fix --fix-suggestions --rule '@typescript-eslint/sort-type-constituents: off'`, then `bun lint --fix` (the `--rule` form is in `bun lint --help`; the pair is not yet run). (2) Drop `--fix-suggestions`, against the owner's `[D]` on unused imports. (3) As it is. Recommended: (1). **Keep comments, the union then sorted by hand?**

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
- `[N:ai]` L1's `Assumed:` lines, unstruck at its close: in `make lint`, `bun fmt --check` runs
  after Biome; `biome.base.json` keeps its dead `formatter` options until L2 deletes the file;
  `tooling.md` says `bun fmt` ignores `**/*.md` and quotes `bun fmt --check`'s plural message.
- `[N:ai]` Two `Assumed:` lines Fit tags open stand unstruck: `allowInterfaces` for `app-env.ts:33`, roadmap `Later` 1164 left.

## Later

- `make fmt`'s help text saying that key order is the author's, as `sort-keys` has no fix (taken by the owner, L2.3, for L5);
  `Makefile:173`.
- The Design pass's claim that sorted keys change behaviour where `Config.all` takes a record
  (`kernel/config/app-env.ts:62`): claimed, not run; the guess is that only the setting named
  first in a failure changes.
- `make fmt` still rewrites `x == undefined` and `x == void 0` to `===`, as `eqeqeq` ignores `null` alone (the Hunt pass of L2.9's review, shown); written `== null`, both values match; `bunfig.toml`, `Makefile`, the `fmt` recipe.
- The fix of `consistent-type-imports` turns an import used only as a type into `import type`, which under `verbatimModuleSyntax` no longer loads the module at run time; a module imported for its side effect and named only in a type would lose it: claimed, not run; the tree has 0 findings; `bunfig.toml`.
- `docs/knowledge/tooling.md:684`, the troubleshooting row of a relative path, quotes the declaration ban's message alone, not `no-restricted-syntax`'s.
