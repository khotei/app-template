# Tooling

How to run, check and extend the monorepo, and why it is set up this way. Every version is pinned
once in the root `package.json`: Bun's in `packageManager`,
the rest in [Catalogs](#catalogs); a doc says "the pinned version" and never repeats it.

## Commands

Everything runs through the root `Makefile` (GNU Make 3.81, the macOS default). There is no
`Makefile` in any workspace. Beyond Bun, one tool is a prerequisite: Docker, for `make test-e2e`,
`make app-start` and `make docs`, which runs lychee from its image; `make check` needs only Docker,
and `make setup` and `make test-unit` need none.

`make help` lists every target with what it does; a recipe, and why it is so, is in the
`Makefile`. `make check` runs every gate, in the order its recipe lists, before every commit and
step report.

The code's lint and format configuration is the `[lint]` and the `[fmt]` of `bunfig.toml`, read
by `bun lint` and `bun fmt`, the import groups included; the code's lint rules are the
`[lint.rules]` of `bunfig.toml`.
`typeAware = true` adds Bun's type-aware `@typescript-eslint` rules, which build their own
TypeScript program apart from `make typecheck`: about 1 s more on the whole tree and 0.2 s on a
few staged files. A type-aware rule named in `[lint.rules]` builds it even without the key, and
those of the key's rules that refuse Effect's forms or find nothing useful in the tree are turned
off there, each with its reason. These rules see Promises; an Effect left unrun stays the Effect
language service's, in `make typecheck`.
`make fmt` applies `bun lint`'s fixes and not its suggestions, some of which change what the code
does: `make lint` reports those findings, an unused import among them, and a person chooses.
It does write an import used only as a type as `import type`, and Vite then no longer loads the
module, which Bun loads in neither form: a module loaded for its side effect is a bare
`import '<module>'`.
A comment that silences a lint rule or an Effect diagnostic says why after ` -- `, on its own line:
`// eslint-disable-next-line <rule> -- <why>`. `bun/no-restricted-text` refuses one that does not, a
`WORKAROUND` in another form than its marker's, and a `TODO`; it reads the comments of the code
`bun lint` reads, not the `Makefile`'s nor a TOML or JSON file's. `no-unnecessary-condition`
trusts the types and so refuses a sound check wherever a value can be other than its type says, each
kept by such a comment: a `let` that only a callback sets, a property read again after a call that
may change it (`signal.aborted`), a browser API a page may lack, JSON cast to a type.
`prefer-nullish-coalescing` also refuses a logical OR of booleans that may be absent,
`message.failed || force`, where `??` would change the answer, as `false ?? true` is `false`: it is
written `message.failed === true || force`.
`no-restricted-syntax` holds forms the rules ban and a case left out of the run by a `skip` or an
`only`, an entry a form, and `no-restricted-properties` functions that another module's replace,
each message saying what to write or why the form is refused. They read the text and resolve no
name, so a form reached another way passes: among others, overloads intersected by their aliases, a
`JSON.stringify` put in a constant before the log call. An `overrides` entry replaces a rule's whole
list for its files, the ban on relative paths with it, so each exception to them is a comment in the
code.
The web's classes are checked by `eslint-plugin-better-tailwindcss`, a plugin of `bun lint` that asks
Tailwind itself which classes `apps/web/styles.css` gives. Its settings name the web's folder as
`cwd`: without it the plugin finds no Tailwind from the root, checks nothing and passes.
`.misc/lint/` keeps markdownlint's config and the rule filter, for what serves the repo and not the
template's code. `make docs` hands `markdownlint-cli2` its config with `--config`, so an
editor's markdownlint, which looks for a config by name, does not apply the repo's rules.
`make docs` then checks the links of the Markdown outside `repos/`, `.github/` and `ai-docs/tickets/`,
the folders' `CLAUDE.md` among them: each relative link names a file that exists and its `#anchor` a
heading of it. A ticket keeps its links as they were written, so none of them is checked.
Markdown is markdownlint's alone: `bun fmt` ignores `**/*.md`.

One unit file, or the tests whose name matches, through vitest itself (`vitest` without `run`
watches):

```sh
bun --bun vitest run --project unit <workspace>/__tests__/<path>.test.ts -t <name>
```

The e2e run through `make test-e2e` alone, one at a time per tree: the scripts' `test-e2e`
repairs the tree's stage first and hands the run the stage as `STAGE`, and two runs in one tree
rebuild each other's template database. A bare `vitest --project e2e` deploys to Alchemy's own
`test_<user>` stage instead.

`CHANGED=<ref>` on `make test`, `make test-unit` or `make test-e2e` runs only the tests that import,
directly or not, a file changed since the branch left `<ref>` or not committed yet; with no e2e test
among them the stack is left alone. Vitest follows imports only, so `forceRerunTriggers` in
`vitest.config.ts` names the files that run every test. The pre-push hook and a pull request's CI
choose the tests so; `make check` and CI on `main` run them all, which catches a link neither shows.

`bun --bun vitest run` runs both projects at once; `bun test` would instead start Bun's own test
runner, which ignores the vitest projects and their setup.

Scripts live only where `make` calls them: the root `package.json` holds `prepare` (`make lint`
and `make fmt` call `bun lint` and `bun fmt` themselves); each process app (`server`, `workers`, `web`)
holds `dev`; `e2e/system` and the other workspaces hold none.

## Tests

Tests run on vitest, on the Bun runtime (`bun --bun`), so `Bun.serve` and the other Bun APIs work
inside them. Bun's own runner is not used, because `@effect/vitest` (`it.effect`, `it.layer`,
`TestClock`) needs vitest. Which seam a test checks, which double it takes, and why:
[testing.md](testing.md).

