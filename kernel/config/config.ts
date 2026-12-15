import { Config, Layer, References } from 'effect'

/**
 * The level an app logs from, `Info` unless its environment names one: a Lambda's init reads it
 * at the plan, so Alchemy's config hook binds the deployer's into the Lambda where it is set.
 */
export const logLevel = Config.LogLevel('LOG_LEVEL').pipe(Config.withDefault('Info' as const))

export const MinimumLogLevelFromConfig = Layer.effect(References.MinimumLogLevel, logLevel)

export const anthropicApiKey = Config.Redacted('ANTHROPIC_API_KEY')
