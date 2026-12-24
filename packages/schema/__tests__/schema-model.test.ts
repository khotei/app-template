import { assert, describe, expectTypeOf, it } from '@effect/vitest'
import { type DateTime, Effect, Schema } from 'effect'
import { Model } from 'effect/schema'

import { epoch, isUuidV7 } from '@app-template/packages/testing'

import { SchemaId } from '#schema/schema-id'
import { type InsertOf, SchemaModel } from '#schema/schema-model'

const OrderId = SchemaId.build('OrderId')

/** An order whose insert mints its id and times; `status` defaults on a read too. */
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

describe('SchemaModel.generateMinted', () => {
  it.effect('generates the id and the times alone, neither a starting value nor a relation', () =>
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

describe('InsertOf', () => {
  it('takes a record as read, or one with no relation, and none that lacks a column', () => {
    expectTypeOf<Order>().toExtend<InsertOf<typeof Order>>()
    expectTypeOf<Omit<Order, 'shippedTo'>>().toExtend<InsertOf<typeof Order>>()
    expectTypeOf<Omit<Order, 'text'>>().not.toExtend<InsertOf<typeof Order>>()
  })
})
