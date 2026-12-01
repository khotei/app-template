# deployment

The Alchemy stacks: `alchemy.run.ts`, the composition root of `make dev`'s, `alchemy.smoke.ts`,
the smoke test's, both over `deployment-stack.ts`, and `alchemy.e2e.ts`, the e2e run's database;
the files beside them are their resources (`.resource`), the app contracts' layers over Alchemy's
bindings (`.layer`), the apps' runtimes (`.runtime`) and the Lambdas (`<app>/…/main.ts`), a
folder per concern. How it runs:
[aws.md › The local stand-in](../docs/knowledge/aws.md#the-local-stand-in).

- Know what a command reaches before you run it. One `alchemy-floci` container holds every
  tree's stages, and a run that recreates it empties them all: Alchemy recreates it when its image
  differs from the run's, so never set `ALCHEMY_FLOCI_IMAGE`
  ([aws.md › The local stand-in](../docs/knowledge/aws.md#the-local-stand-in)). `make` passes the
  tree's stage; a direct `alchemy` call is fine once you know the stack, the
  stage and the plan it hits. `make reset` destroys this tree's dev stage, the owner's data with
  it, and its test stage.
- Before a command destroys, recreates or wipes anything this session did not create, stop and
  ask the owner.
- Never give a resource a physical name: its logical id is the inventory's `name`
  ([aws.md › The inventory](../docs/knowledge/aws.md#the-inventory)) and Alchemy names it after the
  stack and the stage, so the trees' stages never share one.
