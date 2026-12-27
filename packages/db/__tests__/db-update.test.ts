import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Data, Effect } from 'effect'
import { Spy } from 'effect/testing'

import { ranWith } from '@app-template/packages/testing'

import { DbUpdate } from '#db/db-update'

interface Order {
  readonly id: string
  readonly version: number
}

const first: Order = { id: 'first', version: 1 }
const second: Order = { id: 'second', version: 1 }
const third: Order = { id: 'third', version: 1 }

class OrdersNotUpdatedError extends Data.TaggedError('OrdersNotUpdatedError')<{
  readonly missed: ReadonlyArray<Pick<Order, 'id'>>
}> {}

const write = (order: Order) => Effect.succeed({ ...order, version: 2 })

const miss = (order: Order) => Effect.fail({ id: order.id })

/** A recorder: an update of one order that ends as `settle` says, its start and its end kept. */
const recordUpdateOne = <E>(settle: (order: Order) => Effect.Effect<Order, E>) => {
  const steps = Spy.effect(
    (_step: { readonly at: 'end' | 'start'; readonly id: string }) => Effect.void,
  )
  const updateOne = Effect.fnUntraced(function* (order: Order) {
    yield* steps({ at: 'start', id: order.id })
    yield* Effect.yieldNow
    yield* steps({ at: 'end', id: order.id })
    return yield* settle(order)
  })
  return { steps: ranWith(steps), updateOne }
}

describe('DbUpdate.updateEach', () => {
  it.effect('updates a lone record and answers it alone', () =>
    Effect.gen(function* () {
      const updated = yield* DbUpdate.updateEach(first, (order) => write(order))

      assert.deepStrictEqual(updated, { id: 'first', version: 2 })
    }),
  )

  it.effect('fails with the one miss of a lone record', () =>
    Effect.gen(function* () {
      const missed = yield* DbUpdate.updateEach(first, (order) => miss(order)).pipe(Effect.flip)

      assert.deepStrictEqual(missed, [{ id: 'first' }])
    }),
  )

  it.effect('updates each record of a list once the one before it ended, answering in order', () =>
    Effect.gen(function* () {
      const recorder = recordUpdateOne((order) => write(order))

      const updated = yield* DbUpdate.updateEach([first, second], (order) =>
        recorder.updateOne(order),
      )

      assert.deepStrictEqual(updated, [
        { id: 'first', version: 2 },
        { id: 'second', version: 2 },
      ])
      assert.deepStrictEqual(yield* recorder.steps, [
        { at: 'start', id: 'first' },
        { at: 'end', id: 'first' },
        { at: 'start', id: 'second' },
        { at: 'end', id: 'second' },
      ])
    }),
  )

  it.effect('goes on past a miss, then fails with every miss in order', () =>
    Effect.gen(function* () {
      const recorder = recordUpdateOne((order) =>
        order.id === 'second' ? write(order) : miss(order),
      )

      const missed = yield* DbUpdate.updateEach([first, second, third], (order) =>
        recorder.updateOne(order),
      ).pipe(Effect.flip)

      assert.deepStrictEqual(missed, [{ id: 'first' }, { id: 'third' }])
      assert.deepStrictEqual(
        Arr.filter(yield* recorder.steps, ({ at }) => at === 'end'),
        [
          { at: 'end', id: 'first' },
          { at: 'end', id: 'second' },
          { at: 'end', id: 'third' },
        ],
      )
    }),
  )

  it.effect('ends at a defect, by that defect, the records after it untried', () =>
    Effect.gen(function* () {
      const refusal = new Error('refused by the database')
      const recorder = recordUpdateOne((order) =>
        order.id === 'second' ? Effect.die(refusal) : miss(order),
      )

      const defect = yield* DbUpdate.updateEach([first, second, third], (order) =>
        recorder.updateOne(order),
      ).pipe(Effect.catchDefect((died) => Effect.succeed(died)))

      assert.strictEqual(defect, refusal)
      assert.deepStrictEqual(yield* recorder.steps, [
        { at: 'start', id: 'first' },
        { at: 'end', id: 'first' },
        { at: 'start', id: 'second' },
        { at: 'end', id: 'second' },
      ])
    }),
  )
})

describe('DbUpdate.orDieNotUpdated', () => {
  it.effect('dies once, of the error made of every miss', () =>
    Effect.gen(function* () {
      const defect = yield* DbUpdate.updateEach([first, second], (order) => miss(order)).pipe(
        DbUpdate.orDieNotUpdated((missed) => new OrdersNotUpdatedError({ missed })),
        Effect.catchDefect((died) => Effect.succeed(died)),
      )

      assert.instanceOf(defect, OrdersNotUpdatedError)
      assert.deepStrictEqual(defect.missed, [{ id: 'first' }, { id: 'second' }])
    }),
  )
})
