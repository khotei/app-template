import { HttpApiMiddleware } from 'effect/http-api'

import { RequestInvalidError } from '#api/request/request-api.model'

export class SchemaErrors extends HttpApiMiddleware.Service<SchemaErrors>()(
  '@app-template/apps/api/request/SchemaErrors',
  { error: RequestInvalidError },
) {}
