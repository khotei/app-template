import { Context, Layer, PubSub } from 'effect'

/** How a call of the api ended: answered, or lost, as it was not reached or answered with a 5xx. */
export type ApiOutcome = 'answered' | 'lost'

/**
 * The outcomes of the api's calls, in order, which the `HttpClient` under `ApiClient` publishes. One
 * who listens late starts from the last of them.
 */
export class ApiOutcomes extends Context.Service<ApiOutcomes, PubSub.PubSub<ApiOutcome>>()(
  '@app-template/apps/ui/kernel/api/ApiOutcomes',
) {
  static readonly layer = Layer.effect(this, PubSub.unbounded<ApiOutcome>({ replay: 1 }))
}
