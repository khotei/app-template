# Tooling

How to run, debug and check the app on your machine, and what to do when a check refuses your code.
You need Bun, GNU Make, Git and Docker. Everything else is installed by the first command.

```text
make app-start
  ├─ creates ─▶ floci, an AWS emulator in Docker: the Postgres database, the SQS queues
  ├─ writes ──▶ .alchemy/app.env: their addresses, the ports
  └─ starts ──▶ apps/web      :3001
                apps/server   :3000, its debugger :3002
                apps/workers         its debugger :3003
```

Alchemy, a tool that declares cloud resources in TypeScript, does this work from
[`runtime/app.stack.ts`](../../runtime/app.stack.ts). [aws.md](aws.md) explains the emulator.

## The first start

The [README](../../README.md#start-it) has the four steps. The first start takes longer, as it pulls
the images. If you have Claude Code, `make setup` also installs a plugin for it.

Ctrl-C stops the apps and keeps your data. `make reset` deletes the data and the resources; the next
start creates them again.

## Run and debug

`make app-start` takes a `MODE`, which decides who runs the api and the workers:

| You want to | Run |
|---|---|
| use the app and write code | `make app-start` |
| start, stop and debug one app alone | `make app-start MODE=local`, then each app by hand |
| try the code as AWS Lambdas | `make app-start MODE=stack` |

In `local` mode the stack creates the resources and starts no app. Run `make server-dev`,
`make workers-dev` and `make web-dev`, each in a terminal of its own.

In `dev` and `local` a save restarts the process it belongs to. There is one trap. After a syntax
error the process waits for your next save. After a failed start, such as a missing setting, it has
exited, and a save does not bring it back: run the command again.

In `stack` mode the page cannot reach the api, so call the api with `curl`
([aws.md › The local stand-in](aws.md#the-local-stand-in)).

### Attach a debugger

The api and the workers run with Bun's inspector on. Each prints two addresses when it starts:

- `ws://localhost:3002/server` or `ws://localhost:3003/workers`, for your editor;
- a `debug.bun.sh` link, which opens a debugger in the browser.

The addresses stay the same after a restart, so the debugger can attach again. To stop before the
first line of the api, run it by hand with `--inspect-wait`, on the settings of `MODE=local`:

```sh
cd apps/server
bun --env-file=../../.env --env-file=../../.alchemy/app.env \
  --inspect-wait=localhost:3002/server server.main.ts
```

To read the logs, the database and the queues, see [observability.md](observability.md).

## Commands

`make help` lists every command. These are the ones of a working day:

| When | Run | Needs Docker |
|---|---|---|
| after a small edit | `make typecheck` | no |
| to fix the format and the simple lint findings | `make fmt` | no |
| to see the other lint findings | `make lint` | no |
| after a change of behaviour | `make test-unit` | no |
| after a change of a table, a query or a queue | `make test-e2e` | yes |
| before a commit | `make check`, which runs every check | yes |

`make fmt` applies only the fixes that are safe. An unused import, for example, stays for you to
remove. Bun itself lints and formats, by the rules in `bunfig.toml`.

### A first change

1. Cut a branch from `main`, named `<type>/<slug>`, such as `fix/empty-title`.
2. Edit, then run `make fmt`, `make typecheck` and `make test-unit`.
3. Run `make check` with Docker running, and commit. The form of the message and its list of types
   are in [`.claude/CLAUDE.md`](../../.claude/CLAUDE.md), under "Instructions and work".
4. Push and open a pull request. `main` changes only by a squash of one.

## Tests

Which test to write is in [testing.md](testing.md). To run one unit test file, or the cases whose
name matches a text:

```sh
bun --bun vitest run --project unit <path to the file> -t '<part of the name>'
```

Leave out `run` to watch. Do not use `bun test`: it starts Bun's own runner, which knows nothing of
this setup.

Run the tests over a database only with `make test-e2e`, never with `vitest` directly. The command
first repairs the resources the run needs, and tells it which ones are yours. It needs no
Anthropic key and no running app. Run it once at a time in one tree, because two runs would rebuild
the same template database.

To run only what your branch can have broken, add `CHANGED=origin/main` to `make test`,
`make test-unit` or `make test-e2e`. Vitest finds those tests by following imports. A link that is
no import, such as a file read by its path, stays invisible to it, so `make check` runs everything.

## Git hooks and CI

| When | What runs |
|---|---|
| `git commit` | the lint and the format of the staged files, then `make typecheck` |
| `git push` | the unit and e2e tests your branch's changes reach, so Docker must run |
| a pull request | every check of `make check`, each as a job of its own; tests as on a push |
| a merge into `main` | the same jobs with all the tests |

A hook changes no file. Fix what it reports, `git add`, and commit again. Never skip a hook with
`--no-verify`, as CI runs the same checks.

[`ci.yml`](../../.github/workflows/ci.yml) lists the checks by hand, so one added to `make check`
needs a line there too.

## Environment

Settings come from two files, both ignored by git:

- `.env` is yours. It holds your Anthropic key, and the name and the ports of this checkout, which
  `make setup` writes.
- `.alchemy/app.env` is written by `make app-start` in the `dev` and `local` modes. It holds what
  the stack created: the database's address with its password, the queues' addresses, the ports. Do
  not edit it, as the next start overwrites it.

[`.env.example`](../../.env.example) describes every variable. Most are listed only so that you know
not to set them.

Take the queues as an example of how a value travels. The stack creates a queue and writes its
address into `QUEUE_URLS` of `.alchemy/app.env`. `make server-dev` hands both files to Bun. The api
reads the value once, while it starts, through `AppEnv` in
[`app-env.ts`](../../application/core/kernel/config/app-env.ts). Bun loads no `.env` file unless a
command names it. A Lambda gets no file at all: Alchemy puts the addresses into its environment.

When an app talks to the wrong database or port, look for a variable in your shell. For an app you
started by hand, the shell wins over `.alchemy/app.env`, which wins over `.env`. This lists the
names that would win, without their values:

```sh
env | cut -d= -f1 | grep -E '^(DATABASE_URL|QUEUE_URLS|PORT|VITE_API_URL|WEB_|AWS_)'
```

Then compare `head -1 .alchemy/app.env`, which names the stage that wrote the file, with `STAGE` in
`.env`. If they differ, start the app again.

Vite copies every variable that begins with `VITE_` into the page. Never give a secret such a name.

## Worktrees

To work on two branches at once, use a git worktree. Each has its own database, queues, ports and
installed packages, so both can run the app and the tests at the same time. They share only the
emulator's container `alchemy-floci`. Do not remove it: that wipes the data of all of them.

A copy of the resources is called a stage. It is named after its tree, such as `app-template_main`
or `app-template_fix-title`.

1. Create the worktree: `git worktree add -b <branch> .claude/worktrees/<name> main`.
2. Go into it and run `make worktree NAME=<name> KEEP=1`. This installs the packages and writes
   `.env` with your key, a stage and free ports. Without `KEEP=1` the branch becomes `wt/<name>`.
3. Run `make app-start` there. The api listens on `PORT_BASE` of that `.env`, the page on the next.
4. When you are done, run `make worktree-remove DIR=<path>` from another tree. It asks first,
   deletes the stage and the folder, and keeps the branch. It refuses uncommitted work.

Two traps. A second `make worktree` writes `.env` anew, and a line you added there is lost. A
worktree you delete by hand leaves its database in the emulator, so run `make reset` in it first.

## Change a picture

The pictures of these pages are drawn in [tldraw](https://www.tldraw.com). Their source is
`ai-docs/images/app-template.tldr`, one page for each. Open the file there, change the page, export
it as PNG over the old image, and save the file back. Change the text under the image too: the
agents and a screen reader get only that.

## Dependencies

### Catalogs

Every version is written once, exactly, in the root `package.json`. It sits in a named list, called
a catalog, and a workspace refers to it as `catalog:<name>`. Libraries that must move together share
a catalog: `effect`, `drizzle`, `alchemy`, `web` and so on. `tools` holds tools that only developers
use, and `runtime` the rest.

### Add a dependency

```sh
cd <workspace that imports it>
bun add --catalog=<catalog> <package>@<exact version>      # -d for one only tests use
```

If another workspace needs the same package, add `"<package>": "catalog:<catalog>"` to its
`package.json` and run `bun install`. Each workspace sees only what it declares itself.

To import another workspace of the repository, do two things:

1. Declare `"@app-template/<name>": "workspace:*"` and run `bun install`.
2. Add its folder to `references` in each `tsconfig.json` that imports it. No check notices if you
   forget.

[architecture.md › Boundary guards](architecture.md#boundary-guards) says which imports are allowed.

### Add a workspace

A new workspace is rare. A generic tool is usually a folder of
[`packages/`](../../packages/CLAUDE.md) or of `application/core/packages/`, with its lines in that
`package.json`.

1. Create the folder, with a `package.json` and a `tsconfig.json` copied from a similar workspace.
   Change the name in both, `outDir` included, and the `references`.
2. Add the path to `workspaces` in the root `package.json`, unless a pattern there covers it, and to
   `references` in the root `tsconfig.json`.
3. Run `bun install` and `make check`.

### Upgrade a version

1. `make outdated` lists what is behind.
2. Change the version in the root `package.json`, run `bun install` and `make check`, and commit it
   with `bun.lock`. For Bun itself, change `packageManager` and `@types/bun` together.
3. For Effect, Drizzle or Alchemy, then run `make vendor-effect`, `make vendor-drizzle` or
   `make vendor-alchemy`. It updates the copy of the library's source in `repos/` and makes a commit
   of its own, so your tree must be clean.

`repos/` is there to read: the libraries' websites may describe another version than ours. The pull
request of such an update needs two extra lines in its description
([pull-requests.md](../../.claude/rules/workflow/pull-requests.md)).

## TypeScript

`make typecheck` runs a TypeScript compiler with the Effect language service built in. So it reports
two kinds of errors: TypeScript's own, and Effect's, which end in `effect(<rule>)`. `bun check` is
faster but skips the second kind, so it does not replace the command.

Effect's rules refuse code that goes around the library. The clock, random ids, HTTP and settings
come from Effect, because a test can then replace each of them. So `Date.now()`, `fetch`,
`process.env`, `setTimeout`, `console.log`, `JSON.parse` and `new Promise(…)` are errors, and so is
a condition that is no boolean, such as `if (text)`.

The message names what to write instead. Two of them mislead: for `new Promise` it says
`Effect.async`, which is now `Effect.callback`, and for `Object.keys` it says `Record.keys`, where
the code uses `Struct.keys`. The list of rules is `diagnosticSeverity` in
[`tsconfig.base.json`](../../tsconfig.base.json).

If a rule is wrong for one line, silence it there and say why. The lint refuses a comment without a
reason:

```ts
// eslint-disable-next-line <rule> -- <why>
// @effect-diagnostics-next-line <rule>:off -- <why>
```

The project uses Effect modules marked unstable on purpose. Their versions are pinned, so the marks
are only hints in the editor.

Each workspace is compiled as a project of its own. The compiler keeps its results in
`node_modules/.cache/tsc`, and nothing it writes is committed.

## Claude Code

`.misc/claude/` sets up two helpers for Claude Code. Code navigation runs on the project's own
compiler and reports no type errors. The `postgres` server reads this tree's database and never
writes. It needs `.alchemy/app.env`, so run `make app-start` first, or reconnect it with `/mcp`.

## Troubleshooting

When `make app-start` or `make test-e2e` fails, look first in
[aws.md › When the stand fails](aws.md#when-the-stand-fails).

### The app does not start

| Message | Cause | Fix |
|---|---|---|
| `No stage: pass -s <stage>, or write STAGE=…` | this tree has no `.env` | `make setup`, or `make worktree` in a worktree |
| `ConfigError … at ["ANTHROPIC_API_KEY"]` | the key in `.env` is empty | set it, start again |
| `ConfigError … at ["PORT_BASE"]` | `.env` has no port | `make setup`, or `make worktree` in a worktree |
| `ConfigError … at ["LOG_LEVEL"]` | the level is case-sensitive | write `Info`, not `info` |

### `make typecheck` fails

| Message | Cause | Fix |
|---|---|---|
| `TS2307: Cannot find module '@app-template/…'` | the workspace does not declare it | declare it if the import is allowed, else move the code |
| `TS6059`, `TS6307` | a `#` import of a folder `tsconfig.json` does not reference | add the reference or move the code; delete the `.d.ts` files it left |
| `TS2883 … cannot be named without a reference to` | an exported type comes from an undeclared package | add the package to `dependencies`, delete `node_modules/.cache/tsc` |
| an error stays after a change of `package.json` | the compiler's cache is stale | delete `node_modules/.cache/tsc` |
| `Cannot find name 'console'` in `domain/` or `api/` | a browser runs this code too | use Effect's own, such as `Effect.log` |
| `TS2379`, `TS2375` | `undefined` given to an optional key | leave the key out |
| `effect(floatingEffect)` | an Effect was built and never run | `yield*` it, or assign it |

The stale cache can also hide an error: a dependency you removed may still pass here and fail in CI.

### `make lint` fails

| Message | Cause | Fix |
|---|---|---|
| `Unexpected path "…" imported in restricted zone` | the folder may not import that part | the message says what it may import |
| `never a relative path` | an import starts with `./` or `../` | write `#<part>/<file>` |
| `Dependency cycle detected` | often two models that import each other | import the other's id from its `.util.ts` |
| `Invalid type "Redacted<string>" of template literal` | a secret inside a text | `Redacted.value(x)`, or `String(x)` to print `<redacted>` |
| `needs formatting` | the format or the order of imports | `make fmt` |
| only warnings | a warning fails the lint too | fix it like an error |

### Only CI fails

`lockfile had changes, but lockfile is frozen` means `package.json` changed and `bun.lock` did not:
run `bun install` and commit the file. If only the job `make migration-check` is red, the migration
was not committed ([database.md › Migrations](database.md#migrations)).
