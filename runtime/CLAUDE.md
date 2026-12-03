# runtime

The Alchemy stacks (`.stack`) at the root: `app.stack.ts`, the composition root of the apps' stack,
and `e2e.stack.ts`, the e2e run's database. One file per concern, after Alchemy's file layout
(`repos/alchemy/website/src/content/docs/project-structure/`); its role by suffix and a folder
per role are ours, as Alchemy keeps its files flat in `src/`. In `resources/`, a concern's
resources with the app contracts' layers over their bindings (`<concern>.resource.ts`);
in `functions/`, a Lambda's class with its init and props (`<name>.function.ts`), the
class its `export default`, as Alchemy starts a Lambda from its entry's default export; the init
several Lambdas share sits in their folder (`functions/<app>/<app>.init.ts`), and so does their
registry, which the stack yields, with no default export (`functions/<app>/<app>.function.ts`);
in `settings/`, an app's settings and the `ConfigProvider` layer over them (`<app>.settings.ts`);
in `host/`, an app run as a process (`<app>.host.ts`; the web's is Vite in `apps/web`), over the
leaves and settings its environment holds, never a binding, so it imports nothing of Alchemy; the
stack starts each as a `Command.Dev` when `APP_COMPUTE` is `host` (`make dev`), the Lambdas when it
is `cloud` (`make preview`, `make deploy`); with no default, a command run by hand names it.

- Know what a command reaches before you run it. One `alchemy-floci` container holds every
  tree's stages, and a run that recreates it empties them all: Alchemy recreates it when its image
  differs from the run's, so never set `ALCHEMY_FLOCI_IMAGE`
  ([aws.md › The local stand-in](../docs/knowledge/aws.md#the-local-stand-in)). `make` passes the
  tree's stage, through the scripts; a direct `alchemy` call is fine once you know the stack, the
  stage and the plan it hits. `make reset` destroys this tree's stage, its dev stack with the
  owner's data and its e2e stack, then its preview stage's dev stack.
- Before a command destroys, recreates or wipes what this session did not create, ask the owner.
- A Lambda's file never imports another Lambda's class (their folder's registry does, holding
  none): yielding it builds that Lambda's init into this one's bundle. The stack yields both and
  binds one's URL into the other's environment, in one direction only, as a `WebFunction` cannot
  join a cycle ([aws.md › The local stand-in](../docs/knowledge/aws.md#the-local-stand-in)):
  ``<lambda>.bind`Env(${<other>})`({ env: { <NAME>: <other>.url } })``.
- An app's process takes its settings' record; the stack provides their layer where it yields the
  app's Lambdas, `yield* <Name>Function.pipe(Effect.provide(<App>Settings))`: inside the init they
  would sit below Alchemy's config hook (`repos/alchemy/packages/alchemy/src/Platform.ts:559-595`),
  which puts what an init reads in the Lambda's environment as plain text, so a secret is read
  over a binding instead, from a secret the stack yields first (`resources/<concern>.resource.ts`).
- The stack imports the resource of the Lambdas only when it runs them, and loads no app:
  `alchemy dev` plans the stack again on a save of any file the stack loaded.
- Never give a resource a physical name: its logical id is the inventory's `name`
  ([aws.md › The inventory](../docs/knowledge/aws.md#the-inventory)) and Alchemy names it after the
  stack and the stage, so the trees' stages never share one.
