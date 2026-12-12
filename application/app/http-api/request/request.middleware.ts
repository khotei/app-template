import { HttpApiMiddleware } from 'effect/http-api'

import { RequestInvalidError } from '#app/http-api/request/api-request.model'

export class SchemaErrors extends HttpApiMiddleware.Service<SchemaErrors>()(
  '@app-template/application/app/http-api/SchemaErrors',
  { error: RequestInvalidError },
) {}
