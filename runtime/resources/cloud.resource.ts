import { Effect, Record } from 'effect'

import ApiFunction from '#runtime/functions/api.function'
import WebFunction from '#runtime/functions/web.function'
import { WorkerFunctions } from '#runtime/functions/worker/worker.function'
import { AnthropicApiKey } from '#runtime/resources/anthropic.resource'
import { ApiSettings } from '#runtime/settings/api.settings'
import { WorkerSettings } from '#runtime/settings/worker.settings'

/**
 * The api, the web and the worker, each a Lambda, the web naming the api's URL; Anthropic's key
 * yielded before the worker's Lambdas, which read it, so it never reaches their environment.
 */
export const CloudApps = Effect.gen(function* () {
  yield* AnthropicApiKey
  const workers = yield* Effect.all(WorkerFunctions).pipe(Effect.provide(WorkerSettings))
  const api = yield* ApiFunction.pipe(Effect.provide(ApiSettings))
  const web = yield* WebFunction
  // The web's URL cannot reach the api the same way: a `WebFunction` has no `precreate`, so
  // Alchemy refuses the cycle on a deploy that creates or replaces both, as a fresh stage does.
  yield* web.bind`Env(${api})`({ env: { API_URL: api.url } })

  return {
    webUrl: web.url,
    apiUrl: api.url,
    workerFunctions: Record.map(workers, (worker) => worker.functionName),
  }
})
