import { assert, describe, expectTypeOf, it } from '@effect/vitest'
import { type DateTime, Effect, Schema } from 'effect'
import { Model } from 'effect/schema'

import { epoch, isUuidV7 } from '@app-template/packages/testing'

import { SchemaId } from '#schema/schema-id'
import { SchemaModel } from '#schema/schema-model'

const OrderId = SchemaId.build('OrderId')

/**
 * An order whose insert mints its id and times; `status` defaults on a read too, and `source`,
 * which the insert alone holds, has a default as well.
 */
class Order extends Model.Class<Order>('Order')({
  createdAt: Model.DateTimeInsertFromDate,
  id: Model.UuidV7Insert(OrderId),
  shippedTo: Schema.String.pipe(Model.FieldOnly(['select'])),
  source: Schema.String.pipe(
    Schema.withConstructorDefault(Effect.succeed('web')),
    Model.FieldOnly(['insert']),
  ),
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

describe('SchemaModel.generateMinted', () => {
  it.effect('generates id and times alone, no starting value, relation or insert-only field', () =>
    Effect.gen(function* () {
      const minted = yield* SchemaModel.generateMinted(Order)

      expectTypeOf(minted).toEqualTypeOf<{
        readonly createdAt: DateTime.Utc
        readonly id: Order['id']
        readonly updatedAt: DateTime.Utc
      }>()
      assert.isTrue(isUuidV7(minted.id))
      assert.deepStrictEqual(minted, { createdAt: epoch, id: minted.id, updatedAt: epoch })
    }),
  )

  it.effect('generates another id each time', () =>
    Effect.gen(function* () {
      const generate = SchemaModel.generateMinted(Refund)

      assert.notStrictEqual((yield* generate).id, (yield* generate).id)
    }),
  )
})
