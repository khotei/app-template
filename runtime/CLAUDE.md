# runtime

The Alchemy stacks (`.stack`) at the root, each a composition root: `app.dev.stack.ts`, a tree's
stage, the apps as processes; `app.prod.stack.ts`, `prod` and `pr-<n>`, the apps as Lambdas;
`app.e2e.stack.ts`, the e2e run's database. The scripts pick the file. One file per concern is
Alchemy's layout (`repos/alchemy/website/src/content/docs/project-structure/`); the two folders
and a role by suffix are ours ([naming.md](../.claude/rules/design/naming.md)). In `resources/`,
class factories that know no app and no module, each used as
`class <Name> extends <Factory>(id, props) {}`: the class is the resource's Effect, its statics
what a consumer connects with. None wraps what Alchemy has (a bucket, a site, a Lambda). In
`stack/`, this app's declarations, one file per thing: an app as a deploy runs it (`<app>.prod.ts`:
a Lambda's class, the file's `export default`, which Alchemy starts it from, with its init, and
the app as the stack yields it), as `make dev` runs it (`<app>.dev.ts`, a process's entry over its
environment) and its settings (`<app>.settings.ts`); a process's clients (`<store>.client.ts`);
the resources. A `.dev` and a `.client` file import nothing of Alchemy.

- Know what a command reaches before you run it. One `alchemy-floci` container holds every
  tree's stages, and a run that recreates it empties them all: Alchemy recreates it when its image
  differs from the run's, so never set `ALCHEMY_FLOCI_IMAGE`
  ([aws.md › The local stand-in](../docs/knowledge/aws.md#the-local-stand-in)). `make` passes the
  tree's stage, through the scripts; never call `alchemy` (dev, deploy, destroy, drift) directly,
  as Alchemy's worktree guide says. `make reset` destroys this tree's stage, its dev stack with the
  owner's data and its e2e stack, then the dev stack of its preview stage.
- Stop and ask the owner before a command destroys, recreates or wipes what you did not create.
- A Lambda's file never imports another Lambda's class: yielding it builds that Lambda's init
  into this one's bundle. A Lambda takes another's URL as a
  prop, `env: { <NAME>: <other>.url }` (a `Function`'s is `functionUrl`), in one direction only,
  never both ways ([aws.md › The local stand-in](../docs/knowledge/aws.md#the-local-stand-in)).
- An app's process takes its settings' record; the stack provides their layer where it yields the
  app's Lambdas, `yield* <Name>Function.pipe(Effect.provide(<App>Settings))`: inside the init they
  would sit below Alchemy's config hook (`repos/alchemy/packages/alchemy/src/Platform.ts:612-633`),
  which records what an init reads at the plan as the Lambda's environment, above `bind({ env })`
  (`:703-707`), and fails the deploy when the deployer's machine lacks it; so a secret is read
  over a binding instead, from a secret the stack yields first (`ConfigSecret`).
- `app.dev.stack.ts` loads no app and no `.prod` file, and names a `.dev` entry by its path:
  `alchemy dev` plans the stack again on a save of any file the stack loaded.
- Never give a resource a physical name: its logical id is a bucket's inventory `name`, or the
  queue's name its module's `<Module>EventQueue` holds
  ([aws.md › The inventory](../docs/knowledge/aws.md#the-inventory)), and Alchemy names it after
  the stack and the stage, so the trees' stages never share one.
