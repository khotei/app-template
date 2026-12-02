import * as AWS from '@alchemy.run/aws'

import { clientBundlePlugin, webInit } from '#deployment/web/web.runtime'

/**
 * The Lambda that serves the web's page and its client bundle; the stack binds the api's URL into
 * its environment as `API_URL`, so its bundle holds nothing of the api.
 */
export class WebFunction extends AWS.Lambda.WebFunction<WebFunction>()(
  'web',
  {
    main: import.meta.url,
    authType: 'ApplicationManaged',
    build: { plugins: [clientBundlePlugin] },
  },
  webInit,
) {}

// Alchemy starts a Lambda from its entry's default export.
export default WebFunction
