import { HttpApiMiddleware } from 'effect/http-api'

import { RequestInvalidError } from '#rest-api/request/request-api.model'

export class SchemaErrors extends HttpApiMiddleware.Service<SchemaErrors>()(
  '@app-template/apps/rest-api/request/SchemaErrors',
  { error: RequestInvalidError },
) {}
