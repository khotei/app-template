import { Config, Layer, References, Schema } from 'effect'

import { ConfigFields } from '@app-template/packages/config'

/**
 * The level an app logs from, `Info` unless its environment names one: a Lambda's init reads it
 * at the plan, so Alchemy's config hook binds the deployer's into the Lambda where it is set.
 */
export const logLevel = Config.LogLevel('LOG_LEVEL').pipe(Config.withDefault('Info' as const))

export const MinimumLogLevelFromConfig = Layer.effect(References.MinimumLogLevel, logLevel)

/** The settings only the operator knows, which a stage's stack never writes. */
export class OperatorEnv {
  static readonly schema = Schema.Struct({ ANTHROPIC_API_KEY: Schema.Redacted(Schema.String) })

  static readonly config = ConfigFields.build(this.schema)
}
