import { Effect, Schema } from 'effect'

import { ConfigFields } from '@app-template/packages/config'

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

/**
 * A key the scripts and the stack read of the tree's `.env` or the scripts' environment: the
 * scripts write it (`make worktree`, `start-app`), the stack and the scripts read it by
 * `AlchemyStage`.
 */
export type AlchemyStageKey = keyof typeof AlchemyStage.schema.fields

/** How this app reads an Alchemy stage: its name, its kind and the settings it runs with. */
export class AlchemyStage {
  static readonly schema = Schema.Struct({
    /**
     * The tree's Alchemy stage, `<app name>_<tree name>`, which the scripts read from the tree's
     * `.env` and hand the e2e run; absent on a deploy, where the CLI names the stage.
     */
    STAGE: Schema.OptionFromUndefinedOr(Schema.String),
    /**
     * The first of the ports a tree's processes listen on under `make app-start`, from the tree's
     * `.env`: `make setup` writes the main tree's, `make worktree` one no other tree holds.
     */
    PORT_BASE: ConfigFields.Port,
    /**
     * How the stack runs a tree's stage, which the scripts set; `dev` unless set. A deploy's stage
     * runs its own shape whatever it holds.
     */
    APP_MODE: AppMode.pipe(Schema.withDecodingDefault(Effect.succeed('dev' as const))),
    /**
     * The domain a deploy serves the app on, `buildHostName` naming each stage's host in it; absent,
     * a deploy serves it on its CloudFront domain alone.
     */
    DOMAIN: Schema.OptionFromUndefinedOr(Schema.String),
  })

  static readonly config = ConfigFields.build(this.schema)

  static readonly key = ConfigFields.buildKeys(this.schema)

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
