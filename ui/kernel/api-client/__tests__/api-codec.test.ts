import { assert, describe, it } from '@effect/vitest'
import { Cause, DateTime, Effect, Exit, Schema } from 'effect'

import { ApiCodec } from '#kernel/api-client/api-codec'

const OpenOrder = Schema.Struct({
  payment: Schema.Struct({ status: Schema.Literals(['due', 'paid']) }),
  placedAt: Schema.DateTimeUtcFromString,
  status: Schema.tag('open'),
})

const ClosedOrder = Schema.Struct({ reason: Schema.NonEmptyString, status: Schema.tag('closed') })

const Order = Schema.Union([OpenOrder, ClosedOrder])

const placedAt = DateTime.makeUnsafe('2026-11-09T00:00:00.000Z')

const open = { payment: { status: 'due' }, placedAt, status: 'open' } as const
const closed = { reason: 'lost', status: 'closed' } as const

/** The two as the api answers them, already decoded by its client, with fields no model has. */
const answeredOpen = { ...open, id: 1, payment: { ...open.payment, card: '4242' } }
const answeredClosed = { ...closed, id: 2 }

describe('ApiCodec.decodeOne', () => {
  it.effect("keeps the model's fields alone, a nested one's too, a time as it is", () =>
    Effect.gen(function* () {
      const order = yield* ApiCodec.decodeOne(OpenOrder)(answeredOpen)

      assert.deepStrictEqual(order, open)
    }),
  )

  it.effect('dies of a value the model refuses', () =>
    Effect.gen(function* () {
      const exit = yield* Effect.exit(ApiCodec.decodeOne(ClosedOrder)({ ...closed, reason: '' }))

      assert.isTrue(Exit.isFailure(exit) && Cause.hasDies(exit.cause))
    }),
  )
})

describe('ApiCodec.decodeMany', () => {
  it.effect('reads each by its own variant, in the order answered', () =>
    Effect.gen(function* () {
      const orders = yield* ApiCodec.decodeMany(Order)([answeredClosed, answeredOpen])

      assert.deepStrictEqual(orders, [closed, open])
    }),
  )
})
