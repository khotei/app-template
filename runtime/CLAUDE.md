# runtime

The Alchemy stacks (`.stack`), composition roots: `app.stack.ts`, its resources declared once,
then the apps by the stage's shape, a tree's by `APP_MODE` (`make app-start MODE=dev|local|stack`,
[tooling.md](../docs/knowledge/tooling.md#run-and-debug)), `prod`'s and `pr-<n>`'s Lambdas on AWS;
`app.e2e.stack.ts`, the e2e run's database ([naming.md](../.claude/rules/design/naming.md)).
`resources/` knows no app: class factories (`class <Name> extends <Factory>(id, props) {}`, the
statics what a consumer connects with), a resource of our own with its provider (`EnvFile`).
`stack/`, one file per thing: an app's Lambda entry (`<app>.ts`, its class the `export default`,
its init over `<App>Bound`), the resources, the web's site, the processes' settings (`app-env.ts`,
whose `EnvFile` writes `.alchemy/app.env`).

- **The stack loads an app's code in the Lambda shapes alone,** by a dynamic `import()` of its
  class: `alchemy dev` plans again on a save of any file the stack loaded, so a static import
  re-plans every save in `dev` and `local`, whose processes `bun --watch` restarts.
- **The resources are declared here, a client's layers live on its class:** a Lambda's file
  passes a resource to the binding's layer (`<Client>.layer<Variant>(<Resource>)`), never builds
  one ([decision](../docs/knowledge/decisions.md#one-class-per-client-every-hosts-layer)). A
  Lambda's file imports `@alchemy.run/aws/<Service>`, never the barrel, which bundles every
  service; `packages/` and `kernel/` a file, `<Service>/<File>`, which a process reloads per save.
- Know what a command reaches before you run it. One `alchemy-floci` container holds every
  tree's stages, and a run that recreates it empties them all: Alchemy recreates it when its image
  differs from the run's, so never set `ALCHEMY_FLOCI_IMAGE`
  ([aws.md › The local stand-in](../docs/knowledge/aws.md#the-local-stand-in)). `make` passes the
  tree's stage, through the scripts; never call `alchemy` (dev, deploy, destroy, drift) directly,
  as Alchemy's worktree guide says. `make reset` destroys this tree's stage, its app stack with
  the owner's data and its e2e stack.
- Stop and ask the owner before a command destroys, recreates or wipes what you did not create.
- A Lambda's file never imports another Lambda's class: yielding it builds that Lambda's init
  into this one's bundle. A Lambda takes another's URL as a
  prop, `env: { <NAME>: <other>.url }` (a `Function`'s is `functionUrl`), in one direction only,
  never both ways ([aws.md › The local stand-in](../docs/knowledge/aws.md#the-local-stand-in)).
- **An app's layer is safe to build at a plan:** Alchemy runs a Lambda's init at the plan, on Bun,
  so a layer opens nothing there (the pool is lazy, the `HttpClient` closes nothing) and reads no
  `Config` of a value the stack owns: the config hook would bind it from the deployer's shell
  ([decision](../docs/knowledge/decisions.md#clients-from-the-context)).
- Never give a resource a physical name: its logical id is a bucket's inventory `name`, or the
  queue's name its module's `<Module>EventQueue` holds
  ([aws.md › The inventory](../docs/knowledge/aws.md#the-inventory)), and Alchemy names it after
  the stack and the stage, so the trees' stages never share one.
