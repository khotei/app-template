import * as AWS from '@alchemy.run/aws'

import { apiFunctionProps, apiInit } from '#deployment/api/api.runtime'

/** The Lambda that serves the api's routes on its URL. */
export class ApiFunction extends AWS.Lambda.WebFunction<ApiFunction>()(
  'api',
  { main: import.meta.url, ...apiFunctionProps },
  apiInit,
) {}

// Alchemy starts a Lambda from its entry's default export.
export default ApiFunction
