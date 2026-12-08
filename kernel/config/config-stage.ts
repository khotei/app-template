import { Schema } from 'effect'

/** What a stage runs: `deploy`, to AWS, or `dev`, on floci, the kind `dev` and `reset` take. */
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

  /** The host a deploy stage serves the app on in `domain`: `prod` the domain, `pr-<n>` below it. */
  static readonly buildHostName = (stage: string, domain: string) =>
    stage === 'prod' ? domain : `${stage}.${domain}`

  /**
   * A tree's preview stage, on floci, the one stage of kind `dev` the prod stack runs on; `reset`
   * destroys one a tree holds.
   */
  static readonly buildPreview = (stage: string) => `${stage}-preview`

  /** Whether `stage` is a tree's preview stage, as `buildPreview` names it. */
  static readonly isPreview = (stage: string) => stage.endsWith(AlchemyStage.buildPreview(''))
}
