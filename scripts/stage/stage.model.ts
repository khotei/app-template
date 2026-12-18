import { Data } from 'effect'
import { CliError } from 'effect/cli'

import { AlchemyStage, type StageKind } from '@app-template/kernel/config'

export class StageMissingError extends Data.TaggedError('StageMissingError') {
  override get [CliError.userMessage]() {
    return `No stage: pass -s <stage>, or write ${AlchemyStage.key.STAGE}="<app name>_<tree name>" into the tree's .env (make setup and make worktree write it).`
  }
}

/** How to fix a stage of another kind than a command's, by the kind the command takes. */
const refusalByKind = {
  deploy: (stage) =>
    `${stage} is a tree's stage, which make app-start and make reset run on floci: make app-deploy takes STAGE=prod or STAGE=pr-<n>.`,
  dev: (stage) =>
    `${stage} deploys to AWS, which make app-deploy runs: make app-start and make reset take a tree's stage.`,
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
