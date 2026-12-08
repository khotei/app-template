import { Config, ConfigProvider } from 'effect'

import { AppMode } from '#kernel/config/config-stage'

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
 * The first of the ports a tree's processes listen on under `make app-start`, from the tree's
 * `.env`: `make setup` writes the main tree's, `make worktree` one no other tree holds.
 */
export const portBase = Config.Port('PORT_BASE')

/**
 * How the stack runs a tree's stage, `APP_MODE`, which the scripts set; `dev` unless set. A
 * deploy's stage runs its own shape whatever it holds.
 */
export const appMode = Config.schema(AppMode, 'APP_MODE').pipe(Config.withDefault('dev' as const))

/** The name of the env file the stack writes in the tree's `.alchemy/` for the processes. */
export const appEnvFileName = 'app.env'

/**
 * The domain a deploy serves the app on, `AlchemyStage.buildHostName` naming each stage's host in
 * it; absent, a deploy serves it on its CloudFront domain alone.
 */
export const appDomain = Config.option(Config.String('DOMAIN'))

/**
 * The level an app logs from, `Info` unless its environment names one: a Lambda's init reads it
 * at the plan, so Alchemy's config hook binds the deployer's into the Lambda where it is set.
 */
export const logLevel = Config.LogLevel('LOG_LEVEL').pipe(Config.withDefault('Info' as const))

export const anthropicApiKey = Config.Redacted('ANTHROPIC_API_KEY')

/**
 * The names of the settings the stack hands the processes of a tree's stage, in `.alchemy/app.env`
 * and in a `Command.Dev`'s environment: the stack writes each under its name here, and the apps
 * read it by the `Config` below; the web's Vite config, which declares no kernel, reads the two of
 * its own by these names.
 */
export const appEnvKey = {
  databaseUrl: 'DATABASE_URL',
  databaseCaPath: 'DATABASE_CA_PATH',
  chatEventsQueueUrl: 'CHAT_EVENTS_QUEUE_URL',
  apiPort: 'PORT',
  apiProxyUrl: 'API_PROXY_URL',
  webPort: 'WEB_PORT',
} as const

/**
 * `config`, failing, when it fails, with how to get the setting: the stack writes it, and Bun
 * passes a missing `--env-file` over without a word.
 */
const fromAppEnv = <A>(config: Config.Config<A>) =>
  config.pipe(
    Config.orElse((error) =>
      Config.fail(
        new ConfigProvider.SourceError({
          message: `${error.message}: the stack writes it to .alchemy/app.env; run make app-start MODE=local (or make app-start) on the tree's stage first`,
        }),
      ),
    ),
  )

/** The URL of the app's database, its master user's, which a process connects with. */
export const databaseUrl = fromAppEnv(Config.Redacted(appEnvKey.databaseUrl))

/** The CA file the database's certificate chains to, which a process's pool checks it against. */
export const databaseCaPath = fromAppEnv(Config.String(appEnvKey.databaseCaPath))

/** The URL of the chat's events' queue, which the api's process sends to and the worker's polls. */
export const chatEventsQueueUrl = fromAppEnv(Config.String(appEnvKey.chatEventsQueueUrl))

/** The port the api's process listens on. */
export const apiPort = fromAppEnv(Config.Port(appEnvKey.apiPort))
