# A scripts workspace in the Effect way

Paths are relative to the worktree `/Users/v/lab/app-template/.claude/worktrees/alchemy-move`.
**Checked** means a file was read or a command was run; **assumed** means inferred. Experiments
live in `/private/tmp/claude-501/-Users-v-lab-app-template/82831787-0d5d-4d92-8a0b-e7139fc9d437/scratchpad/scripts-research/exp-*`.

## Goal and the owner's words

> "I'd move to scripts and call them from Make file. Like create new workspace/module, maybe
> 'scripts' or something, and write research about how to build this in an effect way + our
> design. To easy support and extend. We even could add interactive mode, which I think
> interesting option for some scripts."

Goal: script logic leaves `Makefile` recipes and `.sh` files. It goes into one typed Effect
workspace that Make calls. A command is easy to add and test, and it can ask for a value it
was not given when someone is at a terminal.

## Open questions for the owner

Q1–Q5 shape the workspace; Q6 comes after them; Q7 is independent of all.

1. **Folder name `scripts/`?** Recommendation: yes. It matches Alchemy
   (`repos/alchemy/scripts/package.json`), and `tools` is already a catalog namespace. Cost:
   "scripts" then means two things in our docs, the `package.json` field (`tooling.md:43`) and
   the folder.
2. **Imports: `kernel/config` and `packages/*` only, Alchemy run as a child process?**
   Recommendation: yes. Importing `deployment` would load every app's layer at start.
3. **No Biome ring for `scripts`: its manifest and TS2307 hold its imports?** Recommendation:
   yes. Each import rule is held once, by the guard that can see it (`decisions.md:1752-1753`);
   a ring would repeat what TS2307 refuses. The relative-path ban already covers the folder.
4. **A new file suffix `.command`, one subcommand per file, added to `naming.md` first?**
   Recommendation: yes (`naming.md:11-12`: a new suffix is a row added first).
5. **Interactive style: a fallback prompt per flag plus `confirmOrFail`, `--wizard` left
   unadvertised?** Recommendation: yes. `--wizard` exits 0 without a TTY, so Make must never
   call it.
6. **After Q1–Q5: first slice = workspace + `worktree-remove`, then `worktree`?**
   Recommendation: yes. `worktree-remove` runs from the main tree, which has `node_modules`, and
   carries the clearest prompt. It changes the lab toolkit (`SKILL.md:153` gains `YES=1`), so it
   passes `make check` and you decide about replays.
7. **Leave `STAGE` and its Make parser in this change, and decide a rename to `ALCHEMY_STAGE`
   as its own commit?** Recommendation: yes. The rename removes Make code and touches no part of
   `scripts/`; its cost is under "The stage key" below.

## What the task layer holds today

- **Make recipes** with inline shell: STAGE parsing from `.env` (`Makefile:15-16`),
  `migration-check` (`:56-62`), `api-client-check` (`:72-74`), `lint` (`:117-124`),
  `vendor-*` (`:148-164`), `setup` (`:25-32`), one-line alchemy calls (checked).
- **Bash scripts:** `.claude/skills/lab/worktree.sh` and `worktree-remove.sh` (called by Make,
  `Makefile:42,45-46`) and the hook `.claude/hooks/make-check.sh` (checked).
- Several have bugs found while reading; see "What to port".

## The design

### Workspace and folder

A new workspace `scripts/`, package `@app-template/scripts`, a fourth root next to
`deployment` and `apps/e2e`:

- **Not the kernel.** The kernel "holds the data and the boundary's configured clients and no
  service rule" (`decisions.md:975-978`); commands and their dependencies would bloat its
  manifest.
- **Not `.misc/`.** That folder serves the repo's own tooling (`tooling.md:18`) and holds no
  workspace: no `package.json`, no `tsc -b` project (checked, `ls .misc`).

No new package: `effect/cli` and `effect/process` ship in `effect@4.1.5` (`effect/package.json:38,50`),
and `@effect/platform-bun` is already pinned in the root `catalogs.effect` (`package.json:37`).
The workspace declares both as `catalog:effect` by hand (`tooling.md:243-244`).

