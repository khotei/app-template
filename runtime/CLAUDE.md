# runtime

The Alchemy stacks (`.stack`) at the root, each a composition root: `app.stack.ts`, the one stack
`make dev` runs on a tree's stage in floci and `make deploy` on `prod` and `pr-<n>`, the api and
the worker as Lambdas in both; `app.e2e.stack.ts`, the e2e run's database. One file per concern
is Alchemy's layout (`repos/alchemy/website/src/content/docs/project-structure/`); the two folders
and a role by suffix are ours ([naming.md](../.claude/rules/design/naming.md)). In `resources/`,
what knows no app and no module: class factories, each used as
`class <Name> extends <Factory>(id, props) {}`, the class the resource's Effect, its statics what
a consumer connects with (`layerDatabaseClient`), and the layers that implement a package's tag
over Alchemy's bindings (`layerQueueSender`). None wraps what Alchemy has (a bucket, a site, a
Lambda). In `stack/`, this app's declarations, one file per thing: an app's entry (`<app>.ts`, a
Lambda's class, the file's `export default`, which Alchemy starts it from, with its init over
`<App>Bound`, the app's layer with its resources provided); the resources; the web's site.

- **Alchemy is imported here alone** (an experiment's choice, `refactor/alchemy-native-apps`):
  packages and the kernel declare tags (`QueueSender`), the apps require them, and this
  workspace provides them over the bindings. A Lambda's file takes subpath imports
  (`@alchemy.run/aws/<Service>`), as the barrel loads every service into its bundle.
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
