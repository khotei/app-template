import { Config } from 'effect'

/**
 * The region and floci's endpoint an e2e test's clients use, and `stage`, which prefixes the names
 * `ResourceName.build` gives the test's resources; it is not the tree's Alchemy stage, `STAGE`,
 * which Alchemy names its resources after (`AlchemyStage.STAGE`).
 */
export const awsConfig = Config.all({
  region: Config.String('AWS_REGION'),
  endpoint: Config.option(Config.URL('AWS_ENDPOINT_URL')),
  stage: Config.String('RESOURCE_STAGE'),
})

/**
 * The level an app logs from, `Info` unless its environment names one: a Lambda's init reads it
 * at the plan, so Alchemy's config hook binds the deployer's into the Lambda where it is set.
 */
export const logLevel = Config.LogLevel('LOG_LEVEL').pipe(Config.withDefault('Info' as const))

export const anthropicApiKey = Config.Redacted('ANTHROPIC_API_KEY')
