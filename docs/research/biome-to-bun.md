# Biome to Bun: lint and format

**What moving lint and format off Biome to Bun's built-in `bun lint` and `bun fmt` keeps,
loses and drops, checked on 2026-12-15 and again on stable Bun 1.5.0 on 2026-12-19; the ticket
that acts on it is [the lab `bun-lint`](../tickets/2026-12-19-1057_bun-lint/lab.md).** The owner
decided the direction on 2026-12-15: Bun's linter and formatter, and architecture constraints
held by `.claude/rules/` and review, not by lint configuration. What the second check found is
in [On stable 1.5.0](#on-stable-150); where it differs from a line of the first, that line says
so.

Words used below:

- **`bun lint`:** Bun's built-in linter, oxlint's rules (oxc 1.87) compiled into the `bun`
  binary, configured in `bunfig.toml` (`[lint]`) or by a `.oxlintrc.json` it reads as is.
- **`bun fmt`:** Bun's built-in formatter, Prettier's options and output (`[fmt]` in
  `bunfig.toml`, or a `.oxfmtrc.json`).
- **Guard:** a lint rule that enforces an architecture constraint (which folder may import
  which); [Boundary guards](../knowledge/architecture.md#boundary-guards).

The first check's runs were on a copy of the tree in a scratch folder, with a canary `bun`
binary downloaded beside it; the second's on copies made by `git archive HEAD` at `b90981661c`,
with the host's `bun` 1.5.0. The repository was not changed by either.

## Where Bun stands

- **Stable Bun 1.5.0 has both commands.** It shipped on 2026-12-18
  ([release notes](https://bun.com/blog/bun-v1.5)); `bun lint --rules` lists 1,048 rules. Stable
  1.4.5 had `bun fmt` alone: there `bun lint` was compiled out of release builds
  (`IS_ENABLED = IS_CANARY`, `src/runtime/cli/lint_command.rs:22` at tag `bun-v1.4.5`).
- **The second migration is near zero.** Bun's guide
  ([migrate from oxlint](https://bun.com/guides/lint/migrate-from-oxlint)): `bun lint` "reads
  your .oxlintrc.json and reports the same problems as oxlint 1.87". On the whole tree the canary
  `bun lint` and oxlint 1.98 gave identical findings for one `.oxlintrc.json` (`diff` empty).

## What we use in Biome, and whether we need it

Our setup: `biome.json` → `biome.base.json` (777 lines, 21 path overrides),
`biome-imports.grit` (166) and `biome-effect.grit` (133), run by
`make lint` and `make fmt`. Verdicts: **keep** (lint keeps it), **rules** (moves to
`.claude/rules/`, held by review), **drop** (nothing needs it).

| Biome feature | Verdict | Bun counterpart, or why it goes |
|---|---|---|
| Formatter (2 spaces, width 100, single quotes, no semicolons) | keep | `bun fmt`, same options |
| `organizeImports` groups | keep | `[fmt.sortImports]`: same groups, other order inside one |
| `recommended` preset | keep | Bun's default set (ESLint and typescript-eslint recommended) |
| `noExplicitAny` | keep | `@typescript-eslint/no-explicit-any`, a warning by default |
| `noImportCycles` | keep | `import/no-cycle`; resolves `#` subpaths, skips type cycles |
| `--error-on-warnings` | keep | `maxWarnings = 0` |
| Relative-import ban (`.grit`) | keep | `no-restricted-imports` with one regex, no plugin |
| Effect idioms (`biome-effect.grit`, most) | keep or rules | `no-restricted-syntax` selectors, or a rule |
| `useImportType` | drop | `verbatimModuleSyntax` already fails with TS1484 |
| `noCommonJs` | drop | no `require` or `module.exports` in the code |
| `useIterableCallbackReturn` | drop | Bun's default `no-unused-expressions` catches the main case |
| `noStaticOnlyClass`, off by path | drop | it refuses the design our rules prescribe |
| `=== undefined` check (`.grit`) | drop | two drizzle and Effect rules prescribe that form |
| Packages and apps ring (`.grit`) | drop | workspace isolation and `tsc -b` already fail with TS2307 |
| A module's deep subpaths (`.grit`) | drop | `exports` lists no deep subpath |
| Plugin-error grep in the Makefile | drop | Bun exits 2 when a plugin throws |
| Path overrides (`noRestrictedImports`, 15) | rules | see below |
| Part, runtime and api-folder rings (`.grit`) | rules | see below |

**Why the guards go to rules rather than to Bun.** They port, at a cost the first run measured:
`no-restricted-imports` cannot read the linted file's own path, as Grit's `$part` does, so the
ring and part checks need a JS plugin (140 lines); an override replaces a rule's options rather
than merging them, so each of 15 blocks repeats the shared bans; a `#…` pattern is a gitignore
comment and matches nothing, so groups become regexes. `biome.base.json` changed in 47 commits
since 2026-11-03, 28 of them on 2026-12-14 and 15, mostly paths rewritten after folders moved.

**What the guards' move needs.** Rules exist for module entries, the runtime ring, another
module's `/queues` and a module's subpaths. None yet for: `drizzle-orm` only in a module's
`data/` and in `kernel/data`; no `@effect/*` in services and domain; a module's `data/` imports
none of its other layers; the API contract's imports; queues and adapters. They are stated today
only in [architecture.md](../knowledge/architecture.md) and the rules of `.claude/rules/`.

**One check is left with nothing mechanical behind it:** a part's subpath imported from another
part (`#usage/*` from chat). `application/package.json` maps `#usage/*` for the whole workspace,
so TypeScript allows it; only review would hold it.

## What Bun adds that Biome lacks

- **No dependency.** Both commands are in the `bun` binary; `@biomejs/biome` leaves the
  catalog. `markdownlint-cli2` stays: `bun fmt` pads Markdown tables past our width.
- **ESLint's plugin API,** without the `eslint` package: any npm ESLint plugin or a local one.
  `@effect/eslint-plugin` 0.3.2 runs but does not fit: its main rule forbids
  `import { Effect } from 'effect'`, the form of 204 of our files.
- **Rules on real types** (`--type-aware`, 62 typescript-eslint rules) from `bun check`. On our
  tree the default type-aware set (23 of the 62) found 17 small problems on 1.5.0, nearly all
  in tests and fakes. It adds about 1 s and 1 GB of memory and does not replace
  `make typecheck`: a floating Effect is caught by `@effect/language-service`, which
  `bun check` does not load ([On stable 1.5.0](#on-stable-150)).
- **Three fix levels:** `--fix` (keeps behaviour and comments, never writes a file that no
  longer parses), `--fix-suggestions`, `--fix-dangerously`; plus `--fix-type` and
  `--fix-dry-run`. Biome has `--write` and `--unsafe`.
- **A suppression baseline file** (`eslint-suppressions.json`) where Biome writes
  `biome-ignore` comments; we have none of either today.
- **`--doctor`, `--print-config <file>`, `--report-unused-disable-directives`,** and TOML
  formatting.

Not a reason either way: **speed.** Biome takes 4.6–9.8 s on our tree (three runs each in two
checks on 2026-12-19, the machine loaded), almost all of it in the two GritQL plugins; without
them it takes 0.5–0.8 s, `bun lint` 0.02 s, or 0.3–0.5 s with `import/no-cycle`.
Both have `--staged`, `--changed`, GitHub annotations, `package.json` sorting
and import sorting.

## What we lose

- **The editor's language server.** `bun lint --lsp` is an error and `bun fmt` has none. The
  repository configures no editor, so the loss is personal; the oxc extension (oxlint and oxfmt
  installed as dev dependencies) restores it.
- **JSON and CSS lint.** `bun lint` reads JS and TS only; `json/*` rules need an
  `eslint.config.js`. We have 28 JSON files and no CSS.
- **GritQL.** `no-restricted-syntax` (esquery selectors) or a JS plugin replaces it.
- **Four seeded violations.** Of 30 seeded in the first run, Biome caught 30, the full port to
  `bunfig.toml` 26: an `import()` and a name-less side-effect import past
  `no-restricted-imports`, `arguments.length`, and `Effect.orDie(repo?.find(1))` (an optional
  call is a `ChainExpression`). With the guards in rules, only the last two still matter.
- **Biome's output, once.** `bun fmt` prints Prettier's layout. On 1.5.0, with the three
  options that match Biome's and no import sorting, 6 files differ; with the import groups the
  owner chose, 108 ([On stable 1.5.0](#on-stable-150)). Biome puts `run.model` before
  `run-move`, Bun the reverse, and no option of `bun fmt` changes it.
  YAML needs an override, `singleQuote = false`, as Biome formats our
  workflow files today.

## On stable 1.5.0

Checked on 2026-12-19 by four researchers, each claim rerun by a second one on a copy of its
own (49 of 60 confirmed as written, 11 in part, none refuted; the figures below are the second
run's where the two differ).

**The owner's answers that day.** The two GritQL plugins are not ported to lint, which the
decision of 2026-12-15 already implied. Import order is `[fmt.sortImports]` with groups for
Effect, Alchemy, the workspace and the `#` aliases, not the `eslint-plugin-perfectionist`
package: the plugin runs under `bun lint` as JavaScript and reproduces Biome's order with no
file changed, but `bun add` installs `eslint` as its peer unless `[install] peer = false` is
set for the whole project. The package is not installed; where Bun has a counterpart of one of
its rules, that is used:

| perfectionist rule | In Bun 1.5.0 | On our tree |
|---|---|---|
| `sort-imports`, `sort-named-imports` | `[fmt.sortImports]`, which also merges duplicates | 108 files change once |
| (none: `package.json` keys) | `[fmt] sortPackageJson` | accepted, not run |
| `sort-union-types` | `typescript/sort-type-constituents` | 80 findings in 45 files |
| `sort-objects` | `eslint/sort-keys` | 1,249 findings in 202 files |
| `sort-exports`, `sort-classes`, `sort-modules`, `sort-interfaces` | none | — |

The first two rows are taken. The next two are open: a union of literals often has an order
that means something (a Run's statuses), and `sort-keys` reorders the columns of every
`*.table.ts` and the fields of `Schema` classes, most of its findings being in tests.

**Everything fits in `bunfig.toml`.** `[lint]` takes `[lint.rules]` with options,
`[lint.categories]`, `[[lint.overrides]]` (`files`, `excludeFiles`, `rules`, `globals`,
`settings`), `ignorePatterns`, `maxWarnings`, `plugins`, `typeAware`; an unknown key, rule or
option name exits 2. What it cannot hold: `env`, `extends`, the `json/*` and `markdown/*`
rules (`needs an ESLint config`), and Effect's oxlint preset (`effecttsgo`), which is a patched
oxlint binary and is refused in every form (`Unknown plugin: 'effecttsgo'`).

**`repos/` must be ignored by both commands.** Without it `bun lint` exits 2 on
`repos/drizzle/.oxlintrc.json` (`unknown field 'lint-staged'`), and `bun fmt --list-files`
names 30,429 files instead of 655.

**The type gate stays on `make typecheck`.** One file seeded with `new Date()` in an Effect, a
dropped `Effect.log`, a dropped Promise and `const n: number = 'x'`:

| Checker | Reported |
|---|---|
| `effect-tsgo -b` | `globalDateInEffect`, `floatingEffect`, TS2322 |
| `bun check` | TS2322 |
| `bun lint --type-aware --type-check` | `no-floating-promises` on the Promise, TS2322 |

`bun lint --env-info` names TypeScript 7.1.2 where the catalog then pinned 7.0.2. On a fresh tree
`bun check` and `bunx --package typescript@7.1.2 tsc -b` gave the same 21 errors, 6 of them
TS2883 in the apps' layers (17 once `node_modules/.cache/tsc` exists), so they were the newer
compiler's. The catalog pins 7.1.2 since 2026-12-26, and what mends a TS2883 is in
[tooling.md › Troubleshooting](../knowledge/tooling.md#troubleshooting).

**The formatter.** The settings that match `biome.base.json`, and the groups chosen:

```toml
[fmt]
printWidth = 100
semi = false
singleQuote = true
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

- Without `**/*.md` it rewrites 235 Markdown files; without the override, the workflow files'
  quotes.
- With no `[fmt.sortImports]`, 5 TypeScript files differ from Biome's layout and no option
  removes that: a long template literal (`chat-assistant.llm.ts`), `interface … extends`
  (`message-queue.ts`, `app-env.ts`), a hugged last arrow (`s3.client.ts`), a method chain
  (`db-column.ts`).
- With the groups above 108 files change; with Biome's four groups, 62. `elementNamePattern`
  is a glob here (a regex in the plugin): `@effect-aws/*` stays external. `ignoreCase` orders
  paths only; names inside `{ }` are always sorted without case. A type import sorts before
  the value import of its source. `type`, `alphabet` and `specialCharacters` are refused.
- `bun fmt` reformats `bunfig.toml` too, so its arrays are written one item a line, as above.
- `perfectionist/sort-objects` would give 1,400 findings and reorder the columns of
  `kernel/data/**/*.table.ts`; no sorting rule beyond imports is proposed.

**Fix-all.** On one file with nine planted violations, `bun lint --fix --fix-suggestions` then
`bun fmt` gave the bytes of `biome check --write --unsafe`, and a second run changed nothing;
`bun fmt` first leaves the file needing a format. The rules it took: `prefer-const`,
`no-extra-boolean-cast`, `prefer-exponentiation-operator`, `dot-notation`, `no-unused-vars`,
`@typescript-eslint/consistent-type-imports`, `@typescript-eslint/prefer-optional-chain`.
Three traps:

- `import/no-duplicates` at its defaults merges `import type { A }` and `import { B }` into
  `import type { A , B }`, which tsc refuses (TS1361); `{ "prefer-inline" = true }` writes
  `import { type A, B }`.
- The rule `bun/format` with `consistent-type-imports` and `sortImports` turns an import used
  as a value into `import type`, and lint then reports nothing; it stays off, and
  `bun fmt --check` is the format gate.
- `unicorn/prefer-set-has`, which the `perf` category turns on, rewrites code Biome leaves.

**Guards, were they wanted.** `import/no-restricted-paths` is native and judges the file an
import lands on, `#chat/…` and `@app-template/…` included, so the 140-line plugin of the first
check is not needed for the rings; it misses `vi.mock('…')` and the type `import('…').X`, and
was not run with `except` over the whole tree. Five `no-restricted-syntax` selectors caught
five of `biome-effect.grit`'s idioms and missed three (`Repo.pipe(Effect.flatMap(…))`, a
dotted service, the `pipe(…, Effect.fromNullishOr, Effect.orDie)` lookup). A local plugin
(`plugins = ["./lint/plugin.ts"]`) loads with no `eslint` installed and reads
`context.filename`.

**Wiring.**

- `bun lint --staged --fix` and `bun fmt --staged` fix a fully staged file and stage it again;
  for a partly staged one they write nothing and exit 2. The hook today
  (`bunx biome check --staged`) rewrites nothing.
- `bun lint` prints GitHub annotations by itself under `GITHUB_ACTIONS`; `bun fmt --check`
  prints file names. One entry of the CI matrix changes.
- A `package.json` script named `lint`, `fmt` or `check` runs in place of the built-in
  command (`--no-script` passes it by); no tracked `package.json` has one.
- With `maxWarnings = 0` Bun's default set fails today's tree on one warning,
  `@typescript-eslint/no-empty-object-type` at `runtime/common/app-env.ts:33`.
- No `biome-ignore` comment exists in code; `bun lint` would not read one.

## Options

| Option | Starts | Cost | Second step |
|---|---|---|---|
| A. Wait for stable `bun lint` | 1.5.0, date unknown | nothing until then | the whole move at once |
| B. `bun fmt` now, Biome lint until 1.5.0 | now | `make lint` runs `biome lint`, not `check` | swap lint at 1.5.0 |
| C. oxlint and `bun fmt` now, `bun lint` at 1.5.0 | now | `oxlint` dev dependency | one Makefile line, `bun remove oxlint` |
| D. Canary `bun` for lint | now | a second, unreleased `bun` for every tree and CI | move to stable |
| E. Keep Biome | — | the guards stay configuration, against the decision | — |

**The owner's choice (2026-12-15):** D, at a time of the owner's choosing: the ticket starts
with Bun moved to a canary that has `bun lint`, and is tested there; B and C are not taken.
Stable 1.5.0 ended the choice on 2026-12-19: the pin moves to it, which is option A's second
step.

**Where the config lives decides the defaults.** In `bunfig.toml` (`[lint]`) `bun lint` runs
Bun's native set: `no-explicit-any` on, `no-restricted-syntax` native. Given a
`.oxlintrc.json` it runs oxlint's: `no-explicit-any` off unless listed. On 1.5.0
`no-restricted-syntax` is native under both. The config goes into `bunfig.toml`; where both
exist, the file is the base and `[lint]` is applied over it.

**The minimal config,** once the guards are rules, as `[lint]` in `bunfig.toml` (not run as a
whole; each line was run on its own). `[fmt]` is in [On stable 1.5.0](#on-stable-150).

```toml
[lint]
ignorePatterns = ["repos/", "kernel/data/migrations/", "apps/web/shared/api.generated.ts"]
maxWarnings = 0

[lint.rules]
"@typescript-eslint/no-non-null-assertion" = "error"
"import/no-cycle" = "error"
"no-restricted-imports" = ["error", { patterns = [{ regex = "^\\.\\.?/", message = "import by folder" }] }]
# the Effect idiom selectors, if they stay in lint
```

## Open questions

- Whether the Effect idiom checks stay in lint (`no-restricted-syntax`) or move to a rule.
- Whether `import/no-cycle` stays the one structural check in lint (review misses a cycle of
  four files, and a cycle breaks module loading), as proposed.
- Whether the part-subpath import may rest on review alone, or keeps a one-rule JS plugin.
- Whether the web boundary, the costliest guard to break (server code shipped to the browser),
  keeps one `no-restricted-imports` override.
- Whether the editor matters enough to keep oxlint and oxfmt installed after the swap.
- New checks no tool runs today: `vitest/no-focused-tests`, `vitest/no-identical-title`
  (`bun:test/no-focused-tests`, on by default, does not see `@effect/vitest`'s `it.only`).
- Whether the pre-commit hook fixes (`--staged --fix`, which refuses a commit with a partly
  staged file) or only checks, as it does today.
- Whether `typeAware` joins the gate, after its 17 findings are fixed.

## Not checked

- That `exports` alone gives TS2307 on a module's deep subpath (read from the table in
  architecture.md, not probed).
- Whether `import/no-cycle` counts a cycle of type imports as Biome's `noImportCycles` does.
- `--fix` on the whole tree with a final rule set: one candidate set's `--fix` broke a file
  ([On stable 1.5.0](#on-stable-150)).
