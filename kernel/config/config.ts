import { Config, Effect, Layer, References } from 'effect'
import { HttpRouter } from 'effect/http'

export const databaseUrl = Config.Redacted('DATABASE_URL')

/**
 * `endpoint` is set for floci and absent on AWS; credentials stay with the SDK's own chain.
 * `stage` prefixes the names `ResourceName.build` gives the kernel's clients, an e2e test's own;
 * it is not the tree's Alchemy stage, `STAGE`, which Alchemy names its resources after.
 */
export const awsConfig = Config.all({
  region: Config.String('AWS_REGION'),
  endpoint: Config.option(Config.URL('AWS_ENDPOINT_URL')),
  stage: Config.String('RESOURCE_STAGE'),
})
export type AwsConfig = Config.Success<typeof awsConfig>

/**
 * The tree's Alchemy stage, `<app name>_<tree name>`, which the scripts read from the tree's `.env`
 * and hand the e2e run; absent on a deploy, where the CLI names the stage.
 */
export const treeStage = Config.option(Config.String('STAGE'))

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
