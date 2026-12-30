import { Context, Effect, Layer } from 'effect'
import { SqlClient } from 'effect/sql'

export class DbTransaction extends Context.Service<
  DbTransaction,
  {
    /**
     * Runs `self` in one transaction. Under `DbTransaction.layer` a `SqlError` is a defect, the
     * transaction's own and one `self` fails with, which the type still carries: a catch of it past
     * `run` never runs there, though it does under the two test layers, which hand it on.
     */
    readonly run: <A, E, R>(self: Effect.Effect<A, E, R>) => Effect.Effect<A, E, R>
  }
>()('@app-template/application/core/packages/db/DbTransaction', {
  make: Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    return {
      run: (self) =>
        sql.withTransaction(self).pipe(Effect.catchTag('SqlError', (error) => Effect.die(error))),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)

  /** Runs each effect as it is, opening no transaction: a unit test takes no write back. */
  static readonly layerTest = Layer.succeed(this, this.of({ run: (self) => self }))

  /**
   * Runs each effect as it is, with `around` run as it opens and again as it ends well, so a case
   * reads there what was written by then.
   */
  static readonly layerTestAround = (around: Effect.Effect<void>) =>
    Layer.succeed(
      DbTransaction,
      DbTransaction.of({ run: (self) => around.pipe(Effect.andThen(self), Effect.tap(around)) }),
    )
}
