import { Schema } from 'effect'

/**
 * A helper: whether a value has the form of a model's new id, which a test asserts in place of
 * pinning the id.
 */
export const isUuidV7 = Schema.is(Schema.String.check(Schema.isUUID(7)))
