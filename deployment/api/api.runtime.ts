import * as Http from 'alchemy/Http'
import { Effect, Layer } from 'effect'
import { HttpMiddleware, HttpRouter } from 'effect/http'

import { ApiApp } from '@app-template/api'
import { MinimumLogLevelFromConfig } from '@app-template/kernel/config'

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
    const routes = yield* HttpRouter.toHttpEffect(ApiApp.pipe(Layer.provide(Http.Platform)))
    // The log line per response `HttpRouter.serve` adds by default, which a bare handler lacks.
    return { fetch: HttpMiddleware.logger(routes) }
  }).pipe(
    provideForProcess(
      Layer.mergeAll(
        PgClientFromBindings,
        QueueSenderFromBindings,
        MinimumLogLevelFromConfig,
        layerTelemetry('api'),
      ),
    ),
  ),
)
