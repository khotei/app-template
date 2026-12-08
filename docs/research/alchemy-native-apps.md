# Alchemy-native apps: issue log

**Experiment branch `refactor/alchemy-native-apps`, not merged.** It tries option A: one Alchemy
stack that `make dev` and a deploy both run, the api and the worker as Lambdas in both, no
`Command.Dev`, one entry per app, and each resource reached from app code through an Alchemy
binding instead of an environment variable. Alchemy is imported in `runtime/` alone: packages and
the kernel declare service tags (`QueueSender`), the apps require them, and `runtime/` provides
them over the bindings.

This log compares what Alchemy's docs promise with what happened here. Each entry has four parts:

- **Docs say:** the promise, by `path:line` in `repos/alchemy` (2.0.0-beta.88).
- **Here:** the command run on this branch and its output.
- **Workaround:** what the code does about it.
- **Cost:** the lines and concepts the workaround adds.

An entry marked **not run** is a claim from the design plan that no run on this branch has shown
yet.

## Entries

### Reload time

- **Docs say:** "Code changes hot reload in ~100–500ms"
  (`repos/alchemy/website/src/content/docs/aws/local-development.mdx:15`, again at `:84`).
- **Here:** not run. An earlier trial of Lambdas under `alchemy dev` measured 3.2–3.4 s.
- **Workaround:** none yet.
- **Cost:** none yet.

### The identity's cookie

- **Docs say:** the example serves the bare `HttpRouter.toHttpEffect`
  (`repos/alchemy/examples/aws-lambda-httpapi/src/JobFunction.ts:17`).
- **Here:** not run. Alchemy beta.88 serves a Function URL on the bare effect, so the handlers
  appended to a response (the cookie) never run (alchemy-run/alchemy#4079).
- **Workaround:** none yet.
- **Cost:** none yet.

### TLS of `RDS.Connect`

- **Docs say:** "The RDS binding currently emits `sslmode=no-verify`"
  (`repos/alchemy/website/src/content/docs/aws/data/drizzle-aurora.mdx:76`;
  `repos/alchemy/packages/aws/src/RDS/ConnectHttp.ts:202`, `:246`).
- **Here:** not run.
- **Workaround:** none yet.
- **Cost:** none yet.

### Order after the migrations

- **Docs say:** the example orders its Lambda after the migrations through a `SCHEMA_VERSION`
  variable in props given as an Effect (`repos/alchemy/examples/aws-aurora-drizzle/src/Api.ts:16-26`).
- **Here:** not run.
- **Workaround:** none yet.
- **Cost:** none yet.

### The types and the binding

- **Docs say:** "The types hold the boundary"
  (`repos/alchemy/website/src/content/docs/infrastructure-as-effects/layers.mdx:188`).
- **Here:** not run.
- **Workaround:** none yet.
- **Cost:** none yet.

### An init runs at the plan on Bun

- **Docs say:** the Construction phase runs at the plan and in the Lambda
  (`repos/alchemy/website/src/content/docs/infrastructure-as-effects/phases.mdx`).
- **Here:** not run. The plan expects `NodeHttpClient.layerUndici` to fail to close on Bun.
- **Workaround:** none yet.
- **Cost:** none yet.

### The config hook

- **Docs say:** "Any `Config` value that is evaluated with `yield*` in the Construction phase … is
  automatically bound to its environment at deploy time. It is always bound as a secret"
  (`repos/alchemy/website/src/content/docs/environments/secrets.mdx:18-24`).
- **Here:** not run (alchemy-run/alchemy#3944: it binds any name the shell holds).
- **Workaround:** none yet.
- **Cost:** none yet.

### The Router on floci

- **Docs say:** not documented.
- **Here:** not run (alchemy-run/alchemy#4082, #2197: the edge answers 502 for an origin floci
  runs).
- **Workaround:** none yet.
- **Cost:** none yet.

### Plan cost

- **Here:** not run. The plan expects the database to be declared once per binding per plan.

### Tests of the bound leaves

- **Here:** not run. No unit or e2e test builds the layers over the bindings; `make dev` alone
  runs them.

### `QueueReceiver`

- **Here:** with the worker a Lambda, `QueueReceiver` has no production caller; the e2e stand alone
  polls with it.

## Size before and after

`git ls-files <workspace>`, `.ts` files, split on `__tests__` and `__e2e__`, then `wc -l`.

| Workspace | Source before (files / lines) | Tests before (files / lines) |
|---|---|---|
| runtime | 16 / 759 | 3 / 159 |
| apps/api | 7 / 309 | 6 / 658 |
| apps/worker | 5 / 165 | 5 / 445 |
| application | 54 / 1783 | 28 / 3658 |
| kernel | 35 / 1057 | 15 / 1568 |
| packages | 31 / 1073 | 20 / 1223 |
| scripts | 20 / 1041 | 14 / 1158 |

The earlier measurements, with the apps as processes under `make dev`: a reload about 0.35 s; the
first e2e run 25.3 s, later ones 9.8–10.3 s.
