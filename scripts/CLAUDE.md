# scripts

The task layer's logic, one Effect CLI the root `Makefile` calls (`bun scripts/main.ts <command>`):
`main.ts` lists the subcommands under one runtime, each in its `<command>.command.ts` in the folder
of what it acts on (`stage/`, `worktree/`), its tests mirrored under `__tests__/`. Make stays
the one entry: a target maps its variables to flags and leaves an empty one out. Decision:
[Scripts as one CLI](../docs/knowledge/decisions.md#scripts-as-one-cli).

- **A command reads its flags, calls a service and reports**, as a handler does: the values and
  the refusals they raise sit in `<topic>.model.ts`, their rules in a class of statics per kind
  beside them, each piece tested alone, and every effect (Alchemy, git, docker, make, the files)
  behind a service whose layer `main.ts` provides
  ([architecture.md › Where things live](../docs/knowledge/architecture.md#where-things-live)).
- **It imports `@app-template/kernel/config`, `packages/*` and, in a command that runs a
  module's service, by a lazy `import()`, that module's facade; nothing imports it.** That
  command imports the facade and `@app-template/kernel/data` in its handler, so no other command
  loads the data layer, and provides their layers there, the database's client on the
  `DATABASE_URL` of `.alchemy/app.env`. Never `runtime`, which loads every app's layer: a script
  runs Alchemy's CLI as a child process. Its manifest and TS2307 refuse another workspace; review
  alone keeps the rest to these, as any part of a listed workspace resolves; no Biome override.
- **A setting comes from a `Config` of the kernel's config**, read from the tree's `.env`
  through `ConfigProvider.fromDotEnvContents` by the service that needs it; a flag given wins.
- **A child that holds the terminal** (`alchemy dev`) runs in the foreground: `detached: false`,
  so Ctrl+C reaches it, and `killSignal: 'SIGINT'` when the script is interrupted; its non-zero
  exit code becomes the script's, its output already on the terminal.
- **A refusal is a `Data.TaggedError` with a `CliError.userMessage`** that says how to fix it:
  the CLI prints the message alone, without a stack trace.
- **A prompt only where a flag is missing on a terminal:** a flag's fallback prompt, or a confirm
  in the handler behind `--yes` that fails without a TTY. Never a bare `Prompt.run`, which answers
  its default without a TTY, and never `--wizard` from Make, which exits 0 without one.
- **A stage runs under its kind's commands alone** (`StagePolicy.ensureKind`): `start-app` and
  `reset` take a tree's stage, on floci, and `deploy-app` takes `prod` or a pull request's
  `pr-<n>`, on AWS; each refuses the other's before Alchemy starts. `start-app` hands `drift` and
  `dev` one `APP_MODE`, so the repair plans the shape the run deploys; a destroy runs no shape.
- **`deploy-app --yes` approves what a deploy asks:** its plan, and a missing or outdated state
  store's bootstrap or upgrade; CI passes it, as Alchemy refuses to deploy without a terminal to
  ask, and a laptop leaves it out to keep that approval.
- **A test runs the command through `Command.runWith`,** doubling only the spawner
  (`recordSpawner`), the terminal and the file system, so no test runs Alchemy, git or docker; a
  command that runs a module's service has none, its service's test holding the flow.
