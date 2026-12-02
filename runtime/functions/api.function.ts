import * as AWS from '@alchemy.run/aws'
import * as Http from 'alchemy/Http'
import { ConfigProvider, Duration, Effect, Layer } from 'effect'
import { HttpMiddleware, HttpRouter } from 'effect/http'

import { ApiApp } from '@app-template/api'
import { CorsFromConfig, MinimumLogLevelFromConfig } from '@app-template/kernel/config'

import { databaseCaEnv, layerPgClientFromBindings } from '#runtime/resources/database.resource'
import { ChatQueuesFromBindings } from '#runtime/resources/queue.resource'

/**
 * The api Lambda's limits: a request is cut at `timeout`, past the 45 s a pool connection may
 * wait for a database that wakes.
 */
const apiFunctionProps = {
  authType: 'ApplicationManaged',
  timeout: Duration.seconds(60),
  env: databaseCaEnv,
} as const

/** The settings the api reads, by their variables' names. */
export const apiSettings = {
  NODE_ENV: 'development',
  LOG_LEVEL: 'Info',
  // Any origin may call the api on floci; a stage on AWS names the web's domain.
  CORS_ORIGIN: '*',
} as const

/**
 * The api's settings, which the stack provides where it yields this Lambda. They win over the
 * CLI's own environment, where Alchemy sets `NODE_ENV=production` on itself.
 */
export const ApiSettings = ConfigProvider.layerAdd(ConfigProvider.fromUnknown(apiSettings), {
  asPrimary: true,
})

/** The connections one environment of the api holds, which serves many requests at once. */
const apiPoolSize = 10

/**
 * The api's routes over their leaves: a pool per environment, the queue senders, the log level,
 * and the CORS headers that let the web's page, on another origin, call it.
 * The level is provided, not merged beside: a handler group keeps the context it is built in, and
 * `toHttpEffect` keeps only the router of what it builds.
 */
const ApiLive = ApiApp.pipe(
  Layer.provide([
    layerPgClientFromBindings(apiPoolSize),
    ChatQueuesFromBindings,
    // The HTTP platform a router needs and a Lambda's server lacks (`alchemy/Http`).
    Http.Platform,
    MinimumLogLevelFromConfig,
    CorsFromConfig,
  ]),
)

/**
 * The init of the api's Lambda: its routes, whose layers `toHttpEffect` builds once per
 * environment on its scope, served as one `fetch`.
 */
const apiInit = Effect.gen(function* () {
  const routes = yield* HttpRouter.toHttpEffect(ApiLive)
  // The log line per response `HttpRouter.serve` adds by default, which a bare handler lacks.
  return { fetch: HttpMiddleware.logger(routes) }
})

/** The Lambda that serves the api's routes on its URL. */
export default class ApiFunction extends AWS.Lambda.WebFunction<ApiFunction>()(
  'api',
  { main: import.meta.url, ...apiFunctionProps },
  apiInit,
) {}
