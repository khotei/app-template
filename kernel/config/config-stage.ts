import { Schema } from 'effect'

/** What a stage runs: `deploy`, to AWS, or `dev`, on floci, the kind `dev` and `reset` take. */
export const StageKind = Schema.Literals(['deploy', 'dev'])
export type StageKind = typeof StageKind.Type

/**
 * How a tree's stage runs the apps, which `make app-start MODE=<mode>` picks: `dev`, the api and
 * the worker as processes the stack starts; `local`, the resources alone, the apps started by
 * hand; `stack`, the api and the worker as Lambdas in floci, as a deploy runs them.
 */
export const AppMode = Schema.Literals(['dev', 'local', 'stack'])
export type AppMode = typeof AppMode.Type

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
}