Each folder exists so its path tells what a file is. A workspace's unit tests sit in
`__tests__/` and its integration tests in `__e2e__/`, as vitest picks a project by folder and a
reader tells one from the other and from source by its path. Their support sits in
`__tests__/testing/`, behind a `/testing` entry a test imports and source may not, and the support
only the e2e run reads in its `e2e/`, behind an entry of its own, so a unit test reaches no database
or bucket. The system tests have a test app, `e2e/system`, since in either app they would make the api
import the worker, and apps never import each other; `packages/testing` holds what several parts
share. Why:
[test-support-lives-with-its-users](../../.claude/rules/tests/doubles.md#test-support-lives-with-its-users).

- **The levels.** Which level shows a behaviour:
  [behaviour-proven-at-its-lowest-level](../../.claude/rules/tests/levels.md#behaviour-proven-at-its-lowest-level);
  what only a test over the backend proves:
  [backend-behaviour-proven-on-the-backend](../../.claude/rules/tests/backend.md#backend-behaviour-proven-on-the-backend).
- **A folder per level, beside the source.** Each part keeps its unit tests in its own `__tests__/`
  and its integration tests in `__e2e__/`: a module (`domain/<type>/<module>/__tests__/`,
  `application/core/modules/<type>/<module>/__tests__/` and its `__e2e__/`), a kernel part
  (`application/core/kernel/<part>/__tests__/`,
  `application/core/kernel/<part>/__e2e__/`), a module of the UI application or of the headless
  layer, or a part of the interfaces' kernel
  (`application/ui/{modules,headless}/<type>/<module>/__tests__/`,
  `application/ui/kernel/<part>/__tests__/`, unit tests alone), a package or a package's sub-entry
  (`application/core/packages/aws/queue/__e2e__/`), and an app, `runtime` and `scripts` at their
  top; the test app `e2e/system` holds the system tests. A test mirrors its source path there, and a
  suite with no source is named for what it checks. Why:
  [test-support-lives-with-its-users](../../.claude/rules/tests/doubles.md#test-support-lives-with-its-users).
- **Test support in `__tests__/testing/`,** the files ending in a `.test-<role>` suffix
  ([name-carries-its-role](../../.claude/rules/principles/names.md#name-carries-its-role)), imported
  as `@app-template/<workspace>/<path>/testing`, by `#<path>/testing` from another part of its
  workspace, and aliased `#testing/<part>/*` (`#testing/*` in a workspace
  of one part, as an app). The support only the e2e run uses, as it reads that run's floci, sits in
  `__tests__/testing/e2e/` (the e2e run's `globalSetup` in `runtime/`'s), behind an `index.ts` of
  its own that `__tests__/testing/index.ts` does not re-export: imported as
  `@app-template/<workspace>/<path>/testing/e2e` and aliased `#testing/<part>/e2e/*`. Support one
  part alone reads keeps the alias and no entry. Suites compose these barrels instead of copying
  them. A unit test mocks each repository it calls with `Layer.mock`, in the test; a module's fakes
  of its leaves ([which](../../application/core/modules/CLAUDE.md)) live in that module's. The
  shared `packages/testing` holds only the support several parts use; a package's own (its Postgres
  or SQS and S3 clients) lives in that package, as a kernel part's does.
- **What a test may import.** A unit test imports its workspace's source and the `/testing` of
  the parts its folder may import; an integration or a system suite also their `/testing/e2e`,
  which a unit test never imports. The `e2e/system` test app holds the system tests alone, the suites
  through the api in `e2e/system/api/`, aliases its own support `#testing/*` (`e2e/system/testing/`)
  and is the one workspace that imports the processes' `./testing`, so an app has no `__e2e__/` of
  its own; the API contract's, the client (`@app-template/api/rest/testing`), the
  api's unit tests take too.

Which suite runs where:

| Layer | Suite | Runs on |
|---|---|---|
| domain | `domain/<type>/<module>/__tests__/` | plain values, the module's own fixtures (`@app-template/domain/<module>/testing`), which every other suite takes too |
| behaviour | `application/core/modules/<type>/<module>/__tests__/` | memory only: `Layer.mock` of the repositories, a module's fakes of its leaves (`@app-template/core/<module>/testing`), `DbTransaction.layerTest` |
| data | `application/core/kernel/data/__e2e__/<topic>/` | Postgres (`DatabaseClientTest`) or a bucket of floci's S3 (`layerS3BucketTest`), in rows and the bucket's entity |
| flow | `application/core/modules/<type>/<module>/__e2e__/use-cases/` | Postgres (`DatabaseClientTest`): a race or a rollback of a use case's writes together, its repositories real, its outside client or its queue doubled |
| boundary | `application/core/kernel/<part>/__e2e__/`, `application/core/packages/<package>/__e2e__/`; an adapter's suite in `application/core/modules/<type>/<module>/__tests__/infra/adapters/` | the e2e run's floci; the assistant over a recording client |
| tools | `application/core/kernel/<part>/__tests__/`, `packages/<package>/__tests__/`, `application/core/packages/<package>/__tests__/` | memory only |
| the UI application and the headless layer | `application/ui/kernel/<part>/__tests__/`, `application/ui/{modules,headless}/<type>/<module>/__tests__/` | memory only: the api's real client over one stand-in for the api at `fetch`, `scriptApi`, which answers the calls a case scripts and dies at any other |
| apps | `apps/<app>/__tests__/` | memory only: the api's routes (`ApiRoutesLayer`), served by `BunHttpServer.layerTest`, and the queue handlers (directly, `application/core/queues/__tests__/<module>/`), over `Layer.mock` of the service each reads; no unit suite builds a service's `layer`, which the assembled suites do |
| task layer | `scripts/__tests__/` | the commands of a stage and of a worktree, through `Command.runWith`, over a fake spawner that records each argv after the variables it sets and answers it as a case says, by a text or an exit code, one for every call or a script of them (`recordSpawner`), a file system that holds the tree's `.env` or a temporary folder of worktrees, and a terminal pressing a case's keys (`layerTerminalTest`) |
| assembled | `e2e/system/api/`: the journey, another user's refusal and the faults that cross a process, each a request to the api | both app layers in one runtime (`layerStandTest`) |

- **The data layer's suites.** A repository's `.repository.e2e.ts` and a table's `.table.e2e.ts` sit
  in their part's `__e2e__/` at the source's path, in
  `application/core/modules/<type>/<module>/__e2e__/` or
  `application/core/kernel/data/__e2e__/<topic>/`, on `DatabaseClientTest`
  (`@app-template/core/data/testing/e2e`); `flipSqlError`, which reads the `SqlError` of a
  refused statement, comes from `@app-template/core/db/testing/e2e`. What they check:
  [database.md › Tests](database.md#tests). A limit, a pattern or an enum's values is declared in
  its table, and a model that holds it declares its own. The data layer's integration tests accept a
  check's extreme value and refuse what is just past it.
- **One root `vitest.config.ts`, two projects,** chosen by `--project`: `unit` runs
  `__tests__/**/*.test.ts`; `e2e` runs `__e2e__/**/*.e2e.ts` and the test app's
  `e2e/system/**/*.e2e.ts`, on Docker, and alone has the `globalSetup`. Each project lists the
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
  `PgClientTest` from `@app-template/core/db/testing/e2e`, a fresh database copied from the
  template, and a test on S3 or SQS its own bucket (`layerS3BucketTest`) or queue (`createQueue`)
  from `@app-template/core/aws/testing/e2e`
  ([aws.md › Tests on Docker](aws.md#tests-on-docker)). The unit suites run on neither. The e2e
  run's tests need Docker and nothing else: no `.env`, no `make app-start`, and two trees run them
  side by side.
- **The journey, in the `e2e/system` test app.** `layerStandTest(options)`, in the test app's support,
  runs the api's and the worker's layers in the test's runtime over a `PgClientTest` database,
  queues of its own over `SqsClientTest` and the chat's own assistant, Anthropic's API scripted
  ([ai.md](ai.md)). The journey's cases share one stand; a case of a fault or a limit takes a stand
  of its own, whose options set it: what Anthropic responds to a reply's request, a queue SQS
  refuses, a user's spend limit. The journey proves the wiring; every rule keeps its lower seam.
- **Concurrent within a file.** Both projects set `sequence: { concurrent: true }`; since every
  test owns its database and its stage, nothing is shared between tests. The journey's block
  opts out, since its tests share one stand.
- **Time.** `it.effect` provides a fresh `TestClock` per test, so time stands still unless the
  test moves it; `it.live` runs on the real clock. `@effect/vitest`'s `layer(…)` instead builds
  one `TestClock` for its whole block, so under concurrency one test's `adjust` would move its
  neighbours' time. `PgClientTest` gives its pool the live clock in any case: the pool reads
  `Clock` once when it is built, and a `TestClock` there stalls every statement.
- **An interrupt.** A flow that runs `Effect.uninterruptible`, whole or but for one step, has a
  case that interrupts it at a chosen point: a mocked leaf holds its call on a `Deferred`, the
  test forks the method, waits for the call and interrupts the fiber.
  `Fiber.interrupt` waits for its fiber to end, so where the held call runs uninterruptible, the
  test forks the interrupt with `{ startImmediately: true }`, releases the call and joins it: an
  interrupt not forked there hangs on the held call, and one forked to start later comes after the
  release, past the held call. A util of the chat module's testing folder holds a call, and
  another takes these steps. The test then asserts what the flow wrote, and the
  events it sent where it sends any.
- **Output.** vitest switches to its `minimal` reporter when it detects an agent (`CLAUDECODE`,
  `AI_AGENT`): failures and a summary only. A terminal without them gets the per-file `default`
  reporter; `bun --bun vitest run --reporter=default` forces it.
- **Errors are compared by their encoded form,** with `assertSchemaEquals` from
  `@app-template/packages/testing`: under Bun two errors with equal fields differ at random (why:
  its TSDoc). A `Data.TaggedError` has no encoded form: its class and its fields are compared.

## Run and debug

- **One command, three modes.** `make app-start` runs the scripts' `start-app` on the tree's
  stage: it deploys the app stack into floci and watches, the resources the same in each mode, the
  apps as `MODE` says (`APP_MODE`, which the scripts hand Alchemy's `dev`):

  | `MODE` | api and worker | web | `.alchemy/app.env` | who starts the apps |
  |---|---|---|---|---|
  | `dev`, the default | processes, a `Command.Dev` each, `bun --watch`, inspector on | Vite, its page calling the api's process | written | the stack |
  | `local` | none the stack starts; yours are processes, inspector on | none the stack starts; yours is Vite, its page calling the api's process | written | you: `make server-dev`, `make workers-dev`, `make web-dev` |
  | `stack` | Lambdas in floci's runtime containers, no inspector | Vite; the browser refuses its page's calls of the Function URL ([aws.md › The local stand-in](aws.md#the-local-stand-in)) | removed | the stack |

  A save of an app's file restarts its process, with no plan: the api answered with its new code
  408 ms after the save in `dev` and 398 ms in `local`, at the median of five; in `stack` the
  stack loads the apps' code, so a save plans the stack again (`Plan ready` 2.3 to 4.4 s) and
  swaps the Lambda's code, the api's new answer 3.95 s after the save. A
  switch of mode on one stage deletes and creates the apps' rows alone; the resources keep their
  data. Ctrl-C stops the watch and the processes. `make app-start STAGE=<name>` runs another
  tree's stage on floci, and refuses `prod` and a pull request's `pr-<n>`: those are
  `make app-deploy STAGE=<name>`'s, which deploys them to AWS and refuses a tree's stage. `YES=1`
  on make's command line passes `--yes`, approving what Alchemy asks a terminal for and refuses
  without one: the plan, and a missing or outdated state store's bootstrap or upgrade.
- **By hand.** `make app-start MODE=local` writes `.alchemy/app.env` (mode 0600: the database's
  password is in it) and starts nothing but the resources; `make server-dev`, `make workers-dev` and
  `make web-dev` then run the apps over the root `.env` and that file, the api and the worker
  under `bun --watch`, the web under Vite, which reloads the page itself. An app started before
  the stack wrote the file logs `no .alchemy/app.env loaded (make app-start writes it)`, then fails
  on the first setting it misses; the web's Vite fails naming `make app-start MODE=local`, from its
  own config, as the web declares no kernel. Where a setting comes from, and which wins:
  [Environment](#environment).
- **Look inside the stage.** With `.alchemy/app.env` written, from the tree's root; neither
  `psql` nor `aws` is needed. The database, its certificate unchecked as a process's is
  (floci's CA is self-signed: without `tls` the query fails with `SELF_SIGNED_CERT_IN_CHAIN`):

  ```sh
  bun --env-file=.alchemy/app.env -e 'const sql = new Bun.SQL(process.env.DATABASE_URL, { tls: {
  rejectUnauthorized: false } }); console.log(await sql`select count(*)::int as chats from chats`);
  await sql.close()'
  ```

  `make app-start` prints the same URL in full as `databases.app.url`, for a client of your own; a
  deploy prints the cluster's `endpoint` alone, so its master password stays out of its outputs
  and CI's log.

  A queue message's queue and its dead-letter queue on floci, read-only, by SQS's query API
  over curl's own signing (floci takes the key `test`); the prefix lists every tree's, each
  named after its stage:

  ```sh
  curl -s --aws-sigv4 aws:amz:us-east-1:sqs --user test:test \
    'http://localhost:4566/?Action=ListQueues&QueueNamePrefix=app-template-user-message-created'
  curl -s --aws-sigv4 aws:amz:us-east-1:sqs --user test:test http://localhost:4566/ \
    --data-urlencode Action=GetQueueAttributes --data-urlencode QueueUrl=<a QueueUrl above> \
    --data-urlencode AttributeName.1=ApproximateNumberOfMessages \
    --data-urlencode AttributeName.2=ApproximateNumberOfMessagesNotVisible
  ```

  A message the worker failed three times waits in the `-dlq-` queue (`maxReceiveCount` 3 in the
  queue's `RedrivePolicy`, which `AttributeName.1=All` shows).
- **A deploy** (`make app-deploy`) runs the `stack` shape on AWS; it differs from a tree's stage
  in four places, each chosen by the stage's kind: the state store, the web's site, the cookie's
  `Secure` and the database's certificate check
  ([aws.md › The local stand-in](aws.md#the-local-stand-in)).
- **What each target runs.** A target is a thin line in the `Makefile`; the scripts' CLI turns
  its flags into Alchemy's commands, each run at the root, in the foreground. Each level, as the
  code holds it now, with `<stage>` the tree's `STAGE` and `<base>` its `PORT_BASE`:

  ```sh
  make app-start MODE=local
  # → bun scripts/main.ts start-app --mode local         (-s <stage> when STAGE= is on make's line)
  # → bun --bun runtime/node_modules/.bin/alchemy drift --repair -c runtime/app.stack.ts
  --stage=<stage>
  # → APP_MODE=local bun --bun runtime/node_modules/.bin/alchemy dev -c runtime/app.stack.ts
  --stage=<stage>
  #   (MODE=stack first removes .alchemy/app.env)

  # make app-start (dev): what the stack's Command.Dev runs, its env the record of .alchemy/app.env
  cd apps/server && bun --env-file=../../.env --inspect=localhost:<base+2>/server --watch server.main.ts
  cd apps/workers && bun --env-file=../../.env --inspect=localhost:<base+3>/workers
  --watch workers.main.ts

  make server-dev
  # → cd apps/server && INSPECT_PORT=$(( <base> + 2 )) bun run dev
  # → bun --env-file=../../.env --env-file=../../.alchemy/app.env
  --inspect=localhost:${INSPECT_PORT:-0}/server --watch server.main.ts
  make workers-dev      # the same in apps/workers: <base> + 3, /workers, workers.main.ts
  make web-dev
  # → cd apps/web && bun run dev
  # → bun --env-file=../../.env --env-file=../../.alchemy/app.env --bun vite

  make test-e2e
  # → bun scripts/main.ts test-e2e
  # → bun --bun runtime/node_modules/.bin/alchemy drift --repair -c runtime/app.e2e.stack.ts
  --stage=<stage>
  # → STAGE=<stage> bun --bun vitest run --project e2e
  make llm-prices      # runs no Alchemy: the tree's database, at .alchemy/app.env's DATABASE_URL
  # → bun scripts/main.ts refresh-llm-price

  make reset
  # → bun scripts/main.ts reset
  # → bun --bun runtime/node_modules/.bin/alchemy destroy -c runtime/app.stack.ts --yes
  --stage=<stage>
  # → bun --bun runtime/node_modules/.bin/alchemy destroy -c runtime/app.e2e.stack.ts --yes
  --stage=<stage>
  # → rm .alchemy/app.env
  make app-deploy STAGE=prod YES=1
  # → bun scripts/main.ts deploy-app -s prod --yes
  # → bun --bun runtime/node_modules/.bin/alchemy deploy -c runtime/app.stack.ts --yes --stage=prod
  ```

  Why each step is there: the `drift --repair` before `dev` recreates what a restart of floci lost,
  which `alchemy dev` does not (alchemy-run/alchemy#2822, #4090), from the props the state holds,
  so it runs no stack's program and takes no `APP_MODE`; `--stage=<stage>` is one token,
  so a stage that reads as a flag is still checked as a name; a `stack` start removes the env file
  first, for one an earlier form of the stack wrote that its state does not hold; each process
  names the root `.env` by `--env-file`, as `bunfig.toml`'s `env = false` loads none by itself
  (the worker would miss `ANTHROPIC_API_KEY`); a `Command.Dev` runs from its app's folder by a
  relative path, as Alchemy splits a command on whitespace and a tree's folder may hold a space
  (`runtime/app.stack.ts`, a `WORKAROUND`). Never run `alchemy` yourself: the scripts pass the
  tree's stage, and one `alchemy-floci` holds every tree's
  ([runtime/CLAUDE.md](../../runtime/CLAUDE.md)).
- **The variables make reads.** `MODE` (`dev`, `local`, `stack`; `dev` when empty) from make's
  command line or the shell's environment, as any make variable; `STAGE` and `YES` from make's
  command line alone, as one exported in a shell that loaded another tree's `.env` would run that
  tree's stage or approve a deploy unasked, the scripts reading `STAGE` from the tree's `.env`
  otherwise; the inspectors' ports from `PORT_BASE` in the tree's `.env`, which `server-dev` and
  `workers-dev` read with `sed` and pass as `INSPECT_PORT`, none without a `PORT_BASE`; `NAME`,
  `KEEP` and `DIR` for the [Worktrees](#worktrees) targets.
- **Bun's own flags.** A flag after a script's name reaches the app, not Bun (`bun run dev --smol`
  put `--smol` in the app's `process.argv`); Bun's own go through `BUN_OPTIONS`
  (`BUN_OPTIONS=--smol make server-dev` puts it in `process.execArgv`). To change the inspector
  flag itself (`--inspect-wait`, which holds the first line until a debugger attaches), run the
  raw line above in the app's folder with that flag in place of `--inspect`.
- **Debugging.** Wherever the api and the worker run as processes, they run under Bun's
  inspector, on the tree's port base plus 2 and plus 3 (`AppEnvResource.buildPorts`): the
  `Command.Dev`s of `make app-start` pass `--inspect`, and `make server-dev` and `make workers-dev`
  set `INSPECT_PORT`, which their `dev` scripts read. Each prints the `Bun Inspector` block with the
  address to attach to, `ws://localhost:<port>/server` or `/workers`, and a `debug.bun.sh` link that
  opens Bun's debugger in a browser; an editor attaches to the `ws://` address. The path is fixed,
  so the address holds across the restart a save makes, and a debugger reattaches at it. A
  `bun run dev` without `INSPECT_PORT` takes a free port Bun picks, a new one on each restart, so
  two apps or two trees started by hand never meet on one port. A port another process holds
  does not stop the app: Bun prints the banner and runs, and the address reaches the other
  listener (a `WebSocket` to it failed with `Expected 101 status code: 200`). A Lambda under
  `MODE=stack` runs in a container floci starts on Docker's bridge, its ports unpublished, so the
  host reaches no inspector but through a relay container. A breakpoint is also hit in an in-process
  stand, the e2e's `layerStandTest` ([Tests](#tests)), or a unit test. A breakpoint set from an
  editor has not been run.

### Worktrees

A worktree is a full copy of the environment. Every tree shares the one `alchemy-floci` container
and Docker, and nothing else, so two trees run `make app-start` at once, each on its own ports, and
`make test-e2e` at once, each on its own e2e stack (a run of two showed both).
Each owns its `node_modules` (`bun install`), its `.alchemy/` with the stage's state and `app.env`,
and its stage, `<app name>_<tree name>` (`app-template_main` in the main tree,
`app-template_<name>` in a worktree), whose resources, the queues, the database cluster and the
api's URL included, Alchemy names after it; the tree's stacks, the app stack and the e2e's, share
the stage and differ by name. The stage is `STAGE` in the tree's `.env`, which the scripts that
`make app-start`, `make reset` and `make test-e2e` call read themselves and pass to Alchemy as
`--stage`, a `STAGE=<name>` on make's command line winning; `make setup` writes the main tree's.
A worktree's `.env` holds the main tree's secrets (`ANTHROPIC_API_KEY`), its stage and its port
base, `PORT_BASE`, the first port whose next port the web listens on under `make app-start`, the
two past it the debuggers: `make setup` writes the main tree's, 3000, and `make worktree` the
first, by steps of 10 past it, at least 10 away from every other tree's. A cookie of one tree is
unknown to the other (401 `IdentityUnknownError`), a message sent in one is handled by that tree's
worker alone, and a save restarts that tree's process alone. Run a target from inside the tree it
is for: `make` reads that tree's `.env`.

`make worktree NAME=<name>`, run inside the new worktree, writes the worktree's `.env`. It renames
the worktree's branch `wt/<name>`; with `KEEP=1` the branch keeps its name, for a lab's worktree,
which stands on its ticket branch so accepted code needs no moving
([`/lab`](../../.claude/skills/lab/SKILL.md)).
It installs the tree's dependencies first, links `<name>` beside its folder unless the folder bears
that name or a link already holds it, wherever it points, and refuses the main tree, and before any
change a name that makes no stage Alchemy takes (a `.`, a `/`), a main tree with no `.env` and a
file or folder already named `<name>`; its first change is the branch's rename, so a name another
branch has, or a detached HEAD, which git refuses there, leaves nothing behind; without `NAME` it
asks on a terminal, and fails without one. Every step is safe to repeat, so a rerun finishes a run
that stopped midway; but it writes the tree's `.env` anew, with the main tree's `ANTHROPIC_API_KEY`,
the stage and a port base alone, so any other line you added there is lost: keep a copy first.
This target and the next read `git worktree list --porcelain -z`, which needs git 2.36 or newer.
`make worktree-remove DIR=<path>` removes one, run from another tree whose `Makefile` has the
target: the main tree, or, while the main tree is on a commit before the target (it stops with
`No rule to make target 'worktree-remove'`), any other worktree. It asks, runs the
worktree's `make reset`, so its stage does not outlive it in floci, `git worktree remove` and
deletes the symlink naming it; the branch stays, for `git branch -D`, and of a tree on none the
report names the commit. `YES=1` on make's command line confirms without asking, as an agent or CI
must (one from the shell's environment does not), and without `DIR` it offers a pick of
`git worktree list`; both prompts need a terminal, and without one the command fails instead. Before
the reset it refuses a tree `git worktree remove` would keep (the main tree, a locked one,
uncommitted work, a folder git does not list), the tree it runs in and a tree that holds another
worktree, which the removal would take with it, and stops where git fails. All of it is checked
again after the reset, when a tree it refuses stays with its stage gone. The reset is of the stage
in the tree's `.env`, whatever `STAGE` make's command line sets, and runs on the floci that serves
(Alchemy's `ALCHEMY_FLOCI_EXTERNAL=1`); it neither starts nor recreates the container, which would
empty every tree's stage: with floci down, a tree whose stage still holds resources stays until
floci serves again (`docker start alchemy-floci`, or a `make app-start`).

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
  environment
  ([layers-are-statics-of-their-service](../../.claude/rules/effect/layers.md#layers-are-statics-of-their-service)).
- **A missing `.env`** is ignored by Alchemy's CLI without a warning. The deploy then fails where
  the stack reads a missing setting (Anthropic's key), with Effect's `ConfigError` naming the
  variable.
  Variables exported in the shell work without a file, which is how CI runs.
- **Three sources.** The tree's `.env`, yours and `make`'s (the secrets, `STAGE`, `PORT_BASE`);
  `.alchemy/app.env`, which the stack writes in `dev` and `local` with what it declared (floci's
  address, the database's URL, the queues' URLs, the ports), as a process reaches no binding; and
  a Lambda's environment, which Alchemy's bindings fill where it runs, under `MODE=stack` and on
  a deploy: no file reaches a Lambda, but what its init reads of `.env` at the plan, which the
  config hook copies (Anthropic's key, `LOG_LEVEL`, the user's limit).
- **One value's path,** the queues' URLs as the example. `AppQueues` declares a queue per queue
  message; the stack hands their URLs, `queues.<name>.url`, to `AppEnvResource.declare`
  (`runtime/common/app-env.ts`), which encodes a whole value of `AppEnvResource.written`
  (`QUEUE_URLS`, a record by queue name, encoded as the `<name>=<url>` pairs joined by commas; a
  field left out, added or misspelt fails typecheck), declares the `AppEnvResource.File` that
  writes it through `ConfigWriter` to `.alchemy/app.env` at mode 0600 on every apply, and in `dev`
  also passes it as each `Command.Dev`'s environment. The process reads it through `bun
  --env-file` into its environment, and its class's `layerProcess` (`apps/server/server.layer.ts`) reads
  `AppEnv.config.QUEUE_URLS` (`application/core/kernel/config/app-env.ts`), a record by queue name,
  not JSON, as the writer refuses a `"`. Before anything else a process's entry runs
  `AppEnv.logSource`, which logs `settings from <path>`, the file's `APP_ENV_FILE`, or `no
  .alchemy/app.env loaded (make app-start writes it); reading the environment`; a missing setting's
  `ConfigError` that follows names its key. The file, its password elided:

  ```sh
  # Written by the app stack of stage app-template_main; make app-start rewrites it, make reset
  removes it.
  APP_ENV_FILE=/<tree>/.alchemy/app.env
  AWS_ACCESS_KEY_ID=test
  AWS_ENDPOINT_URL=http://localhost:4566
  AWS_REGION=us-east-1
  AWS_SECRET_ACCESS_KEY=floci-secret-access-key
  DATABASE_URL=postgresql://app:<password>@<cluster>.rds.localhost.floci.io:5432/app_template?sslmode=verify-full
  PORT=3000
  QUEUE_URLS=user-message-created=https://localhost:4566/000000000000/app-template-user-message-created-app-template-main-<suffix>,message-retried=…,chat-initialized=…
  VITE_API_URL=http://localhost:3000
  WEB_ORIGIN=http://localhost:3001
  WEB_PORT=3001
  ```

  A process's pool overrides the URL's `sslmode` and leaves the certificate unchecked
  ([aws.md › The local stand-in](aws.md#the-local-stand-in)).
- **Who reads which key.**

  | Reader | Reads |
  |---|---|
  | the api's process | `APP_ENV_FILE`, `PORT`, `WEB_ORIGIN`, `DATABASE_URL`, `QUEUE_URLS`, and `AWS_ENDPOINT_URL`, `AWS_REGION` and the key pair (`AppEnv.awsClient`), through `AppEnv`; `LOG_LEVEL`, `USER_SPEND_LIMIT_ENABLED`, `USER_SPEND_LIMIT_USD`, `USER_ACTIVE_RUNS_LIMIT_ENABLED`, `USER_ACTIVE_RUNS_LIMIT`, `GLOBAL_BUDGET_PER_DAY_ENABLED` and `GLOBAL_BUDGET_PER_DAY_USD` from `.env`, if set |
  | the worker's process | `APP_ENV_FILE`, `DATABASE_URL`, `QUEUE_URLS`, the `AWS_*` alike; `ANTHROPIC_API_KEY` and `LOG_LEVEL` from `.env`, if set |
  | the web's Vite | `VITE_API_URL`, the address the page calls the api at, and `WEB_PORT`, its port |
  | a Lambda | none of the file: the bindings' keys (the cluster's address, the secret's ARN, each bound queue's URL; a worker's `WORKER_QUEUE`), `NODE_EXTRA_CA_CERTS` and `SCHEMA_VERSION` from the database's `lambdaEnv`, and `ANTHROPIC_API_KEY` (the worker's), `USER_SPEND_LIMIT_ENABLED`, `USER_SPEND_LIMIT_USD`, `USER_ACTIVE_RUNS_LIMIT_ENABLED`, `USER_ACTIVE_RUNS_LIMIT`, `GLOBAL_BUDGET_PER_DAY_ENABLED` and `GLOBAL_BUDGET_PER_DAY_USD` (the api's), `LOG_LEVEL` copied from `.env` by Alchemy's config hook ([aws.md › The local stand-in](aws.md#the-local-stand-in)) |
  | Alchemy's CLI and the stack | `.env`, which it loads itself: `PORT_BASE`, `DOMAIN` through `AlchemyStage`, `AWS_PROFILE`; `APP_MODE`, which the scripts set |
  | the scripts | `STAGE` from `.env` through `AlchemyStage`, by `ConfigProvider.fromDotEnvContents` |

- **Three starts.** `make app-start` (`dev`): the stack writes the file and hands each process the
  same record in its environment, the root `.env` by `--env-file` for the rest. `make app-start
  MODE=local`, then `make server-dev` and the others: the stack writes the file, each `dev` script
  reads `.env`, then the file. `make app-start MODE=stack` or `make app-deploy`: no file, each
  Lambda its bindings.
- **Which value wins.** Bun's `--env-file` sets only what the environment lacks, and of two files
  the later wins (`bun --env-file=a.env --env-file=b.env` printed `b`'s value; with the key in the
  shell, the shell's). So in `local` the shell wins over `.alchemy/app.env`, which wins over
  `.env`; an empty variable in the shell wins too. In `dev` a `Command.Dev` sets its record over
  the CLI's environment (`extendEnv`, `repos/alchemy/packages/alchemy/src/Command/Command.ts`), so
  the stack's values win there and the shell's reach only the keys the record lacks. When an app
  reaches the wrong database, queue or port:

  ```sh
  env | grep -E '^(DATABASE_URL|QUEUE_URLS|PORT|VITE_API_URL|WEB_ORIGIN|WEB_PORT|AWS_[A-Z_]+)='
  # a line here wins under make server-dev: unset it; WEB_PORT alone moves the page off WEB_ORIGIN,
  # the one origin the api answers
  head -1 .alchemy/app.env; grep -E '^(STAGE|PORT_BASE)=' .env
  # the stage that wrote the file against the tree's; another, or no file: make app-start MODE=local
  ```

- **The interfaces' two keys,** `VITE_API_URL` and `WEB_PORT`, are read by `UiEnv.config` of
  `application/ui/packages/config`, not through `AppEnv`: neither the api nor the workers read them,
  and no interface declares the kernel. The page's client reads the first
  (`apps/web/app/bootstrap/root.layer.ts`), which Vite bakes into the page, as it does every
  variable under `VITE_`, so no secret takes that prefix; `apps/web/vite.config.ts` reads it too, so
  that a start or a build without it fails, and reads the second. The stack writes them with the
  processes' settings: `AppEnvResource.written` joins the fields of `AppEnv.written` and
  `UiEnv.schema`. Under `make app-start` the stack hands Vite `VITE_API_URL` and its port itself, as
  Alchemy picks the port before Vite reads its config; `WEB_PORT` serves `make web-dev`, strict, so
  a taken port fails the start.
- **Reading settings.** A service reads its settings from `Config` in its own layer, as it is
  built: the app's layer (`ServerApp.layer`, `WorkersApp.layer`) closes its leaves on them
  (Anthropic's key, `LOG_LEVEL`, a `Config.LogLevel`, `Info` by default), and each host gives
  what only it knows, the queue's sender, the database's client, the platform: a Lambda's entry
  over Alchemy's bindings, the class's `layerProcess` over the settings the stack writes to
  `.alchemy/app.env`.
  The stack and the scripts read their own settings where they use them. A `Config` two
  places read is declared once in `@app-template/core/config` (`logLevel`), and so is each
  setting a process reads, a field of `AppEnv.schema` named as its key, read by `AppEnv.config`
  (`AppEnv.config.DATABASE_URL`): the stack's record encodes the fields of `AppEnv.written` whole,
  every field but `ANTHROPIC_API_KEY`, which the operator writes into the tree's `.env`, and each
  the scripts and the stack read of `.env`, a field of `AlchemyStage.schema` read by
  `AlchemyStage.config` (`AlchemyStage.config.PORT_BASE`); the web reads `VITE_API_URL` and
  `WEB_PORT` by `UiEnv.config` of `@app-template/ui/config`, since it declares no kernel. A
  client of ours takes a `Config` its caller names
  (`<Client>.layerConfig(Config.String('<NAME>'))`), never a key of its own but a secret only the
  operator knows, which its construction reads beside a variant that takes the value, for tests
  (`LlmClient.layerClientFromConfig` reads `ANTHROPIC_API_KEY`, `layerClientFromKey` takes it).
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
that workspace to the `references` of each `tsconfig.json` whose files import it, so `tsc -b` builds
it first. No gate catches a missing reference: the pinned TypeScript resolves the workspace through
its package symlink and checks its sources either way.

### Add a workspace

1. Create the folder with `package.json` (`"name": "@app-template/<name>"`, `"private": true`,
   `"type": "module"`, an `exports` entry, and `"imports": { "#<name>/*": "./*.ts" }`).
2. Add `tsconfig.json`: extend `tsconfig.base.json`, set `rootDir: "."` and
   `outDir: "<relative>/node_modules/.cache/tsc/<name>"`, set `include`, and reference the
   workspaces it imports. Copy an existing one, such as `application/core/kernel/tsconfig.json`.
3. Add the path to the root `package.json` `workspaces` if no glob covers it. Bun rejects an
   explicit path that does not exist yet, so create the folder first.
4. Add the path to the root `tsconfig.json` `references`.
5. Run `bun install` and `make check`.

Code the browser imports sits in `application/ui/headless/`, `application/ui/modules/`,
`application/ui/kernel/` or `application/ui/packages/`, where it serves any interface, or in a
folder of `packages/`, where it knows no app, never in a workspace of its own: the web declares no
workspace of the app but `application/ui/` and `domain/`. What each may hold, and what a new package
adds to the lint zone over `application/ui/` and the web, is in
[application/ui/CLAUDE.md](../../application/ui/CLAUDE.md),
[application/ui/modules/CLAUDE.md](../../application/ui/modules/CLAUDE.md),
[application/ui/headless/CLAUDE.md](../../application/ui/headless/CLAUDE.md) and
[packages/CLAUDE.md](../../packages/CLAUDE.md), and what it adds to the web's build in
[apps/web/CLAUDE.md](../../apps/web/CLAUDE.md) ([Boundary guards](architecture.md#boundary-guards)).

### Add a package

`packages/` is one workspace, `@app-template/packages`, for what an interface takes too, and
`application/core/packages/` (`@app-template/core/<name>`) is for what the backend alone
takes; each is one `tsconfig.json` project, as the kernel is: each folder in it is a package, and
which package imports which is held as [Boundary guards](architecture.md#boundary-guards) says. A
new package is a folder with its `index.ts`, an `exports` entry `./<name>` and an `imports` alias
`"#<name>/*": "./<name>/*.ts"` in its workspace's `package.json` (in `application/core/`
`./packages/<name>` and `#<name>/*`), and its dependencies there. A
sub-entry, a client a package's callers take apart from its others, is a folder in it with its
`index.ts` and an `exports` entry `./<name>/<sub>` (`@app-template/core/aws/queue`); its
files are reached by the package's alias (`#aws/queue/…`), its test support by
`#testing/<name>/<sub>/*`.

### Upgrade versions

1. `make outdated` lists what is behind.
2. Edit the version in the root `catalogs`. It is the only place a version lives.
3. Run `bun install`, then `make check`, and commit `package.json` with `bun.lock`.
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

- **Project references.** The root `tsconfig.json` holds the root folder's own files
  (`vitest.config.ts`) and references every other project, one per workspace. Each is a `composite`
  project that references what it imports; inside `application/core/kernel/`, `packages/`,
  `domain/`, `application/core/modules/` and each folder of `application/ui/` one project holds
  every part, and `bun lint`'s zones and review tell the parts apart ([Boundary
  guards](architecture.md#boundary-guards)).
- **The Effect compiler's `tsc -b` is the only typecheck gate,** started as
  `effect-tsgo tsc -b`, so it holds on an install whose `prepare` did not patch `tsc`.
  It walks the references, reports every type error, and runs the Effect language service,
  whose errors and warnings both fail it (`ignoreEffectWarningsInTscExitCode` stays
  `false`). `make typecheck`, `pre-commit` and CI all run it. `repos/` is never walked: no
  reference points into it.
- **`unstableApiUsage` and `experimentalApiUsage` are suggestions, and suggestions stay in the
  editor.** The project uses modules marked `@stability unstable` or `@stability experimental`
  (every module of `effect/ui` since 4.2.1) by choice, pinned exactly; at each rule's default
  `warning`, each import of one fails `tsc -b`. `includeSuggestionsInTsc: false` keeps
  suggestion-level hints out of the gate's output.
- **`preferEffectNumber` is an error everywhere, tests included:** numeric code that
  `effect/Number` names (a clamp of nested `Math.min` and `Math.max`, a callback that adds 1,
  a sum, a range check) fails `tsc -b` (TS377230), and the message names the call to write
  instead. Its default is `off`.
- **The base `diagnosticSeverity` map refuses code that steps around Effect inside Effect code,**
  tests included: a `try`/`catch`, an `Effect.run*`, a sync decode, a `Promise.all` or a
  `new AbortController()` inside an Effect, a channel narrowed by a cast, among others, each an
  `effect(<name>)` error of `tsc -b`; the same calls in plain code pass. Refused in plain code too:
  `setTimeout`, `setInterval`, `console`, `Math.random()`, `new Promise(…)`, a class that extends
  `Error` itself, and an error class with a field called `name`, which its logs print in place of
  the error's own. The message on `new Promise(…)` names `Effect.async`, which this version calls
  `Effect.callback`. Review holds what passes, among others: a `new AbortController()` in an
  `Effect.callback` or an `Effect.sync`, `setImmediate`, `queueMicrotask`, `Bun.sleep`,
  `Promise.withResolvers()` and a class that extends `TypeError`.
  `strictBooleanExpressions` holds in all code, Effect or not, in every workspace: a condition
  (an `if`, a `while`, a `!`, a ternary's test, each side of `&&` inside one) takes a boolean, so
  `s ? 1 : 0` over a string fails (TS377029) and is written as a comparison, as the tree writes
  `root === null` and `modules.length > 0`; `s || 'x'` as a value passes. An `overrides` entry
  adds to the base map for its files; it does not replace it.
- **`missingConcurrencyOption` is an error everywhere, tests included:** an `Effect.forEach` or an
  `Effect.all` states its `concurrency` (TS377188), `1` where its steps run in turn, which is also
  what Effect does when it is left out. Its default is `off`. It passes over `Effect.partition`,
  `Effect.filter`, `Effect.validate` and `Stream.mapEffect`, which run in turn unsaid too. It also
  passes options handed over as a variable, `concurrency: undefined`, `Effect.all` passed by its
  name and a `forEach` destructured from `Effect`.
- **`unnecessaryEffectGen` is an error everywhere, tests included:** an `Effect.gen` whose one
  statement is a `yield*` of an effect is refused (TS377017): returned, it is that effect itself, a
  service's own key among them (`Layer.effect(StrangerApiClient, ApiClient)`); not returned, it is
  `Effect.asVoid` of it. Its default is `suggestion`. One that reads a service inside the same
  expression passes (`return yield* (yield* ApiClient).f()`), and so does an `Effect.fn` or an
  `Effect.fnUntraced` with such a body.
- **`lazyEffect` is an error everywhere, tests included:** a service's operation that takes no
  argument is the effect itself, `readonly refresh: Effect.Effect<…>`; a function of no argument
  that returns an Effect, a Stream or a Layer is refused (TS377091) as a member of a service or of
  an exported interface and as an exported function. Its default is `suggestion`. An exported
  `Effect.fn`, a class's static, an `Effect.fn` member of a service that states no shape, a
  function exported by `export { later }` or by `export default`, and a member of a
  `Context.Reference` pass.
- **`yieldInCallArgument` is an error outside the tests:** a `yield*` that is itself an argument of
  a call, `runAll(yield* buildStart(stage))`, is refused (TS377171): the step is named first, then
  the call. Its default is `off`. One inside an object handed over, `store({ id: yield* nextId })`,
  passes. The tests, `e2e/system` and `packages/testing` whole among them, read a step inside their
  assertions.
- **`schemaNumber` is an error everywhere, tests included:** `Schema.Number` takes `NaN` and
  `Infinity`, so it is refused (TS377098) and written `Schema.Finite`, or with `isInt` or `isFinite`
  (`Schema.Number.check(Schema.isInt())`); another check, `isBetween`, is still refused, though it
  takes neither. Its default is `suggestion`.
- **`schemaClassMissingBrand` is an error on `Schema.Class` alone:** a class with no brand is taken
  for any other of the same fields, so each writes one as its second type argument (TS377141),
  `Schema.Class<LlmUsagePeriod, { readonly brand: unique symbol }>`. The brand is a type alone, no
  value holds it (`period.brand` compiles and is `undefined`), and a plain object of the class's
  fields no longer stands for the class: build it with `new`. A parameter typed as a `Pick` of the
  class still takes the other one. Its default is `suggestion`. It never reads a `Model.Class`, and
  `brandedSchemaClasses` leaves out the tagged classes and errors, which their `_tag` tells apart.
- **Thirteen names hold forms the Effect rules ask for, tests included,** from `allOfMapToForEach`
  to `onExitFailureToOnError` in the map, each message naming the call to write instead:
  `Effect.forEach` for an `Effect.all` over `ids.map(…)` or a loop that only pushes what it yields;
  `Struct.keys` or the `Record` module for `Object.keys`, `values`, `entries`, `fromEntries` and
  `hasOwn`; `Effect.fromOption` and `fromResult` for a match that only succeeds or fails;
  `catchTag`, `catchTags` or `catchReason` for a catch that picks tags by hand; `Effect.tapError`
  for a catch that runs an effect and then fails again with the error it got; `Effect.onError` for
  an `onExit` that acts on a failure alone; no `Effect.Do`, and a failure yielded without
  `Effect.fail`
  ([effect-module-for-the-shape](../../.claude/rules/effect/modules.md#effect-module-for-the-shape),
  [effect-generator-form](../../.claude/rules/effect/functions.md#effect-generator-form),
  [log-recover-annotate-apart](../../.claude/rules/effect/errors.md#log-recover-annotate-apart),
  [effect-write-to-its-follow-up-uninterruptible](../../.claude/rules/effect/errors.md#effect-write-to-its-follow-up-uninterruptible)).
  Three are `off` by default, the rest `suggestion`. The message on `Object.keys` names
  `Record.keys`; the rule and the tree write `Struct.keys`. `Effect.tapError` and `Effect.onError`
  are asked for in any flow, one that logs nothing or writes nothing among them. They see less than
  the rules ask, and review holds what passes, among others: an `Effect.all` over
  `Arr.map(ids, …)`, a loop that names what it yields before it pushes it, an `Effect.catchTag` that
  logs and fails again, an `Effect.onExit` over `Exit.match`, and `Object.assign`.
  Outside the tests a loop with the `yield*` inside its push prints `yieldInCallArgument` on that
  line too: `Effect.forEach` answers both, while naming the yield first silences both and leaves the
  loop.
- **The global `Date`, `crypto.randomUUID()`, `fetch` and `process.env` are refused in every
  folder,** by `globalDate`, `cryptoRandomUUID`, `globalFetch`, `processEnv` and the `…InEffect`
  twin of each, all `off` by default: time, ids, HTTP and settings come through Effect's `Clock`,
  `DateTime`, `SecureRandom`, `HttpClient` and `Config`. `new Date(0)` is refused too, though it
  reads no clock. Tests may use them, all of `e2e/system` among them, but for those of `domain/`,
  `api/`, `application/core/modules/`, `application/core/queues/` and `application/ui/`. Review
  holds what passes, among others: `Bun.env`, the `env` of `node:process`, `const { PORT } =
  process.env`, `{ ...process.env }`, `Bun.fetch`, `performance.now()`, `Date.parse`,
  `Bun.randomUUIDv7()`, a `randomUUID` destructured from `crypto` and that of `node:crypto`, and in
  `apps/web` `window.fetch` and `window.setTimeout`, with their `self.` forms.
- **`strictEffectProvide` is an error in `domain/`, `api/`, `application/core/modules/`,
  `application/core/queues/`, `application/core/kernel/`, `application/ui/` and `apps/`, tests,
  `e2e/system` and each `<app>.main.ts` aside:** an `Effect.provide` of a layer there (TS377032)
  builds the layer again at each run of the effect, unless the process has built that layer already;
  a unit's own `layer` provides it once, by `Layer.provide`, never by an `Effect.provide` over its
  `make`
  ([unit-closes-over-its-own-dependencies](../../.claude/rules/principles/services.md#unit-closes-over-its-own-dependencies),
  [layers-are-statics-of-their-service](../../.claude/rules/effect/layers.md#layers-are-statics-of-their-service)).
  Its default is `off`. It stays off where a process, a command or a resource is put together: it
  passes a provide whose next step is `BunRuntime.runMain` and refuses one with `Effect.scoped`
  between. Review holds what passes, among others: a list of layers (`Effect.provide([a, b])`), an
  `Effect.provide(layer)` kept in a constant, and a helper of `packages/` that provides.
- **`globalJson` and `globalJsonInEffect` are errors in every folder, tests and `e2e/system` aside:**
  `JSON.parse` and `JSON.stringify` (TS377156, TS377157) throw past the error channel, and a parsed
  value enters untyped. JSON is read and written through `Schema.fromJsonString`, a log's text by
  `Formatter`; the size of a request's body is the `contentLength` of the `HttpBody` it is sent
  as. Their default is `off`. A line that has to opt out does so by
  `// @effect-diagnostics-next-line`, with its reason. Review holds what passes, among others:
  `const { parse } = JSON`.
- **`noImplicitReturns` is on:** a function that returns a value on one path and ends on another
  with none is refused (TS7030), a generator's body too. A bare `return` that leaves early passes; a
  step whose value nobody reads is a line of its own before it.
- **`exactOptionalPropertyTypes` is on,** as in Effect's own repository
  (`repos/effect/tsconfig.base.json`): `key?: T` means the key is absent, so an `undefined` handed
  to it fails `make typecheck` (TS2375, TS2379). A library's option that takes none is fixed at
  our call, by building the object without the key. Which absence is spelled how:
  [absence-spelled-by-its-kind](../../.claude/rules/effect/schemas.md#absence-spelled-by-its-kind).
- **`bun check` is not a gate.** Bun's native typechecker is faster and emits nothing, but it
  ignores tsconfig `plugins`, so it passes an Effect value that is neither yielded nor assigned.
- **`tsc -b` writes only into `node_modules/.cache/tsc/`,** a folder per workspace and `root/` for the
  root's own files. `composite` cannot be combined with `noEmit` (TS6310), so the base config emits
  declarations only, into that gitignored cache. Nothing emitted is ever committed.
- **The isolated linker** (`linker = "isolated"`) links each workspace only to the packages it
  declares. An undeclared import fails at runtime and in `make typecheck` with TS2307. References
  alone do not stop it. Between the folders of `application/core/` and of `application/ui/`, one
  workspace each, they do: an import by `#` of a folder the importer's `tsconfig.json` does not
  reference is TS6059 and TS6307. The root's `devDependencies` are the exception, as every workspace
  finds them: `bun lint` `import/no-extraneous-dependencies` refuses such an import, and one of a
  workspace's own devDependency outside its tests and `apps/web/vite.config.ts`; it passes over an
  `import type`.

### Claude Code's LSP

- **The server is the project's own `tsc`.** The directory marketplace in `.misc/claude/`, which
  `.claude/settings.json` registers (`extraKnownMarketplaces`) and enables (`tsgo-lsp`), runs
  `node_modules/.bin/tsc --lsp --stdio` from the project root: the pinned TypeScript 7 with the
  Effect plugin, nothing downloaded. The official `typescript-lsp` plugin is off for the project:
  its `typescript-language-server` needs the `tsserver.js` TypeScript 7 no longer ships.
- **Navigation only.** The `LSP` tool returns definitions, references, hovers and symbols. Type
  errors stay with `make check`: TypeScript 7 serves only pulled diagnostics
  (`textDocument/diagnostic`), Claude Code reads only pushed ones, so the entry sets
  `"diagnostics": false`.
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

- **The tree's own database, read-only.** `.mcp.json`'s `postgres` entry runs
  `.misc/claude/postgres-mcp.sh`: it reads the `DATABASE_URL` that `make app-start` wrote to the
  tree's `.alchemy/app.env`, and starts Postgres MCP Pro (`crystaldba/postgres-mcp`, pinned by
  digest) in Docker with `--access-mode=restricted`. A worktree's session therefore reaches its
  own stage's database; schema changes stay with `make migration`. The tools list schemas and
  objects, run a read-only query, explain it, and advise on indexes and the database's health.
- **TLS stays on.** floci tells a tree's database by the TLS server name on its one port 5432 and
  refuses a plain connection; the script asks for `sslmode=require`, as the container trusts no
  floci CA, resolves the database's name to the Docker host, and runs the server past the image's
  entrypoint, which would rewrite the `localhost` inside that name.
- **Start the app first, in `MODE=dev` or `local`.** `MODE=stack` removes `.alchemy/app.env`. The
  server connects when the session starts; after a late `make app-start`, reconnect it in `/mcp`.
  The first session asks once to approve the project's servers.
- **Its container goes with the session** (`--rm --init`); one a killed session left carries the
  label `app-template.mcp-tree=<the tree's path>`.

### The libraries' agent files

- **A package's own `CLAUDE.md` is skipped** (`claudeMdExcludes` in `.claude/settings.json`): it
  loads on a read beside it, and Bun's types ship one that prescribes `bun test` and `bun check`.

## Git hooks and CI

`bun install` runs the `prepare` script (`husky && effect-tsgo patch`), which installs the hooks and
patches the `tsc` binary with the Effect language service (`tsc --version` reports `+effect-tsgo`):

| Hook | Runs | Why there |
|---|---|---|
| `pre-commit` | `bun lint --staged`, then `bun fmt --staged --check`, then `make typecheck` | fast checks, the type check last, after the cheaper checks; only staged files are linted and format-checked, and nothing is rewritten |
| `pre-push` | `make test`, its `CHANGED` at `origin/main` | tests are slower, so they run once per push, those the branch's changes reach |

Never skip a hook with `--no-verify`. CI runs the same checks, so a skipped hook fails there.

CI (`.github/workflows/ci.yml`) runs on every pull request and on pushes to `main`:

each gate of `make check` is a job of its own, run in parallel, so one CI run reports every red
gate and none waits behind another: `make test-e2e` in one, the rest by a matrix that lists
`check`'s gates (`test-unit` for `test`), each after
`bun install --frozen-lockfile` on the Bun that `packageManager` pins. A new gate in `check` needs
its line in that matrix. The e2e job pulls floci's image and `postgres:18-alpine` in the
background from its first steps, while Bun installs, and logs how long the pull took. The
workflow's token only reads the repository, each job stops at its `timeout-minutes`, and each action
is named by its commit with its version beside it: a new version is both, read from the action's
own repository. A pull request runs only the tests its changes against its base reach, a push to
`main` all of them ([Commands](#commands)).

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `TS2307: Cannot find module '@app-template/<name>'` from `make typecheck`, or `Cannot find module` at runtime | the workspace is not declared in this workspace's `package.json`: a missing declaration, or an import the rings refuse (`application/core/` in the web, one app in another) | if [architecture.md › Dependency rules](architecture.md#dependency-rules) allows it, add `"@app-template/<name>": "workspace:*"` and a `tsconfig.json` reference, then `bun install`; else move the code down a ring |
| `TS2883: The inferred type of '<name>' cannot be named without a reference to '<Type>' from '…/<package>/…'` from `make typecheck` | the declaration `tsc -b` emits for an exported value names a type of a package the workspace lists in none of `dependencies`, `peerDependencies` and `optionalDependencies`; one in `devDependencies` does not count | list it in that workspace's `dependencies` as `catalog:<namespace>`, even where none of its files imports it, then `rm -rf node_modules` and `bun install`: the build's cache sits in `node_modules/.cache/tsc`, and an incremental `tsc -b` keeps its old answer after a change of `package.json` alone (microsoft/TypeScript#64838), so it also passes a dependency taken away until the cache goes |
| `TS6059 … is not under 'rootDir'` and `TS6307 … is not listed within the file list of project` | an import by `#` takes a folder of `application/core/` or `application/ui/` that the importer's `tsconfig.json` does not reference, or a relative path reaches into another workspace; the failed build also writes a `.d.ts` beside each source it took in | if [architecture.md › Dependency rules](architecture.md#dependency-rules) allows the import, add the reference; else move the code down; delete the `.d.ts` files, which `git status` lists |
| `bun lint` `import/no-restricted-paths`: `Unexpected path "<specifier>" imported in restricted zone. <what the folder may import>` | a file imports a part its folder may not take | what the message says, by [architecture.md › Dependency rules](architecture.md#dependency-rules); a `packages` folder an interface's part must import joins the `except` of the zone over `application/ui/`, as [application/ui/CLAUDE.md](../../application/ui/CLAUDE.md) says |
| `bun lint` `@typescript-eslint/no-restricted-imports`: `'<path>' import is restricted from being used by a pattern. … never a relative path`, or `no-restricted-syntax`: `import by the part's alias, #<part>/…, never a relative path` | a `./` or `../` path inside a workspace, in an import, an `import()`, a type's `import('…')` or `vi.mock` | use `#<part>/<path>` |
| `bun lint` `import/no-cycle`: `Dependency cycle detected.` | two files import each other, typically two aggregates' models through their ids | import the other aggregate's id from its `<aggregate>.util.ts`, never its model |
| `bun lint` `@typescript-eslint/restrict-template-expressions`: `Invalid type "Redacted<string>" of template literal expression.` | an Effect `Redacted` sits in a template, which would print `<redacted>` | `Redacted.value(x)` where the value is meant, `String(x)` where `<redacted>` is |
| CI's `lint` job is red but shows only `::warning` annotations | `maxWarnings = 0` in `bunfig.toml` fails warnings too | fix each finding as an error |
| `bun fmt --check`: `<n> files need formatting. Run bun fmt to fix them.` | a file's format differs from `bun fmt`'s, its import groups out of order or without blank lines between them included | `make fmt` |
| a commit is rejected after `bun lint`, `bun fmt` or `tsc` output | the `pre-commit` hook failed | fix the reported error, `git add`, and commit again |
| a push is rejected after test output | the `pre-push` hook failed | fix the tests; never use `--no-verify` |
| `<file>:<line> - error TS377001: … effect(floatingEffect)`, or another `effect(<rule>)` | the Effect language service flags a misuse; the name in parentheses is the rule | fix the code (here: yield or assign the Effect). A rule's severity is set in the plugin's `diagnosticSeverity` in `tsconfig.base.json` |
| CI `Install`: `lockfile had changes, but lockfile is frozen` | `package.json` or a catalog changed without `bun install` | run `bun install` locally and commit `bun.lock` |
| `make app-start` fails with a `ConfigError` for `ANTHROPIC_API_KEY` | the tree has no `.env`, which the CLI skips unsaid, or its key is empty | `make setup` (in a worktree, `make worktree`), then set the key |
| `make app-start` fails with a `ConfigError` for `PORT_BASE` | the tree's `.env` predates the port base | `make setup` in the main tree; in a worktree, `make worktree NAME=<its name>` again, `KEEP=1` if it keeps its branch; a line you added to its `.env` is lost ([Worktrees](#worktrees)) |
| `… at ["LOG_LEVEL"]` | `LOG_LEVEL` is case-sensitive since the Effect config: `Info`, not `info` | write `LOG_LEVEL="Info"` in the tree's `.env`, or leave it out for `Info` |
| `bun install` fails with a workspace path error | an explicit `workspaces` entry points to a folder that does not exist yet | create the folder first, then add the path |
