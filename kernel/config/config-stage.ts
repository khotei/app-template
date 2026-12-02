import { Schema } from 'effect'

/**
 * What a stage runs: `deploy`, to AWS, or `dev`, on floci, the kind `dev`, `preview` and `reset`
 * take.
 */
export const StageKind = Schema.Literals(['deploy', 'dev'])
export type StageKind = typeof StageKind.Type

/** How this app reads an Alchemy stage's name. */
export class AlchemyStage {
  /**
   * `prod` and a pull request's `pr-<n>`, in lower case, deploy, as CI runs them on AWS; any other
   * stage, a tree's, runs dev.
   */
  static readonly buildKind = (stage: string): StageKind =>
    /^(prod|pr-\d+)$/.test(stage) ? 'deploy' : 'dev'

  /** A tree's second stage, on floci: the same stack as the tree's, with its own resources. */
  static readonly buildPreview = (stage: string) => `${stage}-preview`
}
