/** What a user reads of the api's health. */
export class HealthText {
  static readonly checking = 'API status: checking…'

  /** What stands where the status would when the check failed, whatever call of the api could. */
  static readonly unavailable = 'API status: unavailable'

  /** What stands where the panel would when a bug, not the api, ended the check. */
  static readonly broken = 'API status unknown: the check itself failed.'

  static readonly buildStatus = ({ status }: { readonly status: 'ok' }): string =>
    `API status: ${status}`
}
