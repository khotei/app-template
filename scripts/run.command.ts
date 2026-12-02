import { Effect } from 'effect'
import { Command, Flag } from 'effect/cli'

import { AlchemyStage, type StageKind } from '@app-template/kernel/config'

import { alchemyStacks, runAlchemy } from '#scripts/scripts-alchemy'
import { yes } from '#scripts/scripts-confirm'
import { resolveStage, stage } from '#scripts/scripts-stage'

/**
 * The Alchemy commands each kind of stage runs, in order; `--yes` reaches the deploy alone.
 * The repair first recreates what a floci restart lost, until a release carries Alchemy's PR 2822.
 */
const alchemyCommandsByKind = {
  deploy: (flags) => [['deploy', ...alchemyStacks.app, ...(flags.yes ? ['--yes'] : [])]],
  dev: () => [
    ['drift', '--repair', ...alchemyStacks.app],
    ['dev', ...alchemyStacks.app],
  ],
} as const satisfies Record<
  StageKind,
  (flags: { readonly yes: boolean }) => ReadonlyArray<ReadonlyArray<string>>
>

const runStage = stage.pipe(
  Flag.withDescription(
    "The Alchemy stage: prod and pr-<n> deploy to AWS, any other runs dev on floci. Default: STAGE in the tree's .env",
  ),
)

const approveDeploy = yes.pipe(
  Flag.withDescription(
    "Approve a deploy's plan, and a missing or outdated state store's bootstrap or upgrade, without asking: CI passes it; dev ignores it. Default: Alchemy asks on a terminal and fails without one",
  ),
)

export const run = Command.make('run', { stage: runStage, yes: approveDeploy }, (flags) =>
  Effect.gen(function* () {
    const name = yield* resolveStage(flags.stage)
    yield* Effect.forEach(
      alchemyCommandsByKind[AlchemyStage.buildKind(name)](flags),
      (args) => runAlchemy(args, name),
      {
        discard: true,
      },
    )
  }),
).pipe(
  Command.withDescription(
    "Run the stage: deploy prod or a pull request's stage, else deploy and watch it on floci",
  ),
)
