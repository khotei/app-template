import { DateTime } from 'effect'

/** A fixture: the instant every `it.effect`'s `TestClock` starts at. */
export const epoch = DateTime.makeUnsafe(0)
