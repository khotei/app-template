# deployment

The Alchemy stacks: `alchemy.run.ts`, the composition root of `make dev`'s, and `alchemy.e2e.ts`,
the e2e run's database; the files beside them are their resources (`.resource`), the app
contracts' layers over Alchemy's bindings (`.layer`) and the apps' processes (`.runtime`), a
folder per concern. How it runs:
[aws.md › The local stand-in](../docs/knowledge/aws.md#the-local-stand-in).

- Never call the `alchemy` CLI by hand, only through `make`, which passes the tree's stage and
  `APP_COMPUTE`. Every stack lists floci's image in its `secrets`
  ([aws.md › The local stand-in](../docs/knowledge/aws.md#the-local-stand-in)): a stack without it
  recreates the one floci container every tree shares on Alchemy's pinned image, and every stage
  loses its resources.
- Never give a resource a physical name: its logical id is the inventory's `name`
  ([aws.md › The inventory](../docs/knowledge/aws.md#the-inventory)) and Alchemy names it after the
  stack and the stage, so the trees' stages never share one.
