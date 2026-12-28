/** What a user reads while the api comes to know them, or fails to. */
export class IdentityText {
  static readonly recognising = 'Loading…'

  static readonly cookieNotKept = 'Your browser blocks cookies.'

  /** What stands where the page would when the api was lost, refused the call or broke. */
  static readonly notRecognised = 'The app could not load.'
}
