# Tooling

How to run, check and extend the monorepo, and why it is set up this way. Its traps for agents also
load from [.claude/rules/workflow/tooling.md](../../.claude/rules/workflow/tooling.md); the rest
lives only here. Every version is pinned once in the root `package.json`: Bun's in `packageManager`,
the rest in [Catalogs](#catalogs); a doc says "the pinned version" and never repeats it.

## Commands

Everything runs through the root `Makefile` (GNU Make 3.81, the macOS default). There is no
`Makefile` in any workspace. Beyond Bun, one tool is a prerequisite: Docker, for `make test-e2e`
and `make app-start`; `make check` needs only Docker, and `make setup` and `make test-unit` need none.

`make help` lists every target with what it does; a recipe, and why it is so, is in the
`Makefile`. `make check` runs every gate, in the order its recipe lists, before every commit and
step report.

The lint configuration lives in `.misc/lint/`, the folder for what serves the repo and not the
template's code; a lint rule is written only there. `make doc-lint` hands `markdownlint-cli2` its
config with `--config`, so an editor's markdownlint, which looks for a config by name, does not
apply the repo's rules; `make sh-lint` hands ShellCheck its config with `--rcfile` for the same
reason. Biome reads a config only in the folder it starts from and its parents,
so the root keeps one stub: `biome.json` (`"root": true`) extends `.misc/lint/biome.base.json`.
Biome resolves a `plugins` path of the extended config from the root, so it reads
`./.misc/lint/<name>.grit`; the extended config is not named `biome.json`, since Biome's scan
would load a second one as a nested config. Markdown is markdownlint's alone: Biome's Markdown
formatter is off, since Biome 2.6 rewrites a file's frontmatter into YAML that no longer parses.

One unit file, or the tests whose name matches, through vitest itself (`vitest` without `run`
watches):

```sh
bun --bun vitest run --project unit <workspace>/__tests__/<path>.test.ts -t <name>
```

The e2e run through `make test-e2e` alone, one at a time per tree: the scripts' `test-e2e`
repairs the tree's stage first and hands the run the stage as `STAGE`, and two runs in one tree
rebuild each other's template database. A bare `vitest --project e2e` deploys to Alchemy's own
`test_<user>` stage instead.

`bun --bun vitest run` runs both projects at once; `bun test` would instead start Bun's own test
runner, which ignores the vitest projects and their setup.

Scripts live only where `make` calls them: the root `package.json` holds `prepare` (`make lint`
and `make fmt` call Biome themselves); each process app (`api`, `worker`, `web`) holds
`dev`; `apps/e2e` and the other workspaces hold none.

## Tests

Tests run on vitest, on the Bun runtime (`bun --bun`), so `Bun.serve` and the other Bun APIs work
inside them. Bun's own runner is not used, because `@effect/vitest` (`it.effect`, `it.layer`,
`TestClock`) needs vitest.

