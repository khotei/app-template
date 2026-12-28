export const healthCheckingText = 'API status: checking…'

/** What stands where the status would when the check failed, whatever call of the api could. */
export const healthUnavailableText = 'API status: unavailable'

/** What stands where the panel would when a bug, not the api, ended the check. */
export const healthBrokenText = 'API status unknown: the check itself failed.'

export class HealthText {
  static readonly buildStatus = ({ status }: { readonly status: 'ok' }): string =>
    `API status: ${status}`
}
