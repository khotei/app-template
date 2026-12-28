import { Array as Arr, Config, Effect, Layer, Predicate, SchemaIssue } from 'effect'
import { HttpRouter } from 'effect/http'
import { type HttpApiError, HttpApiMiddleware } from 'effect/http-api'

import { RequestInvalidError, SchemaErrors } from '@app-template/application/public/rest-api'

/** Request parts become a `400`; a response that fails to encode stays the built-in `500`. */
const isRequestPart = {
  Body: false,
  Headers: true,
  Params: true,
  Payload: true,
  Query: true,
  ResponseHeaders: false,
} as const satisfies Record<HttpApiError.HttpApiSchemaError['kind'], boolean>

const formatIssues = SchemaIssue.makeFormatterStandardSchemaV1()

const toRequestInvalidError = (error: HttpApiError.HttpApiSchemaError) =>
  new RequestInvalidError({
    issues: Arr.map(formatIssues(error.cause.issue).issues, ({ path = [], message }) => ({
      message,
      path: Arr.map(path, (segment) => {
        const key = Predicate.isObject(segment) ? segment.key : segment
        return Predicate.isNumber(key) ? key : String(key)
      }),
    })),
  })

export const SchemaErrorsLayer = HttpApiMiddleware.layerSchemaErrorTransform(
  SchemaErrors,
  (error) => Effect.fail(isRequestPart[error.kind] ? toRequestInvalidError(error) : error),
)

/**
 * Lets the web's page, on the origin `webOrigin` reads as it is built, call the api with the
 * identity's cookie and read its answers. For a process alone, whose page Vite serves from another
 * origin. A Lambda leaves it out: on a deploy page and api share an origin, and under `MODE=stack`
 * the page does not reach the api.
 */
export const layerWebCors = (webOrigin: Config.Config<string>) =>
  Layer.unwrap(
    Config.map(webOrigin, (origin) =>
      HttpRouter.cors({ allowedOrigins: [origin], credentials: true }),
    ),
  )
