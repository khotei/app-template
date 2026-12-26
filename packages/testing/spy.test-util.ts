import { Array as Arr, Effect } from 'effect'
import { Spy } from 'effect/testing'

/**
 * A helper: what each run of a spy's effects was handed, in the order they started; a call whose
 * effect never ran is none. The spy takes one argument, so a method of several names them in it.
 */
export const ranWith = <Args extends readonly [unknown], A, E, R>(
  spy: (...args: Args) => Effect.Effect<A, E, R>,
): Effect.Effect<ReadonlyArray<Args[0]>> =>
  Effect.sync(() => Arr.map(Spy.runs(spy), ({ args: [handed] }) => handed))
