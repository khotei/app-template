# Biome to Bun: lint and format

**What moving lint and format off Biome to Bun's built-in `bun lint` and `bun fmt` keeps,
loses and drops, checked on 2026-12-15; the ticket that acts on it is
[roadmap › 38 `bun-lint`](../knowledge/roadmap.md#38-bun-lint).** The owner decided the
direction that day: Bun's linter and formatter, and architecture constraints held by
`.claude/rules/` and review, not by lint configuration.

Words used below:

- **`bun lint`:** Bun's built-in linter, oxlint's rules (oxc 1.87) compiled into the `bun`
  binary, configured in `bunfig.toml` (`[lint]`) or by a `.oxlintrc.json` it reads as is.
- **`bun fmt`:** Bun's built-in formatter, Prettier's options and output (`[fmt]` in
  `bunfig.toml`, or a `.oxfmtrc.json`).
- **Guard:** a lint rule that enforces an architecture constraint (which folder may import
  which); [decisions.md › Guards are configuration](../knowledge/decisions.md#guards-are-configuration).

All runs were on a copy of the tree in a scratch folder, with a canary `bun` binary downloaded
beside it; the user's `bun` and the repository were not changed.

## Where Bun stands

- **`bun fmt` is in stable Bun 1.4.5, the version we pin; `bun lint` is not.** Stable 1.4.5
  answers `bun lint --help` with `error: Script not found "lint"`: the command is compiled out
  of release builds (`IS_ENABLED = IS_CANARY`, `src/runtime/cli/lint_command.rs:22` at tag
  `bun-v1.4.5`). The canary `1.5.0-canary.1+bb127875f` has it.
- **Stable `bun lint` comes with 1.5.0, date unknown.** oven-sh/bun bumped `package.json` to
  1.5.0 on 2026-12-10 ("1.4.6 was never released"); the commit making `bun lint` a release-build
  command (57fe602507) is on its `main`. No milestone or announcement names a date; 39 open
  issues carry `bun lint` in their title.
- **The second migration is near zero.** Bun's guide
  ([migrate from oxlint](https://bun.com/guides/lint/migrate-from-oxlint)): `bun lint` "reads
  your .oxlintrc.json and reports the same problems as oxlint 1.87". On the whole tree the canary
  `bun lint` and oxlint 1.98 gave identical findings for one `.oxlintrc.json` (`diff` empty).

## What we use in Biome, and whether we need it

Our setup: `biome.json` → `.misc/lint/biome.base.json` (777 lines, 21 path overrides),
`.misc/lint/biome-imports.grit` (166) and `.misc/lint/biome-effect.grit` (133), run by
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
only in [architecture.md](../knowledge/architecture.md) and decisions.md.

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
  tree the default type-aware set found 21 small problems, nearly all in tests and fakes. It
  adds 1.5–2.5 s and does not replace `make typecheck`: a floating Effect is caught by
  `@effect/language-service`, which `bun check` does not load.
- **Three fix levels:** `--fix` (keeps behaviour and comments, never writes a file that no
  longer parses), `--fix-suggestions`, `--fix-dangerously`; plus `--fix-type` and
  `--fix-dry-run`. Biome has `--write` and `--unsafe`.
- **A suppression baseline file** (`eslint-suppressions.json`) where Biome writes
  `biome-ignore` comments; we have none of either today.
- **`--doctor`, `--print-config <file>`, `--report-unused-disable-directives`,** and TOML
  formatting.

Not a reason either way: **speed.** Biome takes 4.3 s on our tree, almost all of it in the two
GritQL plugins; without them it takes 0.28–0.44 s, `bun lint` 0.03–0.09 s, or 0.24–0.72 s with
`import/no-cycle`. Both have `--staged`, `--changed`, GitHub annotations, `package.json` sorting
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
- **Biome's output, once.** `bun fmt` prints Prettier's layout: 33 files change, 132 lines, 27
  of them only by import order (Biome puts `run.model` before `run-move`, Bun the reverse, and
  no option changes it). YAML needs an override, `singleQuote = false`, as Biome formats our
  workflow files today.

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

**Where the config lives decides the defaults.** In `bunfig.toml` (`[lint]`) `bun lint` runs
Bun's native set: `no-explicit-any` on, `no-restricted-syntax` native. Given a
`.oxlintrc.json` it runs oxlint's: `no-explicit-any` off unless listed, and no native
`no-restricted-syntax`, so the Effect selectors need a JS plugin (12 lines). With Bun on canary
the config goes straight into `bunfig.toml`.

**The minimal config,** once the guards are rules, as `[lint]` in `bunfig.toml` (not run as a
whole; each line was run on its own):

```toml
[lint]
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
- New checks no tool runs today: `vitest/no-focused-tests`, `vitest/no-identical-title`.

## Not checked

- That `exports` alone gives TS2307 on a module's deep subpath (read from the table in
  architecture.md, not probed).
- How `bun check` (type-aware lint) works beside `@effect/tsgo`.
- `--fix` on the whole tree.
