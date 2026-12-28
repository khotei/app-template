/** What a user reads while the api comes to know them, fails to, or knows them no more. */
export class IdentityText {
  static readonly recognising = 'Loading…'

  static readonly cookieNotKept = 'Your browser blocks cookies.'

  /** What stands where the page would when the api was lost, refused the call or broke. */
  static readonly notRecognised = 'The app could not load.'

  /** What a user reads once a call finds the cookie the page opened with gone. */
  static readonly unknown = 'The app no longer recognises you, and your chats are out of reach.'
}
