import { Schema } from 'effect'

/** `path` mixes property names and array indices, as Standard Schema reports them. */
const RequestIssue = Schema.Struct({
  message: Schema.String,
  path: Schema.Array(Schema.Union([Schema.String, Schema.Int])),
})

export class RequestInvalidError extends Schema.TaggedError<RequestInvalidError>()(
  'RequestInvalidError',
  { issues: Schema.Array(RequestIssue) },
  { httpApiStatus: 400 },
) {}
