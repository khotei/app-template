import { Data, Struct } from 'effect'
import { CliError } from 'effect/cli'

import { AlchemyStage, type StageKind } from '@app-template/kernel/config'

/** What a script hands Alchemy's `dev` on a tree's stage: the mode it plans the stack in. */
export const StageStartEnv = AlchemyStage.schema.mapFields(Struct.pick(['APP_MODE']))

/** What `test-e2e` hands its tests: the stage they deploy the e2e stack to. */
export const StageE2eEnv = AlchemyStage.schema.mapFields(Struct.pick(['STAGE']))

export class StageMissingError extends Data.TaggedError('StageMissingError') {
  override get [CliError.userMessage]() {
    return `No stage: pass -s <stage>, or write ${AlchemyStage.key.STAGE}="<app name>_<tree name>" into the tree's .env (make setup and make worktree write it).`
  }
}

/** How to fix a stage of another kind than a command's, by the kind the command takes. */
const refusalByKind = {
  deploy: (stage) =>
    `${stage} is a tree's stage, which make app-start, make test-e2e and make reset run on floci: make app-deploy takes STAGE=prod or STAGE=pr-<n>.`,
  dev: (stage) =>
    `${stage} deploys to AWS, which make app-deploy runs: make app-start, make test-e2e and make reset take a tree's stage.`,
} as const satisfies Record<StageKind, (stage: string) => string>

/** `stage` is of another kind than `kind`, the one the command runs. */
export class StageKindError extends Data.TaggedError('StageKindError')<{
  readonly stage: string
  readonly kind: StageKind
}> {
  override get [CliError.userMessage]() {
    return refusalByKind[this.kind](this.stage)
  }
}