- **Unit and e2e: only our code is under test.** A unit test runs our domain services, handlers
  and use cases, and needs no process outside vitest. An e2e test proves an
  adapter, a service's or use case's transaction or the journey on the e2e run's floci.
  What each kind checks and how to write it: [effect/tests.md › Unit and e2e](../../.claude/rules/effect/tests.md#unit-and-e2e).
- **A folder per kind, beside the source.** Every workspace keeps its unit tests in `__tests__/` and
  its e2e in `__e2e__/`, at its top, but for the test app `apps/e2e`, which is all e2e; a test
  mirrors its source path there, and a suite with no source is named for what it checks. A module
  folder holds no test. A kernel part is a part as a package is, so each keeps its own
  (`kernel/<part>/__tests__/`, `kernel/<part>/__e2e__/`). Why, and what refuses a test in the wrong
  place: [decisions.md › Tests in their folders](decisions.md#tests-in-their-folders).
- **Test support in `__tests__/testing/`,** the files ending in a `.test-<role>` suffix
  ([naming.md › Files](../../.claude/rules/design/naming.md#files)), imported as
  `@app-template/<folder>/testing` and aliased `#testing/<part>/*` (`#testing/*` in a workspace
  of one part, as an app). The support only the e2e use, since it reads the e2e run's
  floci, sits in `__tests__/testing/e2e/` (the e2e run's `globalSetup` in `runtime/`'s),
  behind an `index.ts` of its own that `__tests__/testing/index.ts` does not re-export: imported as
  `@app-template/<folder>/testing/e2e` and aliased `#testing/<part>/e2e/*`. Support one part
  alone reads keeps the alias and no entry. Suites compose these barrels instead of copying them.
  A unit test mocks each repository it calls with `Layer.mock`, in the test; a module's fakes of
  its leaves ([which](../../application/CLAUDE.md)) live in that module's. The shared
  `packages/testing` holds only the support several parts use; a package's own (its Postgres or
  SQS and S3 clients) lives in that package, as a kernel part's does.
- **What a test may import.** A unit test imports its workspace's source and the `/testing` of
  the parts its workspace declares; an e2e suite also their `/testing/e2e`; a unit test never
  imports e2e support. The `apps/e2e` test app holds e2e alone, the suites through the api in
  `apps/e2e/api/`, aliases its own support `#testing/*` (`apps/e2e/testing/`) and is the one
  workspace that imports the apps' `./testing`, so an app has no `__e2e__/` of its own.

Which suite runs where:

| Ring | Suite | Runs on |
|---|---|---|
| behaviour | `application/<module>/__tests__/` | memory only: `Layer.mock` of the repositories, a module's fakes of its leaves (`@app-template/application/<module>/testing`), `Transaction.layerTest` |
| data | `kernel/data/__e2e__/<store>/` | Postgres (`DatabaseTest`) or floci's S3 and SQS (`AwsTest`), in entities |
| boundary | `kernel/<part>/__e2e__/`, `packages/<package>/__e2e__/`; an infrastructure suite in `application/<module>/__tests__/infrastructure/` | the e2e run's floci; the assistant over a recording client |
| tools | `kernel/<part>/__tests__/`, `packages/<package>/__tests__/` | memory only |
| apps | `apps/<app>/__tests__/` | memory only: the api's routes (`ApiRoutes`), served by `BunHttpServer.layerTest`, and the worker's queue consumer (`chatEventConsumer`) and handlers, each over the modules' services by their `layerNoDeps` (a module's test layer), over mocks of the repositories and the fakes of the leaves; no unit suite builds a service's `layer`, which the assembled suites do |
| task layer | `scripts/__tests__/` | each command through `Command.runWith`, over a fake spawner that records each argv after the variables it sets and prints what a case gives it (`recordSpawner`), a file system that holds the tree's `.env` or a temporary folder of worktrees, and a terminal pressing a case's keys (`layerTerminalTest`) |
| assembled | `apps/e2e/api/`: the journey and the races and rollbacks of a service's or use case's transaction, each a request to the api | both app layers in one runtime (`StandTest`) |

- **The data layer's suites.** A repository's `.repository.e2e.ts` and an entity's
  `.entity.e2e.ts` sit in `kernel/data/__e2e__/<store>/` on `DatabaseTest`; `flipSqlError`, which reads
  the `SqlError` of a refused statement, comes from `@app-template/packages/db/testing/e2e`. What
  they check: [database.md › Tests](database.md#tests). A limit, a pattern or an enum's values
  is declared in its table, and a model that holds it declares its own. The data layer's e2e
  accept a check's extreme value and refuse what is just past it.
- **One root `vitest.config.ts`, two projects,** chosen by `--project`: `unit` runs
  `__tests__/**/*.test.ts`; `e2e` runs `__e2e__/**/*.e2e.ts` and the test app's
  `apps/e2e/**/*.e2e.ts`, on Docker, and alone has the `globalSetup`. Each project lists the
  shared `exclude` (`repos/**` and `.claude/worktrees/**` added to the default) and `sequence`
  itself, and the root sets no `globalSetup`, so a unit-test run deploys nothing. A new
  workspace needs no test config, and the vendored suites and the worktrees' copies stay out.
- **One Postgres cluster and one floci per e2e run, a database and a stage per test.** The
  e2e run's `globalSetup`, `runtime/`'s, deploys the e2e stack
  (`runtime/app.e2e.stack.ts`, the stack `app-template-e2e`, the app's Aurora cluster and its
  network) to the tree's stage in floci through Alchemy's test harness, rebuilds a migrated
  template database on it each run and provides the master user's URL and floci's endpoint; the
  stack stays up between runs, and `make test-e2e` first repairs it as `make app-start` repairs its
  own. Each test provides
  `PgClientTest` from `@app-template/packages/db/testing/e2e`, a fresh database copied from the
  template, and a test on S3 or SQS `AwsTest` from the kernel's `aws` e2e support, a stage of its own
  ([aws.md › Tests on Docker](aws.md#tests-on-docker)). The unit suites run on neither. E2e tests
  need Docker and nothing else: no `.env`, no `make app-start`, and two trees run them side by side.
- **The journey, in the `apps/e2e` test app.** `StandTest`, in the test app's support, runs the
  api's and the worker's layers in the test's runtime over a `PgClientTest` database, an
  `AwsTest` stage and the chat module's scripted assistant ([ai.md](ai.md)). The races share
  its stand, and each rollback takes a stand of its own, since it alters the schema
  to make Postgres refuse a write. The journey proves the wiring; every rule keeps its lower
  seam.
- **Concurrent within a file.** Both projects set `sequence: { concurrent: true }`; since every
  test owns its database and its stage, nothing is shared between tests. The journey's block
  opts out, since its tests share one stand.
- **Time.** `it.effect` provides a fresh `TestClock` per test, so time stands still unless the
  test moves it; `it.live` runs on the real clock. `@effect/vitest`'s `layer(…)` instead builds
  one `TestClock` for its whole block, so under concurrency one test's `adjust` would move its
  neighbours' time. `PgClientTest` gives its pool the live clock in any case: the pool reads
  `Clock` once when it is built, and a `TestClock` there stalls every statement.
- **An interrupt.** A flow that runs `Effect.uninterruptible`, whole or but for one step, has a
  case that interrupts it at a chosen point: a mocked leaf holds its call on a `Deferred`
  (`holdCall`), the test forks the method, waits for the call and interrupts the fiber.
  `Fiber.interrupt` waits for its fiber to end, so where the held call runs uninterruptible, the
  test forks the interrupt with `{ startImmediately: true }`, releases the call and joins it: an
  interrupt not forked there hangs on the held call. The test then asserts what the flow wrote,
  and the jobs it sent where it sends any.
- **A plainer test, not a helper.** Test support is code to maintain that hides what a test
  checks, so a small problem in a test is solved by a plainer test, not by a helper.
- **Output.** vitest switches to its `minimal` reporter when it detects an agent (`CLAUDECODE`,
  `AI_AGENT`): failures and a summary only. A terminal without them gets the per-file `default`
  reporter; `bun --bun vitest run --reporter=default` forces it.
- **Errors are compared by their encoded form,** with `assertSchemaEquals` from
  `@app-template/packages/testing`: under Bun two errors with equal fields differ at random (why:
  its TSDoc). A `Data.TaggedError` has no encoded form: its class and its fields are compared.

## Run and debug

- **One command, three modes.** `make app-start` runs the scripts' `start-app` on the tree's
  stage: it deploys the app stack into floci and watches, the resources the same in each mode, the
  apps as `MODE` says (`APP_MODE`, which the scripts hand Alchemy's `drift` and `dev` alike):

  | `MODE` | api and worker | web | `.alchemy/app.env` |
  |---|---|---|---|
  | `dev`, the default | processes, a `Command.Dev` each, `bun --watch` | Vite, `/api` to the api's process | written |
  | `local` | none: started by hand | none: started by hand | written |
  | `stack` | Lambdas in floci's runtime containers | Vite, `/api` to the Function URL | removed |

  A save of an app's file restarts its process in about 0.35 s (a measured median), with no plan;
  in `stack` mode the stack loads the apps' code, so a save plans the stack again (2.0 to 4.5 s
  measured) and swaps the Lambda's code
  ([research/alchemy-native-apps.md](../research/alchemy-native-apps.md)). A switch of mode on one
  stage deletes and creates the apps' rows alone; the resources keep their data. Ctrl-C stops the
  watch and the processes. `make app-start STAGE=<name>` runs another tree's stage on floci, and
  refuses `prod` and a pull request's `pr-<n>`: those are `make app-deploy STAGE=<name>`'s, which
  deploys them to AWS and refuses a tree's stage. `YES=1` on make's command line passes `--yes`,
  approving what Alchemy asks a terminal for and refuses without one: the plan, and a missing or
  outdated state store's bootstrap or upgrade
  ([decisions.md › Scripts as one CLI](decisions.md#scripts-as-one-cli)).
- **By hand.** `make app-start MODE=local` writes `.alchemy/app.env` (mode 0600: the database's
  password is in it) and starts nothing but the resources; `make api-dev`, `make worker-dev` and
  `make web-dev` (each `bun run dev` in its folder) then run the apps over the root `.env` and that
  file, under `bun --watch`. Bun reads a `.env` only when named (`bunfig.toml`, `env = false`), and
  passes over a missing `--env-file` without a word: an app started before the stack fails naming
  `make app-start MODE=local`. A variable the shell already holds wins over both files, an empty
  one too, as Bun's `--env-file` sets only what is unset: a shell exporting `DATABASE_URL`, `PORT`
  or an `AWS_*` name runs the app on it, so unset them first. A flag after a script's name reaches
  the app, not Bun: Bun's own go through `BUN_OPTIONS`.
- **Debugging.** Wherever the api and the worker run as processes, they run under Bun's
  inspector, on the tree's port base plus 2 and plus 3 (`AppEnvResource.buildPorts`): the
  `Command.Dev`s of `make app-start` pass `--inspect`, and `make api-dev` and `make worker-dev` set
  `INSPECT_PORT`, which their `dev` scripts read. Each prints the `Bun Inspector` block with the
  address to attach to, `ws://localhost:<port>/api` or `/worker`: the path is fixed, so the
  address holds across the restart a save makes, and a debugger reattaches at it. A `bun run dev`
  without `INSPECT_PORT` takes a free port Bun picks, a new one on each restart, so two apps or
  two trees started by hand never meet on one port. A Lambda under `MODE=stack` runs in a
  container floci starts on Docker's bridge, its ports unpublished, so the host reaches no
  inspector but through a relay container
  ([research/alchemy-native-apps.md](../research/alchemy-native-apps.md)). A breakpoint is also
  hit in an in-process stand, the e2e's `StandTest` ([Tests](#tests)), or a unit test.

### Worktrees

A worktree is a full copy of the environment with a stage of its own, and two stages run on the one
floci side by side (a run of two showed it), and two trees run `make app-start` at once, each on
its own ports.
Each owns its `node_modules` (`bun install`) and its stage, `<app name>_<tree name>`
(`app-template_main` in the main tree, `app-template_<name>` in a worktree), whose resources, the
api's URL included, Alchemy names after it; the tree's stacks, the app stack and the e2e's, share
the stage and differ by name, and every tree shares the one floci container. The stage is `STAGE`
in the tree's `.env`, which the scripts that `make app-start`, `make reset` and `make test-e2e` call
read themselves and pass to Alchemy as `--stage`, a `STAGE=<name>` on make's
command line winning; `make setup` writes the main tree's. A worktree's `.env` holds the main
tree's secrets (`ANTHROPIC_API_KEY`), its stage and its port base, `PORT_BASE`, the first port
whose next port the web listens on under `make app-start`, the two past it the debuggers:
`make setup` writes the main tree's, 3000, and `make worktree` the first a step of 10 past it that
no other tree's `.env` holds, so two trees run `make app-start` at once.

`make worktree NAME=<name>`, run inside the new worktree, writes it. It renames the worktree's
branch `wt/<name>`; with `KEEP=1` the branch keeps its name, for a lab's worktree, which stands on
its ticket branch so accepted code needs no moving ([`/lab`](../../.claude/skills/lab/SKILL.md)).
It installs the tree's dependencies first, links `<name>` beside its folder unless the folder bears
that name or a link already holds it, wherever it points, and refuses the main tree, and before
any change a name that makes no stage Alchemy takes (a `.`, a `/`), a main tree with no `.env`
and a file or folder already named `<name>`; without `NAME` it asks on a terminal, and fails
without one. Every step is safe to repeat, so a rerun finishes a run that stopped midway.
`make worktree-remove DIR=<path>`, run from the main tree, removes one: it asks, runs the
worktree's `make reset`, so its stage does not outlive it in floci, `git worktree remove` and
deletes the symlink naming it; the branch stays, for `git branch -D`. `YES=1` on make's command
line confirms without asking, as an agent or CI must (one from the shell's environment does not),
and without `DIR` it offers a pick of `git worktree list`; both prompts need a terminal, and
without one the command fails instead. Before the reset it refuses a tree `git worktree remove`
would keep (the main tree, uncommitted work), the tree it runs in and a tree that holds another
worktree, which the removal would take with it, stops where git fails, and refuses a worktree whose
floci image, its installed Alchemy's default, differs from the running `alchemy-floci`'s, as its
reset would recreate the shared container and empty every tree's stage; a worktree with no
Alchemy installed has no image to compare.

## Environment

- **One root `.env`**, gitignored: `make setup` creates it from `.env.example` and you edit it
  by hand, and writes the main tree's stage and port base into it, while a worktree's is written
  by `make worktree`: the secrets, its stage and its port base.
  `.env.example` is the template of `.env`: the names you set, uncommented and empty, save the
  deploy's own AWS account, commented, and every other name the code reads, commented, each
  group saying where it comes from under `make app-start` and on a deploy (`make`, the stack), as
  a value set there is ignored at best, and at worst reaches a process or a Lambda the stack did
  not give it to. Nothing checks that it lists every name.
- **Quoting.** Strings are double-quoted (`ANTHROPIC_API_KEY="…"`), numbers are bare.
- **Loading.** `env = false` in `bunfig.toml` turns off Bun's own loading of `.env` files, so a
  process reads only the files its command names. Alchemy's CLI, which `make` runs at the root,
  loads the root `.env` itself, the shell's variables winning over the file's; what a Lambda's
  init reads of `Config` at the plan, Alchemy's config hook binds from there into the Lambda's
  environment ([runtime/CLAUDE.md](../../runtime/CLAUDE.md)).
- **A missing `.env`** is ignored by Alchemy's CLI without a warning. The deploy then fails where
  the stack reads a missing setting (Anthropic's key), with Effect's `ConfigError` naming the
  variable.
  Variables exported in the shell work without a file, which is how CI runs.
- **Reading settings.** A service reads its settings from `Config` in its own layer, as it is
  built: the app's layer (`ApiApp`, `WorkerApp`) closes its leaves on them (Anthropic's key,
  `LOG_LEVEL`, a `Config.LogLevel`, `Info` by default), and its root gives what only the host
  knows: a Lambda's entry over Alchemy's bindings, a process's entry (`<app>.main.ts`) over the
  settings the stack writes to `.alchemy/app.env`, the queue's sender, the database's client, the
  platform.
  The stack and the scripts read their own settings where they use them. A `Config` two
  places read is declared once in `@app-template/kernel/config` (`anthropicApiKey`, `logLevel`),
  and so is each setting the stack hands the processes, a static of `AppEnv` named as its key,
  holding the key the stack writes and the `Config` an app reads (`AppEnv.DATABASE_URL.config`);
  the web's Vite config reads `API_PROXY_URL` and `WEB_PORT` by those names itself, since the web
  declares no kernel. A client of ours takes a `Config` its caller names
  (`<Client>.layerConfig(Config.String('<NAME>'))`), never a key of its own.
  Tests provide their values through `ConfigProvider.fromUnknown`, or a layer, so they never need
  `.env`.

## Dependencies

### Catalogs

Every external version lives once, pinned exactly, in a named catalog in the root `package.json`.
Workspaces reference it as `catalog:<namespace>`; the unnamed `catalog:` is not used.

| Namespace | Holds |
|---|---|
| `tools` | developer-workflow tools that never shape types or runtime behaviour |
| `runtime` | everything else, including the runtime the code targets |
| one per family | a release train, or a core and the plugins that pin it as a range |

Where a family is easy to misplace:

- `@effect/tsgo` sits in `typescript`'s, since it embeds one TypeScript version.
- `@effect-aws/*` is one release train over the AWS SDK and pins the SDK as a range, so the
  lockfile, not a catalog, holds the SDK's version.
- `drizzle-kit` sits in `drizzle`'s, not in `tools`: it peers the orm at the same release, and
  it shapes the migrations.

`bunfig.toml` sets `exact = true`, so `bun add` writes the exact version, never a `^` range.

### Add a dependency

Run `bun add` inside the workspace that imports it:

```sh
cd <workspace>
bun add [-d] --catalog=<namespace> <pkg>@<exact>      # -d for a devDependency
```

Bun writes `"<pkg>": "<exact>"` into the root `catalogs.<namespace>` and
`"<pkg>": "catalog:<namespace>"` into the workspace's `package.json`. A second workspace that
needs the same package declares `"<pkg>": "catalog:<namespace>"` by hand and runs `bun install`.

A dependency on another workspace is declared as `"@app-template/<name>": "workspace:*"`. Also add
that workspace to the importing workspace's `tsconfig.json` `references`, so `tsc -b` builds it
first. No gate catches a missing reference: the pinned TypeScript resolves the workspace through
its package symlink and checks its sources either way.

### Add a workspace

1. Create the folder with `package.json` (`"name": "@app-template/<name>"`, `"private": true`,
   `"type": "module"`, an `exports` entry, and `"imports": { "#<name>/*": "./*.ts" }`).
2. Add `tsconfig.json`: extend `tsconfig.base.json`, set `rootDir: "."` and
   `outDir: "<relative>/node_modules/.cache/tsc/<name>"`, set `include`, and reference the
   workspaces it imports. Copy an existing one, such as `kernel/tsconfig.json`.
3. Add the path to the root `package.json` `workspaces` if no glob covers it. Bun rejects an
   explicit path that does not exist yet, so create the folder first.
4. Add the path to the root `tsconfig.json` `references`.
5. Run `bun install` and `make check`.

Code the browser imports is a package, a folder of `packages/`, never a workspace of its own,
since the web declares no workspace of the app but `packages`
([decisions.md › The API contract in the api](decisions.md#the-api-contract-in-the-api)): the
package joins the `apps/web/**` override's allowed imports, so it imports only `effect` and the
browser's other packages; a new module, kernel part or other package adds nothing there
([decisions.md › Guards are configuration](decisions.md#guards-are-configuration)).

### Add a package

`packages/` is one workspace, `@app-template/packages`, and one `tsconfig.json` project, as the
kernel is: each folder in it is a package, and which package imports which is held as
[decisions.md › Guards are configuration](decisions.md#guards-are-configuration) says. A new
package is a folder with its `index.ts`, an `exports` entry `./<name>` and an `imports` alias
`"#<name>/*": "./<name>/*.ts"` in `packages/package.json`, and its dependencies there. A
sub-entry, a client a package's callers take apart from its others, is a folder in it with its
`index.ts` and an `exports` entry `./<name>/<sub>` (`@app-template/packages/aws/queue`); its files
are reached by the package's alias, `#<name>/<sub>/…`, its test support by
`#testing/<name>/<sub>/*`.

### Upgrade versions

1. `make outdated` lists what is behind.
2. Edit the version in the root `catalogs`. It is the only place a version lives.
3. Run `bun install`, then `make check`, and commit `package.json` with `bun.lock`; after an
   `effect` bump, run `make api-snapshot` before `make check`: the api's snapshot and the web's
   client both come from effect's code.
4. After an `effect`, `drizzle` or `alchemy` catalog bump, run `make vendor-effect`,
   `make vendor-drizzle` or `make vendor-alchemy` on the now clean tree. `git subtree` refuses
   any uncommitted change, so the bump and the vendoring are two commits of the same PR.
   The squash merge drops the pull's `git-subtree-dir:` and `git-subtree-split:` lines, and the
   next pull reads the newest commit on `main` that names the prefix, the last split line in it
   winning. So the PR body carries one prefix's pair, each line at its start, outside the HTML
   comment; a PR that vendors several libraries leaves the other pairs to the next PRs' bodies.

Another repository vendored under `repos/` gets one more target of the same shape.

Upgrading Bun means bumping `packageManager` and `@types/bun` together, so CI uses the new
version.

## TypeScript

- **Project references.** The root `tsconfig.json` has no files of its own and references every
  project, one per workspace. Each is a `composite` project that references what it imports;
  inside `kernel/`, `packages/` and `application/` the plugin `biome-imports.grit` tells the
  parts apart.
- **The Effect compiler's `tsc -b` is the only typecheck gate,** started by its own path
  (`effect-tsgo get-exe-path`), so it holds on an install whose `prepare` did not patch `tsc`.
  It walks the references, reports every type error, and runs the Effect language service,
  whose errors and warnings both fail it (`ignoreEffectWarningsInTscExitCode` stays
  `false`). `make typecheck`, `pre-commit` and CI all run it. `repos/` is never walked: no
  reference points into it.
- **`unstableApiUsage` is a suggestion, and suggestions stay in the editor.** The project uses
  modules marked `@stability unstable` by choice, pinned exactly; at the rule's default
  `warning`, each import of one fails `tsc -b`. `includeSuggestionsInTsc: false` keeps
  suggestion-level hints out of the gate's output.
- **`exactOptionalPropertyTypes` is on,** as in Effect's own repository
  (`repos/effect/tsconfig.base.json`): `key?: T` means the key is absent, so an `undefined` handed
  to it fails `make typecheck` (TS2375, TS2379). A library's option that takes none is fixed at
  our call, by building the object without the key. Which absence is spelled how:
  [effect/schemas.md](../../.claude/rules/effect/schemas.md#absent-values).
- **`bun check` is not a gate.** Bun's native typechecker is faster and emits nothing, but it
  ignores tsconfig `plugins`, so it passes an Effect value that is neither yielded nor assigned.
- **`tsc -b` writes only into `node_modules/.cache/tsc/<workspace>`.** `composite` cannot be
  combined with `noEmit` (TS6310), so the base config emits declarations only, into that
  gitignored cache. Nothing emitted is ever committed.
- **The isolated linker** (`linker = "isolated"`) links each workspace only to the packages it
  declares. An undeclared import fails at runtime and in `make typecheck` with TS2307. References
  alone do not stop it.

### Claude Code's LSP

- **The server is the project's own `tsc`.** The directory marketplace in `.misc/claude/`, which
  `.claude/settings.json` registers (`extraKnownMarketplaces`) and enables (`tsgo-lsp`), runs
  `node_modules/.bin/tsc --lsp --stdio` from the project root: the pinned TypeScript 7 with the
  Effect plugin, nothing downloaded. The official `typescript-lsp` plugin is off for the project:
  its `typescript-language-server` needs the `tsserver.js` TypeScript 7 no longer ships.
- **Navigation only.** The `LSP` tool returns definitions, references, hovers and symbols. Type
  errors stay with `make check`: TypeScript 7 serves only pulled diagnostics
  (`textDocument/diagnostic`), Claude Code reads only pushed ones, so the entry sets
  `"diagnostics": false` (roadmap: [Ideas to weigh › Post-edit type
  diagnostics](roadmap.md#post-edit-type-diagnostics)).
- **The first session after a clone** registers the marketplace in the background, once the
  folder is trusted; the plugin loads from the next session, or after `/reload-plugins`. A
  change to `enabledPlugins` reaches a running session the same way.
- **Back to the official plugin on one machine:** an untracked `settings.local.json` beside the
  project's `.claude/settings.json` overrides it, key by key:

  ```json
  {
    "enabledPlugins": {
      "tsgo-lsp@app-template": false,
      "typescript-lsp@claude-plugins-official": true
    }
  }
  ```

  Two servers claiming `.ts` leave one unused, so turn one off. A bad server entry is skipped
  whole and shows only in `/plugin` › Errors or `claude --debug`.

### Claude Code's Postgres MCP

- **Off for now.** `.mcp.json` declares no server: the stand's database now lives in floci, and
  its address and managed password are the stack's, not a file of the tree's. It comes back with
  the `DATABASE_URL` from the stack's output.

### The libraries' agent files

- **A package's own `CLAUDE.md` is skipped** (`claudeMdExcludes` in `.claude/settings.json`): it
  loads on a read beside it, and Bun's types ship one that prescribes `bun test` and `bun check`.

## Git hooks and CI

`bun install` runs the `prepare` script (`husky && effect-tsgo patch`), which installs the hooks and
patches the `tsc` binary with the Effect language service (`tsc --version` reports `+effect-tsgo`):

| Hook | Runs | Why there |
|---|---|---|
| `pre-commit` | `make typecheck`, then `bunx biome check --staged --no-errors-on-unmatched` | fast checks; only staged files are linted, and nothing is rewritten |
| `pre-push` | `make test` | tests are slower, so they run once per push |

Never skip a hook with `--no-verify`. CI runs the same checks, so a skipped hook fails there.

CI (`.github/workflows/ci.yml`) runs on every pull request and on pushes to `main`:

each gate of `make check` is a job of its own, run in parallel, so one CI run reports every red
gate and none waits behind another: `make test-e2e` in one, the rest by a matrix that lists
`check`'s gates (`lint` with `BIOME=ci`, `test-unit` for `test`), each after
`bun install --frozen-lockfile` on the Bun that `packageManager` pins. A new gate in `check` needs
its line in that matrix. The e2e job pulls floci's image and `postgres:18-alpine` in the
background from its first steps, while Bun installs, and logs how long the pull took.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `TS2307: Cannot find module '@app-template/<name>'` from `make typecheck`, or `Cannot find module` at runtime | the workspace is not declared in this workspace's `package.json`: a missing declaration, or an import the rings refuse (a module in the kernel, the kernel in a package, one app in another) | if [architecture.md › Dependency rules](architecture.md#dependency-rules) allows it, add `"@app-template/<name>": "workspace:*"` and a `tsconfig.json` reference, then `bun install`; else move the code down a ring |
| `TS6059 … is not under 'rootDir'` and `TS6307 … is not listed within the file list of project` | a relative path reaches into another workspace that is not referenced | import it as `@app-template/<name>/…`; relative paths are banned anyway |
| Biome `lint/style/noRestrictedImports`: `… (decisions.md › <decision>)` | the import points outward or across a ring or layer, or a module's `domain/` imports an `@effect/*` package | read the named decision in [decisions.md](decisions.md); move the shared code down a layer, or receive it as an argument; in a module's `domain/`, use an `effect` module; see [architecture.md](architecture.md#dependency-rules) |
| Biome `plugin`: `… never a relative path` | a `./` or `../` import inside a workspace | use `#<part>/<path>`, for example `#chat/domain/chat.model` |
| Biome `plugin`: `a part reaches its own files …` | a file of another module, kernel part or package, through its `#…` alias | import that part's entry, `@app-template/<folder>/<part>`, or its `/testing` |
| Biome `lint/suspicious/noImportCycles`: `This import is part of a cycle` | two files import each other, typically two aggregates' models through their ids | import the other aggregate's id from its `<aggregate>.util.ts`, never its model |
| Biome `assist/source/organizeImports`: `Sort these imports.` | import groups out of order or without blank lines between them | `make fmt` |
| a commit is rejected after `tsc` or Biome output | the `pre-commit` hook failed | fix the reported error, `git add`, and commit again |
| a push is rejected after test output | the `pre-push` hook failed | fix the tests; never use `--no-verify` |
| `<file>:<line> - error TS377001: … effect(floatingEffect)`, or another `effect(<rule>)` | the Effect language service flags a misuse; the name in parentheses is the rule | fix the code (here: yield or assign the Effect). A rule's severity is set in the plugin's `diagnosticSeverity` in `tsconfig.base.json` |
| CI `Install`: `lockfile had changes, but lockfile is frozen` | `package.json` or a catalog changed without `bun install` | run `bun install` locally and commit `bun.lock` |
| `make app-start` fails with a `ConfigError` for `ANTHROPIC_API_KEY` | the tree has no `.env`, which the CLI skips unsaid, or its key is empty | `make setup` (in a worktree, `make worktree`), then set the key |
| `make app-start` fails with a `ConfigError` for `PORT_BASE` | the tree's `.env` predates the port base | `make setup` in the main tree; in a worktree, `make worktree NAME=<its name>` again, `KEEP=1` if it keeps its branch |
| `… at ["LOG_LEVEL"]` | `LOG_LEVEL` is case-sensitive since the Effect config: `Info`, not `info` | write `LOG_LEVEL="Info"` in the tree's `.env`, or leave it out for `Info` |
| `bun install` fails with a workspace path error | an explicit `workspaces` entry points to a folder that does not exist yet | create the folder first, then add the path |
