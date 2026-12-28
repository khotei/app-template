import { Schema } from 'effect'

/** The api knows no user by the call's cookie. */
export class IdentityUnknownError extends Schema.TaggedError<IdentityUnknownError>()(
  'IdentityUnknownError',
  {},
) {
  override get message() {
    return 'the api knows no user by the cookie of the call'
  }
}
