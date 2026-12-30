# runtime

The Alchemy stacks (`.stack`) and the composition roots. `app.stack.ts` declares the resources
once and the apps by the stage's shape: as processes under `APP_MODE` `dev` and `local`, as
Lambdas under `stack` and on a deploy; `app.e2e.stack.ts` is the e2e run's. A template in
`templates/` (`<Tech><Kind>`) knows no app; a resource in `resources/` is named for its role.

- The stack loads an app's code in the Lambda shapes alone, by a dynamic `import()` of its class:
  `alchemy dev` plans again on a save of any file the stack loaded, so a static import re-plans
  every save in `dev` and `local`. Its static graph (all but a Lambda's file) imports the
  kernel's `/config`, `/data/migrations`, `packages/config`, `@app-template/ui-packages/config` and
  `@app-template/queues`, the queues with their handlers and the services those read, so a save
  of one re-plans; a Lambda's file adds an app's entry, `application/core/kernel/data`,
  `application/core/packages/*` and `packages/*`.
- A Lambda's init builds on `<App>App.layer`, never `layerProcess`. A Lambda's file passes a
  resource to the binding's layer (`<Client>.layer<Variant>(<Resource>)`) and builds none; it
  imports `@alchemy.run/aws/<Service>`, never the barrel, which bundles every service, nor another
  Lambda's class, whose init would join its bundle: it takes that Lambda's URL as a prop,
  `env: { <NAME>: <other>.url }`, one way only.
- A resource has no physical name: its logical id is its declaration's, a queue's its class's
  name, and Alchemy names it after the stack and the stage, so the trees' stages never share one.
  A changed logical id replaces the resource with its data (a queue's messages, a database's
  rows). An SQS queue and its dead-letter queue are declared only through the `SQSQueue(queue)`
  template.
- The database's master password is an `Alchemy.Random` in a `SecretsManager.Secret` the cluster
  takes whole, read by a Lambda through `RDS.Connect`; not RDS's managed secret, and no URL in a
  Lambda's environment.

## What a command reaches

- One `alchemy-floci` container holds every tree's stages, and a run that recreates it empties
  them all: Alchemy recreates it when the run's image differs from its own, as a set
  `ALCHEMY_FLOCI_IMAGE` makes it.
- `make` passes the tree's stage to Alchemy through the scripts, as Alchemy's worktree guide asks;
  a bare `alchemy` command (dev, deploy, destroy, drift) runs on whatever stage its shell gives
  it. `make reset` destroys this tree's stage: its app stack with the owner's data and its e2e
  stack.

## Alchemy's source

- The authors' conventions are `repos/alchemy/AGENTS.md` and
  `repos/alchemy/packages/aws/src/AGENTS.md`. Under `repos/alchemy/packages/`: a resource's props
  and examples in `aws/src/<Service>/<Resource>.ts`, its behaviour under `alchemy dev` in the
  `Floci<Resource>Provider.ts` beside it and in `aws/src/Local/`, how it behaves deployed in
  `integration-tests/test/AWS/<Service>/`. Whole programs: `repos/alchemy/examples/aws-*/`; the
  guides: `repos/alchemy/website/src/content/docs/`.
