# runtime

The Alchemy stacks (`.stack`), composition roots: `app.stack.ts`, its resources declared once, then
the apps by the stage's shape, a tree's by `APP_MODE` (`make app-start MODE=dev|local|stack`,
[tooling.md](../docs/knowledge/tooling.md#run-and-debug)), `prod`'s and `pr-<n>`'s Lambdas on AWS;
`app.e2e.stack.ts`, the e2e run's database ([naming.md](../.claude/rules/design/naming.md)). `apps/`
holds an app as the stack declares it (`<app>.app.ts`: a Lambda, its class the `export default` or,
for Lambdas sharing a file, a pick by a variable, its init over `<App>AppLambda`; the web's site);
`templates/`, a kind of resource each (`<Tech><Kind>`, knowing no app); `resources/`, their
instances, named for their role (`class <Name> extends <Template>(id, props) {}`, or Alchemy's);
`common/`: `EffectClass`, `AppEnvResource`, `CurrentStage.pick` (a table's row by the stage's kind).

- **The stack loads an app's code in the Lambda shapes alone,** by a dynamic `import()` of its
  class: `alchemy dev` plans again on a save of any file the stack loaded, so a static import
  re-plans every save in `dev` and `local`. Its static graph (all but a Lambda's file) imports the
  kernel's `/config`, `/aws`, `/data/migrations`, `packages/ui`, a module's entry as a type and
  `@app-template/application/queue-messages`, never `/queue-handlers`; a Lambda's file adds an
  app's entry, `kernel/data`, `packages/*` ([architecture.md](../docs/knowledge/architecture.md#dependency-rules)).
- **The resources are declared here, a client's layers live on its class:** a Lambda's file
  passes a resource to the binding's layer (`<Client>.layer<Variant>(<Resource>)`), never builds
  one ([decision](../docs/knowledge/decisions.md#one-class-per-client-every-hosts-layer)); it imports
  `@alchemy.run/aws/<Service>`, never the barrel, which bundles every service, nor another
  Lambda's class, whose init would join its bundle: it takes its URL as a prop, `env: { <NAME>:
  <other>.url }`, one way only ([aws.md](../docs/knowledge/aws.md#the-local-stand-in)).
- Know what a command reaches before you run it. One `alchemy-floci` container holds every
  tree's stages, and a run that recreates it empties them all: Alchemy recreates it when its image
  differs from the run's, so never set `ALCHEMY_FLOCI_IMAGE`
  ([aws.md › The local stand-in](../docs/knowledge/aws.md#the-local-stand-in)). `make` passes the
  tree's stage, through the scripts; never call `alchemy` (dev, deploy, destroy, drift) directly,
  as Alchemy's worktree guide says. `make reset` destroys this tree's stage, its app stack with
  the owner's data and its e2e stack. Stop and ask the owner before a command destroys, recreates
  or wipes what you did not create.
- **A Lambda's init builds on `<App>App.layer`, never `layerProcess` nor `pollProcess`:** Alchemy
  runs it at the plan, on Bun, so its layer opens nothing (the pool is lazy) and reads no `Config`
  of a value the stack owns, which the config hook would bind from the deployer's shell;
  `layerProcess` reads `DATABASE_URL`, and `pollProcess` polls the queues over it until a poll fails
  ([decision](../docs/knowledge/decisions.md#clients-from-the-context)).
- Never give a resource a physical name: its logical id is a bucket's inventory `name` or its
  message class's queue name ([aws.md › The inventory](../docs/knowledge/aws.md#the-inventory)),
  and Alchemy names it after the stack and the stage, so the trees' stages never share one.
