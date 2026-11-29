import { BunCrypto } from '@effect/platform-bun'
import * as Http from 'alchemy/Http'
import { Effect, Layer } from 'effect'
import { HttpMiddleware, HttpRouter } from 'effect/http'

import { ApiRoutes } from '@app-template/api'
import { MinimumLogLevelFromConfig } from '@app-template/kernel/config'
import { Db, PostgresRepositories } from '@app-template/kernel/data'
import { Transaction } from '@app-template/packages/db'

import { HostProcess, logLifecycle, provideForProcess } from '#deployment/platform/host.resource'
import { PgClientFromBindings } from '#deployment/postgres/pg-client.layer'
import { QueueSenderFromBindings } from '#deployment/queue/queue-sender.layer'
import { layerTelemetry } from '#deployment/telemetry/telemetry.layer'

/** The api's process: its routes served on `PORT`, over the stores and sends its bindings grant. */
export class ApiProcess extends HostProcess<ApiProcess>()('api') {}

export const ApiRuntime = ApiProcess.make(
  {},
  Effect.gen(function* () {
    yield* logLifecycle('api')
    const routes = yield* HttpRouter.toHttpEffect(ApiRoutes.pipe(Layer.provide(Http.Platform)))
    // The log line per response `HttpRouter.serve` adds by default, which a bare handler lacks.
    return { fetch: HttpMiddleware.logger(routes) }
  }).pipe(
    provideForProcess(
      Layer.mergeAll(QueueSenderFromBindings, Transaction.layer).pipe(
        Layer.provideMerge(PostgresRepositories),
        Layer.provideMerge(Db.layer),
        Layer.provideMerge(PgClientFromBindings),
        Layer.provideMerge(
          Layer.mergeAll(BunCrypto.layer, MinimumLogLevelFromConfig, layerTelemetry('api')),
        ),
      ),
    ),
  ),
)
