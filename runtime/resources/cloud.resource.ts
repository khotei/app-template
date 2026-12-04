import { Effect, Record } from 'effect'

import ApiFunction from '#runtime/functions/api.function'
import { WorkerFunctions } from '#runtime/functions/worker/worker.function'
import { AnthropicApiKey } from '#runtime/resources/anthropic.resource'
import { bindDatabase } from '#runtime/resources/database.resource'
import { bindQueueSends } from '#runtime/resources/queue.resource'
import { WebSite } from '#runtime/resources/web.resource'
import { ApiSettings } from '#runtime/settings/api.settings'
import { WorkerSettings } from '#runtime/settings/worker.settings'

/**
 * The api and the worker, each a Lambda bound to the database, the api granted the send to every
 * queue, and the web's site, which serves the web and the api on one origin; Anthropic's key
 * yielded before the worker's Lambdas, which read it, so it never reaches their environment.
 */
export const CloudApps = Effect.gen(function* () {
  yield* AnthropicApiKey
  const workers = yield* Effect.all(WorkerFunctions).pipe(Effect.provide(WorkerSettings))
  const api = yield* ApiFunction.pipe(Effect.provide(ApiSettings))
  yield* bindQueueSends(api)
  yield* Effect.forEach([api, ...Record.values(workers)], (lambda) => bindDatabase(lambda), {
    discard: true,
  })
  // Set: the api's props ask for a Function URL.
  const site = yield* WebSite(api.functionUrl.as<string>())

  return {
    // The CloudFront domain over HTTPS.
    url: site.url,
    workerFunctions: Record.map(workers, (worker) => worker.functionName),
  }
})
