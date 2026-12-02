import { Effect } from 'effect'
import { Command, Flag } from 'effect/cli'

import { AlchemyStage, type StageKind } from '@app-template/kernel/config'

import { runAlchemy } from '#scripts/scripts-alchemy'
import { resolveStage } from '#scripts/scripts-stage'

const stack = ['-c', 'deployment/alchemy.run.ts']

/**
 * The Alchemy commands each kind of stage runs, in order; the repair first recreates what a floci
 * restart lost, until a release carries Alchemy's PR 2822.
 */
const alchemyCommandsByKind = {
  deploy: [['deploy', ...stack]],
  dev: [
    ['drift', '--repair', ...stack],
    ['dev', ...stack],
  ],
} as const satisfies Record<StageKind, ReadonlyArray<ReadonlyArray<string>>>

const stage = Flag.String('stage').pipe(
  Flag.withAlias('s'),
  Flag.withDescription(
    "The Alchemy stage: prod and pr-<n> deploy to AWS, any other runs dev on floci. Default: STAGE in the tree's .env",
  ),
  Flag.optional,
)

export const run = Command.make('run', { stage }, (flags) =>
  Effect.gen(function* () {
    const name = yield* resolveStage(flags.stage)

    yield* Effect.forEach(
      alchemyCommandsByKind[AlchemyStage.buildKind(name)],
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
