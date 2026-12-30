import { HttpApiEndpoint, HttpApiGroup } from 'effect/http-api'

import { ApiUserLlmUsage } from '#rest/usage/usage-api.model'

export class UsageHttp extends HttpApiGroup.make('usage').add(
  HttpApiEndpoint.get('getCurrent', '/usage', { success: ApiUserLlmUsage }),
) {}
