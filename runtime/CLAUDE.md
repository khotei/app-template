# runtime

The Alchemy stacks (`.stack`), the composition roots
([naming.md](../.claude/rules/design/naming.md)); which apps a stage runs, by its shape:
[tooling.md › Run and debug](../docs/knowledge/tooling.md#run-and-debug). A template in
`templates/` (`<Tech><Kind>`) knows no app; a resource in `resources/` is named for its role.

- **The stack loads an app's code in the Lambda shapes alone,** by a dynamic `import()` of its
  class: `alchemy dev` plans again on a save of any file the stack loaded, so a static import
  re-plans every save in `dev` and `local`. Its static graph (all but a Lambda's file) imports the
  kernel's `/config`, `/data/migrations`, `packages/ui`, a module's entry as a type,
  `@app-template/application/queues/messages` and its `packages/aws/queue`, never a handler; a
  Lambda's file adds an app's entry, `kernel/data`, `packages/*` ([architecture.md](../docs/knowledge/architecture.md#dependency-rules)).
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
- **A Lambda's init builds on `<App>App.layer`, never a host variant (`layerProcess`,
  `pollProcess`):** Alchemy runs it at the plan, on Bun, so its layer opens nothing and reads no
  `Config` of a value the stack owns, which the config hook would bind from the deployer's shell
  ([decision](../docs/knowledge/decisions.md#clients-from-the-context)).
- Never give a resource a physical name: its logical id is its declaration's, a queue's its
  message class's ([aws.md › The resources](../docs/knowledge/aws.md#the-resources)), and Alchemy
  names it after the stack and the stage, so the trees' stages never share one.
