import * as AWS from '@alchemy.run/aws'
import { Effect } from 'effect'

import { ApiFunction } from '#deployment/api/main'
import { clientBundlePlugin, webInit } from '#deployment/web/web.runtime'

/** The Lambda that serves the web's page, its client bundle and the api's routes under `/api`. */
export class WebFunction extends AWS.Lambda.WebFunction<WebFunction>()(
  'web',
  Effect.gen(function* () {
    // The Lambda resolves its props again at its start, where yielding the api would build the
    // api's init; the api's URL reaches it in its environment instead, bound at deploy.
    const env = globalThis.__ALCHEMY_RUNTIME__ ? {} : { API_URL: (yield* ApiFunction).url }
    return {
      main: import.meta.url,
      authType: 'ApplicationManaged',
      env,
      build: { plugins: [clientBundlePlugin] },
    } as const
  }),
  webInit,
) {}

// Alchemy starts a Lambda from its entry's default export.
export default WebFunction
