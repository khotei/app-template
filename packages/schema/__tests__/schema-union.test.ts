import { assert, describe, expectTypeOf, it } from '@effect/vitest'
import { Schema } from 'effect'
import { Model } from 'effect/schema'

import { SchemaUnion } from '#schema/schema-union'

class PlacedOrder extends Model.Class<PlacedOrder>('PlacedOrder')({
  id: Schema.String,
  note: Schema.String.pipe(Model.Sensitive),
  status: Schema.tag('placed'),
}) {}
class ShippedOrder extends Model.Class<ShippedOrder>('ShippedOrder')({
  carrier: Schema.String,
  id: Schema.String,
  status: Schema.tag('shipped'),
}) {}

const placed = new PlacedOrder({ id: 'order-1', note: 'leave at the door', status: 'placed' })
const shipped = new ShippedOrder({ carrier: 'post', id: 'order-1', status: 'shipped' })

describe('SchemaUnion.toTagged', () => {
  it("keeps a Model.Union's variant unions, json among them", () => {
    const Order = Model.Union([PlacedOrder, ShippedOrder]).pipe(SchemaUnion.toTagged('status'))

    expectTypeOf(Order.json).toEqualTypeOf<
      ReturnType<typeof Model.Union<readonly [typeof PlacedOrder, typeof ShippedOrder]>>['json']
    >()
    assert.deepStrictEqual(Schema.encodeSync(Order.json)(placed), {
      id: 'order-1',
      status: 'placed',
    })
  })

  it("adds its tag's helpers, typed by its members", () => {
    const Order = Model.Union([PlacedOrder, ShippedOrder]).pipe(SchemaUnion.toTagged('status'))

    expectTypeOf(Order.discriminants).toEqualTypeOf<readonly ['placed', 'shipped']>()
    expectTypeOf(Order.cases.shipped).toEqualTypeOf<typeof ShippedOrder>()
    assert.deepStrictEqual(Order.discriminants, ['placed', 'shipped'])
    assert.strictEqual(Order.cases.shipped, ShippedOrder)
    assert.deepStrictEqual(
      [Order.isAnyOf(['shipped'])(placed), Order.isAnyOf(['shipped'])(shipped)],
      [false, true],
    )
    assert.strictEqual(
      Order.match(shipped, { placed: (order) => order.note, shipped: (order) => order.carrier }),
      'post',
    )
  })
})
