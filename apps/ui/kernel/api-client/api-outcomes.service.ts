import { Context, Layer, PubSub } from 'effect'
import { HttpClient } from 'effect/http'

/** How a call of the api ended: answered, or lost, as it was not reached or answered with a 5xx. */
export type ApiOutcome = 'answered' | 'lost'

/**
 * The outcomes of the api's calls, in order, which its client publishes by `publishTo`. One who
 * listens late starts from the last of them.
 */
export class ApiOutcomes extends Context.Service<ApiOutcomes, PubSub.PubSub<ApiOutcome>>()(
  '@app-template/apps/ui/kernel/api-client/ApiOutcomes',
) {
  static readonly layer = Layer.effect(this, PubSub.unbounded<ApiOutcome>({ replay: 1 }))

  /**
   * Has a client publish to `outcomes` how each of its calls ended, a `transformClient` of
   * `ApiClient`.
   */
  static readonly publishTo =
    (outcomes: PubSub.PubSub<ApiOutcome>) =>
    (client: HttpClient.HttpClient): HttpClient.HttpClient =>
      client.pipe(
        HttpClient.tap(({ status }) =>
          PubSub.publish(outcomes, status >= 500 ? 'lost' : 'answered'),
        ),
        HttpClient.tapError(() => PubSub.publish(outcomes, 'lost')),
      )
}
