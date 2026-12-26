import type { Redacted } from 'effect'

/** The 32 random bytes a user is recognised by, as base64url; only its hash is stored. */
export type UserSecret = Redacted.Redacted<string>

export const randomBytesPerSecret = 32
