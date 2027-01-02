import { Match } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { UiSchema } from 'effect/ui'

import type { RecogniseIdentity } from '#identity/queries/recognise-identity.query'

/** What an interface shows of whether the api knows its user. */
export const IdentityPresentation = UiSchema.TaggedEnum({
  /** The api was not reached, refused the call or broke: it can be asked again. */
  ApiFailed: {},
  Known: {},
  /** The api is asked for the user, by another try after a failure too. */
  Loading: {},
  /** The browser kept no cookie, which the user alone can mend. */
  UserUnknown: {},
})
export type IdentityPresentation = typeof IdentityPresentation.Type

export class IdentityPresentationPolicy {
  /** What the recognition shows. Its defect is in no `result`: it breaks whoever reads the query. */
  static readonly build = (
    result: AsyncResult.AsyncResult<void, typeof RecogniseIdentity.error.Type>,
  ): IdentityPresentation =>
    AsyncResult.matchWithError(result, {
      onDefect: () => IdentityPresentation.ApiFailed(),
      onError: (error, { waiting }) =>
        waiting
          ? IdentityPresentation.Loading()
          : Match.valueTags(error, {
              HttpClientError: () => IdentityPresentation.ApiFailed(),
              IdentityUnknownError: () => IdentityPresentation.UserUnknown(),
              RequestInvalidError: () => IdentityPresentation.ApiFailed(),
              SchemaError: () => IdentityPresentation.ApiFailed(),
            }),
      onInitial: () => IdentityPresentation.Loading(),
      onSuccess: () => IdentityPresentation.Known(),
    })
}