### What it may import

- **May import:** `@app-template/kernel/config` and `packages/*`.
- **May not import:** `deployment` (it loads the apps' layers, `decisions.md:994-998`). Deploy
  work runs the Alchemy CLI as a child process.
- **Nothing imports `scripts`.** The apps', `deployment`'s and `packages/` rules already refuse
  it; kernel and `application/` would get TS2307 (checked).
- **Imports go through `#scripts/*`,** never `./` (`architecture.md:162-163`); the package
  declares `"imports": { "#scripts/*": "./*.ts" }` (`tooling.md:253-254`).

### File layout and naming

The existing workspaces keep files at the root, with no `src/` (checked: `deployment/`,
`kernel/config/`):

```
scripts/
  package.json                    @app-template/scripts, imports #scripts/*, #testing/*
  tsconfig.json
  CLAUDE.md                       ≤ 40 lines: the prompt rule, binding choices
  main.ts                         root command + runtime (an entry keeps its name)
  <verb>-<object>.command.ts      one subcommand per file
  __tests__/<name>.test.ts        Command.runWith over test layers
  __tests__/testing/              support, tooling.md:63
    spawner.test-fake.ts          scriptSpawner() → { calls, layer }, naming.md:40,78-79
    cli.test-layer.ts             the CLI environment
```

### One root CLI with subcommands

One `main.ts` lists the subcommands and runs them under one runtime: one `--help`, one runtime.
Alchemy instead puts a `runMain` in each file (`aws-leak-sweep.ts:1152-1154`, on
`NodeServices`/`NodeRuntime`), which repeats the runtime code in every file. The cost: every
command's imports load at each start, so one heavy package slows every call; a lazy `import()`
per command, as Alchemy does (`Cli/main.ts:72-80`), is the way out when that happens.

```ts
// scripts/main.ts  (shape from exp-effect-cli, checked under bun 1.4.5)
import { BunRuntime, BunServices } from "@effect/platform-bun"
import { Effect } from "effect"
import { Command } from "effect/cli"
import { removeWorktree } from "#scripts/remove-worktree.command"
import { createWorktree } from "#scripts/create-worktree.command"

const scripts = Command.make("scripts").pipe(
  Command.withDescription("Project scripts, called from the Makefile"),
  Command.withSubcommands([createWorktree, removeWorktree]),
)
Command.run(scripts, { version: "0.0.0" }).pipe(Effect.provide(BunServices.layer), BunRuntime.runMain)
```

`--help`, `--version` and `--wizard` come free (`GlobalFlag.ts`, checked). Help does not show a
flag's default; the description must state it (checked).

### Add a command in three steps

1. Write `scripts/<verb>-<object>.command.ts`: its flags, a handler, and
   `Command.provide(layer)` for the services it uses.
2. Add it to `withSubcommands` in `main.ts`.
3. Add a Make target that maps variables to flags, and a test in `__tests__/` through
   `Command.runWith`.

### Services and layers

A command gets its services through `Command.provide(layer)` (`Command.ts:1697`; also
`provideSync` `:1736`, `provideEffect` `:1777`). The repo's composition rule applies: a `Git`
service wraps `ChildProcess`, and a command composes such services. A command is a thin
handler, never a place to grow helpers. Static imports keep startup at 0.12–0.22 s (checked, 3
and 5 runs).

A setting a command needs later comes from a `Config` exported by `kernel/config`, as a flag's
fallback (`Flag.withFallbackConfig`, flag → config → default, checked by run). No command in the
first slice reads one.

### Errors and exit codes

A domain error is a `Data.TaggedError` (our rule for errors that never reach the wire), named
`<Model><Problem>Error` (`naming.md:44`). It carries a user message and its own exit code:

```ts
export class WorktreeDirtyError extends Data.TaggedError("WorktreeDirtyError")<{ readonly dir: string }> {
  override readonly [Runtime.errorExitCode] = 3
  override get [CliError.userMessage]() { return `${this.dir} has uncommitted work: commit or drop it first` }
}
```

Checked in `exp-review-facts`: the `Data.TaggedError` form printed only `ERROR\n  <message>` on
stderr, no stack trace, exit 3, and `tsc` passed on it (`Command.ts:1942-1950`,
`Runtime.ts:340-400`). A plain `Error` from a handler is logged with a stack trace. An unknown
flag prints help plus the error and exits 1 (checked). Errors are handled once, at the end of
the run, by the CLI runtime.

### Make as the entry

```make
SCRIPTS = bun scripts/main.ts
worktree:        ; bun install && $(SCRIPTS) create-worktree --app $(APP_NAME) $(if $(NAME),--name $(NAME)) $(if $(KEEP),--keep)
worktree-remove: ; $(SCRIPTS) remove-worktree $(if $(DIR),--dir $(DIR)) $(if $(YES),--yes)
```

Make stays the one entry (`make help`). A Make variable maps to a flag; an empty variable
leaves the flag out, so the command prompts on a terminal and fails without one. `worktree`
keeps `bun install` in its recipe, before the command: a fresh worktree has no `node_modules`,
so `bun scripts/main.ts` could not load `effect` there.

## Interactive mode

Rule: **flags given → no prompt; flag missing and a TTY → prompt; flag missing and no TTY →
error.** `Flag.withFallbackPrompt(prompt)` does this out of the box. It catches only
`MissingOption`/`MissingArgument`, and when `TerminalCapabilities.canPrompt` is false (stdin or
stdout not a TTY, or `TERM=dumb`) it re-raises the original error (`Param.ts:1596-1625`,
`TerminalCapabilities.ts:80-87`, checked by reading and by a `</dev/null` run, exit 1). Make and
CI never hang.

Three gaps need our own code (checked):

1. **A bare `Prompt.run` does not check for a TTY.** `echo | bun raw.ts` returned the default
   without asking and exited 0; with `initial: true` it would confirm silently.
2. **A confirm that depends on another flag** ("destroy the stage of X?") cannot be a fallback
   prompt. It lives in the handler behind `--yes`
   (`Flag.Boolean("yes").pipe(Flag.withDefault(false))`; a bare `Flag.Boolean` is required:
   `Missing required flag: --yes`, exit 1).
3. **`--wizard` ignores `canPrompt`.** Without a TTY it prints "Wizard cancelled." and **exits
   0** (`Command.ts:2193`), which Make reads as success.

Hence one shared helper, the only prompt code we own:

```ts
// scripts/confirm.ts  (pattern from exp-interactive/cli.ts)
export const confirmOrFail = Effect.fnUntraced(function* (message: string, yes: boolean) {
  if (yes) return
  const { canPrompt } = yield* TerminalCapabilities.TerminalCapabilities
  if (!canPrompt) return yield* new ConfirmationRequiredError({ message })  // "pass --yes (no TTY)"
  const ok = yield* Prompt.run(Prompt.Confirm({ message, initial: false }))
  if (!ok) return yield* new ConfirmationRefusedError()
})
```

Prompts on offer: `Confirm`, `Select`, `AutoComplete`, `MultiSelect`, `String`, `Password`,
`Int`, `Date`, `File` (`Prompt.ts`, checked). Which commands get them:

| Command | Prompt |
|---|---|
| `remove-worktree` | `Select` from `git worktree list`, then `confirmOrFail` |
| `create-worktree` | `String` for the name |
| `vendor` | `MultiSelect` of repos |
| checks, alchemy calls | none |

## Testing

`Command.runWith(cmd, { version })(argv)` is the testing entry ("Use when you need to test CLI
applications"). A test provides the CLI environment (`Command.ts:411`) as layers and doubles only
the leaf, the spawner, through `scriptSpawner()`. Effect's and Alchemy's CLI tests use the same
shape. Checked: 4/4 under `@effect/vitest` on Bun and `tsc` clean (`exp-testing`); prompts fed
through a scripted `Terminal.make`, 4/4 (`exp-interactive`). A test with real git in a temp
directory reaches a process, so it is an e2e (`tooling.md:53-55`). The code is in the appendix.

## What to port, ordered

1. **`remove-worktree`** (`worktree-remove.sh`). Bug: with no stdin (the agent case,
   `SKILL.md:153`), `read -r` exits 1 with no message (checked). There is no `--yes`. The port
   keeps its three refusals, each before the reset (`worktree-remove.sh:14-26`,
   `tooling.md:174-179`): the main tree; uncommitted work; a floci image that differs from the
   running `alchemy-floci`'s, since the reset would recreate the shared container and empty
   every tree's stage. Then `Select` + `confirmOrFail` + `--yes`.
2. **`create-worktree`** (`worktree.sh`). Bug: when `../<NAME>` is a directory, `ln -s` writes
   the link inside it (checked by probe). Behaviour stays: every step safe to repeat, the branch
   renamed to `wt/<name>` unless `--keep` (`tooling.md:170-172`).
3. **`vendor-*`**: three near-copies become one command driven by a pin table. It runs rarely,
   so the risk is low. `git subtree` already refuses a dirty tree; the command adds no check.

The bar: port only what has a bug, a prompt, or branching logic.

## What stays in Make or bash, and why

- **One-line alchemy targets** and, under Q7, the STAGE parser.
- **`migration-check`, `api-client-check`.** A port adds about 150 ms to `make check`. Their
  `2>/dev/null` and missing `pipefail` turn a tool crash into "differs" or "stale" (read; the
  second is assumed); that is a fix in the recipe, not a reason to port.
- **`setup`.** The workspace needs `node_modules`, and `setup` installs them (assumed from the
  order of steps).
- **`lint`.** Small, and on the hot path of `make check`.
- **`.claude/hooks/make-check.sh`,** permanently. The gate must work when the scripts workspace
  itself is broken; a hook that depends on the code it checks is disabled by one type error.

## The stage key (Q7)

Alchemy reads `ALCHEMY_STAGE` from the env or `.env`; "`$STAGE` is not consulted" (`flags.ts:65`).
Renaming our key would delete the `sed` parser and `STAGE_FLAG`, which have checked bugs:
`STAGE='a_b'` passes the quotes through; two lines give `--stage a b`; `export STAGE=a` gives no
flag; with no stage, `dev` and `reset` fall back to different stages (`flags.ts:47-48`).

What it touches (`git grep -w STAGE`): `Makefile:15-16,31-32,143`, `.env.example:3`,
`worktree.sh:20`, `kernel/config/config.ts:9,22` (`treeStage`, read by
`deployment/__tests__/testing/e2e/e2e.test-setup.ts:8,65`), `tooling.md:166-168,183-185`.
The largest cost: every live tree's `.env` still holds `STAGE=`. After the rename Alchemy there
falls back to `dev_${USER}` and deploys a new stack (assumed from `flags.ts:47-48`, not run).
Migration: rerun `make worktree` in each live tree with its original `KEEP`, which rewrites
`.env` by design, and update the main tree's `.env` by hand or by a `setup` that replaces the key.

## Rules, docs and decisions that change

- Root `package.json` `workspaces`; root `tsconfig.json` `references` (explicit list, checked).
  Biome (`"**"`) and vitest (`**/__tests__/**/*.test.ts`) already cover it; CI needs no line.
- `naming.md`: the `.command` row. `architecture.md`: the rings paragraph (`:37`), the
  dependency table, a `.command` row under Where things live (`:167`).
- `tooling.md`: a `scripts` row in Which suite runs where (`:84-91`); Worktrees (`:170-179`) gains
  `YES=1`/`--yes` and the `Select` prompt; the pattern for adding a command and its test (not in
  `scripts/CLAUDE.md`: a test walkthrough fails `claude-md.md:23-24`).
- `.claude/skills/lab/SKILL.md:153`: `make worktree-remove DIR=<path> YES=1`.
- `Makefile:97-99` `sh-lint` covers fewer files once the `.sh` files go.
- `decisions.md`: a new entry; it also touches "One kernel" (`deployment` no longer the only
  root), "Imports through subpaths" (`#scripts/*`), and "Toolkit changes gated by `make check`".

## Risks

- **Unstable API.** Every `effect/cli` API is `@stability unstable` (`Command.ts:11`). The
  catalog pins an exact version, and a bump runs the command tests. We copy no Effect internals.
- **Startup.** 0.12–0.22 s per call against about 0.01 s for a Make recipe (checked). Fine for
  interactive and rare commands; it is why the hook, `lint` and the checks stay.
- **More code.** A 20-line bash script becomes a command, services and tests; in return, typed
  flags, prompts, tests, and the bugs above fixed.
- **Unverified.** A real-terminal Ctrl+C; `alchemy dev` on SIGTERM vs SIGINT (`dev.ts:61-63`);
  real-TTY prompts and `--wizard`.
- **First slice's acceptance check:** `tsc -b` and Biome pass on the real `scripts/`
  workspace, inside `make check`.

## Appendix: details for the first slice

**Name traps.** `Schema.TaggedErrorClass`, `Config.string` and `Prompt.text` do not exist in
4.1.5; the names are `Schema.TaggedError`, `Config.String` and `Prompt.String` (checked).

**A child process.** `ChildProcess.make(cmd, args, { extendEnv: true, stdin/stdout/stderr:
"inherit" })`. Without `extendEnv`, `env` replaces `PATH` too (`ChildProcess.ts:450-478`).
On interruption it sends SIGTERM and never SIGKILL unless `forceKillAfter` is set (`:262-274`).

**Ctrl+C.** Simulated by `kill -INT <parent>` (checked): the runtime interrupts the main fiber,
the scope closes, the spawner signals the child's process group (`process.kill(-pid, …)`,
`NodeChildProcessSpawner.ts:145`); exit 130, no process left.

**A test (sketch; the shape ran 4/4 in `exp-testing` on a sample command, this one did not run):**

```ts
const CliEnvironment = Layer.mergeAll(FileSystem.layerNoop({}), Path.layer, Stdio.layerTest({}),
  TestConsole.layer, Layer.succeed(Terminal.Terminal, Terminal.make({ /* columns 80 */ })))
const run = Command.runWith(removeWorktree, { version: "0.0.0" })

it.effect("refuses a tree with uncommitted work and resets nothing", () =>
  Effect.gen(function* () {
    const spawner = yield* scriptSpawner({ "git -C /wt/a status --porcelain": { stdout: " M Makefile\n" } })
    const error = yield* run(["--dir", "/wt/a", "--yes"]).pipe(Effect.provide(spawner.layer), Effect.flip)
    assert.instanceOf(error, WorktreeDirtyError)
    assert.notInclude((yield* spawner.calls).join("\n"), "reset")
  }).pipe(Effect.provide(CliEnvironment)))
```

`scriptSpawner()` (about 20 lines) answers each argv from a table and records the calls;
`ChildProcessSpawner.make(spawn)` builds `string`, `lines` and `exitCode` from `spawn` alone
(`ChildProcessSpawner.ts:237-266`). Effect's `MockTerminal` is test-only and not exported.

## Review notes

- Rejected the reader's ~1,200-word target: the sections the reviews asked for (three steps,
  stage cost, refusals) keep the body near 2,200 words (`wc -w`); detail moved to the appendix instead.
- Rejected moving the test code and traps into `scripts/CLAUDE.md`: a test walkthrough fails
  `claude-md.md:23-24`; they go to the appendix now and to `tooling.md` later.
- Replaced the reader's question "Biome ring now or later" by Q3 "no ring", following the design
  review's guard rule; the `/i` flag fix is moot because the stage-pattern check on `NAME` is gone.
- Took both of the design review's fixes for `worktree`'s missing `node_modules`: `worktree-remove`
  first, and `bun install` kept in the `worktree` recipe.
- Commands renamed `create-worktree`/`remove-worktree` to fit `<verb>-<object>`; the Make
  targets keep their names.
