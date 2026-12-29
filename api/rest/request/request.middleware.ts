import { HttpApiMiddleware } from 'effect/http-api'

import { RequestInvalidError } from '#rest/request/request-api.model'

export class SchemaErrors extends HttpApiMiddleware.Service<SchemaErrors>()(
  '@app-template/api/rest/request/SchemaErrors',
  { error: RequestInvalidError },
) {}
