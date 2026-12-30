import { Number as Num, Option, Stream } from 'effect'
import { Subscription } from 'effect/ui'

import { ApiClient, type ApiClientEvent } from '#api-client'

type Failed = Pick<Extract<ApiClientEvent, { readonly _tag: 'RequestFailed' }>, 'status'>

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
  static readonly onLost = <Message>(message: () => Message) =>
    Subscription.make(
      'ApiLost',
      ApiClient.onFail((event) => event).pipe(
        Stream.filter((event) => ApiFailurePolicy.isLost(event)),
        Stream.map(() => message()),
      ),
    )

  static readonly onUserUnknown = <Message>(message: () => Message) =>
    Subscription.make(
      'UserUnknown',
      ApiClient.onFail((event) => event).pipe(
        Stream.filter((event) => ApiFailurePolicy.isUserUnknown(event)),
        Stream.map(() => message()),
      ),
    )
}
