import { Array as Arr, Effect } from 'effect'

const isList = <A>(given: A | ReadonlyArray<A>): given is ReadonlyArray<A> => Arr.isArray(given)

/** A repository's update of one record or of a list, each record a statement of its own. */
export class DbUpdate {
  /**
   * Updates the record, or each of a list in turn, so of one given twice the later is stored. A miss
   * stops none after it: the effect then fails with every miss. A defect, as a statement the database
   * refuses, ends the list there.
   */
  static readonly updateEach = <A, B, M, R>(
    given: A | ReadonlyArray<A>,
    updateOne: (record: A) => Effect.Effect<B, M, R>,
  ): Effect.Effect<B | ReadonlyArray<B>, Arr.NonEmptyReadonlyArray<M>, R> => {
    if (isList(given)) {
      return Effect.validate(given, (record) => updateOne(record), { concurrency: 1 })
    }
    return updateOne(given).pipe(Effect.mapError((missed) => Arr.of(missed)))
  }

  /** Dies once, of the error `toError` makes of every miss `updateEach` failed with. */
  static readonly orDieNotUpdated =
    <M, E>(toError: (missed: Arr.NonEmptyReadonlyArray<M>) => E) =>
    <A, R>(self: Effect.Effect<A, Arr.NonEmptyReadonlyArray<M>, R>): Effect.Effect<A, never, R> =>
      self.pipe(
        Effect.mapError((missed) => toError(missed)),
        Effect.orDie,
      )
}
