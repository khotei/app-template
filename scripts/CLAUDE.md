# scripts

The task layer's logic, one Effect CLI the root `Makefile` calls (`bun scripts/main.ts <command>`):
`main.ts` lists the subcommands under one runtime, each in its `<command>.command.ts` in the folder
of what it acts on (`stage/`, `worktree/`, `llm-price/`), its tests mirrored under `__tests__/`.
Make stays the one entry: a target maps its variables to flags and leaves an empty one out.

- A command reads its flags, calls a service and reports, as a handler does: the values and the
  refusals they raise sit in `<topic>.model.ts` (a refusal of no one topic, in a file at the
  root), their rules in a class of statics per kind beside them, and every effect (Alchemy, git,
  make, the files) behind a service whose layer `main.ts` provides, but the writer of a file of
  settings, whose layer the service that computes the file's path provides.
- `scripts` imports `@app-template/core/config`, `@app-template/packages/config` and its
  `/writer`, and, for types, a module's model entry. A command that runs a module's service
  imports that service's entry and `@app-template/core/data` by a lazy `import()` in its
  handler, so no other command loads the data layer, and provides their layers there, the
  database's client on the `DATABASE_URL` of `.alchemy/app.env`. It imports no `runtime`, which
  loads every app's layer: a script runs Alchemy's CLI as a child process. Nothing imports
  `scripts`. Its manifest refuses a workspace other than `domain`,
  `application/core` and `packages` (TS2307), and a lint zone of `application/core` all but
  `modules/` and `kernel/`; review holds the rest but
  test support, as any part of a listed workspace resolves.
- A setting comes from a `Config` of the kernel's config, read from the tree's `.env` through
  `ConfigProvider.fromDotEnvContents` by the service that needs it; a flag given wins.
- A refusal is a `Data.TaggedError` with a `CliError.userMessage` that says how to fix it: the
  CLI prints the message alone, without a stack trace.
- A prompt asks only where a flag is missing on a terminal: a flag's fallback prompt, or a confirm
  in the handler behind `--yes` that fails without a TTY. A bare `Prompt.run` answers its default
  without a TTY, and `--wizard` exits 0 without one.
- A stage runs under its kind's commands alone (`StagePolicy.ensureKind`): `start-app`,
  `test-e2e` and `reset` take a tree's stage, on floci, and `deploy-app` takes `prod` or a pull
  request's `pr-<n>`, on AWS; each refuses the other's before Alchemy starts. `start-app` hands
  `APP_MODE` to `dev` alone, as `drift` and `destroy` run no stack's program.
- The tests of the stage's and the worktree's commands run them through `Command.runWith`, over
  doubles of the spawner (`recordSpawner`) and the terminal, the stage's over a double of the file
  system too, the worktree's in a temporary folder of the real one, so no test runs Alchemy, git or
  docker.
