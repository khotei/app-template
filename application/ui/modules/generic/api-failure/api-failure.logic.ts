import { Match, Number as Num, Option, Predicate, Schema, Stream } from 'effect'
import { Subscription, UiSchema } from 'effect/ui'

import { ApiClient } from '#api-client'

const failedRequest = {
  method: Schema.String,
  /** The status of the api's answer, or none where the api was not reached. */
  status: Schema.Option(Schema.Int),
  url: Schema.String,
}

type Failed = { readonly status: Option.Option<number> }

/** What a failed request means to the user, whichever interface tells them. */
export class ApiFailurePolicy {
  /** The api is lost: it was not reached, or it broke on the request. */
  static readonly isLost = ({ status }: Failed): boolean =>
    Option.match(status, { onNone: () => true, onSome: Num.isGreaterThanOrEqualTo(500) })

  /** The api does not know the user, or knows them no more. */
  static readonly isUserUnknown = ({ status }: Failed): boolean => Option.contains(status, 401)
}

/**
 * A failed request its user is told of, by what it means to them: the api is lost, or it knows the
 * user no more.
 */
export const ApiFailureEvent = UiSchema.TaggedEnum({
  LostApi: failedRequest,
  LostIdentity: failedRequest,
})

/** What a component of an interface subscribes to, to tell its user of a failed request. */
export class ApiFailure {
  /** What `message` makes of each failure its user is told of; any other failure gives nothing. */
  static readonly on = <Message>(message: (event: typeof ApiFailureEvent.Type) => Message) =>
    Subscription.make(
      'ApiFailure',
      ApiClient.onFail(({ method, status, url }) => {
        const request = { method, status, url }

        return Match.value(request).pipe(
          Match.when(ApiFailurePolicy.isLost, () => ApiFailureEvent.LostApi(request)),
          Match.when(ApiFailurePolicy.isUserUnknown, () => ApiFailureEvent.LostIdentity(request)),
          Match.orElse(() => undefined),
        )
      }).pipe(
        Stream.filter(Predicate.isNotUndefined),
        Stream.map((event) => message(event)),
      ),
    )
}
