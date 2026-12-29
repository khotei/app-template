/** What a user reads while the api comes to know them, or fails to. */
export class IdentityText {
  static readonly loading = 'Loading…'

  static readonly cookieBlocked = 'Your browser blocks cookies.'

  /** What stands where the page would when the api was lost, refused the call or broke. */
  static readonly apiFailed = 'The app could not load.'
}
