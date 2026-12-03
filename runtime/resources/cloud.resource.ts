import { Effect, Record } from 'effect'

import ApiFunction from '#runtime/functions/api.function'
import { WorkerFunctions } from '#runtime/functions/worker/worker.function'
import { AnthropicApiKey } from '#runtime/resources/anthropic.resource'
import { bindQueueSends } from '#runtime/resources/queue.resource'
import { WebSite } from '#runtime/resources/web.resource'
import { ApiSettings } from '#runtime/settings/api.settings'
import { WorkerSettings } from '#runtime/settings/worker.settings'

/**
 * The api and the worker, each a Lambda, the api granted the send to every queue, and the web's
 * site naming the api's URL; Anthropic's key yielded before the worker's Lambdas, which read it,
 * so it never reaches their environment.
 */
export const CloudApps = Effect.gen(function* () {
  yield* AnthropicApiKey
  const workers = yield* Effect.all(WorkerFunctions).pipe(Effect.provide(WorkerSettings))
  const api = yield* ApiFunction.pipe(Effect.provide(ApiSettings))
  yield* bindQueueSends(api)
  // Set: the api's props ask for a Function URL.
  const apiUrl = api.functionUrl.as<string>()
  const web = yield* WebSite(apiUrl)

  return {
    // The CloudFront domain over HTTPS, which floci serves on 443 too. Not the distribution's own
    // `url`: floci's edge port for it forwards to no Web Function.
    webUrl: web.url,
    apiUrl,
    workerFunctions: Record.map(workers, (worker) => worker.functionName),
  }
})
