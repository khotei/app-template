import { Effect } from 'effect'

import ApiFunction from '#runtime/functions/api.function'
import WorkerFunction from '#runtime/functions/worker.function'
import { AnthropicApiKey } from '#runtime/resources/anthropic.resource'
import { bindDatabase } from '#runtime/resources/database.resource'
import { WebSite } from '#runtime/resources/web.resource'
import { ApiSettings } from '#runtime/settings/api.settings'
import { WorkerSettings } from '#runtime/settings/worker.settings'

/**
 * The api and the worker, each a Lambda bound to the database, and the web's site, which serves
 * the web and the api on one origin; Anthropic's key yielded before the worker's Lambda, which
 * reads it, so it never reaches its environment.
 */
export const CloudApps = Effect.gen(function* () {
  yield* AnthropicApiKey
  const worker = yield* WorkerFunction.pipe(Effect.provide(WorkerSettings))
  const api = yield* ApiFunction.pipe(Effect.provide(ApiSettings))
  yield* Effect.forEach([api, worker], (lambda) => bindDatabase(lambda), { discard: true })
  // Set: the api's props ask for a Function URL.
  const site = yield* WebSite(api.functionUrl.as<string>())

  return {
    // The CloudFront domain over HTTPS.
    url: site.url,
    workerFunction: worker.functionName,
  }
})
