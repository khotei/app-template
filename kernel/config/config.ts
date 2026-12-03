import { Config, Effect, Layer, References, String as Str } from 'effect'
import { HttpRouter } from 'effect/http'

export const databaseUrl = Config.Redacted('DATABASE_URL')

const awsRegion = Config.String('AWS_REGION')

const awsEndpoint = Config.option(Config.URL('AWS_ENDPOINT_URL'))

/**
 * What the AWS SDK's clients are built with: `endpoint` is set for floci and absent on AWS;
 * credentials stay with the SDK's own chain.
 */
export const awsClientConfig = Config.all({ region: awsRegion, endpoint: awsEndpoint })
export type AwsClientConfig = Config.Success<typeof awsClientConfig>

/**
 * The clients' settings with `stage`, which prefixes the names `ResourceName.build` gives the
 * kernel's clients, an e2e test's own; it is not the tree's Alchemy stage, `STAGE`, which Alchemy
 * names its resources after.
 */
export const awsConfig = Config.all({
  region: awsRegion,
  endpoint: awsEndpoint,
  stage: Config.String('RESOURCE_STAGE'),
})

/**
 * The variable that holds the URL of the queue named `queue`, `<QUEUE>_QUEUE_URL`
 * (`user-message-created`'s is `USER_MESSAGE_CREATED_QUEUE_URL`), which the stack sets on a
 * process outside its Lambdas, as Alchemy names each queue after its stack and stage.
 */
export const buildQueueUrlKey = (queue: string) => `${Str.constantCase(queue)}_QUEUE_URL`

/** The URL of the queue named `queue`, from its variable. */
export const queueUrl = (queue: string) => Config.String(buildQueueUrlKey(queue))

/**
 * The tree's Alchemy stage, `<app name>_<tree name>`, which the scripts read from the tree's `.env`
 * and hand the e2e run; absent on a deploy, where the CLI names the stage.
 */
export const treeStage = Config.option(Config.String('STAGE'))

/**
 * Where the app stack runs the apps: `host`, each app a `bun --watch` process on this machine,
 * which `make dev` asks for, or `cloud`, in the shape the cloud runs them (Lambdas today), on floci
 * under `make preview` or on AWS under `make deploy`; the stage's name alone cannot tell them
 * apart, as `make dev` and `make preview` both run a tree's stage on floci. It has no
 * default, so every run of the stack's program names it, as each `make` command does: one left to
 * a default would plan the other shape on a stage that holds this one's apps, and delete them.
 */
export const appCompute = Config.Literals(['host', 'cloud'], 'APP_COMPUTE')
export type AppCompute = Config.Success<typeof appCompute>

/**
 * The first of the ports a tree's processes listen on under `make dev`, from the tree's `.env`:
 * `make setup` writes the main tree's, `make worktree` one no other tree holds.
 */
export const portBase = Config.Port('PORT_BASE')

/** The port a process's HTTP server listens on, which `make dev` gives each app's. */
export const httpPort = Config.Port('PORT')

export const nodeEnv = Config.Literals(['development', 'test', 'production'], 'NODE_ENV').pipe(
  Config.withDefault('development'),
)

export const logLevel = Config.LogLevel('LOG_LEVEL').pipe(Config.withDefault('Info'))

export const anthropicApiKey = Config.Redacted('ANTHROPIC_API_KEY')

/** The models that answer replies and titles. */
export const llmModels = Config.all({
  replyModel: Config.String('LLM_REPLY_MODEL'),
  titleModel: Config.String('LLM_TITLE_MODEL'),
})

/**
 * The tokens a chat's context may hold: at most the reply model's context window, lower to cut a
 * chat's context sooner.
 */
export const chatContextConfig = Config.all({
  chatContextTokensLimit: Config.Int('LLM_CHAT_CONTEXT_TOKENS_LIMIT'),
})

export const MinimumLogLevelFromConfig = Layer.effect(References.MinimumLogLevel, logLevel)

/** The origin a browser may call the api from: the web's, or `*` for any. */
export const corsOrigin = Config.String('CORS_ORIGIN')

/** The CORS headers on every response of the router it is provided to, preflights included. */
export const CorsFromConfig = corsOrigin.pipe(
  Effect.map((origin) => HttpRouter.cors({ allowedOrigins: [origin] })),
  Layer.unwrap,
)
