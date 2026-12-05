import { Config } from 'effect'

/**
 * The database a process connects to, as the stack hands it: its address and name, and the master
 * user its secret holds.
 */
export const databaseConfig = Config.all({
  host: Config.String('DATABASE_HOST'),
  port: Config.Port('DATABASE_PORT'),
  database: Config.String('DATABASE_NAME'),
  username: Config.String('DATABASE_USER'),
  password: Config.Redacted('DATABASE_PASSWORD'),
})
export type DatabaseConfig = Config.Success<typeof databaseConfig>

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

/** The level a process under `make dev` logs from, `Info` unless its environment names one. */
export const logLevel = Config.LogLevel('LOG_LEVEL').pipe(Config.withDefault('Info'))

export const anthropicApiKey = Config.Redacted('ANTHROPIC_API_KEY')
