import * as AWS from '@alchemy.run/aws'
import * as Http from 'alchemy/Http'
import { Array as Arr, Deferred, Duration, Effect, Layer } from 'effect'
import { HttpEffect, HttpMiddleware, HttpRouter, type HttpServerResponse } from 'effect/http'

import { ApiApp, apiEventQueues } from '@app-template/api'
import { MinimumLogLevelFromConfig } from '@app-template/kernel/config'

import { layerPgClientFromBindings } from '#runtime/resources/database.resource'
import { layerEventQueueFromBinding } from '#runtime/resources/queue.resource'

/**
 * The api Lambda's limits: a request is cut at `timeout`, past the 45 s a pool connection may
 * wait for a database that wakes; at 128 MB, Lambda's default, its init is killed (floci: exit 137).
 */
const apiFunctionProps = {
  // Public: the api checks its callers itself.
  functionUrl: true,
  memorySize: 256,
  timeout: Duration.seconds(60),
} as const

/**
 * The pool one environment of the api holds, kept across its invocations: one connection, as a
 * `Function` serves one request at a time, which waits up to 45 s for a database that wakes.
 */
const apiPool = { maxConnections: 1, connectTimeout: Duration.seconds(45) } as const

/** Each of the api's event queues over its `SendMessage` binding. */
const ApiQueuesFromBindings = Layer.mergeAll(...Arr.map(apiEventQueues, layerEventQueueFromBinding))

/**
 * The api's routes over their leaves: a pool per environment, each event's queue over its binding
 * and the log level.
 * The level is provided, not merged beside: a handler group keeps the context it is built in, and
 * `toHttpEffect` keeps only the router of what it builds.
 */
const ApiLive = ApiApp.pipe(
  Layer.provide([
    layerPgClientFromBindings(apiPool),
    ApiQueuesFromBindings,
    // The HTTP platform a router needs and a Lambda's server lacks (`alchemy/Http`).
    Http.Platform,
    MinimumLogLevelFromConfig,
  ]),
)

/**
 * Runs `handler` as a request root, so each response it ends in, an unhandled failure's too, passes
 * the handlers a handler appends to it (the identity's cookie, `HttpApiBuilder.securitySetCookie`):
 * Alchemy serves a Function URL's request on the bare effect, which skips them, as a server's root
 * does not.
 *
 * On an unhandled failure `toHandled` sends the failure's response, then fails with its cause: the
 * response sent is the one to return, and the cause is dropped, as `HttpMiddleware.logger` inside
 * `handler` has logged it.
 */
const runAsRequestRoot = <E, R>(
  handler: Effect.Effect<HttpServerResponse.HttpServerResponse, E, R>,
) =>
  Effect.gen(function* () {
    const sent = yield* Deferred.make<HttpServerResponse.HttpServerResponse>()
    yield* HttpEffect.toHandled(handler, (_, response) => Deferred.succeed(sent, response)).pipe(
      Effect.ignoreCause,
    )
    return yield* Deferred.await(sent)
  })

/**
 * The init of the api's Lambda: its routes, whose layers `toHttpEffect` builds once per
 * environment on its scope, served as one `fetch`.
 */
const apiInit = Effect.gen(function* () {
  const routes = yield* HttpRouter.toHttpEffect(ApiLive)
  // The log line per response `HttpRouter.serve` adds by default, which a bare handler lacks.
  return { fetch: HttpMiddleware.logger(routes).pipe(runAsRequestRoot) }
})

/**
 * The Lambda that serves the api's routes on its Function URL. A `Function`, not a `WebFunction`:
 * Alchemy's bundle leaves `@aws-sdk/*` out, which a Web Function's runtime does not provide
 * (alchemy-run/alchemy#3753).
 */
export default class ApiFunction extends AWS.Lambda.Function<ApiFunction>()(
  'api',
  { main: import.meta.url, ...apiFunctionProps },
  apiInit,
) {}
