import { assert, describe, expectTypeOf, it } from '@effect/vitest'
import { type DateTime, Effect, Schema } from 'effect'
import { Model } from 'effect/schema'

import { epoch, isUuidV7 } from '@app-template/packages/testing'

import { SchemaId } from '#schema/schema-id'
import { SchemaModel } from '#schema/schema-model'

const OrderId = SchemaId.build('OrderId')

/** An order whose insert generates its id and times; `status` defaults on a read too. */
class Order extends Model.Class<Order>('Order')({
  createdAt: Model.DateTimeInsertFromDate,
  id: Model.UuidV7Insert(OrderId),
  shippedTo: Schema.String.pipe(Model.FieldOnly(['select'])),
  status: Schema.Literals(['placed', 'shipped']).pipe(
    Schema.withConstructorDefault(Effect.succeed('placed' as const)),
  ),
  text: Schema.String,
  updatedAt: Model.DateTimeUpdateFromDate,
}) {}

class Refund extends Model.Class<Refund>('Refund')({
  amount: Schema.Int,
  id: Model.UuidV7Insert(OrderId),
  status: Schema.tag('refunded'),
}) {}

describe('SchemaModel.generateFields', () => {
  it.effect('generates id and times alone, no starting value or relation', () =>
    Effect.gen(function* () {
      const generated = yield* SchemaModel.generateFields(Order)

      expectTypeOf(generated).toEqualTypeOf<{
        readonly createdAt: DateTime.Utc
        readonly id: Order['id']
        readonly updatedAt: DateTime.Utc
      }>()
      assert.isTrue(isUuidV7(generated.id))
      assert.deepStrictEqual(generated, { createdAt: epoch, id: generated.id, updatedAt: epoch })
    }),
  )

  it.effect('generates another id each time', () =>
    Effect.gen(function* () {
      const generate = SchemaModel.generateFields(Refund)

      assert.notStrictEqual((yield* generate).id, (yield* generate).id)
    }),
  )
})
