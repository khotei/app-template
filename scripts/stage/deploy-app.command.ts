import { Effect } from 'effect'
import { Command, Flag } from 'effect/cli'

import { AlchemyStage } from '@app-template/kernel/config'

import { yes } from '#scripts/scripts-confirm'
import { stage } from '#scripts/stage/stage'
import { StageService } from '#scripts/stage/stage.service'

const deployStage = stage.pipe(
  Flag.withDescription(
    `The Alchemy stage on AWS, prod or a pull request's pr-<n>; a tree's is make app-start's. Default: ${AlchemyStage.key.STAGE} in the tree's .env`,
  ),
)

const approveDeploy = yes.pipe(
  Flag.withDescription(
    "Approve the deploy's plan, and a missing or outdated state store's bootstrap or upgrade, without asking: CI passes it. Default: Alchemy asks on a terminal and fails without one",
  ),
)

export const deployApp = Command.make(
  'deploy-app',
  { stage: deployStage, yes: approveDeploy },
  (flags) =>
    Effect.gen(function* () {
      const stages = yield* StageService

      const name = yield* stages.resolve(flags.stage)
      yield* stages.deploy(name, { yes: flags.yes })
    }),
).pipe(Command.withDescription("Deploy prod or a pull request's stage to AWS"))
