import { type Data, Match, Number as Num, Option, Predicate, Stream } from 'effect'
import { Subscription } from 'effect/ui'

import { ApiClient, type ApiClientEvent } from '#api-client'

type RequestFailed = Data.TaggedEnum.Value<ApiClientEvent, 'RequestFailed'>
type Failed = Pick<RequestFailed, 'status'>

/** What a failed request means to the user, whichever interface tells them. */
export class ApiFailurePolicy {
  /** The api is lost: it was not reached, or it broke on the request. */
  static readonly isLost = ({ status }: Failed): boolean =>
    Option.match(status, { onNone: () => true, onSome: Num.isGreaterThanOrEqualTo(500) })

  /** The api does not know the user, or knows them no more. */
  static readonly isUserUnknown = ({ status }: Failed): boolean => Option.contains(status, 401)
}

/** What a component of an interface subscribes to, to tell its user of a failed request. */
export class ApiFailure {
  /** What the handler of its kind makes of each failure; one of a kind not named gives nothing. */
  static readonly on = <Lost = never, UserUnknown = never>({
    lost,
    userUnknown,
  }: {
    readonly lost?: (event: RequestFailed) => Lost
    readonly userUnknown?: (event: RequestFailed) => UserUnknown
  }) =>
    Subscription.make(
      'ApiFailure',
      ApiClient.onFail((event) =>
        Match.value(event).pipe(
          Match.when(ApiFailurePolicy.isLost, () => lost?.(event)),
          Match.when(ApiFailurePolicy.isUserUnknown, () => userUnknown?.(event)),
          Match.orElse(() => undefined),
        ),
      ).pipe(Stream.filter(Predicate.isNotUndefined)),
    )
}
