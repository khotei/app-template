import { Config, Option } from 'effect'

/**
 * The region and floci's endpoint an e2e test's clients use, and `stage`, which prefixes the names
 * `ResourceName.build` gives the test's resources; it is not the tree's Alchemy stage, `STAGE`,
 * which Alchemy names its resources after.
 */
export const awsConfig = Config.all({
  region: Config.String('AWS_REGION'),
  endpoint: Config.option(Config.URL('AWS_ENDPOINT_URL')),
  stage: Config.String('RESOURCE_STAGE'),
})

/**
 * The tree's Alchemy stage, `<app name>_<tree name>`, which the scripts read from the tree's `.env`
 * and hand the e2e run; absent on a deploy, where the CLI names the stage.
 */
export const treeStage = Config.option(Config.String('STAGE'))

/**
 * The first of the ports a tree's processes listen on under `make dev`, from the tree's `.env`:
 * `make setup` writes the main tree's, `make worktree` one no other tree holds.
 */
export const portBase = Config.Port('PORT_BASE')

/**
 * The domain a deploy serves the app on, `AlchemyStage.buildHostName` naming each stage's host in
 * it; absent, a deploy serves it on its CloudFront domain alone.
 */
export const appDomain = Config.option(Config.String('DOMAIN'))

/**
 * The log level `LOG_LEVEL` names, if it names one: the prod stack binds the deployer's into each
 * Lambda, as a Lambda's init reads nothing at the plan.
 */
export const namedLogLevel = Config.option(Config.LogLevel('LOG_LEVEL'))

/** The level an app logs from, `Info` unless its environment names one. */
export const logLevel = namedLogLevel.pipe(Config.map(Option.getOrElse(() => 'Info' as const)))

export const anthropicApiKey = Config.Redacted('ANTHROPIC_API_KEY')

/** The URL of the app's database, its master user's, which each process and Lambda connects with. */
export const databaseUrl = Config.Redacted('DATABASE_URL')

/** The URL of the chat's events' queue, which the api sends to and the worker's process polls. */
export const chatEventsQueueUrl = Config.String('CHAT_EVENTS_QUEUE_URL')
